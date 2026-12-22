// Os players usam nomes de brincadeira no lugar do nome real das redes: confere o nome no topo de cada um e se cabe na tela.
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
const opts = { skip: chromium ? false : "playwright não instalado", timeout: 180000 };
let srv, browser, base;
test.before(async () => { if (!chromium) return; srv = await servidor(); base = `http://127.0.0.1:${srv.address().port}`; browser = await chromium.launch(); });
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });


const VIDEOS = [[2003, ".xtb", "Reprodutor de Mídia Perdida"], [2006, ".ylt", "NãoTube"], [2008, ".ylt", "NãoTube"], [2011, ".ylt", "NãoTube"], [2015, ".ylt", "NãoTube"], [2020, ".ylt", "NãoTube"]];
const CURTOS = [["zap", "WhatSalvo"], ["musically", "musicalvo.ly"], ["stories", "Nãostagram"], ["kwai", "kwase"], ["reels", "Réus"], ["shorts", "SemShorts"]];
const FOTOS = [["fotolog", "nãotolog"], ["flogao", "flognão"], ["orkut", "nãorkut"], ["flickr", "flicou"], ["weheartit", "we lost it"], ["ig15", "Nãostagram"], ["ig", "Nãostagram"]];

for (const largura of [1280, 390]) test(`nomes dos players no topo, em ${largura}px`, opts, async () => {
  const ctx = await browser.newContext({ viewport: { width: largura, height: 850 }, isMobile: largura < 700, hasTouch: largura < 700 });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (r) => r.fulfill({ status: 404, contentType: "application/json", body: "{}" }));
  const page = await ctx.newPage(); const erros = []; page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + "/index.html");
  await page.waitForFunction(() => typeof openViewer === "function" && typeof ALL !== "undefined" && ALL.length > 0);
  const casos = [...VIDEOS.map(([y, sel, nome]) => ({ tipo: "video", y, sel, nome })),
    ...CURTOS.map(([k, nome]) => ({ tipo: "curto", k, sel: ".tkt", nome })), ...FOTOS.map(([k, nome]) => ({ tipo: "foto", k, sel: ".pg header > b", nome }))];
  for (const c of casos) {
    const r = await page.evaluate(({ tipo, y, k, sel }) => {
      if (tipo === "curto") window.appCurto = () => k;
      if (tipo === "foto") window.redeFoto = () => k;
      const base = ALL.find((x) => (tipo === "foto" ? x.tipo === "foto" : x.yt && !x.rede) && !x.cuidado);
      const m = { ...base, y: y || base.y, vert: tipo === "curto", vertFixo: tipo === "curto" };
      openViewer(m);
      const el = document.querySelector(".vw-win " + sel), q = el.getBoundingClientRect();
      // o que vem depois do nome no topo (botões de som, alerta e fechar) não pode ficar por cima dele
      const bt = tipo === "video" ? [] : [...document.querySelectorAll(".vw-win header .lk button, .vw-win header .vx")].map((b) => b.getBoundingClientRect()).filter((b) => b.width);
      const alvo = [...el.querySelectorAll("b,.tkz")].concat(tipo === "foto" ? [el] : []).map((x) => x.getBoundingClientRect());
      return { txt: el.textContent.replace(/\s+/g, " ").trim(), dir: q.right, esq: q.left, sobre: alvo.some((a) => bt.some((b) => a.right > b.left + 1 && a.left < b.right - 1 && a.bottom > b.top + 1 && a.top < b.bottom - 1)) };
    }, c);
    if (process.env.FOTOS_PLAYERS) { await page.waitForTimeout(300); await page.screenshot({ path: `${process.env.FOTOS_PLAYERS}/${largura}-${c.tipo}-${c.k || c.y}.png`, clip: { x: 0, y: 0, width: largura, height: largura > 700 ? 420 : 300 } }); }
    assert.ok(r.txt.includes(c.nome), `${c.k || c.y}: esperava "${c.nome}", veio "${r.txt}"`);
    assert.ok(r.esq >= 0 && r.dir <= largura + 1 && !r.sobre, `${c.k || c.y}: o nome cabe na tela (${JSON.stringify(r)})`);
  }
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});
