// Aparelho fraco: os raios da página inicial param quando a fluidez é ruim (e só nele); e o menu do topo já tem o lugar guardado ao abrir a página.
const test = require("node:test"), assert = require("node:assert"), http = require("node:http"), fs = require("node:fs"), path = require("node:path");
let chromium = null; try { ({ chromium } = require("playwright")); } catch { /* sem Playwright os testes são pulados */ }
const RAIZ = path.join(__dirname, ".."), MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const opts = { skip: chromium ? false : "Playwright não instalado" };
let nav, srv, base;
test.before(async () => {
  if (!chromium) return;
  srv = http.createServer((q, r) => {
    const a = path.join(RAIZ, decodeURIComponent(new URL(q.url, "http://x").pathname));
    if (!a.startsWith(RAIZ) || !fs.existsSync(a) || fs.statSync(a).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { "content-type": MIME[path.extname(a)] || "application/octet-stream" }); setTimeout(() => fs.createReadStream(a).pipe(r), q.url.includes("/common.js") ? 200 : 0);
  });
  await new Promise((ok) => srv.listen(0, "127.0.0.1", ok)); base = `http://127.0.0.1:${srv.address().port}`; nav = await chromium.launch();
});
test.after(async () => { await nav?.close(); srv?.close(); });
async function abrir(url, { quadro, w = 1280, antes, calmo } = {}) {
  const ctx = await nav.newContext({ viewport: { width: w, height: 900 }, reducedMotion: calmo ? "reduce" : "no-preference" });
  await ctx.addInitScript((ms) => { // relógio de quadros de mentira: o aparelho "faz" um quadro a cada ms
    localStorage.setItem("ns_convidado", "1"); if (!ms) return; let t = 1000; window.requestAnimationFrame = (f) => setTimeout(() => f(t += ms), 1);
  }, quadro);
  if (antes) await ctx.addInitScript(antes);
  await ctx.route("**/api/**", (r) => r.fulfill({ status: 404, contentType: "application/json", body: "{}" })); await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  const page = await ctx.newPage(); await page.goto(base + url); return { ctx, page };
}
const raios = (page) => page.evaluate(() => ({ leve: document.documentElement.classList.contains("leve"), estado: getComputedStyle(document.querySelector(".rays")).animationPlayState }));

test("aparelho fraco: os raios param e na volta já abre assim; depois de 7 dias mede de novo", opts, async () => {
  const { ctx, page } = await abrir("/index.html", { quadro: 34 });
  assert.deepStrictEqual(await raios(page), { leve: false, estado: "running" }, "antes de medir, giram");
  await page.waitForSelector("html.leve", { timeout: 15000, state: "attached" }); assert.deepStrictEqual(await raios(page), { leve: true, estado: "paused" });
  await page.reload(); await page.waitForSelector(".hd"); assert.strictEqual((await raios(page)).leve, true, "lembra");
  await page.evaluate(() => localStorage.setItem("ns_leve", Date.now() - 8 * 864e5)); await page.reload(); await page.waitForSelector(".hd"); assert.strictEqual((await raios(page)).leve, false, "venceu: mede de novo");
  await ctx.close();
});
test("aparelho bom: os raios continuam girando", opts, async () => {
  const { ctx, page } = await abrir("/index.html", { quadro: 16.7 }); await page.waitForTimeout(8000);
  assert.deepStrictEqual(await raios(page), { leve: false, estado: "running" }); assert.strictEqual(await page.evaluate(() => localStorage.getItem("ns_leve")), null); await ctx.close();
});
for (const w of [1280, 390]) test(`menu do topo ${w}px: o lugar já está guardado, a página não desce quando ele chega`, opts, async () => {
  for (const p of ["linha-do-tempo", "memepedia", "sobre"]) {
    const { ctx, page } = await abrir(`/${p}.html`, { w, antes: () => { document.addEventListener("DOMContentLoaded", () => {}); new MutationObserver((l, o) => { const m = document.querySelector("main"); if (m && window.__y === undefined && m.getBoundingClientRect().height) window.__y = m.getBoundingClientRect().top; if (document.querySelector(".hd")) o.disconnect(); }).observe(document, { childList: true, subtree: true }); } });
    await page.waitForSelector(".hd"); const r = await page.evaluate(() => ({ antes: window.__y, depois: document.querySelector("main").getBoundingClientRect().top, resto: document.documentElement.classList.contains("sem-menu"), pad: getComputedStyle(document.body).paddingTop }));
    assert.ok(Math.abs(r.antes - r.depois) < 1.5, `${p}: ${r.antes} -> ${r.depois}`); assert.strictEqual(r.resto, false); assert.strictEqual(r.pad, "0px"); await ctx.close();
  }
});
test("menos movimento: o lugar do menu sai na hora e os raios nascem atrás do logo", opts, async () => {
  for (const url of ["/index.html", "/index.html?ala=lgbt"]) {
    const { ctx, page } = await abrir(url, { calmo: true }); await page.waitForTimeout(1200);
    const r = await page.evaluate(() => { const b = document.querySelector(".hero .sun img").getBoundingClientRect(); return { quer: b.top + b.height * 0.42 + scrollY, top: parseFloat(document.querySelector(".rays").style.top) }; });
    assert.ok(Math.abs(r.quer - r.top) < 2, `${url}: raios em ${r.top}, logo em ${r.quer}`); await ctx.close();
  }
});
test("celular: sem nuvens soltas; raios, nuvens de trás e lava parados; no computador continuam andando", opts, async () => {
  for (const [w, parado] of [[390, true], [1280, false]]) {
    const { ctx, page } = await abrir("/index.html", { w }); await page.waitForSelector(".ceu .cm.frente", { state: "attached" });
    const r = await page.evaluate(() => { const n = (s, p) => getComputedStyle(document.querySelector(s), p).animationName; return { rays: n(".rays"), soltas: getComputedStyle(document.querySelector(".cm.soltas")).display, longe: n(".cm.longe"), lava: n(".limiar .rochas.e", "::after"), camada: getComputedStyle(document.querySelector(".rays")).willChange, perto: n(".cm.perto"), frente: n(".cm.frente") }; });
    assert.deepStrictEqual(r, { rays: parado ? "none" : "raysSpin", soltas: parado ? "none" : "block", longe: parado ? "none" : "ceuAnda", lava: parado ? "none" : "ceuLava", camada: parado ? "auto" : "transform", perto: "ceuAnda", frente: "ceuAnda" }, `${w}px`);
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await page.waitForSelector(".ft-inferno.perto:not(.fora)", { state: "attached" });
    await page.waitForFunction(() => document.querySelector(".ceu").classList.contains("fora"));
    const f = await page.evaluate(() => { const c = getComputedStyle(document.querySelector(".ft-inferno .fogo")); return [/fogo-celular\.webp/.test(c.backgroundImage), (c.maskImage || c.webkitMaskImage) === "none", getComputedStyle(document.querySelector(".cm.frente")).visibility === "hidden"]; });
    assert.deepStrictEqual(f, [parado, parado, parado]); await ctx.close();
  }
});
