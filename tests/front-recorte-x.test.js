// Vídeo do X: a explicação e o recorte (16:9, quadrado, vertical) no "Enviar meme", no painel e no player.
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
  srv = await new Promise((ok) => { const s = http.createServer((q, r) => { let u = decodeURIComponent(new URL(q.url, "http://x").pathname); if (u.endsWith("/")) u += "index.html"; const a = path.join(RAIZ, u);
    if (!a.startsWith(RAIZ) || !fs.existsSync(a) || fs.statSync(a).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[path.extname(a)] || "application/octet-stream" }); fs.createReadStream(a).pipe(r); }).listen(0, "127.0.0.1", () => ok(s)); });
  base = `http://127.0.0.1:${srv.address().port}`; nav = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}); });
test.after(async () => { await nav?.close(); srv?.close(); });
const H = 640, LINK = "https://x.com/fulano/status/1234567890";
const POST = `<meta charset="utf-8"><body style="margin:0"><script>setTimeout(()=>parent.postMessage(JSON.stringify({"twttr.embed":{method:"twttr.private.resize",params:[{height:${H}}]}}),"*"),80)</script>`;
async function abrir(url, { w = 1280, tema = "light", fila = [], meme = null } = {}) {
  const ctx = await nav.newContext({ viewport: { width: w, height: 900 } }), st = { envio: null, patch: null };
  await ctx.addInitScript((t) => { try { localStorage.setItem("ns_theme", t); } catch { /* */ } }, tema);
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => (r.request().url().includes("platform.twitter.com/embed") ? r.fulfill({ contentType: "text/html", body: POST }) : r.abort()));
  const PAT = { id: "banda_larga", nome: "Banda larga", xp_minimo: 150, cor: "#2fbf5b" };
  await ctx.route("**/api/**", (r) => { const q = r.request(), p = new URL(q.url()).pathname, j = (o, s = 200) => r.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) }), corpo = () => JSON.parse(q.postData() || "{}");
    if (p === "/api/eu") return j({ usuario: { id: 1, apelido: "Ana", cadastro_completo: true }, papel: "admin", csrf: "t", patente: PAT, moedas: 1, xp: 200 });
    if (p === "/api/carteira") return j({ usuario: { id: 1, apelido: "Ana" }, moedas: 1, xp: 200, patente: PAT, pacotes: [], cartas: {} });
    if (p === "/api/envios" && q.method() === "POST") { st.envio = corpo(); return j({ ok: true }, 201); }
    if (p === "/api/envios/conferir") return j({ nivel: "ok", maior_pct: 0, semelhantes: [], na_fila: false });
    if (p === "/api/mod/fila") return j({ itens: fila });
    if (/^\/api\/mod\/fila\/\d+$/.test(p) || (/^\/api\/admin\/memes\/m1$/.test(p) && q.method() === "PATCH")) { st.patch = corpo(); return j({ ok: true, meme: { ...meme, ...st.patch }, envio: {} }); }
    if (p === "/api/admin/memes/m1") return j(meme);
    if (p === "/api/admin/memes") return j({ itens: meme ? [meme] : [], total: meme ? 1 : 0 });
    return j({ itens: [], items: [], total: 0 }); });
  const page = await ctx.newPage(), erros = []; page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + url); return { ctx, page, st, erros };
}
const enviar = async (o) => { const a = await abrir("/index.html", o); await a.page.waitForFunction(() => typeof ECO !== "undefined" && ECO.pronto === true); await a.page.evaluate(() => openSubmit()); await a.page.waitForSelector("#sU"); return a; };

for (const [w, tema] of [[1280, "light"], [360, "dark"]]) test(`enviar meme ${w}px ${tema}: link do X mostra a explicação e os 3 formatos; arrastar centraliza e o recorte vai no envio`, opts, async () => {
  const { ctx, page, st, erros } = await enviar({ w, tema });
  await page.fill("#sU", "https://youtu.be/AAAAAAAAAAA"); await page.waitForTimeout(200);
  assert.strictEqual(await page.$$eval(".rx", (l) => l.length), 0, "YouTube não tem recorte");
  await page.fill("#sU", LINK); await page.waitForSelector(".rx.ok");
  assert.match(await page.textContent(".rx-ex"), /O X não deixa outros sites tocarem só o vídeo/);
  assert.deepStrictEqual(await page.$$eval(".rx-f small", (l) => l.map((x) => x.textContent)), ["16:9", "1:1", "9:16"]);
  const razao = () => page.$eval(".rx-cx", (e) => { const b = e.getBoundingClientRect(); return b.width / b.height; });
  for (const [v, r] of [["16:9", 16 / 9], ["1:1", 1], ["9:16", 9 / 16]]) { await page.check(`.rx-f input[value="${v}"]`, { force: true }); assert.ok(Math.abs(await razao() - r) < .02, v); }
  assert.strictEqual(await page.isChecked('input[name=sV][value="true"]'), true, "vertical marca Vídeo vertical: Sim");
  await page.$eval(".rx-palco", (e) => e.scrollIntoView({ block: "center" }));
  const b = await (await page.$(".rx-pega")).boundingBox(), cx = b.x + b.width / 2, cy = b.y + b.height / 2;
  await page.mouse.move(cx, cy); await page.mouse.down(); await page.mouse.move(cx + 20, cy + 6, { steps: 4 }); await page.mouse.up();
  await page.focus(".rx-pega"); await page.keyboard.press("ArrowRight");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sem rolagem lateral");
  const alvos = await page.$$eval(".rx-f, .rx-b, .rx-z input", (l) => l.map((x) => x.getBoundingClientRect().height)); assert.ok(Math.min(...alvos) >= 44, "alvos de 44px " + alvos);
  await page.fill("#sN", "Meme do X"); await page.selectOption("#sY", "2015"); await page.click("#sGo");
  await page.waitForFunction(() => /Envio recebido/.test(document.getElementById("toast")?.textContent || ""));
  const c = st.envio.video_corte; assert.strictEqual(st.envio.vertical, true);
  assert.ok(Object.values(c).every(Number.isInteger) && c.H === H && c.w === 281 && c.h === 500 && c.x < 127 && c.y + c.h <= H && c.x + c.w <= 550, JSON.stringify(c));
  assert.deepStrictEqual(erros, []); await ctx.close();
});

test("enviar meme: sem mexer no recorte vai como automático, e trocar para o YouTube descarta o recorte", opts, async () => {
  for (const troca of [false, true]) {
    const { ctx, page, st } = await enviar();
    await page.fill("#sU", LINK); await page.waitForSelector(".rx.ok");
    if (troca) { await page.check('.rx-f input[value="1:1"]', { force: true }); await page.fill("#sU", "https://youtu.be/AAAAAAAAAAA"); }
    await page.fill("#sN", "Meme do X"); await page.selectOption("#sY", "2015"); await page.click("#sGo");
    await page.waitForFunction(() => /Envio recebido/.test(document.getElementById("toast")?.textContent || ""));
    assert.strictEqual("video_corte" in st.envio, false); await ctx.close();
  }
});

test("painel: ajustar envio e editar meme abrem no recorte salvo e só mandam o que mudou", opts, async () => {
  const corte = { y: 14, h: 499, H, x: 127, w: 281 };
  const a = await abrir("/seppzone/#moderacao", { fila: [{ id: 5, titulo: "Envio do X", ano: 2015, categoria: "Vídeos", categorias: [], url: LINK, tipo: "video", vertical: true, video_corte: corte, criado_em: "2026-12-20T10:00:00Z", autor: "Bia", meu_voto: null, votos: 0 }] });
  await a.page.click('.mod-item button:has-text("Ajustar envio")'); await a.page.waitForSelector("dialog .rx.ok");
  assert.strictEqual(await a.page.isChecked('dialog .rx-f input[value="9:16"]'), true);
  await a.page.check('dialog .rx-f input[value="16:9"]', { force: true }); await a.page.click('dialog button:has-text("Salvar ajuste")');
  await a.page.waitForFunction(() => !document.querySelector("dialog[open]"));
  assert.deepStrictEqual(Object.keys(a.st.patch).sort(), ["vertical", "video_corte"]); assert.strictEqual(a.st.patch.video_corte.w, 499); assert.deepStrictEqual(a.erros, []); await a.ctx.close();
});

test("painel: meme do X já publicado, ao clicar em Editar, abre a janela no recorte atual; salvar manda só o recorte", opts, async () => {
  const meme = { id: "m1", titulo: "Meme antigo do X", ano: 2015, categoria: "Vídeos", tipo: "video", status: "publicado", video_url: LINK, vertical: null, video_corte: { H, h: 281, y: 158 }, midias: [], categorias: [] };
  for (const w of [1280, 390]) {
    const { ctx, page, st, erros } = await abrir("/seppzone/#memes", { w, meme: { ...meme, video_direto: w === 390 } });
    await page.click('.meme-lin button:has-text("Editar")'); await page.waitForSelector("dialog .rx.ok");
    assert.match(await page.textContent("dialog .rx-ex"), /O X não deixa outros sites/);
    assert.strictEqual(await page.isVisible("text=ainda toca o vídeo direto"), w === 390, "aviso só no meme que tem o vídeo direto");
    assert.strictEqual(await page.isChecked('dialog .rx-f input[value="16:9"]'), true);
    await page.click('dialog button:has-text("Salvar meme")'); await page.waitForFunction(() => !document.querySelector("dialog[open]")); assert.strictEqual(st.patch, null, "sem mexer, nada muda");
    await page.click('.meme-lin button:has-text("Editar")'); await page.waitForSelector("dialog .rx.ok");
    await page.check('dialog .rx-f input[value="1:1"]', { force: true });
    if (process.env.SHOT) { await page.$eval("dialog .rx", (e) => e.scrollIntoView({ block: "start" })); await page.screenshot({ path: `${process.env.SHOT}-${w}.png` }); }
    await page.click('dialog button:has-text("Salvar meme")'); await page.waitForFunction(() => !document.querySelector("dialog[open]"));
    assert.strictEqual(st.patch.video_corte.h, 499); assert.deepStrictEqual(Object.keys(st.patch).sort(), ["vertical", "video_corte"]);
    assert.deepStrictEqual(erros, []); await ctx.close();
  }
});

test("player: o recorte vertical mostra só a caixa escolhida; o antigo, sem x e w, continua com a largura toda", opts, async () => {
  const { ctx, page } = await abrir("/index.html"); await page.waitForFunction(() => typeof corteX === "function");
  const r = await page.evaluate(() => [corteX({ y: 14, h: 499, H: 640, x: 127, w: 281 }, 650), corteX({ y: 158, h: 281, H: 568 }, 568), corteX(null, 640)]);
  assert.deepStrictEqual(r, [{ y: 24, vh: 499, x: 127, vw: 281 }, { y: 158, vh: 281, x: 18, vw: 499 }, { y: 232, vh: 281, x: 18, vw: 499 }]); await ctx.close();
});

test("post do X nunca fica com visibility/display escondido enquanto carrega (o navegador não desenha, e o X não monta o post)", opts, async () => {
  const css = fs.readFileSync(path.join(__dirname, "..", "recorte-x.css"), "utf8");
  for (const r of css.match(/[^{}]*\.rx-post[^{}]*\{[^}]*\}/g)) assert.doesNotMatch(r.replace(/\/\*[^]*?\*\//g, ""), /visibility:\s*hidden|display:\s*none/);
});
