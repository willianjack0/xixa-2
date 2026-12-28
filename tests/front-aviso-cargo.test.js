// Pop-up "Agora você é moderador(a)/admin!": abre sozinho quando o papel é novo (aviso_cargo do /api/eu) e pelo link #cargo da notificação.
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
let chromium = null;
try { ({ chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright")); } catch { /* sem playwright */ }
const RAIZ = path.join(__dirname, "..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json" };
// igual ao nginx: /meme/<id> serve o meme.html
const servidor = () => new Promise((ok) => {
  const s = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (/^\/meme\/[A-Za-z0-9_-]{1,100}\/?$/.test(p)) p = "/meme.html";
    const arq = path.join(RAIZ, p);
    if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": MIME[path.extname(arq)] || "application/octet-stream" });
    fs.createReadStream(arq).pipe(res);
  }).listen(0, "127.0.0.1", () => ok(s));
});
const opts = { skip: chromium ? false : "playwright não instalado", timeout: 120000 };
let srv, browser, base;
test.before(async () => { if (!chromium) return; srv = await servidor(); base = `http://127.0.0.1:${srv.address().port}`; browser = await chromium.launch(); });
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });

const GATO = { fur: 1, pat: 0, eye: 2, acc: 3, clo: 0, bg: 4 };
async function pagina({ papel, aviso, mudou = false, hash = "", largura = 1280, tema }) {
  const ctx = await browser.newContext({ viewport: { width: largura, height: 900 }, colorScheme: tema || "light" });
  const chamadas = [];
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (route) => {
    const req = route.request(), p = new URL(req.url()).pathname, j = (st, b) => route.fulfill({ status: st, contentType: "application/json", body: JSON.stringify(b) });
    chamadas.push([req.method(), p, req.postData()]);
    if (p === "/api/eu") return j(200, { usuario: { id: 1, apelido: "Subversivo", avatar_gato: GATO, cadastro_completo: true }, patente: { id: "x", nome: "Lenda", cor: "#c80" }, papel, aviso_cargo: aviso, aviso_cargo_mudou: mudou, moedas: 1, xp: 1, csrf: "t" });
    if (p === "/api/notificacoes") return j(200, { nao_lidas: 1, itens: [{ id: "5", tipo: "cargo", texto: "Agora você é moderador(a)! Veja onde fica a Moderação.", link: "/#cargo", criada_em: new Date().toISOString(), lida: false }] });
    if (p === "/api/eu/cargo-visto" || p === "/api/notificacoes/lidas") return j(200, { ok: true });
    return j(404, {});
  });
  const pg = await ctx.newPage();
  await pg.goto(base + "/index.html" + hash);
  return { ctx, pg, chamadas };
}

test("papel novo: abre sozinho, explica o caminho certo e grava que viu ao fechar", opts, async () => {
  const { ctx, pg, chamadas } = await pagina({ papel: "moderador", aviso: "moderador" });
  await pg.waitForSelector("#cargoPop.open .cg-box", { timeout: 8000 });
  assert.match(await pg.textContent("#cgT"), /moderador\(a\)/);
  assert.match(await pg.textContent(".cg-alvo"), /Moderação/);
  assert.equal(await pg.getAttribute(".cg-ir", "href"), "/seppzone/#moderacao");
  assert.equal(await pg.evaluate(() => document.activeElement.classList.contains("cg-ir")), true);
  await pg.waitForTimeout(400);
  await pg.keyboard.press("Escape");
  await pg.waitForFunction(() => !document.querySelector("#cargoPop.open"));
  await pg.waitForTimeout(300);
  assert.ok(chamadas.some(([m, p]) => m === "POST" && p === "/api/eu/cargo-visto"));
  assert.ok(chamadas.some(([m, p, b]) => m === "POST" && p === "/api/notificacoes/lidas" && /"5"/.test(b || "")));
  await ctx.close();
});

test("admin: textos e botão da Área Admin; sem aviso pendente não abre sozinho", opts, async () => {
  let { ctx, pg } = await pagina({ papel: "admin", aviso: null });
  await pg.waitForSelector(".sg-acct", { timeout: 8000 }); await pg.waitForTimeout(1300);
  assert.equal(!!(await pg.$("#cargoPop.open")), false);
  await ctx.close();
  ({ ctx, pg } = await pagina({ papel: "admin", aviso: null, hash: "#cargo", tema: "dark" }));
  await pg.waitForSelector("#cargoPop.open .cg-box.cg-admin", { timeout: 8000 });
  assert.match(await pg.textContent("#cgT"), /admin!/);
  assert.equal(await pg.getAttribute(".cg-ir", "href"), "/seppzone/");
  await pg.click(".cg-bts .ghost");
  await pg.waitForFunction(() => !document.querySelector("#cargoPop.open") && location.hash === "");
  await ctx.close();
});

test("usuário comum com #cargo: nada abre; no celular o pop-up cabe na largura", opts, async () => {
  let { ctx, pg } = await pagina({ papel: "usuario", aviso: null, hash: "#cargo" });
  await pg.waitForSelector(".sg-acct", { timeout: 8000 }); await pg.waitForTimeout(800);
  assert.equal(!!(await pg.$("#cargoPop.open")), false);
  await ctx.close();
  ({ ctx, pg } = await pagina({ papel: "moderador", aviso: "moderador", largura: 360 }));
  await pg.waitForSelector("#cargoPop.open .cg-box", { timeout: 8000 });
  const larg = await pg.evaluate(() => ({ box: document.querySelector(".cg-box").getBoundingClientRect().right, doc: document.documentElement.clientWidth }));
  assert.ok(larg.box <= larg.doc, JSON.stringify(larg));
  await ctx.close();
});

test("quem já era da equipe: mesmo pop-up, avisando que a área mudou de lugar", opts, async () => {
  const { ctx, pg, chamadas } = await pagina({ papel: "admin", aviso: "admin", mudou: true });
  await pg.waitForSelector("#cargoPop.open .cg-box.cg-admin", { timeout: 8000 });
  assert.match(await pg.textContent("#cgT"), /Área Admin mudou de lugar/);
  assert.match(await pg.textContent(".cg-k"), /Mudou de lugar/);
  await pg.waitForTimeout(400); await pg.keyboard.press("Escape"); await pg.waitForTimeout(300);
  assert.ok(chamadas.some(([m, p]) => m === "POST" && p === "/api/eu/cargo-visto"));
  await ctx.close();
});

test("tela baixa de notebook: o começo do pop-up e o X ficam ao alcance", opts, async () => {
  for (const altura of [600, 720]) {
    const { ctx, pg } = await pagina({ papel: "moderador", aviso: "moderador" });
    await pg.setViewportSize({ width: 1280, height: altura });
    await pg.waitForSelector("#cargoPop.open .cg-box", { timeout: 8000 });
    await pg.waitForTimeout(400);
    const topo = await pg.evaluate(() => { document.getElementById("cargoPop").scrollTop = 0; return document.querySelector(".cg-x").getBoundingClientRect().top; });
    assert.ok(topo >= 0, `X em ${topo}px com ${altura}px de altura`);
    await pg.click(".cg-x", { timeout: 3000 });
    await pg.waitForFunction(() => !document.querySelector("#cargoPop.open"));
    await ctx.close();
  }
});

test("uma janela automática por dia: o aviso de cargo adia as Boas novas; a visita automática não reclama", opts, async () => {
  const { ctx, pg } = await pagina({ papel: "moderador", aviso: "moderador" });
  await pg.waitForSelector("#cargoPop.open .cg-box", { timeout: 8000 });
  assert.ok(await pg.evaluate(() => NOVV.pop === hojeBR() && JSON.parse(localStorage.getItem(NOV_ESTADO)).pop === hojeBR()));
  await ctx.route("**/api/visita", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
  const avisos = await pg.evaluate(async () => { const v = []; const o = new MutationObserver(() => { if (/indisponível|Calma/.test(document.body.innerText)) v.push(1); }); o.observe(document.body, { childList: true, subtree: true, characterData: true }); await Api.visita({ silencioso: true }).catch(() => {}); await new Promise((r) => setTimeout(r, 400)); return v.length; });
  assert.equal(avisos, 0);
  await ctx.close();
});
