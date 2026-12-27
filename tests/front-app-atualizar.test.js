// App instalado: puxar para baixo atualiza; voltar depois de um tempo fora atualiza no mesmo lugar, e não mexe em quem está no meio de algo.
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
let chromium = null;
for (const m of [process.env.PLAYWRIGHT_MODULE, "playwright"]) { if (!m) continue; try { ({ chromium } = require(m)); break; } catch { /* próximo */ } }
const RAIZ = path.join(__dirname, ".."), opts = { skip: chromium ? false : "playwright não instalado" };
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".json": "application/json" };
let srv, nav, base;
test.before(async () => {
  if (!chromium) return;
  srv = await new Promise((ok) => { const s = http.createServer((q, r) => { const a = path.join(RAIZ, decodeURIComponent(new URL(q.url, "http://x").pathname)); if (!a.startsWith(RAIZ) || !fs.existsSync(a) || fs.statSync(a).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[path.extname(a)] || "application/octet-stream" }); fs.createReadStream(a).pipe(r); }).listen(0, "127.0.0.1", () => ok(s)); });
  base = `http://127.0.0.1:${srv.address().port}`; nav = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
});
test.after(async () => { if (nav) await nav.close(); if (srv) srv.close(); });
async function abrir(url, { app = true } = {}) {
  const ctx = await nav.newContext({ viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true, serviceWorkers: "block", reducedMotion: "reduce" });
  await ctx.route("**/api/**", (r) => r.fulfill({ status: 404, contentType: "application/json", body: "{}" })); await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.addInitScript((app) => { localStorage.setItem("ns_convidado", "1"); window.__foraMs = 300; if (app) Object.defineProperty(navigator, "standalone", { value: true }); sessionStorage.setItem("cargas", +(sessionStorage.getItem("cargas") || 0) + 1);
    window.__sair = () => { Object.defineProperty(document, "hidden", { value: true, configurable: true }); document.dispatchEvent(new Event("visibilitychange")); }; window.__voltar = () => { Object.defineProperty(document, "hidden", { value: false, configurable: true }); document.dispatchEvent(new Event("visibilitychange")); }; }, app);
  const page = await ctx.newPage(), erros = []; page.on("pageerror", (e) => erros.push(e.message)); await page.goto(base + url); await page.waitForFunction(() => document.querySelector("header") && document.readyState === "complete"); if (app) await page.waitForSelector(".px", { state: "attached" });
  const cdp = await ctx.newCDPSession(page), T = (type, y, x = 200) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  const puxar = async (ate, solta = true) => { await T("touchStart", 120); for (let y = 130; y <= ate; y += 15) await T("touchMove", y); await page.waitForTimeout(60); if (solta) await T("touchEnd"); };
  const cargas = () => page.evaluate(() => +sessionStorage.getItem("cargas")); return { ctx, page, erros, puxar, cargas, T };
}
const fora = async (p, ms) => { await p.evaluate(() => window.__sair()); await p.waitForTimeout(ms); await p.evaluate(() => window.__voltar()); };

test("puxar: pouco não faz nada; o bastante gira a auréola, recarrega e avisa", opts, async () => {
  const { ctx, page, erros, puxar, cargas, T } = await abrir("/linha-do-tempo.html#2016");
  await puxar(200); await page.waitForTimeout(400); assert.strictEqual(await cargas(), 1); assert.strictEqual(await page.evaluate(() => document.querySelector(".px").offsetHeight), 0);
  await puxar(400, false); assert.strictEqual(await page.locator(".px.cheio span").innerText(), "Solte para atualizar"); assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await T("touchEnd"); await page.waitForFunction(() => +sessionStorage.getItem("cargas") === 2); await page.waitForSelector(".px-p"); assert.strictEqual(await page.locator(".px-p").innerText(), "Tudo atualizado");
  await page.waitForSelector(".px-p", { state: "detached" }); assert.deepStrictEqual(erros, []); await ctx.close();
});
test("puxar fora do topo ou com janela aberta não vale; no navegador comum nada disso existe", opts, async () => {
  const { ctx, page, puxar, cargas } = await abrir("/linha-do-tempo.html#2016");
  await page.evaluate(() => scrollTo({ top: 500, behavior: "instant" })); await puxar(400); await page.waitForTimeout(500); assert.strictEqual(await cargas(), 1);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); await page.click("#ltBusca"); await puxar(400); await page.waitForTimeout(500); assert.strictEqual(await cargas(), 1); await ctx.close();
  const b = await abrir("/linha-do-tempo.html#2016", { app: false }); assert.strictEqual(await b.page.locator(".px").count(), 0); await b.ctx.close();
});
test("voltar: rápido não muda; depois do tempo atualiza no mesmo ano e na mesma altura", opts, async () => {
  const { ctx, page, erros, cargas } = await abrir("/linha-do-tempo.html#2016"); await page.evaluate(() => scrollTo({ top: 1500, behavior: "instant" })); await page.waitForTimeout(100);
  await fora(page, 50); await page.waitForTimeout(300); assert.strictEqual(await cargas(), 1);
  await fora(page, 400); await page.waitForFunction(() => +sessionStorage.getItem("cargas") === 2); await page.waitForSelector(".px-p"); assert.strictEqual(await page.locator(".px-p").innerText(), "Atualizado agora");
  await page.waitForFunction(() => Math.abs(scrollY - 1500) < 8); assert.ok(page.url().endsWith("#2016")); assert.deepStrictEqual(erros, []); await ctx.close();
});
test("voltar no meio de algo: só avisa, com o botão; dá para fechar o aviso", opts, async () => {
  const { ctx, page, cargas } = await abrir("/linha-do-tempo.html#2016"); await page.evaluate(() => { const t = document.createElement("textarea"); t.value = "escrevendo"; document.querySelector("main").prepend(t); });
  await fora(page, 400); await page.waitForSelector(".px-p.bt"); assert.strictEqual(await cargas(), 1); await page.click(".px-p .x"); assert.strictEqual(await page.locator(".px-p").count(), 0);
  await page.evaluate(() => document.querySelector("main textarea").remove()); await page.click("#ltBusca"); await fora(page, 400); await page.click("dialog[open] .px-p button:not(.x)"); await page.waitForFunction(() => +sessionStorage.getItem("cargas") === 2); await ctx.close();
});
