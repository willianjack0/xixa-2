// Selos escondidos: passo 3 do cadastro, pergunta única para quem já tem conta, aba no Editar perfil, e os memes fora das listas.
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
let chromium = null;
for (const m of [process.env.PLAYWRIGHT_MODULE, "playwright"]) { if (!m) continue; try { ({ chromium } = require(m)); break; } catch { /* próximo */ } }
const RAIZ = path.join(__dirname, "..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const opts = { skip: chromium ? false : "playwright não instalado" };
let srv, nav, base;
test.before(async () => { if (!chromium) return;
  srv = await new Promise((ok) => { const s = http.createServer((q, r) => { let u = decodeURIComponent(new URL(q.url, "http://x").pathname); if (u === "/") u = "/index.html"; if (/^\/meme\//.test(u)) u = "/meme.html"; if (/^\/tweets?(\/\d+)?$/.test(u)) u = "/tweets.html"; const a = path.join(RAIZ, u);
    if (!a.startsWith(RAIZ) || !fs.existsSync(a) || fs.statSync(a).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[path.extname(a)] || "application/octet-stream" }); fs.createReadStream(a).pipe(r); }).listen(0, "127.0.0.1", () => ok(s)); });
  base = `http://127.0.0.1:${srv.address().port}`; nav = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); });
test.after(async () => { if (nav) await nav.close(); if (srv) srv.close(); });

const meme = (id, titulo, cuidado_tipo = null, ano = 2012) => ({ id, titulo, ano, data: null, categoria: "TV", tipo: "video", raridade: null, emoji: null, descricao: "", autor: null, duracao: null, youtube_id: "AAAAAAAAAA" + id.length % 10, inicio: null, fim: null, vertical: false, video_url: null, cuidado_tipo, cuidado_nota: null, versao_de: null, versao_tipo: null, enviado_por: null, etiquetas: [], categorias: [], midias: [] });
const ACERVO = [meme("um-meme", "Um meme"), meme("outro-meme", "Outro meme"), meme("terceiro", "Terceiro"), meme("com-racismo", "Meme com selo", "racismo"), meme("mais-dezoito", "Meme adulto", "adulto")];
const TW = (id, adulto) => ({ id, url: null, modo: "link", usuario: "fulano", nome: "Fulano", texto: "tweet " + id, data: "2012-06-0" + id, apagado: false, adulto, foto: null, imagem: null, print: null, memes: [], categorias: [], contexto: null });
async function abrir(url, { selos, completo = true, w = 1280, h = 860, tema = "light", convidado = false, local = null } = {}) {
  const ctx = await nav.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: process.env.SHOT ? 2 : 1, reducedMotion: "reduce", serviceWorkers: "block", locale: "pt-BR" });
  await ctx.addInitScript(([t, l, c]) => { try { localStorage.setItem("ns_theme", t); if (c) localStorage.setItem("ns_convidado", "1"); if (l && !sessionStorage.getItem("ja")) { localStorage.setItem("ns_selos_fora", l); sessionStorage.setItem("ja", "1"); } } catch { /* */ } }, [tema, local && JSON.stringify(local), convidado]);
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  const st = { selos, completo, layout: "orkut", gato: completo ? { fur: 3, pat: 1, eye: 0, acc: 3, clo: 0, bg: 0 } : null, patches: [] }, pat = { id: "banda_larga", nome: "Banda larga", cor: "#2fbf5b", xp_minimo: 150 };
  const eu = () => ({ id: 1, apelido: "Ana", avatar_gato: st.gato, cadastro_completo: st.completo, perfil_layout: st.layout, ...(st.selos === undefined ? {} : { selos_ocultos: st.selos }) });
  await ctx.route("**/api/**", (r) => { const q = r.request(), p = new URL(q.url()).pathname, j = (o, s = 200) => r.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) });
    if (p === "/api/memes") return j({ total: ACERVO.length, limite: 500, offset: 0, itens: ACERVO }); if (p === "/api/tweets") return j({ itens: [TW(1, false), TW(2, true)] });
    if (p === "/api/personalidades") return j({ itens: [], verbetes: {} });
    if (convidado) return j({}, 401);
    if (p === "/api/eu" && q.method() === "PATCH") { const c = JSON.parse(q.postData()); st.patches.push(c); if (c.avatar_gato) { st.gato = c.avatar_gato; st.completo = true; } if (c.perfil_layout) st.layout = c.perfil_layout; if (c.selos_ocultos) st.selos = c.selos_ocultos; return j({ usuario: eu(), pacote_boas_vindas: null }); }
    if (p === "/api/eu") return j({ usuario: eu(), papel: "usuario", patente: pat, moedas: 1, xp: 200, csrf: "t" });
    if (p === "/api/carteira") return j({ usuario: { id: 1, apelido: "Ana" }, moedas: 1, xp: 200, patente: pat, pacotes: [], cartas: {} });
    if (/^\/api\/perfil\/[^/]+$/.test(p)) return j({ perfil: { apelido: "Ana", avatar_gato: st.gato, layout: st.layout, membro_desde: "2026-11-01T12:00:00Z", eh_meu: true, mostrar_trocas: false }, patente: pat, proxima_patente: null, xp: 200, carta_favorita: null, recados: 0, album: { total: 1, tenho: 0, colecoes_completas: 0, colecoes: [], cartas: [] } });
    return j({ itens: [] }); });
  const page = await ctx.newPage(), erros = []; page.on("pageerror", (e) => erros.push(e.message)); await page.goto(base + url); return { ctx, page, st, erros };
}
const pronto = (page) => page.waitForFunction(() => typeof ACERVO_ESTADO !== "undefined" && ACERVO_ESTADO === "pronto" && ECO.pronto !== undefined);
const foto = async (page, n) => { if (process.env.SHOT) { await page.waitForTimeout(400); await page.screenshot({ path: `${process.env.SHOT}-${n}.png` }); } };
const cabe = (page) => page.evaluate(() => { const d = document.querySelector(".se-dlg"), b = [...d.querySelectorAll("button")].map((x) => x.getBoundingClientRect()); return { lado: d.scrollWidth > d.clientWidth, rola: d.scrollHeight > d.clientHeight + 1, alvo: Math.min(...b.map((x) => x.height)) }; });

for (const [w, h, tema] of [[1280, 860, "light"], [390, 844, "dark"], [375, 667, "dark"]]) test(`quem já tem conta vê só esta tela, uma vez (${w}px)`, opts, async () => {
  const { ctx, page, st, erros } = await abrir("/index.html", { selos: null, w, h, tema }); await page.waitForSelector(".se-dlg[open]");
  assert.strictEqual(await page.locator(".se-t").count(), 10); assert.doesNotMatch(await page.textContent(".se-dlg"), /Gatinho|Palavrão/); assert.strictEqual(await page.evaluate(() => document.getElementById("sgm").classList.contains("open")), false);
  const c = await cabe(page); assert.strictEqual(c.lado, false); if (w !== 1280) assert.strictEqual(c.rola, false, "cabe sem rolar"); assert.ok(c.alvo >= 36);
  await foto(page, "novidade-" + w); await page.click('[data-selo="racismo"]'); await page.click('[data-selo="adulto"]'); await page.click('[data-selo="etarismo"]'); await page.click('[data-selo="etarismo"]');
  assert.match(await page.textContent(".se-dlg .sg-go"), /Esconder 2 selos/); await foto(page, "marcado-" + w);
  await page.click(".se-dlg .sg-go"); await page.waitForSelector(".se-dlg .ex"); assert.deepStrictEqual(st.patches, [{ selos_ocultos: ["adulto", "racismo"] }]); assert.match(await page.textContent(".ex"), /Editar perfil \/ Selos/); assert.strictEqual((await cabe(page)).lado, false); await foto(page, "explica-" + w);
  await page.click(".se-dlg .sg-go"); await page.waitForSelector(".se-dlg", { state: "detached" }); await pronto(page);
  assert.deepStrictEqual(await page.evaluate(() => MEMES.map((m) => m.id).sort()), ["outro-meme", "terceiro", "um-meme"]);
  await page.reload(); await pronto(page); await page.waitForTimeout(2500); assert.strictEqual(await page.locator(".se-dlg").count(), 0, "não pergunta de novo"); assert.deepStrictEqual(erros, []); await ctx.close();
});
test("fechar no X ou no Esc vale como ver tudo; conta antiga sem o campo não vê a tela", opts, async () => {
  for (const jeito of ["x", "esc", "pular"]) { const { ctx, page, st } = await abrir("/index.html", { selos: null }); await page.waitForSelector(".se-dlg[open]");
    if (jeito === "x") await page.click(".se-dlg .sg-x"); else if (jeito === "esc") await page.keyboard.press("Escape"); else await page.click(".se-dlg .sg-pular");
    await page.waitForSelector(".se-dlg", { state: "detached" }); assert.deepStrictEqual(st.patches, [{ selos_ocultos: [] }], jeito); await ctx.close(); }
  const { ctx, page } = await abrir("/index.html", {}); await pronto(page); await page.waitForTimeout(2200); assert.strictEqual(await page.locator(".se-dlg").count(), 0); await ctx.close();
});
test("cadastro: gatinho, perfil, selos, explicação e site", opts, async () => {
  const { ctx, page, st, erros } = await abrir("/index.html", { selos: null, completo: false, w: 390, h: 844, tema: "dark" }); await page.waitForSelector("#sgm.open"); assert.match(await page.textContent("#sgm .sg-steps"), /Gatinho.*Perfil.*Selos/);
  await page.click("#sgGo"); await page.waitForSelector("#sgP2 .sg-lay"); await page.click("#sgGo2"); await page.waitForSelector(".se-dlg[open]"); assert.strictEqual(await page.evaluate(() => document.getElementById("sgm").classList.contains("open")), false); assert.match(await page.textContent(".se-dlg .sg-steps"), /Gatinho.*Perfil.*3.*Selos/);
  await page.click('[data-selo="racismo"]'); await foto(page, "cadastro"); await page.click(".se-dlg .sg-go"); await page.waitForSelector(".ex"); assert.match(await page.textContent(".se-dlg .sg-go"), /Entrar no site/); await page.click(".se-dlg .sg-go"); await page.waitForSelector(".se-dlg", { state: "detached" });
  assert.deepStrictEqual(st.patches.map((p) => Object.keys(p)[0]), ["avatar_gato", "perfil_layout", "selos_ocultos"]); assert.deepStrictEqual(erros, []); await ctx.close();
});
test("memes escondidos: fora da lista e da busca, com a conta embaixo; o link abre com aviso", opts, async () => {
  let p = await abrir("/index.html?ver=todos", { selos: ["racismo", "adulto"], w: 390, h: 844, tema: "dark" }); await pronto(p.page); await p.page.waitForSelector("#selosNota");
  assert.strictEqual(await p.page.locator("#grid .card").count(), 3); assert.match(await p.page.textContent("#selosNota"), /2 memes escondidos pelas suas escolhas.*Mudar/); assert.strictEqual(await p.page.evaluate(() => buscarMemes("selo").some((x) => x.a.id === "com-racismo")), false);
  await p.page.locator("#selosNota").scrollIntoViewIfNeeded(); await foto(p.page, "nota"); assert.deepStrictEqual(p.erros, []); await p.ctx.close();
  p = await abrir("/linha-do-tempo.html#2012", { selos: ["racismo"] }); await pronto(p.page); await p.page.waitForSelector("#selosNota"); assert.match(await p.page.textContent("#selosNota"), /1 meme escondido/); assert.doesNotMatch(await p.page.textContent("#stage"), /Meme com selo/); assert.deepStrictEqual(p.erros, []); await p.ctx.close();
  p = await abrir("/meme/com-racismo", { selos: ["racismo"], w: 390, h: 844, tema: "dark" }); await p.page.waitForSelector(".se-esc"); assert.match(await p.page.textContent(".se-esc"), /Escondido por você.*selo Racismo/); await foto(p.page, "link");
  await p.page.click("[data-ver]"); await p.page.waitForSelector("#mmCapa"); assert.match(await p.page.textContent("#mm h1"), /Meme com selo/); assert.deepStrictEqual(p.erros, []); await p.ctx.close();
  p = await abrir("/memepedia.html#com-racismo", { selos: ["racismo"] }); await p.page.waitForSelector(".se-esc"); await p.page.click("[data-ver]"); await p.page.waitForFunction(() => /Meme com selo/.test(document.querySelector("#wm h1")?.textContent || "")); assert.deepStrictEqual(p.erros, []); await p.ctx.close();
});
test("tweets +18 saem da lista de quem escondeu o +18; a página do tweet continua abrindo", opts, async () => {
  let p = await abrir("/tweets", { selos: ["adulto"] }); await p.page.waitForSelector("#ntL ol>li"); await p.page.waitForFunction(() => document.querySelectorAll("#ntL ol>li").length === 1); assert.deepStrictEqual(p.erros, []); await p.ctx.close();
  p = await abrir("/tweet/2", { selos: ["adulto"] }); await p.page.waitForSelector(".nt-18"); await p.ctx.close();
  p = await abrir("/tweets", { selos: [] }); await p.page.waitForSelector("#ntL ol>li"); assert.strictEqual(await p.page.locator("#ntL ol>li").count(), 2); await p.ctx.close();
});
test("Editar perfil / Selos: aba com as escolhas marcadas; salvar devolve os memes; sair da conta limpa a escolha do aparelho", opts, async () => {
  const { ctx, page, st, erros } = await abrir("/perfil.html#selos", { selos: ["racismo", "adulto"], w: 390, h: 844, tema: "dark" }); await page.waitForSelector("#dlg[open] .se-aba .se-t");
  assert.deepStrictEqual(await page.$$eval('.se-aba [aria-pressed="true"]', (l) => l.map((b) => b.dataset.selo)), ["adulto", "racismo"]); assert.strictEqual(await page.isVisible("#dlgCorpo"), false); await foto(page, "aba");
  await page.click('[data-aba="perfil"]'); assert.strictEqual(await page.isVisible("#lays"), true); await page.click('[data-aba="selos"]'); await page.click('.se-aba [data-selo="racismo"]'); await page.click("#btSalvar"); await page.waitForFunction(() => !document.getElementById("dlg").open);
  assert.deepStrictEqual(st.patches.at(-1).selos_ocultos, ["adulto"]); await pronto(page); assert.strictEqual(await page.evaluate(() => MEMES.some((m) => m.id === "com-racismo") && !MEMES.some((m) => m.id === "mais-dezoito")), true); assert.deepStrictEqual(erros, []); await ctx.close();
  const v = await abrir("/index.html", { convidado: true, local: ["racismo"] }); await pronto(v.page); await v.page.waitForFunction(() => MEMES.some((m) => m.id === "com-racismo")); assert.strictEqual(await v.page.evaluate(() => localStorage.getItem("ns_selos_fora")), null); await v.ctx.close();
});

test("uma janela sozinha por dia: depois da pergunta dos selos, as Boas novas não abrem; e, se elas já abriram hoje, a pergunta espera", opts, async () => {
  const { ctx, page } = await abrir("/index.html", { selos: null }); await page.waitForSelector(".se-dlg[open]");
  const r = await page.evaluate(() => [NOVV.pop === hojeBR(), novEspera > 0]); assert.deepStrictEqual(r, [true, true]); await page.keyboard.press("Escape"); await page.waitForTimeout(400);
  await page.evaluate(() => { SESSAO.usuario.selos_ocultos = null; selosDaConta(); }); await page.waitForTimeout(2300); assert.strictEqual(await page.locator(".se-dlg").count(), 0); await ctx.close();
});
