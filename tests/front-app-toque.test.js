// App instalado: barra fixa embaixo, menu que arrasta, voltar que fecha a janela e janela que fecha arrastando para baixo. No navegador comum, nada disso.
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
let chromium = null;
for (const m of [process.env.PLAYWRIGHT_MODULE, "playwright"]) { if (!m) continue; try { ({ chromium } = require(m)); break; } catch { /* próximo */ } }
const RAIZ = path.join(__dirname, ".."), opts = { skip: chromium ? false : "playwright não instalado" };
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".json": "application/json" };
let srv, nav, base;
test.before(async () => {
  if (!chromium) return;
  srv = await new Promise((ok) => { const s = http.createServer((q, r) => { let u = decodeURIComponent(new URL(q.url, "http://x").pathname); if (u === "/") u = "/index.html"; const a = path.join(RAIZ, u); if (!a.startsWith(RAIZ) || !fs.existsSync(a) || fs.statSync(a).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[path.extname(a)] || "application/octet-stream" }); fs.createReadStream(a).pipe(r); }).listen(0, "127.0.0.1", () => ok(s)); });
  base = `http://127.0.0.1:${srv.address().port}`; nav = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
});
test.after(async () => { if (nav) await nav.close(); if (srv) srv.close(); });
const US = { id: 1, apelido: "Ana", avatar_gato: { fur: 1, pat: 1, eye: 2, acc: 0, clo: 1, bg: 0, exp: 1 }, cadastro_completo: true }, PT = { id: "banda_larga", nome: "Banda larga", cor: "#2fbf5b", xp_minimo: 150 };
async function abrir(url, { app = true, conta = true, vp = { width: 390, height: 780 } } = {}) {
  const ctx = await nav.newContext({ viewport: vp, isMobile: true, hasTouch: true, serviceWorkers: "block", reducedMotion: "reduce" });
  await ctx.route("**/api/**", (r) => { const p = new URL(r.request().url()).pathname, j = (o, s = 200) => r.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) }); if (conta && p === "/api/eu" && r.request().method() === "PATCH") { const d = r.request().postDataJSON(); ctx.env = [...(ctx.env || []), d]; Object.assign(ctx.us = ctx.us || { ...US }, d); return j({ usuario: ctx.us }); } if (conta && p === "/api/eu") return j({ usuario: ctx.us || US, papel: "usuario", patente: PT, moedas: 10, xp: 200, csrf: "x" }); if (conta && p === "/api/carteira") return j({ usuario: US, patente: PT, moedas: 10, xp: 200, pacotes: [] }); return j({}, 404); });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.addInitScript((app) => { localStorage.setItem("ns_convidado", "1"); sessionStorage.setItem("ns_abertura", "1"); if (app) Object.defineProperty(navigator, "standalone", { value: true }); }, app);
  const page = await ctx.newPage(), erros = []; page.on("pageerror", (e) => erros.push(e.message)); await page.goto(base + url); await page.waitForFunction(() => document.querySelector("header") && document.readyState === "complete");
  if (app) await page.waitForFunction(() => document.querySelector(".mn-fundo")); if (conta) await page.waitForFunction(() => nsLogado());
  await page.addStyleTag({ content: "#ecooff,.cq-avisos{display:none!important}" }); await page.waitForTimeout(150);
  const cdp = await ctx.newCDPSession(page), T = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  const arrasta = async (x0, y0, x1, y1, solta = true) => { await T("touchStart", x0, y0); for (let i = 1; i <= 10; i++) { await T("touchMove", x0 + (x1 - x0) * i / 10, y0 + (y1 - y0) * i / 10); await page.waitForTimeout(12); } if (solta) { await T("touchEnd"); await page.waitForTimeout(150); } };
  const menu = () => page.evaluate(() => document.querySelector(".menu-toggle").getAttribute("aria-expanded") === "true"), voltar = async () => { await page.evaluate(() => { history.back(); }); await page.waitForTimeout(220); };
  return { ctx, page, erros, arrasta, menu, voltar, T };
}

test("barra: cinco atalhos no pé da tela, a aba certa acesa, o fim da página não fica atrás dela", opts, async () => {
  for (const [url, aba] of [["/index.html", "Início"], ["/linha-do-tempo.html", "Linha"], ["/album.html", "Álbum"], ["/perfil.html", "Perfil"], ["/memepedia.html", null]]) {
    const { ctx, page, erros } = await abrir(url);
    const m = await page.evaluate(() => { const b = document.querySelector(".ab"), r = b.getBoundingClientRect(); return { txt: [...b.children].map((x) => x.textContent.trim()), on: (b.querySelector('[aria-current="page"]') || {}).textContent || null, pe: Math.round(r.bottom) === innerHeight, alvo: Math.min(...[...b.children].map((x) => Math.min(x.getBoundingClientRect().width, x.getBoundingClientRect().height))), sobra: parseFloat(getComputedStyle(document.body).paddingBottom) >= r.height, larg: document.documentElement.scrollWidth <= innerWidth, gato: !!b.querySelector(".gt svg") }; });
    assert.deepStrictEqual(m.txt, ["Início", "Linha", "Enviar", "Álbum", "Perfil"]); assert.strictEqual(m.on, aba, url);
    assert.ok(m.pe && m.sobra && m.larg && m.gato && m.alvo >= 44, url + JSON.stringify(m)); assert.deepStrictEqual(erros, []); await ctx.close();
  }
});
test("barra: tocar na aba acesa volta ao topo; Enviar abre o envio na própria tela; sem conta, pede para entrar", opts, async () => {
  const { ctx, page } = await abrir("/linha-do-tempo.html#2016"); await page.evaluate(() => scrollTo({ top: 1200, behavior: "instant" }));
  await page.click('.ab [data-ab="tl"]'); await page.waitForFunction(() => scrollY === 0); await page.click('.ab [data-ab="send"]'); await page.waitForSelector(".env-pop"); assert.ok(page.url().includes("linha-do-tempo")); await ctx.close();
  const b = await abrir("/linha-do-tempo.html#2016", { conta: false }); await b.page.waitForFunction(() => ECO.convidado || ECO.pronto || ECO.indisponivel); await b.page.evaluate(() => { ECO.convidado = true; }); await b.page.click('.ab [data-ab="album"]'); await b.page.waitForTimeout(200); assert.ok(b.page.url().includes("linha-do-tempo")); await b.ctx.close();
});
// dedo rápido que para antes de soltar não é puxão: o menu só abre pelo caminho (passar de 1/3) ou soltando ainda em movimento
test("menu: arrastar rápido, parar e soltar no começo do caminho não abre; soltar ainda puxando abre", opts, async () => {
  const { ctx, page, erros, menu, T } = await abrir("/linha-do-tempo.html#2016");
  const puxa = async (x1) => { await T("touchStart", 330, 120); for (let i = 1; i <= 10; i++) await T("touchMove", 330 + (x1 - 330) * i / 10, 120); };
  await puxa(250); await page.waitForTimeout(80); await T("touchEnd"); await page.waitForTimeout(150); assert.strictEqual(await menu(), false, "parou e soltou: fecha");
  await puxa(250); await T("touchEnd"); await page.waitForTimeout(400); assert.strictEqual(await menu(), true, "soltou puxando: abre");
  assert.deepStrictEqual(erros, []); await ctx.close();
});
test("menu: arrastar para a esquerda abre acompanhando o dedo; para a direita, tocar fora ou voltar fecha", opts, async () => {
  const { ctx, page, erros, arrasta, menu, voltar, T } = await abrir("/linha-do-tempo.html#2016"); const x = () => page.evaluate(() => Math.round(document.querySelector(".header-menu").getBoundingClientRect().left));
  await arrasta(330, 120, 250, 124, false); await page.waitForTimeout(40); const meio = await x(); assert.ok(meio > 280 && meio < 390, "no meio do caminho: " + meio); await T("touchEnd"); await page.waitForTimeout(150); assert.strictEqual(await menu(), false, "soltou cedo: fecha");
  await arrasta(330, 120, 130, 124); assert.strictEqual(await menu(), true); assert.strictEqual(await x(), 70); assert.strictEqual(await page.evaluate(() => Math.round(document.querySelector(".header-menu").getBoundingClientRect().height)), 780);
  await arrasta(150, 400, 370, 404); assert.strictEqual(await menu(), false);
  await arrasta(330, 120, 130, 124); await page.touchscreen.tap(20, 400); await page.waitForTimeout(150); assert.strictEqual(await menu(), false);
  await page.click(".menu-toggle"); await page.waitForTimeout(150); const u = page.url(); await voltar(); assert.strictEqual(await menu(), false); assert.strictEqual(page.url(), u);
  await arrasta(200, 500, 190, 250); assert.strictEqual(await menu(), false, "rolar não abre"); assert.deepStrictEqual(erros, []); await ctx.close();
});
test("menu: o que já anda para o lado fica com o gesto; pela borda direita o menu abre", opts, async () => {
  const { ctx, page, arrasta, menu } = await abrir("/linha-do-tempo.html#2016");
  await page.evaluate(() => { const l = document.createElement("div"); l.id = "lado"; l.style.cssText = "position:fixed;z-index:20;left:0;right:0;top:300px;height:80px;overflow-x:auto;background:#fff"; l.innerHTML = '<div style="width:2000px;height:60px"></div>'; document.body.append(l); });
  await arrasta(250, 330, 80, 332); assert.strictEqual(await menu(), false); assert.ok(await page.evaluate(() => document.getElementById("lado").scrollLeft > 40), "a lista andou"); await arrasta(380, 330, 150, 332); assert.strictEqual(await menu(), true); await ctx.close();
});
test("voltar: fecha uma janela por vez, sem sair da página nem mexer na rolagem; depois sai", opts, async () => {
  const { ctx, page, erros, voltar } = await abrir("/linha-do-tempo.html#2016"); await page.goto(base + "/index.html"); await page.waitForFunction(() => document.querySelector(".mn-fundo") && nsLogado()); await page.waitForTimeout(300);
  await page.evaluate(() => { scrollTo({ top: 300, behavior: "instant" }); openM(ALL.find((a) => a.yt).id); }); await page.waitForTimeout(150); await page.evaluate(() => closeViewer()); // fechada no X: o passo guardado serve para a próxima
  await page.evaluate(() => { scrollTo({ top: 700, behavior: "instant" }); openM(ALL.find((a) => a.yt).id); }); await page.waitForTimeout(150); await page.evaluate(() => { abrirRanking(); }); await page.waitForTimeout(150);
  const est = () => page.evaluate(() => [!!document.querySelector(".vw"), !!document.querySelector(".nsp-ov.open"), scrollY]);
  assert.deepStrictEqual(await est(), [true, true, 700]); await voltar(); assert.deepStrictEqual(await est(), [true, false, 700]); await voltar(); assert.deepStrictEqual(await est(), [false, false, 700]);
  await page.evaluate(() => { openM(ALL.find((a) => a.yt).id); }); await page.waitForTimeout(150); await page.evaluate(() => { closeViewer(); }); await page.waitForTimeout(100); await page.evaluate(() => { history.back(); }); await page.waitForURL(/linha-do-tempo/); assert.deepStrictEqual(erros, []); await ctx.close();
});
test("voltar no envio preenchido pergunta antes; voltar de novo fecha a pergunta e o texto continua lá", opts, async () => {
  const { ctx, page, voltar } = await abrir("/index.html"); await page.click('.ab [data-ab="send"]'); await page.waitForSelector("#modal.open #envF"); await page.waitForTimeout(150); const campo = '#modal input[placeholder^="Cole o link"]';
  await page.fill(campo, "https://youtu.be/dQw4w9WgXcQ"); await voltar(); assert.ok(await page.evaluate(() => document.getElementById("envSair").open)); await voltar(); assert.strictEqual(await page.evaluate(() => !!document.querySelector("#envSair[open]")), false); assert.strictEqual(await page.inputValue(campo), "https://youtu.be/dQw4w9WgXcQ"); await ctx.close();
});
test("arrastar para baixo fecha o meme a partir do topo; pouco volta para o lugar; no meio da rolagem não vale", opts, async () => {
  const { ctx, page, erros, arrasta } = await abrir("/index.html"); const abre = async () => { await page.evaluate(() => { openM(ALL.find((a) => a.yt).id); }); await page.waitForTimeout(200); }, tem = () => page.evaluate(() => !!document.querySelector(".vw"));
  await abre(); const y = await page.evaluate(() => document.querySelector(".vw-win").getBoundingClientRect().top); await arrasta(150, 40, 152, 110); await page.waitForTimeout(300); assert.strictEqual(await tem(), true); assert.strictEqual(await page.evaluate(() => document.querySelector(".vw-win").getBoundingClientRect().top), y);
  await page.evaluate(() => { document.querySelector(".vw-win").style.minHeight = "1800px"; document.querySelector(".vw").scrollTop = 200; }); await arrasta(150, 40, 152, 400); assert.strictEqual(await tem(), true); await page.evaluate(() => { document.querySelector(".vw").scrollTop = 0; });
  await arrasta(150, 40, 152, 400); await page.waitForTimeout(300); assert.strictEqual(await tem(), false); assert.deepStrictEqual(erros, []); await ctx.close();
});
test("no navegador comum não existe barra, gaveta nem passo no histórico; o envio dentro do quadro também fica sem", opts, async () => {
  const { ctx, page, arrasta, menu } = await abrir("/linha-do-tempo.html#2016", { app: false }); await arrasta(330, 120, 100, 124); assert.strictEqual(await menu(), false);
  await page.click(".menu-toggle"); await page.waitForTimeout(150); assert.deepStrictEqual(await page.evaluate(() => [!!document.querySelector(".ab,.mn-fundo"), document.documentElement.classList.contains("app-casca"), history.state, document.querySelector('meta[name="viewport"]').content.includes("cover"), getComputedStyle(document.body).paddingBottom]), [false, false, null, false, "0px"]); await ctx.close();
  const b = await abrir("/linha-do-tempo.html#2016"); await b.page.click('.ab [data-ab="send"]'); const f = await (await b.page.waitForSelector(".env-pop iframe")).contentFrame(); await f.waitForFunction(() => typeof APP !== "undefined" && document.readyState === "complete"); assert.strictEqual(await f.evaluate(() => APP.casca || !!document.querySelector(".ab")), false); await b.ctx.close();
});
test("menu do app: as opções da conta já aparecem embaixo de Enviar meme, sem tocar no gatinho; as moedas ficam no pé e o menu não rola no vazio", opts, async () => {
  const { ctx, page } = await abrir("/linha-do-tempo.html#2016", { vp: { width: 390, height: 844 } }); await page.click(".menu-toggle"); await page.waitForTimeout(450);
  const v = await page.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(), m = document.querySelector(".header-menu"), it = [...document.querySelectorAll("#acct-menu [role=menuitem]")]; return { itens: it.map((x) => x.textContent.trim()), visiveis: it.every((x) => x.getClientRects().length && x.getBoundingClientRect().height >= 44), ordem: r("#sub").bottom <= r("#acct-menu").top && r("#acct-menu").bottom <= r(".sg-acct").top, sobra: m.scrollHeight - m.clientHeight, lado: m.scrollWidth - m.clientWidth }; });
  for (const t of ["Ver o meu perfil", "Editar perfil / Selos", "Seu progresso", "Meus envios", "Sair"]) assert.ok(v.itens.includes(t), t);
  assert.deepStrictEqual([v.visiveis, v.ordem, v.sobra, v.lado], [true, true, 0, 0]);
  await page.click(".sg-acct"); await page.waitForURL(/perfil\.html/); await ctx.close();
  const n = await abrir("/linha-do-tempo.html#2016", { app: false }); await n.page.click(".menu-toggle"); await n.page.waitForTimeout(200); assert.strictEqual(await n.page.isVisible("#acct-menu"), false); await n.page.click(".sg-acct"); assert.strictEqual(await n.page.isVisible("#acct-menu"), true); await n.ctx.close();
});
const baixo = (p) => p.$$eval(".ab>*", (l) => l.map((x) => x.textContent.trim())), lado = (p) => p.$$eval("#sub>:is(a,button)", (l) => l.filter((x) => x.getClientRects().length).map((x) => x.textContent.trim()));
test("personalizar menu: troca os atalhos da barra, arrasta a ordem, guarda o que foi desligado no Mais e volta ao padrão", opts, async () => {
  const { ctx, page, erros, T } = await abrir("/linha-do-tempo.html#2016", { vp: { width: 390, height: 844 } }); await page.click(".menu-toggle"); await page.waitForTimeout(150); await page.click("#acct-menu >> text=Personalizar menu"); await page.waitForSelector(".am-l li");
  assert.ok(!(await page.$$eval(".am-l li", (l) => l.map((x) => x.dataset.k))).includes("mod"), "Moderação só para quem modera");
  await page.click('[data-vaga="1"]'); await page.click("[data-poe=wiki]"); await page.click('[data-vaga="0"]'); await page.click("[data-poe=perfil]"); assert.deepStrictEqual(await baixo(page), ["Perfil", "Memepédia", "Enviar", "Álbum", "Início"]);
  await page.click("li[data-k=rand] .am-ch"); assert.strictEqual(await page.locator("li[data-k=send] .am-ch").count(), 0, "Enviar meme não desliga");
  // dedo: Ranking sobe três lugares sem soltar
  const c = await page.locator("li[data-k=rank] .am-pega").boundingBox(), x = c.x + 20, y = c.y + c.height / 2; await T("touchStart", x, y); for (let i = 1; i <= 15; i++) { await T("touchMove", x, y - i * 11); await page.waitForTimeout(20); } await page.waitForTimeout(80); await T("touchEnd"); await page.waitForTimeout(100);
  const ordem = () => page.$$eval(".am-l li", (l) => l.map((e) => e.dataset.k)); assert.deepStrictEqual((await ordem()).slice(0, 5), ["inicio", "rank", "tl", "cat", "rand"]);
  await page.focus("li[data-k=rank] .am-pega"); await page.keyboard.press("ArrowUp"); assert.strictEqual((await ordem())[0], "rank"); await page.click(".am-ok"); await page.waitForFunction(() => !document.querySelector(".nsp-ov.open")); await page.waitForTimeout(150);
  const m = ctx.env.at(-1).menu_app; assert.deepStrictEqual(m.barra, ["perfil", "wiki", "album", "inicio"]); assert.deepStrictEqual(m.fora.sort(), ["rand", "trocas"]); assert.strictEqual(m.menu[0], "rank");
  await page.reload(); await page.waitForFunction(() => nsLogado() && document.querySelector(".mn-fundo")); await page.addStyleTag({ content: "#ecooff,.cq-avisos{display:none!important}" }); await page.waitForTimeout(150); assert.deepStrictEqual(await baixo(page), ["Perfil", "Memepédia", "Enviar", "Álbum", "Início"]);
  await page.click(".menu-toggle"); await page.waitForTimeout(150); assert.deepStrictEqual(await lado(page), ["Ranking", "Início", "Linha do tempo", "Categorias", "Memepédia", "Álbum de figurinhas", "Enviar meme", "Ver o meu perfil", "Editar perfil / Selos", "Editar gatinho e apelido", "Seu progresso", "Meus envios", "Mais", "Personalizar menu", "Sair"]); assert.strictEqual(await page.isVisible("#acct-menu"), false);
  await page.click(".mn-mais"); assert.ok((await lado(page)).includes("Aleatório")); await page.click("#sub >> text=Personalizar menu"); await page.waitForSelector(".am-l li"); await page.click(".am-volta"); assert.deepStrictEqual(await baixo(page), ["Início", "Linha", "Enviar", "Álbum", "Perfil"]); await page.click(".am-ok"); await page.waitForTimeout(150); assert.strictEqual(ctx.env.at(-1).menu_app, null); assert.deepStrictEqual(erros, []); await ctx.close();
});
test("menu guardado: opção que não existe mais some, opção nova entra no fim, Categorias na barra abre a lista e no navegador comum nada muda", opts, async () => {
  const us = { ...US, menu_app: { barra: ["sumiu", "cat", "mod", "rank"], menu: ["wiki", "sumiu", "send"], fora: ["cat", "send"] } };
  const { ctx, page, erros } = await abrir("/memepedia.html"); await page.evaluate((u) => { SESSAO.usuario = u; updateAccount(); renderSub(); }, us);
  assert.deepStrictEqual(await baixo(page), ["Categorias", "Ranking", "Enviar", "Início", "Linha"]); await page.click('.ab [data-ab="cat"]'); await page.waitForSelector("#pop.open"); assert.strictEqual(await page.getAttribute(".menu-toggle", "aria-expanded"), "true");
  const l = await lado(page); assert.deepStrictEqual(l.slice(0, 3), ["Memepédia", "Enviar meme", "Início"]); assert.ok(l.includes("Trocas") && !l.includes("Moderação")); assert.deepStrictEqual(erros, []); await ctx.close();
  const n = await abrir("/memepedia.html", { app: false }); await n.page.evaluate((u) => { SESSAO.usuario = u; updateAccount(); renderSub(); }, us); await n.page.click(".menu-toggle"); await n.page.waitForTimeout(150); assert.strictEqual(await n.page.locator("#sub .mn-mais,.ab").count(), 0); assert.strictEqual((await lado(n.page))[0], "Início"); await n.ctx.close();
});
