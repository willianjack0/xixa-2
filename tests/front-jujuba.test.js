// Jujuba escondida: página e cor do dia, e o lugar sorteado, que não pode cobrir texto, imagem, vídeo, botão, link ou campo.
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
async function abrir(url, { w = 1280, h = 900, toque = false, tema = "light" } = {}) {
  const ctx = await nav.newContext({ viewport: { width: w, height: h }, hasTouch: toque, isMobile: toque });
  await ctx.addInitScript((t) => { localStorage.setItem("ns_convidado", "1"); localStorage.setItem("ns_theme", t); }, tema);
  await ctx.route("**/api/**", (r) => r.fulfill({ status: 404, contentType: "application/json", body: "{}" })); await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  const page = await ctx.newPage(), erros = []; page.on("pageerror", (e) => erros.push(e.message)); await page.goto(base + url); await page.waitForSelector(".hd"); return { ctx, page, erros };
}
const esconder = async (page) => { await page.evaluate(() => { const h = jujubaDeHoje(); window.jujubaDeHoje = () => ({ ...h, pagina: paginaDaJujuba() }); esconderJujuba(); }); await page.waitForSelector(".jjb", { state: "attached", timeout: 20000 }); };

test("a cada 12 dias passa por todas as páginas, sem repetir a de ontem, e a cor muda todo dia", opts, async () => {
  const { ctx, page } = await abrir("/sobre.html");
  const r = await page.evaluate(() => { const L = []; for (let i = 0; i < 1200; i++) L.push(jujubaDeHoje(new Date(Date.UTC(2026, 11, 25 + i, 12)).toISOString().slice(0, 10))); return { L, P: Object.keys(JUJUBA_PAGINAS), ini: Math.floor(Date.UTC(2026, 11, 25) / 864e5) }; });
  assert.strictEqual(r.P.length, 12); const pula = (12 - r.ini % 12) % 12;
  for (let i = 1; i < r.L.length; i++) { assert.notStrictEqual(r.L[i].pagina, r.L[i - 1].pagina); assert.strictEqual(r.L[i].cor, (r.L[i - 1].cor + 1) % 6); }
  for (let i = pula; i + 12 <= r.L.length; i += 12) assert.strictEqual(new Set(r.L.slice(i, i + 12).map((x) => x.pagina)).size, 12);
  await ctx.close();
});
for (const [nome, o] of [["computador", {}], ["celular", { w: 390, h: 844, toque: true }]]) test(`${nome}: em qualquer sorteio ela não cobre texto, imagem, botão nem link, e dá para tocar`, opts, async () => {
  for (const url of ["/index.html", "/linha-do-tempo.html", "/memepedia.html", "/meme.html?id=dorgas-mano", "/sobre.html", "/enviar-arte.html", "/termos.html", "/desenvolvedores.html"]) {
    const { ctx, page, erros } = await abrir(url, o); await esconder(page);
    const r = await page.evaluate(() => {
      // conferência por outro caminho, sem usar a lista do jujuba.js
      const vis = (e) => e.checkVisibility({ visibilityProperty: true }) && !e.closest("#ecooff,.jjb,.hd,.ns-topo,.ceu,.meio,.limiar,.ceu-lista,.rays-wrap,.ft-inferno"), T = [], g = document.createRange(), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      // só a parte que aparece: o que sobra de uma faixa que rola (código, carrossel) não está na tela
      const parte = (q, e) => { let l = q.left, t = q.top, r = q.right, b = q.bottom; for (; e && e !== document.body; e = e.parentElement) { const c = getComputedStyle(e); if (c.overflowX !== "visible" || c.overflowY !== "visible") { const k = e.getBoundingClientRect(); l = Math.max(l, k.left); t = Math.max(t, k.top); r = Math.min(r, k.right); b = Math.min(b, k.bottom); } } return { left: l, top: t, right: r, bottom: b, width: Math.max(0, r - l), height: Math.max(0, b - t) }; };
      while (w.nextNode()) { const n = w.currentNode; if (n.data.trim() && !/^(SCRIPT|STYLE)$/.test(n.parentElement.tagName) && vis(n.parentElement)) { g.selectNodeContents(n); for (const q of g.getClientRects()) T.push([parte(q, n.parentElement), n.data.trim().slice(0, 30)]); } }
      for (const e of document.querySelectorAll("img,video,iframe,canvas,button,a,input,select,textarea")) if (vis(e)) for (const q of e.getClientRects()) T.push([parte(q, e.parentElement), e.tagName + "." + e.className]);
      const L = Jujuba.ocupados(), ruins = []; let n = 0, alto = 1, baixo = 0; const H = document.documentElement.scrollHeight, W = innerWidth;
      for (let i = 0; i < 80; i++) { const p = Jujuba.lugar("s" + i, L); if (!p) continue; n++; alto = Math.min(alto, p.y / H); baixo = Math.max(baixo, p.y / H); const x = p.x, y = p.y - scrollY; if (x < 0 || x + p.a > W) ruins.push("fora"); for (const [q, t] of T) if (q.width && q.height && x < q.right && x + p.a > q.left && y < q.bottom && y + p.a > q.top) ruins.push(t); }
      return { n, ruins: [...new Set(ruins)], espalha: baixo - alto, rola: document.documentElement.scrollWidth <= innerWidth };
    });
    assert.strictEqual(r.n, 80, url); assert.deepStrictEqual(r.ruins, [], url); assert.ok(r.espalha > .4, `${url}: ${r.espalha}`); assert.ok(r.rola, url);
    await page.locator(".jjb").scrollIntoViewIfNeeded(); const b = await page.locator(".jjb").boundingBox(); assert.ok(b.width >= 28 && b.height >= 28);
    await page.addStyleTag({ content: "#ecooff{display:none}" }); // API simulada: o aviso de sem conexão não pode tapar o clique
    await page.locator(".jjb").click(); await page.waitForFunction(() => !document.querySelector(".jjb")); assert.deepStrictEqual(erros, [], url); await ctx.close();
  }
});
test("cor de verdade nos dois modos: sem transparência nem mistura com o fundo", opts, async () => {
  const cores = [];
  for (const tema of ["light", "dark"]) {
    const { ctx, page } = await abrir("/sobre.html", { tema }); await esconder(page);
    cores.push(await page.evaluate(() => { const b = document.querySelector(".jjb"); let o = 1; for (let e = b; e; e = e.parentElement) { const c = getComputedStyle(e); o *= +c.opacity; if (c.mixBlendMode !== "normal" || c.filter !== "none") o = -1; } return [o, b.innerHTML]; })); await ctx.close();
  }
  assert.strictEqual(cores[0][0], 1); assert.deepStrictEqual(cores[0], cores[1]);
});
test("a página mudou de tamanho e algo encostou nela: vai para outro lugar livre", opts, async () => {
  const { ctx, page } = await abrir("/sobre.html"); await esconder(page);
  await page.evaluate(() => { const r = document.querySelector(".jjb").getBoundingClientRect(), d = document.createElement("div"); d.id = "tapa"; d.textContent = "texto novo em cima ".repeat(30); d.style.cssText = `position:absolute;left:${Math.max(0, r.left - 60)}px;top:${r.top + scrollY - 40}px;width:200px;height:120px;overflow:hidden`; document.body.appendChild(d); document.querySelector("main").style.paddingBottom = "300px"; });
  await page.waitForFunction(() => { const a = document.querySelector(".jjb").getBoundingClientRect(), t = document.getElementById("tapa").getBoundingClientRect(); return a.right <= t.left || a.left >= t.right || a.bottom <= t.top || a.top >= t.bottom; }, null, { timeout: 10000 }); await ctx.close();
});
test("fora da página do dia, no painel, na entrada e no 404 ela nem é carregada", opts, async () => {
  const { ctx, page } = await abrir("/sobre.html"); await page.evaluate(() => { window.jujubaDeHoje = () => ({ dia: diaJujuba(), pagina: "termos", cor: 0 }); esconderJujuba(); }); await page.waitForTimeout(1500);
  assert.strictEqual(await page.evaluate(() => !!window.Jujuba || !!document.querySelector(".jjb")), false);
  assert.strictEqual(await page.evaluate(() => ["/seppzone/", "/entrar.html", "/404.html", "/dashboard/"].some((p) => Object.values(JUJUBA_PAGINAS).some((r) => r.test(p)))), false); await ctx.close();
});
