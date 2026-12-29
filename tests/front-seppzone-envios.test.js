// Área adm (/seppzone), "Área Admin" ou "Moderação" no menu da conta (um botão só, conforme a função), insígnia de moderador no ranking, envio de meme e pedido de remoção
// ligados à API. API mockada via page.route. Roda com arquivo explícito: node --test tests/front-seppzone-envios.test.js
// Precisa do Playwright (npm i playwright; npx playwright install chromium). Sem ele os testes são pulados.
// Se estiver instalado fora do projeto: PLAYWRIGHT_MODULE=/caminho/node_modules/playwright · CHROMIUM_PATH=/caminho/chrome
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

let chromium = null;
for (const m of [process.env.PLAYWRIGHT_MODULE, "playwright"]) {
  if (!m) continue;
  try { ({ chromium } = require(m)); break; } catch { /* tenta o próximo */ }
}

const RAIZ = path.join(__dirname, "..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".json": "application/json" };
const servidor = () => new Promise((ok) => {
  const s = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname); if (p.endsWith("/")) p += "index.html";
    const arq = path.join(RAIZ, p);
    if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": MIME[path.extname(arq)] || "application/octet-stream" });
    fs.createReadStream(arq).pipe(res);
  }).listen(0, "127.0.0.1", () => ok(s));
});

const opts = { skip: chromium ? false : "playwright não instalado" };
let srv, browser, base;
test.before(async () => {
  if (!chromium) return;
  srv = await servidor(); base = `http://127.0.0.1:${srv.address().port}`;
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
});
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });

const GATO = { fur: 1, pat: 0, eye: 2, acc: 3, clo: 0, bg: 4 };
const PAT = { id: "banda_larga", nome: "Banda larga", xp_minimo: 150, cor: "#2fbf5b" };
const RANK = [
  { posicao: 1, apelido: "ModeradoraMaria", avatar_gato: GATO, avatar_url: null, valor: 900, patente: "Banda larga", moderador: true },
  { posicao: 2, apelido: "ChefeAdmin", avatar_gato: GATO, avatar_url: null, valor: 800, patente: "Banda larga", moderador: false, admin: true },
  { posicao: 3, apelido: "Zeca", avatar_gato: GATO, avatar_url: null, valor: 700, patente: "Banda larga", moderador: false }
];

/** `papel` do usuário logado; `resp` troca as respostas de POST /api/envios e POST /api/remocoes */
async function abrir(pagina, { papel = "usuario", envio = [201, { ok: true }], remocao = [201, { ok: true, id: 1 }] } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  const log = [];
  const json = (route, status, corpo) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(corpo) });
  await ctx.route("**/api/**", async (route) => {
    const req = route.request(), p = new URL(req.url()).pathname, m = req.method();
    let corpo = null; try { corpo = req.postData() ? JSON.parse(req.postData()) : null; } catch { corpo = { binario: req.headers()["content-type"] }; }
    log.push({ m, p, corpo, csrf: req.headers()["x-csrf"] || null });
    if (p === "/api/envios/imagem" && m === "POST") return json(route, 201, { ok: true, caminho: "midias/envio-0123456789ab.webp", largura: 300, altura: 200, bytes: 999, bytes_original: 2000 });
    if (p === "/api/envios/imagem-link" && m === "POST") return corpo && /^https:\/\/fora/.test(corpo.url) ? json(route, 201, { ok: true, caminho: "midias/envio-ba9876543210.webp", largura: 100, altura: 80 }) : json(route, 422, { erro: "esse endereço não é aceito" });
    if (p === "/api/eu") return json(route, 200, { usuario: { id: 1, apelido: "Ana", avatar_gato: GATO, avatar_url: null, usar_foto: false, cadastro_completo: true }, patente: PAT, proxima_patente: null, papel, moedas: 10, xp: 200, csrf: "tok" });
    if (p === "/api/carteira") return json(route, 200, { usuario: { id: 1, apelido: "Ana" }, moedas: 10, xp: 200, patente: PAT, proxima_patente: null, pacotes: [], cartas: { distintas: 0 } });
    if (p === "/api/album") return json(route, 200, { colecoes: [], total: 0, tenho: 0, colecoes_completas: 0 });
    if (p === "/api/visita") return json(route, 200, { dia: "2026-11-20", primeira_visita_do_dia: false, xp_ganho: 0, pacotes_ganhos: [], carteira: { xp: 200, moedas: 10 } });
    if (p === "/api/pacotes/tipos") return json(route, 200, { itens: [] });
    if (p === "/api/ranking") return json(route, 200, { metrica: "xp", itens: RANK });
    if (p === "/api/envios" && m === "POST") return json(route, envio[0], envio[1]);
    if (p === "/api/remocoes" && m === "POST") return json(route, remocao[0], remocao[1]);
    if (p === "/api/eventos") return json(route, 202, { ok: true });
    return json(route, 404, { erro: "não mockado" });
  });
  const page = await ctx.newPage();
  const erros = [];
  page.on("pageerror", (e) => erros.push("pageerror: " + e.message));
  await page.goto(base + pagina);
  await page.waitForFunction(() => typeof ECO !== "undefined" && ECO.pronto === true);
  return { ctx, page, log, erros };
}
const itensDoMenuConta = async (page) => {
  await page.click(".sg-acct");
  return page.$$eval("#acct-menu [role=menuitem]", (n) => n.map((x) => ({ t: x.textContent.trim(), href: x.getAttribute("href") })));
};

test("menu da conta: um botão só conforme a função (admin: Área Admin; moderador: Moderação; usuário: nenhum)", opts, async () => {
  for (const [papel, esperado, href] of [["admin", "Área Admin", "/seppzone/"], ["moderador", "Moderação", "/seppzone/#moderacao"], ["usuario", null, null]]) {
    const { ctx, page, erros } = await abrir("/index.html", { papel });
    const itens = await itensDoMenuConta(page);
    const adm = itens.filter((i) => /Área Admin|Moderação/.test(i.t));
    assert.strictEqual(adm.length, esperado ? 1 : 0, `${papel}: ${itens.map((i) => i.t).join(" | ")}`);
    if (esperado) { assert.strictEqual(adm[0].t, esperado); assert.strictEqual(adm[0].href, href); }
    assert.ok(itens.some((i) => /Ver o meu perfil/.test(i.t)), "o resto do menu continua");
    assert.deepStrictEqual(erros, []);
    await ctx.close();
  }
});


test("ranking: insígnia 'Moderador' só em quem é moderador e 'Admin' só em admin (usuário comum sem nenhuma)", opts, async () => {
  const { ctx, page, erros } = await abrir("/index.html");
  await page.evaluate(() => openRank());
  await page.waitForSelector(".rkx");
  const linhas = await page.$$eval(".rkx", (n) => n.map((x) => ({ nome: x.querySelector(".n").textContent.trim(), cargo: (x.querySelector(".cargo") || { getAttribute: () => null }).getAttribute("aria-label"), adm: !!x.querySelector(".cargo.adm") })));
  assert.deepStrictEqual(linhas.map((l) => [l.nome, l.cargo, l.adm]), [["ModeradoraMaria", "Moderador", false], ["ChefeAdmin", "Admin", true], ["Zeca", null, false]]);
  // passar o mouse mostra o cargo, inteiro na tela, também na primeira linha
  for (const [i, t] of [[0, "Moderador"], [1, "Admin"]]) { await page.locator(".rkx .cargo").nth(i).hover(); const b = await page.$eval(".cargo-dica", (e) => { const r = e.getBoundingClientRect(); return { t: e.textContent, ok: r.top >= 0 && r.left >= 0 && r.right <= innerWidth && document.querySelectorAll(".cargo-dica").length === 1 }; }); assert.deepStrictEqual(b, { t, ok: true }); }
  await page.mouse.move(5, 5); assert.strictEqual(!!(await page.$(".cargo-dica")), false, "some ao sair");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

async function preencherEnvio(page) {
  await page.evaluate(() => openSubmit());
  await page.waitForSelector("#sU");
  await page.fill("#sU", "https://youtu.be/abcdefghijk");
  await page.fill("#sN", "Meme Novo Muito Engraçado");
  await page.selectOption("#sY", "2012");
  await page.fill("#sD", "Contexto do vídeo.");
}

test("envio de meme: POST /api/envios com CSRF, corpo certo e sem fila de exemplo no navegador", opts, async () => {
  const { ctx, page, log, erros } = await abrir("/index.html");
  await preencherEnvio(page);
  await page.click("#sGo");
  await page.waitForFunction(() => /Envio recebido/.test(document.getElementById("toast")?.textContent || ""));
  const req = log.find((l) => l.m === "POST" && l.p === "/api/envios");
  assert.ok(req, "chamou a API");
  assert.strictEqual(req.csrf, "tok");
  // só os obrigatórios: categorias, data, começar em, vertical e selo ficam de fora (o servidor usa os padrões)
  assert.deepStrictEqual(req.corpo, { url: "https://youtu.be/abcdefghijk", titulo: "Meme Novo Muito Engraçado", ano: 2012, descricao: "Contexto do vídeo." });
  assert.strictEqual(await page.evaluate(() => document.getElementById("modal").classList.contains("open")), false, "fechou o formulário");
  assert.strictEqual(await page.evaluate(() => NS.subs.length), 0, "não cria ticket falso local");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("envio de meme: erros do servidor aparecem no formulário e ele continua aberto (duplicado, patente, limite, rede)", opts, async () => {
  const casos = [
    [[409, { erro: "esse vídeo já está no acervo", duplicado_de: { meme: "x", titulo: "X" } }], /já está no acervo/],
    [[403, { erro: "exige a patente Banda larga", patente_atual: "Discado" }], /patente Banda larga/],
    [[429, { erro: "Você já tem 5 envios aguardando moderação." }], /5 envios aguardando/],
    [[422, { erro: "campos inválidos", campos: { url: "link http(s) válido" } }], /Confira os campos marcados/]
  ];
  for (const [envio, re] of casos) {
    const { ctx, page, erros } = await abrir("/index.html", { envio });
    await preencherEnvio(page);
    await page.click("#sGo");
    await page.waitForFunction(() => /chk bad/.test(document.getElementById("dup").innerHTML));
    assert.match(await page.textContent("#dup"), re);
    if (envio[0] === 422) assert.match(await page.textContent("#sUe"), /Link http\(s\) válido/, "o erro aparece embaixo do campo");
    assert.strictEqual(await page.evaluate(() => document.getElementById("modal").classList.contains("open")), true, "continua aberto");
    assert.strictEqual(await page.evaluate(() => document.getElementById("sGo").disabled), false, "botão liberado para tentar de novo");
    assert.deepStrictEqual(erros, []);
    await ctx.close();
  }
});

async function abrirRemocao(page, { nome = "Dono do vídeo", motivo = "Este vídeo é meu e não autorizei a publicação." } = {}) {
  await page.evaluate(() => openFeedback("remocao"));
  await page.waitForSelector("#fbSol:not([hidden])");
  if (nome) await page.fill("#fbSol", nome);
  await page.fill("#fbMsg", motivo);
}

test("pedido de remoção: POST /api/remocoes (nome, motivo, contato), confirma o prazo e fecha", opts, async () => {
  const { ctx, page, log, erros } = await abrir("/index.html");
  await abrirRemocao(page);
  await page.fill("#fbC", "dono@exemplo.com");
  await page.click(".fb-go");
  await page.waitForFunction(() => /72 horas/.test(document.getElementById("toast")?.textContent || ""));
  const req = log.find((l) => l.m === "POST" && l.p === "/api/remocoes");
  assert.ok(req);
  assert.deepStrictEqual(req.corpo, { solicitante: "Dono do vídeo", motivo: "Este vídeo é meu e não autorizei a publicação.", contato: "dono@exemplo.com" });
  assert.ok(!log.some((l) => l.p === "/api/feedback"), "não vai para o feedback comum");
  assert.strictEqual(await page.evaluate(() => document.getElementById("fbm").classList.contains("open")), false);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("pedido de remoção: abre no campo do nome e não puxa o cursor de quem já começou a escrever", opts, async () => {
  const { ctx, page } = await abrir("/index.html");
  await page.evaluate(() => openFeedback("remocao"));
  await page.waitForFunction(() => document.activeElement && document.activeElement.id === "fbSol");
  for (const [campo, outro] of [["#fbSol", "#fbMsg"], ["#fbC", "#fbSol"]]) {
    await page.evaluate(() => { document.getElementById("fbm").classList.remove("open"); document.activeElement.blur(); document.getElementById("fbF").reset(); openFeedback("remocao"); });
    await page.focus(campo); await page.keyboard.type("Dono do vídeo", { delay: 10 });
    assert.deepStrictEqual(await page.evaluate(([a, b]) => [document.querySelector(a).value, document.querySelector(b).value], [campo, outro]), ["Dono do vídeo", ""], campo);
  }
  await page.evaluate(() => { document.getElementById("fbm").classList.remove("open"); document.activeElement.blur(); openFeedback("ideia"); });
  await page.waitForFunction(() => document.activeElement && document.activeElement.id === "fbMsg");
  await ctx.close();
});

test("pedido de remoção: exige nome e motivo; falha de servidor/rede NÃO some em silêncio", opts, async () => {
  const a = await abrir("/index.html");
  await abrirRemocao(a.page, { nome: "" });
  await a.page.click(".fb-go");
  await a.page.waitForTimeout(300);
  assert.ok(!a.log.some((l) => l.p === "/api/remocoes"), "nada enviado sem nome");
  assert.strictEqual(await a.page.evaluate(() => document.getElementById("fbm").classList.contains("open")), true, "continua aberto");
  assert.strictEqual(await a.page.evaluate(() => document.getElementById("fbSol").validity.valueMissing), true, "o navegador exige o nome");
  await a.ctx.close();
  const b = await abrir("/index.html", { remocao: [429, { erro: "Muitos pedidos seguidos. Aguarde um pouco." }] });
  await abrirRemocao(b.page);
  await b.page.click(".fb-go");
  await b.page.waitForFunction(() => /Muitos pedidos/.test(document.getElementById("fbErr").textContent));
  assert.strictEqual(await b.page.evaluate(() => document.getElementById("fbm").classList.contains("open")), true, "continua aberto");
  assert.strictEqual(await b.page.evaluate(() => localStorage.getItem("ns_feedback")), null, "pedido de remoção não vai para o rascunho local");
  await b.ctx.close();
  const c = await abrir("/index.html", { remocao: [422, { erro: "campos inválidos", campos: { motivo: "de 10 a 2000 caracteres" } }] });
  await abrirRemocao(c.page);
  await c.page.click(".fb-go");
  await c.page.waitForFunction(() => /campo motivo \(de 10 a 2000/.test(document.getElementById("fbErr").textContent));
  await c.ctx.close();
});

test("outros tipos de feedback continuam indo para /api/feedback e o campo de nome só aparece em Remoção", opts, async () => {
  const { ctx, page } = await abrir("/index.html");
  await page.evaluate(() => openFeedback("ideia"));
  await page.waitForSelector("#fbMsg");
  assert.strictEqual(await page.evaluate(() => document.getElementById("fbSol").hidden), true);
  await page.check('input[name="tipo"][value="remocao"]');
  assert.strictEqual(await page.evaluate(() => document.getElementById("fbSol").hidden), false);
  await page.check('input[name="tipo"][value="bug"]');
  assert.strictEqual(await page.evaluate(() => document.getElementById("fbSol").hidden), true);
  await ctx.close();
});

test("/seppzone/ abre a área adm e /admin/ não existe mais", opts, async () => {
  const ctx = await browser.newContext();
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (r) => r.fulfill({ status: 401, contentType: "application/json", body: '{"erro":"x"}' }));
  const page = await ctx.newPage();
  const novo = await page.goto(base + "/seppzone/");
  assert.strictEqual(novo.status(), 200);
  assert.match(await page.title(), /Admin/);
  assert.strictEqual((await ctx.request.get(base + "/admin/")).status(), 404);
  assert.strictEqual((await ctx.request.get(base + "/admin/admin.js")).status(), 404);
  await page.goto(base + "/seppzone/");
  await page.waitForSelector("#app a.b");
  assert.strictEqual(await page.getAttribute("#app a.b", "href"), "/entrar.html?voltar=/seppzone/");
  await ctx.close();
});


test("envio de meme completo: rede reconhecida, minuto do link, data presa ao ano (dia e mês opcionais), categorias em ordem, vertical e selo", opts, async () => {
  const { ctx, page, log, erros } = await abrir("/index.html");
  await page.evaluate(() => openSubmit());
  await page.waitForSelector("#envF");
  // obrigatórios: link, nome e ano
  await page.click("#sGo");
  assert.deepStrictEqual(await page.$$eval(".env-err", (l) => l.filter((e) => e.textContent).map((e) => e.id)), ["sUe", "sNe", "sYe"]);
  assert.strictEqual(await page.evaluate(() => document.activeElement.id), "sU");
  // link de outra rede: não aceita
  await page.fill("#sU", "https://vimeo.com/123");
  assert.match(await page.textContent("#sUr"), /não reconhecido/);
  await page.fill("#sU", "https://www.tiktok.com/@alguem/video/1234567890123");
  assert.strictEqual(await page.textContent("#sUr"), "TikTok");
  assert.ok(await page.isDisabled("#sIm") && await page.isDisabled("#sIs"), "começar em só no YouTube");
  await page.fill("#sU", "https://www.youtube.com/watch?v=abcdefghijk&t=2m5s");
  assert.deepStrictEqual([await page.inputValue("#sIm"), await page.inputValue("#sIs")], ["2", "05"], "minuto do link");
  // data: sem ano, nada; com ano, o ano aparece sozinho e o dia segue o mês
  assert.ok(await page.isDisabled("#sM"));
  await page.selectOption("#sY", "2016");
  assert.strictEqual(await page.textContent("#sDa"), "de 2016");
  await page.selectOption("#sM", "02");
  assert.strictEqual(await page.$$eval("#sDd option", (l) => l.length - 1), 29, "fevereiro de 2016 tem 29 dias");
  await page.selectOption("#sDd", "29");
  await page.fill("#sN", "Um Meme Completo");
  await page.click("#sC >> text=Música"); await page.click("#sC >> text=TV");
  await page.click(".env-seg >> text=Não");
  await page.selectOption("#sS", "machismo");
  assert.strictEqual(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await page.click("#sGo");
  await page.waitForFunction(() => /Envio recebido/.test(document.getElementById("toast")?.textContent || ""));
  const req = log.filter((l) => l.m === "POST" && l.p === "/api/envios").at(-1);
  assert.deepStrictEqual(req.corpo, { url: "https://www.youtube.com/watch?v=abcdefghijk&t=2m5s", titulo: "Um Meme Completo", ano: 2016, categorias: ["Música", "TV"],
    data: "2016-02-29", inicio: "2:05", vertical: false, cuidado_tipo: "machismo" });
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("envio por imagem: escolhe Imagem, envia o arquivo (convertido no navegador) ou o link, e manda tipo imagem com a fonte", opts, async () => {
  const { ctx, page, log, erros } = await abrir("/index.html");
  await page.evaluate(() => openSubmit());
  await page.waitForSelector("#envF");
  assert.strictEqual(await page.isVisible("#envV"), true); assert.strictEqual(await page.isVisible("#envI"), false);
  await page.click(".env-tp:nth-child(2)");
  assert.strictEqual(await page.isVisible("#envV"), false); assert.strictEqual(await page.isVisible("#envI"), true);
  // arquivo: um PNG pequeno vira WebP no navegador e sobe para /api/envios/imagem
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
  await page.setInputFiles("#sIf", { name: "foto.png", mimeType: "image/png", buffer: png });
  await page.waitForFunction(() => /pronta/.test(document.getElementById("sIfe").textContent));
  const up = log.find((l) => l.p === "/api/envios/imagem");
  assert.ok(up && /^image\/(webp|jpeg)$/.test(up.corpo.binario), JSON.stringify(up));
  assert.strictEqual(up.csrf, "tok");
  // link que o servidor recusa: o erro aparece no campo; link bom troca a imagem
  await page.fill("#sIl", "https://dentro/x.png"); await page.click("#sIlb");
  await page.waitForFunction(() => /não é aceito/.test(document.getElementById("sIfe").textContent));
  await page.fill("#sIl", "https://fora.teste/x.png"); await page.click("#sIlb");
  await page.waitForFunction(() => /pronta/.test(document.getElementById("sIfe").textContent));
  await page.fill("#sN", "Meme de Imagem"); await page.selectOption("#sY", "2009");
  await page.fill("#sCp", "Fulano"); await page.fill("#sCu", "https://fonte.teste/post");
  await page.click("#sGo");
  await page.waitForFunction(() => /Envio recebido/.test(document.getElementById("toast")?.textContent || ""));
  const req = log.find((l) => l.m === "POST" && l.p === "/api/envios");
  assert.deepStrictEqual(req.corpo, { titulo: "Meme de Imagem", ano: 2009, tipo: "imagem", imagem: "midias/envio-ba9876543210.webp", imagem_largura: 100, imagem_altura: 80,
    origem_url: "https://fora.teste/x.png", credito_por: "Fulano", credito_url: "https://fonte.teste/post" });
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("começar em: minutos e segundos em caixas separadas (teclado numérico do celular não tem ':')", opts, async () => {
  const { ctx, page, log, erros } = await abrir("/index.html");
  await page.setViewportSize({ width: 360, height: 780 });
  await page.evaluate(() => { localStorage.setItem("ns_theme", "dark"); document.documentElement.dataset.theme = "dark"; return openSubmit(); });
  await page.waitForSelector("#envF");
  assert.deepStrictEqual(await page.$$eval("#sI input", (l) => l.map((e) => [e.getAttribute("aria-label"), e.inputMode, e.offsetHeight >= 44])), [["Minutos", "numeric", true], ["Segundos", "numeric", true]]);
  const ler = () => page.evaluate(() => [document.getElementById("sIm").value, document.getElementById("sIs").value, inicioTxt()]);
  await page.fill("#sIm", "1"); await page.fill("#sIs", "30"); assert.deepStrictEqual(await ler(), ["1", "30", "1:30"]);
  if (process.env.SHOT) { await page.$eval("#envV", (e) => e.scrollIntoView()); await page.screenshot({ path: process.env.SHOT }); }
  await page.fill("#sIm", ""); await page.fill("#sIs", "90"); await page.locator("#sIs").blur(); assert.deepStrictEqual(await ler(), ["1", "30", "1:30"], "90 segundos viram 1 min 30");
  await page.fill("#sIs", ""); await page.fill("#sIm", "2:05"); assert.deepStrictEqual(await ler(), ["2", "05", "2:05"], "colar 2:05 divide sozinho");
  await page.fill("#sIm", "75"); await page.fill("#sIs", "3"); assert.strictEqual((await ler())[2], "1:15:03", "mais de uma hora");
  await page.fill("#sIm", ""); await page.fill("#sIs", ""); assert.strictEqual((await ler())[2], "", "vazio = do começo");
  await page.fill("#sU", "https://www.youtube.com/watch?v=abcdefghijk"); await page.fill("#sN", "Meme com minuto"); await page.selectOption("#sY", "2016");
  await page.fill("#sIm", "abc"); await page.click("#sGo"); assert.match(await page.textContent("#sIe"), /minutos e segundos/); assert.strictEqual(await page.evaluate(() => document.activeElement.id), "sIm");
  await page.fill("#sIm", "0"); await page.fill("#sIs", "45"); await page.click("#sGo");
  await page.waitForFunction(() => /Envio recebido/.test(document.getElementById("toast")?.textContent || ""));
  assert.strictEqual(log.filter((l) => l.m === "POST" && l.p === "/api/envios").at(-1).corpo.inicio, "0:45");
  assert.deepStrictEqual(erros, []); await ctx.close();
});

test("envio do que já foi rejeitado: diz o motivo ao colar o link ou escolher a imagem; definitivo trava, os outros só avisam", opts, async () => {
  const { ctx, page, log, erros } = await abrir("/index.html"); await page.setViewportSize({ width: 390, height: 844 });
  const R = { trava: { motivo: "Não é brasileiro", trava: true, parecida: false, meu: false }, avisa: { motivo: "Ainda não é conhecido o bastante", trava: false, parecida: false, meu: false } };
  await ctx.route("**/api/envios/conferir", (r) => { const u = r.request().postDataJSON().url || ""; return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ nivel: "ok", maior_pct: 0, semelhantes: [], na_fila: false, ...(/trava/.test(u) ? { recusado: R.trava } : /avisa/.test(u) ? { recusado: R.avisa } : {}) }) }); });
  await ctx.route("**/api/envios/imagem", (r) => r.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ ok: true, caminho: "midias/envio-0123456789ab.webp", largura: 3, altura: 3, recusado: { ...R.trava, motivo: "Não é um meme", meu: true } }) }));
  await page.evaluate(() => openSubmit()); await page.waitForSelector("#envF");
  await page.fill("#sU", "https://youtu.be/trava678901"); await page.waitForSelector("#sUrec .bad"); assert.match(await page.textContent("#sUrec"), /já foi enviado e não entrou.*Motivo: Não é brasileiro\..*não dá para enviar de novo/s); assert.strictEqual(await page.isDisabled("#sGo"), true);
  if (process.env.FOTO) { await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; document.activeElement.blur(); }); await page.waitForTimeout(300); await page.screenshot({ path: process.env.FOTO + "-trava.png" }); }
  await page.fill("#sU", "https://youtu.be/avisa678901"); await page.waitForSelector("#sUrec .warn"); assert.match(await page.textContent("#sUrec"), /pode enviar/); assert.strictEqual(await page.isDisabled("#sGo"), false);
  if (process.env.FOTO) await page.screenshot({ path: process.env.FOTO + "-avisa.png" });
  await page.fill("#sU", "https://youtu.be/novinho8901"); await page.waitForFunction(() => !document.querySelector("#sUrec").innerHTML);
  await page.click(".env-tp:nth-child(2)"); await page.setInputFiles("#sIf", { name: "a.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64") });
  await page.waitForSelector("#sIrec .bad"); assert.match(await page.textContent("#sIrec"), /Você já mandou essa imagem.*Não é um meme/s); assert.strictEqual(await page.isDisabled("#sGo"), true);
  await page.click(".env-tp:nth-child(1)"); assert.strictEqual(await page.isDisabled("#sGo"), false, "no vídeo novo pode"); assert.ok(!log.some((l) => l.m === "POST" && l.p === "/api/envios")); assert.strictEqual(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true); assert.deepStrictEqual(erros, []); await ctx.close();
});

test("envio por imagem com outras versões: várias de uma vez, cada uma com nome, dá para reordenar e tirar, e vão no mesmo envio", opts, async () => {
  const { ctx, page, log, erros } = await abrir("/index.html");
  let n = 0; await ctx.route("**/api/envios/imagem", (r) => r.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ ok: true, caminho: `midias/envio-${String(++n).padStart(12, "0")}.webp`, largura: 300, altura: 200 }) }));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => openSubmit()); await page.waitForSelector("#envF"); await page.click(".env-tp:nth-child(2)");
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64"), f = (name) => ({ name, mimeType: "image/png", buffer: png });
  await page.setInputFiles("#sIf", f("a.png")); await page.waitForFunction(() => /pronta/.test(document.getElementById("sIfe").textContent));
  await page.setInputFiles("#sVsf", [f("b.png"), f("c.png"), f("d.png")]);
  await page.waitForFunction(() => /3 imagens prontas/.test(document.getElementById("sVse").textContent));
  assert.strictEqual(await page.locator(".env-vl li").count(), 3);
  assert.strictEqual(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  const nomes = page.locator('.env-vl input[maxlength="40"]');
  await page.fill("#sN", "Meme com Remix"); await page.selectOption("#sY", "2009");
  await nomes.nth(0).fill("Funk"); await nomes.nth(1).fill("Errada"); await page.click("#sGo");
  assert.match(await page.locator(".env-vl li").nth(2).innerText(), /Escreva o nome da versão/); assert.ok(!log.some((l) => l.m === "POST" && l.p === "/api/envios"), "sem nome não envia");
  await nomes.nth(2).fill("Natal"); await page.locator('.env-vl input[maxlength="120"]').nth(2).fill("@quem");
  await page.getByRole("button", { name: "Tirar a versão 3" }).click(); await page.getByRole("button", { name: "Subir a versão 3" }).click();
  await page.click("#sGo"); await page.waitForFunction(() => /Envio recebido/.test(document.getElementById("toast")?.textContent || ""));
  assert.deepStrictEqual(log.find((l) => l.m === "POST" && l.p === "/api/envios").corpo.versoes, [
    { imagem: "midias/envio-000000000004.webp", largura: 300, altura: 200, nome: "Natal", credito_por: "@quem" }, { imagem: "midias/envio-000000000002.webp", largura: 300, altura: 200, nome: "Funk" }]);
  await page.evaluate(() => openSubmit()); await page.waitForSelector("#envF"); assert.strictEqual(await page.locator(".env-vl li").count(), 0, "o próximo começa vazio");
  assert.deepStrictEqual(erros, []); await ctx.close();
});
