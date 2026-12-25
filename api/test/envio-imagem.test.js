// Envio de meme por IMAGEM: arquivo (convertido pelo navegador) ou link (baixado pelo servidor, sem endereços internos),
// otimizado e guardado no S3 (servidor HTTP falso); aprovado vira meme do tipo foto com a mídia e a fonte.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import sharp from 'sharp';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';
import { usarRedeImagem, baixarImagem } from '../lib/baixar-imagem.js';
import { criarLookupSeguro, urlPermitida } from '../lib/rede-segura.js';

const skip = semBanco();
let db, s, falso;
const q = async (sql, v = []) => (await db.pool.query(sql, v)).rows;
const como = (u) => ({ headers: { 'X-Test-User': u } });
const POST = (c, corpo, u) => s.post(c, corpo, como(u));
const png = (w = 300, h = 200) => sharp({ create: { width: w, height: h, channels: 3, background: '#3366cc' } }).png().toBuffer();

before(async () => {
  if (skip) return;
  falso = http.createServer((req, res) => { req.resume(); req.on('end', () => { res.writeHead(200); res.end(); }); });
  await new Promise((ok) => falso.listen(0, '127.0.0.1', ok));
  Object.assign(process.env, { S3_ENDPOINT: `http://127.0.0.1:${falso.address().port}`, S3_BUCKET: 'naosalvo', S3_REGION: 'eu-south', S3_ACCESS_KEY: 'A', S3_SECRET_KEY: 'B' });
  db = await bancoDeTeste({ seed: true });
  s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) });
});
after(async () => {
  if (skip) return;
  for (const k of ['S3_ENDPOINT', 'S3_BUCKET', 'S3_REGION', 'S3_ACCESS_KEY', 'S3_SECRET_KEY']) delete process.env[k];
  await s.fechar(); await db.fechar(); await new Promise((ok) => { falso.closeAllConnections?.(); falso.close(ok); });
});
async function pessoa(apelido, { xp = 0, papel = 'usuario' } = {}) {
  await s.get('/api/eu', como(apelido));
  const id = Number((await q('SELECT id FROM usuarios WHERE apelido = $1', [apelido]))[0].id);
  if (xp) { await q("INSERT INTO eventos_xp (usuario_id, valor, motivo, ref) VALUES ($1,$2,'teste',$3)", [id, xp, 'seed:' + apelido]); await q('UPDATE usuarios SET xp = xp + $2 WHERE id = $1', [id, xp]); }
  if (papel !== 'usuario') await q('UPDATE usuarios SET papel = $2 WHERE id = $1', [id, papel]);
  return id;
}
const subir = async (buf, u, tipo = 'image/png') => {
  const r = await fetch(`${s.base}/api/envios/imagem`, { method: 'POST', headers: { ...como(u).headers, 'Content-Type': tipo }, body: buf });
  return { status: r.status, json: await r.json().catch(() => ({})) };
};

test('imagem do envio: precisa de Banda larga; arquivo vira midias/envio-*.webp; tipo errado 415', { skip }, async () => {
  await pessoa('img_novato'); await pessoa('img_autor', { xp: 200 });
  assert.equal((await subir(await png(), 'img_novato')).status, 403);
  const r = await subir(await png(), 'img_autor');
  assert.equal(r.status, 201); assert.match(r.json.caminho, /^midias\/envio-[a-f0-9]{12}\.webp$/);
  assert.equal((await subir(Buffer.from('oi'), 'img_autor', 'text/plain')).status, 415);
});

test('envio por imagem: valida, entra na fila com a fonte e, aprovado, vira foto com a mídia e o crédito', { skip }, async () => {
  await pessoa('img_autor2', { xp: 200 }); await pessoa('img_mod1', { papel: 'moderador' }); await pessoa('img_mod2', { papel: 'moderador' });
  const up = await subir(await png(), 'img_autor2');
  const ruim = await POST('/api/envios', { tipo: 'imagem', titulo: 'Sem imagem', ano: 2010 }, 'img_autor2');
  assert.equal(ruim.status, 422); assert.ok(ruim.json.campos.imagem);
  const e = await POST('/api/envios', { tipo: 'imagem', imagem: up.json.caminho, titulo: 'Meme de imagem', ano: 2010, data: '2010-05-04', categorias: ['Zoeira'],
    descricao: 'contexto', credito_por: 'Fulano', credito_url: 'https://exemplo.com/fonte', cuidado_tipo: '' }, 'img_autor2');
  assert.equal(e.status, 201); assert.equal(e.json.envio.tipo, 'imagem'); assert.equal(e.json.envio.credito_por, 'Fulano');
  const fila = (await s.get('/api/mod/fila', como('img_mod1'))).json.itens.find((x) => x.id === e.json.envio.id);
  assert.equal(fila.tipo, 'imagem'); assert.equal(fila.imagem, up.json.caminho);
  await POST(`/api/mod/fila/${e.json.envio.id}/voto`, { voto: 'aprovado' }, 'img_mod1');
  const fim = await POST(`/api/mod/fila/${e.json.envio.id}/voto`, { voto: 'aprovado' }, 'img_mod2');
  assert.equal(fim.json.decidido, 'aprovado');
  const [m] = await q('SELECT tipo, categoria, youtube_id, video_url FROM memes WHERE id = $1', [fim.json.meme_id]);
  assert.deepEqual(m, { tipo: 'foto', categoria: 'Zoeira', youtube_id: null, video_url: null });
  const [md] = await q('SELECT tipo, caminho, credito_por, credito_url FROM midias WHERE meme_id = $1', [fim.json.meme_id]);
  assert.deepEqual(md, { tipo: 'imagem', caminho: up.json.caminho, credito_por: 'Fulano', credito_url: 'https://exemplo.com/fonte' });
});

test('baixar imagem por link: bloqueia endereço interno e redirecionamento para dentro; converte GIF em imagem estática', async () => {
  const gif = await sharp({ create: { width: 40, height: 30, channels: 3, background: '#ff0000' } }).gif().toBuffer();
  // "fora.teste" é um site de fora (servidor local de teste); "interno.teste" resolve para a rede interna. O DNS falso passa pelo
  // lookup seguro de verdade: o endereço é conferido na hora da conexão.
  const L = http.createServer((req, res) => {
    if (req.url === '/redir') { res.writeHead(302, { Location: 'http://interno.teste/x.png' }); return res.end(); }
    if (req.url === '/redir-ip') { res.writeHead(302, { Location: 'http://[::ffff:7f00:1]/x.png' }); return res.end(); }
    if (req.url === '/texto') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end('oi'); }
    if (req.url === '/503') { res.writeHead(503); return res.end(); }
    res.writeHead(200, { 'Content-Type': 'image/gif' }); return res.end(gif);
  });
  await new Promise((ok) => L.listen(0, '127.0.0.1', ok));
  const porta = L.address().port;
  const dnsFalso = (h, op, cb) => cb(null, [{ address: h === 'interno.teste' ? '10.0.0.5' : '93.184.216.34', family: 4 }]);
  const seguro = criarLookupSeguro(dnsFalso);
  usarRedeImagem({
    lookup: (h, op, cb) => (h === 'fora.teste' ? (op && op.all ? cb(null, [{ address: '127.0.0.1', family: 4 }]) : cb(null, '127.0.0.1', 4)) : seguro(h, op, cb)),
    validarUrl: (u) => { const x = urlPermitida(String(u).replace(':' + porta, '')); if (x && x.hostname === 'fora.teste') x.port = String(porta); return x; }
  });
  try {
    await assert.rejects(baixarImagem('http://127.0.0.1/a.png'), /não é aceito/);
    await assert.rejects(baixarImagem('http://[::ffff:7f00:1]/a.png'), /não é aceito/, 'IPv4 escondido em IPv6');
    await assert.rejects(baixarImagem('http://interno.teste/a.png'), (e) => e.message === 'não consegui baixar a imagem desse link', 'nome que resolve para dentro: recusado na conexão, sem dizer por quê');
    await assert.rejects(baixarImagem('http://fora.teste/redir'), /não consegui baixar/);
    await assert.rejects(baixarImagem('http://fora.teste/redir-ip'), /não é aceito/);
    await assert.rejects(baixarImagem('http://fora.teste/texto'), /não é de uma imagem/);
    await assert.rejects(baixarImagem('http://fora.teste/503'), (e) => /não consegui baixar/.test(e.message) && !/503/.test(e.message), 'sem o status remoto');
    await assert.rejects(baixarImagem('file:///etc/passwd'), /http/);
    const buf = await baixarImagem('http://fora.teste/a.gif');
    assert.equal((await sharp(buf).metadata()).format, 'png');
  } finally {
    usarRedeImagem();
    await new Promise((ok) => { L.closeAllConnections?.(); L.close(ok); });
  }
});

test('vídeo do X com miniatura (opcional): vai na fila, vira a imagem do meme, cai se o link muda e é ignorada nas outras redes', { skip }, async () => {
  await pessoa('mini_autor', { xp: 200 }); await pessoa('mini_mod1', { papel: 'moderador' }); await pessoa('mini_mod2', { papel: 'moderador' });
  const { json: { caminho } } = await subir(await png(), 'mini_autor'), X = (n) => 'https://x.com/fulano/status/77700000000' + n;
  const env = (titulo, url, extra) => POST('/api/envios', { titulo, url, ano: 2020, ...extra }, 'mini_autor'), com = { imagem: caminho, imagem_largura: 300, imagem_altura: 200 };
  const ruim = await env('Caminho inventado', X(1), { imagem: 'midias/outra.webp' }); assert.equal(ruim.status, 422); assert.deepEqual(Object.keys(ruim.json.campos), ['imagem']);
  const a = await env('Cachorro surfista xis', X(1), com), b = await env('Vovó no patinete', X(2), com), c = await env('Papagaio cantor de ópera', X(3)), d = await env('Torta voadora lenta', 'https://youtu.be/MINIMINI001', com);
  for (const r of [a, b, c, d]) assert.equal(r.status, 201, JSON.stringify(r.json));
  assert.equal(a.json.envio.tipo, 'video'); assert.equal(a.json.envio.imagem, caminho); assert.equal(c.json.envio.imagem, null); assert.equal(d.json.envio.imagem, null, 'YouTube já tem capa');
  const naFila = async (r) => (await s.get('/api/mod/fila', como('mini_mod1'))).json.itens.find((x) => x.id === r.json.envio.id);
  const muda = async (r, corpo) => assert.equal((await s.patch(`/api/mod/fila/${r.json.envio.id}`, corpo, como('mini_mod1'))).status, 200);
  await muda(a, { ano: 2021 }); assert.equal((await naFila(a)).imagem, caminho, 'mexer em outro campo mantém');
  await muda(b, { url: X(4) }); assert.equal((await naFila(b)).imagem, null, 'outro vídeo: a miniatura cai');
  const midias = async (r) => { await POST(`/api/mod/fila/${r.json.envio.id}/voto`, { voto: 'aprovado' }, 'mini_mod1'); const f = await POST(`/api/mod/fila/${r.json.envio.id}/voto`, { voto: 'aprovado' }, 'mini_mod2');
    assert.equal(f.json.decidido, 'aprovado', JSON.stringify(f.json)); return [(await q('SELECT tipo FROM memes WHERE id = $1', [f.json.meme_id]))[0].tipo, await q('SELECT tipo, caminho, largura, altura FROM midias WHERE meme_id = $1', [f.json.meme_id])]; };
  assert.deepEqual(await midias(a), ['video', [{ tipo: 'imagem', caminho, largura: 300, altura: 200 }]]);
  assert.deepEqual(await midias(c), ['video', []]);
});
