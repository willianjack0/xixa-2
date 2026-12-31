// Front ligado à economia da API (API mockada com page.route): visita 1x, cabeçalho vindo da carteira,
// pacote sem spoiler, compra sem moedas (402), repetida com Trocar (sem converter), 401 redireciona, limpeza do localStorage antigo.
// Roda com arquivo explícito: node --test tests/front-economia.test.js
// Precisa do Playwright (npm i playwright; npx playwright install chromium). Sem ele os testes são pulados.
// Se estiver instalado fora do projeto: PLAYWRIGHT_MODULE=/caminho/node_modules/playwright
// Navegador já baixado em outro lugar: CHROMIUM_PATH=/caminho/chrome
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
const TIPOS_MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".json": "application/json" };
const servidor = () => new Promise((ok) => {
  const s = http.createServer((req, res) => {
    const arq = path.join(RAIZ, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": TIPOS_MIME[path.extname(arq)] || "application/octet-stream" });
    fs.createReadStream(arq).pipe(res);
  }).listen(0, "127.0.0.1", () => ok(s));
});

// coleções do data.js (ids das cartas: <colecao>-<i>, igual ao servidor)
const ctxData = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(RAIZ, "data.js"), "utf8") + ";this.C=COLLECTIONS", ctxData);
const COLECOES = ctxData.C;
// a carta pode ter id próprio no data.js (x.id); sem ele, vale a posição
const idCarta = (c, x, i) => x.id || `${c.id}-${i}`;

const opts = { skip: chromium ? false : "playwright não instalado" };
let srv, browser, base;
test.before(async () => {
  if (!chromium) return;
  srv = await servidor(); base = `http://127.0.0.1:${srv.address().port}`;
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
});
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });

const PAT = { id: "banda_larga", nome: "Banda larga", xp_minimo: 150, cor: "#2fbf5b" };
const PROX = { id: "colaborador", nome: "Colaborador", xp_minimo: 500, cor: "#2f86ff", faltam: 300 };
const TIPOS = [
  { id: "diario", nome: "Pacote Diário", descricao: "grátis", preco: 0, cartas: 5, chances: { Comum: 44, Relevante: 26, Raro: 15, "Relíquia": 9, "Lendário": 5, "Mítico": 1 }, garantia: null, escopo: "todas", gratis: true, comprar: false, icone: "pack", gradiente: "linear-gradient(160deg,#25aae3,#0b4f6e)" },
  { id: "boas", nome: "Boas-vindas", descricao: "uma vez", preco: 0, cartas: 5, chances: { Comum: 44, Raro: 56 }, garantia: "Raro", escopo: "todas", gratis: true, comprar: false, icone: "cat", gradiente: "linear-gradient(160deg,#2a6bff,#0a1a50)" },
  { id: "classico", nome: "Pacote Clássico", descricao: "5 cartas", preco: 150, cartas: 5, chances: { Comum: 44, Relevante: 26, Raro: 15, "Relíquia": 9, "Lendário": 5, "Mítico": 1 }, garantia: null, escopo: "todas", gratis: false, comprar: true, icone: "star", gradiente: "linear-gradient(160deg,#8a1d5a,#2a0618)" }
];

/** API falsa com estado. `log` guarda a ordem das chamadas. */
function criarApi(over = {}) {
  const st = {
    moedas: 123, xp: 200, patente: PAT, proxima: PROX,
    pacotes: [{ tipo: "boas", nome: "Boas-vindas", colecao_id: null, quantidade: 1 }],
    qtd: {}, comprar402: false, abrir402: false, euStatus: 200, carteiraStatus: 200, log: [], ...over
  };
  const n = (k) => st.log.filter((x) => x === k).length;
  const carteira = () => ({
    usuario: { id: 1, apelido: "teste" }, moedas: st.moedas, xp: st.xp, patente: st.patente, proxima_patente: st.proxima,
    pacotes: st.pacotes, jujuba_hoje: !!st.jujubaPaga, cartas: { distintas: Object.keys(st.qtd).length, total_no_album: 109, quantidade_total: 0, repetidas: 0 }
  });
  const album = () => ({
    colecoes: COLECOES.map((c) => ({ id: c.id, nome: c.n, total: c.cards.length, tenho: 0, completa: false, cartas: c.cards.map((x, i) => ({ id: idCarta(c, x, i), numero: i + 1, quantidade: st.qtd[idCarta(c, x, i)] || 0 })) })),
    total: 109, tenho: Object.keys(st.qtd).length, colecoes_completas: 0
  });
  const json = (route, status, corpo) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(corpo) });
  async function instalar(ctx) {
    // nada de rede externa (fontes do Google etc.): deixa o evento load rápido e o teste determinístico
    await ctx.route((url) => url.hostname !== "127.0.0.1", (r) => r.abort());
    await ctx.route("**/api/**", async (route) => {
      const req = route.request(), u = new URL(req.url()), p = u.pathname, m = req.method();
      const chave = `${m} ${p}`;
      st.log.push(chave);
      if (p === "/api/eu" && st.euStatus !== 200) return json(route, st.euStatus, { erro: "falhou" });
      if (p === "/api/eu") return json(route, 200, { usuario: { id: 1, apelido: "teste", avatar_gato: null, avatar_url: null, perfil_layout: st.layout || "orkut" }, patente: st.patente, proxima_patente: st.proxima, moedas: st.moedas, xp: st.xp, csrf: "tok" });
      if (p === "/api/carteira") return st.carteiraStatus === 200 ? json(route, 200, carteira()) : json(route, st.carteiraStatus, { erro: "não autenticado" });
      if (p === "/api/album") return json(route, 200, album());
      if (p === "/api/jujuba") { const nova = !st.jujubaPaga; st.jujubaPaga = true; if (nova) st.xp += 15; return json(route, 200, { dia: "2026-11-19", nova, xp_ganho: nova ? 15 : 0, carteira: { xp: st.xp, moedas: st.moedas } }); }
      if (p === "/api/visita") return json(route, 200, { dia: "2026-11-19", primeira_visita_do_dia: true, xp_ganho: 10, pacotes_ganhos: [], carteira: { xp: st.xp, moedas: st.moedas } });
      if (p === "/api/pacotes/tipos") return json(route, 200, { itens: TIPOS });
      if (p === "/api/pacotes/comprar") return st.comprar402 ? json(route, 402, { erro: "moedas insuficientes" }) : json(route, 201, { estoque_id: 1, tipo: "classico", carteira: { xp: st.xp, moedas: st.moedas } });
      if (p === "/api/pacotes/abrir" && st.abrir402) return json(route, 402, { erro: "moedas insuficientes" });
      if (p === "/api/pacotes/abrir") {
        st.corpoAbrir = JSON.parse(req.postData() || "{}");
        const col = COLECOES[0];
        const cartas = col.cards.slice(0, 5).map((c, i) => ({ id: idCarta(col, c, i), nome: c.name, emoji: c.e, raridade: c.r, colecao_id: col.id, meme_id: c.meme || null, nova: true }));
        cartas.forEach((c) => { st.qtd[c.id] = (st.qtd[c.id] || 0) + 1; });
        st.moedas += 50; st.xp += 600; st.patente = PROX; st.proxima = null; st.pacotes = [];
        return json(route, 200, { pacote_id: 1, tipo: "boas", nome: "Boas-vindas", cartas, novas: 5, xp_ganho: 600, moedas_ganhas: 50, colecoes_completas: [], carteira: { xp: st.xp, moedas: st.moedas } });
      }
      if (p === "/api/publicacoes" && m === "POST") { st.corpoPublicar = JSON.parse(req.postData() || "{}"); return json(route, 201, { id: "f1", tipo: "figurinha", em: "2026-11-25T10:00:00Z", legenda: st.corpoPublicar.legenda || null, carta: { id: st.corpoPublicar.carta_id }, pode_apagar: true }); }
      if (p === "/api/eventos") return json(route, 202, { ok: true });
      if (p === "/api/envios/conferir") { st.conferencias = (st.conferencias || 0) + 1; return json(route, 200, st.conferir || { nivel: "ok", maior_pct: 0, semelhantes: [], na_fila: false }); }
      if (p === "/api/envios" && m === "POST") { st.corpoEnvio = JSON.parse(req.postData() || "{}"); return json(route, 201, { ok: true, envio: { id: 1, status: "aberto" } }); }
      return json(route, 404, { erro: "não mockado" });
    });
  }
  return { st, n, instalar };
}

async function abrirPagina(pagina, over, { init } = {}) {
  const api = criarApi(over);
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  if (init) await ctx.addInitScript(init);
  await api.instalar(ctx);
  const page = await ctx.newPage();
  const erros = [];
  page.on("pageerror", (e) => erros.push("pageerror: " + e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|fonts\.g/.test(m.text())) erros.push("console: " + m.text()); });
  await page.goto(base + pagina);
  return { ctx, page, api, erros };
}
const esperarEconomia = (page) => page.waitForFunction(() => typeof ECO !== "undefined" && ECO.pronto === true);
const carteiraTxt = (page) => page.evaluate(() => (document.getElementById("wallet").textContent + "|" + document.getElementById("coins")?.textContent).replace(/\s+/g, " "));
const abrirPacoteERasgar = async (page) => {
  await page.click("#pfab");
  await page.waitForSelector("#pkW");
  await page.click("#pkW");
  await page.waitForFunction(() => getComputedStyle(document.getElementById("pkC")).display === "block");
};

test("visita é chamada 1x por carregamento e o cabeçalho vem da carteira", opts, async () => {
  const { ctx, page, api, erros } = await abrirPagina("/album.html");
  await esperarEconomia(page);
  await page.waitForFunction(() => /Banda larga/.test(document.getElementById("wallet").textContent));
  assert.strictEqual(api.n("POST /api/visita"), 1);
  const txt = await carteiraTxt(page);
  assert.match(txt, /Banda larga/);
  assert.match(txt, /123/);
  assert.match(txt, /200 XP/);
  assert.match(txt, /300 p\/ Colaborador/);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("outras páginas também chamam visita 1x e desenham a carteira", opts, async () => {
  for (const pg of ["/index.html", "/memepedia.html", "/linha-do-tempo.html"]) {
    const { ctx, page, api } = await abrirPagina(pg);
    await esperarEconomia(page);
    assert.strictEqual(api.n("POST /api/visita"), 1, pg);
    assert.match(await carteiraTxt(page), /Banda larga/, pg);
    await ctx.close();
  }
});

test("abrir pacote sem spoiler: carteira e álbum só são buscados depois da revelação", opts, async () => {
  const { ctx, page, api, erros } = await abrirPagina("/album.html");
  await esperarEconomia(page);
  await page.waitForFunction(() => invCount() === 1);
  const antes = await carteiraTxt(page);
  const cart0 = api.n("GET /api/carteira"), alb0 = api.n("GET /api/album");
  await abrirPacoteERasgar(page);
  assert.strictEqual(api.st.corpoAbrir.tipo, "boas");
  // NOVA! só aparece na carta já virada (escala 0 antes)
  const novas = await page.$$eval(".pa-nova", (els) => els.map((e) => e.closest(".pa-cd").classList.contains("up") || getComputedStyle(e).transform === "matrix(0, 0, 0, 0, 0, 0)"));
  assert.ok(novas.length === 5 && novas.every(Boolean), "NOVA! visível antes de virar: " + novas);
  assert.strictEqual(await carteiraTxt(page), antes, "cabeçalho mudou antes de revelar");
  // a primeira figurinha vira sozinha, grande; arrastar para o lado passa para a próxima
  await page.waitForSelector("#pkC .pa-c.pa-vez .pa-cd.up");
  assert.strictEqual(await page.textContent("#paCnt"), "1 de 5");
  const r = await page.$eval("#pkC .pa-c.pa-vez", (e) => { const q = e.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2, w: q.width }; });
  assert.ok(r.w > 200, "figurinha grande: " + r.w);
  await page.mouse.move(r.x, r.y); await page.mouse.down(); await page.mouse.move(r.x + 60, r.y, { steps: 5 }); await page.mouse.up();
  await page.waitForTimeout(700);
  assert.strictEqual(await page.textContent("#paCnt"), "1 de 5", "arrasto curto volta a carta");
  await page.mouse.move(r.x, r.y); await page.mouse.down(); await page.mouse.move(r.x + 220, r.y, { steps: 8 }); await page.mouse.up();
  await page.waitForFunction(() => document.getElementById("paCnt").textContent === "2 de 5");
  assert.strictEqual(await page.$$eval("#paVit i.ok", (l) => l.length), 1, "a vista vai para a vitrine");
  await page.waitForTimeout(300);
  assert.strictEqual(api.n("GET /api/carteira"), cart0, "carteira buscada com 1 carta vista");
  assert.strictEqual(api.n("GET /api/album"), alb0, "álbum buscado com 1 carta vista");
  assert.strictEqual(await carteiraTxt(page), antes);
  // teclado também passa (seta)
  await page.waitForFunction(() => PA && PA.ativo);
  await page.keyboard.press("ArrowRight");
  await page.waitForFunction(() => document.getElementById("paCnt").textContent === "3 de 5");
  await page.click("#paPular"); // pula para o resumo
  await page.waitForFunction(() => getComputedStyle(document.getElementById("pkS")).visibility === "visible");
  // espera o saldo NOVO no cabeçalho: "Colaborador" já estava lá antes de abrir o pacote, então esperar por ele
  // passava na hora e a conferência do saldo às vezes pegava a carteira antiga (123) — o teste "instável" do pacote
  await page.waitForFunction(() => /\b173\b/.test(document.getElementById("wallet").textContent + "|" + (document.getElementById("coins")?.textContent || "")));
  assert.strictEqual(api.n("GET /api/carteira"), cart0 + 1);
  assert.strictEqual(api.n("GET /api/album"), alb0 + 1);
  assert.match(await carteiraTxt(page), /\b173\b/);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("fechar com Esc no meio da revelação busca carteira e álbum e atualiza o cabeçalho", opts, async () => {
  const { ctx, page, api, erros } = await abrirPagina("/album.html");
  await esperarEconomia(page);
  await page.waitForFunction(() => invCount() === 1);
  const antes = await carteiraTxt(page), cart0 = api.n("GET /api/carteira");
  await abrirPacoteERasgar(page);
  assert.strictEqual(await carteiraTxt(page), antes);
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => /Colaborador/.test(document.getElementById("wallet").textContent));
  assert.strictEqual(api.n("GET /api/carteira"), cart0 + 1);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("fechar e abrir a loja durante o Revelar tudo não gera erro", opts, async () => {
  const { ctx, page, erros } = await abrirPagina("/album.html");
  await esperarEconomia(page);
  await page.waitForFunction(() => invCount() === 1);
  await abrirPacoteERasgar(page);
  await page.click("#paPular");
  await page.waitForTimeout(300);
  await page.keyboard.press("Escape");
  await page.evaluate(() => openShop());
  await page.waitForTimeout(2500);
  assert.ok(await page.evaluate(() => document.querySelector(".shop") !== null), "loja deveria estar aberta");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("comprar sem moedas (402) mostra aviso e não guarda pacote", opts, async () => {
  const { ctx, page, api } = await abrirPagina("/album.html", { moedas: 1000, comprar402: true, pacotes: [] });
  await esperarEconomia(page);
  await page.evaluate(() => openShop());
  await page.waitForSelector(".shop .sp button");
  await page.click(".shop .sp button");
  await page.waitForFunction(() => /Moedas insuficientes/.test(document.getElementById("toast")?.textContent || ""));
  assert.strictEqual(api.st.pacotes.length, 0);
  assert.ok(await page.evaluate(() => document.querySelector(".shop") !== null), "loja continua aberta");
  await ctx.close();
});

test("repetida mostra “Trocar” no lugar de converter, avisa carta única e reservada em oferta", opts, async () => {
  const livres = COLECOES[0].cards.map((c, i) => [c, i]).filter(([c]) => c.r !== "Mítico").map(([, i]) => `${COLECOES[0].id}-${i}`);
  const id0 = livres[0], id1 = livres[1];
  const { ctx, page, erros } = await abrirPagina("/album.html", { pacotes: [], qtd: { [id0]: 3, [id1]: 1 } });
  await esperarEconomia(page);
  assert.strictEqual(!!(await page.$("#convBtn")), false, "o botão de converter não existe mais");
  assert.ok(await page.evaluate(() => typeof convertAll === "undefined" && typeof convertOne === "undefined"), "convertAll/convertOne removidos");
  await page.waitForSelector(".trk .trbtn");
  assert.match(await page.$eval(".trk", (e) => e.textContent), /dá pra trocar: 2/);
  assert.match(await page.$eval(".trk .trbtn", (e) => e.textContent), /Trocar 1 repetida/);
  await page.evaluate((id) => pick(id), id1);
  assert.match(await page.$eval(".trk", (e) => e.textContent), /Carta única/);
  assert.strictEqual(!!(await page.$(".trk .trbtn")), false, "carta única não tem botão");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("401 da API redireciona para /entrar.html?voltar=", opts, async () => {
  const { ctx, page } = await abrirPagina("/album.html", { carteiraStatus: 401 });
  // a tela de entrar pode devolver para o álbum logo em seguida (o /api/eu deste teste responde 200): vale ter passado por ela
  const urls = [page.url()]; page.on("framenavigated", (f) => { if (f === page.mainFrame()) urls.push(f.url()); });
  await page.waitForFunction(() => true);
  for (let i = 0; i < 80 && !urls.some((u) => /\/entrar\.html\?voltar=/.test(u)); i++) await page.waitForTimeout(100);
  const u = urls.find((x) => /\/entrar\.html\?voltar=/.test(x));
  assert.ok(u, "passou pela tela de entrar: " + urls.join(" > "));
  assert.match(decodeURIComponent(u), /voltar=\/album\.html/);
  await ctx.close();
});

test("localStorage: chaves antigas de economia são descartadas; tema e o resto ficam", opts, async () => {
  const { ctx, page } = await abrirPagina("/album.html", {}, {
    init: () => {
      if (localStorage.getItem("__semeado")) return;
      localStorage.setItem("__semeado", "1");
      localStorage.setItem("ns_theme", "dark");
      localStorage.setItem("naosalvo2_state", JSON.stringify({ xp: 9999, coins: 8888, owned: { a: 1 }, completed: {}, daily: { d: "x" }, welcome: true, lastVisit: "x", streak: 4, inv: [{ id: "boas" }], dayOffset: 2, fav: "orkut-1", approvedCount: 3 }));
    }
  });
  await esperarEconomia(page);
  const e = await page.evaluate(() => ({ tema: localStorage.getItem("ns_theme"), ns: JSON.parse(localStorage.getItem("naosalvo2_state")) }));
  assert.strictEqual(e.tema, "dark");
  for (const k of ["xp", "coins", "owned", "completed", "daily", "welcome", "lastVisit", "streak", "inv", "dayOffset"]) assert.ok(!(k in e.ns), "restou " + k);
  assert.strictEqual(e.ns.fav, "orkut-1");
  assert.strictEqual(e.ns.approvedCount, 3);
  await ctx.close();
});

test("animações do pacote e do NOVA! são desligadas com prefers-reduced-motion", opts, async () => {
  const api = criarApi();
  const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1280, height: 900 } });
  await api.instalar(ctx);
  const page = await ctx.newPage();
  await page.goto(base + "/album.html");
  await esperarEconomia(page);
  await page.waitForFunction(() => invCount() === 1);
  await abrirPacoteERasgar(page);
  // botão de som: liga/desliga e guarda a escolha
  // ícone desenhado (svg), não emoji
  const somEst = () => page.evaluate(() => { const b = document.getElementById("paSom"); return [b.getAttribute("aria-pressed"), !!b.querySelector("svg"), b.textContent.trim(), b.innerHTML]; });
  const s1 = await somEst();
  assert.deepStrictEqual(s1.slice(0, 3), ["true", true, ""]);
  await page.click("#paSom");
  const s2 = await somEst();
  assert.deepStrictEqual(s2.slice(0, 3), ["false", true, ""]);
  assert.notStrictEqual(s2[3], s1[3], "o ícone troca entre som ligado e mudo");
  assert.deepStrictEqual(await page.evaluate(() => [localStorage.getItem("ns_som"), SOM.ligado()]), ["0", false]);
  await page.click("#paSom");
  assert.strictEqual(await page.evaluate(() => localStorage.getItem("ns_som")), "1");
  const m = await page.evaluate(() => ({ est: getComputedStyle(document.querySelector(".pk-est")).animationName, nova: getComputedStyle(document.querySelector(".pa-nova")).transitionDuration }));
  assert.strictEqual(m.est, "none");
  assert.ok(parseFloat(m.nova) < 0.01, "transição do NOVA!: " + m.nova);
  await ctx.close();
});

test("/api/eu com 5xx: avisa que a economia está indisponível e \"Tentar de novo\" recupera", opts, async () => {
  const { ctx, page, api, erros } = await abrirPagina("/album.html", { euStatus: 503 });
  await page.waitForSelector("#ecooff button");
  assert.match(await page.textContent("#ecooff"), /servidor/);
  await page.click("#pfab");
  await page.waitForFunction(() => /(Servidor|Serviço) indispon/.test(document.getElementById("toast")?.textContent || ""));
  api.st.euStatus = 200;
  await page.click("#ecooff button");
  await esperarEconomia(page);
  await page.waitForFunction(() => !document.getElementById("ecooff"));
  assert.match(await carteiraTxt(page), /Banda larga/);
  assert.ok(erros.every((e) => !/pageerror/.test(e)), erros.join("|"));
  await ctx.close();
});

test("Salvar viral antes da economia carregar não mostra \"precisa de XP\" errado", opts, async () => {
  const { ctx, page } = await abrirPagina("/index.html", { euStatus: 503 });
  await page.waitForSelector("#ecooff button");
  await page.evaluate(() => openSubmit());
  await page.waitForFunction(() => /(Servidor|Serviço) indispon|Carregando/.test(document.getElementById("toast")?.textContent || ""));
  assert.ok(!(await page.evaluate(() => document.getElementById("modal").classList.contains("open"))), "modal não deveria abrir");
  await ctx.close();
});

test("enviar meme: conferência mostra os parecidos com %, exige a resposta e manda junto com o envio", opts, async () => {
  const { ctx, page, api, erros } = await abrirPagina("/index.html", {
    conferir: { nivel: "duplicado", maior_pct: 97, na_fila: false, semelhantes: [
      { tipo: "meme", id: "para-nossa-alegria", titulo: "Para nossa alegria", ano: 2012, pct: 97, nivel: "duplicado", motivos: ["título igual", "mesmo ano"] },
      { tipo: "meme", id: "nossa", titulo: "Nossa senhora", ano: 2011, pct: 41, nivel: "baixo", motivos: [] }] }
  });
  await esperarEconomia(page);
  await page.evaluate(() => openSubmit());
  await page.waitForSelector("#envF");
  await page.fill("#sU", "https://www.youtube.com/watch?v=AAAAAAAAAA1");
  await page.fill("#sN", "Para nossa alegria");
  await page.selectOption("#sY", "2012");
  await page.waitForSelector("#conf .conf-l li");
  assert.match(await page.textContent("#conf"), /parece já estar no acervo.*97%.*Para nossa alegria.*2012/s);
  assert.strictEqual(await page.$eval("#conf a", (a) => a.getAttribute("href")), "/meme/para-nossa-alegria");
  // sem responder, não envia
  await page.click("#sGo");
  await page.waitForFunction(() => /Responda se é outro meme/.test(document.getElementById("dup").textContent));
  assert.strictEqual(api.st.corpoEnvio, undefined);
  // "é o mesmo": bloqueia o botão
  await page.check("#conf input[value=mesmo]");
  assert.strictEqual(await page.$eval("#sGo", (b) => b.disabled), true);
  // "é outro meme" + nota: vai junto
  await page.check("#conf input[value=outro_meme]");
  assert.strictEqual(await page.$eval("#sGo", (b) => b.disabled), false);
  await page.fill("#sCfn", "é a versão remix");
  for (const sel of ["#conf input[value=outro_meme]", "#conf input[value=mesmo]"]) assert.ok((await page.$eval(sel, (i) => i.closest("label").getBoundingClientRect().height)) >= 44, sel + " >= 44px");
  await page.click("#sGo");
  await page.waitForFunction(() => /Envio recebido/.test(document.getElementById("toast")?.textContent || ""));
  assert.deepStrictEqual(api.st.corpoEnvio.conferencia, { resposta: "outro_meme", nota: "é a versão remix" });
  assert.strictEqual(api.st.corpoEnvio.titulo, "Para nossa alegria");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("enviar meme: sem parecido no acervo, avisa que está tudo certo e envia sem conferência", opts, async () => {
  const { ctx, page, api, erros } = await abrirPagina("/index.html");
  await esperarEconomia(page);
  await page.evaluate(() => openSubmit());
  await page.waitForSelector("#envF");
  await page.fill("#sU", "https://www.youtube.com/watch?v=AAAAAAAAAA2");
  await page.fill("#sN", "Meme totalmente novo aqui");
  await page.selectOption("#sY", "2015");
  await page.waitForFunction(() => /Nenhum meme parecido no acervo/.test(document.getElementById("conf").textContent));
  await page.click("#sGo");
  await page.waitForFunction(() => /Envio recebido/.test(document.getElementById("toast")?.textContent || ""));
  assert.strictEqual(api.st.corpoEnvio.conferencia, undefined);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("enviar meme: mesmo link de um meme do acervo mostra só o bloqueio, sem a pergunta da conferência", opts, async () => {
  const { ctx, page, api, erros } = await abrirPagina("/index.html", {
    conferir: { nivel: "duplicado", maior_pct: 100, na_fila: false, semelhantes: [
      { tipo: "meme", id: "x", titulo: "Algum meme", ano: 2012, pct: 100, nivel: "duplicado", motivos: ["mesmo vídeo do YouTube"] }] }
  });
  await esperarEconomia(page);
  const alvo = await page.evaluate(() => { const a = ALL.find((m) => m.url && /youtu/.test(m.url)); return a && { url: a.url, t: a.t }; });
  assert.ok(alvo, "acervo de teste tem meme com link do YouTube");
  await page.evaluate(() => openSubmit());
  await page.waitForSelector("#envF");
  await page.fill("#sU", alvo.url);
  await page.fill("#sN", alvo.t);
  await page.selectOption("#sY", "2012");
  await page.waitForFunction(() => /mesmo link/.test(document.getElementById("dup").textContent));
  await page.waitForTimeout(1200); // a conferência volta e não pode desenhar a pergunta por cima do bloqueio
  assert.strictEqual(await page.textContent("#conf"), "");
  assert.strictEqual(await page.$$eval("#conf input[name=sCf]", (n) => n.length), 0);
  await page.click("#sGo");
  await page.waitForTimeout(300);
  assert.strictEqual(api.st.corpoEnvio, undefined, "link repetido não envia");
  // trocando o link, a conferência volta
  await page.fill("#sU", "https://www.youtube.com/watch?v=AAAAAAAAAA9");
  await page.waitForSelector("#conf .conf-l li");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("402 ao abrir pacote não dispara toast genérico por cima", opts, async () => {
  const { ctx, page } = await abrirPagina("/album.html", { abrir402: true });
  await esperarEconomia(page);
  await page.waitForFunction(() => invCount() === 1);
  await page.click("#pfab");
  await page.waitForFunction(() => /Moedas insuficientes/.test(document.getElementById("toast")?.textContent || ""));
  await page.waitForTimeout(400);
  assert.match(await page.textContent("#toast"), /Moedas insuficientes/);
  await ctx.close();
});

test("compartilhar figurinha: vira publicação no perfil, no jeito da rede escolhida", opts, async () => {
  const id = `${COLECOES[0].id}-0`;
  const { ctx, page, api, erros } = await abrirPagina("/album.html", { pacotes: [], qtd: { [id]: 1 }, layout: "twitter" });
  await esperarEconomia(page);
  await page.evaluate((id) => pick(id), id);
  await page.click(".det .shrbtn");
  await page.waitForSelector("#shrOk");
  assert.match(await page.$eval("#mbox", (e) => e.innerText), /um tweet/);
  for (const sel of ["#shrOk", ".shr-bt .ghost2"]) assert.ok((await page.$eval(sel, (e) => e.getBoundingClientRect().height)) >= 44, sel + " >= 44px");
  await page.fill("#shrL", "  saiu!!  ");
  await page.click("#shrOk");
  await page.waitForSelector('.shr-bt a[href="perfil.html?u=teste"]');
  assert.deepStrictEqual(api.st.corpoPublicar, { carta_id: id, legenda: "saiu!!" });
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("jujuba já achada hoje (em outro aparelho ou outro navegador) não aparece mais", opts, async () => {
  const { ctx, page, erros } = await abrirPagina("/album.html", { pacotes: [], jujubaPaga: true });
  await esperarEconomia(page);
  // a jujuba de hoje é desta página e este navegador nunca a pegou: mesmo assim a carteira diz que já foi achada
  await page.evaluate(() => { NS.jujuba = null; nsSave(); jujubaDeHoje = () => ({ dia: diaJujuba(), pagina: paginaDaJujuba(), cor: 0 }); esconderJujuba(); });
  await page.waitForTimeout(2500);
  assert.strictEqual(!!(await page.$(".jjb")), false, "jujuba apareceu de novo");
  assert.strictEqual(await page.evaluate(() => NS.jujuba === diaJujuba()), true, "o navegador guarda que já foi achada");
  // e se ela já estava na tela quando a carteira chega, some
  await page.evaluate(() => { NS.jujuba = null; ECO.jujuba_hoje = false; esconderJujuba(); });
  await page.waitForSelector(".jjb");
  await page.evaluate(() => atualizarCarteira());
  await page.waitForFunction(() => !document.querySelector(".jjb"));
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("o dia da jujuba segue o fuso de São Paulo (não vira às 21h)", opts, async () => {
  const { ctx, page } = await abrirPagina("/album.html", { pacotes: [] });
  // 23h30 em Brasília de 10/12 = 02h30 UTC de 11/12: ainda é o dia 10 para a jujuba (e para o servidor)
  const r = await page.evaluate(() => { const D = Date; window.Date = class extends D { constructor(...a) { super(...(a.length ? a : ["2026-12-11T02:30:00Z"])); } static now() { return new D("2026-12-11T02:30:00Z").getTime(); } }; const v = diaJujuba(); window.Date = D; return v; });
  assert.strictEqual(r, "2026-12-10");
  await ctx.close();
});

for (const url of ["/album.html", "/trocas.html"]) test(`jujuba escondida em ${url}: achar dá XP e mostra quanto (+15 XP) e o XP da carteira sobe`, opts, async () => {
  // a jujuba de hoje pode estar em qualquer página: o teste a coloca na página aberta
  const { ctx, page, api, erros } = await abrirPagina(url, { pacotes: [] });
  await esperarEconomia(page);
  await page.evaluate(() => { NS.jujuba = null; nsSave(); jujubaDeHoje = () => ({ dia: diaJujuba(), pagina: paginaDaJujuba(), cor: 0 }); document.querySelector(".jjb")?.remove(); esconderJujuba(); });
  await page.click(".jjb");
  await page.waitForSelector(".xpfl");
  assert.strictEqual(await page.textContent(".xpfl"), "+15 XP");
  await page.waitForFunction(() => /\+15 XP/.test(document.getElementById("toast")?.textContent || ""));
  assert.strictEqual(api.n("POST /api/jujuba"), 1);
  assert.strictEqual(await page.evaluate(() => ECO.xp), 215);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});
