// Aba "Moderação" do seppzone (conversão Stitch): seções numeradas com contagem, cartões em grade,
// sem rolagem lateral a 360/768/1280 em claro e escuro, só tokens do tema. API mockada via page.route.
// Roda com: node --test tests/front-admin-moderacao.test.js  (PLAYWRIGHT_MODULE=/caminho/node_modules/playwright)
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const RAIZ = path.join(__dirname, "..");
const ler = (f) => fs.readFileSync(path.join(RAIZ, f), "utf8");

test("moderacao.css: só tokens do tema (nada de cor fixa), fontes >= 12px e alvo 44px; index liga o css e sobe o ?v=", () => {
  const css = ler("seppzone/admin-moderacao.css");
  assert.ok(!/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/.test(css.replace(/\/\*[\s\S]*?\*\//g, "")), "cor fixa no css da aba");
  for (const m of css.matchAll(/font(?:-size)?:[^;}]*?(\d+(?:\.\d+)?)px/g)) assert.ok(Number(m[1]) >= 12, "fonte < 12px: " + m[0]);
  assert.match(css, /min-height:44px/);
  assert.match(ler("seppzone/index.html"), /admin-moderacao\.css\?v=([2-9]|\d{2,})"/);
});

test("admin.js: a aba Moderação segue sem innerHTML e mantém as rotas", () => {
  const js = ler("seppzone/admin.js");
  const i = js.indexOf("// ---------- Moderação ----------"), f = js.indexOf("// ---------- Usuários ----------");
  const b = js.slice(i, f);
  assert.ok(i > 0 && f > i);
  assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML/.test(b));
  for (const r of ["/api/mod/fila", "/api/mod/remocoes", "/api/mod/arte/envios"]) assert.ok(b.includes(r), r);
});

let chromium = null;
for (const m of [process.env.PLAYWRIGHT_MODULE, "playwright"]) { if (!m) continue; try { ({ chromium } = require(m)); break; } catch { /* próximo */ } }
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml" };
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
const agora = Date.now();
const DADOS = {
  fila: [1, 2, 3].map((n) => ({ id: n, titulo: "Envio número " + n + " com um título bem comprido para quebrar linha", ano: 2012, categoria: "Memes", url: "https://exemplo.com/" + n, descricao: "desc " + n, criado_em: "2026-11-20T10:00:00Z", autor: "Carla", meu_voto: null, votos: n - 1 })),
  artes: [{ id: "a1", carta_nome: "Carta Rara", colecao_nome: "Clássicos", raridade: "Raro", autor: "Zé", criado_em: "2026-11-20T10:00:00Z", largura: 600, altura: 800, bytes: 20480, outros_pendentes: 1, carta_ja_tem_arte: false }],
  remocoes: [
    { id: 1, meme_id: "nyan", meme_titulo: "Nyan Cat", status: "aberta", solicitante: "Maria", contato: "m@x.com", motivo: "É meu", criado_em: "2026-11-20T10:00:00Z", prazo_em: new Date(agora + 36e5 * 40).toISOString(), atrasada: false },
    { id: 2, meme_id: "velho", meme_titulo: "Velho", status: "aberta", solicitante: "João", contato: null, motivo: null, criado_em: "2026-11-10T10:00:00Z", prazo_em: new Date(agora - 36e5).toISOString(), atrasada: true }
  ]
};
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");

async function abrir({ largura = 1280, tema = "light" } = {}) {
  const ctx = await browser.newContext({ viewport: { width: largura, height: 900 } });
  await ctx.addInitScript((t) => { try { localStorage.setItem("ns_theme", t); } catch (e) { /* */ } }, tema);
  await ctx.route((url) => url.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (route) => {
    const p = new URL(route.request().url()).pathname;
    if (p === "/api/mod/arte/envios/a1/arquivo") return route.fulfill({ status: 200, contentType: "image/png", body: PNG });
    if (p === "/api/mod/fila") return json(route, 200, { itens: DADOS.fila });
    if (p === "/api/mod/arte/envios") return json(route, 200, { itens: DADOS.artes, total: DADOS.artes.length });
    if (p === "/api/mod/remocoes") return json(route, 200, { itens: DADOS.remocoes });
    if (p === "/api/eu") return json(route, 200, { usuario: { id: 1, apelido: "Ana" }, papel: "admin", csrf: "tok", moedas: 1, xp: 1 });
    if (p === "/api/mod/memepedia/pendentes") return json(route, 200, { itens: [{ id: 9, meme_id: "nyan", titulo: "Nyan", ano: 2011, campo: "origem", texto: "Um texto novo.", fonte: null, autor: "bia", criado_em: "2026-11-21T10:00:00Z", texto_atual: null }] });
    if (p === "/api/admin/links") return json(route, 200, { items: [["pendente", 1], ["pendente", 2], ["aprovado", 3]].map(([status, id]) => ({ id, meme_id: "meme-" + id, yt: "AAAAAAAAAA" + id, autor: "leo", status, criado_em: "2026-11-21T10:00:00Z" })) });
    return json(route, 200, { items: [], itens: [] });
  });
  const page = await ctx.newPage();
  const erros = []; page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + "/seppzone/#moderacao");
  await page.waitForSelector("#p-moderacao .mod-rem-s .item", { timeout: 8000 });
  return { ctx, page, erros };
}

test("moderação: seções numeradas com contagem, mesma informação e ações", opts, async () => {
  const { ctx, page, erros } = await abrir();
  assert.deepStrictEqual(await page.$$eval("#p-moderacao .mod-sec>h2", (n) => n.map((x) => x.textContent.trim())),
    ["Fila de envios3 para você votar", "Edições da Memepédia1 pendente", "Sugestões de link2 pendentes", "Artes de figurinhas1 pendente", "Pedidos de remoção2 abertas", "Recusados"]);
  assert.strictEqual(await page.$$eval("#p-moderacao .mod-fila .item", (n) => n.length), 3);
  assert.strictEqual(await page.$$eval("#p-moderacao .mod-fila .item button", (n) => n.length), 12, "4 votos por envio");
  assert.strictEqual(await page.$$eval("#p-moderacao .mod-artes .item button", (n) => n.map((b) => b.textContent).join()), "Aprovar,Rejeitar");
  assert.strictEqual(await page.$$eval("#p-moderacao .mod-rem-s .item.atrasada", (n) => n.length), 1);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("moderação: semelhantes com porcentagem, top 4, link do meme e voto de duplicado com o motivo preenchido", opts, async () => {
  const antes = DADOS.fila[0].semelhantes;
  DADOS.fila[0].semelhantes = [
    { tipo: "meme", id: "para-nossa-alegria", titulo: "Para nossa alegria", ano: 2012, imagem: null, youtube_id: "I8MC6-BuU28", pct: 97, nivel: "duplicado", motivos: ["título igual", "mesmo ano"] },
    { tipo: "envio", id: 9, titulo: "Para nossa alegria (outro envio)", ano: 2012, imagem: null, youtube_id: null, pct: 72, nivel: "parecido", motivos: ["título 80% parecido"] },
    { tipo: "meme", id: "nossa", titulo: "Nossa senhora", ano: 2011, imagem: "midias/x.webp", youtube_id: null, pct: 41, nivel: "baixo", motivos: [] }
  ];
  DADOS.fila[0].conferencia = { resposta: "outro_meme", nota: "é a versão remix", maior_pct: 97, na_fila: false, viu: [{ id: "para-nossa-alegria", titulo: "Para nossa alegria", ano: 2012, pct: 97, nivel: "duplicado" }] };
  DADOS.fila[2].semelhantes = [{ tipo: "meme", id: "fraco", titulo: "Meme distante", ano: 2009, imagem: null, youtube_id: null, pct: 45, nivel: "baixo", motivos: ["mesma categoria"] }];
  DADOS.fila[1].conferencia = { resposta: "sem_resposta", nota: null, maior_pct: 70, na_fila: true, viu: [{ id: "x", titulo: "Outro", ano: 2010, pct: 70, nivel: "parecido" }] };
  const { ctx, page, erros } = await abrir({ largura: 360 });
  await page.$$eval("#p-moderacao .mod-fila .mod-sem", (l) => l.forEach((d) => { d.open = true; }));
  let voto = null;
  await page.route("**/api/mod/fila/1/voto", (r) => { voto = JSON.parse(r.request().postData() || "{}"); return json(r, 200, { ok: true }); });
  const bloco = "#p-moderacao .mod-fila .item:first-child .mod-sem";
  assert.match(await page.textContent(bloco + " .mod-sem-top"), /97% · Provável duplicado.*Para nossa alegria.*2012/);
  assert.strictEqual(await page.$$eval(bloco + " .mod-sem-it", (n) => n.length), 2, "com provável duplicado, o pouco parecido (41%) sai da lista");
  const fraco = "#p-moderacao .mod-fila .item:nth-child(3) .mod-sem";
  assert.match(await page.textContent(fraco), /45%.*Meme distante/s);
  assert.strictEqual(await page.$$eval(fraco + " button", (n) => n.length), 0, "abaixo de 60% não tem Duplicado deste");
  assert.strictEqual(await page.$eval(bloco + " .mod-sem-it a", (a) => a.getAttribute("href")), "/meme/para-nossa-alegria");
  assert.match(await page.textContent(bloco + " .mod-sem-it:nth-child(2)"), /72%.*na fila/);
  assert.strictEqual(await page.textContent("#p-moderacao .mod-fila .item:nth-child(2) .mod-sem"), "Nenhum meme parecido.", "sem semelhantes: uma linha, para os cartões ficarem iguais");
  assert.match(await page.textContent("#p-moderacao .mod-fila .item:nth-child(2) .mod-selos"), /Não respondeu se é outro meme/);
  assert.match(await page.textContent("#p-moderacao .mod-fila .item:first-child .mod-conf"), /viu Para nossa alegria \(97%\) e respondeu que é outro meme.*versão remix/s);
  assert.match(await page.textContent("#p-moderacao .mod-fila .item:nth-child(2) .mod-conf.alerta"), /sem responder.*envio muito parecido na fila/s);
  assert.strictEqual(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "rolagem horizontal");
  await page.click(bloco + " .mod-sem-it:first-child button");
  await page.waitForFunction(() => true);
  for (let t = 0; t < 40 && !voto; t++) await page.waitForTimeout(50);
  assert.deepStrictEqual(voto, { voto: "duplicado", duplicado_de: { tipo: "meme", id: "para-nossa-alegria" } });
  assert.deepStrictEqual(erros, []);
  DADOS.fila[0].semelhantes = antes; delete DADOS.fila[2].semelhantes; delete DADOS.fila[0].conferencia; delete DADOS.fila[1].conferencia;
  await ctx.close();
});

for (const tema of ["light", "dark"]) {
  for (const largura of [360, 768, 1280]) {
    test(`moderação ${largura}px ${tema}: sem rolagem lateral, alvos >= 44px (celular), colunas da grade`, opts, async () => {
      const { ctx, page } = await abrir({ largura, tema });
      assert.strictEqual(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "rolagem horizontal");
      const col = await page.$eval("#p-moderacao .mod-fila .mod-grade", (g) => getComputedStyle(g).gridTemplateColumns.split(" ").length);
      if (largura === 360) assert.strictEqual(col, 1);
      if (largura === 768) assert.ok(col >= 1 && col <= 2, "colunas: " + col);
      if (largura === 1280) assert.ok(col >= 2, "colunas: " + col);
      if (largura === 360) {
        const peq = await page.$$eval("#p-moderacao button, #p-moderacao select, #p-moderacao textarea", (n) => n.filter((e) => e.getBoundingClientRect().height && e.getBoundingClientRect().height < 43.5).length);
        assert.strictEqual(peq, 0);
      }
      assert.notStrictEqual(await page.$eval("#p-moderacao .mod-item", (e) => getComputedStyle(e).backgroundColor), "rgba(0, 0, 0, 0)");
      await ctx.close();
    });
  }
}

test("fila: o que você já votou não aparece; ao votar, o envio sai na hora, sem apagar o que foi escrito nos outros", opts, async () => {
  const base0 = DADOS.fila; DADOS.fila = base0.map((x, k) => ({ ...x, semelhantes: undefined, conferencia: undefined, meu_voto: k === 1 ? "aprovado" : null }));
  try {
    const { ctx, page, erros } = await abrir();
    let consultas = 0; page.on("request", (r) => { if (/\/api\/mod\/fila$/.test(r.url())) consultas++; });
    await page.route("**/api/mod/fila/*/voto", (r) => json(r, 200, { ok: true }));
    const itens = () => page.$$eval("#p-moderacao .mod-fila .mod-item h3", (l) => l.map((x) => x.textContent.slice(0, 14)));
    assert.deepStrictEqual(await itens(), ["Envio número 1", "Envio número 3"]);
    assert.match(await page.textContent(".mod-fila .mod-votei"), /^1 envio já tem o seu voto/);
    assert.strictEqual(await page.textContent(".mod-fila .mod-cont"), "2 para você votar");
    await page.click(".mod-item:nth-child(2) .mod-motivo summary"); await page.fill(".mod-item:nth-child(2) textarea", "rascunho");
    await page.click(".mod-item:nth-child(1) button:has-text('Aprovar')");
    await page.waitForFunction(() => document.querySelectorAll(".mod-fila .mod-item").length === 1);
    assert.strictEqual(await page.inputValue(".mod-fila textarea"), "rascunho"); assert.strictEqual(consultas, 0, "não recarrega a fila");
    assert.match(await page.textContent(".mod-fila .mod-votei"), /^2 envios já têm o seu voto/);
    assert.strictEqual(await page.textContent(".nav-selo"), "1");
    await page.click(".mod-item button:has-text('Rejeitar')"); await page.click("dialog[open] label:has-text('Não é um meme')"); await page.click("dialog[open] button[type=submit]");
    await page.waitForFunction(() => /Você já votou em tudo/.test(document.querySelector(".mod-fila").textContent));
    assert.strictEqual(await page.$eval(".nav-selo", (e) => e.hidden), true); assert.deepStrictEqual(erros, []);
    await ctx.close();
  } finally { DADOS.fila = base0; }
});

test("fila: cartões padronizados (mesma altura, capa 16:9 e votos alinhados), com texto curto, longo, imagem e selo", opts, async () => {
  const base0 = DADOS.fila; const b = { ...base0[0], semelhantes: undefined, conferencia: undefined };
  DADOS.fila = [{ ...b, id: 1, titulo: "Curto", descricao: null }, { ...b, id: 2, titulo: "Título enorme ".repeat(12), descricao: "texto ".repeat(200), cuidado_tipo: "gordofobia", categorias: ["TV", "Música", "Zoeira", "Esportes"] },
    { ...b, id: 3, tipo: "imagem", imagem: "avatar-ns.png", url: null, semelhantes: [{ tipo: "meme", id: "a", titulo: "Outro ".repeat(15), ano: 2010, pct: 95, nivel: "duplicado", motivos: [] }] }];
  try {
    for (const [largura, tema] of [[1280, "light"], [1280, "dark"], [360, "light"]]) {
      const { ctx, page } = await abrir({ largura, tema });
      const m = await page.$$eval(".mod-fila .mod-item", (l) => l.map((x) => { const r = x.getBoundingClientRect(), c = x.querySelector(".mod-capa").getBoundingClientRect(), a = x.querySelector(".acts").getBoundingClientRect(); return [r.height, c.width / c.height, r.bottom - a.top].map((n) => Math.round(n * 10) / 10); }));
      for (const x of m) { assert.ok(Math.abs(x[0] - m[0][0]) <= 2, JSON.stringify(m)); assert.ok(Math.abs(x[1] - 16 / 9) < .1); assert.ok(Math.abs(x[2] - m[0][2]) <= 1); }
      await ctx.close();
    }
  } finally { DADOS.fila = base0; }
});

test("moderação: mensagem de recusa aparece para a equipe na fila e em Recusados; rejeitar pede a mensagem", opts, async () => {
  DADOS.fila[0].cuidado_tipo = "gordofobia"; DADOS.fila[0].recusas = [{ quem: "moda", voto: "rejeitado", motivo: "O vídeo é gringo.", em: "2026-11-21T10:00:00Z" }];
  const { ctx, page, erros } = await abrir({ largura: 360 }); let voto = null;
  await page.route("**/api/mod/fila/2/voto", (r) => { voto = JSON.parse(r.request().postData() || "{}"); return json(r, 200, { ok: true }); });
  assert.match(await page.textContent("#p-moderacao .mod-fila .item:nth-child(1) .mod-recusas"), /moda.*Rejeitado.*O vídeo é gringo/);
  assert.strictEqual(!!(await page.$("#p-moderacao .mod-fila .item:nth-child(2) .mod-recusas")), false);
  // com selo e mensagem de recusa juntos, o selo aparece inteiro e a mensagem fica embaixo dele
  const selo = await page.$eval("#p-moderacao .mod-fila .item:nth-child(1) .mod-selos", (e) => { const c = e.querySelector(".chip"), m = e.querySelector(".mod-recusas"); return { cortado: c.scrollWidth > c.clientWidth, embaixo: m.getBoundingClientRect().top >= c.getBoundingClientRect().bottom }; });
  assert.deepStrictEqual(selo, { cortado: false, embaixo: true });
  await page.route("**/api/mod/recusados", (r) => json(r, 200, { itens: [{ id: 5, titulo: "Recusado", ano: 2010, status: "rejeitado", autor: "bia", decidido_em: "2026-11-21T10:00:00Z", recusas: [{ quem: "moda", voto: "rejeitado", motivo: "Já existe", em: "2026-11-21T10:00:00Z" }] }] }));
  assert.strictEqual(await page.isVisible(".mod-recs-s .mod-recusado"), false); await page.click(".mod-recs-s button"); await page.waitForSelector(".mod-recusado"); assert.match(await page.textContent(".mod-recusado"), /Já existe/);
  await page.click(".mod-recs-s button"); assert.strictEqual(await page.isVisible(".mod-recusado"), false, "esconde de novo");
  await page.click("#p-moderacao .mod-fila .item:nth-child(2) .acts .bad");
  // motivos prontos, com o "i" que explica cada um; "Outro motivo" obriga a escrever
  assert.strictEqual(await page.locator("dialog[open] .rec-op").count(), 12); assert.strictEqual(await page.isDisabled("dialog[open] button[type=submit]"), true); assert.strictEqual(await page.isVisible(".rec-i"), false);
  await page.click(".rec-bi"); assert.strictEqual(await page.locator(".rec-i dt").count(), 12); assert.match(await page.textContent(".rec-i"), /criado pela própria pessoa que mandou, ou quase não tem visualizações/);
  if (process.env.FOTO) { await page.setViewportSize({ width: 390, height: 844 }); await page.screenshot({ path: process.env.FOTO + "-i.png" }); }
  await page.click(".rec-bi"); await page.click("dialog[open] label:has-text('Outro motivo')"); await page.click("dialog[open] button[type=submit]"); assert.match(await page.textContent(".rec-er"), /Escreva o motivo/); assert.strictEqual(voto, null);
  await page.click("dialog[open] label:has-text('Não é brasileiro')"); assert.match(await page.textContent("dialog[open] .dup-pv"), /não poderá ser enviado de novo/); await page.fill("dialog[open] textarea", "É argentino.");
  if (process.env.FOTO) { await page.$eval("dialog[open] .corpo", (e) => e.scrollTo(0, 0)); await page.screenshot({ path: process.env.FOTO + "-mod.png" }); await page.setViewportSize({ width: 1280, height: 900 }); await page.screenshot({ path: process.env.FOTO + "-pc.png" }); await page.setViewportSize({ width: 360, height: 900 }); }
  assert.ok(await page.$eval("dialog[open]", (d) => d.scrollWidth <= d.clientWidth + 1)); await page.click("dialog[open] button[type=submit]");
  for (let i = 0; i < 40 && !voto; i++) await page.waitForTimeout(50);
  assert.deepStrictEqual(voto, { voto: "rejeitado", motivo: "É argentino.", motivo_tipo: "nao-brasileiro" });
  // "Entendi, não mostrar novamente": o "i" some e não volta neste navegador
  await page.click("#p-moderacao .mod-fila .item .acts .bad"); await page.click(".rec-bi"); await page.click(".rec-i button"); assert.strictEqual(await page.locator(".rec-bi, .rec-i").count(), 0); await page.click("dialog[open] footer .b:not(.bad)");
  await page.click("#p-moderacao .mod-fila .item .acts .bad"); assert.strictEqual(await page.locator(".rec-bi, .rec-i").count(), 0); await page.keyboard.press("Escape");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); assert.deepStrictEqual(erros, []);
  delete DADOS.fila[0].cuidado_tipo; delete DADOS.fila[0].recusas; await ctx.close();
});

test("moderação: recusados só são buscados no clique; sugestão de link é decidida ali mesmo", opts, async () => {
  for (const largura of [360, 1280]) {
    const { ctx, page, erros } = await abrir({ largura, tema: largura === 360 ? "dark" : "light" }); let pediu = 0, dec = null;
    await page.route("**/api/mod/recusados", (r) => { pediu++; return json(r, 200, { itens: [] }); });
    await page.route("**/api/admin/links/2", (r) => { dec = r.request().postData(); return json(r, 200, { ok: true }); });
    assert.strictEqual(await page.$$eval(".mod-link", (l) => l.length), 2, "só as pendentes"); assert.strictEqual(pediu, 0);
    assert.strictEqual(await page.$eval("#p-moderacao .mod-sec:last-child>h2", (e) => e.textContent), "Recusados");
    assert.ok(await page.$$eval(".mod-link", (l) => l.every((x) => { const a = x.getBoundingClientRect(), b = x.querySelector(".mod-capa-r").getBoundingClientRect(); return b.left >= a.left && b.right <= a.right && b.top >= a.top && b.bottom <= a.bottom; })), "a etiqueta fica dentro do cartão");
    if (process.env.SHOT) { await page.$eval(".mod-links", (e) => e.scrollIntoView({ block: "center" })); await page.waitForTimeout(200); await (await page.$(".mod-links")).screenshot({ path: `${process.env.SHOT}-lk-${largura}.png` }); }
    await page.click(".mod-link:nth-child(2) .b.ok"); await page.waitForFunction(() => document.querySelectorAll(".mod-link").length === 1); assert.strictEqual(dec, '{"status":"aprovado"}');
    assert.strictEqual(await page.textContent(".mod-links .mod-cont"), "1 pendente");
    await page.click(".mod-recs-s button"); await page.waitForSelector(".mod-recs-s .estado:not([role=status])"); assert.strictEqual(pediu, 1);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}-mod-${largura}.png`, fullPage: true });
    assert.deepStrictEqual(erros, []); await ctx.close();
  }
});

for (const largura of [1280, 390]) test(`moderação: Duplicado pergunta de qual, procura no site e na fila e mostra o que a pessoa vai ler (${largura}px)`, opts, async () => {
  const antes = DADOS.fila; const b = { ...antes[2], id: 30, titulo: "Chinelo de madeira", semelhantes: [
    { tipo: "envio", id: "12", titulo: "Chinelo voador", ano: 2004, imagem: null, youtube_id: null, pct: 72, nivel: "parecido", motivos: [], status: "aberto" }, { tipo: "envio", id: "31", titulo: "Chegou depois", ano: 2004, pct: 70, nivel: "parecido", motivos: [], status: "aberto" }, { tipo: "meme", id: "oculto", titulo: "Escondido", ano: 2004, pct: 66, nivel: "parecido", motivos: [], status: "oculto" }] };
  DADOS.fila = [b]; const { page, ctx } = await abrir({ largura }), votos = [], buscas = [];
  try {
    await page.route("**/api/mod/fila/30/**", (r) => { const u = new URL(r.request().url()); if (/duplicados$/.test(u.pathname)) { buscas.push(u.searchParams.get("busca")); return json(r, 200, { itens: [{ tipo: "meme", id: "havaianas-de-pau", titulo: "Havaianas <b>de Pau</b>", ano: 2004, imagem: "avatar-ns.png", youtube_id: null }] }); } votos.push(r.request().postDataJSON()); return json(r, 200, { ok: true, decidido: null, votos: 1 }); });
    await page.goto(base + "/seppzone/#moderacao"); await page.reload(); const bt = page.locator(".mod-item .acts .b", { hasText: "Duplicado" }); await bt.click();
    const d = page.locator("dialog[open]"), ok = d.getByRole("button", { name: "Marcar como duplicado" }); assert.ok(await ok.isDisabled()); assert.deepStrictEqual(await d.locator(".dup-op b").allTextContents(), ["Chinelo voador"], "nem o que chegou depois, nem o oculto");
    await d.getByText("Chinelo voador").click(); assert.match(await d.locator(".dup-pv").textContent(), /Outra pessoa já havia enviado este mesmo meme primeiro, e ele está na fila de aprovação/); assert.ok(!(await d.locator(".dup-pv").textContent()).includes("voador"));
    await d.getByLabel("Procurar no site e na fila").fill("havaianas"); await d.locator(".dup-op", { hasText: "Havaianas" }).click(); assert.strictEqual(await d.locator(".dup-op b b").count(), 0, "título é texto"); assert.match(await d.locator(".dup-pv").textContent(), /já está no site.*Havaianas/); assert.deepStrictEqual(buscas, ["havaianas"]);
    assert.ok(await page.evaluate(() => { const x = document.querySelector("dialog[open]").getBoundingClientRect(); return x.left >= 0 && x.right <= innerWidth && x.bottom <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth; }));

    await ok.click(); await page.waitForFunction(() => !document.querySelector("dialog[open]")); for (let i = 0; i < 40 && !votos.length; i++) await page.waitForTimeout(50); /* o voto sai logo depois de a janela fechar */ assert.deepStrictEqual(votos, [{ voto: "duplicado", duplicado_de: { tipo: "meme", id: "havaianas-de-pau" } }]);
  } finally { DADOS.fila = antes; await ctx.close(); }
});
