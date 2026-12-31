// Abertura animada da página inicial (auréola que revela o logo): quando aparece, quando some e o que ela esconde.
// Roda com arquivo explícito: node --test tests/front-abertura.test.js
// Precisa do Playwright (npm i playwright; npx playwright install chromium). Sem ele os testes são pulados.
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


const MEME = (i) => ({ id: "srv-" + i, titulo: "Meme do servidor " + i, ano: 2012, categoria: "Zoeira", raridade: "Comum", tipo: "foto", categorias: ["Zoeira"], midias: [{ tipo: "imagem", caminho: "memes/srv-" + i + ".jpg" }] });
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
// o navegador dos testes se declara robô (navigator.webdriver) e o site abre direto; aqui ele se passa por pessoa
async function nova({ vp = { width: 1280, height: 800 }, robo = false, acervo = 0, conta = 0, status = 200, tema, ...o } = {}) {
  const ctx = await browser.newContext({ viewport: vp, ...o });
  if (!robo) await ctx.addInitScript(() => Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }));
  if (tema) await ctx.addInitScript((t) => localStorage.setItem("ns_theme", t), tema);
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/memes/**", (r) => r.fulfill({ status: 200, contentType: "image/png", body: PNG }));
  await ctx.route("**/api/**", async (route) => {
    const p = new URL(route.request().url()).pathname, j = (s, b) => route.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(b) }).catch(() => {});
    if (p === "/api/eu") { await new Promise((k) => setTimeout(k, conta)); return j(status, status === 200 ? { usuario: { id: 1, apelido: "Teste", cadastro_completo: true }, moedas: 10, xp: 20, csrf: "t" } : { erro: "não autenticado" }); }
    if (p === "/api/memes") { if (acervo === Infinity) return; await new Promise((k) => setTimeout(k, acervo)); return j(200, { total: 6, itens: [1, 2, 3, 4, 5, 6].map(MEME) }); }
    if (p === "/api/carteira") return j(200, { usuario: { id: 1, apelido: "Teste" }, moedas: 10, xp: 20, pacotes_abertos: 0, pacotes: [] });
    if (p === "/api/album") return j(200, { colecoes: [] });
    return j(404, {});
  });
  const page = await ctx.newPage(), erros = []; page.on("pageerror", (e) => erros.push(e.message));
  return { ctx, page, erros };
}
const abrir = (page, url = "/index.html") => page.goto(base + url, { waitUntil: "commit" });
const aparece = (page) => page.waitForSelector("#abre .anel", { state: "visible" });
const some = (page) => page.waitForSelector("#abre", { state: "detached", timeout: 8000 });
const doServidor = (page) => page.evaluate(() => MEMES.length === 6 && MEMES.every((m) => m.id.startsWith("srv-")));

test("site rápido: a animação toca inteira, abre com o acervo do servidor e não volta na mesma sessão", opts, async () => {
  const { ctx, page, erros } = await nova(); await abrir(page); await aparece(page); const t0 = Date.now(); await some(page); const ms = Date.now() - t0;
  assert.ok(ms > 1700 && ms < 4300, "durou " + ms); assert.strictEqual(await doServidor(page), true);
  assert.strictEqual(await page.evaluate(() => document.documentElement.classList.contains("abrindo")), false);
  await page.reload({ waitUntil: "load" }); assert.strictEqual(await page.evaluate(() => !!document.getElementById("abre")), false, "segunda vez abre direto");
  assert.deepStrictEqual(erros, []); await ctx.close();
});

test("acervo demora: a abertura espera e, quando some, as imagens já são as do servidor", opts, async () => {
  const { ctx, page, erros } = await nova({ acervo: 2600 });
  // anota, no instante em que a abertura sai, se o acervo do servidor já estava na página (não depende da pressa da máquina)
  await ctx.addInitScript(() => new MutationObserver((_, o) => { if (document.querySelector("#abre.sai")) { o.disconnect(); window.__naSaida = MEMES.length === 6 && MEMES.every((m) => m.id.startsWith("srv-")); } }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] }));
  await abrir(page); await page.waitForFunction(() => window.__naSaida !== undefined); assert.strictEqual(await page.evaluate(() => window.__naSaida), true, "só sai com o acervo do servidor");
  const fotos = () => page.evaluate(() => [...document.images].filter((i) => i.getBoundingClientRect().top < innerHeight).map((i) => i.src).join());
  const antes = await fotos(); await some(page); await page.waitForTimeout(300); assert.strictEqual(await fotos(), antes, "nada troca depois");
  assert.deepStrictEqual(erros, []); await ctx.close();
});

test("servidor não responde: abre assim mesmo em 4 segundos", opts, async () => {
  const { ctx, page } = await nova({ acervo: Infinity }); const t0 = Date.now(); await abrir(page); await aparece(page); await some(page); const ms = Date.now() - t0;
  assert.ok(ms > 3500 && ms < 7000, "durou " + ms); assert.strictEqual(await page.isVisible(".hero"), true); await ctx.close();
});

test("enquanto a auréola se mexe nada é montado; a página aparece montada depois do pouso", opts, async () => {
  const { ctx, page, erros } = await nova();
  await ctx.addInitScript(() => { window.__mexeu = []; new MutationObserver((l) => { const a = document.getElementById("abre"); if (a && a.classList.contains("vai") && document.documentElement.classList.contains("movendo")) for (const m of l) { const e = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (e && e.closest("main") && m.type === "childList") window.__mexeu.push(e.id || e.className); } }).observe(document, { subtree: true, childList: true }); });
  await abrir(page); await aparece(page); await page.waitForSelector("#abre.vai", { state: "attached" }); await page.evaluate(() => document.dispatchEvent(new Event("ns:prefs"))); // a conta chegou no meio
  // só transform e opacity: é o que o celular anima sem refazer a página
  const props = await page.evaluate(() => [...new Set(document.getElementById("abre").getAnimations({ subtree: true }).filter((x) => x instanceof CSSAnimation).flatMap((x) => x.effect.getKeyframes().flatMap((k) => Object.keys(k))))].filter((k) => !/^(offset|computedOffset|easing|composite)$/.test(k)).sort());
  assert.deepStrictEqual(props, ["opacity", "transform", "translate"]); assert.strictEqual(await page.locator("#latest .row").count(), 0);
  await some(page); assert.deepStrictEqual(await page.evaluate(() => window.__mexeu), []); assert.ok(await page.locator("#latest .row").count() > 0); assert.ok(await page.locator("#years .y").count() > 0); assert.deepStrictEqual(erros, []); await ctx.close();
});

test("clique e teclado pulam, sem acionar nada da página que está atrás", opts, async () => {
  for (const pular of [(p) => p.mouse.click(300, 500), (p) => p.keyboard.press("Escape")]) {
    const { ctx, page } = await nova({ acervo: Infinity }); await abrir(page); await aparece(page); const url = page.url();
    await pular(page); await page.waitForSelector("#abre.sai", { state: "attached", timeout: 600 }); await some(page);
    assert.strictEqual(page.url(), url); assert.strictEqual(await page.evaluate(() => !!document.querySelector("dialog[open],.vw")), false); await ctx.close();
  }
});

test("durante a checagem do login aparece no lugar da tela em branco; sem sessão vai para a entrada e não gasta a abertura", opts, async () => {
  const { ctx, page } = await nova({ conta: 1200, status: 401 }); await abrir(page); await aparece(page);
  assert.strictEqual(await page.evaluate(() => getComputedStyle(document.documentElement).visibility), "hidden");
  await page.waitForURL(/entrar\.html/); assert.strictEqual(await page.evaluate(() => sessionStorage.getItem("ns_abertura")), null); await ctx.close();
});

test("menos movimento: logo e auréola parados no lugar, e abre logo", opts, async () => {
  const { ctx, page } = await nova({ reducedMotion: "reduce" }); await abrir(page); await aparece(page); const t0 = Date.now();
  assert.strictEqual(await page.evaluate(() => document.getElementById("abre").getAnimations({ subtree: true }).filter((x) => x instanceof CSSAnimation).length), 0);
  await some(page); assert.ok(Date.now() - t0 < 2500); await ctx.close();
});

test("celular, claro e escuro: logo e auréola cabem na tela e a página não ganha rolagem lateral", opts, async () => {
  const ceu = [];
  for (const tema of ["light", "dark"]) {
    const { ctx, page, erros } = await nova({ vp: { width: 360, height: 740 }, tema, acervo: Infinity }); await abrir(page); await aparece(page); await page.waitForTimeout(2300);
    const r = await page.evaluate(() => { const l = document.querySelector("#abre .logo").getBoundingClientRect(), a = document.querySelector("#abre .pulso").getBoundingClientRect(); return { l: l.left, r: l.right, topo: a.top, sw: document.documentElement.scrollWidth, ...(() => { const n = document.querySelector("#abre .nuv").getBoundingClientRect(); return { nl: n.left, nr: n.right, ny: n.top < l.top && n.bottom > l.bottom }; })(), chao: getComputedStyle(document.querySelector("#abre .chao:not(.tras)")).backgroundImage, raios: getComputedStyle(document.querySelector("#abre .raios")).animationName, ceu: getComputedStyle(document.getElementById("abre")).backgroundImage }; });
    assert.ok(r.nl >= 0 && r.nr <= 360 && r.ny, "a nuvem envolve o logo e cabe na tela"); assert.strictEqual(r.raios, "none", "no celular os raios não giram");
    assert.ok(r.chao.includes(tema === "dark" ? "nuvem-frente-escuro" : "nuvem-frente-claro"), "nuvens do chão do tema");
    assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll("#abre .chao")].map((e) => getComputedStyle(e).opacity)), ["1", "1"], "nuvens sem transparência: os raios não aparecem através delas");
    assert.ok(r.l >= 0 && r.r <= 360 && r.r - r.l > 240 && r.topo > 0, JSON.stringify(r)); assert.ok(r.sw <= 361); ceu.push(r.ceu); assert.deepStrictEqual(erros, []); await ctx.close();
  }
  assert.notStrictEqual(ceu[0], ceu[1]);
});

test("só na página inicial: ala, envio em janela, listas, outras páginas e robôs abrem direto", opts, async () => {
  for (const [url, o] of [["/index.html?ala=lgbt"], ["/index.html?envio=1"], ["/index.html?categoria=zoeira"], ["/album.html"], ["/index.html", { robo: true }]]) {
    const { ctx, page } = await nova(o); await page.goto(base + url, { waitUntil: "load" });
    assert.strictEqual(await page.evaluate(() => !!document.getElementById("abre")), false, url); await ctx.close();
  }
});

// imita o Rocket Loader: só o script com data-cfasync="false" roda na hora; todos os outros (os do <head> também) rodam em ordem depois que a página termina de montar
const ADIAR = "<script data-cfasync='false'>addEventListener('DOMContentLoaded',()=>setTimeout(async()=>{for(const v of document.querySelectorAll('script[type=adiado]')){const n=document.createElement('script');if(v.dataset.src){n.src=v.dataset.src;n.async=false;await new Promise(r=>{n.onload=n.onerror=r;v.replaceWith(n)})}else{n.textContent=v.textContent;v.replaceWith(n)}}},__ATRASO))</script>";
const rocket = (ctx, atraso) => ctx.route((u) => u.pathname === "/index.html", async (r) => { const x = await r.fetch(); await r.fulfill({ response: x, body: (await x.text()).replace(/<script src=/g, '<script type="adiado" data-src=').replace(/<script>/g, '<script type="adiado">') + ADIAR.replace("__ATRASO", atraso) }); });
test("scripts adiados pela Cloudflare (Rocket Loader): só sai com o acervo do servidor, e sem ir até o limite de 4 s", opts, async () => {
  const { ctx, page, erros } = await nova({ acervo: 300 }); await rocket(ctx, 200);
  await ctx.addInitScript(() => new MutationObserver((_, o) => { if (document.querySelector("#abre.sai")) { o.disconnect(); window.__naSaida = [MEMES.length === 6 && MEMES.every((m) => m.id.startsWith("srv-")), Math.round(performance.now())]; } }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] }));
  const t0 = Date.now(); await page.goto(base + "/index.html"); await page.waitForFunction(() => window.__naSaida); const [doBanco, ms] = await page.evaluate(() => window.__naSaida);
  assert.strictEqual(doBanco, true); assert.ok(ms < 4000, "saiu em " + ms + " ms (" + (Date.now() - t0) + ")"); assert.deepStrictEqual(erros, []); await ctx.close();
});

test("com os scripts atrasados a abertura já está na frente: a página inicial não pisca antes dela", opts, async () => {
  const { ctx, page } = await nova({ vp: { width: 390, height: 844 }, acervo: 300 }); await rocket(ctx, 900); await abrir(page); await page.waitForSelector("main .hero", { state: "attached" });
  // nenhum script atrasado rodou ainda (sem common.js), e quem está na frente em qualquer ponto da tela é a abertura
  assert.deepStrictEqual(await page.evaluate(() => [typeof ECO, ...[[195, 100], [195, 422], [20, 800]].map(([x, y]) => !!document.elementFromPoint(x, y).closest("#abre"))]), ["undefined", true, true, true]); assert.strictEqual(await page.evaluate(() => document.querySelector("#abre").classList.contains("vai")), false, "a auréola espera os scripts");
  await some(page); assert.strictEqual(await page.isVisible(".hero"), true); await ctx.close();
});

test("a auréola não herda estilo de outra parte do site (a barra do app usava o mesmo nome e virava um traço preto)", opts, async () => {
  for (const tema of ["light", "dark"]) {
    const { ctx, page } = await nova({ vp: { width: 390, height: 844 }, tema, acervo: Infinity }); await abrir(page); await aparece(page); await page.waitForFunction(() => document.querySelector("#abre.vai"));
    const sujos = await page.evaluate(() => [...document.querySelectorAll("#abre .cena div")].filter((e) => { if (/\b(clar2|pulso)\b/.test(e.className)) return false; const c = getComputedStyle(e), d = ["::before", "::after"].some((p) => getComputedStyle(e, p).content !== "none"); return d || c.backgroundColor !== "rgba(0, 0, 0, 0)" || c.backgroundImage !== "none" || parseFloat(c.borderTopWidth) || parseFloat(c.paddingTop) || c.boxShadow !== "none"; }).map((e) => e.className));
    assert.deepStrictEqual(sujos, [], tema); await ctx.close();
  }
});
