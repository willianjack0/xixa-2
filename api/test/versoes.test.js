// Versões de um meme de imagem (remixes): envio pelo público, fila, aprovação como imagem do original e ordem/nome no painel.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';
import { lerMidias, MAX_MIDIAS } from '../lib/acervo-validacao.js';

const skip = semBanco();
let db, s, n = 0;
const q = async (sql, v = []) => (await db.pool.query(sql, v)).rows;
const como = (u) => ({ headers: { 'X-Test-User': u } });
const POST = (c, corpo, u) => s.post(c, corpo, como(u));
const img = () => `midias/envio-${String(++n).padStart(12, '0')}.webp`;
before(async () => { if (skip) return; db = await bancoDeTeste({ seed: true }); s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) }); });
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });
async function pessoa(a, { xp = 0, papel = 'usuario' } = {}) {
  await s.get('/api/eu', como(a));
  const id = Number((await q('SELECT id FROM usuarios WHERE apelido = $1', [a]))[0].id);
  if (xp) { await q("INSERT INTO eventos_xp (usuario_id, valor, motivo, ref) VALUES ($1,$2,'teste',$3)", [id, xp, 'seed:' + a]); await q('UPDATE usuarios SET xp = xp + $2 WHERE id = $1', [id, xp]); }
  if (papel !== 'usuario') await q('UPDATE usuarios SET papel = $2 WHERE id = $1', [id, papel]);
}

test('lista de mídias: até 100, com o nome da versão', () => {
  const m = (i, o = {}) => ({ tipo: 'imagem', caminho: `midias/a${i}.webp`, ...o });
  assert.equal(lerMidias(Array.from({ length: MAX_MIDIAS }, (_, i) => m(i))).midias.length, 100);
  assert.ok(lerMidias(Array.from({ length: MAX_MIDIAS + 1 }, (_, i) => m(i))).erro);
  assert.equal(lerMidias([m(1, { nome: 'Espumano' })]).midias[0].nome, 'Espumano'); assert.equal(lerMidias([m(1)]).midias[0].nome, null);
  assert.ok(lerMidias([m(1, { nome: 'x'.repeat(41) })]).erro);
});

test('versão: enviada, comparada com o original na fila e, aprovada, entra no meme sem criar outro', { skip }, async () => {
  await pessoa('v_autor', { xp: 200 }); await pessoa('v_novato'); await pessoa('v_m1', { papel: 'moderador' }); await pessoa('v_m2', { papel: 'moderador' });
  await q("INSERT INTO memes (id, titulo, ano, categoria, tipo, status, cuidado_tipo) VALUES ('desumano','Desumano',2021,'TV','foto','publicado','machismo'),('um-video','Vídeo',2021,'TV','video','publicado',NULL)");
  await q("INSERT INTO midias (meme_id, tipo, caminho, ordem) VALUES ('desumano','imagem','midias/original.webp',0)");
  const [{ n: total }] = await q('SELECT count(*)::int AS n FROM memes');
  const env = (versoes, o = {}, u = 'v_autor') => POST('/api/envios/versoes', { meme_id: 'desumano', versoes, ...o }, u);
  assert.equal((await env([{ imagem: img(), nome: 'Mano' }], {}, 'v_novato')).status, 403);
  assert.equal((await env([{ imagem: img(), nome: 'Mano' }], { meme_id: 'um-video' })).status, 409);
  assert.equal((await env([{ imagem: img(), nome: 'Mano' }], { meme_id: 'nao-existe' })).status, 404);
  assert.ok((await env([{ imagem: img(), nome: 'x' }])).json.campos['versoes.0.nome']);
  assert.ok((await env([{ imagem: 'midias/original.webp', nome: 'Mano' }])).json.campos['versoes.0.imagem']);
  assert.equal((await env(Array.from({ length: 6 }, () => ({ imagem: img(), nome: 'Mano' })))).status, 422);
  const r = await env([{ imagem: img(), nome: 'Uno', largura: 320, altura: 180 }, { imagem: img(), nome: 'Espumano' }], { credito_por: '@fulana' });
  assert.equal(r.status, 201, JSON.stringify(r.json)); const [uno, esp] = r.json.envios;
  const f = (await s.get('/api/mod/fila', como('v_m1'))).json.itens.find((x) => x.id === uno.id);
  assert.deepEqual(f.versao_de, { id: 'desumano', titulo: 'Desumano', imagens: 1, imagem: 'midias/original.webp' }); assert.deepEqual([f.titulo, f.ano, f.categoria, f.cuidado_tipo, f.semelhantes], ['Uno', 2021, 'TV', 'machismo', []]);
  assert.equal((await s.patch('/api/mod/fila/' + esp.id, { titulo: 'Oi' }, como('v_m1'))).status, 200, 'nome curto vale para versão');
  assert.equal((await s.patch('/api/mod/fila/' + esp.id, { titulo: 'Espumano' }, como('v_m1'))).status, 200);
  for (const e of [uno, esp]) { await POST(`/api/mod/fila/${e.id}/voto`, { voto: 'aprovado' }, 'v_m1'); const fim = await POST(`/api/mod/fila/${e.id}/voto`, { voto: 'aprovado' }, 'v_m2'); assert.equal(fim.json.meme_id, 'desumano', JSON.stringify(fim.json)); }
  assert.equal((await q('SELECT count(*)::int AS n FROM memes'))[0].n, total, 'nenhum meme novo');
  const m = (await s.get('/api/memes/desumano')).json; const md = (m.meme || m).midias;
  assert.deepEqual(md.map((x) => [x.nome, x.credito_por]), [[null, null], ['Uno', '@fulana'], ['Espumano', '@fulana']]);
  assert.match((await q("SELECT texto FROM notificacoes WHERE tipo = 'envio_aprovado' ORDER BY id LIMIT 1"))[0].texto, /Sua versão “Uno” do meme “Desumano”/);
  const meus = (await s.get('/api/envios/meus', como('v_autor'))).json.itens; assert.equal(meus[0].versao_titulo, 'Desumano');
});

test('versão: limites de 10 abertas por pessoa (fora do limite de memes) e de 100 imagens por meme; original removido trava a aprovação', { skip }, async () => {
  await pessoa('v_muitas', { xp: 200 }); await pessoa('v_cheio', { xp: 200 });
  const lote = (k) => Array.from({ length: k }, (_, i) => ({ imagem: img(), nome: 'Versão ' + i }));
  for (let i = 0; i < 2; i++) assert.equal((await POST('/api/envios/versoes', { meme_id: 'desumano', versoes: lote(5) }, 'v_muitas')).status, 201);
  assert.equal((await POST('/api/envios/versoes', { meme_id: 'desumano', versoes: lote(1) }, 'v_muitas')).status, 429);
  assert.equal((await POST('/api/envios', { tipo: 'imagem', imagem: img(), titulo: 'Um meme normal', ano: 2015 }, 'v_muitas')).status, 201);
  await q("INSERT INTO midias (meme_id, tipo, caminho, ordem) SELECT 'desumano','imagem','midias/x'||g||'.webp',g+10 FROM generate_series(1,87) g"); // 3 + 87 + 10 na fila = 100
  assert.equal((await POST('/api/envios/versoes', { meme_id: 'desumano', versoes: lote(1) }, 'v_cheio')).status, 409);
  await q("UPDATE memes SET status = 'removido' WHERE id = 'desumano'");
  const [{ id }] = await q("SELECT id FROM envios WHERE status = 'aberto' AND versao_de = 'desumano' LIMIT 1");
  await POST(`/api/mod/fila/${id}/voto`, { voto: 'aprovado' }, 'v_m1'); assert.equal((await POST(`/api/mod/fila/${id}/voto`, { voto: 'aprovado' }, 'v_m2')).status, 409);
});

test('versão ligada (vídeo): painel liga ao original, só um nível, público lê o vínculo; envio aprovado nasce ligado', { skip }, async () => {
  await pessoa('v_adm', { papel: 'admin' }); await pessoa('v_vid', { xp: 200 });
  const P = (id, c) => s.patch('/api/admin/memes/' + id, c, como('v_adm')), pub = async (id) => { const j = (await s.get('/api/memes/' + id)).json; const m = j.meme || j; return [m.versao_de, m.versao_tipo]; };
  await q("INSERT INTO memes (id, titulo, ano, categoria, tipo, status, youtube_id) VALUES ('pantera','Tapa na Pantera',2006,'TV','video','publicado','AAAAAAAAAA1'),('pantera-funk','Funk da Pantera',2007,'TV','video','publicado','AAAAAAAAAA2'),('pantera-rmx','Remix da Pantera',2009,'TV','video','publicado','AAAAAAAAAA3')");
  assert.equal((await P('pantera-funk', { versao_de: 'pantera', versao_tipo: 'funk' })).status, 200); assert.deepEqual(await pub('pantera-funk'), ['pantera', 'funk']);
  assert.equal((await P('pantera-rmx', { versao_de: 'pantera-funk' })).status, 200); assert.deepEqual(await pub('pantera-rmx'), ['pantera', 'outra'], 'escolheu uma versão: liga ao original dela');
  for (const [id, c] of [['pantera', { versao_de: 'pantera-funk' }], ['pantera', { versao_de: 'pantera' }], ['um-video', { versao_de: 'nao-existe' }], ['pantera-funk', { versao_tipo: 'xote' }]]) assert.equal((await P(id, c)).status, 422, JSON.stringify(c));
  assert.match((await P('pantera', { versao_de: 'um-video' })).json.campos.versao_de, /já tem versões/);
  const g = (await s.get('/api/admin/memes/pantera', como('v_adm'))).json; assert.equal(g.versoes_ligadas, 2);
  const r = await POST('/api/envios', { url: 'https://youtu.be/BBBBBBBBBB1', titulo: 'Pantera dublada em inglês', ano: 2014, versao_de: 'pantera-rmx', versao_tipo: 'dublagem' }, 'v_vid');
  assert.equal(r.status, 201, JSON.stringify(r.json)); assert.equal((await POST('/api/envios', { url: 'https://youtu.be/BBBBBBBBBB2', titulo: 'Outra', ano: 2014, versao_de: 'nada' }, 'v_vid')).status, 422);
  const f = (await s.get('/api/mod/fila', como('v_m1'))).json.itens.find((x) => x.id === r.json.envio.id); assert.deepEqual([f.ligado_a.id, f.ligado_a.tipo, f.versao_de], ['pantera', 'dublagem', null]);
  await POST(`/api/mod/fila/${f.id}/voto`, { voto: 'aprovado' }, 'v_m1'); const fim = await POST(`/api/mod/fila/${f.id}/voto`, { voto: 'aprovado' }, 'v_m2');
  assert.deepEqual(await pub(fim.json.meme_id), ['pantera', 'dublagem']);
  await P('pantera', { status: 'oculto' }); assert.deepEqual(await pub('pantera-funk'), [null, 'funk'], 'original oculto não aparece para o público'); await P('pantera', { status: 'publicado' });
  assert.equal((await P('pantera-funk', { versao_de: null })).status, 200); assert.deepEqual(await pub('pantera-funk'), [null, null]);
});

test('meme novo já com as outras versões: vão num envio só, a moderação vê e pode tirar uma, e aprovado entram na ordem', { skip }, async () => {
  await pessoa('v_junto', { xp: 200 }); const env = (o) => POST('/api/envios', { tipo: 'imagem', titulo: 'Bilete com remixes', ano: 2020, categoria: 'Zoeira', imagem: img(), ...o }, 'v_junto');
  const uma = img(); let r = await env({ imagem: uma, versoes: [{ imagem: uma, nome: 'Igual' }] }); assert.equal(r.status, 422); assert.match(r.json.campos.versoes, /duas vezes/);
  r = await env({ versoes: [{ imagem: img(), nome: 'Boa' }, { imagem: 'x.webp', nome: 'y' }] }); assert.deepEqual(Object.keys(r.json.campos).sort(), ['versoes.1.imagem', 'versoes.1.nome']);
  assert.equal((await env({ versoes: Array.from({ length: 21 }, () => ({ imagem: img(), nome: 'Muitas' })) })).status, 422);
  const V = [{ imagem: img(), nome: 'Funk', largura: 300, altura: 200, credito_por: '@quem' }, { imagem: img(), nome: 'Ruim' }, { imagem: img(), nome: 'Natal' }];
  r = await env({ versoes: V }); assert.equal(r.status, 201, JSON.stringify(r.json)); const e = r.json.envio; assert.equal(e.versoes.length, 3);
  assert.equal((await s.get('/api/envios/meus', como('v_junto'))).json.itens[0].versoes, 3);
  assert.deepEqual((await s.get('/api/mod/fila', como('v_m1'))).json.itens.find((x) => x.id === e.id).versoes.map((x) => x.nome), ['Funk', 'Ruim', 'Natal']);
  assert.equal((await s.patch('/api/mod/fila/' + e.id, { versoes: [img()] }, como('v_m1'))).status, 422, 'só tira, não troca');
  assert.equal((await s.patch('/api/mod/fila/' + e.id, { versoes: [V[0].imagem, V[2].imagem] }, como('v_m1'))).status, 200);
  assert.equal((await s.patch('/api/mod/fila/' + e.id, { titulo: 'Bilete com remixes!' }, como('v_m1'))).status, 200, 'ajustar outra coisa não mexe nas versões');
  await POST(`/api/mod/fila/${e.id}/voto`, { voto: 'aprovado' }, 'v_m1'); const fim = (await POST(`/api/mod/fila/${e.id}/voto`, { voto: 'aprovado' }, 'v_m2')).json;
  const m = (await s.get('/api/memes/' + fim.meme_id)).json; assert.deepEqual((m.meme || m).midias.map((x) => [x.nome, x.credito_por, x.largura]), [[null, null, null], ['Funk', '@quem', 300], ['Natal', null, null]]);
  // admin: entra na hora, com as versões
  await pessoa('v_adm', { papel: 'admin' }); r = await POST('/api/envios', { tipo: 'imagem', titulo: 'Do admin com versão', ano: 2020, categoria: 'Zoeira', imagem: img(), versoes: [{ imagem: img(), nome: 'Outra' }] }, 'v_adm');
  assert.equal((await q('SELECT count(*)::int AS n FROM midias WHERE meme_id = $1', [r.json.publicado.meme_id]))[0].n, 2);
});
