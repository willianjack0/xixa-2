// Busca da página inicial: sugestões enquanto digita (ano, pessoa, categoria, meme) sem rolar a página;
// pessoa abre a lista dos memes dela; teclado (setas, Enter, Esc). A tela de 2010 não tem mais a busca falsa.
// Roda com: node --test tests/front-busca.test.js
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

let chromium = null;
for (const m of [process.env.PLAYWRIGHT_MODULE, "playwright"]) {
  if (!m) continue;
  try { ({ chromium } = require(m)); break; } catch { /* tenta o próximo */ }
}
const RAIZ = path.join(__dirname, "..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const servidor = () => new Promise((ok) => {
  const s = http.createServer((req, res) => {
    const arq = path.join(RAIZ, decodeURIComponent(new URL(req.url, "http://x").pathname.replace(/\/$/, "/index.html")));
    if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": MIME[path.extname(arq)] || "application/octet-stream" });
    fs.createReadStream(arq).pipe(res);
  }).listen(0, "127.0.0.1", () => ok(s));
});
const opts = { skip: chromium ? false : "playwright não instalado" };
let srv, browser, base;
test.before(async () => {
  if (!chromium) return;
  srv = await servidor(); base = `http://127.0.0.1:${srv.address().port}`;
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
});
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });


async function abrirHome(vp = { width: 1280, height: 900 }) {
  const ctx = await browser.newContext({ viewport: vp });
  await ctx.addInitScript(() => { try { localStorage.setItem("ns_convidado", "1"); } catch (e) { /* */ } });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (r) => r.fulfill({ status: 401, contentType: "application/json", body: "{}" }));
  const page = await ctx.newPage();
  const erros = [];
  page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + "/index.html");
  await page.waitForSelector(".search-toggle");
  await page.click(".search-toggle");
  return { ctx, page, erros };
}
const digitar = async (page, q) => { await page.fill("#q", ""); await page.type("#q", q, { delay: 15 }); await page.waitForSelector("#qSug:not([hidden])"); };

test("digitar não rola a página nem troca a lista; mostra grupos de sugestões", opts, async () => {
  const { ctx, page, erros } = await abrirHome();
  const antes = await page.evaluate(() => ({ y: scrollY, grid: document.getElementById("grid").innerHTML.length, t: document.getElementById("browseTitle").textContent }));
  await digitar(page, "gretch");
  const depois = await page.evaluate(() => ({ y: scrollY, grid: document.getElementById("grid").innerHTML.length, t: document.getElementById("browseTitle").textContent }));
  assert.deepStrictEqual(depois, antes, "a página fica parada enquanto digita");
  assert.deepStrictEqual(await page.$$eval("#qSug .bz-h", (l) => l.map((x) => x.textContent)), ["Pessoas", "Memes"]);
  assert.strictEqual(await page.getAttribute("#q", "aria-expanded"), "true");
  assert.match(await page.textContent("#qSug .bz-pes"), /Gretchen/);
  const alturas = await page.$$eval("#qSug .bz-o", (l) => l.map((o) => o.getBoundingClientRect().height));
  assert.ok(alturas.every((h) => h >= 44), JSON.stringify(alturas));
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("ano: sugere a linha do tempo daquele ano; começo do ano sugere os anos que têm meme", opts, async () => {
  const { ctx, page } = await abrirHome();
  await digitar(page, "2014");
  assert.match(await page.textContent("#qSug .bz-g"), /Linha do tempo2014Ver na linha do tempo · \d+ memes/);
  await Promise.all([page.waitForURL(/linha-do-tempo\.html#2014$/), page.click("#qSug .bz-g .bz-o")]);
  await page.goto(base + "/index.html"); await page.click(".search-toggle");
  await digitar(page, "201");
  const anos = await page.$$eval("#qSug .bz-g:first-child .bz-o b", (l) => l.map((b) => b.textContent));
  assert.ok(anos.length >= 2 && anos.every((a) => a.startsWith("201")), anos.join());
  await ctx.close();
});

test("pessoa: clicar mostra a pessoa com todos os memes dela; 'Ver todos os memes' volta", opts, async () => {
  const { ctx, page } = await abrirHome();
  await digitar(page, "silvio");
  await page.click("#qSug .bz-pes >> nth=0");
  await page.waitForURL(/\?pessoa=silvio-santos$/); // no início, a lista abre na página dela
  await page.waitForSelector("#pessoaCard:not([hidden]) .bz-pcard");
  assert.match(await page.textContent("#pessoaCard"), /Silvio SantosPessoa · \d+ memes? no acervo/);
  assert.match(await page.textContent("#browseTitle"), /^Memes com Silvio Santos$/);
  const n = await page.$$eval("#grid > *", (l) => l.length);
  assert.strictEqual(n, await page.evaluate(() => memesDaPessoa(PESSOAS.find((p) => p.n === "Silvio Santos")).length));
  assert.strictEqual(await page.$eval("#chips", (c) => getComputedStyle(c).display), "none");
  assert.strictEqual(await page.isVisible("#qSug"), false, "sugestões fecham");
  await page.click(".bz-x");
  assert.strictEqual(await page.$eval("#pessoaCard", (c) => c.hidden), true);
  assert.strictEqual(await page.textContent("#browseTitle"), "Todos os registros");
  await ctx.close();
});

test("teclado: setas escolhem, Enter abre; Enter sem escolher mostra todos os resultados; Esc fecha", opts, async () => {
  const { ctx, page } = await abrirHome();
  await digitar(page, "tv");
  await page.keyboard.press("ArrowDown");
  assert.match(await page.getAttribute("#q", "aria-activedescendant"), /^bz-o0$/);
  await page.keyboard.press("Escape");
  assert.strictEqual(await page.isVisible("#qSug"), false);
  await digitar(page, "copa");
  await page.keyboard.press("Enter");
  await page.waitForURL(/\?busca=copa$/); await page.waitForFunction(() => /^Busca/.test(document.getElementById("browseTitle").textContent));
  assert.match(await page.textContent("#browseTitle"), /^Busca: “copa”$/);
  await page.click(".search-toggle");
  await digitar(page, "zzzzz");
  await page.waitForFunction(() => /Nada encontrado para “zzzzz”/.test(document.getElementById("qSug").textContent));
  await ctx.close();
});

test("celular: as sugestões cabem na tela e a página não rola", opts, async () => {
  const { ctx, page } = await abrirHome({ width: 390, height: 844 });
  await digitar(page, "gretchen");
  const r = await page.$eval("#qSug", (e) => { const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, y: scrollY }; });
  assert.ok(r.l >= 0 && r.r <= 390, JSON.stringify(r)); assert.strictEqual(r.y, 0);
  await ctx.close();
});

test("anos 2010 da linha do tempo: sem a barra de busca falsa", opts, async () => {
  const { ctx, page } = await abrirHome();
  await page.keyboard.press("Escape");
  await page.evaluate(() => irDecada("2010"));
  const r = await page.evaluate(() => ({ dec: document.getElementById("tl").dataset.dec, after: getComputedStyle(document.getElementById("tl"), "::after").content, bg: getComputedStyle(document.getElementById("tl"), "::before").backgroundImage }));
  assert.strictEqual(r.dec, "2010");
  // o ::after agora só desenha os ícones da barra do Facebook (SVG), nunca uma caixa de busca com texto
  assert.ok(r.after === "none" || r.after === "normal" || /^url\("data:image\/svg\+xml/.test(r.after), r.after);
  assert.doesNotMatch(r.after, /busca|pesquis/i);
  assert.strictEqual(r.bg, "none", "sem o retângulo branco da busca");
  await ctx.close();
});

test("formato: Vídeos e Imagens viram subopções de Todas; categoria ganha o seletor Os dois / Só vídeos / Só imagens", opts, async () => {
  const { ctx, page } = await abrirHome();
  await page.keyboard.press("Escape");
  const itens = await page.evaluate(() => menuCategorias().flatMap((x) => [[x.label, x.cls || ""], ...(x.sub || []).map((y) => [y.label, "dentro"])]));
  assert.deepStrictEqual(itens.slice(0, 3), [["Todos memes", ""], ["Vídeos", "dentro"], ["Imagens", "dentro"]]);
  assert.ok(!itens.slice(3).some(([l]) => /^(Vídeos|Imagens|Fotos)$/.test(l)), "não aparecem como categoria");
  // Todas › Imagens: só memes de imagem
  await page.evaluate(() => menuCategorias()[0].sub[1].fn());
  await page.waitForURL(/\?formato=imagem&ver=todos$/); await page.waitForFunction(() => /só imagens$/.test(document.getElementById("browseTitle").textContent));
  assert.match(await page.textContent("#browseTitle"), /só imagens$/);
  assert.ok(await page.evaluate(() => [...document.querySelectorAll("#grid .card")].length > 0 && ALL.filter((a) => ehImagem(a)).length === document.querySelectorAll("#grid > *").length));
  // categoria real: aparece o seletor de formato
  await page.evaluate(() => pickCat("TV"));
  assert.strictEqual(await page.textContent("#browseTitle"), "TV");
  assert.deepStrictEqual(await page.$$eval("#fmtSeg button", (l) => l.map((b) => b.textContent.replace(/\d+$/, ""))), ["Os dois", "Só vídeos", "Só imagens"]);
  await page.click("#fmtSeg button:nth-child(2)");
  assert.strictEqual(await page.textContent("#browseTitle"), "TV · só vídeos");
  assert.ok(!(await page.$$eval("#chips .chip", (l) => l.some((b) => /^(Vídeos|Imagens|Fotos)$/.test(b.textContent.trim())))));
  // busca: "imag" sugere todas as imagens
  await page.click(".search-toggle");
  await digitar(page, "imag");
  assert.match(await page.textContent("#qSug"), /Todas as imagensFormato · \d+ memes/);
  await ctx.close();
});

test("teclado: ArrowUp sem item ativo vai para o ÚLTIMO; Enter dentro do debounce busca o texto digitado", opts, async () => {
  const { ctx, page } = await abrirHome();
  await digitar(page, "tv");
  const n = await page.$$eval("#qSug [role=option]", (l) => l.length);
  assert.ok(n >= 2, "há opções: " + n);
  await page.keyboard.press("ArrowUp");
  assert.strictEqual(await page.getAttribute("#q", "aria-activedescendant"), "bz-o" + (n - 1), "ArrowUp sem ativo = última opção");
  await page.keyboard.press("ArrowDown");
  assert.strictEqual(await page.getAttribute("#q", "aria-activedescendant"), "bz-o0", "ArrowDown depois da última volta à primeira");
  // digita outra coisa e dá Enter antes dos 110 ms do debounce: não pode escolher a opção ativa da busca anterior
  await page.fill("#q", "");
  await page.evaluate(() => { const q = document.getElementById("q"); q.value = "copa"; q.dispatchEvent(new Event("input", { bubbles: true })); });
  await page.keyboard.press("Enter");
  await page.waitForURL(/\?busca=copa$/); await page.waitForFunction(() => /^Busca: “copa”$/.test(document.getElementById("browseTitle").textContent));
  await ctx.close();
});

test("busca nova não herda o formato 'só imagens' da navegação anterior", opts, async () => {
  const { ctx, page } = await abrirHome();
  await page.evaluate(() => { formato = "imagem"; });
  await digitar(page, "copa");
  await page.keyboard.press("Enter");
  await page.waitForURL(/\?busca=copa$/); await page.waitForFunction(() => /^Busca/.test(document.getElementById("browseTitle").textContent));
  assert.strictEqual(await page.evaluate(() => formato), "todos");
  await ctx.close();
});


test("pessoas: nome que também é palavra comum só vale no título; nada de 'Wanessa Wolf' na Wanessa Camargo", opts, async () => {
  const { ctx, page } = await abrirHome();
  const r = await page.evaluate(() => {
    ALL.push({ id: "fp-1", t: "Festa latina", d: "Um latino dançando e um ratinho na cozinha, com Ronaldo gritando.", y: 2015, c: "Zoeira", r: "Comum" },
      { id: "fp-2", t: "Wanessa Wolf: Uivo", d: "", y: 2016, c: "Música", r: "Comum" });
    BZ_BASE = null;
    const ruins = PESSOAS.filter((p) => p.st).flatMap((p) => memesDaPessoa(p).filter((m) => !p.a.some((a) => foldB(m.t).includes(a))).map((m) => p.n + ": " + m.t));
    const wan = memesDaPessoa(PESSOAS.find((p) => p.n === "Wanessa Camargo")).map((m) => m.t);
    return { ruins, wan };
  });
  assert.deepStrictEqual(r.ruins, []);
  assert.ok(!r.wan.includes("Wanessa Wolf: Uivo"), r.wan.join());
  await ctx.close();
});
