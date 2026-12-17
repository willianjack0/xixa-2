// Perfil: visitas reais (uma por visitante por dia), notas do Orkut, marcas (fã, seguir...) e toques (cutucar, chamar a atenção).
// Postgres descartável (pulado sem TEST_DB_NAME).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';
import { limparVisitas } from '../lib/limpeza.js';

const skip = semBanco();
let db, s, n = 0;
before(async () => {
  if (skip) return;
  db = await bancoDeTeste({ seed: true });
  s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) });
});
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });
const como = (u) => ({ headers: { 'X-Test-User': u } });
const GET = (c, u) => s.get(c, como(u));
const POST = (c, corpo, u) => s.post(c, corpo, como(u));
const novo = async () => { const u = 'int' + (++n) + 'x'; const e = await GET('/api/eu', u); return { u, id: e.json.usuario.id }; };
const notifs = async (u) => (await GET('/api/notificacoes', u)).json.itens;

test('visitas: o dono não conta; cada visitante conta uma vez por dia', { skip }, async () => {
  const a = await novo(), b = await novo(), c = await novo();
  assert.deepEqual((await GET('/api/perfil/' + a.u, a.u)).json.visitas, { total: 0, hoje: 0 });
  await GET('/api/perfil/' + a.u, b.u); await GET('/api/perfil/' + a.u, b.u); await GET('/api/perfil/' + a.u, c.u);
  assert.deepEqual((await GET('/api/perfil/' + a.u, a.u)).json.visitas, { total: 2, hoje: 2 });
  await db.pool.query("UPDATE perfil_visitas SET dia = dia - 1 WHERE dono_id = $1 AND visitante_id = $2", [a.id, b.id]);
  await GET('/api/perfil/' + a.u, b.u);
  assert.deepEqual((await GET('/api/perfil/' + a.u, a.u)).json.visitas, { total: 3, hoje: 2 });
});

test('visitas: quem visitou quem some depois de 90 dias, o contador total do perfil fica', { skip }, async () => {
  const a = await novo(), b = await novo(), c = await novo();
  await GET('/api/perfil/' + a.u, b.u); await GET('/api/perfil/' + a.u, c.u);
  await db.pool.query("UPDATE perfil_visitas SET dia = dia - 91 WHERE dono_id = $1 AND visitante_id = $2", [a.id, b.id]);
  await db.pool.query("UPDATE perfil_visitas SET dia = dia - 90 WHERE dono_id = $1 AND visitante_id = $2", [a.id, c.id]);
  assert.ok((await limparVisitas(db.pool)) >= 1);
  const { rows } = await db.pool.query('SELECT visitante_id FROM perfil_visitas WHERE dono_id = $1 ORDER BY visitante_id', [a.id]);
  assert.deepEqual(rows.map((r) => Number(r.visitante_id)), [Number(c.id)], 'só a de 91 dias sai; a de 90 fica');
  assert.deepEqual((await GET('/api/perfil/' + a.u, a.u)).json.visitas, { total: 2, hoje: 0 }, 'o total não diminui com a limpeza');
  await GET('/api/perfil/' + a.u, b.u); // b volta: visita nova do dia
  assert.deepEqual((await GET('/api/perfil/' + a.u, a.u)).json.visitas, { total: 3, hoje: 1 });
});

test('notas do Orkut: 0 a 3, uma por pessoa (pode mudar), média no perfil; não vale no próprio perfil', { skip }, async () => {
  const a = await novo(), b = await novo(), c = await novo();
  let r = await POST(`/api/perfil/${a.u}/nota`, { confiavel: 3, legal: 2, sexy: 1 }, b.u);
  assert.equal(r.status, 200); assert.deepEqual(r.json.notas.minha, { confiavel: 3, legal: 2, sexy: 1 });
  r = await POST(`/api/perfil/${a.u}/nota`, { confiavel: 1, legal: 2, sexy: 3 }, c.u);
  assert.deepEqual([r.json.notas.votos, r.json.notas.confiavel, r.json.notas.sexy], [2, 2, 2]);
  r = await POST(`/api/perfil/${a.u}/nota`, { confiavel: 3, legal: 3, sexy: 3 }, c.u); // mudou de ideia: continua 2 votos
  assert.deepEqual([r.json.notas.votos, r.json.notas.legal], [2, 2.5]);
  const p = (await GET('/api/perfil/' + a.u, a.u)).json.interacoes.notas;
  assert.equal(p.votos, 2); assert.equal(p.minha, null);
  assert.equal((await POST(`/api/perfil/${a.u}/nota`, { confiavel: 4, legal: 0, sexy: 0 }, b.u)).status, 400);
  assert.equal((await POST(`/api/perfil/${a.u}/nota`, { confiavel: 1, legal: 1, sexy: 1 }, a.u)).status, 422);
  assert.equal((await notifs(a.u)).filter((x) => x.tipo === 'nota').length, 2, 'avisa só a primeira avaliação de cada um');
});

test('marcas: liga e desliga, conta, mostra as minhas e avisa uma vez', { skip }, async () => {
  const a = await novo(), b = await novo();
  let r = await POST(`/api/perfil/${a.u}/marca`, { tipo: 'fa', on: true }, b.u);
  assert.equal(r.json.marcas.fa, 1); assert.deepEqual(r.json.minhas_marcas, ['fa']);
  await POST(`/api/perfil/${a.u}/marca`, { tipo: 'fa', on: true }, b.u);
  assert.equal((await notifs(a.u)).filter((x) => x.tipo === 'marca_fa').length, 1);
  assert.match((await notifs(a.u))[0].texto, new RegExp(`^${b.u} virou seu fã$`));
  r = await POST(`/api/perfil/${a.u}/marca`, { tipo: 'fa', on: false }, b.u);
  assert.equal(r.json.marcas.fa, undefined); assert.deepEqual(r.json.minhas_marcas, []);
  assert.equal((await POST(`/api/perfil/${a.u}/marca`, { tipo: 'hackear', on: true }, b.u)).status, 400);
});

test('toques: cutucar e chamar a atenção avisam no sininho; repetir logo em seguida dá 429', { skip }, async () => {
  const a = await novo(), b = await novo();
  assert.equal((await POST(`/api/perfil/${a.u}/toque`, { tipo: 'cutucar' }, b.u)).status, 200);
  assert.equal((await POST(`/api/perfil/${a.u}/toque`, { tipo: 'cutucar' }, b.u)).status, 429);
  assert.equal((await POST(`/api/perfil/${a.u}/toque`, { tipo: 'atencao' }, b.u)).status, 200);
  const l = await notifs(a.u);
  assert.deepEqual(l.map((x) => x.tipo).sort(), ['toque_atencao', 'toque_cutucar']);
  assert.equal(l.find((x) => x.tipo === 'toque_cutucar').link, `/perfil.html?u=${b.u}`, 'clicar leva ao perfil de quem cutucou (para cutucar de volta)');
  assert.equal((await GET('/api/perfil/' + a.u, a.u)).json.interacoes.toques.cutucar, 1);
  assert.equal((await s.post(`/api/perfil/${a.u}/toque`, { tipo: 'cutucar' })).status, 401);
});
