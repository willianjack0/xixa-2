// Versões (remixes) de um meme de imagem: cada rede do player mostra do jeito dela, busca abre na versão, "Ver todas", envio pelo
// público e cadastro/moderação no painel. API mockada. Roda com: node --test tests/front-versoes.test.js (sem Playwright, pulado)
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
let chromium = null;
try { ({ chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright")); } catch { /* sem playwright */ }
const RAIZ = path.join(__dirname, "..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const servidor = () => new Promise((ok) => {
  const s = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p === "/") p = "/index.html";
    if (/^\/meme\/[\w-]+\/?$/.test(p)) p = "/meme.html";
    if (p.startsWith("/midias/")) p = "/avatar-ns.png";
    const arq = path.join(RAIZ, p);
    if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": MIME[path.extname(arq)] || "application/octet-stream" }); fs.createReadStream(arq).pipe(res);
  }).listen(0, "127.0.0.1", () => ok(s));
});
const opts = { skip: chromium ? false : "playwright não instalado" };
let srv, browser, base;
test.before(async () => { if (!chromium) return; srv = await servidor(); base = `http://127.0.0.1:${srv.address().port}`; browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); });
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });
const NOMES = [null, "Mano", "Uno", "Emo", "Demo", "Espumano"];
const midias = (n) => Array.from({ length: n }, (_, i) => ({ id: i + 1, tipo: "imagem", caminho: `midias/v${i}.webp`, nome: i < 6 ? NOMES[i] : "Versão " + (i + 1), origem_url: null, credito_por: i === 5 ? "@fulana" : null, credito_url: null, largura: 300, altura: 168 }));
const foto = (id, titulo, n, o = {}) => ({ id, titulo, ano: 2021, data: null, categoria: "TV", tipo: "foto", descricao: null, status: "publicado", categorias: [], etiquetas: [], midias: midias(n), ...o });
async function abrir(url, { largura = 1280, papel = "usuario", xp = 200 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: largura, height: 860 }, serviceWorkers: "block", reducedMotion: "reduce" });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  const log = []; let env = 0;
  await ctx.route("**/api/**", (route) => {
    const q = route.request(), u = new URL(q.url()), p = u.pathname, m = q.method(), j = (s, o) => route.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) });
    let c = null; try { c = q.postDataJSON(); } catch { /* binário */ }
    if (m !== "GET") log.push({ m, p, c });
    const pt = xp >= 150 ? { id: "banda_larga", nome: "Banda larga", cor: "#2fbf5b", xp_minimo: 150 } : { id: "discada", nome: "Discada", cor: "#888", xp_minimo: 0 };
    if (p === "/api/memes") return j(200, { total: 3, itens: +u.searchParams.get("offset") ? [] : [foto("desumano", "Desumano", 6), foto("muitas", "Muitas caras", 48), foto("sozinha", "Sozinha", 1)] });
    if (p === "/api/eu") return j(200, { usuario: { id: 1, apelido: "Ana", avatar_gato: null, cadastro_completo: true }, papel, patente: pt, moedas: 1, xp, csrf: "t" });
    if (p === "/api/carteira") return j(200, { usuario: { id: 1, apelido: "Ana" }, patente: pt, moedas: 1, xp, pacotes: [] });
    if (p === "/api/personalidades") return j(200, { itens: [], verbetes: {} });
    if (p === "/api/categorias") return j(200, { itens: [{ nome: "TV" }] });
    if (p === "/api/envios/imagem") return j(201, { caminho: `midias/envio-${String(++env).padStart(12, "0")}.webp`, largura: 300, altura: 168 });
    if (p === "/api/envios/versoes") return j(201, { ok: true, envios: [] });
    if (p === "/api/admin/memes/desumano") return m === "GET" ? j(200, { ...foto("desumano", "Desumano", 3), personalidades: [] }) : j(200, { ok: true, meme: foto("desumano", "Desumano", 3) });
    if (p === "/api/admin/memes") return j(200, { itens: [foto("desumano", "Desumano", 3)], total: 1 });
    if (p === "/api/admin/uploads/imagem") return j(201, { caminho: `midias/meme-${++env}.webp`, largura: 300, altura: 168, bytes: 1, bytes_original: 1 });
    if (p === "/api/mod/fila") return j(200, { itens: [{ id: 9, tipo: "imagem", imagem: "midias/v5.webp", titulo: "Espumano", ano: 2021, categoria: "TV", categorias: [], autor: "Bia", criado_em: "2026-12-20T10:00:00Z", votos: 0, recusas: [], semelhantes: [], url: "/midias/v5.webp", versao_de: { id: "desumano", titulo: "Desumano", imagens: 5, imagem: "midias/v0.webp" } }] });
    if (p.startsWith("/api/mod/fila/")) return j(200, { ok: true, envio: {} });
    return j(404, {});
  });
  await ctx.addInitScript(() => { try { localStorage.setItem("ns_convidado", "1"); } catch (e) { /* sem storage */ } });
  const page = await ctx.newPage(), erros = []; page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + url);
  return { ctx, page, erros, log };
}
const pronto = (page) => page.waitForFunction(() => typeof MEMES !== "undefined" && MEMES.some((m) => m.id === "muitas" && m.vs) && SESSAO && SESSAO.usuario && ECO.pronto);
const ver = (page, id, rede, busca) => page.evaluate(([id, rede, busca]) => { redeFoto = () => rede; openViewer({ ...MEMES.find((m) => m.id === id) }, { related: MEMES, busca }); }, [id, rede, busca]);
const nome = (page) => page.textContent(".vs-bar b");

test("carrossel (Instagram, Pinterest): setas, teclado, arrastar, contador, bolinhas e só as imagens vizinhas carregadas", opts, async () => {
  const { ctx, page, erros } = await abrir("/index.html"); await pronto(page);
  for (const k of ["ig", "ig15", "pinterest"]) {
    await ver(page, "desumano", k);
    assert.deepStrictEqual([await page.textContent(".vs-num"), await nome(page), await page.locator(".vs-pts i").count()], ["1/6", "Desumano (original)", 6]);
    assert.strictEqual(await page.locator(".vs-sl img[src]").count(), 2, "a da vez e a vizinha");
    assert.strictEqual(await page.isVisible(".vs-seta.e"), false);
    await page.click(".vs-seta.d"); assert.deepStrictEqual([await page.textContent(".vs-num"), await nome(page)], ["2/6", "Mano"]);
    await page.keyboard.press("ArrowRight"); assert.strictEqual(await nome(page), "Uno");
    await page.keyboard.press("ArrowLeft"); assert.strictEqual(await nome(page), "Mano");
    const b = await page.locator(".vs-cx").boundingBox(), y = b.y + b.height / 2;
    await page.mouse.move(b.x + b.width * 0.7, y); await page.mouse.down(); await page.mouse.move(b.x + b.width * 0.3, y, { steps: 5 }); await page.mouse.up();
    assert.strictEqual(await nome(page), "Uno", k + ": arrastou para a próxima");
  }
  await page.evaluate(() => VW.vai(5)); assert.match(await page.textContent(".vs-bar small"), /por @fulana/); assert.strictEqual(await page.isVisible(".vs-seta.d"), false);
  assert.deepStrictEqual(erros, []); await ctx.close();
});

test("página do meme de imagem: mostra as versões, abre o player na escolhida e, com muitas, tem Ver todas e busca", opts, async () => {
  for (const largura of [1280, 360]) {
    const { ctx, page, erros } = await abrir("/meme/desumano", { largura }); await page.waitForSelector(".mm-vers"); const nomes = () => page.$$eval("#mmVersL b", (l) => l.map((x) => x.textContent));
    assert.match(await page.textContent(".mm-vers"), /5 versões deste meme/); assert.deepStrictEqual(await nomes(), ["Mano", "Uno", "Emo", "Demo", "Espumano"]); assert.match(await page.textContent("#mmVersL"), /por @fulana/); assert.strictEqual(await page.locator("#mmVersT2").count(), 0);
    if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}-pag-${largura}.png`, fullPage: true });
    await page.click('#mmVersL [data-vs="4"]'); await page.waitForSelector(".vs-bar"); assert.strictEqual(await nome(page), "Demo"); await page.evaluate(() => closeViewer());
    await page.click("#mmVer"); await page.waitForSelector(".vs-bar"); assert.notStrictEqual(await nome(page), "Demo", "o botão principal abre no original"); await page.evaluate(() => closeViewer());
    await page.goto(base + "/meme/muitas"); await page.waitForSelector("#mmVersT2"); assert.strictEqual((await nomes()).length, 6, "5 versões e o +42"); await page.click("#mmVersT2"); assert.strictEqual((await nomes()).length, 47);
    await page.fill("#mmVersQ", "versao 33"); assert.deepStrictEqual(await nomes(), ["Versão 33"]); await page.click("#mmVersL [data-vs]"); await page.waitForSelector(".vs-bar"); assert.strictEqual(await nome(page), "Versão 33"); await page.evaluate(() => closeViewer());
    await page.goto(base + "/meme/sozinha"); await page.waitForSelector(".mm-rel"); assert.strictEqual(await page.locator(".mm-vers").count(), 0);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); assert.deepStrictEqual(erros, []); await ctx.close();
  }
});

test("cada rede no seu jeito: Orkut (foto 2 de 6), Tumblr (mosaico), miniaturas no Flickr, Fotolog, Flogão e We Heart It; cabe no celular", opts, async () => {
  for (const largura of [1280, 360]) {
    const { ctx, page, erros } = await abrir("/index.html", { largura }); await pronto(page);
    await ver(page, "desumano", "orkut"); await page.click(".okn button:has-text('próxima')");
    assert.strictEqual(await page.textContent(".okn span"), "foto 2 de 6"); assert.strictEqual(await nome(page), "Mano");
    await ver(page, "desumano", "tumblr"); assert.strictEqual(await page.locator(".vs-mos button").count(), 5);
    await page.click(".vs-mos button:has-text('Demo')"); assert.strictEqual(await nome(page), "Demo");
    for (const k of ["flickr", "fotolog", "flogao", "weheartit"]) {
      await ver(page, "desumano", k); await page.click(".vs-mini button:has-text('Emo') >> nth=0");
      assert.strictEqual(await nome(page), "Emo", k); assert.strictEqual(await page.locator(".vs-mini button.on").count(), 1);
    }
    for (const k of ["ig", "orkut", "tumblr", "flickr", "fotolog", "flogao", "weheartit", "pinterest"]) for (const id of ["desumano", "muitas", "sozinha"]) {
      await ver(page, id, k); const f = await page.evaluate(() => { const w = document.querySelector(".vw-win"); return w.scrollWidth - w.clientWidth; });
      assert.ok(f <= 1, `${largura}px ${k} ${id}: não passa da largura (${f})`);
      assert.strictEqual(await page.locator("[data-vs-nova]").count(), 1);
    }
    assert.deepStrictEqual(erros, []); await ctx.close();
  }
});

test("48 versões: 7 bolinhas, \"Ver todas\" com busca; procurar pelo nome da versão acha o meme e abre nela; selo na capa", opts, async () => {
  const { ctx, page, erros } = await abrir("/index.html"); await pronto(page);
  await ver(page, "muitas", "ig"); assert.strictEqual(await page.locator(".vs-pts i").count(), 7);
  await page.click("[data-vs-todas]"); assert.strictEqual(await page.locator(".vs-gr button").count(), 48);
  await page.fill(".vs-q", "versao 40"); assert.strictEqual(await page.locator(".vs-gr button").count(), 1); await page.click(".vs-gr button");
  assert.deepStrictEqual([await page.textContent(".vs-num"), await nome(page)], ["40/48", "Versão 40"]);
  assert.ok(await page.evaluate(() => buscarMemes("espumano").some((x) => x.a.id === "desumano")));
  await page.evaluate(() => { closeViewer(); redeFoto = () => "ig"; document.getElementById("q").value = "espumano"; openM("desumano"); });
  assert.strictEqual(await nome(page), "Espumano");
  await page.evaluate(() => { closeViewer(); document.getElementById("q").value = "desumano"; openM("desumano"); }); assert.strictEqual(await nome(page), "Desumano (original)");
  assert.match(await page.evaluate(() => card(MEMES.find((m) => m.id === "desumano"))), /\+5 versões/); assert.doesNotMatch(await page.evaluate(() => card(MEMES.find((m) => m.id === "sozinha"))), /vs-selo/);
  assert.deepStrictEqual(erros, []); await ctx.close();
});

test("mandar outra versão: mostra o original e as que já existem, exige nome, até 5 por vez e envia; sem patente, explica", opts, async () => {
  const { ctx, page, erros, log } = await abrir("/meme/desumano"); await pronto(page); const png = path.join(RAIZ, "avatar-ns.png");
  await ver(page, "desumano", "ig"); await page.click("[data-vs-nova]"); await page.waitForSelector(".vf");
  assert.match(await page.textContent(".vf-o"), /Versão de.*Desumano.*5 versões no site/s); assert.strictEqual(await page.locator(".vf-ja figure").count(), 6);
  await page.click(".vf [type=submit]"); assert.match(await page.textContent('.vf [data-e="g"]'), /Escolha a imagem/);
  await page.setInputFiles(".vf input[type=file]", Array(6).fill(png)); await page.waitForFunction(() => document.querySelectorAll(".vf-l li").length === 5 && !document.querySelector(".vf [type=submit]").disabled);
  assert.strictEqual(await page.isVisible(".vf-add"), false, "chegou nas 5");
  for (let i = 0; i < 3; i++) await page.click(".vf-x >> nth=0");
  await page.fill(".vf-l input >> nth=0", "Humano"); await page.click(".vf [type=submit]"); assert.match(await page.textContent(".vf-l .vf-e >> nth=1"), /nome da versão/);
  await page.fill(".vf-l input >> nth=1", "Romano"); await page.fill("#vfP", "@bia"); await page.click(".vf [type=submit]");
  await page.waitForFunction(() => !document.querySelector(".nsp-ov.open"));
  const c = log.find((l) => l.p === "/api/envios/versoes").c; assert.deepStrictEqual([c.meme_id, c.credito_por, c.versoes.map((v) => v.nome)], ["desumano", "@bia", ["Humano", "Romano"]]);
  assert.ok(await page.locator(".vw").count(), "o player continua aberto"); assert.deepStrictEqual(erros, []); await ctx.close();
  const n = await abrir("/index.html", { xp: 10 }); await pronto(n.page); await ver(n.page, "sozinha", "ig"); await n.page.click("[data-vs-nova]");
  await n.page.waitForSelector("#vfPop.open"); assert.match(await n.page.textContent("#vfPop"), /Banda larga/); assert.strictEqual(await n.page.locator(".vf").count(), 0); await n.ctx.close();
});

test("painel: versões no Editar meme (várias de uma vez, nome, ordem, tirar) sem perder as que já existem; fila mostra o original", opts, async () => {
  const { ctx, page, erros, log } = await abrir("/seppzone/index.html#memes", { papel: "admin" });
  await page.locator("button:has-text('Editar'), button:has-text('Desumano')").first().click(); await page.waitForSelector("dialog .vz li");
  assert.deepStrictEqual(await page.$$eval("dialog .vz li", (l) => l.map((x) => x.nome.value)), ["Mano", "Uno"]);
  await page.fill("dialog input >> nth=0", "Desumano!"); await page.click("dialog button[type=submit]"); await page.waitForFunction(() => !document.querySelector("dialog[open]"));
  assert.strictEqual(log.find((l) => l.m === "PATCH").c.midias, undefined, "só o título mudou: as versões ficam como estão");
  await page.locator("button:has-text('Editar'), button:has-text('Desumano')").first().click(); await page.waitForSelector("dialog .vz li");
  await page.setInputFiles("dialog .vz-a input", [path.join(RAIZ, "avatar-ns.png"), path.join(RAIZ, "logo-word.png")]); await page.waitForFunction(() => document.querySelectorAll("dialog .vz li").length === 4);
  await page.fill("dialog .vz li >> nth=3 >> input >> nth=0", "Espumano"); await page.click("dialog .vz li >> nth=3 >> [aria-label=Subir]"); await page.click("dialog .vz li >> nth=0 >> [aria-label=Tirar]");
  await page.click("dialog button[type=submit]"); await page.waitForFunction(() => !document.querySelector("dialog[open]"));
  assert.deepStrictEqual(log.filter((l) => l.m === "PATCH").at(-1).c.midias.map((m) => [m.caminho.replace(/\d+\./, "N."), m.nome]), [["midias/vN.webp", null], ["midias/vN.webp", "Uno"], ["midias/meme-N.webp", "Espumano"], ["midias/meme-N.webp", null]]);
  assert.deepStrictEqual(erros, []); await ctx.close();
  const f = await abrir("/seppzone/index.html#moderacao", { papel: "moderador" }); await f.page.waitForSelector(".mod-versao");
  assert.match(await f.page.textContent(".mod-versao"), /Versão de: Desumano.*Já tem 5 imagens/s);
  await f.page.click("text=Ajustar envio"); await f.page.waitForSelector("dialog[open]"); assert.strictEqual(await f.page.locator("dialog input").count(), 3, "só nome e fonte");
  await f.page.fill("dialog input >> nth=0", "Espumante"); await f.page.click("dialog button[type=submit]"); await f.page.waitForFunction(() => !document.querySelector("dialog[open]"));
  assert.deepStrictEqual(f.log.find((l) => l.m === "PATCH").c, { titulo: "Espumante" }); assert.deepStrictEqual(f.erros, []); await f.ctx.close();
});

test("compartilhar funciona em todas as redes de foto, e no Instagram e no Tumblr os ícones têm o tamanho do coração", opts, async () => {
  for (const largura of [1280, 360]) {
    const { ctx, page, erros } = await abrir("/", { largura }); await pronto(page);
    for (const rede of ["fotolog", "flogao", "orkut", "flickr", "weheartit", "tumblr", "ig15", "ig", "pinterest"]) {
      await ver(page, "sozinha", rede); await page.waitForSelector(".vw [data-like-photo] .ico"); await page.evaluate(() => Promise.all(document.querySelector(".vw-win").getAnimations().map((a) => a.finished)));
      assert.strictEqual(await page.$$eval(".vw [data-act=share]", (l) => l.length), 1, rede);
      if (["ig15", "ig", "tumblr"].includes(rede)) { const t = await page.$$eval(".vw :is(.igb,.ti) .ico", (l) => l.map((x) => { const b = x.getBoundingClientRect(); return Math.round(b.width) + "x" + Math.round(b.height); })); assert.ok(t.length >= 3 && new Set(t).size === 1, rede + " " + t); }
      await page.click(".vw [data-act=share]"); await page.waitForSelector(".vsh"); assert.match(await page.textContent(".vsh"), /No meu perfil.*Copiar o link/s, rede);
      const c = await page.$eval(".vsh", (e) => { const b = e.getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight; }); assert.ok(c, rede + ": menu dentro da tela");
      if (process.env.SHOT && largura === 1280) await (await page.$(".vw-win")).screenshot({ path: `${process.env.SHOT}-${rede}.png` });
      await page.keyboard.press("Escape"); await page.waitForSelector(".vsh", { state: "detached" }); assert.ok(await page.$(".vw"), "Esc fecha só o menu");
      await page.focus(".vw [data-act=share]"); await page.keyboard.press("Enter"); await page.waitForSelector(".vsh"); await page.evaluate(() => closeViewer());
    }
    assert.deepStrictEqual(erros, []); await ctx.close();
  }
});

test("carrossel: cada versão aparece inteira e o quadro acompanha o formato dela (em pé, quadrada ou deitada)", opts, async () => {
  for (const largura of [1280, 390]) {
    const { ctx, page, erros } = await abrir("/index.html", { largura }); const F = { v0: [900, 1200], v1: [87, 105], v2: [600, 800], v3: [800, 200], v4: [500, 500] };
    await page.route("**/midias/v*.webp", (r) => { const [w, h] = F[/v\d+/.exec(r.request().url())[0]] || [300, 168]; return r.fulfill({ contentType: "image/svg+xml", body: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#07c"/></svg>` }); });
    await pronto(page);
    for (const k of ["ig", "pinterest"]) { await ver(page, "desumano", k); const alt = [];
      for (let i = 1; i < 5; i++) { await page.click(".vs-seta.d"); await page.waitForTimeout(150);
        const m = await page.evaluate(() => { const q = document.querySelector(".vs-cx").getBoundingClientRect(), i = document.querySelector(".vs-sl:not([inert]) img"), g = i.getBoundingClientRect(); return { q: [q.width, q.height], g: [g.width, g.height], fit: getComputedStyle(i).objectFit }; });
        assert.ok(Math.abs(m.g[0] - m.q[0]) < 1.5 && Math.abs(m.g[1] - m.q[1]) < 1.5, `${k} ${largura} versão ${i}: a imagem não passa do quadro ${JSON.stringify(m)}`); assert.strictEqual(m.fit, "contain"); alt.push([m.q[0], m.q[1]]); }
      assert.ok(Math.abs(alt[2][1] - Math.max(120, alt[2][0] / 4)) < 2, `${k} ${largura}: deitada fica baixa`); assert.ok(alt[1][1] > alt[2][1] * 1.5, "em pé fica mais alta"); await page.evaluate(() => closeViewer()); }
    assert.deepStrictEqual(erros, []); await ctx.close();
  }
});

test("em toda rede a versão em pé aparece inteira, sem cortar embaixo", opts, async () => {
  const { ctx, page, erros } = await abrir("/index.html", { largura: 390 }); await pronto(page);
  for (const k of ["tumblr", "fotolog", "flogao", "orkut", "flickr", "weheartit", "ig", "ig15", "pinterest"]) {
    await ver(page, "desumano", k);
    const f = await page.evaluate(async () => {
      const g = document.querySelector(".vs-sl:not([inert]) img");
      g.src = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="900"/>'); await g.decode();
      const q = document.querySelector(".vs-cx").getBoundingClientRect(), r = g.getBoundingClientRect();
      return { passa: Math.round(r.bottom - q.bottom), jeito: getComputedStyle(g).objectFit };
    });
    assert.deepStrictEqual(f, { passa: 0, jeito: "contain" }, k);
  }
  assert.deepStrictEqual(erros, []); await ctx.close();
});
