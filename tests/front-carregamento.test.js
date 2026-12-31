// Carregamento: a lista completa não é refeita à toa (e no app entra aos poucos), a lista guardada nesta visita abre na hora e é conferida por trás,
// a conta e o resto são pedidos uma vez só, a capa dos tweets só é desenhada quando aparece, e o app põe as animações para descansar.
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
let chromium = null;
for (const m of [process.env.PLAYWRIGHT_MODULE, "playwright"]) { if (!m) continue; try { ({ chromium } = require(m)); break; } catch { /* próximo */ } }
const RAIZ = path.join(__dirname, ".."), opts = { skip: chromium ? false : "playwright não instalado" };
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".json": "application/json" };
const US = { id: 1, apelido: "Ana", avatar_gato: { fur: 1, pat: 1, eye: 2, acc: 0, clo: 1, bg: 0, exp: 1 }, cadastro_completo: true }, PT = { id: "banda_larga", nome: "Banda larga", cor: "#2fbf5b", xp_minimo: 150 };
let srv, nav, base, PED = [], ACERVO = null, versao = 1;
const meme = (i, t) => ({ id: "m" + i, titulo: t || "Meme " + i, ano: 2000 + i % 25, data: null, categoria: "Vídeos", categorias: [], tipo: "video", youtube_id: null, emoji: "🎬", descricao: "", midias: [], etiquetas: [], adicionado_em: "2026-01-01T12:00:00Z" });
const TW = Array.from({ length: 30 }, (_, i) => ({ id: i + 1, usuario: "u" + i, nome: "Pessoa " + i, texto: "Tweet número " + i + " com um texto comprido o bastante para quebrar", data: 2008 + i % 10 + "-05-01", precisao: "dia", categorias: [], memes: [] }));
test.before(async () => {
  if (!chromium) return; ACERVO = Array.from({ length: 700 }, (_, i) => meme(i));
  srv = await new Promise((ok) => { const s = http.createServer((q, r) => { const U = new URL(q.url, "http://x"); let u = decodeURIComponent(U.pathname); const j = (o, st = 200, h = {}) => { r.writeHead(st, { "content-type": "application/json", ...h }); r.end(JSON.stringify(o)); };
    if (u.startsWith("/api/")) { PED.push(q.method + " " + q.url);
      if (u === "/api/memes") { const off = +U.searchParams.get("offset"), et = `W/"${versao}-${off}"`, h = { etag: et, "cache-control": "public, max-age=60, stale-while-revalidate=300" }; if (q.headers["if-none-match"] === et) { r.writeHead(304, h); return r.end(); } return j({ total: ACERVO.length, limite: 500, offset: off, itens: ACERVO.slice(off, off + 500) }, 200, h); }
      if (u === "/api/tweets") return j({ itens: TW }); if (u === "/api/eu") return j({ usuario: US, papel: "usuario", patente: PT, csrf: "x" }); if (u === "/api/carteira") return j({ usuario: US, patente: PT, moedas: 10, xp: 200, pacotes: [] }); if (u === "/api/visita") return j({}); if (u === "/api/links/aprovados") return j({});
      if (u === "/api/ranking") return j({ metrica: "xp", itens: [{ posicao: 1, apelido: "Ana", valor: 200, patente: "Banda larga" }] }); if (u === "/api/sobedesce") return j({ sobe: [], desce: [] }); return j({}, 404); }
    if (u === "/") u = "/index.html"; const a = path.join(RAIZ, u); if (!a.startsWith(RAIZ) || !fs.existsSync(a) || fs.statSync(a).isDirectory()) { r.writeHead(404); return r.end(); } if (/\.html$/.test(a)) PED.push("PAG " + u + " " + (q.headers["sec-fetch-dest"] || "")); r.writeHead(200, { "content-type": MIME[path.extname(a)] || "application/octet-stream", "cache-control": "no-cache" }); fs.createReadStream(a).pipe(r); }).listen(0, "127.0.0.1", () => ok(s)); });
  base = `http://127.0.0.1:${srv.address().port}`; // sites de fora ficam sem endereço (interceptar pelo Playwright desligaria o cache do navegador, que é parte do que se testa aqui)
  nav = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ["--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1"] });
});
test.after(async () => { if (nav) await nav.close(); if (srv) srv.close(); });
async function abrir(url, { app = false, sw = "block", calmo = "reduce", abertura = false, pc = false } = {}) {
  PED = []; versao++; const ctx = await nav.newContext({ ...(pc ? { viewport: { width: 1280, height: 800 } } : { viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true }), serviceWorkers: sw, reducedMotion: calmo });
  await ctx.addInitScript(([app, abertura]) => { localStorage.setItem("ns_convidado", "1"); if (abertura) Object.defineProperty(navigator, "webdriver", { get: () => false }); else sessionStorage.setItem("ns_abertura", "1"); if (app) Object.defineProperty(navigator, "standalone", { value: true }); }, [app, abertura]);
  const page = await ctx.newPage(), erros = []; page.on("pageerror", (e) => erros.push(e.message));
  const vai = async (u) => { await page.goto(base + u); await page.waitForFunction(() => typeof ACERVO_ESTADO !== "undefined" && ACERVO_ESTADO === "pronto" && Tweets.chegou && ECO.pronto); await page.waitForTimeout(200); };
  await vai(url); return { ctx, page, erros, vai };
}
const conta = (re) => PED.filter((x) => re.test(x)).length;

test("lista completa no computador: entra aos poucos, Ctrl+F traz o resto, e é montada uma vez por mudança, não a cada resposta do servidor", opts, async () => {
  const { ctx, page, erros } = await abrir("/index.html?ver=todos", { pc: true }), n = () => page.locator("#grid > .card").count(); assert.strictEqual(await n(), 60);
  await page.keyboard.press("Control+f"); assert.strictEqual(await n(), 700);
  const r = await page.evaluate(() => { const c = document.querySelector("#grid > .card"); renderGrid(); renderAll(); lerLista(); const igual = c === document.querySelector("#grid > .card"); formato = "imagem"; renderGrid(); return [igual, document.querySelectorAll("#grid > .card").length]; });
  assert.deepStrictEqual(r, [true, 0]); assert.deepStrictEqual(erros, []); await ctx.close();
});
for (const [onde, o] of [["app", { app: true }], ["navegador do celular", {}], ["computador", { pc: true }]]) test(`lista completa no ${onde}: 60 de cada vez, até o fim; sair e voltar traz o tanto que já estava na tela`, opts, async () => {
  const { ctx, page, erros } = await abrir("/index.html?ver=todos", o), n = () => page.locator("#grid > .card").count(); assert.strictEqual(await n(), 60);
  await page.evaluate(() => scrollTo({ top: document.querySelector("#grid").lastElementChild.offsetTop - 300, behavior: "instant" })); await page.waitForFunction(() => document.querySelectorAll("#grid > .card").length > 60); const q = await n(); assert.ok(q < 700);
  await page.reload(); await page.waitForFunction((q) => document.querySelectorAll("#grid > .card").length >= q, q);
  for (let i = 0; i < 40 && await n() < 700; i++) { await page.evaluate(() => scrollTo({ top: document.querySelector("#grid").lastElementChild.offsetTop - 300, behavior: "instant" })); await page.waitForTimeout(60); }
  assert.strictEqual(await n(), 700); assert.strictEqual(await page.evaluate(() => new Set([...document.querySelectorAll("#grid > .card")].map((c) => c.getAttribute("onclick"))).size), 700, "sem repetir");
  await page.evaluate(() => { formato = "imagem"; renderGrid(); formato = "todos"; renderGrid(); }); assert.strictEqual(await n(), 60, "outro filtro recomeça"); assert.deepStrictEqual(erros, []); await ctx.close();
});
test("tudo é pedido uma vez só no começo: conta, tweets, ranking, sobe.desce e links", opts, async () => {
  const { ctx, page } = await abrir("/index.html"); await page.waitForFunction(() => /Ana/.test(document.querySelector("#rkHome").textContent)); await page.waitForFunction(() => !document.querySelector("main [data-vindo]"));
  for (const [re, x] of [[/GET \/api\/eu$/, "conta"], [/\/api\/tweets/, "tweets"], [/\/api\/ranking/, "ranking"], [/\/api\/sobedesce/, "sobe.desce"], [/links\/aprovados/, "links"], [/\/api\/memes\?.*offset=0/, "memes"]]) assert.strictEqual(conta(re), 1, x); await ctx.close();
});
test("na mesma visita a lista já conferida abre do aparelho e é conferida por trás; mudou no servidor, a tela atualiza sozinha", opts, async () => {
  const { ctx, page, erros, vai } = await abrir("/linha-do-tempo.html#2005"); assert.strictEqual(await page.evaluate(() => ACERVO_GUARDADO), false);
  PED = []; await page.goto(base + "/index.html"); await page.waitForFunction(() => typeof ACERVO_ESTADO !== "undefined" && ACERVO_ESTADO === "pronto"); assert.strictEqual(conta(/api\/memes\?/), 0, "não esperou o servidor"); assert.strictEqual(await page.evaluate(() => ALL.length), 700);
  ACERVO = [...ACERVO, meme(900, "Acabou de entrar")]; versao++;
  await page.waitForFunction(() => ALL.some((a) => a.t === "Acabou de entrar")); assert.strictEqual(await page.evaluate(() => ALL.length), 701);
  PED = []; await page.reload(); await page.waitForFunction(() => typeof ACERVO_ESTADO !== "undefined" && ACERVO_ESTADO === "pronto"); assert.ok(conta(/api\/memes\?/) >= 2, "atualizar a página pergunta ao servidor"); assert.deepStrictEqual(erros, []); await ctx.close();
});
test("tela de abertura: só some com tudo pronto na tela", opts, async () => {
  const { ctx, page, erros } = await abrir("/index.html", { abertura: true, calmo: "no-preference" }); await page.waitForFunction(() => !document.getElementById("abre")).catch(() => { });
  assert.strictEqual(await page.evaluate(() => !!document.getElementById("abre")), false); assert.strictEqual(await page.evaluate(() => document.querySelectorAll("main .esq,main [data-vindo],.acervo-vindo").length), 0); assert.match(await page.textContent("#rkHome"), /Ana/); assert.deepStrictEqual(erros, []); await ctx.close();
});
test("capa do tweet só é desenhada quando alguém vai mostrar", opts, async () => {
  const { ctx, page } = await abrir("/linha-do-tempo.html#2010"); const r = await page.evaluate(() => { let n = 0; const o = CanvasRenderingContext2D.prototype.measureText; CanvasRenderingContext2D.prototype.measureText = function (...a) { n++; return o.apply(this, a); }; const L = Tweets.itens.map((t) => Tweets.comoMeme({ ...t, id: t.id + 5000 })); const antes = n, img = L[0].img, c = { ...L[1] }; return [antes, /^data:image\/svg/.test(img), n > 0, /^data:image\/svg/.test(c.img), L[0].img === img]; });
  assert.deepStrictEqual(r, [0, true, true, true, true]); await ctx.close();
});
test("app: animação sem fim para fora da tela e enquanto rola, e volta quando para; no navegador ninguém mexe", opts, async () => {
  const { ctx, page } = await abrir("/linha-do-tempo.html#2010", { app: true, calmo: "no-preference" });
  await page.evaluate(() => { const s = document.createElement("style"); s.textContent = "@keyframes vaiv{to{opacity:.5}}.tz{height:20px;animation:vaiv 1s infinite alternate}"; document.head.append(s); const a = document.createElement("div"), b = document.createElement("div"); a.className = b.className = "tz"; a.id = "tz1"; b.id = "tz2"; document.querySelector("main").prepend(a); document.body.append(b); scrollTo({ top: 0, behavior: "instant" }); });
  const est = () => page.evaluate(() => ["tz1", "tz2"].map((i) => document.getElementById(i).getAnimations()[0].playState).join()); await page.waitForFunction(() => document.getElementById("tz2").getAnimations()[0].playState === "paused"); assert.strictEqual(await est(), "running,paused");
  assert.strictEqual(await page.evaluate(async () => { scrollTo({ top: 5, behavior: "instant" }); await new Promise((r) => setTimeout(r, 60)); return document.getElementById("tz1").getAnimations()[0].playState; }), "paused"); await page.waitForTimeout(350); assert.strictEqual(await est(), "running,paused"); await ctx.close();
});
test("app: a página da barra vem adiantada e abre sem pedir de novo ao servidor", opts, async () => {
  const { ctx, page, vai } = await abrir("/memepedia.html", { app: true, sw: "allow" }).catch(async () => abrir("/index.html", { app: true, sw: "allow" }));
  await page.waitForFunction(() => navigator.serviceWorker.controller); await vai("/index.html"); PED = []; await page.evaluate(() => { document.querySelector('.ab [data-ab="tl"]').dispatchEvent(new Event("touchstart", { bubbles: true })); }); for (let i = 0; i < 60 && !conta(/PAG \/linha-do-tempo\.html empty/); i++) await page.waitForTimeout(100);
  await page.waitForTimeout(150); assert.strictEqual(conta(/PAG \/linha-do-tempo\.html empty/), 1); await page.click('.ab [data-ab="tl"]'); await page.waitForURL(/linha-do-tempo/); await page.waitForSelector(".ab"); assert.ok(await page.evaluate(() => performance.getEntriesByType("navigation")[0].workerStart > 0)); await ctx.close();
});
