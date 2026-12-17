// Painel: "Ajustar envio" (quem modera corrige o envio na hora) e o Sobre o projeto lido da própria página.
// Site: o Sobre mostra a história salva no painel, o título em CAIXA ALTA é corrigido no envio e o "Publicado em" usa o ano do meme.
// Roda com: node --test tests/front-admin-ajuste-sobre.test.js  (PLAYWRIGHT_MODULE=/caminho/node_modules/playwright)
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const RAIZ = path.join(__dirname, "..");
let chromium = null;
for (const m of [process.env.PLAYWRIGHT_MODULE, "playwright"]) { if (!m) continue; try { ({ chromium } = require(m)); break; } catch { /* próximo */ } }
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".jpg": "image/jpeg" };
const opts = { skip: chromium ? false : "playwright não instalado" };
let srv, browser, base;
test.before(async () => {
  if (!chromium) return;
  srv = await new Promise((ok) => {
    const s = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, "http://x").pathname); if (p.endsWith("/")) p += "index.html";
      const arq = path.join(RAIZ, p);
      if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { "content-type": MIME[path.extname(arq)] || "application/octet-stream" }); fs.createReadStream(arq).pipe(res);
    }).listen(0, "127.0.0.1", () => ok(s));
  });
  base = `http://127.0.0.1:${srv.address().port}`;
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
});
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });

const json = (route, status, body) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
const FILA = [{ id: 5, titulo: "MEME ERRADO", ano: 2012, data: "2012-05-03", categoria: "Zoeira", categorias: [], url: "https://www.youtube.com/watch?v=abcdefghijk", descricao: "desc",
  criado_em: "2026-11-20T10:00:00Z", autor: "Carla", meu_voto: null, votos: 1, tipo: "video", inicio: 30, vertical: null, cuidado_tipo: null }];

async function painel(hash, extra = {}) {
  const ctx = await browser.newContext({ viewport: { width: extra.largura || 1280, height: 900 } });
  await ctx.route((url) => url.hostname !== "127.0.0.1", (r) => r.abort());
  const pedidos = [];
  await ctx.route("**/api/**", (route) => {
    const req = route.request(), p = new URL(req.url()).pathname, m = req.method();
    if (m !== "GET") pedidos.push({ m, p, corpo: req.postDataJSON() });
    if (p === "/api/mod/fila" && m === "GET") return json(route, 200, { itens: FILA });
    if (/^\/api\/mod\/fila\/5$/.test(p) && m === "PATCH") return json(route, 200, { ok: true, envio: { id: 5 }, votos_ajuste_removidos: 1 });
    if (/^\/api\/mod\/fila\/5\/voto$/.test(p)) return json(route, 200, { ok: true, decidido: null, votos: 2 });
    if (p === "/api/categorias") return json(route, 200, { itens: [{ nome: "Zoeira" }, { nome: "Música" }, { nome: "TV" }] });
    if (p === "/api/admin/sobre" && m === "GET") return json(route, 200, { atual: extra.sobreSalvo || null, versoes: [], campos: {} });
    if (p === "/api/admin/sobre" && m === "POST") return json(route, 201, { ok: true, id: 9 });
    if (p === "/api/eu") return json(route, 200, { usuario: { id: 1, apelido: "Ana" }, papel: "admin", csrf: "tok", moedas: 1, xp: 1 });
    return json(route, 200, { items: [], itens: [] });
  });
  const page = await ctx.newPage();
  const erros = []; page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + "/seppzone/#" + hash);
  return { ctx, page, erros, pedidos };
}

test("Ajustar envio: abre o editor preenchido, manda só o que mudou e o pedido ao autor continua como opção", opts, async () => {
  const { ctx, page, erros, pedidos } = await painel("moderacao");
  await page.waitForSelector("#p-moderacao .mod-fila .item");
  const bts = await page.$$eval("#p-moderacao .mod-fila .item .acts button", (n) => n.map((b) => b.textContent));
  assert.deepStrictEqual(bts, ["Aprovar", "Rejeitar", "Ajustar envio", "Duplicado"]);
  await page.click("text=Ajustar envio");
  const dlg = page.locator("dialog[open]");
  await dlg.waitFor();
  assert.match(await dlg.locator("h2").textContent(), /Ajustar envio: MEME ERRADO/);
  const tit = dlg.getByLabel("Título (obrigatório)");
  assert.strictEqual(await tit.inputValue(), "MEME ERRADO");
  assert.strictEqual(await dlg.getByLabel("Link do vídeo (obrigatório)").inputValue(), FILA[0].url);
  assert.strictEqual(await dlg.getByLabel("Começar em (opcional)").inputValue(), "0:30");
  await tit.fill("Meme Certo");
  await dlg.getByLabel("Descrição").fill("Contexto novo");
  await dlg.locator("button[type=submit]").click();
  await page.waitForFunction(() => !document.querySelector("dialog[open]") || document.querySelector("dialog[open] .erro-geral").textContent, null, { timeout: 5000 });
  assert.strictEqual(await page.evaluate(() => (document.querySelector("dialog[open] .erro-geral") || {}).textContent || ""), "");
  const patch = pedidos.find((x) => x.m === "PATCH");
  assert.deepStrictEqual(patch, { m: "PATCH", p: "/api/mod/fila/5", corpo: { titulo: "Meme Certo", descricao: "Contexto novo" } });
  // pedir ajuste ao autor, sem editar
  await page.click("text=Ajustar envio");
  await page.locator("dialog[open]").waitFor();
  await page.locator("dialog[open]").getByRole("button", { name: "Só pedir ajuste ao autor" }).click();
  await page.waitForFunction(() => !document.querySelector("dialog[open]"));
  await page.waitForTimeout(200);
  const voto = pedidos.find((x) => x.p === "/api/mod/fila/5/voto");
  assert.deepStrictEqual(voto.corpo, { voto: "ajuste" });
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("Sobre no painel: lê o texto da página (com a história inteira, na ordem da página) e só salva a história quando ela muda", opts, async () => {
  const { ctx, page, erros, pedidos } = await painel("sobre");
  await page.waitForSelector("#p-sobre .sobre-res li");
  const secs = await page.$$eval("#p-sobre .sobre-sec", (n) => n.map((x) => x.textContent));
  assert.deepStrictEqual(secs, ["1. Topo", "2. A história do Não Salvo", "3. De onde veio a ideia", "4. Fim"]);
  const res = await page.$$eval("#p-sobre .sobre-res li", (n) => n.map((x) => x.textContent));
  assert.ok(res.includes("Ano: 2007 · No Orkut"), res.join(" / "));
  assert.ok(res.some((x) => /^Curiosidade: O primeiro anúncio custou R\$ 50/.test(x)));
  assert.match(await page.textContent("#p-sobre"), /De onde veio a ideia desse site/);
  await page.click("text=Editar texto");
  const dlg = page.locator("dialog[open]");
  await dlg.waitFor();
  const hist = await dlg.getByLabel("Texto da história").inputValue();
  assert.match(hist, /^~ Desde 2008\n\n\^ Antes de existir feed/);
  assert.match(hist, /# 2010 \| Cala boca, Galvão/);
  assert.match(hist, /% 8 \| 46 milhões\n\*\*“Para a Nossa Alegria”\*\*/);
  assert.match(hist, /\n\+\+ Obrigado, Cid/);
  await dlg.locator("button[type=submit]").click();
  await page.waitForFunction(() => !document.querySelector("dialog[open]"));
  const post = pedidos.find((x) => x.p === "/api/admin/sobre");
  assert.ok(!("historia" in post.corpo.conteudo), "sem mudança, a história não é guardada (a página segue o texto dela)");
  assert.strictEqual(post.corpo.conteudo.ideia_titulo, "De onde veio a ideia desse site");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("sobre.html: o texto da página vira o formato do painel e volta igual; a versão salva no painel aparece no lugar", opts, async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.route((url) => url.hostname !== "127.0.0.1", (r) => r.abort());
  let salvo = null;
  await ctx.route("**/api/**", (route) => {
    const p = new URL(route.request().url()).pathname;
    if (p === "/api/sobre") return json(route, 200, { conteudo: salvo });
    return json(route, 401, { erro: "x" });
  });
  const page = await ctx.newPage();
  const erros = []; page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + "/sobre.html");
  await page.waitForSelector("#sbHist .sob-obrigado");
  const ida = await page.evaluate(() => {
    const art = document.getElementById("sbHist"), txt = SobreHistoria.daPagina(art);
    const tmp = document.createElement("article"); tmp.innerHTML = SobreHistoria.paraHTML(txt).html;
    const forma = (el) => [...el.querySelectorAll("*")].filter((e) => e.className && typeof e.className === "string").map((e) => e.className).join(",");
    const texto = (el) => el.textContent.replace(/\s+/g, "");
    return { igualTexto: texto(art) === texto(tmp), igualForma: forma(art) === forma(tmp), a: texto(art).length, b: texto(tmp).length };
  });
  assert.ok(ida.igualTexto, JSON.stringify(ida)); assert.ok(ida.igualForma, "mesmas classes, na mesma ordem");
  salvo = { titulo: "Um museu da *internet*.", historia_titulo: "A história", ideia_titulo: "Ideia", chamada: "x", ideia: "y",
    historia: "# 2099 | No futuro\nO site <script>x</script> **continua**.\n\n! coin | Curiosidade nova\nTexto da curiosidade.\n\n+ Valeu.\n++ Obrigado!" };
  await page.reload();
  await page.waitForFunction(() => /No futuro/.test(document.getElementById("sbHist").textContent));
  const r = await page.evaluate(() => ({ html: document.getElementById("sbHist").innerHTML, marcas: document.querySelectorAll("#sbHist .sob-marca").length, svg: document.querySelectorAll("#sbHist .sob-curio-k svg").length }));
  assert.strictEqual(r.marcas, 1); assert.strictEqual(r.svg, 1, "ícone da curiosidade desenhado");
  assert.ok(!/<script>/.test(r.html) && /&lt;script&gt;/.test(r.html), "texto escapado");
  assert.match(r.html, /<b>continua<\/b>/);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("envio: título em CAIXA ALTA é corrigido ao sair do campo (mesma regra da API)", opts, async () => {
  const { semCapsLock } = await import(path.join(RAIZ, "api/lib/envios.js"));
  const html = fs.readFileSync(path.join(RAIZ, "index.html"), "utf8");
  const ini = html.indexOf("const CAPS_MIN="), fim = html.indexOf("function envSemCaps(){");
  const frente = new Function(html.slice(ini, fim) + "; return semCapsLock;")();
  for (const t of ["EITA GIOVANA! O FORNINHO CAIU!", "MC BIN LADEN - TÁ TRANQUILO", "ROCKY II NA SESSÃO DA TARDE", "BBB 2024: Karol", "Para Nossa Alegria", "TACA-LE PAU"])
    assert.strictEqual(frente(t), semCapsLock(t), t);
});

test("players: \"Publicado em\" usa a data do meme e, sem ela (ou de outro ano), 1º de janeiro do ano do meme", opts, async () => {
  const js = fs.readFileSync(path.join(RAIZ, "viewer.js"), "utf8");
  const ini = js.indexOf("const dataDoMeme="), fim = js.indexOf("const short=");
  const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  const { dExt, dNum } = new Function("MESES", js.slice(ini, fim) + "; return { dExt, dNum };")(MESES);
  assert.strictEqual(dExt({ y: 2014, date: "2014-06-01" }), "1 de junho de 2014");
  assert.strictEqual(dExt({ y: 1989 }), "1 de janeiro de 1989", "sem data: não é mais 2010");
  assert.strictEqual(dExt({ y: 2013, date: "2007-12-03" }), "1 de janeiro de 2013", "data de outro ano não vale");
  assert.strictEqual(dNum({ y: 2016 }), new Date("2016-01-01T12:00:00").toLocaleDateString("pt-BR"));
  assert.ok(!/dExt\(m\.date\)|dNum\(m\.date\)|2010-01-01/.test(js), "nenhum player com a data fixa de 2010");
});
