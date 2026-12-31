// Recusa com motivo pronto e o aviso para quem manda de novo o que já foi recusado (mesmo link em outro formato, mesma imagem).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import sharp from 'sharp';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';
import { MOTIVOS_RECUSA, motivoDaRecusa, impressaoDaImagem, diferenca, igual, parecida, completarImpressoes, mesmoPrint } from '../lib/recusas.js';

const skip = semBanco(); let db, s, falso;
const q = async (sql, v = []) => (await db.pool.query(sql, v)).rows, como = (u) => ({ headers: { 'X-Test-User': u } }), POST = (c, corpo, u) => s.post(c, corpo, como(u));
// imagens de teste: um desenho com formas e um texto; "outra" é outro desenho
const desenho = (a, tx = '') => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="600" height="600" fill="#ddd"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<circle cx="${(i * 97 * a) % 600}" cy="${(i * 173 * a + 50) % 600}" r="${40 + i * 11}" fill="hsl(${i * 47 * a},70%,${25 + i * 8}%)"/>`).join('')}<rect x="60" y="480" width="${tx ? 400 : 0}" height="70" fill="#000"/></svg>`);
const png = (a, tx) => sharp(desenho(a, tx)).png().toBuffer();
const S3 = { S3_BUCKET: 'naosalvo', S3_REGION: 'eu', S3_ACCESS_KEY: 'A', S3_SECRET_KEY: 'B' };
before(async () => { if (skip) return;
  falso = http.createServer((req, res) => { req.resume(); req.on('end', () => { res.writeHead(200); res.end(); }); }); await new Promise((ok) => falso.listen(0, '127.0.0.1', ok));
  Object.assign(process.env, S3, { S3_ENDPOINT: `http://127.0.0.1:${falso.address().port}` });
  db = await bancoDeTeste({ seed: true }); s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) });
  for (const [a, papel, xp] of [['r_ana', 'usuario', 200], ['r_bia', 'usuario', 200], ['r_caio', 'usuario', 200], ['r_m1', 'moderador', 0], ['r_m2', 'moderador', 0], ['r_adm', 'admin', 0]]) { await s.get('/api/eu', como(a)); await q('UPDATE usuarios SET papel = $2, xp = xp + $3 WHERE apelido = $1', [a, papel, xp]); if (xp) await q("INSERT INTO eventos_xp (usuario_id, valor, motivo, ref) SELECT id, $2, 'teste', 'seed:' || apelido FROM usuarios WHERE apelido = $1", [a, xp]); } });
after(async () => { if (skip) return; for (const k of [...Object.keys(S3), 'S3_ENDPOINT']) delete process.env[k]; await s.fechar(); await db.fechar(); await new Promise((ok) => { falso.closeAllConnections?.(); falso.close(ok); }); });
const enviar = (url, u, o = {}) => POST('/api/envios', { url, titulo: 'Recusado ' + url.slice(-12), ano: 2020, categoria: 'Zoeira', ...o }, u);
const recusar = async (id, tipo, motivo) => { let r; for (const m of ['r_m1', 'r_m2']) { r = await POST(`/api/mod/fila/${id}/voto`, { voto: 'rejeitado', ...(tipo ? { motivo_tipo: tipo } : {}), ...(motivo ? { motivo } : {}) }, m); assert.equal(r.status, 200, JSON.stringify(r.json)); } assert.equal(r.json.decidido, 'rejeitado'); };
const subir = async (buf, u) => { const r = await fetch(`${s.base}/api/envios/imagem`, { method: 'POST', headers: { ...como(u).headers, 'Content-Type': 'image/png' }, body: buf }); return r.json(); };

test('motivos: 12, os mesmos no painel; "outro" pede texto; o texto pronto junta com o detalhe', () => {
  assert.equal(MOTIVOS_RECUSA.length, 12); const painel = fs.readFileSync(new URL('../../seppzone/admin.js', import.meta.url), 'utf8'), bloco = painel.slice(painel.indexOf('const RECUSA_MOTIVOS'), painel.indexOf('// fim dos motivos'));
  const doPainel = [...bloco.matchAll(/\["([a-z-]+)", "([^"]+)", (true|false),/g)].map((m) => [m[1], m[2], m[3] === 'true']);
  assert.deepEqual(doPainel, MOTIVOS_RECUSA.map(([i, t, x]) => [i, t || 'Outro motivo', x]));
  assert.ok(motivoDaRecusa('outro', null).erro); assert.ok(motivoDaRecusa('inventado', 'oi').erro); assert.deepEqual(motivoDaRecusa('nao-brasileiro', 'É argentino.'), { tipo: 'nao-brasileiro', motivo: 'Não é brasileiro. É argentino.' }); assert.deepEqual(motivoDaRecusa(null, 'texto'), { tipo: null, motivo: 'texto' });
});

test('impressão: mesma imagem menor e recomprimida fica igual; outro desenho fica longe; imagem lisa não se compara', async () => {
  const a = await png(1), h = await impressaoDaImagem(a), menor = await impressaoDaImagem(await sharp(a).resize(320).jpeg({ quality: 60 }).toBuffer());
  assert.equal(h.length, 1024); assert.ok(igual(diferenca(h, menor)), 'recomprimida: ' + JSON.stringify(diferenca(h, menor))); assert.ok(!parecida(diferenca(h, await impressaoDaImagem(await png(2)))));
  assert.ok(!igual(diferenca(h, await impressaoDaImagem(await png(1, 'faixa')))), 'com outra legenda não é a mesma');
  assert.equal(await impressaoDaImagem(await sharp({ create: { width: 50, height: 50, channels: 3, background: '#36c' } }).png().toBuffer()), null);
});

test('link: motivo definitivo trava (até em outro formato do link), os outros só avisam e a moderação vê; admin não é travado', { skip }, async () => {
  let r = await enviar('https://www.youtube.com/watch?v=rejeitado01&t=30s', 'r_ana'); assert.equal(r.status, 201); await recusar(r.json.envio.id, 'nao-brasileiro');
  assert.equal((await s.get('/api/envios/meus', como('r_ana'))).json.itens[0].motivo, 'Não é brasileiro');
  r = await POST('/api/envios/conferir', { url: 'https://youtu.be/rejeitado01' }, 'r_bia'); assert.deepEqual([r.json.recusado.motivo, r.json.recusado.trava, r.json.recusado.meu], ['Não é brasileiro', true, false]); assert.ok(!('usuario_id' in r.json.recusado), 'não diz de quem era');
  r = await enviar('https://youtu.be/rejeitado01', 'r_bia'); assert.equal(r.status, 409); assert.match(r.json.erro, /não entrou: Não é brasileiro/); assert.equal((await enviar('https://youtu.be/rejeitado01', 'r_ana')).json.recusado.meu, true);
  assert.equal((await enviar('https://youtu.be/rejeitado01', 'r_adm')).status, 201);
  // redes: o endereço muda, o post é o mesmo
  for (const [i, [a, b]] of [['https://twitter.com/fulano/status/1234567890123', 'https://x.com/outro/status/1234567890123?s=20'], ['https://www.instagram.com/fulano/reel/AbC_dEf-123/', 'https://www.instagram.com/p/AbC_dEf-123/']].entries()) {
    r = await enviar(a, 'r_ana'); assert.equal(r.status, 201, JSON.stringify(r.json)); await recusar(r.json.envio.id, i ? 'pouco-conhecido' : 'autopromocao');
    r = await enviar(b, 'r_bia'); assert.equal(r.status, i ? 201 : 409, b);
    if (i) { assert.equal(r.json.conferencia.recusado.motivo, 'Ainda não é conhecido o bastante'); assert.equal((await s.get('/api/mod/fila', como('r_m1'))).json.itens.find((x) => x.id === r.json.envio.id).conferencia.recusado.motivo, 'Ainda não é conhecido o bastante'); } }
  // recusa antiga (sem motivo pronto): só avisa
  r = await enviar('https://www.youtube.com/watch?v=rejeitado02', 'r_ana'); await recusar(r.json.envio.id, null, 'É gringo.'); r = await POST('/api/envios/conferir', { url: 'https://youtu.be/rejeitado02' }, 'r_bia'); assert.deepEqual([r.json.recusado.motivo, r.json.recusado.trava], ['É gringo.', false]);
  assert.equal((await POST('/api/envios/conferir', { url: 'https://youtu.be/nuncavisto1' }, 'r_bia')).json.recusado, undefined);
  r = await enviar('https://youtu.be/rejeitado02', 'r_bia'); assert.equal(r.status, 201);
  assert.equal((await POST(`/api/mod/fila/${r.json.envio.id}/voto`, { voto: 'rejeitado', motivo_tipo: 'outro' }, 'r_m1')).status, 422); assert.equal((await POST(`/api/mod/fila/${r.json.envio.id}/voto`, { voto: 'rejeitado', motivo_tipo: 'x' }, 'r_m1')).status, 422);
});

test('imagem: a mesma, em outro tamanho, é reconhecida ao subir e travada no envio; as antigas ganham a impressão depois', { skip }, async () => {
  const a = await png(3), up = await subir(a, 'r_ana'); assert.equal(up.recusado, undefined);
  const env = (caminho, u) => POST('/api/envios', { tipo: 'imagem', imagem: caminho, titulo: 'Imagem recusada', ano: 2020 }, u);
  const r = await env(up.caminho, 'r_ana'); assert.equal(r.status, 201); await recusar(r.json.envio.id, 'nao-meme');
  const menor = await sharp(a).resize(400).jpeg({ quality: 70 }).toBuffer(), de = await subir(await sharp(menor).png().toBuffer(), 'r_caio'); assert.deepEqual([de.recusado.trava, de.recusado.motivo], [true, 'Não é um meme']);
  assert.equal((await env(de.caminho, 'r_caio')).status, 409); const outra = await subir(await png(5), 'r_caio'); assert.equal(outra.recusado, undefined);
  await q('DELETE FROM impressoes_imagem WHERE caminho = $1', [up.caminho]); assert.equal((await subir(a, 'r_caio')).recusado, undefined);
  assert.equal(await completarImpressoes(db.pool, async (c) => { assert.equal(c, up.caminho); return a; }), 1); assert.equal((await subir(a, 'r_caio')).recusado.trava, true);
});

test('tweet: pelo link, pelo print ou pelo mesmo @, texto e data, reconhece o que está no museu, na fila ou já foi rejeitado', { skip }, async () => {
  // dois prints de tweets diferentes do mesmo perfil têm quase a mesma cara e não podem ser confundidos
  const print = (l) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="420"><rect width="1000" height="420" fill="#fff"/><circle cx="80" cy="80" r="45" fill="#2255aa"/><text x="150" y="75" font-size="34" font-weight="bold">Fulana de Tal</text><text x="150" y="115" font-size="28" fill="#666">@fulana</text>${l.map((x, i) => `<text x="40" y="${200 + i * 60}" font-size="42">${x}</text>`).join('')}</svg>`)).png().toBuffer();
  const A = await print(['hoje acordei e resolvi que nao vou', 'mais discutir com ninguem']), B = await print(['hoje acordei e percebi que o cafe', 'tinha acabado de novo']), hA = await impressaoDaImagem(A);
  assert.ok(mesmoPrint(diferenca(hA, await impressaoDaImagem(await sharp(A).jpeg({ quality: 80 }).toBuffer())))); assert.ok(!mesmoPrint(diferenca(hA, await impressaoDaImagem(B))));
  const a = (await subir(A, 'r_ana')).caminho, base = { modo: 'print', usuario: 'fulana', nome: 'Fulana', texto: 'hoje acordei e resolvi que não vou mais discutir', data: '2012-05-03' };
  let r = await POST('/api/envios/tweet', { ...base, print: a }, 'r_ana'); assert.equal(r.status, 201, JSON.stringify(r.json)); const id = r.json.envio.id;
  const conf = async (c, u = 'r_bia') => (await POST('/api/tweets/conferir', c, u)).json, a2 = (await subir(await sharp(A).jpeg({ quality: 85 }).toBuffer().then((x) => sharp(x).png().toBuffer()), 'r_bia')).caminho, b = (await subir(B, 'r_bia')).caminho;
  assert.deepEqual(await conf({ print: a2 }), { na_fila: true }); assert.deepEqual(await conf({ print: b }), {}); assert.deepEqual(await conf({ usuario: '@Fulana', texto: 'Hoje acordei e resolvi que NAO vou mais discutir!' }), { na_fila: true, parecido: true });
  assert.equal((await POST('/api/envios/tweet', { ...base, print: b }, 'r_bia')).status, 409, 'mesmo @, texto e data');
  await recusar(id, 'nao-meme'); r = await conf({ print: a2 }); assert.deepEqual([r.recusado.trava, r.recusado.motivo, r.recusado.meu], [true, 'Não é um meme', false]);
  r = await POST('/api/envios/tweet', { ...base, texto: 'outro jeito de escrever', print: a2 }, 'r_bia'); assert.equal(r.status, 409); assert.match(r.json.erro, /não entrou: Não é um meme/);
  // outra data: pode ser outro tweet. Só avisa, e a moderação vê
  r = await POST('/api/envios/tweet', { ...base, data: '2013-01-01', print: b }, 'r_bia'); assert.equal(r.status, 201, JSON.stringify(r.json));
  assert.equal((await s.get('/api/mod/fila', como('r_m1'))).json.itens.find((x) => x.id === r.json.envio.id).conferencia.recusado.motivo, 'Não é um meme');
  // leitura do print com erros: letra trocada, sem acento e sem emoji; data vizinha; e conversa que traz o tweet dentro
  assert.deepEqual(await conf({ usuario: 'fulana', texto: 'hoje acordei e resolvl que nao vou mais discutir 🙃', data: '2013-01-02' }), { na_fila: true });
  assert.deepEqual(await conf({ usuario: 'fu1ana', texto: 'hoje acordei e resolvi que não vou mais discutir' }), { na_fila: true, parecido: true }); assert.deepEqual(await conf({ usuario: 'fulana', texto: 'hoje acordei com muita fome e fui comer pão' }), {}); assert.deepEqual(await conf({ usuario: 'fulana', texto: 'kkkkk' }), {});
  assert.equal((await conf({ usuario: 'fulana', texto: 'beltrano: o que houve? fulana: hoje acordei e resolvi que não vou mais discutir' })).parecido, true);
  // link que o X não confirmou, do mesmo tweet que entrou por print
  assert.deepEqual(await conf({ url: 'https://x.com/fulana/status/999888777', usuario: 'fulana', texto: base.texto, data: '2013-01-01' }), { na_fila: true });
  await q("INSERT INTO tweets (modo, usuario, nome, texto, data, status, post_id, url) VALUES ('link','sicrano','Sicrano','um tweet que já está no museu','2011-01-01','publicado','555666777','https://x.com/sicrano/status/555666777')");
  assert.deepEqual(await conf({ url: 'https://x.com/sicrano/status/111', usuario: 'sicrano', texto: 'Um tweet que ja esta no museu', data: '2011-01-01' }), {}, 'outro link é outro tweet, mesmo com o texto igual');
  r = await POST('/api/admin/tweets', { modo: 'print', print: b, usuario: 'sicrano', nome: 'Sicrano', texto: 'Um tweet que ja esta no museu', data: '2011-01-01' }, 'r_adm'); assert.equal(r.status, 409, 'nem o admin publica repetido'); assert.equal(typeof r.json.tweet, 'number');
  assert.equal(typeof (await conf({ usuario: 'sicrano', texto: 'Um tweet que ja esta no museu', data: '2011-01-01' })).ja, 'number');
});
