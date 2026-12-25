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
const NT = { nao_lidas: 2, itens: [
  { id: "2", tipo: "recado", texto: "Bia deixou um recado no seu perfil", link: "/perfil.html?u=Ana#recados", criada_em: new Date().toISOString(), lida: false },
  { id: "1", tipo: "envio_aprovado", texto: "Seu meme “X” foi aprovado e já está no acervo!", link: "/meme/havaianas-de-pau", criada_em: new Date(Date.now() - 7200e3).toISOString(), lida: false }] };

async function abrir(url, { logado = true, largura = 1280 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: largura, height: 900 }, serviceWorkers: "block" });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  const chamadas = [];
  await ctx.route("**/api/**", (route) => {
    const req = route.request(), p = new URL(req.url()).pathname, j = (s, o) => route.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) });
    chamadas.push([req.method(), p, req.postData()]);
    if (p === "/api/eu") return logado ? j(200, { usuario: { id: 1, apelido: "Ana", avatar_gato: GATO, cadastro_completo: true }, patente: { id: "x", nome: "Discada", cor: "#888" }, moedas: 1, xp: 1, csrf: "t" }) : j(401, {});
    if (p === "/api/carteira") return logado ? j(200, { usuario: { id: 1, apelido: "Ana" }, moedas: 1, xp: 1, pacotes: [] }) : j(401, {});
    if (p === "/api/notificacoes") return logado ? j(200, NT) : j(401, {});
    if (p === "/api/notificacoes/lidas") return j(200, { marcadas: 2 });
    return j(404, {});
  });
  await ctx.addInitScript(() => { try { localStorage.setItem("ns_convidado", "1"); } catch (e) {} });
  const page = await ctx.newPage(); const erros = [];
  page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + url);
  return { ctx, page, erros, chamadas };
}

test("/meme/<id>: página do meme com título, ficha, canonical, dados estruturados e memes da mesma época", opts, async () => {
  const { ctx, page, erros } = await abrir("/meme/havaianas-de-pau");
  await page.waitForSelector(".mm-card h1");
  assert.strictEqual(await page.textContent(".mm-card h1"), "Havaianas de Pau");
  assert.match(await page.title(), /^Havaianas de Pau \(2004\) · NÃO SALVO$/);
  assert.strictEqual(await page.getAttribute('link[rel="canonical"]', "href"), "https://naosalvo.fishlab.com.br/meme/havaianas-de-pau");
  const ld = JSON.parse(await page.textContent("#mmLd"));
  assert.strictEqual(ld["@type"], "VideoObject"); assert.strictEqual(ld.name, "Havaianas de Pau");
  assert.ok((await page.$$(".mm-grade .mm-it")).length >= 4, "memes da mesma época");
  assert.match(await page.getAttribute(".mm-grade .mm-it a", "href"), /^\/meme\/[a-z0-9-]+$/);
  // a base / mantém os links do site certos dentro de /meme/
  assert.strictEqual(await page.evaluate(() => new URL(document.querySelector('.mm-trilha a').getAttribute("href"), document.baseURI).pathname), "/index.html");
  await page.click("#mmVer");
  await page.waitForSelector(".vw");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("/meme/<id> inexistente: aviso de não encontrado e noindex", opts, async () => {
  const { ctx, page } = await abrir("/meme/nao-existe-esse-meme");
  await page.waitForSelector(".mm-vazio", { timeout: 9000 });
  assert.match(await page.textContent(".mm-vazio h1"), /não encontrado/);
  assert.strictEqual(await page.getAttribute('meta[name="robots"]', "content"), "noindex");
  await ctx.close();
});

test("página do meme: Copiar link do YouTube copia o vídeo no YouTube", opts, async () => {
  const { ctx, page } = await abrir("/meme/havaianas-de-pau");
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: base });
  await page.waitForSelector(".mm-card");
  assert.match(await page.textContent("#mmLink"), /YouTube/);
  await page.click("#mmLink");
  assert.strictEqual(await page.evaluate(() => navigator.clipboard.readText()), "https://www.youtube.com/watch?v=I8MC6-BuU28");
  await ctx.close();
});

test("página do meme: o botão de copiar diz de qual rede é o vídeo e copia o link original", opts, async () => {
  const { ctx, page, erros } = await abrir("/meme/havaianas-de-pau"); await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: base }); await page.waitForSelector(".mm-card");
  for (const [tipo, nome, url] of [["x", "do X", "https://x.com/a/status/1"], ["tiktok", "do TikTok", "https://www.tiktok.com/@a/video/1"], ["instagram", "do Instagram", "https://www.instagram.com/reel/a/"]]) {
    await page.evaluate((r) => { const m = MEMES.find((x) => x.id === ID); delete m.yt; m.rede = r; pintar(); }, { tipo, url });
    assert.strictEqual((await page.textContent("#mmLink")).trim(), "Copiar link " + nome); assert.strictEqual(await page.getAttribute("#mmLink", "aria-label"), "Copiar link " + nome);
    await page.click("#mmLink"); assert.strictEqual(await page.evaluate(() => navigator.clipboard.readText()), url);
  }
  await page.evaluate(() => { const m = MEMES.find((x) => x.id === ID); delete m.rede; m.tipo = "foto"; pintar(); });
  assert.strictEqual((await page.textContent("#mmLink")).trim(), "Copiar link do meme"); await page.click("#mmLink"); assert.strictEqual(await page.evaluate(() => navigator.clipboard.readText()), base + "/meme/havaianas-de-pau");
  assert.deepStrictEqual(erros, []); await ctx.close();
});

test("página do meme: céu, botões na mesma linha (no celular, o principal em cima e dois embaixo) e nenhuma nuvem sobre eles", opts, async () => {
  const { ctx, page } = await abrir("/meme/havaianas-de-pau"); await page.waitForSelector(".mm-card");
  for (const w of [1440, 1200, 900, 390, 320]) { await page.setViewportSize({ width: w, height: 850 });
    const r = await page.evaluate(() => { const B = [...document.querySelectorAll(".mm-acoes .btn")].map((e) => e.getBoundingClientRect()), N = [...document.querySelectorAll(".mm-nuv")].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect());
      return { t: B.map((b) => Math.round(b.top)), alt: Math.min(...B.map((b) => b.height)), cobre: N.some((n) => B.some((b) => n.left < b.right && n.right > b.left && n.top < b.bottom - 14 && n.bottom > b.top)), sobra: document.documentElement.scrollWidth - innerWidth, ceu: document.querySelectorAll(".mm-ceu .cm").length }; });
    assert.ok(w > 860 ? r.t[0] === r.t[1] && r.t[1] === r.t[2] : r.t[1] === r.t[2] && r.t[0] < r.t[1], `${w}: ${r.t}`); assert.ok(r.alt >= 44); assert.strictEqual(r.cobre, false, w + ": nuvem em cima de botão"); assert.ok(r.sobra <= 0, w + ": sobra " + r.sobra); assert.strictEqual(r.ceu, 4); }
  await ctx.close();
});

test("sininho: contador, lista, marcar todas como lidas; some sem login", opts, async () => {
  const { ctx, page, chamadas } = await abrir("/sobre.html");
  await page.waitForSelector("#ntB");
  await page.waitForFunction(() => !document.getElementById("ntN").hidden);
  assert.strictEqual(await page.textContent("#ntN"), "2");
  assert.match(await page.getAttribute("#ntB", "aria-label"), /2 novas/);
  await page.click("#ntB");
  assert.strictEqual(await page.getAttribute("#ntB", "aria-expanded"), "true");
  assert.strictEqual((await page.$$("#ntP .nt-it.nova")).length, 2);
  assert.strictEqual(await page.getAttribute("#ntP a.nt-it", "href"), "/perfil.html?u=Ana#recados");
  await page.click("[data-nt-todas]");
  await page.waitForFunction(() => document.getElementById("ntN").hidden);
  assert.ok(chamadas.some(([m, p, b]) => m === "POST" && p === "/api/notificacoes/lidas" && b === "{}"));
  await page.keyboard.press("Escape");
  assert.strictEqual(await page.getAttribute("#ntB", "aria-expanded"), "false");
  await ctx.close();
  const fora = await abrir("/sobre.html", { logado: false });
  await fora.page.waitForSelector(".account-login");
  assert.strictEqual(!!(await fora.page.$("#ntB")), false);
  await fora.ctx.close();
});

test("nginx: /memepedia/<id> leva os robôs de prévia para /api/og/memepedia/<id> e as pessoas para memepedia.html#<id>", () => {
  const ng = fs.readFileSync(path.join(RAIZ, "deploy/nginx.conf"), "utf8");
  // captura nomeada: o map $robo_previa tem regex com grupo e, avaliado no if, troca o $1 pelo nome do robô
  assert.match(ng, /location ~ "\^\/memepedia\/\(\?<verbete>\[A-Za-z0-9_-\]\{1,100\}\)\/\?\$"/);
  assert.match(ng, /if \(\$robo_previa\) \{ return 302 \/api\/og\/memepedia\/\$verbete; \}/);
  assert.match(ng, /return 302 \/memepedia\.html#\$verbete;/);
  const bloco = ng.slice(ng.indexOf("location ~ \"^/memepedia/"), ng.indexOf("}", ng.indexOf("return 302 /memepedia.html")));
  assert.doesNotMatch(bloco, /\$1\b/, "nada de $1 depois do if com $robo_previa");
  const mp = fs.readFileSync(path.join(RAIZ, "memepedia.html"), "utf8");
  assert.match(mp, /new URL\("\/memepedia\/"\+encodeURIComponent\(id\)/, "o botão copia o link curto, que tem prévia");
  assert.match(mp, /Copiar link do verbete/);
});

test("nginx: /meme/<id> abre a página do meme e os robôs de prévia vão para /api/og/meme/<id>", () => {
  const ng = fs.readFileSync(path.join(RAIZ, "deploy/nginx.conf"), "utf8");
  assert.match(ng, /\^\/meme\//); assert.match(ng, /robo_previa/); assert.match(ng, /\/api\/og\/meme\/\$1/);
  assert.ok(fs.existsSync(path.join(RAIZ, "meme.html")));
});
