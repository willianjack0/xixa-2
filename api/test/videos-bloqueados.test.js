// Vídeos do YouTube que não tocam no site: aviso do player (público) e a lista do painel, com a conferência na API do YouTube.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { avisoRepetido, redeDoLink, conferirSino } from '../lib/videos-caidos.js';
import { listar } from '../lib/notificacoes.js';

const skip = semBanco();
let db, s, s2;
const T = { headers: { Authorization: 'Bearer segredo' } };
const fetchReal = globalThis.fetch;
before(async () => {
  if (skip) return;
  db = await bancoDeTeste({ seed: true });
  s = await servidor(db.pool, { adminToken: 'segredo' });
  s2 = await servidor(db.pool, { adminToken: 'segredo', ytKey: 'chave-teste' });
});
after(async () => { if (skip) return; globalThis.fetch = fetchReal; await s.fechar(); await s2.fechar(); await db.fechar(); });
// o YouTube de mentira: por id, o que a API (com chave) ou o oEmbed (sem chave) responde
const ytFalso = (oembed = {}, api = {}) => { globalThis.fetch = async (u, o) => {
  u = String(u); if (u.startsWith('https://www.youtube.com/oembed')) { const id = new URL(new URL(u).searchParams.get('url')).searchParams.get('v'); return new Response('{}', { status: oembed[id] || 200 }); }
  if (u.startsWith('https://www.googleapis.com/youtube/v3/videos')) return new Response(JSON.stringify({ items: new URL(u).searchParams.get('id').split(',').filter((id) => api[id] !== 'sumiu').map((id) => ({ id, status: { privacyStatus: api[id] === 'privado' ? 'private' : 'public', embeddable: !/semembed/.test(api[id] || '') }, contentDetails: { contentRating: /idade/.test(api[id] || '') ? { ytRating: 'ytAgeRestricted' } : {} } })) }), { status: 200 });
  return fetchReal(u, o); }; };
const umMeme = async () => (await db.pool.query("SELECT id, youtube_id FROM memes WHERE status = 'publicado' AND youtube_id IS NOT NULL ORDER BY id LIMIT 3")).rows;

test('aviso do player: grava para o link atual, soma repetidos, ignora código/meme inválido; troca de link some da lista', { skip }, async () => {
  const [a] = await umMeme(); ytFalso({ [a.youtube_id]: 401 });
  assert.equal((await s.post('/api/videos-bloqueados', { meme_id: a.id, codigo: 150 })).status, 202);
  assert.equal((await s.post('/api/videos-bloqueados', { meme_id: a.id, codigo: 150 })).status, 202);
  for (const ruim of [{ meme_id: a.id, codigo: 999 }, { meme_id: 'X Y', codigo: 150 }, { meme_id: a.id }]) assert.equal((await s.post('/api/videos-bloqueados', ruim)).status, 400);
  assert.equal((await s.post('/api/videos-bloqueados', { meme_id: 'nao-existe', codigo: 100 })).json.ok, false);
  assert.equal((await s.get('/api/admin/videos-bloqueados')).status, 401, 'lista só para admin');
  let l = (await s.get('/api/admin/videos-bloqueados', T)).json;
  const it = l.itens.find((x) => x.id === a.id);
  assert.equal(it.avisos, 2); assert.equal(it.motivo, 'o dono desligou a incorporação'); assert.equal(it.fonte, 'site');
  await db.pool.query("UPDATE memes SET youtube_id = 'zzzzzzzzzzz' WHERE id = $1", [a.id]);
  l = (await s.get('/api/admin/videos-bloqueados', T)).json;
  assert.ok(!l.itens.some((x) => x.id === a.id), 'link trocado: o aviso antigo não vale mais');
  await db.pool.query('UPDATE memes SET youtube_id = $2 WHERE id = $1', [a.id, a.youtube_id]); globalThis.fetch = fetchReal;
});

test('conferir no YouTube: sem chave avisa; com chave lista removidos, sem incorporação e com restrição de idade', { skip }, async () => {
  const sem = (await s.get('/api/admin/videos-bloqueados?conferir=1', T)).json;
  assert.equal(sem.conferido, false); assert.match(sem.erro, /YT_API_KEY/);
  const [, b, c] = await umMeme();
  globalThis.fetch = async (u, o) => {
    if (!String(u).startsWith('https://www.googleapis.com/youtube/v3/videos')) return fetchReal(u, o);
    const ids = new URL(u).searchParams.get('id').split(',');
    const items = ids.filter((id) => id !== b.youtube_id).map((id) => ({ id, status: { privacyStatus: 'public', embeddable: id !== c.youtube_id }, contentDetails: { contentRating: {} } }));
    return new Response(JSON.stringify({ items }), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  const r = (await s2.get('/api/admin/videos-bloqueados?conferir=1', T)).json;
  globalThis.fetch = fetchReal;
  assert.equal(r.conferido, true, JSON.stringify(r));
  assert.equal(r.itens.find((x) => x.id === b.id).motivo, 'removido ou privado');
  assert.equal(r.itens.find((x) => x.id === c.id).motivo, 'o dono desligou a incorporação');
  assert.equal(r.itens.find((x) => x.id === c.id).fonte, 'YouTube');
});

test('rede do link e a mesma pessoa contando uma vez por dia', () => {
  assert.deepEqual(['https://x.com/a/status/1', 'https://www.instagram.com/reel/a/', 'https://www.tiktok.com/@a/video/1', 'https://www.facebook.com/a/videos/1', 'https://naox.com/', 'lixo'].map(redeDoLink), ['x', 'instagram', 'tiktok', 'facebook', 'outra', 'outra']);
  const t = Date.now(); assert.equal(avisoRepetido('1.1.1.1', 'm', t), false); assert.equal(avisoRepetido('1.1.1.1', 'm', t + 1000), true); assert.equal(avisoRepetido('2.2.2.2', 'm', t), false); assert.equal(avisoRepetido('1.1.1.1', 'm', t + 864e5 + 1), false);
});

test('sino dos admins: uma notificação por dia que sobe de número; redes só com 2 pessoas; moderador e usuário não recebem; "está tocando" tira da lista', { skip }, async () => {
  const q = async (sql, v) => (await db.pool.query(sql, v)).rows;
  await q('DELETE FROM videos_bloqueados');
  const pessoa = async (nome, papel) => (await q("INSERT INTO usuarios (apelido, papel) VALUES ($1, $2) RETURNING id", [nome, papel]))[0].id;
  const adm = await pessoa('chefevid', 'admin'), mod = await pessoa('modervid1', 'moderador'), comum = await pessoa('comumvid12', 'usuario');
  const sino = async (id) => (await listar(db.pool, id)).itens.filter((x) => x.tipo === 'video_caido');
  const [a, b, c] = await umMeme();
  // YouTube: conta na hora
  await s.post('/api/videos-bloqueados', { meme_id: a.id, codigo: 100 });
  let l = await sino(adm); assert.equal(l.length, 1); assert.match(l[0].texto, /^1 vídeo caiu hoje: “/); assert.equal(l[0].link, '/seppzone/#videos-caidos'); assert.equal(l[0].lida, false);
  assert.equal((await sino(mod)).length + (await sino(comum)).length, 0);
  await q('UPDATE notificacoes SET lida_em = now() WHERE usuario_id = $1', [adm]);
  await s.post('/api/videos-bloqueados', { meme_id: a.id, codigo: 100 }); assert.equal((await sino(adm))[0].lida, true, 'o mesmo vídeo não avisa de novo');
  await s.post('/api/videos-bloqueados', { meme_id: b.id, codigo: 5 }); assert.equal((await sino(adm))[0].lida, true, 'problema do navegador sozinho não toca o sino');
  // rede: a 1ª pessoa entra na lista, a 2ª toca o sino
  const url = 'https://www.tiktok.com/@fulano/video/7000000000000000001'; await q('UPDATE memes SET youtube_id = NULL, video_url = $2 WHERE id = $1', [c.id, url]);
  for (const ruim of [{ meme_id: c.id, motivo: 'toString' }, { meme_id: 'X Y', motivo: 'player' }]) assert.equal((await s.post('/api/videos-bloqueados', ruim)).status, 400);
  assert.equal((await s.post('/api/videos-bloqueados', { meme_id: a.id, motivo: 'visitante' })).json.ok, false, 'meme do YouTube não entra por aqui');
  assert.equal((await s.post('/api/videos-bloqueados', { meme_id: c.id, motivo: 'visitante' })).json.ok, true);
  await s.post('/api/videos-bloqueados', { meme_id: c.id, motivo: 'visitante' }); // a mesma pessoa
  let it = (await s.get('/api/admin/videos-bloqueados', T)).json.itens.find((x) => x.id === c.id);
  assert.deepEqual([it.rede, it.url, it.avisos, it.hoje], ['tiktok', url, 1, false]); assert.equal((await sino(adm))[0].lida, true);
  await q('UPDATE videos_rede_avisos SET vezes = 2 WHERE meme_id = $1', [c.id]); await Promise.all([conferirSino(db.pool), conferirSino(db.pool)]);
  l = await sino(adm); assert.equal(l.length, 1, 'continua uma só'); assert.match(l[0].texto, /^2 vídeos caíram hoje/); assert.equal(l[0].lida, false, 'volta a ficar não lida');
  const lista = (await s.get('/api/admin/videos-bloqueados', T)).json.itens; assert.equal(lista[0].hoje, true, 'os de hoje primeiro'); assert.equal(lista.find((x) => x.id === a.id).url, 'https://www.youtube.com/watch?v=' + a.youtube_id);
  // conferiu: está tocando
  const ok = (id, t = T) => s.post('/api/admin/videos-bloqueados/tocando', { meme_id: id }, t);
  assert.equal((await ok(c.id, {})).status, 401); assert.equal((await ok(c.id)).status, 200); assert.equal((await ok(c.id)).status, 404); assert.equal((await ok(a.id)).status, 200);
  assert.ok(!(await s.get('/api/admin/videos-bloqueados', T)).json.itens.some((x) => x.id === c.id || x.id === a.id));
  assert.equal((await q('SELECT ok_em FROM videos_rede_avisos WHERE meme_id = $1', [c.id]))[0].ok_em !== null, true);
  // trocar o link: a lista não mostra mais o antigo
  await q('UPDATE videos_rede_avisos SET ok_em = NULL'); await q('UPDATE memes SET video_url = $2 WHERE id = $1', [c.id, url + '2']);
  assert.ok(!(await s.get('/api/admin/videos-bloqueados', T)).json.itens.some((x) => x.id === c.id));
  await q('UPDATE memes SET youtube_id = $2, video_url = NULL WHERE id = $1', [c.id, c.youtube_id]);
});

test('só restrição de idade não é vídeo caído: nem sino nem lista (mas os jogos continuam sabendo); bloqueado, privado e removido contam', { skip }, async () => {
  const q = async (sql, v) => (await db.pool.query(sql, v)).rows, [a, b, c] = await umMeme();
  const [{ id: adm }] = await q("SELECT id FROM usuarios WHERE apelido = 'chefevid'"), sino = async () => (await listar(db.pool, adm)).itens.filter((x) => x.tipo === 'video_caido');
  const zera = async () => { await q('DELETE FROM videos_bloqueados'); await q('DELETE FROM videos_rede_avisos'); await q('DELETE FROM notificacoes'); };
  const lista = async (srv, extra = '') => (await srv.get('/api/admin/videos-bloqueados' + extra, T)).json.itens;
  try {
    // com a chave do YouTube
    await zera(); ytFalso({}, { [a.youtube_id]: 'idade', [b.youtube_id]: 'idade semembed' });
    await s2.post('/api/videos-bloqueados', { meme_id: a.id, codigo: 150 }); assert.equal((await sino()).length, 0, 'só idade: sem sino'); assert.deepEqual(await lista(s2), []); assert.deepEqual((await lista(s2, '?conferir=1')).map((x) => x.id), [b.id], 'na conferência geral também fica de fora');
    assert.equal((await q('SELECT 1 FROM videos_bloqueados WHERE meme_id = $1', [a.id])).length, 1, 'a linha fica para os jogos');
    await s2.post('/api/videos-bloqueados', { meme_id: b.id, codigo: 150 }); assert.match((await sino())[0].texto, /^1 vídeo caiu hoje/); // idade e incorporação desligada: está bloqueado
    await s2.post('/api/videos-bloqueados', { meme_id: c.id, codigo: 101 }); assert.match((await sino())[0].texto, /^2 vídeos/); assert.equal((await lista(s2)).find((x) => x.id === c.id).motivo, 'bloqueado fora do YouTube');
    await s2.post('/api/videos-bloqueados', { meme_id: a.id, codigo: 100 }); assert.match((await sino())[0].texto, /^3 vídeos/, 'o de idade foi removido depois: agora conta');
    // sem a chave: o que dá para confirmar conta; o resto fica por último, sem sino
    await zera(); ytFalso({ [a.youtube_id]: 200, [b.youtube_id]: 403, [c.youtube_id]: 401 });
    await s.post('/api/videos-bloqueados', { meme_id: a.id, codigo: 150 }); assert.equal((await sino()).length, 0);
    await s.post('/api/videos-bloqueados', { meme_id: b.id, codigo: 150 }); await s.post('/api/videos-bloqueados', { meme_id: c.id, codigo: 150 }); assert.match((await sino())[0].texto, /^2 vídeos/);
    const l = await lista(s); assert.equal(l.at(-1).id, a.id); assert.deepEqual([l.at(-1).motivo, l.at(-1).hoje], ['pode ser só restrição de idade', false]);
    // aviso antigo, sem motivo: a lista pergunta ao YouTube
    await zera(); await q("INSERT INTO videos_bloqueados (meme_id, youtube_id, codigo, avisado_em) VALUES ($1, $2, 150, now() - interval '9 days')", [a.id, a.youtube_id]); ytFalso({}, { [a.youtube_id]: 'idade' }); assert.deepEqual(await lista(s2), []);
    // YouTube fora do ar: guarda sem motivo e não avisa
    await zera(); globalThis.fetch = async (u, o) => { if (/youtube|googleapis/.test(String(u))) throw new Error('rede'); return fetchReal(u, o); };
    assert.equal((await s.post('/api/videos-bloqueados', { meme_id: a.id, codigo: 150 })).json.ok, true); assert.equal((await sino()).length, 0); assert.equal((await q('SELECT motivo FROM videos_bloqueados'))[0].motivo, null);
  } finally { globalThis.fetch = fetchReal; }
});
