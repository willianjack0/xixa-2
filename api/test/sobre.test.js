// Página "Sobre o projeto" editável no painel: público lê a versão atual; admin salva (com validação), lista versões e restaura.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { lerConteudo } from '../routes/sobre.js';

const skip = semBanco();
let db, s;
const T = { headers: { Authorization: 'Bearer segredo' } };
before(async () => { if (skip) return; db = await bancoDeTeste({ seed: false }); s = await servidor(db.pool, { adminToken: 'segredo' }); });
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });
const BOM = { chapeu: 'Sobre o projeto', titulo: 'Um museu da *internet brasileira*.', chamada: 'Texto de chamada.', ideia_titulo: 'De onde veio a ideia',
  ideia: 'Primeiro parágrafo.\n\nSegundo **forte**.', historia_titulo: 'A história do Não Salvo', historia_sub: 'Sub', fim: 'Convite.' };

test('validação do conteúdo (sem banco)', () => {
  assert.deepEqual(lerConteudo(BOM).conteudo.titulo, BOM.titulo);
  assert.match(lerConteudo({ ...BOM, titulo: '' }).erro, /titulo/);
  assert.match(lerConteudo({ ...BOM, hack: 'x' }).erro, /desconhecido/);
  assert.match(lerConteudo({ ...BOM, chamada: 'x'.repeat(401) }).erro, /400/);
  assert.match(lerConteudo({ ...BOM, ideia: 5 }).erro, /texto/);
  assert.match(lerConteudo([]).erro, /objeto/);
  assert.equal(lerConteudo({ ...BOM, titulo: 'Linha\u0000com controle' }).conteudo.titulo, 'Linha com controle');
  assert.equal(lerConteudo({ ...BOM, fim: '' }).conteudo.fim, undefined, 'opcional vazio sai');
});

test('público sem versão salva: conteudo null (a página usa o texto padrão)', { skip }, async () => {
  const r = await s.get('/api/sobre');
  assert.equal(r.status, 200); assert.equal(r.json.conteudo, null);
});

test('admin: sem token 401; salva, aparece no público, guarda versões e restaura sem apagar', { skip }, async () => {
  assert.equal((await s.get('/api/admin/sobre')).status, 401);
  assert.equal((await s.post('/api/admin/sobre', { conteudo: BOM })).status, 401);
  assert.equal((await s.post('/api/admin/sobre', { conteudo: { ...BOM, titulo: '' } }, T)).status, 422);
  const a = await s.post('/api/admin/sobre', { conteudo: BOM }, T);
  assert.equal(a.status, 201, JSON.stringify(a.json));
  assert.equal((await s.get('/api/sobre')).json.conteudo.titulo, BOM.titulo);
  const b = await s.post('/api/admin/sobre', { conteudo: { ...BOM, titulo: 'Outro título' } }, T);
  assert.equal(b.status, 201);
  assert.equal((await s.get('/api/sobre')).json.conteudo.titulo, 'Outro título');
  const v = await s.get('/api/admin/sobre', T);
  assert.equal(v.json.versoes.length, 2); assert.equal(v.json.atual.conteudo.titulo, 'Outro título');
  const rs = await s.post(`/api/admin/sobre/versoes/${a.json.id}/restaurar`, {}, T);
  assert.equal(rs.status, 201);
  assert.equal((await s.get('/api/sobre')).json.conteudo.titulo, BOM.titulo, 'versão antiga voltou');
  assert.equal((await s.get('/api/admin/sobre', T)).json.versoes.length, 3, 'restaurar não apaga histórico');
  assert.equal((await s.post('/api/admin/sobre/versoes/999999/restaurar', {}, T)).status, 404);
  const { rows } = await db.pool.query("SELECT acao FROM log_auditoria WHERE acao LIKE 'sobre.%' ORDER BY id");
  assert.deepEqual(rows.map((x) => x.acao), ['sobre.editar', 'sobre.editar', 'sobre.restaurar']);
});
