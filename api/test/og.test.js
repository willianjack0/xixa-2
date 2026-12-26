// Prévia de link por meme (GET /api/og/meme/:id): metatags do meme, escape, 404 de oculto/inexistente. Postgres descartável (pulado sem TEST_DB_NAME).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { htmlDoMeme, htmlDoPerfil, htmlDoVerbete, htmlDaAla, htmlDaPersonalidade, textoPuro, esc } from '../routes/og.js';
import { comporMoldura, criarPrevias, JANELA } from '../lib/moldura-og.js';
import { usarRedeImagem } from '../lib/baixar-imagem.js';

const skip = semBanco();
let db, s;
before(async () => { if (skip) return; db = await bancoDeTeste({ seed: true }); s = await servidor(db.pool); });
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });

test('esc: neutraliza aspas, <, > e &', () => {
  assert.equal(esc(`"><script>alert(1)</script>&'`), '&quot;&gt;&lt;script&gt;alert(1)&lt;/script&gt;&amp;&#39;');
});

test('htmlDoMeme: título, descrição, imagem do meme e redirecionamento; sem tag solta vinda do texto', () => {
  const h = htmlDoMeme({ id: 'x-1', titulo: '"><img src=x onerror=1>', ano: 2010, descricao: '<b>oi</b> '.repeat(60), youtube_id: null, imagem: 'memes/a b.jpg' }, 'https://exemplo.test');
  assert.ok(!/<img|<b>/.test(h));
  assert.match(h, /og:image" content="https:\/\/exemplo\.test\/memes\/a%20b\.jpg"/);
  assert.match(h, /http-equiv="refresh" content="0;url=https:\/\/exemplo\.test\/meme\/x-1"/);
  assert.match(h, /rel="canonical" href="https:\/\/exemplo\.test\/meme\/x-1"/); // a página do meme é o endereço oficial
  assert.match(h, /og:description" content="&lt;b&gt;oi[^"]*…"/); // cortada em ~200 caracteres, com reticências
});

test('htmlDoMeme: sem imagem usa a miniatura do YouTube; sem nada usa o avatar do site', () => {
  assert.match(htmlDoMeme({ id: 'a', titulo: 'A', ano: 2000, descricao: '', youtube_id: 'I8MC6-BuU28', imagem: null }, 'https://o.test'), /i\.ytimg\.com\/vi\/I8MC6-BuU28\//);
  assert.match(htmlDoMeme({ id: 'a', titulo: 'A', ano: 2000, descricao: '', youtube_id: null, imagem: null }, 'https://o.test'), /o\.test\/avatar-ns\.png/);
});

test('GET /api/og/meme/:id: 200 com metatags do meme e cache curto', { skip }, async () => {
  const r = await s.get('/api/og/meme/havaianas-de-pau');
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-type'), /text\/html/);
  assert.match(r.headers.get('cache-control'), /max-age=300/);
  assert.match(r.headers.get('content-security-policy'), /default-src 'none'/);
  assert.match(r.json, /og:title" content="Havaianas de Pau \(2004\)/);
  assert.match(r.json, /og:image" content="https:\/\/naosalvo\.fishlab\.com\.br\/memes\//);
  assert.match(r.json, /url=https:\/\/naosalvo\.fishlab\.com\.br\/meme\/havaianas-de-pau/);
});

test('GET /api/og/meme/:id: inexistente, id inválido, , oculto e removido dão 404', { skip }, async () => {
  assert.equal((await s.get('/api/og/meme/nao-existe')).status, 404);
  assert.equal((await s.get('/api/og/meme/ID%20RUIM')).status, 404);
  for (const st of ['oculto', 'removido']) {
    await db.pool.query('UPDATE memes SET status = $1 WHERE id = $2', [st, 'havaianas-de-pau']);
    const r = await s.get('/api/og/meme/havaianas-de-pau');
    assert.equal(r.status, 404); assert.ok(!/Havaianas/.test(String(r.json)), `não vaza o título do meme ${st}`);
  }
  await db.pool.query("UPDATE memes SET status = 'publicado' WHERE id = 'havaianas-de-pau'");
});

test('htmlDoVerbete: título da Memepédia, resumo do verbete sem marcação, imagem com medidas e vai para memepedia.html#id', () => {
  const h = htmlDoVerbete({ id: 'estou-sentindo-uma-treta', titulo: 'Estou sentindo uma treta', ano: 2015, descricao: 'desc',
    verbete: '**Origem**: vídeo do [canal](https://x.test) com *muita* treta', imagem: 'memes/treta.jpg', largura: 640, altura: 360 }, 'https://o.test');
  assert.match(h, /og:title" content="Estou sentindo uma treta \(2015\) — Memepédia · NÃO SALVO"/);
  assert.match(h, /og:description" content="Origem: vídeo do canal com muita treta"/);
  assert.match(h, /og:image" content="https:\/\/o\.test\/api\/og\/memepedia\/estou-sentindo-uma-treta\/imagem\.jpg\?v=[0-9a-f]{10}"/);
  assert.match(h, /og:image:width" content="1200"/); assert.match(h, /og:image:height" content="630"/);
  assert.match(h, /og:url" content="https:\/\/o\.test\/memepedia\/estou-sentindo-uma-treta"/);
  assert.match(h, /http-equiv="refresh" content="0;url=https:\/\/o\.test\/memepedia\.html#estou-sentindo-uma-treta"/);
  assert.match(htmlDoVerbete({ id: 'a', titulo: 'A', descricao: 'Só a descrição' }, 'https://o.test'), /og:description" content="Só a descrição"/);
  assert.match(htmlDoVerbete({ id: 'a', titulo: 'A' }, 'https://o.test'), /og:image" content="https:\/\/o\.test\/og\/memepedia-verbete\.jpg"/);
  assert.match(htmlDoVerbete({ id: 'a', titulo: 'Treta', ano: 2009 }, 'https://o.test'), /og:description" content="Treta, meme de 2009: de onde veio, por que viralizou/);
});

test('selo de cuidado: a prévia nunca mostra a imagem do meme (nem a miniatura do vídeo)', () => {
  const m = { id: 'a', titulo: 'A', ano: 2000, cuidado_tipo: 'luto', imagem: 'memes/x.jpg', youtube_id: 'I8MC6-BuU28' };
  for (const h of [htmlDoMeme(m, 'https://o.test'), htmlDoVerbete(m, 'https://o.test')]) {
    assert.ok(!/memes\/x\.jpg|ytimg|imagem\.jpg/.test(h));
  }
});

test('textoPuro: tira negrito, itálico, links e marcadores de lista', () => {
  assert.equal(textoPuro('**a** *b* _c_ [d](https://e.test)\n- f'), 'a b c d\nf');
});

test('GET /api/og/memepedia/:id: título, 1º texto aprovado do verbete e imagem; 404 para inexistente e oculto', { skip }, async () => {
  await db.pool.query(`INSERT INTO memepedia_edicoes (meme_id, campo, texto, autor, status, revisado_em)
    VALUES ('havaianas-de-pau', 'curiosidades', 'Curiosidade que vem depois da origem.', 'x', 'aprovado', now()),
           ('havaianas-de-pau', 'origem', '**Origem** do verbete de teste, com [link](https://x.test).', 'x', 'aprovado', now() - interval '1 day'),
           ('havaianas-de-pau', 'origem', 'Texto pendente nunca aparece na prévia.', 'x', 'pendente', null)`);
  const r = await s.get('/api/og/memepedia/havaianas-de-pau');
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-type'), /text\/html/);
  assert.match(r.json, /og:title" content="Havaianas de Pau \(2004\) — Memepédia/);
  assert.match(r.json, /og:description" content="Origem do verbete de teste, com link\."/);
  assert.match(r.json, /og:image" content="https:\/\/naosalvo\.fishlab\.com\.br\/api\/og\/memepedia\/havaianas-de-pau\/imagem\.jpg\?v=/);
  assert.match(r.json, /url=https:\/\/naosalvo\.fishlab\.com\.br\/memepedia\.html#havaianas-de-pau/);
  assert.equal((await s.get('/api/og/memepedia/nao-existe')).status, 404);
  assert.equal((await s.get('/api/og/memepedia/ID%20RUIM')).status, 404);
  await db.pool.query("UPDATE memes SET status = 'oculto' WHERE id = 'havaianas-de-pau'");
  assert.equal((await s.get('/api/og/memepedia/havaianas-de-pau')).status, 404);
  await db.pool.query("UPDATE memes SET status = 'publicado' WHERE id = 'havaianas-de-pau'");
  await db.pool.query("DELETE FROM memepedia_edicoes WHERE autor = 'x' AND meme_id = 'havaianas-de-pau'");
});

test('htmlDoPerfil: apelido, patente, figurinhas, conquistas e meme favorito; escapado e leva para o perfil', () => {
  const h = htmlDoPerfil({ apelido: 'Ana', patente: 'Banda larga', figurinhas: 12, total: 120, conquistas: 1, meme: '"><b>Meme</b>' }, 'https://o.test');
  assert.ok(!/<b>/.test(h));
  assert.match(h, /og:title" content="Ana no NÃO SALVO"/);
  assert.match(h, /Patente Banda larga · 12 de 120 figurinhas · 1 conquista · meme favorito: &quot;&gt;&lt;b&gt;Meme/);
  assert.match(h, /og:image" content="https:\/\/o\.test\/og\/perfil\.jpg"/);
  assert.match(h, /http-equiv="refresh" content="0;url=https:\/\/o\.test\/perfil\.html\?u=Ana"/);
});

test('GET /api/og/perfil/:apelido: 200 com o resumo do perfil e sem diferenciar maiúsculas', { skip }, async () => {
  const { rows: [u] } = await db.pool.query("INSERT INTO usuarios (apelido) VALUES ('Perfil_OG') RETURNING id");
  const [c] = (await db.pool.query('SELECT id FROM cartas LIMIT 1')).rows;
  await db.pool.query('INSERT INTO inventario_cartas (usuario_id, carta_id, quantidade) VALUES ($1,$2,2)', [u.id, c.id]);
  const r = await s.get('/api/og/perfil/perfil_og');
  assert.equal(r.status, 200);
  const h = r.json;
  assert.match(String(h), /Perfil_OG no NÃO SALVO/);
  assert.match(String(h), /1 de \d+ figurinhas · 0 conquistas/);
});

test('GET /api/og/perfil/:apelido: inexistente e inválido dão 404', { skip }, async () => {
  assert.equal((await s.get('/api/og/perfil/ninguem_aqui_123')).status, 404);
  assert.equal((await s.get('/api/og/perfil/a%20b%3Cx')).status, 404);
});

test('htmlDaAla: título, contagem, arte da bandeira, link /lgbt e quem abre entra na ala', () => {
  const h = htmlDaAla(12, 'https://o.test');
  assert.match(h, /og:title" content="LGBTQIAPN\+ — NÃO SALVO"/);
  assert.match(h, /og:description" content="12 memes da cultura LGBTQIAPN\+/);
  assert.match(h, /og:image" content="https:\/\/o\.test\/og\/lgbt\.jpg"/);
  assert.match(h, /og:url" content="https:\/\/o\.test\/lgbt"/);
  assert.match(h, /http-equiv="refresh" content="0;url=https:\/\/o\.test\/index\.html\?ala=lgbt"/);
  assert.match(htmlDaAla(0, 'https://o.test'), /og:description" content="Os memes da cultura/);
  assert.match(htmlDaAla(1, 'https://o.test'), /"1 meme da cultura/);
});

test('GET /api/og/ala/lgbt: 200 com a prévia da ala e a contagem do banco', { skip }, async () => {
  const r = await s.get('/api/og/ala/lgbt');
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-security-policy'), /default-src 'none'/);
  assert.match(r.json, /og:title" content="LGBTQIAPN\+ — NÃO SALVO"/);
  assert.match(r.json, /og:description" content="(\d+ memes?|Os memes) da cultura LGBTQIAPN\+/);
  assert.match(r.json, /url=https:\/\/naosalvo\.fishlab\.com\.br\/index\.html\?ala=lgbt/);
});

// ---------- imagem do verbete na moldura (issue #330) ----------
const cor = (w, h, background) => sharp({ create: { width: w, height: h, channels: 3, background } }).png().toBuffer();
const pixel = async (jpg, x, y) => [...await sharp(jpg).extract({ left: x, top: y, width: 1, height: 1 }).raw().toBuffer()];
const perto = (a, b) => a.every((v, i) => Math.abs(v - b[i]) <= 12);
const MEIO = [JANELA.x + JANELA.largura / 2, JANELA.y + JANELA.altura / 2], FUNDO = [0x0b, 0x2a, 0x3a];

test('moldura: 1200x630 em JPEG abaixo de 300 KB, imagem inteira no centro e a sobra na cor da janela', async () => {
  // [medidas, ponto que é sobra]: paisagem sobra em cima, retrato sobra do lado; a quadrada quase enche a janela
  for (const [w, h, sobra] of [[1600, 800, [MEIO[0], JANELA.y + 40]], [400, 1200, [JANELA.x + 40, MEIO[1]]], [300, 300, null]]) {
    const jpg = await comporMoldura(await cor(w, h, '#e01020'));
    const m = await sharp(jpg).metadata();
    assert.deepEqual([m.format, m.width, m.height], ['jpeg', 1200, 630]); assert.ok(jpg.length < 300_000, `${jpg.length} bytes`);
    assert.ok(perto(await pixel(jpg, ...MEIO), [0xe0, 0x10, 0x20]), `${w}x${h}: a imagem aparece no centro`);
    if (sobra) assert.ok(perto(await pixel(jpg, ...sobra), FUNDO), `${w}x${h}: sobra na cor da janela`);
  }
});

test('moldura: tira a tarja preta da miniatura do YouTube, e cena toda escura não quebra', async () => {
  const mini = await sharp(await cor(480, 360, '#000')).composite([{ input: await cor(480, 270, '#20c040'), left: 0, top: 45 }]).jpeg().toBuffer();
  const y = JANELA.y + Math.round((JANELA.altura - JANELA.largura * 270 / 480) / 2) - 25; // logo acima do vídeo: com a tarja, seria preto
  assert.ok(perto(await pixel(await comporMoldura(mini, { tarjas: true }), MEIO[0], y), FUNDO));
  assert.ok(perto(await pixel(await comporMoldura(mini), MEIO[0], y), [0, 0, 0]), 'sem a opção, fica como veio');
  assert.equal((await sharp(await comporMoldura(await cor(480, 360, '#000'), { tarjas: true })).metadata()).width, 1200);
});

test('prévias: um trabalho só por imagem, guarda as últimas e falha não fica guardada', async () => {
  let n = 0, quebra = false; const img = await cor(50, 50, '#fff');
  const p = criarPrevias({ max: 2, baixar: async () => { n++; if (quebra) throw new Error('fora do ar'); return img; } });
  const [a, b] = await Promise.all([p.pegar('a'), p.pegar('a')]);
  assert.equal(a, b); assert.equal(n, 1);
  await p.pegar('b'); await p.pegar('a'); await p.pegar('c');
  assert.deepEqual(['a', 'b', 'c'].map(p.tem), [true, false, true], 'sai a menos usada');
  quebra = true; await assert.rejects(p.pegar('d')); assert.equal(p.tem('d'), false);
  quebra = false; await p.pegar('d'); assert.equal(p.tem('d'), true);
});

test('htmlDaPersonalidade: foto na moldura; sem foto, a arte pronta', () => {
  const p = { id: 'dilma', nome: 'Dilma', memes: [], foto: 'midias/dilma.webp' };
  assert.match(htmlDaPersonalidade(p, '', 'https://o.test'), /og:image" content="https:\/\/o\.test\/api\/og\/memepedia\/dilma\/imagem\.jpg\?v=/);
  assert.match(htmlDaPersonalidade({ ...p, foto: null }, '', 'https://o.test'), /og:image" content="https:\/\/o\.test\/og\/memepedia-verbete\.jpg"/);
});

test('GET /api/og/memepedia/:id/imagem.jpg: JPEG na moldura, reserva quando falha, selo de cuidado e 404', { skip }, async () => {
  const http = await import('node:http');
  const img = await cor(300, 200, '#e01020'); let falhar = false;
  const site = http.createServer((q, r) => { if (falhar) { r.writeHead(500); return r.end(); } r.writeHead(200, { 'Content-Type': 'image/png' }); r.end(img); });
  await new Promise((ok) => site.listen(0, '127.0.0.1', ok));
  const origemSite = `http://127.0.0.1:${site.address().port}`;
  usarRedeImagem({ lookup: (h, o, cb) => cb(null, o?.all ? [{ address: '127.0.0.1', family: 4 }] : '127.0.0.1', 4), validarUrl: (u) => new URL(u) });
  const subir = () => servidor(db.pool, { auth: { origemSite } }), URL_IMG = '/api/og/memepedia/havaianas-de-pau/imagem.jpg';
  let a = await subir();
  try {
    const r = await fetch(a.base + URL_IMG);
    assert.equal(r.status, 200); assert.equal(r.headers.get('content-type'), 'image/jpeg'); assert.match(r.headers.get('cache-control'), /max-age=86400/);
    assert.ok(perto(await pixel(Buffer.from(await r.arrayBuffer()), ...MEIO), [0xe0, 0x10, 0x20]));
    // selo de cuidado posto depois: nem a imagem já pronta aparece
    await db.pool.query("UPDATE memes SET cuidado_tipo = 'suicidio' WHERE id = 'havaianas-de-pau'");
    const c = await a.get(URL_IMG); assert.equal(c.status, 302); assert.equal(c.headers.get('location'), origemSite + '/og/memepedia-verbete.jpg');
    await db.pool.query("UPDATE memes SET cuidado_tipo = NULL, status = 'oculto' WHERE id = 'havaianas-de-pau'");
    assert.equal((await a.get(URL_IMG)).status, 404);
    await db.pool.query("UPDATE memes SET status = 'publicado' WHERE id = 'havaianas-de-pau'");
    for (const id of ['nao-existe', 'ID%20RUIM']) assert.equal((await a.get(`/api/og/memepedia/${id}/imagem.jpg`)).status, 404);
    await a.fechar(); a = await subir(); falhar = true; // sem a imagem guardada e com o site fora do ar
    const f = await a.get(URL_IMG); assert.equal(f.status, 302); assert.match(f.headers.get('location'), /\/memes\/havaianas-de-pau\.jpg$/);
  } finally {
    await db.pool.query("UPDATE memes SET cuidado_tipo = NULL, status = 'publicado' WHERE id = 'havaianas-de-pau'");
    usarRedeImagem(); await a.fechar(); await new Promise((ok) => site.close(ok));
  }
});
