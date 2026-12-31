// Linha do tempo completa com a chave "Imersivo": cada ano vira a rede social da época.
// Ligada (padrão, a mesma escolha da home): itens no formato da rede, sem estouro de largura, texto legível, tudo abre o meme.
// Desligada: a linha do tempo de antes, sem nada do imersivo.
// Roda com: node --test tests/front-linha-imersiva.test.js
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
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const servidor = () => new Promise((ok) => {
  const s = http.createServer((req, res) => {
    const arq = path.join(RAIZ, decodeURIComponent(new URL(req.url, "http://x").pathname));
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

async function abrir({ w = 1280, h = 900, imersiva = null, ano = "2012" } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (r) => r.fulfill({ status: 401, contentType: "application/json", body: '{"erro":"x"}' }));
  await ctx.addInitScript((v) => { try { localStorage.setItem("ns_convidado", "1"); if (v !== null) localStorage.setItem("ns_imersiva", v); } catch (e) { /* */ } }, imersiva);
  const page = await ctx.newPage();
  const erros = [];
  page.on("pageerror", (e) => erros.push("pageerror: " + e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|fonts\.g/.test(m.text())) erros.push("console: " + m.text()); });
  await page.goto(`${base}/linha-do-tempo.html#${ano}`);
  await page.waitForFunction(() => typeof KEYS !== "undefined" && document.querySelector(".lt-hero"));
  await page.addStyleTag({ content: ".lt-it{opacity:1!important;transform:none!important;transition:none!important}*,*:before,*:after{animation:none!important;transition:none!important}" });
  return { ctx, page, erros };
}

// texto do palco: tamanho (todo texto, enfeite incluído) e contraste (o que o leitor de tela lê, sobre fundo sólido)
const medir = () => {
  const parse = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s); if (!m) return null; const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p[3] === undefined ? 1 : p[3] }; };
  const L = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const mix = (f, b, a) => ({ r: f.r * a + b.r * (1 - a), g: f.g * a + b.g * (1 - a), b: f.b * a + b.b * (1 - a), a: 1 });
  const bgDe = (el) => { const pilha = []; for (let e = el; e; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.backgroundImage !== "none") return null; const c = parse(cs.backgroundColor); if (c && c.a > 0) { pilha.push(c); if (c.a > 0.95) break; } } let b = parse(getComputedStyle(document.body).backgroundColor) || { r: 255, g: 255, b: 255, a: 1 }; for (let i = pilha.length - 1; i >= 0; i--) b = mix(pilha[i], b, pilha[i].a); return b; };
  const falhas = [], pequenas = [], vistos = new Set();
  const raiz = document.querySelector(".ii-cols");
  if (!raiz) return { falhas: ["sem .ii-cols"], pequenas };
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const t = n.nodeValue.trim(); if (!t) continue;
    const e = n.parentElement; if (!e || vistos.has(e)) continue; vistos.add(e);
    const cs = getComputedStyle(e); if (cs.visibility === "hidden" || cs.display === "none") continue;
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    const px = parseFloat(cs.fontSize);
    if (px < 12) pequenas.push(`${e.className || e.tagName} ${px}px | ${t.slice(0, 24)}`);
    if (e.closest("[aria-hidden=true],.lt-th")) continue;
    const fg = parse(cs.color), bg = bgDe(e); if (!fg || !bg) continue;
    const ef = mix(fg, bg, fg.a), x = L(ef), y = L(bg), ratio = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
    const grande = px >= 24 || (px >= 18.66 && parseInt(cs.fontWeight) >= 700);
    if (ratio < (grande ? 3 : 4.5)) falhas.push(`${e.tagName.toLowerCase()}.${e.className} | ${cs.color} | ${ratio.toFixed(2)} | ${t.slice(0, 24)}`);
  }
  return { falhas, pequenas };
};

test("chave Imersivo: ligada por padrão (como na home); desligada fica só com a identidade do site (sem rede) e a escolha fica salva", opts, async () => {
  const { ctx, page, erros } = await abrir({ ano: "2018" });
  const r1 = await page.evaluate(() => ({ chk: document.getElementById("imvBtn").getAttribute("aria-checked"), cls: document.getElementById("stage").className, ii: document.querySelectorAll(".ii").length }));
  assert.equal(r1.chk, "true");
  assert.match(r1.cls, /th-yt ii-on/, "2018 vira YouTube no imersivo");
  assert.ok(r1.ii > 0);
  await page.click("#imvBtn");
  const r2 = await page.evaluate(() => ({ chk: document.getElementById("imvBtn").getAttribute("aria-checked"), cls: document.getElementById("stage").className, ii: document.querySelectorAll(".ii,.ii-cols").length, salvo: localStorage.getItem("ns_imersiva"), it: document.querySelectorAll(".lt-it").length }));
  assert.equal(r2.chk, "false");
  assert.equal(r2.cls, "lt-stage th-ns", "desligado, 2018 sem layout de rede: só o visual do site");
  assert.equal(r2.ii, 0, "nada do imersivo com a chave desligada");
  assert.equal(r2.salvo, "0");
  assert.ok(r2.it > 0);
  await page.reload();
  await page.waitForSelector(".lt-hero");
  assert.equal(await page.evaluate(() => document.getElementById("imvBtn").getAttribute("aria-checked")), "false", "a escolha vale na próxima visita");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("chave Imersivo veste a rede do ano quando ligada (ex.: vermelho do YouTube em 2018, cinza do Windows nos anos 90)", opts, async () => {
  const { ctx, page } = await abrir({ ano: "2018" });
  const yt = await page.evaluate(() => getComputedStyle(document.getElementById("imvBtn")).backgroundColor);
  assert.equal(yt, "rgb(204, 0, 0)");
  await page.evaluate(() => ir("1995–1999"));
  const w95 = await page.evaluate(() => getComputedStyle(document.getElementById("imvBtn")).backgroundColor);
  assert.equal(w95, "rgb(192, 192, 192)");
  await ctx.close();
});

for (const [w, h] of [[1280, 900], [390, 844]]) {
  test(`imersivo em todos os anos (${w}px): rede de cada época, sem estouro, texto >= 12px e legível, cada item abre o meme`, opts, async () => {
    const { ctx, page, erros } = await abrir({ w, h });
    const anos = await page.evaluate(() => KEYS.slice());
    const falhas = [], epocas = new Set();
    for (const k of anos) {
      await page.evaluate((k) => ir(k), k);
      const r = await page.evaluate(() => {
        const st = document.getElementById("stage"), its = [...st.querySelectorAll(".lt-it")];
        return { cls: st.className, n: its.length, semBotao: its.filter((a) => !a.querySelector(".lt-ab")).length, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth };
      });
      epocas.add(r.cls.split(" ")[1]);
      if (!/ii-on/.test(r.cls)) falhas.push(`${k}: sem imersivo`);
      if (!r.n) falhas.push(`${k}: nenhum item`);
      if (r.semBotao) falhas.push(`${k}: ${r.semBotao} item(ns) sem o botão do meme`);
      if (r.sw > r.cw) falhas.push(`${k}: estouro horizontal ${r.sw} > ${r.cw}`);
      const m = await page.evaluate(medir);
      for (const x of m.pequenas) falhas.push(`${k}: fonte pequena ${x}`);
      for (const x of m.falhas) falhas.push(`${k}: contraste ${x}`);
    }
    assert.ok(epocas.size >= 22, "esperava uma rede por época: " + [...epocas].join(" "));
    assert.deepStrictEqual(falhas, []);
    assert.deepStrictEqual(erros, []);
    await ctx.close();
  });
}

test("imersivo: clicar no item, no contato do ICQ ou no ticker do Facebook abre o meme; enfeites ficam fora do leitor de tela", opts, async () => {
  const { ctx, page } = await abrir({ ano: "2001" });
  await page.click(".ii-icq .lt-ab");
  await page.waitForSelector(".vw");
  await page.evaluate(() => closeViewer());
  await page.click(".ii-cti");
  await page.waitForSelector(".vw");
  await page.evaluate(() => closeViewer());
  await page.evaluate(() => ir("2012"));
  await page.click(".ii-tk .ii-lk");
  await page.waitForSelector(".vw");
  await page.evaluate(() => closeViewer());
  // comentários e botões de cenário: aria-hidden e sem botões falsos
  const r = await page.evaluate(() => ({ cms: [...document.querySelectorAll(".ii-cms")].every((e) => e.getAttribute("aria-hidden") === "true"), falsos: document.querySelectorAll("[aria-hidden=true] button").length }));
  assert.ok(r.cms, "comentários de cenário com aria-hidden");
  assert.equal(r.falsos, 0, "nada clicável escondido do leitor de tela");
  await ctx.close();
});

test("imersivo: comentários de cenário sem emoji (ícones desenhados, como no resto da linha do tempo)", () => {
  const js = fs.readFileSync(path.join(RAIZ, "linha-imersiva.js"), "utf8");
  assert.doesNotMatch(js, /[\u{1F300}-\u{1FAFF}\u{2600}-\u{2604}\u{2607}-\u{27BF}\u{2B50}\u{2B06}\u{2B07}]/u);
});

test("imersivo: no YouTube o Não Salvo já está inscrito; no WhatsApp o grupo é só a família por apelido (sem respostas de parentes)", opts, async () => {
  const { ctx, page } = await abrir({ ano: "2018" });
  const yt = await page.evaluate(() => [...document.querySelectorAll(".ii-insc")].map((e) => e.textContent));
  assert.ok(yt.length > 0 && yt.every((t) => t === "INSCRITO"), JSON.stringify(yt));
  await page.evaluate(() => ir("2014"));
  const zap = await page.evaluate(() => ({ cab: document.querySelector(".ii-zh").textContent, respostas: document.querySelectorAll(".ii-zr").length }));
  assert.match(zap.cab, /Tia chata/);
  assert.doesNotMatch(zap.cab, /Cida|Léo|Lurdes/);
  assert.equal(zap.respostas, 0);
  await ctx.close();
});

test("imersivo, ajustes: bate-papo com falas variadas, tempo do vídeo e canal reais do YouTube, Atividade, Cid, YouTube sem logo e sem comentários, moedas da conta", opts, async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  let pedidosYt = 0;
  await ctx.route("**/api/**", (route) => {
    const u = new URL(route.request().url()), json = (s, c) => route.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(c) });
    if (u.pathname === "/api/yt-info") { pedidosYt++; const o = {}; u.searchParams.get("ids").split(",").forEach((id) => { o[id] = { canal: "Canal " + id.slice(0, 3), canal_url: null, foto: null, duracao: 100 }; }); return json(200, o); }
    if (u.pathname === "/api/eu") return json(200, { usuario: { id: 1, apelido: "Ana", avatar_gato: { fur: 1, pat: 0, eye: 2, acc: 3, clo: 0, bg: 4 }, cadastro_completo: true }, csrf: "t" });
    if (u.pathname === "/api/carteira") return json(200, { usuario: { id: 1, apelido: "Ana" }, moedas: 37, xp: 300, patente: { id: "banda_larga", nome: "Banda larga", cor: "#2fbf5b", xp_minimo: 150 }, proxima_patente: null, pacotes: [], cartas: { distintas: 0, total_no_album: 1, quantidade_total: 0, repetidas: 0 } });
    if (u.pathname === "/api/visita") return json(200, { dia: "2026-12-03", primeira_visita_do_dia: false, xp_ganho: 0, pacotes_ganhos: [], carteira: { xp: 300, moedas: 37 } });
    return json(404, {});
  });
  await ctx.addInitScript(() => { try { localStorage.setItem("ns_imersiva", "1"); } catch (e) { /* */ } });
  const page = await ctx.newPage();
  const erros = []; page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(`${base}/linha-do-tempo.html#2000`);
  await page.waitForSelector(".ii-uol");
  const falas = await page.$$eval(".ii-uol .ii-rs p", (l) => l.map((p) => p.textContent.replace(/^\(\d\d:\d\d\) /, "")));
  const quem = new Set(falas.map((f) => f.split(" fala")[0])), oque = new Set(falas.map((f) => f.split(": ").pop()));
  assert.ok(quem.size >= 4 && oque.size >= 4, "falas variadas: " + falas.join(" | "));
  await page.evaluate(() => ir("2001"));
  await page.waitForFunction(() => /Tempo do vídeo: 1:40/.test(document.querySelector(".ii-icq").textContent));
  assert.doesNotMatch(await page.textContent("#stage"), /Tempo estimado|56k/);
  await page.evaluate(() => ir("2002"));
  await page.waitForFunction(() => /tempo total: \d+:\d\d(?![\d+])/.test(document.querySelector(".ii-pf").textContent));
  const n = await page.$$eval(".ii-wamp", (l) => l.length);
  const tot = await page.$eval(".ii-pf .ii-tot", (e) => e.textContent);
  const s = n * 100; assert.strictEqual(tot, `tempo total: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`, "soma dos vídeos do ano");
  await page.evaluate(() => ir("2006"));
  // Orkut: quem mandou o meme para o site; posto direto no acervo, o Não Salvo. O canal fica nos créditos da página do meme
  const ork = await page.evaluate(() => { const d = document.createElement("div"), H = { esc: escapeHtml, data: () => "2006", th: () => "", ab: () => "" }, c = { H, L: [], k: "2006" }, nome = (m) => { d.innerHTML = LTI.item.ork({ id: "x", t: "X", y: 2006, tipo: "video", ...m }, 0, c); return d.querySelector(".ii-de b").textContent; };
    return [nome({ yt: "AAAAAAAAAAA", env: "Quem mandou", by: "Autor" }), nome({ yt: "BBBBBBBBBBB", by: "Autor" })]; });
  assert.deepStrictEqual(ork, ["Quem mandou", "Não Salvo"]); assert.ok(!(await page.textContent("#stage")).includes("Canal "));
  await page.evaluate(() => ir("2007"));
  assert.match(await page.textContent(".lt-deco"), /Cid acabou de entrar/);
  await page.evaluate(() => ir("2012"));
  assert.match(await page.textContent(".ii-tk"), /^Atividade/);
  assert.ok(await page.$(".lt-deco svg.poke"), "cutucar com o ícone desenhado");
  assert.doesNotMatch(await page.textContent(".lt-deco"), /👉/);
  await page.evaluate(() => ir("2018"));
  const yt = await page.evaluate(() => ({ depois: getComputedStyle(document.querySelector(".lt-big"), "::after").content, logo: !!document.querySelector(".ii-ytl svg"), cms: document.querySelectorAll(".ii-yt .ii-cms").length, lema: document.querySelector(".lt-lema").textContent, sub: document.querySelector(".lt-sub").textContent }));
  assert.ok(yt.depois === "none" || yt.depois === "normal", "sem logo do YouTube ao lado do ano");
  assert.ok(yt.logo); assert.strictEqual(yt.cms, 0, "sem comentários embaixo do canal");
  assert.doesNotMatch(yt.lema + yt.sub, /TikTok/);
  await page.evaluate(() => ir("2021"));
  await page.waitForFunction(() => /37 moedas/.test(document.querySelector(".ii-kwt").textContent));
  assert.ok(pedidosYt <= 3, "um pedido por ano: " + pedidosYt);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("imersão: 2004 Fotolog, 2005 Flogão, 2008 MySpace, 2010 blog, 2011 Tumblr e 2019 Pinterest; desligada, nenhum ano tem rede social", opts, async () => {
  const { ctx, page, erros } = await abrir({ ano: "2004" });
  const esperado = { "2004": "flog", "2005": "flogao", "2008": "mysp", "2010": "blog", "2011": "tumb", "2019": "pin" };
  for (const [k, e] of Object.entries(esperado)) {
    await page.evaluate((k) => ir(k), k);
    const r = await page.evaluate(() => ({ cls: document.getElementById("stage").className, n: document.querySelectorAll(".lt-stage.ii-on .lt-it.ii").length, era: document.querySelector(".lt-era").textContent }));
    assert.match(r.cls, new RegExp(`th-${e}\\b`), k);
    assert.ok(r.n > 0, k + ": itens no formato da rede");
  }
  await page.evaluate(() => ir("2008"));
  assert.ok(await page.$(".ii-mysp .ii-msc .ii-emo"), "comentários do MySpace com emoticons desenhados");
  assert.ok((await page.$$(".ii-mt8i")).length > 0, "Top 8");
  await page.evaluate(() => ir("2007"));
  assert.ok(await page.$(".ii-msn .ii-fala .ii-emo"), "MSN com emoticons desenhados");
  assert.doesNotMatch(await page.textContent(".ii-msn .ii-fala"), /:\)|:D|\(H\)/, "o código vira desenho");
  await page.evaluate(() => ir("2012"));
  assert.match(await page.textContent(".lt-lema"), /fim do mundo/i);
  assert.ok(await page.$(".lt-deco svg.poke"), "Cutucar foi para 2012");
  assert.match(await page.textContent(".ii-fb .ii-ac"), /Cutucar/);
  await page.evaluate(() => ir("2011"));
  assert.strictEqual(!!(await page.$(".lt-deco svg.poke")), false);
  // desligada: nenhum ano veste rede social, todos com a identidade do site
  await page.click("#imvBtn");
  for (const k of ["2004", "2005", "2008", "2010", "2011", "2019"]) {
    await page.evaluate((k) => ir(k), k);
    assert.equal(await page.evaluate(() => document.getElementById("stage").className), "lt-stage th-ns", k + " desligado");
  }
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("imersão 2016 (Snapchat): abrir o meme marca como visto de verdade e continua visto ao voltar", opts, async () => {
  const { ctx, page } = await abrir({ ano: "2016" });
  await page.evaluate(() => localStorage.removeItem("ns_snap_vistos"));
  await page.evaluate(() => ir("2016"));
  assert.strictEqual(await page.$$eval(".ii-snap.visto", (l) => l.length), 0, "nada visto no começo");
  const id = await page.$eval(".ii-snap .lt-ab", (b) => b.dataset.id);
  await page.click(".ii-snap .lt-ab");
  await page.waitForSelector(".vw");
  await page.keyboard.press("Escape");
  const a = await page.evaluate((id) => { const b = [...document.querySelectorAll(".ii-snap .lt-ab")].find((x) => x.dataset.id === id).closest(".ii-snap"); return { visto: a2(b), txt: b.querySelector(".ii-sn .ii-mut").textContent }; function a2(b) { return b.classList.contains("visto") && b.querySelector(".ii-sq").classList.contains("visto"); } }, id);
  assert.ok(a.visto); assert.match(a.txt, /^Visto/);
  await page.evaluate(() => { ir("2015"); ir("2016"); });
  assert.strictEqual(await page.$$eval(".ii-snap.visto", (l) => l.length), 1, "continua visto (só o que foi aberto)");
  assert.match(await page.$$eval(".ii-snap:not(.visto) .ii-sn .ii-mut", (l) => l[0].textContent), /^Toque para ver/);
  await ctx.close();
});

test("foto: abre numa rede de fotos da época sorteada a cada vez (Fotolog, Flogão, Orkut, Flickr, We Heart It, Tumblr, Instagram, Pinterest)", opts, async () => {
  const { ctx, page, erros } = await abrir({ ano: "2012" });
  const r = await page.evaluate(() => [2004, 2005, 2007, 2009, 2011, 2013, 2015, 2017, 2019, 2021].map((y) => pEra(y)));
  assert.deepStrictEqual(r, ["fotolog", "flogao", "orkut", "flickr", "weheartit", "tumblr", "ig15", "ig", "pinterest", "ig"]);
  // a mesma foto aberta várias vezes: troca de rede, nunca repete a da vez anterior e só usa redes do ano
  const vistas = [];
  for (let i = 0; i < 10; i++) {
    await page.evaluate(() => openViewer({ id: "foto-sorteio", t: "Foto de teste", y: 2013, tipo: "foto", img: "/avatar-ns.png", d: "descrição", c: "Imagens" }, { related: MEMES.slice(0, 6) }));
    vistas.push(await page.$eval(".vw .pg", (e) => [...e.classList].find((c) => c !== "pg")));
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector(".vw"));
  }
  const pode = await page.evaluate(() => REDES_FOTO_DO_ANO(2013).map((r) => (r === "ig15" ? "ig" : r)));
  assert.ok(vistas.every((v) => pode.includes(v)), "só redes de 2013: " + vistas);
  assert.ok(vistas.every((v, i) => i === 0 || v !== vistas[i - 1]), "nunca a mesma duas vezes seguidas: " + vistas);
  assert.ok(new Set(vistas).size >= 3, "varia: " + vistas);
  for (const [y, cls] of [[2005, "flogao"], [2009, "flickr"], [2011, "weheartit"], [2019, "pinterest"]]) {
    await page.evaluate((c) => { window.sortear = () => c; }, cls);
    await page.evaluate((y) => openViewer({ id: "foto-" + y, t: "Foto de teste", y, tipo: "foto", img: "/avatar-ns.png", d: "descrição", c: "Imagens" }, { related: MEMES.slice(0, 6) }), y);
    await page.waitForSelector(`.vw .pg.${cls}`);
    const x = await page.evaluate(() => { const w = document.querySelector(".vw-win"); return { sw: w.scrollWidth, cw: w.clientWidth, curtir: !!document.querySelector(".vw [data-like-photo] .plk"), cmt: !!document.querySelector(".vw .cmt .cf") }; });
    assert.ok(x.sw <= x.cw + 1, `${cls}: sem estouro ${x.sw} > ${x.cw}`);
    assert.ok(x.curtir && x.cmt, cls + ": curtir e comentar");
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector(".vw"));
  }
  const fonte = await page.evaluate(() => { const e = document.createElement("div"); e.className = "ig"; e.innerHTML = '<b class="igl">x</b>'; document.body.append(e); const f = getComputedStyle(e.firstChild); const r = [f.fontStyle, f.fontFamily]; e.remove(); return r; });
  assert.strictEqual(fonte[0], "normal", "logo sem cursiva torta");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("2019 Pinterest: os pins enchem todas as colunas (o mês é etiqueta no fluxo, não corta as colunas e deixa buraco)", opts, async () => {
  const { ctx, page, erros } = await abrir({ ano: "2019" });
  await page.evaluate(() => ir("2019"));
  const r = await page.evaluate(async () => {
    const l = document.querySelector(".th-pin.ii-on .lt-list");
    for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise((ok) => setTimeout(ok, 30)); }
    const mes = document.querySelector(".th-pin.ii-on .lt-mes"), lr = l.getBoundingClientRect();
    const pins = [...l.querySelectorAll(".ii-pin")].map((e) => e.getBoundingClientRect());
    const cols = [...new Set(pins.map((p) => Math.round(p.left)))].sort((a, b) => a - b);
    const fundo = cols.map((x) => Math.max(...pins.filter((p) => Math.round(p.left) === x).map((p) => p.bottom)) - lr.top);
    return { span: mes ? getComputedStyle(mes).columnSpan : "sem mês", cols: cols.length, fundo, altura: lr.height, colunasCss: getComputedStyle(l).columnCount };
  });
  assert.notStrictEqual(r.span, "all", "o mês não atravessa as colunas");
  assert.ok(r.cols >= 3, "pins em várias colunas: " + r.cols);
  // nenhuma coluna termina muito antes das outras (antes, um mês com 2 pins deixava as outras colunas vazias)
  for (const f of r.fundo) assert.ok(r.altura - f < r.altura * 0.25, `coluna termina cedo: ${Math.round(f)} de ${Math.round(r.altura)}`);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test('"i" da Imersão: explica que a rede da época não segue o claro/noturno; abre ao tocar, fecha com Esc e clique fora, cabe na tela', opts, async () => {
  for (const w of [1280, 390]) {
    const { ctx, page, erros } = await abrir({ w, h: 844, ano: "2008" });
    const vis = () => page.$eval("#imvInfo", (e) => getComputedStyle(e).visibility);
    assert.strictEqual(await page.getAttribute("#imvI", "aria-label"), "O que é o modo Imersão?");
    const txt = await page.textContent("#imvInfo");
    assert.match(txt, /rede social que era famosa na\s+época/); assert.match(txt, /não muda com o modo claro ou noturno/); assert.match(txt, /desligar a Imersão/);
    await page.mouse.move(5, 5); await page.click("#imvI");
    assert.strictEqual(await page.getAttribute("#imvI", "aria-expanded"), "true"); assert.strictEqual(await vis(), "visible");
    const r = await page.$eval("#imvInfo", (e) => { const b = e.getBoundingClientRect(); return [b.left, b.right]; });
    assert.ok(r[0] >= 0 && r[1] <= w, `dica dentro da tela: ${r}`);
    await page.keyboard.press("Escape"); await page.waitForTimeout(250);
    assert.strictEqual(await page.getAttribute("#imvI", "aria-expanded"), "false"); assert.strictEqual(await vis(), "hidden");
    await page.click("#imvI"); await page.mouse.click(5, 600); await page.waitForTimeout(250);
    assert.strictEqual(await page.getAttribute("#imvI", "aria-expanded"), "false");
    // a chave continua funcionando
    const antes = await page.getAttribute("#imvBtn", "aria-checked"); await page.click("#imvBtn");
    assert.notStrictEqual(await page.getAttribute("#imvBtn", "aria-checked"), antes);
    assert.deepStrictEqual(erros, []);
    await ctx.close();
  }
});

test("imersivo: em todo ano o dono é quem mandou o meme, nunca o canal; cada pessoa com a sua foto real de gato, sem repetir", opts, async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } }); await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (r) => r.fulfill({ status: 404, contentType: "application/json", body: "{}" }));
  await ctx.addInitScript(() => { try { localStorage.setItem("ns_imersiva", "1"); } catch (e) { /* */ } });
  const page = await ctx.newPage(); await page.goto(`${base}/linha-do-tempo.html#2000`); await page.waitForSelector(".ii-uol");
  const r = await page.evaluate(() => {
    const out = {}; MEMES.forEach((m, i) => { if (i % 2) { m.env = "pessoa" + (i % 50); m.envg = (i % 50) + 1; } else { delete m.env; delete m.envg; } m.by = "CANAL-ORIGINAL"; });
    for (const a of [2000, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2014, 2015, 2017, 2018, 2019, 2021, 2022, 2023, 2024, 2025, 2026]) { ir(String(a)); const t = document.getElementById("stage"), L = ALL.filter((m) => +m.y === a && m.env);
      out[a] = { canal: t.textContent.includes("CANAL-ORIGINAL"), falta: L.filter((m) => !t.textContent.includes(m.env)).length, tem: L.length }; }
    const foto = new Map(), H = { esc: escapeHtml, data: () => "", th: () => "", short: String, fmt: String, icon: () => "" };
    for (let g = 1; g <= 108; g++) { const d = document.createElement("div"); d.innerHTML = LTI.item.ork({ id: "x", t: "X", y: 2006, env: "p" + g, envg: g }, 0, { H, L: [] }); foto.set(g, d.querySelector(".ii-gato").getAttribute("style")); }
    return { out, unicas: new Set(foto.values()).size, arquivos: [...new Set([...foto.values()].map((x) => /gatos\/([\w-]+\.webp)/.exec(x)[1]))] };
  });
  for (const [a, x] of Object.entries(r.out)) { assert.strictEqual(x.canal, false, a + " mostra o canal"); assert.strictEqual(x.falta, 0, a + " sem quem mandou"); }
  assert.strictEqual(r.unicas, 108); assert.strictEqual(r.arquivos.length, 54);
  const cred = JSON.parse(fs.readFileSync(path.join(RAIZ, "gatos/creditos.json"), "utf8")); // toda foto existe, tem crédito e licença livre
  for (const f of r.arquivos) { assert.ok(fs.existsSync(path.join(RAIZ, "gatos", f)), f); const c = cred.find((x) => x.arquivo === "gatos/" + f); assert.ok(c && /CC0|PDM|domínio público/.test(c.licenca), f); }
  await ctx.close();
});
