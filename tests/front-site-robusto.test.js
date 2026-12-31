// Prioridade alta: registro de erros do site, miniaturas WebP com volta para a original e faixa de sem conexão que tenta sozinha.
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
let chromium = null;
try { ({ chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright")); } catch { /* sem playwright */ }
const RAIZ = path.join(__dirname, "..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml" };
const servidor = () => new Promise((ok) => {
  const s = http.createServer((req, res) => {
    const arq = path.join(RAIZ, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": MIME[path.extname(arq)] || "application/octet-stream" });
    fs.createReadStream(arq).pipe(res);
  }).listen(0, "127.0.0.1", () => ok(s));
});
const opts = { skip: chromium ? false : "playwright não instalado", timeout: 120000 };
let srv, browser, base;
test.before(async () => { if (!chromium) return; srv = await servidor(); base = `http://127.0.0.1:${srv.address().port}`; browser = await chromium.launch(); });
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });



async function abrir(rota, { eu = 200 } = {}) {
  const st = { erros: [], eu };
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", async (route) => {
    const req = route.request(), p = new URL(req.url()).pathname;
    const j = (s, o) => route.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) });
    if (p === "/api/erros") { st.erros.push(JSON.parse(req.postData() || "{}")); return j(201, { ok: true }); }
    if (p === "/api/eu") return st.eu === 200 ? j(200, { usuario: { id: 1, apelido: "Ana", avatar_gato: { fur: 1 }, cadastro_completo: true }, moedas: 5, xp: 10, csrf: "t" }) : j(st.eu, { erro: "fora" });
    if (p === "/api/carteira") return j(200, { usuario: { id: 1, apelido: "Ana" }, moedas: 5, xp: 10, pacotes: [], cartas: { distintas: 0, total_no_album: 10, quantidade_total: 0 } });
    if (p === "/api/visita") return j(200, { dia: "2026-11-20", primeira_visita_do_dia: false, xp_ganho: 0, pacotes_ganhos: [], carteira: { xp: 10, moedas: 5 } });
    return j(404, {});
  });
  await ctx.addInitScript(() => { try { localStorage.setItem("ns_convidado", "1"); } catch (e) { /* sem storage */ } });
  const page = await ctx.newPage();
  await page.goto(base + rota);
  return { ctx, page, st };
}

test("erros do site: erro de script vai para /api/erros (sem repetir), erro de imagem e de extensão não", opts, async () => {
  const { ctx, page, st } = await abrir("/sobre.html");
  await page.waitForFunction(() => typeof NS_ERRO === "function");
  await page.evaluate(() => {
    const quebra = () => { throw new TypeError("quebrou de propósito"); };
    setTimeout(quebra, 0); setTimeout(quebra, 10);
    const i = new Image(); i.src = "/nao-existe.png"; document.body.append(i);
    window.dispatchEvent(new ErrorEvent("error", { message: "Script error.", filename: "" }));
    Promise.reject(new Error("promessa quebrada"));
  });
  await page.waitForTimeout(800);
  const msgs = st.erros.map((e) => e.mensagem);
  assert.strictEqual(msgs.filter((m) => /quebrou de propósito/.test(m)).length, 1, "o mesmo erro vai uma vez só: " + msgs.join(" | "));
  assert.ok(msgs.some((m) => /promessa quebrada/.test(m)), "promessa rejeitada também vai");
  assert.ok(!msgs.some((m) => /Script error/.test(m)), "erro sem detalhe (extensão, outro domínio) fica de fora");
  const e = st.erros.find((x) => /quebrou/.test(x.mensagem));
  assert.strictEqual(e.pagina, "/sobre.html"); assert.ok(e.linha > 0);
  await ctx.close();
});

test("erros do site: promessa rejeitada dentro de extensão do navegador não é registrada", opts, async () => {
  const { ctx, page, st } = await abrir("/sobre.html");
  await page.waitForFunction(() => typeof NS_ERRO === "function");
  await page.evaluate(() => {
    const e = new TypeError("Cannot read properties of undefined (reading 'M_ID')");
    e.stack = e.message + "\n    at b (chrome-extension://abc/executors/200.js:1:761)";
    Promise.reject(e);
    Promise.reject(new Error("erro nosso"));
  });
  await page.waitForTimeout(600);
  assert.deepStrictEqual(st.erros.map((x) => x.mensagem), ["Promise: erro nosso"]);
  await ctx.close();
});

test("som recusado pelo aparelho (Safari: Failed to start the audio device) não vira erro do site", opts, async () => {
  const { ctx, page, st } = await abrir("/index.html");
  await page.waitForFunction(() => typeof NS_ERRO === "function" && typeof actx === "function");
  const tentou = await page.evaluate(async () => {
    let n = 0;
    AudioContext.prototype.resume = () => { n++; return Promise.reject(new DOMException("Failed to start the audio device", "InvalidStateError")); };
    Object.defineProperty(AudioContext.prototype, "state", { get: () => "suspended" });
    actx();
    await new Promise((ok, falha) => { const s = document.createElement("script"); s.src = "/sons-pacote.js"; s.onload = ok; s.onerror = falha; document.head.append(s); });
    const antes = n; SOM.cai();
    if (n === antes) throw new Error("sons-pacote.js não tentou ligar o som");
    return n;
  });
  await page.waitForTimeout(600);
  assert.ok(tentou >= 2, "os dois scripts tentaram ligar o som");
  assert.deepStrictEqual(st.erros.map((x) => x.mensagem), []);
  await ctx.close();
});

test("miniatura WebP: sem o build (não existe memes/p/) a imagem volta sozinha para a original", opts, async () => {
  const { ctx, page } = await abrir("/sobre.html");
  await page.waitForFunction(() => typeof miniImg === "function");
  assert.strictEqual(await page.evaluate(() => miniImg("memes/acertou-mizeravi.jpg")), "/memes/p/acertou-mizeravi.webp");
  assert.strictEqual(await page.evaluate(() => miniImg("/midias/x.webp")), "/midias/x.webp", "só imagens de memes/");
  assert.strictEqual(await page.evaluate(() => miniImg("https://i.ytimg.com/vi/x/mqdefault.jpg")), "https://i.ytimg.com/vi/x/mqdefault.jpg");
  const src = await page.evaluate(() => new Promise((ok) => { const i = document.createElement("img"); i.onload = () => ok(i.getAttribute("src")); i.setAttribute("src", miniImg("memes/acertou-mizeravi.jpg")); document.body.append(i); setTimeout(() => ok("timeout:" + i.getAttribute("src")), 4000); }));
  assert.strictEqual(src, "memes/acertou-mizeravi.jpg");
  await ctx.close();
});

test("sem conexão: faixa discreta embaixo que tenta de novo sozinha e some quando o servidor volta", opts, async () => {
  const { ctx, page, st } = await abrir("/album.html", { eu: 503 });
  await page.waitForSelector("#ecooff");
  const r = await page.evaluate(() => { const b = document.getElementById("ecooff").getBoundingClientRect(); return { h: b.height, base: innerHeight - b.bottom, txt: document.getElementById("ecooff").textContent }; });
  assert.ok(r.h < 90 && r.base >= 0 && r.base < 40, "faixa fina no pé da tela: " + JSON.stringify(r));
  assert.match(r.txt, /Tentando de novo em 5s/);
  st.eu = 200;
  await page.waitForFunction(() => !document.getElementById("ecooff"), null, { timeout: 9000 });
  await ctx.close();
});

test("ala LGBTQIAPN+ no modo noturno: faixas do fundo discretas, texto secundário no tom forte e título da linha do tempo com fundo", opts, async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (r) => r.fulfill({ status: 404, contentType: "application/json", body: "{}" }));
  await ctx.addInitScript(() => { try { localStorage.setItem("ns_theme", "dark"); localStorage.setItem("ns_convidado", "1"); } catch (e) { /* sem storage */ } });
  const page = await ctx.newPage();
  await page.goto(base + "/memepedia.html?ala=lgbt");
  await page.waitForFunction(() => document.body.classList.contains("ala"));
  const r = await page.evaluate(() => { const cs = getComputedStyle(document.body); return { op: getComputedStyle(document.body, "::before").opacity, mut: cs.getPropertyValue("--mut").trim(), forte: cs.getPropertyValue("--mut-strong").trim() }; });
  assert.strictEqual(r.op, "0.42"); assert.strictEqual(r.mut, r.forte);
  await page.goto(base + "/linha-do-tempo.html?ala=lgbt");
  await page.waitForSelector(".lt-top p");
  const fundo = await page.$eval(".lt-top > p", (p) => getComputedStyle(p).backgroundColor);
  assert.ok(!/rgba\(0, 0, 0, 0\)|transparent/.test(fundo), "título com fundo: " + fundo);
  await ctx.close();
});
