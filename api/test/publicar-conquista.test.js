// Conquista compartilhada no próprio perfil (POST /api/publicacoes { conquista_id }): só a que a pessoa ganhou, aparece nas
// publicações do perfil, compartilhar de novo não duplica, só o dono apaga. Sininho leva à conquista certa. Contra Postgres descartável.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';
import { publica } from '../conquistas/servico.js';
import { POR_ID } from '../conquistas/catalogo.js';

const skip = semBanco();
let db, s, n = 0;
before(async () => {
  if (skip) return;
  db = await bancoDeTeste({ seed: true });
  s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) });
});
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });
const como = (u) => ({ headers: { 'X-Test-User': u } });
const novo = async () => { const u = 'pcq' + (++n) + 'x'; const e = await s.get('/api/eu', como(u)); return { u, id: e.json.usuario.id }; };

test('secreta ainda não ganha: "???" na lista, só com o nome de verdade em spoiler (o texto continua secreto)', () => {
  const x = POR_ID.get('konami'), p = publica(x, null);
  assert.equal(p.nome, '???');
  assert.deepEqual(p.spoiler, { nome: x.nome });
  assert.ok(!JSON.stringify(p).includes(x.desc), 'o texto não vai para o navegador');
  assert.ok(!('spoiler' in publica(x, { ganha_em: new Date() })), 'ganha: sem spoiler');
});

test('compartilhar conquista no perfil: só ganha, sem duplicar, aparece no perfil e só o dono apaga', { skip }, async () => {
  const a = await novo(), b = await novo();
  const nao = await s.post('/api/publicacoes', { conquista_id: 'konami' }, como(a.u));
  assert.equal(nao.status, 422, 'sem ter ganhado');
  assert.equal((await s.post('/api/publicacoes', { conquista_id: 'nao-existe' }, como(a.u))).status, 422);
  await db.pool.query("INSERT INTO conquistas_usuario (usuario_id, conquista_id) VALUES ($1, 'konami')", [a.id]);
  const ok = await s.post('/api/publicacoes', { conquista_id: 'konami', legenda: 'finalmente!' }, como(a.u));
  assert.equal(ok.status, 201, JSON.stringify(ok.json));
  assert.equal(ok.json.tipo, 'conquista'); assert.match(ok.json.id, /^c\d+$/);
  assert.equal(ok.json.conquista.nome, POR_ID.get('konami').nome); assert.equal(ok.json.legenda, 'finalmente!');
  const de2 = await s.post('/api/publicacoes', { conquista_id: 'konami' }, como(a.u));
  assert.equal(de2.json.id, ok.json.id, 'compartilhar de novo sobe a mesma publicação');
  const perfil = (await s.get('/api/perfil/' + a.u, como(b.u))).json;
  const pubs = perfil.publicacoes.filter((x) => x.tipo === 'conquista');
  assert.equal(pubs.length, 1); assert.equal(pubs[0].pode_apagar, false, 'visitante não apaga');
  assert.equal((await s.del('/api/publicacoes/' + ok.json.id, como(b.u))).status, 404, 'outra pessoa não apaga');
  assert.equal((await s.del('/api/publicacoes/' + ok.json.id, como(a.u))).status, 200);
  assert.equal((await s.get('/api/perfil/' + a.u, como(a.u))).json.publicacoes.filter((x) => x.tipo === 'conquista').length, 0);
});
