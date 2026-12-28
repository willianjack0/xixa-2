// Retrospectiva do ano (retrospectiva/servico.js).
//  POST /api/retrospectiva/conta     { tipo: meme | verbete | tweet, ref }   conta mais uma vez (de 01/01/2027 em diante)
//  GET  /api/retrospectiva           a de quem está logado, de 20/12 em diante; ?previa=1 (só admin): como está hoje
//  POST /api/retrospectiva/marca     { oque: aviso | vista | fechada }
//  POST /api/retrospectiva/publicar  { ano, tela, visual }           publica a arte no próprio perfil
import { send, lerJson, limited } from '../lib/http.js';
import { ErroNegocio } from '../economia/servico.js';
import { papelDoUsuario } from '../lib/papel.js';
import { contar, minha, previa, marcar, publicar } from '../retrospectiva/servico.js';

const A = { autenticada: true };
const ouErro = async (res, fn) => { try { return await fn(); } catch (e) { if (e instanceof ErroNegocio) return send(res, e.status, { erro: e.message }); throw e; } };
const corpo = async (req) => { const b = await lerJson(req); return b && typeof b === 'object' && !Array.isArray(b) ? b : null; };

export default function registrar(r) {
  r.post('/api/retrospectiva/conta', ({ req, res, pool, usuario }) => ouErro(res, async () => {
    if (limited('retro:' + usuario.id, 300)) return send(res, 429, { erro: 'Muitas ações. Aguarde um pouco.' });
    const b = await corpo(req); if (!b) return send(res, 400, { erro: 'json inválido' });
    return send(res, 200, await contar(pool, usuario, b.tipo, b.ref));
  }), A);
  r.get('/api/retrospectiva', ({ res, pool, url, usuario }) => ouErro(res, async () => {
    if (limited('retrover:' + usuario.id, 120)) return send(res, 429, { erro: 'Muitas consultas. Aguarde um pouco.' });
    if (url.searchParams.get('previa') === '1') {
      if ((await papelDoUsuario(pool, usuario.id)) !== 'admin') return send(res, 403, { erro: 'só para admins' });
      return send(res, 200, await previa(pool, usuario), { 'Cache-Control': 'no-store' });
    }
    return send(res, 200, await minha(pool, usuario), { 'Cache-Control': 'no-store' });
  }), A);
  r.post('/api/retrospectiva/marca', ({ req, res, pool, usuario }) => ouErro(res, async () => {
    const b = await corpo(req); if (!b) return send(res, 400, { erro: 'json inválido' });
    return send(res, 200, await marcar(pool, usuario, b.oque));
  }), A);
  r.post('/api/retrospectiva/publicar', ({ req, res, pool, usuario }) => ouErro(res, async () => {
    if (limited('pub:' + usuario.id, 30)) return send(res, 429, { erro: 'Muitas publicações seguidas. Aguarde um pouco.' });
    const b = await corpo(req); if (!b) return send(res, 400, { erro: 'json inválido' });
    return send(res, 201, await publicar(pool, usuario, b));
  }), A);
}
