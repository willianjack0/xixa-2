// Bafo: disputa de figurinhas repetidas entre duas pessoas, sem precisar das duas ao mesmo tempo.
//
// Quem chama casa 1, 3 ou 5 repetidas e joga primeiro; quem encara casa as mesmas raridades e bate no MESMO monte (mesma semente),
// vendo uma batida gravada do outro depois de cada batida sua. Mais pontos ganha e leva as figurinhas do outro que virou.
//
// Regras de ouro (as mesmas de trocas.js):
//  1. O servidor decide tudo: guarda cada batida na hora em que ela acontece e refaz a partida com bafo-regras.js (cópia idêntica do
//     arquivo do site; tests/bafo-regras.test.js confere). A tela nunca diz quem ganhou nem o que virou.
//  2. Carta única nunca sai: só entra repetida livre (quantidade - 1 - reservada). O que foi casado fica reservado até o fim.
//  3. Uma tentativa só: a batida gravada não volta. Quem sai no meio (ou some por minutos_parado) perde as batidas que faltam.
//  4. As batidas de quem chamou só saem do servidor uma a uma, conforme quem encara vai batendo. Os pontos, só no fim.
//  5. Todo número vem de regras_economia.bafo; os padrões abaixo só cobrem chave ausente. Nenhum cron: tudo que venceu fecha na leitura.
import { randomInt } from 'node:crypto';
import { auditar } from '../lib/auditoria.js';
import { notificar } from '../lib/notificacoes.js';
import { ErroNegocio, transacao, travarUsuario, criarRazao, carregarRegras, diaNoFuso, pagarColecoesCompletas } from './servico.js';
import { motivosInaptidao, inventarioDe, motivoSemRepetida } from './trocas.js';
import './bafo-regras.js';

const R = globalThis.BafoRegras;
export const TAMANHOS = [1, 3, 5];
export const BAFO_PADRAO = {
  ativa: true, max_por_dia: 3, validade_horas: 48, par_por_dia: 2, par_por_semana: 5, conta_min_dias: 3,
  raridades_bloqueadas: ['Mítico'], minutos_parado: 10
};
const LINK = '/album.html?bafo';
const FORA = 100; // batida que não aconteceu: vale como a volta inteira, sempre fora do dourado
// Tempo real: a tela pede a vez (POST …/vez) antes de o giz sair, e o servidor guarda a hora. A batida só vale se chegar depois de o giz
// ter tido tempo de chegar onde a pessoa diz que soltou (pc% da volta). Sem isso, um script mandava todas as batidas na mosca de uma vez.
// A folga cobre só arredondamento: a vez é marcada antes de o giz sair e a batida chega depois de soltar, então quem joga de verdade sempre passa.
const FOLGA_MS = 25;
const MOSCAS_SUSPEITAS = 3; // partida com 3 ou mais batidas, todas na mosca: vai para a auditoria (a equipe olha; ninguém perde nada sozinho)

const erro = (status, codigo, mensagem) => new ErroNegocio(status, mensagem, codigo);
const quantas = (n) => (n === 1 ? '1 figurinha' : `${n} figurinhas`);

async function regrasDoBafo(db) {
  const regras = await carregarRegras(db);
  return { regras, bafo: { ...BAFO_PADRAO, ...(regras.bafo || {}) }, fuso: regras.limites.fuso };
}

// ---- partida ----
const SQL_BAFO = `
  SELECT b.*, (extract(epoch FROM clock_timestamp() - b.vez_em) * 1000)::float8 AS vez_ms, (b.expira_em <= now()) AS vencida, (b.ativo_em < now() - ($2::float8 * interval '1 minute')) AS parada,
         greatest(1, ceil(extract(epoch FROM b.expira_em - now()) / 3600))::int AS horas,
         a.apelido AS a_apelido, a.avatar_gato AS a_gato, d.apelido AS b_apelido, d.avatar_gato AS b_gato, c.apelido AS c_apelido, c.avatar_gato AS c_gato,
         (SELECT jsonb_agg(jsonb_build_object('lado', k.lado, 'id', k.carta_id, 'r', k.raridade) ORDER BY k.lado, k.vaga) FROM bafo_cartas k WHERE k.bafo_id = b.id) AS cartas
    FROM bafos b
    JOIN usuarios a ON a.id = b.desafiante_id
    LEFT JOIN usuarios d ON d.id = b.desafiado_id
    LEFT JOIN usuarios c ON c.id = b.chamado_id`;

function arrumar(r) {
  const lado = (l) => (r.cartas || []).filter((c) => c.lado === l).map((c) => ({ id: c.id, r: c.r }));
  return { ...r, id: Number(r.id), desafiante_id: Number(r.desafiante_id), desafiado_id: r.desafiado_id && Number(r.desafiado_id), chamado_id: r.chamado_id && Number(r.chamado_id),
    batidas_a: r.batidas_a.map(Number), batidas_b: r.batidas_b.map(Number), a: lado('a'), b: lado('b') };
}
async function carregar(db, id, bafo) {
  const { rows: [r] } = await db.query(SQL_BAFO + ' WHERE b.id = $1', [id, bafo.minutos_parado]);
  return r ? arrumar(r) : null;
}
/** Trava a partida depois de quem joga (usuários sempre primeiro e em ordem de id, como nas trocas). */
async function travar(cli, id, bafo, { usuarios = true } = {}) {
  const { rows: [q] } = await cli.query('SELECT desafiante_id, desafiado_id FROM bafos WHERE id = $1', [id]);
  if (!q) return null;
  if (usuarios) for (const u of [q.desafiante_id, q.desafiado_id].filter(Boolean).map(Number).sort((x, y) => x - y)) await travarUsuario(cli, u);
  await cli.query('SELECT 1 FROM bafos WHERE id = $1 FOR UPDATE', [id]);
  return carregar(cli, id, bafo);
}

/** O monte visto por quem chamou. Enquanto ninguém encarou, o outro lado é só a raridade (as mesmas). */
const monteDe = (b) => R.monte(b.a, b.b.length ? b.b : b.a.map((c) => ({ r: c.r })), b.semente);
const acabou = (b, batidas) => batidas.length >= b.tamanho || R.jogar(monteDe(b), b.semente, batidas).viradas.length >= b.tamanho * 2;
const completar = (b, batidas) => [...batidas, ...Array(Math.max(0, b.tamanho - batidas.length)).fill(FORA)];

/** Quem chamou terminou: a mesa abre (e a pessoa chamada fica sabendo). */
async function abrirMesa(cli, b, bafo) {
  const { pontos } = R.jogar(monteDe(b), b.semente, b.batidas_a);
  await cli.query("UPDATE bafos SET status = 'aberto', pontos_a = $2, ativo_em = now(), expira_em = now() + ($3::float8 * interval '1 hour') WHERE id = $1", [b.id, pontos, bafo.validade_horas]);
  if (b.chamado_id) await notificar(cli, b.chamado_id, 'bafo_chamou', `{ator} te chamou para um bafo valendo ${quantas(b.tamanho)}`, LINK, b.desafiante_id);
  return pontos;
}

/** Os dois jogaram: refaz as duas partidas, decide e passa as figurinhas. Roda com os dois usuários e a partida travados. */
async function decidir(cli, b, regras, { semVer = false } = {}) {
  const L = monteDe(b), ra = R.jogar(L, b.semente, b.batidas_a), rb = R.jogar(L, b.semente, b.batidas_b), v = R.venceu(ra, rb);
  // a = "eu" no monte de quem chamou: quem ganhou leva só o que era do outro E ele virou
  const lado = v > 0 ? 'b' : 'a', virou = v > 0 ? ra : rb, dono = v > 0 ? 'ele' : 'eu';
  const vagas = v ? virou.viradas.filter((k) => k.dono === dono).map((k) => Number(k.vaga.replace(/\D/g, ''))) : [];
  const de = v > 0 ? b.desafiado_id : b.desafiante_id, para = v > 0 ? b.desafiante_id : b.desafiado_id, levadas = [];
  let ganhos = null;
  if (vagas.length) {
    const ids = vagas.map((i) => b[lado][i].id).filter(Boolean).sort();
    for (const u of [de, para].sort((x, y) => x - y)) await cli.query('SELECT 1 FROM inventario_cartas WHERE usuario_id = $1 AND carta_id = ANY($2) ORDER BY carta_id FOR UPDATE', [u, ids]);
    const { rows: ja } = await cli.query('SELECT carta_id FROM inventario_cartas WHERE usuario_id = $1 AND carta_id = ANY($2) AND quantidade > 0', [para, ids]);
    const tinha = new Set(ja.map((x) => x.carta_id));
    const { rows: infos } = await cli.query('SELECT id, raridade, colecao_id FROM cartas WHERE id = ANY($1)', [ids]);
    const info = Object.fromEntries(infos.map((c) => [c.id, c]));
    for (const i of vagas) {
      const c = b[lado][i];
      if (!c.id || !info[c.id]) continue; // figurinha que saiu do álbum no meio do caminho
      // a guarda é a última barreira: a primeira cópia nunca sai (a reserva já garante a repetida)
      const tirou = await cli.query('UPDATE inventario_cartas SET quantidade = quantidade - 1 WHERE usuario_id = $1 AND carta_id = $2 AND quantidade >= 2', [de, c.id]);
      if (tirou.rowCount !== 1) continue;
      await cli.query(
        `INSERT INTO inventario_cartas (usuario_id, carta_id, quantidade) VALUES ($1, $2, 1)
         ON CONFLICT (usuario_id, carta_id) DO UPDATE SET quantidade = inventario_cartas.quantidade + 1`, [para, c.id]);
      await cli.query('UPDATE bafo_cartas SET mudou = true WHERE bafo_id = $1 AND lado = $2 AND vaga = $3', [b.id, lado, i]);
      levadas.push(c.id);
    }
    // a partida não paga moeda nem XP; figurinha nova no álbum vale o mesmo que vale no pacote e na troca (uma vez por carta)
    const novas = [...new Set(levadas)].filter((id) => !tinha.has(id));
    if (novas.length) {
      const razao = criarRazao(cli, para);
      for (const id of novas) await razao.xp(regras.xp_ganho.carta_nova?.[info[id].raridade] || 0, 'carta_nova', id);
      const completas = await pagarColecoesCompletas(cli, razao, para, novas.map((id) => info[id].colecao_id), regras);
      ganhos = { usuario: para, xp_ganho: razao.soma.xp, moedas_ganhas: razao.soma.moedas, colecoes_completas: completas, carteira: await razao.aplicar() };
    }
  }
  await cli.query(
    "UPDATE bafos SET status = 'decidido', vencedor = $2, pontos_a = $3, pontos_b = $4, ativo_em = now(), decidido_em = now() WHERE id = $1",
    [b.id, v > 0 ? 'a' : v < 0 ? 'b' : 'empate', ra.pontos, rb.pontos]);
  const n = levadas.length, texto = (ganhou) => (!v ? 'deu empate, cada um fica com as suas' : ganhou ? (n ? `você ganhou e levou ${quantas(n)}!` : 'você ganhou, mas não virou nenhuma') : n ? `você perdeu ${quantas(n)}` : 'você perdeu, mas ficou com as suas');
  // sem contar quem ganhou: a graça é abrir o placar
  await notificar(cli, b.desafiante_id, 'bafo_resultado', '{ator} encarou o seu bafo. Veja quem levou!', `${LINK}=${b.id}`, b.desafiado_id);
  // a partida fechou sozinha (quem encarou sumiu no meio): ele precisa saber o que aconteceu
  if (semVer) await notificar(cli, b.desafiado_id, 'bafo_resultado', `O seu bafo contra {ator} acabou: ${texto(v < 0)}`, `${LINK}=${b.id}`, b.desafiante_id);
  return { levadas, ganhos, _log: { desafiante: b.desafiante_id, desafiado: b.desafiado_id, pontos: [ra.pontos, rb.pontos], vencedor: v, levadas } };
}

/** Fecha o que venceu ou ficou parado. Idempotente; roda antes de qualquer leitura/escrita. */
export async function expirarBafos(pool) {
  await pool.query("UPDATE bafos SET status = 'expirado', decidido_em = now() WHERE status = 'aberto' AND expira_em <= now()");
  const { regras, bafo } = await regrasDoBafo(pool);
  const { rows } = await pool.query(
    "SELECT id FROM bafos WHERE status IN ('jogando', 'disputa') AND ativo_em < now() - ($1::float8 * interval '1 minute') ORDER BY id LIMIT 40", [bafo.minutos_parado]);
  for (const { id } of rows) {
    const log = await transacao(pool, async (cli) => {
      const b = await travar(cli, id, bafo);
      if (!b || !b.parada || !['jogando', 'disputa'].includes(b.status)) return null; // outra requisição já fechou
      if (b.status === 'jogando') {
        // não chegou a bater: a partida não existiu (não gasta o dia e as figurinhas voltam)
        if (!b.batidas_a.length) { await cli.query("UPDATE bafos SET status = 'cancelado', decidido_em = now() WHERE id = $1", [id]); return null; }
        b.batidas_a = completar(b, b.batidas_a);
        await cli.query('UPDATE bafos SET batidas_a = $2 WHERE id = $1', [id, b.batidas_a]);
        await abrirMesa(cli, b, bafo);
        return null;
      }
      if (!b.batidas_b.length) { // encarou e não bateu nenhuma vez (caiu a internet): a mesa volta a ficar aberta
        await cli.query("DELETE FROM bafo_cartas WHERE bafo_id = $1 AND lado = 'b'", [id]);
        await cli.query("UPDATE bafos SET status = 'aberto', desafiado_id = NULL, encarado_em = NULL, ativo_em = now() WHERE id = $1", [id]);
        return null;
      }
      b.batidas_b = completar(b, b.batidas_b);
      await cli.query('UPDATE bafos SET batidas_b = $2 WHERE id = $1', [id, b.batidas_b]);
      return (await decidir(cli, b, regras, { semVer: true }))._log;
    });
    if (log) await auditar({ pool, usuario: null }, 'bafo.decidir', 'bafos:' + id, { ...log, parado: true });
  }
}

// ---- limites ----
async function jogadosHoje(db, usuarioId, fuso, dia) {
  const { rows: [q] } = await db.query(
    `SELECT count(*)::int AS n FROM bafos
      WHERE (desafiante_id = $1 AND status NOT IN ('recusado', 'cancelado') AND to_char(criado_em AT TIME ZONE $2, 'YYYY-MM-DD') = $3)
         OR (desafiado_id = $1 AND status IN ('disputa', 'decidido') AND to_char(encarado_em AT TIME ZONE $2, 'YYYY-MM-DD') = $3)`, [usuarioId, fuso, dia]);
  return q.n;
}
async function conferirPar(db, x, y, { bafo, fuso, dia, menos = 0 }) {
  const { rows: [q] } = await db.query(
    `SELECT count(*) FILTER (WHERE to_char(coalesce(encarado_em, criado_em) AT TIME ZONE $3, 'YYYY-MM-DD') = $4)::int AS dia,
            count(*) FILTER (WHERE coalesce(encarado_em, criado_em) > now() - interval '7 days')::int AS semana
       FROM bafos WHERE status IN ('jogando', 'aberto', 'disputa', 'decidido') AND id <> $5
        AND ((desafiante_id = $1 AND coalesce(desafiado_id, chamado_id) = $2) OR (desafiante_id = $2 AND coalesce(desafiado_id, chamado_id) = $1))`, [x, y, fuso, dia, menos]);
  if (q.dia >= bafo.par_por_dia) throw erro(409, 'limite_par', `vocês dois já jogaram ${bafo.par_por_dia} vezes hoje`);
  if (q.semana >= bafo.par_por_semana) throw erro(409, 'limite_par', `vocês dois já jogaram ${bafo.par_por_semana} vezes nesta semana`);
}
/** Confere o que vale para os dois lados: jogo ligado, conta apta, uma partida por vez e o limite do dia. */
async function conferirQuemJoga(cli, usuarioId, { bafo, fuso, dia }) {
  if (!bafo.ativa) throw erro(403, 'bafo_desativado', 'o bafo está desligado no momento');
  const inapta = await motivosInaptidao(cli, usuarioId, bafo.conta_min_dias);
  if (inapta.length) throw erro(403, 'conta_inapta', 'sua conta ainda não pode jogar bafo: ' + inapta.join('; '));
  const { rows: [e] } = await cli.query("SELECT 1 FROM bafos WHERE (desafiante_id = $1 AND status = 'jogando') OR (desafiado_id = $1 AND status = 'disputa') LIMIT 1", [usuarioId]);
  if (e) throw erro(409, 'ja_jogando', 'você tem um bafo no meio: termine ele primeiro');
  if (await jogadosHoje(cli, usuarioId, fuso, dia) >= bafo.max_por_dia) throw erro(409, 'limite_diario', `você já jogou ${bafo.max_por_dia} bafos hoje`);
}
/** As figurinhas casadas: existem, são diferentes, não são de raridade bloqueada e a pessoa tem repetida livre. Devolve [{ id, r }] na ordem pedida. */
async function conferirCartas(cli, usuarioId, ids, bafo) {
  if (!Array.isArray(ids) || !ids.every((i) => typeof i === 'string' && i && i.length <= 80)) throw erro(400, 'dados_invalidos', 'informe as figurinhas');
  if (!TAMANHOS.includes(ids.length)) throw erro(422, 'tamanho_invalido', 'case 1, 3 ou 5 figurinhas');
  if (new Set(ids).size !== ids.length) throw erro(422, 'carta_repetida', 'escolha figurinhas diferentes');
  const { rows } = await cli.query('SELECT id, raridade FROM cartas WHERE id = ANY($1)', [ids]);
  const r = Object.fromEntries(rows.map((c) => [c.id, c.raridade]));
  if (rows.length !== ids.length) throw erro(404, 'carta_inexistente', 'figurinha não encontrada');
  if (ids.some((i) => bafo.raridades_bloqueadas.includes(r[i]))) throw erro(422, 'raridade_bloqueada', `${bafo.raridades_bloqueadas.join(', ')} não entra no bafo`);
  const meu = await inventarioDe(cli, usuarioId, ids);
  for (const i of ids) { const e = motivoSemRepetida(meu(i), 'voce'); if (e) throw e; }
  return ids.map((i) => ({ id: i, r: r[i] }));
}
const casar = (cli, id, lado, cartas) => cli.query(
  'INSERT INTO bafo_cartas (bafo_id, lado, vaga, carta_id, raridade) SELECT $1, $2, o - 1, c, r FROM unnest($3::text[], $4::text[]) WITH ORDINALITY AS t(c, r, o)',
  [id, lado, cartas.map((c) => c.id), cartas.map((c) => c.r)]);

// ---- chamar ----
export async function criarBafo(pool, usuario, { cartas, para = null }, { agora = new Date() } = {}) {
  if (para != null && typeof para !== 'string') throw erro(400, 'dados_invalidos', 'para deve ser o apelido');
  await expirarBafos(pool);
  return transacao(pool, async (cli) => {
    await travarUsuario(cli, usuario.id);
    const { bafo, fuso } = await regrasDoBafo(cli), dia = diaNoFuso(agora, fuso);
    await conferirQuemJoga(cli, usuario.id, { bafo, fuso, dia });
    const minhas = await conferirCartas(cli, usuario.id, cartas, bafo);
    let chamado = null;
    if (para != null && para.trim() !== '') {
      const { rows: [d] } = await cli.query('SELECT id FROM usuarios WHERE lower(apelido) = lower($1) AND NOT banido AND removida_em IS NULL', [para.trim().replace(/^@/, '')]);
      if (!d) throw erro(404, 'pessoa_invalida', 'pessoa não encontrada');
      chamado = Number(d.id);
      if (chamado === Number(usuario.id)) throw erro(422, 'pessoa_invalida', 'você não pode chamar você mesmo');
      if ((await motivosInaptidao(cli, chamado, bafo.conta_min_dias)).length) throw erro(409, 'pessoa_inapta', 'essa pessoa ainda não pode jogar bafo');
      await conferirPar(cli, Number(usuario.id), chamado, { bafo, fuso, dia });
      // sem repetida livre dessas raridades a pessoa não teria como encarar: melhor saber antes de gastar a jogada
      const { rows } = await cli.query(
        `SELECT c.raridade, count(*)::int AS n FROM inventario_cartas i JOIN cartas c ON c.id = i.carta_id
           LEFT JOIN cartas_reservadas r ON r.usuario_id = i.usuario_id AND r.carta_id = i.carta_id
          WHERE i.usuario_id = $1 AND i.quantidade - 1 - coalesce(r.n, 0) > 0 GROUP BY c.raridade`, [chamado]);
      const tem = Object.fromEntries(rows.map((x) => [x.raridade, x.n]));
      if (minhas.some((m) => (tem[m.r] || 0) < minhas.filter((o) => o.r === m.r).length)) throw erro(409, 'pessoa_sem_repetidas', 'essa pessoa não tem repetidas dessas raridades para casar com as suas');
    }
    const semente = randomInt(1, 2 ** 31 - 1);
    const { rows: [b] } = await cli.query(
      "INSERT INTO bafos (desafiante_id, chamado_id, tamanho, semente, expira_em) VALUES ($1, $2, $3, $4, now() + ($5::float8 * interval '1 hour')) RETURNING id",
      [usuario.id, chamado, minhas.length, semente, bafo.validade_horas]);
    await casar(cli, b.id, 'a', minhas);
    return { id: Number(b.id), semente };
  });
}

// ---- encarar ----
export async function encararBafo(pool, usuario, id, { cartas }, { agora = new Date() } = {}) {
  await expirarBafos(pool);
  return transacao(pool, async (cli) => {
    const eu = Number(usuario.id), { rows: [q] } = await cli.query('SELECT desafiante_id, chamado_id FROM bafos WHERE id = $1', [id]);
    if (!q || (q.chamado_id != null && ![Number(q.chamado_id), Number(q.desafiante_id)].includes(eu))) throw erro(404, 'bafo_inexistente', 'bafo não encontrado');
    const outro = Number(q.desafiante_id);
    if (outro === eu) throw erro(409, 'proprio_bafo', 'você não pode encarar o seu próprio bafo');
    for (const u of [outro, eu].sort((x, y) => x - y)) await travarUsuario(cli, u);
    const { bafo, fuso } = await regrasDoBafo(cli), dia = diaNoFuso(agora, fuso), b = await travar(cli, id, bafo, { usuarios: false });
    if (b.status === 'disputa') throw erro(409, 'bafo_ocupado', 'alguém chegou antes nesse bafo');
    if (b.status !== 'aberto' || b.vencida) throw erro(409, 'bafo_encerrado', 'esse bafo não está mais aberto');
    await conferirQuemJoga(cli, eu, { bafo, fuso, dia });
    if ((await motivosInaptidao(cli, outro, bafo.conta_min_dias)).length) throw erro(409, 'pessoa_inapta', 'quem montou esse bafo não pode jogar agora');
    await conferirPar(cli, eu, outro, { bafo, fuso, dia, menos: b.id });
    const minhas = await conferirCartas(cli, eu, cartas, bafo);
    // cada figurinha minha ocupa a vaga de uma da mesma raridade: assim o monte é igual para os dois
    const sobra = [...minhas], ordem = b.a.map((c) => { const i = sobra.findIndex((m) => m.r === c.r); return i < 0 ? null : sobra.splice(i, 1)[0]; });
    if (sobra.length || ordem.some((c) => !c)) throw erro(422, 'raridade_diferente', 'case as mesmas raridades');
    await casar(cli, b.id, 'b', ordem);
    await cli.query("UPDATE bafos SET status = 'disputa', desafiado_id = $2, encarado_em = now(), ativo_em = now() WHERE id = $1", [b.id, eu]);
    return { id: b.id, semente: b.semente, minhas: ordem, dele: b.a };
  });
}

// ---- bater ----
/** O placar visto por uma das pessoas. A tela refaz as duas partidas com o mesmo arquivo de regras. */
function resultadoPara(b, usuarioId, extra = {}) {
  const souA = b.desafiante_id === Number(usuarioId);
  return {
    id: b.id, semente: b.semente, segundo: !souA, minhas: souA ? b.a : b.b, dele: souA ? b.b : b.a,
    jogada: souA ? b.batidas_a : b.batidas_b, jogada_dele: souA ? b.batidas_b : b.batidas_a,
    quem: souA ? b.b_apelido : b.a_apelido, gato: souA ? b.b_gato : b.a_gato,
    venci: b.vencedor === 'empate' ? 0 : (b.vencedor === 'a') === souA ? 1 : -1, decidido_em: b.decidido_em, ...extra
  };
}

/** Registra as batidas novas de quem está jogando. `mais(b, batidas)` devolve a lista completa depois da ação. */
async function jogar(pool, usuario, id, mais) {
  await expirarBafos(pool);
  const eu = Number(usuario.id);
  let suspeita = false;
  const { _log, ...saida } = await transacao(pool, async (cli) => {
    const { regras, bafo } = await regrasDoBafo(cli), b = await travar(cli, id, bafo);
    const papel = b && (b.desafiante_id === eu ? 'a' : b.desafiado_id === eu ? 'b' : null);
    if (!papel) throw erro(404, 'bafo_inexistente', 'bafo não encontrado');
    const col = 'batidas_' + papel, jogando = b.status === (papel === 'a' ? 'jogando' : 'disputa'), antes = b[col], depois = mais(b, antes, jogando);
    // reenvio da mesma batida (a resposta se perdeu no caminho): responde de novo, sem gravar
    if (depois !== antes) {
      if (!jogando) throw erro(409, 'bafo_encerrado', 'esse bafo já acabou');
      b[col] = depois;
      await cli.query(`UPDATE bafos SET ${col} = $2, ativo_em = now(), vez_n = NULL, vez_em = NULL WHERE id = $1`, [b.id, depois]);
    }
    const fim = !jogando || acabou(b, b[col]);
    if (fim && jogando && depois !== antes) suspeita = moscasDemais(b, b[col]);
    if (papel === 'a') {
      const pontos = !fim ? undefined : jogando ? await abrirMesa(cli, b, bafo) : b.pontos_a;
      return { fim, ...(fim ? { pontos } : {}) };
    }
    if (!fim) return { fim, dele: b.batidas_a.slice(0, b.batidas_b.length) };
    const d = jogando ? await decidir(cli, b, regras) : {};
    return { fim, dele: b.batidas_a, resultado: resultadoPara(await carregar(cli, b.id, bafo), eu, d.ganhos && d.ganhos.usuario === eu ? d.ganhos : {}), _log: d._log };
  });
  if (_log) await auditar({ pool, usuario }, 'bafo.decidir', 'bafos:' + id, _log);
  if (suspeita) await auditar({ pool, usuario }, 'bafo.suspeito', 'usuarios:' + eu, { bafo: Number(id), moscas: suspeita });
  return saida;
}

/** Todas as batidas na mosca (3 ou mais): precisão de máquina, não de dedo. Devolve quantas foram, ou false. */
function moscasDemais(b, batidas) {
  const reais = batidas.filter((pc) => pc < FORA);
  if (reais.length < MOSCAS_SUSPEITAS || reais.length !== batidas.length) return false;
  const { niveis } = R.jogar(monteDe(b), b.semente, batidas);
  return niveis.every((nv) => nv === 3) ? niveis.length : false;
}

/** Onde o giz está na batida n: o tempo da volta depende da figurinha mais rara que ainda está no monte. */
function voltaDa(b, antes) {
  const L = monteDe(b), { viradas } = R.jogar(L, b.semente, antes);
  return R.alvo(L.filter((k) => !viradas.includes(k)), b.semente, antes.length).volta;
}

/** O giz sai: marca a hora da batida n de quem está jogando (pedir de novo recomeça a volta). */
export async function vezBafo(pool, usuario, id, { n }) {
  if (!Number.isInteger(n) || n < 0 || n > 4) throw erro(400, 'dados_invalidos', 'informe n (qual batida)');
  await expirarBafos(pool);
  const eu = Number(usuario.id);
  return transacao(pool, async (cli) => {
    const { bafo } = await regrasDoBafo(cli), b = await travar(cli, id, bafo, { usuarios: false });
    const papel = b && (b.desafiante_id === eu ? 'a' : b.desafiado_id === eu ? 'b' : null);
    if (!papel) throw erro(404, 'bafo_inexistente', 'bafo não encontrado');
    if (b.status !== (papel === 'a' ? 'jogando' : 'disputa')) throw erro(409, 'bafo_encerrado', 'esse bafo já acabou');
    if (n !== b['batidas_' + papel].length) throw erro(409, 'batida_fora_de_ordem', 'essa não é a próxima batida');
    await cli.query('UPDATE bafos SET vez_n = $2, vez_em = clock_timestamp(), ativo_em = now() WHERE id = $1', [b.id, n]);
    return { ok: true, n };
  });
}

/** Uma batida. `n` = qual delas (0 a tamanho-1), para o reenvio não contar duas vezes; `pc` = onde soltou (0 a 100% da volta). */
export function baterBafo(pool, usuario, id, { n, pc }) {
  if (!Number.isInteger(n) || n < 0 || n > 4 || typeof pc !== 'number' || !(pc >= 0 && pc <= 100)) throw erro(400, 'dados_invalidos', 'informe n (qual batida) e pc (0 a 100)');
  const v = Math.round(pc * 100) / 100;
  return jogar(pool, usuario, id, (b, antes, jogando) => {
    if (n < antes.length) { if (antes[n] === v) return antes; throw erro(409, 'batida_gravada', 'essa batida já está gravada'); }
    if (n > antes.length) throw erro(409, 'batida_fora_de_ordem', 'falta a batida anterior');
    if (!jogando) return [...antes, v]; // acabou: jogar() responde bafo_encerrado
    if (b.vez_n !== n || b.vez_ms == null) throw erro(409, 'batida_sem_vez', 'a batida começa quando o giz sai: peça a vez de novo');
    if (b.vez_ms + FOLGA_MS < (Math.min(v, FORA) / 100) * voltaDa(b, antes)) throw erro(409, 'batida_adiantada', 'a batida chegou antes de o giz passar por ali');
    return [...antes, v];
  });
}
/** Saiu no meio: as batidas que faltam contam como erradas. */
export const desistirBafo = (pool, usuario, id) => jogar(pool, usuario, id, (b, antes, jogando) => (jogando ? completar(b, antes) : antes));

/** Só quem foi chamado recusa; as figurinhas de quem chamou voltam e a partida não gasta o dia dele. */
export async function recusarBafo(pool, usuario, id) {
  await expirarBafos(pool);
  return transacao(pool, async (cli) => {
    const { rows: [b] } = await cli.query('SELECT id, status, desafiante_id, chamado_id FROM bafos WHERE id = $1 FOR UPDATE', [id]);
    if (!b || Number(b.chamado_id) !== Number(usuario.id)) throw erro(404, 'bafo_inexistente', 'bafo não encontrado');
    if (b.status !== 'aberto') throw erro(409, 'bafo_encerrado', 'esse bafo não está mais aberto');
    await cli.query("UPDATE bafos SET status = 'recusado', decidido_em = now() WHERE id = $1", [id]);
    await notificar(cli, b.desafiante_id, 'bafo_recusado', '{ator} não topou o bafo: suas figurinhas voltaram', LINK, usuario.id);
    return { ok: true };
  });
}

// ---- telas ----
export const LIMITE_MESAS = 30;
export async function listarBafos(pool, usuario, { agora = new Date() } = {}) {
  await expirarBafos(pool);
  const eu = Number(usuario.id), { bafo, fuso } = await regrasDoBafo(pool), min = bafo.minutos_parado;
  const busca = (onde, fim = 'b.criado_em DESC, b.id DESC LIMIT ' + LIMITE_MESAS) => pool.query(`${SQL_BAFO} WHERE ${onde} ORDER BY ${fim}`, [eu, min]).then((r) => r.rows.map(arrumar));
  const vivo = "b.status = 'aberto' AND b.expira_em > now() AND NOT a.banido AND a.removida_em IS NULL";
  const [hoje, inapta, chamados, mesas, meus, resultados, [meio]] = await Promise.all([
    jogadosHoje(pool, eu, fuso, diaNoFuso(agora, fuso)), motivosInaptidao(pool, eu, bafo.conta_min_dias),
    busca(`${vivo} AND b.chamado_id = $1`), busca(`${vivo} AND b.chamado_id IS NULL AND b.desafiante_id <> $1`),
    busca("b.status = 'aberto' AND b.desafiante_id = $1"),
    busca("b.status = 'decidido' AND b.desafiante_id = $1 AND b.visto_em IS NULL AND b.decidido_em > now() - interval '30 days'", 'b.decidido_em DESC LIMIT 10'),
    busca("(b.status = 'jogando' AND b.desafiante_id = $1) OR (b.status = 'disputa' AND b.desafiado_id = $1)", 'b.id DESC LIMIT 1')
  ]);
  const deOutro = (b) => ({ id: b.id, quem: b.a_apelido, gato: b.a_gato, cartas: b.a.map((c) => c.id), raridades: b.a.map((c) => c.r), horas: b.horas });
  const souA = meio && meio.desafiante_id === eu;
  return {
    ativo: !!bafo.ativa, hoje, max: bafo.max_por_dia, validade_horas: bafo.validade_horas, par: { por_dia: bafo.par_por_dia, por_semana: bafo.par_por_semana },
    raridades_bloqueadas: bafo.raridades_bloqueadas, conta_apta: { apta: !inapta.length, motivos: inapta },
    chamados: chamados.map(deOutro), mesas: mesas.map(deOutro),
    meus: meus.map((b) => ({ id: b.id, quem: b.c_apelido, gato: b.c_gato, cartas: b.a.map((c) => c.id), horas: b.horas, pontos: b.pontos_a })),
    resultados: resultados.map((b) => { const r = resultadoPara(b, eu); return { id: b.id, quem: r.quem, gato: r.gato, venci: r.venci }; }),
    // partida interrompida (fechou o app, caiu a internet): dá para continuar de onde parou enquanto minutos_parado não vence
    no_meio: meio ? { id: meio.id, semente: meio.semente, segundo: !souA, minhas: souA ? meio.a : meio.b, dele: souA ? null : meio.a, quem: souA ? meio.c_apelido : meio.a_apelido, gato: souA ? meio.c_gato : meio.a_gato,
      jogada: souA ? meio.batidas_a : meio.batidas_b, jogada_dele: souA ? null : meio.batidas_a.slice(0, meio.batidas_b.length) } : null
  };
}

/** Placar de uma partida que já acabou, só para quem jogou. Quem chamou fica com ela marcada como vista. */
export async function verBafo(pool, usuario, id) {
  await expirarBafos(pool);
  const { bafo } = await regrasDoBafo(pool), b = await carregar(pool, id, bafo), eu = Number(usuario.id);
  if (!b || b.status !== 'decidido' || ![b.desafiante_id, b.desafiado_id].includes(eu)) throw erro(404, 'bafo_inexistente', 'bafo não encontrado');
  if (b.desafiante_id === eu && !b.visto_em) await pool.query('UPDATE bafos SET visto_em = now() WHERE id = $1 AND visto_em IS NULL', [id]);
  return resultadoPara(b, eu);
}
