// Toda categoria tem o próprio ícone (nada de cair no filme de "Vídeos"), no site e no painel; no menu Categorias a LGBTQIAPN+ segue com a bandeira.
// Roda com arquivo explícito: node --test tests/front-icones-categorias.test.js (sem Playwright os testes são pulados)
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

const CATS = ["Vídeos", "TV", "Música", "Cultura", "Zoeira", "Imagens", "Esportes", "LGBTQIAPN+", "Política", "Games"];
async function abrir(url) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 850 }, serviceWorkers: "block" });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (r) => r.fulfill({ status: 404, contentType: "application/json", body: "{}" }));
  await ctx.addInitScript(() => { try { localStorage.setItem("ns_convidado", "1"); localStorage.setItem("ns_imersiva", "0"); } catch (e) {} });
  const page = await ctx.newPage(); await page.goto(base + url);
  return { ctx, page };
}

test("site: ícone próprio e diferente em cada categoria; início e linha do tempo", opts, async () => {
  const { ctx, page } = await abrir("/index.html?ver=todos");
  const r = await page.evaluate((cs) => cs.map((c) => [c, CAT_IC[c], !!ICONS[CAT_IC[c]]]), CATS);
  assert.ok(r.every(([, k, ok]) => k && ok), JSON.stringify(r));
  assert.strictEqual(new Set(r.map((x) => x[1])).size, CATS.length);
  // dois memes viram dessas categorias: chips da página inicial e do envio
  const chips = await page.evaluate(() => { ALL[0].c = "Política"; ALL[1].c = "LGBTQIAPN+"; ALL.forEach((m) => delete m.cs); pickCat("Todas"); renderGrid();
    return [...document.querySelectorAll("#chips .chip")].map((b) => [b.textContent.trim(), b.querySelector("svg").innerHTML]); });
  const filme = await page.evaluate(() => { const d = document.createElement("div"); d.innerHTML = icon("video"); return d.querySelector("svg").innerHTML; });
  for (const c of ["Política", "LGBTQIAPN+"]) { const x = chips.find(([t]) => t === c); assert.ok(x, c); assert.notStrictEqual(x[1], filme, c); }
  // menu Categorias: a LGBTQIAPN+ continua com a bandeira
  assert.ok(await page.evaluate(() => { const x = menuCategorias().find((i) => i.label === ALA_CAT); return x.pre === ALA_BANDEIRA && !x.ic; }));
  await ctx.close();
  const l = await abrir("/linha-do-tempo.html");
  assert.ok(await l.page.evaluate((cs) => cs.every((c) => ICONS[CAT_IC[c]]), CATS));
  await l.ctx.close();
});

test("painel: as categorias do cadastro têm ícone", () => {
  const js = fs.readFileSync(path.join(RAIZ, "seppzone/admin.js"), "utf8");
  const mapa = new Function(js.match(/const ICONES_CAT = \{[\s\S]*?\n\};/)[0] + "return ICONES_CAT")();
  assert.deepStrictEqual(Object.keys(mapa), CATS);
  assert.strictEqual(new Set(Object.values(mapa)).size, CATS.length);
});
