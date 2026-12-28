// Perfil público e recados: GET /api/perfil/:apelido, GET|POST /api/perfil/:apelido/recados, DELETE /api/recados/:id.
// Publicações (figurinha compartilhada do álbum ou conquista): POST /api/publicacoes { carta_id | conquista_id | meme_id | tweet_id }, DELETE /api/publicacoes/:id.
// Tudo exige login (o site inteiro é fechado). Escrita com CSRF (router). Recado: 10 por usuário a cada 10 min.
import { send, lerJson, limited } from '../lib/http.js';
import { auditar } from '../lib/auditoria.js';
import { ErroNegocio } from '../economia/servico.js';
import { perfilPublico, listarRecados, criarRecado, apagarRecado, publicarFigurinha, publicarConquista, publicarMeme, publicarTweet, apagarPublicacao } from '../perfil/publico.js';
import { darNota, marcar, tocar } from '../perfil/interacoes.js';

import { apagar as apagarRetro } from '../retrospectiva/servico.js';
const A = { autenticada: true };
const PERFIL = /^\/api\/perfil\/([^/]{1,60})$/;
const RECADOS = /^\/api\/perfil\/([^/]{1,60})\/recados$/;
const UM_RECADO = /^\/api\/recados\/([^/]{1,30})$/;
export const LIMITE_RECADOS_10MIN = 10;
export const LIMITE_PUBLICACOES_10MIN = 20;
export const LIMITE_INTERACOES_10MIN = 40;
const INTERACAO = /^\/api\/perfil\/([^/]{1,60})\/(nota|marca|toque)$/;
const PUBLICACAO = /^\/api\/publicacoes\/([^/]{1,30})$/;

const ouErro = async (res, fn) => {
  try { return await fn(); } catch (e) {
    if (e instanceof ErroNegocio) return send(res, e.status, { erro: e.message });
    throw e;
  }
};
const dec = (s) => { try { return decodeURIComponent(s); } catch { return ''; } };

export default function registrar(r) {
  r.get(PERFIL, ({ res, pool, params, usuario }) => ouErro(res, async () =>
    send(res, 200, await perfilPublico(pool, dec(params[0]), usuario))), A);

  r.get(RECADOS, ({ res, pool, params, usuario }) => ouErro(res, async () =>
    send(res, 200, await listarRecados(pool, dec(params[0]), usuario))), A);

  r.post(RECADOS, ({ req, res, pool, params, usuario }) => ouErro(res, async () => {
    if (limited('recado:' + usuario.id, LIMITE_RECADOS_10MIN)) return send(res, 429, { erro: 'Muitos recados seguidos. Aguarde um pouco.' });
    const b = await lerJson(req);
    if (!b || typeof b !== 'object' || Array.isArray(b)) return send(res, 400, { erro: 'json inválido' });
    return send(res, 201, await criarRecado(pool, dec(params[0]), usuario, b.texto));
  }), A);

  // interações no perfil de outra pessoa (notas do Orkut, marcas e toques): ver perfil/interacoes.js
  r.post(INTERACAO, ({ req, res, pool, params, usuario }) => ouErro(res, async () => {
    if (limited('interacao:' + usuario.id, LIMITE_INTERACOES_10MIN)) return send(res, 429, { erro: 'Muitas interações seguidas. Aguarde um pouco.' });
    const b = await lerJson(req);
    if (!b || typeof b !== 'object' || Array.isArray(b)) return send(res, 400, { erro: 'json inválido' });
    const fn = { nota: darNota, marca: marcar, toque: tocar }[params[1]];
    return send(res, 200, await fn(pool, dec(params[0]), usuario, b));
  }), A);

  r.delete(UM_RECADO, (ctx) => ouErro(ctx.res, async () => {
    const { moderacao, ...r } = await apagarRecado(ctx.pool, dec(ctx.params[0]), ctx.usuario);
    if (moderacao) await auditar(ctx, 'recado.excluir', 'recados:' + dec(ctx.params[0]), moderacao);
    send(ctx.res, 200, r);
  }), A);

  r.post('/api/publicacoes', ({ req, res, pool, usuario }) => ouErro(res, async () => {
    if (limited('pub:' + usuario.id, LIMITE_PUBLICACOES_10MIN)) return send(res, 429, { erro: 'Muitas publicações seguidas. Aguarde um pouco.' });
    const b = await lerJson(req);
    if (!b || typeof b !== 'object' || Array.isArray(b)) return send(res, 400, { erro: 'json inválido' });
    if (b.tweet_id !== undefined) return send(res, 201, await publicarTweet(pool, usuario, b.tweet_id, b.legenda));
    if (b.meme_id !== undefined) return send(res, 201, await publicarMeme(pool, usuario, b.meme_id, b.legenda));
    if (b.conquista_id !== undefined) return send(res, 201, await publicarConquista(pool, usuario, b.conquista_id, b.legenda));
    return send(res, 201, await publicarFigurinha(pool, usuario, b.carta_id, b.legenda));
  }), A);

  r.delete(PUBLICACAO, ({ res, pool, params, usuario }) => ouErro(res, async () =>
    send(res, 200, await (/^r\d{1,18}$/.test(dec(params[0])) ? apagarRetro : apagarPublicacao)(pool, dec(params[0]), usuario))), A);
}
