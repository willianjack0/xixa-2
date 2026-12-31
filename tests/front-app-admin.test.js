// Painel (seppzone) aberto pelo app instalado: os gestos do site também valem lá. Menu que arrasta, voltar que fecha a janela
// (e pergunta antes se alguém já mexeu nela) e janela que fecha arrastando para baixo. No navegador comum, o painel segue como sempre.
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
let chromium = null;
for (const m of [process.env.PLAYWRIGHT_MODULE, "playwright"]) { if (!m) continue; try { ({ chromium } = require(m)); break; } catch { /* próximo */ } }
const RAIZ = path.join(__dirname, ".."), opts = { skip: chromium ? false : "playwright não instalado" };
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp" };
let srv, nav, base;
test.before(async () => {
  if (!chromium) return;
  srv = await new Promise((ok) => { const s = http.createServer((q, r) => { let u = decodeURIComponent(new URL(q.url, "http://x").pathname); if (u.endsWith("/")) u += "index.html"; const a = path.join(RAIZ, u); if (!a.startsWith(RAIZ) || !fs.existsSync(a) || fs.statSync(a).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[path.extname(a)] || "application/octet-stream" }); fs.createReadStream(a).pipe(r); }).listen(0, "127.0.0.1", () => ok(s)); });
  base = `http://127.0.0.1:${srv.address().port}`; nav = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
});
test.after(async () => { if (nav) await nav.close(); if (srv) srv.close(); });
const MEME = { id: "nyan-cat", titulo: "Nyan Cat", ano: 2011, data: "2011-04-02", categoria: "Memes", categorias: [], tipo: "video", raridade: "Raro", emoji: "🐱", descricao: "Um texto que já veio do servidor", autor: "alguem", duracao: 180, youtube_id: "QH2-TGUlwu4", adicionado_em: "2026-01-01", status: "publicado", midias: [] };
async function abrir(hash, { app = true, vp = { width: 390, height: 780 } } = {}) {
  const ctx = await nav.newContext({ viewport: vp, isMobile: true, hasTouch: true, serviceWorkers: "block", reducedMotion: "reduce" });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (r) => { const p = new URL(r.request().url()).pathname, j = (o) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(o) }); if (p === "/api/eu") return j({ usuario: { id: 1, apelido: "Ana" }, papel: "admin", csrf: "t" }); if (p === "/api/admin/memes") return j({ total: 1, itens: [MEME] }); if (p === "/api/categorias") return j({ itens: [{ nome: "Memes" }] }); if (p === "/api/admin/erros") return j({ abertos: 1, itens: [{ id: 3, mensagem: "TypeError: x", arquivo: "/viewer.js", linha: 42, coluna: 7, pilha: "at f", pagina: "/", navegador: "Safari", vezes: 2, primeiro_em: "2026-12-01T10:00:00Z", ultimo_em: "2026-12-02T10:00:00Z" }] }); return j({ itens: [], items: [], total: 0 }); });
  if (app) await ctx.addInitScript(() => Object.defineProperty(navigator, "standalone", { value: true }));
  const page = await ctx.newPage(), erros = []; page.on("pageerror", (e) => erros.push(e.message)); await page.goto(`${base}/seppzone/#${hash}`); await page.waitForSelector("#nav [role=tab]", { state: "attached" }); await page.waitForLoadState("load"); await page.waitForTimeout(250);
  const cdp = await ctx.newCDPSession(page), T = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  const arrasta = async (x0, y0, x1, y1) => { await T("touchStart", x0, y0); for (let i = 1; i <= 10; i++) { await T("touchMove", x0 + (x1 - x0) * i / 10, y0 + (y1 - y0) * i / 10); await page.waitForTimeout(12); } await T("touchEnd"); await page.waitForTimeout(350); };
  const menu = () => page.evaluate(() => [document.querySelector("#menu-btn").getAttribute("aria-expanded") === "true", Math.round(document.querySelector("#side").getBoundingClientRect().left), getComputedStyle(document.querySelector("#side")).visibility].join()), voltar = async () => { await page.evaluate(() => { history.back(); }); await page.waitForTimeout(250); };
  return { ctx, page, erros, arrasta, menu, voltar };
}
const ABERTO = "true,0,visible", janelas = (page) => page.evaluate(() => document.querySelectorAll("dialog[open]").length);

test("painel no app: o menu fica à esquerda; arrastar para a direita abre, para a esquerda fecha; a página não ganha rolagem lateral nem a barra do site", opts, async () => {
  const { ctx, page, erros, arrasta, menu } = await abrir("erros"); assert.match(await menu(), /^false,.*hidden$/);
  await arrasta(340, 640, 120, 644); assert.match(await menu(), /^false/, "para a esquerda não abre");
  await arrasta(80, 640, 300, 644); assert.strictEqual(await menu(), ABERTO); assert.strictEqual(await page.evaluate(() => getComputedStyle(document.querySelector("#scrim")).opacity), "1");
  await arrasta(250, 500, 60, 504); assert.match(await menu(), /^false,.*hidden$/); assert.strictEqual(await page.evaluate(() => getComputedStyle(document.querySelector("#scrim")).visibility), "hidden");
  await arrasta(80, 640, 300, 644); await page.touchscreen.tap(370, 500); await page.waitForTimeout(200); assert.match(await menu(), /^false/);
  assert.deepStrictEqual(await page.evaluate(() => [document.documentElement.scrollWidth <= innerWidth, !!document.querySelector(".ab"), document.querySelector("#menu-btn").getBoundingClientRect().left < innerWidth / 2]), [true, false, true]); assert.deepStrictEqual(erros, []); await ctx.close();
});
test("painel no app: voltar fecha o menu; depois de trocar de seção, volta para a seção anterior", opts, async () => {
  const { ctx, page, erros, menu, voltar } = await abrir("erros"), secao = () => page.evaluate(() => location.hash + document.querySelector("#titulo").textContent);
  await page.click("#menu-btn"); await page.waitForTimeout(150); assert.strictEqual(await menu(), ABERTO); await voltar(); assert.match(await menu(), /^false/); assert.strictEqual(await secao(), "#errosErros do site");
  await page.click("#menu-btn"); await page.waitForTimeout(150); await page.click("#t-memes"); await page.waitForTimeout(150); assert.strictEqual(await secao(), "#memesMemes"); await voltar(); assert.strictEqual(await secao(), "#errosErros do site"); assert.deepStrictEqual(erros, []); await ctx.close();
});
test("painel no app: a janela de editar fecha arrastando ou voltando; se alguém mexeu, o voltar pergunta e o arrastar não vale", opts, async () => {
  const { ctx, page, erros, arrasta, voltar } = await abrir("memes"), abre = async () => { await page.evaluate(() => { [...document.querySelectorAll("#p-memes button")].find((b) => /^Editar/.test(b.textContent.trim()) || /^Editar/.test(b.getAttribute("aria-label") || "")).click(); }); await page.waitForSelector("dialog[open] textarea"); await page.waitForTimeout(150); };
  await abre(); await arrasta(200, 30, 204, 420); assert.strictEqual(await janelas(page), 0, "arrastou: fechou"); await abre(); await voltar(); assert.strictEqual(await janelas(page), 0, "voltou: fechou");
  await abre(); await page.fill("dialog[open] textarea", "mudei"); await arrasta(200, 30, 204, 420); assert.strictEqual(await janelas(page), 1); await voltar(); assert.strictEqual(await janelas(page), 2); assert.match(await page.textContent("dialog[role=alertdialog]"), /Sair sem salvar\?/);
  await voltar(); assert.strictEqual(await janelas(page), 1, "voltar fecha só a pergunta"); assert.strictEqual(await page.inputValue("dialog[open] textarea"), "mudei"); await voltar(); await page.click("dialog[role=alertdialog] button[type=submit]"); await page.waitForTimeout(200); assert.strictEqual(await janelas(page), 0); assert.deepStrictEqual(erros, []); await ctx.close();
});
test("painel no navegador comum: menu à esquerda como sempre, sem gestos", opts, async () => {
  const { ctx, page, erros, arrasta, menu } = await abrir("erros", { app: false }); await arrasta(80, 640, 320, 644); assert.match(await menu(), /^false/); await page.click("#menu-btn"); await page.waitForTimeout(150);
  assert.deepStrictEqual(await page.evaluate(() => [Math.round(document.querySelector("#side").getBoundingClientRect().left), history.state, document.documentElement.className, [...document.scripts].some((s) => /app-/.test(s.src))]), [0, null, "", false]); assert.deepStrictEqual(erros, []); await ctx.close();
});
