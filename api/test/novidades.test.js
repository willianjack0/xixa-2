// "Boas novas" e "Novidades": memes por dia no fuso do Brasil, os memes de um dia, a última visita e o "não mostrar novamente" da conta.
import { JUIZO_DIAS } from '../jogos/servico.js';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';

const skip = semBanco(); let db, s; const q = async (sql, v = []) => (await db.pool.query(sql, v)).rows, H = { headers: { 'X-Test-User': 'ana' } };
before(async () => { if (skip) return; db = await bancoDeTeste({ seed: true }); s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) }); });
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });

test('memes por dia: conta no horário de Brasília, desde 1º de dezembro, só o que está publicado', { skip }, async () => {
  await q("UPDATE memes SET publicado_em = '2026-11-10T12:00:00Z'");
  const ids = (await q("SELECT id FROM memes WHERE status = 'publicado' ORDER BY id LIMIT 4")).map((x) => x.id);
  await q("UPDATE memes SET publicado_em = '2026-12-11T01:30:00Z' WHERE id = ANY($1)", [ids.slice(0, 2)]); // 22h30 do dia 10 no Brasil
  await q("UPDATE memes SET publicado_em = '2026-12-11T15:00:00Z' WHERE id = ANY($1)", [ids.slice(2)]); await q("UPDATE memes SET status = 'oculto' WHERE id = $1", [ids[3]]);
  assert.equal((await s.get('/api/novidades')).json.tem.juizo3, JUIZO_DIAS === 3);
  const r = (await s.get('/api/novidades')).json; assert.deepEqual(r.dias, [{ dia: '2026-12-11', n: 1 }, { dia: '2026-12-10', n: 2 }]); assert.equal(r.conta, null); assert.ok(r.memes.length <= 3); assert.equal(typeof r.tem.redes, 'boolean');
  const d = (await s.get('/api/novidades/memes?dia=2026-12-10')).json; assert.deepEqual(d.itens.map((x) => x.id).sort(), ids.slice(0, 2).sort());
  for (const x of ['', '2026-13-01', '2026-02-30', "1' OR 1=1"]) assert.equal((await s.get('/api/novidades/memes?dia=' + encodeURIComponent(x))).status, 400, x);
});

test('conta: última visita antes de hoje e só os avisos não lidos desde então', { skip }, async () => {
  await s.get('/api/carteira', H); const [{ id }] = await q("SELECT id FROM usuarios WHERE apelido = 'ana'");
  let c = (await s.get('/api/novidades', H)).json.conta; assert.match(c.criada, /^\d{4}-\d\d-\d\d$/); assert.equal(c.ultima_visita, null, 'a visita de hoje não conta'); assert.deepEqual(c.avisos, []);
  await q("INSERT INTO eventos_xp (usuario_id, valor, motivo, ref) VALUES ($1, 5, 'visita_diaria', '2026-12-02'), ($1, 5, 'visita_diaria', '2026-12-05')", [id]); await q('DELETE FROM notificacoes WHERE usuario_id = $1', [id]);
  const nova = (texto, em, lida) => q("INSERT INTO notificacoes (usuario_id, tipo, texto, criada_em, lida_em) VALUES ($1, 'envio_aprovado', $2, $3, $4)", [id, texto, em, lida]);
  await nova('antiga', '2026-12-04T12:00:00Z', null); await nova('lida', '2026-12-07T12:00:00Z', '2026-12-07T13:00:00Z'); await nova('vale', '2026-12-08T12:00:00Z', null);
  c = (await s.get('/api/novidades', H)).json.conta; assert.equal(c.ultima_visita, '2026-12-05'); assert.deepEqual(c.avisos, [{ tipo: 'envio_aprovado', texto: 'vale' }]);
});
