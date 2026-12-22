// Personalidades e programas: junção pelo título, cadastro no painel, envio com a pessoa escolhida, textos com moderação e prévia de link.
// Precisa de Postgres descartável (pulado sem TEST_DB_NAME), menos a parte pura.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';
import { montar, posicaoDoNome } from '../lib/personalidades.js';
import { buscarCaminhosReferenciados } from '../scripts/limpar-orfaos-s3.js';

const P = (id, tipo, termos, excluir = []) => ({ id, nome: id, tipo, termos, excluir });
test('junção: só o título conta, palavra inteira, sem acento; pessoa vem antes de programa; à mão coloca e tira', () => {
  assert.equal(posicaoDoNome(P('lula', 'pessoa', ['lula'], ['lula molusco']), 'Lula Molusco cansado'), -1);
  assert.equal(posicaoDoNome(P('cro', 'personagem', ['cro']), 'Microfone'), -1);
  assert.ok(posicaoDoNome(P('faustao', 'pessoa', ['faustao']), 'Domingão do FAUSTÃO: Tá pegando fogo') > 0);
  assert.equal(posicaoDoNome(P('x', 'pessoa', []), 'qualquer'), -1);
  const ps = [P('bbb', 'programa', ['bbb']), P('bambam', 'pessoa', ['bambam']), P('gugu', 'pessoa', ['gugu']), P('faro', 'pessoa', ['rodrigo faro'])];
  const memes = [{ id: 'a', titulo: 'BBB 1 | Bambam e a Maria Eugênia' }, { id: 'b', titulo: 'Rodrigo Faro: Gugu!' }, { id: 'c', titulo: 'Sem nome' }, { id: 'd', titulo: 'BBB 4' }];
  const r = montar(ps, memes, [{ personalidade_id: 'gugu', meme_id: 'c', incluir: true }, { personalidade_id: 'bbb', meme_id: 'd', incluir: false }]);
  assert.deepEqual(Object.fromEntries(r.itens.map((p) => [p.id, p.memes])), { bbb: ['a'], bambam: ['a'], gugu: ['b', 'c'], faro: ['b'] });
  assert.deepEqual(r.verbetes, { a: 'bambam', b: 'faro', c: 'gugu' });
});

const skip = semBanco();
let db, s, autor, mod1, mod2;
const como = (a) => ({ headers: { 'X-Test-User': a } });
const q = async (sql, v = []) => (await db.pool.query(sql, v)).rows;
async function pessoa(a, { xp = 0, papel = 'usuario' } = {}) {
  await s.get('/api/eu', como(a));
  const [{ id }] = await q('SELECT id FROM usuarios WHERE apelido = $1', [a]);
  await q('UPDATE usuarios SET papel = $2, xp = xp + $3 WHERE id = $1', [id, papel, xp]);
  if (xp) await q("INSERT INTO eventos_xp (usuario_id, valor, motivo, ref) VALUES ($1,$2,'teste',$3)", [id, xp, 'seed:' + a]);
  return Number(id);
}
before(async () => {
  if (skip) return;
  db = await bancoDeTeste({ seed: true });
  s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) });
  await pessoa('chefe', { papel: 'admin' }); autor = await pessoa('autora', { xp: 500 }); mod1 = await pessoa('moda', { papel: 'moderador', xp: 2000 }); mod2 = await pessoa('modb', { papel: 'moderador', xp: 2000 });
});
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });
const lista = async () => (await s.get('/api/personalidades')).json;
const achar = async (id) => (await lista()).itens.find((p) => p.id === id);
const admin = (m, c, corpo) => (m === 'get' ? s.get(c, como('chefe')) : m === 'del' ? s.del(c, como('chefe')) : s[m](c, corpo, como('chefe')));

test('cadastro inicial: os nomes pedidos já vêm e os memes do acervo entram sozinhos', { skip }, async () => {
  const d = await lista();
  assert.ok(d.itens.length >= 138);
  assert.deepEqual([...new Set(d.itens.map((p) => p.tipo))].sort(), ['personagem', 'pessoa', 'programa']);
  const dilma = d.itens.find((p) => p.id === 'dilma');
  assert.ok(dilma.memes.length >= 1); assert.equal(d.verbetes[dilma.memes[0]], 'dilma');
});

test('painel: só admin; cria, edita, recusa nome repetido, põe e tira meme e exclui sem apagar meme', { skip }, async () => {
  assert.ok([401, 403].includes((await s.get('/api/admin/personalidades', como('autora'))).status));
  assert.ok([401, 403].includes((await s.post('/api/admin/personalidades', { nome: 'X', tipo: 'pessoa' }, como('moda'))).status));
  const ruim = await admin('post', '/api/admin/personalidades', { nome: 'A', tipo: 'banda', foto: 'http://x/y.png' });
  assert.equal(ruim.status, 422); assert.deepEqual(Object.keys(ruim.json.campos).sort(), ['foto', 'nome', 'tipo']);
  const r = await admin('post', '/api/admin/personalidades', { nome: 'Fulano de Tál', tipo: 'pessoa' });
  assert.equal(r.status, 201); const id = r.json.personalidade.id;
  assert.equal(id, 'fulano-de-tal'); assert.deepEqual(r.json.personalidade.termos, ['fulano de tal']);
  assert.equal((await admin('post', '/api/admin/personalidades', { nome: 'fulano de tál', tipo: 'pessoa' })).status, 409);
  await q("INSERT INTO memes (id, titulo, ano, categoria, descricao, status) VALUES ('ft-1','Fulano de Tal: Oi',2015,'TV','x','publicado'),('ft-2','Outro título',2016,'TV','com Fulano de Tal','publicado')");
  let det = (await admin('get', '/api/admin/personalidades/' + id)).json;
  assert.deepEqual([det.memes.map((m) => m.id), det.sugestoes.map((m) => m.id)], [['ft-1'], ['ft-2']]);
  assert.equal((await admin('post', `/api/admin/personalidades/${id}/memes`, { meme_id: 'ft-2', dentro: true })).status, 200);
  assert.equal((await admin('post', `/api/admin/personalidades/${id}/memes`, { meme_id: 'ft-1', dentro: false })).status, 200);
  det = (await admin('get', '/api/admin/personalidades/' + id)).json;
  assert.deepEqual([det.memes.map((m) => m.id + m.como), det.fora.map((m) => m.id)], [['ft-2mao'], ['ft-1']]);
  const ed = await admin('patch', '/api/admin/personalidades/' + id, { foto: 'midias/meme-abcdef012345.webp', descricao: 'Bio', tipo: 'programa' });
  assert.equal(ed.status, 200); assert.equal((await achar(id)).foto, 'midias/meme-abcdef012345.webp');
  assert.ok((await buscarCaminhosReferenciados(db.pool)).has('midias/meme-abcdef012345.webp'), 'a limpeza do armazenamento não apaga a foto');
  assert.equal((await admin('del', '/api/admin/personalidades/' + id)).status, 200);
  assert.equal(await achar(id), undefined);
  assert.equal((await q("SELECT 1 FROM memes WHERE id IN ('ft-1','ft-2')")).length, 2);
});

test('editar meme no painel: escolher as páginas dele', { skip }, async () => {
  const r = await admin('post', '/api/admin/memes', { id: 'mm-1', titulo: 'Gretchen dançando', ano: 2010, categoria: 'TV', personalidades: ['cqc'] });
  assert.equal(r.status, 201, JSON.stringify(r.json));
  assert.deepEqual((await admin('get', '/api/admin/memes/mm-1')).json.personalidades, ['cqc'], 'tirou da Gretchen (título) e colocou no CQC');
  await admin('patch', '/api/admin/memes/mm-1', { personalidades: ['gretchen'] });
  assert.deepEqual((await admin('get', '/api/admin/memes/mm-1')).json.personalidades, ['gretchen']);
  assert.equal((await q("SELECT 1 FROM personalidade_memes WHERE meme_id = 'mm-1'")).length, 0, 'o que o título já faz não vira registro');
  assert.equal((await admin('patch', '/api/admin/memes/mm-1', { personalidades: ['nao-existe'] })).status, 422);
});

test('envio: pessoa escolhida e programa novo viram páginas quando o meme é aprovado', { skip }, async () => {
  const e = { url: 'https://youtu.be/PPPPPPPPPP1', titulo: 'Um título qualquer', ano: 2012, categorias: ['TV'], personalidades: ['gretchen'], programa_novo: 'Programa Inventado' };
  assert.equal((await s.post('/api/envios', { ...e, personalidades: ['nao-existe'] }, como('autora'))).status, 422);
  assert.equal((await s.post('/api/envios', { ...e, programa_novo: 'x' }, como('autora'))).status, 422);
  const r = await s.post('/api/envios', e, como('autora'));
  assert.equal(r.status, 201, JSON.stringify(r.json)); const id = r.json.envio.id;
  const naFila = (await s.get('/api/mod/fila', como('moda'))).json.itens.find((x) => x.id === id);
  assert.deepEqual([naFila.personalidades, naFila.programa_novo], [['gretchen'], 'Programa Inventado']);
  assert.equal((await s.patch('/api/mod/fila/' + id, { personalidades: ['gretchen', 'xuxa'] }, como('moda'))).status, 200);
  assert.equal(await achar('programa-inventado'), undefined, 'só existe depois de aprovado');
  await s.post(`/api/mod/fila/${id}/voto`, { voto: 'aprovado' }, como('moda'));
  const fim = await s.post(`/api/mod/fila/${id}/voto`, { voto: 'aprovado' }, como('modb'));
  const m = fim.json.meme_id; assert.ok(m, JSON.stringify(fim.json));
  for (const p of ['gretchen', 'xuxa', 'programa-inventado']) assert.ok((await achar(p)).memes.includes(m), p);
  assert.equal((await achar('programa-inventado')).tipo, 'programa');
});

test('textos iniciais (migração 078): páginas já vêm preenchidas, com fonte em link e sem texto repetido', { skip }, async () => {
  const t = (await s.get('/api/personalidades/textos')).json;
  assert.ok(Object.keys(t).length > 130);
  for (const c of ['origem', 'porque', 'hoje', 'curiosidades']) assert.ok(t.gretchen[c].texto.length > 20, c);
  for (const [id, x] of Object.entries(t)) for (const [c, v] of Object.entries(x)) assert.ok(v.fonte === null || /^https:\/\/\S+$/.test(v.fonte), id + ' ' + c);
});

test('textos: visitante com conta vai para a moderação; aprovado aparece com o autor', { skip }, async () => {
  assert.equal((await s.post('/api/personalidades/texto', { id: 'xuxa', campo: 'origem', texto: 'Apresentadora infantil.' })).status, 401);
  assert.equal((await s.post('/api/personalidades/texto', { id: 'xuxa', campo: 'origem', texto: 'curto' }, como('autora'))).status, 422);
  const r = await s.post('/api/personalidades/texto', { id: 'xuxa', campo: 'origem', texto: 'Apresentadora infantil.', fonte: 'javascript:1' }, como('autora'));
  assert.deepEqual([r.status, r.json.publicado], [201, false]);
  assert.notEqual((await s.get('/api/personalidades/textos')).json.xuxa.origem.texto, 'Apresentadora infantil.'); // o pendente não aparece
  assert.equal((await s.get('/api/mod/personalidades/textos', como('autora'))).status, 403);
  const [t] = (await s.get('/api/mod/personalidades/textos', como('moda'))).json.itens;
  assert.equal(t.nome, 'Xuxa'); assert.equal(t.fonte, null);
  assert.equal((await s.post('/api/mod/personalidades/textos/' + t.id, { status: 'aprovado' }, como('moda'))).status, 200);
  assert.equal((await s.post('/api/mod/personalidades/textos/' + t.id, { status: 'recusado' }, como('modb'))).status, 409);
  assert.deepEqual((await s.get('/api/personalidades/textos')).json.xuxa.origem, { texto: 'Apresentadora infantil.', fonte: null, autor: 'autora' });
});

test('prévia do link e painel da Memepédia: o verbete do meme leva para a página da pessoa', { skip }, async () => {
  const { memes: [m] } = await achar('dilma');
  for (const id of ['dilma', m]) { const r = await s.get('/api/og/memepedia/' + id); assert.equal(r.status, 200); assert.match(r.json, /memepedia\.html#dilma"/); assert.match(r.json, /Dilma — Memepédia/); }
  const l = (await s.get('/api/mod/memepedia/memes?limite=100&busca=dilma', como('moda'))).json.itens;
  assert.ok(!l.some((x) => x.id === m), 'sem verbete próprio, fora da cobertura');
});
