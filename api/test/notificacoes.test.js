// Notificações do sininho (recado, troca, envio, conquista): lista, contagem, marcar como lidas, privacidade e faxina.
// Postgres descartável (pulado sem TEST_DB_NAME).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';
import { notificar, linkInterno, limparNotificacoes, listar } from '../lib/notificacoes.js';

const skip = semBanco();
let db, s, n = 0;
before(async () => {
  if (skip) return;
  db = await bancoDeTeste({ seed: true });
  s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) });
});
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });

const q = async (sql, v) => (await db.pool.query(sql, v)).rows;
const como = (u) => ({ headers: { 'X-Test-User': u } });
const GET = (c, u) => s.get(c, como(u));
const POST = (c, corpo, u) => s.post(c, corpo, como(u));
const novo = async () => { const u = 'ntf' + (++n) + 'x'; const e = await GET('/api/eu', u); return { u, id: e.json.usuario.id }; };

test('linkInterno: só caminho do próprio site', () => {
  assert.equal(linkInterno('/trocas.html#recebidas'), '/trocas.html#recebidas');
  assert.equal(linkInterno('/meme/havaianas-de-pau'), '/meme/havaianas-de-pau');
  for (const ruim of ['https://mal.test/', '//mal.test/x', 'javascript:alert(1)', '/a"b', '', null, '/a b']) assert.equal(linkInterno(ruim), null, String(ruim));
});

test('recado no perfil gera notificação para o dono, com o apelido atual de quem escreveu', { skip }, async () => {
  const a = await novo(), b = await novo();
  assert.equal((await POST(`/api/perfil/${a.u}/recados`, { texto: 'oi!' }, b.u)).status, 201);
  const r = await GET('/api/notificacoes', a.u);
  assert.equal(r.status, 200);
  assert.equal(r.json.nao_lidas, 1);
  assert.equal(r.json.itens[0].tipo, 'recado');
  assert.equal(r.json.itens[0].texto, `${b.u} deixou um recado no seu perfil`);
  assert.equal(r.json.itens[0].link, `/perfil.html?u=${a.u}#recados`);
  // quem escreveu não é avisado da própria ação
  assert.equal((await GET('/api/notificacoes', b.u)).json.nao_lidas, 0);
  // troca de apelido aparece na hora
  await q('UPDATE usuarios SET apelido = $2 WHERE id = $1', [b.id, b.u + 'z']);
  assert.match((await GET('/api/notificacoes', a.u)).json.itens[0].texto, new RegExp('^' + b.u + 'z deixou'));
});

test('marcar como lidas: só as minhas; uma por id ou todas', { skip }, async () => {
  const a = await novo(), b = await novo();
  for (const t of ['um', 'dois', 'três']) await notificar(db.pool, a.id, 'conquista', 'Conquista desbloqueada: ' + t, '/perfil.html#conquistas');
  await notificar(db.pool, b.id, 'conquista', 'da b', null);
  const l = (await GET('/api/notificacoes', a.u)).json;
  assert.equal(l.nao_lidas, 3);
  // ids de outra pessoa não mudam nada
  const daB = (await GET('/api/notificacoes', b.u)).json.itens[0].id;
  assert.equal((await POST('/api/notificacoes/lidas', { ids: [daB] }, a.u)).json.marcadas, 0);
  assert.equal((await GET('/api/notificacoes', b.u)).json.nao_lidas, 1);
  assert.equal((await POST('/api/notificacoes/lidas', { ids: [l.itens[0].id, 'x;drop'] }, a.u)).json.marcadas, 1);
  assert.equal((await GET('/api/notificacoes', a.u)).json.nao_lidas, 2);
  assert.equal((await POST('/api/notificacoes/lidas', {}, a.u)).json.marcadas, 2);
  const fim = (await GET('/api/notificacoes', a.u)).json;
  assert.equal(fim.nao_lidas, 0); assert.ok(fim.itens.every((x) => x.lida));
  assert.equal((await POST('/api/notificacoes/lidas', [1], a.u)).status, 400);
});

test('notificações exigem login', { skip }, async () => {
  assert.equal((await s.get('/api/notificacoes')).status, 401);
});

test('notificar: tipo desconhecido e link externo; ator removido vira "Alguém"', { skip }, async () => {
  const a = await novo(), b = await novo();
  assert.equal(await notificar(db.pool, a.id, 'qualquer', 'x'), false);
  await notificar(db.pool, a.id, 'troca_proposta', '{ator} propôs uma troca de figurinhas para você', 'https://mal.test', b.id);
  let it = (await GET('/api/notificacoes', a.u)).json.itens[0];
  assert.equal(it.link, null);
  await q('UPDATE usuarios SET removida_em = now() WHERE id = $1', [b.id]);
  it = (await listar(db.pool, a.id)).itens[0];
  assert.equal(it.texto, 'Alguém propôs uma troca de figurinhas para você'); assert.equal(it.ator, null);
});

test('dentro de transação, falha ao notificar não desfaz a ação principal', { skip }, async () => {
  const a = await novo(), cli = await db.pool.connect();
  try {
    await cli.query('BEGIN');
    await cli.query("UPDATE usuarios SET perfil_layout = 'msn' WHERE id = $1", [a.id]);
    assert.equal(await notificar(cli, 999999999, 'recado', 'x'), false); // usuário inexistente: viola a chave estrangeira
    await cli.query('COMMIT');
  } finally { cli.release(); }
  assert.equal((await q('SELECT perfil_layout FROM usuarios WHERE id = $1', [a.id]))[0].perfil_layout, 'msn');
});

test('faxina: tira as de mais de 90 dias', { skip }, async () => {
  const a = await novo();
  await notificar(db.pool, a.id, 'conquista', 'velha'); await notificar(db.pool, a.id, 'conquista', 'nova');
  await q("UPDATE notificacoes SET criada_em = now() - interval '91 days' WHERE usuario_id = $1 AND texto = 'velha'", [a.id]);
  await limparNotificacoes(db.pool);
  assert.deepEqual((await q('SELECT texto FROM notificacoes WHERE usuario_id = $1', [a.id])).map((r) => r.texto), ['nova']);
});
