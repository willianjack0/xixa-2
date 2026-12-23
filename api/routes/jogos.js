// Jogos da página inicial (ver jogos/servico.js). Ver é livre; no Juízo Final quem não tem conta também vota (sem XP).
import { createHmac } from 'node:crypto';
import { send, lerJson, limited } from '../lib/http.js';
import { ErroNegocio } from '../economia/servico.js';
import { verificarCsrf } from '../lib/csrf.js';
import { verJuizo, votarJuizo, verCopa, votarCopa, verAno, gravarAno } from '../jogos/servico.js';

const A = { autenticada: true }, ID = /^[A-Za-z0-9_.:-]{1,120}$/, inteiro = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
const ouErro = async (res, f) => { try { return await f(); } catch (e) { if (e instanceof ErroNegocio) return send(res, e.status, { erro: e.message }); throw e; } };
const corpo = async (req, res) => { const b = await lerJson(req); if (b && typeof b === 'object' && !Array.isArray(b)) return b; send(res, 400, { erro: 'json inválido' }); return null; };

export default function registrar(r) {
  // conta: o id; sem conta: hash do endereço que muda a cada campanha (não dá para seguir ninguém de uma para a outra)
  const quemE = async (ctx) => { const u = await ctx.usuarioOpcional(); if (u && !u.banido) return { u, quem: 'u:' + u.id, usuarioId: u.id };
    return { u: null, usuarioId: null, quem: (dia) => 'v:' + createHmac('sha256', ctx.chaveHmac || 'naosalvo').update(`juizo|${dia}|${ctx.ip}`).digest('hex').slice(0, 32) }; };

  r.get('/api/jogos/juizo', async (ctx) => send(ctx.res, 200, await verJuizo(ctx.pool, await quemE(ctx))));
  r.post('/api/jogos/juizo/voto', (ctx) => ouErro(ctx.res, async () => {
    const { req, res, pool, ip, auth } = ctx, q = await quemE(ctx);
    if (q.u && q.u.via === 'sessao') { const e = verificarCsrf(req, q.u.csrf, auth?.origemSite); if (e) return send(res, 403, { erro: e }); }
    if (limited('juizo:' + (q.usuarioId || ip), 60)) return send(res, 429, { erro: 'Muitas ações. Aguarde um pouco.' });
    const b = await corpo(req, res); if (!b) return;
    if (!ID.test(String(b.meme_id || '')) || typeof b.salvo !== 'boolean') return send(res, 422, { erro: 'envie meme_id e salvo (true ou false)' });
    return send(res, 200, await votarJuizo(pool, { ...q, memeId: b.meme_id, salvo: b.salvo }));
  }));
  r.get('/api/jogos/copa', async (ctx) => { const u = await ctx.usuarioOpcional(); return send(ctx.res, 200, await verCopa(ctx.pool, { usuarioId: u && !u.banido ? u.id : null })); });
  r.post('/api/jogos/copa/voto', ({ req, res, pool, usuario }) => ouErro(res, async () => {
    if (limited('copa:' + usuario.id, 60)) return send(res, 429, { erro: 'Muitas ações. Aguarde um pouco.' });
    const b = await corpo(req, res); if (!b) return;
    if (!inteiro(b.fase, 1, 4) || !inteiro(b.ordem, 1, 8) || !ID.test(String(b.meme_id || ''))) return send(res, 422, { erro: 'envie fase, ordem e meme_id' });
    return send(res, 200, await votarCopa(pool, { usuarioId: usuario.id, fase: b.fase, ordem: b.ordem, memeId: b.meme_id }));
  }), A);
  r.get('/api/jogos/ano', async ({ res, pool, usuario }) => send(res, 200, await verAno(pool, usuario.id)), A);
  r.post('/api/jogos/ano', async ({ req, res, pool, usuario }) => {
    if (limited('anojogo:' + usuario.id, 30)) return send(res, 429, { erro: 'Muitas partidas seguidas. Aguarde um pouco.' });
    const b = await corpo(req, res); if (!b) return;
    if (!inteiro(b.pontos, 0, 1_000_000) || !inteiro(b.acertos, 0, 10_000)) return send(res, 422, { erro: 'envie pontos e acertos' });
    return send(res, 200, await gravarAno(pool, usuario.id, b));
  }, A);
}
