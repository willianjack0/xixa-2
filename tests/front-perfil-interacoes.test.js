// Perfil: interações de cada rede (notas do Orkut, virar fã, cutucar, chamar a atenção, seguir...), menus que levam à parte
// do perfil, contador de visitas real e a ordem (apresentação → favoritos → figurinhas → recados) nas 18 redes.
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
    const arq = path.join(RAIZ, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": MIME[path.extname(arq)] || "application/octet-stream" });
    fs.createReadStream(arq).pipe(res);
  }).listen(0, "127.0.0.1", () => ok(s));
});
const opts = { skip: chromium ? false : "playwright não instalado", timeout: 240000 };
let srv, browser, base;
test.before(async () => { if (!chromium) return; srv = await servidor(); base = `http://127.0.0.1:${srv.address().port}`; browser = await chromium.launch(); });
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });

const REDES = ["homepage", "icq", "orkut", "fotolog", "msn", "twitter", "facebook", "ask", "vine", "instagram", "batepapo", "winamp", "flogao", "myspace", "blog", "tumblr", "pinterest", "kazaa"];
const GATO = { fur: 1, pat: 0, eye: 2, acc: 3, clo: 0, bg: 4 };
const MF = { id: "havaianas-de-pau", titulo: "Havaianas de Pau", ano: 2004, youtube_id: "I8MC6-BuU28", tipo: "video", imagem: null };
const CARTAS = [["orkut-1", "Comunidade", "Comum"], ["orkut-2", "Scrap", "Raro"]].map(([id, nome, raridade], i) => ({ id, colecao_id: "orkut", numero: i + 1, nome, raridade, emoji: "x", meme_id: null, imagem: null }));
const INTER0 = { notas: { votos: 4, confiavel: 2.5, legal: 3, sexy: 1, minha: null }, marcas: { fa: 12, seguir: 12, amigo: 12, curtir: 12, favorito: 12 }, minhas_marcas: [], toques: { cutucar: 3 } };

async function abrir(layout, { dono = false, w = 1280 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  const posts = [];
  await ctx.route("**/api/**", (route) => {
    const req = route.request(), p = decodeURIComponent(new URL(req.url()).pathname).toLowerCase(), j = (s, o) => route.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) });
    if (req.method() === "POST" && p.startsWith("/api/perfil/")) { posts.push([p, req.postDataJSON()]); return j(200, p.endsWith("/toque") ? { ok: true } : { ...INTER0, notas: { ...INTER0.notas, votos: 5, minha: { confiavel: 3, legal: 0, sexy: 0 } }, marcas: { ...INTER0.marcas, fa: p.endsWith("/marca") ? 13 : 12 }, minhas_marcas: p.endsWith("/marca") ? ["fa"] : [] }); }
    if (p === "/api/eu") return j(200, { usuario: { id: 2, apelido: dono ? "Ana" : "Bia", avatar_gato: GATO, cadastro_completo: true }, patente: { id: "x", nome: "Discada", cor: "#888" }, moedas: 1, xp: 1, csrf: "t" });
    if (p === "/api/perfil/ana/recados") return j(200, { itens: [] });
    if (p === "/api/perfil/ana") return j(200, { perfil: { apelido: "Ana", avatar_gato: GATO, layout, membro_desde: "2026-11-01T12:00:00Z", eh_meu: dono, figurinhas_destaque: [] }, patente: { id: "b", nome: "Banda larga", cor: "#2fbf5b" }, xp: 200, carta_favorita: null, meme_favorito: MF, recados: 0,
      visitas: { total: 1337, hoje: 42 }, interacoes: INTER0, conquistas: { itens: [], total: 64, ganhas: 0, destaque: [] },
      album: { total: 120, tenho: 2, colecoes_completas: 0, colecoes: [{ id: "orkut", nome: "Orkut", total: 10, tenho: 2, completa: false }], cartas: CARTAS },
      publicacoes: [{ id: "9", tipo: "figurinha", carta: CARTAS[0], em: "2026-12-14T12:00:00Z", legenda: null, pode_apagar: dono }, { id: "8", tipo: "meme", meme: { id: "havaianas-de-pau", titulo: "Havaianas de Pau", ano: 2004, imagem: null, youtube_id: null }, em: "2026-12-12T12:00:00Z", legenda: null, pode_apagar: false }],
      trocas: { mostrar: true, para_trocar: [{ ...CARTAS[1], sobra: 1 }], ofertas: [], destaque: [CARTAS[1].id] } });
    if (p === "/api/carteira") return j(200, { usuario: { id: 2, apelido: "x" }, moedas: 1, xp: 1, pacotes: [] });
    if (p === "/api/notificacoes") return j(200, { nao_lidas: 0, itens: [] });
    return j(404, {});
  });
  const page = await ctx.newPage(); const erros = [];
  page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + "/perfil.html?u=Ana");
  await page.waitForSelector("#pf .pf-int", { timeout: 15000 });
  return { ctx, page, erros, posts };
}

test("as 18 redes: inicial enxuta (só as partes da rede), menu abre cada parte escondida, interação da rede, sem rolagem lateral", opts, async () => {
  for (const r of REDES) {
    const { ctx, page, erros } = await abrir(r, { w: 390 });
    const x = await page.evaluate(() => ({
      bts: document.querySelectorAll("#pf .pf-int button").length,
      quebrados: [...document.querySelectorAll("#pf [data-ir]")].filter((b) => !document.getElementById(b.dataset.ir)).map((b) => b.dataset.ir),
      visiveis: [...document.querySelectorAll("#pf [data-parte]")].filter((e) => !e.classList.contains("pf-oculto")).map((e) => e.dataset.parte),
      escondidas: [...document.querySelectorAll("#pf [data-parte].pf-oculto")].map((e) => e.id),
      sw: document.documentElement.scrollWidth <= innerWidth }));
    assert.ok(x.bts >= 1, `${r}: tem interação`);
    assert.deepStrictEqual(x.quebrados, [], `${r}: todo item de menu leva a uma parte que existe`);
    assert.ok(x.visiveis.includes("fav"), `${r}: favoritos na inicial`);
    assert.ok(x.sw, `${r}: sem rolagem para o lado`);
    // toda parte escondida tem um item de menu que a abre (e o "voltar" leva de novo à inicial)
    for (const id of x.escondidas) {
      const b = await page.$(`#pf [data-ir="${id}"]`);
      assert.ok(b, `${r}: menu para ${id}`);
      await b.click();
      const v = await page.evaluate((id) => ({ aberta: !document.getElementById(id).classList.contains("pf-oculto"), favOculto: [...document.querySelectorAll('#pf [data-parte="fav"]')].every((e) => e.classList.contains("pf-oculto")), volta: !!document.querySelector("#pf .pf-volta") }), id);
      assert.ok(v.aberta && v.favOculto && v.volta, `${r}: ${id} abre sozinha, com voltar`);
      await page.click("#pf .pf-volta");
    }
    assert.deepStrictEqual(erros, [], r);
    await ctx.close();
  }
});

test("Orkut: notas de confiável/legal/sexy vão para o servidor; virar fã liga e mostra a contagem", opts, async () => {
  const { ctx, page, posts } = await abrir("orkut");
  assert.match(await page.textContent(".pf-notas"), /média de 4 votos/);
  await page.click('[data-nota="confiavel"][data-v="3"]');
  await page.waitForFunction(() => /5 votos/.test(document.querySelector(".pf-notas").textContent));
  assert.deepStrictEqual(posts[0], ["/api/perfil/ana/nota", { confiavel: 3, legal: 0, sexy: 0 }]);
  assert.strictEqual(await page.getAttribute('[data-nota="confiavel"][data-v="3"]', "aria-pressed"), "true");
  await page.click('[data-marca="fa"]');
  await page.waitForFunction(() => document.querySelector('[data-marca="fa"]').getAttribute("aria-pressed") === "true");
  assert.deepStrictEqual(posts[1], ["/api/perfil/ana/marca", { tipo: "fa", on: true }]);
  assert.match(await page.textContent(".pf-int"), /13 fãs/);
  await ctx.close();
});

test("MSN: chamar a atenção treme a tela e avisa; Facebook: cutucar; o dono só vê os números", opts, async () => {
  let { ctx, page, posts } = await abrir("msn");
  await page.click('[data-toque="atencao"]');
  await page.waitForFunction(() => document.body.classList.contains("ns-treme") || /chamou a atenção/.test((document.getElementById("toast") || {}).textContent || ""));
  assert.deepStrictEqual(posts[0], ["/api/perfil/ana/toque", { tipo: "atencao" }]);
  await ctx.close();
  ({ ctx, page, posts } = await abrir("facebook"));
  await page.click('[data-toque="cutucar"]'); await page.waitForTimeout(300);
  assert.deepStrictEqual(posts[0], ["/api/perfil/ana/toque", { tipo: "cutucar" }]);
  await ctx.close();
  ({ ctx, page } = await abrir("facebook", { dono: true }));
  assert.strictEqual(!!(await page.$("#pf .pf-int button")), false, "o dono não cutuca a si mesmo");
  assert.match(await page.textContent("#pf .pf-int"), /12 amigos/); assert.match(await page.textContent("#pf .pf-int"), /3 cutucadas recebidas/);
  await ctx.close();
});

test("menu abre a parte (livro de visitas) e volta à inicial; home page anos 90 com o contador de visitas real", opts, async () => {
  const { ctx, page } = await abrir("homepage");
  assert.strictEqual(await page.getAttribute(".hp-odo", "aria-label"), "1337");
  assert.ok(await page.$eval("#pfs-recados", (e) => e.classList.contains("pf-oculto")), "o livro de visitas não fica na página inicial");
  await page.click('.hp-frame [data-ir="pfs-recados"]'); await page.waitForTimeout(700);
  const r = await page.evaluate(() => ({ aberto: !document.getElementById("pfs-recados").classList.contains("pf-oculto"), fav: document.getElementById("pfs-fav").classList.contains("pf-oculto"), foco: document.activeElement.id, atual: document.querySelector('.hp-frame [data-ir="pfs-recados"]').getAttribute("aria-current") }));
  assert.deepStrictEqual(r, { aberto: true, fav: true, foco: "pfs-recados", atual: "page" });
  await page.click('.hp-frame [data-ir="pfs-inicio"]');
  assert.ok(!(await page.$eval("#pfs-fav", (e) => e.classList.contains("pf-oculto"))), "Página inicial volta");
  await ctx.close();
});
