// Troca de figurinhas entre usuários (issue #159): só as REPETIDAS, 1 por 1, mesma raridade.
//
// Regras de ouro (as mesmas de servico.js):
//  1. O servidor decide tudo. Aceitar é UMA transação: trava os dois usuários em ordem de id (nunca em deadlock), trava as linhas
//     de inventario_cartas, revalida tudo (a oferta pode ter ficado velha), troca as cartas e paga moeda e XP pelo razão.
//  2. Carta única nunca sai: só o excedente (quantidade - 1 - reservada em ofertas abertas ou em bafo) pode ser oferecido.
//  3. Quem recebe não pode ter a carta (a troca dá carta NOVA para os dois lados e não há ciclo entre duas contas).
//  4. Todo número vem de regras_economia (chaves "troca" e "troca_moedas"); os padrões abaixo só cobrem chave ausente.
//  5. Oferta aberta e vencida expira na leitura (nenhum cron): toda leitura/escrita começa por expirarVencidas().
import { auditar } from '../lib/auditoria.js';
import { notificar } from '../lib/notificacoes.js';
import {
  ErroNegocio, transacao, travarUsuario, criarRazao, carregarRegras, diaNoFuso, pagarColecoesCompletas,
  regrasAtividade, restanteDoDia, sequenciaDeLogin
} from './servico.js';

export const TROCA_PADRAO = {
  ativa: true, max_por_dia: 3, max_ofertas_abertas: 5, validade_horas: 48, par_por_dia: 1, par_por_semana: 3,
  conta_min_dias: 3, raridades_bloqueadas: ['Mítico'], xp: 5
};
export const TROCA_MOEDAS_PADRAO = { Comum: 2, Relevante: 3, Raro: 5, 'Relíquia': 8, 'Lendário': 12 };

/** Erro de negócio com `codigo` estável: o front escolhe a mensagem pelo código. */
const erro = (status, codigo, mensagem) => new ErroNegocio(status, mensagem, codigo);

async function regrasDaTroca(db) {
  const regras = await carregarRegras(db);
  return {
    regras,
    troca: { ...TROCA_PADRAO, ...(regras.troca || {}) },
    moedas: { ...TROCA_MOEDAS_PADRAO, ...(regras.troca_moedas || {}) },
    fuso: regras.limites.fuso
  };
}

/** Oferta aberta com prazo vencido vira "expirada" (libera a reserva da carta). Idempotente; roda antes de qualquer leitura/escrita. */
// Leituras que chegam juntas (a tela de trocas pede mural, recebidas, minhas e limites de uma vez) dividem o mesmo UPDATE,
// em vez de quatro UPDATEs disputando as mesmas linhas.
const expirando = new WeakMap();
export function expirarVencidas(db) {
  const emCurso = expirando.get(db);
  if (emCurso) return emCurso;
  const p = db.query("UPDATE trocas SET status = 'expirada', decidido_em = now() WHERE status = 'aberta' AND expira_em <= now()")
    .then((r) => r.rowCount).finally(() => expirando.delete(db));
  expirando.set(db, p);
  return p;
}

// ---- apoio ----
const cartaPublica = (c) => ({ id: c.id, nome: c.nome, emoji: c.emoji, raridade: c.raridade, colecao_id: c.colecao_id, meme_id: c.meme_id });

async function buscarCartas(db, ids) {
  const { rows } = await db.query('SELECT id, nome, emoji, raridade, colecao_id, meme_id FROM cartas WHERE id = ANY($1)', [ids]);
  return Object.fromEntries(rows.map((c) => [c.id, c]));
}

/** Motivos pelos quais a conta não pode trocar (lista vazia = apta): idade, gato salvo (cadastro completo), banimento e exclusão. */
export async function motivosInaptidao(db, usuarioId, minDias) {
  const { rows: [u] } = await db.query(
    `SELECT banido, removida_em, cadastro_completo_em, (criado_em <= now() - ($2::int * interval '1 day')) AS idade_ok
       FROM usuarios WHERE id = $1`, [usuarioId, minDias]);
  if (!u) return ['conta não encontrada'];
  const m = [];
  if (u.banido || u.removida_em) m.push('conta suspensa');
  if (!u.cadastro_completo_em) m.push('salve o seu gato (fim do cadastro) para trocar');
  if (!u.idade_ok) m.push(`a conta precisa ter pelo menos ${minDias} dias`);
  return m;
}

/** Quantidade que a pessoa tem de cada carta e quantas estão reservadas em ofertas abertas e bafos dela (view cartas_reservadas). */
export async function inventarioDe(db, usuarioId, cartaIds) {
  const [{ rows: inv }, { rows: res }] = await Promise.all([
    db.query('SELECT carta_id, quantidade FROM inventario_cartas WHERE usuario_id = $1 AND carta_id = ANY($2)', [usuarioId, cartaIds]),
    db.query('SELECT carta_id, n FROM cartas_reservadas WHERE usuario_id = $1 AND carta_id = ANY($2)', [usuarioId, cartaIds])
  ]);
  const qtd = Object.fromEntries(inv.map((i) => [i.carta_id, i.quantidade]));
  const reservada = Object.fromEntries(res.map((r) => [r.carta_id, r.n]));
  return (id) => ({ quantidade: qtd[id] || 0, reservada: reservada[id] || 0 });
}

/** Por que a pessoa NÃO pode entregar essa carta (null = pode). `pessoa` = 'voce' | 'outra'. */
export function motivoSemRepetida({ quantidade, reservada }, pessoa) {
  const sujeito = pessoa === 'voce' ? 'você' : 'a outra pessoa';
  if (quantidade === 0) return erro(409, 'sem_a_carta', pessoa === 'voce' ? 'você não tem essa carta' : 'a outra pessoa não tem a carta pedida');
  if (quantidade === 1) return erro(409, 'carta_unica', `carta única não sai do álbum (${sujeito} só tem uma)`);
  if (quantidade - 1 - reservada < 1) return erro(409, 'carta_reservada', `a repetida de ${sujeito} já está reservada em outra troca ou bafo`);
  return null;
}

const SQL_TROCA = `
  SELECT t.id, t.status, t.criado_em, t.expira_em, t.decidido_em, t.proponente_id, t.destinatario_id, t.aceito_por,
         p.apelido AS proponente, d.apelido AS destinatario, a.apelido AS aceito_por_apelido,
         co.id AS o_id, co.nome AS o_nome, co.emoji AS o_emoji, co.raridade AS o_raridade, co.colecao_id AS o_colecao_id, co.meme_id AS o_meme_id,
         cp.id AS p_id, cp.nome AS p_nome, cp.emoji AS p_emoji, cp.raridade AS p_raridade, cp.colecao_id AS p_colecao_id, cp.meme_id AS p_meme_id,
         t.apagadas
    FROM trocas t
    JOIN usuarios p ON p.id = t.proponente_id
    LEFT JOIN usuarios d ON d.id = t.destinatario_id
    LEFT JOIN usuarios a ON a.id = t.aceito_por
    LEFT JOIN cartas co ON co.id = t.carta_oferecida
    LEFT JOIN cartas cp ON cp.id = t.carta_pedida`; // sem carta_pedida = "qualquer uma que eu não tenha" (da mesma raridade)

// carta que saiu do álbum: a troca antiga continua no histórico com o que ficou guardado em trocas.apagadas
const cartaDaTroca = (r, p, lado) => (r[p + '_id'] != null
  ? { id: r[p + '_id'], nome: r[p + '_nome'], emoji: r[p + '_emoji'], raridade: r[p + '_raridade'], colecao_id: r[p + '_colecao_id'], meme_id: r[p + '_meme_id'] }
  : r.apagadas && r.apagadas[lado] ? { ...r.apagadas[lado], meme_id: null, apagada: true } : null);

function formatar(r, viewerId, moedasPorRaridade) {
  const eu = Number(viewerId), oferecida = cartaDaTroca(r, 'o', 'oferecida'), pedida = cartaDaTroca(r, 'p', 'pedida');
  return {
    id: Number(r.id), status: r.status, criado_em: r.criado_em, expira_em: r.expira_em, decidido_em: r.decidido_em,
    minha: Number(r.proponente_id) === eu,
    para_mim: r.destinatario_id != null && Number(r.destinatario_id) === eu,
    mural: r.destinatario_id == null,
    proponente: r.proponente, destinatario: r.destinatario, aceito_por: r.aceito_por_apelido,
    oferecida,
    qualquer: pedida == null,
    pedida,
    moedas_por_lado: moedasPorRaridade[oferecida && oferecida.raridade] || 0
  };
}

/**
 * Oferta "qualquer uma que eu não tenha": para cada { proponente, raridade, oferecida }, quais repetidas livres de `usuarioId` servem
 * (mesma raridade, que o proponente não tem no álbum). Devolve uma lista de ids por pedido, das que a pessoa tem mais cópias primeiro.
 */
async function servemPara(db, usuarioId, pedidos) {
  if (!pedidos.length) return [];
  const [{ rows: minhas }, { rows: deles }] = await Promise.all([
    db.query(
      `SELECT i.carta_id, c.raridade, i.quantidade - 1 - coalesce((SELECT r.n FROM cartas_reservadas r WHERE r.usuario_id = $1 AND r.carta_id = i.carta_id), 0) AS livres
         FROM inventario_cartas i JOIN cartas c ON c.id = i.carta_id WHERE i.usuario_id = $1 AND i.quantidade > 1`, [usuarioId]),
    db.query('SELECT usuario_id, carta_id FROM inventario_cartas WHERE usuario_id = ANY($1) AND quantidade > 0', [[...new Set(pedidos.map((p) => Number(p.proponente)))]])
  ]);
  const tem = new Set(deles.map((x) => x.usuario_id + ' ' + x.carta_id));
  const livres = minhas.filter((x) => Number(x.livres) > 0).sort((a, b) => b.livres - a.livres || (a.carta_id < b.carta_id ? -1 : 1));
  return pedidos.map((p) => livres.filter((x) => x.raridade === p.raridade && x.carta_id !== p.oferecida && !tem.has(p.proponente + ' ' + x.carta_id)).map((x) => x.carta_id));
}
const NADA_SERVE = () => erro(409, 'nenhuma_serve', 'nenhuma repetida sua dessa raridade falta no álbum de quem ofereceu');

/** O que a pessoa poderia aceitar de cada oferta (só leitura: a tela mostra o botão ou o motivo). Muda os itens: pode_aceitar, bloqueio e, na "qualquer", servem. */
async function marcarAceite(pool, usuarioId, itens, rows, contaMinDias) {
  const ids = [...new Set(itens.flatMap((i) => [i.oferecida.id, i.pedida?.id]).filter(Boolean))];
  const abertas = itens.map((i, k) => ({ i, r: rows[k] })).filter((x) => x.i.qualquer);
  const [meu, inapta, servem] = await Promise.all([inventarioDe(pool, usuarioId, ids), motivosInaptidao(pool, usuarioId, contaMinDias),
    servemPara(pool, usuarioId, abertas.map(({ i, r }) => ({ proponente: r.proponente_id, raridade: i.oferecida.raridade, oferecida: i.oferecida.id })))]);
  abertas.forEach(({ i }, k) => { i.servem = servem[k]; });
  for (const i of itens) {
    const e = inapta.length ? erro(403, 'conta_inapta', 'sua conta ainda não pode trocar: ' + inapta.join('; '))
      : (i.qualquer ? null : motivoSemRepetida(meu(i.pedida.id), 'voce'))
      || (meu(i.oferecida.id).quantidade > 0 ? erro(409, 'ja_tem_a_carta', 'você já tem a carta que receberia') : null)
      || (i.qualquer && !i.servem.length ? NADA_SERVE() : null);
    i.pode_aceitar = !e;
    i.bloqueio = e ? { codigo: e.codigo, erro: e.message } : null;
  }
}

async function trocaFormatada(db, id, viewerId, moedas) {
  const { rows: [r] } = await db.query(SQL_TROCA + ' WHERE t.id = $1', [id]);
  return formatar(r, viewerId, moedas);
}

// ---- criar ----
export async function criarTroca(pool, usuario, { carta_oferecida, carta_pedida, qualquer = false, destinatario = null }) {
  const oferecida = typeof carta_oferecida === 'string' ? carta_oferecida : '';
  const pedida = qualquer ? null : typeof carta_pedida === 'string' ? carta_pedida : '';
  if (!oferecida || pedida === '') throw erro(400, 'dados_invalidos', 'informe carta_oferecida e carta_pedida');
  if (oferecida === pedida) throw erro(422, 'mesma_carta', 'escolha duas cartas diferentes');
  if (destinatario != null && typeof destinatario !== 'string') throw erro(400, 'dados_invalidos', 'destinatario deve ser o apelido');
  await expirarVencidas(pool);
  return transacao(pool, async (cli) => {
    await travarUsuario(cli, usuario.id);
    const { regras, troca, moedas } = await regrasDaTroca(cli);
    if (!troca.ativa) throw erro(403, 'troca_desativada', 'as trocas estão desativadas no momento');
    const inapta = await motivosInaptidao(cli, usuario.id, troca.conta_min_dias);
    if (inapta.length) throw erro(403, 'conta_inapta', 'sua conta ainda não pode trocar: ' + inapta.join('; '));

    const cartas = await buscarCartas(cli, [oferecida, pedida].filter(Boolean));
    if (!cartas[oferecida] || (pedida && !cartas[pedida])) throw erro(404, 'carta_inexistente', 'carta não encontrada');
    const co = cartas[oferecida], cp = pedida ? cartas[pedida] : co; // qualquer uma: vale a raridade da oferecida
    if (troca.raridades_bloqueadas.includes(co.raridade) || troca.raridades_bloqueadas.includes(cp.raridade)) {
      throw erro(422, 'raridade_bloqueada', `cartas ${troca.raridades_bloqueadas.join(', ')} não entram na troca`);
    }
    if (co.raridade !== cp.raridade) throw erro(422, 'raridade_diferente', 'a troca é entre cartas da mesma raridade');

    const meu = await inventarioDe(cli, usuario.id, [oferecida, pedida].filter(Boolean));
    const semRepetida = motivoSemRepetida(meu(oferecida), 'voce');
    if (semRepetida) throw semRepetida;
    if (pedida && meu(pedida).quantidade > 0) throw erro(409, 'ja_tem_a_carta', 'você já tem a carta que quer receber: a troca precisa dar uma carta nova');

    const { rows: [ab] } = await cli.query(
      "SELECT count(*)::int AS n FROM trocas WHERE proponente_id = $1 AND status = 'aberta' AND expira_em > now()", [usuario.id]);
    if (ab.n >= troca.max_ofertas_abertas) {
      throw erro(409, 'limite_ofertas', `você já tem ${troca.max_ofertas_abertas} ofertas abertas; cancele alguma ou espere vencer`);
    }

    let destId = null;
    if (destinatario != null && destinatario.trim() !== '') {
      const { rows: [d] } = await cli.query(
        'SELECT id FROM usuarios WHERE lower(apelido) = lower($1) AND NOT banido AND removida_em IS NULL', [destinatario.trim()]);
      if (!d) throw erro(404, 'destinatario_invalido', 'pessoa não encontrada');
      if (Number(d.id) === Number(usuario.id)) throw erro(422, 'destinatario_invalido', 'você não pode propor troca para você mesmo');
      destId = Number(d.id);
      const inaptoD = await motivosInaptidao(cli, destId, troca.conta_min_dias);
      if (inaptoD.length) throw erro(409, 'destinatario_inapto', 'essa pessoa ainda não pode trocar');
      const dele = await inventarioDe(cli, destId, [oferecida, pedida].filter(Boolean));
      const q = pedida ? dele(pedida) : null;
      if (q && q.quantidade < 2) throw erro(409, q.quantidade === 0 ? 'destinatario_sem_a_carta' : 'destinatario_carta_unica', 'essa pessoa não tem a carta pedida como repetida');
      if (dele(oferecida).quantidade > 0) throw erro(409, 'destinatario_ja_tem', 'essa pessoa já tem a carta que você ofereceria');
      if (!pedida && !(await servemPara(cli, destId, [{ proponente: usuario.id, raridade: co.raridade, oferecida }]))[0].length) throw erro(409, 'destinatario_nada_serve', 'essa pessoa não tem repetida dessa raridade que falte no seu álbum');
    }

    const { rows: [t] } = await cli.query(
      `INSERT INTO trocas (proponente_id, destinatario_id, carta_oferecida, carta_pedida, expira_em)
       VALUES ($1, $2, $3, $4, now() + ($5::float8 * interval '1 hour')) RETURNING id`,
      [usuario.id, destId, oferecida, pedida, troca.validade_horas]);
    if (destId) await notificar(cli, destId, 'troca_proposta', '{ator} propôs uma troca de figurinhas para você', '/trocas.html#recebidas', usuario.id);
    return { troca: await trocaFormatada(cli, t.id, usuario.id, moedas) };
  });
}

// ---- listar ----
export const VISTAS = ['minhas', 'mural', 'recebidas'];

export async function listarTrocas(pool, usuario, { vista = 'minhas' } = {}) {
  if (!VISTAS.includes(vista)) throw erro(400, 'dados_invalidos', 'vista inválida (minhas, mural ou recebidas)');
  await expirarVencidas(pool);
  const { moedas, troca } = await regrasDaTroca(pool);
  let where, limite = 100;
  if (vista === 'mural') where = "t.status = 'aberta' AND t.destinatario_id IS NULL AND t.proponente_id <> $1";
  else if (vista === 'recebidas') where = "t.status = 'aberta' AND t.destinatario_id = $1";
  else { where = 't.proponente_id = $1 OR t.destinatario_id = $1 OR t.aceito_por = $1'; limite = 60; }
  const { rows } = await pool.query(`${SQL_TROCA} WHERE ${where} ORDER BY t.criado_em DESC, t.id DESC LIMIT ${limite}`, [usuario.id]);
  const itens = rows.map((r) => formatar(r, usuario.id, moedas));
  if (vista !== 'minhas' && itens.length) await marcarAceite(pool, usuario.id, itens, rows, troca.conta_min_dias);
  return { vista, itens };
}

// ---- ofertas de uma pessoa no mural (perfil público) ----
// O mural já é público para quem está logado; aqui só se filtra pelo dono do perfil. Quem visita logado recebe
// pode_aceitar/bloqueio como no mural; sem visitante, só a lista.
export const LIMITE_OFERTAS_PERFIL = 12;
export async function ofertasNoMural(pool, donoId, visitante = null) {
  const { moedas, troca } = await regrasDaTroca(pool);
  const { rows } = await pool.query(
    `${SQL_TROCA} WHERE t.status = 'aberta' AND t.destinatario_id IS NULL AND t.proponente_id = $1 AND t.expira_em > now()
      ORDER BY t.criado_em DESC, t.id DESC LIMIT ${LIMITE_OFERTAS_PERFIL}`, [donoId]);
  const vid = visitante ? Number(visitante.id) : 0;
  const itens = rows.map((r) => formatar(r, vid, moedas));
  if (vid && vid !== Number(donoId) && itens.length) await marcarAceite(pool, vid, itens, rows, troca.conta_min_dias);
  return itens;
}

// ---- limites do dia (contador das telas) ----
export async function limitesDoDia(pool, usuario, { agora = new Date() } = {}) {
  await expirarVencidas(pool);
  const { regras, troca, moedas, fuso } = await regrasDaTroca(pool);
  const ativ = regrasAtividade(regras);
  const dia = diaNoFuso(agora, fuso);
  const [{ rows: [feitas] }, { rows: [abertas] }, { rows: reservas }, { rows: hoje }, inapta, sequencia, voto, comentario] = await Promise.all([
    pool.query(
      `SELECT count(*)::int AS n FROM trocas WHERE status = 'aceita' AND (proponente_id = $1 OR aceito_por = $1)
          AND decidido_em >= ($3::date)::timestamp AT TIME ZONE $2 AND decidido_em < ($3::date + 1)::timestamp AT TIME ZONE $2`, [usuario.id, fuso, dia]),
    pool.query("SELECT count(*)::int AS n FROM trocas WHERE proponente_id = $1 AND status = 'aberta' AND expira_em > now()", [usuario.id]),
    pool.query('SELECT carta_id, n FROM cartas_reservadas WHERE usuario_id = $1', [usuario.id]),
    pool.query(
      `SELECT motivo, sum(valor)::int AS total FROM movimentos_moeda
        WHERE usuario_id = $1 AND valor > 0 AND motivo IN ('login_diario', 'streak', 'comentario', 'voto_meme', 'troca')
          AND criado_em >= ($3::date)::timestamp AT TIME ZONE $2 AND criado_em < ($3::date + 1)::timestamp AT TIME ZONE $2 GROUP BY motivo`, [usuario.id, fuso, dia]),
    motivosInaptidao(pool, usuario.id, troca.conta_min_dias),
    sequenciaDeLogin(pool, usuario.id, ativ.streak_tolerancia_dias),
    restanteDoDia(pool, usuario.id, 'voto_meme', dia, fuso, ativ.voto_max_dia),
    restanteDoDia(pool, usuario.id, 'comentario', dia, fuso, ativ.comentario_max_dia)
  ]);
  const porMotivo = Object.fromEntries(hoje.map((h) => [h.motivo, h.total]));
  let proximo = sequencia + 1;
  while (proximo % 7 !== 0 && proximo % 30 !== 0) proximo++;
  return {
    dia, fuso, ativa: troca.ativa,
    trocas: { feitas_hoje: feitas.n, max_por_dia: troca.max_por_dia, restantes: Math.max(0, troca.max_por_dia - feitas.n) },
    ofertas_abertas: { usadas: abertas.n, max: troca.max_ofertas_abertas },
    validade_horas: troca.validade_horas,
    par: { por_dia: troca.par_por_dia, por_semana: troca.par_por_semana },
    raridades_bloqueadas: troca.raridades_bloqueadas,
    moedas_por_troca: moedas,
    conta_apta: { apta: inapta.length === 0, motivos: inapta, idade_minima_dias: troca.conta_min_dias },
    reservadas: Object.fromEntries(reservas.map((r) => [r.carta_id, r.n])),
    moedas_hoje: {
      total: Object.values(porMotivo).reduce((s, v) => s + v, 0), por_motivo: porMotivo,
      comentario: { max: ativ.comentario_max_dia, restantes: comentario },
      voto: { max: ativ.voto_max_dia, restantes: voto }
    },
    sequencia: { dias: sequencia, proximo_bonus: { em_dias: proximo - sequencia, moedas: proximo % 30 === 0 ? ativ.streak_30 : ativ.streak_7 } }
  };
}

// ---- aceitar ----
async function concluidasNoDia(db, usuarioId, fuso, dia) {
  const { rows: [q] } = await db.query(
    `SELECT count(*)::int AS n FROM trocas WHERE status = 'aceita' AND (proponente_id = $1 OR aceito_por = $1)
        AND to_char(decidido_em AT TIME ZONE $2, 'YYYY-MM-DD') = $3`, [usuarioId, fuso, dia]);
  return q.n;
}

export async function aceitarTroca(pool, usuario, trocaId, { agora = new Date(), carta_entregue = null } = {}) {
  await expirarVencidas(pool);
  const resultado = await transacao(pool, async (cli) => {
    const { rows: [t0] } = await cli.query('SELECT proponente_id, destinatario_id FROM trocas WHERE id = $1', [trocaId]);
    if (!t0 || (t0.destinatario_id != null && Number(t0.destinatario_id) !== Number(usuario.id) && Number(t0.proponente_id) !== Number(usuario.id))) {
      throw erro(404, 'oferta_inexistente', 'oferta não encontrada');
    }
    const proponenteId = Number(t0.proponente_id), aceitanteId = Number(usuario.id);
    if (proponenteId === aceitanteId) throw erro(409, 'propria_oferta', 'você não pode aceitar a sua própria oferta');

    // travas: usuários em ordem de id (mesmo padrão de envios.js), depois a troca e as linhas do inventário
    for (const id of [proponenteId, aceitanteId].sort((a, b) => a - b)) await travarUsuario(cli, id);
    const { rows: [t] } = await cli.query(
      `SELECT id, status, carta_oferecida, carta_pedida, destinatario_id, (expira_em <= now()) AS vencida FROM trocas WHERE id = $1 FOR UPDATE`, [trocaId]);
    if (t.status !== 'aberta') {
      throw erro(409, t.status === 'expirada' ? 'oferta_expirada' : 'oferta_encerrada', t.status === 'expirada' ? 'essa oferta expirou' : 'essa oferta não está mais aberta');
    }
    if (t.vencida) throw erro(409, 'oferta_expirada', 'essa oferta expirou');
    // "qualquer uma que eu não tenha": quem aceita diz qual repetida entrega; dali em diante é uma troca como as outras
    const aberta = t.carta_pedida == null;
    if (aberta) {
      if (typeof carta_entregue !== 'string' || !carta_entregue) throw erro(400, 'escolha_a_carta', 'escolha qual repetida você entrega');
      if (carta_entregue === t.carta_oferecida) throw erro(422, 'mesma_carta', 'escolha duas cartas diferentes');
      if (!(await buscarCartas(cli, [carta_entregue]))[carta_entregue]) throw erro(404, 'carta_inexistente', 'carta não encontrada');
      t.carta_pedida = carta_entregue;
    }
    const { regras, troca, moedas, fuso } = await regrasDaTroca(cli);
    if (!troca.ativa) throw erro(403, 'troca_desativada', 'as trocas estão desativadas no momento');

    const ordenadas = [{ u: proponenteId, c: t.carta_oferecida }, { u: proponenteId, c: t.carta_pedida }, { u: aceitanteId, c: t.carta_oferecida }, { u: aceitanteId, c: t.carta_pedida }]
      .sort((a, b) => a.u - b.u || (a.c < b.c ? -1 : 1));
    for (const x of ordenadas) await cli.query('SELECT 1 FROM inventario_cartas WHERE usuario_id = $1 AND carta_id = $2 FOR UPDATE', [x.u, x.c]);

    // contas aptas dos dois lados
    const inaptaA = await motivosInaptidao(cli, aceitanteId, troca.conta_min_dias);
    if (inaptaA.length) throw erro(403, 'conta_inapta', 'sua conta ainda não pode trocar: ' + inaptaA.join('; '));
    const inaptaP = await motivosInaptidao(cli, proponenteId, troca.conta_min_dias);
    if (inaptaP.length) throw erro(409, 'proponente_inapto', 'quem fez a oferta não pode trocar agora');

    const cartas = await buscarCartas(cli, [t.carta_oferecida, t.carta_pedida]);
    const co = cartas[t.carta_oferecida], cp = cartas[t.carta_pedida];
    if (troca.raridades_bloqueadas.includes(co.raridade) || troca.raridades_bloqueadas.includes(cp.raridade)) throw erro(422, 'raridade_bloqueada', 'essa raridade não entra mais na troca');
    if (co.raridade !== cp.raridade) throw erro(422, 'raridade_diferente', 'a troca é entre cartas da mesma raridade');

    // revalida o inventário dos dois lados
    const prop = await inventarioDe(cli, proponenteId, [t.carta_oferecida, t.carta_pedida]);
    const aceit = await inventarioDe(cli, aceitanteId, [t.carta_oferecida, t.carta_pedida]);
    // o proponente: a reserva desta oferta é dele, então basta ter excedente (quantidade >= 2)
    const pOf = prop(t.carta_oferecida);
    if (pOf.quantidade < 2) throw erro(409, 'proponente_sem_repetida', 'quem fez a oferta não tem mais essa repetida');
    if (prop(t.carta_pedida).quantidade > 0) throw erro(409, 'proponente_ja_tem', 'quem fez a oferta já tem a carta que você entregaria');
    const semRepetida = motivoSemRepetida(aceit(t.carta_pedida), 'voce');
    if (semRepetida) throw semRepetida;
    if (aceit(t.carta_oferecida).quantidade > 0) throw erro(409, 'ja_tem_a_carta', 'você já tem a carta que receberia: a troca precisa dar uma carta nova');

    // limites: concluídas por dia (dos dois lados) e por par
    const dia = diaNoFuso(agora, fuso);
    if (await concluidasNoDia(cli, aceitanteId, fuso, dia) >= troca.max_por_dia) throw erro(409, 'limite_diario', `você já fez ${troca.max_por_dia} trocas hoje`);
    if (await concluidasNoDia(cli, proponenteId, fuso, dia) >= troca.max_por_dia) throw erro(409, 'limite_diario_outro', 'quem fez a oferta já atingiu o limite de trocas de hoje');
    const { rows: [par] } = await cli.query(
      `SELECT count(*) FILTER (WHERE to_char(decidido_em AT TIME ZONE $3, 'YYYY-MM-DD') = $4)::int AS dia,
              count(*) FILTER (WHERE decidido_em > now() - interval '7 days')::int AS semana
         FROM trocas WHERE status = 'aceita'
          AND ((proponente_id = $1 AND aceito_por = $2) OR (proponente_id = $2 AND aceito_por = $1))`, [proponenteId, aceitanteId, fuso, dia]);
    if (par.dia >= troca.par_por_dia) throw erro(409, 'limite_par', 'você já trocou com essa pessoa hoje');
    if (par.semana >= troca.par_por_semana) throw erro(409, 'limite_par', 'você já trocou com essa pessoa vezes demais nesta semana');

    // a troca em si (os UPDATEs com guarda são a última barreira: nunca deixam a quantidade abaixo de 1)
    const tira = async (u, c) => {
      const r = await cli.query('UPDATE inventario_cartas SET quantidade = quantidade - 1 WHERE usuario_id = $1 AND carta_id = $2 AND quantidade >= 2', [u, c]);
      if (r.rowCount !== 1) throw erro(409, 'carta_unica', 'carta única não sai do álbum');
    };
    const poe = (u, c) => cli.query(
      `INSERT INTO inventario_cartas (usuario_id, carta_id, quantidade) VALUES ($1, $2, 1)
       ON CONFLICT (usuario_id, carta_id) DO UPDATE SET quantidade = inventario_cartas.quantidade + 1`, [u, c]);
    await tira(proponenteId, t.carta_oferecida); await poe(proponenteId, t.carta_pedida);
    await tira(aceitanteId, t.carta_pedida); await poe(aceitanteId, t.carta_oferecida);
    await cli.query("UPDATE trocas SET status = 'aceita', aceito_por = $2, carta_pedida = $3, decidido_em = now() WHERE id = $1", [trocaId, aceitanteId, t.carta_pedida]);
    await notificar(cli, proponenteId, 'troca_aceita', '{ator} aceitou a sua troca: a figurinha nova já está no seu álbum', '/trocas.html#minhas', aceitanteId);

    // moeda e XP pelo razão, para os dois lados (a troca já está dentro do limite diário: foi conferido acima)
    const pagar = async (uid, recebida) => {
      const razao = criarRazao(cli, uid);
      await razao.moedas(moedas[recebida.raridade] || 0, 'troca', String(t.id));
      await razao.xp(troca.xp, 'troca', String(t.id));
      await razao.xp(regras.xp_ganho.carta_nova?.[recebida.raridade] || 0, 'carta_nova', recebida.id);
      const completas = await pagarColecoesCompletas(cli, razao, uid, [recebida.colecao_id], regras);
      const carteira = await razao.aplicar();
      return { razao, completas, carteira };
    };
    const rp = await pagar(proponenteId, cp);
    const ra = await pagar(aceitanteId, co);
    return {
      troca: await trocaFormatada(cli, t.id, aceitanteId, moedas),
      recebeu: cartaPublica(co), entregou: cartaPublica(cp),
      moedas_ganhas: ra.razao.soma.moedas, xp_ganho: ra.razao.soma.xp, colecoes_completas: ra.completas, carteira: ra.carteira,
      _log: { proponente: proponenteId, aceitante: aceitanteId, oferecida: co.id, pedida: cp.id, moedas: [rp.razao.soma.moedas, ra.razao.soma.moedas] }
    };
  });
  const { _log, ...saida } = resultado;
  // log depois do COMMIT: um erro ao gravar o log não pode desfazer (nem abortar) a troca já feita
  await auditar({ pool, usuario }, 'troca.aceitar', 'trocas:' + saida.troca.id, _log);
  return saida;
}

// ---- recusar / cancelar ----
async function encerrar(pool, usuario, trocaId, { quem, novoStatus }) {
  await expirarVencidas(pool);
  return transacao(pool, async (cli) => {
    await travarUsuario(cli, usuario.id);
    const { rows: [t] } = await cli.query('SELECT id, status, proponente_id, destinatario_id FROM trocas WHERE id = $1 FOR UPDATE', [trocaId]);
    const dono = t && Number(t[quem]) === Number(usuario.id);
    if (!dono) throw erro(404, 'oferta_inexistente', 'oferta não encontrada');
    if (t.status !== 'aberta') throw erro(409, t.status === 'expirada' ? 'oferta_expirada' : 'oferta_encerrada', 'essa oferta não está mais aberta');
    await cli.query('UPDATE trocas SET status = $2, decidido_em = now() WHERE id = $1', [trocaId, novoStatus]);
    if (novoStatus === 'recusada') await notificar(cli, t.proponente_id, 'troca_recusada', '{ator} recusou a sua proposta de troca', '/trocas.html#minhas', usuario.id);
    const { moedas } = await regrasDaTroca(cli);
    return { troca: await trocaFormatada(cli, trocaId, usuario.id, moedas) };
  });
}
/** Só quem recebeu a proposta direta recusa. */
export const recusarTroca = (pool, usuario, id) => encerrar(pool, usuario, id, { quem: 'destinatario_id', novoStatus: 'recusada' });
/** Só quem fez a oferta cancela; a carta é liberada da reserva na hora. */
export const cancelarTroca = (pool, usuario, id) => encerrar(pool, usuario, id, { quem: 'proponente_id', novoStatus: 'cancelada' });
