// Patentes: a lista do site é igual à do servidor, cada uma tem emblema próprio, e quem modera por XP só vê a aba Moderação.
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
let chromium = null;
try { ({ chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright")); } catch { /* sem playwright */ }
const RAIZ = path.join(__dirname, ".."), ler = (f) => fs.readFileSync(path.join(RAIZ, f), "utf8");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml" };
const opts = { skip: chromium ? false : "playwright não instalado", timeout: 120000 };
const RANKS = new Function("return " + /const RANKS=(\[[\s\S]*?\n\]);/.exec(ler("common.js"))[1])();

test("lista: 14 patentes em ordem, Moderador em 2.500, Lenda por último, igual no servidor e no README", async () => {
  assert.equal(RANKS.length, 14); assert.equal(RANKS.find((k) => k.id === "moderador").xp, 2500); assert.equal(RANKS.at(-1).id, "lenda");
  RANKS.reduce((a, k) => { assert.ok(k.xp > a, k.id); return k.xp; }, -1);
  const seed = ler("api/seed/acervo.js"), leia = ler("README.md");
  for (const k of RANKS) {
    assert.ok(seed.includes(k.id) && seed.includes(k.name) && seed.includes(k.color), "servidor: " + k.id);
    assert.ok(leia.includes(`| ${k.name} | ${k.xp.toLocaleString("pt-BR")} |`), "README: " + k.name);
  }
});
test("toda página com common.js carrega os emblemas", () => {
  for (const f of fs.readdirSync(RAIZ).filter((x) => x.endsWith(".html"))) if (/src="\/?common\.js/.test(ler(f))) assert.match(ler(f), /src="\/?patentes\.js\?v=/, f);
});

let srv, browser, base;
test.before(async () => {
  if (!chromium) return;
  srv = await new Promise((ok) => { const s = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname); if (p.endsWith("/")) p += "index.html";
    const arq = path.join(RAIZ, p);
    if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": MIME[path.extname(arq)] || "application/octet-stream" }); fs.createReadStream(arq).pipe(res);
  }).listen(0, "127.0.0.1", () => ok(s)); });
  base = `http://127.0.0.1:${srv.address().port}`; browser = await chromium.launch();
});
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });

const EU = { usuario: { id: 1, apelido: "Ana", avatar_gato: { fur: 1, pat: 0, eye: 2, acc: 3, clo: 0, bg: 4 }, cadastro_completo: true }, patente: { id: "moderador", nome: "Moderador", cor: "#a855f7", xp_minimo: 2500 },
  proxima_patente: { id: "dono", nome: "Dono de comunidade", xp_minimo: 4000, faltam: 1400 }, moderacao: { tipo: "patente", desempata: false }, papel: "usuario", csrf: "t", moedas: 5, xp: 2600 };
async function abrir(url, { largura = 1280, tema = "light", eu = EU } = {}) {
  const ctx = await browser.newContext({ viewport: { width: largura, height: 900 } }), chamadas = [], erros = [];
  await ctx.addInitScript((t) => { try { localStorage.setItem("ns_theme", t); } catch (e) { /* */ } }, tema);
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (route) => {
    const q = route.request(), p = new URL(q.url()).pathname, j = (b, st = 200) => route.fulfill({ status: st, contentType: "application/json", body: JSON.stringify(b) });
    chamadas.push(q.method() + " " + p + " " + (q.postData() || ""));
    if (p === "/api/eu") return j(eu);
    if (p === "/api/carteira") return j({ moedas: 5, xp: eu.xp, patente: eu.patente, proxima_patente: eu.proxima_patente, pacotes: [] });
    if (p === "/api/mod/memepedia/pendentes") return j({ itens: [{ id: 9, meme_id: "nyan", titulo: "Nyan Cat", ano: 2011, campo: "origem", texto: "Texto novo", fonte: "javascript:alert(1)", autor: "Bia", criado_em: "2026-12-20T10:00:00Z", texto_atual: "Texto velho" }] });
    if (p.endsWith("/decidir")) return j({ ok: true });
    if (p.startsWith("/api/mod/") || p === "/api/envios/meus") return j({ itens: [] });
    return j({ itens: [], items: [] });
  });
  const pg = await ctx.newPage(); pg.on("pageerror", (e) => erros.push(e.message));
  await pg.goto(base + url); return { ctx, pg, chamadas, erros };
}

test("emblemas: um desenho diferente por patente; desconhecida não quebra", opts, async () => {
  const { ctx, pg, erros } = await abrir("/sobre.html");
  const l = await pg.evaluate(() => RANKS.map((k) => { const t = document.createElement("div"); t.innerHTML = emblemaPatente(k.name); return t.querySelector("svg>g:last-child").innerHTML; }));
  assert.equal(new Set(l).size, 14); assert.equal(await pg.evaluate(() => emblemaPatente("nada")), ""); assert.deepEqual(erros, []); await ctx.close();
});
test("Seu progresso: 14 emblemas, 5 conquistados, 8 com cadeado, sem rolagem lateral", opts, async () => {
  for (const [largura, tema] of [[360, "dark"], [1280, "light"]]) {
    const { ctx, pg } = await abrir("/sobre.html", { largura, tema });
    await pg.waitForFunction(() => window.ECO === undefined ? ECO.pronto : true); await pg.waitForTimeout(900); await pg.evaluate(() => openTestPanel());
    assert.equal(await pg.locator(".tp-rk .ptn").count(), 14); assert.equal(await pg.locator(".tp-rk.feita").count(), 5); assert.equal(await pg.locator(".tp-rk.falta").count(), 8);
    assert.ok(await pg.evaluate(() => { const e = document.querySelector(".tp-bd"); return e.scrollWidth <= e.clientWidth + 1; })); await ctx.close();
  }
});
test("site: patente Moderador vê a Moderação no menu; Só add com scrap não vê", opts, async () => {
  let { ctx, pg } = await abrir("/sobre.html"); await pg.waitForTimeout(900);
  assert.equal(await pg.evaluate(() => nsEhModerador()), true); await ctx.close();
  ({ ctx, pg } = await abrir("/sobre.html", { eu: { ...EU, moderacao: null } })); await pg.waitForTimeout(900);
  assert.equal(await pg.evaluate(() => nsEhModerador()), false); await ctx.close();
});
test("painel por patente: só a aba Moderação, sem artes nem remoções; decide edição da Memepédia; fonte perigosa não vira link", opts, async () => {
  for (const largura of [360, 1280]) {
    const { ctx, pg, chamadas, erros } = await abrir("/seppzone/#usuarios", { largura });
    await pg.waitForSelector(".mod-edicao");
    assert.deepEqual(await pg.$$eval("[role=tab]", (n) => n.map((x) => x.textContent.trim())), ["Moderação"]);
    const tit = await pg.$$eval(".mod-sec>h2", (n) => n.map((x) => x.firstChild.textContent)); assert.deepEqual(tit, ["Fila de envios", "Edições da Memepédia", "Recusados", "Seus envios"]);
    assert.equal(await pg.locator('.mod-edicao a[href^="javascript"]').count(), 0);
    assert.ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "rolagem lateral em " + largura);
    await pg.click(".mod-edicao .b.ok"); await pg.waitForFunction(() => !document.querySelector(".mod-edicao"));
    assert.ok(chamadas.includes('POST /api/mod/memepedia/edicoes/9/decidir {"status":"aprovado"}'));
    assert.ok(!chamadas.some((c) => /remocoes|arte\/envios|\/api\/admin\//.test(c)), "não pede nada do modo admin"); assert.deepEqual(erros, []); await ctx.close();
  }
});
test("painel: sem papel e sem patente continua barrado", opts, async () => {
  const { ctx, pg } = await abrir("/seppzone/", { eu: { ...EU, moderacao: null } });
  await pg.waitForSelector("text=Acesso negado"); assert.equal(await pg.locator("[role=tab]").count(), 0); await ctx.close();
});
test("aviso de patente: explica a moderação por XP", opts, async () => {
  const { ctx, pg } = await abrir("/sobre.html", { eu: { ...EU, aviso_cargo: "patente" } });
  await pg.waitForSelector("#cargoPop.open"); assert.match(await pg.textContent("#cargoPop"), /ajuda a moderar.*patente menor/s); assert.equal(await pg.getAttribute(".cg-ir", "href"), "/seppzone/#moderacao"); await ctx.close();
});
