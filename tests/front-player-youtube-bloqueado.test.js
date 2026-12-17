// Vídeo do YouTube que não toca fora do site dele (erro 101/150): o próprio YouTube mostra o aviso no player,
// então o site não põe nenhum texto por cima e deixa o aviso dele clicável. Outros erros (ex.: 100, removido) mantêm o aviso do site.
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
    const arq = path.join(RAIZ, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": MIME[path.extname(arq)] || "application/octet-stream" });
    fs.createReadStream(arq).pipe(res);
  }).listen(0, "127.0.0.1", () => ok(s));
});
const opts = { skip: chromium ? false : "playwright não instalado", timeout: 90000 };
let srv, browser, base;
test.before(async () => { if (!chromium) return; srv = await servidor(); base = `http://127.0.0.1:${srv.address().port}`; browser = await chromium.launch(); });
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });

async function tocarComErro(codigo) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  // o "YouTube" falso responde ao player com o erro pedido, como o de verdade faz
  await ctx.route("https://www.youtube-nocookie.com/**", (r) => r.fulfill({ status: 200, contentType: "text/html",
    body: `<html><body style="background:#222;color:#fff">Vídeo indisponível<script>addEventListener("message",()=>{});setTimeout(()=>parent.postMessage(JSON.stringify({event:"onReady",info:null}),"*"),100);setTimeout(()=>parent.postMessage(JSON.stringify({event:"onError",info:${codigo}}),"*"),300)</script></body></html>` }));
  await ctx.route((u) => u.hostname !== "127.0.0.1" && u.hostname !== "www.youtube-nocookie.com", (r) => r.abort());
  await ctx.route("**/api/**", (r) => r.fulfill({ status: 404, body: "" }));
  await ctx.addInitScript(() => { try { localStorage.setItem("ns_convidado", "1"); } catch (e) { /* */ } });
  const page = await ctx.newPage();
  await page.goto(base + "/memepedia.html");
  await page.waitForFunction(() => typeof openViewer === "function" && typeof MEMES !== "undefined");
  await page.evaluate(() => { const m = MEMES.find((x) => x.yt && x.tipo !== "foto" && !x.vert && parseInt(x.y) >= 2012); m.vertFixo = false; openViewer(m, { related: [] }); }); // de 2012 em diante: sem a animação da discada antes de tocar
  await page.click(".vw .vp-big");
  await page.waitForTimeout(1200);
  const r = await page.evaluate(() => { const s = document.querySelector(".vw .vp-screen"), f = s.querySelector(".vp-yt");
    return { cls: s.className, fim: getComputedStyle(s.querySelector(".vp-end")).display, txt: s.querySelector(".vp-end").textContent, pe: f && getComputedStyle(f).pointerEvents }; });
  await ctx.close();
  return r;
}

test("erro 150 (incorporação desligada / restrição de idade): sem texto do site por cima; o aviso do YouTube fica clicável", opts, async () => {
  const r = await tocarComErro(150);
  assert.match(r.cls, /ytbloq/); assert.doesNotMatch(r.cls, /ytfail|ended/);
  assert.strictEqual(r.fim, "none"); assert.doesNotMatch(r.txt, /não deixa este vídeo tocar/);
  assert.strictEqual(r.pe, "auto");
});

test("erro 100 (removido ou privado): continua o aviso do site com o botão para o YouTube", opts, async () => {
  const r = await tocarComErro(100);
  assert.match(r.cls, /ytfail/); assert.strictEqual(r.fim, "flex");
  assert.match(r.txt, /removido ou ficou privado/); assert.match(r.txt, /Assistir no YouTube/);
});
