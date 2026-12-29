// Personalidades e programas: página única na Memepédia, busca, "Enviar meme" já com a pessoa escolhida e o cadastro no painel.
// API mockada. Roda com arquivo explícito: node --test tests/front-personalidades.test.js (sem Playwright os testes são pulados)
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
let chromium = null;
try { ({ chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright")); } catch { /* sem playwright */ }
const RAIZ = path.join(__dirname, "..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json" };
// igual ao nginx: /meme/<id> serve o meme.html
const servidor = () => new Promise((ok) => {
  const s = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p === "/") p = "/index.html";
    if (/^\/meme\/[A-Za-z0-9_-]{1,100}\/?$/.test(p)) p = "/meme.html";
    const arq = path.join(RAIZ, p);
    if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": MIME[path.extname(arq)] || "application/octet-stream" });
    fs.createReadStream(arq).pipe(res);
  }).listen(0, "127.0.0.1", () => ok(s));
});
const opts = { skip: chromium ? false : "playwright não instalado", timeout: 120000 };
let srv, browser, base;
test.before(async () => { if (!chromium) return; srv = await servidor(); base = `http://127.0.0.1:${srv.address().port}`; browser = await chromium.launch(); });
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });

const GATO = { fur: 1, pat: 0, eye: 2, acc: 3, clo: 0, bg: 4 };
const MEMES = new Function(fs.readFileSync(path.join(RAIZ, "data.js"), "utf8") + ";return MEMES")();
const [A, B, ...RESTO] = MEMES.filter((m) => m.y > 2003).slice(0, 12).map((m) => m.id);
const P = (id, nome, tipo, memes, o = {}) => ({ id, nome, tipo, termos: [nome.toLowerCase()], excluir: [], descricao: null, foto: null, foto_credito_por: null, foto_credito_url: null, memes, ...o });
const PERS = { itens: [P("fulana", "Fulana", "pessoa", [A, B, ...RESTO], { foto: "avatar-ns.png", redes: [{ rede: "kick", url: "https://kick.com/fulana" }, { rede: "youtube", url: "https://www.youtube.com/@fulana" }, { rede: "twitch", url: "javascript:alert(1)" }] }), P("tevele", "Tevelê", "programa", [B], { redes: [{ rede: "kick", url: "https://kick.com/tevele" }] }), P("vazia", "Vazia", "pessoa", [], { faleceu_em: "2009-12-09" }), P("tufao", "Tufão", "personagem", [], { faleceu_em: "2009-12-09", redes: [{ rede: "kick", url: "https://kick.com/tufao" }] })],
  verbetes: Object.fromEntries([A, B, ...RESTO].map((m) => [m, "fulana"])) };
async function abrir(url, { largura = 1280, tema = "light", papel = "usuario" } = {}) {
  const ctx = await browser.newContext({ viewport: { width: largura, height: 850 }, serviceWorkers: "block", colorScheme: tema });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  const log = [], est = { itens: PERS.itens.map((p) => ({ ...p, memes: p.memes.length })) };
  await ctx.route("**/api/**", (route) => {
    const q = route.request(), p = new URL(q.url()).pathname, m = q.method(), j = (s, o) => route.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) });
    let c = null; try { c = q.postDataJSON(); } catch { /* sem corpo */ }
    if (m !== "GET") log.push({ m, p, c });
    if (p === "/api/personalidades") return j(200, PERS);
    if (p === "/api/personalidades/textos") return j(200, { fulana: { hoje: { texto: "Segue **famosa**.", fonte: null, autor: "Bia" } } });
    if (p === "/api/personalidades/texto") return j(201, { ok: true, publicado: false });
    if (p === "/api/memepedia") return j(200, { [A]: { porque: { texto: "História antiga do verbete.", fonte: null, autor: "Caio" } } });
    if (p === "/api/eu") return j(200, { usuario: { id: 1, apelido: "Ana", avatar_gato: GATO, cadastro_completo: true }, papel, patente: { id: "banda_larga", nome: "Banda larga", cor: "#2fbf5b", xp_minimo: 150 }, moedas: 1, xp: 200, csrf: "t" });
    if (p === "/api/carteira") return j(200, { usuario: { id: 1, apelido: "Ana" }, patente: { id: "banda_larga", nome: "Banda larga", cor: "#2fbf5b", xp_minimo: 150 }, moedas: 1, xp: 200, pacotes: [] });
    if (p === "/api/categorias") return j(200, { itens: [{ nome: "TV" }, { nome: "Zoeira" }] });
    if (p === "/api/envios/conferir") return j(200, { semelhantes: [], maior_pct: 0, na_fila: false });
    if (p === "/api/envios" && m === "POST") return j(201, { ok: true, envio: { id: 1 } });
    if (p === "/api/mod/personalidades/textos") return j(200, { itens: [{ id: "7", personalidade_id: "fulana", nome: "Fulana", tipo: "pessoa", campo: "origem", texto: "Texto novo da Fulana", fonte: null, autor: "Bia", criado_em: "2026-12-20T10:00:00Z", atual: null }] });
    if (p === "/api/admin/personalidades" && m === "GET") return j(200, est);
    if (p === "/api/admin/personalidades/fulana" && m === "GET") return j(200, { ...PERS.itens[0], memes: [{ id: A, titulo: "Meme A", ano: 2005, como: "titulo" }], fora: [], sugestoes: [{ id: B, titulo: "Meme B", ano: 2006 }], textos: { hoje: { texto: "Segue **famosa**.", fonte: "https://a.com/x", autor: "Bia" } } });
    if (p.startsWith("/api/admin/personalidades") || p.startsWith("/api/mod/personalidades")) return j(200, { ok: true });
    return j(404, {});
  });
  await ctx.addInitScript((t) => { try { localStorage.setItem("ns_convidado", "1"); localStorage.setItem("ns_theme", t); } catch (e) {} }, tema);
  const page = await ctx.newPage(); const erros = [];
  page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + url);
  return { ctx, page, erros, log };
}

test("Memepédia: a página da pessoa junta os memes; o verbete antigo de cada um leva para ela, sem a história de cada meme", opts, async () => {
  const { ctx, page, erros, log } = await abrir("/memepedia.html#" + A);
  await page.waitForSelector(".wk-pbox");
  assert.strictEqual(new URL(page.url()).hash, "#fulana");
  assert.match(await page.textContent(".wk-veio"), /mora na página de Fulana/);
  assert.doesNotMatch(await page.textContent("#wm"), /A história de cada meme|História antiga do verbete/, "a página mostra só os textos da pessoa, não os dos memes dela");
  assert.match(await page.innerHTML("#s-hoje .wk-txt"), /<strong>famosa<\/strong>/);
  assert.strictEqual(await page.getAttribute(".wk-foto img", "src"), "/avatar-ns.png");
  assert.strictEqual(await page.locator("#s-memes .wk-mm").count(), 6, "só os 6 mais vistos");
  assert.deepStrictEqual(await page.$$eval(".wk-redes a", (l) => l.map((a) => [a.href, a.getAttribute("aria-label"), a.target, a.rel])), [["https://kick.com/fulana", "Kick de Fulana (abre em outra aba)", "_blank", "noopener nofollow"], ["https://www.youtube.com/@fulana", "YouTube de Fulana (abre em outra aba)", "_blank", "noopener nofollow"]]);
  assert.ok(!(await page.textContent("#wm")).includes("Memes da mesma época"));
  await page.click("#s-memes [data-todos]");
  assert.strictEqual(await page.locator("#pmPop.open .wk-mm").count(), 12);
  await page.click("#pmPop .wk-mm >> nth=0");
  await page.waitForSelector(".vw");
  assert.strictEqual(await page.locator("#pmPop.open").count(), 0);
  assert.strictEqual(await page.evaluate((a) => L.some((m) => m.id === a), A), false, "fora da lista de verbetes");
  // escrever uma seção vai para a moderação
  await page.reload(); await page.waitForSelector(".sg-acct", { state: "attached" }); await page.waitForSelector(".wk-pbox");
  await page.click("#s-origem .ed"); await page.fill("#ta-origem", "Quem é a Fulana, afinal."); await page.click("#f-origem [type=submit]");
  await page.waitForFunction(() => /moderador vai revisar/.test(document.getElementById("toast")?.textContent || ""));
  assert.deepStrictEqual(log.find((l) => l.p === "/api/personalidades/texto").c, { id: "fulana", campo: "origem", texto: "Quem é a Fulana, afinal.", fonte: "" });
  assert.deepStrictEqual(erros, []);
  // conquista de visitar personalidades
  await page.evaluate(() => { window.EV = []; Conquistas.evento = (t, r) => EV.push(t + ":" + r); location.hash = "#tevele"; });
  await page.waitForFunction(() => EV.includes("pessoa:tevele"));
  await ctx.close();
});

test("Memepédia: pessoas e programas na lista e na página inicial; cabe no celular, claro e escuro", opts, async () => {
  for (const tema of ["light", "dark"]) {
    const { ctx, page, erros } = await abrir("/memepedia.html", { largura: 360, tema });
    await page.waitForSelector(".wk-pc");
    assert.deepStrictEqual(await page.$$eval(".wk-pc b", (l) => l.map((x) => x.textContent)), ["Fulana", "Tevelê"], "quem não tem meme não aparece");
    for (const h of ["programas", "tevele", "fulana"]) {
      await page.evaluate((x) => { location.hash = x; }, h); await page.waitForTimeout(150);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), h);
    }
    assert.deepStrictEqual(erros, []);
    await ctx.close();
  }
});

test("busca: foto da pessoa, grupo Programa separado e botão para a Memepédia", opts, async () => {
  const { ctx, page, erros } = await abrir("/index.html");
  await page.waitForFunction(() => Pers.itens.length);
  await page.evaluate(() => pintarSugestoes("fulana"));
  assert.ok(await page.locator('#qSug [aria-label="Pessoas"] .ps-av img').count());
  await page.evaluate(() => pintarSugestoes("tevele"));
  assert.match(await page.textContent('#qSug [aria-label="Programa"]'), /Tevelê.*Programa · 1 meme/s);
  assert.strictEqual(await page.locator('#qSug [aria-label="Pessoas"]').count(), 0);
  await Promise.all([page.waitForURL(/\?pessoa=/), page.evaluate(() => escolher(0))]); // abre a página da lista
  assert.strictEqual(await page.getAttribute("#pessoaCard .bz-memep", "href"), "memepedia.html#tevele");
  assert.match(await page.textContent("#pessoaCard .bz-acts"), /Ver na Memepédia.*Ver todos os memes/s);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("Enviar meme pela página: a pessoa já vem escolhida; TV pede o programa e aceita um novo; aviso de só brasileiros", opts, async () => {
  const { ctx, page, erros, log } = await abrir("/index.html#send/fulana");
  await page.waitForSelector("#envF .env-de");
  assert.match(await page.textContent(".env-br"), /Só serão aceitos memes brasileiros/);
  assert.match(await page.textContent("#sPe .ps-esc"), /Fulana/);
  assert.strictEqual(await page.isVisible("#sPr"), false, "programa só com a categoria TV");
  await page.click("#sC >> text=TV");
  await page.click("#sPr input");
  assert.match(await page.textContent("#sPr .ps-lista"), /Tevelê/);
  await page.press("#sPr input", "ArrowDown"); await page.press("#sPr input", "Enter");
  await page.fill("#sPr input", "Outro Programa"); await page.press("#sPr input", "Enter");
  assert.match(await page.textContent("#sPr .ps-esc"), /Tevelê.*Outro Programa \(novo\)/s);
  await page.fill("#sU", "https://youtu.be/ZZZZZZZZZZ1"); await page.fill("#sN", "Coisa bem diferente xyz"); await page.selectOption("#sY", "2012");
  await page.click("#sGo");
  await page.waitForFunction(() => !document.getElementById("modal").classList.contains("open"));
  const { c } = log.find((l) => l.p === "/api/envios");
  assert.deepStrictEqual([c.personalidades, c.programa_novo], [["fulana", "tevele"], "Outro Programa"]);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("Memepédia: \"Enviar meme de\" abre o envio por cima da própria página, com a pessoa já escolhida; fechar volta para ela", opts, async () => {
  for (const largura of [1280, 360]) {
    const { ctx, page, erros, log } = await abrir("/memepedia.html#fulana", { largura }); await page.waitForSelector(".wk-pbox"); await page.waitForFunction(() => SESSAO && SESSAO.usuario);
    await page.click(".wk-env"); await page.waitForSelector(".env-pop.ok");
    assert.match(page.url(), /memepedia\.html#fulana$/, "não saiu da página");
    const f = page.frameLocator(".env-pop iframe"); await f.locator("#envF").waitFor(); assert.match(await f.locator("#sPe .ps-esc").textContent(), /Fulana/);
    await f.locator("#envF button:text-is('Cancelar')").click(); await page.waitForFunction(() => !document.querySelector(".env-pop")); assert.ok(await page.isVisible(".wk-pbox"));
    await page.click(".wk-env"); await f.locator("#sU").fill("https://youtu.be/ZZZZZZZZZZ1"); await f.locator("#sN").fill("Coisa bem diferente xyz"); await f.locator("#sY").selectOption("2012"); await f.locator("#sGo").click();
    await page.waitForFunction(() => !document.querySelector(".env-pop")); assert.match(await page.textContent("body"), /Envio recebido/);
    assert.deepStrictEqual(log.find((l) => l.p === "/api/envios").c.personalidades, ["fulana"]); assert.deepStrictEqual(erros, []); await ctx.close();
  }
});

test("Memepédia: programa mostra as redes; pessoa falecida mostra \"Em memória\" com a data; personagem não mostra nada disso", opts, async () => {
  for (const [id, redes, mem] of [["tevele", ["https://kick.com/tevele"], null], ["vazia", [], "Em memóriaFaleceu em 9 de dezembro de 2009"], ["fulana", ["https://kick.com/fulana", "https://www.youtube.com/@fulana"], null], ["tufao", [], null]]) {
    const { ctx, page, erros } = await abrir("/memepedia.html#" + id); await page.waitForSelector(".wk-pbox");
    assert.deepStrictEqual(await page.$$eval(".wk-redes a", (l) => l.map((a) => a.href)), redes, id);
    assert.strictEqual(await page.locator(".wk-mem").count() ? await page.textContent(".wk-mem") : null, mem, id); assert.deepStrictEqual(erros, []); await ctx.close();
  }
});

test("painel: redes sociais da pessoa: cola o link, escolhe a rede, avisa link trocado, muda a ordem e tira; programa também tem, personagem não", opts, async () => {
  const { ctx, page, erros, log } = await abrir("/seppzone/index.html#personalidades", { papel: "admin" });
  await page.fill(".filtros input[type=search]", "tevele"); await page.click(".ps-item button:text-is('Cadastro')");
  const DATA = "dialog input[type=date]", ve = async () => [await page.isVisible("dialog .rd"), await page.isVisible(DATA)];
  assert.deepStrictEqual(await ve(), [true, false], "programa tem redes e não tem data de falecimento");
  await page.selectOption("dialog select >> nth=0", "personagem"); assert.deepStrictEqual(await ve(), [false, false]);
  await page.selectOption("dialog select >> nth=0", "pessoa"); assert.deepStrictEqual(await ve(), [true, true]);
  await page.click("dialog footer .b >> nth=0");
  await page.fill(".filtros input[type=search]", "fulana"); await page.click(".ps-item button:text-is('Cadastro')");
  const L = "dialog .rd-lista li"; assert.strictEqual(await page.locator(L).count(), 3);
  await page.click(L + " >> nth=2 >> [aria-label=Tirar]");
  await page.fill("dialog .rd-mais input", "https://www.instagram.com/fulana"); await page.press("dialog .rd-mais input", "Enter");
  assert.strictEqual(await page.inputValue(L + " >> nth=2 >> select"), "instagram");
  await page.click(L + " >> nth=2 >> [aria-label=Subir]");
  await page.click("dialog .rd-op:has-text('Twitch')"); await page.keyboard.type("https://x.com/fulana"); await page.keyboard.press("Tab");
  assert.match(await page.textContent(L + " >> nth=3 >> .erro"), /não é da rede escolhida \(Twitch\)/);
  await page.selectOption(L + " >> nth=3 >> select", "x"); assert.strictEqual(await page.textContent(L + " >> nth=3 >> .erro"), "");
  await page.click("dialog .rd-op:has-text('Kwai')"); // linha vazia não vai
  await page.fill("dialog .rd-mais input", "https://fulana.com.br/"); await page.click("dialog button[type=submit]");
  await page.waitForFunction(() => !document.querySelector("dialog[open]"));
  assert.deepStrictEqual(log.find((l) => l.m === "PATCH").c.redes.map((r) => r.rede + " " + r.url), ["kick https://kick.com/fulana", "instagram https://www.instagram.com/fulana", "youtube https://www.youtube.com/@fulana", "x https://x.com/fulana", "site https://fulana.com.br/"]);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("painel: encaixar na moldura a foto que já está na página: arrastar, tamanho, setas, automático; a página usa o encaixe", opts, async () => {
  for (const largura of [1280, 390]) {
    const { ctx, page, erros, log } = await abrir("/seppzone/index.html#personalidades", { papel: "admin", largura });
    await page.waitForSelector(".ps-item"); await page.fill(".filtros input[type=search]", "fulana"); await page.click(".ps-item button:text-is('Cadastro')");
    await page.waitForFunction(() => { const i = document.querySelector(".ec-mold img"); return i && i.naturalWidth && i.style.transform; });
    assert.match(await page.textContent(".ec"), /Encaixe automático/);
    await page.locator(".ec-mold").scrollIntoViewIfNeeded(); const b = await page.locator(".ec-mold").boundingBox();
    await page.mouse.move(b.x + 100, b.y + 100); await page.mouse.down(); await page.mouse.move(b.x + 120, b.y + 90, { steps: 4 }); await page.mouse.up();
    await page.focus(".ec-mold"); await page.keyboard.press("ArrowRight");
    await page.click("dialog button[type=submit]"); await page.waitForFunction(() => !document.querySelector("dialog[open]"));
    const c = log.find((l) => l.m === "PATCH").c; assert.deepStrictEqual(Object.keys(c), ["foto_ajuste"]); assert.ok(Math.abs(c.foto_ajuste.x - 12) < 0.6 && Math.abs(c.foto_ajuste.y + 5) < 0.6, JSON.stringify(c));
    await page.click(".ps-item button:text-is('Cadastro')"); await page.waitForFunction(() => { const i = document.querySelector("dialog[open] .ec-mold img"); return i && i.style.transform; });
    await page.click(".ec >> text=Mostrar inteira"); await page.focus(".ec input"); await page.keyboard.press("ArrowRight");
    assert.match(await page.textContent(".ec"), /escolhido por você/); await page.click(".ec >> text=Voltar ao automático");
    await page.click("dialog button[type=submit]"); await page.waitForFunction(() => !document.querySelector("dialog[open]")); assert.strictEqual(log.filter((l) => l.m === "PATCH").length, 1, "automático de novo: nada mudou");
    assert.deepStrictEqual(erros, []); await ctx.close();
  }
  const { ctx, page } = await abrir("/memepedia.html#fulana"); await page.waitForSelector(".wk-foto img");
  const st = await page.evaluate(() => [Pers.avatar({ nome: "A", tipo: "pessoa", foto: "a.png", foto_ajuste: { x: 5, y: -3, z: 2 } }), Pers.avatar({ nome: "A", tipo: "pessoa", foto: "a.png", foto_ajuste: { x: '"><b>', y: 0, z: 1 } }), Pers.avatar({ nome: "A", tipo: "pessoa", foto: "a.png" })]);
  assert.match(st[0], /translate\(5%,-3%\) scale\(2\)/); assert.doesNotMatch(st[1] + st[2], /transform|<b>/); await ctx.close();
});

test("logo de programa: moldura 16:9 em todo lugar; o que não é 16:9 ganha a imagem borrada atrás; pessoa continua redonda", opts, async () => {
  for (const largura of [1280, 390]) {
    const { ctx, page, erros } = await abrir("/memepedia.html#fulana", { largura }); await page.waitForSelector(".wk-foto img");
    const r = await page.evaluate(async () => {
      const png = (w, h) => { const c = Object.assign(document.createElement("canvas"), { width: w, height: h }); c.getContext("2d").fillRect(0, 0, w, h); return c.toDataURL(); };
      const poe = async (classe, foto, tipo, foto_ajuste) => {
        const d = document.createElement("div"); d.className = classe; d.style.width = "300px"; d.innerHTML = Pers.avatar({ nome: "A", tipo, foto: "x.png", foto_ajuste }).replaceAll("/x.png", foto).replaceAll('loading="lazy"', ""); document.body.append(d);
        await Promise.all([...d.querySelectorAll("img")].map((i) => i.decode())); await new Promise((ok) => requestAnimationFrame(() => setTimeout(ok, 50)));
        const a = d.firstChild, b = a.getBoundingClientRect(), bl = a.querySelector(".ps-bl"); const im = a.querySelector("img:not(.ps-bl)"), ib = [im.offsetWidth, im.offsetHeight], o = { p: +(b.width / b.height).toFixed(2), dentro: tipo !== "programa" || (Math.abs(ib[0] - b.width) < 1 && Math.abs(ib[1] - b.height) < 1), borrado: !!bl && getComputedStyle(bl).display !== "none" }; d.remove(); return o; };
      const o = {}; for (const c of ["solto", "wk-pc", "wk-pl", "wk-foto", "ps-ch", "ps-lista"]) o[c] = await poe(c, png(320, 180), "programa");
      return { o, quadrado: await poe("wk-pc", png(100, 100), "programa"), ajustado: await poe("wk-pc", png(320, 180), "programa", { x: 0, y: 0, z: 0.8 }), pessoa: await poe("wk-pc", png(320, 180), "pessoa") };
    });
    for (const [c, v] of Object.entries(r.o)) { assert.ok(Math.abs(v.p - 16 / 9) < 0.03, c + " " + v.p); assert.ok(v.dentro, c); assert.strictEqual(v.borrado, false, c + ": 16:9 não precisa do fundo"); }
    assert.ok(r.quadrado.dentro, "logo quadrado aparece inteiro"); assert.ok(r.quadrado.borrado && r.ajustado.borrado, "quadrado e encaixe menor mostram o fundo borrado"); assert.deepStrictEqual(r.pessoa, { p: 1, dentro: true, borrado: false });
    assert.deepStrictEqual(erros, []); await ctx.close();
  }
});

test("painel: cadastro (adicionar, memes, excluir) e revisão de textos; moderador só revisa", opts, async () => {
  const { ctx, page, erros, log } = await abrir("/seppzone/index.html#personalidades", { papel: "admin" });
  await page.waitForSelector(".ps-item");
  assert.strictEqual(await page.locator(".ps-item").count(), 4);
  await page.click(".filtros >> text=Adicionar");
  await page.fill("dialog input[type=text]", "Novo Programa"); await page.selectOption("dialog select", "programa"); await page.click("dialog button[type=submit]");
  await page.waitForFunction(() => !document.querySelector("dialog[open]"));
  const novo = log.find((l) => l.m === "POST" && l.p === "/api/admin/personalidades").c;
  assert.deepStrictEqual([novo.nome, novo.tipo, novo.termos, novo.foto], ["Novo Programa", "programa", ["Novo Programa"], null]);
  await page.fill(".filtros input[type=search]", "fulana");
  await page.click(".ps-item button:text-is('Memes')"); await page.click("dialog .ps-m button:text-is('Colocar')");
  await page.waitForFunction(() => /colocado na página/.test(document.querySelector(".avisos").textContent));
  assert.deepStrictEqual(log.find((l) => l.p.endsWith("/fulana/memes")).c, { meme_id: B, dentro: true });
  await page.click("dialog footer .b"); await page.waitForSelector(".ps-item");
  await page.click(".ps-item >> text=Excluir"); await page.click("dialog button[type=submit]");
  await page.waitForFunction(() => /saiu da lista/.test(document.querySelector(".avisos").textContent));
  assert.ok(log.some((l) => l.m === "DELETE" && l.p === "/api/admin/personalidades/fulana"));
  assert.deepStrictEqual(erros, []);
  await ctx.close();
  const m = await abrir("/seppzone/index.html#personalidades", { papel: "moderador" });
  await m.page.waitForSelector("text=Texto novo da Fulana");
  assert.strictEqual(await m.page.locator(".ps-grade, .filtros").count(), 0);
  await m.page.click("text=Publicar");
  await m.page.waitForFunction(() => /Texto publicado/.test(document.querySelector(".avisos").textContent));
  assert.deepStrictEqual(m.log.at(-1).c, { status: "aprovado" });
  await m.ctx.close();
});

test("painel: Editar verbete abre as quatro seções, publica só o que mudou e cabe no celular", opts, async () => {
  for (const w of [1280, 360]) {
    const { ctx, page, erros, log } = await abrir("/seppzone/index.html#personalidades", { papel: "admin", largura: w });
    await page.waitForSelector(".ps-item"); assert.match(await page.innerText("h1"), /Personalidades e programas/);
    await page.fill(".filtros input[type=search]", "fulana"); await page.click(".ps-item button:text-is('Editar verbete')"); await page.waitForSelector("dialog[open] textarea");
    assert.deepStrictEqual(await page.$$eval("dialog h3", (l) => l.map((x) => x.textContent)), ["Quem é", "Por que virou meme ambulante", "Onde está hoje", "Curiosidades"]);
    const tx = page.locator("dialog textarea"); assert.strictEqual(await tx.count(), 4); assert.strictEqual(await tx.nth(2).inputValue(), "Segue **famosa**."); assert.match(await page.innerText("dialog .corpo"), /texto de Bia/);
    assert.ok(await page.evaluate(() => { const c = document.querySelector("dialog .corpo"); return c.scrollWidth <= c.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth; }), "sem rolagem para o lado");
    if (process.env.FOTO) await page.screenshot({ path: `${process.env.FOTO}-${w}.png` });
    await tx.nth(0).fill("Fulana é uma lenda da TV."); await tx.nth(2).fill(""); await page.click("dialog button[type=submit]"); await page.waitForFunction(() => /Verbete publicado/.test(document.querySelector(".avisos").textContent));
    assert.deepStrictEqual(log.find((l) => l.p === "/api/admin/personalidades/fulana/textos").c, { campos: { origem: { texto: "Fulana é uma lenda da TV.", fonte: "" }, hoje: { texto: "", fonte: "https://a.com/x" } } });
    if (process.env.FOTO) await page.screenshot({ path: `${process.env.FOTO}-lista-${w}.png` });
    assert.deepStrictEqual(erros, []); await ctx.close();
  }
});

test("painel: logo de programa na moldura 16:9 do site, com ela mesma desfocada atrás (sem borda branca); pessoa continua redonda", opts, async () => {
  for (const largura of [1280, 360]) {
    const { ctx, page, erros } = await abrir("/seppzone/index.html#personalidades", { papel: "admin", largura });
    await ctx.route("**/api/admin/personalidades", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ itens: process.env.PES ? JSON.parse(process.env.PES) : [{ id: "tv", nome: "Programa", tipo: "programa", foto: "avatar-ns.png", memes: 2, termos: [] }, { id: "p", nome: "Pessoa", tipo: "pessoa", foto: "avatar-ns.png", memes: 2, termos: [] }] }) }));
    if (process.env.IMG) await ctx.route("**/midias/*", (r) => r.fulfill({ path: process.env.IMG + "/" + r.request().url().split("/").pop() }));
    await page.reload(); await page.waitForSelector(".ps-foto.prog .ps-bl"); const c = await page.$eval(".ps-foto.prog", (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.width / r.height * 100), getComputedStyle(e).backgroundColor, e.querySelectorAll("img").length]; });
    assert.ok(Math.abs(c[0] - 178) < 2); assert.notStrictEqual(c[1], "rgb(255, 255, 255)"); assert.strictEqual(c[2], 2); assert.strictEqual(await page.locator(".ps-foto:not(.prog) .ps-bl").count(), 0);
    if (process.env.FOTO) { await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; }); await page.waitForTimeout(500); await page.locator(".ps-foto.prog").first().scrollIntoViewIfNeeded(); await page.screenshot({ path: process.env.FOTO + largura + ".png" }); }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); assert.deepStrictEqual(erros, []); await ctx.close();
  }
});
