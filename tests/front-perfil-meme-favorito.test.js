// Meme favorito no perfil: o dono escolhe qualquer meme do acervo (busca), ele aparece numa caixa com o jeito de cada rede,
// abre o player ao clicar e quem visita um perfil sem meme favorito não vê caixa vazia.
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
let chromium = null;
try { ({ chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright")); } catch { /* sem playwright */ }
const RAIZ = path.join(__dirname, "..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml" };
const servidor = () => new Promise((ok) => {
  const s = http.createServer((req, res) => {
    const arq = path.join(RAIZ, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": MIME[path.extname(arq)] || "application/octet-stream" });
    fs.createReadStream(arq).pipe(res);
  }).listen(0, "127.0.0.1", () => ok(s));
});
const opts = { skip: chromium ? false : "playwright não instalado", timeout: 120000 };
let srv, browser, base;
test.before(async () => { if (!chromium) return; srv = await servidor(); base = `http://127.0.0.1:${srv.address().port}`; browser = await chromium.launch(); });
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });

const GATO = { fur: 1, pat: 0, eye: 2, acc: 3, clo: 0, bg: 4 }, PAT = { id: "banda_larga", nome: "Banda larga", xp_minimo: 150, cor: "#2fbf5b" };
const LAYOUTS = ["homepage", "icq", "orkut", "fotolog", "msn", "twitter", "facebook", "ask", "vine", "instagram", "batepapo", "winamp", "kazaa", "flogao", "myspace", "blog", "tumblr", "pinterest"];
const MEME = { id: "taca-le-pau-marcos", titulo: "Taca-le Pau Nesse Carrinho, Marcos!", ano: 2014, youtube_id: "GZlOyfAYiKo", tipo: "video", imagem: null };

async function abrir({ eu = false, layout = "orkut", mf = null, w = 1280 } = {}) {
  const st = { mf, patches: [] };
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 700 ? 844 : 900 }, isMobile: w < 700, hasTouch: w < 700 });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", async (route) => {
    const req = route.request(), p = decodeURIComponent(new URL(req.url()).pathname).toLowerCase(), m = req.method();
    const j = (s, o) => route.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) });
    if (p === "/api/eu" && m === "GET") return j(200, { usuario: { id: 1, apelido: eu ? "Ana" : "Bia", avatar_gato: GATO, cadastro_completo: true }, patente: PAT, moedas: 10, xp: 200, csrf: "tok" });
    if (p === "/api/eu" && m === "PATCH") { const c = JSON.parse(req.postData() || "{}"); st.patches.push(c);
      if ("meme_favorito" in c) st.mf = c.meme_favorito ? { ...MEME, id: c.meme_favorito, titulo: "Escolhido" } : null; return j(200, { usuario: {} }); }
    if (p === "/api/perfil/ana/recados") return j(200, { itens: [] });
    if (p === "/api/perfil/ana") return j(200, { perfil: { apelido: "Ana", avatar_gato: GATO, layout, membro_desde: "2026-11-01T12:00:00Z", eh_meu: eu }, patente: { id: PAT.id, nome: PAT.nome, cor: PAT.cor }, xp: 200,
      carta_favorita: null, meme_favorito: st.mf, recados: 0, conquistas: { itens: [], total: 0, ganhas: 0, destaque: [] }, album: { total: 120, tenho: 0, colecoes_completas: 0, colecoes: [], cartas: [] } });
    if (p === "/api/carteira") return j(200, { usuario: { id: 1, apelido: "Ana" }, moedas: 10, xp: 200, pacotes: [] });
    return j(404, {});
  });
  const page = await ctx.newPage(); const erros = []; page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + "/perfil.html?u=Ana"); await page.waitForFunction(() => /\bpf-[a-z]/.test(document.getElementById("pf").className));
  return { ctx, page, st, erros };
}

test("meme favorito: aparece em todas as redes, com título e ano legíveis, e abre o player", opts, async () => {
  for (const layout of LAYOUTS) {
    const { ctx, page, erros } = await abrir({ layout, mf: MEME });
    const cx = await page.$$eval(".pf-mfb", (l) => l.map((b) => { const t = b.querySelector(".pf-mf-t b"), r = b.querySelector(".pf-mf").getBoundingClientRect(), box = b.getBoundingClientRect();
      return { titulo: t && t.textContent, fs: parseFloat(getComputedStyle(t).fontSize), cabe: r.left >= box.left - 1 && r.right <= box.right + 1, w: r.width, h2: !!b.querySelector("h2") }; }));
    assert.strictEqual(cx.length, 1, layout + ": uma caixa de meme favorito");
    assert.strictEqual(cx[0].titulo, MEME.titulo, layout);
    assert.ok(cx[0].fs >= 12 && cx[0].cabe && cx[0].w > 120, layout + ": " + JSON.stringify(cx[0]));
    assert.deepStrictEqual(erros, [], layout);
    await ctx.close();
  }
  const { ctx, page } = await abrir({ layout: "orkut", mf: MEME });
  await page.click(".pf-mf");
  await page.waitForFunction(() => typeof VW !== "undefined" && VW && VW.m && VW.m.id === "taca-le-pau-marcos", null, { timeout: 5000 });
  await ctx.close();
});

test("meme favorito: visitante sem meme não vê caixa; o dono escolhe pela busca e pode tirar", opts, async () => {
  { const { ctx, page } = await abrir({ layout: "instagram" }); assert.strictEqual(!!(await page.$(".pf-mfb")), false); await ctx.close(); }
  for (const w of [1280, 390]) {
    const { ctx, page, st } = await abrir({ eu: true, layout: "tumblr", w });
    await page.click(".pf-mf-vazio");
    await page.waitForSelector("#dlgMf[open]");
    assert.ok(await page.evaluate(() => document.activeElement.id === "mfBusca"), "foco na busca");
    await page.fill("#mfBusca", "carrinho marcos");
    const nomes = await page.$$eval("#mfLista .pf-mfo b", (l) => l.map((b) => b.textContent));
    assert.ok(nomes.some((n) => /Carrinho/.test(n)), "acha pelo nome sem acento: " + nomes.join("|"));
    await page.click("#mfLista .pf-mfo:has-text('Carrinho')");
    await page.click("#mfSalvar");
    await page.waitForFunction(() => !document.querySelector("#dlgMf[open]"));
    assert.deepStrictEqual(st.patches.at(-1), { meme_favorito: "taca-le-pau-marcos" });
    await page.waitForSelector(".pf-edw-mf .pf-lapis");
    // trocar para "Nenhum"
    await page.click(".pf-edw-mf .pf-lapis"); await page.waitForSelector("#dlgMf[open]");
    await page.click("#mfLista .pf-mfo.nenhum"); await page.click("#mfSalvar");
    await page.waitForFunction(() => !document.querySelector("#dlgMf[open]"));
    assert.deepStrictEqual(st.patches.at(-1), { meme_favorito: null });
    await page.waitForSelector(".pf-mf-vazio");
    await ctx.close();
  }
});
