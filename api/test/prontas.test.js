// lib/prontas.js: resposta pronta na memória (sem banco) e a lista de memes usando ela (com banco).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import { criarProntas } from '../lib/prontas.js';
import { bancoDeTeste, semBanco } from './helpers.js';
import { criarApp } from '../app.js';

const resFalsa = () => { const r = { code: null, headers: null, corpo: null }; r.writeHead = (c, h) => { r.code = c; r.headers = h; }; r.end = (b) => { r.corpo = b ?? null; }; return r; };
const pede = async (P, montar, headers = {}, chave = 'k', seg = 60) => { const res = resFalsa(); await P.responder({ headers }, res, chave, seg, montar, { 'Cache-Control': 'public, max-age=60' }); return res; };

test('ligada: monta uma vez só, até para pedidos ao mesmo tempo; 304 quando não mudou', async () => {
  const P = criarProntas({ ligada: true }); let n = 0; const montar = async () => { n++; return { n }; };
  const [a, b] = await Promise.all([pede(P, montar), pede(P, montar)]); assert.equal(n, 1); assert.equal(a.corpo, '{"n":1}'); assert.equal(b.corpo, a.corpo); assert.equal(a.headers['Cache-Control'], 'public, max-age=60');
  const c = await pede(P, montar, { 'if-none-match': a.headers.ETag }); assert.equal(c.code, 304); assert.equal(c.corpo, null); assert.equal(n, 1);
  await pede(P, montar, {}, 'outra'); assert.equal(n, 2);
});
test('gravou alguma coisa: monta de novo; contador, voto e visita não contam, nem gravação que falhou', async () => {
  const P = criarProntas({ ligada: true }); let n = 0; const montar = async () => ({ n: ++n });
  await pede(P, montar); for (const [m, c, s] of [['POST', '/api/eventos', 202], ['POST', '/api/votos', 200], ['POST', '/api/visita', 200], ['GET', '/api/admin/memes', 200], ['PATCH', '/api/admin/memes/x', 422]]) P.mudou(m, c, s);
  await pede(P, montar); assert.equal(n, 1);
  for (const [m, c] of [['PATCH', '/api/admin/memes/x'], ['POST', '/mcp'], ['PATCH', '/api/eu'], ['POST', '/api/admin/envios/9/aprovar']]) { const antes = n; P.mudou(m, c, 200); await pede(P, montar); assert.equal(n, antes + 1, c); }
});
test('passou do tempo monta de novo; erro não fica guardado; desligada nunca guarda', async () => {
  const P = criarProntas({ ligada: true }); let n = 0; const montar = async () => ({ n: ++n }); await pede(P, montar, {}, 'k', 0.01); await new Promise((r) => setTimeout(r, 25)); await pede(P, montar, {}, 'k', 0.01); assert.equal(n, 2);
  await assert.rejects(pede(P, async () => { throw new Error('banco fora'); }, {}, 'e')); assert.equal((await pede(P, montar, {}, 'e')).corpo, '{"n":3}');
  const D = criarProntas(); await pede(D, montar); await pede(D, montar); assert.equal(n, 5);
});
test('vai comprimida para quem aceita gzip, e inteira para quem não aceita', async () => {
  const P = criarProntas({ ligada: true }), grande = { t: 'meme '.repeat(1000) };
  const g = await pede(P, async () => grande, { 'accept-encoding': 'gzip, br' }); assert.equal(g.headers['Content-Encoding'], 'gzip'); assert.deepEqual(JSON.parse(gunzipSync(g.corpo)), grande); assert.ok(g.corpo.length < 500);
  const t = await pede(P, async () => grande); assert.equal(t.headers['Content-Encoding'], undefined); assert.deepEqual(JSON.parse(t.corpo), grande);
});
const skip = semBanco();
test('GET /api/memes com a memória ligada: igual ao banco, e quem publica vê na hora', { skip }, async () => {
  const db = await bancoDeTeste({ seed: true }), { server } = criarApp({ pool: db.pool, adminToken: 'chave-de-teste-prontas', guardarProntas: true }); await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`, lista = async (q = 'limite=500&offset=0') => (await fetch(`${base}/api/memes?${q}`)).json();
  try {
    const a = await lista(); assert.ok(a.total > 0); assert.equal(a.itens.length, a.total); assert.deepEqual(await lista(), a);
    const id = a.itens[0].id; await db.pool.query("UPDATE memes SET titulo = 'Trocado direto' WHERE id = $1", [id]); assert.equal((await lista()).itens[0].titulo, a.itens[0].titulo, 'veio da memória');
    assert.equal((await lista('limite=5&offset=0')).itens[0].titulo, 'Trocado direto', 'pedido fora do padrão do site vai ao banco');
    const r = await fetch(`${base}/api/feedback`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }); await r.text(); assert.equal((await lista()).itens[0].titulo, a.itens[0].titulo);
    const e = await fetch(`${base}/api/admin/memes/${id}`, { method: 'PATCH', headers: { 'content-type': 'application/json', authorization: 'Bearer chave-de-teste-prontas' }, body: JSON.stringify({ titulo: 'Editado no painel' }) }); assert.equal(e.status, 200, await e.text());
    assert.equal((await lista()).itens[0].titulo, 'Editado no painel');
    for (const u of ['/api/memepedia', '/api/personalidades/textos']) { // os textos da Memepédia: quem já tem a mesma versão não baixa de novo
      const x = await fetch(base + u); assert.equal(x.status, 200); assert.equal(typeof await x.json(), 'object'); const y = await fetch(base + u, { headers: { 'if-none-match': x.headers.get('etag') } }); assert.equal(y.status, 304, u); await y.text(); }
    const um = await fetch(`${base}/api/memepedia?id=${id}`); assert.equal(um.status, 200); await um.text();
  } finally { await new Promise((r) => server.close(r)); await db.fechar(); }
});
