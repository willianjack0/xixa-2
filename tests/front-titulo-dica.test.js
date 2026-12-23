// Sugestão de como escrever o título do meme no "Enviar meme": as mesmas regras do painel (titulo-dica.js).
const test = require("node:test"), assert = require("node:assert"), http = require("node:http"), fs = require("node:fs"), path = require("node:path");
let chromium = null; try { ({ chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright")); } catch { /* sem playwright */ }
const RAIZ = path.join(__dirname, ".."), MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const opts = { skip: chromium ? false : "playwright não instalado", timeout: 60000 }; let srv, nav, base;
test.before(async () => { if (!chromium) return; srv = http.createServer((q, r) => { let u = decodeURIComponent(new URL(q.url, "http://x").pathname); if (u.endsWith("/")) u += "index.html"; const a = path.join(RAIZ, u); if (!a.startsWith(RAIZ) || !fs.existsSync(a) || fs.statSync(a).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[path.extname(a)] || "application/octet-stream" }); fs.createReadStream(a).pipe(r); }); await new Promise((ok) => srv.listen(0, "127.0.0.1", ok)); base = `http://127.0.0.1:${srv.address().port}`; nav = await chromium.launch(); });
test.after(async () => { await nav?.close(); srv?.close(); });
for (const [w, tema] of [[1280, "light"], [360, "dark"]]) test(`enviar meme ${w}px ${tema}: a sugestão do título abre na primeira vez, "Entendi" guarda a escolha e o "i" abre de novo`, opts, async () => {
  const ctx = await nav.newContext({ viewport: { width: w, height: 850 } }); await ctx.addInitScript((t) => localStorage.setItem("ns_theme", t), tema);
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  const PAT = { id: "banda_larga", nome: "Banda larga", xp_minimo: 150, cor: "#2fbf5b" };
  await ctx.route("**/api/**", (r) => { const p = new URL(r.request().url()).pathname, j = (o) => r.fulfill({ contentType: "application/json", body: JSON.stringify(o) });
    if (p === "/api/eu") return j({ usuario: { id: 1, apelido: "Ana", cadastro_completo: true }, papel: "usuario", csrf: "t", patente: PAT, moedas: 1, xp: 200 });
    if (p === "/api/carteira") return j({ usuario: { id: 1, apelido: "Ana" }, moedas: 1, xp: 200, patente: PAT, pacotes: [], cartas: {} }); return j({ itens: [], items: [], total: 0 }); });
  const page = await ctx.newPage(), erros = []; page.on("pageerror", (e) => erros.push(e.message));
  const abre = async () => { await page.goto(base + "/index.html"); await page.waitForFunction(() => typeof ECO !== "undefined" && ECO.pronto === true); await page.evaluate(() => openSubmit()); await page.waitForSelector("#sN"); };
  await abre(); assert.match(await page.innerText(".ti-info"), /Luva de Pedreiro: Receba![^]*Tiririca - Florentina[^]*Pânico na TV \| Jô Suado[^]*só uma sugestão/);
  assert.ok(await page.evaluate(() => { const i = document.querySelector(".ti-info").getBoundingClientRect(), s = document.querySelector("#sN").getBoundingClientRect(); return i.left >= 0 && i.right <= innerWidth && i.bottom <= s.top + 1 && document.documentElement.scrollWidth <= innerWidth; }), "acima do campo, sem vazar");
  if (process.env.SHOT) { await page.$eval("#sNt", (e) => e.scrollIntoView({ block: "center" })); await page.screenshot({ path: `${process.env.SHOT}-${w}.png` }); }
  const toque = await page.$eval(".ti-i", (e) => { e.scrollIntoView({ block: "center" }); const b = e.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2; return [[0, -21], [0, 21], [21, 0]].every(([a, c]) => document.elementFromPoint(x + a, y + c) === e); }); assert.ok(toque, "área de toque de 44px");
  await page.click(".ti-ok"); assert.ok(await page.isHidden(".ti-info")); assert.strictEqual(await page.getAttribute(".ti-i", "aria-expanded"), "false"); assert.ok(await page.isVisible("#sN"));
  await abre(); assert.ok(await page.isHidden(".ti-info"), "não abre mais sozinho"); await page.click(".ti-i"); assert.ok(await page.isVisible(".ti-info")); await page.click(".ti-i"); assert.ok(await page.isHidden(".ti-info"));
  assert.deepStrictEqual(erros, []); await ctx.close();
});
