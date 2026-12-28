// A página inicial nunca mostra o acervo do data.js (de semanas atrás) como se fosse o de hoje: espera o do servidor, tenta de novo quando
// ele vem pela metade e avisa quando não dá. Caso real de dez/2026: "Recém-chegados ao céu" abria com memes de 27 dias antes.
const test = require("node:test"), assert = require("node:assert"), http = require("node:http"), fs = require("node:fs"), path = require("node:path");
let chromium = null; try { ({ chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright")); } catch { /* sem playwright */ }
const RAIZ = path.join(__dirname, ".."), MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const opts = { skip: chromium ? false : "playwright não instalado", timeout: 60000 }; let srv, nav, base;
test.before(async () => { if (!chromium) return; srv = http.createServer((q, r) => { let u = decodeURIComponent(new URL(q.url, "http://x").pathname); if (u.endsWith("/")) u += "index.html"; const a = path.join(RAIZ, u); if (!a.startsWith(RAIZ) || !fs.existsSync(a) || fs.statSync(a).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[path.extname(a)] || "application/octet-stream" }); fs.createReadStream(a).pipe(r); }); await new Promise((ok) => srv.listen(0, "127.0.0.1", ok)); base = `http://127.0.0.1:${srv.address().port}`; nav = await chromium.launch(); });
test.after(async () => { await nav?.close(); srv?.close(); });
const HOJE = new Date().toISOString();
const meme = (i) => ({ id: "s" + i, titulo: "Servidor " + i, ano: 2000 + (i % 25), categoria: "TV", tipo: "video", raridade: "Comum", youtube_id: "AAAAAAAAAAA", adicionado_em: HOJE.slice(0, 10), publicado_em: new Date(Date.now() - i * 1000).toISOString(), categorias: [], midias: [] });
// `paginas(offset, tentativa)` devolve [status, corpo]
async function abrir(paginas, { w = 1280, atraso = 0, tema = "light" } = {}) {
  const ctx = await nav.newContext({ viewport: { width: w, height: 1000 } }), vezes = {};
  await ctx.addInitScript((t) => { localStorage.setItem("ns_theme", t); window.VISTOS = new Set(); window.MODOS = []; const F = window.fetch; window.fetch = (u, o) => { if (String(u).startsWith("/api/memes?")) MODOS.push(o && o.cache); return F(u, o); };
    const olha = () => { const l = document.getElementById("latest"); if (l) l.querySelectorAll(".row.lt:not(.lt-esq)").forEach((x) => VISTOS.add(x.innerText.replace(/\s+/g, " ").trim())); const h = document.getElementById("hot"); if (h && /Ninguém abriu|Contando só/.test(h.innerText)) VISTOS.add("SD " + h.innerText.replace(/\s+/g, " ").slice(0, 60)); };
    new MutationObserver(olha).observe(document, { childList: true, subtree: true }); }, tema);
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", async (r) => { const u = new URL(r.request().url()), j = (s, o) => r.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) });
    if (u.pathname === "/api/memes") { const off = +u.searchParams.get("offset"); vezes[off] = (vezes[off] || 0) + 1; if (atraso) await new Promise((k) => setTimeout(k, atraso)); return j(...paginas(off, vezes[off])); }
    if (u.pathname === "/api/sobedesce") return j(200, { sobe: [{ id: "s1", hoje: 3, ontem: 0, total: 3 }], desce: [] });
    return j(404, {}); });
  const page = await ctx.newPage(), erros = []; page.on("pageerror", (e) => erros.push(e.message)); await page.goto(base + "/index.html"); return { ctx, page, erros, vezes };
}
const certo = (total) => (off) => [200, { total, itens: Array.from({ length: Math.max(0, Math.min(500, total - off)) }, (_, i) => meme(off + i)) }];

test("uma parte nova com outra velha (acabaram de publicar um meme): tenta de novo e mostra os de hoje, nunca a lista antiga", opts, async () => {
  const ok = certo(1001), velha = certo(1000);
  const { ctx, page, erros } = await abrir((off, vez) => (vez === 1 && off === 1000 ? velha(off) : ok(off)));
  await page.waitForFunction(() => document.querySelectorAll("#latest .row.lt:not(.lt-esq)").length === 7, null, { timeout: 8000 });
  const vistos = await page.evaluate(() => [...VISTOS]); assert.ok(vistos.length >= 7 && vistos.every((t) => /^Servidor \d+ .*hoje$/.test(t)), JSON.stringify(vistos));
  assert.deepStrictEqual(await page.evaluate(() => MODOS), ["no-cache", "no-cache", "no-cache", "reload", "reload", "reload"], "sempre confere com o servidor"); assert.strictEqual(await page.evaluate(() => MEMES.length), 1001);
  await page.waitForSelector("#hot .sd-i"); assert.match(await page.innerText("#hot"), /Servidor 1/); assert.deepStrictEqual(erros, []); await ctx.close();
});

for (const [w, tema] of [[1280, "dark"], [390, "light"]]) test(`servidor lento ${w}px: aparecem formas no lugar, sem pular quando os memes chegam`, opts, async () => {
  const { ctx, page } = await abrir(certo(20), { w, tema, atraso: 1400 }); await page.waitForSelector(".lt-esq", { state: "attached" });
  const alt = () => page.$eval("#latest", (e) => Math.round(e.getBoundingClientRect().height)), hj = () => page.$eval("#today", (e) => Math.round(e.getBoundingClientRect().height));
  assert.ok(await page.$(".hj-esq")); assert.strictEqual(await page.evaluate(() => VISTOS.size), 0); const a = await alt(), h = await hj();
  if (process.env.FOTO) { await page.evaluate(() => { const x = document.getElementById("abre"); if (x) x.remove(); }); await page.screenshot({ path: `${process.env.FOTO}-${w}.png` }); }
  await page.waitForSelector("#latest .row.lt:not(.lt-esq)"); const b = await alt(), h2 = await hj(); assert.ok(Math.abs(a - b) <= 90, `lista ${a} -> ${b}`); assert.ok(h > h2 * .6 && h < h2 * 1.5, `hoje ${h} -> ${h2}`); await ctx.close();
});

test("servidor fora do ar: tenta 4 vezes, avisa em vez de mostrar memes antigos, e o botão carrega quando volta", opts, async () => {
  let fora = true; const ok = certo(20), { ctx, page, vezes } = await abrir((off) => (fora ? [503, { erro: "x" }] : ok(off)));
  await page.waitForSelector(".lt-falhou", { timeout: 15000 }); assert.strictEqual(vezes[0], 4); assert.match(await page.innerText("#latest"), /Não deu para carregar/); assert.strictEqual(await page.evaluate(() => VISTOS.size), 0);
  assert.match(await page.innerText("#hot"), /Não deu para carregar agora/); assert.match(await page.innerText("#today"), /Não deu para carregar os memes de hoje/); assert.ok(!/Nenhum meme do acervo caiu/.test(await page.innerText("#today"))); assert.match(await page.innerText(".ac-falhou"), /pode estar desatualizado/); assert.ok(await page.isVisible("#cur > *"));
  fora = false; await page.click("#latest .lt-falhou button"); await page.waitForFunction(() => /Servidor 0/.test(document.getElementById("latest").innerText)); await page.waitForSelector("#hot .sd-i"); assert.strictEqual(await page.$(".ac-falhou"), null); await ctx.close();
});

test("sem a API (site aberto como arquivos): continua usando o data.js", opts, async () => {
  const { ctx, page, vezes } = await abrir(() => [404, {}]); await page.waitForSelector("#latest .row.lt:not(.lt-esq)"); assert.strictEqual(vezes[0], 1); await ctx.close();
});

// caso real de 28/12/2026: no celular, "Hoje na história" passou 5 segundos com memes do data.js e "Nenhum meme caiu em 28 de dezembro"
test("servidor MUITO lento: em nenhuma página aparece meme do data.js enquanto o acervo não chega", opts, async () => {
  const ctxVm = require("node:vm").createContext({}); require("node:vm").runInContext(fs.readFileSync(path.join(RAIZ, "data.js"), "utf8") + ";this.M=MEMES", ctxVm); const velhos = ctxVm.M.map((m) => m.t).filter((t) => t.length > 7);
  const novos = ctxVm.M.map((m, i) => ({ ...meme(i), id: m.id, titulo: "Servidor " + i, ano: m.y, data: m.date || null, categoria: m.c }));
  for (const url of ["/", "/linha-do-tempo.html", "/?categoria=zoeira", "/?ver=todos", "/meme.html?id=" + ctxVm.M[0].id, "/memepedia.html"]) {
    const ctx = await nav.newContext({ viewport: { width: 390, height: 844 } }); let pedidos = 0, solta; const vem = new Promise((k) => { solta = k; });
    await ctx.addInitScript(() => localStorage.setItem("ns_convidado", "1")); await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
    await ctx.route("**/api/**", async (r) => { const u = new URL(r.request().url()); if (u.pathname !== "/api/memes") return r.fulfill({ status: 404, contentType: "application/json", body: "{}" }); pedidos++; await vem; const o = +u.searchParams.get("offset"); return r.fulfill({ contentType: "application/json", body: JSON.stringify({ total: novos.length, itens: novos.slice(o, o + 500) }) }).catch(() => {}); });
    const page = await ctx.newPage(); await page.goto(base + url); await page.waitForFunction(() => typeof ACERVO_ESTADO !== "undefined"); await page.waitForTimeout(3600); // o limite de antes era 3 s
    const vistos = () => page.evaluate((T) => { const S = new Set(T), L = [], w = document.createTreeWalker(document.body, 4); let n; while ((n = w.nextNode())) if (S.has(n.data.trim()) && n.parentElement.checkVisibility({ visibilityProperty: true })) L.push(n.data.trim()); return L.concat(/Nenhum meme do acervo caiu/.test(document.body.innerText) ? ["nota falsa"] : []); }, velhos);
    assert.deepStrictEqual(await vistos(), [], url); assert.strictEqual(pedidos, 3, "as partes saem juntas, sem esperar a primeira: " + url);
    solta(); await page.waitForFunction(() => !document.documentElement.classList.contains("acervo-vindo") && /Servidor \d+/.test(document.body.innerText)); assert.deepStrictEqual((await vistos()).filter((t) => t !== "nota falsa"), [], url + ", depois"); await ctx.close();
  }
});

test("o tema é escolhido antes de a página aparecer: a Cloudflare não pode adiar esse script", opts, () => {
  for (const f of fs.readdirSync(RAIZ).filter((x) => x.endsWith(".html"))) { const s = fs.readFileSync(path.join(RAIZ, f), "utf8"), i = s.indexOf('localStorage.getItem("ns_theme")'); if (i > 0) assert.match(s.slice(s.lastIndexOf("<script", i), i), /data-cfasync="false"/, f); }
});
