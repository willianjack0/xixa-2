// Título em CAIXA ALTA: a regra, a correção (nomes próprios, lugares e siglas ficam) e o aviso com o botão no envio e no painel (titulo-caps.js).
const test = require("node:test"), assert = require("node:assert"), http = require("node:http"), fs = require("node:fs"), path = require("node:path");
let chromium = null; try { ({ chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright")); } catch { /* sem playwright */ }
const RAIZ = path.join(__dirname, ".."), MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const opts = { skip: chromium ? false : "playwright não instalado", timeout: 60000 }; let srv, nav, base;
test.before(async () => { if (!chromium) return; srv = http.createServer((q, r) => { let u = decodeURIComponent(new URL(q.url, "http://x").pathname); if (u.endsWith("/")) u += "index.html"; const a = path.join(RAIZ, u); if (!a.startsWith(RAIZ) || !fs.existsSync(a) || fs.statSync(a).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[path.extname(a)] || "application/octet-stream" }); fs.createReadStream(a).pipe(r); }); await new Promise((ok) => srv.listen(0, "127.0.0.1", ok)); base = `http://127.0.0.1:${srv.address().port}`; nav = await chromium.launch(); });
test.after(async () => { await nav?.close(); srv?.close(); });
require("../titulo-caps.js"); const T = globalThis.TituloCaps;
test("o arquivo do site e o da API são iguais", () => assert.strictEqual(fs.readFileSync(path.join(RAIZ, "titulo-caps.js"), "utf8"), fs.readFileSync(path.join(RAIZ, "api/lib/titulo-caps.js"), "utf8")));
test("corrige: tudo minúsculo, menos começo de frase, nomes, lugares, marcas e siglas", () => {
  for (const [a, b] of [["LUIZA QUE ESTÁ NO CANADÁ", "Luiza que está no Canadá"], ["EITA GIOVANA! O FORNINHO CAIU!", "Eita Giovana! O forninho caiu!"], ["MC BIN LADEN - TÁ TRANQUILO, TÁ FAVORÁVEL", "MC Bin Laden - Tá tranquilo, tá favorável"], ["TACA-LE PAU NESSE CARRINHO", "Taca-le pau nesse carrinho"],
    ["HOMEM VIAJA PARA O PARÁ E CHORA NO RIO DE JANEIRO", "Homem viaja para o Pará e chora no Rio de Janeiro"], ["PÂNICO NA TV | JÔ SUADO", "Pânico na TV | Jô suado"], ["CARLOS ROCHA COMPROU UM IPHONE NOS ESTADOS UNIDOS", "Carlos Rocha comprou um iPhone nos Estados Unidos"], ["ROCKY II NA SESSÃO DA TARDE", "Rocky II na Sessão da Tarde"],
    ["Juliette: MEU POVO CUSCUZ TÁ PRONTO", "Juliette: Meu povo cuscuz tá pronto"]]) { assert.strictEqual(T.corrigir(a), b); assert.ok(!T.em(b), b); }
  assert.strictEqual(T.corrigir("FULANINHO DA SILVEIRA DANÇA", ["Fulaninho da Silveira"]), "Fulaninho da Silveira dança", "nomes da Memepédia");
  for (const t of ["BBB 2024: Karol", "Cala a boca, GALVÃO", "URSAL", "BBB MTV SBT", "Para Nossa Alegria", "", "123"]) assert.ok(!T.em(t) && T.corrigir(t) === t, t);
});
const PAT = { id: "banda_larga", nome: "Banda larga", xp_minimo: 150, cor: "#2fbf5b" }, PE = { itens: [{ id: "zebulao", nome: "Zebulão Souto", tipo: "pessoa", termos: ["zebulao"], memes: [] }], verbetes: {} };
async function abrir(url, papel, env) {
  const ctx = await nav.newContext({ viewport: { width: 375, height: 800 } }); await ctx.addInitScript(() => localStorage.setItem("ns_adm_titulo_ok", "1")); await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (r) => { const q = r.request(), p = new URL(q.url()).pathname, j = (o, s = 200) => r.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) });
    if (q.method() === "POST" && /envios$|admin\/memes$/.test(p)) { env.push(q.postDataJSON()); return j({ id: 1, meme: { id: "x" } }, 201); }
    if (p === "/api/eu") return j({ usuario: { id: 1, apelido: "Ana", cadastro_completo: true }, papel, csrf: "t", patente: PAT, moedas: 1, xp: 200 });
    if (p === "/api/personalidades") return j(PE); if (/categorias/.test(p)) return j({ itens: [{ nome: "Zoeira", emoji: "x", ordem: 1 }] });
    if (p === "/api/carteira") return j({ usuario: { id: 1, apelido: "Ana" }, moedas: 1, xp: 200, patente: PAT, pacotes: [], cartas: {} }); return j({ itens: [], items: [], total: 0 }); });
  const page = await ctx.newPage(), er = []; page.on("pageerror", (e) => er.push(e.message)); await page.goto(base + url); return { ctx, page, er };
}
for (const papel of ["usuario", "admin"]) test(`Enviar meme (${papel}): em CAIXA ALTA não envia; o botão corrige e aí vai`, opts, async () => {
  const env = [], { ctx, page, er } = await abrir("/index.html", papel, env); await page.waitForFunction(() => typeof ECO !== "undefined" && ECO.pronto === true); await page.evaluate(() => openSubmit()); await page.waitForSelector("#sN"); await page.waitForFunction(() => document.querySelector("#sN")._caps);
  await page.fill("#sU", "https://www.youtube.com/watch?v=dQw4w9WgXcQ"); await page.selectOption("#sY", "2012"); await page.fill("#sN", "ZEBULÃO SOUTO CAIU NO CANADÁ"); await page.click("#sGo"); await page.waitForSelector(".tc-av button");
  assert.match(await page.innerText(".tc-av"), /não aceita título em CAIXA ALTA[^]*Zebulão Souto caiu no Canadá/); await page.waitForTimeout(400); assert.strictEqual(env.length, 0); assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  if (process.env.SHOT) { await page.$eval("#sN", (e) => e.scrollIntoView({ block: "center" })); await page.screenshot({ path: `${process.env.SHOT}-${papel}.png` }); }
  await page.click(".tc-av button"); assert.strictEqual(await page.inputValue("#sN"), "Zebulão Souto caiu no Canadá"); assert.match(await page.innerText(".tc-av"), /Corrigido!/); await page.click("#sGo"); for (let i = 0; i < 60 && !env.length; i++) await page.waitForTimeout(100);
  assert.strictEqual(env[0] && env[0].titulo, "Zebulão Souto caiu no Canadá"); assert.deepStrictEqual(er, []); await ctx.close();
});
