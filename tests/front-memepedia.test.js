// Memepédia: verbetes em árvore (década › ano), página do ano e texto com formatação (negrito, itálico, lista e link) seguro.
// Roda com arquivo explícito: node --test tests/front-memepedia.test.js (precisa do Playwright; sem ele os testes são pulados).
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
    const arq = path.join(RAIZ, decodeURIComponent(new URL(req.url, "http://x").pathname));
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

async function abrir(hash = "", vp = { width: 1280, height: 900 }) {
  const ctx = await browser.newContext({ viewport: vp });
  await ctx.addInitScript(() => { try { localStorage.setItem("ns_convidado", "1"); } catch (e) { /* */ } });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (r) => r.fulfill({ status: 401, contentType: "application/json", body: "{}" }));
  const page = await ctx.newPage();
  const erros = []; page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + "/memepedia.html" + hash);
  await page.waitForSelector("#wl details");
  return { ctx, page, erros };
}

test("verbetes em árvore: décadas na ordem, anos dentro, e o verbete aberto já mostra a década e o ano dele", opts, async () => {
  const { ctx, page, erros } = await abrir();
  const decs = await page.$$eval("#wl > details.wk-dec > summary span", (l) => l.map((e) => e.textContent));
  assert.deepStrictEqual(decs.filter((d) => /Anos/.test(d)), decs);
  assert.ok(decs.indexOf("Anos 90") < decs.indexOf("Anos 2000") && decs.indexOf("Anos 2000") < decs.indexOf("Anos 2010"));
  assert.strictEqual(await page.$$eval("#wl details[open]", (l) => l.length), 0, "fechado sem verbete aberto");
  // abre um verbete de 2009: a década 2000 e o ano 2009 ficam abertos e o link marcado
  const id = await page.evaluate(() => MEMES.find((m) => m.y === 2009).id);
  await page.evaluate((id) => { location.hash = id; }, id);
  await page.waitForSelector('#wl a[aria-current="page"]');
  assert.deepStrictEqual(await page.$$eval("#wl details[open] > summary span", (l) => l.map((e) => e.textContent)), ["Anos 2000", "2009"]);
  // busca abre tudo o que achou
  await page.fill("#wq", "zzzznaoexiste");
  assert.match(await page.textContent("#wl"), /Nada encontrado/);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("home por década e página do ano (#ano/2012) com os verbetes do ano em grade e navegação entre anos", opts, async () => {
  const { ctx, page, erros } = await abrir();
  assert.ok((await page.$$(".wk-dc")).length >= 3);
  await page.click('.wk-dc[href="#decada/2010"]'); await page.waitForSelector(".wk-dch");
  await page.click('.wk-dca a[href="#ano/2012"]');
  // a página da década também usa .wk-anoh (com .wk-dch): espera o cabeçalho do ano, não o da década que ainda está saindo
  await page.waitForSelector(".wk-anoh:not(.wk-dch) h1");
  assert.strictEqual(await page.textContent(".wk-anoh:not(.wk-dch) h1"), "2012");
  const n = await page.evaluate(() => MEMES.filter((m) => m.y === 2012).length);
  assert.strictEqual(await page.$$eval(".wk-rel a", (l) => l.length), n);
  assert.match(await page.textContent(".wk-anon"), /2011.*2013/);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("home: as 4 décadas em cartões iguais e lado a lado; clicar abre a página da década com os anos e os verbetes", opts, async () => {
  const { ctx, page, erros } = await abrir();
  const cs = await page.$$eval(".wk-decs .wk-dc", (l) => l.map((a) => { const r = a.getBoundingClientRect(); return { h: a.getAttribute("href"), t: a.querySelector("b").textContent, top: Math.round(r.top), w: Math.round(r.width), alt: Math.round(r.height) }; }));
  assert.deepStrictEqual(cs.map((c) => c.h), ["#decada/90", "#decada/2000", "#decada/2010", "#decada/2020"]);
  assert.strictEqual(new Set(cs.map((c) => c.top)).size, 1, "uma linha só");
  assert.strictEqual(new Set(cs.map((c) => c.w)).size, 1, "mesma largura"); assert.strictEqual(new Set(cs.map((c) => c.alt)).size, 1, "mesma altura");
  await page.click('.wk-dc[href="#decada/2000"]');
  await page.waitForSelector(".wk-dch h1");
  assert.strictEqual(await page.textContent(".wk-dch h1"), "Anos 2000");
  assert.match(await page.textContent(".wk-dch .wk-sub"), /Orkut/);
  const n = await page.evaluate(() => MEMES.filter((m) => m.y >= 2000 && m.y < 2010).length);
  assert.strictEqual(await page.$$eval(".wk-dsec .wk-rel a", (l) => l.length), n, "todos os verbetes da década");
  assert.ok(await page.$('.wk-dca a[href="#ano/2009"]'), "atalho para cada ano");
  assert.match(await page.textContent(".wk-anon"), /Anos 90.*Anos 2010/);
  assert.deepStrictEqual(await page.$$eval("#wl details[open] > summary span", (l) => l.map((e) => e.textContent)), ["Anos 2000"], "a árvore abre a década");
  await page.click('.wk-dca a[href="#ano/2009"]'); await page.waitForFunction(() => document.querySelector(".wk-anoh h1")?.textContent === "2009");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("texto formatado: negrito, itálico, lista e link viram HTML; HTML e javascript: digitados continuam texto", opts, async () => {
  const { ctx, page } = await abrir();
  const html = await page.evaluate(() => mdHTML("Um **forte** e *leve* [site](https://exemplo.com/a)\n- um\n- dois\n<img src=x onerror=alert(1)> [x](javascript:alert(1))"));
  assert.match(html, /<strong>forte<\/strong>/); assert.match(html, /<em>leve<\/em>/);
  assert.match(html, /<a href="https:\/\/exemplo\.com\/a" target="_blank" rel="noopener nofollow ugc">site<\/a>/);
  assert.match(html, /<ul><li>um<\/li><li>dois<\/li><\/ul>/);
  assert.doesNotMatch(html, /<img|href="javascript/);
  await ctx.close();
});

test("barra de formatação: negrito, itálico, lista e link no texto do formulário", opts, async () => {
  const { ctx, page } = await abrir();
  const id = await page.evaluate(() => MEMES[0].id);
  await page.evaluate((id) => { location.hash = id; }, id);
  await page.waitForSelector("#f-porque", { state: "attached" });
  await page.evaluate(() => document.getElementById("f-porque").classList.add("open"));
  const ta = "#f-porque textarea";
  await page.fill(ta, "palavra");
  await page.evaluate(() => { const t = document.querySelector("#f-porque textarea"); t.setSelectionRange(0, 7); });
  await page.click('#f-porque [data-fmt="b"]');
  assert.strictEqual(await page.inputValue(ta), "**palavra**");
  await page.fill(ta, "a\nb"); await page.evaluate(() => { const t = document.querySelector("#f-porque textarea"); t.setSelectionRange(0, 3); });
  await page.click('#f-porque [data-fmt="ul"]');
  assert.strictEqual(await page.inputValue(ta), "- a\n- b");
  await page.fill(ta, "veja"); await page.evaluate(() => { const t = document.querySelector("#f-porque textarea"); t.setSelectionRange(0, 4); });
  await page.click('#f-porque [data-fmt="a"]');
  await page.fill("#f-porque .wk-lk input", "https://exemplo.com");
  await page.click('#f-porque [data-fmt="ok"]');
  assert.strictEqual(await page.inputValue(ta), "[veja](https://exemplo.com)");
  await ctx.close();
});

test("texto do verbete: enquanto vem, esqueleto (nunca \"Ninguém escreveu\" nem a descrição curta); o do verbete aberto não espera os outros e apontar o link já pede", opts, async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }), ped = []; await ctx.addInitScript(() => localStorage.setItem("ns_convidado", "1")); await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  let solta, soltaTodos; const um = new Promise((k) => { solta = k; }), todos = new Promise((k) => { soltaTodos = k; });
  const T = (id) => ({ origem: { texto: "Origem de " + id, autor: "ana" }, porque: { texto: "Porque de " + id, autor: "ana" } });
  await ctx.route("**/api/**", async (r) => { const u = new URL(r.request().url()), j = (o) => r.fulfill({ contentType: "application/json", body: JSON.stringify(o) }).catch(() => {}); if (u.pathname !== "/api/memepedia") return r.fulfill({ status: 404, contentType: "application/json", body: "{}" });
    const id = u.searchParams.get("id"); ped.push(id || "todos"); if (!id) { await todos; return j({ [A]: T(A), [B]: T(B), [C]: T(C) }); } if (id === A) await um; return j({ [id]: T(id) }); });
  const [A, B, C] = ["tapa-na-pantera", "ja-acabou-jessica", "havaianas-de-pau"], page = await ctx.newPage(), erros = []; page.on("pageerror", (e) => erros.push(e.message)); await page.goto(base + "/memepedia.html#" + A); await page.waitForSelector("#s-origem .wk-esq");
  const tx = () => page.innerText("#wm"); assert.ok(!/Ninguém escreveu|acervo do Não Salvo/.test(await tx())); solta(); await page.waitForFunction((A) => document.querySelector("#s-porque").innerText.includes("Porque de " + A), A); assert.match(await page.innerText("#s-hoje"), /Ninguém escreveu/);
  // apontar para um link pede antes do clique; ao abrir, o texto já está lá
  await page.evaluate((B) => { const a = document.createElement("a"); a.href = "#" + B; a.textContent = "x"; a.id = "lk"; document.getElementById("wl").append(a); a.dispatchEvent(new Event("touchstart", { bubbles: true })); }, B); await page.waitForFunction((B) => WK.lidos.has(B), B);
  assert.strictEqual(await page.evaluate((B) => { location.hash = B; return new Promise((k) => requestAnimationFrame(() => setTimeout(() => k(document.querySelector("#s-origem").innerText.includes("Origem de " + B)), 0))); }, B), true, "abre com o texto");
  soltaTodos(); await page.waitForFunction(() => WK.tudo); const n = ped.length; await page.evaluate((C) => { location.hash = C; }, C); await page.waitForFunction((C) => document.querySelector("#s-origem")?.innerText.includes("Origem de " + C), C); assert.strictEqual(ped.length, n, "com todos na mão, não pede mais nada");
  assert.deepStrictEqual(erros, []); await ctx.close();
});
