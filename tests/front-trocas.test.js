// Tela de trocas (trocas.html) e "Propor troca" no perfil, com a API mockada (page.route).
// Roda com arquivo explícito: node --test tests/front-trocas.test.js
// Precisa do Playwright (npm i playwright; npx playwright install chromium). Sem ele os testes são pulados.
// Se estiver instalado fora do projeto: PLAYWRIGHT_MODULE=/caminho/node_modules/playwright · CHROMIUM_PATH=/caminho/chrome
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
vm.runInContext(fs.readFileSync(path.join(RAIZ, "data.js"), "utf8") + ";this.C=COLLECTIONS", ctxData);
const COL = ctxData.C;
// a carta pode ter id próprio no data.js (x.id); sem ele, vale a posição
const idCarta = (c, x, i) => x.id || `${c.id}-${i}`;
const doRar = (r) => COL.flatMap((c) => c.cards.map((x, i) => ({ id: idCarta(c, x, i), r: x.r, nome: x.name }))).filter((x) => x.r === r);
const RAROS = doRar("Raro");
const carta = (r) => ({ id: r.id, nome: r.nome, emoji: "⭐", raridade: "Raro", colecao_id: r.id.split("-")[0], meme_id: null });

const opts = { skip: chromium ? false : "playwright não instalado" };
let srv, browser, base;
test.before(async () => {
  if (!chromium) return;
  srv = await servidor(); base = `http://127.0.0.1:${srv.address().port}`;
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
});
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });

const PAT = { id: "banda_larga", nome: "Banda larga", xp_minimo: 150, cor: "#2fbf5b" };
const json = (route, status, corpo) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(corpo) });

function criarApi(over = {}) {
  const st = {
    // eu tenho RAROS[0] x3 (repetida) e nada mais; RAROS[1] e RAROS[2] me faltam
    qtd: { [RAROS[0].id]: 3 }, trocasStatus: 200,
    limites: { dia: "2026-12-02", ativa: true, trocas: { feitas_hoje: 2, max_por_dia: 3, restantes: 1 }, ofertas_abertas: { usadas: 1, max: 5 }, conta_apta: { apta: true, motivos: [], idade_minima_dias: 3 }, reservadas: {}, moedas_hoje: { total: 18, por_motivo: {}, comentario: { max: 3, restantes: 2 }, voto: { max: 5, restantes: 4 } }, sequencia: { dias: 5, proximo_bonus: { em_dias: 2, moedas: 15 } } },
    mural: [{ id: 11, status: "aberta", minha: false, para_mim: false, mural: true, proponente: "ana_flogueira", destinatario: null, oferecida: carta(RAROS[1]), pedida: carta(RAROS[0]), expira_em: new Date(Date.now() + 31 * 36e5).toISOString(), moedas_por_lado: 5, pode_aceitar: true, bloqueio: null }],
    recebidas: [{ id: 12, status: "aberta", minha: false, para_mim: true, mural: false, proponente: "gato_do_icq", destinatario: "teste", oferecida: carta(RAROS[2]), pedida: carta(RAROS[0]), expira_em: new Date(Date.now() + 6 * 36e5).toISOString(), moedas_por_lado: 5, pode_aceitar: true, bloqueio: null }],
    minhas: [], log: [], bodies: {}, aceitarErro: null, perfilMatch: undefined, ...over
  };
  const album = () => ({ colecoes: COL.map((c) => ({ id: c.id, nome: c.n, total: c.cards.length, tenho: 0, completa: false, cartas: c.cards.map((x, i) => ({ id: idCarta(c, x, i), numero: i + 1, quantidade: st.qtd[idCarta(c, x, i)] || 0, reservada: (st.reservadas || {})[`${c.id}-${i}`] || 0 })) })) });
  async function instalar(ctx) {
    await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
    await ctx.route("**/api/**", async (route) => {
      const req = route.request(), p = new URL(req.url()).pathname, m = req.method();
      st.log.push(`${m} ${p}`);
      if (m !== "GET") st.bodies[`${m} ${p}`] = JSON.parse(req.postData() || "{}");
      if (p === "/api/eu") return json(route, 200, { usuario: { id: 1, apelido: "teste", avatar_gato: null, perfil_layout: "orkut", cadastro_completo: true }, patente: PAT, proxima_patente: null, moedas: 50, xp: 200, csrf: "tok" });
      if (p === "/api/carteira" && st.atrasoCarteira) await new Promise((r) => setTimeout(r, st.atrasoCarteira));
      if (p === "/api/carteira") return json(route, 200, { usuario: { id: 1, apelido: "teste" }, moedas: 50, xp: 200, patente: PAT, proxima_patente: null, pacotes: [], cartas: { distintas: 1, total_no_album: 109, quantidade_total: 3, repetidas: 2 } });
      if (p === "/api/visita" && st.primeiraVisita) { st.limites = st.primeiraVisita; return json(route, 200, { dia: "2026-12-02", primeira_visita_do_dia: true, xp_ganho: 0, pacotes_ganhos: [] }); }
      if (p === "/api/visita") return json(route, 200, { dia: "2026-12-02", primeira_visita_do_dia: false, xp_ganho: 0, pacotes_ganhos: [] });
      if (p === "/api/album") return json(route, 200, album());
      if (p === "/api/cartas") return st.cartas ? json(route, 200, { itens: st.cartas }) : json(route, 404, {});
      if (p === "/api/trocas/limites") return json(route, 200, st.limites);
      if (p === "/api/trocas" && m === "GET") { const v = new URL(req.url()).searchParams.get("vista"); return st.trocasStatus === 200 ? json(route, 200, { vista: v, itens: st[v] }) : json(route, st.trocasStatus, { erro: "fora" }); }
      if (p === "/api/trocas" && m === "POST") {
        const b = st.bodies["POST /api/trocas"];
        if (st.criarErro) return json(route, 422, st.criarErro);
        const t = { id: 99, status: "aberta", minha: true, para_mim: false, mural: !b.destinatario, proponente: "teste", destinatario: b.destinatario || null, oferecida: carta({ id: b.carta_oferecida, nome: "x" }), qualquer: !!b.qualquer, pedida: b.qualquer ? null : carta({ id: b.carta_pedida, nome: "y" }), expira_em: new Date(Date.now() + 48 * 36e5).toISOString(), moedas_por_lado: 5 };
        st.minhas.unshift(t);
        return json(route, 201, { troca: t });
      }
      let mt = p.match(/^\/api\/trocas\/(\d+)\/(aceitar|recusar|cancelar)$/);
      if (mt) {
        if (mt[2] === "aceitar") {
          if (st.aceitarErro) return json(route, st.aceitarErro.status, st.aceitarErro.corpo);
          st.mural = []; st.recebidas = [];
          return json(route, 200, { troca: { id: 11, status: "aceita" }, recebeu: carta(RAROS[1]), entregou: carta(RAROS[0]), moedas_ganhas: 5, xp_ganho: 10, colecoes_completas: [], carteira: { moedas: 55, xp: 210 } });
        }
        st.minhas = st.minhas.filter((o) => String(o.id) !== mt[1]); st.recebidas = st.recebidas.filter((o) => String(o.id) !== mt[1]);
        return json(route, 200, { troca: { id: Number(mt[1]), status: mt[2] === "recusar" ? "recusada" : "cancelada" } });
      }
      if (/^\/api\/perfil\/[^/]+$/.test(p)) {
        const ap = decodeURIComponent(p.split("/").pop()), col = COL[0];
        return json(route, 200, {
          perfil: { apelido: ap, layout: "orkut", eh_meu: ap === "teste", membro_desde: "2026-01-01T00:00:00Z", avatar_gato: null }, patente: PAT, proxima_patente: null, xp: 200,
          album: { tenho: 1, total: 109, colecoes_completas: 0, colecoes: [], cartas: st.cartasDela || [{ id: RAROS[1].id, colecao_id: RAROS[1].id.split("-")[0], numero: 1, nome: RAROS[1].nome, emoji: "⭐", raridade: "Raro" }] }, carta_favorita: null, publicacoes: [], trocas: { mostrar: false, para_trocar: [], ofertas: st.ofertasDela || [] },
          album_dela: 1
        });
      }
      if (/^\/api\/perfil\/[^/]+\/recados$/.test(p)) return json(route, 200, { itens: [] });
      return json(route, 404, { erro: "não mockado" });
    });
  }
  return { st, instalar, n: (k) => st.log.filter((x) => x === k).length };
}

async function abrir(pagina, over, vp = { width: 1280, height: 900 }) {
  const api = criarApi(over);
  const ctx = await browser.newContext({ viewport: vp });
  await api.instalar(ctx);
  const page = await ctx.newPage();
  const erros = [];
  page.on("pageerror", (e) => erros.push("pageerror: " + e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|fonts\.g/.test(m.text())) erros.push("console: " + m.text()); });
  await page.goto(base + pagina);
  return { ctx, page, api, erros };
}
const semRolagemLateral = (page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);

// a tela não espera a visita do dia e a carteira para pedir as ofertas; enquanto isso mostra a auréola e os cartões pulsando
test("trocas: ofertas pedidas junto com a carteira, com o carregamento animado na tela", opts, async () => {
  const { ctx, page, api, erros } = await abrir("/trocas.html", { atrasoCarteira: 2500 });
  await page.waitForFunction(() => document.querySelector("#painel .tr-vindo .tv-aura") && document.querySelectorAll("#painel .tv-of").length === 4);
  for (let i = 0; i < 40 && !api.st.log.includes("GET /api/trocas"); i++) await page.waitForTimeout(50);
  assert.ok(api.st.log.includes("GET /api/trocas") && api.st.log.includes("GET /api/trocas/limites") && api.st.log.includes("GET /api/album"), "pediu antes da carteira chegar: " + api.st.log.join(", "));
  assert.ok(await page.locator("#painel .tr-vindo").isVisible(), "segue carregando até a carteira chegar");
  await page.waitForSelector("#painel .of:not(.tv-of)", { timeout: 8000 }); assert.strictEqual(await page.locator("#painel .tr-vindo").count(), 0);
  assert.deepStrictEqual(erros, []); await ctx.close();
});
test("trocas: na primeira visita do dia os números de hoje já contam o login (são pedidos de novo depois da visita)", opts, async () => {
  const limites = (total, dias) => ({ ativa: true, trocas: { feitas_hoje: 0, max_por_dia: 3 }, ofertas_abertas: { usadas: 0, max: 5 }, conta_apta: { apta: true, motivos: [] }, moedas_hoje: { total }, sequencia: { dias, proximo_bonus: { em_dias: 2, moedas: 15 } } });
  const { ctx, page, api, erros } = await abrir("/trocas.html", { limites: limites(0, 4), primeiraVisita: limites(37, 5) });
  await page.waitForSelector(".of:not(.tv-of)");
  assert.match(await page.textContent("#hoje"), /37/); assert.strictEqual(api.n("GET /api/trocas/limites"), 2); assert.strictEqual(api.n("GET /api/album"), 1);
  assert.deepStrictEqual(erros, []); await ctx.close();
});
test("trocas: contador do dia, mural com Aceitar e aba Recebidas com número", opts, async () => {
  const { ctx, page, erros } = await abrir("/trocas.html");
  await page.waitForSelector(".of");
  const hoje = await page.$eval("#hoje", (e) => e.innerText.replace(/\s+/g, " "));
  assert.match(hoje, /Trocas hoje 2 de 3/i);
  assert.match(hoje, /Moedas hoje 18/i);
  assert.match(hoje, /Ofertas abertas 1 de 5/i);
  assert.match(hoje, /Sequência 5 dias/i);
  assert.match(hoje, /mais 2 para \+15 moedas/);
  // cabeçalho novo: os 3 passos e o atalho para o álbum
  assert.strictEqual(await page.$$eval(".tr-passo3 li", (l) => l.length), 3);
  assert.ok(await page.$('.tr-hero a[href="album.html"]'));
  assert.strictEqual(await page.$$eval(".of", (l) => l.length), 1);
  assert.match(await page.$eval(".of", (e) => e.textContent), /ana_flogueira/);
  assert.strictEqual(await page.$eval("#nRec", (e) => e.textContent), "1");
  assert.strictEqual(!!(await page.$("#convBtn")), false);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("trocas: aceitar confirma, mostra o resultado e atualiza a lista", opts, async () => {
  const { ctx, page, api, erros } = await abrir("/trocas.html");
  await page.waitForSelector("[data-aceitar]");
  await page.click("[data-aceitar]");
  const resumo = await page.$eval(".tr-dlg .tr-resumo", (e) => e.textContent);
  assert.match(resumo, /fica com 2/);
  assert.match(resumo, /que é nova/);
  await page.click("#trOk");
  await page.waitForFunction(() => /Troca feita/.test(document.querySelector(".tr-dlg")?.textContent || ""));
  assert.match(await page.$eval(".tr-dlg", (e) => e.textContent), /\+5 moedas/);
  assert.strictEqual(api.n("POST /api/trocas/11/aceitar"), 1);
  await page.click(".tr-dlg button[type=submit]");
  await page.waitForSelector(".tr-vazio");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("trocas: erro de limite aparece em palavras, sem fechar a confirmação", opts, async () => {
  const { ctx, page } = await abrir("/trocas.html", { aceitarErro: { status: 422, corpo: { erro: "x", codigo: "limite_diario" } } });
  await page.waitForSelector("[data-aceitar]");
  await page.click("[data-aceitar]");
  await page.click("#trOk");
  await page.waitForFunction(() => /3 trocas hoje/.test(document.getElementById("trErro")?.textContent || ""));
  assert.ok(await page.$eval("#trOk", (b) => !b.disabled), "dá para tentar de novo ou voltar");
  await ctx.close();
});

test("trocas: recusar tem desfazer por 5 s e só envia depois", opts, async () => {
  const { ctx, page, api } = await abrir("/trocas.html");
  await page.waitForSelector(".of");
  await page.click("#tab-recebidas");
  await page.click("[data-recusar]");
  await page.waitForSelector("#trDesfaz");
  await page.click("#trDesfaz button");
  await page.waitForSelector("[data-recusar]");
  assert.strictEqual(api.n("POST /api/trocas/12/recusar"), 0);
  await page.click("[data-recusar]");
  await page.waitForFunction(() => !document.getElementById("trDesfaz"), null, { timeout: 8000 });
  for (let i = 0; i < 50 && api.n("POST /api/trocas/12/recusar") < 1; i++) await new Promise((r) => setTimeout(r, 100));
  assert.strictEqual(api.n("POST /api/trocas/12/recusar"), 1);
  await ctx.close();
});

test("trocas: montar trocas com várias repetidas publica tudo e abre a aba Minhas", opts, async () => {
  const { ctx, page, api, erros } = await abrir("/trocas.html", { qtd: { [RAROS[0].id]: 3, [RAROS[3].id]: 2 } });
  await page.waitForSelector(".of");
  await page.click("#btCriar");
  await page.waitForSelector("#tab-montar[aria-selected=true]");
  assert.match(await page.$eval("#painel", (e) => e.textContent), /Escolha uma repetida para começar/);
  await page.click(`input[data-dar="${RAROS[0].id}"]`, { force: true });
  await page.click(`input[data-dar="${RAROS[3].id}"]`, { force: true });
  assert.strictEqual(await page.$$eval(".mt-lin", (l) => l.length), 2);
  // já entra pedindo "qualquer uma que eu não tenha"; tocar em "Você quer" abre as figurinhas para escolher uma certa
  assert.match(await page.$eval(`[data-lin="${RAROS[0].id}"]`, (e) => e.textContent), /Qualquer uma.*ana_flogueira já oferece/s);
  await page.click(`#mq-${RAROS[0].id}`);
  assert.strictEqual(await page.$$eval('.tr-dlg [data-pede]:not([data-pede="*"])', (l) => l.length), RAROS.length - 2, "só Raras que faltam");
  await page.click(`.tr-dlg [data-pede="${RAROS[1].id}"]`);
  assert.match(await page.$eval(`[data-lin="${RAROS[0].id}"]`, (e) => e.textContent), /ana_flogueira já oferece essa troca/);
  await page.click(`#mq-${RAROS[3].id}`);
  assert.ok(await page.$eval(`.tr-dlg [data-pede="${RAROS[1].id}"]`, (o) => o.disabled), "não pede a mesma carta duas vezes");
  await page.click("#trVolta");
  assert.match(await page.$eval("#mtPub", (b) => b.textContent), /Publicar 2 ofertas/);
  await page.click("#mtPub");
  await page.waitForFunction(() => document.getElementById("tab-minhas").getAttribute("aria-selected") === "true");
  assert.strictEqual(api.n("POST /api/trocas"), 2);
  assert.deepStrictEqual(api.st.bodies["POST /api/trocas"], { carta_oferecida: RAROS[3].id, qualquer: true, destinatario: null });
  assert.strictEqual(api.st.minhas.length, 2);
  await page.waitForSelector("[data-cancelar]");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("trocas: ?dar= já põe a carta na mesa; limite de ofertas explica o motivo", opts, async () => {
  const a = await abrir(`/trocas.html?dar=${RAROS[0].id}`);
  await a.page.waitForSelector(`.mt-lin[data-lin="${RAROS[0].id}"]`);
  assert.ok(await a.page.$eval(`input[data-dar="${RAROS[0].id}"]`, (e) => e.checked));
  await a.page.click(`#mq-${RAROS[0].id}`);
  await a.page.click(`.tr-dlg [data-pede="${RAROS[2].id}"]`);
  await a.page.click("#mtPub");
  await a.page.waitForFunction(() => document.getElementById("tab-minhas").getAttribute("aria-selected") === "true");
  assert.deepStrictEqual(a.api.st.bodies["POST /api/trocas"], { carta_oferecida: RAROS[0].id, carta_pedida: RAROS[2].id, destinatario: null });
  await a.ctx.close();
  const b = await abrir("/trocas.html", { limites: { ativa: true, trocas: { feitas_hoje: 0, max_por_dia: 3 }, ofertas_abertas: { usadas: 5, max: 5 }, conta_apta: { apta: true, motivos: [] }, moedas_hoje: { total: 0 }, sequencia: { dias: 0, proximo_bonus: { em_dias: 7, moedas: 15 } } } });
  await b.page.waitForSelector(".of");
  await b.page.click("#btCriar");
  assert.match(await b.page.$eval("#painel", (e) => e.textContent), /5 ofertas abertas/);
  await b.ctx.close();
});

test("trocas: servidor fora mostra aviso e Tentar de novo; conta nova mostra quando libera", opts, async () => {
  const a = await abrir("/trocas.html", { trocasStatus: 503 });
  await a.page.waitForSelector("#btTentar");
  assert.match(await a.page.$eval("#painel", (e) => e.textContent), /Nenhuma carta saiu do seu álbum/);
  await a.ctx.close();
  const b = await abrir("/trocas.html", { limites: { ativa: true, trocas: { feitas_hoje: 0, max_por_dia: 3 }, ofertas_abertas: { usadas: 0, max: 5 }, conta_apta: { apta: false, motivos: ["a conta precisa ter pelo menos 3 dias"], idade_minima_dias: 3 }, moedas_hoje: { total: 0 }, sequencia: { dias: 0, proximo_bonus: { em_dias: 7, moedas: 15 } } } });
  await b.page.waitForSelector(".tr-aviso");
  assert.match(await b.page.$eval(".tr-aviso", (e) => e.textContent), /pelo menos 3 dias/);
  assert.ok(await b.page.$eval("#btCriar", (e) => e.disabled));
  await b.ctx.close();
});

test("trocas: celular 360px sem rolagem lateral, com os três contadores e o cartão da oferta inteiro", opts, async () => {
  const { ctx, page, erros } = await abrir("/trocas.html", {}, { width: 360, height: 740 });
  await page.waitForSelector(".of");
  assert.ok(await semRolagemLateral(page), "rolagem lateral");
  const caixa = await page.$eval(".of", (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right }; });
  assert.ok(caixa.l >= 0 && caixa.r <= 360, JSON.stringify(caixa));
  const alvo = await page.$eval("[data-aceitar]", (b) => b.getBoundingClientRect().height);
  assert.ok(alvo >= 44, "botão com 44px ou mais");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("perfil de outra pessoa: Propor troca abre as duas listas e envia a proposta", opts, async () => {
  const { ctx, page, api, erros } = await abrir("/perfil.html?u=ana_flogueira");
  await page.waitForSelector("#btTroca");
  await page.click("#btTroca");
  await page.click(`input[name=pedir][value="${RAROS[1].id}"]`, { force: true });
  await page.click(`input[name=dar][value="${RAROS[0].id}"]`, { force: true });
  await page.click("#trEnvia");
  await page.waitForFunction(() => !document.querySelector(".tr-dlg[open]"));
  assert.deepStrictEqual(api.st.bodies["POST /api/trocas"], { carta_oferecida: RAROS[0].id, carta_pedida: RAROS[1].id, destinatario: "ana_flogueira" });
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("perfil: sem o que trocar avisa; no próprio perfil vira Suas trocas", opts, async () => {
  // ela só tem uma carta que eu já tenho: nada que me falte pra trocar
  const a = await abrir("/perfil.html?u=ana_flogueira", { cartasDela: [{ id: RAROS[0].id, colecao_id: RAROS[0].id.split("-")[0], numero: 1, nome: RAROS[0].nome, emoji: "⭐", raridade: "Raro" }] });
  await a.page.waitForSelector("#btTroca");
  await a.page.click("#btTroca");
  await a.page.waitForFunction(() => /ainda não têm o que trocar/.test(document.getElementById("toast")?.textContent || ""));
  assert.strictEqual(!!(await a.page.$(".tr-dlg[open]")), false);
  await a.ctx.close();
  const c = await abrir("/perfil.html?u=teste");
  await c.page.waitForSelector(".pf-tools a[href='trocas.html']");
  assert.strictEqual(!!(await c.page.$("#btTroca")), false);
  await c.ctx.close();
});

test("perfil: ofertas da pessoa no mural aparecem mesmo sem vitrine e dá pra aceitar dali", opts, async () => {
  const exp = new Date(Date.now() + 20 * 36e5).toISOString();
  const { ctx, page, api, erros } = await abrir("/perfil.html?u=ana_flogueira", { ofertasDela: [
    { id: 11, status: "aberta", proponente: "ana_flogueira", oferecida: carta(RAROS[1]), pedida: carta(RAROS[0]), expira_em: exp, pode_aceitar: true, bloqueio: null },
    { id: 13, status: "aberta", proponente: "ana_flogueira", oferecida: carta(RAROS[2]), pedida: carta(RAROS[4]), expira_em: exp, pode_aceitar: false, bloqueio: { codigo: "sem_a_carta", erro: "x" } }] });
  // perfil por páginas (#296): as ofertas ficam na parte da vitrine, aberta pelo menu do visual
  await page.waitForSelector(".vit-of", { state: "attached" });
  await page.click('#pf [data-ir="pfs-trocas"]');
  await page.waitForSelector(".vit-of");
  assert.strictEqual(await page.$$eval(".vit-of", (l) => l.length), 2);
  assert.match(await page.$eval("#pf-vit", (e) => e.textContent), /No mural agora \(2\)/);
  assert.match(await page.$$eval(".vit-of", (l) => l[1].textContent), /Você não tem essa carta/);
  await page.click('[data-aceitarof="11"]');
  await page.click(".tr-dlg #trOk");
  await page.waitForFunction(() => !document.querySelector(".tr-dlg[open]"));
  assert.strictEqual(api.n("POST /api/trocas/11/aceitar"), 1);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("trocas: oferta \"qualquer uma que eu não tenha\" diz quais repetidas servem e manda a escolhida", opts, async () => {
  const exp = new Date(Date.now() + 20 * 36e5).toISOString(), livre = (id, o) => ({ id, status: "aberta", minha: false, proponente: "ana_flogueira", oferecida: carta(RAROS[1]), qualquer: true, pedida: null, expira_em: exp, moedas_por_lado: 5, ...o });
  const { ctx, page, api, erros } = await abrir("/trocas.html", { qtd: { [RAROS[0].id]: 3, [RAROS[3].id]: 2, [RAROS[4].id]: 2 },
    mural: [livre(11, { pode_aceitar: true, bloqueio: null, servem: [RAROS[0].id, RAROS[3].id] }), livre(14, { proponente: "bia", pode_aceitar: false, bloqueio: { codigo: "nenhuma_serve", erro: "x" }, servem: [] })] }, { width: 360, height: 740 });
  await page.waitForSelector(".of");
  assert.match(await page.$eval(".tr-sec.sim", (e) => e.innerText), /Dá pra trocar agora/);
  assert.deepStrictEqual(await page.$$eval(".tr-sec.sim .of-serve li", (l) => l.map((x) => x.className)), ["sim", "sim", "nao"]);
  assert.match(await page.$eval(".tr-sec.nao", (e) => e.innerText), /Suas repetidas dessa raridade a pessoa já tem/);
  await page.click('[data-aceitar="11"]');
  assert.ok(await page.$eval("#trOk", (b) => b.disabled), "primeiro escolhe qual entrega");
  await page.click(`input[name=entrego][value="${RAROS[3].id}"]`, { force: true });
  assert.ok(await semRolagemLateral(page));
  await page.click("#trOk");
  await page.waitForFunction(() => /Troca feita/.test(document.querySelector(".tr-dlg")?.textContent || ""));
  assert.deepStrictEqual(api.st.bodies["POST /api/trocas/11/aceitar"], { carta_entregue: RAROS[3].id });
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("trocas: figurinha que saiu do álbum some das listas e continua no histórico com o nome dela", opts, async () => {
  const redes = COL.find((c) => c.id === "redes").cards.filter((x) => x.id !== "redes-10");
  const cartas = redes.map((x, i) => ({ id: x.id, colecao_id: "redes", numero: i + 1, nome: x.name, emoji: x.e, raridade: x.r, meme_id: null, imagem: null }));
  const { ctx, page, erros } = await abrir("/trocas.html#minhas", { cartas, minhas: [{ id: 5, status: "aceita", minha: true, mural: true, proponente: "teste", destinatario: null, aceito_por: "ana_flogueira", qualquer: false,
    oferecida: { id: "redes-0", nome: "Tweet Antigo", emoji: "🐦", raridade: "Relíquia", colecao_id: "redes", meme_id: null, apagada: true }, pedida: carta(RAROS[1]), decidido_em: new Date().toISOString(), criado_em: new Date().toISOString(), expira_em: new Date().toISOString() }] });
  await page.waitForSelector(".of2");
  assert.match(await page.$eval(".of2", (e) => e.textContent), /Tweet Antigo[\s\S]*Relíquia/);
  const r = await page.evaluate(() => ({ saiu: !Trocas.IDX["redes-10"], nome: Trocas.IDX["redes-42"].name, num: Trocas.IDX["redes-9"].num, orkut: !!Trocas.IDX["orkut-0"], ci: COLLECTIONS[Trocas.info({ id: "redes-0", nome: "x", colecao_id: "redes" }).ci].id }));
  assert.deepStrictEqual(r, { saiu: true, nome: "Tô bege", num: "001", orkut: true, ci: "redes" });
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});
