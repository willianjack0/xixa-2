// Player e página inicial: alertas da época (padrão por ano e escolha salva na conta), vídeo do YouTube começando no minuto
// do link, vídeos do X/TikTok/Instagram, vertical escolhido no painel, várias categorias, "Hoje na história" e "Clássicos".
// Roda com arquivo explícito: node --test tests/front-player-prefs.test.js (precisa do Playwright; sem ele os testes são pulados).
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

let chromium = null;
for (const m of [process.env.PLAYWRIGHT_MODULE, "playwright"]) {
  if (!m) continue;
  try { ({ chromium } = require(m)); break; } catch { /* tenta o próximo */ }
}
const RAIZ = path.join(__dirname, "..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".json": "application/json" };
const servidor = () => new Promise((ok) => {
  const s = http.createServer((req, res) => {
    const arq = path.join(RAIZ, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": MIME[path.extname(arq)] || "application/octet-stream" });
    fs.createReadStream(arq).pipe(res);
  }).listen(0, "127.0.0.1", () => ok(s));
});
const ctxData = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(RAIZ, "data.js"), "utf8") + ";this.M=MEMES;this.Y=YEAR_INFO", ctxData);
const MEMES = ctxData.M;

// o que o banco devolve: o acervo do data.js, com o link do Pintinho trocado, Havaianas com o vídeo novo
// (a imagem antiga era captura do vídeo anterior), Cala Boca Galvão oculto e um meme novo cadastrado pelo MCP
function acervoDoBanco() {
  const itens = MEMES.filter((m) => m.id !== "cala-boca-galvao").map((m) => ({
    id: m.id, titulo: m.t, ano: m.y, data: m.date ? m.date + "T03:00:00.000Z" : null, categoria: m.c, tipo: m.tipo === "foto" ? "foto" : "video", raridade: m.r,
    emoji: m.e, descricao: m.d, autor: m.by || null, duracao: m.dur || null, youtube_id: m.yt || null, adicionado_em: m.added || null,
    midias: m.img ? [{ tipo: "imagem", caminho: m.img, origem_url: m.srcImg || null, credito_por: m.credit ? m.credit.by : null, credito_url: m.credit ? m.credit.url : ("https://www.youtube.com/watch?v=" + m.yt) }] : []
  }));
  itens.find((m) => m.id === "o-pintinho-piu").youtube_id = "AAAAAAAAAAA";
  itens.find((m) => m.id === "havaianas-de-pau").youtube_id = "BBBBBBBBBBB";
  itens.push({ id: "meme-do-mcp", titulo: "Meme Novo do MCP", ano: 2012, data: "2012-05-10T03:00:00.000Z", categoria: "Vídeos", tipo: "video", raridade: "Raro", emoji: "🤖", descricao: "Cadastrado pelo MCP.", autor: null, duracao: null, youtube_id: "CCCCCCCCCCC", adicionado_em: "2026-11-27", midias: [] });
  return itens;
}
// acervo do banco com os campos novos: minuto de início, vídeo de rede social, vertical escolhido e categorias extras
function acervo() {
  const it = acervoDoBanco();
  const m = it.find((x) => x.id === "o-pintinho-piu"); m.inicio = 90; m.categorias = ["Zoeira"];
  it.push({ id: "tiktok-teste", titulo: "Vídeo do TikTok", ano: 2021, data: "2021-03-02T03:00:00.000Z", categoria: "Vídeos", tipo: "video", raridade: "Raro", emoji: "🎵", descricao: "Teste.", youtube_id: null,
    video_url: "https://www.tiktok.com/@fulano/video/7234567890123456789", vertical: null, categorias: [], midias: [] });
  it.push({ id: "x-teste", titulo: "Vídeo do X", ano: 2010, data: "2010-06-02T03:00:00.000Z", categoria: "Vídeos", tipo: "video", raridade: "Raro", emoji: "🐦", descricao: "Teste.", youtube_id: null,
    video_url: "https://x.com/fulano/status/1234567890123", vertical: false, categorias: ["Esportes"], midias: [] });
  it.push({ id: "selo-teste", titulo: "Meme com selo", ano: 2009, data: "2009-05-02T03:00:00.000Z", categoria: "TV", tipo: "video", raridade: "Raro", emoji: "⚠️", descricao: "Teste.", youtube_id: "EEEEEEEEEEE",
    cuidado_tipo: "xenofobia", cuidado_nota: "A piada é sobre o sotaque nordestino.", categorias: [], midias: [] });
  { const r = it.find((x) => x.id === "cade-o-richard"); if (r) { r.cuidado_tipo = null; r.cuidado_nota = null; } }
  it.push({ id: "recente-teste", titulo: "Meme Recente", ano: new Date().getFullYear() - 1, data: null, categoria: "Vídeos", tipo: "video", raridade: "Raro", emoji: "🆕", descricao: "Teste.", youtube_id: "DDDDDDDDDDD", vertical: false, categorias: [], midias: [] });
  return it;
}
const opts = { skip: chromium ? false : "playwright não instalado" };
let srv, browser, base;
test.before(async () => {
  if (!chromium) return;
  srv = await servidor(); base = `http://127.0.0.1:${srv.address().port}`;
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
});
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });

async function abrir(url, { logado = true, prefs = {}, local = {}, espera = ".lt-it", relogio = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript((l) => { try { for (const [k, v] of Object.entries(l)) localStorage.setItem(k, v); } catch (e) { /* sem storage */ } }, local);
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  const json = (route, status, corpo) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(corpo) });
  const patches = [], avisos = [];
  await ctx.route("**/api/**", (route) => {
    const req = route.request(), u = new URL(req.url()), p = u.pathname;
    if (p === "/api/videos-bloqueados") { avisos.push(JSON.parse(req.postData() || "{}")); return json(route, 202, { ok: true }); }
    if (p === "/api/memes") { const it = acervo(); return json(route, 200, { total: it.length, itens: it }); }
    if (p === "/api/eu" && req.method() === "PATCH") { const c = JSON.parse(req.postData() || "{}"); patches.push(c); return json(route, 200, { usuario: { id: 1, apelido: "teste", ...prefs, ...c } }); }
    if (p === "/api/eu") return logado ? json(route, 200, { usuario: { id: 1, apelido: "teste", avatar_gato: null, avatar_url: null, cadastro_completo: true, sons_epoca: null, alertas_epoca: null, ...prefs }, patente: { id: "banda_larga", nome: "Banda larga", xp_minimo: 150, cor: "#2fbf5b" }, proxima_patente: null, papel: "usuario", moedas: 10, xp: 200, csrf: "t" }) : json(route, 401, { erro: "não autenticado" });
    if (p === "/api/links/aprovados") return json(route, 200, {});
    if (p === "/api/visita") return json(route, 200, { dia: "2026-11-27", primeira_visita_do_dia: false, xp_ganho: 0, pacotes_ganhos: [], carteira: { xp: 200, moedas: 10 } });
    return json(route, 404, { erro: "não mockado" });
  });
  const page = await ctx.newPage();
  const erros = [];
  page.on("pageerror", (e) => erros.push("pageerror: " + e.message));
  if (relogio) await page.clock.setFixedTime(relogio);
  await page.goto(base + url);
  await page.waitForSelector(espera);
  await page.waitForFunction(() => typeof MEMES !== "undefined" && MEMES.some((m) => m.id === "x-teste"));
  return { ctx, page, erros, patches, avisos };
}
const abrirMeme = (page, id) => page.evaluate((id) => openViewer(MEMES.find((m) => m.id === id)), id);

test("alertas da época: ligados nos antigos e desligados nos últimos 3 anos; o botão desliga, salva na conta e vale em todos", opts, async () => {
  const { ctx, page, erros, patches } = await abrir("/linha-do-tempo.html#2012");
  await page.waitForFunction(() => typeof SESSAO !== "undefined" && SESSAO);
  await abrirMeme(page, "meme-do-mcp");
  assert.strictEqual(await page.getAttribute('.vw [data-act="alr"]', "aria-pressed"), "true", "2012: ligados");
  assert.ok(await page.$('.vw [data-act="snd"]'), "sons da época continuam do lado");
  await page.evaluate(() => closeViewer());
  await abrirMeme(page, "recente-teste");
  assert.strictEqual(await page.getAttribute('.vw [data-act="alr"]', "aria-pressed"), "false", "últimos 3 anos: desligados por padrão");
  assert.strictEqual(await page.evaluate(() => alertaDaEpoca(document.querySelector(".vw"), MEMES.find((m) => m.id === "recente-teste"), false)), null);
  // YouTube de hoje já tem o sino de notificações no topo: é ele que liga os alertas (nada de um segundo sino ao lado)
  const sinos = await page.evaluate(() => { const lk = document.querySelector(".vw .yh5 .lk"); return lk ? { sinos: lk.querySelectorAll("svg.ico").length - lk.querySelectorAll("[data-act=snd] svg, [data-act=close] svg, i svg").length, nat: !!lk.querySelector('[data-act="alr"].nat'), soltos: lk.querySelectorAll("i:not([data-act])").length, acoes: lk.querySelectorAll("i[data-act=env], i[data-act=perf]").length } : null; });
  if (sinos) { assert.strictEqual(sinos.nat, true, "o sino do player é o botão de alertas"); assert.strictEqual(sinos.sinos, 1, "um sino só"); assert.strictEqual(sinos.soltos, 0, "nenhum ícone solto: o enviar funciona"); assert.strictEqual(sinos.acoes, 1, "só o enviar: o player não ganha ícone de perfil (fica como era o YouTube)"); }
  await page.click('.vw [data-act="alr"]');
  assert.strictEqual(await page.getAttribute('.vw [data-act="alr"]', "aria-pressed"), "true", "o sino liga os alertas");
  assert.ok(await page.$('.vw [data-act="alr"].nat') || !sinos, "continua sendo o sino do player depois do clique");
  await page.evaluate(() => closeViewer());
  await abrirMeme(page, "meme-do-mcp");
  await page.click('.vw [data-act="alr"]');
  assert.strictEqual(await page.getAttribute('.vw [data-act="alr"]', "aria-pressed"), "false");
  assert.strictEqual(await page.evaluate(() => document.activeElement && document.activeElement.dataset.act), "alr", "foco fica no botão");
  await page.waitForFunction((n) => true, patches.length);
  await page.waitForTimeout(200);
  assert.deepStrictEqual(patches.at(-1), { alertas_epoca: false }, "salvo na conta");
  assert.strictEqual(await page.evaluate(() => localStorage.getItem("ns_alertas")), "0");
  assert.strictEqual(await page.evaluate(() => alertasLigados(MEMES.find((m) => m.id === "pedala-robinho"))), false, "vale para todos os players");
  // sons da época também vão para a conta
  await page.click('.vw [data-act="snd"]');
  await page.waitForTimeout(200);
  assert.deepStrictEqual(patches.at(-1), { sons_epoca: false });
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("alertas: a escolha da conta vale em outro aparelho (até nos vídeos recentes); sem login fica neste navegador", opts, async () => {
  const a = await abrir("/linha-do-tempo.html#2012", { prefs: { alertas_epoca: true, sons_epoca: false }, local: { ns_alertas: "0", ns_snd: "1" } });
  await a.page.waitForFunction(() => localStorage.getItem("ns_alertas") === "1");
  assert.strictEqual(await a.page.evaluate(() => alertasLigados(MEMES.find((m) => m.id === "recente-teste"))), true);
  assert.strictEqual(await a.page.evaluate(() => SND.on), false, "sons desligados pela conta");
  await a.ctx.close();
  // conta sem escolha + escolha feita antes de entrar: leva para a conta
  const b = await abrir("/linha-do-tempo.html#2012", { local: { ns_alertas: "0" } });
  await b.page.waitForTimeout(400);
  assert.deepStrictEqual(b.patches, [{ alertas_epoca: false }]);
  await b.ctx.close();
  const c = await abrir("/linha-do-tempo.html#2012", { logado: false, local: { ns_alertas: "1", ns_convidado: "1" } });
  assert.strictEqual(await c.page.evaluate(() => alertasLigados(MEMES.find((m) => m.id === "recente-teste"))), true);
  assert.deepStrictEqual(c.patches, []);
  await c.ctx.close();
});

test("YouTube com minuto: o vídeo começa no segundo do link, o 'Assistir no YouTube' abre no mesmo ponto e o erro explica o motivo e avisa o painel", opts, async () => {
  const { ctx, page, erros, avisos } = await abrir("/linha-do-tempo.html#2012");
  await page.waitForFunction(() => MEMES.find((m) => m.id === "o-pintinho-piu").ini === 90);
  await abrirMeme(page, "o-pintinho-piu");
  assert.strictEqual(await page.evaluate(() => ytLink(MEMES.find((m) => m.id === "o-pintinho-piu"))), "https://www.youtube.com/watch?v=AAAAAAAAAAA&t=90s");
  await page.click(".vw .vp-big");
  assert.match(await page.getAttribute(".vw iframe.vp-yt", "src"), /\/embed\/AAAAAAAAAAA\?[^#]*&start=90&/);
  assert.match(await page.evaluate(() => motivoYT(150)), /fora do YouTube/); // 101/150: o próprio YouTube mostra o aviso no player (#294)
  assert.match(await page.evaluate(() => motivoYT(100)), /removido ou ficou privado/);
  // erro do YouTube: avisa o painel uma vez por meme (código válido só)
  await page.evaluate(() => { const m = MEMES.find((x) => x.id === "o-pintinho-piu"); avisarBloqueio(m, 150); avisarBloqueio(m, 150); avisarBloqueio(MEMES.find((x) => x.id === "meme-do-mcp"), 7); });
  await page.waitForTimeout(300);
  assert.deepStrictEqual(avisos, [{ meme_id: "o-pintinho-piu", codigo: 150 }]);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("vídeo do TikTok e do X: toca pelo player da rede, TikTok abre em pé; o X marcado como deitado no painel fica deitado", opts, async () => {
  const { ctx, page, erros } = await abrir("/linha-do-tempo.html#2012");
  const tk = await page.evaluate(() => { const m = MEMES.find((x) => x.id === "tiktok-teste"); return { rede: m.rede, vert: !!m.vert }; });
  assert.deepStrictEqual(tk, { rede: { tipo: "tiktok", url: "https://www.tiktok.com/@fulano/video/7234567890123456789" }, vert: true });
  await abrirMeme(page, "tiktok-teste");
  assert.ok(await page.$(".vw.vw-short"), "TikTok abre no player vertical");
  await page.click(".vw .vp-big");
  assert.match(await page.getAttribute(".vw iframe.vp-rede", "src"), /^https:\/\/www\.tiktok\.com\/player\/v1\/7234567890123456789\?/);
  await page.evaluate(() => closeViewer());
  await abrirMeme(page, "x-teste");
  assert.strictEqual(!!(await page.$(".vw.vw-short")), false, "deitado pelo painel");
  await page.click(".vw .vp-big");
  assert.match(await page.getAttribute(".vw iframe.vp-rede", "src"), /^https:\/\/platform\.twitter\.com\/embed\/Tweet\.html\?id=1234567890123&/);
  await page.evaluate(() => closeViewer());
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("várias categorias: o meme aparece no filtro da categoria extra (linha do tempo e categorias da home)", opts, async () => {
  const { ctx, page, erros } = await abrir("/linha-do-tempo.html#2010");
  await page.waitForSelector('.lt-ab[data-id="x-teste"]');
  await page.click('.lt-chips [data-c="Esportes"]');
  assert.ok(await page.$('.lt-ab[data-id="x-teste"]'), "aparece em Esportes (categoria extra)");
  assert.ok(await page.evaluate(() => temCat(MEMES.find((m) => m.id === "x-teste"), "Vídeos")), "e continua na principal");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

// um dia (mês-dia) com vários memes no acervo, para testar o carrossel do "Hoje na história"
const DIA_CHEIO = (() => { const n = {}; for (const m of acervo()) { const d = m.data && String(m.data).slice(0, 10); if (d && d.slice(8) !== "01") (n[d.slice(5)] ||= []).push(m.id); }
  return Object.entries(n).sort((a, b) => b[1].length - a[1].length)[0]; })();

test("página inicial: 'Hoje na história' só com memes do dia exato, um por slide, passando sozinho, com bolinhas", opts, async () => {
  const [md, ids] = DIA_CHEIO;
  assert.ok(ids.length >= 2, "o acervo de teste tem um dia com vários memes");
  const { ctx, page, erros } = await abrir("/index.html", { espera: "#today .hj-slide", relogio: new Date(`2026-${md}T15:00:00`) });
  const dots = await page.$$eval("#today .hj-dot", (l) => l.length);
  assert.strictEqual(dots, ids.length, "uma bolinha por meme deste dia");
  assert.strictEqual(!!(await page.$("#today .hj-a, #today .hj-nav")), false, "sem botões de ano");
  const ehDoDia = () => page.evaluate((md) => { const id = HJ.L[HJ.i].id; return MEMES.find((m) => m.id === id).date.slice(5) === md; }, md);
  assert.ok(await page.evaluate((md) => HJ.L.every((a) => a.date.slice(5) === md), md), "todos do mesmo dia e mês");
  assert.match(await page.textContent("#today .ago-b"), /^(há \d+ anos?|Hoje)$/);
  assert.match(await page.textContent("#today .folha"), /^(janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\d{1,2}\d{4}/i, "folhinha com mês, dia e ano");
  // clicar na bolinha leva ao slide dela
  const alvo = await page.$$eval("#today .hj-dot:not(.on)", (l) => l[0].dataset.hj);
  await page.click(`#today .hj-dot[data-hj="${alvo}"]`);
  await page.waitForTimeout(400);
  assert.strictEqual(await page.getAttribute(`#today .hj-dot[data-hj="${alvo}"]`, "aria-current"), "true");
  assert.ok(await ehDoDia());
  const tam = await page.$eval("#today .hj-dot", (b) => b.getBoundingClientRect().height);
  assert.ok(tam >= 44, "toque de 44 px na bolinha: " + tam);
  // passa sozinho (com o mouse e o foco fora)
  await page.evaluate(() => { document.activeElement && document.activeElement.blur(); });
  await page.mouse.move(1, 1);
  const i0 = await page.evaluate(() => HJ.i);
  await page.waitForFunction((i0) => HJ.i !== i0, i0, { timeout: 9000 });
  // dia sem meme: nunca mostra outro dia; avisa e passa memes aleatórios do acervo, com o ano de cada um
  await page.evaluate((md) => { window.__ALL = ALL; ALL = ALL.filter((a) => !a.date || a.date.slice(5) !== md); montarHoje(); pintarHoje(); }, md);
  const sem = await page.evaluate(() => ({ livre: HJ.livre, n: HJ.L.length, nota: document.querySelector("#today .hj-nota")?.textContent || "", selo: document.querySelector("#today .ago-b").textContent, folha: document.querySelector("#today .folha").textContent }));
  assert.ok(sem.livre && sem.n >= 1);
  assert.match(sem.nota, /^Nenhum meme do acervo caiu em \d+ de \w+ ainda/);
  assert.match(sem.selo, /^(há \d+ anos?|Hoje)$/);
  assert.match(sem.folha, /^Do acervo\d{4}/);
  await page.evaluate(() => { ALL = window.__ALL; renderPulse(); });
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

for (const w of [1900, 1280, 1000, 768, 390, 320]) test(`Hoje na história ${w}px: sem o contexto do meme, e nem o contexto nem o tamanho do título empurram o resto da página`, opts, async () => {
  const { ctx, page, erros } = await abrir("/index.html", { espera: "#today .hj-slide .hj-txt" });
  await page.setViewportSize({ width: w, height: 900 });
  const alturas = await page.evaluate(() => {
    const [a, b, c] = ALL.filter((m) => m.date), y = a.date;
    HJ.livre = false; HJ.L = [{ ...a, t: "Curto", d: "" }, { ...b, date: y, t: "Curto", d: "Contexto grande do meme. ".repeat(6) }, { ...c, date: y, t: "Um título de meme bem comprido que ocupa mais de uma linha do cartão", d: "Outro contexto." }, { ...c, date: y, t: "Título gigante ".repeat(20) }, { ...c, date: y, t: "K".repeat(150) }];
    return HJ.L.map((_, i) => { HJ.i = i; pintarHoje(); const t = document.querySelector("#today"); return { h: t.getBoundingClientRect().height, topo: t.getBoundingClientRect().top + scrollY, linha: document.querySelector("#tl").getBoundingClientRect().top + scrollY, texto: t.innerText, p: t.querySelectorAll(".hj-corpo p").length }; });
  });
  assert.ok(alturas.every((x) => x.p === 0 && !/contexto/i.test(x.texto)), "sem contexto");
  assert.ok(Math.max(...alturas.map((x) => x.h)) - Math.min(...alturas.map((x) => x.h)) < 1, "mesma altura: " + alturas.map((x) => x.h).join(", "));
  for (const k of ["topo", "linha"]) assert.ok(Math.max(...alturas.map((x) => x[k])) - Math.min(...alturas.map((x) => x[k])) < 1, `${k} não sai do lugar: ` + alturas.map((x) => x[k]).join(", "));
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("Hoje na história: brilho em volta do meme pulsa, muda de cor com o tema, acompanha a imagem e fica parado com menos movimento", opts, async () => {
  const { ctx, page, erros } = await abrir("/index.html", { espera: "#today .hj-slide .hj-txt" });
  const luz = () => page.evaluate(() => { const c = document.querySelector("#today .hj-corpo"), s = getComputedStyle(c, "::before"), t = c.querySelector(".tthumb").getBoundingClientRect(); return { anima: s.animationName, cor: s.boxShadow, dif: Math.abs(parseFloat(s.paddingTop) - t.height), clique: s.pointerEvents }; });
  const tema = (t) => page.evaluate((t) => { document.documentElement.dataset.theme = t; }, t);
  await page.emulateMedia({ reducedMotion: "no-preference" }); await tema("light"); const dia = await luz();
  assert.strictEqual(dia.anima, "hjBrilho"); assert.strictEqual(dia.clique, "none"); assert.ok(dia.dif < 1, "do tamanho da imagem: " + dia.dif);
  await tema("dark"); assert.notStrictEqual((await luz()).cor, dia.cor, "sol de dia, luar à noite");
  await page.emulateMedia({ reducedMotion: "reduce" }); assert.strictEqual((await luz()).anima, "none");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("linha do tempo imersiva: ligada por padrão; troca o cenário com a década; a chave desliga, salva na conta e liga de novo", opts, async () => {
  const { ctx, page, erros, patches } = await abrir("/index.html", { espera: "#imvBtn" });
  await page.waitForFunction(() => typeof SESSAO !== "undefined" && SESSAO);
  assert.strictEqual(await page.getAttribute("#imvBtn", "aria-checked"), "true");
  assert.ok(await page.$eval("#tl", (e) => !!e.dataset.dec), "imersiva por padrão");
  await page.click("#imvBtn");
  assert.strictEqual(await page.getAttribute("#imvBtn", "aria-checked"), "false");
  assert.strictEqual(await page.$eval("#tl", (e) => e.dataset.dec || null), null, "desligou: versão limpa");
  await page.waitForTimeout(200);
  assert.deepStrictEqual(patches.at(-1), { linha_imersiva: false }, "salvo na conta");
  await page.click("#imvBtn");
  assert.strictEqual(await page.getAttribute("#imvBtn", "aria-checked"), "true");
  for (const d of ["90", "2000", "2010", "2020"]) {
    await page.evaluate((d) => irDecada(d), d);
    assert.strictEqual(await page.$eval("#tl", (e) => e.dataset.dec), d);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sem rolagem lateral em " + d);
  }
  await page.click("#imvBtn");
  assert.strictEqual(await page.$eval("#tl", (e) => e.dataset.dec || null), null);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
  // a escolha da conta vale em outro aparelho (quem desligou continua com a versão limpa)
  const b = await abrir("/index.html", { espera: "#imvBtn", prefs: { linha_imersiva: false } });
  await b.page.waitForFunction(() => document.getElementById("imvBtn").getAttribute("aria-checked") === "false");
  assert.strictEqual(await b.page.$eval("#tl", (e) => e.dataset.dec || null), null);
  await b.ctx.close();
});

test("celular: a chave cabe no topo (escrito Imersão, 44 px) e o 'Ver todos os anos' desce para o pé da linha do tempo", opts, async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (r) => r.fulfill({ status: 401, contentType: "application/json", body: "{}" }));
  await ctx.addInitScript(() => { try { localStorage.setItem("ns_convidado", "1"); } catch (e) { /* */ } });
  const page = await ctx.newPage();
  await page.goto(base + "/index.html");
  await page.waitForSelector("#imvBtn");
  const b = await page.$eval("#imvBtn", (e) => { const r = e.getBoundingClientRect(); return { h: r.height, w: r.width, tx: getComputedStyle(e.querySelector(".tx")).display }; });
  assert.ok(b.h >= 44 && b.w >= 44, JSON.stringify(b)); assert.notStrictEqual(b.tx, "none", "mostra a palavra Imersão");
  assert.strictEqual(await page.$eval("#imvBtn", (e) => e.textContent.trim()), "Imersão", "sem emoji");
  assert.strictEqual(await page.$eval("#tl .sec-title > a", (e) => getComputedStyle(e).display), "none");
  assert.strictEqual(await page.$eval("#tl .vt-bottom", (e) => getComputedStyle(e).display), "flex");
  assert.ok(await page.$eval("#tl", (e) => !!e.dataset.dec), "imersiva por padrão também no celular");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await ctx.close();
});

test("selo de cuidado vindo do banco: tema novo (xenofobia) com nota, lei e ONGs; o banco tira o selo antigo do data.js", opts, async () => {
  const { ctx, page, erros } = await abrir("/linha-do-tempo.html#2009");
  const m = await page.evaluate(() => ({ s: MEMES.find((x) => x.id === "selo-teste").cuidado, r: (MEMES.find((x) => x.id === "cade-o-richard") || {}).cuidado || null }));
  assert.deepStrictEqual(m.s, { tipo: "xenofobia", nota: "A piada é sobre o sotaque nordestino." });
  assert.strictEqual(m.r, null, "selo tirado no painel some do site");
  await abrirMeme(page, "selo-teste");
  const txt = await page.textContent(".vw .cdo-in");
  assert.match(txt, /contém xenofobia/); assert.match(txt, /sotaque nordestino/); assert.match(txt, /procedência/);
  assert.ok(await page.$('.vw .cdo-in a[href="https://www.missaonspaz.org"]'));
  for (const t of ["racismo", "lgbtfobia", "machismo", "capacitismo", "xenofobia", "intolerancia_religiosa", "gordofobia", "etarismo", "suicidio", "adulto"])
    assert.ok(await page.evaluate((t) => !!(CUIDADO[t] && CUIDADO[t].lei && CUIDADO[t].orgs.length), t), t);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("selo +18: aviso próprio (Proibido para menores de 18), botão 'Tenho 18 anos ou mais' e selo +18 na miniatura", opts, async () => {
  const { ctx, page, erros } = await abrir("/linha-do-tempo.html#2009");
  await page.evaluate(() => { MEMES.find((x) => x.id === "selo-teste").cuidado = { tipo: "adulto", nota: "Tem palavrão pesado e nudez." }; });
  await abrirMeme(page, "selo-teste");
  const txt = await page.textContent(".vw .cdo-in");
  assert.match(txt, /Proibido para menores de 18/); assert.match(txt, /maiores de 18 anos/); assert.match(txt, /Classificação indicativa/);
  assert.doesNotMatch(txt, /É crime/);
  // vídeo de outra plataforma: o aviso diz que quem verifica a idade é a plataforma (ECA Digital: autodeclaração não basta)
  if (await page.evaluate(() => !!plataformaDoMeme(MEMES.find((x) => x.id === "selo-teste")))) { assert.match(txt, /Quem confere a sua idade/); assert.match(txt, /ECA Digital/); }
  assert.match(await page.textContent(".vw .cdo-ver"), /Tenho 18 anos ou mais/);
  assert.strictEqual(await page.textContent(".vw .cdo-in .cdo-18b"), "+18");
  if (process.env.SHOT) { await page.waitForTimeout(900); await page.screenshot({ path: process.env.SHOT }); }
  await page.click(".vw .cdo-ver");
  await page.evaluate(() => closeViewer());
  assert.strictEqual(await page.evaluate(() => seloNome(MEMES.find((x) => x.id === "selo-teste"))), "Proibido para menores de 18");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("aviso de suicídio no celular: o CVV aparece inteiro, antes de tudo e acima dos botões; a lei fala de quem incentiva", opts, async () => {
  const { ctx, page, erros } = await abrir("/linha-do-tempo.html#2009"); await page.setViewportSize({ width: 390, height: 760 });
  await page.evaluate(() => { MEMES.find((x) => x.id === "selo-teste").cuidado = { tipo: "suicidio", nota: "Piada com o tema." }; }); await abrirMeme(page, "selo-teste"); await page.waitForTimeout(500);
  const r = await page.evaluate(() => { const c = document.querySelector(".vw .cdo-in"), a = c.querySelector(".cdn-apoio").getBoundingClientRect(); return { primeiro: c.querySelector(".cdn-bd").firstElementChild.className, visivel: a.bottom <= c.querySelector(".cdo-ver").getBoundingClientRect().top, lei: c.querySelector(".cdn-lei summary").textContent }; });
  assert.deepStrictEqual(r, { primeiro: "cdn-apoio", visivel: true, lei: "Incentivar o suicídio é crime" });
  assert.deepStrictEqual(erros, []); await ctx.close();
});

test("aviso +18: vídeo que toca no nosso player não promete verificação de idade da plataforma", opts, async () => {
  const { ctx, page } = await abrir("/linha-do-tempo.html#2009");
  const t = await page.evaluate(() => { const c = { tipo: "adulto" }, x = { tipo: "x" }; return [{ yt: "a", cuidado: c }, { rede: x, cuidado: c }, { rede: x, mp4: { src: "v" }, cuidado: c }].map((m) => /Quem confere a sua idade/.test(cuidadoAvisoHTML(m))); });
  assert.deepStrictEqual(t, [true, true, false]); await ctx.close();
});
