// Retrospectiva: conta do zero em 01/01/2027, abre em 20/12, calcula uma vez, guarda aviso/vista/fechada e publica no perfil só o que a tela mostra.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';
import { usarRelogio, anoNoAr, avisarRevisao, RESPONSAVEL } from '../retrospectiva/servico.js';
import { escolherTipo, TIPOS } from '../retrospectiva/tipos.js';

const skip = semBanco(); let db, s, ids = [];
const q = async (sql, v = []) => (await db.pool.query(sql, v)).rows, H = (u) => ({ headers: { 'X-Test-User': u } });
const dia = (d) => usarRelogio(() => new Date(d)), conta = async (u, ref, tipo = 'meme') => (await s.post('/api/retrospectiva/conta', { tipo, ref }, H(u))).json;
const pessoa = async (a, papel = 'usuario') => { await s.get('/api/carteira', H(a)); const [{ id }] = await q('SELECT id FROM usuarios WHERE apelido = $1', [a]); await q("UPDATE usuarios SET papel = $2, criado_em = '2026-12-05T12:00:00Z' WHERE id = $1", [id, papel]); return Number(id); };
before(async () => { if (skip) return; db = await bancoDeTeste({ seed: true }); s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) }); ids = (await q("SELECT id FROM memes WHERE status = 'publicado' AND cuidado_tipo IS NULL AND ano <= 2012 ORDER BY id LIMIT 30")).map((x) => x.id); });
after(async () => { usarRelogio(null); if (skip) return; await s.fechar(); await db.fechar(); });

test('o ano que está no ar: de 20/12 até a véspera da próxima; antes de 20/12/2027, nenhum', () => {
  assert.deepEqual(['2026-12-27', '2027-12-19', '2027-12-20', '2028-03-01', '2028-12-19', '2028-12-20'].map((d) => anoNoAr(d)), [null, null, 2027, 2027, 2027, 2028]);
});

test('tipos: cada perfil cai no que combina com ele', () => {
  const b = { memes: 60, anos: { 2015: 30, 2016: 30 }, votos: 5, comentarios: 1, envios: 0, figurinhas: 0, jogos: 0, verbetes: 0, sequencia: 1, dias_de_casa: 300 }, meio = () => 0.5, topo = () => 1;
  const T = (o, p = meio) => escolherTipo({ ...b, ...o }, p);
  assert.equal(T({ anos: { 2008: 50, 2015: 10 } }), 'museu'); assert.equal(T({ anos: { 2021: 50, 2015: 10 } }), 'tiktok'); assert.equal(T({ dias_de_casa: 20 }), 'recem'); assert.equal(T({ votos: 0, comentarios: 0 }), 'camarote');
  assert.equal(T({ anos: Object.fromEntries(Array.from({ length: 24 }, (_, i) => [2002 + i, 3])) }), 'viajante');
  for (const [t, o] of [['juiz', { votos: 400 }], ['comentarios', { comentarios: 90 }], ['garimpeiro', { envios: 12 }], ['album', { figurinhas: 300 }], ['fliperama', { jogos: 90 }], ['memepedia', { verbetes: 90 }], ['funcionario', { sequencia: 90 }]]) assert.equal(T(o, topo), t);
  assert.ok(TIPOS.includes(T({}))); assert.equal(TIPOS.length, 12);
});

test('contagem: nada em 2026; em 2027 conta cada vez, sem contar o mesmo meme aberto de novo em seguida', { skip }, async () => {
  await pessoa('ana'); dia('2027-01-01T02:59:00Z'); assert.equal((await conta('ana', ids[0])).contou, false, 'ainda é 31/12 no Brasil');
  dia('2027-01-01T03:01:00Z'); assert.equal((await conta('ana', ids[0])).contou, true); assert.equal((await conta('ana', ids[0])).contou, false, 'em seguida');
  dia('2027-01-01T03:30:00Z'); assert.equal((await conta('ana', ids[0])).contou, true); assert.equal((await conta('ana', 'nao-existe-esse')).contou, false); await conta('ana', ids[0], 'verbete');
  assert.equal((await s.post('/api/retrospectiva/conta', { tipo: 'outro', ref: ids[0] }, H('ana'))).status, 422); assert.equal((await s.post('/api/retrospectiva/conta', { tipo: 'meme', ref: ids[0] })).status, 401);
  assert.deepEqual((await q('SELECT ano, tipo, vezes FROM retro_vistos ORDER BY tipo')).map((x) => [x.ano, x.tipo, x.vezes]), [[2027, 'meme', 2], [2027, 'verbete', 1]]);
});

test('tweets lidos também contam desde 01/01/2027, e em 20/11 só quem cuida da retrospectiva recebe o aviso, uma vez', { skip }, async () => {
  const [t] = await q("INSERT INTO tweets (modo, usuario, nome, texto, data) VALUES ('print', 'ana', 'Ana', 'oi', '2010-01-01') RETURNING id::text"), [o] = await q("INSERT INTO tweets (modo, usuario, nome, texto, data, status) VALUES ('print', 'ana', 'Ana', 'oculto', '2010-01-01', 'oculto') RETURNING id::text");
  dia('2026-12-31T15:00:00Z'); assert.equal((await conta('ana', t.id, 'tweet')).contou, false); dia('2027-01-02T15:00:00Z'); assert.equal((await conta('ana', t.id, 'tweet')).contou, true); assert.equal((await conta('ana', o.id, 'tweet')).contou, false);
  const wes = await pessoa('subversivo', 'admin'); await pessoa('outroadm', 'admin'); await q("INSERT INTO contas_oauth (provedor, provedor_id, usuario_id) VALUES ('discord', $1, $2)", [RESPONSAVEL, wes]);
  const R = async (d) => { dia(d); return avisarRevisao(db.pool); };
  assert.deepEqual([await R('2026-11-25T15:00:00Z'), await R('2027-11-20T02:00:00Z'), await R('2027-11-20T03:10:00Z'), await R('2027-11-21T15:00:00Z'), await R('2027-12-20T15:00:00Z')], [false, false, true, false, false]);
  const N = await q("SELECT usuario_id::text AS u, texto, link FROM notificacoes WHERE texto LIKE 'Falta 1 mês%'"); assert.equal(N.length, 1); assert.equal(N[0].u, String(wes)); assert.equal(N[0].link, '/?retrospectiva=previa');
  await q("DELETE FROM notificacoes WHERE tipo = 'retrospectiva'"); await q("DELETE FROM retro_vistos WHERE tipo = 'tweet'");
});

test('20/12: sai para quem viu 10 memes ou mais, com os números certos, aviso no sininho e sem mudar depois', { skip }, async () => {
  const ana = await pessoa('ana'); await pessoa('bia'); await pessoa('caio');
  dia('2027-06-10T15:00:00Z'); for (const i of ids.slice(0, 14)) await conta('ana', i); for (const i of ids.slice(0, 11)) await conta('bia', i); for (const i of ids.slice(0, 4)) await conta('caio', i);
  await q('INSERT INTO personalidade_memes (personalidade_id, meme_id) SELECT p.id, m FROM (SELECT id FROM personalidades ORDER BY id LIMIT 1) p, unnest($1::text[]) m ON CONFLICT DO NOTHING', [ids.slice(0, 14)]);
  await q("INSERT INTO comentarios (meme_id, autor, texto, usuario_id, criado_em) VALUES ($1,'ana','em 2026',$2,'2026-12-30T12:00:00Z'), ($1,'ana','em 2027',$2,'2027-05-01T12:00:00Z')", [ids[0], ana]);
  for (const d of ['2026-12-31', '2027-01-01', '2027-03-01', '2027-03-02', '2027-03-03', '2027-07-01']) await q("INSERT INTO eventos_xp (usuario_id, valor, motivo, ref, criado_em) VALUES ($1, 5, 'visita_diaria', $2::text, $2::text::date)", [ana, d]);
  dia('2027-12-20T02:00:00Z'); assert.deepEqual((await s.get('/api/retrospectiva', H('ana'))).json, { pronta: false, abre: '2027-12-20' });
  dia('2027-12-20T03:10:00Z'); const [r, r2] = await Promise.all([s.get('/api/retrospectiva', H('ana')), s.get('/api/retrospectiva', H('bia'))]); assert.equal(r.status, 200, JSON.stringify(r.json));
  const d = r.json.dados; assert.deepEqual([r.json.pronta, r.json.vista, d.ano, d.memes, d.vezes, d.comentarios, d.sequencia, d.tipo_pct], [true, false, 2027, 14, 16, 1, 3, null]);
  assert.equal(Object.values(d.anos).reduce((a, b) => a + b, 0), 14); assert.ok(d.anos[d.ano_fav] === Math.max(...Object.values(d.anos))); assert.equal(d.quem[0].n, 14); assert.ok(d.quem[0].foto || d.quem[0].yt); assert.equal(d.repetido.id, ids[0]); assert.ok(TIPOS.includes(d.tipo));
  assert.equal(r2.json.dados.memes, 11); assert.deepEqual((await s.get('/api/retrospectiva', H('caio'))).json, { pronta: false, ano: 2027, faltam: true });
  assert.equal((await q("SELECT 1 FROM notificacoes WHERE tipo = 'retrospectiva'")).length, 2);
  dia('2027-12-22T15:00:00Z'); await conta('ana', ids[20]); assert.equal((await s.get('/api/retrospectiva', H('ana'))).json.dados.memes, 14, 'não muda depois');
  for (const i of ids.slice(4, 11)) await conta('caio', i); const c = (await s.get('/api/retrospectiva', H('caio'))).json; assert.deepEqual([c.pronta, c.dados.memes], [true, 11], 'quem chega a 10 depois também recebe');
  await s.post('/api/retrospectiva/marca', { oque: 'aviso' }, H('ana')); await s.post('/api/retrospectiva/marca', { oque: 'vista' }, H('ana')); assert.equal((await s.post('/api/retrospectiva/marca', { oque: 'x' }, H('ana'))).status, 422);
  const e = (await s.get('/api/retrospectiva', H('ana'))).json; assert.deepEqual([e.avisada, e.vista, e.fechada], [true, true, false]);
});

test('no perfil: publica a tela escolhida, só com os dados dela; visual só no resumo; quem é dono apaga', { skip }, async () => {
  dia('2027-12-23T15:00:00Z'); const P = (b, u = 'ana') => s.post('/api/retrospectiva/publicar', b, H(u));
  assert.equal((await P({ ano: 2027, tela: 'resumo', visual: 'feio' })).status, 422); assert.equal((await P({ ano: 2030, tela: 'resumo' })).status, 422);
  const a = await P({ ano: 2027, tela: 'resumo', visual: 'orkut' }), b = await P({ ano: 2027, tela: 'vistos', visual: 'orkut' }); assert.equal(a.status, 201, JSON.stringify(a.json)); assert.equal(b.json.retro.visual, 'padrao');
  assert.equal(b.json.retro.dados.votos, undefined); assert.ok(b.json.retro.dados.memes); await P({ ano: 2027, tela: 'resumo', visual: 'ceu' });
  const ver = async (u) => (await s.get('/api/perfil/ana', H(u))).json, L = (await ver('bia')).publicacoes.filter((x) => x.tipo === 'retrospectiva'); assert.deepEqual(L.map((x) => [x.retro.tela, x.retro.visual, x.pode_apagar]), [['resumo', 'ceu', false], ['vistos', 'padrao', false]]);
  assert.equal((await s.del('/api/publicacoes/' + L[0].id, H('bia'))).status, 404); assert.equal((await s.del('/api/publicacoes/' + L[0].id, H('ana'))).status, 200); assert.equal((await ver('ana')).publicacoes.filter((x) => x.tipo === 'retrospectiva').length, 1);
});

test('prévia: só admin, e com poucos memes manda usar o exemplo', { skip }, async () => {
  await pessoa('chefe', 'admin'); dia('2027-02-01T15:00:00Z'); assert.equal((await s.get('/api/retrospectiva?previa=1', H('ana'))).status, 403);
  assert.equal((await s.get('/api/retrospectiva?previa=1', H('chefe'))).json.exemplo, true); for (const i of ids.slice(0, 12)) await conta('chefe', i);
  const r = (await s.get('/api/retrospectiva?previa=1', H('chefe'))).json; assert.deepEqual([r.previa, r.dados.memes], [true, 12]);
});
