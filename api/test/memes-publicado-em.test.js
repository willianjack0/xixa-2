// Memes sem raridade e "Últimos adicionados" na ordem real (publicado_em, migração 052). Postgres descartável (pulado sem TEST_DB_NAME).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';

const skip = semBanco();
const T = { headers: { Authorization: 'Bearer segredo' } };
let db, s;
const q = async (sql, v) => (await db.pool.query(sql, v)).rows;
before(async () => { if (skip) return; db = await bancoDeTeste({ seed: true }); s = await servidor(db.pool, { adminToken: 'segredo' }); });
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });

test('memes não têm raridade: acervo vazio, painel cria e edita sem ela (e ignora se vier)', { skip }, async () => {
  assert.equal((await q('SELECT count(*)::int AS n FROM memes WHERE raridade IS NOT NULL'))[0].n, 0, 'seed e migração deixam vazio');
  const r = await s.post('/api/admin/memes', { id: 'sem-raridade', titulo: 'Sem Raridade', ano: 2011, categoria: 'Zoeira' }, T);
  assert.equal(r.status, 201, JSON.stringify(r.json));
  const r2 = await s.post('/api/admin/memes', { id: 'raridade-ignorada', titulo: 'Ignorada', ano: 2011, categoria: 'Zoeira', raridade: 'Mítico' }, T);
  assert.equal(r2.status, 201, JSON.stringify(r2.json));
  assert.equal((await s.patch('/api/admin/memes/raridade-ignorada', { raridade: 'Comum', titulo: 'Ignorada 2' }, T)).status, 200);
  const rows = await q("SELECT id, raridade FROM memes WHERE id IN ('sem-raridade', 'raridade-ignorada') ORDER BY id");
  assert.deepEqual(rows, [{ id: 'raridade-ignorada', raridade: null }, { id: 'sem-raridade', raridade: null }]);
  assert.equal((await s.get('/api/memes/sem-raridade')).json.raridade, null);
});

test('publicado_em: hora exata na criação, ordena memes do mesmo dia; ocultar e mostrar não muda; rascunho ganha a hora ao publicar', { skip }, async () => {
  const criar = (id, extra = {}) => s.post('/api/admin/memes', { id, titulo: id, ano: 2012, categoria: 'Zoeira', ...extra }, T);
  assert.equal((await criar('ordem-a')).status, 201);
  await new Promise((r) => setTimeout(r, 15));
  assert.equal((await criar('ordem-b')).status, 201);
  const m = Object.fromEntries((await s.get('/api/memes?limite=500')).json.itens.filter((x) => x.id.startsWith('ordem-')).map((x) => [x.id, x]));
  assert.ok(m['ordem-a'].publicado_em && m['ordem-b'].publicado_em, 'a API devolve a hora');
  assert.equal(String(m['ordem-a'].adicionado_em).slice(0, 10), String(m['ordem-b'].adicionado_em).slice(0, 10), 'mesmo dia');
  assert.ok(new Date(m['ordem-b'].publicado_em) > new Date(m['ordem-a'].publicado_em), 'o segundo é mais novo');

  const hora = async (id) => (await q('SELECT publicado_em FROM memes WHERE id = $1', [id]))[0].publicado_em;
  const antes = await hora('ordem-a');
  assert.equal((await s.patch('/api/admin/memes/ordem-a', { status: 'oculto' }, T)).status, 200);
  assert.equal((await s.patch('/api/admin/memes/ordem-a', { status: 'publicado' }, T)).status, 200);
  assert.equal(+(await hora('ordem-a')), +antes, 'voltar a mostrar não leva o meme para o topo');

  assert.equal((await criar('rascunho-x', { status: 'oculto' })).status, 201);
  assert.equal(await hora('rascunho-x'), null, 'rascunho ainda não foi publicado');
  assert.equal((await s.patch('/api/admin/memes/rascunho-x', { status: 'publicado' }, T)).status, 200);
  const h = await hora('rascunho-x');
  assert.ok(h && h > await hora('ordem-b'), 'publicado agora: é o mais novo');

  // o acervo antigo (seed) também tem hora, sem empate dentro do mesmo dia
  const { n, dist } = (await q("SELECT count(*)::int AS n, count(DISTINCT publicado_em)::int AS dist FROM memes WHERE status = 'publicado'"))[0];
  assert.equal(n, dist);
});
