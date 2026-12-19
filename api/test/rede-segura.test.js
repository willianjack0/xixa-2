// SSRF: o servidor não pode ser usado para "espiar" a rede interna pelo "colar o link da imagem".
// Formas disfarçadas de endereço interno, DNS rebinding (o IP conferido é o IP usado na conexão) e mensagem sem o status remoto.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { ipProibido, urlPermitida, criarLookupSeguro, baixarUrl, MSG_FALHA } from '../lib/rede-segura.js';

test('ipProibido: toda forma de endereço interno, inclusive IPv4 escondido em IPv6', () => {
  for (const ip of [
    '127.0.0.1', '127.255.255.254', '0.0.0.0', '10.0.0.5', '172.16.0.1', '192.168.0.9', '169.254.169.254', '100.64.0.1', '198.18.0.1', '224.0.0.1', '255.255.255.255',
    '::', '::1', '::ffff:127.0.0.1', '::ffff:7f00:1', '::ffff:a9fe:a9fe', '::ffff:0a00:0005', '::7f00:1', '::127.0.0.1',
    '64:ff9b::7f00:1', '64:ff9b::a00:5', '2002:7f00:1::', '2001:0:4136:e378:8000:63bf:3fff:fdd2', 'fd00::1', 'fc00::1', 'fe80::1', 'fec0::1', 'ff02::1',
    '', 'localhost', 'nao-e-ip', null, undefined
  ]) assert.equal(ipProibido(ip), true, String(ip));
  for (const ip of ['8.8.8.8', '1.1.1.1', '93.184.216.34', '172.15.255.255', '172.32.0.1', '2606:4700:4700::1111', '2001:4860:4860::8888']) assert.equal(ipProibido(ip), false, ip);
});

test('urlPermitida: IP interno escrito em qualquer formato no link é recusado antes de qualquer conexão', () => {
  for (const ruim of [
    'http://[::ffff:127.0.0.1]/a.png', 'http://[::ffff:7f00:1]/a.png', 'http://[::7f00:1]/a.png', 'http://[0:0:0:0:0:ffff:7f00:1]/a.png',
    'http://[64:ff9b::7f00:1]/a.png', 'http://[2002:7f00:1::]/a.png', 'http://[::ffff:a9fe:a9fe]/latest/meta-data/',
    'http://2130706433/a.png', 'http://0x7f.1/a.png', 'http://017700000001/a.png', 'http://127.1/a.png', 'http://0/a.png',
    'http://localhost./a.png', 'http://LOCALHOST/a.png', 'http://minio:9000/x', 'http://minio/x', 'http://db.internal/x', 'http://nas.lan/x',
    'http://[::1]:80/a.png', 'https://exemplo.com:9000/a.png', 'http://u:s@exemplo.com/a.png', 'gopher://exemplo.com/', 'file:///etc/passwd'
  ]) assert.equal(urlPermitida(ruim), null, ruim);
  assert.ok(urlPermitida('https://i.imgur.com/abc.png'));
  assert.ok(urlPermitida('http://8.8.8.8/a.png'));
  assert.ok(urlPermitida('https://[2606:4700:4700::1111]/a.png'));
});

const resolverFixo = (ips) => (host, op, cb) => cb(null, ips.map((address) => ({ address, family: address.includes(':') ? 6 : 4 })));
const chamar = (lookup, host, op) => new Promise((ok, err) => lookup(host, op, (e, a, f) => (e ? err(e) : ok(op && op.all ? a : { a, f }))));

test('lookupSeguro: recusa se QUALQUER endereço resolvido for interno (também na forma mapeada)', async () => {
  await assert.rejects(chamar(criarLookupSeguro(resolverFixo(['93.184.216.34', '10.0.0.5'])), 'misto.teste', { all: true }), { code: 'EDESTINO' });
  await assert.rejects(chamar(criarLookupSeguro(resolverFixo(['::ffff:7f00:1'])), 'mapeado.teste', {}), { code: 'EDESTINO' });
  await assert.rejects(chamar(criarLookupSeguro(resolverFixo([])), 'vazio.teste', {}), { code: 'EDESTINO' });
  assert.deepEqual(await chamar(criarLookupSeguro(resolverFixo(['93.184.216.34'])), 'ok.teste', {}), { a: '93.184.216.34', f: 4 });
  assert.equal((await chamar(criarLookupSeguro(resolverFixo(['93.184.216.34'])), 'ok.teste', { all: true })).length, 1);
});

test('DNS rebinding: o nome é resolvido UMA vez, na conexão, e é esse IP que é conferido e usado', async () => {
  // o domínio malicioso responde público na 1ª consulta e interno na 2ª: como não existe consulta prévia separada, a única
  // consulta é a da conexão; aqui ela devolve o interno e a conexão é recusada antes de abrir o socket
  let consultas = 0;
  const malicioso = (host, op, cb) => { consultas++; cb(null, [{ address: consultas === 1 ? '127.0.0.1' : '93.184.216.34', family: 4 }]); };
  await assert.rejects(baixarUrl('http://rebind.teste/a.png', { maxBytes: 1024, lookup: criarLookupSeguro(malicioso), timeoutMs: 3000 }), (e) => e.message === MSG_FALHA);
  assert.equal(consultas, 1, 'uma consulta só por conexão (a validação da URL não consulta o DNS)');
});

test('serviço interno de verdade não é alcançado e a mensagem não diz se ele existe', async () => {
  let acessos = 0;
  const interno = http.createServer((req, res) => { acessos++; res.writeHead(200, { 'Content-Type': 'image/png' }); res.end('segredo'); });
  await new Promise((ok) => interno.listen(0, '127.0.0.1', ok));
  const porta = interno.address().port;
  const soPorta = (u) => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x : null; } catch { return null; } }; // sem a regra de porta, para alcançar o servidor de teste
  try {
    const existe = await baixarUrl(`http://servico.teste:${porta}/`, { maxBytes: 1024, validarUrl: soPorta, lookup: criarLookupSeguro(resolverFixo(['127.0.0.1'])) }).catch((e) => e);
    const naoExiste = await baixarUrl('http://servico.teste:1/', { maxBytes: 1024, validarUrl: soPorta, lookup: criarLookupSeguro(resolverFixo(['127.0.0.1'])) }).catch((e) => e);
    assert.equal(acessos, 0, 'o servidor interno não recebeu nenhum pedido');
    assert.equal(existe.message, MSG_FALHA); assert.equal(naoExiste.message, MSG_FALHA, 'mesma mensagem com ou sem serviço no endereço');
    // e o IP escrito direto no link nem chega ao lookup
    await assert.rejects(baixarUrl(`http://[::ffff:7f00:1]:${porta}/`, { maxBytes: 1024 }), /não permitida/);
    assert.equal(acessos, 0);
  } finally { await new Promise((ok) => { interno.closeAllConnections?.(); interno.close(ok); }); }
});

test('status remoto não aparece na mensagem; tamanho e tempo continuam limitados', async () => {
  const L = http.createServer((req, res) => {
    if (req.url === '/500') { res.writeHead(500); return res.end('erro interno detalhado'); }
    if (req.url === '/grande') { res.writeHead(200, { 'Content-Length': '5000' }); return res.end(Buffer.alloc(10)); }
    if (req.url === '/lento') { res.writeHead(200); res.write('x'); return undefined; }
    res.writeHead(200, { 'Content-Type': 'image/png' }); return res.end('ok');
  });
  await new Promise((ok) => L.listen(0, '127.0.0.1', ok));
  const base = `http://127.0.0.1:${L.address().port}`;
  const opt = { maxBytes: 1024, validarUrl: (u) => new URL(u), lookup: (h, op, cb) => (op && op.all ? cb(null, [{ address: '127.0.0.1', family: 4 }]) : cb(null, '127.0.0.1', 4)) };
  try {
    await assert.rejects(baixarUrl(base + '/500', opt), (e) => e.message === MSG_FALHA && e.detalhe === 'status 500');
    await assert.rejects(baixarUrl(base + '/grande', opt), /maior que/);
    await assert.rejects(baixarUrl(base + '/lento', { ...opt, timeoutMs: 300 }), /tempo esgotado/);
    const r = await baixarUrl(base + '/ok', opt);
    assert.equal(r.buffer.toString(), 'ok'); assert.equal(r.tipo, 'image/png');
  } finally { await new Promise((ok) => { L.closeAllConnections?.(); L.close(ok); }); }
});
