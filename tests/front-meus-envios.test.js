// Endereço próprio de cada meme (/meme/<id> → meme.html) e sininho de notificações.
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
let chromium = null;
try { ({ chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright")); } catch { /* sem playwright */ }
const RAIZ = path.join(__dirname, "..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json" };
// igual ao nginx: /meme/<id> serve o meme.html
const servidor = () => new Promise((ok) => {
  const s = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (/^\/meme\/[A-Za-z0-9_-]{1,100}\/?$/.test(p)) p = "/meme.html";
    const arq = path.join(RAIZ, p);
    if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": MIME[path.extname(arq)] || "application/octet-stream" });
    fs.createReadStream(arq).pipe(res);
  }).listen(0, "127.0.0.1", () => ok(s));
});
const opts = { skip: chromium ? false : "playwright não instalado", timeout: 120000 };
let srv, browser, base;
test.before(async () => { if (!chromium) return; srv = await servidor(); base = `http://127.0.0.1:${srv.address().port}`; browser = await chromium.launch(); });
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });

const GATO = { fur: 1, pat: 0, eye: 2, acc: 3, clo: 0, bg: 4 };
const dia = (n) => new Date(Date.now() - n * 864e5).toISOString();
const E = (id, status, o = {}) => ({ id: String(id), titulo: "Meme " + id, ano: 2009, categoria: "Bordões", url: null, status, motivo: null, meme_id: null, criado_em: dia(3), decidido_em: status === "aberto" ? null : dia(1), tipo: "video", imagem: null, editado_em: null, ...o });
const ENVIOS = { itens: [
  E(5, "aberto", { editado_em: dia(1) }), E(4, "aprovado", { meme_id: "havaianas-de-pau" }),
  E(3, "rejeitado", { motivo: "Vídeo com <b>marca d'água</b> de outro site" }), E(2, "ajuste", { motivo: "Falta o ano certo" }), E(1, "duplicado")],
  totais: { aberto: 1, aprovado: 120, rejeitado: 1, ajuste: 1, duplicado: 1 } };
const NT = { nao_lidas: 3, itens: [
  { id: "13", tipo: "envio_recusado", texto: "Seu envio “Meme 3” não foi aprovado: marca d'água", link: "/#envios/3", criada_em: dia(0), lida: false },
  { id: "12", tipo: "envio_recusado", texto: "Aviso antigo, sem link", link: null, criada_em: dia(9), lida: false },
  { id: "11", tipo: "envio_aprovado", texto: "Aviso antigo, com o link do meme", link: "/meme/x", criada_em: dia(9), lida: false }] };

async function abrir(url, { largura = 1280, tema = "light", envios = ENVIOS, logado = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: largura, height: 850 }, serviceWorkers: "block", colorScheme: tema });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  const est = { envios, lidas: [] };
  await ctx.route("**/api/**", (route) => {
    const req = route.request(), p = new URL(req.url()).pathname, j = (s, o) => route.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) });
    if (!logado) return j(401, {});
    if (p === "/api/eu") return j(200, { usuario: { id: 1, apelido: "Ana", avatar_gato: GATO, cadastro_completo: true }, patente: { id: "x", nome: "Discada", cor: "#888" }, moedas: 1, xp: 1, csrf: "t" });
    if (p === "/api/carteira") return j(200, { usuario: { id: 1, apelido: "Ana" }, moedas: 1, xp: 1, pacotes: [] });
    if (p === "/api/envios/meus") return est.envios ? j(200, est.envios) : j(500, {});
    if (p === "/api/notificacoes") return j(200, NT);
    if (p === "/api/notificacoes/lidas") { est.lidas.push(req.postData()); return j(200, { marcadas: 1 }); }
    return j(404, {});
  });
  await ctx.addInitScript((t) => { try { localStorage.setItem("ns_convidado", "1"); localStorage.setItem("ns_theme", t); } catch (e) {} }, tema);
  const page = await ctx.newPage(); const erros = [];
  page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + url);
  if (logado) await page.waitForSelector(".sg-acct", { state: "attached" });
  return { ctx, page, erros, est };
}
const titulos = (page) => page.$$eval("#envPop .me-it h3", (l) => l.map((x) => x.textContent));

test("Seu progresso: o card Envios mostra o total do servidor e abre os envios, com filtro por situação", opts, async () => {
  const { ctx, page, erros } = await abrir("/sobre.html");
  await page.evaluate(() => openTestPanel());
  await page.waitForFunction(() => document.querySelector("[data-tp-envn]").textContent === "124");
  assert.doesNotMatch(await page.textContent("#tp"), /Envios aprovados/);
  await page.click("[data-tp-env]");
  await page.waitForSelector("#envPop .me-it");
  assert.strictEqual(await page.locator("#tp.open").count(), 0, "um pop-up por vez");
  assert.deepStrictEqual(await titulos(page), ["Meme 5", "Meme 4", "Meme 3", "Meme 2", "Meme 1"]);
  assert.deepStrictEqual(await page.$$eval(".me-f", (l) => l.map((x) => x.textContent)), ["Todos 124", "Na fila 1", "Aprovados 120", "Para ajustar 1", "Recusados 2"]);
  assert.match(await page.textContent("#me-5"), /Na fila.*A moderação ajustou o seu envio/s);
  assert.strictEqual(await page.getAttribute("#me-4 a", "href"), "/meme/havaianas-de-pau");
  assert.match(await page.textContent("#me-3 .me-mot"), /Por que não entrou.*<b>marca d'água<\/b>/s, "o motivo inteiro, como texto");
  assert.match(await page.textContent("#me-2 .me-mot"), /O que ajustar.*Falta o ano certo/s);
  assert.match(await page.textContent("#me-1 .me-mot"), /repetido/);
  await page.click('.me-f[data-f="nao"]');
  assert.deepStrictEqual(await titulos(page), ["Meme 3", "Meme 1"]);
  await page.keyboard.press("Escape");
  assert.strictEqual(await page.locator("#envPop.open").count(), 0);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("notificações de envio abrem Meus envios (as antigas também) e a nova destaca o envio certo", opts, async () => {
  const { ctx, page, est } = await abrir("/sobre.html");
  await page.click("#ntB");
  assert.deepStrictEqual(await page.$$eval("#ntP a.nt-it", (l) => l.map((x) => x.getAttribute("href"))), ["/#envios/3", "/#envios", "/#envios"]);
  await page.click('#ntP a[data-nt="13"]');
  await page.waitForSelector("#me-3.me-alvo");
  assert.strictEqual(new URL(page.url()).pathname, "/sobre.html", "abre na própria página");
  assert.ok(est.lidas.some((b) => /"13"/.test(b)));
  await ctx.close();
  const b = await abrir("/index.html#envios/2"); // aberta em outra aba
  await b.page.waitForSelector("#me-2.me-alvo");
  assert.strictEqual(new URL(b.page.url()).hash, "");
  await b.ctx.close();
});

test("celular: Seu progresso e Meus envios saem do menu do gatinho; cabe na tela, claro e escuro", opts, async () => {
  for (const tema of ["light", "dark"]) for (const largura of [320, 390]) {
    const { ctx, page, erros } = await abrir("/index.html", { largura, tema });
    if (!(await page.isVisible(".sg-acct"))) await page.click(".menu-toggle");
    await page.click(".sg-acct");
    await page.click("#acct-menu >> text=Seu progresso");
    await page.waitForSelector("#tp.open");
    await page.click("[data-tp-env]");
    await page.waitForSelector("#envPop .me-it");
    const r = await page.evaluate(() => {
      const cx = document.querySelector("#envPop .nsp-box").getBoundingClientRect(), bd = document.querySelector("#envPop .nsp-bd");
      return { dentro: cx.left >= 0 && cx.right <= innerWidth, sobra: bd.scrollWidth - bd.clientWidth, baixos: [...bd.querySelectorAll("button,a")].filter((x) => x.offsetHeight < 44).length };
    });
    assert.deepStrictEqual(r, { dentro: true, sobra: 0, baixos: 0 }, `${tema} ${largura}`);
    assert.deepStrictEqual(erros, []);
    await ctx.close();
  }
});

test("sem envios convida a mandar; com erro deixa tentar de novo", opts, async () => {
  const { ctx, page, est } = await abrir("/sobre.html", { envios: null });
  await page.evaluate(() => abrirMeusEnvios());
  await page.waitForSelector("[data-me-de-novo]");
  est.envios = { itens: [], totais: {} };
  await page.click("[data-me-de-novo]");
  await page.waitForSelector("#envPop [data-me-novo]");
  assert.match(await page.textContent("#envPop .me-vazio"), /ainda não mandou nenhum meme/);
  await ctx.close();
});

test("repetido: mostra o meme do site com link, ou o aviso de que outra pessoa mandou primeiro", opts, async () => {
  const envios = { itens: [E(24, "duplicado", { titulo: "Chinelo de madeira", duplicado_de: { tipo: "meme", id: "havaianas-de-pau", titulo: "Havaianas <b>de Pau</b>", ano: 2004, imagem: "avatar-ns.png", youtube_id: null } }), E(23, "duplicado", { duplicado_de: { tipo: "envio", na_fila: true, meu: false } }),
    E(22, "duplicado", { duplicado_de: { tipo: "envio", na_fila: false, meu: false } }), E(21, "duplicado", { duplicado_de: { tipo: "envio", na_fila: true, meu: true }, motivo: "Olha o <i>outro</i>" }), E(20, "duplicado", { tipo: "tweet", duplicado_de: { tipo: "tweet", id: 62, titulo: "Tweet de @quasemiss", ano: 2022, imagem: null } }), E(19, "duplicado", { duplicado_de: null })], totais: { duplicado: 6 } };
  for (const largura of [1280, 390]) { const { ctx, page, erros } = await abrir("/index.html#envios", { largura, envios }); await page.waitForSelector("#envPop .me-it"); const t = async (id) => (await page.textContent("#me-" + id + " .me-mot")).replace(/\s+/g, " ");
    assert.match(await t(24), /Este meme já está no site:.*Havaianas <b>de Pau<\/b>.*Ver no site/); assert.strictEqual(await page.getAttribute("#me-24 .me-dup", "href"), "/meme/havaianas-de-pau"); assert.strictEqual(await page.locator("#me-24 .me-dup b b").count(), 0);
    assert.match(await t(23), /Outra pessoa já havia enviado este mesmo meme primeiro, e ele está na fila de aprovação\./); assert.match(await t(22), /primeiro\.$/); assert.match(await t(21), /Você já tinha enviado este mesmo meme, e ele está na fila.*Mensagem da moderação: Olha o <i>outro<\/i>/); assert.strictEqual(await page.getAttribute("#me-20 .me-dup", "href"), "/tweet/62"); assert.match(await t(19), /já está no acervo ou já tinha sido enviado/);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); assert.deepStrictEqual(erros, []); await ctx.close(); }
});
