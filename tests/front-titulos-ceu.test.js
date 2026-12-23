// Faixa de céu no título de "Recém-chegados ao céu" e "Ranking dos fiéis": legível nos dois temas, botões de verdade e sem quebrar o cartão.
const { test, before, after } = require("node:test"); const assert = require("node:assert"), http = require("node:http"), fs = require("node:fs"), path = require("node:path");
let chromium = null; try { ({ chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright")); } catch { /* sem playwright */ }
const RAIZ = path.join(__dirname, ".."), MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".svg": "image/svg+xml", ".png": "image/png" };
let srv, b, base;
before(async () => { if (!chromium) return; srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split("?")[0]); if (u.endsWith("/")) u += "index.html"; const f = path.join(RAIZ, u); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); }); await new Promise((k) => srv.listen(0, "127.0.0.1", k)); base = "http://127.0.0.1:" + srv.address().port; b = await chromium.launch(); });
after(async () => { if (b) await b.close(); if (srv) srv.close(); });
const L = (c) => c.map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((t, v, i) => t + v * [.2126, .7152, .0722][i], 0), raz = (x, y) => (Math.max(L(x), L(y)) + .05) / (Math.min(L(x), L(y)) + .05), cores = (s) => [...s.matchAll(/rgba?\((\d+), (\d+), (\d+)/g)].map((m) => m.slice(1, 4).map(Number));
test("faixa de céu: contraste, ícone novo, botões e largura", { skip: chromium ? false : "playwright não instalado" }, async () => {
  for (const tema of ["light", "dark"]) for (const w of [1280, 1010, 390, 320]) {
    const c = await b.newContext({ viewport: { width: w, height: 900 } }); await c.addInitScript((t) => { try { localStorage.setItem("ns_theme", t); localStorage.setItem("ns_convidado", "1"); } catch (e) { /* */ } }, tema);
    await c.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
    await c.route("**/api/**", (r) => new URL(r.request().url()).pathname === "/api/eu" ? r.fulfill({ contentType: "application/json", body: JSON.stringify({ usuario: { id: 1, apelido: "ana", cadastro_completo: true }, papel: "moderador", csrf: "x" }) }) : r.fulfill({ status: 404, contentType: "application/json", body: "{}" }));
    const p = await c.newPage(), er = []; p.on("pageerror", (e) => er.push(e.message)); await p.goto(base + "/index.html"); await p.waitForSelector('html[data-papel~="moderador"]', { state: "attached" });
    const r = await p.$$eval(".pn-ceu>.sec-title", (l) => l.map((s) => { const g = getComputedStyle, a = s.querySelector("a"), t = s.querySelector("span"), i = s.querySelector(".ico"), R = (e) => e.getBoundingClientRect(); return { faixa: g(s).backgroundImage, cor: g(t).color, tam: parseFloat(g(t).fontSize), bt: g(a).backgroundImage, btc: g(a).color, ic: g(i).color, icf: g(i).backgroundColor, h: R(s).height, bh: R(a).height, folga: R(a).left - R(t).right, dentro: R(a).right <= R(s).right, txt: a.textContent, svg: i.innerHTML }; }));
    assert.strictEqual(r.length, 2); assert.deepStrictEqual(r.map((x) => x.txt), ["Ver fila", "Ver ranking"]); assert.match(r[0].svg, /M12 10\.8v5\.4/, "nuvem com +");
    for (const x of r) { for (const f of cores(x.faixa)) assert.ok(raz(cores(x.cor)[0], f) >= 4.5, `${tema} título ${x.cor} em ${f}`); for (const f of cores(x.bt)) assert.ok(raz(cores(x.btc)[0], f) >= 4.5, `${tema} botão ${x.btc} em ${f}`); assert.ok(raz(cores(x.ic)[0], cores(x.icf)[0]) >= 3); assert.ok(x.tam >= 15 && x.folga >= 4 && x.dentro && x.h <= 72, JSON.stringify(x)); if (w <= 760) assert.ok(x.bh >= 44); }
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); assert.deepStrictEqual(er, []); await c.close();
  }
});
