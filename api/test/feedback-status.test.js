// Feedback: quem manda logado fica ligado à mensagem; o admin muda a situação e a pessoa é avisada no sininho
// quando a ideia é aceita ("vai ser feito", "em andamento") e quando entra no site ("implementado"), uma vez cada.
// Sem banco real (pool falso).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { servidor } from './helpers.js';

function pool(fb = {}) {
  const st = { fb: { id: 7, status: 'novo', msg: 'Ter uma seção no rodapé para mandar feedback, com um texto bem comprido para cortar no aviso', pagina: '/perfil.html', usuario_id: 42, avisado_status: null, ...fb }, notifs: [], inserts: [], updates: [], audit: [] };
  st.query = async (sql, v = []) => {
    if (/SELECT papel FROM usuarios/.test(sql)) return { rows: [{ papel: 'admin' }], rowCount: 1 };
    if (/INSERT INTO feedback/.test(sql)) { st.inserts.push(v); return { rows: [], rowCount: 1 }; }
    if (/SELECT id, status, msg, pagina, usuario_id, avisado_status FROM feedback/.test(sql)) return { rows: Number(v[0]) === st.fb.id ? [{ ...st.fb }] : [], rowCount: 1 };
    if (/UPDATE feedback SET status/.test(sql)) { st.updates.push(v); st.fb.status = v[1]; return { rows: [], rowCount: 1 }; }
    if (/UPDATE feedback SET avisado_status/.test(sql)) { st.fb.avisado_status = v[1]; return { rows: [], rowCount: 1 }; }
    if (/INSERT INTO notificacoes/.test(sql)) { st.notifs.push(v); return { rows: [], rowCount: 1 }; }
    if (/INSERT INTO log_auditoria/.test(sql)) { st.audit.push(v); return { rows: [], rowCount: 1 }; }
    return { rows: [], rowCount: 0 };
  };
  return st;
}
const logado = (id) => async (req) => (req.headers['x-test-user'] ? { id, apelido: 'x', banido: false, via: 'stub' } : null);
const H = { 'X-Test-User': '1' };

test('feedback de quem está logado guarda o usuario_id; sem login continua anônimo', async () => {
  const p = pool(); const s = await servidor(p, { autenticar: logado(42) });
  assert.equal((await s.post('/api/feedback', { tipo: 'ideia', msg: 'Uma ideia boa' }, { headers: H })).status, 201);
  assert.equal((await s.post('/api/feedback', { tipo: 'bug', msg: 'Um bug feio' })).status, 201);
  assert.equal(p.inserts[0][4], 42); assert.equal(p.inserts[1][4], null);
  await s.fechar();
});

test('admin muda a situação: avisa em "vai ser feito" e em "implementado", uma vez cada; pausado e recusado não avisam', async () => {
  const p = pool(); const s = await servidor(p, { autenticar: logado(1) });
  const mudar = async (status) => (await s.post('/api/admin/feedback/7', { status }, { headers: H })).json;
  assert.deepEqual(await mudar('em_analise'), { ok: true, status: 'em_analise', avisado: false });
  assert.equal(p.notifs.length, 0);
  assert.equal((await mudar('planejado')).avisado, true);
  assert.equal(p.notifs.length, 1);
  assert.equal(p.notifs[0][0], 42); assert.equal(p.notifs[0][1], 'feedback_aceito');
  assert.match(p.notifs[0][2], /^Seu feedback foi aceito e vai entrar no site: “Ter uma seção/); assert.ok(p.notifs[0][2].length <= 200);
  assert.equal(p.notifs[0][3], '/perfil.html');
  assert.equal((await mudar('pausado')).avisado, false);
  assert.equal((await mudar('em_andamento')).avisado, false, 'já foi avisada que foi aceito');
  assert.equal((await mudar('implementado')).avisado, true);
  assert.equal(p.notifs.at(-1)[1], 'feedback_implementado');
  assert.equal((await mudar('recusado')).avisado, false);
  assert.equal(p.notifs.length, 2);
  assert.ok(p.audit.some((a) => a[1] === 'feedback.status'));
  assert.equal(p.updates[0][2], 1, 'guarda quem mudou');
  await s.fechar();
});

test('situação inválida dá 422; feedback que não existe dá 404; sem login não recebe aviso', async () => {
  const p = pool({ usuario_id: null }); const s = await servidor(p, { autenticar: logado(1) });
  assert.equal((await s.post('/api/admin/feedback/7', { status: 'aprovadissimo' }, { headers: H })).status, 422);
  assert.equal((await s.post('/api/admin/feedback/99', { status: 'planejado' }, { headers: H })).status, 404);
  assert.equal((await s.post('/api/admin/feedback/7', { status: 'implementado' }, { headers: H })).json.avisado, false);
  assert.equal(p.notifs.length, 0);
  await s.fechar();
});
