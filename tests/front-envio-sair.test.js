// "Enviar meme" não fecha sem querer: clicar fora não faz nada; X, Cancelar e Esc perguntam antes se algo já foi preenchido.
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
async function abrir(url = "/index.html", { w = 1280, tema = "light" } = {}) {
  const ctx = await nav.newContext({ viewport: { width: w, height: 850 } });
  await ctx.addInitScript((t) => { try { localStorage.setItem("ns_theme", t); } catch { /* */ } }, tema);
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  const PAT = { id: "banda_larga", nome: "Banda larga", xp_minimo: 150, cor: "#2fbf5b" };
  await ctx.route("**/api/**", (r) => { const p = new URL(r.request().url()).pathname, j = (o, s = 200) => r.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) });
    if (p === "/api/eu") return j({ usuario: { id: 1, apelido: "Ana", cadastro_completo: true }, papel: "usuario", csrf: "t", patente: PAT, moedas: 1, xp: 200 });
    if (p === "/api/carteira") return j({ usuario: { id: 1, apelido: "Ana" }, moedas: 1, xp: 200, patente: PAT, pacotes: [], cartas: {} });
    if (p === "/api/envios") return j({ ok: true }, 201);
    if (p === "/api/envios/conferir") return j({ nivel: "ok", maior_pct: 0, semelhantes: [], na_fila: false });
    return j({ itens: [], items: [], total: 0 }); });
  const page = await ctx.newPage(), erros = []; page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + url); return { ctx, page, erros };
}
const form = async (page, ano) => { await page.waitForFunction(() => typeof ECO !== "undefined" && ECO.pronto === true); await page.evaluate((a) => openSubmit(a), ano); await page.waitForSelector("#modal.open #sU"); };
const aberto = (page) => page.evaluate(() => document.getElementById("modal").classList.contains("open"));
// nunca comparar o elemento do Playwright direto com null: se a comparação falha, o Node tenta imprimir o objeto inteiro, enche a memória e derruba a máquina do CI
const X = "#box .xclose", CANCELAR = '.env-acts button:has-text("Cancelar")';

for (const [w, tema] of [[1280, "light"], [360, "dark"]]) test(`envio ${w}px ${tema}: clicar fora nunca fecha; X, Cancelar e Esc perguntam quando há algo preenchido`, opts, async () => {
  const { ctx, page, erros } = await abrir("/index.html", { w, tema }); await form(page);
  const fora = () => page.evaluate(() => document.getElementById("modal").click());
  await fora(); assert.ok(await aberto(page), "vazio: clicar fora não fecha");
  await page.fill("#sN", "Meme quase pronto"); await fora(); assert.ok(await aberto(page)); assert.strictEqual(!!(await page.$("#envSair")), false, "clicar fora nem pergunta");
  for (const sair of [() => page.click(X), () => page.click(CANCELAR), async () => { await page.focus(X); await page.keyboard.press("Escape"); }]) {
    await sair(); await page.waitForSelector("#envSair[open]"); assert.match(await page.textContent("#envSair"), /Sair sem enviar o meme\?/); assert.strictEqual(await page.evaluate(() => document.activeElement.hasAttribute("data-fica")), true);
    if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}-${w}.png` });
    await page.click("[data-fica]"); await page.waitForSelector("#envSair", { state: "detached" }); assert.ok(await aberto(page)); assert.strictEqual(await page.inputValue("#sN"), "Meme quase pronto");
  }
  await page.click(CANCELAR); await page.waitForSelector("#envSair[open]"); await page.keyboard.press("Escape"); await page.waitForSelector("#envSair", { state: "detached" }); assert.ok(await aberto(page), "Esc na pergunta = continuar");
  const alt = await (async () => { await page.click(X); await page.waitForSelector("#envSair[open]"); return page.$$eval("#envSair button", (l) => l.map((b) => b.getBoundingClientRect().height)); })(); assert.ok(Math.min(...alt) >= 44);
  await page.click("[data-sai]"); assert.strictEqual(await aberto(page), false); await page.waitForSelector("#envSair", { state: "detached" });
  assert.deepStrictEqual(erros, []); await ctx.close();
});

test("envio sem nada preenchido fecha direto (o ano que já vem da página não conta); qualquer campo faz perguntar", opts, async () => {
  const { ctx, page, erros } = await abrir();
  for (const ano of [undefined, 2012]) { await form(page, ano); await page.click(X); assert.strictEqual(await aberto(page), false); assert.strictEqual(!!(await page.$("#envSair")), false); }
  await form(page); await page.check('input[name=sT][value="imagem"]', { force: true }); await page.click(CANCELAR); assert.strictEqual(await aberto(page), false, "só trocar para Imagem não é preencher");
  const campos = { link: () => page.fill("#sU", "https://youtu.be/AAAAAAAAAAA"), ano: () => page.selectOption("#sY", "2015"), contexto: () => page.fill("#sD", "história"), selo: () => page.selectOption("#sS", { index: 1 }), categoria: () => page.check("#sC input >> nth=0", { force: true }),
    imagem: () => page.evaluate(() => { ENV_IMG = { caminho: "midias/envio-0123456789ab.webp" }; }), apagou: async () => { await page.fill("#sN", "x"); await page.fill("#sN", ""); } };
  for (const [k, f] of Object.entries(campos)) { if (k === "categoria" && !(await page.evaluate(() => !!document.querySelector("#sC input")))) continue;
    await form(page); await f(); await page.click(X); assert.strictEqual(await page.$$eval("#envSair", (l) => l.length), k === "apagou" ? 0 : 1, k); if (k !== "apagou") await page.click("[data-sai]"); assert.strictEqual(await aberto(page), false, k); }
  // enviou com sucesso: fecha sem perguntar
  await form(page); await page.fill("#sU", "https://youtu.be/AAAAAAAAAAA"); await page.fill("#sN", "Meme pronto"); await page.selectOption("#sY", "2015"); await page.click("#sGo"); await page.waitForFunction(() => !document.getElementById("modal").classList.contains("open")); assert.strictEqual(!!(await page.$("#envSair")), false);
  assert.deepStrictEqual(erros, []); await ctx.close();
});

test("Esc e X logo depois de \"Continuar preenchendo\" perguntam de novo, mesmo antes de o navegador desenhar o próximo quadro", opts, async () => {
  const { ctx, page, erros } = await abrir(); await form(page); await page.fill("#sN", "Meme quase pronto");
  for (const sair of ["esc", "x"]) {
    await page.click(X); await page.waitForSelector("#envSair[open]");
    // tudo na mesma tarefa: a pergunta fechou, mas o evento "close" dela ainda não chegou
    const abertas = await page.evaluate((s) => { document.querySelector("[data-fica]").click(); if (s === "x") document.querySelector("#box .xclose").click(); else document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })); return document.querySelectorAll("#envSair[open]").length; }, sair);
    assert.strictEqual(abertas, 1, sair); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    assert.strictEqual(await page.locator("#envSair").count(), 1); assert.strictEqual(await page.evaluate(() => document.activeElement.hasAttribute("data-fica")), true, "o foco fica na pergunta nova");
    await page.click("[data-fica]"); await page.waitForSelector("#envSair", { state: "detached" }); assert.strictEqual(await page.inputValue("#sN"), "Meme quase pronto");
  }
  assert.deepStrictEqual(erros, []); await ctx.close();
});

test("envio aberto por cima do player em outra página: o X de fora também pergunta", opts, async () => {
  const { ctx, page, erros } = await abrir("/linha-do-tempo.html"); await page.waitForFunction(() => typeof abrirEnvioAqui === "function");
  await page.evaluate(() => abrirEnvioAqui("")); await page.waitForSelector(".env-pop.ok", { timeout: 20000 }); const f = await (await page.$(".env-pop iframe")).contentFrame();
  await f.fill("#sN", "Meme do player"); await page.evaluate(() => document.querySelector(".env-popx").click()); await f.waitForSelector("#envSair[open]"); await f.click("[data-fica]"); assert.ok(await page.$(".env-pop")); assert.strictEqual(await f.inputValue("#sN"), "Meme do player");
  await f.focus(".xclose"); await page.keyboard.press("Escape"); await f.waitForSelector("#envSair[open]"); await f.click("[data-fica]");
  await page.evaluate(() => document.querySelector(".env-popx").click()); await f.waitForSelector("#envSair[open]"); await f.click("[data-sai]"); await page.waitForSelector(".env-pop", { state: "detached" });
  await page.evaluate(() => abrirEnvioAqui("")); await page.waitForSelector(".env-pop.ok", { timeout: 20000 }); await page.evaluate(() => document.querySelector(".env-popx").click()); await page.waitForSelector(".env-pop", { state: "detached" });
  assert.deepStrictEqual(erros, []); await ctx.close();
});

test("\"Enviar meme\" do menu abre a janela na tela em que a pessoa está, em qualquer página, no PC e no celular", opts, async () => {
  for (const pag of ["memepedia.html", "linha-do-tempo.html", "meme.html", "perfil.html", "sobre.html", "termos.html", "privacidade.html", "desenvolvedores.html", "trocas.html", "enviar-arte.html", "roteiro-teste.html", "404.html"]) {
    const w = pag === "sobre.html" || pag === "memepedia.html" ? 390 : 1280, { ctx, page } = await abrir("/" + pag, { w });
    await page.waitForFunction(() => typeof ECO !== "undefined" && ECO.pronto === true); const link = page.locator('#sub a[href="index.html#send"]'); if (!(await link.count())) { await ctx.close(); continue; }
    const antes = page.url(); if (w < 1200) await page.click(".menu-toggle"); await link.click(); await page.waitForSelector(".env-pop.ok", { timeout: 20000 }); assert.strictEqual(page.url(), antes, pag);
    const q = page.frameLocator(".env-pop iframe"); assert.ok(await q.locator("#envF #sU").isVisible(), pag); await q.locator(".env-acts .ghost").click(); await page.waitForSelector(".env-pop", { state: "detached" }); assert.strictEqual(page.url(), antes, pag + ": fechou e continua na mesma página"); await ctx.close(); }
});
