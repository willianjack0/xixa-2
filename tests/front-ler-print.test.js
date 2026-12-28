// Leitura do print no nãotwitter: o que o leitor entende das linhas e o formulário se preenchendo sozinho.
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
let chromium = null;
for (const m of [process.env.PLAYWRIGHT_MODULE, "playwright"]) { if (!m) continue; try { ({ chromium } = require(m)); break; } catch { /* próximo */ } }
const RAIZ = path.join(__dirname, "..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".json": "application/json" };
const opts = { skip: chromium ? false : "playwright não instalado" };
let srv, browser, base;
test.before(async () => {
  if (!chromium) return;
  srv = await new Promise((ok) => { const s = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname); if (/^\/tweets?(\/\d+)?$/.test(p)) p = "/tweets.html"; if (/^\/meme\//.test(p)) p = "/meme.html"; if (p === "/") p = "/index.html";
    const arq = path.join(RAIZ, p); if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": MIME[path.extname(arq)] || "application/octet-stream" }); fs.createReadStream(arq).pipe(res);
  }).listen(0, "127.0.0.1", () => ok(s)); });
  base = `http://127.0.0.1:${srv.address().port}`; browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
});
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });
const LerPrint = new Function("window", fs.readFileSync(path.join(RAIZ, "ler-print.js"), "utf8") + ";return window.LerPrint")({});
const LINHAS = JSON.parse(fs.readFileSync(path.join(__dirname, "print-linhas.json"), "utf8")); // o que o leitor devolveu para os prints reais de tweets/
const entende = (k, con) => LerPrint.entender(LINHAS[k].l.map(([c, p]) => ({ t: p.map((w) => w[0]).join(" "), c, p: p.map((w) => ({ t: w[0], c: w[1], x0: w[2], x1: w[3], y0: w[4], y1: w[5] })) })), LINHAS[k].w, con);

test("print de um tweet: nome, @, texto e data saem certos", () => {
  const r = entende("zero-grau"); assert.deepStrictEqual([r.nome, r.usuario, r.texto, r.data, r.conversa], ["Ângela Bismarchi", "angbismarchi", "Não gosto muito de calor e nem de frio. 0º grau pra mim tá perfeito.", "2013-03-21", ""]);
  for (const [k, u, d] of [["advogados-nao", "ahickmann", "2012-01-06"], ["norvana", "dinhoouropreto", "2013-04-02"], ["nossa-amizade", "LitaRee_real", "2012-08-30"], ["situacao-de-barril", "lucy_flows", "2020-08-01"]]) { const x = entende(k); assert.deepStrictEqual([x.usuario, x.data, x.conversa], [u, d, ""], k); }
});
test("print de conversa: cada fala com o seu @, e o tweet principal separado", () => {
  const r = entende("vai-amanha"); assert.deepStrictEqual([r.nome, r.usuario, r.texto, r.data], ["Jorge Nicola", "jorgenicola", "Vai amanhã?", "2020-07-18"]);
  const f = r.conversa.split("\n"); assert.strictEqual(f.length, 3); assert.match(f[0], /^@jorgenicola: Marcos Braz/); assert.strictEqual(f[1], "@marcosbrazrio: Estou no RJ.");
  assert.strictEqual(entende("da-neblina").conversa.split("\n").length, 3);
});
test("o que não dá para ler fica em branco, e o @ que o site já conhece corrige o lido", () => {
  const r = entende("demi-de-pressao"); assert.strictEqual(r.data, null, "tempo relativo não vira data"); assert.strictEqual(entende("bebeto-da-onde").usuario, "", "@ cortado não é inventado");
  assert.strictEqual(entende("zero-grau", ["ang_bismarchi"]).usuario, "ang_bismarchi"); assert.strictEqual(LerPrint.entender([], 800), null);
});

async function form({ quebrado = false, largura = 1280, tema = "light" } = {}) {
  const ctx = await browser.newContext({ locale: "pt-BR", viewport: { width: largura, height: 900 }, reducedMotion: "reduce", serviceWorkers: "block" }), pedidos = [], erros = [];
  await ctx.addInitScript((t) => { try { localStorage.setItem("ns_convidado", "1"); localStorage.setItem("ns_theme", t); } catch (e) { /* */ } }, tema);
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  if (quebrado) await ctx.route("**/leitor-print/**", (r) => r.abort());
  const eu = { usuario: { id: 1, apelido: "Ana", cadastro_completo: true }, papel: "usuario", patente: { id: "banda_larga", nome: "Banda larga", cor: "#888" }, moedas: 1, xp: 200, csrf: "t" };
  await ctx.route("**/api/**", (r) => { const p = new URL(r.request().url()).pathname, j = (s, b) => r.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(b) });
    if (p === "/api/tweets") return j(200, { itens: [] }); if (p === "/api/personalidades") return j(200, { itens: [], verbetes: {} }); if (p === "/api/eu") return j(200, eu); if (p === "/api/carteira") return j(200, { ...eu, pacotes: [] });
    if (r.request().method() === "POST" && /imagem/.test(p)) return j(201, { caminho: "tweets/print-zero-grau.webp", largura: 600, altura: 300 });
    return j(404, {}); });
  const page = await ctx.newPage(); page.on("request", (q) => { if (q.url().includes("/leitor-print/")) pedidos.push(q.url()); }); page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + "/tweets"); await page.click("#ntPr"); await page.waitForSelector("#ntF"); return { ctx, page, pedidos, erros };
}
const poePrint = (page, k) => page.setInputFiles('[data-img="print"] input[type=file]', path.join(RAIZ, "tweets", `print-${k}.webp`));
const valores = (page) => page.evaluate(() => { const e = document.getElementById("ntF").elements; return [e.nome.value, e.usuario.value, e.texto.value, e.data.value]; });

test("o formulário se preenche com o print, sem mexer no que a pessoa escreveu", opts, async () => {
  const { ctx, page, pedidos, erros } = await form(); assert.strictEqual(pedidos.length, 0, "o leitor só é baixado quando há print");
  await page.fill("#ntF [name=nome]", "Nome que eu escrevi"); await poePrint(page, "zero-grau");
  await page.waitForSelector("#ntLeu.ok", { timeout: 60000 }); const v = await valores(page);
  assert.strictEqual(v[0], "Nome que eu escrevi"); assert.strictEqual(v[1], "angbismarchi"); assert.match(v[2], /^Não gosto muito de calor/); assert.strictEqual(v[3], "2013-03-21");
  assert.match(await page.textContent("#ntLeu"), /Confira antes de enviar/); assert.strictEqual(await page.isEditable("#ntF [name=texto]"), true);
  // outro print: o que foi preenchido sozinho troca, e a conversa marca "mostrar o print inteiro"
  await page.evaluate(() => { document.getElementById("ntLeu").className = ""; });
  const trocar = await page.$('[data-img="print"] input[type=file]'); if (!trocar) await page.click('[data-img="print"] button');
  await poePrint(page, "vai-amanha"); await page.waitForSelector("#ntLeu.ok", { timeout: 60000 }); const w = await valores(page);
  assert.strictEqual(w[0], "Nome que eu escrevi"); assert.strictEqual(w[1], "jorgenicola"); assert.strictEqual(await page.isChecked("#ntF [name=so_print]"), true); assert.match(w[2], /@marcosbrazrio: Estou no RJ/);
  await page.uncheck("#ntF [name=so_print]"); assert.match((await valores(page))[2], /^Vai amanh/); assert.deepStrictEqual(erros, []); await ctx.close();
});
// um print com imagem (e uma frase dentro dela), desenhado aqui mesmo
async function printComImagem(escuro) {
  const p = await browser.newPage({ viewport: { width: 420, height: 560 }, deviceScaleFactor: 2 }); await p.setContent(`<style>body{margin:0;padding:14px 16px;font:17px/1.35 Arial,sans-serif;background:${escuro ? "#15202b" : "#fff"};color:${escuro ? "#fff" : "#111"}}small{font-size:15px;color:#71767b}#i{height:300px;margin:12px 0;border-radius:16px;background:linear-gradient(135deg,#2a7,#c63 60%,#345);display:grid;place-items:center;font:bold 38px Arial;color:#fff}</style><b>Maria Souza</b><br><small>@mariasouza</small><p>Olha isso aqui que eu achei na internet hoje</p><div id=i>FRASE DA FOTO</div><small>7:25 PM · 31 de out de 2019 · Twitter for iPhone</small>`);
  const b = await p.screenshot(); await p.close(); return { name: "p.png", mimeType: "image/png", buffer: b };
}
test("print com imagem: ela é recortada para o campo dela, e o que está escrito nela não vira texto", opts, async () => {
  for (const escuro of [false, true]) {
    const { ctx, page, erros } = await form(), img = '[data-img="imagem"]', el = '[data-img="print"] input[type=file]';
    await page.evaluate(() => { const o = Api.enviarImagem; window.enviadas = []; Api.enviarImagem = async (b, x) => { const i = await createImageBitmap(b); window.enviadas.push([i.width, i.height]); return o(b, x); }; });
    await page.setInputFiles(el, await printComImagem(escuro)); await page.waitForFunction(() => /Recortamos/.test(document.getElementById("ntE-imagem").textContent), null, { timeout: 60000 });
    const v = await valores(page); assert.deepStrictEqual([v[1], v[2], v[3]], ["mariasouza", "Olha isso aqui que eu achei na internet hoje", "2019-10-31"]);
    const [w, h] = (await page.evaluate(() => window.enviadas)).pop(); assert.ok(Math.abs(w - 776) < 14 && Math.abs(h - 600) < 14, `recorte ${w}x${h}`);
    // print sem imagem: o recorte anterior sai; imagem escolhida pela pessoa fica
    if (!escuro) { await poePrint(page, "zero-grau"); await page.waitForFunction(() => document.querySelector("#ntF [name=usuario]").value === "angbismarchi", null, { timeout: 60000 }); assert.strictEqual(await page.locator(img + " .nt-dz img").count(), 0);
      await page.setInputFiles(img + " input[type=file]", path.join(RAIZ, "tweets", "print-norvana.webp")); await page.waitForFunction(() => /pronta/.test(document.getElementById("ntE-imagem").textContent));
      await page.setInputFiles(el, await printComImagem(false)); await page.waitForFunction(() => document.querySelector("#ntF [name=usuario]").value === "mariasouza", null, { timeout: 60000 }); assert.match(await page.textContent("#ntE-imagem"), /pronta/); }
    assert.deepStrictEqual(erros, []); await ctx.close();
  }
});
test("sem o leitor o envio continua à mão, com aviso", opts, async () => {
  const { ctx, page, erros } = await form({ quebrado: true }); await poePrint(page, "zero-grau"); await page.waitForSelector("#ntLeu.al");
  assert.match(await page.textContent("#ntLeu"), /Preencha os campos à mão/); assert.deepStrictEqual(await valores(page), ["", "", "", ""]); assert.deepStrictEqual(erros, []); await ctx.close();
});
