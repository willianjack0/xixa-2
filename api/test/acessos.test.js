// Contagem de acessos por IP e conta, e a consulta protegida para cruzar com o Cloudflare.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarColetor, ipPublico } from '../lib/acessos.js';
import { limparAcessos } from '../lib/limpeza.js';

const CHAVE = 'k'.repeat(40);
const mudo = { log() {}, error() {} };
const falso = () => { const chamadas = []; return { chamadas, query: async (sql, v) => { chamadas.push([sql, v]); return { rows: [], rowCount: 0 }; } }; };

test('só IP público conta', () => {
  for (const ip of ['203.0.113.7', '8.8.8.8', '2001:db8::1']) assert.equal(ipPublico(ip), true, ip);
  for (const ip of ['127.0.0.1', '10.0.1.5', '172.20.0.3', '192.168.0.9', '::1', 'fd00::2', 'lixo', '']) assert.equal(ipPublico(ip), false, ip);
});

test('coletor soma por IP, conta e hora, separa 429 de outros 4xx e grava num comando só', async () => {
  const pool = falso(); const c = criarColetor({ pool, log: mudo });
  const t = Date.UTC(2026, 11, 28, 12, 5);
  for (const status of [200, 429, 404, 500]) c.anotar('203.0.113.7', 9, status, t);
  c.anotar('203.0.113.7', undefined, 200, t);
  c.anotar('10.0.0.1', 1, 200, t);
  assert.equal(await c.gravar(), 2);
  assert.equal(pool.chamadas.length, 1);
  const [, [ips, usuarios, , n, limitadas, erros]] = pool.chamadas[0];
  assert.deepEqual([ips, usuarios, n, limitadas, erros], [['203.0.113.7', '203.0.113.7'], [9, 0], [4, 1], [1, 0], [1, 0]]);
  assert.equal(await c.gravar(), 0);
  c.parar();
});

test('coletor tem teto de memória e não derruba a API se o banco falhar; o log não leva IP', async () => {
  const linhas = [];
  const c = criarColetor({ pool: { query: async () => { throw Object.assign(new Error('203.0.113.1 fora'), { code: '57P01' }); } }, maxChaves: 2, log: { error: (m) => linhas.push(m) } });
  for (let i = 1; i <= 5; i++) c.anotar(`203.0.113.${i}`, 0, 200);
  assert.equal(c.chaves, 2);
  assert.equal(await c.gravar(), 0);
  assert.equal(c.chaves, 0);
  assert.equal(linhas.length, 2);
  assert.ok(!linhas.join(' ').includes('203.0.113'));
  c.parar();
});

test('consulta: desligada sem chave, invisível de fora e exige a chave certa', async () => {
  const semChave = await servidor(falso());
  assert.equal((await semChave.post('/api/seguranca/ips', { ips: ['203.0.113.7'] })).status, 404);
  await semChave.fechar();

  const s = await servidor(falso(), { segurancaChave: CHAVE });
  const auth = { Authorization: 'Bearer ' + CHAVE };
  for (const extra of [{ 'X-Forwarded-For': '203.0.113.7' }, { 'CF-Connecting-IP': '203.0.113.7' }]) {
    assert.equal((await s.post('/api/seguranca/ips', { ips: ['203.0.113.7'] }, { headers: { ...auth, ...extra } })).status, 404);
  }
  assert.equal((await s.post('/api/seguranca/ips', { ips: ['203.0.113.7'] })).status, 401);
  assert.equal((await s.post('/api/seguranca/ips', { ips: ['203.0.113.7'] }, { headers: { Authorization: 'Bearer ' + 'x'.repeat(40) } })).status, 401);
  for (const corpo of [{}, { ips: [] }, { ips: ['nada'] }, { ips: Array.from({ length: 51 }, (_, i) => `203.0.113.${i}`) }, { ips: ['203.0.113.7'], janela_min: 0 }]) {
    assert.equal((await s.post('/api/seguranca/ips', corpo, { headers: auth })).status, 422, JSON.stringify(corpo).slice(0, 60));
  }
  await s.fechar();
});

const skip = semBanco();
let db;
before(async () => { if (!skip) db = await bancoDeTeste(); });
after(async () => { if (!skip) await db.fechar(); });

test('com banco: conta o acesso real, responde por IP e por /64, soma entre gravações e apaga depois de 7 dias', { skip }, async () => {
  const uid = (await db.pool.query("INSERT INTO usuarios (apelido, papel) VALUES ('quem_acessa', 'moderador') RETURNING id")).rows[0].id;
  const coletor = criarColetor({ pool: db.pool, log: mudo });
  const s = await servidor(db.pool, { acessos: coletor, segurancaChave: CHAVE, autenticar: async (req) => (req.headers['x-teste'] ? { id: Number(uid) } : null) });

  // requisição de verdade atrás de dois proxies: o IP do visitante é o penúltimo
  await s.get('/api/nao-existe', { headers: { 'X-Forwarded-For': '203.0.113.7, 198.51.100.1' } });
  coletor.anotar('203.0.113.7', Number(uid), 200);
  await coletor.gravar();
  coletor.anotar('203.0.113.7', Number(uid), 429);
  coletor.anotar('2001:db8:1:2::abcd', 0, 200);
  await coletor.gravar();

  const r = await s.post('/api/seguranca/ips', { ips: ['203.0.113.7', '2001:db8:1:2::1', '198.51.100.99'] }, { headers: { Authorization: 'Bearer ' + CHAVE } });
  assert.equal(r.status, 200);
  const [a, b, c] = r.json.itens;
  assert.deepEqual([a.requisicoes, a.limitadas, a.erros, a.anonimas], [3, 1, 1, 1]);
  assert.equal(a.contas.length, 1);
  assert.deepEqual([a.contas[0].apelido, a.contas[0].papel, a.contas[0].requisicoes], ['quem_acessa', 'moderador', 2]);
  assert.equal(b.requisicoes, 1, 'IPv6 casa pelo /64');
  assert.deepEqual([c.requisicoes, c.contas, c.ultimo_em], [0, [], null]);
  const log = (await db.pool.query("SELECT detalhe FROM log_auditoria WHERE acao = 'seguranca.consulta_ips'")).rows;
  assert.equal(log.length, 1);
  assert.ok(!JSON.stringify(log[0].detalhe).includes('203.0.113'));

  await db.pool.query("UPDATE acessos_ip SET hora = hora - interval '8 days'");
  assert.ok(await limparAcessos(db.pool) >= 3);
  assert.equal((await db.pool.query('SELECT count(*)::int n FROM acessos_ip')).rows[0].n, 0);
  coletor.parar(); await s.fechar();
});
