// Migração 112: "Redes & Trends" vira "Páginas & Trends", 98 figurinhas saem e cada cópia vira 20 moedas.
// Simula o banco de produção (as 139 cartas, inventário, trocas) e roda o arquivo numa transação desfeita no fim.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { bancoDeTeste, semBanco, servidor } from './helpers.js';
import { proximaCarta } from '../lib/cartas.js';
import { listarTrocas } from '../economia/trocas.js';

const SQL = readFileSync(fileURLToPath(new URL('../migrations/112_paginas_e_trends.sql', import.meta.url)), 'utf8');
const SAEM = [...SQL.slice(SQL.indexOf('INSERT INTO _sai'), SQL.indexOf('DELETE FROM _sai')).matchAll(/'(redes-\d+)'/g)].map((m) => m[1]);
let db;
before(async () => { if (!semBanco()) db = await bancoDeTeste({ seed: true }); });
after(async () => { if (db) await db.fechar(); });

test('112: a lista tem 98 cartas, sem repetir', () => {
  assert.equal(SAEM.length, 98); assert.equal(new Set(SAEM).size, 98);
});

test('acervo novo: a coleção já nasce com o nome novo e 41 cartas numeradas de 1 a 41', { skip: semBanco() }, async () => {
  const [k] = (await db.pool.query("SELECT nome FROM colecoes WHERE id = 'redes'")).rows;
  assert.equal(k.nome, 'Páginas & Trends');
  const c = (await db.pool.query("SELECT id, numero FROM cartas WHERE colecao_id = 'redes' ORDER BY numero")).rows;
  assert.deepEqual(c.map((x) => x.numero), Array.from({ length: 41 }, (_, i) => i + 1));
  assert.ok(!c.some((x) => SAEM.includes(x.id)), 'nenhuma apagada volta pelo data.js');
});

// volta a coleção para o estado de produção: 139 cartas, número = posição do id + 1
async function producao(q) {
  await q("UPDATE cartas SET numero = -numero WHERE colecao_id = 'redes'");
  await q("UPDATE cartas SET numero = substring(id FROM '(\\d+)$')::int + 1 WHERE colecao_id = 'redes'");
  await q(`INSERT INTO cartas (id, colecao_id, numero, nome, emoji, raridade)
    SELECT s, 'redes', substring(s FROM '(\\d+)$')::int + 1, 'Antiga ' || s, '🐦', 'Raro' FROM unnest($1::text[]) s`, [SAEM]);
  await q("UPDATE colecoes SET nome = 'Redes & Trends', proxima_carta = 0 WHERE id = 'redes'");
}
const emTransacao = async (fn) => {
  const cli = await db.pool.connect();
  try { await cli.query('BEGIN'); await fn(cli, async (s, p) => (await cli.query(s, p)).rows); } finally { await cli.query('ROLLBACK'); cli.release(); }
};

test('112: paga 20 por cópia, avisa, cancela trocas abertas e mantém o histórico', { skip: semBanco() }, async () => {
  await emTransacao(async (cli, q) => {
    await producao(q);
    const [{ n: antes }] = await q("SELECT count(*)::int AS n FROM cartas WHERE colecao_id = 'redes'");
    assert.equal(antes, 139);
    const [u] = await q("INSERT INTO usuarios (apelido, moedas, carta_favorita) VALUES ('ana112', 50, 'redes-0') RETURNING id");
    const [v] = await q("INSERT INTO usuarios (apelido) VALUES ('bia112') RETURNING id");
    const [w] = await q("INSERT INTO usuarios (apelido) VALUES ('sem112') RETURNING id");
    await q("INSERT INTO movimentos_moeda (usuario_id, valor, motivo) VALUES ($1, 50, 'teste')", [u.id]);
    await q("INSERT INTO inventario_cartas (usuario_id, carta_id, quantidade) VALUES ($1,'redes-0',3), ($1,'redes-1',1), ($1,'redes-2',0), ($1,'redes-9',2), ($2,'redes-138',1), ($3,'redes-9',1)", [u.id, v.id, w.id]);
    await q("INSERT INTO publicacoes (usuario_id, carta_id) VALUES ($1, 'redes-0'), ($1, 'redes-9')", [u.id]);
    const [t1] = await q(`INSERT INTO trocas (proponente_id, aceito_por, carta_oferecida, carta_pedida, status, expira_em, decidido_em)
      VALUES ($1, $2, 'redes-0', 'redes-10', 'aceita', now() + interval '1 day', now()) RETURNING id`, [u.id, v.id]);
    const [t2] = await q(`INSERT INTO trocas (proponente_id, carta_oferecida, carta_pedida, expira_em) VALUES ($1, 'redes-9', 'redes-1', now() + interval '1 day') RETURNING id`, [w.id]);
    const [t3] = await q(`INSERT INTO trocas (proponente_id, carta_oferecida, carta_pedida, expira_em) VALUES ($1, 'redes-9', 'redes-11', now() + interval '1 day') RETURNING id`, [w.id]);

    await cli.query(SQL);

    assert.deepEqual(await q("SELECT ref, valor FROM movimentos_moeda WHERE usuario_id = $1 AND motivo = 'carta_apagada' ORDER BY ref", [u.id]),
      [{ ref: 'redes-0', valor: 60 }, { ref: 'redes-1', valor: 20 }]);
    for (const [quem, total] of [[u, 130], [v, 20], [w, 0]]) {
      const [s] = await q('SELECT u.moedas::int AS moedas, (SELECT coalesce(sum(valor), 0) FROM movimentos_moeda WHERE usuario_id = u.id)::int AS razao FROM usuarios u WHERE id = $1', [quem.id]);
      assert.deepEqual(s, { moedas: total, razao: total }, 'o saldo bate com o razão');
    }
    const avisos = await q("SELECT usuario_id, texto, link FROM notificacoes WHERE tipo = 'carta_apagada' ORDER BY usuario_id");
    assert.deepEqual(avisos.map((a) => [String(a.usuario_id), a.texto.match(/(\d+ cópias?|cancelada)/)[1], a.link]),
      [[String(u.id), '4 cópias', '/album.html'], [String(v.id), '1 cópia', '/album.html'], [String(w.id), 'cancelada', '/trocas.html#minhas']]);
    assert.ok(avisos.every((a) => a.texto.length <= 200 && !/[—–]/.test(a.texto)));

    assert.equal((await q('SELECT count(*)::int AS n FROM cartas WHERE id = ANY($1)', [SAEM]))[0].n, 0);
    assert.deepEqual(await q('SELECT carta_id, quantidade FROM inventario_cartas WHERE usuario_id = $1', [u.id]), [{ carta_id: 'redes-9', quantidade: 2 }]);
    assert.equal((await q('SELECT carta_favorita FROM usuarios WHERE id = $1', [u.id]))[0].carta_favorita, null);
    assert.deepEqual((await q('SELECT carta_id FROM publicacoes WHERE usuario_id = $1', [u.id])).map((x) => x.carta_id), ['redes-9']);
    const cs = await q("SELECT id, numero FROM cartas WHERE colecao_id = 'redes' ORDER BY numero");
    assert.deepEqual(cs.map((c) => c.numero), Array.from({ length: 41 }, (_, i) => i + 1));
    assert.deepEqual([cs[0].id, cs[40].id], ['redes-9', 'redes-133'], 'as que ficam mantêm o id e a ordem');
    assert.equal((await q("SELECT nome FROM colecoes WHERE id = 'redes'"))[0].nome, 'Páginas & Trends');

    // trocas: a aberta com carta apagada cai, a outra continua, e a concluída segue no histórico com o nome da carta
    assert.deepEqual((await q('SELECT status FROM trocas WHERE id = ANY($1) ORDER BY id', [[t1.id, t2.id, t3.id]])).map((x) => x.status), ['aceita', 'cancelada', 'aberta']);
    const { itens } = await listarTrocas(cli, { id: u.id, apelido: 'ana112' }, { vista: 'minhas' });
    assert.equal(itens.length, 1);
    assert.deepEqual([itens[0].oferecida.id, itens[0].oferecida.nome, itens[0].oferecida.raridade, itens[0].oferecida.apagada], ['redes-0', 'Antiga redes-0', 'Raro', true]);
    assert.deepEqual([itens[0].pedida.id, itens[0].qualquer], ['redes-10', false]);
    const doW = (await listarTrocas(cli, { id: w.id, apelido: 'sem112' }, { vista: 'minhas' })).itens.find((x) => x.id === Number(t2.id));
    assert.deepEqual([doW.qualquer, doW.pedida.nome], [false, 'Antiga redes-1']);

    // carta nova: número 42, e o id não repete o de uma apagada
    assert.deepEqual(await proximaCarta(cli, 'redes'), { id: 'redes-139', numero: 42 });

    // rodar de novo não paga nem avisa de novo
    await cli.query(SQL);
    assert.equal((await q("SELECT count(*)::int AS n FROM movimentos_moeda WHERE motivo = 'carta_apagada'"))[0].n, 3);
    assert.equal((await q("SELECT count(*)::int AS n FROM notificacoes WHERE tipo = 'carta_apagada'"))[0].n, 3);
    assert.deepEqual(await proximaCarta(cli, 'redes'), { id: 'redes-139', numero: 42 });
  });
});

test('112: quem já tem as 41 completa a coleção e recebe o prêmio uma vez', { skip: semBanco() }, async () => {
  await emTransacao(async (cli, q) => {
    await producao(q);
    const [u] = await q("INSERT INTO usuarios (apelido) VALUES ('full112') RETURNING id");
    const [v] = await q("INSERT INTO usuarios (apelido) VALUES ('quase112') RETURNING id");
    await q("INSERT INTO inventario_cartas (usuario_id, carta_id) SELECT $1, id FROM cartas WHERE colecao_id = 'redes' AND NOT (id = ANY($2))", [u.id, SAEM]);
    await q("INSERT INTO inventario_cartas (usuario_id, carta_id) SELECT $1, id FROM cartas WHERE colecao_id = 'redes' AND NOT (id = ANY($2)) AND id <> 'redes-9'", [v.id, SAEM]);
    await cli.query(SQL); await cli.query(SQL);
    assert.deepEqual((await q('SELECT moedas::int AS moedas, xp::int AS xp FROM usuarios WHERE id = $1', [u.id]))[0], { moedas: 100, xp: 100 });
    assert.deepEqual((await q('SELECT moedas::int AS moedas, xp::int AS xp FROM usuarios WHERE id = $1', [v.id]))[0], { moedas: 0, xp: 0 });
  });
});

test('112: as cartas criadas depois da lista (redes-139 em diante) ficam, com o id delas, e contam para completar', { skip: semBanco() }, async () => {
  await emTransacao(async (cli, q) => {
    await producao(q);
    await q("INSERT INTO cartas (id, colecao_id, numero, nome, raridade) SELECT 'redes-' || n, 'redes', n + 1, 'Nova ' || n, 'Comum' FROM generate_series(139, 194) n");
    const [u] = await q("INSERT INTO usuarios (apelido) VALUES ('so41') RETURNING id");
    await q("INSERT INTO inventario_cartas (usuario_id, carta_id) SELECT $1, id FROM cartas WHERE colecao_id = 'redes' AND nome NOT LIKE 'Nova %' AND NOT (id = ANY($2))", [u.id, SAEM]);
    await cli.query(SQL);
    const cs = await q("SELECT id, numero FROM cartas WHERE colecao_id = 'redes' ORDER BY numero");
    assert.deepEqual(cs.map((c) => c.numero), Array.from({ length: 97 }, (_, i) => i + 1));
    assert.deepEqual([cs[41].id, cs[96].id], ['redes-139', 'redes-194']);
    assert.equal((await q('SELECT moedas::int AS m FROM usuarios WHERE id = $1', [u.id]))[0].m, 0, 'com 41 de 97 a coleção não está completa');
    assert.deepEqual(await proximaCarta(cli, 'redes'), { id: 'redes-195', numero: 98 });
  });
});

test('/api/cartas devolve a coleção nova', { skip: semBanco() }, async () => {
  const s = await servidor(db.pool);
  try {
    const r = (await s.get('/api/cartas')).json.itens.filter((c) => c.colecao_id === 'redes');
    assert.equal(r.length, 41);
  } finally { await s.fechar(); }
});
