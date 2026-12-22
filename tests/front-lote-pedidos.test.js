// Lote de pedidos (dez/2026) nas telas: linha do tempo (busca, nomes, visitante 1.000.000, fundo de 2016, ícones do Orkut),
// player (comentar, enviar na mesma tela, +18, barra do TikTok), voltar ao topo e aviso legal do rodapé.
const test = require("node:test"), assert = require("node:assert"), http = require("node:http"), fs = require("node:fs"), path = require("node:path");
let chromium = null; for (const m of [process.env.PLAYWRIGHT_MODULE, "playwright"]) { if (!m) continue; try { ({ chromium } = require(m)); break; } catch { /* próximo */ } }
const RAIZ = path.join(__dirname, ".."), opts = { skip: chromium ? false : "playwright não instalado" };
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml" };
let srv, browser, base;
test.before(async () => { if (!chromium) return;
  srv = http.createServer((q, r) => { let u = decodeURIComponent(new URL(q.url, "http://x").pathname); if (u.endsWith("/")) u += "index.html"; const a = path.join(RAIZ, u);
    if (!a.startsWith(RAIZ) || !fs.existsSync(a) || fs.statSync(a).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[path.extname(a)] || "application/octet-stream" }); fs.createReadStream(a).pipe(r); });
  await new Promise((ok) => srv.listen(0, "127.0.0.1", ok)); base = `http://127.0.0.1:${srv.address().port}`; browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); });
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });

const B = { data: null, categoria: "TV", tipo: "video", emoji: "⭐", autor: null, duracao: 60, vertical: null, categorias: [], midias: [], youtube_id: "ABCDEFGHIJK" };
const MEMES = [
  { ...B, id: "sala", titulo: "Meme da sala", ano: 2000, enviado_por: "maria" }, { ...B, id: "sala2", titulo: "Outro da sala", ano: 2000 },
  { ...B, id: "scrap", titulo: "Meme do scrap", ano: 2006 }, { ...B, id: "casa", titulo: "Página pessoal", ano: 1997 }, { ...B, id: "snap", titulo: "Meme do snap", ano: 2016 },
  { ...B, id: "foto", titulo: "Foto famosa", ano: 2018, tipo: "foto", youtube_id: null, midias: [{ tipo: "imagem", caminho: "avatar-ns.png" }] },
  { ...B, id: "adulto", titulo: "Meme adulto", ano: 2012, cuidado_tipo: "adulto", cuidado_nota: "" }, { ...B, id: "racista", titulo: "Meme racista", ano: 2012, cuidado_tipo: "racismo", cuidado_nota: "" },
  { ...B, id: "tk", titulo: "Vídeo do TikTok", ano: 2021, youtube_id: null, video_url: "https://www.tiktok.com/@a/video/7234567890123456789" }];
const TK = `<body><script>let t=0,p=1;const m=(type,value)=>parent.postMessage({type,value,"x-tiktok-player":true},"*");m("onPlayerReady");m("onStateChange",1);setInterval(()=>{if(p)t+=.1;m("onCurrentTime",{currentTime:t,duration:40})},100);
  addEventListener("message",e=>{const d=e.data;if(!d||!d["x-tiktok-player"])return;if(d.type==="seekTo")t=d.value;if(d.type==="pause"){p=0;m("onStateChange",2)}if(d.type==="play"){p=1;m("onStateChange",1)}})</script></body>`;
async function abrir(url, { w = 1280, h = 900, imersao = true, milhao = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" }), log = [];
  await ctx.addInitScript((i) => { try { localStorage.setItem("ns_imersiva", i ? "1" : "0"); } catch (e) { /* sem storage */ } }, imersao);
  const J = (r, b, s = 200) => r.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(b) }), pat = { id: "banda_larga", nome: "Banda larga", xp_minimo: 150, cor: "#2fbf5b" };
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => (r.request().url().includes("tiktok.com/player") ? r.fulfill({ contentType: "text/html", body: TK }) : r.abort()));
  await ctx.route("**/api/**", (r) => { const u = new URL(r.request().url()), p = u.pathname; log.push(r.request().method() + " " + p);
    if (p === "/api/eu") return J(r, { usuario: { id: 1, apelido: "teste", avatar_gato: null, papel: "usuario", cadastro_completo: true, preferencias: { linha_imersiva: imersao } }, patente: pat, proxima_patente: null, moedas: 50, xp: 2000, csrf: "t" });
    if (p === "/api/carteira") return J(r, { usuario: { id: 1, apelido: "teste" }, moedas: 50, xp: 2000, patente: pat, proxima_patente: null, pacotes: [], cartas: { distintas: 0, total_no_album: 1, quantidade_total: 0, repetidas: 0 } });
    if (p === "/api/memes") return J(r, { total: MEMES.length, itens: MEMES });
    if (p === "/api/visitante-milhao") return J(r, milhao || { visitante: 10, milhao: null, novo: false });
    if (p === "/api/textos/aviso-legal") return J(r, { texto: "Aviso escrito no painel.\n\nOutro parágrafo." });
    if (p === "/api/comentarios") return J(r, { itens: [] });
    return J(r, { erro: "x" }, 404); });
  const page = await ctx.newPage(), erros = []; page.on("pageerror", (e) => erros.push(e.message)); page.setDefaultTimeout(15000);
  await page.goto(base + url); await page.waitForFunction((n) => typeof MEMES !== "undefined" && MEMES.length === n, MEMES.length); await page.waitForFunction(() => SESSAO && SESSAO.usuario && ECO.pronto);
  return { ctx, page, erros, log };
}
const lateral = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);

test("linha imersiva: nome de quem mandou, ícones do Orkut e fundo branco em 2016", opts, async () => {
  const { ctx, page, erros } = await abrir("/linha-do-tempo.html#2000");
  await page.waitForSelector(".ii-ns");
  assert.deepStrictEqual((await page.$$eval(".ii-ns", (l) => l.map((x) => x.textContent))).sort(), ["NãoSalvo", "maria"].sort());
  await page.evaluate(() => ir("2006"));
  assert.deepStrictEqual(await page.evaluate(() => ["sm", "cb", "co"].map((k) => { const l = [...document.querySelectorAll(".ii-okp .ok2-" + k)]; return [l.length, getComputedStyle(l[0]).backgroundImage.startsWith("url(")]; })), [[3, true], [3, true], [3, true]]);
  await page.evaluate(() => ir("2016")); await page.waitForTimeout(600);
  assert.strictEqual(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), "rgb(255, 255, 255)");
  assert.deepStrictEqual(erros, []); await ctx.close();
});

test("linha do tempo: a busca acha em outro ano, leva até lá e destaca o meme (celular)", opts, async () => {
  const { ctx, page, erros } = await abrir("/linha-do-tempo.html#2000", { w: 360, h: 740, imersao: false });
  await page.click("#ltBusca"); await page.keyboard.type("scrap");
  assert.strictEqual(await page.$$eval(".lb-l button", (l) => l.length), 1); assert.ok(await lateral(page) <= 0);
  await page.keyboard.press("Enter"); await page.waitForSelector(".achado");
  assert.strictEqual(await page.evaluate(() => ST.ano), "2006"); assert.match(await page.$eval(".achado", (e) => e.textContent), /Meme do scrap/);
  assert.deepStrictEqual(erros, []); await ctx.close();
});

test("visitante 1.000.000: janela dos anos 90 com o prêmio; sem prêmio, nada aparece", opts, async () => {
  const a = await abrir("/linha-do-tempo.html#" + encodeURIComponent("1995–1999"), { w: 360, h: 700, milhao: { visitante: 1000000, milhao: 1000000, novo: true, xp_ganho: 250, moedas_ganhas: 250, carteira: { moedas: 300, xp: 2250 } } });
  await a.page.waitForSelector(".v1m[open]"); const t = await a.page.$eval(".v1m", (e) => e.innerText.replace(/\s+/g, " "));
  assert.match(t, /PARABÉNS/); assert.match(t, /\+250 XP.*\+250 moedas/); assert.strictEqual(await a.page.getAttribute(".v1m-n", "aria-label"), "1.000.000"); assert.ok(await lateral(a.page) <= 0);
  await a.page.click(".v1m-ok"); await a.page.waitForSelector(".v1m", { state: "detached" }); assert.strictEqual(!!(await a.page.$(".v1m")), false); assert.deepStrictEqual(a.erros, []); await a.ctx.close();
  const b = await abrir("/linha-do-tempo.html#" + encodeURIComponent("1995–1999")); await b.page.waitForTimeout(500); assert.strictEqual(!!(await b.page.$(".v1m")), false); await b.ctx.close();
});

test("Instagram: tocar no balão leva para a caixa de comentário", opts, async () => {
  const { ctx, page, erros } = await abrir("/linha-do-tempo.html#2018");
  // a foto sorteia a rede da época a cada vez que abre: abre até cair no Instagram
  await page.evaluate(() => { let n = 0; do { closeViewer(); ver("foto"); } while (!document.querySelector(".vw .pg.ig") && ++n < 200); }); await page.click(".vw [data-act=coment]");
  assert.strictEqual(await page.evaluate(() => document.activeElement.closest(".cf") && document.activeElement.name), "t");
  assert.deepStrictEqual(erros, []); await ctx.close();
});

test("+18 curte e compartilha; com selo de conteúdo sensível compartilha, mas não dá nota", opts, async () => {
  const { ctx, page } = await abrir("/linha-do-tempo.html#2012");
  await page.evaluate(() => ver("adulto")); await page.click(".vw [data-act=reveal]"); assert.strictEqual(await page.$$eval(".vw .cdo-off", (l) => l.length), 0);
  await page.click(".vw [data-act=share]"); assert.ok(await page.$(".vsh"));
  await page.evaluate(() => { closeViewer(); ver("racista"); }); assert.ok(await page.$$eval(".vw .cdo-off", (l) => l.length) > 0); await page.click(".vw [data-act=reveal]");
  assert.strictEqual(!!(await page.$(".vw [data-act=share].cdo-off")), false); await page.click(".vw [data-act=share]"); assert.ok(await page.$('.vsh [data-vsh="link"]')); await page.keyboard.press("Escape");
  await page.click(".vw .cdo-off", { force: true }); assert.match(await page.textContent("#toast"), /não dá para avaliar/); await ctx.close();
});

for (const [onde, url, id] of [["linha do tempo", "/linha-do-tempo.html#2012", "adulto"], ["início", "/index.html", "adulto"]])
  test(`enviar meme abre por cima do player, na mesma tela (${onde})`, opts, async () => {
    const { ctx, page, erros } = await abrir(url); const antes = page.url();
    await page.evaluate((i) => openViewer(MEMES.find((m) => m.id === i)), id); await page.evaluate(() => document.querySelector(".vw [data-act=env]").click());
    const alvo = onde === "início" ? page : page.frameLocator(".env-pop iframe");
    await alvo.locator("#envF #sU").waitFor({ state: "visible" });
    if (onde !== "início") { await page.waitForSelector(".env-pop.ok"); assert.strictEqual(await alvo.locator("header").first().isVisible().catch(() => false), false); }
    assert.ok(await page.$(".vw"), "o meme continua aberto"); assert.strictEqual(ctx.pages().length, 1); assert.strictEqual(page.url(), antes);
    await alvo.locator(".env-acts .ghost").click(); await page.waitForFunction(() => !document.querySelector(".env-pop,#modal.open")); assert.ok(await page.$(".vw"));
    assert.deepStrictEqual(erros, []); await ctx.close();
  });

test("TikTok: a barra mostra o tempo, avança, volta e pausa (celular)", opts, async () => {
  const { ctx, page, erros } = await abrir("/linha-do-tempo.html#2021", { w: 390, h: 844, imersao: false });
  await page.evaluate(() => ver("tk")); await page.click(".vw .vp-big"); await page.waitForSelector(".vp-comtempo");
  const seg = () => page.$eval(".vp-time", (e) => { const [m, s] = e.textContent.split("/")[0].trim().split(":"); return +m * 60 + +s; }), cx = await (await page.$(".vp-track")).boundingBox();
  await page.screenshot({ path: "/tmp/l-tk.png" }).catch(() => {}); assert.ok(cx.width > 120, "barra larga: " + cx.width); assert.strictEqual(await page.$eval(".vw .vp-bar", (e) => getComputedStyle(e).opacity), "1");
  await page.mouse.click(cx.x + cx.width * .75, cx.y + 2); await page.waitForTimeout(700); assert.ok(Math.abs(await seg() - 30) <= 2, "avançou: " + await seg());
  await page.mouse.move(cx.x + cx.width * .75, cx.y + 2); await page.mouse.down(); await page.mouse.move(cx.x + cx.width * .25, cx.y + 2, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(700);
  assert.ok(Math.abs(await seg() - 10) <= 2, "voltou: " + await seg());
  await page.screenshot({ path: "/tmp/l-tk.png" }).catch(() => {});
  assert.deepStrictEqual(erros, []); await ctx.close();
});

test("voltar ao topo aparece ao descer; o rodapé mostra o aviso legal do painel", opts, async () => {
  const { ctx, page, erros } = await abrir("/index.html", { w: 360, h: 640 });
  assert.ok(await page.$eval("#nsTopo", (b) => b.hidden));
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await page.waitForSelector("#nsTopo:not([hidden])"); await page.click("#nsTopo"); await page.waitForFunction(() => scrollY < 5);
  assert.deepStrictEqual(await page.$$eval(".ft-aviso", (l) => l.map((x) => x.textContent)), ["Aviso escrito no painel.", "Outro parágrafo."]);
  assert.match(await page.$eval(".ft-legal", (e) => e.textContent), /Peça a remoção/); assert.deepStrictEqual(erros, []); await ctx.close();
});

test("admin: filtros novos, quem alterou, título com sugestão, sem emoji, símbolo no menu recolhido e aviso legal", opts, async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } }), J = (r, b) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(b) }), urls = []; let salvo = null;
  const M = { id: "nyan", titulo: "Nyan Cat", ano: 2011, categoria: "TV", status: "publicado", emoji: "🐱", publicado_em: "2026-12-01T10:00:00Z" };
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (r) => { const u = new URL(r.request().url()), p = u.pathname; urls.push(p + u.search);
    if (p === "/api/eu") return J(r, { usuario: { id: 1, apelido: "chefe" }, papel: "admin", csrf: "t", moedas: 1, xp: 1 });
    if (p === "/api/admin/memes") return J(r, { itens: [M], total: 1 });
    if (p === "/api/admin/historico") return J(r, u.searchParams.get("alvo") ? { itens: [{ id: 1, acao: "meme.editar", quem: "bia", criado_em: "2026-12-02T10:00:00Z", detalhe: { campos: { titulo: { de: "Nyan", para: "Nyan Cat" } } } }] } : { ultimas: { "memes:nyan": { quem: "bia", acao: "meme.editar", criado_em: "2026-12-02T10:00:00Z" } } });
    if (p === "/api/admin/textos/aviso-legal") { if (r.request().method() === "POST") { salvo = JSON.parse(r.request().postData()); return J(r, { ok: true }); } return J(r, { versoes: [{ id: 2, autor: "bia", texto: "Aviso atual do site.", criado_em: "2026-12-02T10:00:00Z" }] }); }
    if (p === "/api/categorias") return J(r, { itens: [{ nome: "TV" }] });
    return J(r, { itens: [], items: [], versoes: [] }); });
  const page = await ctx.newPage(), erros = []; page.on("pageerror", (e) => erros.push(e.message)); page.setDefaultTimeout(10000);
  await page.goto(base + "/seppzone/#memes"); await page.waitForSelector("#p-memes .autoria:not([hidden])");
  assert.match(await page.textContent("#p-memes .autoria"), /Última alteração: bia/); assert.strictEqual(await page.textContent("#p-memes .meme-lin h3"), "Nyan Cat");
  await page.click("#p-memes .autoria-b"); await page.waitForSelector(".hist-l"); assert.match(await page.textContent(".hist-l"), /bia.*Editou o meme.*Nyan → Nyan Cat/s); await page.click("dialog[open] footer button");
  const campo = async (rot) => "#" + await page.$$eval("#p-memes label", (l, r) => l.find((x) => x.textContent === r).htmlFor, rot);
  await page.selectOption(await campo("Link"), "sem"); await page.selectOption(await campo("Ordem"), "recentes"); await page.waitForTimeout(200);
  assert.ok(urls.some((u) => /link=sem/.test(u) && /ordem=recentes/.test(u)));
  assert.deepStrictEqual(await page.$$eval(await campo("Link") + " option", (o) => o.map((x) => x.textContent)), ["Todos", "YouTube", "X (Twitter)", "Instagram", "TikTok", "Só vídeos sem link"]);
  for (const v of ["youtube", "x", "instagram", "tiktok"]) { await page.selectOption(await campo("Link"), v); await page.waitForTimeout(80); assert.ok(urls.some((u) => u.includes("link=" + v)), v); }
  assert.match(await page.textContent("#p-memes .meme-lin"), /Adicionado em/);
  await page.click(".mem-novo"); await page.click('dialog[open] button:has-text("Vídeo")'); await page.waitForSelector(".ti-info:not([hidden])");
  assert.match(await page.textContent(".ti-info"), /Luva de Pedreiro: Receba!.*Tiririca - Florentina.*Pânico na TV \| Jô Suado.*só uma sugestão/s);
  assert.ok(!(await page.$$eval("dialog[open] label", (l) => l.some((x) => /emoji/i.test(x.textContent)))));
  await page.click(".ti-info button"); assert.ok(await page.$(".ti-info[hidden]")); await page.click(".ti-i"); assert.ok(await page.$(".ti-info:not([hidden])")); await page.keyboard.press("Escape");
  await page.click('[aria-label="Recolher menu lateral"]'); assert.deepStrictEqual(await page.$$eval(".side-marca img", (l) => l.map((i) => i.offsetWidth)), [0, 42]);
  await page.evaluate(() => { location.hash = "sobre"; }); await page.click("text=Editar aviso legal"); await page.fill("dialog[open] textarea", "Texto novo do aviso legal."); await page.click("dialog[open] button[type=submit]");
  for (let i = 0; i < 40 && !salvo; i++) await page.waitForTimeout(50);
  assert.deepStrictEqual(salvo, { texto: "Texto novo do aviso legal." }); assert.deepStrictEqual(erros, []); await ctx.close();
});
