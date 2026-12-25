// Versões em vídeo (funk, remix, dublagem): cada uma é um meme próprio, ligado ao original. O tamanho do player não pode mudar em nenhuma
// época nem app por causa da lista. Também: aviso na versão, selo do card, envio e painel. API mockada.
// Roda com: node --test tests/front-versoes-video.test.js (sem Playwright, pulado)
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
let chromium = null;
try { ({ chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright")); } catch { /* sem playwright */ }
const RAIZ = path.join(__dirname, "..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const servidor = () => new Promise((ok) => {
  const s = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p === "/") p = "/index.html";
    if (/^\/meme\/[\w-]+\/?$/.test(p)) p = "/meme.html";
    if (p.startsWith("/midias/")) p = "/avatar-ns.png";
    const arq = path.join(RAIZ, p);
    if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": MIME[path.extname(arq)] || "application/octet-stream" }); fs.createReadStream(arq).pipe(res);
  }).listen(0, "127.0.0.1", () => ok(s));
});
const opts = { skip: chromium ? false : "playwright não instalado" };
let srv, browser, base;
test.before(async () => { if (!chromium) return; srv = await servidor(); base = `http://127.0.0.1:${srv.address().port}`; browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); });
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });

const meme = (id, titulo, ano, o = {}) => ({ id, titulo, ano, data: null, categoria: "TV", tipo: "video", youtube_id: "abcdefghijk", descricao: "Uma descrição.", status: "publicado", categorias: [], etiquetas: [], midias: [], ...o });
const ACERVO = [meme("tapa", "Tapa no Teste", 2006), meme("funk", "Funk do Teste", 2006, { versao_de: "tapa", versao_tipo: "funk" }), meme("remix", "Remix do Teste", 2012, { versao_de: "tapa", versao_tipo: "remix" }), meme("outro", "Vídeo Sozinho", 2015)];
async function abrir(url, { largura = 1280, altura = 860, papel = "usuario" } = {}) {
  const ctx = await browser.newContext({ viewport: { width: largura, height: altura }, serviceWorkers: "block", reducedMotion: "reduce" });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  const log = [];
  await ctx.route("**/api/**", (route) => {
    const q = route.request(), u = new URL(q.url()), p = u.pathname, m = q.method(), j = (s, o) => route.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) });
    if (m !== "GET") log.push({ m, p, c: q.postDataJSON() });
    const pt = { id: "banda_larga", nome: "Banda larga", cor: "#2fbf5b", xp_minimo: 150 };
    if (p === "/api/memes") return j(200, { total: 4, itens: +u.searchParams.get("offset") ? [] : ACERVO });
    if (p === "/api/eu") return j(200, { usuario: { id: 1, apelido: "Ana", avatar_gato: null, cadastro_completo: true }, papel, patente: pt, moedas: 1, xp: 200, csrf: "t" });
    if (p === "/api/carteira") return j(200, { usuario: { id: 1, apelido: "Ana" }, patente: pt, moedas: 1, xp: 200, pacotes: [] });
    if (p === "/api/personalidades") return j(200, { itens: [], verbetes: {} });
    if (p === "/api/categorias") return j(200, { itens: [{ nome: "TV" }] });
    if (p === "/api/envios" && m === "POST") return j(201, { ok: true, envio: { id: 1 } });
    if (p === "/api/admin/memes/outro") return m === "GET" ? j(200, { ...ACERVO[3], personalidades: [] }) : j(200, { ok: true, meme: ACERVO[3] });
    if (p === "/api/admin/memes") return j(200, { itens: u.searchParams.get("q") || u.searchParams.get("busca") ? [ACERVO[0]] : [ACERVO[3]], total: 1 });
    if (p === "/api/mod/fila") return j(200, { itens: [{ id: 9, tipo: "video", youtube_id: "abcdefghijk", titulo: "Funk novo", ano: 2008, categoria: "TV", categorias: [], autor: "Bia", criado_em: "2026-12-20T10:00:00Z", votos: 0, recusas: [], semelhantes: [], url: "https://youtu.be/abcdefghijk", ligado_a: { id: "tapa", titulo: "Tapa no Teste", tipo: "funk", youtube_id: "abcdefghijk" } }], total: 1 });
    return j(404, {});
  });
  await ctx.addInitScript(() => { try { localStorage.setItem("ns_convidado", "1"); } catch (e) { /* sem storage */ } });
  const page = await ctx.newPage(), erros = []; page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + url);
  return { ctx, page, erros, log };
}
const pronto = (page) => page.waitForFunction(() => typeof MEMES !== "undefined" && MEMES.some((m) => m.id === "funk" && m.vde) && SESSAO && SESSAO.usuario && ECO.pronto);

test("o player tem o mesmo tamanho com e sem versões, em todo ano, em pé ou deitado, no computador e no celular", opts, async () => {
  for (const [largura, altura] of [[1280, 860], [1000, 700], [390, 844]]) {
    const { ctx, page, erros } = await abrir("/index.html", { largura, altura }); await pronto(page);
    const r = await page.evaluate(async () => {
      const real = montarFamilia, o = [];
      for (const [y, pe] of [[2002], [2006], [2009], [2011], [2015], [2024], [2024, 1]]) {
        const t = [];
        for (const k of ["sem", "original", "versao"]) {
          montarFamilia = k === "sem" ? () => {} : real; Math.random = () => 0.1;
          openViewer({ ...MEMES.find((m) => m.id === (k === "versao" ? "funk" : "tapa")), t: "Mesmo título", y, date: y + "-05-10", vert: !!pe, vertFixo: !!pe }, { related: [] });
          // espera a janela assentar (o primeiro player da página ajusta o tamanho mais de uma vez)
          let b, antes = "", iguais = 0;
          for (let i = 0; i < 40 && iguais < 4; i++) { await new Promise((ok) => setTimeout(ok, 80)); b = VW.el.querySelector(pe ? ".tkv" : ".vp").getBoundingClientRect(); const v = Math.round(b.width) + "x" + Math.round(b.height); iguais = v === antes ? iguais + 1 : 0; antes = v; }
          t.push(antes);
          if (k !== "sem" && !VW.el.querySelector(pe ? ".vv-abre" : ".vv-l")) t.push("sem a lista");
        }
        o.push([y, pe, ...t]);
      }
      montarFamilia = real; return o;
    });
    for (const [y, pe, a, ...resto] of r) for (const b of resto) assert.strictEqual(b, a, `${largura}px, ${y}${pe ? " em pé" : ""}`);
    assert.deepStrictEqual(erros, []); await ctx.close();
  }
});

test("original lista as versões e a versão aponta para o original; em pé, a lista abre por cima do vídeo; selo no card", opts, async () => {
  const { ctx, page, erros } = await abrir("/index.html"); await pronto(page);
  await page.evaluate(() => openM("tapa"));
  assert.match(await page.textContent(".vv-h h5"), /Versões deste meme \(2\)/); assert.deepStrictEqual(await page.$$eval(".vv-i em", (l) => l.map((x) => x.textContent)), ["Original", "Funk", "Remix"]);
  assert.strictEqual(await page.textContent(".vv-i[aria-current] i"), "TOCANDO"); assert.strictEqual(await page.locator(".vv-de").count(), 0);
  await page.click(".vv-i[data-id=remix]"); await page.waitForSelector(".vv-de"); assert.match(await page.textContent(".vv-de"), /Versão \(remix\) de.*Tapa no Teste.*Ver o original/s);
  await page.click(".vv-de"); await page.waitForFunction(() => !document.querySelector(".vv-de") && document.querySelector(".vv-l"));
  await page.evaluate(() => openViewer({ ...MEMES.find((m) => m.id === "tapa"), y: 2024, vert: true, vertFixo: true }, { related: MEMES }));
  assert.match(await page.textContent(".vv-abre"), /2 versões/); assert.strictEqual(await page.isVisible(".vv-folha"), false);
  await page.click(".vv-abre"); assert.strictEqual(await page.isVisible(".vv-folha"), true); await page.keyboard.press("Escape");
  assert.strictEqual(await page.isVisible(".vv-folha"), false); assert.ok(await page.locator(".vw").count(), "Esc fecha só a lista");
  const c = (id) => page.evaluate((id) => card(MEMES.find((m) => m.id === id)), id);
  assert.match(await c("tapa"), /\+2 versões/); assert.match(await c("funk"), /Funk.*Tapa no Teste/s); assert.doesNotMatch(await c("outro"), /vs-selo/);
  await page.evaluate(() => openViewer(MEMES.find((m) => m.id === "outro"), { related: MEMES })); assert.strictEqual(await page.locator(".vv-l").count(), 0); assert.strictEqual(await page.locator(".vv-nova").count(), 1);
  assert.deepStrictEqual(erros, []); await ctx.close();
});

test("+ Mandar outra versão: abre o envio com o original escolhido, exige o tipo e envia; numa versão, vale o original dela", opts, async () => {
  const { ctx, page, erros, log } = await abrir("/index.html"); await pronto(page);
  await page.evaluate(() => openViewer(MEMES.find((m) => m.id === "funk"), { related: MEMES })); await page.click(".vv-nova"); await page.waitForSelector("#sVt");
  assert.match(await page.textContent(".env-vo-m"), /Tapa no Teste/);
  await page.fill("#sU", "https://www.youtube.com/watch?v=zzzzzzzzzzz"); await page.fill("#sN", "Forró da Pantera Nova"); await page.selectOption("#sY", "2010"); await page.click("#sGo");
  await page.waitForFunction(() => document.getElementById("sVoe").textContent.includes("tipo")); assert.strictEqual(log.filter((l) => l.p === "/api/envios").length, 0);
  await page.selectOption("#sVt", "cover"); await page.click("#sGo"); await page.waitForFunction(() => !document.querySelector("#modal.open"));
  const c = log.find((l) => l.p === "/api/envios").c; assert.deepStrictEqual([c.versao_de, c.versao_tipo], ["tapa", "cover"]); assert.deepStrictEqual(erros, []); await ctx.close();
  const q = await abrir("/meme/tapa"); await pronto(q.page); await q.page.evaluate(() => openViewer(MEMES.find((m) => m.id === "tapa"), { related: [] })); await q.page.waitForSelector(".vv-nova"); await q.page.click(".vv-nova");
  const f = q.page.frameLocator(".env-pop iframe"); await f.locator("#sVt").waitFor(); assert.match(await f.locator(".env-vo-m").textContent(), /Tapa no Teste/); await q.ctx.close();
});

test("painel: Editar meme liga ao original e exige o tipo; a fila mostra de quem é versão", opts, async () => {
  const { ctx, page, erros, log } = await abrir("/seppzone/index.html#memes", { papel: "admin" });
  await page.locator("button:has-text('Editar'), button:has-text('Vídeo Sozinho')").first().click(); await page.waitForSelector("dialog[open]");
  const campo = page.locator("dialog [role=combobox]").last(); await campo.fill("tapa"); await page.locator("dialog [role=option]:has-text('Tapa no Teste')").first().click();
  await page.click("dialog button[type=submit]"); await page.waitForSelector("text=escolha o tipo de versão"); assert.strictEqual(log.filter((l) => l.m === "PATCH").length, 0);
  await page.locator("dialog select:has(option[value=dublagem])").selectOption("dublagem"); await page.click("dialog button[type=submit]"); await page.waitForFunction(() => !document.querySelector("dialog[open]"));
  assert.deepStrictEqual(log.find((l) => l.m === "PATCH").c, { versao_de: "tapa", versao_tipo: "dublagem" }); assert.deepStrictEqual(erros, []); await ctx.close();
  const f = await abrir("/seppzone/index.html#moderacao", { papel: "moderador" }); await f.page.waitForSelector(".mod-versao");
  assert.match(await f.page.textContent(".mod-versao"), /Versão de: Tapa no Teste.*Funk.*ligado ao original/s); await f.ctx.close();
});

// ---- versões ficam dentro do original: fora da linha do tempo e das categorias, mas na busca, na conta e na página do original ----
test("versões não aparecem na linha do tempo nem nas categorias, continuam na conta e na busca", opts, async () => {
  const { ctx, page, erros } = await abrir("/?categoria=tv"); await pronto(page); const nomes = () => page.$$eval("#grid .card h3", (l) => l.map((x) => x.textContent).sort());
  await page.waitForFunction(() => document.querySelectorAll("#grid .card").length === 2); assert.deepStrictEqual(await nomes(), ["Tapa no Teste", "Vídeo Sozinho"]);
  assert.match(await page.textContent("#listaTopo"), /4 memes guardados/); assert.match(await page.textContent(".ltp-v"), /2 deles são versões/);
  await page.goto(base + "/?busca=funk"); await pronto(page); await page.waitForFunction(() => [...document.querySelectorAll("#grid .card h3")].some((x) => /Funk do Teste/.test(x.textContent)));
  await page.goto(base + "/linha-do-tempo.html#2006"); await page.waitForFunction(() => [...document.querySelectorAll(".lt-ab")].some((x) => /Tapa no Teste/.test(x.textContent)));
  assert.strictEqual(await page.$$eval(".lt-ab", (l) => l.filter((x) => /Funk do Teste/.test(x.textContent)).length), 0); assert.match(await page.textContent('.ry[data-k="2006"] small'), /^2 memes$/, "o ano continua contando a versão");
  // original fora do acervo: a versão aparece, senão ninguém a acharia
  assert.deepStrictEqual(await page.evaluate(() => semVersoes([{ id: "a", vde: "nao-existe" }, { id: "funk", vde: "tapa" }, { id: "b" }]).map((m) => m.id)), ["a", "b"]);
  assert.deepStrictEqual(erros, []); await ctx.close();
});

test("página do meme mostra as versões; na página da versão, o original vem primeiro", opts, async () => {
  const { ctx, page, erros } = await abrir("/meme/tapa"); await page.waitForSelector(".mm-vers"); const it = () => page.$$eval("#mmVersL .mm-it", (l) => l.map((x) => x.querySelector("em").textContent + ": " + x.querySelector("b").textContent));
  assert.match(await page.textContent(".mm-vers"), /2 versões deste meme/); assert.deepStrictEqual(await it(), ["Funk: Funk do Teste", "Remix: Remix do Teste"]); assert.strictEqual(await page.locator("#mmVersT2").count(), 0);
  await page.goto(base + "/meme/funk"); await page.waitForSelector(".mm-vers"); assert.deepStrictEqual(await it(), ["Original: Tapa no Teste", "Remix: Remix do Teste"]);
  await page.goto(base + "/meme/outro"); await page.waitForSelector(".mm-rel"); assert.strictEqual(await page.locator(".mm-vers").count(), 0); assert.deepStrictEqual(erros, []); await ctx.close();
});

test("muitas versões: o player mostra 10 e leva para todas; a página abre o resto e busca pelo nome", opts, async () => {
  const antes = ACERVO.length; for (let i = 1; i <= 30; i++) ACERVO.push(meme("m" + i, "Montagem número " + i, 2021, { versao_de: "outro", versao_tipo: "montagem", vertical: true }));
  try { for (const largura of [1280, 390]) {
    const { ctx, page, erros } = await abrir("/meme/outro", { largura }); await page.waitForSelector(".mm-vers"); const n = () => page.locator("#mmVersL .mm-it").count();
    assert.strictEqual(await n(), 6); assert.strictEqual(await page.isVisible("#mmVersQ"), false); await page.click("#mmVersT2"); assert.strictEqual(await n(), 30);
    await page.fill("#mmVersQ", "numero 27"); assert.strictEqual(await n(), 1); await page.fill("#mmVersQ", "zzz"); assert.match(await page.textContent("#mmVersL"), /Nenhuma versão/);
    for (const vert of [false, true]) {
      await page.evaluate((v) => { const m = MEMES.find((x) => x.id === "outro"); m.vert = v; openViewer(m, { related: [] }); }, vert); await page.waitForSelector(".vv .vv-l");
      assert.strictEqual(await page.locator(".vv .vv-i").count(), 11, "original, 9 versões e o Ver todas"); assert.match(await page.textContent(".vv .vv-todas"), /\+21.*Ver todas as 30 versões/s);
      assert.ok(await page.evaluate(() => { const w = document.querySelector(".vw-win"); return w.scrollWidth <= w.clientWidth + 1; }), "sem rolagem para o lado");
      await page.evaluate(() => { const m = MEMES.find((x) => x.id === "m30"); openViewer(m, { related: [] }); }); await page.waitForSelector(".vv .vv-i[aria-current]"); await page.evaluate(() => closeViewer());
    }
    await page.goto(base + "/"); await page.goto(base + "/meme/outro#versoes"); await page.waitForSelector(".mm-vers"); assert.strictEqual(await n(), 30, "o link do player já abre com todas");
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); assert.deepStrictEqual(erros, []); await ctx.close(); } }
  finally { ACERVO.length = antes; }
});
