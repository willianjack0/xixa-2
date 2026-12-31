// nãotwitter: lista, visual de cada época, +18 coberto, texto escapado, envio travado pelo link, busca, Hoje na história, meme e Memepédia.
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
let chromium = null;
for (const m of [process.env.PLAYWRIGHT_MODULE, "playwright"]) { if (!m) continue; try { ({ chromium } = require(m)); break; } catch { /* próximo */ } }
const RAIZ = path.join(__dirname, "..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".json": "application/json" };
const opts = { skip: chromium ? false : "playwright não instalado" };
const hoje = () => { const d = new Date(); return `2011-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const tw = (id, o) => ({ id, url: "https://x.com/fulano/status/" + id, modo: "link", usuario: "fulano", nome: "Fulano", texto: "Oi", data: "2010-06-25", apagado: false, adulto: false, foto: null, imagem: null, imagem_largura: null, imagem_altura: null, print: null, pessoa: null, memes: [], ...o });
const TWEETS = [tw(5, { data: "2022-10-30", texto: "do coração" }), tw(4, { data: "2013-07-02", texto: "da estrela", tem_imagem: true }), tw(3, { data: hoje(), texto: "do dia <img src=x onerror=alert(1)> http://bit.ly/a", apagado: true, url: null }), tw(2, { data: "2010-08-01", texto: "segredo adulto", adulto: true }), tw(1, { usuario: "gretchen_real", nome: "Gretchen", texto: "Acabo de completar o teste", pessoa: "gretchen", memes: [{ id: "x", titulo: "X" }] })];
const PES = { itens: [{ id: "gretchen", nome: "Gretchen", tipo: "pessoa", termos: ["gretchen"], memes: ["freak-le-boom"], redes: [] }], verbetes: {} };
let srv, browser, base;
test.before(async () => {
  if (!chromium) return;
  srv = await new Promise((ok) => { const s = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname); if (/^\/tweets?(\/\d+)?$/.test(p)) p = "/tweets.html"; if (/^\/meme\//.test(p)) p = "/meme.html"; if (p === "/") p = "/index.html";
    const arq = path.join(RAIZ, p); if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": MIME[path.extname(arq)] || "application/octet-stream" }); fs.createReadStream(arq).pipe(res);
  }).listen(0, "127.0.0.1", () => ok(s)); });
  base = `http://127.0.0.1:${srv.address().port}`; browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
});
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });
async function abrir(url, { largura = 1280, logado = false, papel = "usuario", xp = 200, consulta = null, tema = "light" } = {}) {
  const ctx = await browser.newContext({ viewport: { width: largura, height: 800 }, reducedMotion: "reduce", serviceWorkers: "block" }), feitos = [];
  await ctx.addInitScript((t) => { try { localStorage.setItem("ns_convidado", "1"); localStorage.setItem("ns_theme", t); } catch (e) { /* */ } }, tema);
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  const eu = { usuario: { id: 1, apelido: "Ana", cadastro_completo: true }, papel, patente: xp >= 150 ? { id: "banda_larga", nome: "Banda larga", cor: "#888" } : { id: "discada", nome: "Discada", cor: "#888" }, moedas: 1, xp, csrf: "t" };
  await ctx.route("**/api/**", (r) => { const p = new URL(r.request().url()).pathname, m = r.request().method(), j = (s, b) => r.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(b) });
    if (m !== "GET") feitos.push([m, p, r.request().postDataJSON && (() => { try { return r.request().postDataJSON(); } catch (e) { return null; } })()]);
    if (p === "/api/tweets") return j(200, { itens: TWEETS }); if (p === "/api/personalidades") return j(200, PES);
    if (p === "/api/tweets/consultar") return j(200, consulta); if (p === "/api/envios/tweet") return j(201, { ok: true, envio: { id: 1 } });
    if (logado && p === "/api/eu") return j(200, eu); if (logado && p === "/api/carteira") return j(200, { ...eu, pacotes: [] });
    return j(logado ? 404 : 401, {}); });
  const page = await ctx.newPage(), erros = []; page.on("pageerror", (e) => erros.push(e.message)); page.on("dialog", (d) => { erros.push("alerta"); d.dismiss(); });
  await page.goto(base + url); return { ctx, page, erros, feitos };
}
const vaza = (p) => p.evaluate(() => document.documentElement.scrollWidth > innerWidth);

test("lista: todos os tweets, ano, busca, apagados e +18 coberto até a pessoa escolher", opts, async () => {
  for (const largura of [1280, 390]) { const { ctx, page, erros } = await abrir("/tweets", { largura }); await page.waitForSelector("#ntL ol li");
    const n = () => page.locator("#ntL ol>li").count(); assert.strictEqual(await n(), 5); assert.ok(!(await vaza(page))); assert.strictEqual(await page.locator("#ntL img[src=x]").count(), 0, "texto escapado"); assert.strictEqual(await page.locator("#ntL .tw-u[href], #ntL a:has(.tw-u)").count(), 0, "link antigo sem clique");
    assert.ok(!(await page.textContent("#ntL")).includes("segredo")); await page.click('[data-18="2"]'); assert.ok((await page.textContent("#ntL")).includes("segredo"));
    await page.click('[data-ano="2010"]'); assert.strictEqual(await n(), 2); await page.click('[data-ano=""]'); await page.fill("#ntQ", "coracao"); await page.waitForTimeout(300); assert.strictEqual(await n(), 1); await page.fill("#ntQ", ""); await page.waitForTimeout(300);
    await page.click("[data-ap]"); assert.strictEqual(await n(), 1); assert.strictEqual(await page.locator(".nt-car").count(), 1); assert.deepStrictEqual(erros, []); await ctx.close(); }
});

test("retweetar no meu perfil: legenda opcional, publica e leva ao perfil; sem conta pede para entrar", opts, async () => {
  for (const largura of [1280, 390]) { const { ctx, page, erros, feitos } = await abrir("/tweets", { logado: true, largura }); await page.waitForSelector("#ntL ol li"); await page.waitForFunction(() => SESSAO && SESSAO.usuario);
    await page.route("**/api/publicacoes", (r) => { feitos.push(["PUB", r.request().postDataJSON()]); return r.fulfill({ status: 201, contentType: "application/json", body: '{"id":"t1","tipo":"tweet"}' }); });
    await page.locator('#ntL [data-comp="1"]').scrollIntoViewIfNeeded(); await page.waitForTimeout(300); await page.locator('#ntL [data-comp="1"]').click(); await page.click('.nt-comp [data-c="perfil"]'); await page.fill("#ntLeg", " clássico "); assert.strictEqual(await page.locator('.nt-comp [data-c="link"]').isVisible(), false);
    assert.ok(await page.$eval(".nt-comp", (e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight; }), "menu cabe na tela");
    await page.click(".nt-cf [type=submit]"); await page.waitForSelector(".nt-ok"); assert.deepStrictEqual(feitos.filter((x) => x[0] === "PUB"), [["PUB", { tweet_id: 1, legenda: "clássico" }]]); assert.strictEqual(await page.getAttribute(".nt-cf a", "href"), "/perfil.html?u=Ana#publicacoes"); assert.deepStrictEqual(erros, []); await ctx.close(); }
  const { ctx, page } = await abrir("/tweets"); await page.waitForSelector("#ntL ol li"); await page.evaluate(() => { window.openLogin = (t) => { window.PEDIU = t; }; }); await page.locator('#ntL [data-comp="1"]').scrollIntoViewIfNeeded(); await page.waitForTimeout(300); await page.locator('#ntL [data-comp="1"]').click(); await page.click('.nt-comp [data-c="perfil"]'); assert.match(await page.evaluate(() => window.PEDIU), /Entre/); await ctx.close();
});

test("página do tweet: cada ano com o seu visual, sem vazar no celular; endereço que não existe avisa", opts, async () => {
  for (const [id, cls, arroba] of [[1, "antigo", "gretchen_real"], [4, "estrela", "@fulano"], [5, "coracao", "@fulano"]]) { const { ctx, page, erros } = await abrir("/tweet/" + id, { largura: 390 }); await page.waitForSelector(".nt-tw");
    assert.ok(await page.locator(".nt-tw." + cls).count(), cls); assert.ok((await page.textContent(".qm")).includes(arroba)); assert.strictEqual((await page.textContent(".qm")).includes("@"), cls !== "antigo"); assert.ok(!(await vaza(page))); assert.deepStrictEqual(erros, []); await ctx.close(); }
  const { ctx, page } = await abrir("/tweet/99"); await page.waitForSelector(".nt-tw"); assert.match(await page.textContent(".nt-tw"), /não está aqui/); await ctx.close();
});

test("enviar pelo link: preenche, trava, só pede imagem quando tem, e manda para a equipe", opts, async () => {
  const consulta = { achou: true, nome: "Gretchen", usuario: "gretchen_real", texto: "Oi gente", data: "2012-06-18", tem_imagem: false, perfil: { foto: "midias/envio-000000000001.webp", personalidade_id: "gretchen" } };
  const { ctx, page, erros, feitos } = await abrir("/tweets", { logado: true, consulta, largura: 390 }); await page.waitForSelector(".sg-acct", { state: "attached" }); await page.fill("#ntU", "x.com/gretchen_real/status/123?s=46"); await page.click("#ntCx [type=submit]"); await page.waitForSelector("#ntF");
  assert.deepStrictEqual(await page.$$eval("#ntF [readonly]", (l) => l.map((e) => e.name)), ["nome", "usuario", "texto", "data"]); assert.strictEqual(await page.locator('[data-img="imagem"]').count(), 0); assert.strictEqual(await page.locator("[data-corr],[data-l]").count(), 0, "corrigir é só de admin"); assert.ok(!(await vaza(page)));
  await page.click("#ntF [type=submit]"); await page.waitForSelector(".nt-fim"); const e = feitos.find((x) => x[1] === "/api/envios/tweet")[2]; assert.deepStrictEqual([e.url, e.modo, e.foto, e.personalidade_id, "texto" in e], ["https://x.com/gretchen_real/status/123", "link", "midias/envio-000000000001.webp", "gretchen", false]); assert.deepStrictEqual(erros, []); await ctx.close();
});

test("enviar: tweet não achado abre os campos com o @ travado; sem patente avisa; admin corrige", opts, async () => {
  const nao = { achou: false, motivo: "nao_existe", usuario: "sumido", perfil: {} }; let a = await abrir("/tweets", { logado: true, consulta: nao }); await a.page.waitForSelector(".sg-acct", { state: "attached" }); await a.page.fill("#ntU", "https://twitter.com/sumido/status/9"); await a.page.click("#ntCx [type=submit]"); await a.page.waitForSelector("#ntF");
  assert.deepStrictEqual(await a.page.$$eval("#ntF [readonly]", (l) => l.map((e) => e.name)), ["usuario"]); assert.ok(await a.page.isChecked('[name="apagado"]')); assert.strictEqual(await a.page.locator('[data-img="imagem"]').count(), 1); await a.ctx.close();
  a = await abrir("/tweets", { logado: true, xp: 10 }); await a.page.waitForSelector(".sg-acct", { state: "attached" }); await a.page.click("#ntPr"); assert.match(await a.page.textContent("#ntUe"), /Banda larga/); assert.strictEqual(await a.page.locator("#ntF").count(), 0); await a.ctx.close();
  a = await abrir("/tweets", { logado: true, papel: "admin", consulta: { achou: true, nome: "N", usuario: "u", texto: "t", data: "2012-06-18", tem_imagem: true, perfil: {} } }); await a.page.waitForSelector(".sg-acct", { state: "attached" }); await a.page.fill("#ntU", "https://x.com/u/status/9"); await a.page.click("#ntCx [type=submit]"); await a.page.waitForSelector("#ntF");
  assert.strictEqual(await a.page.locator("[data-corr]").count(), 2); assert.strictEqual(await a.page.locator('[data-img="imagem"]').count(), 1); await a.page.click('[data-corr="nome"]'); assert.strictEqual(await a.page.locator('[name="nome"][readonly]').count(), 0); assert.deepStrictEqual(a.erros, []); await a.ctx.close();
});

test("no resto do site: busca, menu, Hoje na história, meme e Memepédia", opts, async () => {
  let a = await abrir("/index.html"); await a.page.waitForFunction(() => Tweets.chegou && HJ.L.some((x) => x.tw)); assert.ok(!(await a.page.evaluate(() => HJ.L.some((x) => x.tw && x.tw.adulto))));
  await a.page.waitForFunction(() => performance.now() > 3100); // até 3 s o quadro espera o acervo do servidor
  await a.page.waitForFunction(() => ACERVO_ESTADO !== "carregando"); // o carrossel espera o acervo
  await a.page.evaluate(() => { HJ.i = HJ.L.findIndex((x) => x.tw); pintarHoje(); pintarSugestoes("acabo completar"); }); assert.ok(await a.page.locator("#today a.hj-tw").count()); assert.strictEqual(await a.page.locator("#today img[src=x]").count(), 0);
  assert.match(await a.page.textContent("#qSug"), /Tweets.*Acabo de completar o teste/s); await a.page.evaluate(() => pintarSugestoes("segredo")); assert.ok(!/Tweets/.test(await a.page.textContent("#qSug")), "o texto +18 não entra na busca"); assert.ok((await a.page.evaluate(() => menuCategorias().map((x) => x.label))).includes("Tweets")); assert.deepStrictEqual(a.erros, []); await a.ctx.close();
  a = await abrir("/memepedia.html#gretchen", { largura: 390 }); await a.page.waitForSelector("#s-tweets .tw-card"); assert.ok(!(await vaza(a.page))); assert.deepStrictEqual(a.erros, []); await a.ctx.close();
});

test("tweet que comenta outro: o citado já vem preenchido e vai junto; se o X não libera, avisa de quem é", opts, async () => {
  const base2 = { achou: true, nome: "N", usuario: "u", texto: "t", data: "2020-10-28", tem_imagem: false, perfil: { foto: "midias/envio-000000000001.webp" } };
  const abre = async (consulta) => { const a = await abrir("/tweets", { logado: true, consulta, largura: 390 }); await a.page.waitForSelector(".sg-acct", { state: "attached" }); await a.page.fill("#ntU", "x.com/u/status/9"); await a.page.click("#ntCx [type=submit]"); await a.page.waitForSelector("#ntF"); return a; };
  let a = await abre({ ...base2, citado: { nome: "Beltrano", usuario: "beltrano", texto: "a <b>pergunta</b>" } }); assert.ok(await a.page.locator("#ntF-qtexto").isVisible()); assert.strictEqual(await a.page.inputValue("#ntF-qtexto"), "a <b>pergunta</b>");
  await a.page.click("#ntF .nt-env .nt-bt"); await a.page.waitForSelector(".nt-fim"); assert.deepStrictEqual(a.feitos.find((x) => x[1] === "/api/envios/tweet")[2].citado, { nome: "Beltrano", usuario: "beltrano", texto: "a <b>pergunta</b>" }); assert.deepStrictEqual(a.erros, []); await a.ctx.close();
  a = await abre({ ...base2, citado_faltou: "Anitta" }); assert.match(await a.page.textContent(".nt-citf"), /tweet de @Anitta.*não deixa/s); assert.ok(await a.page.locator("#ntF-qtexto").isVisible()); assert.ok(!(await vaza(a.page)));
  await a.page.click("#ntF .nt-env .nt-bt"); await a.page.waitForSelector(".nt-fim"); assert.deepStrictEqual(a.erros, []); await a.ctx.close();
});

test("vídeo ou imagem que só está no X: vem sozinho na página do tweet; sem resposta, a nossa versão fica; na lista também vem sozinho", opts, async () => {
  const msg = (m, p = {}) => `parent.postMessage({"twttr.embed":{jsonrpc:"2.0",method:"twttr.private.${m}",id:"embed-0",params:[${JSON.stringify(p)}]}},"*");`; // as mensagens que o quadro oficial manda
  const quadro = (ctx, corpo) => ctx.route("https://platform.twitter.com/**", (r) => r.fulfill({ contentType: "text/html", body: `<p>do X</p><script>${corpo}</script>` }));
  const a = await abrir("/tweet/5", { largura: 390 }); await quadro(a.ctx, msg("initialized") + msg("results") + "setTimeout(()=>{" + msg("resize", { width: 330, height: 420 }) + "},300)"); await a.page.goto(base + "/tweet/4"); await a.page.waitForSelector(".nt-tw.do-x");
  assert.strictEqual(await a.page.isVisible(".nt-tw .gt"), false, "o texto não aparece duas vezes"); await a.page.waitForFunction(() => document.querySelector(".nt-emb iframe").offsetHeight === 420); assert.match(await a.page.getAttribute(".nt-emb iframe", "src"), /dnt=true.*id=4&/); assert.ok(!(await vaza(a.page)));
  await a.page.goto(base + "/tweets"); const li = a.page.locator(".nt-meio li[data-x]"); await li.first().scrollIntoViewIfNeeded(); await li.first().and(a.page.locator(".do-x")).waitFor(); assert.strictEqual(await li.first().locator(".nt-fala").isVisible(), false, "na lista também não repete o texto"); await li.first().locator(".u").waitFor(); await a.page.waitForFunction(() => document.querySelector(".nt-meio li.do-x iframe").offsetHeight === 420); assert.strictEqual(await a.page.locator(".nt-falta").count(), 0); assert.ok(!(await vaza(a.page))); assert.deepStrictEqual(a.erros, []); await a.ctx.close();
  const b = await abrir("/tweet/5"); await quadro(b.ctx, ""); await b.page.goto(base + "/tweet/4"); await b.page.waitForSelector(".nt-emb", { state: "attached" }); assert.ok(await b.page.isVisible(".nt-tw .gt")); await b.page.waitForSelector(".nt-falta a", { timeout: 20000 }); assert.strictEqual(await b.page.locator(".nt-emb").count(), 0); await b.ctx.close();
  const e = await abrir("/tweet/5"); await quadro(e.ctx, msg("no_results")); await e.page.goto(base + "/tweet/4"); await e.page.waitForSelector(".nt-falta a", { timeout: 5000 }); assert.ok(await e.page.isVisible(".nt-tw .gt"), "apagado no X: avisa na hora"); await e.ctx.close();
  const c = await abrir("/tweet/1"); await c.page.waitForSelector(".nt-tw"); assert.strictEqual(await c.page.getAttribute(".nt-tw>small a", "href"), "https://x.com/fulano/status/1", "a data leva ao original"); await c.page.goto(base + "/tweet/3"); await c.page.waitForSelector(".nt-tw"); assert.strictEqual(await c.page.locator(".nt-tw>small a").count(), 0, "apagado não tem original"); await c.ctx.close();
});

test("linha do tempo: tweet no formato dos outros memes, +18 coberto, e o clique abre a página dele", opts, async () => {
  const { ctx, page, erros } = await abrir("/linha-do-tempo.html#2010");
  await page.waitForSelector('.lt-list [data-id="tweet-1"]');
  const it = page.locator(".lt-it", { has: page.locator('[data-id="tweet-1"]') });
  assert.match(await it.innerText(), /25 de junho de 2010\s+Tweet de Gretchen/);
  assert.strictEqual(await it.locator(".lt-ab").textContent(), "Tweet de Gretchen: Acabo de completar o teste"); assert.strictEqual(await it.locator("p").count(), 0);
  assert.match(await it.locator(".lt-th img").getAttribute("src"), /^data:image\/svg/);
  assert.ok(await it.locator(".lt-th img").evaluate(async (i) => { i.loading = "eager"; await i.decode(); return i.naturalWidth > 0; }));
  const adulto = page.locator(".lt-it", { has: page.locator('[data-id="tweet-2"]') });
  assert.doesNotMatch(await adulto.innerText(), /segredo/); assert.match(await adulto.innerText(), /menores de 18/i);
  assert.ok(!(await page.locator("#stage").innerHTML()).includes("segredo"));
  await page.click('.lt-list [data-id="tweet-1"]'); await page.waitForURL("**/tweet/1");
  assert.deepStrictEqual(erros, []); await ctx.close();
});

test("Memepédia: o botão de ver todos os tweets fica abaixo dos cartões, sem cobrir", opts, async () => {
  for (const largura of [1280, 390]) { const { ctx, page, erros } = await abrir("/memepedia.html#gretchen", { largura });
    await page.route("**/api/tweets", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ itens: [1, 2, 3, 4, 5].map((id) => tw(id, { pessoa: "gretchen" })) }) })); await page.reload();
    await page.waitForSelector("#s-tweets a.wk-mais"); const r = await page.evaluate(() => { const c = (q) => document.querySelector(q).getBoundingClientRect(), b = c("#s-tweets a.wk-mais"); return { folga: b.top - c("#s-tweets .tw-cards").bottom, alto: b.height }; });
    assert.ok(r.folga >= 12, `${largura}px: folga ${r.folga}`); assert.ok(r.alto >= 44); assert.match(await page.textContent("#s-tweets a.wk-mais"), /Ver os 5 tweets/); assert.deepStrictEqual(erros, []); await ctx.close(); }
});

test("na página do tweet: curtir vale como voto, retweetar abre o compartilhar, e o antigo tem os links escritos", opts, async () => {
  const { ctx, page, erros, feitos } = await abrir("/tweet/1", { largura: 390, logado: true });
  assert.match(await page.locator(".bts").innerText(), /Favoritar\s*Retweetar\s*Responder/);
  await page.route("**/api/votos", (r) => { feitos.push(["VOTO", r.request().postDataJSON()]); return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ up: 7, down: 0, meu: { v: 1, s: 0 }, moedas_ganhas: 0 }) }); });
  await page.waitForFunction(() => typeof SESSAO !== "undefined" && SESSAO && SESSAO.usuario);
  await page.click(".fav"); await page.waitForSelector('.fav[aria-pressed="true"] .n');
  assert.deepStrictEqual(feitos.find((f) => f[0] === "VOTO")[1], { id: "tweet-1", v: 1 }); await page.waitForFunction(() => /Favorito\s*7/.test(document.querySelector(".fav").innerText)); // mostra 1 na hora e o total quando o servidor responde
  await page.click(".bts [data-comp]");
  const L = await page.locator(".nt-comp [role=menuitem]").allInnerTexts(); assert.deepStrictEqual(L.slice(0, 4), ["No meu perfil\nVira uma publicação sua", "Copiar o link", "WhatsApp", "Postar no X"]);
  assert.ok(decodeURIComponent(await page.locator(".nt-comp a").first().getAttribute("href")).includes("/tweet/1"));
  await page.keyboard.press("Escape"); assert.strictEqual(await page.locator(".nt-comp").count(), 0);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); assert.deepStrictEqual(erros, []); await ctx.close();
  const b = await abrir("/tweet/5", {}); await b.page.click(".fav"); assert.strictEqual(await b.page.locator('.fav[aria-pressed="false"]').count(), 1);
  assert.ok(await b.page.locator("#login-dialog[open]").count()); await b.ctx.close();
  const c = await abrir("/tweet/2", {}); assert.strictEqual(await c.page.locator(".bts").count(), 0); await c.page.click("[data-18]"); assert.strictEqual(await c.page.locator(".bts").count(), 1); await c.ctx.close();
});

test("na lista: favoritar ou curtir conforme o ano, retweetar, e clicar no tweet abre a página dele", opts, async () => {
  const { ctx, page, erros, feitos } = await abrir("/tweets", { largura: 390, logado: true }); const pedidos = []; page.on("request", (r) => { if (/\/api\/votos\?ids=/.test(r.url())) pedidos.push(r.url()); });
  await page.route("**/api/votos?ids=*", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ "tweet-1": { up: 3, down: 0 } }) }));
  await page.route("**/api/votos", (r) => { feitos.push(["VOTO", r.request().postDataJSON()]); return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ up: 4, down: 0, meu: { v: 1, s: 0 }, moedas_ganhas: 0 }) }); });
  await page.reload(); await page.waitForFunction(() => typeof SESSAO !== "undefined" && SESSAO && SESSAO.usuario); const li = page.locator('li[data-t="1"]');
  await page.waitForFunction(() => /Favoritar\s*3/.test(document.querySelector('[data-fav="1"]').innerText)); assert.match(await page.locator('[data-fav="5"]').innerText(), /Curtir/); assert.strictEqual(await page.locator('[data-fav="2"]').count(), 0, "+18 coberto não tem");
  assert.ok(pedidos.length >= 1 && pedidos.length <= 2 && pedidos[0].includes("tweet-5"), "um pedido para a lista toda"); assert.match(await li.innerText(), /Retweetar/); assert.ok(!/Compartilhar/.test(await li.innerText()));
  await page.click('[data-fav="1"]'); await page.waitForFunction(() => /Favorito\s*4/.test(document.querySelector('[data-fav="1"]').innerText)); assert.deepStrictEqual(feitos.find((f) => f[0] === "VOTO")[1], { id: "tweet-1", v: 1 }); assert.ok(page.url().endsWith("/tweets"), "favoritar não abre o tweet");
  await li.locator("[data-comp]").click(); assert.strictEqual(await page.locator(".nt-comp").count(), 1); await page.keyboard.press("Escape"); assert.ok(!(await vaza(page)));
  await li.locator(".nt-fala").click(); await page.waitForURL("**/tweet/1"); assert.deepStrictEqual(erros, []); await ctx.close();
});

test("print claro no modo escuro: vira escuro sem mexer na foto, volta ao trocar o modo, e na dúvida só suaviza", opts, async () => {
  const antes = TWEETS.length; TWEETS.push(tw(6, { modo: "print", url: null, so_print: true, print: "tweets/print-demi-de-pressao.webp" }), tw(7, { modo: "print", url: null, so_print: true, print: "tweets/imagem-claro.webp" }));
  try {
    const { ctx, page, erros } = await abrir("/tweet/6", { tema: "dark" });
    await page.waitForSelector('.nt-conv img[src^="blob:"]');
    const cor = (x, y) => page.evaluate(async ([x, y]) => { const i = document.querySelector(".nt-conv img"); await i.decode(); const c = document.createElement("canvas"); c.width = i.naturalWidth; c.height = i.naturalHeight; const g = c.getContext("2d"); g.drawImage(i, 0, 0); return [...g.getImageData(x * c.width, y * c.height, 1, 1).data].slice(0, 3); }, [x, y]);
    const fundo = await cor(.02, .95), rosto = await cor(.5, .36); assert.ok(Math.max(...fundo) < 70, "fundo escuro: " + fundo); assert.ok(rosto[0] > 150 && rosto[0] > rosto[2], "o rosto fica como é: " + rosto);
    await page.evaluate(() => setTheme("light")); assert.match(await page.locator(".nt-conv img").getAttribute("src"), /^\/tweets\//);
    await page.evaluate(() => setTheme("dark")); await page.waitForSelector('.nt-conv img[src^="blob:"]');
    assert.deepStrictEqual(erros, []); await ctx.close();
    const b = await abrir("/tweet/7", { tema: "dark" }); await b.page.waitForSelector(".nt-conv img.pe-suave"); await b.ctx.close();
  } finally { TWEETS.length = antes; }
});

test("página inicial: no máximo um tweet entre os três do ano, sem +18, e o clique abre a página dele", opts, async () => {
  const { ctx, page, erros } = await abrir("/index.html");
  await page.waitForFunction(() => Tweets.chegou);
  const r = await page.evaluate(() => { const v = []; for (let i = 0; i < 40; i++) { delete PREV_CACHE["2010"]; PREV_SEED2(); v.push(prevDoAno("2010").map((a) => a.id).filter((x) => /^tweet-/.test(x))); } return v; });
  assert.ok(r.every((x) => x.length <= 1)); assert.ok(r.some((x) => x.length === 1)); assert.ok(r.flat().every((x) => x === "tweet-1"));
  await page.evaluate(() => openM("tweet-1")); await page.waitForURL("**/tweet/1"); assert.deepStrictEqual(erros, []); await ctx.close();
});

test("admin: enviar vai para a aprovação e avisa para aguardar; publicar agora pula a fila e abre o tweet mesmo com a lista antiga guardada", opts, async () => {
  const consulta = { achou: true, nome: "N", usuario: "u", texto: "t", data: "2012-06-18", tem_imagem: false, perfil: { foto: "midias/envio-000000000001.webp" } };
  for (const largura of [1280, 390]) for (const direto of [false, true]) { const { ctx, page, erros, feitos } = await abrir("/tweets", { logado: true, papel: "admin", consulta, largura }); await page.waitForSelector(".sg-acct", { state: "attached" }); let velha = true;
    await page.route("**/api/admin/tweets", (r) => { feitos.push(["DIRETO"]); return r.fulfill({ status: 201, contentType: "application/json", body: '{"ok":true,"id":77}' }); });
    await page.route("**/api/tweets", (r) => { const L = velha ? TWEETS : [tw(77, { usuario: "u", nome: "N", texto: "acabou de entrar" }), ...TWEETS]; velha = false; return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ itens: L }) }); });
    await page.fill("#ntU", "https://x.com/u/status/9"); await page.click("#ntCx [type=submit]"); await page.waitForSelector("#ntF"); assert.ok(!(await vaza(page)));
    assert.notStrictEqual(await page.$eval("#ntF .nt-bt[type=submit]", (b) => getComputedStyle(b).borderTopWidth), "0px", "botão principal com cara de botão");
    await page.getByRole("button", { name: direto ? "publicar agora, sem aprovação" : "enviar para aprovação" }).click();
    if (direto) { await page.waitForURL(/\/tweet\/77$/); await page.waitForSelector(".nt-tw"); await page.waitForFunction(() => /acabou de entrar/.test(document.querySelector(".nt-tw").textContent)); assert.ok(feitos.some((x) => x[0] === "DIRETO")); assert.ok(!feitos.some((x) => x[1] === "/api/envios/tweet")); }
    else { await page.waitForSelector(".nt-fim"); assert.match(await page.textContent(".nt-fim"), /aguardar.*moderação confere e aprova/s); assert.ok(feitos.some((x) => x[1] === "/api/envios/tweet")); assert.ok(!feitos.some((x) => x[0] === "DIRETO")); }
    assert.deepStrictEqual(erros, []); await ctx.close(); }
});

test("print antigo com a fileira de quem curtiu: as fotinhos saem ao enviar, e o resto do print fica igual", opts, async () => {
  const { ctx, page } = await abrir("/tweets");
  const r = await page.evaluate(() => { const c = document.createElement("canvas"); c.width = 960; c.height = 420; const g = c.getContext("2d"), base = () => { g.fillStyle = "#fff"; g.fillRect(0, 0, 960, 420); g.fillStyle = "#222"; g.fillRect(60, 80, 90, 90); g.fillStyle = "#ddd"; };
    const fila = () => { g.fillStyle = "#734"; for (let i = 0; i < 8; i++) g.fillRect(320 + i * 46, 306, 38, 38); }, cor = (x, y) => g.getImageData(x, y, 1, 1).data[0];
    base(); g.fillRect(60, 290, 850, 3); g.fillRect(60, 358, 850, 3); fila(); const a = [PrintEscuro.semCurtidores(c), cor(340, 320), cor(630, 320), cor(100, 120), cor(500, 291)];
    base(); fila(); return [a, [PrintEscuro.semCurtidores(c), cor(340, 320)]]; });
  assert.deepStrictEqual(r[0].slice(0, 4), [true, 255, 255, 34]); assert.ok(r[0][4] < 240); assert.deepStrictEqual(r[1], [false, 119], "sem os dois riscos (emojis no texto, por exemplo) não mexe"); await ctx.close();
});

test("enviar sem foto conhecida: pede a foto do perfil, e quem não tem consegue enviar assim mesmo", opts, async () => {
  const { ctx, page, erros, feitos } = await abrir("/tweets", { logado: true, largura: 390, consulta: { achou: true, nome: "Zé", usuario: "ze", texto: "oi", data: "2015-06-18", tem_imagem: false, perfil: {} } });
  await page.waitForSelector(".sg-acct", { state: "attached" }); await page.fill("#ntU", "https://x.com/ze/status/9"); await page.click("#ntCx [type=submit]"); await page.waitForSelector("#ntPedeFoto");
  await page.click("#ntF .nt-env [type=submit]"); await page.waitForSelector("#ntPedeFoto button"); assert.ok(!feitos.some((x) => x[1] === "/api/envios/tweet"), "a primeira vez só pede");
  await page.click("#ntPedeFoto button"); await page.waitForSelector(".nt-fim"); assert.ok(feitos.some((x) => x[1] === "/api/envios/tweet")); assert.ok(!(await vaza(page))); assert.deepStrictEqual(erros, []); await ctx.close();
});

test("foto do perfil: a de outro tweet do mesmo @ entra sozinha; a da Memepédia nunca", opts, async () => {
  const antes = TWEETS.length; TWEETS.push(tw(7, { usuario: "Ze_01", foto: "tweets/foto-ze.webp" }));
  try {
    const { ctx, page, erros, feitos } = await abrir("/tweets", { logado: true, largura: 390, consulta: { achou: true, nome: "Zé", usuario: "ze_01", texto: "oi", data: "2015-06-18", tem_imagem: false, perfil: {} } });
    await page.waitForSelector(".sg-acct", { state: "attached" }); await page.fill("#ntU", "https://x.com/ze_01/status/9"); await page.click("#ntCx [type=submit]"); await page.waitForSelector("#ntPedeFoto.ok");
    await page.click("#ntF .nt-env [type=submit]"); await page.waitForSelector(".nt-fim"); assert.ok(feitos.some((x) => x[1] === "/api/envios/tweet"), "não pede de novo"); assert.deepStrictEqual(erros, []); await ctx.close();
    const b = await abrir("/tweets", { logado: true, consulta: { achou: true, nome: "G", usuario: "outra", texto: "oi", data: "2015-06-18", tem_imagem: false, perfil: { personalidade_id: "gretchen" } } });
    await b.page.waitForSelector(".sg-acct", { state: "attached" }); await b.page.fill("#ntU", "https://x.com/outra/status/9"); await b.page.click("#ntCx [type=submit]"); await b.page.waitForSelector("#ntPedeFoto.al"); await b.ctx.close();
  } finally { TWEETS.length = antes; }
});

test("categorias: Tweets vem marcada e travada, dá para somar outras, e o tweet aparece nas duas", opts, async () => {
  const cats = (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ itens: ["Vídeos", "TV", "Imagens", "Esportes"].map((nome) => ({ nome })) }) });
  const a = await abrir("/tweets", { logado: true, largura: 390, consulta: { achou: true, nome: "Zé", usuario: "ze", texto: "oi", data: "2015-06-18", tem_imagem: false, perfil: { foto: "midias/envio-000000000001.webp" } } });
  await a.page.route("**/api/categorias", cats); await a.page.waitForSelector(".sg-acct", { state: "attached" }); await a.page.fill("#ntU", "https://x.com/ze/status/9"); await a.page.click("#ntCx [type=submit]"); await a.page.waitForSelector('.nt-cats [value="Esportes"]', { state: "attached" });
  assert.deepStrictEqual(await a.page.$$eval(".nt-cats input", (l) => l.map((i) => [i.value, i.checked, i.disabled])), [["Tweets", true, true], ["TV", false, false], ["Esportes", false, false]]);
  await a.page.click('.nt-cats label:has([value="Esportes"])'); await a.page.click("#ntF .nt-env [type=submit]"); await a.page.waitForSelector(".nt-fim");
  assert.deepStrictEqual(a.feitos.find((x) => x[1] === "/api/envios/tweet")[2].categorias, ["Esportes"]); assert.ok(!(await vaza(a.page))); await a.ctx.close();
  const antes = TWEETS[0].categorias; TWEETS[0].categorias = ["Esportes"];
  try {
    const b = await abrir("/?categoria=esportes"); await b.page.waitForSelector(`#grid [onclick*="tweet-5"]`); assert.strictEqual(await b.page.locator(`#grid [onclick*="tweet-4"]`).count(), 0); assert.deepStrictEqual(b.erros, []); await b.ctx.close();
    const c = await abrir("/tweet/5"); assert.strictEqual(await c.page.locator('.nt-emcat a[href="/?categoria=esportes"]').count(), 1); await c.ctx.close();
    const d = await abrir("/linha-do-tempo.html#2022"); await d.page.click('.lt-chips [data-c="Esportes"]'); assert.strictEqual(await d.page.locator('.lt-list [data-id="tweet-5"]').count(), 1); await d.page.click('.lt-chips [data-c="Tweets"]'); assert.strictEqual(await d.page.locator('.lt-list [data-id="tweet-5"]').count(), 1); await d.ctx.close();
  } finally { TWEETS[0].categorias = antes; }
});

test("contexto: só aparece em quem tem, abre e fecha dentro do tweet, escapa o texto e entra pelo formulário", opts, async () => {
  const antes = TWEETS.length; TWEETS.push(tw(8, { usuario: "gretchen_real", data: "2012-12-06", texto: "quero ver", contexto: "Conta tudo <img src=x onerror=alert(1)> no [post](https://a.com/b) e [ruim](javascript:alert(1)).\n\nSegundo parágrafo." }));
  try {
    for (const url of ["/tweets", "/tweet/8"]) { const { ctx, page, erros } = await abrir(url, { largura: 390 }); await page.waitForSelector(".nt-cxb");
      assert.strictEqual(await page.locator(".nt-cxb").count(), 1); const b = page.locator(".nt-cxb"), cx = page.locator(".nt-ctx"); assert.strictEqual(await cx.isVisible(), false); assert.match(await b.innerText(), /Ver contexto/);
      await b.click(); assert.ok(await cx.isVisible()); assert.match(await b.innerText(), /Ocultar contexto/); assert.strictEqual(await b.getAttribute("aria-expanded"), "true"); assert.strictEqual(await cx.locator("p").count(), 2);
      assert.strictEqual(await cx.locator("img").count(), 0); assert.deepStrictEqual(await cx.locator("a").evaluateAll((l) => l.map((a) => a.getAttribute("href"))), ["https://a.com/b"]); assert.ok(!(await vaza(page)));
      await b.click(); assert.strictEqual(await cx.isVisible(), false); assert.deepStrictEqual(erros, []); await ctx.close(); }
    const s = await abrir("/tweet/4", {}); await s.page.waitForSelector(".nt-tw"); assert.strictEqual(await s.page.locator(".nt-cxb").count(), 0); await s.ctx.close();
    const consulta = { achou: true, nome: "Gretchen", usuario: "gretchen_real", texto: "Oi gente", data: "2012-06-18", tem_imagem: false, perfil: { foto: "midias/envio-000000000001.webp", personalidade_id: "gretchen" } };
    const { ctx, page, erros, feitos } = await abrir("/tweets", { logado: true, consulta, largura: 390 }); await page.waitForSelector(".sg-acct", { state: "attached" }); await page.fill("#ntU", "x.com/gretchen_real/status/123"); await page.click("#ntCx [type=submit]"); await page.waitForSelector("#ntF");
    await page.click(".nt-ctxf summary"); if (process.env.FOTO) { await page.locator(".nt-ctxf").scrollIntoViewIfNeeded(); await page.locator("#ntF").screenshot({ path: process.env.FOTO }); }
    await page.click("#ntCxR button"); assert.match(await page.inputValue("#ntF-contexto"), /Conta tudo/); assert.strictEqual(await page.locator("#ntCxR button").count(), 0);
    await page.click("#ntF [type=submit]"); await page.waitForSelector(".nt-fim"); assert.match(feitos.find((f) => f[1] === "/api/envios/tweet")[2].contexto, /Segundo parágrafo/); assert.deepStrictEqual(erros, []); await ctx.close();
  } finally { TWEETS.length = antes; }
});

test("anos: todos à vista na lateral do computador e em faixa que desliza no celular; o topo diz o ano e quantos tweets", opts, async () => {
  for (const largura of [1280, 390, 320]) { const { ctx, page, erros } = await abrir("/tweets", { largura }); await page.waitForSelector("#ntA button");
    assert.deepStrictEqual(await page.$$eval("#ntA button", (l) => l.map((b) => b.textContent)), ["Todos", "2010", "2011", "2013", "2022"]); assert.strictEqual(await page.locator("#ntL select").count(), 0);
    assert.strictEqual(await page.locator(largura > 760 ? ".nt-lado #ntA" : ".nt-meio #ntA").count(), 1); assert.strictEqual(await page.textContent(".nt-cab"), "Todos os tweets5 tweetsMais antigos");
    assert.deepStrictEqual(await page.$$eval("#ntL ol>li", (l) => l.map((e) => +e.dataset.t)), [1, 2, 3, 4, 5], "Todos: do mais antigo para o mais novo");
    // botão da ordem: troca, vale também dentro do ano e fica guardado
    const ids = () => page.$$eval("#ntL ol>li", (l) => l.map((e) => +e.dataset.t)); await page.click("[data-ordem]"); assert.deepStrictEqual(await ids(), [5, 4, 3, 2, 1]); assert.match(await page.textContent("[data-ordem]"), /Mais novos/); assert.strictEqual(await page.evaluate(() => document.activeElement.hasAttribute("data-ordem")), true, "o foco fica no botão");
    await page.reload(); await page.waitForSelector("[data-ordem]"); assert.deepStrictEqual(await ids(), [5, 4, 3, 2, 1], "guardado na próxima visita"); await page.click("[data-ordem]"); assert.deepStrictEqual(await ids(), [1, 2, 3, 4, 5]);
    assert.strictEqual(await page.evaluate(() => { const c = document.querySelector(".nt-cab"); return c.scrollWidth > c.clientWidth || c.offsetHeight > 60; }), false, "cabe numa linha");
    await page.click('[data-ano="2022"]'); assert.strictEqual(await page.textContent(".nt-cab"), "Tweets de 20221 tweet"); assert.strictEqual(await page.getAttribute('[data-ano="2022"]', "aria-pressed"), "true"); assert.strictEqual(await page.getAttribute('[data-ano=""]', "aria-pressed"), "false");
    assert.ok(await page.$eval('[data-ano="2022"]', (b) => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }), "o ano escolhido fica à vista");
    if (largura < 760) assert.ok(await page.$$eval("#ntA button", (l) => l.every((b) => b.getBoundingClientRect().height >= 44)));
    assert.ok(!(await vaza(page))); assert.deepStrictEqual(erros, []);
    if (largura > 760) { await page.setViewportSize({ width: 390, height: 800 }); await page.waitForSelector(".nt-meio #ntA"); assert.strictEqual(await page.locator("#ntA").count(), 1); }
    await ctx.close(); }
});

test("todos os memes: os tweets entram na conta", opts, async () => {
  const { ctx, page, erros } = await abrir("/?ver=todos"); await page.waitForSelector("#listaTopo .ltp-v a[href='/tweets']");
  const n = await page.evaluate(() => ALL.length + Tweets.itens.length); assert.ok((await page.textContent("#listaTopo")).replace(/\./g, "").includes(n + " memes guardados")); assert.match(await page.textContent("#listaTopo"), /5 deles são tweets/);
  await page.evaluate(() => pickCat("Todas", "video")); assert.strictEqual(await page.locator("#listaTopo a[href='/tweets']").count(), 0); assert.deepStrictEqual(erros, []); await ctx.close();
});

test("formulário de tweet: os títulos dos campos se leem no claro e no escuro, e a data cabe na caixa", opts, async () => {
  for (const [tema, cor] of [["light", "rgb(51, 51, 51)"], ["dark", "rgb(238, 246, 251)"]]) {
    const { ctx, page } = await abrir("/tweets", { largura: 390, tema });
    const r = await page.evaluate(() => { const d = document.createElement("div"); d.className = "nt-fz"; d.innerHTML = '<div class="nt-c"><label>Data</label><div class="nt-in tr"><input type="date" value="2020-10-28" readonly></div></div><div data-img><label>Foto</label></div><div id="ntPe"><label>Pessoa</label></div>'; document.querySelector(".nt-meio").prepend(d);
      const e = d.querySelector("input"); return { cores: [...new Set([...d.querySelectorAll("label")].map((x) => getComputedStyle(x).color))], cabe: e.getBoundingClientRect().right <= d.querySelector(".nt-in").getBoundingClientRect().right + .5, solta: getComputedStyle(e).appearance }; });
    assert.deepStrictEqual(r, { cores: [cor], cabe: true, solta: "none" }, tema); await ctx.close();
  }
});

test("tweet repetido ou já rejeitado: avisa ao colar o link e, no print, ao preencher; motivo definitivo não deixa enviar", opts, async () => {
  const rec = (trava) => ({ motivo: trava ? "Não é brasileiro" : "Ainda não é conhecido o bastante", trava, parecida: false, meu: false }), cola = async (consulta) => { const a = await abrir("/tweets", { largura: 390, logado: true, consulta }); await a.page.waitForSelector(".sg-acct", { state: "attached" }); await a.page.fill("#ntU", "https://x.com/gretchen_real/status/123"); await a.page.click("#ntCx [type=submit]"); return a; };
  let a = await cola({ na_fila: true }); await a.page.waitForSelector(".nt-fim"); assert.match(await a.page.textContent(".nt-fim"), /já está com a moderação/); await a.ctx.close();
  a = await cola({ achou: false, motivo: "nao_existe", usuario: "gretchen_real", recusado: rec(true) }); await a.page.waitForSelector(".nt-fim"); assert.match(await a.page.textContent(".nt-fim"), /já foi rejeitado.*Motivo: Não é brasileiro\..*não dá para enviar de novo/s);
  if (process.env.FOTO) await a.page.screenshot({ path: process.env.FOTO + "-tw1.png" }); await a.ctx.close();
  a = await cola({ achou: false, motivo: "nao_existe", usuario: "gretchen_real", recusado: rec(false) }); await a.page.waitForSelector(".nt-antes"); assert.match(await a.page.textContent("#ntAntes"), /pode enviar/); assert.strictEqual(await a.page.isDisabled("#ntF .nt-bt[type=submit]"), false); await a.ctx.close();
  // print: confere pelo @ e pelo texto
  a = await abrir("/tweets", { largura: 390, logado: true }); const { page, ctx, erros } = a; let volta = { ja: 5 };
  await ctx.route("**/api/tweets/conferir", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(volta) }));
  await page.waitForSelector(".sg-acct", { state: "attached" }); await page.click("#ntPr"); await page.waitForSelector("#ntF"); await page.fill("#ntF-usuario", "fulana"); await page.fill("#ntF-texto", "um texto qualquer do tweet");
  await page.waitForSelector(".nt-antes a[href='/tweet/5']"); assert.strictEqual(await page.isDisabled("#ntF .nt-bt[type=submit]"), true);
  volta = { recusado: { ...rec(true), trava: false, parecida: true }, parecido: true }; await page.fill("#ntF-texto", "um texto qualquer do tweet 2"); await page.waitForFunction(() => /com o mesmo texto já foi enviado/.test(document.getElementById("ntAntes").textContent)); assert.strictEqual(await page.isDisabled("#ntF .nt-bt[type=submit]"), false);
  if (process.env.FOTO) { await page.$eval("#ntAntes", (e) => e.scrollIntoView({ block: "center" })); await page.screenshot({ path: process.env.FOTO + "-tw2.png" }); }
  volta = {}; await page.fill("#ntF-texto", "outro"); await page.waitForFunction(() => !document.getElementById("ntAntes").innerHTML);
  assert.strictEqual(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true); assert.deepStrictEqual(erros, []); await ctx.close();
});

test("print de um tweet que já está no museu: o aviso aparece no começo do formulário, mostra qual é e trava até para admin", opts, async () => {
  for (const papel of ["usuario", "admin"]) {
    const { ctx, page, erros } = await abrir("/tweets", { largura: 390, logado: true, papel }); const alvo = await page.waitForFunction(() => Tweets.chegou && Tweets.itens.find((t) => !t.adulto)).then((h) => h.evaluate((t) => ({ id: t.id, usuario: t.usuario, texto: t.texto })));
    await ctx.route("**/api/tweets/conferir", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ja: alvo.id }) }));
    await page.waitForSelector(".sg-acct", { state: "attached" }); await page.click("#ntPr"); await page.waitForSelector("#ntF"); await page.fill("#ntF-usuario", alvo.usuario); await page.fill("#ntF-texto", alvo.texto);
    await page.waitForSelector(".nt-antes a[href='/tweet/" + alvo.id + "']"); assert.ok((await page.textContent(".nt-qual")).includes("@" + alvo.usuario));
    assert.ok(await page.evaluate(() => !!(document.getElementById("ntAntes").compareDocumentPosition(document.getElementById("ntF-nome")) & Node.DOCUMENT_POSITION_FOLLOWING)), "antes dos campos");
    await page.waitForTimeout(500); assert.ok(await page.$eval("#ntAntes", (e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }), "à vista");
    if (process.env.FOTO && papel === "usuario") await page.screenshot({ path: process.env.FOTO });
    assert.deepStrictEqual(await page.$$eval("#ntF .nt-env [type=submit]", (l) => l.map((b) => b.disabled)), papel === "admin" ? [true, true] : [true]); assert.match(await page.textContent("#ntPe0"), /já está no museu/);
    assert.deepStrictEqual(erros, []); await ctx.close();
  }
});
