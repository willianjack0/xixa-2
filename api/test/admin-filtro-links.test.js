// Lista de memes do painel: filtro "Link" (YouTube, X, Instagram, TikTok, sem link).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { semBanco, bancoDeTeste, servidor } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';

const skip = semBanco();
let db, s;
const q = async (sql, v) => (await db.pool.query(sql, v)).rows;
const GET = (c, u) => s.get(c, { headers: { 'X-Test-User': u } });
before(async () => {
  if (skip) return;
  db = await bancoDeTeste({ seed: true });
  s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) });
  await GET('/api/eu', 'chefe'); await q("UPDATE usuarios SET papel = 'admin' WHERE apelido = 'chefe'");
});
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });

test('admin de memes: filtro por onde está o vídeo (YouTube, X, Instagram, TikTok), junto com os outros filtros', { skip }, async () => {
  const cria = (id, o) => q("INSERT INTO memes (id, titulo, ano, categoria, tipo, youtube_id, video_url) VALUES ($1, 'zqvideo ' || $1, 2010, 'TV', 'video', $2, $3)", [id, o.yt || null, o.url || null]);
  await cria('fl-yt', { yt: 'FFFFFFFFFF1' }); await cria('fl-x', { url: 'https://x.com/a/status/1' }); await cria('fl-tw', { url: 'https://www.x.com/a/status/2' });
  await cria('fl-ig', { url: 'https://www.instagram.com/reel/abc/' }); await cria('fl-tt', { url: 'https://www.tiktok.com/@a/video/1' }); await cria('fl-apr', {}); await cria('fl-pen', {});
  await q("INSERT INTO links_sugeridos (meme_id, yt, autor, status, revisado_em) VALUES ('fl-apr', 'FFFFFFFFFF2', 'a', 'aprovado', now()), ('fl-pen', 'FFFFFFFFFF3', 'a', 'pendente', NULL)");
  const por = async (f, mais = '') => (await GET('/api/admin/memes?limite=200&busca=zqvideo&link=' + f + mais, 'chefe')).json;
  const ids = async (f, mais) => (await por(f, mais)).itens.map((m) => m.id).sort();
  assert.deepEqual(await ids('youtube'), ['fl-apr', 'fl-yt'], 'link sugerido e aprovado também conta'); assert.deepEqual(await ids('x'), ['fl-tw', 'fl-x']);
  assert.deepEqual(await ids('instagram'), ['fl-ig']); assert.deepEqual(await ids('tiktok'), ['fl-tt']); assert.deepEqual(await ids('sem'), ['fl-pen']);
  assert.equal((await por('x')).total, 2); assert.deepEqual(await ids('x', '&ano=2011'), []); assert.equal((await por('constructor')).total, 7, 'valor desconhecido: sem filtro');
  assert.equal((await por('youtube')).itens.find((m) => m.id === 'fl-apr').yt_aprovado, 'FFFFFFFFFF2');
});
