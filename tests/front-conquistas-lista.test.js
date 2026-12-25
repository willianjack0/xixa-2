// Imagem para o Discord (compartilhar.js): abre do detalhe da conquista e do álbum, desenha os 3 layouts e os 4 fundos, baixa o PNG.
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
let chromium = null;
try { ({ chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright")); } catch { /* sem playwright */ }
const RAIZ = path.join(__dirname, "..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml" };
const servidor = () => new Promise((ok) => {
  const s = http.createServer((req, res) => {
    const arq = path.join(RAIZ, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": MIME[path.extname(arq)] || "application/octet-stream" });
    fs.createReadStream(arq).pipe(res);
  }).listen(0, "127.0.0.1", () => ok(s));
});
const opts = { skip: chromium ? false : "playwright não instalado", timeout: 120000 };
let srv, browser, base;
test.before(async () => { if (!chromium) return; srv = await servidor(); base = `http://127.0.0.1:${srv.address().port}`; browser = await chromium.launch(); });
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });
// Conquistas: sininho abre a conquista certa, "quase lá" com a legenda, lista/grade, revelar secretas, detalhe por raridade e compartilhar no perfil.
const GATO = { fur: 1, pat: 0, eye: 2, acc: 3, clo: 0, bg: 4 };
const mk = (id, nome, desc, raridade, grupo, g, extra) => Object.assign({ id, nome, desc, raridade, grupo, meme: null, secreta: false, ganha_em: g ? "2026-12-10T10:00:00Z" : null, pct: 6.3 }, extra || {});
const IT = [mk("pacotes-25", "Pegando Fogo", "Abriu 25 pacotes.", "rara", "album", 1), mk("mitica", "Unicórnio", "Tirou uma figurinha mítica.", "mitica", "album", 1),
  mk("pacotes-100", "Caçador", "Abriu 100 pacotes.", "epica", "album", 0, { progresso: { atual: 80, meta: 100 } }),
  { id: "madrugada", nome: "???", desc: "Conquista secreta. Continue explorando o museu.", raridade: "rara", grupo: "secretas", secreta: true, ganha_em: null, pct: 2, meme: null, spoiler: { nome: "Nunca Mais Eu Vou Dormir" } }];
const CQ = { total: IT.length, ganhas: 2, destaque: ["mitica"], destaque_escolhido: false, itens: IT, nao_vistas: [] };

async function abrir(hash, pagina, notif, cq) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  const posts = [];
  await ctx.route("**/api/**", (route) => {
    const req = route.request(), p = decodeURIComponent(new URL(req.url()).pathname).toLowerCase(), j = (s, o) => route.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) });
    if (req.method() === "POST" && p === "/api/publicacoes") { posts.push(req.postDataJSON()); return j(201, { id: "c1", tipo: "conquista" }); }
    if (p === "/api/eu") return j(200, { usuario: { id: 2, apelido: "Ana", avatar_gato: GATO, cadastro_completo: true }, patente: { id: "x", nome: "Discada", cor: "#888" }, moedas: 1, xp: 1, csrf: "t" });
    if (p === "/api/conquistas") return j(200, cq || CQ);
    if (p === "/api/perfil/ana/recados") return j(200, { itens: [] });
    if (p === "/api/perfil/ana") return j(200, { perfil: { apelido: "Ana", avatar_gato: GATO, layout: "orkut", membro_desde: "2026-11-01T12:00:00Z", eh_meu: true, figurinhas_destaque: [] }, patente: { id: "b", nome: "Banda larga", cor: "#2fbf5b" }, xp: 200, carta_favorita: null, meme_favorito: null, recados: 0, visitas: { total: 1, hoje: 1 },
      interacoes: { notas: { votos: 0 }, marcas: {}, minhas_marcas: [], toques: {} }, conquistas: CQ, album: { total: 120, tenho: 0, colecoes_completas: 0, colecoes: [{ id: "orkut", nome: "Orkut", total: 10, tenho: 0, completa: false }], cartas: [] },
      publicacoes: [{ id: "c9", tipo: "conquista", em: "2026-12-16T12:00:00Z", legenda: null, pode_apagar: true, conquista: IT[1] }], trocas: { mostrar: false } });
    if (p === "/api/carteira") return j(200, { usuario: { id: 2, apelido: "x" }, moedas: 1, xp: 1, pacotes: [] });
    if (p === "/api/notificacoes") return j(200, { nao_lidas: (notif || []).length, itens: notif || [] });
    return j(404, {});
  });
  const page = await ctx.newPage(); const erros = []; page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + (pagina || "/perfil.html?u=Ana") + (hash || ""));
  return { ctx, page, erros, posts };
}

test("sininho: #conquista-<id> abre exatamente aquela conquista, com efeitos da raridade e compartilhar no perfil", opts, async () => {
  const { ctx, page, erros, posts } = await abrir("#conquista-mitica");
  await page.waitForSelector("dialog.cq-zoom[open]");
  assert.equal(await page.textContent("dialog.cq-zoom h2"), "Unicórnio");
  assert.equal(await page.$$eval("dialog.cq-zoom .cq-zoom-pts i", (l) => l.length), 26, "mítica: mais partículas");
  assert.ok(await page.$("dialog.cq-zoom .cq-zoom-aurora"));
  assert.ok(await page.$("dialog.cq-zoom .shrbtn.shr-discord svg path"), "botão do Discord com o logo, igual ao do álbum");
  await page.click("dialog.cq-zoom [data-pub]");
  await page.fill("#cqPubL", "finalmente!");
  await page.click("dialog.cq-zoom [data-pubok]");
  await page.waitForFunction(() => /Publicado/.test(document.querySelector(".cq-pub-msg").textContent));
  assert.deepStrictEqual(posts, [{ conquista_id: "mitica", legenda: "finalmente!" }]);
  assert.deepStrictEqual(erros, []); await ctx.close();
});

test("lista: quase lá com a legenda, lista/grade guardada, revelar o nome das secretas só na aba Secretas; post de conquista no perfil", opts, async () => {
  const { ctx, page, erros } = await abrir("#conquistas");
  await page.waitForSelector("dialog.cq-dlg[open]");
  assert.match(await page.textContent(".cq-quase"), /Abriu 100 pacotes\./);
  assert.ok(await page.$(".cq-grs.cq-lista"));
  await page.click("[data-modo=grade]");
  assert.ok(await page.$(".cq-grs.cq-grade"));
  assert.equal(await page.evaluate(() => localStorage.getItem("ns_cq_modo")), "grade");
  assert.equal(await page.$$eval("[data-revelar]", (l) => l.map((b) => b.dataset.revelar).join()), "madrugada", "botão só na secreta bloqueada, nada no topo");
  await page.click("[data-aba=secretas]");
  assert.doesNotMatch(await page.textContent(".cq-grs"), /Nunca Mais/);
  await page.click("[data-revelar=madrugada]");
  const t = await page.textContent(".cq-grs");
  assert.match(t, /Nunca Mais Eu Vou Dormir/); assert.match(t, /Esconder o nome/);
  await page.click("[data-revelar=madrugada]"); assert.doesNotMatch(await page.textContent(".cq-grs"), /Nunca Mais/, "esconde de novo");
  await page.click("[data-revelar=madrugada]"); assert.match(t, /Conquista secreta\. Continue explorando/, "a legenda continua secreta");
  await page.keyboard.press("Escape");
  assert.ok(await page.$("#pf .pcq"), "publicação da conquista no perfil");
  assert.deepStrictEqual(erros, []); await ctx.close();
});

test("clicar na notificação de conquista abre o pop-up na página atual, sem ir para o perfil", opts, async () => {
  const em = "2026-12-20T10:00:00Z", notif = [{ id: "1", tipo: "conquista", texto: "Conquista desbloqueada: Unicórnio", link: "/perfil.html#conquista-mitica", lida: false, criada_em: em },
    { id: "2", tipo: "conquista", texto: "Conquista desbloqueada: Pegando Fogo", link: "/perfil.html#conquistas", lida: false, criada_em: em },
    { id: "3", tipo: "conquista", texto: "Conquista desbloqueada: Sumida", link: "/perfil.html#conquista-sumida", lida: false, criada_em: em }];
  const { ctx, page, erros } = await abrir("", "/sobre.html", notif);
  for (const [id, nome] of [["1", "Unicórnio"], ["2", "Pegando Fogo"]]) {
    await page.click("#ntB"); await page.click(`[data-nt="${id}"]`);
    await page.waitForSelector("dialog.cq-zoom[open]");
    assert.equal(await page.textContent("dialog.cq-zoom h2"), nome);
    assert.ok(await page.$("dialog.cq-zoom .shrbtn"), "é minha: dá para compartilhar");
    assert.match(page.url(), /sobre\.html/); assert.ok(await page.$eval("#ntP", (p) => p.hidden));
    await page.keyboard.press("Escape"); await page.waitForSelector("dialog.cq-zoom", { state: "detached" });
  }
  // se a conquista não existir mais, segue o link como antes
  await page.click("#ntB"); await page.click('[data-nt="3"]'); await page.waitForURL(/perfil\.html/);
  assert.deepStrictEqual(erros, []); await ctx.close();
});

test("o aviso que desce no topo também abre o pop-up na hora", opts, async () => {
  const { ctx, page, erros } = await abrir("", "/sobre.html", [], { ...CQ, nao_vistas: ["pacotes-25"] });
  await page.click(".cq-aviso", { timeout: 15000 });
  await page.waitForSelector("dialog.cq-zoom[open]");
  assert.equal(await page.textContent("dialog.cq-zoom h2"), "Pegando Fogo");
  assert.match(page.url(), /sobre\.html/);
  if (process.env.FOTO) { await page.waitForTimeout(900); await page.screenshot({ path: process.env.FOTO }); }
  assert.deepStrictEqual(erros, []); await ctx.close();
});
