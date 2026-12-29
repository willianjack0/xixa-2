// "Terminar em": o player para no fim do meme, a barra e o tempo mostram só o trecho, e assistir de novo volta ao começo dele.
// Também: envio pelo público e o corte do painel valendo sobre o link aprovado. YouTube e API de mentira.
// Roda com: node --test tests/front-fim-do-video.test.js (sem Playwright, pulado)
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
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname); if (p === "/") p = "/index.html";
    const arq = path.join(RAIZ, p);
    if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": MIME[path.extname(arq)] || "application/octet-stream" }); fs.createReadStream(arq).pipe(res);
  }).listen(0, "127.0.0.1", () => ok(s));
});
const opts = { skip: chromium ? false : "playwright não instalado", timeout: 90000 };
let srv, browser, base;
test.before(async () => { if (!chromium) return; srv = await servidor(); base = `http://127.0.0.1:${srv.address().port}`; browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); });
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });

// responde como o player embutido: tempo a cada 250 ms, tocar, pausar e pular
const YT = `<body><script>let t=+(new URL(location).searchParams.get("start")||0),on=true,u=performance.now();const D=300,diz=o=>parent.postMessage(JSON.stringify(o),"*"),st=()=>on?1:2,
  anda=()=>{const n=performance.now();if(on)t+=(n-u)/1000;u=n;if(t>=D){t=D;on=false}};
  addEventListener("message",e=>{let d;try{d=JSON.parse(e.data)}catch(x){return}anda();if(d.event==="listening")diz({event:"onReady",info:null});
    if(d.func==="playVideo")on=true;if(d.func==="pauseVideo")on=false;if(d.func==="seekTo")t=d.args[0];if(/Video$|seekTo/.test(d.func||""))diz({event:"onStateChange",info:st()})});
  setInterval(()=>{anda();diz({event:"infoDelivery",info:{currentTime:t,duration:D,playerState:st(),videoLoadedFraction:1}})},250)</script></body>`;
const M = (id, o) => ({ id, titulo: "Meme " + id, ano: 2024, data: null, categoria: "TV", tipo: "video", youtube_id: "abcdefghijk", descricao: null, status: "publicado", vertical: false, categorias: [], etiquetas: [], midias: [], duracao: 300, ...o });
async function abrir(url = "/index.html", aprovados = {}, muda = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", reducedMotion: "reduce" }), log = [];
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => (/youtube-nocookie/.test(r.request().url()) ? r.fulfill({ status: 200, contentType: "text/html", body: YT }) : r.abort()));
  await ctx.route("**/api/**", (route) => {
    const q = route.request(), u = new URL(q.url()), p = u.pathname, j = (s, o) => route.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) });
    if (q.method() !== "GET") log.push({ m: q.method(), p, c: q.postDataJSON() });
    const pt = { id: "banda_larga", nome: "Banda larga", cor: "#2fbf5b", xp_minimo: 150 }, itens = [M("corte", { inicio: 100, fim: 103 }), M("ate", { fim: 40 }), M("inteiro", muda), M("trocado", { inicio: 10, fim: 25 })];
    if (p === "/api/memes") return j(200, { total: 4, itens });
    if (p === "/api/links/aprovados") return j(200, aprovados);
    if (p === "/api/eu") return j(200, { usuario: { id: 1, apelido: "Ana", avatar_gato: null, cadastro_completo: true }, papel: "admin", patente: pt, moedas: 1, xp: 200, csrf: "t" });
    if (p === "/api/carteira") return j(200, { usuario: { id: 1, apelido: "Ana" }, patente: pt, moedas: 1, xp: 200, pacotes: [] });
    if (p === "/api/personalidades") return j(200, { itens: [], verbetes: {} });
    if (p === "/api/categorias") return j(200, { itens: [{ nome: "TV" }] });
    if (p === "/api/envios" && q.method() === "POST") return j(201, { ok: true, envio: { id: 1 } });
    if (p === "/api/admin/memes/corte") return j(200, q.method() === "GET" ? { ...itens[0], personalidades: [] } : { ok: true, meme: itens[0] });
    if (p === "/api/admin/memes") return j(200, { itens: [itens[0]], total: 1 });
    return j(404, {});
  });
  await ctx.addInitScript(() => { try { localStorage.setItem("ns_convidado", "1"); } catch (e) { /* sem storage */ } });
  const page = await ctx.newPage(), erros = []; page.on("pageerror", (e) => erros.push(e.message)); await page.goto(base + url);
  return { ctx, page, erros, log };
}
const pronto = (page) => page.waitForFunction(() => MEMES.length === 4 && SESSAO && SESSAO.usuario && ECO.pronto);
const tempo = (page) => page.textContent(".vp-time");

test("o player para no fim do meme, mostra só o trecho na barra e assistir de novo volta ao começo dele", opts, async () => {
  const { ctx, page, erros } = await abrir(); await pronto(page);
  await page.evaluate(() => openM("corte")); assert.strictEqual(await tempo(page), "0:00 / 0:03", "já abre com a duração do trecho");
  const t0 = Date.now(); await page.click(".vp .vp-big"); await page.waitForSelector(".vp-screen.ended"); const levou = Date.now() - t0;
  assert.ok(levou > 2500 && levou < 6000, "parou perto dos 3 segundos: " + levou); assert.strictEqual(await tempo(page), "0:03 / 0:03");
  await page.waitForTimeout(700); assert.ok(await page.locator(".vp-screen.ended").count(), "continua parado"); assert.strictEqual(await page.locator(".vp-screen.playing").count(), 0);
  await page.click(".vp-pp"); await page.waitForSelector(".vp-screen.playing:not(.ended)"); await page.waitForTimeout(600); assert.match(await tempo(page), /0:0[0-1] \/ 0:03/);
  await page.waitForSelector(".vp-screen.ended"); // e para de novo no mesmo ponto
  const b = await page.locator(".vp-track").boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await page.waitForSelector(".vp-screen.playing:not(.ended)"); assert.match(await tempo(page), /0:01 \/ 0:03/, "a barra inteira é o trecho");
  await page.evaluate(() => openM("inteiro")); await page.click(".vp .vp-big"); await page.waitForFunction(() => /\/ 5:00/.test(document.querySelector(".vp-time").textContent));
  assert.deepStrictEqual(await page.evaluate(() => ["corte", "ate", "inteiro"].map((i) => { const m = MEMES.find((x) => x.id === i); return [m.fim || 0, m.dur]; })), [[103, 3], [40, 40], [0, 300]]);
  assert.deepStrictEqual(erros, []); await ctx.close();
});

test("o corte do painel vale sobre o link aprovado; trocar o vídeo na hora solta o fim", opts, async () => {
  const { ctx, page } = await abrir("/index.html", { trocado: { yt: "ZZZZZZZZZZZ", inicio: 3 }, inteiro: { yt: "YYYYYYYYYYY", inicio: 5 } }); await pronto(page);
  await page.waitForFunction(() => MEMES.find((m) => m.id === "trocado").yt === "ZZZZZZZZZZZ");
  const v = () => page.evaluate(() => ["trocado", "inteiro"].map((i) => { const m = MEMES.find((x) => x.id === i); return [m.yt, m.ini, m.fim]; }));
  assert.deepStrictEqual(await v(), [["ZZZZZZZZZZZ", 10, 25], ["YYYYYYYYYYY", 5, null]].map((l) => l.map((x) => (x === null ? undefined : x))));
  await page.evaluate(() => aplicarLinks()); assert.strictEqual((await v())[0][1], 10);
  assert.deepStrictEqual(await page.evaluate(() => { const m = { id: "x", yt: "AAAAAAAAAAA", ini: 1, fim: 9 }; trocarYt(m, "BBBBBBBBBBB", 0); return [m.ini, m.fim]; }), [undefined, undefined]); await ctx.close();
});

test("Enviar meme: Terminar em vai junto, precisa ser depois do começo e só vale no YouTube; cabe no celular", opts, async () => {
  const { ctx, page, erros, log } = await abrir(); await pronto(page); await page.evaluate(() => openSubmit()); await page.waitForSelector("#sKm");
  await page.fill("#sU", "https://www.youtube.com/watch?v=novonovonov"); await page.fill("#sN", "Meme com fim marcado"); await page.selectOption("#sY", "2016");
  await page.fill("#sIm", "1"); await page.fill("#sIs", "30"); await page.fill("#sKm", "1"); await page.fill("#sKs", "20"); await page.click("#sGo");
  await page.waitForFunction(() => /depois do começo/.test(document.getElementById("sKe").textContent)); assert.strictEqual(await page.evaluate(() => document.activeElement.id), "sKm");
  if (process.env.FOTO) { await page.$eval("#envV", (e) => e.scrollIntoView()); await page.screenshot({ path: process.env.FOTO + "-pc.png" }); await page.setViewportSize({ width: 390, height: 844 }); await page.$eval("#envV", (e) => e.scrollIntoView()); await page.screenshot({ path: process.env.FOTO + "-cel.png" }); }
  await page.setViewportSize({ width: 360, height: 780 }); assert.ok(await page.evaluate(() => { const b = document.getElementById("box"); return b.scrollWidth <= b.clientWidth + 1; }));
  await page.fill("#sKm", "1:45"); assert.deepStrictEqual(await page.evaluate(() => [sKm.value, sKs.value]), ["1", "45"]); await page.click("#sGo"); await page.waitForFunction(() => !document.querySelector("#modal.open"));
  const c = log.find((l) => l.p === "/api/envios").c; assert.deepStrictEqual([c.inicio, c.fim], ["1:30", "1:45"]);
  await page.evaluate(() => openSubmit()); await page.waitForSelector("#sKm"); await page.fill("#sKs", "9"); await page.fill("#sU", "https://www.tiktok.com/@a/video/123456789012"); assert.deepStrictEqual(await page.evaluate(() => [sKs.disabled, sKs.value]), [true, ""]);
  assert.deepStrictEqual(erros, []); await ctx.close();
});

test("painel: Editar meme mostra o começo e o fim em minutos, confere a ordem e salva só o que mudou", opts, async () => {
  const { ctx, page, erros, log } = await abrir("/seppzone/index.html#memes"); await page.locator("button:has-text('Editar')").first().click(); await page.waitForSelector("dialog[open]");
  const ini = page.locator('dialog input[id^="f-inicio-"]'), fim = page.locator('dialog input[id^="f-fim-"]'); assert.deepStrictEqual([await ini.inputValue(), await fim.inputValue()], ["1:40", "1:43"]);
  await fim.fill("1:20"); await page.click("dialog button[type=submit]"); await page.waitForSelector("text=precisa ser depois do começo"); assert.strictEqual(log.filter((l) => l.m === "PATCH").length, 0);
  if (process.env.FOTO) { await fim.scrollIntoViewIfNeeded(); await page.screenshot({ path: process.env.FOTO + "-painel.png" }); }
  await fim.fill("1:55"); await page.click("dialog button[type=submit]"); await page.waitForFunction(() => !document.querySelector("dialog[open]"));
  assert.deepStrictEqual(log.find((l) => l.m === "PATCH").c, { fim: 115 }); assert.deepStrictEqual(erros, []); await ctx.close();
});

test("página do meme sem duração guardada: ela entra na ficha quando o vídeo abre", opts, async () => {
  const { ctx, page, erros } = await abrir("/meme.html?id=inteiro", {}, { duracao: null, autor: "Fulano" });
  await page.waitForSelector("#mm .mm-meta"); const ficha = () => page.$$eval("#mm .mm-meta dt", (l) => l.map((e) => e.textContent + "=" + e.nextElementSibling.textContent));
  assert.ok(!(await ficha()).some((x) => /Duração/.test(x)));
  await page.click("#mmVer"); await page.click(".vp .vp-big"); await page.waitForFunction(() => /Duração/.test(document.querySelector("#mm .mm-meta").textContent));
  assert.deepStrictEqual((await ficha()).slice(-1), ["Duração=5:00"]); assert.match(await page.textContent("#mmCred"), /Fulano/); assert.deepStrictEqual(erros, []); await ctx.close();
});

test("crédito escrito como link: mostra o @ (ou o site) clicável, na rede certa, e nunca o endereço cru", opts, async () => {
  const foto = (o, md) => ({ tipo: "foto", youtube_id: null, ...o, midias: [{ tipo: "imagem", caminho: "logo.webp", nome: null, origem_url: null, credito_por: null, credito_url: null, ...md }] });
  for (const [muda, texto, link] of [
    [foto({ autor: "https://www.instagram.com/genildoronchi/" }), /no Instagram por\s*@genildoronchi/, "https://www.instagram.com/genildoronchi/"],
    [foto({}, { credito_por: "https://www.metropoles.com/materia/x" }), /originalmente por\s*metropoles\.com/, "https://www.metropoles.com/materia/x"],
    [{ autor: "https://www.youtube.com/@canal" }, /no YouTube por\s*@canal/, "https://www.youtube.com/@canal"]]) {
    const { ctx, page, erros } = await abrir("/meme.html?id=inteiro", {}, muda); await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForFunction((l) => document.querySelector("#mmCred b a")?.href === l, link); const t = await page.textContent("#mmCred"); assert.match(t, texto); assert.doesNotMatch(t, /https?:/);
    if (process.env.FOTO && /insta/.test(link)) { await page.$eval("#mmCred", (e) => e.scrollIntoView({ block: "center" })); await page.screenshot({ path: process.env.FOTO + "-cred.png" }); }
    assert.deepStrictEqual(erros, []); await ctx.close();
  }
  const { ctx, page } = await abrir("/meme.html?id=inteiro", {}, foto({ autor: "Fulano" })); await page.waitForSelector("#mmCred b"); assert.strictEqual(await page.locator("#mmCred b a").count(), 0, "nome comum continua texto");
  assert.deepStrictEqual(await page.evaluate(() => ["https://x.com/fu/status/12", "https://www.instagram.com/p/abc/", "SBT/Globo", "Sr. Bola"].map((x) => creditoDoLink(x)?.nome ?? null)), ["@fu", "instagram.com", null, null]); await ctx.close();
});
