// Personalidades e programas: página única na Memepédia, busca, "Enviar meme" já com a pessoa escolhida e o cadastro no painel.
// API mockada. Roda com arquivo explícito: node --test tests/front-personalidades.test.js (sem Playwright os testes são pulados)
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
    if (p === "/") p = "/index.html";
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
const MEMES = new Function(fs.readFileSync(path.join(RAIZ, "data.js"), "utf8") + ";return MEMES")();
const [A, B, ...RESTO] = MEMES.filter((m) => m.y > 2003).slice(0, 12).map((m) => m.id);
const P = (id, nome, tipo, memes, o = {}) => ({ id, nome, tipo, termos: [nome.toLowerCase()], excluir: [], descricao: null, foto: null, foto_credito_por: null, foto_credito_url: null, memes, ...o });
const PERS = { itens: [P("fulana", "Fulana", "pessoa", [A, B, ...RESTO], { foto: "avatar-ns.png" }), P("tevele", "Tevelê", "programa", [B]), P("vazia", "Vazia", "pessoa", [])],
  verbetes: Object.fromEntries([A, B, ...RESTO].map((m) => [m, "fulana"])) };
async function abrir(url, { largura = 1280, tema = "light", papel = "usuario" } = {}) {
  const ctx = await browser.newContext({ viewport: { width: largura, height: 850 }, serviceWorkers: "block", colorScheme: tema });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  const log = [], est = { itens: PERS.itens.map((p) => ({ ...p, memes: p.memes.length })) };
  await ctx.route("**/api/**", (route) => {
    const q = route.request(), p = new URL(q.url()).pathname, m = q.method(), j = (s, o) => route.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) });
    let c = null; try { c = q.postDataJSON(); } catch { /* sem corpo */ }
    if (m !== "GET") log.push({ m, p, c });
    if (p === "/api/personalidades") return j(200, PERS);
    if (p === "/api/personalidades/textos") return j(200, { fulana: { hoje: { texto: "Segue **famosa**.", fonte: null, autor: "Bia" } } });
    if (p === "/api/personalidades/texto") return j(201, { ok: true, publicado: false });
    if (p === "/api/memepedia") return j(200, { [A]: { porque: { texto: "História antiga do verbete.", fonte: null, autor: "Caio" } } });
    if (p === "/api/eu") return j(200, { usuario: { id: 1, apelido: "Ana", avatar_gato: GATO, cadastro_completo: true }, papel, patente: { id: "banda_larga", nome: "Banda larga", cor: "#2fbf5b", xp_minimo: 150 }, moedas: 1, xp: 200, csrf: "t" });
    if (p === "/api/carteira") return j(200, { usuario: { id: 1, apelido: "Ana" }, patente: { id: "banda_larga", nome: "Banda larga", cor: "#2fbf5b", xp_minimo: 150 }, moedas: 1, xp: 200, pacotes: [] });
    if (p === "/api/categorias") return j(200, { itens: [{ nome: "TV" }, { nome: "Zoeira" }] });
    if (p === "/api/envios/conferir") return j(200, { semelhantes: [], maior_pct: 0, na_fila: false });
    if (p === "/api/envios" && m === "POST") return j(201, { ok: true, envio: { id: 1 } });
    if (p === "/api/mod/personalidades/textos") return j(200, { itens: [{ id: "7", personalidade_id: "fulana", nome: "Fulana", tipo: "pessoa", campo: "origem", texto: "Texto novo da Fulana", fonte: null, autor: "Bia", criado_em: "2026-12-20T10:00:00Z", atual: null }] });
    if (p === "/api/admin/personalidades" && m === "GET") return j(200, est);
    if (p === "/api/admin/personalidades/fulana" && m === "GET") return j(200, { ...PERS.itens[0], memes: [{ id: A, titulo: "Meme A", ano: 2005, como: "titulo" }], fora: [], sugestoes: [{ id: B, titulo: "Meme B", ano: 2006 }] });
    if (p.startsWith("/api/admin/personalidades") || p.startsWith("/api/mod/personalidades")) return j(200, { ok: true });
    return j(404, {});
  });
  await ctx.addInitScript((t) => { try { localStorage.setItem("ns_convidado", "1"); localStorage.setItem("ns_theme", t); } catch (e) {} }, tema);
  const page = await ctx.newPage(); const erros = [];
  page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + url);
  return { ctx, page, erros, log };
}

test("Memepédia: a página da pessoa junta os memes; o verbete antigo de cada um leva para ela sem perder o texto", opts, async () => {
  const { ctx, page, erros, log } = await abrir("/memepedia.html#" + A);
  await page.waitForSelector(".wk-pbox");
  assert.strictEqual(new URL(page.url()).hash, "#fulana");
  assert.match(await page.textContent(".wk-veio"), /mora na página de Fulana/);
  await page.waitForSelector(".wk-hm[open]");
  assert.match(await page.textContent(".wk-hm"), /História antiga do verbete.*Caio/s);
  assert.match(await page.innerHTML("#s-hoje .wk-txt"), /<strong>famosa<\/strong>/);
  assert.strictEqual(await page.getAttribute(".wk-foto img", "src"), "/avatar-ns.png");
  assert.strictEqual(await page.locator("#s-memes .wk-mm").count(), 6, "só os 6 mais vistos");
  assert.ok(!(await page.textContent("#wm")).includes("Memes da mesma época"));
  await page.click("#s-memes [data-todos]");
  assert.strictEqual(await page.locator("#pmPop.open .wk-mm").count(), 12);
  await page.click("#pmPop .wk-mm >> nth=0");
  await page.waitForSelector(".vw");
  assert.strictEqual(await page.locator("#pmPop.open").count(), 0);
  assert.strictEqual(await page.evaluate((a) => L.some((m) => m.id === a), A), false, "fora da lista de verbetes");
  // escrever uma seção vai para a moderação
  await page.reload(); await page.waitForSelector(".sg-acct", { state: "attached" }); await page.waitForSelector(".wk-pbox");
  await page.click("#s-origem .ed"); await page.fill("#ta-origem", "Quem é a Fulana, afinal."); await page.click("#f-origem [type=submit]");
  await page.waitForFunction(() => /moderador vai revisar/.test(document.getElementById("toast")?.textContent || ""));
  assert.deepStrictEqual(log.find((l) => l.p === "/api/personalidades/texto").c, { id: "fulana", campo: "origem", texto: "Quem é a Fulana, afinal.", fonte: "" });
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("Memepédia: pessoas e programas na lista e na página inicial; cabe no celular, claro e escuro", opts, async () => {
  for (const tema of ["light", "dark"]) {
    const { ctx, page, erros } = await abrir("/memepedia.html", { largura: 360, tema });
    await page.waitForSelector(".wk-pc");
    assert.deepStrictEqual(await page.$$eval(".wk-pc b", (l) => l.map((x) => x.textContent)), ["Fulana", "Tevelê"], "quem não tem meme não aparece");
    for (const h of ["programas", "tevele", "fulana"]) {
      await page.evaluate((x) => { location.hash = x; }, h); await page.waitForTimeout(150);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), h);
    }
    assert.deepStrictEqual(erros, []);
    await ctx.close();
  }
});

test("busca: foto da pessoa, grupo Programa separado e botão para a Memepédia", opts, async () => {
  const { ctx, page, erros } = await abrir("/index.html");
  await page.waitForFunction(() => Pers.itens.length);
  await page.evaluate(() => pintarSugestoes("fulana"));
  assert.ok(await page.locator('#qSug [aria-label="Pessoas"] .ps-av img').count());
  await page.evaluate(() => pintarSugestoes("tevele"));
  assert.match(await page.textContent('#qSug [aria-label="Programa"]'), /Tevelê.*Programa · 1 meme/s);
  assert.strictEqual(await page.locator('#qSug [aria-label="Pessoas"]').count(), 0);
  await Promise.all([page.waitForURL(/\?pessoa=/), page.evaluate(() => escolher(0))]); // abre a página da lista
  assert.strictEqual(await page.getAttribute("#pessoaCard .bz-memep", "href"), "memepedia.html#tevele");
  assert.match(await page.textContent("#pessoaCard .bz-acts"), /Ver na Memepédia.*Ver todos os memes/s);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("Enviar meme pela página: a pessoa já vem escolhida; TV pede o programa e aceita um novo; aviso de só brasileiros", opts, async () => {
  const { ctx, page, erros, log } = await abrir("/index.html#send/fulana");
  await page.waitForSelector("#envF .env-de");
  assert.match(await page.textContent(".env-br"), /Só serão aceitos memes brasileiros/);
  assert.match(await page.textContent("#sPe .ps-esc"), /Fulana/);
  assert.strictEqual(await page.isVisible("#sPr"), false, "programa só com a categoria TV");
  await page.click("#sC >> text=TV");
  await page.click("#sPr input");
  assert.match(await page.textContent("#sPr .ps-lista"), /Tevelê/);
  await page.press("#sPr input", "ArrowDown"); await page.press("#sPr input", "Enter");
  await page.fill("#sPr input", "Outro Programa"); await page.press("#sPr input", "Enter");
  assert.match(await page.textContent("#sPr .ps-esc"), /Tevelê.*Outro Programa \(novo\)/s);
  await page.fill("#sU", "https://youtu.be/ZZZZZZZZZZ1"); await page.fill("#sN", "Coisa bem diferente xyz"); await page.selectOption("#sY", "2012");
  await page.click("#sGo");
  await page.waitForFunction(() => !document.getElementById("modal").classList.contains("open"));
  const { c } = log.find((l) => l.p === "/api/envios");
  assert.deepStrictEqual([c.personalidades, c.programa_novo], [["fulana", "tevele"], "Outro Programa"]);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("painel: cadastro (adicionar, memes, excluir) e revisão de textos; moderador só revisa", opts, async () => {
  const { ctx, page, erros, log } = await abrir("/seppzone/index.html#personalidades", { papel: "admin" });
  await page.waitForSelector(".ps-item");
  assert.strictEqual(await page.locator(".ps-item").count(), 3);
  await page.click(".filtros >> text=Adicionar");
  await page.fill("dialog input[type=text]", "Novo Programa"); await page.selectOption("dialog select", "programa"); await page.click("dialog button[type=submit]");
  await page.waitForFunction(() => !document.querySelector("dialog[open]"));
  const novo = log.find((l) => l.m === "POST" && l.p === "/api/admin/personalidades").c;
  assert.deepStrictEqual([novo.nome, novo.tipo, novo.termos, novo.foto], ["Novo Programa", "programa", ["Novo Programa"], null]);
  await page.fill(".filtros input[type=search]", "fulana");
  await page.click(".ps-item button:text-is('Memes')"); await page.click("dialog .ps-m button:text-is('Colocar')");
  await page.waitForFunction(() => /colocado na página/.test(document.querySelector(".avisos").textContent));
  assert.deepStrictEqual(log.find((l) => l.p.endsWith("/fulana/memes")).c, { meme_id: B, dentro: true });
  await page.click("dialog footer .b"); await page.waitForSelector(".ps-item");
  await page.click(".ps-item >> text=Excluir"); await page.click("dialog button[type=submit]");
  await page.waitForFunction(() => /saiu da lista/.test(document.querySelector(".avisos").textContent));
  assert.ok(log.some((l) => l.m === "DELETE" && l.p === "/api/admin/personalidades/fulana"));
  assert.deepStrictEqual(erros, []);
  await ctx.close();
  const m = await abrir("/seppzone/index.html#personalidades", { papel: "moderador" });
  await m.page.waitForSelector("text=Texto novo da Fulana");
  assert.strictEqual(await m.page.locator(".ps-grade, .filtros").count(), 0);
  await m.page.click("text=Publicar");
  await m.page.waitForFunction(() => /Texto publicado/.test(document.querySelector(".avisos").textContent));
  assert.deepStrictEqual(m.log.at(-1).c, { status: "aprovado" });
  await m.ctx.close();
});
