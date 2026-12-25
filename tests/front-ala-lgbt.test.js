// Ala LGBTQIAPN+: item especial no menu Categorias leva o site inteiro (menos o álbum) para o modo temático,
// só com os memes da categoria, nunca os que têm selo de cuidado, e com a régua de anos só dos anos com meme.
// API mockada via page.route; o data.js ganha alguns memes marcados com a categoria para o teste.
// Roda com: node --test tests/front-ala-lgbt.test.js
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

const CAT = "LGBTQIAPN+";
// data.js já tem 3 memes da categoria (1997, 2000, 2003); o teste marca mais dois e um com selo de cuidado (2019)
const EXTRA = `;(()=>{const t=(id,o)=>{const m=MEMES.find(x=>x.id===id);if(m){m.cs=[...(m.cs||[]),"${CAT}"];Object.assign(m,o||{})}};
t("pedro-cade-meu-chip");t("para-nossa-alegria");t("cade-o-richard",{cuidado:{tipo:"lgbtfobia",nota:""}})})();`;
const DADOS = fs.readFileSync(path.join(RAIZ, "data.js"), "utf8") + EXTRA;
const PAT = { id: "banda_larga", nome: "Banda larga", xp_minimo: 150, cor: "#2fbf5b" };

async function abrir(caminho, { espera = "body", vp = { width: 1280, height: 900 }, tema = null, ctx = null } = {}) {
  if (!ctx) {
    ctx = await browser.newContext({ viewport: vp });
    await ctx.addInitScript((t) => { try { localStorage.setItem("ns_convidado", "1"); if (t) localStorage.setItem("ns_theme", t); } catch (e) { /* sem storage */ } }, tema);
    await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
    await ctx.route(/\/data\.js(\?|$)/, (r) => r.fulfill({ status: 200, contentType: "text/javascript", body: DADOS }));
    const json = (route, status, corpo) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(corpo) });
    await ctx.route("**/api/**", (route) => {
      const p = new URL(route.request().url()).pathname;
      if (p === "/api/eu") return ctx.logado ? json(route, 200, { usuario: { id: 1, apelido: "teste", avatar_gato: null, avatar_url: null }, patente: PAT, proxima_patente: null, moedas: 5, xp: 10, csrf: "t" }) : json(route, 401, { erro: "entre" });
      if (p === "/api/album") return json(route, 200, { colecoes: [], total: 0, tenho: 0, colecoes_completas: 0 });
      if (p === "/api/pacotes/tipos") return json(route, 200, { itens: [] });
      if (p === "/api/eventos") return json(route, 202, { ok: true });
      if (p === "/api/carteira") return json(route, 200, { usuario: { id: 1, apelido: "teste" }, moedas: 5, xp: 10, patente: PAT, proxima_patente: null, pacotes: [], cartas: { distintas: 0, total_no_album: 120, quantidade_total: 0, repetidas: 0 } });
      return json(route, 404, { erro: "não mockado" });
    });
  }
  const page = await ctx.newPage();
  const erros = [];
  page.on("pageerror", (e) => erros.push("pageerror: " + e.message));
  await page.goto(base + caminho);
  await page.waitForSelector(espera, { state: "attached", timeout: 8000 });
  return { ctx, page, erros };
}
const idsNaPagina = (page) => page.evaluate(() => MEMES.map((m) => m.id));

test("menu Categorias: LGBTQIAPN+ logo depois de Todas (e das subopções de formato), com a bandeira, e leva para a ala", opts, async () => {
  const { ctx, page, erros } = await abrir("/index.html", { espera: "#tl .decs button" });
  assert.strictEqual(await page.evaluate(() => document.body.classList.contains("ala")), false);
  await page.click(".sub button:has-text('Categorias'), .sub a:has-text('Categorias')");
  const itens = await page.$$eval("#pop button", (l) => l.map((b) => ({ t: b.textContent.trim(), ala: b.classList.contains("pop-ala"), flag: !!b.querySelector("svg.flag") })));
  assert.match(itens[0].t, /^Todos memes/);
  // depois de "Todas" vêm as subopções de formato (Vídeos, Imagens) e, em seguida, a ala
  assert.deepStrictEqual(itens.slice(1, 3).map((i) => i.t.replace(/\d+$/, "")), ["Vídeos", "Imagens"]);
  assert.ok(itens[3].ala && itens[3].flag && itens[3].t.startsWith(CAT), JSON.stringify(itens.slice(0, 4)));
  assert.strictEqual(itens.filter((i) => i.t.startsWith(CAT)).length, 1, "a categoria aparece uma vez só");
  await Promise.all([page.waitForURL(/ala=lgbt/), page.click("#pop .pop-ala")]);
  await page.waitForSelector(".ala-faixa");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("home na ala: só memes da categoria sem selo, anos com meme, faixa sem contagem, raios do logo e sem chip redundante", opts, async () => {
  const { ctx, page, erros } = await abrir("/index.html?ala=lgbt", { espera: ".ala-faixa" });
  const ids = await idsNaPagina(page);
  assert.ok(ids.length >= 5, ids.join());
  assert.ok(ids.includes("para-nossa-alegria") && ids.includes("vai-lacraia"));
  assert.ok(!ids.includes("cade-o-richard"), "meme com selo de cuidado nunca entra na ala");
  assert.ok(await page.evaluate(() => MEMES.every((m) => catsDo(m).includes("LGBTQIAPN+") && !m.cuidado)));
  const anos = await page.evaluate(() => [...KEYS]);
  assert.deepStrictEqual(anos, ["1995–1999", "2000", "2003", "2008", "2012"]);
  const faixa = await page.$eval(".ala-faixa", (f) => ({ t: f.innerText, ok: !!f.querySelector("svg.flag"), antesDoMain: f.nextElementSibling && f.nextElementSibling.tagName }));
  assert.match(faixa.t, /LGBTQIAPN\+/);
  assert.match(faixa.t, /A cultura LGBTQIAPN\+ na internet brasileira/);
  assert.doesNotMatch(faixa.t, /\bAla\b|\d+\s*memes?/i, "sem a palavra Ala e sem contagem");
  assert.ok(faixa.ok);
  // raios: saem do logo (SVG #rays), 55 fatias nas 11 cores, sem os raios do topo da página
  const raios = await page.evaluate(() => ({ n: document.querySelectorAll("#rays .ala-raios path").length, cores: new Set([...document.querySelectorAll("#rays .ala-raios path")].map((p) => p.getAttribute("fill"))).size, orig: getComputedStyle(document.querySelector("#rays > path")).display, fundo: getComputedStyle(document.body, "::before").backgroundImage }));
  assert.strictEqual(raios.n, 55); assert.strictEqual(raios.cores, 11); assert.strictEqual(raios.orig, "none");
  assert.doesNotMatch(raios.fundo, /conic/, "na home os raios não vêm do topo");
  const chips = await page.$$eval("#chips .chip", (l) => l.map((b) => b.textContent.trim()));
  assert.ok(!chips.some((c) => c.startsWith("LGBTQIAPN")), chips.join());
  // link próprio da categoria: "Copiar link" copia /lgbt (o endereço com prévia nos apps)
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.click(".ala-faixa .ala-link");
  assert.strictEqual(await page.evaluate(() => navigator.clipboard.readText()), base + "/lgbt");
  // o item da ala não aparece no menu de quem já está nela
  await page.click(".sub button:has-text('Categorias'), .sub a:has-text('Categorias')");
  assert.strictEqual(await page.$$eval("#pop .pop-ala", (l) => l.length), 0);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("ala vale na aba: linha do tempo e Memepédia filtradas, Imersivo disponível na linha do tempo, raios do topo nas 11 cores; álbum fica de fora", opts, async () => {
  const { ctx, page, erros } = await abrir("/index.html?ala=lgbt", { espera: ".ala-faixa" });
  await page.goto(base + "/linha-do-tempo.html");
  await page.waitForSelector(".ala-faixa");
  const lt = await page.evaluate(() => ({ anos: [...document.querySelectorAll("#yrs .ry")].map((b) => b.dataset.k), imv: document.getElementById("imvBtn") ? getComputedStyle(document.getElementById("imvBtn")).display : "none", fundo: getComputedStyle(document.body, "::before").backgroundImage, ids: MEMES.map((m) => m.id) }));
  assert.deepStrictEqual(lt.anos, ["1995–1999", "2000", "2003", "2008", "2012"]);
  assert.notStrictEqual(lt.imv, "none", "na ala a linha do tempo também tem a chave Imersivo");
  assert.ok(await page.evaluate(() => document.getElementById("stage").classList.contains("ii-on")), "imersivo ligado por padrão também na ala");
  assert.match(lt.fundo, /conic/);
  for (const c of ["228, 3, 3", "255, 140, 0", "255, 237, 0", "0, 128, 38", "36, 64, 142", "115, 41, 130", "0, 0, 0", "120, 79, 23", "91, 206, 250", "245, 169, 184", "255, 255, 255"]) assert.ok(lt.fundo.includes(c), "cor " + c);
  assert.ok(!lt.ids.includes("cade-o-richard"));
  // ano sem meme da ala pela URL: cai num ano da ala
  await page.goto(base + "/linha-do-tempo.html#2019");
  await page.waitForSelector("#yrs .ry.on");
  assert.ok(["1995–1999", "2000", "2003", "2008", "2012"].includes(await page.$eval("#yrs .ry.on", (b) => b.dataset.k)));
  await page.goto(base + "/memepedia.html");
  await page.waitForSelector(".ala-faixa");
  assert.ok(await page.evaluate(() => MEMES.length > 0 && MEMES.every((m) => catsDo(m).includes("LGBTQIAPN+") && !m.cuidado)));
  assert.ok(await page.evaluate(() => { const f = document.querySelector(".ala-faixa"), w = document.querySelector(".wk"); return !w || !!(f.compareDocumentPosition(w) & Node.DOCUMENT_POSITION_FOLLOWING); }), "faixa no topo da Memepédia");
  // o álbum é só de quem está logado
  ctx.logado = true; await page.evaluate(() => localStorage.removeItem("ns_convidado"));
  await page.goto(base + "/album.html");
  await page.waitForLoadState("domcontentloaded");
  await page.waitForTimeout(500);
  assert.match(page.url(), /album\.html/);
  assert.strictEqual(await page.evaluate(() => document.body.classList.contains("ala") || !!document.querySelector(".ala-faixa")), false, "álbum fica de fora");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("botão Voltar sai da ala e o site volta a ter todos os memes", opts, async () => {
  const { ctx, page } = await abrir("/linha-do-tempo.html?ala=lgbt", { espera: ".ala-faixa" });
  const naAla = (await idsNaPagina(page)).length;
  const volta = await page.$eval(".ala-volta", (b) => ({ t: b.textContent.trim(), h: b.getBoundingClientRect().height }));
  assert.match(volta.t, /Voltar para todos os memes/);
  assert.ok(volta.h >= 44);
  await Promise.all([page.waitForNavigation(), page.click(".ala-volta")]);
  await page.waitForSelector("#yrs .ry", { state: "attached" });
  assert.doesNotMatch(page.url(), /ala=/);
  assert.strictEqual(await page.evaluate(() => document.body.classList.contains("ala")), false);
  assert.ok((await idsNaPagina(page)).length > naAla * 5);
  await page.goto(base + "/index.html");
  await page.waitForSelector("#tl .decs button", { state: "attached" });
  assert.strictEqual(await page.$$eval(".ala-faixa", (l) => l.length), 0, "fora da ala continua fora nas outras páginas");
  await ctx.close();
});

for (const tema of ["light", "dark"]) {
  test(`contraste na ala (${tema}): faixa e subtítulo do topo legíveis`, opts, async () => {
    const { ctx, page } = await abrir("/index.html?ala=lgbt", { espera: ".ala-faixa", tema });
    await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, tema);
    const r = await page.evaluate(() => {
      const rgb = (s) => s.match(/[\d.]+/g).slice(0, 3).map(Number);
      const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
      const mix = (fg, bg, a) => fg.map((c, i) => c * a + bg[i] * (1 - a));
      const bg = rgb(getComputedStyle(document.body).backgroundColor);
      const panel = rgb(getComputedStyle(document.querySelector(".ala-faixa")).backgroundColor);
      const sub = rgb(getComputedStyle(document.querySelector(".hero p")).color);
      // pior caso: o subtítulo em cima de qualquer raio da bandeira, na opacidade que ele tem no tema
      const piores = [...document.querySelectorAll("#rays .ala-raios path")].slice(0, 11).map((p) => cr(sub, mix(rgb(getComputedStyle(p).fill), bg, +getComputedStyle(p).fillOpacity)));
      return {
        titulo: cr(rgb(getComputedStyle(document.querySelector(".ala-faixa b")).color), panel),
        small: cr(rgb(getComputedStyle(document.querySelector(".ala-faixa small")).color), panel),
        volta: cr(rgb(getComputedStyle(document.querySelector(".ala-volta")).color), rgb(getComputedStyle(document.querySelector(".ala-volta")).backgroundColor)),
        sub: Math.min(...piores)
      };
    });
    for (const [k, v] of Object.entries(r)) assert.ok(v >= 4.5, `${k}: ${v.toFixed(2)}`);
    await ctx.close();
  });
}

test("sair da ala recarrega mesmo quando a URL só tem # (linha do tempo aberta pela sessão)", opts, async () => {
  const { ctx, page } = await abrir("/index.html?ala=lgbt", { espera: ".ala-faixa" });
  await page.goto(base + "/linha-do-tempo.html#2012");
  await page.waitForSelector(".ala-faixa", { state: "attached" });
  assert.doesNotMatch(page.url(), /ala=/);
  await Promise.all([page.waitForNavigation(), page.click(".ala-volta")]);
  await page.waitForSelector("#yrs .ry", { state: "attached" });
  assert.strictEqual(await page.evaluate(() => document.body.classList.contains("ala") || !!document.querySelector(".ala-faixa")), false);
  assert.ok((await page.$$eval("#yrs .ry", (l) => l.length)) > 10, "régua volta a ter todos os anos");
  await ctx.close();
});

test("link para verbete de meme de fora da ala sai da ala e abre o meme; Hoje na história nunca fica vazio na ala", opts, async () => {
  const { ctx, page, erros } = await abrir("/index.html?ala=lgbt", { espera: ".ala-faixa" });
  await page.waitForSelector("#today .hj", { state: "attached" });
  assert.ok(await page.$eval("#today", (b) => b.textContent.trim().length > 0));
  await page.goto(base + "/memepedia.html#gravida-de-taubate");
  await page.waitForFunction(() => !document.querySelector(".ala-faixa") && MEMES.some((m) => m.id === "gravida-de-taubate"));
  assert.match(page.url(), /#gravida-de-taubate$/);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});


// acervo do banco: muito mais memes da ala do que o data.js (a categoria marcada no painel, como "categoria extra")
const vm = require("node:vm");
function acervoServidor() {
  const ctx = {}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(RAIZ, "data.js"), "utf8") + ";this.M=MEMES", ctx);
  let n = 0;
  return ctx.M.map((m) => {
    const extra = !m.cuidado && m.y >= 2010 && m.y <= 2014 && n++ < 25; // 25 memes viram da ala só pelo painel
    const cats = [...(m.cs || [])]; if (extra && m.c !== CAT) cats.push(CAT);
    return { id: m.id, titulo: m.t, ano: m.y, data: m.date || null, categoria: m.c, tipo: m.tipo || "video", raridade: m.r, emoji: m.e, descricao: m.d || "", youtube_id: m.yt || null, vertical: !!m.vert, categorias: cats, midias: [] };
  });
}

test("ala com o acervo do banco: home lista todos os memes da ala (não só os do data.js) e a prévia do ano na linha do tempo é refeita", opts, async () => {
  const itens = acervoServidor(), naAla = itens.filter((m) => m.categoria === CAT || m.categorias.includes(CAT));
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem("ns_convidado", "1"); } catch (e) { /* */ } });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  // o banco demora: a home monta primeiro com o data.js (poucos memes da ala) e refaz quando o acervo chega
  await ctx.route("**/api/**", async (route) => {
    const u = new URL(route.request().url());
    if (u.pathname === "/api/memes") { await new Promise((r) => setTimeout(r, 600)); const off = +u.searchParams.get("offset") || 0, lim = +u.searchParams.get("limite") || 500; return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ total: itens.length, itens: itens.slice(off, off + lim) }) }); }
    return route.fulfill({ status: 401, contentType: "application/json", body: "{}" });
  });
  const page = await ctx.newPage();
  await page.goto(base + "/index.html?ala=lgbt#2012");
  await page.waitForFunction((n) => ALL.length === n, naAla.length, { timeout: 8000 });
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => ({ titulo: document.getElementById("browseTitle").textContent, cards: document.querySelectorAll("#grid .card").length, cur,
    previa: [...document.querySelectorAll("#cur .mini > *")].filter((e) => !/add/.test(e.className)).length, doAno: ALL.filter((a) => yKey(a.y) === cur).length }));
  assert.strictEqual(r.titulo, "Todos os registros", "na ala a lista começa com todos os memes dela");
  assert.strictEqual(r.cards, naAla.length, `todos os ${naAla.length} memes da ala na home`);
  assert.strictEqual(r.previa, Math.min(3, r.doAno), `prévia de ${r.cur} com os memes que chegaram do banco`);
  // linha do tempo completa: ano da URL que só tem meme da ala no banco abre nele quando o acervo chega, com o imersivo
  const ano = String(naAla.find((m) => m.ano >= 2010 && m.ano <= 2011 && m.categoria !== CAT).ano);
  await page.goto(base + "/linha-do-tempo.html?ala=lgbt#" + ano);
  await page.waitForFunction((a) => document.querySelector("#yrs .ry.on") && document.querySelector("#yrs .ry.on").dataset.k === a, ano, { timeout: 8000 });
  assert.ok(await page.evaluate(() => document.getElementById("stage").classList.contains("ii-on")));
  await ctx.close();
});
