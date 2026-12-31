// Álbum com cara de álbum de banca (anos 90/2000) e o modo expandido (duas páginas, folha molinha virando).
// Roda com arquivo explícito: node --test tests/front-album-antigo.test.js (precisa do Playwright; sem ele os testes são pulados).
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
    pacotes: st.pacotes, pacotes_abertos: st.abertos || 0, cartas: { distintas: Object.keys(st.qtd).length, total_no_album: 109, quantidade_total: 0, repetidas: 0 }
  });
  const album = () => ({
    colecoes: COLECOES.map((c) => ({ id: c.id, nome: c.n, total: c.cards.length, tenho: 0, completa: false, cartas: c.cards.map((x, i) => ({ id: idCarta(c, x, i), numero: i + 1, quantidade: st.qtd[idCarta(c, x, i)] || 0 })) })),
    total: 109, tenho: Object.keys(st.qtd).length, colecoes_completas: 0
  });
  const json = (route, status, corpo) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(corpo) });
  async function instalar(ctx) {
    // nada de rede externa (fontes do Google etc.): deixa o evento load rápido e o teste determinístico
    await ctx.route((url) => url.hostname !== "127.0.0.1", (r) => r.abort());
    // imagens do S3 (/midias/...): um PNG de 1 pixel, para a imagem carregar de verdade
    await ctx.route("**/midias/**", (r) => r.fulfill({ status: 200, contentType: "image/png", body: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64") }));
    await ctx.route("**/api/**", async (route) => {
      const req = route.request(), u = new URL(req.url()), p = u.pathname, m = req.method();
      const chave = `${m} ${p}`;
      st.log.push(chave);
      if (p === "/api/eu" && st.euStatus !== 200) return json(route, st.euStatus, { erro: "falhou" });
      if (p === "/api/eu") return json(route, 200, { usuario: { id: 1, apelido: "teste", avatar_gato: null, avatar_url: null }, patente: st.patente, proxima_patente: st.proxima, moedas: st.moedas, xp: st.xp, csrf: "tok" });
      if (p === "/api/carteira") return st.carteiraStatus === 200 ? json(route, 200, carteira()) : json(route, st.carteiraStatus, { erro: "não autenticado" });
      if (p === "/api/cartas") return st.cartas ? json(route, 200, { itens: st.cartas }) : json(route, 404, { erro: "não mockado" });
      if (p === "/api/album") return json(route, 200, album());
      if (p === "/api/visita") return json(route, 200, { dia: "2026-11-19", primeira_visita_do_dia: true, xp_ganho: 10, pacotes_ganhos: [], carteira: { xp: st.xp, moedas: st.moedas } });
      if (p === "/api/pacotes/tipos") return json(route, 200, { itens: TIPOS });
      if (p === "/api/pacotes/comprar") return st.comprar402 ? json(route, 402, { erro: "moedas insuficientes" }) : json(route, 201, { estoque_id: 1, tipo: "classico", carteira: { xp: st.xp, moedas: st.moedas } });
      if (p === "/api/pacotes/abrir" && st.abrir402) return json(route, 402, { erro: "moedas insuficientes" });
      if (p === "/api/pacotes/abrir") {
        st.corpoAbrir = JSON.parse(req.postData() || "{}");
        const col = COLECOES[0];
        const cartas = col.cards.slice(0, 5).map((c, i) => ({ id: idCarta(col, c, i), nome: c.name, emoji: c.e, raridade: c.r, colecao_id: col.id, meme_id: c.meme || null, nova: !st.qtd[idCarta(col, c, i)] }));
        cartas.forEach((c) => { st.qtd[c.id] = (st.qtd[c.id] || 0) + 1; });
        st.moedas += 50; st.xp += 600; st.patente = PROX; st.proxima = null; st.pacotes = []; st.abertos = (st.abertos || 0) + 1;
        return json(route, 200, { pacote_id: 1, tipo: "boas", nome: "Boas-vindas", cartas, novas: cartas.filter((c) => c.nova).length, xp_ganho: 600, moedas_ganhas: 50, colecoes_completas: [], carteira: { xp: st.xp, moedas: st.moedas } });
      }
      if (p === "/api/trocas" && m === "POST") { (st.criadas = st.criadas || []).push(JSON.parse(req.postData() || "{}")); return json(route, 201, { ok: true, id: 9 }); }
      if (p === "/api/trocas") return json(route, 200, { itens: [] });
      if (p === "/api/eventos") return json(route, 202, { ok: true });
      return json(route, 404, { erro: "não mockado" });
    });
  }
  return { st, n, instalar };
}

async function abrirPagina(pagina, over, { init } = {}) {
  const api = criarApi(over);
  const ctx = await browser.newContext({ viewport: over && over.vp || { width: 1280, height: 900 }, reducedMotion: over && over.reduz ? "reduce" : "no-preference" });
  if (over && over.tema) await ctx.addInitScript((t) => { try { localStorage.setItem("ns_theme", t); } catch (e) { /* sem storage */ } }, over.tema);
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
// metade das cartas de cada coleção (ids <colecao>-<i>), algumas repetidas
const QTD = {};
COLECOES.forEach((c) => c.cards.forEach((x, i) => { if (i % 2 === 0) QTD[idCarta(c, x, i)] = i % 4 === 0 ? 2 : 1; }));
const abrirAlbum = async (o = {}) => { const r = await abrirPagina("/album.html", { pacotes: [], qtd: { ...QTD }, ...o }); await esperarEconomia(r.page); await r.page.waitForSelector("#cards .slot"); return r; };

// contraste no papel: fundo = cor sólida mais próxima ou a cor do papel da página (--papel)
const medirPapel = (raiz) => {
  const parse = (s) => { const k = /color\(srgb ([^)]+)\)/.exec(s); if (k) { const p = k[1].split(/[ \/]+/).filter(Boolean).map(Number); return { r: p[0] * 255, g: p[1] * 255, b: p[2] * 255, a: p[3] === undefined ? 1 : p[3] }; }
    const m = /rgba?\(([^)]+)\)/.exec(s); if (!m) return null; const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p[3] === undefined ? 1 : p[3] }; };
  // cor do papel da página: no escuro é a mistura --papel-n (cor da coleção + quase preto); no claro, --papel
  const papel = (pg) => { const d = document.createElement("i"); d.style.cssText = "position:absolute;width:1px;height:1px;background:var(--papel-n,var(--papel))"; pg.appendChild(d); const c = parse(getComputedStyle(d).backgroundColor); d.remove(); return c; };
  const hex = (h) => { h = h.trim().replace("#", ""); return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: 1 }; };
  const L = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const mix = (f, b, a) => ({ r: f.r * a + b.r * (1 - a), g: f.g * a + b.g * (1 - a), b: f.b * a + b.b * (1 - a), a: 1 });
  const out = { falhas: [], pequenas: [] };
  for (const e of document.querySelector(raiz).querySelectorAll("*")) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim())) continue;
    if (e.closest("[aria-hidden=true],button:disabled,h1,h3.tt")) continue; // títulos: arte de época grande (contorno/sombra), medidos à parte
    const cs = getComputedStyle(e); if (cs.display === "none" || cs.visibility === "hidden") continue;
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    const px = parseFloat(cs.fontSize); if (px < 12) out.pequenas.push(e.className + " " + px + "px " + e.textContent.trim().slice(0, 15));
    let bg = null, pilha = [];
    // fundo desenhado com degradê (botão Expandir, arte da figurinha): não dá para medir pela cor sólida; fica de fora
    let degrade = false; for (let x = e; x && !x.classList.contains("pg"); x = x.parentElement) if (getComputedStyle(x).backgroundImage.includes("gradient")) { degrade = true; break; }
    if (degrade) continue;
    for (let x = e; x; x = x.parentElement) { const c = parse(getComputedStyle(x).backgroundColor); if (c && c.a > 0) { pilha.push(c); if (c.a > 0.95) break; } if (x.classList.contains("pg")) { pilha.push(papel(x)); break; } }
    bg = pilha.pop() || { r: 255, g: 255, b: 255, a: 1 }; while (pilha.length) { const c = pilha.pop(); bg = mix(c, bg, c.a); }
    const fg = parse(cs.color); const ef = mix(fg, bg, fg.a), x = L(ef), y = L(bg), ratio = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
    const grande = px >= 24 || (px >= 18.66 && parseInt(cs.fontWeight) >= 700);
    if (ratio < (grande ? 3 : 4.5)) out.falhas.push(`${e.className} ${cs.color} ${ratio.toFixed(2)} ${e.textContent.trim().slice(0, 15)}`);
  }
  return out;
};

for (const tema of ["light", "dark"]) for (const vp of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
  test(`álbum antigo ${vp.width}px (${tema}): 8 coleções com tema próprio, 3 vagas por linha (6 no PC), alvos 44px, fonte >= 12px, contraste e sem overflow`, opts, async () => {
    const { ctx, page, erros } = await abrirAlbum({ vp, tema });
    const temas = new Set();
    for (let k = 0; k < COLECOES.length; k++) {
      await page.evaluate((k) => setCol(k), k);
      const c = await page.evaluate(() => ({ cls: document.getElementById("pagina").className, t: document.getElementById("ct").textContent }));
      assert.ok(c.cls.includes("t-" + COLECOES[k].id), c.cls); assert.strictEqual(c.t, COLECOES[k].n);
      temas.add(await page.$eval("#ct", (h) => getComputedStyle(h).fontFamily + "|" + getComputedStyle(h).color));
      const cols = await page.$$eval("#cards .slot", (l) => new Set(l.map((x) => Math.round(x.getBoundingClientRect().left))).size);
      // PC (>= 1101px) mostra 6 vagas por linha (18 por página); tablet e celular, 3
      const porLinha = vp.width >= 1101 ? 6 : 3;
      assert.strictEqual(cols, Math.min(porLinha, COLECOES[k].cards.length), porLinha + " vagas por linha");
      const alvos = await page.$$eval("#cards .vaga, #pagina .about, #pagina .pager button", (l) => l.map((e) => [e.getBoundingClientRect().width, e.getBoundingClientRect().height, e.getAttribute("aria-label") || e.textContent.trim()]));
      for (const [w, h, n] of alvos) { assert.ok(w >= 44 && h >= 44, `alvo pequeno ${w}x${h} ${n}`); assert.ok(n, "sem nome acessível"); }
      const m = await page.evaluate(medirPapel, "#pagina");
      assert.deepStrictEqual(m.pequenas, [], COLECOES[k].id + " fontes"); assert.deepStrictEqual(m.falhas, [], COLECOES[k].id + " contraste");
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sem overflow");
      // papel: claro no tema claro; no noturno escuro (tingido com a cor da coleção) e o título legível em cima dele
      const pp = await page.evaluate(() => { const pg = document.getElementById("pagina"), d = document.createElement("i");
        d.style.cssText = "position:absolute;width:1px;height:1px;background:var(--papel-n,var(--papel))"; pg.appendChild(d); const b = getComputedStyle(d).backgroundColor; d.remove();
        const h = document.getElementById("ct"), hc = getComputedStyle(h), barra = hc.backgroundImage !== "none";
        return { b, t: hc.color, barra }; });
      const rgb = (s) => { const k = /color\(srgb ([^)]+)\)/.exec(s); if (k) return k[1].split(/[ \/]+/).slice(0, 3).map((x) => +x * 255); return s.match(/[\d.]+/g).slice(0, 3).map(Number); };
      const lum = (v) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(v[0]) + 0.7152 * f(v[1]) + 0.0722 * f(v[2]); };
      const lp = lum(rgb(pp.b));
      assert.ok(tema === "dark" ? lp < 0.03 : lp > 0.6, `${COLECOES[k].id}: papel ${tema === "dark" ? "escuro" : "claro"} (${pp.b})`);
      if (tema === "dark" && !pp.barra) { const lt = lum(rgb(pp.t)), ct = (Math.max(lt, lp) + 0.05) / (Math.min(lt, lp) + 0.05); assert.ok(ct >= 3, `${COLECOES[k].id} (${tema}): título ${ct.toFixed(2)}`); }
    }
    assert.ok(temas.size >= 7, "títulos diferentes por coleção: " + temas.size);
    assert.deepStrictEqual(erros, []);
    await ctx.close();
  });
}

test("vaga: figurinha que tenho mostra nome, número e cópias; a que falta mostra o número e ???; clicar seleciona", opts, async () => {
  const { ctx, page, erros } = await abrirAlbum();
  const v = await page.$$eval("#cards .slot", (l) => l.slice(0, 2).map((s) => ({ nm: s.querySelector(".nm").textContent, fig: !!s.querySelector(".fig"), cp: (s.querySelector(".cp") || {}).textContent, nv: s.querySelector(".nv").textContent })));
  assert.deepStrictEqual(v[0], { nm: COLECOES[0].cards[0].name, fig: true, cp: "x2", nv: "001" });
  assert.deepStrictEqual(v[1], { nm: "???", fig: false, cp: undefined, nv: "002" });
  await page.click("#cards .slot:nth-child(3) .vaga");
  assert.ok(await page.$eval("#cards .slot:nth-child(3) .vaga", (b) => b.classList.contains("sel")));
  assert.match(await page.$eval("#det", (d) => d.textContent), new RegExp(COLECOES[0].cards[2].name));
  assert.match(await page.$eval("#premio", (d) => d.textContent), new RegExp(`Complete do nº 001 ao nº ${String(COLECOES[0].cards.length).padStart(3, "0")}`));
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("expandir: abre na página atual, setas viram de 2 em 2, Esc fecha e o foco volta; Tab fica na mesa", opts, async () => {
  const { ctx, page, erros } = await abrirAlbum({ reduz: true });
  await page.evaluate(() => { setCol(2); pg(1); });
  await page.click("#btExp");
  assert.strictEqual(await page.getAttribute("#mesa", "aria-modal"), "true");
  const n0 = await page.textContent("#mesaN");
  assert.match(n0, /^Páginas \d+ e \d+ de \d+$/);
  const total = await page.evaluate(() => PAGS.length);
  assert.strictEqual(total, COLECOES.reduce((s, c) => s + Math.ceil(c.cards.length / 6), 0));
  // a página atual (Memes Icônicos, 2ª página) está aberta
  assert.ok(await page.evaluate(() => { const gi = PAGS.findIndex((P) => P.ci === 2 && P.pg === 1); return gi === esq || gi === esq + 1; }));
  const e0 = await page.evaluate(() => esq);
  await page.keyboard.press("ArrowRight");
  await page.waitForFunction((e) => esq === e + 2 && !document.querySelector(".mola"), e0, { timeout: 2000 });
  await page.keyboard.press("ArrowLeft");
  await page.waitForFunction((e) => esq === e && !document.querySelector(".mola"), e0, { timeout: 2000 });
  for (let i = 0; i < 6; i++) await page.keyboard.press("Tab");
  assert.ok(await page.evaluate(() => document.getElementById("mesa").contains(document.activeElement)), "foco preso na mesa");
  await page.keyboard.press("Escape");
  assert.strictEqual(await page.$eval("#mesa", (m) => m.hidden), true);
  assert.strictEqual(await page.evaluate(() => document.activeElement.id), "btExp");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("expandir: a folha vira molinha (tiras) e some no fim; clicar numa figurinha do livro abre o detalhe ali mesmo (sem sair da mesa)", opts, async () => {
  const { ctx, page, erros } = await abrirAlbum();
  await page.click("#btExp");
  // relógio da animação controlado pelo teste (medir a animação "ao vivo" dependia do ritmo dos quadros e era instável)
  await page.evaluate(() => { window.__T = 0; performance.now = () => window.__T; window.__q = []; window.__raf = window.requestAnimationFrame; window.requestAnimationFrame = (f) => { window.__q.push(f); }; });
  const passo = (t) => page.evaluate((t) => { window.__T = t; const q = window.__q; window.__q = []; q.forEach((f) => f(t)); }, t);
  await page.click("#btProx");
  await page.waitForSelector(".mola .tira");
  const n = await page.$$eval(".mola .tira", (l) => l.length);
  assert.strictEqual(n, await page.evaluate(() => TIRAS));
  assert.ok(n >= 8 && n <= 12, "tiras que bastem para curvar, sem pesar no celular");
  await passo(0); await passo(0); // folha parada pintada; o relógio começa no segundo quadro
  for (const t of [300, 600]) {
    await passo(t);
    const angulos = await page.$$eval(".mola .tira", (l) => l.map((x) => x.style.transform));
    assert.ok(new Set(angulos).size > 2, "as tiras dobram em ângulos diferentes (papel curvando) em " + t + "ms");
  }
  await passo(5000); await passo(5001); // arruma a página de baixo e só depois tira a folha
  assert.strictEqual(await page.evaluate(() => document.querySelector(".mola")), null);
  await page.evaluate(() => { window.requestAnimationFrame = window.__raf; });
  assert.strictEqual(await page.evaluate(() => esq), 2);
  const id = await page.$eval("#ladoE .vaga .fig", (f) => f.closest(".vaga").getAttribute("onclick").match(/'([^']+)'/)[1]);
  await page.click("#ladoE .vaga:has(.fig)");
  assert.strictEqual(await page.$eval("#mesa", (m) => m.hidden), false, "a mesa continua aberta");
  assert.strictEqual(await page.$eval("#mesaDet", (m) => m.hidden), false, "o painel de detalhe abre em cima da mesa");
  assert.strictEqual(await page.evaluate(() => sel), id);
  assert.strictEqual(await page.$eval("#mzDetT", (h) => h.textContent), await page.evaluate((i) => byId[i].name, id));
  assert.strictEqual(await page.evaluate(() => document.activeElement && document.activeElement.className), "mz-det-x", "foco no fechar");
  // setas não viram a página com o painel aberto; Esc fecha o painel e devolve o foco para a vaga, sem fechar a mesa
  await page.keyboard.press("ArrowRight");
  assert.strictEqual(await page.evaluate(() => esq), 2);
  await page.keyboard.press("Escape");
  assert.strictEqual(await page.$eval("#mesaDet", (m) => m.hidden), true);
  assert.strictEqual(await page.$eval("#mesa", (m) => m.hidden), false);
  assert.strictEqual(await page.evaluate((i) => document.activeElement && document.activeElement.dataset.id, id), id);
  // tocar fora do painel também fecha
  await page.click("#ladoE .vaga:has(.fig)");
  await page.mouse.click(5, 5);
  assert.strictEqual(await page.$eval("#mesaDet", (m) => m.hidden), true);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("expandir com prefers-reduced-motion: a folha ainda vira, inteira e rápida (sem dobrar em tiras)", opts, async () => {
  const { ctx, page } = await abrirAlbum({ reduz: true });
  await page.click("#btExp");
  await page.click("#btProx");
  await page.waitForSelector(".mola .tira");
  assert.strictEqual(await page.$$eval(".mola .tira", (l) => l.length), 1);
  await page.waitForFunction(() => !document.querySelector(".mola"), null, { timeout: 2000 });
  assert.strictEqual(await page.evaluate(() => esq), 2);
  await ctx.close();
});

test("expandir: cada tira mostra só a cara virada para a gente (Safari não espelha o verso) e o contador já vai para o destino", opts, async () => {
  const { ctx, page, erros } = await abrirAlbum();
  await page.click("#btExp");
  // relógio da animação controlado pelo teste
  await page.evaluate(() => { window.__T = 0; performance.now = () => window.__T; window.__q = []; window.requestAnimationFrame = (f) => { window.__q.push(f); }; });
  await page.evaluate(() => virar(1));
  assert.strictEqual(await page.textContent("#mesaN"), `Páginas 3 e 4 de ${await page.evaluate(() => PAGS.length)}`);
  const caras = () => page.$$eval(".mola .tira", (l) => l.map((t) => t.children[0].style.opacity + t.children[1].style.opacity));
  const passo = (t) => page.evaluate((t) => { window.__T = t; const q = window.__q; window.__q = []; q.forEach((f) => f(t)); }, t);
  await passo(0); await passo(0); await passo(1);
  assert.ok((await caras()).every((c) => c === "10"), "no começo só a frente aparece");
  await passo(550);
  const meio = await caras();
  assert.ok(meio.every((c) => c === "10" || c === "01"), "nunca as duas caras juntas");
  assert.ok(meio.includes("10") && meio.includes("01"), "no meio a ponta já mostra o verso e a lombada ainda a frente");
  await passo(990);
  assert.ok((await caras()).every((c) => c === "01"), "no fim só o verso aparece");
  await passo(1300);
  assert.ok((await caras()).every((c) => c === "01"), "na assentada (a ponta levanta um pouco) continua só o verso");
  assert.ok(await page.evaluate(() => !!document.querySelector(".mola")), "a folha ainda está assentando");
  await passo(1600); await passo(1601);
  assert.strictEqual(await page.evaluate(() => esq), 2);
  assert.strictEqual(await page.evaluate(() => document.querySelector(".mola")), null);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

// ---------- cartas do banco no álbum: imagem enviada no painel, edição e carta nova ----------
const NOVA_ID = `orkut-${COLECOES.find((c) => c.id === "orkut").cards.length}`;
const cartasApi = () => {
  const col = COLECOES.find((c) => c.id === "orkut");
  return col.cards.map((x, i) => ({ id: `orkut-${i}`, colecao_id: "orkut", numero: i + 1, nome: i === 0 ? "Carta Editada" : x.name, emoji: x.e, raridade: x.r, meme_id: x.meme || null, imagem: i === 0 ? "midias/carta-aabbccddeeff.webp" : null }))
    .concat({ id: NOVA_ID, colecao_id: "orkut", numero: col.cards.length + 1, nome: "Carta Nova do Painel", emoji: "🆕", raridade: "Raro", meme_id: null, imagem: "midias/carta-112233445566.webp" });
};

test("álbum: carta do painel com imagem mostra a imagem do S3, nome editado e carta nova no fim da coleção", opts, async () => {
  const { ctx, page, erros } = await abrirAlbum({ cartas: cartasApi(), qtd: { ...QTD, [NOVA_ID]: 1 } });
  await page.waitForFunction(() => typeof CARDS !== "undefined" && CARDS.some((c) => c.id === "orkut-0" && c.img));
  const r = await page.evaluate((nid) => ({ img: byId["orkut-0"].img, nome: byId["orkut-0"].name, nova: !!byId[nid], num: byId[nid] && byId[nid].num, pags: PAGS.filter((p) => p.ci === 0).reduce((s, p) => s + p.l.length, 0), total: COLLECTIONS[0].cards.length }), NOVA_ID);
  assert.strictEqual(r.img, "midias/carta-aabbccddeeff.webp"); assert.strictEqual(r.nome, "Carta Editada");
  assert.strictEqual(r.nova, true); assert.strictEqual(r.pags, r.total, "a carta nova entrou nas páginas do álbum expandido");
  await page.waitForSelector('#cards img[src="/midias/carta-aabbccddeeff.webp"]');
  assert.ok(await page.$('#cards img[src="/midias/carta-aabbccddeeff.webp"]'), "a imagem da carta aparece na vaga");
  assert.strictEqual(await page.evaluate(() => document.querySelector('#cards img[src="/midias/carta-aabbccddeeff.webp"]').nextElementSibling.hidden), true, "emoji escondido atrás da imagem");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("álbum: Páginas & Trends usa o id da carta e não a posição, e carta apagada no banco sai do álbum", opts, async () => {
  const k = COLECOES.findIndex((c) => c.id === "redes"), col = COLECOES[k];
  assert.strictEqual(col.n, "Páginas & Trends"); assert.strictEqual(col.cards.length, 41);
  const itens = col.cards.map((x) => ({ id: x.id, colecao_id: "redes", nome: x.name, emoji: x.e, raridade: x.r, meme_id: null, imagem: null }))
    .filter((c) => c.id !== "redes-10").concat({ id: "redes-139", colecao_id: "redes", nome: "Trend Nova", emoji: "🆕", raridade: "Comum", meme_id: null, imagem: null })
    .map((c, i) => ({ ...c, numero: i + 1 }));
  const { ctx, page, erros } = await abrirAlbum({ cartas: itens, qtd: { "redes-10": 1, "redes-11": 1, "redes-139": 1 } });
  await page.waitForFunction(() => typeof CARDS !== "undefined" && CARDS.some((c) => c.id === "redes-139"));
  const r = await page.evaluate((k) => ({
    saiu: !byId["redes-10"], sel: !!byId[sel], num: ["redes-9", "redes-11", "redes-133", "redes-139"].map((i) => byId[i].num + " " + byId[i].name), n: CARDS.filter((c) => c.ci === k).length,
    lado: document.querySelectorAll("#cols .col")[k].textContent, orkut: CARDS.filter((c) => c.ci === 0).length, pags: PAGS.filter((p) => p.ci === k).reduce((s, p) => s + p.l.length, 0)
  }), k);
  assert.strictEqual(r.saiu, true, "a carta que não está no banco some"); assert.strictEqual(r.sel, true);
  assert.deepStrictEqual(r.num, ["001 Site dos Menes", "002 Crentes Sinceros", "040 Stonks", "041 Trend Nova"]);
  assert.deepStrictEqual([r.n, r.pags], [41, 41]); assert.match(r.lado, /Páginas & Trends[\s\S]*1 \/ 41 cartas/, "a apagada não conta");
  assert.strictEqual(r.orkut, COLECOES[0].cards.length, "coleção que não veio na resposta fica como está");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("álbum: sem /api/cartas (404) segue com o data.js, sem erro", opts, async () => {
  const { ctx, page, erros } = await abrirAlbum();
  await page.waitForTimeout(800);
  assert.strictEqual(await page.evaluate(() => byId["orkut-0"].img), undefined);
  assert.ok(await page.$("#cards .slot"));
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("álbum: carta que perde a imagem no painel volta para a miniatura do vídeo ou emoji", opts, async () => {
  const lista = cartasApi(); lista[0].imagem = null;
  const { ctx, page } = await abrirAlbum({ cartas: lista });
  await page.waitForFunction(() => byId["orkut-0"].name === "Carta Editada");
  assert.strictEqual(await page.evaluate(() => byId["orkut-0"].img), undefined);
  assert.strictEqual(await page.$$eval('#cards img[src^="/midias/"]', (l) => l.length), 0);
  await ctx.close();
});

test("expandir: fechar no meio da virada termina a virada (sem folha sobrando) e reabrir funciona", opts, async () => {
  const { ctx, page, erros } = await abrirAlbum();
  await page.click("#btExp");
  await page.click("#btProx");
  await page.waitForSelector(".mola .tira");
  await page.keyboard.press("Escape");
  assert.strictEqual(await page.$eval("#mesa", (m) => m.hidden), true);
  assert.strictEqual(await page.evaluate(() => [!!document.querySelector(".mola"), virando, esq].join()), "false,false,2");
  await page.click("#btExp");
  await page.click("#btProx");
  await page.waitForSelector(".mola .tira");
  await page.waitForFunction(() => !document.querySelector(".mola"), null, { timeout: 4000 });
  assert.strictEqual(await page.evaluate(() => esq), 4);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("menu do álbum: só Coleções, Loja, Trocas, Ranking e o botão diferente “Voltar ao site”; Expandir com ícone de 4 setas", opts, async () => {
  const { ctx, page, erros } = await abrirAlbum();
  const itens = await page.$$eval("#sub a,#sub button", (l) => l.map((e) => e.textContent.trim()));
  assert.deepStrictEqual(itens, ["Coleções", "Loja", "Trocas", "Ranking", "Voltar ao site"]);
  const volta = await page.$eval("#sub a.back", (a) => ({ href: a.getAttribute("href"), borda: getComputedStyle(a).borderStyle }));
  assert.deepStrictEqual(volta, { href: "index.html", borda: "dashed" });
  assert.match(await page.$eval("#btExp .ico", (s) => s.innerHTML), /M9 4H4v5/);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("celular: coleções vêm antes do álbum (faixa que rola de lado), depois a carta; compartilhar diz “no seu perfil”", opts, async () => {
  const { ctx, page, erros } = await abrirAlbum({ vp: { width: 390, height: 844 } });
  const y = (s) => page.$eval(s, (e) => e.getBoundingClientRect().top + scrollY);
  assert.ok((await y("#cols")) < (await y(".album")), "coleções antes do álbum");
  assert.ok((await y(".album")) < (await y("#det")), "álbum antes da carta");
  assert.ok((await y("#det")) < (await y(".wallet")), "moedas depois da carta");
  const faixa = await page.$eval("#cols", (e) => ({ d: getComputedStyle(e).display, rola: e.scrollWidth > e.clientWidth, h: e.getBoundingClientRect().height }));
  assert.strictEqual(faixa.d, "flex"); assert.ok(faixa.rola, "a faixa rola de lado"); assert.ok(faixa.h < 120, "faixa baixinha: " + faixa.h);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sem overflow horizontal");
  const alb = await page.$eval(".album", (e) => e.getBoundingClientRect().width);
  assert.ok(alb >= 360, "álbum de ponta a ponta: " + alb);
  await page.evaluate(() => { const id = CARDS.find((c) => owned(c) > 0).id; pick(id); });
  assert.match(await page.$eval("#det .shrbtn .tx", (b) => b.firstChild.textContent.trim()), /^Compartilhar no seu perfil$/);
  assert.ok((await page.$eval("#det .shrbtn", (b) => b.getBoundingClientRect().height)) >= 44);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("paginação em uma linha só: primeira, vizinhas, última e … (no celular, 1 … atual … última)", opts, async () => {
  // tablet (6 vagas por página, como no celular): as coleções grandes passam de 9 páginas e aparecem os "…"
  for (const [vp, viz] of [[{ width: 1000, height: 900 }, 1], [{ width: 390, height: 844 }, 0]]) {
    const { ctx, page, erros } = await abrirAlbum({ vp });
    const itens = () => page.$$eval("#pager .nums > *", (l) => l.map((b) => b.textContent.trim()));
    const k = COLECOES.findIndex((c) => Math.ceil(c.cards.length / 6) > 9), tot = Math.ceil(COLECOES[k].cards.length / 6);
    await page.evaluate((k) => setCol(k), k);
    const S = 2 * viz + 5;
    const umaLinha = async () => {
      const tops = await page.$$eval("#pager > *, #pager .nums > *", (l) => l.map((e) => Math.round(e.getBoundingClientRect().top + e.getBoundingClientRect().height / 2)));
      assert.ok(Math.max(...tops) - Math.min(...tops) <= 2, "uma linha só: " + tops.join());
      const r = await page.$eval("#pager", (p) => { const a = p.getBoundingClientRect(), b = p.closest(".pg").getBoundingClientRect(); return a.left >= b.left - 1 && a.right <= b.right + 1; });
      assert.ok(r, "cabe na página");
    };
    assert.strictEqual((await itens()).length, S); assert.strictEqual((await itens())[0], "1"); assert.strictEqual((await itens()).at(-1), String(tot));
    await umaLinha();
    await page.evaluate(() => pg(5));
    const meio = await itens();
    assert.deepStrictEqual(meio, viz ? ["1", "…", "5", "6", "7", "…", String(tot)] : ["1", "…", "6", "…", String(tot)]);
    await umaLinha();
    assert.strictEqual(await page.$eval("#pager .nums button.on", (b) => b.textContent), "6");
    await page.evaluate((t) => pg(t - 1), tot);
    assert.strictEqual((await itens()).at(-1), String(tot)); assert.strictEqual((await itens()).length, S);
    await umaLinha();
    assert.strictEqual(await page.$$eval("#pager .pg-tot", (l) => l.length), 0);
    assert.deepStrictEqual(erros, []);
    await ctx.close();
  }
});

test("álbum expandido no celular em pé: uma página por vez, grande; deitado volta a mostrar duas", opts, async () => {
  const { ctx, page, erros } = await abrirAlbum({ vp: { width: 390, height: 844 } });
  await page.evaluate(() => abrirMesa());
  const l = await page.$eval("#livro", (e) => ({ uma: e.classList.contains("uma"), w: e.getBoundingClientRect().width }));
  assert.ok(l.uma, "modo uma página"); assert.ok(l.w >= 340, "página larga: " + l.w);
  assert.match(await page.$eval("#mesaN", (e) => e.textContent), /^Página 1 de \d+$/);
  await page.evaluate(() => virar(1)); await page.waitForTimeout(900);
  assert.match(await page.$eval("#mesaN", (e) => e.textContent), /^Página 2 de/);
  await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(300);
  assert.strictEqual(await page.$eval("#livro", (e) => e.classList.contains("uma")), false);
  assert.match(await page.$eval("#mesaN", (e) => e.textContent), /^Páginas 1 e 2 de/);
  const lv = await page.$eval("#livro", (e) => e.getBoundingClientRect());
  assert.ok(lv.height >= 340, "deitado o livro usa a altura toda: " + lv.height);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("celular em pé: a página vira como papel mole (tiras pela lombada), nos dois sentidos, e sobra só a página nova", opts, async () => {
  const { ctx, page, erros } = await abrirAlbum({ vp: { width: 390, height: 844 } });
  await page.click("#btExp");
  assert.match(await page.textContent("#mesaN"), /^Página 1 de \d+$/);
  await page.evaluate(() => virar(1));
  const meio = await page.evaluate(() => { const m = document.querySelector(".mola.uma1"); return m ? { tiras: m.querySelectorAll(".tira").length, verso: !!m.querySelector(".cara.v .pg.verso"), largura: Math.round(m.getBoundingClientRect().width), livro: Math.round(document.getElementById("livro").getBoundingClientRect().width) } : null; });
  assert.ok(meio, "folha mole na tela");
  assert.strictEqual(meio.tiras, await page.evaluate(() => TIRAS));
  assert.ok(meio.verso, "verso da folha é papel");
  assert.ok(Math.abs(meio.largura - meio.livro) <= 2, "a folha ocupa a página inteira");
  await page.waitForFunction(() => esq === 1 && !document.querySelector(".mola"), null, { timeout: 3000 });
  assert.match(await page.textContent("#mesaN"), /^Página 2 de \d+$/);
  // durante a virada a folha curva: a ponta gira mais que a lombada
  await page.evaluate(() => virar(-1));
  await page.waitForTimeout(450);
  const angs = await page.evaluate(() => [...document.querySelectorAll(".mola.uma1 .tira")].map((t) => Math.abs(parseFloat((t.style.transform.match(/-?[\d.]+(?=deg)/) || ["0"])[0]))));
  assert.ok(angs.some((a) => a > 0.5), JSON.stringify(angs));
  await page.waitForFunction(() => esq === 0 && !document.querySelector(".mola"), null, { timeout: 3000 });
  assert.strictEqual(await page.$$eval("#livro .pg", (l) => l.length), 1, "fica só a página nova");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("detalhe da carta: o nome da coleção no rodapé usa a letra e a cor da coleção (como o título da página)", opts, async () => {
  const { ctx, page } = await abrirPagina("/album.html");
  await page.waitForFunction(() => typeof pick === "function" && typeof CARDS !== "undefined");
  const r = await page.evaluate(() => { const c = CARDS.find((x) => x.ci === 0); QTD[c.id] = 1; pick(c.id);
    const ft = document.querySelector("#det .det-palco .card .ft-col"), tt = document.createElement("h3"); tt.className = "tt";
    const pg = document.createElement("div"); pg.className = "pg t-" + COLLECTIONS[0].id; pg.append(tt); document.body.append(pg);
    const a = getComputedStyle(ft), b = getComputedStyle(tt), out = { txt: ft.textContent, f1: a.fontFamily, f2: b.fontFamily, c1: a.color, c2: b.color, palco: ft.closest(".det-palco").className }; pg.remove(); return out; });
  assert.strictEqual(r.txt, "Lendas do Orkut");
  assert.match(r.palco, /\bt-orkut\b/);
  assert.strictEqual(r.f1, r.f2, "mesma fonte do título da coleção");
  assert.strictEqual(r.c1, r.c2, "mesma cor do título da coleção");
  await ctx.close();
});


// ===== álbum expandido imersivo: explicação no "i", fundo, bolinho de pacotes, abrir na mesa e colar =====
test("expandir: o i ao lado do botão explica o modo (passar o mouse, focar ou tocar) e o Esc fecha", opts, async () => {
  const { ctx, page, erros } = await abrirAlbum();
  const vis = () => page.$eval(".exp-tip", (t) => getComputedStyle(t).visibility);
  assert.strictEqual(await vis(), "hidden");
  await page.hover("#btExpI"); await page.waitForTimeout(250);
  assert.strictEqual(await vis(), "visible", "passar o mouse mostra");
  const txt = await page.textContent(".exp-tip");
  for (const t of ["Álbum expandido", "Fundo", "Pacotes rasgados", "Abrir e colar", "Repetidas"]) assert.ok(txt.includes(t), t);
  await page.mouse.move(5, 5); await page.click("#btExpI"); await page.waitForTimeout(250);
  assert.strictEqual(await page.getAttribute("#btExpI", "aria-expanded"), "true"); assert.strictEqual(await vis(), "visible", "tocar mostra");
  await page.keyboard.press("Escape"); await page.waitForTimeout(250);
  assert.strictEqual(await page.getAttribute("#btExpI", "aria-expanded"), "false");
  const bb = await page.$eval("#btExpI", (b) => { const r = b.getBoundingClientRect(); return [r.width, r.height]; });
  assert.ok(bb[0] >= 24 && bb[1] >= 24, "alvo do i: " + bb);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("expandir imersivo: fundo escolhido fica salvo; bolinho com os pacotes abertos; arrastar para fora limpa", opts, async () => {
  const { ctx, page, erros } = await abrirAlbum({ abertos: 3 });
  await page.evaluate(() => abrirMesa());
  assert.strictEqual(await page.$$eval("#mesaPilha .mz-jog", (l) => l.length), 3, "um pacote rasgado por pacote aberto");
  assert.ok(await page.$eval("#mesa", (m) => m.classList.contains("f-madeira")), "começa na madeira");
  await page.click("#btFundo"); assert.strictEqual(await page.$eval("#mesaFundos", (p) => p.hidden), false);
  await page.click(".mf-abas button:nth-child(2)");
  assert.strictEqual(await page.$eval("#mesaFundos", (p) => p.hidden), false, "trocar de aba não fecha o painel");
  assert.deepStrictEqual(await page.$$eval(".mf-op", (l) => l.map((b) => b.dataset.f)), ["vermelhao", "caquinho", "taco", "granilite", "grama", "carpete"]);
  await page.click('.mf-op[data-f="caquinho"]');
  assert.ok(await page.$eval("#mesa", (m) => m.classList.contains("f-caquinho") && /svg/.test(m.style.background)));
  assert.strictEqual(await page.evaluate(() => JSON.parse(localStorage.getItem("ns_mesa")).fundo), "caquinho");
  await page.mouse.click(5, 450); assert.strictEqual(await page.$eval("#mesaFundos", (p) => p.hidden), true, "clicar fora fecha");
  // arrasta o de cima para fora da tela
  // pega pela ponta que aparece (o resto pode estar por baixo do livro)
  const b = await page.$eval("#mesaPilha .mz-jog:last-child", (j) => { const r = j.getBoundingClientRect(); for (let y = r.top + 10; y < r.bottom; y += 8) for (let x = Math.max(2, r.left + 6); x < r.right; x += 8) if (document.elementFromPoint(x, y)?.closest(".mz-jog") === j) return { x, y }; return null; });
  assert.ok(b, "dá para pegar o pacote de cima");
  await page.mouse.move(b.x, b.y); await page.mouse.down();
  await page.mouse.move(b.x + 20, b.y, { steps: 3 }); await page.mouse.move(3, 3, { steps: 4 }); await page.mouse.up();
  await page.waitForTimeout(700);
  assert.strictEqual(await page.$$eval("#mesaPilha .mz-jog", (l) => l.length), 2, "saiu da mesa");
  assert.strictEqual(await page.evaluate(() => JSON.parse(localStorage.getItem("ns_mesa")).limpos[1]), 1);
  // fechou e abriu de novo: o fundo e a limpeza continuam
  await page.evaluate(() => { fecharMesa(); abrirMesa(); });
  assert.ok(await page.$eval("#mesa", (m) => m.classList.contains("f-caquinho")));
  assert.strictEqual(await page.$$eval("#mesaPilha .mz-jog", (l) => l.length), 2);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

for (const [nome, vp] of [["PC", { width: 1280, height: 900 }], ["celular", { width: 390, height: 844 }]]) {
  test(`expandir imersivo (${nome}): abre pacote na mesa; nova fica com a vaga vazia até colar; vaga errada balança; Esc solta; repetida vai pro bolinho`, opts, async () => {
    // orkut-1 já está no álbum: vem repetida
    const { ctx, page, api, erros } = await abrirAlbum({ vp, reduz: true, pacotes: [{ tipo: "boas", nome: "Boas-vindas", colecao_id: null, quantidade: 1 }], qtd: { "orkut-1": 1 } });
    await page.evaluate(() => abrirMesa());
    await page.waitForSelector("#mesaMonte:not([hidden])");
    await page.click("#mesaMonte");
    await page.waitForFunction(() => document.querySelectorAll("#mesaBand .mz-nova").length === 5);
    assert.strictEqual(api.n("POST /api/pacotes/abrir"), 1);
    assert.strictEqual(await page.$eval("#mesaMonte", (b) => b.hidden || getComputedStyle(b).display === "none"), true, "sem mais pacotes, o monte some");
    await page.waitForFunction(() => document.querySelectorAll("#mesaPilha .mz-jog").length === 1); // o pacote rasgado cai no bolinho
    assert.strictEqual(await page.$$eval("#mesaBand .mz-nova.rep", (l) => l.length), 1, "a 002 vem marcada como repetida");
    // a 001 é nova: já está no álbum (servidor), mas a vaga fica vazia até colar
    assert.ok(await page.evaluate(() => owned(byId["orkut-0"]) === 1));
    const vaga = (id) => `#livro .lado .vaga[data-id="${id}"]`;
    assert.strictEqual(await page.$$eval(vaga("orkut-0") + " .fig", (l) => l.length), 0, "vaga vazia antes de colar");
    // celular: as setas continuam visíveis com a bandeja aberta
    const sobrepoe = await page.evaluate(() => { const a = document.getElementById("btProx").getBoundingClientRect(), b = document.getElementById("mesaBand").getBoundingClientRect(); return !(a.bottom <= b.top || a.top >= b.bottom || a.right <= b.left || a.left >= b.right) || a.bottom > innerHeight || b.bottom > innerHeight; });
    assert.strictEqual(sobrepoe, false, "setas e bandeja não se cobrem e cabem na tela");
    const k = (id) => page.evaluate((id) => [...document.querySelectorAll("#mesaBand .mz-nova")].find((b) => b.getAttribute("aria-label").includes("nº " + byId[id].num)).dataset.k, id);
    await page.click(`#mesaBand .mz-nova[data-k="${await k("orkut-0")}"]`);
    assert.ok(await page.$(".mz-mao"), "figurinha na mão");
    assert.ok(await page.$(vaga("orkut-0") + ".alvo"), "a vaga dela pisca");
    assert.match(await page.textContent("#mesaAviso"), /Toque na vaga nº 001/);
    // vaga errada: balança e continua na mão (e a mesa não fecha)
    await page.click(vaga("orkut-2"));
    assert.ok(await page.$eval(vaga("orkut-2"), (v) => v.classList.contains("erro")));
    assert.strictEqual(await page.$eval("#mesa", (m) => m.hidden), false); assert.ok(await page.$(".mz-mao"));
    // Esc devolve para a bandeja sem fechar a mesa
    await page.keyboard.press("Escape");
    assert.strictEqual(await page.$$eval(".mz-mao", (l) => l.length), 0); assert.strictEqual(await page.$eval("#mesa", (m) => m.hidden), false);
    // pega de novo e cola
    await page.click(`#mesaBand .mz-nova[data-k="${await k("orkut-0")}"]`); await page.click(vaga("orkut-0"));
    await page.waitForSelector(vaga("orkut-0") + " .fig");
    assert.ok(await page.$eval(vaga("orkut-0") + " .fig", (f) => f.classList.contains("r5")), "a Mítica brilha (r5)");
    assert.strictEqual(await page.$$eval("#mesaBand .mz-nova", (l) => l.length), 4);
    // repetida: toca e ela vai para o bolinho de trocas
    await page.click(`#mesaBand .mz-nova[data-k="${await k("orkut-1")}"]`);
    await page.waitForTimeout(100);
    assert.strictEqual(await page.$$eval(".mz-mao:not(.voa)", (l) => l.length), 0, "repetida não fica na mão");
    assert.strictEqual(await page.$eval("#mesaRep", (b) => b.hidden), false); assert.match(await page.textContent("#mesaRep .mz-n"), /^1$/);
    // colar todas
    await page.click(".mz-todas");
    for (const id of ["orkut-2", "orkut-3", "orkut-4"]) if (await page.$(vaga(id))) assert.ok(await page.$(vaga(id) + " .fig"), id + " colada");
    assert.strictEqual(await page.$eval("#mesaBand", (b) => b.hidden), true);
    await page.click("#btFechar"); assert.strictEqual(await page.$eval("#mesa", (m) => m.hidden), true);
    assert.deepStrictEqual(erros, []);
    await ctx.close();
  });
}

test("expandir imersivo: fechar com figurinhas na bandeja cola tudo (já estão no álbum) e o pacote abre uma vez só", opts, async () => {
  const { ctx, page, api, erros } = await abrirAlbum({ reduz: true, pacotes: [{ tipo: "boas", nome: "Boas-vindas", colecao_id: null, quantidade: 1 }] });
  await page.evaluate(() => abrirMesa());
  await page.waitForSelector("#mesaMonte:not([hidden])");
  await page.evaluate(() => { mesaAbrirPacote(); mesaAbrirPacote(); }); // dois toques seguidos
  await page.waitForFunction(() => document.querySelectorAll("#mesaBand .mz-nova").length === 5);
  assert.strictEqual(api.n("POST /api/pacotes/abrir"), 1, "dois toques seguidos abrem um pacote só");
  await page.click(`#mesaBand .mz-nova[data-k="0"]`);
  await page.keyboard.press("Escape"); await page.keyboard.press("Escape");
  assert.strictEqual(await page.$eval("#mesa", (m) => m.hidden), true, "o 2º Esc fecha a mesa");
  assert.deepStrictEqual(await page.$$eval(".mz-mao", (l) => l.map((e) => e.className)), [], "nada fica na mão");
  await page.evaluate(() => abrirMesa());
  assert.ok(await page.$('#livro .lado .vaga[data-id="orkut-0"] .fig'), "ao reabrir, a figurinha está colada");
  assert.strictEqual(await page.$eval("#mesaBand", (b) => b.hidden), true);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("expandir: virar a página toca o som da folha; raridade do detalhe escrita na cor dela, sem bolinha, e dentro do quadro", opts, async () => {
  const { ctx, page, erros } = await abrirAlbum();
  await page.evaluate(() => { window.__pg = []; const f = SOM.pagina; SOM.pagina = (d) => { window.__pg.push(d); return f(d); }; abrirMesa(); });
  await page.click("#btProx"); await page.waitForTimeout(1500); await page.click("#btAnt"); await page.waitForTimeout(1500);
  assert.deepStrictEqual(await page.evaluate(() => window.__pg), [1, -1]);
  await page.evaluate(() => fecharMesa());
  for (const tema of ["light", "dark"]) {
    await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, tema);
    for (const r of ["Comum", "Relevante", "Raro", "Relíquia", "Lendário", "Mítico"]) {
      await page.evaluate((r) => { const c = CARDS.find((x) => x.r === r && owned(x) > 0) || CARDS.find((x) => x.r === r); pick(c.id); }, r);
      const k = await page.$eval("#det .det-kv b.r", (e) => ({ antes: getComputedStyle(e, "::before").content, cabe: e.getBoundingClientRect().right <= e.parentElement.getBoundingClientRect().right + 0.5, cor: getComputedStyle(e).color }));
      assert.ok(k.antes === "none" || k.antes === "normal", "sem bolinha");
      assert.ok(k.cabe, r + " cabe no quadro");
    }
  }
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("raridades clicáveis: mostram só as figurinhas daquela raridade, de todas as coleções, e voltam para a coleção", opts, async () => {
  const { ctx, page, erros } = await abrirAlbum();
  await page.click('.tp-rar .rar-b:has-text("Raro")');
  assert.strictEqual(await page.getAttribute('.tp-rar .rar-b:has-text("Raro")', "aria-pressed"), "true");
  assert.strictEqual(await page.$eval("#fRar", (e) => e.hidden), false);
  const ids = await page.$$eval("#cards .vaga", (l) => l.map((v) => v.dataset.id));
  const rar = await page.evaluate((ids) => ids.map((i) => byId[i].r), ids);
  assert.ok(ids.length > 0 && rar.every((r) => r === "Raro"), "só Raro");
  assert.ok(new Set(await page.evaluate((ids) => ids.map((i) => byId[i].ci), ids)).size > 1, "de mais de uma coleção");
  await page.click("#fRar .fr-x");
  assert.strictEqual(await page.$eval("#fRar", (e) => e.hidden), true);
  assert.ok((await page.evaluate(() => [...document.querySelectorAll("#cards .vaga")].every((v) => byId[v.dataset.id].ci === ci))));
  // sem "Sobre a coleção"; o Expandir é o botão de destaque
  assert.strictEqual(await page.$$eval(".a-bts .about:not(.exp)", (l) => l.length), 0);
  assert.match(await page.textContent("#btExp"), /Expandir álbum/);
  // detalhe: a carta não repete número e raridade dentro dela
  assert.strictEqual(await page.$$eval("#det .det-palco .card .top", (l) => l.length), 0);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("álbum expandido: trocar uma repetida acontece num painel em cima da mesa (sem ir para a página de trocas)", opts, async () => {
  const { ctx, page, api, erros } = await abrirAlbum();
  await page.click("#btExp");
  await page.click("#mesaRep");
  assert.strictEqual(await page.$eval("#mesaDet", (m) => m.hidden), false);
  const rep = await page.$eval("#mesaDet .mz-rep-op:not(.off)", (b) => b.getAttribute("onclick").match(/'([^']+)'/)[1]);
  await page.click("#mesaDet .mz-rep-op:not(.off)");
  await page.waitForSelector("#mesaDet input[name=mzq]:not([value=\"*\"])");
  const quero = await page.$eval("#mesaDet input[name=mzq]:not([value=\"*\"])", (i) => i.value);
  assert.strictEqual(await page.evaluate(([a, b]) => byId[a].r === byId[b].r && owned(byId[b]) === 0, [rep, quero]), true, "mesma raridade e que falta");
  await page.click("#mesaDet label.tr-opt:nth-child(2)");
  await page.click("#mzPub");
  await page.waitForSelector('#mesaDet h2:has-text("Oferta publicada")');
  assert.deepStrictEqual(api.st.criadas, [{ carta_oferecida: rep, carta_pedida: quero, destinatario: null }]);
  assert.match(page.url(), /album\.html/, "continua no álbum");
  assert.strictEqual(await page.$eval("#mesa", (m) => m.hidden), false);
  await page.click('#mesaDet button:has-text("Voltar ao álbum")');
  assert.strictEqual(await page.$eval("#mesaDet", (m) => m.hidden), true);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("celular e tablet (álbum normal): ao abrir o pacote a carta da vez aparece e dá para arrastar com o dedo para a próxima", opts, async () => {
  for (const vp of [{ width: 390, height: 844 }, { width: 820, height: 1100 }]) {
    const api = criarApi({ pacotes: [{ tipo: "classico", nome: "Pacote Clássico", colecao_id: null, quantidade: 1 }], qtd: { ...QTD } });
    const ctx = await browser.newContext({ viewport: vp, hasTouch: true, isMobile: vp.width < 700 });
    await api.instalar(ctx);
    const page = await ctx.newPage();
    const erros = []; page.on("pageerror", (e) => erros.push(e.message));
    await page.goto(base + "/album.html");
    await esperarEconomia(page);
    await page.evaluate(() => packFab());
    await page.waitForSelector("#pkW");
    await page.tap("#pkW");
    await page.waitForFunction(() => PA && PA.ativo, null, { timeout: 8000 });
    const c = await page.evaluate(() => { const t = paTopo(), q = t.getBoundingClientRect(); return { w: q.width, h: q.height, x: q.left + q.width / 2, y: q.top + q.height / 2, display: getComputedStyle(t).display }; });
    assert.ok(c.w > 150 && c.h > 200 && c.display !== "none", `${vp.width}px: carta da vez visível (${JSON.stringify(c)})`);
    // arrasta com o dedo (eventos de toque de verdade)
    const s = await ctx.newCDPSession(page);
    await s.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: c.x, y: c.y }] });
    for (let k = 1; k <= 10; k++) await s.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: c.x - 22 * k, y: c.y + k }] });
    await s.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForFunction(() => PA && PA.i === 1, null, { timeout: 4000 });
    assert.deepStrictEqual(erros, []);
    await ctx.close();
  }
});

test("carta selecionada: no celular e no tablet rola com a página, sem tampar totais e moedas; no PC continua ao lado", opts, async () => {
  for (const [vp, gruda] of [[{ width: 390, height: 800 }, false], [{ width: 1000, height: 900 }, false], [{ width: 1280, height: 900 }, true]]) {
    const { ctx, page, erros } = await abrirAlbum({ vp });
    await page.waitForSelector("#det h2");
    const r = await page.evaluate(() => {
      const det = document.getElementById("det"), coluna = document.getElementById("dcol");
      const tot = document.querySelector(".side>.tot"), y = tot.getBoundingClientRect().top + scrollY;
      scrollTo({ top: y - 200, behavior: "instant" });
      const d = det.getBoundingClientRect(), t = tot.getBoundingClientRect();
      return { gruda: [det, coluna].some((e) => getComputedStyle(e).position === "sticky"), cobre: d.bottom > t.top + 1 && d.top < t.bottom && d.right > t.left && d.left < t.right };
    });
    assert.deepStrictEqual(r, { gruda, cobre: false }, vp.width + "px");
    assert.deepStrictEqual(erros, []); await ctx.close();
  }
});
