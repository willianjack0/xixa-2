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

test('Cid Cidoso: a migração 101 troca o nome no site todo, menos onde o texto fala do nome dele', { skip }, async () => {
  const sql = (await import('node:fs')).readFileSync(new URL('../migrations/101_cid_cidoso.sql', import.meta.url), 'utf8').replace(/SET LOCAL.*\n/, '');
  await db.pool.query("INSERT INTO categorias (nome) VALUES ('TV') ON CONFLICT DO NOTHING");
  await db.pool.query(`INSERT INTO memes (id, titulo, ano, categoria, tipo, descricao) VALUES
    ('mauricio-cid-t', 'Maurício Cid (Não Salvo) - Jornal da Globo', 2013, 'TV', 'video', 'Com Maurício Cid.'), ('outro-mauricio-t', 'Maurício Mattar', 2013, 'TV', 'video', 'x')`);
  await db.pool.query(`INSERT INTO memepedia_edicoes (meme_id, campo, texto, autor, status, revisado_em) VALUES
    ('mauricio-cid-t', 'origem', 'O blogueiro Maurício Cid (Cid Cidoso), criador do Não Salvo.', 'eq', 'aprovado', now()),
    ('mauricio-cid-t', 'hoje', 'Em 2014, Maurício Cid revelou a farsa.', 'eq', 'aprovado', now()),
    ('mauricio-cid-t', 'curiosidades', 'O nome verdadeiro dele é Maurício Cid.', 'eq', 'aprovado', now())`);
  await db.pool.query("INSERT INTO personalidades (id, nome, tipo, termos) VALUES ('cid-cidoso', 'Cid Cidoso', 'pessoa', '{cid cidoso}'), ('galvao-t', 'Galvão', 'pessoa', '{galvao}') ON CONFLICT (id) DO NOTHING");
  await db.pool.query("DELETE FROM personalidade_textos WHERE personalidade_id = 'cid-cidoso'");
  await db.pool.query(`INSERT INTO personalidade_textos (personalidade_id, campo, texto, status, revisado_em) VALUES
    ('cid-cidoso', 'origem', 'Maurício Cid é o criador do Não Salvo.', 'aprovado', now()), ('galvao-t', 'porque', 'Pelo Não Salvo, de [Maurício Cid](https://a.b/#cid-cidoso).', 'aprovado', now())`);
  const historia = 'Por trás dele estava **Maurício Cid**, o Cid, também conhecido como Cid Cidoso e Cid Não Salvo, um web designer.';
  await db.pool.query('INSERT INTO pagina_sobre (conteudo, autor) VALUES ($1, $2)', [{ ...BOM, historia }, 'eq']);
  const n = async () => (await db.pool.query('SELECT count(*)::int n FROM pagina_sobre')).rows[0].n, antes = await n();
  await db.pool.query(sql); await db.pool.query(sql);
  assert.equal(await n(), antes + 1, 'uma versão nova só, mesmo rodando de novo');
  const c = (await s.get('/api/sobre')).json.conteudo;
  assert.equal(c.historia, 'Por trás dele estava **Cid Cidoso**, o Cid, também conhecido como Cid Não Salvo, um web designer.'); assert.equal(c.titulo, BOM.titulo);
  const m = (await db.pool.query("SELECT id, titulo, descricao FROM memes WHERE id LIKE '%-t' AND id LIKE '%mauricio%' ORDER BY id")).rows;
  assert.deepEqual(m.map((x) => [x.id, x.titulo, x.descricao]), [['mauricio-cid-t', 'Cid Cidoso (Não Salvo) - Jornal da Globo', 'Com Cid Cidoso.'], ['outro-mauricio-t', 'Maurício Mattar', 'x']]);
  const t = Object.fromEntries((await db.pool.query("SELECT campo, texto FROM memepedia_edicoes WHERE meme_id = 'mauricio-cid-t'")).rows.map((x) => [x.campo, x.texto]));
  assert.deepEqual(t, { origem: 'O blogueiro Cid Cidoso, criador do Não Salvo.', hoje: 'Em 2014, Cid Cidoso revelou a farsa.', curiosidades: 'O nome verdadeiro dele é Maurício Cid.' });
  const pt = (await db.pool.query("SELECT texto FROM personalidade_textos WHERE personalidade_id IN ('cid-cidoso', 'galvao-t') ORDER BY personalidade_id")).rows.map((x) => x.texto);
  assert.deepEqual(pt, ['Maurício Cid é o criador do Não Salvo.', 'Pelo Não Salvo, de [Cid Cidoso](https://a.b/#cid-cidoso).'], 'a apresentação dele fica');
});
