// Aba "Mudanças do site" do seppzone (patch notes): lista por dia, quem fez, data, no ar, commits, filtros, paginação e temas.
// API mockada via page.route. Roda com: node --test tests/front-admin-mudancas.test.js
// PLAYWRIGHT_MODULE=/caminho/node_modules/playwright · CHROMIUM_PATH=/caminho/chrome (sem Playwright os testes de navegador são pulados)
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
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp" };
const servidor = () => new Promise((ok) => {
  const s = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname); if (p.endsWith("/")) p += "index.html";
    const arq = path.join(RAIZ, p);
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


const XSS = '<img src=x onerror="window.__xss=1">';
const mud = (i, extra = {}) => ({ id: "pr-" + (300 - i), pr: 300 - i, tipo: ["novidade", "correcao", "ajuste"][i % 3], titulo: "Mudança número " + (300 - i), ramo: "feat/x", autor: i % 2 ? "Subversivo011" : "willianjack0", colaboradores: i === 0 ? ["joegonjr"] : [], mergeado_por: "willianjack0",
  data: new Date(Date.UTC(2026, 11, 17, 12) - i * 6 * 36e5).toISOString(), no_ar: i < 2 ? null : "2026-12-10T15:00:00Z", commits: [{ sha: "abc" + String(i).padStart(4, "0"), titulo: "commit " + i, autor: "Subversivo011", data: "2026-12-10T10:00:00Z" }, { sha: "def" + String(i).padStart(4, "0"), titulo: "teste do commit " + i, autor: "willianjack0", data: "2026-12-10T11:00:00Z" }], ...extra });
const ITENS = Array.from({ length: 45 }, (_, i) => mud(i));
ITENS[3] = mud(3, { titulo: XSS, pr: null, id: "c-1234567", commits: [{ sha: "1234567", titulo: XSS, autor: "x", data: "2026-12-10T10:00:00Z" }] });

async function abrir({ largura = 1280, tema = "light" } = {}) {
  const ctx = await browser.newContext({ viewport: { width: largura, height: 900 } });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (route) => {
    const p = new URL(route.request().url()).pathname;
    const json = (s, c) => route.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(c) });
    if (p === "/api/eu") return json(200, { usuario: { id: 1, apelido: "Ana" }, papel: "admin", csrf: "t", moedas: 1, xp: 1 });
    if (p === "/api/admin/mudancas") return json(200, { gerado_em: "2026-12-17T15:00:00Z", total: ITENS.length, itens: ITENS });
    return json(404, { erro: "não mockado" });
  });
  await ctx.addInitScript((t) => { try { localStorage.setItem("ns_theme", t); } catch (e) { /* */ } }, tema);
  const page = await ctx.newPage();
  const erros = [];
  page.on("pageerror", (e) => erros.push("pageerror: " + e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|fonts\.g/.test(m.text())) erros.push("console: " + m.text()); });
  await page.goto(base + "/seppzone/#mudancas");
  await page.waitForSelector("#p-mudancas .mud");
  return { ctx, page, erros };
}

test("mudanças: aba no menu do admin (grupo Sistema), css próprio escopado e só com tokens do tema", () => {
  const js = fs.readFileSync(path.join(RAIZ, "seppzone/admin.js"), "utf8");
  assert.match(js, /\{ id: "mudancas", nome: "Mudanças do site", grupo: "Sistema", papeis: \["admin"\]/);
  const html = fs.readFileSync(path.join(RAIZ, "seppzone/index.html"), "utf8");
  assert.match(html, /admin-mudancas\.css\?v=\d+/);
  const css = fs.readFileSync(path.join(RAIZ, "seppzone/admin-mudancas.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const seletores = [...css.matchAll(/(?:^|[}\n])\s*([^{}@]+)\{/g)].map((m) => m[1].trim()).filter(Boolean);
  for (const s of seletores) assert.ok(s.split(",").every((x) => x.trim().startsWith("#p-mudancas")), "fora do escopo: " + s);
  assert.ok(!/#[0-9a-f]{3,8}\b/i.test(css), "sem cor fixa: só tokens do theme.css");
});

test("mudanças: cada item tem tipo, título, quem fez, data, no ar, PR e commits; texto da API vira texto; filtros e mostrar mais", opts, async () => {
  const { ctx, page, erros } = await abrir();
  assert.strictEqual(await page.$$eval("#p-mudancas .mud", (n) => n.length), 40);
  assert.ok((await page.$$("#p-mudancas .mud-dia h2")).length >= 2, "agrupado por dia");
  const t = await page.textContent("#p-mudancas .mud:nth-of-type(1), #p-mudancas .mud >> nth=0");
  assert.match(t, /Novidade/); assert.match(t, /Mudança número 300/); assert.match(t, /Por willianjack0/); assert.match(t, /com joegonjr/);
  assert.match(t, /Feita em 17\/12\/2026/); assert.match(t, /Ainda não está no ar/);
  assert.match(await page.textContent("#p-mudancas .mud >> nth=2"), /No ar desde 10\/12\/2026/);
  assert.strictEqual(await page.getAttribute("#p-mudancas .mud >> nth=0 >> a.chip", "href"), "https://github.com/willianjack0/xixa-2/pull/300");
  await page.click("#p-mudancas .mud >> nth=0 >> summary");
  assert.match(await page.textContent("#p-mudancas .mud >> nth=0 >> .mud-commits"), /abc0000 commit 0 — Subversivo011/);
  // título com markup vira texto; sem PR aparece "direto, sem PR"
  assert.match(await page.textContent("#p-mudancas .mud >> nth=3"), /<img src=x/);
  assert.match(await page.textContent("#p-mudancas .mud >> nth=3"), /direto, sem PR/);
  assert.strictEqual(!!(await page.$("#p-mudancas img")), false);
  assert.strictEqual(await page.evaluate(() => window.__xss), undefined);
  assert.match(await page.textContent('#p-mudancas [role="status"]'), /45 mudanças no total · mostrando 40/);
  await page.click('#p-mudancas button:has-text("Mostrar mais")');
  await page.waitForFunction(() => document.querySelectorAll("#p-mudancas .mud").length === 45);
  assert.strictEqual(await page.isVisible('#p-mudancas button:has-text("Mostrar mais")'), false);
  // filtros: tipo, pessoa (autor ou colaborador), busca por texto, por #PR e por commit
  await page.selectOption("#p-mudancas select >> nth=0", "correcao");
  assert.ok(await page.$$eval("#p-mudancas .mud", (l) => l.length && l.every((e) => /Correção/.test(e.textContent))));
  await page.selectOption("#p-mudancas select >> nth=0", "");
  await page.selectOption("#p-mudancas select >> nth=1", "joegonjr");
  assert.strictEqual(await page.$$eval("#p-mudancas .mud", (l) => l.length), 1);
  await page.selectOption("#p-mudancas select >> nth=1", "");
  await page.fill('#p-mudancas input[type="search"]', "#290");
  await page.waitForFunction(() => document.querySelectorAll("#p-mudancas .mud").length === 1);
  await page.fill('#p-mudancas input[type="search"]', "teste do commit 7");
  await page.waitForFunction(() => document.querySelectorAll("#p-mudancas .mud").length === 1);
  await page.fill('#p-mudancas input[type="search"]', "nada disso existe");
  await page.waitForSelector("text=Nenhuma mudança com esses filtros");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

for (const largura of [360, 768, 1280]) {
  for (const tema of ["light", "dark"]) {
    test(`mudanças ${largura}px ${tema}: sem rolagem lateral, alvos >= 44px, fonte >= 12px, contraste >= 4,5:1`, opts, async () => {
      const { ctx, page, erros } = await abrir({ largura, tema });
      const r = await page.evaluate(() => {
        const rgb = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const [r, g, b, a = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r, g, b, a }; };
        const lum = ({ r, g, b }) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
        const fundo = (e) => { for (let n = e; n; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c && c.a > 0.95) return c; } return rgb(getComputedStyle(document.body).backgroundColor); };
        const vis = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
        const ruins = [], pequenos = [], fontes = [];
        for (const e of document.querySelectorAll("#p-mudancas *")) {
          if (!vis(e)) continue;
          if (e.matches("button, a, input, select") && e.getBoundingClientRect().height < 43.5) pequenos.push(e.tagName + ":" + (e.textContent || e.id).trim().slice(0, 20));
          if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
          if (parseFloat(getComputedStyle(e).fontSize) < 12) fontes.push(e.textContent.trim().slice(0, 20));
          const fg = rgb(getComputedStyle(e).color), bg = fundo(e); if (!fg || !bg) continue;
          const L1 = lum(fg), L2 = lum(bg), c = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
          if (c < 4.5) ruins.push(e.tagName + "." + e.className + " '" + e.textContent.trim().slice(0, 20) + "' " + c.toFixed(2));
        }
        return { ruins, pequenos, fontes, sobra: document.documentElement.scrollWidth - innerWidth };
      });
      assert.ok(r.sobra <= 0, "rolagem horizontal " + r.sobra);
      assert.deepStrictEqual(r.pequenos, [], "alvos pequenos");
      assert.deepStrictEqual(r.fontes, [], "fonte < 12px");
      assert.deepStrictEqual(r.ruins, [], "contraste");
      assert.deepStrictEqual(erros, []);
      await ctx.close();
    });
  }
}
