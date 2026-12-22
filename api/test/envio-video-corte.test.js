// Recorte do vídeo do X no envio (073): grava, aparece na fila, a moderação ajusta, cai se o link muda e vai para o meme ao aprovar.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';
const skip = semBanco();
let db, s;
const como = (apelido) => ({ headers: { 'X-Test-User': apelido } });
const q = async (sql, v = []) => (await db.pool.query(sql, v)).rows;
before(async () => { if (skip) return; db = await bancoDeTeste({ seed: true }); s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) }); });
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });
async function pessoa(apelido, { xp = 0, papel = 'usuario' } = {}) {
  await s.get('/api/eu', como(apelido));
  const id = Number((await q('SELECT id FROM usuarios WHERE lower(apelido) = lower($1)', [apelido]))[0].id);
  if (xp) { await q("INSERT INTO eventos_xp (usuario_id, valor, motivo, ref) VALUES ($1,$2,'teste',$3)", [id, xp, 'seed:' + apelido]); await q('UPDATE usuarios SET xp = xp + $2 WHERE id = $1', [id, xp]); }
  if (papel !== 'usuario') await q('UPDATE usuarios SET papel = $2 WHERE id = $1', [id, papel]);
}
const X = (n) => 'https://x.com/fulano/status/99900000000' + n, V = { y: 14, h: 499, H: 640, x: 127, w: 281 };

test('envio do X com recorte: valida, grava, modera e publica com o mesmo recorte', { skip }, async () => {
  await pessoa('autorx', { xp: 200 }); await pessoa('modx1', { papel: 'moderador' }); await pessoa('modx2', { papel: 'moderador' });
  const env = (url, video_corte, titulo) => s.post('/api/envios', { url, titulo, ano: 2015, vertical: true, video_corte }, como('autorx'));
  const ruim = await env(X(1), { ...V, w: 600 }, 'Recorte ruim'); assert.equal(ruim.status, 422); assert.deepEqual(Object.keys(ruim.json.campos), ['video_corte']);
  const r = await env(X(1), V, 'Dança do teste xis'); assert.equal(r.status, 201, JSON.stringify(r.json)); assert.deepEqual(r.json.envio.video_corte, V);
  const yt = await env('https://www.youtube.com/watch?v=CORTECORTE1', V, 'Vídeo do iutube qualquer'); assert.equal(yt.status, 201); assert.equal(yt.json.envio.video_corte, null, 'só existe no X');
  const id = r.json.envio.id, naFila = async () => (await s.get('/api/mod/fila', como('modx1'))).json.itens.find((i) => String(i.id) === String(id));
  assert.deepEqual((await naFila()).video_corte, V);
  // mexer em outro campo mantém o recorte; ajustar troca; mudar o link sem recorte novo zera
  assert.equal((await s.patch(`/api/mod/fila/${id}`, { ano: 2016 }, como('modx1'))).status, 200); assert.deepEqual((await naFila()).video_corte, V);
  assert.equal((await s.patch(`/api/mod/fila/${id}`, { url: X(2) }, como('modx1'))).status, 200); assert.equal((await naFila()).video_corte, null);
  const q2 = { y: 100, h: 499, H: 700, x: 18, w: 499 };
  assert.equal((await s.patch(`/api/mod/fila/${id}`, { video_corte: q2 }, como('modx1'))).status, 200); assert.deepEqual((await naFila()).video_corte, q2);
  await s.post(`/api/mod/fila/${id}/voto`, { voto: 'aprovado' }, como('modx1'));
  const fim = await s.post(`/api/mod/fila/${id}/voto`, { voto: 'aprovado' }, como('modx2')); assert.equal(fim.json.decidido, 'aprovado', JSON.stringify(fim.json));
  const [m] = await q('SELECT video_corte, vertical, video_url FROM memes WHERE id = $1', [fim.json.meme_id]);
  assert.deepEqual(m.video_corte, q2); assert.equal(m.vertical, true); assert.match(m.video_url, /999000000002$/);
});
