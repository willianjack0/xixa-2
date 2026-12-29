// Busca que aceita erro de digitação: a conta (igual no site e no servidor) e as listas que usam ela.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';
import * as Api from '../lib/busca-tolerante.js';

const Site = new Function(fs.readFileSync(new URL('../../busca-motor.js', import.meta.url), 'utf8').replace(/\nif\(typeof window[^\n]*/, '') + ';return Busca')();
const T = ['Taca-le Pau, Marcos!', 'Faustão: Errou!', 'Nazaré Confusa', 'Gretchen no Fantástico 2009', 'Grávida de Taubaté', 'Pato Purific', 'Gato de Botas'];
const skip = semBanco(); let db, s; const como = (u) => ({ headers: { 'X-Test-User': u } }), q = async (sql, v = []) => (await db.pool.query(sql, v)).rows;
before(async () => { if (skip) return; db = await bancoDeTeste({ seed: true }); s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) });
  for (const [a, p] of [['bt_chefe', 'admin'], ['bt_moda', 'moderador'], ['Subversivo_X', 'usuario']]) { await s.get('/api/eu', como(a)); await q('UPDATE usuarios SET papel = $2 WHERE apelido = $1', [a, p]); }
  await q("INSERT INTO memes (id, titulo, ano, categoria, tipo, status, youtube_id) VALUES ('bt-jacare','Jacaré Vacinado Zumbizento',2021,'TV','video','publicado','abcdefghijk')"); });
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });

test('acha com erro, sem acento, fora de ordem e sem espaço; o certo ganha dos parecidos; número não tem tolerância', () => {
  const f = (x) => Api.filtrar(x, T, (t) => t);
  for (const [x, certo] of [['tacale pau', 0], ['tacalepau', 0], ['marcos taca', 0], ['fausao', 1], ['naza confsa', 2], ['gretchem', 3], ['gravda taubate', 4]]) assert.equal(f(x)[0], T[certo], x);
  assert.deepEqual([...f('gato')], ['Gato de Botas'], 'não mistura com pato'); assert.equal(f('gato').parecido, false); assert.equal(f('fausao').parecido, true);
  assert.deepEqual([...f('2008')], []); assert.deepEqual([...f('xyzwk')], []); assert.equal(f('').length, T.length); assert.deepEqual([...f('!!!')], []);
  // nome antes da descrição
  assert.equal(Api.filtrar('nazre', [['Outro', 'cena da nazare'], ['Nazaré', '']], (x) => x)[0][0], 'Nazaré');
});
test('a conta do site e a do servidor são a mesma', () => {
  for (const x of ['tacalepau', 'fausao', 'pato', 'gretchem 2009', 'confsa naza', 'errou', 'grav', 'x', '', '2009', 'botas gato', 'fantastco']) { const a = Site.filtrar(x, T, (t) => t), b = Api.filtrar(x, T, (t) => t); assert.deepEqual([...a], [...b], x); assert.equal(!!a.parecido, !!b.parecido, x); }
});
test('servidor: memes (site e painel), Memepédia do painel, usuários e "duplicado de qual?" aceitam erro de digitação', { skip }, async () => {
  const pub = (await s.get('/api/memes?limite=5&q=' + encodeURIComponent('jacre vacindo'))).json; assert.equal(pub.itens[0].id, 'bt-jacare'); assert.equal(pub.parecidos, true);
  const certo = (await s.get('/api/memes?q=zumbizento')).json; assert.deepEqual([certo.total, certo.parecidos], [1, undefined]); assert.equal((await s.get('/api/memes?q=wqxzkj')).json.total, 0);
  assert.equal((await s.get('/api/admin/memes?busca=zunbizento', como('bt_chefe'))).json.itens[0].id, 'bt-jacare');
  assert.equal((await s.get('/api/mod/memepedia/memes?busca=jacare%20vacindo', como('bt_moda'))).json.itens[0].id, 'bt-jacare');
  assert.deepEqual((await s.get('/api/admin/usuarios?busca=subversvo', como('bt_chefe'))).json.items.map((u) => u.apelido), ['Subversivo_X']); assert.equal((await s.get('/api/admin/usuarios?busca=wqxz', como('bt_chefe'))).json.items.length, 0);
  const [{ id: dono }] = await q("SELECT id FROM usuarios WHERE apelido = 'Subversivo_X'"), [{ id: e }] = await q("INSERT INTO envios (usuario_id, titulo, ano, categoria, url, url_normalizada) VALUES ($1,'Jacaré',2021,'TV','https://youtu.be/zzzzzzzzzzz','yt:zzzzzzzzzzz') RETURNING id", [dono]);
  assert.equal((await s.get(`/api/mod/fila/${e}/duplicados?busca=zunbizento`, como('bt_moda'))).json.itens[0].id, 'bt-jacare');
});
