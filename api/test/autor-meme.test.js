// Autor do meme: o perfil que publicou, nunca quem mandou para o site. Migração 100 e aprovação de envio.
import fs from 'node:fs';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';
import { usarBuscaYt, limparCacheYt } from '../routes/yt.js';
import { perfilDoLink, nomeDoCanal, fonteComoAutor } from '../lib/autor-meme.js';

const skip = semBanco(); let db, s; const CANAL = {};
const q = async (sql, v = []) => (await db.pool.query(sql, v)).rows, H = (u) => ({ headers: { 'X-Test-User': u } });
before(async () => {
  usarBuscaYt(async (u) => { const id = decodeURIComponent(u).split('v=')[1]; return CANAL[id] ? { ok: true, json: async () => ({ author_name: CANAL[id] }) } : { ok: false }; }); limparCacheYt();
  if (skip) return; db = await bancoDeTeste({ seed: true }); s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) });
  for (const [u, p] of [['remetente', 'usuario'], ['mod1', 'moderador'], ['mod2', 'moderador']]) { await s.get('/api/carteira', H(u)); await q('UPDATE usuarios SET papel = $2 WHERE apelido = $1', [u, p]); await q("INSERT INTO eventos_xp (usuario_id, motivo, valor, ref) SELECT id, 'ajuste_admin', 200, 'teste' FROM usuarios WHERE apelido = $1", [u]); }
});
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });
const autor = async (id) => (await q('SELECT autor FROM memes WHERE id = $1', [id]))[0].autor;

test('link, canal e fonte', () => {
  assert.equal(perfilDoLink('https://x.com/qqrmeme/status/123?s=46'), '@qqrmeme'); assert.equal(perfilDoLink('https://twitter.com/i/status/123'), null);
  assert.equal(perfilDoLink('https://www.tiktok.com/@padree.doug/video/71'), '@padree.doug'); assert.equal(perfilDoLink('https://www.instagram.com/reel/DPM/'), null);
  assert.equal(nomeDoCanal('Tiririca - Topic'), 'Tiririca'); assert.equal(nomeDoCanal('  The   Gang '), 'The Gang'); assert.equal(nomeDoCanal(''), null);
  assert.equal(fonteComoAutor('LDRV'), 'LDRV'); assert.equal(fonteComoAutor('https://site.com/a'), null);
});

test('aprovar um envio: o autor é o canal ou o @, e quem mandou continua no envio', { skip }, async () => {
  const aprovar = async (url, titulo) => { const r = await s.post('/api/envios', { url, titulo, ano: 2015, categoria: 'Zoeira', data: '2015-03-02' }, H('remetente')); assert.equal(r.status, 201, JSON.stringify(r.json));
    let f; for (const u of ['mod1', 'mod2']) f = (await s.post(`/api/mod/fila/${r.json.envio.id}/voto`, { voto: 'aprovado' }, H(u))).json; assert.equal(f.decidido, 'aprovado', JSON.stringify(f)); return f.meme_id; };
  CANAL.QQQQQQQQQQ1 = 'Canal que Publicou';
  const a = await aprovar('https://www.youtube.com/watch?v=QQQQQQQQQQ1', 'Meme do canal zzz'); assert.equal(await autor(a), 'Canal que Publicou');
  const b = await aprovar('https://x.com/perfil_x/status/1234567890', 'Meme do xis yyy'); assert.equal(await autor(b), '@perfil_x');
  const c = await aprovar('https://www.youtube.com/watch?v=QQQQQQQQQQ2', 'Canal fora do ar www'); assert.equal(await autor(c), null, 'sem resposta: vazio, nunca quem mandou');
  assert.equal((await s.get('/api/memes?limite=500')).json.itens.find((m) => m.id === a).enviado_por, 'remetente');
  // migração 100 outra vez: tira o apelido de quem mandou e lê o @ do link
  await q("UPDATE memes SET autor = 'Remetente' WHERE id = ANY($1)", [[b, c]]); await q("UPDATE memes SET autor = 'Autor escolhido' WHERE id = $1", [a]);
  const cli = await db.pool.connect(); try { await cli.query('BEGIN'); await cli.query(fs.readFileSync(new URL('../migrations/100_autor_do_meme.sql', import.meta.url), 'utf8')); await cli.query('COMMIT'); } finally { cli.release(); }
  assert.deepEqual([await autor(a), await autor(b), await autor(c)], ['Autor escolhido', '@perfil_x', null]);
});
