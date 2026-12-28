// "Duplicado de qual?": o meme do site, o tweet ou o envio da fila apontado por quem modera quando recusa por repetição.
import { ErroNegocio } from '../economia/servico.js';
import { ID_MEME } from './acervo-validacao.js';

const NADA = { dup_meme: null, dup_tweet: null, dup_envio: null };
const erro = (m) => new ErroNegocio(422, m);

/** { tipo: 'meme' | 'tweet' | 'envio', id } do pedido → colunas dup_*. Vazio = não apontou nenhum. Lança 422 se não serve. */
export async function lerAlvo(cli, envio, alvo) {
  if (alvo == null) return NADA;
  if (typeof alvo !== 'object' || Array.isArray(alvo)) throw erro('duplicado_de inválido');
  const id = String(alvo.id ?? '');
  if (alvo.tipo === 'meme' && ID_MEME.test(id)) {
    if (!(await cli.query("SELECT 1 FROM memes WHERE id = $1 AND status = 'publicado'", [id])).rowCount) throw erro('esse meme não está no site');
    return { ...NADA, dup_meme: id };
  }
  if (alvo.tipo === 'tweet' && /^\d{1,15}$/.test(id)) {
    if (!(await cli.query("SELECT 1 FROM tweets WHERE id = $1 AND status = 'publicado'", [id])).rowCount) throw erro('esse tweet não está no site');
    return { ...NADA, dup_tweet: id };
  }
  if (alvo.tipo === 'envio' && /^\d{1,18}$/.test(id)) {
    const { rows: [o] } = await cli.query('SELECT id, status, meme_id, tweet_id, dup_meme, dup_tweet FROM envios WHERE id = $1', [id]);
    if (!o || Number(o.id) === Number(envio.id)) throw erro('escolha outro envio');
    const c = noSite(o); if (c) return c; // foi decidido enquanto a pessoa escolhia
    if (o.status !== 'aberto') throw erro('esse envio não está mais na fila');
    if (BigInt(o.id) > BigInt(envio.id)) throw erro('esse envio chegou depois deste: o repetido é o outro');
    return { ...NADA, dup_envio: id };
  }
  throw erro('duplicado_de inválido');
}
const noSite = (o) => (o.meme_id || o.dup_meme ? { ...NADA, dup_meme: o.meme_id || o.dup_meme } : o.tweet_id || o.dup_tweet ? { ...NADA, dup_tweet: o.tweet_id || o.dup_tweet } : null);

/** Na decisão: vale o que apontou o último voto; se ele não apontou nenhum, o dos anteriores. */
export async function alvoDaDecisao(cli, votos) {
  const v = votos.filter((x) => x.voto === 'duplicado').reverse().find((x) => x.dup_meme || x.dup_tweet || x.dup_envio);
  if (!v) return NADA;
  if (v.dup_envio) { const { rows: [o] } = await cli.query('SELECT meme_id, tweet_id, dup_meme, dup_tweet FROM envios WHERE id = $1', [v.dup_envio]); const c = o && noSite(o); if (c) return c; }
  return { dup_meme: v.dup_meme || null, dup_tweet: v.dup_tweet || null, dup_envio: v.dup_envio || null };
}

/** O aviso do sininho para quem enviou (sem ponto no fim da frase quando não há alvo). */
export async function avisoDuplicado(cli, envio, d) {
  const tit = String(envio.titulo || '').slice(0, 60), oque = envio.tipo === 'tweet' ? 'tweet' : 'meme', ini = `Seu envio “${tit}” não entrou: `;
  if (d.dup_meme) { const { rows: [m] } = await cli.query('SELECT titulo FROM memes WHERE id = $1', [d.dup_meme]); return ini + `esse ${oque} já está no site${m ? ` (“${m.titulo.slice(0, 60)}”)` : ''}.`; }
  if (d.dup_tweet) return ini + 'esse tweet já está no site.';
  if (d.dup_envio) { const { rows: [o] } = await cli.query('SELECT usuario_id FROM envios WHERE id = $1', [d.dup_envio]);
    return ini + (o && Number(o.usuario_id) === Number(envio.usuario_id) ? `você já tinha enviado esse mesmo ${oque}, e ele está na fila de aprovação.` : `outra pessoa já havia enviado o mesmo ${oque} primeiro, e ele está na fila de aprovação.`); }
  return null;
}

/** SQL: o duplicado como quem enviou vê. Do envio de outra pessoa sai só a situação (nada do título nem de quem mandou);
 *  se ele já entrou no site, vira o link do meme ou do tweet. `e` = apelido da tabela envios. */
export const duplicadoSql = (e) => `(SELECT CASE
    WHEN m.id IS NOT NULL THEN json_build_object('tipo', 'meme', 'id', m.id, 'titulo', m.titulo, 'ano', m.ano, 'youtube_id', CASE WHEN m.cuidado_tipo IS NULL THEN m.youtube_id END,
      'imagem', CASE WHEN m.cuidado_tipo IS NULL THEN (SELECT k.caminho FROM midias k WHERE k.meme_id = m.id AND k.tipo = 'imagem' ORDER BY k.ordem, k.id LIMIT 1) END)
    WHEN w.id IS NOT NULL THEN json_build_object('tipo', 'tweet', 'id', w.id::int, 'titulo', 'Tweet de @' || w.usuario, 'ano', extract(year FROM w.data)::int, 'imagem', w.foto)
    WHEN o.id IS NOT NULL THEN json_build_object('tipo', 'envio', 'na_fila', o.status = 'aberto', 'meu', o.usuario_id = ${e}.usuario_id) END
  FROM (SELECT 1) z LEFT JOIN envios o ON o.id = ${e}.dup_envio
    LEFT JOIN memes m ON m.id = coalesce(${e}.dup_meme, o.meme_id, o.dup_meme) AND m.status = 'publicado'
    LEFT JOIN tweets w ON w.id = coalesce(${e}.dup_tweet, o.tweet_id, o.dup_tweet) AND w.status = 'publicado')`;

/** SQL: o que um voto apontou, para a equipe. `v` = apelido de votos_moderacao. */
export const alvoDoVotoSql = (v) => `coalesce((SELECT m.titulo FROM memes m WHERE m.id = ${v}.dup_meme), (SELECT 'Tweet de @' || w.usuario FROM tweets w WHERE w.id = ${v}.dup_tweet), (SELECT o.titulo || ' (envio que chegou antes)' FROM envios o WHERE o.id = ${v}.dup_envio))`;
