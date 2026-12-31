// Erros do site: o navegador manda, a API agrupa (sem dado pessoal) e o admin vê, resolve e limpa.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { soCaminho, navegadorDe, deExtensao } from '../routes/erros.js';

const skip = semBanco();
let db, s;
const T = { headers: { Authorization: 'Bearer segredo' } };
before(async () => { if (skip) return; db = await bancoDeTeste({ seed: false }); s = await servidor(db.pool, { adminToken: 'segredo' }); });
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });

test('limpeza: só o caminho, extensão vira externo, navegador resumido (sem banco)', () => {
  assert.equal(soCaminho('https://site.local/perfil.html?u=Ana#x'), '/perfil.html');
  assert.equal(soCaminho('/common.js?v=1'), '/common.js');
  assert.equal(soCaminho('chrome-extension://abc/x.js'), 'externo');
  assert.equal(soCaminho('https://outro.com/a.js'), 'externo');
  assert.equal(soCaminho('https://naosalvo.fishlab.com.br/a.js', 'https://naosalvo.fishlab.com.br'), '/a.js');
  assert.equal(soCaminho(''), null);
  assert.equal(navegadorDe('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'), 'Safari 17 · iOS · celular');
  assert.equal(navegadorDe('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36'), 'Chrome 120 · Windows · computador');
  assert.equal(navegadorDe('Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/121.0 Mobile Safari/537.36'), 'Chrome 121 · Android · celular');
});

test('extensão do navegador: reconhecida pela primeira linha da pilha (sem banco)', () => {
  assert.equal(deExtensao("TypeError: Cannot read properties of undefined (reading 'M_ID')\n    at b (chrome-extension://abc/executors/200.js:1:761)"), true);
  assert.equal(deExtensao('b@moz-extension://abc/x.js:1:2'), true);
  assert.equal(deExtensao('b@safari-web-extension://abc/x.js:1:2'), true);
  assert.equal(deExtensao('at f (https://site.local/viewer.js:1:2)\n at g (chrome-extension://abc/x.js:1:2)'), false, 'erro no nosso código, mesmo chamado por extensão, continua valendo');
  assert.equal(deExtensao(''), false); assert.equal(deExtensao(null), false);
});

test('POST /api/erros agrupa o mesmo erro, ignora externo e o admin resolve/limpa', { skip }, async () => {
  const e = { mensagem: "TypeError: Cannot read properties of null (reading 'x')", arquivo: 'https://site.local/viewer.js?v=9', linha: 42, coluna: 7, pagina: '/index.html?u=Ana#meme', pilha: 'at f (https://site.local/viewer.js?v=9:42:7)' };
  assert.equal((await s.post('/api/erros', e)).status, 201);
  assert.equal((await s.post('/api/erros', e)).status, 201);
  assert.equal((await s.post('/api/erros', { ...e, linha: 50 })).status, 201);
  assert.equal((await s.post('/api/erros', { ...e, arquivo: 'chrome-extension://abc/c.js' })).json.ignorado, true);
  assert.equal((await s.post('/api/erros', { ...e, arquivo: '', pilha: 'at b (chrome-extension://abc/x.js:1:2)' })).json.ignorado, true);
  assert.equal((await s.post('/api/erros', { mensagem: '' })).status, 422);
  assert.equal((await s.post('/api/erros', [1])).status, 400);
  assert.equal((await s.post('/api/erros', { ...e, mensagem: 'ResizeObserver loop completed with undelivered notifications.', arquivo: '/' })).json.ignorado, true);
  // só admin lista
  assert.equal((await s.get('/api/admin/erros')).status, 401);
  const l = (await s.get('/api/admin/erros', T)).json;
  assert.equal(l.itens.length, 2); assert.equal(l.abertos, 2);
  const x = l.itens.find((i) => i.linha === 42);
  assert.equal(x.vezes, 2); assert.equal(x.arquivo, '/viewer.js'); assert.equal(x.pagina, '/index.html');
  assert.ok(!/site\.local|\?v=/.test(x.pilha), 'pilha sem domínio e query: ' + x.pilha);
  // resolver; se voltar, reabre
  assert.equal((await s.post(`/api/admin/erros/${x.id}/resolver`, {}, T)).status, 200);
  assert.equal((await s.post(`/api/admin/erros/${x.id}/resolver`, {}, T)).status, 404);
  assert.equal((await s.get('/api/admin/erros', T)).json.abertos, 1);
  await s.post('/api/erros', e);
  const y = (await s.get('/api/admin/erros', T)).json.itens.find((i) => i.id === x.id);
  assert.equal(y.resolvido_em, null); assert.equal(y.vezes, 3);
  // limpar apaga só os resolvidos
  await s.post(`/api/admin/erros/${x.id}/resolver`, {}, T);
  assert.equal((await s.post('/api/admin/erros/limpar', {}, T)).json.apagados, 1);
  assert.equal((await s.get('/api/admin/erros', T)).json.itens.length, 1);
});
