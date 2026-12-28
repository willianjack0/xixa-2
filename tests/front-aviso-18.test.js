// Ao marcar +18 no envio, o site pergunta se é mesmo adulto (palavrão não conta); "Não" e Esc tiram o selo.
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
let chromium = null;
try { ({ chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright")); } catch { /* sem playwright */ }
const RAIZ = path.join(__dirname, "..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const opts = { skip: chromium ? false : "playwright não instalado", timeout: 90000 };
let srv, nav, base;
test.before(async () => { if (!chromium) return;
  srv = await new Promise((ok) => { const s = http.createServer((q, r) => { let u = decodeURIComponent(new URL(q.url, "http://x").pathname); if (u === "/tweets") u = "/tweets.html"; if (u.endsWith("/")) u += "index.html"; const a = path.join(RAIZ, u);
    if (!a.startsWith(RAIZ) || !fs.existsSync(a) || fs.statSync(a).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[path.extname(a)] || "application/octet-stream" }); fs.createReadStream(a).pipe(r); }).listen(0, "127.0.0.1", () => ok(s)); });
  base = `http://127.0.0.1:${srv.address().port}`; nav = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}); });
test.after(async () => { await nav?.close(); srv?.close(); });
async function abrir(url = "/index.html", { w = 1280, tema = "light" } = {}) {
  const ctx = await nav.newContext({ viewport: { width: w, height: 850 } });
  await ctx.addInitScript((t) => { try { localStorage.setItem("ns_theme", t); } catch { /* */ } }, tema);
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  const PAT = { id: "banda_larga", nome: "Banda larga", xp_minimo: 150, cor: "#2fbf5b" };
  await ctx.route("**/api/**", (r) => { const p = new URL(r.request().url()).pathname, j = (o, s = 200) => r.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) });
    if (p === "/api/eu") return j({ usuario: { id: 1, apelido: "Ana", cadastro_completo: true }, papel: "usuario", csrf: "t", patente: PAT, moedas: 1, xp: 200 });
    if (p === "/api/carteira") return j({ usuario: { id: 1, apelido: "Ana" }, moedas: 1, xp: 200, patente: PAT, pacotes: [], cartas: {} });
    if (p === "/api/tweets") return j({ itens: [] }); if (p === "/api/envios") return j({ ok: true }, 201);
    if (p === "/api/envios/conferir") return j({ nivel: "ok", maior_pct: 0, semelhantes: [], na_fila: false });
    return j({ itens: [], items: [], total: 0 }); });
  const page = await ctx.newPage(), erros = []; page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + url); return { ctx, page, erros };
}
const form = async (page, ano) => { await page.waitForFunction(() => typeof ECO !== "undefined" && ECO.pronto === true); await page.evaluate((a) => openSubmit(a), ano); await page.waitForSelector("#modal.open #sU"); };
const aberto = (page) => page.evaluate(() => document.getElementById("modal").classList.contains("open"));
const some = (page) => page.waitForFunction(() => !document.querySelector(".cf18"));

for (const [w, tema] of [[1280, "light"], [360, "dark"]]) test(`enviar meme ${w}px ${tema}: +18 pergunta; "Não" e Esc tiram o selo, "Sim" mantém, os outros selos não perguntam`, opts, async () => {
  const { ctx, page, erros } = await abrir("/index.html", { w, tema }); await form(page);
  await page.focus("#sS"); await page.selectOption("#sS", "adulto"); await page.waitForSelector(".cf18[open]");
  assert.match(await page.textContent(".cf18-n"), /Palavrão não é \+18\..*duplo sentido/); assert.match(await page.textContent(".cf18 ul"), /Nudez.*drogas.*Violência.*Linguagem/);
  const m = await page.evaluate(() => { const d = document.querySelector(".cf18"), r = d.getBoundingClientRect(); return { fora: r.left < 0 || r.right > innerWidth || r.bottom > innerHeight, sobra: d.scrollWidth > d.clientWidth, alt: Math.min(...[...d.querySelectorAll("button")].map((b) => b.getBoundingClientRect().height)) }; });
  assert.deepStrictEqual([m.fora, m.sobra, m.alt >= 44], [false, false, true]);
  if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}-${w}.png` });
  await page.click(".cf18 [data-nao]"); await some(page); assert.strictEqual(await page.inputValue("#sS"), ""); assert.match(await page.textContent("#toast"), /Selo \+18 retirado/);
  await page.selectOption("#sS", "adulto"); await page.waitForSelector(".cf18[open]"); await page.keyboard.press("Escape"); await some(page); assert.strictEqual(await page.inputValue("#sS"), ""); assert.strictEqual(await page.locator("#envSair").count(), 0, "Esc não fecha o envio"); assert.ok(await page.isVisible("#sN"));
  await page.selectOption("#sS", "adulto"); await page.click(".cf18 [data-sim]"); await some(page); assert.strictEqual(await page.inputValue("#sS"), "adulto");
  await page.selectOption("#sS", "machismo"); assert.strictEqual(await page.locator(".cf18").count(), 0);
  await page.selectOption("#sS", "adulto"); await page.click(".cf18 [data-nao]"); await some(page); assert.strictEqual(await page.inputValue("#sS"), "machismo", "volta para o selo que já estava");
  assert.deepStrictEqual(erros, []); await ctx.close();
});
test("enviar tweet: marcar +18 pergunta e \"Não\" desmarca", opts, async () => {
  const { ctx, page, erros } = await abrir("/tweets"); await page.waitForSelector("#ntPr"); await page.click("#ntPr"); const cx = "#ntF [name=adulto]"; await page.waitForSelector(cx);
  await page.check(cx); await page.click(".cf18 [data-nao]"); await some(page); assert.strictEqual(await page.isChecked(cx), false);
  await page.check(cx); await page.click(".cf18 [data-sim]"); await some(page); assert.strictEqual(await page.isChecked(cx), true);
  await page.uncheck(cx); assert.strictEqual(await page.locator(".cf18").count(), 0, "desmarcar não pergunta"); assert.deepStrictEqual(erros, []); await ctx.close();
});
