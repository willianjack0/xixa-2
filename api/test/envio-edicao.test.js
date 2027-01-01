// Moderador edita o envio (no lugar de "pedir ajuste") e título em CAIXA ALTA corrigido sozinho. Postgres descartável (pulado sem TEST_DB_NAME).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';
import { recusaCaixaAlta } from '../lib/envios.js';

test('título em CAIXA ALTA: a API recusa e já sugere o certo; título normal e sigla passam', () => {
  assert.match(recusaCaixaAlta('LUIZA QUE ESTÁ NO CANADÁ'), /CAIXA ALTA.*“Luiza que está no Canadá”/);
  for (const t of ['BBB 2024: Karol', 'Para Nossa Alegria', 'Cala a boca, GALVÃO', 'OI', 'LOL', 'BBB NA MTV']) assert.equal(recusaCaixaAlta(t), null, t);
});

const skip = semBanco();
let db, s;
const como = (apelido) => ({ headers: { 'X-Test-User': apelido } });
const q = async (sql, v = []) => (await db.pool.query(sql, v)).rows;
before(async () => {
  if (skip) return;
  db = await bancoDeTeste({ seed: true });
  s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) });
});
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });
async function pessoa(apelido, { xp = 0, papel = 'usuario' } = {}) {
  await s.get('/api/eu', como(apelido));
  const id = Number((await q('SELECT id FROM usuarios WHERE lower(apelido) = lower($1)', [apelido]))[0].id);
  if (xp) { await q("INSERT INTO eventos_xp (usuario_id, valor, motivo, ref) VALUES ($1,$2,'teste',$3)", [id, xp, 'seed:' + apelido]); await q('UPDATE usuarios SET xp = xp + $2 WHERE id = $1', [id, xp]); }
  if (papel !== 'usuario') await q('UPDATE usuarios SET papel = $2 WHERE id = $1', [id, papel]);
  return id;
}

test('enviar com título em CAIXA ALTA: não entra; corrigido, entra', { skip }, async () => {
  await pessoa('autorcaps', { xp: 200 });
  const corpo = { url: 'https://www.youtube.com/watch?v=CAPSCAPS001', titulo: 'EITA GIOVANA! O FORNINHO CAIU!', ano: 2014 };
  const nao = await s.post('/api/envios', corpo, como('autorcaps')); assert.equal(nao.status, 422); assert.match(nao.json.campos.titulo, /“Eita Giovana! O forninho caiu!”/);
  const r = await s.post('/api/envios', { ...corpo, titulo: 'Eita Giovana! O forninho caiu!' }, como('autorcaps'));
  assert.equal(r.status, 201);
  assert.equal(r.json.envio.titulo, 'Eita Giovana! O forninho caiu!');
});

test('moderador edita o envio: valida, grava, derruba votos de ajuste, avisa o autor e registra no log', { skip }, async () => {
  const autor = await pessoa('autoredit', { xp: 200 }); await pessoa('modedit', { papel: 'moderador' }); await pessoa('modedit2', { papel: 'moderador' });
  const r0 = await s.post('/api/envios', { url: 'https://www.youtube.com/watch?v=EDITEDIT001', titulo: 'meme errado', ano: 2012, data: '2012-05-03', categoria: 'Zoeira' }, como('autoredit'));
  const id = r0.json.envio.id;
  await s.post(`/api/mod/fila/${id}/voto`, { voto: 'ajuste', motivo: 'título errado' }, como('modedit2'));
  // autor não edita pela moderação; quem não é moderador também não
  assert.equal((await s.patch(`/api/mod/fila/${id}`, { titulo: 'X Y Z' }, como('autoredit'))).status, 403);
  // validação igual à do envio
  const ruim = await s.patch(`/api/mod/fila/${id}`, { titulo: 'x', ano: 1800, url: 'https://exemplo.com/a' }, como('modedit'));
  assert.equal(ruim.status, 422); assert.deepEqual(Object.keys(ruim.json.campos).sort(), ['ano', 'titulo', 'url']);
  assert.equal((await s.patch(`/api/mod/fila/${id}`, { status: 'aprovado' }, como('modedit'))).status, 422, 'campo que não se edita');
  // edição válida: ano novo derruba a data do ano antigo; título em caps não entra; categoria e descrição mudam
  const grito = await s.patch(`/api/mod/fila/${id}`, { titulo: 'PARA NOSSA ALEGRIA' }, como('modedit'));
  assert.equal(grito.status, 422); assert.match(grito.json.campos.titulo, /CAIXA ALTA/);
  const ok = await s.patch(`/api/mod/fila/${id}`, { titulo: 'Para Nossa Alegria', ano: 2013, categoria: 'Música', descricao: 'Os irmãos cantando', inicio: '0:30', fim: '0:50' }, como('modedit'));
  assert.equal(ok.status, 200, JSON.stringify(ok.json));
  assert.equal(ok.json.envio.titulo, 'Para Nossa Alegria');
  assert.equal(ok.json.envio.ano, 2013); assert.equal(ok.json.envio.data, null); assert.equal(ok.json.envio.categoria, 'Música'); assert.equal(ok.json.envio.inicio, 30); assert.equal(ok.json.envio.fim, 50);
  assert.equal(ok.json.votos_ajuste_removidos, 1);
  const [e] = await q('SELECT status, editado_em, editado_por FROM envios WHERE id = $1', [id]);
  assert.equal(e.status, 'aberto'); assert.ok(e.editado_em); assert.ok(e.editado_por);
  const fila = await s.get('/api/mod/fila', como('modedit2'));
  const item = fila.json.itens.find((x) => Number(x.id) === Number(id));
  assert.equal(item.editado_por, 'modedit'); assert.equal(item.meu_voto, null, 'o voto de ajuste caiu');
  const [n] = await q("SELECT texto FROM notificacoes WHERE usuario_id = $1 AND tipo = 'envio_editado'", [autor]);
  assert.match(n.texto, /ajustou o seu envio “Para Nossa Alegria”/);
  const [lg] = await q("SELECT detalhe FROM log_auditoria WHERE acao = 'envio.editar'");
  assert.deepEqual(lg.detalhe.campos.sort(), ['ano', 'categoria', 'descricao', 'fim', 'inicio', 'titulo']);
  // depois de decidido não edita mais
  await s.post(`/api/mod/fila/${id}/voto`, { voto: 'rejeitado' }, como('modedit'));
  await s.post(`/api/mod/fila/${id}/voto`, { voto: 'rejeitado' }, como('modedit2'));
  assert.equal((await s.patch(`/api/mod/fila/${id}`, { titulo: 'Outro Nome' }, como('modedit'))).status, 409);
});

test('moderador troca o link por um que já está em outro envio: 409 com o campo marcado', { skip }, async () => {
  await pessoa('autorlinka', { xp: 200 }); await pessoa('modlink', { papel: 'moderador' });
  await s.post('/api/envios', { url: 'https://www.youtube.com/watch?v=LINKLINK001', titulo: 'Primeiro Meme', ano: 2012 }, como('autorlinka'));
  const r = await s.post('/api/envios', { url: 'https://www.youtube.com/watch?v=LINKLINK002', titulo: 'Segundo Meme', ano: 2012 }, como('autorlinka'));
  const x = await s.patch(`/api/mod/fila/${r.json.envio.id}`, { url: 'https://youtu.be/LINKLINK001' }, como('modlink'));
  assert.equal(x.status, 409); assert.ok(x.json.campos.url);
});
