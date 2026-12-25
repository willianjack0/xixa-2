// Vídeo caído: link do sino abre a lista no painel, trocar o link na própria linha, "Está tocando", e o visitante avisando de X, Instagram e TikTok.
const test = require("node:test"), assert = require("node:assert"), http = require("node:http"), fs = require("node:fs"), path = require("node:path");
let chromium = null; try { ({ chromium } = require("playwright")); } catch { /* sem Playwright os testes são pulados */ }
const RAIZ = path.join(__dirname, ".."), MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const opts = { skip: chromium ? false : "Playwright não instalado" }; let nav, srv, base;
test.before(async () => {
  if (!chromium) return;
  srv = http.createServer((q, r) => { let u = decodeURIComponent(new URL(q.url, "http://x").pathname); if (u.endsWith("/")) u += "index.html"; const a = path.join(RAIZ, u);
    if (!a.startsWith(RAIZ) || !fs.existsSync(a) || fs.statSync(a).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[path.extname(a)] || "application/octet-stream" }); fs.createReadStream(a).pipe(r); });
  await new Promise((ok) => srv.listen(0, "127.0.0.1", ok)); base = `http://127.0.0.1:${srv.address().port}`; nav = await chromium.launch();
});
test.after(async () => { await nav?.close(); srv?.close(); });
const TK = "https://www.tiktok.com/@fulano/video/7000000000000000001";
const LISTA = () => [{ id: "meme-tk", titulo: "Meme do TikTok", ano: 2023, rede: "tiktok", url: TK, hoje: true, motivo: "um visitante avisou que não abre", avisos: 2, fonte: "site" },
  { id: "meme-yt", titulo: "Meme do YouTube", ano: 2008, rede: "youtube", url: "https://www.youtube.com/watch?v=abcdefghijk", hoje: false, motivo: "removido ou privado", avisos: 1, fonte: "site" }];
async function abrir(url, { w = 1280, logado = false, tiktok } = {}) {
  const ctx = await nav.newContext({ viewport: { width: w, height: 900 } }), pedidos = [], erros = []; let itens = LISTA();
  await ctx.addInitScript(() => localStorage.setItem("ns_convidado", "1"));
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => (tiktok && r.request().url().includes("tiktok.com/player") ? r.fulfill({ contentType: "text/html", body: tiktok }) : r.abort()));
  await ctx.route("**/api/**", (r) => { const q = r.request(), p = new URL(q.url()).pathname, j = (o, st = 200) => r.fulfill({ status: st, contentType: "application/json", body: JSON.stringify(o) });
    if (q.method() !== "GET") pedidos.push([q.method(), p, JSON.parse(q.postData() || "{}")]);
    if (p === "/api/eu" && logado) return j({ autenticado: true, usuario: { id: 1, apelido: "chefe", papel: "admin", cadastro_completo: true }, papel: "admin", csrf: "tok" });
    if (p === "/api/admin/videos-bloqueados") return j({ conferido: false, erro: null, total: itens.length, itens });
    if (p === "/api/admin/videos-bloqueados/tocando") return j({ ok: true });
    if (/^\/api\/admin\/memes\/meme-/.test(p)) return JSON.parse(q.postData()).youtube_id === "ruim" ? j({ erro: "campos inválidos", campos: { youtube_id: "link do YouTube inválido" } }, 422) : j({ ok: true, meme: {} });
    if (/\/api\/(admin|mod|categorias)/.test(p)) return j({ itens: [] }); if (p === "/api/videos-bloqueados") return j({ ok: true }, 202); return j({}, 404); });
  const page = await ctx.newPage(); page.on("pageerror", (e) => erros.push(e.message)); await page.goto(base + url); return { ctx, page, pedidos, erros };
}
for (const w of [1280, 390]) test(`painel ${w}px: o link do sino abre a lista; troca o link na linha (rede ↔ YouTube); "Está tocando" tira da lista`, opts, async () => {
  const { ctx, page, pedidos, erros } = await abrir("/seppzone/#videos-caidos", { w, logado: true });
  await page.waitForSelector(".vt-lista .item"); assert.strictEqual(await page.locator(".vt-lista .item").count(), 2);
  assert.match(await page.textContent(".vt-lista .item >> nth=0"), /Caiu hoje/); assert.strictEqual(await page.getAttribute(".vt-lista .item >> nth=0 >> a", "href"), TK); assert.match(await page.textContent(".vt-lista .item >> nth=0 >> .meta a"), /Abrir no TikTok/);
  await page.waitForTimeout(700); const topo = await page.$eval(".vt-lista", (e) => e.getBoundingClientRect().top), rolou = await page.evaluate(() => scrollY); assert.ok(topo > 0 && topo < 560, `a lista já aparece na tela: ${topo}, rolou ${rolou}`);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sem rolagem lateral");
  const l0 = page.locator(".vt-lista .item").nth(0), trocar = async (v) => { await l0.locator("input").fill(v); await l0.getByRole("button", { name: "Trocar" }).click(); };
  await trocar(""); assert.match(await l0.locator(".erro").textContent(), /Cole o link/); await trocar(TK); assert.match(await l0.locator(".erro").textContent(), /não está abrindo/); assert.strictEqual(pedidos.length, 0);
  await trocar("ruim"); await page.waitForFunction(() => /inválido/.test(document.querySelector(".vt-form .erro").textContent)); assert.strictEqual(await l0.locator("input").getAttribute("aria-invalid"), "true");
  await trocar("https://youtu.be/zbnwWlrN5mo?t=12"); await page.waitForFunction(() => document.querySelectorAll(".vt-lista .item").length === 1);
  assert.deepStrictEqual(pedidos.at(-1), ["PATCH", "/api/admin/memes/meme-tk", { youtube_id: "https://youtu.be/zbnwWlrN5mo?t=12", video_url: null, fim: null }]);
  await page.getByRole("button", { name: "Está tocando: Meme do YouTube" }).click(); await page.waitForSelector(".vt-lista", { state: "detached" });
  assert.deepStrictEqual(pedidos.at(-1), ["POST", "/api/admin/videos-bloqueados/tocando", { meme_id: "meme-yt" }]); assert.deepStrictEqual(erros, []); await ctx.close();
});
test("painel: YouTube trocado por link de rede limpa o começo e o fim do vídeo antigo; com a aba já aberta o link do sino também funciona", opts, async () => {
  const { ctx, page, pedidos } = await abrir("/seppzone/#memes", { logado: true }); await page.waitForSelector("#p-memes .mem-filtros"); assert.strictEqual(await page.locator(".vt-lista").count(), 0);
  await page.evaluate(() => { location.hash = "videos-caidos"; }); await page.waitForSelector(".vt-lista .item");
  const l = page.locator(".vt-lista .item").nth(1); await l.locator("input").fill("https://www.instagram.com/reel/abc123/"); await l.getByRole("button", { name: "Trocar" }).click(); await page.waitForFunction(() => document.querySelectorAll(".vt-lista .item").length === 1);
  assert.deepStrictEqual(pedidos.at(-1)[2], { youtube_id: null, video_url: "https://www.instagram.com/reel/abc123/", fim: null, inicio: null }); await ctx.close();
});
const abrirMeme = (page, rede, vert) => page.evaluate(([rede, vert]) => { const m = { ...MEMES.find((x) => x.yt) }; delete m.yt; delete m.ini; delete m.fim; Object.assign(m, { id: "teste-" + rede.tipo, y: "2023", t: "Teste", rede, vert, vertFixo: true }); openViewer(m, { related: [] }); }, [rede, vert]);
test("visitante: X, Instagram e TikTok têm 'O vídeo não abre?'; avisa uma vez só e agradece; YouTube não mostra", opts, async () => {
  const { ctx, page, pedidos, erros } = await abrir("/memepedia.html", { w: 390 }); await page.waitForFunction(() => typeof openViewer === "function" && typeof MEMES !== "undefined");
  await page.addStyleTag({ content: "#ecooff{display:none!important}" }); // sem servidor no teste, o aviso de conexão fica por cima do rodapé
  for (const [rede, vert] of [[{ tipo: "tiktok", url: TK }, true], [{ tipo: "instagram", url: "https://www.instagram.com/reel/abc/" }, true], [{ tipo: "x", url: "https://x.com/a/status/1" }, false]]) {
    await abrirMeme(page, rede, vert); const b = page.locator(".vw .vna button"); await page.waitForTimeout(350); const r = await b.evaluate((e) => { const v = e.closest(".vna"), q = e.getBoundingClientRect(), bts = [...v.parentElement.querySelectorAll(".vb")].map((x) => x.getBoundingClientRect().bottom); return { h: e.offsetHeight, espaco: v.offsetHeight, encosta: Math.max(...bts) > q.top + 0.5, letra: parseFloat(getComputedStyle(e).fontSize) }; });
    assert.ok(r.h >= 44 && r.espaco <= 20 && !r.encosta && r.letra <= 11, "toque de 44 px sem ocupar espaço nem encostar nos botões: " + JSON.stringify(r)); await b.click();
    assert.match(await page.textContent(".vw .vna"), /Obrigado/); assert.strictEqual(await b.count(), 0); assert.deepStrictEqual(pedidos.at(-1), ["POST", "/api/videos-bloqueados", { meme_id: "teste-" + rede.tipo, motivo: "visitante" }]);
  }
  await abrirMeme(page, { tipo: "tiktok", url: TK }, true); await page.click(".vw .vna button"); assert.strictEqual(pedidos.filter((p) => p[2].meme_id === "teste-tiktok").length, 1, "não repete");
  await page.evaluate(() => openViewer(MEMES.find((x) => x.yt && x.tipo !== "foto"), { related: [] })); assert.strictEqual(await page.locator(".vw .vna").count(), 0); assert.deepStrictEqual(erros, []); await ctx.close();
});
test("TikTok que o próprio TikTok recusa: avisa sozinho e mostra o botão para abrir lá", opts, async () => {
  const { ctx, page, pedidos } = await abrir("/memepedia.html", { tiktok: `<script>setTimeout(()=>parent.postMessage({"x-tiktok-player":true,type:"onPlayerError",value:"x"},"*"),200)</script>` }); await page.waitForFunction(() => typeof openViewer === "function" && typeof MEMES !== "undefined");
  await abrirMeme(page, { tipo: "tiktok", url: TK }, true); await page.click(".vw .vp-big"); await page.waitForSelector(".vw .vp-screen.ytfail", { timeout: 8000 });
  assert.match(await page.textContent(".vw .vp-end"), /TikTok não deixou/); assert.deepStrictEqual(pedidos.at(-1)[2], { meme_id: "teste-tiktok", motivo: "player" }); await ctx.close();
});
