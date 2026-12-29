// A busca que aceita erro de digitação em todas as partes do site e do painel (motor: busca-motor.js).
const test = require("node:test"), assert = require("node:assert"), http = require("node:http"), fs = require("node:fs"), path = require("node:path");
let chromium = null; for (const m of [process.env.PLAYWRIGHT_MODULE, "playwright"]) { if (!m) continue; try { ({ chromium } = require(m)); break; } catch { /* próximo */ } }
const RAIZ = path.join(__dirname, ".."), opts = { skip: chromium ? false : "playwright não instalado" };
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".json": "application/json", ".svg": "image/svg+xml" };
let srv, browser, base;
test.before(async () => { if (!chromium) return;
  srv = await new Promise((ok) => { const s = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, "http://x").pathname); if (p === "/tweets") p = "/tweets.html"; if (p.endsWith("/")) p += "index.html"; const a = path.join(RAIZ, p);
    if (!a.startsWith(RAIZ) || !fs.existsSync(a) || fs.statSync(a).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[path.extname(a)] || "application/octet-stream" }); fs.createReadStream(a).pipe(r); }).listen(0, "127.0.0.1", () => ok(s)); });
  base = `http://127.0.0.1:${srv.address().port}`; browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); });
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });
const M = (id, titulo, ano, o) => ({ id, titulo, ano, data: null, categoria: "TV", tipo: "video", youtube_id: "abcdefghijk", descricao: null, status: "publicado", vertical: false, categorias: [], etiquetas: [], midias: [], ...o });
const MEMES = [M("jacare", "Jacaré Vacinado", 2021), M("gravida", "A Grávida de Taubaté", 2012), M("errou", "Faustão: Errou!", 1996), M("pato", "Pato Purific", 2004), M("gato", "Gato de Botas", 2005)];
const PERS = { itens: [{ id: "gretchen", nome: "Gretchen", tipo: "pessoa", foto: null, termos: ["gretchen"], memes: ["pato"] }], verbetes: {} };
const TW = { id: 5, url: "https://x.com/fulana/status/1", modo: "link", usuario: "fulana_real", nome: "Fulana", texto: "acabei de completar o teste do bafômetro", data: "2010-06-25", citado: null, memes: [], categorias: [] };
async function abrir(url, { papel = "usuario" } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", reducedMotion: "reduce" }), erros = [];
  await ctx.addInitScript(() => { try { localStorage.setItem("ns_convidado", "1"); } catch (e) { /* */ } }); await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (r) => { const p = new URL(r.request().url()).pathname, j = (b, s = 200) => r.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(b) });
    if (p === "/api/memes") return j({ total: MEMES.length, itens: MEMES }); if (p === "/api/personalidades") return j(PERS); if (p === "/api/tweets") return j({ itens: [TW] }); if (p === "/api/admin/personalidades") return j({ itens: PERS.itens.map((x) => ({ ...x, memes: 1 })) });
    if (p === "/api/eu") return j({ usuario: { id: 1, apelido: "Ana", cadastro_completo: true }, papel, patente: { id: "banda_larga", nome: "Banda larga", cor: "#888" }, moedas: 1, xp: 200, csrf: "t" });
    return j({ itens: [], items: [] }); });
  const page = await ctx.newPage(); page.on("pageerror", (e) => erros.push(e.message)); await page.goto(base + url); return { ctx, page, erros };
}
const pronto = (page) => page.waitForFunction((n) => typeof MEMES !== "undefined" && MEMES.length === n && MEMES.some((m) => m.id === "jacare"), MEMES.length);

test("Memepédia: acha verbete e pessoa com erro de digitação, avisa que são parecidos, e o certo não vem misturado", opts, async () => {
  const { ctx, page, erros } = await abrir("/memepedia.html"); await pronto(page); await page.waitForFunction(() => Pers.itens.length === 1); const nomes = () => page.$$eval("#wl details a:not(.wk-todos)", (l) => l.map((a) => a.getAttribute("href").slice(1)));
  await page.fill("#wq", "gravda taubate"); assert.deepStrictEqual(await nomes(), ["gravida"]); assert.match(await page.textContent("#wl"), /Veja os parecidos/);
  await page.fill("#wq", "gretchem"); assert.deepStrictEqual(await nomes(), ["gretchen"]);
  await page.fill("#wq", "gato"); assert.deepStrictEqual(await nomes(), ["gato"]); assert.doesNotMatch(await page.textContent("#wl"), /parecidos/);
  await page.fill("#wq", "wqxzkj"); assert.match(await page.textContent("#wl"), /Nada encontrado/); assert.deepStrictEqual(erros, []); await ctx.close();
});
test("Linha do tempo e nãotwitter: mesma busca; diz quando só achou parecido", opts, async () => {
  let a = await abrir("/linha-do-tempo.html#2021"); await pronto(a.page); await a.page.click("#ltBusca"); await a.page.fill(".lb-dlg input", "jacre vacindo");
  assert.deepStrictEqual(await a.page.$$eval(".lb-l [data-ir]", (l) => l.map((b) => b.dataset.ir)), ["jacare"]); assert.match(await a.page.textContent(".lb-st"), /1 meme parecido/); await a.page.fill(".lb-dlg input", "faustao errou"); assert.match(await a.page.textContent(".lb-st"), /1 meme encontrado/); assert.deepStrictEqual(a.erros, []); await a.ctx.close();
  a = await abrir("/tweets"); await a.page.waitForSelector("#ntL ol li"); await a.page.fill("#ntQ", "bafomtro"); await a.page.waitForFunction(() => /1 tweet parecido/.test(document.querySelector(".nt-fil")?.textContent || "")); assert.strictEqual(await a.page.locator("#ntL ol>li").count(), 1);
  await a.page.fill("#ntQ", "@fulana_real"); await a.page.waitForFunction(() => /1 tweet:/.test(document.querySelector(".nt-fil")?.textContent || "")); assert.deepStrictEqual(a.erros, []); await a.ctx.close();
});
test("Página inicial: pessoa com o nome digitado errado também aparece nas sugestões", opts, async () => {
  const { ctx, page, erros } = await abrir("/"); await pronto(page); await page.waitForFunction(() => Pers.itens.length === 1); const r = await page.evaluate(() => { const G = sugerir("gretchem"); return [G.pessoas.map((x) => x.p.n), sugerir("fausao").memes.map((m) => m.id)]; });
  assert.deepStrictEqual(r, [["Gretchen"], ["errou"]]); assert.deepStrictEqual(erros, []); await ctx.close();
});
test("Painel: Personalidades e as listas com filtro aceitam erro de digitação", opts, async () => {
  const { ctx, page, erros } = await abrir("/seppzone/index.html#personalidades", { papel: "admin" }); await page.waitForSelector(".ps-foto"); const b = page.locator("#p-personalidades input[type=search], input[type=search]").first();
  await b.fill("gretchem"); assert.strictEqual(await page.locator(".ps-foto").count(), 1); await b.fill("wqxzkj"); await page.waitForFunction(() => !document.querySelector(".ps-foto")); assert.deepStrictEqual(erros, []); await ctx.close();
});
test("todas as páginas com busca carregam o motor antes de quem usa", () => {
  for (const f of fs.readdirSync(RAIZ).filter((x) => x.endsWith(".html"))) { const h = fs.readFileSync(path.join(RAIZ, f), "utf8"), m = h.indexOf("busca-motor.js"); if (/src="\/?(common|personalidades|viewer|tweets-dados)\.js/.test(h)) assert.ok(m > 0 && m < h.search(/src="\/?(common|personalidades|viewer|tweets-dados)\.js/), f); }
});
