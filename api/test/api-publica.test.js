// API pública do acervo: limite por minuto, teto de itens, busca (?q=), fila com teto e 503 em sobrecarga. Sem banco real.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { servidor } from './helpers.js';
import { criarLimitador } from '../lib/limite-taxa.js';
import { criarSemaforo, FilaCheia } from '../lib/semaforo.js';
import { limited } from '../lib/http.js';
import { inteiroDoAmbiente, esperaDoPool } from '../lib/config.js';
import { palavrasDaBusca, LIMITES } from '../routes/acervo.js';

const poolFalso = () => {
  const chamadas = [];
  return {
    chamadas,
    query: async (sql, val) => {
      chamadas.push({ sql, val });
      return /count\(\*\)/.test(sql) ? { rows: [{ total: 0 }], rowCount: 1 } : { rows: [], rowCount: 0 };
    }
  };
};

/** Sobe a API com limites do ambiente trocados só durante a criação (cada app lê os seus ao registrar as rotas). */
async function comLimites(env, pool = poolFalso()) {
  const antes = {};
  for (const [k, v] of Object.entries(env)) { antes[k] = process.env[k]; process.env[k] = String(v); }
  try { return { s: await servidor(pool), pool }; } finally {
    for (const [k, v] of Object.entries(antes)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
  }
}

test('limitador: conta por chave, bloqueia acima do limite e recomeça na janela seguinte', () => {
  const l = criarLimitador({ porMinuto: 2, janelaMs: 1000 });
  try {
    assert.equal(l.registrar('a', 0).ok, true);
    const r2 = l.registrar('a', 10); assert.equal(r2.ok, true); assert.equal(r2.restante, 0);
    const r3 = l.registrar('a', 20); assert.equal(r3.ok, false); assert.equal(r3.reset, 1);
    assert.equal(l.registrar('b', 20).ok, true, 'outra chave tem a própria conta');
    assert.equal(l.registrar('a', 1000).ok, true, 'janela nova zera');
  } finally { l.parar(); }
});

test('limitador: teto de chaves na memória (a mais antiga sai)', () => {
  const l = criarLimitador({ porMinuto: 1, maxChaves: 3 });
  try {
    for (const k of ['a', 'b', 'c', 'd']) l.registrar(k);
    assert.equal(l.chaves, 3);
    assert.equal(l.registrar('a').ok, true, '"a" saiu e começou de novo');
  } finally { l.parar(); }
});

test('semáforo: fila com teto recusa com FilaCheia e libera a vaga depois', async () => {
  const s = criarSemaforo(1, { maxEspera: 1 });
  let solta;
  const ocupada = s.rodar(() => new Promise((ok) => { solta = ok; }));
  const esperando = s.rodar(async () => 'segunda');
  assert.equal(s.ativos, 1); assert.equal(s.espera, 1);
  await assert.rejects(s.rodar(async () => 'terceira'), FilaCheia);
  solta('primeira');
  assert.equal(await ocupada, 'primeira'); assert.equal(await esperando, 'segunda');
  assert.equal(s.ativos, 0); assert.equal(s.espera, 0);
  assert.equal(await s.rodar(async () => 'de novo'), 'de novo');
});

test('semáforo sem teto continua aceitando (comportamento antigo)', async () => {
  const s = criarSemaforo(1);
  const r = await Promise.all(Array.from({ length: 50 }, (_, i) => s.rodar(async () => i)));
  assert.equal(r.length, 50);
});

test('limited: quem insiste continua bloqueado, mas a memória por chave não cresce sem fim', () => {
  const chave = 'teste-memoria:' + Math.random();
  for (let i = 0; i < 1000; i++) limited(chave, 3);
  assert.equal(limited(chave, 3), true);
});

test('config: inteiroDoAmbiente e espera do pool (padrão 10 s, entre 1 s e 60 s)', () => {
  assert.equal(inteiroDoAmbiente('X', 7, 1, 10, {}), 7);
  assert.equal(inteiroDoAmbiente('X', 7, 1, 10, { X: '99' }), 10);
  assert.equal(inteiroDoAmbiente('X', 7, 1, 10, { X: 'abc' }), 7);
  assert.equal(esperaDoPool({}), 10_000);
  assert.equal(esperaDoPool({ DB_POOL_ESPERA_MS: '500' }), 1_000);
  assert.equal(esperaDoPool({ DB_POOL_ESPERA_MS: '5000' }), 5_000);
});

test('palavras da busca: sem acento, sem caixa, de 2 a 60 letras, até 5 palavras', () => {
  assert.deepEqual(palavrasDaBusca('  Ônibus  ÇÃO  '), ['onibus', 'cao']);
  assert.deepEqual(palavrasDaBusca('a'), []);
  assert.deepEqual(palavrasDaBusca('um dois tres quatro cinco seis'), ['um', 'dois', 'tres', 'quatro', 'cinco']);
  assert.ok(palavrasDaBusca('x'.repeat(200))[0].length <= LIMITES.Q_MAX);
});

test('GET /api/memes: padrão de 100 itens, teto de 500, CORS aberto e limite/offset na resposta', async () => {
  const { s, pool } = await comLimites({});
  try {
    const r = await s.get('/api/memes');
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('access-control-allow-origin'), '*');
    assert.equal(r.json.limite, 100); assert.equal(r.json.offset, 0);
    assert.match(pool.chamadas[0].sql, /LIMIT 100 OFFSET 0/);
    await s.get('/api/memes?limite=9999');
    assert.ok(pool.chamadas.some((c) => /LIMIT 500 OFFSET 0/.test(c.sql)), 'pedido acima do teto vira 500');
  } finally { await s.fechar(); }
});

test('GET /api/memes?q=: busca sem acento, por palavra, teto de 50 e título primeiro', async () => {
  const { s, pool } = await comLimites({});
  try {
    const r = await s.get('/api/memes?q=' + encodeURIComponent('Havaianas 100%') + '&limite=999');
    assert.equal(r.status, 200); assert.equal(r.json.limite, 50);
    const sel = pool.chamadas.find((c) => /^SELECT m\.id/.test(c.sql.trim()));
    assert.match(sel.sql, /translate\(/); assert.match(sel.sql, /LIMIT 50/); assert.match(sel.sql, /ORDER BY \(lower\(translate\(m\.titulo/);
    assert.ok(Array.isArray(sel.val[0]), 'os ids que a busca achou'); assert.deepEqual(sel.val.slice(1), ['%havaianas%']);
    assert.equal((await s.get('/api/memes?q=a')).status, 400);
    assert.equal((await s.get('/api/memes?q=')).status, 400);
  } finally { await s.fechar(); }
});

test('limite por minuto: 429 com Retry-After e RateLimit-*, contado por IP nas rotas públicas', async () => {
  const { s } = await comLimites({ API_PUBLICA_POR_MINUTO: 3 });
  try {
    assert.equal((await s.get('/api/memes')).status, 200);
    assert.equal((await s.get('/api/eras')).status, 200);
    assert.equal((await s.get('/api/categorias')).status, 200);
    const r = await s.get('/api/memes/qualquer-um');
    assert.equal(r.status, 429);
    assert.ok(Number(r.headers.get('retry-after')) >= 1);
    assert.equal(r.headers.get('ratelimit-limit'), '3'); assert.equal(r.headers.get('ratelimit-remaining'), '0');
    assert.equal(r.headers.get('cache-control'), 'no-store', '429 nunca vai para o cache');
    assert.match(r.json.erro, /limite de 3 requisições por minuto/);
    assert.equal((await s.get('/api/health')).status, 200, 'saúde e o resto da API não entram nessa conta');
  } finally { await s.fechar(); }
});

test('busca tem limite próprio, menor que o da leitura', async () => {
  const { s } = await comLimites({ API_BUSCA_POR_MINUTO: 2 });
  try {
    assert.equal((await s.get('/api/memes?q=gato')).status, 200);
    assert.equal((await s.get('/api/memes?q=cachorro')).status, 200);
    assert.equal((await s.get('/api/memes?q=papagaio')).status, 429);
    assert.equal((await s.get('/api/memes')).status, 200, 'listagem sem busca segue liberada');
  } finally { await s.fechar(); }
});

test('sobrecarga: pool sem conexão a tempo vira 503 com Retry-After (não 500)', async () => {
  const pool = { query: async () => { throw new Error('timeout exceeded when trying to connect'); } };
  const { s } = await comLimites({}, pool);
  try {
    const r = await s.get('/api/eras');
    assert.equal(r.status, 503); assert.equal(r.headers.get('retry-after'), '5');
  } finally { await s.fechar(); }
});

test('listagem: fila cheia responde 503 em vez de acumular', async () => {
  let soltar; const trava = new Promise((ok) => { soltar = ok; });
  const pool = { query: async (sql) => { await trava; return /count/.test(sql) ? { rows: [{ total: 0 }] } : { rows: [] }; } };
  const { s } = await comLimites({ API_LISTAGENS_SIMULTANEAS: 1, API_PUBLICA_POR_MINUTO: 1000 }, pool);
  try {
    // 1 rodando + 30 na fila; a 32ª (e seguintes) recebe 503 na hora
    const pedidos = Array.from({ length: 33 }, (_, i) => s.get('/api/memes?offset=' + i));
    await new Promise((ok) => setTimeout(ok, 300));
    soltar();
    const st = (await Promise.all(pedidos)).map((r) => r.status);
    assert.equal(st.filter((x) => x === 200).length, 31);
    assert.equal(st.filter((x) => x === 503).length, 2);
  } finally { await s.fechar(); }
});
