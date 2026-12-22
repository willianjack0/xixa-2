// Perfil: vitrine de trocas (as repetidas que a pessoa pode trocar) nos 18 visuais, "Quero essa" com a carta já escolhida,
// "Você já tem" pelo álbum de quem visita, chave do dono (mostrar/esconder) e a escolha no diálogo de edição.
// Roda com arquivo explícito: node --test tests/front-perfil-publicacoes.test.js (precisa do Playwright; sem ele os testes são pulados).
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

// ---- contraste calculado (WCAG) no navegador: cor efetiva do texto (com opacity) sobre o primeiro fundo opaco acima ----
async function contrastes(page, raiz = "#pf") {
  return page.evaluate((raiz) => {
    const rgba = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
    const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const mix = (fg, bg, a) => ({ r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a) });
    const fundo = (el) => { for (let e = el; e; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.backgroundImage !== "none") return null; const c = rgba(cs.backgroundColor); if (c && c.a > 0.95) return c; if (c && c.a > 0) return null; } return { r: 255, g: 255, b: 255, a: 1 }; };
    const out = [];
    for (const e of document.querySelector(raiz).querySelectorAll("*")) {
      if (e.closest("[aria-hidden=true]")) continue;
      if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      const cs = getComputedStyle(e); if (cs.display === "none" || cs.visibility === "hidden") continue;
      const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
      const bg = fundo(e); if (!bg) continue;
      let op = 1; for (let x = e; x; x = x.parentElement) op *= parseFloat(getComputedStyle(x).opacity);
      const fg = rgba(cs.color); if (!fg) continue;
      const ef = mix(fg, bg, fg.a * op);
      const l1 = lum(ef), l2 = lum(bg), ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      const px = parseFloat(cs.fontSize), grande = px >= 24 || (px >= 18.66 && parseInt(cs.fontWeight, 10) >= 700);
      if (ratio < (grande ? 3 : 4.5)) out.push(`${e.tagName.toLowerCase()}.${String(e.className).split(" ")[0]} "${e.textContent.trim().slice(0, 20)}" ${ratio.toFixed(2)} (${px}px)`);
    }
    return [...new Set(out)];
  }, raiz);
}

const GATO = { fur: 1, pat: 0, eye: 2, acc: 3, clo: 0, bg: 4 };
const PAT = { id: "banda_larga", nome: "Banda larga", xp_minimo: 150, cor: "#2fbf5b" };
const RAR = ["Lendário", "Relíquia", "Raro", "Relevante", "Comum"];
const CARTAS = Array.from({ length: 10 }, (_, i) => ({ id: `orkut-${i}`, colecao_id: "orkut", numero: i + 1, nome: `Carta ${i + 1}`, emoji: "🎀", raridade: RAR[i % 5], meme_id: null }));
const VIT = [{ ...CARTAS[1], sobra: 2 }, { ...CARTAS[2], sobra: 1 }, { ...CARTAS[3], sobra: 3 }];
const TODOS = ["homepage", "icq", "orkut", "fotolog", "msn", "twitter", "facebook", "ask", "vine", "instagram", "batepapo", "winamp", "flogao", "myspace", "blog", "tumblr", "pinterest", "kazaa"];

async function abrir(layout, vp, { meu = false, mostrar = true } = {}) {
  const st = { patches: [], mostrar, layout, trocas: [] };
  const eu = () => ({ id: 1, apelido: "Ana", avatar_gato: GATO, avatar_url: null, cadastro_completo: true, perfil_layout: meu ? st.layout : "orkut", carta_favorita: null, mostrar_trocas: meu ? st.mostrar : false });
  const json = (route, status, corpo) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(corpo) });
  const ctx = await browser.newContext({ viewport: vp, hasTouch: vp.width < 600, isMobile: vp.width < 600 });
  await ctx.route((url) => url.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", async (route) => {
    const req = route.request(), p = decodeURIComponent(new URL(req.url()).pathname), m = req.method();
    if (p === "/api/eu" && m === "GET") return json(route, 200, { usuario: eu(), patente: PAT, proxima_patente: null, moedas: 10, xp: 200, csrf: "tok" });
    if (p === "/api/eu" && m === "PATCH") { const c = JSON.parse(req.postData() || "{}"); st.patches.push(c); if ("mostrar_trocas" in c) st.mostrar = c.mostrar_trocas; if (c.perfil_layout) st.layout = c.perfil_layout; return json(route, 200, { usuario: eu(), pacote_boas_vindas: null }); }
    if (/\/recados$/.test(p)) return json(route, 200, { itens: [] });
    if (/^\/api\/perfil\/[^/]+$/.test(p)) {
      const mostra = st.mostrar;
      return json(route, 200, { perfil: { apelido: meu ? "Ana" : "Beto", avatar_gato: GATO, layout: st.layout, membro_desde: "2026-11-01T12:00:00Z", eh_meu: meu, mostrar_trocas: mostra },
        patente: { id: PAT.id, nome: PAT.nome, cor: PAT.cor }, proxima_patente: { nome: "Fibra", faltam: 50 }, xp: 200, carta_favorita: null, recados: 0, publicacoes: [],
        trocas: { mostrar: mostra, para_trocar: mostra || meu ? VIT : [] },
        album: { total: 120, tenho: CARTAS.length, colecoes_completas: 0, colecoes: [{ id: "orkut", nome: "Lendas do Orkut", total: 27, tenho: 10, completa: false }], cartas: CARTAS } });
    }
    // álbum de quem visita: já tem a orkut-1; tem repetida da orkut-20 (que falta pro Beto)
    if (p === "/api/album") return json(route, 200, { colecoes: [{ id: "orkut", cartas: [{ id: "orkut-1", quantidade: 1 }, { id: "orkut-20", quantidade: 2 }] }] });
    if (p === "/api/cartas") return json(route, 200, { itens: [] });
    if (p === "/api/trocas/limites") return json(route, 200, { apta: true, motivos: [] });
    if (p === "/api/carteira") return json(route, 200, { usuario: { id: 1, apelido: "Ana" }, moedas: 10, xp: 200, patente: PAT, proxima_patente: null, pacotes: [], cartas: { distintas: 2, total_no_album: 120, quantidade_total: 3, repetidas: 1 } });
    if (p === "/api/visita") return json(route, 200, { dia: "2026-11-20", primeira_visita_do_dia: false, xp_ganho: 0, pacotes_ganhos: [], carteira: { xp: 200, moedas: 10 } });
    if (p === "/api/eventos") return json(route, 202, { ok: true });
    return json(route, 404, { erro: "não mockado" });
  });
  const page = await ctx.newPage();
  const erros = [];
  page.on("pageerror", (e) => erros.push("pageerror: " + e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|fonts\.g/.test(m.text())) erros.push("console: " + m.text()); });
  await page.goto(base + "/perfil.html?u=" + (meu ? "Ana" : "Beto"));
  await page.waitForSelector(".pf-tools");
  // sem destaque escolhido, as repetidas ficam guardadas atrás de "Mostrar todas as repetidas"
  // (o perfil é redesenhado quando o álbum de quem visita chega: clica pelo seletor, de novo se precisar)
  await page.waitForFunction(() => { const b = document.querySelector("#pf-vit [data-vittodas]"); if (!b) return true; if (b.getAttribute("aria-expanded") === "true") return true; b.click(); return false; }, null, { polling: 200 });
  return { ctx, page, st, erros };
}

// a vitrine fica na página "trocas" do perfil (fora do início em alguns visuais): abre pelo menu
const abrirTrocas = (page) => page.waitForFunction(() => { const p = document.getElementById("pfs-trocas"); if (!p || !p.closest(".pf-oculto")) return true; const b = [...document.querySelectorAll('[data-ir="pfs-trocas"]')].find((x) => x.offsetParent); if (b) b.click(); return false; }, null, { polling: 200 });

for (const vp of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
  test(`vitrine de trocas nos 18 visuais ${vp.width}px: repetidas com ×N, "Você já tem" pelo álbum de quem visita, sem overflow, 44px e contraste`, opts, async () => {
    for (const layout of TODOS) {
      const { ctx, page, erros } = await abrir(layout, vp);
      // a vitrine fica na página "trocas" do perfil (fora do início em alguns visuais): abre pelo menu
      await abrirTrocas(page);
      await page.waitForSelector("#pf-vit .vit-tag"); // o álbum de quem visita chegou: marca a que já tem
      const r = await page.evaluate(() => ({
        n: document.querySelectorAll("#pf-vit .vit-it").length, sobra: [...document.querySelectorAll("#pf-vit .vit-n")].map((e) => e.textContent),
        tem: [...document.querySelectorAll("#pf-vit .vit-it.tem .pf-carta")].map((e) => e.getAttribute("aria-label")),
        quero: [...document.querySelectorAll("#pf-vit [data-quero]")].map((b) => [b.dataset.quero, Math.round(b.getBoundingClientRect().height)]),
        res: (document.querySelector("#pf-vit .vit-res") || {}).textContent || "", sw: document.documentElement.scrollWidth <= innerWidth
      }));
      assert.strictEqual(r.n, 3, layout);
      assert.deepStrictEqual(r.sobra, ["×2", "×1", "×3"], layout);
      assert.deepStrictEqual(r.tem, ["Carta Carta 2, Relíquia"], layout + ": a que quem visita já tem");
      assert.deepStrictEqual(r.quero.map((x) => x[0]), ["orkut-2", "orkut-3"], layout);
      assert.ok(r.quero.every((x) => x[1] >= 44), layout + ": botão >= 44px " + JSON.stringify(r.quero));
      assert.match(r.res, /Você tem 1 repetida que falta pra Beto/, layout);
      assert.ok(r.sw, layout + ": sem overflow horizontal");
      assert.deepStrictEqual(await contrastes(page, "#pf-vit"), [], layout + ": contraste");
      assert.deepStrictEqual(erros, [], layout);
      await ctx.close();
    }
  });
}

test('"Quero essa" abre a proposta com a figurinha já escolhida; sem vitrine ligada, quem visita não vê nada', opts, async () => {
  let { ctx, page } = await abrir("orkut", { width: 1280, height: 900 });
  await abrirTrocas(page);
  await page.waitForSelector("#pf-vit .vit-tag");
  await page.click('[data-quero="orkut-3"]');
  await page.waitForSelector(".tr-dlg[open]");
  const r = await page.evaluate(() => ({ pedir: (document.querySelector('.tr-dlg input[name=pedir]:checked') || {}).value, opcoes: [...document.querySelectorAll('.tr-dlg input[name=pedir]')].map((i) => i.value) }));
  assert.strictEqual(r.pedir, "orkut-3", "já vem marcada");
  assert.deepStrictEqual(r.opcoes, ["orkut-2", "orkut-3"], "só as repetidas da vitrine que faltam pra quem visita");
  await ctx.close();
  ({ ctx, page } = await abrir("orkut", { width: 1280, height: 900 }, { mostrar: false }));
  await page.waitForSelector(".pf-orkut");
  assert.strictEqual(!!(await page.$("#pf-vit")), false);
  await ctx.close();
});

test("dono: prévia só para ele, botão mostra/esconde salva na conta; no diálogo a escolha só vai no PATCH quando muda", opts, async () => {
  const { ctx, page, st, erros } = await abrir("kazaa", { width: 1280, height: 900 }, { meu: true, mostrar: false });
  await abrirTrocas(page);
  await page.waitForSelector("#pf-vit");
  assert.match(await page.textContent("#pf-vit .vit-dono"), /Só você vê esta prévia/);
  assert.strictEqual(!!(await page.$("#pf-vit [data-quero]")), false, "dono não propõe troca pra si");
  await page.click('[data-vit="on"]');
  await page.waitForSelector('[data-vit="off"]');
  assert.deepStrictEqual(st.patches.at(-1), { mostrar_trocas: true });
  assert.match(await page.textContent("#pf-vit .vit-dono"), /Quem visita o seu perfil vê estas repetidas/);
  await page.click("[data-ed=visual]");
  await page.waitForSelector("#dlg[open]");
  assert.strictEqual(await page.isChecked("#mostrarTrocas"), true);
  await page.click("#btSalvar");
  await page.waitForFunction((n) => true, null);
  await page.waitForTimeout(300);
  assert.ok(!("mostrar_trocas" in st.patches.at(-1)), "sem mudança, não manda: " + JSON.stringify(st.patches.at(-1)));
  await page.click("[data-ed=visual]");
  await page.waitForSelector("#dlg[open]");
  await page.uncheck("#mostrarTrocas");
  await page.click("#btSalvar");
  await page.waitForTimeout(300);
  assert.strictEqual(st.patches.at(-1).mostrar_trocas, false);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});
