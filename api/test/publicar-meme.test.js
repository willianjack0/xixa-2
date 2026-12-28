// Meme do acervo compartilhado no próprio perfil (POST /api/publicacoes { meme_id }): só meme publicado, aparece nas
// publicações do perfil como meme, compartilhar de novo não duplica, só o dono apaga. Contra Postgres descartável.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';

const skip = semBanco();
let db, s, n = 0;
before(async () => {
  if (skip) return;
  db = await bancoDeTeste({ seed: true });
  s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) });
});
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });
const como = (u) => ({ headers: { 'X-Test-User': u } });
const novo = async () => { const u = 'pmm' + (++n) + 'x'; const e = await s.get('/api/eu', como(u)); return { u, id: e.json.usuario.id }; };

test('compartilhar meme no perfil: só publicado, sem duplicar, aparece no perfil e só o dono apaga', { skip }, async () => {
  const a = await novo(), b = await novo();
  const { rows: [m] } = await db.pool.query("SELECT id, titulo FROM memes WHERE status = 'publicado' ORDER BY id LIMIT 1");
  assert.ok(m, 'o seed tem meme publicado');
  assert.equal((await s.post('/api/publicacoes', { meme_id: 'nao-existe-123' }, como(a.u))).status, 422);
  assert.equal((await s.post('/api/publicacoes', { meme_id: '../x' }, como(a.u))).status, 422);
  const ok = await s.post('/api/publicacoes', { meme_id: m.id, legenda: 'clássico' }, como(a.u));
  assert.equal(ok.status, 201, JSON.stringify(ok.json));
  assert.equal(ok.json.tipo, 'meme'); assert.match(ok.json.id, /^s\d+$/);
  assert.equal(ok.json.meme.id, m.id); assert.equal(ok.json.legenda, 'clássico');
  const de2 = await s.post('/api/publicacoes', { meme_id: m.id }, como(a.u));
  assert.equal(de2.json.id, ok.json.id, 'compartilhar de novo sobe a mesma publicação');
  const pubs = (await s.get('/api/perfil/' + a.u, como(b.u))).json.publicacoes.filter((x) => x.id === ok.json.id);
  assert.equal(pubs.length, 1); assert.equal(pubs[0].pode_apagar, false, 'visitante não apaga');
  assert.equal((await s.del('/api/publicacoes/' + ok.json.id, como(b.u))).status, 404, 'outra pessoa não apaga');
  assert.equal((await s.del('/api/publicacoes/' + ok.json.id, como(a.u))).status, 200);
  assert.equal((await s.get('/api/perfil/' + a.u, como(a.u))).json.publicacoes.filter((x) => x.id === ok.json.id).length, 0);
});

test('meme com selo de cuidado ou +18: pode ser compartilhado no perfil, sempre sem a imagem', { skip }, async () => {
  const a = await novo();
  const { rows: [m] } = await db.pool.query("SELECT id FROM memes WHERE status = 'publicado' ORDER BY id DESC LIMIT 1");
  const ok = await s.post('/api/publicacoes', { meme_id: m.id }, como(a.u));
  assert.equal(ok.status, 201, JSON.stringify(ok.json));
  try {
    for (const [tipo, adulto] of [['racismo', false], ['adulto', true]]) {
      await db.pool.query('UPDATE memes SET cuidado_tipo = $2 WHERE id = $1', [m.id, tipo]);
      assert.equal((await s.post('/api/publicacoes', { meme_id: m.id }, como(a.u))).status, 201, tipo);
      const p = (await s.get('/api/perfil/' + a.u, como(a.u))).json.publicacoes.find((x) => x.id === ok.json.id);
      assert.deepEqual([p.meme.adulto, p.meme.imagem, p.meme.youtube_id], [adulto, null, null], tipo);
    }
  } finally {
    await db.pool.query('UPDATE memes SET cuidado_tipo = NULL WHERE id = $1', [m.id]);
  }
});

test('retweetar no perfil: só tweet publicado, sem duplicar, +18 vai sem texto nem imagem, só o dono apaga', { skip }, async () => {
  const a = await novo(), b = await novo(), P = (c, u) => s.post('/api/publicacoes', c, como(u)), ver = async (u, id) => (await s.get('/api/perfil/' + a.u, como(u))).json.publicacoes.find((x) => x.id === id);
  const { rows: [t] } = await db.pool.query("SELECT id::int AS id, usuario, texto FROM tweets WHERE status = 'publicado' AND NOT adulto AND texto <> '' ORDER BY id LIMIT 1");
  for (const ruim of [99999999, '1', 0, -1, 1.5, null, '1; DROP']) assert.equal((await P({ tweet_id: ruim }, a.u)).status, 422, String(ruim));
  const ok = await P({ tweet_id: t.id, legenda: 'clássico' }, a.u); assert.equal(ok.status, 201, JSON.stringify(ok.json)); assert.match(ok.json.id, /^t\d+$/); assert.deepEqual([ok.json.tipo, ok.json.legenda, ok.json.tweet.id, ok.json.tweet.texto], ['tweet', 'clássico', t.id, t.texto]);
  assert.equal((await P({ tweet_id: t.id }, a.u)).json.id, ok.json.id, 'de novo sobe a mesma publicação');
  assert.deepEqual([(await ver(b.u, ok.json.id)).pode_apagar, (await ver(a.u, ok.json.id)).pode_apagar], [false, true]);
  try {
    await db.pool.query("UPDATE tweets SET adulto = true WHERE id = $1", [t.id]); const p = await ver(b.u, ok.json.id); assert.deepEqual([p.tweet.adulto, p.tweet.texto, p.tweet.imagem, p.tweet.citado], [true, '', null, null]);
    await db.pool.query("UPDATE tweets SET adulto = false, status = 'oculto' WHERE id = $1", [t.id]); assert.equal(await ver(a.u, ok.json.id), undefined, 'escondido some do perfil'); assert.equal((await P({ tweet_id: t.id }, a.u)).status, 422);
  } finally { await db.pool.query("UPDATE tweets SET adulto = false, status = 'publicado' WHERE id = $1", [t.id]); }
  assert.equal((await s.del('/api/publicacoes/' + ok.json.id, como(b.u))).status, 404); assert.equal((await s.del('/api/publicacoes/' + ok.json.id, como(a.u))).status, 200); assert.equal(await ver(a.u, ok.json.id), undefined);
});
