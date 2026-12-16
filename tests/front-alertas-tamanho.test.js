// Alertas de época: em qualquer player, tamanho de tela e estilo, o aviso fica pequeno e dentro da tela.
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


// no celular os players até 2004 (selo da lan house) davam top + bottom ao aviso e ele cobria a tela inteira
test("alertas de época: aviso pequeno e dentro da tela em todos os players (celular, tablet e PC)", opts, async () => {
  for (const [w, h, cel] of [[390, 844, true], [768, 1024, true], [1280, 900, false]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: cel, hasTouch: cel });
    await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
    await ctx.route("**/api/**", (r) => r.fulfill({ status: 404, contentType: "application/json", body: "{}" }));
    const page = await ctx.newPage(); const erros = []; page.on("pageerror", (e) => erros.push(e.message));
    await page.goto(base + "/index.html"); await page.waitForFunction(() => typeof openViewer === "function" && typeof ALERTAS !== "undefined");
    const ruins = await page.evaluate(() => {
      const anos = {}; for (const m of MEMES) { const k = (m.tipo === "foto" ? "f" : "v") + Math.min(2006, Math.max(2002, m.y)) + (m.y > 2006 ? "+" + Math.floor(m.y / 4) : ""); if (!anos[k]) anos[k] = m; }
      const out = [];
      for (const m of Object.values(anos)) {
        closeViewer(); openViewer(m); const el = document.querySelector(".vw");
        for (const a of ALERTAS) {
          document.querySelectorAll(".etoast").forEach((e) => e.remove());
          mostrarAlerta(el, m, a);
          const t = [...document.querySelectorAll(".etoast")].pop(); if (!t) continue; t.style.animation = "none";
          const q = t.getBoundingClientRect();
          if (q.height > 220 || q.top < -1 || q.bottom > innerHeight + 1 || q.left < -1 || q.right > innerWidth + 1) out.push([m.id, a.id, Math.round(q.top), Math.round(q.height)]);
        }
      }
      closeViewer(); return out;
    });
    assert.deepStrictEqual(ruins, [], `${w}px: avisos esticados ou fora da tela`);
    assert.deepStrictEqual(erros, [], `${w}px`);
    await ctx.close();
  }
});
