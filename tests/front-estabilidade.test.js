// Estabilidade: o servidor cai e volta e a página se conserta sozinha, sem conexão não é o mesmo que sem conta, a visita não é repetida a cada página,
// o cabeçalho não muda de altura quando a conta chega, abrir e fechar memes não enche a memória, e o botão da página de artes dá para ler.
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
const ACERVO = Array.from({ length: 700 }, (_, i) => ({ id: "m" + i, titulo: "Meme " + i, ano: 2000 + i % 25, data: null, categoria: "Vídeos", categorias: [], tipo: "video", youtube_id: "abcdefghi" + String(i % 100).padStart(2, "0"), emoji: "🎬", descricao: "Uma descrição.", midias: [], etiquetas: [], adicionado_em: "2026-01-01T12:00:00Z" }));
const TW = [{ id: 1, usuario: "fulano", nome: "Fulano", texto: "Um tweet que marcou época", data: "2012-05-01", precisao: "dia", categorias: [], memes: [] }];
const PES = { itens: [{ id: "silvio-santos", nome: "Silvio Santos", tipo: "pessoa", termos: ["silvio santos"], excluir: [], memes: ["m1"], redes: [] }], verbetes: { m1: "silvio-santos" } };
let srv, nav, base, PED = [], fora = false, logada = true;
test.before(async () => {
  if (!chromium) return;
  srv = await new Promise((ok) => { const s = http.createServer((q, r) => { const U = new URL(q.url, "http://x"); let u = decodeURIComponent(U.pathname); const j = (o, st = 200) => { r.writeHead(st, { "content-type": "application/json", "cache-control": "no-store" }); r.end(JSON.stringify(o)); };
    if (u.startsWith("/api/")) { PED.push(q.method + " " + q.url); if (fora) return j({ erro: "fora do ar" }, 503);
      if (u === "/api/memes") { const off = +U.searchParams.get("offset"); return j({ total: ACERVO.length, limite: 500, offset: off, itens: ACERVO.slice(off, off + 500) }); }
      if (u === "/api/tweets") return j({ itens: TW }); if (u === "/api/personalidades") return j(PES); if (u === "/api/memepedia") return j({}); if (u === "/api/personalidades/textos") return j({ "silvio-santos": { origem: { texto: "Texto que veio depois que o servidor voltou.", fonte: null, autor: "Ana" } } });
      if (u === "/api/links/aprovados") return j({}); if (u === "/api/sobedesce") return j({ sobe: [], desce: [] }); if (u === "/api/ranking") return j({ metrica: "xp", itens: [] });
      if (!logada) return j({ erro: "sem sessão" }, /^\/api\/(eu|carteira|visita|album)/.test(u) ? 401 : 404);
      if (u === "/api/eu") return j({ usuario: US, papel: "usuario", patente: PT, csrf: "x" }); if (u === "/api/carteira") return j({ usuario: US, patente: PT, moedas: 10, xp: 200, pacotes: [] }); if (u === "/api/visita") return j({}); return j({}, 404); }
    if (u === "/") u = "/index.html"; if (u === "/tweets") u = "/tweets.html"; const a = path.join(RAIZ, u); if (!a.startsWith(RAIZ) || !fs.existsSync(a) || fs.statSync(a).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[path.extname(a)] || "application/octet-stream" }); fs.createReadStream(a).pipe(r); }).listen(0, "127.0.0.1", () => ok(s)); });
  base = `http://127.0.0.1:${srv.address().port}`; nav = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ["--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1"] });
});
test.after(async () => { if (nav) await nav.close(); if (srv) srv.close(); });
async function abrir(url, { pc = false, conta = true, caido = false } = {}) {
  PED = []; fora = caido; logada = conta; const ctx = await nav.newContext({ ...(pc ? { viewport: { width: 1280, height: 800 } } : { viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true }), serviceWorkers: "block", reducedMotion: "reduce" });
  await ctx.addInitScript((c) => { if (!c) localStorage.setItem("ns_convidado", "1"); sessionStorage.setItem("ns_abertura", "1"); localStorage.setItem("ns_ac_partes", "2"); }, conta);
  const page = await ctx.newPage(), erros = []; page.on("pageerror", (e) => erros.push(e.message)); await page.goto(base + url); return { ctx, page, erros };
}
const pronto = (page) => page.waitForFunction(() => ACERVO_ESTADO === "pronto" && (ECO.pronto || ECO.convidado));

for (const conta of [true, false]) test(`o servidor caiu e voltou: a página se conserta sozinha e a faixa some (${conta ? "com conta" : "visitante"})`, opts, async () => {
  const { ctx, page, erros } = await abrir("/index.html?ver=todos", { conta, caido: true }); await page.locator("#ecooff").waitFor(); await page.waitForFunction(() => ACERVO_ESTADO === "falhou"); assert.strictEqual(await page.locator(".ac-falhou").count(), 1);
  const w = await ctx.newPage(); await w.goto(base + "/memepedia.html#silvio-santos"); const t = await ctx.newPage(); await t.goto(base + "/tweets"); await t.getByText("Não deu para carregar os tweets agora").waitFor(); fora = false;
  for (const p of [page, w, t]) await p.locator("#ecooff button").click({ timeout: 4000 }).catch(() => {}); // o mesmo que a faixa faz sozinha de tempos em tempos
  await pronto(page); await page.waitForFunction(() => !document.querySelector("#ecooff,.ac-falhou") && document.querySelectorAll("#grid > .card").length >= 60);
  await w.getByText("Texto que veio depois que o servidor voltou.").first().waitFor(); assert.strictEqual(await w.locator("#wm h1").first().textContent(), "Silvio Santos"); await t.getByText("Um tweet que marcou época").first().waitFor(); assert.deepStrictEqual(erros, []); await ctx.close();
});
test("queda curta: a resposta de erro guardada do começo não vale para as próximas tentativas", opts, async () => {
  const { ctx, page } = await abrir("/linha-do-tempo.html", { caido: true }); await page.waitForTimeout(3600); fora = false; await page.waitForFunction(() => ACERVO_ESTADO !== "carregando"); assert.strictEqual(await page.evaluate(() => ACERVO_ESTADO), "pronto"); await ctx.close();
});
test("perfil sem servidor não manda quem tem conta entrar de novo; sem conta, manda", opts, async () => {
  const a = await abrir("/perfil.html", { caido: true }); await a.page.getByText("Não consegui carregar o perfil").waitFor(); assert.strictEqual(await a.page.getByText("Entre para ver o seu perfil").count(), 0); assert.strictEqual(await a.page.locator("#tentar").count(), 1); await a.ctx.close();
  const b = await abrir("/perfil.html", { conta: false }); await b.page.getByText("Entre para ver o seu perfil").first().waitFor(); await b.ctx.close();
});
test("a visita do dia é mandada uma vez, não a cada página", opts, async () => {
  const { ctx, page } = await abrir("/index.html"); await pronto(page); for (const u of ["/linha-do-tempo.html", "/memepedia.html", "/index.html"]) { await page.goto(base + u); await pronto(page); }
  assert.strictEqual(PED.filter((x) => x === "POST /api/visita").length, 1);
  await page.evaluate(() => { const v = JSON.parse(localStorage.ns_visita); v.em -= 31 * 60000; localStorage.ns_visita = JSON.stringify(v); }); await page.goto(base + "/index.html"); await pronto(page); assert.strictEqual(PED.filter((x) => x === "POST /api/visita").length, 2, "meia hora depois, de novo"); await ctx.close();
});
test("computador: o cabeçalho tem a mesma altura antes e depois de a conta chegar", opts, async () => {
  const alt = (p) => p.evaluate(() => document.querySelector(".hd").getBoundingClientRect().height), a = await abrir("/linha-do-tempo.html", { pc: true, conta: false }); await pronto(a.page); const x = await alt(a.page); await a.ctx.close();
  const b = await abrir("/linha-do-tempo.html", { pc: true }); await pronto(b.page); assert.strictEqual(await alt(b.page), x); await b.ctx.close();
});
test("abrir e fechar memes devolve a memória", opts, async () => {
  const { ctx, page, erros } = await abrir("/index.html?ver=todos"); await pronto(page); const s = await ctx.newCDPSession(page); await s.send("Performance.enable");
  const nos = async () => { await page.waitForTimeout(900); for (let i = 0; i < 3; i++) await s.send("HeapProfiler.collectGarbage"); const { metrics } = await s.send("Performance.getMetrics"); return metrics.find((m) => m.name === "Nodes").value; };
  const vai = async (de, n) => { for (let i = de; i < de + n; i++) { await page.evaluate((i) => openM("m" + i), i); await page.locator(".vw.open,.vw").first().waitFor(); await page.evaluate(() => closeViewer()); await page.waitForTimeout(60); } };
  await vai(0, 6); const a = await nos(); await vai(6, 20); const d = await nos() - a; assert.ok(d < 1200, `sobraram ${d} elementos na memória depois de 20 memes`); assert.deepStrictEqual(erros, []); await ctx.close();
});
test("enviar arte: o texto do botão azul é claro", opts, async () => {
  const { ctx, page } = await abrir("/enviar-arte.html"); const cor = await page.locator(".ea a.ea-btn").first().evaluate((e) => getComputedStyle(e).color); assert.ok(/rgb\((\d+), (\d+), (\d+)\)/.exec(cor).slice(1).every((n) => +n > 200), cor); await ctx.close();
});
