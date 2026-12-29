// Jogos da página inicial: Juízo Final (voto, fechamento e XP), Copa dos Memes (fases, XP, campeão) e o placar do "Que ano foi isso?".
import fs from 'node:fs';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';
import { verJuizo, votarJuizo, verCopa, votarCopa, virarDia, somaDias, gravarAno } from '../jogos/servico.js';

const skip = semBanco(); let db, s; const U = {};
const q = async (sql, v = []) => (await db.pool.query(sql, v)).rows, H = (u) => ({ headers: { 'X-Test-User': u } });
const xp = async (u, motivo) => (await q('SELECT coalesce(sum(valor),0)::int AS n FROM eventos_xp WHERE usuario_id = $1 AND motivo = $2', [U[u], motivo]))[0].n;
const D0 = new Date('2027-03-01T15:00:00Z'), mais = (n) => new Date(D0.getTime() + n * 864e5);
before(async () => { if (skip) return; db = await bancoDeTeste({ seed: true }); s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) });
  for (const u of ['ana', 'bia', 'caio']) { await s.get('/api/carteira', H(u)); U[u] = Number((await q('SELECT id FROM usuarios WHERE apelido = $1', [u]))[0].id); } });
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });
const eu = (u, agora) => ({ quem: 'u:' + U[u], usuarioId: U[u], agora });

test('Juízo: 10 memes sem selo a cada 3 dias, voto único, parcial escondida, visitante conta e o XP sai quando a campanha fecha', { skip }, async () => {
  const j = await verJuizo(db.pool, eu('ana', D0)); assert.equal(j.inicio, '2027-03-01'); assert.equal(j.memes.length, 10); assert.equal(new Date(j.fecha_em).toISOString(), '2027-03-04T03:00:00.000Z');
  assert.equal((await q('SELECT count(*)::int AS n FROM juizo_memes j JOIN memes m ON m.id = j.meme_id WHERE m.cuidado_tipo IS NOT NULL'))[0].n, 0);
  const [a, b, c] = j.memes.map((m) => m.id), votar = (u, memeId, salvo) => votarJuizo(db.pool, { ...eu(u, D0), memeId, salvo });
  await votar('ana', a, true); await votar('bia', a, true); await votar('caio', a, false);          // a: salvo 2 x 1
  assert.equal((await votar('ana', a, false)).voto, true, 'o primeiro voto é o que vale');
  await votar('ana', b, true); await votar('bia', b, false);                                          // b: empate, vale para os dois
  await votar('caio', c, false); await votarJuizo(db.pool, { quem: 'v:x', memeId: c, salvo: true, agora: D0 }); await votarJuizo(db.pool, { quem: 'v:y', memeId: c, salvo: true, agora: D0 }); // visitantes viram o c
  const meio = await verJuizo(db.pool, eu('ana', D0)); assert.equal(meio.memes[0].voto, true); assert.ok(!JSON.stringify(meio).includes('pct_salvo'), 'sem parcial antes de fechar');
  await assert.rejects(votarJuizo(db.pool, { ...eu('ana', D0), memeId: 'nao-esta', salvo: true }), /julgamento/);
  assert.equal(await xp('ana', 'juizo'), 0);
  const d6 = await verJuizo(db.pool, eu('ana', mais(2))); assert.equal(d6.inicio, '2027-03-01', 'a mesma campanha nos 3 dias'); assert.equal(await xp('ana', 'juizo'), 0);
  const d1 = await verJuizo(db.pool, eu('ana', mais(3))); await virarDia(db.pool, mais(3)); assert.equal(d1.inicio, '2027-03-04');
  assert.deepEqual([await xp('ana', 'juizo'), await xp('bia', 'juizo'), await xp('caio', 'juizo')], [10, 10, 0]);
  assert.deepEqual(d1.ultimo, { inicio: '2027-03-01', votos: 2, acertos: 2, xp: 10 });
  assert.deepEqual(d1.julgados.find((x) => x.id === a), { id: a, titulo: d1.julgados.find((x) => x.id === a).titulo, pct_salvo: 67, voto: true });
  assert.ok(d1.memes.every((m) => !j.memes.some((x) => x.id === m.id)), 'não repete na campanha seguinte'); assert.equal((await q("SELECT count(*)::int AS n FROM juizo_votos WHERE usuario_id IS NULL"))[0].n, 0, 'apaga o rastro do visitante');
  const lista = (await s.get('/api/memes?limite=500')).json.itens; const e = (id) => lista.find((m) => m.id === id).etiquetas;
  assert.deepEqual(e(a), ['juizo:2027']); assert.deepEqual(e(b), [], 'empate não ganha etiqueta'); assert.deepEqual(e(c), ['juizo:2027']);
});

test('Copa: uma rodada por semana (oitavas, quartas, semifinal e final) que fecha sozinha; 10 XP por acerto e 25 no campeão; começa outra depois', { skip }, async () => {
  await q('DELETE FROM copas'); // a do teste anterior já andou
  const ver = (n, u = 'ana') => verCopa(db.pool, { usuarioId: u && U[u], agora: mais(20 + n) });
  const ini = await ver(0), dia = (await q("SELECT to_char(inicio, 'YYYY-MM-DD') AS d FROM copas ORDER BY id LIMIT 1"))[0].d; assert.equal(dia, '2027-03-21');
  assert.deepEqual([ini.fases, ini.fase, ini.fase_nome, ini.jogos.length], [4, 1, 'oitavas', 8]); assert.equal(new Set(ini.jogos.flatMap((g) => [g.a.id, g.b.id])).size, 16); assert.ok(!('pct_a' in ini.jogos[0]));
  assert.equal(ini.fecha_em.toISOString(), '2027-03-28T03:00:00.000Z', 'a rodada dura uma semana');
  const votar = (u, g, memeId, n) => votarCopa(db.pool, { usuarioId: U[u], fase: g.fase, ordem: g.ordem, memeId, agora: mais(20 + n) });
  const g1 = ini.jogos[0]; await votar('ana', g1, g1.b.id, 1); await votar('bia', g1, g1.b.id, 1); await votar('caio', g1, g1.a.id, 1);
  assert.equal((await votar('ana', g1, g1.a.id, 1)).meu, g1.b.id); await assert.rejects(votar('ana', g1, 'outro', 1), /fechou/);
  assert.equal((await ver(6)).fase, 1, 'no sétimo dia ainda são as oitavas');
  const qua = await ver(7); assert.deepEqual([qua.fase, qua.fase_nome, qua.jogos.length], [2, 'quartas', 12]);
  assert.deepEqual([qua.jogos[0].vencedor, qua.jogos[0].pct_a, qua.jogos[0].acertou], [g1.b.id, 33, true]); const q1 = qua.jogos[8]; assert.equal(q1.a.id, g1.b.id);
  assert.deepEqual([await xp('ana', 'copa'), await xp('bia', 'copa'), await xp('caio', 'copa')], [10, 10, 0]);
  await assert.rejects(votar('bia', ini.jogos[1], ini.jogos[1].a.id, 8), /fechou/, 'rodada passada não recebe voto');
  await q("UPDATE memes SET status = 'oculto' WHERE id = $1", [q1.b.id]); await votar('caio', q1, q1.b.id, 8); // saiu do site: perde mesmo com voto
  const semi = await ver(14), s1 = semi.jogos.find((g) => g.fase === 3); assert.deepEqual([semi.fase_nome, semi.jogos.length, s1.a.id], ['semifinal', 14, g1.b.id]); await votar('ana', s1, s1.a.id, 15);
  const fin = await ver(21), gf = fin.jogos.find((g) => g.fase === 4); assert.deepEqual([fin.fase, fin.fase_nome, fin.jogos.length, gf.a.id], [4, 'final', 15, g1.b.id]);
  await votar('ana', gf, gf.a.id, 22);
  const nova = await ver(28); assert.equal(nova.fase, 1); assert.notEqual(nova.copa, fin.copa); assert.equal(nova.campeao.id, g1.b.id);
  assert.equal(await xp('ana', 'copa'), 45); assert.ok(!nova.jogos.some((g) => [g.a.id, g.b.id].includes(g1.b.id)), 'quem jogou descansa'); assert.deepEqual((await s.get('/api/memes?limite=500')).json.itens.find((m) => m.id === g1.b.id).etiquetas.filter((x) => x.startsWith('copa')), ['copa:2027']);
  // site parado por semanas: fecha tudo de uma vez, sem repetir prêmio
  const tarde = await ver(140, null); assert.equal(tarde.fase, 1); assert.equal(await xp('ana', 'copa'), 45); assert.equal((await q('SELECT count(*)::int AS n FROM copas WHERE fechada_em IS NULL'))[0].n, 1);
  assert.equal(somaDias('2027-02-28', 1), '2027-03-01');
});

test('memes novos têm vaga: 5 no Juízo e 4 estreantes na Copa, sempre contra um dos outros; ninguém repete enquanto há quem nunca jogou', { skip }, async () => {
  const D = new Date('2029-01-01T15:00:00Z'), dia = (n) => new Date(D.getTime() + n * 864e5), jz = async (n) => (await verJuizo(db.pool, eu('ana', dia(n)))).memes.map((m) => m.id);
  await q('DELETE FROM copas'); await q('DELETE FROM juizo_memes'); await q("UPDATE memes SET publicado_em = '2026-01-01'");
  const bons = (await q("SELECT id FROM memes WHERE status = 'publicado' AND cuidado_tipo IS NULL AND youtube_id IS NOT NULL ORDER BY id LIMIT 20")).map((x) => x.id), novos = bons.slice(0, 12);
  await q("UPDATE memes SET publicado_em = '2028-12-30T12:00:00Z' WHERE id = ANY($1)", [novos]);
  const um = await jz(0); assert.equal(um.length, 10); assert.ok(um.filter((id) => novos.includes(id)).length >= 5, 'cinco vagas para os novos');
  const { jogos } = await verCopa(db.pool, { agora: dia(0) }), c1 = jogos.flatMap((g) => [g.a.id, g.b.id]); assert.equal(new Set(c1).size, 16);
  assert.ok(c1.filter((id) => novos.includes(id)).length >= 4, 'quatro estreantes'); assert.ok(!c1.some((id) => um.includes(id)), 'quem está no Juízo não está na Copa');
  // semana sem meme novo: continua com 10; e nada se repete até todo mundo ter jogado
  const total = (await q("SELECT count(*)::int AS n FROM memes m WHERE status = 'publicado' AND cuidado_tipo IS NULL AND (youtube_id IS NOT NULL OR EXISTS (SELECT 1 FROM midias d WHERE d.meme_id = m.id AND d.tipo = 'imagem')) AND NOT EXISTS (SELECT 1 FROM videos_bloqueados v WHERE v.meme_id = m.id AND v.youtube_id = m.youtube_id)"))[0].n;
  const passou = new Set(um); for (let w = 1; w < Math.floor(total / 10); w++) { const l = await jz(w * 3); assert.equal(l.length, 10); for (const id of l) { assert.ok(!passou.has(id), 'repetiu ' + id); passou.add(id); } }
  await q('DELETE FROM copas'); const copas = new Set(); let n = 0; await q('DELETE FROM juizo_memes');
  for (let k = 0; k < Math.min(8, Math.floor(total / 16) - 1); k++) { const c = await verCopa(db.pool, { agora: dia(4000 + k * 28) }); for (const g of c.jogos.filter((x) => x.fase === 1)) for (const id of [g.a.id, g.b.id]) { assert.ok(!copas.has(id), 'copa repetiu ' + id); copas.add(id); n++; } }
  assert.ok(n >= 32);
});
test('Copa: a de 8 memes que estava no ar vira oitavas sem perder votos (migration 088); se já passou da primeira fase, termina como era', { skip }, async () => {
  const sql = fs.readFileSync(new URL('../migrations/088_copa_com_oitavas.sql', import.meta.url), 'utf8'), converte = 'DO ' + sql.split(/^DO /m)[1];
  const ms = (await q("SELECT id FROM memes WHERE status = 'publicado' AND cuidado_tipo IS NULL ORDER BY id LIMIT 8")).map((x) => x.id);
  const velha = async (inicio) => { await q('DELETE FROM copas'); const [c] = await q('INSERT INTO copas (inicio, fases) VALUES ($1, 3) RETURNING id', [inicio]); for (let i = 0; i < 4; i++) await q('INSERT INTO copa_jogos (copa_id, fase, ordem, meme_a, meme_b) VALUES ($1, 1, $2, $3, $4)', [c.id, i + 1, ms[i * 2], ms[i * 2 + 1]]); return c.id; };
  const id = await velha('2026-12-22'); await q('INSERT INTO copa_votos (copa_id, fase, ordem, usuario_id, meme_id) VALUES ($1, 1, 2, $2, $3)', [id, U.ana, ms[2]]);
  await q(converte); const c = await verCopa(db.pool, { usuarioId: U.ana });
  assert.deepEqual([c.copa, c.fases, c.fase_nome, c.jogos.length], [Number(id), 4, 'oitavas', 8]); assert.equal(c.jogos[1].meu, ms[2], 'o voto continua'); assert.equal(new Set(c.jogos.flatMap((g) => [g.a.id, g.b.id])).size, 16);
  assert.ok(c.fecha_em - Date.now() > 5.9 * 864e5, 'a semana começa a contar no dia da mudança');
  // já estava na semifinal: segue com 3 fases, 14 dias
  const v2 = await velha('2030-01-01'), em = (n) => new Date(Date.parse('2030-01-01T15:00:00Z') + n * 864e5); let x = await verCopa(db.pool, { agora: em(5) }); assert.equal(x.fase_nome, 'semifinal');
  await q(converte); x = await verCopa(db.pool, { agora: em(9) }); assert.deepEqual([x.copa, x.fases, x.fase, x.fase_nome], [Number(v2), 3, 3, 'final']); x = await verCopa(db.pool, { agora: em(14) }); assert.deepEqual([x.fases, x.fase_nome], [4, 'oitavas']);
});

test('rotas: visitante vota só no Juízo; Copa e placar pedem login; recorde é só da própria pessoa', { skip }, async () => {
  const j = (await s.get('/api/jogos/juizo')).json; assert.equal(j.memes.length, 10);
  assert.equal((await s.post('/api/jogos/juizo/voto', { meme_id: j.memes[0].id, salvo: true })).status, 200); assert.equal((await s.get('/api/jogos/juizo')).json.memes[0].voto, true);
  assert.equal((await s.post('/api/jogos/juizo/voto', { meme_id: j.memes[0].id, salvo: 'sim' })).status, 422);
  const c = (await s.get('/api/jogos/copa')).json; assert.ok(c.jogos.length >= 4); const g = c.jogos.at(-1), v = { fase: g.fase, ordem: g.ordem, meme_id: g.a.id };
  assert.equal((await s.post('/api/jogos/copa/voto', v)).status, 401); assert.equal((await s.post('/api/jogos/copa/voto', v, H('ana'))).json.meu, g.a.id);
  assert.equal((await s.get('/api/jogos/ano')).status, 401);
  const p1 = (await s.post('/api/jogos/ano', { pontos: 300, acertos: 3 }, H('ana'))).json; assert.deepEqual([p1.recorde, p1.novo_recorde, p1.recorde_anterior], [300, true, 0]);
  const p2 = (await s.post('/api/jogos/ano', { pontos: 120, acertos: 1 }, H('ana'))).json; assert.deepEqual([p2.ja_jogou, p2.recorde, p2.novo_recorde, p2.dias.length, p2.dias[0].pontos, p2.dias[0].partidas], [true, 300, false, 1, 300, 1], 'uma partida por dia');
  const amanha = await gravarAno(db.pool, U.ana, { pontos: 500, acertos: 5 }, new Date(Date.now() + 864e5)); assert.deepEqual([amanha.ja_jogou, amanha.recorde, amanha.novo_recorde, amanha.dias.length], [false, 500, true, 2]);
  const [x, y] = await Promise.all([1, 2].map((n) => gravarAno(db.pool, U.caio, { pontos: n, acertos: 1 }))); assert.deepEqual([x.ja_jogou, y.ja_jogou].sort(), [false, true], 'duas abas ao mesmo tempo: só uma entra');
  assert.equal((await s.get('/api/jogos/ano', H('bia'))).json.recorde, 0); assert.equal((await s.post('/api/jogos/ano', { pontos: -5, acertos: 0 }, H('ana'))).status, 422);
});

test('versão de outro meme não entra no Juízo nem na Copa; se o original saiu do site, a versão pode jogar', { skip }, async () => {
  const D = new Date('2040-01-02T15:00:00Z'), limpa = async () => { await q('DELETE FROM copas'); await q('DELETE FROM juizo_memes'); };
  await limpa(); const ids = (await q("SELECT id FROM memes WHERE status = 'publicado' AND cuidado_tipo IS NULL AND youtube_id IS NOT NULL AND versao_de IS NULL AND id NOT IN (SELECT versao_de FROM memes WHERE versao_de IS NOT NULL) ORDER BY id LIMIT 40")).map((x) => x.id);
  const [original, ...resto] = ids, versoes = resto.slice(0, 20);
  await q("UPDATE memes SET versao_de = $1, versao_tipo = 'parodia' WHERE id = ANY($2)", [original, versoes]);
  await q("UPDATE memes SET publicado_em = '2039-12-31T12:00:00Z' WHERE id = ANY($1)", [versoes]); // recém-chegadas: seriam as primeiras do sorteio
  const sorteados = async (n) => { const agora = new Date(D.getTime() + n * 864e5), j = (await verJuizo(db.pool, eu('ana', agora))).memes, c = (await verCopa(db.pool, { agora })).jogos; return [...j.map((m) => m.id), ...c.flatMap((g) => [g.a.id, g.b.id])]; };
  const l = await sorteados(0); assert.ok(l.length >= 26); assert.deepEqual(l.filter((id) => versoes.includes(id)), []);
  await limpa(); await q("UPDATE memes SET status = 'oculto' WHERE id = $1", [original]);
  assert.ok((await sorteados(1)).some((id) => versoes.includes(id)), 'sem o original no site, a versão joga');
  await q("UPDATE memes SET status = 'publicado' WHERE id = $1", [original]); await q('UPDATE memes SET versao_de = NULL, versao_tipo = NULL WHERE id = ANY($1)', [versoes]); await limpa();
});

test('Juízo e Copa: vídeo que não toca no jogo não é sorteado (post do X, Instagram e TikTok sem o arquivo); Facebook, link aprovado, arquivo e imagem jogam', { skip }, async () => {
  await q('DELETE FROM copas'); await q('DELETE FROM juizo_memes'); await q("UPDATE memes SET status = 'oculto'");
  const X = 'https://x.com/a/status/12345678', novo = async (id, o = {}) => { await q("INSERT INTO memes (id, titulo, ano, categoria, tipo, status, youtube_id, video_url, video_arquivo) VALUES ($1,$1,2020,'TV',$2,'publicado',$3,$4,$5)", [id, o.tipo || 'video', o.yt || null, o.url || null, o.arq || null]); await q("INSERT INTO midias (meme_id, tipo, caminho, ordem) VALUES ($1,'imagem','midias/a.webp',0)", [id]); };
  for (let i = 0; i < 30; i++) await novo('toca-' + i, i % 3 ? { yt: 'abcdefghij' + (i % 10) } : i % 2 ? { tipo: 'foto' } : i % 4 ? { url: X, arq: 'https://video.twimg.com/v/a.mp4' } : i % 8 ? { url: 'https://www.facebook.com/a/videos/b/1234567/' } : {});
  for (let i = 0; i < 12; i++) await novo('nao-' + i, [{ url: X }, { url: 'https://www.instagram.com/reel/abcdef/' }, { url: 'https://www.tiktok.com/@a/video/123456' }][i % 3]);
  const agora = mais(400), j = await verJuizo(db.pool, eu('ana', agora)), c = await verCopa(db.pool, { usuarioId: U.ana, agora }), ids = [...j.memes.map((m) => m.id), ...c.jogos.flatMap((g) => [g.a.id, g.b.id])];
  assert.equal(ids.length, 26); assert.deepEqual(ids.filter((x) => !x.startsWith('toca-')), []);
  await q("UPDATE memes SET status = 'oculto' WHERE id LIKE 'toca-%' AND id NOT IN ('toca-0','toca-12')"); await q('DELETE FROM juizo_memes');
  assert.deepEqual((await verJuizo(db.pool, eu('ana', mais(450)))).memes.map((m) => m.id).sort(), ['toca-0', 'toca-12'], 'sem link no banco e Facebook jogam');
  await q("UPDATE memes SET status = 'oculto' WHERE id LIKE 'toca-%'"); await q('DELETE FROM juizo_memes'); await q("INSERT INTO links_sugeridos (meme_id, yt, autor, status) VALUES ('nao-3','abcdefghijk','ana','aprovado')");
  assert.deepEqual((await verJuizo(db.pool, eu('ana', mais(500)))).memes.map((m) => m.id), ['nao-3'], 'com link aprovado, joga');
});
