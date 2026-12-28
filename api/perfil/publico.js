// Perfil público (o que um visitante vê) e recados deixados no perfil.
// Tudo é montado no servidor: patente pelo razão de XP, álbum pelo inventário, carta favorita só se a pessoa ainda a tiver.
import { ErroNegocio, transacao, carregarRegras } from '../economia/servico.js';
import { TROCA_PADRAO, ofertasNoMural } from '../economia/trocas.js';
import { patenteDoUsuario } from '../lib/patente.js';
import { papelDoUsuario, papelAtinge } from '../lib/papel.js';
import { notificar } from '../lib/notificacoes.js';
import { visitar, resumo as resumoInteracoes } from './interacoes.js';
import { listarDe as conquistasDe, publica as conquistaPublica } from '../conquistas/servico.js';
import { POR_ID as CONQUISTA_POR_ID } from '../conquistas/catalogo.js';
import { publicadasDe as retrosDe } from '../retrospectiva/servico.js';

export const APELIDO_URL = /^[A-Za-z0-9_.\-]{3,20}$/;
export const LIMITE_RECADOS = 50;     // quantos recados o perfil mostra (os mais recentes)
export const MAX_TEXTO_RECADO = 300;

/** Acha o usuário pelo apelido (sem diferenciar maiúsculas). Banido ou inexistente = 404. */
export async function acharPorApelido(db, apelido) {
  if (typeof apelido !== 'string' || !APELIDO_URL.test(apelido)) throw new ErroNegocio(404, 'perfil não encontrado');
  const { rows } = await db.query(
    `SELECT u.id, u.apelido, u.avatar_gato, u.perfil_layout, u.carta_favorita, u.meme_favorito, u.criado_em, u.banido, u.removida_em, u.mostrar_trocas, u.papel, u.figurinhas_destaque, u.trocas_destaque
       FROM usuarios u
      WHERE lower(u.apelido) = lower($1) LIMIT 1`, [apelido]);
  const u = rows[0];
  if (!u || u.banido || u.removida_em) throw new ErroNegocio(404, 'perfil não encontrado');
  return u;
}

/** Perfil para visitar: avatar, patente, álbum (resumo por coleção + cartas que a pessoa tem), carta favorita e layout. */
export async function perfilPublico(pool, apelido, visitante) {
  const u = await acharPorApelido(pool, apelido);
  const [{ atual, proxima, xp }, { rows: cols }, { rows: cartas }, { rows: [rc] }] = await Promise.all([
    patenteComXp(pool, u.id),
    pool.query('SELECT id, nome, icone, cor, ordem FROM colecoes ORDER BY ordem, id'),
    pool.query(
      `SELECT c.id, c.colecao_id, c.numero, c.nome, c.emoji, c.raridade, c.meme_id, c.imagem, (i.usuario_id IS NOT NULL) AS tem
         FROM cartas c LEFT JOIN inventario_cartas i ON i.carta_id = c.id AND i.usuario_id = $1 AND i.quantidade > 0
        ORDER BY c.colecao_id, c.numero`, [u.id]),
    pool.query('SELECT count(*)::int AS n FROM recados WHERE dono_id = $1', [u.id])
  ]);
  const eh_meu = !!visitante && Number(visitante.id) === Number(u.id);
  const publicacoes = [...await listarPublicacoes(pool, u.id, eh_meu), ...await retrosDe(pool, u.id, eh_meu)].sort((a, b) => new Date(b.em) - new Date(a.em)).slice(0, LIMITE_PUBLICACOES);
  // vitrine de trocas: o dono sempre vê (para saber o que vai aparecer); visitante só se a pessoa escolheu mostrar
  const mostrar = !!u.mostrar_trocas;
  const para_trocar = mostrar || eh_meu ? await paraTrocar(pool, u.id) : [];
  // ofertas abertas no mural: já são públicas no mural, então aparecem no perfil sempre (a vitrine de repetidas segue a escolha)
  const ofertas = await ofertasNoMural(pool, u.id, visitante).catch(() => []);
  // conquistas: catálogo com as ganhas (secretas não ganhas ficam como "???") e a vitrine de até 3
  const cq = await conquistasDe(pool, u.id);
  const meme_favorito = await memeFavorito(pool, u.meme_favorito);
  const [visitas, interacoes] = await Promise.all([visitar(pool, u.id, visitante), resumoInteracoes(pool, u.id, visitante)]);
  const porCol = {};
  for (const c of cartas) (porCol[c.colecao_id] ||= []).push(c);
  const colecoes = cols.map((k) => {
    const l = porCol[k.id] || [], tenho = l.filter((c) => c.tem).length;
    return { id: k.id, nome: k.nome, icone: k.icone, cor: k.cor, total: l.length, tenho, completa: l.length > 0 && tenho === l.length };
  });
  const minhas = cartas.filter((c) => c.tem).map(({ tem, ...c }) => c);
  const fav = u.carta_favorita ? minhas.find((c) => c.id === u.carta_favorita) || null : null;
  // vitrines enxutas: só as escolhidas que a pessoa ainda tem (e, na troca, que ainda dá para trocar)
  const tenho = new Set(minhas.map((c) => c.id)), livres = new Set(para_trocar.map((c) => c.id));
  const figurinhas_destaque = (u.figurinhas_destaque || []).filter((id) => tenho.has(id)).slice(0, 5);
  const trocas_destaque = (u.trocas_destaque || []).filter((id) => livres.has(id)).slice(0, 5);
  return {
    perfil: {
      apelido: u.apelido, avatar_gato: u.avatar_gato || {},
      layout: u.perfil_layout || 'orkut', membro_desde: u.criado_em,
      eh_meu, mostrar_trocas: mostrar, figurinhas_destaque,
      // selo da equipe no perfil (admin ou moderador), como no ranking
      papel: u.papel === 'admin' || u.papel === 'moderador' ? u.papel : null
    },
    trocas: { mostrar, para_trocar, ofertas, destaque: trocas_destaque },
    patente: atual && { id: atual.id, nome: atual.nome, cor: atual.cor },
    proxima_patente: proxima && { nome: proxima.nome, faltam: proxima.xp_minimo - xp },
    xp,
    carta_favorita: fav,
    meme_favorito,
    album: {
      total: cartas.length, tenho: minhas.length,
      colecoes_completas: colecoes.filter((k) => k.completa).length,
      colecoes, cartas: minhas
    },
    recados: rc.n,
    visitas, interacoes,
    publicacoes,
    conquistas: { total: cq.total, ganhas: cq.ganhas, destaque: cq.destaque, destaque_escolhido: cq.destaque_escolhido, itens: cq.itens }
  };
}

/** Meme favorito do perfil: só se ainda estiver publicado; vem com a primeira imagem para a capa. */
async function memeFavorito(pool, id) {
  if (!id) return null;
  const { rows: [m] } = await pool.query(
    `SELECT m.id, m.titulo, m.ano, m.youtube_id, m.emoji, m.tipo,
            (SELECT md.caminho FROM midias md WHERE md.meme_id = m.id AND md.tipo = 'imagem' ORDER BY md.ordem, md.id LIMIT 1) AS imagem
       FROM memes m WHERE m.id = $1 AND m.status = 'publicado'`, [id]);
  return m ? { id: m.id, titulo: m.titulo, ano: m.ano, youtube_id: m.youtube_id || null, emoji: m.emoji || null, tipo: m.tipo, imagem: m.imagem || null } : null;
}

export const LIMITE_VITRINE = 60;
/** Repetidas que a pessoa pode oferecer agora, com as regras da troca: só o excedente (quantidade - 1 - reservada em
 *  oferta aberta dela) e nunca raridade bloqueada. `sobra` = quantas cópias dá para trocar. */
export async function paraTrocar(pool, usuarioId) {
  const regras = await carregarRegras(pool).catch(() => ({}));
  const bloqueadas = { ...TROCA_PADRAO, ...((regras && regras.troca) || {}) }.raridades_bloqueadas || [];
  const { rows } = await pool.query(
    `SELECT c.id, c.colecao_id, c.numero, c.nome, c.emoji, c.raridade, c.meme_id, c.imagem,
            i.quantidade - 1 - coalesce((SELECT count(*)::int FROM trocas t WHERE t.proponente_id = $1 AND t.status = 'aberta'
                                         AND t.expira_em > now() AND t.carta_oferecida = c.id), 0) AS sobra
       FROM inventario_cartas i JOIN cartas c ON c.id = i.carta_id
      WHERE i.usuario_id = $1 AND i.quantidade > 1 AND NOT (c.raridade = ANY($2))
      ORDER BY c.colecao_id, c.numero LIMIT $3`, [usuarioId, bloqueadas, LIMITE_VITRINE * 2]);
  return rows.filter((r) => r.sobra > 0).slice(0, LIMITE_VITRINE).map((r) => ({ ...r, imagem: r.imagem || null, sobra: Number(r.sobra) }));
}

export const LIMITE_PUBLICACOES = 30;
export const MAX_LEGENDA = 140;
const cartaDe = (r) => ({ id: r.carta_id, colecao_id: r.colecao_id, numero: r.numero, nome: r.nome, emoji: r.emoji, raridade: r.raridade, meme_id: r.carta_meme, imagem: r.carta_imagem || null });

/** Publicações do perfil, mais recentes primeiro: figurinhas que a pessoa compartilhou do álbum
 *  e memes que ela enviou e a moderação aprovou (envios.status = 'aprovado'). */
export async function listarPublicacoes(pool, usuarioId, ehMeu) {
  const [{ rows: figs }, { rows: envs }, { rows: cqs }, { rows: mms }, { rows: tws }] = await Promise.all([
    pool.query(
      `SELECT p.id, p.legenda, p.criado_em, p.carta_id, c.colecao_id, c.numero, c.nome, c.emoji, c.raridade, c.meme_id AS carta_meme, c.imagem AS carta_imagem
         FROM publicacoes p JOIN cartas c ON c.id = p.carta_id
        WHERE p.usuario_id = $1 ORDER BY p.criado_em DESC, p.id DESC LIMIT $2`, [usuarioId, LIMITE_PUBLICACOES]),
    pool.query(
      `SELECT e.id, e.titulo, e.ano, coalesce(e.decidido_em, e.criado_em) AS em, m.id AS meme_id, m.titulo AS meme_titulo, m.ano AS meme_ano, m.youtube_id, m.emoji,
              CASE WHEN m.cuidado_tipo IS NULL THEN (SELECT md.caminho FROM midias md WHERE md.meme_id = m.id AND md.tipo = 'imagem' ORDER BY md.ordem, md.id LIMIT 1) END AS meme_imagem
         FROM envios e LEFT JOIN memes m ON m.id = e.meme_id AND m.status = 'publicado'
        WHERE e.usuario_id = $1 AND e.status = 'aprovado' ORDER BY em DESC, e.id DESC LIMIT $2`, [usuarioId, LIMITE_PUBLICACOES]),
    // conquistas que a pessoa compartilhou no perfil (só as que ela ainda tem e que ainda existem no catálogo)
    pool.query(
      `SELECT p.id, p.conquista_id, p.legenda, p.criado_em, cu.ganha_em
         FROM publicacoes_conquistas p JOIN conquistas_usuario cu ON cu.usuario_id = p.usuario_id AND cu.conquista_id = p.conquista_id
        WHERE p.usuario_id = $1 ORDER BY p.criado_em DESC, p.id DESC LIMIT $2`, [usuarioId, LIMITE_PUBLICACOES]),
    // memes do acervo que a pessoa compartilhou no perfil pelo player (só os que continuam publicados)
    pool.query(
      `SELECT p.id, p.legenda, p.criado_em, m.id AS meme_id, m.titulo, m.ano, m.youtube_id, m.emoji, m.cuidado_tipo,
              (SELECT md.caminho FROM midias md WHERE md.meme_id = m.id AND md.tipo = 'imagem' ORDER BY md.ordem, md.id LIMIT 1) AS meme_imagem
         FROM publicacoes_memes p JOIN memes m ON m.id = p.meme_id AND m.status = 'publicado'
        WHERE p.usuario_id = $1 ORDER BY p.criado_em DESC, p.id DESC LIMIT $2`, [usuarioId, LIMITE_PUBLICACOES]),
    // tweets do nãotwitter que a pessoa retweetou no perfil (só os que continuam publicados)
    pool.query(
      `SELECT p.id, p.legenda, p.criado_em, ${COLUNAS_PUB_TWEET}
         FROM publicacoes_tweets p JOIN tweets t ON t.id = p.tweet_id AND t.status = 'publicado'
        WHERE p.usuario_id = $1 ORDER BY p.criado_em DESC, p.id DESC LIMIT $2`, [usuarioId, LIMITE_PUBLICACOES])
  ]);
  const l = [
    ...figs.map((r) => ({ id: 'f' + r.id, tipo: 'figurinha', em: r.criado_em, legenda: r.legenda || null, carta: cartaDe(r), pode_apagar: !!ehMeu })),
    ...envs.map((r) => ({ id: 'm' + r.id, tipo: 'meme', em: r.em, legenda: null, pode_apagar: false,
      meme: { id: r.meme_id || null, titulo: r.meme_titulo || r.titulo, ano: r.meme_ano || r.ano || null, youtube_id: r.youtube_id || null, imagem: r.meme_imagem || null, emoji: r.emoji || null } })),
    ...cqs.filter((r) => CONQUISTA_POR_ID.has(r.conquista_id)).map((r) => pubConquista(r, ehMeu)),
    ...mms.map((r) => pubMeme(r, ehMeu)),
    ...tws.map((r) => pubTweet(r, ehMeu))
  ];
  l.sort((a, b) => new Date(b.em) - new Date(a.em));
  return l.slice(0, LIMITE_PUBLICACOES);
}

const pubConquista = (r, ehMeu) => ({ id: 'c' + r.id, tipo: 'conquista', em: r.criado_em, legenda: r.legenda || null,
  conquista: conquistaPublica(CONQUISTA_POR_ID.get(r.conquista_id), { ganha_em: r.ganha_em }), pode_apagar: !!ehMeu });

const pubMeme = (r, ehMeu) => ({ id: 's' + r.id, tipo: 'meme', compartilhado: true, em: r.criado_em, legenda: r.legenda || null, pode_apagar: !!ehMeu,
  meme: { id: r.meme_id, titulo: r.titulo, ano: r.ano || null, youtube_id: r.cuidado_tipo ? null : r.youtube_id || null, imagem: r.cuidado_tipo ? null : r.meme_imagem || null, emoji: r.cuidado_tipo ? (r.cuidado_tipo === 'adulto' ? '🔞' : '⚠️') : r.emoji || null, adulto: r.cuidado_tipo === 'adulto' } });

// foto do perfil no Twitter: a do tweet ou a de outro tweet do mesmo @ (como em routes/tweets.js)
const COLUNAS_PUB_TWEET = `t.id::int AS tweet_id, t.usuario, t.nome, t.texto, to_char(t.data, 'YYYY-MM-DD') AS data, t.precisao, t.citado, t.imagem, t.so_print, t.apagado, t.nao_oficial,
  coalesce(t.foto, (SELECT o.foto FROM tweets o WHERE lower(o.usuario) = lower(t.usuario) AND o.foto IS NOT NULL AND o.status = 'publicado' ORDER BY o.id DESC LIMIT 1)) AS foto,
  (t.adulto OR EXISTS (SELECT 1 FROM memes m WHERE m.id = ANY(t.memes) AND m.cuidado_tipo = 'adulto')) AS adulto`;
// +18: vai sem o texto e sem a imagem; o aviso fica na página do tweet
const pubTweet = (r, ehMeu) => ({ id: 't' + r.id, tipo: 'tweet', em: r.criado_em, legenda: r.legenda || null, pode_apagar: !!ehMeu,
  tweet: { id: r.tweet_id, usuario: r.usuario, nome: r.nome, data: r.data, precisao: r.precisao, foto: r.foto || null, so_print: r.so_print, apagado: r.apagado, nao_oficial: r.nao_oficial, adulto: r.adulto,
    texto: r.adulto ? '' : r.texto, citado: r.adulto ? null : r.citado || null, imagem: r.adulto ? null : r.imagem || null } });

/** Legenda opcional: mesma limpeza do recado, 1 a 140 caracteres; vazia = sem legenda. */
function limparLegenda(v) {
  if (v == null || v === '') return null;
  if (typeof v !== 'string') throw new ErroNegocio(422, 'legenda inválida');
  const t = v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!t) return null;
  if ([...t].length > MAX_LEGENDA) throw new ErroNegocio(422, `a legenda pode ter no máximo ${MAX_LEGENDA} caracteres`);
  return t;
}

/** Compartilhar figurinha no próprio perfil. Só carta que a pessoa tem; compartilhar de novo sobe a publicação. */
export async function publicarFigurinha(pool, usuario, cartaId, legenda) {
  if (typeof cartaId !== 'string' || !/^[A-Za-z0-9_.:-]{1,80}$/.test(cartaId)) throw new ErroNegocio(422, 'figurinha inválida');
  const leg = limparLegenda(legenda);
  const { rows: [tem] } = await pool.query(
    'SELECT 1 FROM inventario_cartas WHERE usuario_id = $1 AND carta_id = $2 AND quantidade > 0', [usuario.id, cartaId]);
  if (!tem) throw new ErroNegocio(422, 'você só pode compartilhar figurinhas que tem');
  const { rows: [r] } = await pool.query(
    `INSERT INTO publicacoes (usuario_id, carta_id, legenda) VALUES ($1, $2, $3)
     ON CONFLICT (usuario_id, carta_id) DO UPDATE SET criado_em = now(), legenda = EXCLUDED.legenda
     RETURNING id, legenda, criado_em, carta_id`, [usuario.id, cartaId, leg]);
  const { rows: [c] } = await pool.query(
    'SELECT colecao_id, numero, nome, emoji, raridade, meme_id AS carta_meme, imagem AS carta_imagem FROM cartas WHERE id = $1', [cartaId]);
  return { id: 'f' + r.id, tipo: 'figurinha', em: r.criado_em, legenda: r.legenda || null, carta: cartaDe({ ...r, ...c }), pode_apagar: true };
}

/** Compartilhar conquista no próprio perfil. Só conquista que a pessoa ganhou; compartilhar de novo sobe a publicação. */
export async function publicarConquista(pool, usuario, conquistaId, legenda) {
  if (typeof conquistaId !== 'string' || !CONQUISTA_POR_ID.has(conquistaId)) throw new ErroNegocio(422, 'conquista inválida');
  const leg = limparLegenda(legenda);
  const { rows: [g] } = await pool.query(
    'SELECT ganha_em FROM conquistas_usuario WHERE usuario_id = $1 AND conquista_id = $2', [usuario.id, conquistaId]);
  if (!g) throw new ErroNegocio(422, 'você só pode compartilhar conquistas que ganhou');
  const { rows: [r] } = await pool.query(
    `INSERT INTO publicacoes_conquistas (usuario_id, conquista_id, legenda) VALUES ($1, $2, $3)
     ON CONFLICT (usuario_id, conquista_id) DO UPDATE SET criado_em = now(), legenda = EXCLUDED.legenda
     RETURNING id, conquista_id, legenda, criado_em`, [usuario.id, conquistaId, leg]);
  return pubConquista({ ...r, ganha_em: g.ganha_em }, true);
}

/** Compartilhar um meme do acervo no próprio perfil (botão Compartilhar do player). Só meme publicado;
 *  compartilhar de novo sobe a publicação. */
export async function publicarMeme(pool, usuario, memeId, legenda) {
  if (typeof memeId !== 'string' || !/^[A-Za-z0-9_.:-]{1,120}$/.test(memeId)) throw new ErroNegocio(422, 'meme inválido');
  const leg = limparLegenda(legenda);
  const { rows: [m] } = await pool.query(
    `SELECT m.id, m.titulo, m.ano, m.youtube_id, m.emoji, m.cuidado_tipo,
            (SELECT md.caminho FROM midias md WHERE md.meme_id = m.id AND md.tipo = 'imagem' ORDER BY md.ordem, md.id LIMIT 1) AS meme_imagem
       FROM memes m WHERE m.id = $1 AND m.status = 'publicado'`, [memeId]);
  if (!m) throw new ErroNegocio(422, 'este meme não está no acervo');
  // meme com selo de cuidado (ou +18) pode ser compartilhado, mas vai sem imagem: o perfil a mostraria sem o aviso
  const { rows: [r] } = await pool.query(
    `INSERT INTO publicacoes_memes (usuario_id, meme_id, legenda) VALUES ($1, $2, $3)
     ON CONFLICT (usuario_id, meme_id) DO UPDATE SET criado_em = now(), legenda = EXCLUDED.legenda
     RETURNING id, legenda, criado_em`, [usuario.id, memeId, leg]);
  return pubMeme({ ...m, ...r, meme_id: m.id }, true);
}

/** Retweetar no próprio perfil um tweet do nãotwitter. Só tweet publicado; retweetar de novo sobe a publicação. */
export async function publicarTweet(pool, usuario, tweetId, legenda) {
  if (!Number.isSafeInteger(tweetId) || tweetId < 1) throw new ErroNegocio(422, 'tweet inválido');
  const leg = limparLegenda(legenda);
  const { rows: [t] } = await pool.query(`SELECT ${COLUNAS_PUB_TWEET} FROM tweets t WHERE t.id = $1 AND t.status = 'publicado'`, [tweetId]);
  if (!t) throw new ErroNegocio(422, 'este tweet não está no museu');
  const { rows: [r] } = await pool.query(
    `INSERT INTO publicacoes_tweets (usuario_id, tweet_id, legenda) VALUES ($1, $2, $3)
     ON CONFLICT (usuario_id, tweet_id) DO UPDATE SET criado_em = now(), legenda = EXCLUDED.legenda
     RETURNING id, legenda, criado_em`, [usuario.id, tweetId, leg]);
  return pubTweet({ ...t, ...r }, true);
}

/** Apaga publicação (figurinha "f…", conquista "c…", meme compartilhado "s…" ou tweet "t…"): só o dono. Qualquer outro caso = 404. */
export async function apagarPublicacao(pool, id, usuario) {
  const m = /^([fcst]?)([0-9]{1,18})$/.exec(String(id));
  if (!m) throw new ErroNegocio(404, 'publicação não encontrada');
  const tabela = m[1] === 'c' ? 'publicacoes_conquistas' : m[1] === 's' ? 'publicacoes_memes' : m[1] === 't' ? 'publicacoes_tweets' : 'publicacoes';
  const { rowCount } = await pool.query(`DELETE FROM ${tabela} WHERE id = $1 AND usuario_id = $2`, [m[2], usuario.id]);
  if (!rowCount) throw new ErroNegocio(404, 'publicação não encontrada');
  return { ok: true };
}

const patenteComXp = (pool, id) => patenteDoUsuario(pool, id); // { xp, atual, proxima }

const recadoDe = (r, visitanteId, donoId, modera = false) => ({
  id: Number(r.id), texto: r.texto, em: r.criado_em,
  autor: { apelido: r.apelido, avatar_gato: r.avatar_gato || {} },
  pode_apagar: visitanteId != null && (modera || Number(visitanteId) === Number(donoId) || Number(visitanteId) === Number(r.autor_id))
});
/** Moderador ou admin (papel lido do banco): apaga recado de qualquer perfil. */
const modera = async (pool, usuario) => !!usuario && !usuario.banido && papelAtinge(await papelDoUsuario(pool, usuario.id), 'moderador');

/** Recados do perfil, mais recentes primeiro. Recado de autor banido não aparece. */
export async function listarRecados(pool, apelido, visitante) {
  const dono = await acharPorApelido(pool, apelido);
  const { rows } = await pool.query(
    `SELECT r.id, r.texto, r.criado_em, r.autor_id, a.apelido, a.avatar_gato
       FROM recados r JOIN usuarios a ON a.id = r.autor_id
      WHERE r.dono_id = $1 AND NOT a.banido ORDER BY r.criado_em DESC, r.id DESC LIMIT $2`, [dono.id, LIMITE_RECADOS]);
  const mod = rows.length ? await modera(pool, visitante) : false;
  return { itens: rows.map((r) => recadoDe(r, visitante?.id, dono.id, mod)) };
}

/** Texto do recado: sem caracteres de controle (quebra de linha vira espaço), espaços repetidos juntos, 1 a 300. */
export function limparTexto(v) {
  if (typeof v !== 'string') throw new ErroNegocio(422, 'escreva o recado');
  const t = v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!t) throw new ErroNegocio(422, 'escreva o recado');
  if ([...t].length > MAX_TEXTO_RECADO) throw new ErroNegocio(422, `o recado pode ter no máximo ${MAX_TEXTO_RECADO} caracteres`);
  return t;
}

export async function criarRecado(pool, apelido, autor, texto) {
  const t = limparTexto(texto);
  const dono = await acharPorApelido(pool, apelido);
  if (Number(dono.id) === Number(autor.id)) throw new ErroNegocio(422, 'você não pode deixar recado no seu próprio perfil');
  return transacao(pool, async (cli) => {
    const { rows: [r] } = await cli.query(
      'INSERT INTO recados (dono_id, autor_id, texto) VALUES ($1, $2, $3) RETURNING id, texto, criado_em, autor_id', [dono.id, autor.id, t]);
    const { rows: [a] } = await cli.query(
      `SELECT u.apelido, u.avatar_gato FROM usuarios u WHERE u.id = $1`, [autor.id]);
    await notificar(cli, dono.id, 'recado', '{ator} deixou um recado no seu perfil', `/perfil.html?u=${encodeURIComponent(dono.apelido)}#recados`, autor.id);
    return recadoDe({ ...r, ...a }, autor.id, dono.id);
  });
}

/** Apaga: o dono do perfil, quem escreveu, ou moderação/admin. Outro usuário (ou recado inexistente) = 404, para não
 *  revelar nada. Quando quem apaga é a moderação (e não dono nem autor), devolve `moderacao` para a rota auditar. */
export async function apagarRecado(pool, id, usuario) {
  if (!/^[0-9]{1,18}$/.test(String(id))) throw new ErroNegocio(404, 'recado não encontrado');
  const { rowCount } = await pool.query('DELETE FROM recados WHERE id = $1 AND (dono_id = $2 OR autor_id = $2)', [id, usuario.id]);
  if (rowCount) return { ok: true };
  const papel = await papelDoUsuario(pool, usuario.id);
  if (!papelAtinge(papel, 'moderador')) throw new ErroNegocio(404, 'recado não encontrado');
  const { rows: [r] } = await pool.query('DELETE FROM recados WHERE id = $1 RETURNING id, dono_id, autor_id', [id]);
  if (!r) throw new ErroNegocio(404, 'recado não encontrado');
  return { ok: true, moderacao: { dono_id: Number(r.dono_id), autor_id: Number(r.autor_id), papel } };
}
