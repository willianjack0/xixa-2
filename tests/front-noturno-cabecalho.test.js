// Cabeçalho no PC: "Enviar meme" no meio entre o último item do menu e as moedas (3 ou 4 dígitos).
// Modo noturno: linha do tempo da home nos anos 2000 só troca o fundo; anos 2010 com contraste reforçado.
// Roda com arquivo explícito: node --test tests/front-noturno-cabecalho.test.js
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

async function nova(vp, { tema = "light", moedas = 211, sessao = true } = {}) {
  const ctx = await browser.newContext({ viewport: vp });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (route) => {
    const p = new URL(route.request().url()).pathname, j = (s, o) => route.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) });
    if (sessao && p === "/api/eu") return j(200, { usuario: { id: 1, apelido: "Teste", cadastro_completo: true }, moedas, xp: 200, csrf: "t" });
    if (sessao && p === "/api/carteira") return j(200, { usuario: { id: 1, apelido: "Teste" }, moedas, xp: 200, pacotes_abertos: 0, pacotes: [] });
    return j(404, {});
  });
  await ctx.addInitScript((t) => { try { localStorage.setItem("ns_theme", t); localStorage.setItem("ns_imersiva", "1"); if (!t) localStorage.setItem("ns_convidado", "1"); } catch (e) { /* */ } }, tema);
  const page = await ctx.newPage();
  const erros = []; page.on("pageerror", (e) => erros.push(e.message));
  return { ctx, page, erros };
}

for (const moedas of [211, 9999]) test(`cabeçalho no PC: "Enviar meme" com o mesmo espaço até o Álbum e até a busca (que vem antes das moedas) (${moedas} moedas)`, opts, async () => {
  for (const width of [1200, 1280, 1366, 1440, 1920]) {
    const { ctx, page, erros } = await nova({ width, height: 800 }, { moedas });
    await page.goto(base + "/index.html");
    await page.waitForSelector(".sub .cta");
    await page.waitForFunction(() => /\d/.test(document.querySelector(".wl")?.textContent || ""));
    const r = await page.evaluate(() => { const cta = document.querySelector(".sub .cta").getBoundingClientRect(), wl = (document.querySelector(".busca-pc") || document.querySelector(".wl")).getBoundingClientRect();
      const ult = [...document.querySelectorAll(".sub>:is(a,button)")].filter((e) => !e.classList.contains("cta") && e.offsetParent).pop().getBoundingClientRect();
      return { antes: cta.left - ult.right, depois: wl.left - cta.right }; });
    assert.ok(r.antes > 0 && r.depois > 0, `${width}px: nada encostado (${JSON.stringify(r)})`);
    assert.ok(Math.abs(r.antes - r.depois) <= 4, `${width}px: espaços iguais dos dois lados (${JSON.stringify(r)})`);
    assert.deepStrictEqual(erros, []);
    await ctx.close();
  }
});

const lum = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

test("home, imersão no escuro: anos 2000 só trocam o fundo (janela, cartões, abas e chave iguais ao claro)", opts, async () => {
  for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const estilos = {};
    for (const tema of ["light", "dark"]) {
      const { ctx, page, erros } = await nova(vp, { tema, sessao: false });
      await page.goto(base + "/index.html");
      await page.waitForSelector("#tl[data-dec]");
      await page.evaluate(() => go("2005"));
      estilos[tema] = await page.evaluate(() => { const st = (s, p) => { const e = document.querySelector(s); if (!e) return null; const c = getComputedStyle(e); return [c.backgroundColor, c.backgroundImage, c.color, c.borderTopColor].join("|"); };
        return { cur: st("#tl .cur"), card: st("#tl .mini .card"), h3: st("#tl .mini .card h3"), decs: st("#tl .decs"), on: st("#tl .decs button.on"), imv: st("#tl .imv"), fundo: getComputedStyle(document.getElementById("tl")).backgroundImage }; });
      assert.deepStrictEqual(erros, []);
      await ctx.close();
    }
    for (const k of ["cur", "card", "h3", "decs", "on", "imv"]) assert.equal(estilos.dark[k], estilos.light[k], `${vp.width}px: ${k} igual ao claro`);
    assert.notEqual(estilos.dark.fundo, estilos.light.fundo, "o fundo continua sendo o céu da noite");
  }
});

test("home, imersão no escuro: anos 90 não mudaram e anos 2010 com textos >= 7:1 e ícones claros", opts, async () => {
  for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const { ctx, page, erros } = await nova(vp, { tema: "dark", sessao: false });
    await page.goto(base + "/index.html");
    await page.waitForSelector("#tl[data-dec]");
    await page.evaluate(() => go("2014"));
    const r = await page.evaluate(() => { const fundo = (e) => { for (let n = e; n; n = n.parentElement) { const c = getComputedStyle(n).backgroundColor; if (!/rgba\(0, 0, 0, 0\)|transparent/.test(c)) return c; } return "rgb(0,0,0)"; };
      return [".sec-title span", ".y:not(.on)", ".cur p", ".cur .lema", ".mini .card h3", ".decs button:not(.on)"].map((s) => { const e = document.querySelector("#tl " + s); return e && e.offsetParent ? [s, getComputedStyle(e).color, fundo(e)] : null; }).filter(Boolean)
        .concat([["::after barra", getComputedStyle(document.getElementById("tl"), "::after").opacity]]); });
    for (const x of r) {
      if (x[0] === "::after barra") { assert.equal(x[1], "1", "ícones da barra azul sem opacidade"); continue; }
      const k = contraste(x[1], x[2]);
      assert.ok(k >= 7, `${vp.width}px ${x[0]}: ${k.toFixed(2)}`);
    }
    assert.deepStrictEqual(erros, []);
    await ctx.close();
  }
});

test("home, imersão: anos 90 iguais no claro e no escuro (fundo, janela, cartões, abas, setas e chave)", opts, async () => {
  for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const estilos = {};
    for (const tema of ["light", "dark"]) {
      const { ctx, page, erros } = await nova(vp, { tema, sessao: false });
      await page.goto(base + "/index.html");
      await page.waitForSelector("#tl[data-dec]");
      await page.evaluate(() => go("1995–1999"));
      await page.waitForTimeout(700); // o fundo tem transição de 0,4 s
      await page.waitForFunction(() => { const t = document.querySelector("#tl"); return t.getAnimations({ subtree: true }).every((x) => !(x instanceof CSSTransition) || x.playState === "finished"); });
      estilos[tema] = await page.evaluate(() => { const st = (s, p) => { const e = document.querySelector(s); if (!e || !e.getClientRects().length) return null; const c = getComputedStyle(e, p || null); return [c.backgroundColor, c.backgroundImage, c.color, c.borderTopColor, c.textShadow].join("|"); };
        const o = {};
        for (const s of ["#tl", "#tl .cur", "#tl .cur h2", "#tl .cur p", "#tl .cur .lema", "#tl .cur .btn", "#tl .mini .card", "#tl .mini .card h3", "#tl .decs", "#tl .decs button.on", "#tl .decs button:not(.on)", "#tl .imv", "#tl .side .arw", "#tl .sec-title span", "#tl .y.on", "#tl a.vt-bottom", "#tl .mnav"]) o[s] = st(s);
        o["#tl::after"] = st("#tl", "::after"); o["#tl .cur::before"] = st("#tl .cur", "::before");
        return o; });
      assert.deepStrictEqual(erros, []);
      await ctx.close();
    }
    for (const k of Object.keys(estilos.light)) assert.equal(estilos.dark[k], estilos.light[k], `${vp.width}px: ${k} igual ao claro`);
  }
});
