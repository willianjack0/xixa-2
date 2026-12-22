// Excluir comentário no visualizador de fotos: o botão só aparece com pode_apagar (o servidor decide: autor, moderação
// ou admin), confirma com 2 cliques (sem confirm() do navegador), chama DELETE com X-CSRF e tira o comentário da lista.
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

const PAT = { id: "banda_larga", nome: "Banda larga", xp_minimo: 150, cor: "#2fbf5b" };
const ITENS = () => [
  { id: 11, autor: "Bia", texto: "comentário da Bia", em: "2026-12-01T10:00:00Z", pode_apagar: true },
  { id: 12, autor: "Caio", texto: "comentário do Caio", em: "2026-12-02T10:00:00Z", pode_apagar: false }];

async function abrir({ rede = "orkut", largura = 1280, tema = "light", delStatus = 200 } = {}) {
  const st = { del: [] };
  const ctx = await browser.newContext({ viewport: { width: largura, height: 900 }, isMobile: largura < 700, hasTouch: largura < 700 });
  await ctx.addInitScript((t) => { try { localStorage.setItem("ns_theme", t); } catch (e) { /* */ } }, tema);
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", async (route) => {
    const req = route.request(), p = new URL(req.url()).pathname, m = req.method();
    const j = (s, o) => route.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) });
    if (p === "/api/eu") return j(200, { usuario: { id: 1, apelido: "Bia", cadastro_completo: true }, patente: PAT, moedas: 1, xp: 200, csrf: "tok-csrf" });
    if (p === "/api/carteira") return j(200, { usuario: { id: 1, apelido: "Bia" }, moedas: 1, xp: 200, patente: PAT, pacotes: [], cartas: {} });
    if (p === "/api/comentarios" && m === "GET") return j(200, { itens: ITENS() });
    if (/^\/api\/comentarios\/\d+$/.test(p) && m === "DELETE") { st.del.push({ id: p.split("/").pop(), csrf: req.headers()["x-csrf"] });
      return delStatus === 200 ? j(200, { ok: true }) : j(delStatus, { erro: "só quem escreveu, a moderação ou um admin exclui este comentário" }); }
    return j(404, {});
  });
  const page = await ctx.newPage(); const erros = []; page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + "/index.html");
  await page.waitForFunction(() => typeof ECO !== "undefined" && ECO.pronto === true, null, { timeout: 15000 });
  // abre o primeiro meme de foto, com a rede pedida (a rede normalmente é sorteada pelo ano)
  const ok = await page.evaluate(async (rede) => {
    window.redeFoto = () => rede;
    const m = ALL.find((x) => x.tipo === "foto"); if (!m) return false;
    openM(m.id); for (let i = 0; i < 40 && !document.querySelector("[data-cmts] .cf"); i++) await new Promise((r) => setTimeout(r, 50));
    return !!document.querySelector("[data-cmts] .cf") && document.querySelector("[data-cmts]").closest("." + (rede === "ig15" ? "ig" : rede)) !== null;
  }, rede);
  assert.ok(ok, "achou meme de foto com comentários (" + rede + ")");
  await page.waitForFunction(() => document.querySelectorAll("[data-cmts] .ci").length === 2);
  return { ctx, page, st, erros };
}

test("excluir comentário: botão só com pode_apagar, 2 cliques confirmam, DELETE com X-CSRF e some da lista", opts, async () => {
  const { ctx, page, st, erros } = await abrir();
  assert.strictEqual(await page.$$eval("[data-cmts] .cx", (b) => b.length), 1, "só o comentário com pode_apagar tem botão");
  assert.match(await page.getAttribute("[data-cmts] .cx", "aria-label"), /Excluir o comentário de Bia/);
  await page.click("[data-cmts] .cx");
  assert.strictEqual(await page.textContent("[data-cmts] .cx"), "confirmar?");
  assert.strictEqual(st.del.length, 0, "1º clique só arma");
  await page.click("[data-cmts] .cx");
  await page.waitForFunction(() => document.querySelectorAll("[data-cmts] .ci").length === 1);
  assert.deepStrictEqual(st.del, [{ id: "11", csrf: "tok-csrf" }]);
  assert.match(await page.textContent("[data-cmts] .cl"), /comentário do Caio/);
  assert.match(await page.textContent("#toast"), /Comentário excluído/);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("excluir comentário: o 1º clique desarma sozinho em 4 s; erro do servidor mantém o comentário e avisa", opts, async () => {
  const { ctx, page, st } = await abrir({ delStatus: 403 });
  await page.click("[data-cmts] .cx");
  await page.waitForFunction(() => document.querySelector("[data-cmts] .cx").textContent === "excluir", null, { timeout: 6000 });
  await page.click("[data-cmts] .cx"); await page.click("[data-cmts] .cx");
  await page.waitForFunction(() => /a moderação ou um admin/.test(document.getElementById("toast")?.textContent || ""));
  assert.strictEqual(st.del.length, 1);
  assert.strictEqual(await page.$$eval("[data-cmts] .ci", (n) => n.length), 2);
  assert.strictEqual(await page.$eval("[data-cmts] .cx", (b) => b.disabled), false);
  await ctx.close();
});

for (const rede of ["orkut", "fotolog", "flogao", "flickr", "weheartit", "tumblr", "ig15", "pinterest"]) {
  for (const tema of ["light", "dark"]) {
    test(`excluir comentário ${rede} ${tema} 360px: alvo >= 44px, linha não estica, sem rolagem lateral`, opts, async () => {
      const { ctx, page, erros } = await abrir({ rede, largura: 360, tema });
      const m = await page.$eval("[data-cmts] .cx", (b) => { const r = b.getBoundingClientRect(), ci = b.closest(".ci").getBoundingClientRect(), ct = b.closest(".ci").querySelector(".cmt-t").getBoundingClientRect(), cs = getComputedStyle(b);
        return { w: r.width, h: r.height, fs: parseFloat(cs.fontSize), ci: ci.height, ct: ct.height, vis: cs.visibility !== "hidden" && cs.display !== "none" && parseFloat(cs.opacity) > 0 }; });
      if (process.env.SHOT) await (await page.$("[data-cmts]")).screenshot({ path: path.join(process.env.SHOT, `cx-${rede}-${tema}.png`) });
      m.cw = await page.$eval("[data-cmts] .ci .cmt-t", (e) => e.getBoundingClientRect().width); m.box = await page.$eval("[data-cmts]", (e) => e.getBoundingClientRect().width);
      assert.ok(m.w >= 44 && m.h >= 44, JSON.stringify(m));
      assert.ok(m.fs >= 12 && m.vis, JSON.stringify(m));
      // contraste do "excluir" (ou da lixeira) e do "confirmar?" com o que está atrás, medido pelos pixels: o fundo é a cor mais comum
      const contraste = async (nome) => {
        const b = await page.$("[data-cmts] .cx"); await page.mouse.move(0, 0);
        const img = (await b.screenshot({ path: process.env.SHOT ? path.join(process.env.SHOT, `bt-${rede}-${tema}-${nome}.png`) : undefined })).toString("base64");
        return page.evaluate(async ([img, armado]) => {
          const e = document.querySelector("[data-cmts] .cx"), i = new Image(); i.src = "data:image/png;base64," + img; await i.decode();
          const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const x = c.getContext("2d"); x.drawImage(i, 0, 0);
          const y = armado ? Math.round(i.height * .3) : 0, h = armado ? Math.round(i.height * .4) : i.height, d = x.getImageData(0, y, i.width, h).data, n = {};
          for (let k = 0; k < d.length; k += 4) { const q = [d[k], d[k + 1], d[k + 2]].join(); n[q] = (n[q] || 0) + 1; }
          const fundo = Object.entries(n).sort((a, b) => b[1] - a[1])[0][0].split(",").map(Number), texto = getComputedStyle(e).color.match(/[\d.]+/g).slice(0, 3).map(Number);
          const L = (v) => { v = v.map((z) => { z /= 255; return z <= .03928 ? z / 12.92 : ((z + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
          const [p, q] = [L(fundo), L(texto)].sort((a, b) => b - a); return (p + .05) / (q + .05);
        }, [img, nome === "armado"]);
      };
      assert.ok(await contraste("normal") >= 4.5, "contraste do excluir " + await contraste("normal"));
      const cores = await page.$eval("[data-cmts] .ci", (ci) => [getComputedStyle(ci).color, getComputedStyle(ci.querySelector(".cmt-t")).color]);
      assert.strictEqual(cores[1], cores[0], "o texto do comentário herda a cor da rede: " + cores);
      // a linha com botão tem a mesma folga (padding do tema) que a linha sem botão: o alvo não estica a linha
      const folga = await page.$$eval("[data-cmts] .ci", (l) => l.map((ci) => ci.getBoundingClientRect().height - ci.querySelector(".cmt-t").getBoundingClientRect().height));
      assert.ok(Math.abs(folga[0] - folga[1]) <= 2, "folga " + JSON.stringify(folga) + " " + JSON.stringify(m));
      assert.strictEqual(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "rolagem horizontal");
      await page.click("[data-cmts] .cx");
      const cc = await contraste("armado"); assert.ok(cc >= 4.5, "contraste do confirmar " + cc);
      const ar = await page.$eval("[data-cmts] .cx", (b) => { const r = b.getBoundingClientRect(); return { w: r.width, h: r.height, cabe: b.scrollWidth <= b.clientWidth + 1 }; });
      assert.ok(ar.w >= 44 && ar.h >= 44 && ar.cabe, "confirmar inteiro no botão " + JSON.stringify(ar));
      const corte = await page.$eval("[data-cmts] .cx", (b) => { const l = b.closest(".cl"), a = l.getBoundingClientRect(), r = b.getBoundingClientRect(); return { cima: r.top + 11 - a.top, lado: l.scrollLeft, sobra: l.scrollWidth - l.clientWidth }; });
      assert.ok(corte.cima >= 0 && corte.lado === 0 && corte.sobra <= 0, "pílula inteira e lista sem rolar para o lado " + JSON.stringify(corte));
      if (process.env.SHOT) await (await page.$("[data-cmts]")).screenshot({ path: path.join(process.env.SHOT, `cz-${rede}-${tema}.png`) });
      assert.strictEqual(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "rolagem horizontal ao confirmar");
      assert.deepStrictEqual(erros, []);
      await ctx.close();
    });
  }
}
