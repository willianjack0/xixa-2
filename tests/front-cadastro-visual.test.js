// Cadastro, passo 2: depois do gatinho, a pessoa escolhe o visual do perfil (só redes antigas), com prévia; pular também funciona.
// Roda com arquivo explícito: node --test tests/front-cadastro-visual.test.js (Playwright opcional: sem ele, só a parte sem navegador).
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
const vm = require("node:vm");
const ler = (f) => fs.readFileSync(path.join(RAIZ, f), "utf8");

test("os visuais do cadastro, do perfil e da API são os mesmos 20 (sem TikTok e sem YouTube)", () => {
  const js = ler("common.js"), i = js.indexOf("const PERFIL_VISUAIS="), f = js.indexOf("\n];", i) + 3;
  const ctx = vm.createContext({}); vm.runInContext(js.slice(i, f).replace("const PERFIL_VISUAIS", "this.V"), ctx);
  const cad = JSON.parse(JSON.stringify(ctx.V.map((v) => v[0]))).sort();
  const api = JSON.parse(ler("api/auth/perfil.js").match(/LAYOUTS = Object\.freeze\((\[[^\]]+\])\)/)[1].replace(/'/g, '"')).sort();
  const p = ler("perfil.html"), a = p.indexOf("const LAYOUTS={"), b = p.indexOf("\n};", a);
  const perfil = [...p.slice(a, b).matchAll(/^  (\w+):\{nome/gm)].map((m) => m[1]).sort();
  assert.deepStrictEqual(cad, api); assert.deepStrictEqual(perfil, api);
  assert.strictEqual(api.length, 20);
  for (const fora of ["tiktok", "youtube"]) assert.ok(!api.includes(fora), fora);
  for (const nova of ["flogao", "myspace", "blog", "tumblr", "pinterest"]) assert.ok(api.includes(nova), nova);
});

const opts = { skip: chromium ? false : "playwright não instalado" };
let srv, browser, base;
test.before(async () => { if (!chromium) return; srv = await servidor(); base = `http://127.0.0.1:${srv.address().port}`; browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); });
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });

async function abrir(vp, tema) {
  const ctx = await browser.newContext({ viewport: vp, isMobile: vp.width < 600, hasTouch: vp.width < 600 });
  await ctx.addInitScript((t) => localStorage.setItem("ns_theme", t), tema);
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  const st = { completo: false, layout: "orkut", gato: null, patches: [] };
  const eu = () => ({ id: 1, apelido: "Ana", avatar_gato: st.gato, cadastro_completo: st.completo, perfil_layout: st.layout });
  const json = (r, c, o) => r.fulfill({ status: c, contentType: "application/json", body: JSON.stringify(o) });
  await ctx.route("**/api/**", (r) => { const req = r.request(), p = new URL(req.url()).pathname;
    if (p === "/api/eu" && req.method() === "PATCH") { const c = JSON.parse(req.postData()); st.patches.push(c); if (c.avatar_gato) { st.gato = c.avatar_gato; st.completo = true; } if (c.perfil_layout) st.layout = c.perfil_layout; return json(r, 200, { usuario: eu(), pacote_boas_vindas: c.avatar_gato ? { tipo: "boas" } : null }); }
    if (/^\/api\/perfil\/[^/]+\/recados$/.test(p)) return json(r, 200, { itens: [] });
    if (/^\/api\/perfil\/[^/]+$/.test(p)) return json(r, 200, { perfil: { apelido: "Ana", avatar_gato: st.gato, layout: st.layout, membro_desde: "2026-12-11T12:00:00Z", eh_meu: true, mostrar_trocas: false }, patente: null, proxima_patente: null, xp: 0, carta_favorita: null, recados: 0, publicacoes: [], trocas: { mostrar: false, para_trocar: [], ofertas: [] }, album: { total: 603, tenho: 0, colecoes_completas: 0, colecoes: [], cartas: [] } });
    if (p === "/api/eu") return json(r, 200, { usuario: eu(), patente: null, moedas: 0, xp: 0, csrf: "t" });
    if (p === "/api/carteira") return json(r, 200, { usuario: { id: 1 }, moedas: 0, xp: 0, pacotes: [], cartas: {} });
    return json(r, 200, { itens: [] }); });
  const page = await ctx.newPage(); const erros = [];
  page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + "/memepedia.html"); await page.waitForSelector("#sgm.open");
  return { ctx, page, st, erros };
}

for (const vp of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) for (const tema of ["light", "dark"]) {
  test(`cadastro ${vp.width}px ${tema}: gato → visual do perfil com prévia → salva o visual escolhido`, opts, async () => {
    const { ctx, page, st, erros } = await abrir(vp, tema);
    assert.match(await page.textContent("#sgm .sg-steps"), /Seu gatinho.*Seu perfil/);
    await page.click("#sgGo");
    await page.waitForSelector("#sgP2 .sg-lay");
    assert.strictEqual(await page.getAttribute("#sgm", "aria-labelledby"), "sgP2H");
    assert.strictEqual(await page.$$eval("#sgLays input", (l) => l.length), 20);
    // a prévia é o perfil de verdade (perfil.html em modo prévia), não um desenho
    await page.waitForSelector("#sgFr.ok");
    const fr = page.frame({ url: /perfil\.html\?u=Ana&previa=/ });
    assert.ok(fr, "iframe do perfil");
    assert.match(await fr.getAttribute("#pf", "class"), /pf-orkut/);
    assert.ok(await fr.evaluate(() => document.documentElement.classList.contains("pf-previa")));
    await page.click('.sg-lay:has-text("Tumblr")');
    await fr.waitForSelector("#pf.pf-tumblr");
    assert.match(await fr.textContent("#pf"), /Ana/);
    assert.match(await page.textContent("#sgFrLeg"), /Tumblr/);
    // alvos de 44 px, fonte >= 12 px e sem rolagem lateral
    const m = await page.evaluate(() => ({ alt: [...document.querySelectorAll(".sg-lay,#sgGo2,#sgPular")].map((e) => e.getBoundingClientRect().height), fz: [...document.querySelectorAll("#sgP2 *")].filter((e) => e.offsetParent && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((e) => parseFloat(getComputedStyle(e).fontSize)), lateral: document.documentElement.scrollWidth > innerWidth + 1 }));
    assert.ok(m.alt.every((h) => h >= 44), "44px"); assert.ok(m.fz.every((f) => f >= 12), "fonte"); assert.strictEqual(m.lateral, false);
    await page.click("#sgGo2");
    await page.waitForFunction(() => !document.getElementById("sgm").classList.contains("open"));
    assert.deepStrictEqual(st.patches.map((p) => Object.keys(p)), [["avatar_gato"], ["perfil_layout"]]);
    assert.strictEqual(st.patches[1].perfil_layout, "tumblr");
    assert.deepStrictEqual(erros, []);
    await ctx.close();
  });
}

test("cadastro: Escolher depois fecha sem mandar visual; quem já tem conta não vê o passo 2", opts, async () => {
  const { ctx, page, st } = await abrir({ width: 1280, height: 900 }, "light");
  await page.click("#sgGo"); await page.waitForSelector("#sgP2 .sg-lay");
  await page.click("#sgPular");
  await page.waitForFunction(() => !document.getElementById("sgm").classList.contains("open"));
  assert.strictEqual(st.patches.length, 1);
  // de novo, já com conta: editar o gato salva e fecha
  await page.evaluate(() => openSignup()); await page.click("#sgGo");
  await page.waitForFunction(() => !document.getElementById("sgm").classList.contains("open"));
  assert.strictEqual(await page.$eval(".sg-box", (b) => b.classList.contains("p2")), false);
  assert.strictEqual(st.patches.length, 2);
  await ctx.close();
});
