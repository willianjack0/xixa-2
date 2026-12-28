// Home (index.html): abas do ranking Sobe.Desce com >= 44px de altura no celular (logado e convidado).
// API mockada via page.route. Roda com arquivo explícito: node --test tests/front-home-ranking.test.js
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

const IDS = [...fs.readFileSync(path.join(RAIZ, "data.js"), "utf8").matchAll(/"id":"([a-z0-9_-]+)"/g)].map((m) => m[1]);
const RANK = ["tia_neide", "zeca", "fernandinha", "joaquim", "mc_discado", "lu", "teste", "outro"].map((apelido, i) => ({ posicao: i + 1, apelido, avatar_gato: { fur: i % 10, pat: 1, eye: 0, acc: 0, clo: 1, bg: i }, valor: 9000 - i * 1000, patente: i < 2 ? "Lenda da internet" : "Moderador" }));
const PAT = { id: "banda_larga", nome: "Banda larga", xp_minimo: 150, cor: "#2fbf5b" };
const COM_DADOS = {
  sobe: IDS.slice(0, 5).map((id, i) => ({ id, hoje: 5 - i, ontem: 2, total: 50 - i })),
  desce: IDS.slice(5, 10).map((id, i) => ({ id, hoje: 0, ontem: 3 + i, total: 4 + i }))
};

async function abrir({ convidado = false, vp = { width: 390, height: 844 }, dados = COM_DADOS, sdSalvo = null, toque = false, rank = RANK } = {}) {
  const ctx = await browser.newContext({ viewport: vp, hasTouch: toque, isMobile: toque });
  await ctx.addInitScript(([c, sd]) => {
    try { if (c) localStorage.setItem("ns_convidado", "1"); if (sd) localStorage.setItem("ns_sd", sd); } catch (e) { /* sem storage */ }
  }, [convidado, sdSalvo]);
  await ctx.route((url) => url.hostname !== "127.0.0.1", (r) => r.abort());
  const json = (route, status, corpo) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(corpo) });
  const chamadas = [];
  await ctx.route("**/api/**", async (route) => {
    const u = new URL(route.request().url()), p = u.pathname;
    if (p === "/api/sobedesce") { chamadas.push(u.search); return json(route, 200, { tipo: "visita", periodo: "hoje", ...dados }); }
    if (p === "/api/eu") return convidado ? json(route, 401, { erro: "entre" }) : json(route, 200, { usuario: { id: 1, apelido: "teste", avatar_gato: null, avatar_url: null }, patente: PAT, proxima_patente: null, moedas: 5, xp: 10, csrf: "t" });
    if (p === "/api/visita") return json(route, 200, { dia: "2026-11-20", primeira_visita_do_dia: false, xp_ganho: 0, pacotes_ganhos: [], carteira: { xp: 10, moedas: 5 } });
    if (p === "/api/carteira") return json(route, 200, { usuario: { id: 1, apelido: "teste" }, moedas: 5, xp: 10, patente: PAT, proxima_patente: null, pacotes: [], cartas: { distintas: 0, total_no_album: 120, quantidade_total: 0, repetidas: 0 } });
    if (p === "/api/album") return json(route, 200, { colecoes: [], total: 0, tenho: 0, colecoes_completas: 0 });
    if (p === "/api/pacotes/tipos") return json(route, 200, { itens: [] });
    if (p === "/api/eventos") return json(route, 202, { ok: true });
    if (p === "/api/ranking") return json(route, 200, { metrica: "xp", itens: rank });
    return json(route, 404, { erro: "não mockado" });
  });
  const page = await ctx.newPage();
  const erros = [];
  page.on("pageerror", (e) => erros.push("pageerror: " + e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|fonts\.g/.test(m.text())) erros.push("console: " + m.text()); });
  await page.goto(base + "/index.html");
  await page.waitForSelector("#hot .sd-tabs");
  return { ctx, page, erros, chamadas };
}

for (const [rotulo, convidado] of [["logado", false], ["convidado", true]]) {
  for (const vp of [{ width: 390, height: 844 }, { width: 360, height: 740 }]) {
    test(`abas do ranking >= 44px de altura (${rotulo}, ${vp.width}px)`, opts, async () => {
      const { ctx, page } = await abrir({ convidado, vp });
      await page.waitForSelector("#hot .sd-i");
      const alturas = await page.$$eval("#hot .sd-seg button, #hot .sd-tabs button", (l) => l.map((b) => ({ t: b.textContent.trim(), h: b.getBoundingClientRect().height, w: b.getBoundingClientRect().width })));
      assert.deepStrictEqual(alturas.map((a) => a.t), ["Hoje", "Todos os tempos", "Mais visitados", "Mais clicados"]);
      assert.ok(alturas.every((a) => a.h >= 44 && a.w >= 44), JSON.stringify(alturas));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sem overflow horizontal");
      await page.click("#hot .sd-seg button:nth-child(2)");
      await page.click("#hot .sd-tabs button:nth-child(2)");
      await page.waitForSelector("#hot .sd-i");
      assert.ok((await page.$$eval("#hot .sd-seg button, #hot .sd-tabs button", (l) => l.every((b) => b.getBoundingClientRect().height >= 44))), "segue >= 44px depois de trocar de aba");
      await ctx.close();
    });
  }
}

test("no desktop as abas continuam compactas", opts, async () => {
  const { ctx, page } = await abrir({ vp: { width: 1280, height: 900 } });
  const h = await page.$eval("#hot .sd-tabs button", (b) => b.getBoundingClientRect().height);
  assert.ok(h < 44, "desktop mantém a altura compacta: " + h);
  await ctx.close();
});

// linha do tempo da home: abas de década em cima; a linha com bolinhas mostra só os anos da década (2000 a 2003 separados)
for (const vp of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
  test(`linha do tempo da home ${vp.width}px: abas de década e anos 2000, 2001, 2002, 2003 separados`, opts, async () => {
    const { ctx, page, erros } = await abrir({ vp });
    await page.evaluate(() => go("2001"));
    const est = () => page.evaluate(() => ({ cur, aba: document.querySelector("#decs .on").textContent, anos: [...document.querySelectorAll("#years .y")].map((b) => b.textContent), dots: document.querySelectorAll(".mdots i").length }));
    let e = await est();
    assert.strictEqual(e.aba, "Anos 2000");
    assert.deepStrictEqual(e.anos, ["2000", "2001", "2002", "2003", "2004", "2005", "2006", "2007", "2008", "2009"]);
    assert.deepStrictEqual(await page.$$eval("#decs button", (l) => l.map((b) => b.textContent)), ["Anos 90", "Anos 2000", "Anos 2010", "Anos 2020"], "só o nome da década, sem contagem");
    for (const b of await page.$$eval("#decs button", (l) => l.map((x) => x.getBoundingClientRect()))) assert.ok(b.height >= 44 && b.width >= 44);
    await page.click('#decs button:has-text("Anos 2010")');
    e = await est(); assert.strictEqual(e.cur, "2010"); assert.strictEqual(e.anos.length, 10); assert.strictEqual(e.dots, 10);
    // passar de 2019 para o próximo troca a aba sozinho
    await page.evaluate(() => { go("2019"); go(KEYS[KEYS.indexOf(cur) + 1]); });
    e = await est(); assert.strictEqual(e.cur, "2020"); assert.strictEqual(e.aba, "Anos 2020");
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sem overflow horizontal");
    assert.deepStrictEqual(erros, []);
    await ctx.close();
  });
}

test("linha do tempo da home: endereço antigo #2000–2003 abre 2000", opts, async () => {
  const { ctx, page } = await abrir({ vp: { width: 1280, height: 900 } });
  await page.goto("about:blank");
  await page.goto(base + "/index.html#" + encodeURIComponent("2000–2003"));
  await page.waitForFunction(() => typeof cur !== "undefined" && document.querySelector("#decs .on"));
  assert.strictEqual(await page.evaluate(() => cur), "2000");
  await ctx.close();
});

test("página inicial: sem Clássicos; Hoje na história ao lado do logo; Ranking de XP com os 5 primeiros e a posição de quem entrou", opts, async () => {
  const { ctx, page } = await abrir({ vp: { width: 1280, height: 900 } });
  assert.strictEqual(!!(await page.$("#rail, #railOutros")), false, "Clássicos saíram");
  assert.ok(await page.$eval("#today", (e) => !!e.closest(".top .hoje-top")), "Hoje na história no lugar dos Clássicos");
  const ordem = await page.$$eval(".pulse > .panel", (l) => l.map((p) => p.querySelector("#hot") ? "sobedesce" : p.querySelector("#latest") ? "ultimos" : p.querySelector("#rkHome") ? "ranking" : "?"));
  assert.deepStrictEqual(ordem, ["sobedesce", "ultimos", "ranking"]);
  await page.waitForSelector("#rkHome .rkh-i");
  const rk = await page.$$eval("#rkHome .rkh-i", (l) => l.map((a) => ({ t: a.textContent.replace(/\s+/g, ""), h: a.getBoundingClientRect().height, href: a.getAttribute("href") })));
  assert.strictEqual(rk.length, 5, "top 5; o cartão da sua posição preenche o resto do bloco");
  const alt = await page.$$eval(".pulse > .panel", (l) => l.map((p) => { const r = p.getBoundingClientRect(), c = p.lastElementChild.getBoundingClientRect(); return Math.round(r.bottom - c.bottom); }));
  assert.ok(alt[2] <= 60, "ranking sem espaço em branco embaixo: " + alt[2]);
  assert.match(rk[0].t, /^1tia_neide/); assert.ok(rk.every((x) => x.h >= 44 && /^perfil\.html\?u=/.test(x.href)));
  const eu = await page.$eval("#rkHome .rkh-eu", (e) => ({ t: e.textContent.replace(/\s+/g, " "), av: !!e.querySelector(".rkh-me-av svg") || /^\w$/.test(e.querySelector(".rkh-me-av").textContent.trim()), bar: !!e.querySelector(".rkh-bar i") }));
  assert.match(eu.t, /Você está em 7º · 3\.000 XP/);
  assert.match(eu.t, /Faltam 1\.001 XP para passar @lu, o 6º/);
  assert.ok(eu.av && eu.bar, "avatar (gato ou inicial) e barra de progresso");
  // aba Figurinhas: o ranking do álbum (nome "Figurinhas", não "Cartas")
  assert.deepStrictEqual(await page.$$eval("#rkHome .rkh-tabs button", (l) => l.map((b) => b.textContent)), ["XP", "Figurinhas"]);
  await page.click("#rkHome .rkh-tabs button:nth-child(2)");
  await page.waitForFunction(() => document.querySelector("#rkHome .rkh-tabs button.on")?.textContent === "Figurinhas" && !document.querySelector("#rkHome .rkh-st[role=status]"));
  assert.ok(await page.evaluate(() => RKH.m === "cartas"));
  await ctx.close();
});

test("calendário do 'Do acervo' mostra o ano inteiro, sem apóstrofo", opts, async () => {
  const { ctx, page } = await abrir({ vp: { width: 1280, height: 900 } });
  await page.evaluate(() => { HJ.livre = true; HJ.L = ALL.filter((a) => a.y).slice(0, 2); HJ.i = 0; pintarHoje(); });
  // a folhinha (#207) trocou o .cal: "Do acervo", o ano inteiro e "há N anos"
  const cal = await page.$eval("#today .folha.livre", (c) => c.textContent);
  assert.doesNotMatch(cal, /[’']/);
  assert.match(cal, /^Do acervo\d{4}(Hoje|há \d+ anos?)$/);
  await ctx.close();
});

// cargo dado (admin/moderador): escudo ao lado do nome, com o cargo no balão; a patente fica sozinha embaixo
const EQUIPE = RANK.map((it, i) => ({ ...it, admin: i === 0, moderador: i === 1, apelido: i === 1 ? "um_apelido_bem_comprido_mesmo_30" : it.apelido }));
for (const tema of ["light", "dark"]) {
  test(`painel do ranking no celular (${tema}): tocar no escudo mostra o cargo sem abrir o perfil; tocar no nome abre`, opts, async () => {
    const { ctx, page, erros } = await abrir({ vp: { width: 360, height: 740 }, toque: true, rank: EQUIPE });
    await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, tema);
    await page.waitForSelector("#rkHome .cargo");
    const l = await page.$$eval("#rkHome .rkh-i", (n) => n.slice(0, 3).map((x) => { const c = x.querySelector(".cargo"), b = x.querySelector("b").getBoundingClientRect(), p = x.querySelector(".selo-pat").getBoundingClientRect(), r = c && c.getBoundingClientRect(); return { cargo: c && c.getAttribute("aria-label"), aoLado: !c || (r.left >= b.right && r.width === 17 && r.right <= x.querySelector(".rkh-xp").getBoundingClientRect().left), embaixo: p.top >= b.bottom - 1 }; }));
    assert.deepStrictEqual(l, [{ cargo: "Admin", aoLado: true, embaixo: true }, { cargo: "Moderador", aoLado: true, embaixo: true }, { cargo: null, aoLado: true, embaixo: true }]);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sem overflow horizontal");
    const url = page.url();
    await page.locator("#rkHome .cargo").nth(1).scrollIntoViewIfNeeded(); await page.waitForTimeout(200); // o scroll atrasado fecharia o balão
    await page.locator("#rkHome .cargo").nth(1).tap();
    assert.strictEqual(await page.textContent(".cargo-dica"), "Moderador");
    await page.waitForTimeout(300); assert.strictEqual(page.url(), url, "não abriu o perfil");
    await page.waitForSelector(".cargo-dica", { state: "detached", timeout: 5000 });
    await page.locator("#rkHome .rkh-i b").first().tap();
    await page.waitForURL(/perfil\.html/);
    assert.deepStrictEqual(erros, []);
    await ctx.close();
  });
}
