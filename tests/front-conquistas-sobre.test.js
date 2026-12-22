// Conquistas no perfil: tocar num emblema (vitrine ou lista) abre o detalhe ampliado; página Sobre o projeto e o link no rodapé.
// Roda com arquivo explícito: node --test tests/front-conquistas-sobre.test.js
// Precisa do Playwright (npm i playwright; npx playwright install chromium). Sem ele os testes são pulados.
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

const GATO = { fur: 1, pat: 0, eye: 2, acc: 3, clo: 0, bg: 4 }, PAT = { id: "banda_larga", nome: "Banda larga", xp_minimo: 150, cor: "#2fbf5b" };
const IT = [["primeiro-pacote", "Para a Nossa Alegria", "comum", 1], ["mitica", "Olha Ela!", "lendaria", 1], ["colecoes-todas", "A Vida Presta!", "mitica", 1], ["memes-100", "Taca-le Pau Nesse Carrinho!", "rara", 0]]
  .map(([id, nome, raridade, g]) => ({ id, nome, desc: "Descrição de " + nome, emoji: "⭐", raridade, grupo: "album", meme: "x", secreta: false, ganha_em: g ? "2026-12-10T10:00:00Z" : null, pct: 12.5, progresso: g ? null : { atual: 37, meta: 100 } }));
const CQ = { itens: IT, total: IT.length, ganhas: 3, destaque: ["colecoes-todas", "mitica", "primeiro-pacote"], destaque_escolhido: true, nao_vistas: [] };
async function perfil(vp) {
  const ctx = await browser.newContext({ viewport: vp, hasTouch: vp.width < 700, isMobile: vp.width < 700 });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (route) => {
    const p = decodeURIComponent(new URL(route.request().url()).pathname).toLowerCase(), j = (s, o) => route.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) });
    if (p === "/api/eu") return j(200, { usuario: { id: 2, apelido: "Bia", avatar_gato: GATO, cadastro_completo: true }, patente: PAT, moedas: 10, xp: 200, csrf: "t" });
    if (p === "/api/perfil/ana/recados") return j(200, { itens: [] });
    if (p === "/api/perfil/ana") return j(200, { perfil: { apelido: "Ana", avatar_gato: GATO, layout: "orkut", membro_desde: "2026-11-01T12:00:00Z", eh_meu: false }, patente: { id: PAT.id, nome: PAT.nome, cor: PAT.cor }, xp: 200, carta_favorita: null, recados: 0, conquistas: CQ, album: { total: 120, tenho: 0, colecoes_completas: 0, colecoes: [], cartas: [] } });
    if (p === "/api/carteira") return j(200, { usuario: { id: 2, apelido: "Bia" }, moedas: 10, xp: 200, pacotes: [] });
    return j(404, {});
  });
  const page = await ctx.newPage();
  const erros = []; page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + "/perfil.html?u=Ana");
  await page.waitForSelector(".cq-vit button.cq-vit-i");
  return { ctx, page, erros };
}

for (const vp of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) test(`perfil ${vp.width}px: tocar na conquista da vitrine abre o detalhe ampliado no meio da tela; Esc fecha e devolve o foco`, opts, async () => {
  const { ctx, page, erros } = await perfil(vp);
  const bt = page.locator(".cq-vit button.cq-vit-i").first();
  await bt.click();
  await page.waitForSelector("dialog.cq-zoom[open]");
  // espera a abertura terminar (o emblema cresce do tamanho da vitrine até o final), em vez de um tempo fixo
  await page.waitForFunction(() => { const c = document.querySelector("dialog.cq-zoom .cq-zoom-in"), e = c.querySelector(".cq-zoom-e");
    return !c.classList.contains("entrando") && !e.style.transform && [c, e].every((x) => x.getAnimations().every((a) => !(a instanceof CSSTransition) || a.playState === "finished")); });
  const r = await page.evaluate(() => { const d = document.querySelector("dialog.cq-zoom .cq-zoom-in").getBoundingClientRect(), e = document.querySelector("dialog.cq-zoom .cq-zoom-e svg").getBoundingClientRect();
    return { t: document.getElementById("cqZT").textContent, centro: Math.abs((d.left + d.right) / 2 - innerWidth / 2), dentro: d.left >= 0 && d.right <= innerWidth && d.top >= 0 && d.bottom <= innerHeight + 1, emblema: e.width, lista: !!document.querySelector("dialog.cq-dlg[open]") }; });
  assert.strictEqual(r.t, "A Vida Presta!");
  assert.ok(r.centro < 3 && r.dentro, "no meio da tela e inteiro: " + JSON.stringify(r));
  assert.ok(r.emblema >= 150, "emblema grande: " + r.emblema);
  assert.ok(!r.lista, "tocar no emblema não abre a lista toda");
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("dialog.cq-zoom[open]"));
  await page.waitForFunction(() => document.activeElement && document.activeElement.classList.contains("cq-vit-i")); // foco volta ao emblema
  // o resto da vitrine continua abrindo a lista completa
  await page.click(".cq-vit-topo");
  await page.waitForSelector("dialog.cq-dlg[open]");
  // e, na lista, o emblema de um cartão também amplia (por cima da lista)
  await page.click("dialog.cq-dlg .cq-card-e >> nth=0");
  await page.waitForSelector("dialog.cq-zoom[open]");
  assert.ok(await page.evaluate(() => !!document.querySelector("dialog.cq-dlg[open]")), "a lista continua aberta embaixo");
  await page.click("dialog.cq-zoom [data-x]");
  await page.waitForFunction(() => !document.querySelector("dialog.cq-zoom[open]"));
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("conquista bloqueada no detalhe mostra o progresso", opts, async () => {
  const { ctx, page } = await perfil({ width: 1280, height: 900 });
  await page.evaluate(() => Conquistas.detalhe(P.conquistas.itens.find((x) => x.id === "memes-100"), null));
  await page.waitForSelector("dialog.cq-zoom[open] .cq-zoom-pg");
  assert.match(await page.textContent("dialog.cq-zoom"), /37 de 100/);
  assert.match(await page.textContent("dialog.cq-zoom"), /Ainda bloqueada/);
  await ctx.close();
});

for (const vp of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) for (const tema of ["light", "dark"]) test(`Sobre o projeto (${vp.width}px, ${tema}): ideia do Cid, o que tem no museu e a homenagem ao Não Salvo e ao Cid; link "Sobre" no rodapé`, opts, async () => {
  const ctx = await browser.newContext({ viewport: vp });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (r) => r.fulfill({ status: 404, body: "" }));
  await ctx.addInitScript((t) => { try { localStorage.setItem("ns_theme", t); localStorage.setItem("ns_convidado", "1"); } catch (e) { /* */ } }, tema);
  const page = await ctx.newPage();
  const erros = []; page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + "/index.html");
  const link = page.locator("footer a[href='sobre.html'], .nsft2 a[href='sobre.html']").first();
  assert.strictEqual((await link.textContent()).trim(), "Sobre");
  await link.click();
  await page.waitForSelector("#sbHist .sob-obrigado");
  const r = await page.evaluate(() => ({ h1: document.querySelector("h1").textContent, ideia: document.querySelector(".sob-ideia").textContent, curios: document.querySelectorAll("#sbHist .sob-curio").length, anos: [...document.querySelectorAll("#sbHist .sob-marca span")].map((x) => x.textContent), texto: document.getElementById("sbHist").textContent, fontes: document.querySelectorAll("#sbHist a").length, cards: document.querySelectorAll(".sob-feat a").length, sw: document.documentElement.scrollWidth <= innerWidth }));
  assert.match(r.h1, /museu da internet brasileira/i);
  assert.match(r.ideia, /fãs do Cid/); assert.match(r.ideia, /Twitch/); assert.match(r.ideia, /museu da internet brasileira/);
  // um texto só (sem as partes do verbete nem fontes), com as curiosidades no meio e a homenagem no fim
  assert.ok(r.curios >= 3, "curiosidades no meio do texto");
  assert.deepStrictEqual(r.anos, ["2007", "2008", "2009–2012", "2010", "2012–2013", "2014", "2015–2019", "Hoje"]);
  assert.match(r.texto, /Para a Nossa Alegria/); assert.match(r.texto, /Cala boca, Galvão/); assert.match(r.texto, /Obrigado, Cid/);
  assert.ok(!/Como tudo começou|Curiosidades$/.test(r.texto)); assert.strictEqual(r.fontes, 0);
  assert.strictEqual(r.cards, 4);
  assert.ok(r.sw, "sem rolagem para o lado");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("Sobre o projeto: o texto salvo no painel substitui o padrão (título com destaque, parágrafos e negrito)", opts, async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (route) => {
    const p = new URL(route.request().url()).pathname, j = (s, o) => route.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) });
    if (p === "/api/sobre") return j(200, { conteudo: { chapeu: "Quem somos", titulo: "Feito pela *comunidade*", chamada: "Chamada nova.", ideia_titulo: "A ideia", ideia: "Um <b>x</b> parágrafo.\n\nOutro com **negrito**.", historia_titulo: "Linha da história", historia_sub: "Sub nova", fim: "Convite novo." } });
    return j(404, {});
  });
  await ctx.addInitScript(() => { try { localStorage.setItem("ns_convidado", "1"); } catch (e) { /* */ } });
  const page = await ctx.newPage();
  await page.goto(base + "/sobre.html");
  await page.waitForFunction(() => document.getElementById("sbK").textContent === "Quem somos");
  const r = await page.evaluate(() => ({ h1: document.getElementById("sbT").innerHTML, lead: document.getElementById("sbLead").textContent, it: document.getElementById("sbIdeiaT").textContent,
    ps: [...document.querySelectorAll("#sbIdeiaTx p")].map((p) => p.innerHTML), hist: document.getElementById("historia").textContent, sub: document.getElementById("sbHistSub").textContent, fim: document.getElementById("sbFim").textContent }));
  assert.strictEqual(r.h1, "Feito pela <em>comunidade</em>");
  assert.strictEqual(r.lead, "Chamada nova."); assert.strictEqual(r.it, "A ideia");
  assert.deepStrictEqual(r.ps, ["Um &lt;b&gt;x&lt;/b&gt; parágrafo.", "Outro com <b>negrito</b>."], "HTML do texto não é interpretado");
  assert.strictEqual(r.hist, "Linha da história"); assert.strictEqual(r.sub, "Sub nova"); assert.strictEqual(r.fim, "Convite novo.");
  await ctx.close();
});

test("painel (admin): aba Sobre o projeto mostra o texto, edita, publica e lista as versões", opts, async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  let salvo = null; const versoes = [], posts = [];
  await ctx.route("**/api/**", (route) => {
    const req = route.request(), p = new URL(req.url()).pathname, m = req.method(), j = (s, o) => route.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) });
    if (p === "/api/eu") return j(200, { usuario: { id: 1, apelido: "Ana" }, papel: "admin", csrf: "tok", moedas: 1, xp: 1 });
    if (p === "/api/admin/sobre" && m === "GET") return j(200, { atual: salvo, versoes });
    if (p === "/api/admin/sobre" && m === "POST") { const b = req.postDataJSON(); posts.push({ b, csrf: req.headers()["x-csrf"] }); salvo = { id: 1, conteudo: b.conteudo, autor: "Ana", em: "2026-12-16T12:00:00Z" }; versoes.unshift({ id: 1, autor: "Ana", criado_em: salvo.em }); return j(201, { ok: true, id: 1 }); }
    return j(200, { itens: [] });
  });
  const page = await ctx.newPage();
  await page.goto(base + "/seppzone/index.html#sobre");
  // o Aviso Legal (primeiro bloco da aba) carrega antes: espera o bloco do Sobre, que vem de outro pedido
  await page.waitForSelector("#p-sobre .sobre-adm .item");
  assert.match(await page.textContent("#p-sobre .sobre-adm"), /texto da página/, "sem versão salva: mostra o texto que está no sobre.html");
  await page.click("#p-sobre >> text=Editar texto");
  await page.waitForSelector("dialog[open] form");
  await page.fill("dialog[open] input[maxlength='90']", "Um museu feito *pela comunidade*.");
  await page.click("dialog[open] button[type=submit]");
  await page.waitForFunction(() => /editado por Ana/.test(document.querySelector("#p-sobre").textContent));
  assert.strictEqual(posts.length, 1); assert.strictEqual(posts[0].csrf, "tok");
  assert.strictEqual(posts[0].b.conteudo.titulo, "Um museu feito *pela comunidade*.");
  assert.ok(posts[0].b.conteudo.ideia && posts[0].b.conteudo.chamada, "manda o texto completo");
  assert.match(await page.textContent("#p-sobre"), /Atual/);
  await ctx.close();
});
