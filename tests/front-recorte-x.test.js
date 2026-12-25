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
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64"), MINI = { caminho: "midias/envio-0123456789ab.webp", largura: 640, altura: 360 };
const H = 640, LINK = "https://x.com/fulano/status/1234567890";
const POST = `<meta charset="utf-8"><body style="margin:0"><script>setTimeout(()=>parent.postMessage(JSON.stringify({"twttr.embed":{method:"twttr.private.resize",params:[{height:${H}}]}}),"*"),80)</script>`;
// post parecido com o do X, com o vídeo em pé no lugar certo; cresce depois se `depois` vier
const VERT = { x: 127, w: 281, h: 499 };
const postX = (h, depois) => `<meta charset="utf-8"><body style="margin:0;background:#15202b;color:#fff;font:16px sans-serif"><p style="margin:0;padding:20px">Fulano @fulano<br>Olha esse vídeo</p><div style="position:absolute;left:${VERT.x}px;bottom:127px;width:${VERT.w}px;height:${VERT.h}px;background:linear-gradient(#e94,#94e);border-radius:12px;display:grid;place-items:center;font-size:60px">▶</div><script>const t=(h)=>{document.body.style.height=h+"px";document.body.style.position="relative";parent.postMessage(JSON.stringify({"twttr.embed":{method:"twttr.private.resize",params:[{height:h}]}}),"*")};setTimeout(()=>t(${h}),80);${depois ? `window.addEventListener("message",e=>{if(e.data==="cresce")t(${depois})})` : ""}</script>`;
async function abrir(url, { w = 1280, tema = "light", fila = [], meme = null, toque = false, alto = 900, post = null, falhaImg = false } = {}) {
  const ctx = await nav.newContext({ viewport: { width: w, height: alto }, hasTouch: toque, isMobile: toque }), st = { envio: null, patch: null };
  await ctx.addInitScript((t) => { try { localStorage.setItem("ns_theme", t); } catch { /* */ } }, tema);
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => (r.request().url().includes("platform.twitter.com/embed") ? r.fulfill({ contentType: "text/html", body: post || POST }) : r.abort()));
  const PAT = { id: "banda_larga", nome: "Banda larga", xp_minimo: 150, cor: "#2fbf5b" };
  await ctx.route("**/api/**", (r) => { const q = r.request(), p = new URL(q.url()).pathname, j = (o, s = 200) => r.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) }), corpo = () => JSON.parse(q.postData() || "{}");
    if (p === "/api/eu") return j({ usuario: { id: 1, apelido: "Ana", cadastro_completo: true }, papel: "admin", csrf: "t", patente: PAT, moedas: 1, xp: 200 });
    if (p === "/api/carteira") return j({ usuario: { id: 1, apelido: "Ana" }, moedas: 1, xp: 200, patente: PAT, pacotes: [], cartas: {} });
    if (p === "/api/envios" && q.method() === "POST") { st.envio = corpo(); return j({ ok: true }, 201); }
    if (p === "/api/envios/imagem" || p === "/api/admin/uploads/imagem") { st.subiu = (st.subiu || 0) + 1; return j(falhaImg ? { erro: "não consegui ler o arquivo" } : { ...MINI, bytes: 10, bytes_original: 20 }, falhaImg ? 400 : 201); }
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
  const alvos = await page.$$eval(".rx-f, .rx-b, .rx-k, .rx-z input", (l) => l.filter((x) => x.getClientRects().length).map((x) => x.getBoundingClientRect().height)); assert.ok(Math.min(...alvos) >= 44, "alvos de 44px " + alvos);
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

// ---- celular: o ajuste é em tela cheia, com um dedo para mover e dois para o zoom ----
const H2 = 760, CERTO = { y: H2 - 127 - 500, x: 127, w: 281 };
async function dedos(page) { const c = await page.context().newCDPSession(page); const m = (type, l) => c.send("Input.dispatchTouchEvent", { type, touchPoints: l.map(([x, y], id) => ({ x, y, id })) });
  return async (de, para, n = 8) => { await m("touchStart", de); for (let i = 1; i <= n; i++) await m("touchMove", de.map(([x, y], k) => [x + (para[k][0] - x) * i / n, y + (para[k][1] - y) * i / n])); await m("touchEnd", []); await page.waitForTimeout(60); }; }
const meio = async (page) => { const b = await (await page.$(".rx-pega")).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2, b]; };

test("celular: na página a caixa não prende a rolagem; o ajuste abre em tela cheia, move com um dedo, dá zoom com dois e volta com Pronto", opts, async () => {
  for (const [w, alto, tema] of [[390, 780, "dark"], [320, 568, "light"], [780, 390, "dark"]]) {
    const { ctx, page, st, erros } = await enviar({ w, alto, tema, toque: true, post: postX(H2) }), g = await dedos(page);
    await page.fill("#sU", LINK); await page.waitForSelector(".rx.ok"); await page.check('.rx-f input[value="9:16"]', { force: true }); await page.$eval(".rx-palco", (e) => e.scrollIntoView({ block: "center" })); await page.waitForTimeout(150);
    const pos = () => page.$eval(".rx-palco", (e) => e.getBoundingClientRect().top), tr = () => page.$eval(".rx-post", (e) => e.style.transform), t0 = await tr(), p0 = await pos(); let [cx, cy] = await meio(page);
    await g([[cx, cy + 40]], [[cx, cy - 60]]); await page.waitForTimeout(300); assert.ok(await pos() < p0 - 30, `${w}: a página rola com o dedo em cima da caixa`); assert.strictEqual(await tr(), t0, "sem mexer no vídeo");
    if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}-pag-${w}.png` });
    await page.click(".rx-abre"); const ed = await page.$eval(".rx-ed", (e) => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height, e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1]; }); assert.deepStrictEqual(ed, [0, 0, w, alto, true], "tela cheia, sem sobra");
    const alvos = await page.$$eval(".rx-ed button, .rx-f, .rx-z input", (l) => l.filter((e) => e.offsetParent !== null || e.getClientRects().length).map((e) => { const b = e.getBoundingClientRect(); return [e.className || e.type, Math.round(b.width), Math.round(b.height), b.left >= 0 && b.right <= innerWidth && b.bottom <= innerHeight && b.top >= 0]; })); assert.ok(alvos.length >= 13 && alvos.every((x) => x[1] >= 44 && x[2] >= 44 && x[3]), JSON.stringify(alvos));
    const ler = () => page.evaluate(() => ENV_RX.ctl.ler());
    // sai do lugar com um dedo e volta: encaixa no centro sozinho mesmo errando por alguns pixels
    [cx, cy] = await meio(page); await g([[cx, cy]], [[cx + 60, cy + 25]]); const fora = await ler(); assert.ok(fora.x < CERTO.x - 20 && fora.y < CERTO.y - 5, JSON.stringify(fora));
    if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}-fora-${w}.png` });
    await g([[cx + 60, cy + 25]], [[cx + 2, cy + 2]]); const c = await ler(); assert.deepStrictEqual({ y: c.y, x: c.x, w: c.w }, CERTO, "encaixou");
    // dois dedos: afasta aumenta o vídeo (recorte menor), sem pular quando um dedo sai
    const d = Math.min(60, alto / 8); await g([[cx - d, cy], [cx + d, cy]], [[cx - d * 1.6, cy], [cx + d * 1.6, cy]]); const zz = await ler(); assert.ok(zz.w > 150 && zz.w < 200, "zoom " + zz.w); assert.ok(Math.abs(zz.x + zz.w / 2 - 267) < 10, "em volta do meio dos dedos");
    if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}-zoom-${w}.png` });
    const antes = await ler(); await page.click('.rx-st button[aria-label="Mover para a direita"]'); assert.strictEqual((await ler()).x, antes.x - 2, "seta: ajuste fino");
    await page.click('.rx-b:has-text("Centralizar sozinho")'); assert.strictEqual((await ler()).w, 281);
    await page.click(".rx-ok"); assert.strictEqual(await page.$eval(".rx-ed", (e) => e.classList.contains("cheio") || e.hasAttribute("popover")), false);
    // Cancelar volta ao que estava, inclusive o formato
    await page.click(".rx-abre"); await page.check('.rx-f input[value="1:1"]', { force: true }); [cx, cy] = await meio(page); await g([[cx, cy]], [[cx, cy + 50]]); await page.click('.rx-b:has-text("Cancelar")');
    assert.deepStrictEqual(await ler(), c); assert.ok(await page.isChecked('.rx-f input[value="9:16"]')); assert.ok(await page.isChecked('input[name=sV][value="true"]'));
    // Esc / voltar do aparelho fecha só o ajuste, nunca o formulário
    await page.click(".rx-abre"); await page.keyboard.press("Escape"); await page.waitForTimeout(80); assert.strictEqual(await page.$eval(".rx-ed", (e) => e.classList.contains("cheio")), false); assert.ok(await page.isVisible("#sU"));
    await page.fill("#sN", "Meme do X"); await page.selectOption("#sY", "2015"); await page.click("#sGo"); await page.waitForFunction(() => /Envio recebido/.test(document.getElementById("toast")?.textContent || "")); assert.deepStrictEqual(st.envio.video_corte, c);
    assert.deepStrictEqual(erros, []); await ctx.close();
  }
});

test("o post que termina de carregar no meio do ajuste não tira o vídeo do lugar", opts, async () => {
  const { ctx, page } = await enviar({ post: postX(H2, H2 + 90) }); await page.fill("#sU", LINK); await page.waitForSelector(".rx.ok"); await page.check('.rx-f input[value="9:16"]', { force: true });
  await page.focus(".rx-pega"); for (let i = 0; i < 6; i++) await page.keyboard.press("ArrowRight"); const a = await page.evaluate(() => ENV_RX.ctl.ler());
  await page.evaluate(() => document.querySelector(".rx-post").contentWindow.postMessage("cresce", "*")); await page.waitForTimeout(250); const b = await page.evaluate(() => ENV_RX.ctl.ler());
  assert.deepStrictEqual(b, { ...a, H: a.H + 90, y: a.y + 90 }); await ctx.close();
});

test("celular, painel e player: o ajuste abre por cima da janela e fecha voltando para ela", opts, async () => {
  const corte = { y: 14, h: 499, H: H2, x: 127, w: 281 };
  const { ctx, page, st } = await abrir("/seppzone/#moderacao", { w: 390, alto: 780, toque: true, post: postX(H2), fila: [{ id: 5, titulo: "Envio do X", ano: 2015, categoria: "Vídeos", categorias: [], url: LINK, tipo: "video", vertical: true, video_corte: corte, criado_em: "2026-12-20T10:00:00Z", autor: "Bia", meu_voto: null, votos: 0 }] });
  await page.click('.mod-item button:has-text("Ajustar envio")'); await page.waitForSelector("dialog .rx.ok"); await page.click("dialog .rx-abre");
  assert.strictEqual(await page.evaluate(() => { const e = document.elementFromPoint(195, 400); return !!e && !!e.closest(".rx-ed.cheio"); }), true, "por cima da janela");
  await page.click('.rx-b:has-text("Centralizar sozinho")'); await page.keyboard.press("Escape"); await page.waitForTimeout(100); assert.ok(await page.isVisible("dialog[open]"), "a janela continua aberta");
  await page.click('dialog button:has-text("Salvar ajuste")'); await page.waitForFunction(() => !document.querySelector("dialog[open]")); assert.deepStrictEqual(st.patch, { video_corte: { y: CERTO.y, h: 500, H: H2, x: 127, w: 281 } }); await ctx.close();
});

test("miniatura: o post do X sem o arquivo do vídeo usa a capa guardada", opts, async () => {
  const { ctx, page } = await abrir("/index.html"); await page.waitForFunction(() => typeof corteX === "function");
  const r = await page.evaluate((link) => { const um = (x) => { const m = { id: "z" }; memeDoServidor(m, { id: "z", titulo: "Z", ano: 2021, categoria: "TV", tipo: "video", video_url: link, midias: [], ...x }); return m.img; };
    return [um({ video_capa: "https://pbs.twimg.com/capa.jpg" }), um({}), um({ video_capa: "https://pbs.twimg.com/capa.jpg", midias: [{ tipo: "imagem", caminho: "midias/print.webp" }] })]; }, LINK);
  assert.strictEqual(r[0], "https://pbs.twimg.com/capa.jpg"); assert.match(r[1], /^\/api\/capa\?u=/); assert.strictEqual(r[2], "midias/print.webp", "a imagem do painel manda"); await ctx.close();
});

test("painel: meme do X sem miniatura avisa e recebe a imagem ali mesmo; com miniatura, não", opts, async () => {
  const meme = { id: "m1", titulo: "Do X", ano: 2015, categoria: "Vídeos", tipo: "video", status: "publicado", video_url: LINK, vertical: null, video_corte: null, midias: [], categorias: [] };
  for (const [w, x, ve] of [[390, {}, true], [1280, { tem_capa: true }, false], [1280, { midias: [{ tipo: "imagem", caminho: "midias/a.webp" }] }, false]]) {
    const { ctx, page, st, erros } = await abrir("/seppzone/#memes", { w, meme: { ...meme, ...x } }); await page.click('.meme-lin button:has-text("Editar")'); await page.waitForSelector("dialog .rx.ok");
    assert.strictEqual(await page.isVisible(".rx-capa"), ve, JSON.stringify(x));
    if (ve) { if (process.env.SHOT) { await page.$eval(".rx-capa", (e) => e.scrollIntoView({ block: "center" })); await page.screenshot({ path: `${process.env.SHOT}-capa.png` }); }
      await page.setInputFiles('.rx-capa input[type="file"]', { name: "p.png", mimeType: "image/png", buffer: PNG }); await page.waitForSelector(".rx-capa-v img", { state: "attached" }); assert.strictEqual(await page.isVisible(".rx-capa"), false);
      await page.click('dialog button:has-text("Salvar meme")'); await page.waitForFunction(() => !document.querySelector("dialog[open]")); assert.strictEqual(st.patch.midias.length, 1); assert.strictEqual(st.patch.midias[0].caminho, MINI.caminho); }
    else { await page.fill('dialog input[id*="video_url"]', "https://x.com/fulano/status/999999999"); if (x.tem_capa) assert.ok(await page.isVisible(".rx-capa"), "link novo: a capa guardada não vale mais"); }
    assert.deepStrictEqual(erros, []); await ctx.close(); }
});

// ---- miniatura no "Enviar meme": opcional, só no X ----
const mandar = async (page) => { await page.fill("#sN", "Meme do X"); await page.selectOption("#sY", "2015"); await page.click("#sGo"); await page.waitForFunction(() => /Envio recebido/.test(document.getElementById("toast")?.textContent || "")); };
for (const [w, tema, toque] of [[1280, "light", false], [360, "dark", true]]) test(`miniatura ${w}px ${tema}: só aparece no X, é opcional e vai no envio`, opts, async () => {
  const { ctx, page, st, erros } = await enviar({ w, tema, toque });
  await page.fill("#sU", "https://youtu.be/AAAAAAAAAAA"); assert.strictEqual(await page.isVisible(".xm"), false, "YouTube tem capa");
  await page.fill("#sU", LINK); await page.waitForSelector(".xm"); const t = await page.textContent(".xm"); assert.match(t, /não carrega sozinha/); assert.match(t, /Opcional/); assert.strictEqual(/Ctrl/.test(t), !toque);
  if (process.env.SHOT) { await page.waitForSelector(".rx.ok"); await page.$eval(".xm", (e) => e.scrollIntoView({ block: "center" })); await page.screenshot({ path: `${process.env.SHOT}-mini-${w}.png` }); }
  await page.setInputFiles("#sMf", { name: "print.png", mimeType: "image/png", buffer: PNG }); await page.waitForSelector(".xm.ok img", { state: "attached" });
  if (process.env.SHOT) { await page.$eval(".xm", (e) => e.scrollIntoView({ block: "center" })); await page.screenshot({ path: `${process.env.SHOT}-mini-ok-${w}.png` }); }
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); const alt = await page.$$eval(".xm button", (l) => l.map((b) => b.getBoundingClientRect().height)); assert.ok(alt.length === 2 && Math.min(...alt) >= 44, "" + alt);
  await mandar(page); assert.deepStrictEqual([st.envio.imagem, st.envio.imagem_largura, st.envio.imagem_altura, st.envio.tipo], [MINI.caminho, 640, 360, undefined]);
  assert.deepStrictEqual(erros, []); await ctx.close();
});

test("miniatura: sem ela o envio vai normal; Ctrl+V coloca; trocar o vídeo ou tirar a imagem descarta; erro não trava", opts, async () => {
  let a = await enviar(); await a.page.fill("#sU", LINK); await a.page.waitForSelector(".xm"); await mandar(a.page); assert.strictEqual("imagem" in a.st.envio, false); await a.ctx.close();
  const colar = (page) => page.evaluate(async (b) => { const d = new DataTransfer(); d.items.add(new File([Uint8Array.from(atob(b), (c) => c.charCodeAt(0))], "p.png", { type: "image/png" })); document.getElementById("sU").dispatchEvent(new ClipboardEvent("paste", { clipboardData: d, bubbles: true, cancelable: true })); }, PNG.toString("base64"));
  a = await enviar(); await a.page.fill("#sU", "https://youtu.be/AAAAAAAAAAA"); await colar(a.page); await a.page.waitForTimeout(150); assert.strictEqual(a.st.subiu, undefined, "fora do X não sobe nada");
  await a.page.fill("#sU", LINK); await a.page.waitForSelector(".xm"); await colar(a.page); await a.page.waitForSelector(".xm.ok"); await a.page.fill("#sU", LINK + "1"); await a.page.waitForSelector(".xm:not(.ok)");
  await colar(a.page); await a.page.waitForSelector(".xm.ok"); await a.page.click("#sMx"); await a.page.waitForSelector(".xm:not(.ok)"); await mandar(a.page); assert.strictEqual("imagem" in a.st.envio, false); await a.ctx.close();
  a = await enviar({ falhaImg: true }); await a.page.fill("#sU", LINK); await a.page.waitForSelector(".xm"); await colar(a.page); await a.page.waitForSelector(".xm-e.ruim"); assert.match(await a.page.textContent("#sMe"), /não consegui ler/); await mandar(a.page); assert.deepStrictEqual(a.erros, []); await a.ctx.close();
});

test("player: a explicação do X vem sempre fechada, abre só com o clique, e a caixa do recorte não existe mais (nem para o admin)", opts, async () => {
  const { ctx, page, erros } = await abrir("/index.html"); await page.waitForFunction(() => typeof SESSAO !== "undefined" && SESSAO && typeof openViewer === "function");
  for (const ano of [2006, 2008, 2011, 2014, 2023]) {
    await page.evaluate(([l, y]) => { const m = { id: "z" + y }; memeDoServidor(m, { id: "z" + y, titulo: "Z", ano: y, categoria: "TV", tipo: "video", video_url: l, midias: [] }); m.id = "z" + y; openViewer(m); }, [LINK, ano]);
    await page.waitForSelector(".xav"); assert.strictEqual(await page.isVisible(".xav p"), false, ano + ": fechada");
    assert.strictEqual(await page.$$eval(".vw", (l) => l.some((e) => /recorte autom|Ajustar recorte/.test(e.textContent))), false);
    await page.click(".xav summary"); assert.strictEqual(await page.isVisible(".xav p"), true, ano + ": abre");
    await page.evaluate(() => closeViewer());
  }
  assert.deepStrictEqual(erros, []); await ctx.close();
});
