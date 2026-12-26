// Texto do meme nos players (vídeo, vídeo em pé e foto): 3 linhas, "ver mais" / "ver menos", sem mexer no tamanho do player nem nos avisos de época.
const test = require("node:test"), assert = require("node:assert"), http = require("node:http"), fs = require("node:fs"), path = require("node:path");
let chromium = null; try { ({ chromium } = require("playwright")); } catch { /* sem Playwright os testes são pulados */ }
const RAIZ = path.join(__dirname, ".."), MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const opts = { skip: chromium ? false : "Playwright não instalado" };
let nav, srv, base;
test.before(async () => {
  if (!chromium) return;
  srv = http.createServer((q, r) => { const a = path.join(RAIZ, decodeURIComponent(new URL(q.url, "http://x").pathname)); if (!a.startsWith(RAIZ) || !fs.existsSync(a) || fs.statSync(a).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[path.extname(a)] || "application/octet-stream" }); fs.createReadStream(a).pipe(r); });
  await new Promise((ok) => srv.listen(0, "127.0.0.1", ok)); base = `http://127.0.0.1:${srv.address().port}`; nav = await chromium.launch();
});
test.after(async () => { await nav?.close(); srv?.close(); });
for (const [nome, w, h, cel] of [["celular", 390, 844, true], ["computador", 1280, 900, false]]) test(`${nome}: em todos os players o texto grande fecha (3 linhas no celular), abre, fecha e não muda o player`, opts, async () => {
  const ctx = await nav.newContext({ viewport: { width: w, height: h }, isMobile: cel, hasTouch: cel }); await ctx.addInitScript(() => localStorage.setItem("ns_convidado", "1"));
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort()); await ctx.route("**/api/**", (r) => r.fulfill({ status: 404, contentType: "application/json", body: "{}" }));
  const page = await ctx.newPage(), erros = []; page.on("pageerror", (e) => erros.push(e.message)); await page.goto(base + "/index.html"); await page.waitForFunction(() => typeof openViewer === "function" && typeof ALERTAS !== "undefined");
  const r = await page.evaluate(async () => {
    const dorme = (ms) => new Promise((ok) => setTimeout(ok, ms)), V = MEMES.find((m) => m.yt && !m.vert), F = MEMES.find((m) => m.tipo === "foto" && m.img), ruins = [], grande = "Este é um texto bem comprido para testar o player. ".repeat(20).trim(); let n = 0;
    const casos = []; for (const y of [2002, 2005, 2008, 2010, 2014, 2020]) casos.push(["video" + y, { ...V, y, vertFixo: false }]);
    casos.push(["em pe", { ...V, y: 2023, vert: true }]); for (const k of ["fotolog", "orkut", "tumblr", "flogao", "flickr", "weheartit", "pinterest", "ig15", "ig"]) casos.push([k, { ...F, y: 2012, __rede: k }]);
    for (const [k, m0] of casos) {
      const abre = async (d) => { closeViewer(); const m = { ...m0, id: "t-" + k, d, cuidado: null }; VW = { m, el: document.createElement("div"), key() {} }; openViewer(m); await dorme(400); return document.querySelector(".vw"); };
      const mid = (el) => { const q = (el.querySelector(".tkv") || el.querySelector(".vp-stage") || el.querySelector(".pimg")).getBoundingClientRect(); return [Math.round(q.width), Math.round(q.height)].join("x"); };
      let el = await abre("Texto curto."); if (!el.querySelector(".dsc-b").hidden) ruins.push(k + ": botão no texto curto"); const curto = mid(el), sobra = (e) => { const j = e.querySelector(".vw-win"); return j.scrollWidth - j.clientWidth; }, sobra0 = sobra(el);
      el = await abre(grande); n++; const t = el.querySelector(".dsc"), b = el.querySelector(".dsc-b"), lh = parseFloat(getComputedStyle(t).lineHeight) || parseFloat(getComputedStyle(t).fontSize) * 1.3, fechado = t.getBoundingClientRect().height, tam = mid(el);
      if (b.hidden || b.textContent !== "ver mais") ruins.push(k + ": sem ver mais"); const lin = innerWidth > 700 && t.clientWidth > 480 ? 2 : 3; if (fechado > lh * lin + 4 || fechado < lh * (lin - .5)) ruins.push(k + ": altura " + fechado + " linha " + lh);
      if (Math.abs(+tam.split("x")[1] - +curto.split("x")[1]) > 70) ruins.push(k + ": player " + curto + " -> " + tam);
      const c = b.getBoundingClientRect(); if (c.height < 24) ruins.push(k + ": botão baixo");
      b.click(); await dorme(60); if (b.textContent !== "ver menos" || b.getAttribute("aria-expanded") !== "true" || t.scrollHeight > t.clientHeight + 2 || t.getBoundingClientRect().height < lh * 4) ruins.push(k + ": não abriu"); if (mid(el) !== tam) ruins.push(k + ": abrir mudou o player " + tam + " -> " + mid(el));
      if (sobra(el) > sobra0 + 1) ruins.push(k + ": passou da largura");
      document.querySelectorAll(".etoast").forEach((e) => e.remove()); mostrarAlerta(el, VW.m, ALERTAS[0]); const a = document.querySelector(".etoast"); if (a) { a.style.animation = "none"; const q = a.getBoundingClientRect(); if (q.left < -1 || q.right > innerWidth + 1 || q.height > 220) ruins.push(k + ": aviso fora"); if (q.bottom > innerHeight + 1 || q.top < -1) ruins.push(k + ": aviso fora da tela com o texto aberto " + Math.round(q.top)); }
      b.click(); await dorme(60); if (b.textContent !== "ver mais" || Math.abs(t.getBoundingClientRect().height - fechado) > 1 || mid(el) !== tam) ruins.push(k + ": não fechou");
    }
    return { ruins, n };
  });
  assert.deepStrictEqual(r.ruins, []); assert.strictEqual(r.n, 16); assert.deepStrictEqual(erros, []); await ctx.close();
});
