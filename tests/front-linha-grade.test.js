// Linha do tempo com a imersão desligada: ver os memes em lista (padrão) ou em grade.
// Roda com arquivo explícito: node --test tests/front-linha-grade.test.js (precisa do Playwright; sem ele os testes são pulados)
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


async function abrir({ largura = 1280, tema = "light", imersao = "0" } = {}) {
  const ctx = await browser.newContext({ viewport: { width: largura, height: 850 }, serviceWorkers: "block", colorScheme: tema });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (r) => r.fulfill({ status: 404, contentType: "application/json", body: "{}" }));
  await ctx.addInitScript(([t, i]) => { try { localStorage.setItem("ns_convidado", "1"); localStorage.setItem("ns_theme", t); if (!localStorage.getItem("ns_imersiva")) localStorage.setItem("ns_imersiva", i); } catch (e) {} }, [tema, imersao]);
  const page = await ctx.newPage(); const erros = [];
  page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + "/linha-do-tempo.html#2012");
  await page.waitForSelector("#stage .lt-list");
  return { ctx, page, erros };
}
const ids = (page) => page.$$eval("#stage .lt-ab", (l) => l.map((x) => x.dataset.id));
const colunas = (page) => page.$$eval("#stage .lt-it", (l) => new Set(l.map((x) => Math.round(x.getBoundingClientRect().left))).size);

test("lista é o padrão; a grade mostra os mesmos memes na mesma ordem, fica salva e abre o meme", opts, async () => {
  const { ctx, page, erros } = await abrir();
  assert.strictEqual(await page.getAttribute('[data-modo="lista"]', "aria-pressed"), "true");
  assert.strictEqual(await colunas(page), 1);
  assert.ok(await page.locator(".lt-mes").count() > 1, "lista continua separada por mês");
  const antes = await ids(page);
  await page.click('[data-modo="grade"]');
  assert.deepStrictEqual(await ids(page), antes);
  assert.ok(await colunas(page) >= 4);
  assert.strictEqual(await page.locator(".lt-mes").count(), 0);
  assert.strictEqual(await page.evaluate(() => document.activeElement.dataset.modo), "grade", "o foco fica no botão");
  // continua em grade ao filtrar, ao trocar de ano e ao recarregar
  await page.click('.lt-chips [data-c="TV"]');
  assert.ok(await page.locator(".lt-list.grade").count());
  await page.click("#yr");
  assert.ok(await page.locator(".lt-list.grade").count());
  await page.reload(); await page.waitForSelector("#stage .lt-list.grade");
  await page.click("#stage .lt-it >> nth=0");
  await page.waitForSelector(".vw");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("com a imersão ligada não há seletor nem grade; ao desligar, a escolha volta", opts, async () => {
  const { ctx, page, erros } = await abrir();
  await page.click('[data-modo="grade"]');
  await page.click("#imvBtn");
  await page.waitForSelector("#stage.ii-on");
  assert.strictEqual(await page.locator(".lt-modo, .lt-list.grade").count(), 0);
  await page.click("#imvBtn");
  await page.waitForSelector("#stage .lt-list.grade");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("celular: duas colunas sem rolar para o lado e seletor pequeno, só com ícones e com área de toque de 44 px, claro e escuro", opts, async () => {
  for (const tema of ["light", "dark"]) for (const largura of [320, 390]) {
    const { ctx, page } = await abrir({ largura, tema });
    await page.click('[data-modo="grade"]');
    assert.strictEqual(await colunas(page), 2);
    const r = await page.evaluate(() => ({ sobra: document.documentElement.scrollWidth - innerWidth, alto: [...document.querySelectorAll(".lt-modo button")].every((b) => b.offsetHeight <= 32 && parseFloat(getComputedStyle(b, ":after").height) >= 44 && !b.innerText.trim() && b.getAttribute("aria-label")),
      cortados: [...document.querySelectorAll(".lt-list.grade .lt-it")].filter((x) => x.scrollWidth > x.clientWidth + 1).length }));
    assert.deepStrictEqual(r, { sobra: 0, alto: true, cortados: 0 }, `${tema} ${largura}`);
    await ctx.close();
  }
});
