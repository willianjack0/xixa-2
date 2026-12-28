// Teste da rota de comentários (POST e GET /api/comentarios).
// Exige autenticação no POST, define autor pelo apelido da conta no banco,
// recusa tentativa de falsificar autor no corpo, mantém honeypot e rate limit por IP.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';

const skip = semBanco();
let db, s;

before(async () => {
  if (skip) return;
  db = await bancoDeTeste({ seed: true });
  s = await servidor(db.pool, {
    autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test_c' })
  });
});

after(async () => {
  if (s) await s.fechar();
  if (db) await db.fechar();
});

test('POST /api/comentarios: sem login retorna 401', { skip }, async () => {
  const r = await s.post('/api/comentarios', { id: 'havaianas-de-pau', texto: 'Comentário sem login' });
  assert.equal(r.status, 401);
  assert.equal(r.json.erro, 'login necessário');
});

test('PATCH /api/comentarios/:id: só quem escreveu edita; marca como editado; nem admin muda o texto dos outros', { skip }, async () => {
  const c = (a) => ({ headers: { 'X-Test-User': a } }), id = 'canarinho-pistola';
  const r = await s.post('/api/comentarios', { id, texto: 'primeira versão' }, c('edu')); assert.equal(r.status, 201); assert.deepEqual([r.json.pode_editar, r.json.pode_apagar, r.json.editado], [true, true, false]);
  await s.get('/api/eu', c('chefona')); await db.pool.query("UPDATE usuarios SET papel = 'admin' WHERE apelido = 'chefona'");
  const url = '/api/comentarios/' + r.json.id, ver = async (a) => (await s.get('/api/comentarios?id=' + id, a ? c(a) : {})).json;
  assert.equal((await s.patch(url, { texto: 'x' })).status, 401); assert.equal((await s.patch(url, { texto: 'mudei' }, c('outra_pessoa'))).status, 403); assert.equal((await s.patch(url, { texto: 'mudei' }, c('chefona'))).status, 403);
  assert.equal((await s.patch(url, { texto: '   ' }, c('edu'))).status, 422); assert.equal((await s.patch('/api/comentarios/999999', { texto: 'oi' }, c('edu'))).status, 404);
  assert.equal((await s.patch(url, { texto: 'primeira versão' }, c('edu'))).json.editado, false, 'salvar igual não marca');
  assert.deepEqual((await s.patch(url, { texto: 'segunda versão' }, c('edu'))).json, { ok: true, texto: 'segunda versão', editado: true });
  const eu = await ver('edu'), adm = await ver('chefona'), fora = await ver(); assert.equal(eu.total, 1);
  assert.deepEqual([eu, adm, fora].map((d) => [d.itens[0].texto, d.itens[0].editado, d.itens[0].pode_editar, d.itens[0].pode_apagar]), [['segunda versão', true, true, true], ['segunda versão', true, false, true], ['segunda versão', true, false, false]]);
  assert.equal((await s.get('/api/comentarios/totais')).json.totais[id], 1);
});

test('POST /api/comentarios: autor no corpo é recusado com 422', { skip }, async () => {
  const r = await s.post('/api/comentarios', {
    id: 'havaianas-de-pau',
    autor: 'hacker',
    texto: 'Tentando falsificar autor'
  }, { headers: { 'X-Test-User': 'vitima' } });
  assert.equal(r.status, 422);
  assert.match(r.json.erro, /O autor é definido pela conta logada/);
});

test('POST /api/comentarios: grava comentário com o apelido da sessão no banco', { skip }, async () => {
  const r = await s.post('/api/comentarios', {
    id: 'havaianas-de-pau',
    texto: 'Comentário legítimo com a conta autenticada'
  }, { headers: { 'X-Test-User': 'usuario_autenticado' } });

  assert.equal(r.status, 201);
  assert.equal(r.json.autor, 'usuario_autenticado');
  assert.equal(r.json.texto, 'Comentário legítimo com a conta autenticada');
  assert.ok(typeof r.json.id === 'number');

  // Confere que no GET o comentário aparece com o autor correto
  const lista = await s.get('/api/comentarios?id=havaianas-de-pau');
  assert.equal(lista.status, 200);
  const encontrado = lista.json.itens.find((c) => c.id === r.json.id);
  assert.ok(encontrado);
  assert.equal(encontrado.autor, 'usuario_autenticado');
  assert.equal(encontrado.texto, 'Comentário legítimo com a conta autenticada');
});

test('POST /api/comentarios: honeypot bot-field finge sucesso (201 ok)', { skip }, async () => {
  const r = await s.post('/api/comentarios', {
    id: 'havaianas-de-pau',
    texto: 'Sou um bot',
    'bot-field': 'spam'
  }, { headers: { 'X-Test-User': 'usuario_bot' } });

  assert.equal(r.status, 201);
  assert.deepEqual(r.json, { ok: true });
});

test('POST /api/comentarios: validação de meme inexistente e texto vazio', { skip }, async () => {
  const rVazio = await s.post('/api/comentarios', {
    id: 'havaianas-de-pau',
    texto: '   '
  }, { headers: { 'X-Test-User': 'usuario_teste' } });
  assert.equal(rVazio.status, 422);

  const rMemeInexistente = await s.post('/api/comentarios', {
    id: 'meme-que-nao-existe',
    texto: 'Comentário válido'
  }, { headers: { 'X-Test-User': 'usuario_teste' } });
  assert.equal(rMemeInexistente.status, 404);
  assert.equal(rMemeInexistente.json.erro, 'meme não encontrado');
});

// ---- excluir: autor, moderador ou admin ----
const comoU = (u) => ({ headers: { 'X-Test-User': u } });
const q = async (sql, v) => (await db.pool.query(sql, v)).rows;
const comentar = async (u, texto, id = 'havaianas-de-pau') => (await s.post('/api/comentarios', { id, texto }, comoU(u))).json.id;
const idDe = async (u) => (await s.get('/api/eu', comoU(u))).json.usuario.id;

test('DELETE /api/comentarios/:id: autor apaga o seu; outra pessoa 403; sem login 401; inexistente 404', { skip }, async () => {
  const meu = await comentar('cdel_autor', 'vou apagar este');
  const alheio = await comentar('cdel_autor', 'este fica');
  assert.equal((await s.del('/api/comentarios/' + meu)).status, 401);
  const r403 = await s.del('/api/comentarios/' + alheio, comoU('cdel_outro'));
  assert.equal(r403.status, 403);
  assert.match(r403.json.erro, /quem escreveu/);
  assert.equal((await s.del('/api/comentarios/' + meu, comoU('cdel_autor'))).status, 200);
  assert.equal((await s.del('/api/comentarios/' + meu, comoU('cdel_autor'))).status, 404);
  assert.equal((await s.del('/api/comentarios/abc', comoU('cdel_autor'))).status, 404);
  const lista = (await s.get('/api/comentarios?id=havaianas-de-pau')).json.itens;
  assert.ok(!lista.some((c) => c.id === meu)); assert.ok(lista.some((c) => c.id === alheio));
  assert.equal((await q("SELECT 1 FROM log_auditoria WHERE alvo = $1", ['comentarios:' + meu])).length, 0, 'autor apagando o seu não audita');
});

test('DELETE /api/comentarios/:id: moderador e admin apagam o de outros (e o antigo sem conta), com auditoria', { skip }, async () => {
  const autorId = await idDe('cdel_autor2');
  const modId = await idDe('cdel_mod'), admId = await idDe('cdel_adm');
  await q("UPDATE usuarios SET papel = 'moderador' WHERE id = $1", [modId]);
  await q("UPDATE usuarios SET papel = 'admin' WHERE id = $1", [admId]);
  const c1 = await comentar('cdel_autor2', 'moderação apaga');
  const [{ id: antigo }] = await q("INSERT INTO comentarios (meme_id, autor, texto) VALUES ('havaianas-de-pau', 'Visitante 2009', 'comentário antigo') RETURNING id");
  assert.equal((await s.del('/api/comentarios/' + antigo, comoU('cdel_autor2'))).status, 403, 'sem dono: usuário comum não apaga');
  assert.equal((await s.del('/api/comentarios/' + c1, comoU('cdel_mod'))).status, 200);
  assert.equal((await s.del('/api/comentarios/' + antigo, comoU('cdel_adm'))).status, 200);
  const log = await q("SELECT usuario_id, alvo, detalhe FROM log_auditoria WHERE acao = 'comentario.excluir' AND alvo IN ($1, $2) ORDER BY id", ['comentarios:' + c1, 'comentarios:' + antigo]);
  assert.deepEqual(log.map((x) => [Number(x.usuario_id), x.detalhe.meme_id, x.detalhe.autor_id, x.detalhe.papel]),
    [[modId, 'havaianas-de-pau', autorId, 'moderador'], [admId, 'havaianas-de-pau', null, 'admin']]);
});

test('GET /api/comentarios: pode_apagar por item (visitante nenhum, autor só os seus, moderador todos)', { skip }, async () => {
  const meme = 'havaianas-de-pau';
  const modId = await idDe('cdel_mod3'); await q("UPDATE usuarios SET papel = 'moderador' WHERE id = $1", [modId]);
  const a = await comentar('cdel_a3', 'do a3', meme), b = await comentar('cdel_b3', 'do b3', meme);
  const ver = async (u) => Object.fromEntries((await s.get('/api/comentarios?id=' + meme, u ? comoU(u) : {})).json.itens.filter((c) => [a, b].includes(c.id)).map((c) => [c.id, c.pode_apagar]));
  assert.deepEqual(await ver(null), { [a]: false, [b]: false });
  assert.deepEqual(await ver('cdel_a3'), { [a]: true, [b]: false });
  assert.deepEqual(await ver('cdel_mod3'), { [a]: true, [b]: true });
});
