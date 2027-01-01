// Bafo no álbum expandido (album-bafo.js), com a API falsa: refaz a partida com o mesmo bafo-regras.js do servidor.
// Roda com arquivo explícito: node --test tests/front-bafo.test.js (precisa do Playwright; sem ele os testes são pulados)
const test = require("node:test"), assert = require("node:assert"), http = require("node:http"), fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
require("../bafo-regras.js"); const R = globalThis.BafoRegras;
let chromium = null, devices = {};
for (const m of [process.env.PLAYWRIGHT_MODULE, "playwright"]) { if (!m) continue; try { ({ chromium, devices } = require(m)); break; } catch { /* tenta o próximo */ } }
const RAIZ = path.join(__dirname, ".."), MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".json": "application/json" };
const opts = { skip: chromium ? false : "playwright não instalado" };
const ctxData = vm.createContext({}); vm.runInContext(fs.readFileSync(path.join(RAIZ, "data.js"), "utf8") + ";this.C=COLLECTIONS", ctxData);
const TODAS = ctxData.C.flatMap((c) => c.cards.map((x, i) => ({ id: x.id || `${c.id}-${i}`, r: x.r }))), de = (r, a, b) => TODAS.filter((x) => x.r === r).slice(a, b).map((x) => x.id), rar = Object.fromEntries(TODAS.map((x) => [x.id, x.r]));
// eu: 3 Raros, 4 Comuns e 2 Lendários repetidos; a bia casou 1 Raro e 2 Comuns que eu não tenho
const MEUS = [...de("Raro", 0, 3), ...de("Comum", 0, 4), ...de("Lendário", 0, 2)], DELA = [...de("Raro", 5, 6), ...de("Comum", 8, 10)], GATO = { fur: 3, pat: 0, eye: 1, acc: 11, clo: 5, bg: 1 };
const cartas = (ids) => ids.map((id) => ({ id, r: rar[id] }));
/** batidas a d meias zonas do meio do dourado (9 = solta cedo) */
function batidas(monte, seed, n, d) { let resto = [...monte]; const L = []; for (let i = 0; i < n && resto.length; i++) { const a = R.alvo(resto, seed, i), x = d[i] ?? d.at(-1), pc = x === 9 ? 5 : +(a.meio + x * a.zona / 2).toFixed(2), v = R.viram(resto, R.nivel(pc, a)); L.push(pc); resto = resto.filter((k) => !v.includes(k)); } return L; }

let srv, base, browser;
test.before(async () => { if (!chromium) return;
  srv = await new Promise((ok) => { const s = http.createServer((q, r) => { const f = path.join(RAIZ, decodeURIComponent(new URL(q.url, "http://x").pathname)); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); }).listen(0, "127.0.0.1", () => ok(s)); });
  base = `http://127.0.0.1:${srv.address().port}`; browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); });
test.after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });

async function abrir({ o = {}, url = "/album.html?bafo", tela = { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true } } = {}) {
  const seed = 90210, st = { qtd: Object.fromEntries(MEUS.map((id) => [id, 2])), res: {}, log: [], cai: 0, dela: [2.4, .3, 9], hoje: 0, chamados: [{ id: 1, quem: "bia", gato: GATO, cartas: DELA, raridades: DELA.map((i) => rar[i]), horas: 31 }], mesas: [], meus: [], resultados: [], no_meio: null, conta_apta: { apta: true, motivos: [] }, placares: {}, ...o };
  const J = {}; // partida em andamento
  const ctx = await browser.newContext(tela), PAT = { id: "banda_larga", nome: "Banda larga", xp_minimo: 150, cor: "#2fbf5b" }, json = (r, s, b) => r.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(b) });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", async (route) => { const q = route.request(), p = new URL(q.url()).pathname, m = q.method(), b = m === "GET" ? null : JSON.parse(q.postData() || "{}");
    if (st.segura && st.segura.includes(p)) return; // pedido que não volta nunca
    (st.tudo = st.tudo || []).push(p);
    if (/^\/api\/bafo/.test(p)) { if (st.cai > 0) { st.cai--; return route.abort("internetdisconnected"); } st.log.push([m + " " + p, b]); }
    if (p === "/api/eu") return json(route, 200, { usuario: { id: 1, apelido: "teste", avatar_gato: { fur: 11, pat: 0, eye: 0, acc: 0, clo: 0, bg: 1 }, perfil_layout: "orkut", cadastro_completo: true, novidades_desligadas: true }, patente: PAT, proxima_patente: null, moedas: 50, xp: 200, csrf: "tok" });
    if (p === "/api/carteira") return json(route, 200, { usuario: { id: 1, apelido: "teste" }, moedas: 50, xp: 200, patente: PAT, proxima_patente: null, pacotes: [], cartas: { distintas: 9, total_no_album: 109, quantidade_total: 18, repetidas: 9 } });
    if (p === "/api/visita") return json(route, 200, { dia: "2026-12-31", primeira_visita_do_dia: false, xp_ganho: 0, pacotes_ganhos: [] });
    if (p === "/api/album") return json(route, 200, { colecoes: ctxData.C.map((c) => ({ id: c.id, nome: c.n, total: c.cards.length, tenho: 0, completa: false, cartas: c.cards.map((x, i) => { const id = x.id || `${c.id}-${i}`; return { id, numero: i + 1, quantidade: st.qtd[id] || 0, reservada: st.res[id] || 0 }; }) })), total: TODAS.length, tenho: 9, colecoes_completas: 0 });
    if (p === "/api/trocas/limites") return json(route, 200, { ativa: true, trocas: { feitas_hoje: 0, max_por_dia: 3 }, ofertas_abertas: { usadas: 0, max: 5 }, conta_apta: { apta: true, motivos: [] }, reservadas: {}, moedas_hoje: { total: 0 }, sequencia: { dias: 1 } });
    if (p === "/api/trocas") return json(route, 200, { vista: "mural", itens: [] });
    if (p === "/api/bafo" && m === "GET") return st.fora ? json(route, 503, { erro: "fora" }) : json(route, 200, { ativo: true, max: 3, validade_horas: 48, par: { por_dia: 2, por_semana: 5 }, raridades_bloqueadas: ["Mítico"], hoje: st.hoje, conta_apta: st.conta_apta, chamados: st.chamados, mesas: st.mesas, meus: st.meus, resultados: st.resultados, no_meio: st.no_meio });
    if (p === "/api/bafo") { if (st.erroCriar) return json(route, 409, st.erroCriar); Object.assign(J, { eu: b.cartas, minha: [], solo: true, para: b.para }); b.cartas.forEach((i) => st.res[i] = 1); return json(route, 201, { id: 9, semente: seed }); }
    let x = /^\/api\/bafo\/(\d+)$/.exec(p); if (x) return st.placares[x[1]] ? json(route, 200, st.placares[x[1]]) : json(route, 404, { erro: "bafo não encontrado", codigo: "bafo_inexistente" });
    x = /^\/api\/bafo\/(\d+)\/(\w+)$/.exec(p); if (!x) return json(route, 404, {});
    const resultado = () => { const mt = R.monte(cartas(J.eu), cartas(DELA), seed, true), a = R.jogar(mt, seed, J.minha), z = R.jogar(mt, seed, J.dele), v = R.venceu(a, z); st.chamados = []; st.hoje = 1; st.res = {}; if (v > 0) a.viradas.filter((k) => k.dono === "ele").forEach((k) => st.qtd[k.id] = (st.qtd[k.id] || 0) + 1); if (v < 0) z.viradas.filter((k) => k.dono === "eu").forEach((k) => st.qtd[k.id]--); return { id: 1, semente: seed, segundo: true, minhas: cartas(J.eu), dele: cartas(DELA), jogada: J.minha, jogada_dele: J.dele, quem: "bia", gato: GATO, venci: v }; };
    if (x[2] === "encarar") { const sobra = [...b.cartas], eu = DELA.map((d) => sobra.splice(sobra.findIndex((i) => rar[i] === rar[d]), 1)[0]), mt = R.monte(cartas(eu), cartas(DELA), seed, true); Object.assign(J, { eu, minha: [], solo: false, dele: batidas(mt, seed, 3, st.dela) }); return json(route, 200, { id: 1, semente: seed, minhas: cartas(eu), dele: cartas(DELA) }); }
    if (x[2] === "vez") return json(route, 200, { ok: true, n: b.n }); // o giz da batida n saiu (a hora fica no servidor)
    if (x[2] === "recusar") { st.chamados = []; return json(route, 200, { ok: true }); }
    if (x[2] === "desistir") while (J.minha.length < 3) J.minha.push(100); else if (b.n === J.minha.length) J.minha.push(b.pc);
    const mt = R.monte(cartas(J.eu), J.solo ? J.eu.map((i) => ({ r: rar[i] })) : cartas(DELA), seed, !J.solo), fim = J.minha.length >= J.eu.length || R.jogar(mt, seed, J.minha).viradas.length === mt.length;
    if (J.solo) return json(route, 200, fim ? { fim, pontos: R.jogar(mt, seed, J.minha).pontos } : { fim });
    return json(route, 200, fim ? { fim, dele: J.dele, resultado: resultado() } : { fim, dele: J.dele.slice(0, J.minha.length) }); });
  const p = await ctx.newPage(), er = []; p.on("pageerror", (e) => er.push(e.message)); await p.goto(base + url);
  await p.waitForFunction(() => window.mesaBafo && !document.getElementById("mesa").hidden, null, { timeout: 15000 });
  const minhaVez = () => p.waitForFunction(() => !mesaBafo.J || mesaBafo.J.fase === "fim" || (mesaBafo.J.fase === "pronto" && !mesaBafo.J.gravada), null, { timeout: 20000 });
  // segura de verdade no botão e solta a d meias zonas do meio (9 = solta cedo)
  const bate = async (d) => { await minhaVez(); if (await p.evaluate(() => !mesaBafo.J || mesaBafo.J.fase === "fim")) return false; await p.evaluate((d) => { const J = mesaBafo.J, a = BafoRegras.alvo(J.f.filter((f) => !f.virou), J.seed, J.n); window.__al = d === 9 ? 5 : a.meio + d * a.zona / 2; J.t0 = 0; mesaBafo._.segurar(); }, d); await p.waitForFunction(() => mesaBafo.J.pc >= Math.max(0, __al - 9), null, { polling: 8 }); await p.evaluate(() => { mesaBafo.J.pc = __al; mesaBafo._.soltar(); }); await p.waitForFunction(() => !mesaBafo.J || mesaBafo.J.fase !== "cai", null, { timeout: 9000 }); return true; };
  const vai = async (s = "#boVai") => { await p.click(s); await p.waitForFunction(() => mesaBafo.J, null, { timeout: 9000 }); await minhaVez(); };
  return { p, ctx, er, st, J, bate, minhaVez, vai, tx: (s) => p.locator(s).first().innerText(), pedidos: (k) => st.log.filter(([x]) => x.endsWith(k)).map(([, b]) => b), cabe: () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), fecha: async () => { assert.deepStrictEqual(er, []); await ctx.close(); } };
}

test("abre sem fila: o Bafo aparece antes de a visita e a carteira responderem, com um pedido só da lista e do álbum", opts, async () => {
  const t = await abrir({ o: { segura: ["/api/visita", "/api/carteira"] } }), { p } = t; await p.waitForSelector("[data-m]"); assert.strictEqual(await p.evaluate(() => ECO.pronto), false); assert.strictEqual(await p.evaluate(() => document.documentElement.classList.contains("abre-bafo")), false);
  for (const u of ["/api/bafo", "/api/album"]) assert.strictEqual(t.st.tudo.filter((x) => x === u).length, 1, u); await p.click("[data-sim]"); await p.waitForSelector(".bo-luz .bo-op:not(.fora)"); await t.fecha();
});
test("encarar: as que servem acesas, as outras apagadas; uma batida de cada; placar do servidor e figurinhas na bandeja", opts, async () => {
  const t = await abrir(), { p } = t; await p.waitForSelector("[data-sim]"); assert.match(await t.tx(".bo-ch.viva"), /bia te chamou!/); await p.click("[data-sim]");
  // acesas: 3 Raros + 4 Comuns; apagadas: os 2 Lendários, que explicam por que não servem
  assert.deepStrictEqual(await p.evaluate(() => [document.querySelectorAll(".bo-luz .bo-op:not(.fora)").length, document.querySelectorAll(".bo-luz .fora").length, document.querySelectorAll(".bo-luz .on").length]), [7, 2, 3]);
  const op = (s) => p.locator(s).first().evaluate((e) => Number(getComputedStyle(e).opacity)); assert.ok(await op(".bo-luz .fora") < .5 && await op(".bo-luz .bo-op:not(.fora)") === 1);
  await p.locator(".bo-luz .fora").first().click({ force: true }); assert.match(await t.tx(".bo-dica"), /Essa não serve: é Lendário\. Aqui vale 1 Raro, 2 Comum/); assert.strictEqual(await p.locator(".bo-luz .on").count(), 3); assert.ok(await t.cabe());
  await t.vai(); assert.strictEqual(await p.locator(".bo-mesa").count(), 2);
  // antes da minha batida a tela não sabe nada do outro; depois de cada uma, só mais uma dele
  assert.deepStrictEqual(await p.evaluate(() => [mesaBafo.J.outro.gravada.length, mesaBafo.J.outro.n]), [0, 0]); await t.bate(0); await p.waitForFunction(() => mesaBafo.J.quemJoga === "ele"); assert.strictEqual(await p.evaluate(() => mesaBafo.J.gravada.length), 1); assert.strictEqual(await p.locator(".bo-bt").getAttribute("aria-disabled"), "true"); assert.ok(!/\d+ pontos/.test(await t.tx(".bo-pe")));
  await t.minhaVez(); assert.match(await t.tx(".bo-msg"), /bia.*Sua vez!/); assert.ok(await t.cabe()); while (await t.bate(.1));
  await p.waitForSelector(".bo-fimj.fim", { timeout: 20000 }); assert.match(await t.tx(".bo-x"), /Você\s+ganhou!/); const ganhei = t.st.qtd, novas = DELA.filter((i) => ganhei[i]); assert.ok(novas.length); assert.match(await t.tx(".bo-res"), new RegExp(`${novas.length} de 3`));
  assert.deepStrictEqual(t.pedidos("/bater").map((b) => b.n), t.J.minha.map((_, i) => i)); assert.ok(await t.cabe());
  // tempo real: cada batida pediu a vez antes, na ordem (vez 0, bater 0, vez 1, bater 1...)
  assert.deepStrictEqual(t.st.log.filter(([k]) => /\/(vez|bater)$/.test(k)).map(([k, b]) => k.split("/").pop() + b.n), t.J.minha.flatMap((_, i) => ["vez" + i, "bater" + i]));
  // ver de novo: os dois lados se repetem sem pedir nada ao servidor
  const n = t.st.log.length; await p.click("[data-k=ver]"); await p.waitForFunction(() => mesaBafo.J && mesaBafo.J.minha && mesaBafo.J.fase === "bate"); assert.strictEqual(await p.locator(".bo-bt").count(), 0); await p.click(".bo-sair"); await p.waitForSelector(".bo-fimj.fim"); assert.ok(t.st.log.slice(n).every(([k]) => k.startsWith("GET")));
  await p.click("[data-k=album]"); await p.waitForSelector("#mesaBand .mz-nova"); assert.strictEqual(await p.locator("#mesaBand .mz-nova").count(), novas.length); await t.fecha();
});

test("chamar: joga sozinho, cada batida vai na hora, os pontos são só meus e as casadas ficam reservadas", opts, async () => {
  const t = await abrir({ o: { chamados: [] }, tela: { viewport: { width: 1280, height: 800 } } }), { p } = t; await p.click("[data-m]"); assert.strictEqual(await p.locator("#boVai").isDisabled(), true); for (const i of [0, 2, 5]) await p.locator("[data-c]").nth(i).click(); await p.fill("#boNome", "bia");
  await t.vai(); assert.strictEqual(await p.locator(".bo-mesa").count(), 1); while (await t.bate(.5)); await p.waitForSelector(".bo-res.so"); assert.match(await t.tx(".bo-res"), /Jogada gravada!.*bia recebeu o aviso/s); assert.match(await t.tx(".bo-seu"), /Só você vê: \d+ pontos/);
  assert.strictEqual(t.pedidos("/api/bafo").find(Boolean).para, "bia"); assert.deepStrictEqual(t.pedidos("/bater").map((b) => b.n), t.J.minha.map((_, i) => i)); await p.click(".bo-res button");
  await p.waitForFunction(() => CARDS.filter((c) => disponivel(c) > 0).length === 6); assert.strictEqual(await p.evaluate(() => document.getElementById("mesaBafo").hidden), true); await t.fecha();
});

test("internet cai no meio: a mesma batida é mandada de novo e a partida segue; sair no meio pede confirmação", opts, async () => {
  const t = await abrir({ o: { dela: [9] } }), { p } = t; await p.click("[data-sim]"); await t.vai(); t.st.cai = 4; await t.bate(.2); await p.waitForFunction(() => /internet/.test(document.querySelector(".bo-msg").innerText), null, { timeout: 5000 }); await p.waitForFunction(() => mesaBafo.J.quemJoga === "ele", null, { timeout: 15000 }); assert.deepStrictEqual(t.pedidos("/bater").map((b) => b.n), [0]);
  await t.minhaVez(); await p.click(".bo-sair"); assert.match(await t.tx(".bo-certeza"), /contam como erradas/); await p.click(".bo-certeza .pri"); assert.strictEqual(await p.locator(".bo-certeza").count(), 0); await p.keyboard.press("Escape"); await p.click(".bo-certeza .no"); await p.waitForSelector(".bo-fimj.fim", { timeout: 15000 }); assert.strictEqual(t.pedidos("/desistir").length, 1); await t.fecha();
});

test("partida que parou no meio continua de onde estava, dos dois lados", opts, async () => {
  const eu = [MEUS[0], MEUS[3], MEUS[4]], mt = R.monte(cartas(eu), cartas(DELA), 90210, true), j = batidas(mt, 90210, 3, [0]), z = batidas(mt, 90210, 3, [.5]);
  const t = await abrir({ o: { chamados: [], no_meio: { id: 1, semente: 90210, segundo: true, minhas: cartas(eu), dele: cartas(DELA), quem: "bia", gato: GATO, jogada: j.slice(0, 1), jogada_dele: z.slice(0, 1) } } }), { p } = t; Object.assign(t.J, { eu, minha: j.slice(0, 1), dele: z });
  assert.match(await t.tx(".bo-ch.viva"), /Seu bafo parou no meio/); assert.strictEqual(await p.locator("[data-m]").isDisabled(), true); await t.vai("[data-segue]");
  assert.deepStrictEqual(await p.evaluate(() => [mesaBafo.J.n, mesaBafo.J.outro.n, mesaBafo.J.viradas.length, mesaBafo.J.outro.viradas.length]), [1, 1, R.jogar(mt, 90210, j.slice(0, 1)).viradas.length, R.jogar(mt, 90210, z.slice(0, 1)).viradas.length]); while (await t.bate(.1)); await p.waitForSelector(".bo-fimj.fim", { timeout: 20000 }); assert.strictEqual(t.pedidos("/bater")[0].n, 1); await t.fecha();
});

test("quem chamou: aviso no bolinho, placar pelo sino (?bafo=7) e a nova espera para ser colada mesmo já estando no inventário", opts, async () => {
  const eu = [MEUS[0], MEUS[3], MEUS[4]], mt = R.monte(cartas(eu), cartas(DELA), 5), placar = { id: 7, semente: 5, segundo: false, minhas: cartas(eu), dele: cartas(DELA), jogada: batidas(mt, 5, 3, [0]), jogada_dele: batidas(mt, 5, 3, [9]), quem: "bia", gato: {}, venci: 1 }, levou = R.jogar(mt, 5, placar.jogada).viradas.filter((k) => k.dono === "ele").map((k) => k.id);
  const o = { chamados: [], placares: { 7: placar }, qtd: Object.fromEntries([...MEUS.map((i) => [i, 2]), ...levou.map((i) => [i, 1])]) };
  // pela lista: o resultado não conta quem ganhou antes de abrir
  const a = await abrir({ o: { ...o, resultados: [{ id: 7, quem: "bia", gato: GATO, venci: 1 }] } }); assert.match(await a.tx(".bo-ch.viva"), /bia encarou o seu bafo/); assert.ok(!/ganhou|perdeu|levou!/i.test(await a.tx(".bo-ch.viva"))); assert.match(await a.p.locator("#mesaRep .mz-chama").textContent(), /Saiu o placar do bafo!/); await a.p.click("[data-res]"); await a.p.waitForSelector(".bo-fimj.fim", { timeout: 15000 }); await a.fecha();
  const t = await abrir({ o, url: "/album.html?bafo=7" }), { p } = t; await p.waitForSelector(".bo-fimj.fim", { timeout: 15000 }); assert.match(await t.tx(".bo-x"), /Você\s+ganhou!/); assert.match(await t.tx("[data-k=ver]"), /Ver a partida/); await p.click("[data-k=album]"); await p.waitForSelector("#mesaBand .mz-nova"); assert.strictEqual(await p.locator("#mesaBand .mz-nova").count(), levou.length); assert.ok(await p.evaluate((i) => mesaPendente(i), levou[0])); await t.fecha();
});

test("não dá para jogar agora: conta nova, limite do dia e servidor fora dizem o motivo; o treino continua", opts, async () => {
  for (const [o, re] of [[{ conta_apta: { apta: false, motivos: ["a conta precisa ter pelo menos 3 dias"] } }, /Você ainda não pode jogar: a conta precisa ter pelo menos 3 dias/], [{ hoje: 3 }, /já jogou os bafos de hoje/], [{ fora: true }, /Fora\.|Não deu para carregar/]]) {
    const t = await abrir({ o }), { p } = t; await p.waitForSelector(".bo-hj"); assert.match(await t.tx(".bo-hj"), re); assert.strictEqual(await p.locator("[data-m]").isDisabled(), true); if (!o.fora) assert.strictEqual(await p.locator("[data-sim]").isDisabled(), true); if (o.hoje) { const n = t.st.log.length; await t.vai("[data-t]"); await t.bate(0); assert.strictEqual(t.st.log.length, n, "treino não fala com o servidor"); } await t.fecha(); }
  // erro de regra na hora de casar aparece no lugar certo, com a frase do servidor
  const t = await abrir({ o: { chamados: [], erroCriar: { erro: "vocês dois já jogaram 2 vezes hoje", codigo: "limite_par" } } }); await t.p.click("[data-m]"); await t.p.click("[data-n='1']"); await t.p.locator("[data-c]").first().click(); await t.p.fill("#boNome", "bia"); await t.p.click("#boVai"); await t.p.waitForFunction(() => /Vocês dois já jogaram 2 vezes hoje\./.test(document.querySelector(".tr-erro").innerText)); await t.fecha();
});

test("cabe em celular pequeno, celular deitado e computador, com teclado e sem animação", opts, async () => {
  for (const [w, h, x] of [[320, 568, {}], [844, 390, {}], [1366, 768, { reducedMotion: "reduce" }]]) {
    const t = await abrir({ tela: { viewport: { width: w, height: h }, ...x } }), { p } = t; await p.click("[data-sim]"); assert.ok(await t.cabe()); await t.vai(); assert.ok(await t.cabe());
    assert.ok(await p.evaluate(() => { const r = document.querySelector(".bo-bt").getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.height >= 44; }), `${w}x${h}: o botão de bater aparece inteiro`);
    await p.focus(".bo-bt"); await p.keyboard.down("Space"); await p.waitForFunction(() => mesaBafo.J.fase === "bate" && mesaBafo.J.pc > 25); await p.keyboard.up("Space"); await p.waitForFunction(() => !mesaBafo.J || mesaBafo.J.n === 1 || mesaBafo.J.quemJoga === "ele", null, { timeout: 9000 }); assert.strictEqual(t.pedidos("/bater").length, 1); await t.fecha();
  }
});

test("placar com apelido grande: o grito não leva o nome, e o nome cabe na coluna dele", opts, async () => {
  const eu = [MEUS[0], MEUS[3], MEUS[4]], mt = R.monte(cartas(eu), cartas(DELA), 5);
  for (const [w, h] of [[390, 780], [320, 568], [1280, 800]]) for (const quem of ["YorkshireMaconhadoa", "abcdefghijklmnopqrst", "WWWWWWWWWWWWWWWWWWWW", "gato_do_icq_2009"]) {
    const placar = { id: 7, semente: 5, segundo: false, minhas: cartas(eu), dele: cartas(DELA), jogada: batidas(mt, 5, 3, [9]), jogada_dele: batidas(mt, 5, 3, [0]), quem, gato: GATO, venci: -1 };
    const t = await abrir({ o: { chamados: [], placares: { 7: placar } }, url: "/album.html?bafo=7", tela: { viewport: { width: w, height: h } } }), { p } = t; await p.waitForSelector(".bo-fimj.fim", { timeout: 15000 });
    assert.match(await t.tx(".bo-x"), /Você\s+perdeu!/); await p.evaluate(() => Promise.all(document.querySelector(".bo-x").getAnimations().map((a) => a.finished))); /* o grito salta e passa do tamanho antes de assentar */ const m = await p.evaluate(() => { const n = document.querySelector(".bo-nm"), c = n.closest(".bo-lado").getBoundingClientRect(), r = n.getBoundingClientRect(), g = document.querySelector(".bo-x").getBoundingClientRect(), f = document.querySelector(".bo-fimj"); return { tx: n.innerText.replace(/\s+/g, ""), cabe: n.scrollHeight <= n.clientHeight + 2 && n.scrollWidth <= n.clientWidth + 1 || [n.scrollHeight, n.clientHeight, n.scrollWidth, n.clientWidth, n.style.fontSize].join(), coluna: r.left >= c.left - 1 && r.right <= c.right + 1, grito: g.right <= r.left + 6, lado: f.scrollWidth <= f.clientWidth + 1 }; });
    assert.deepStrictEqual(m, { tx: quem, cabe: true, coluna: true, grito: true, lado: true }, quem + " em " + w); await t.fecha();
  }
});

test("a primeira vez no bafo abre a tela que explica; dá para testar ali; depois só pelo “Como se joga”", opts, async () => {
  const t = await abrir({ o: { chamados: [] } }), { p } = t; await p.waitForSelector("[data-como]"); assert.strictEqual(await p.locator("#btPop.open").count(), 0, "robô não abre sozinho"); await p.evaluate(() => { window.__bafoTela = 1; mesaBafo.abrir(); }); await p.waitForSelector("#btPop.open");
  assert.ok(await p.evaluate(() => novidadesVistas().has("bafo-como"))); assert.ok(await p.evaluate(() => { const e = document.elementFromPoint(innerWidth / 2, innerHeight / 3); return !!e.closest("#btPop"); }), "fica na frente do álbum expandido");
  await p.click(".bt-px"); await p.click(".bt-px"); const pronto = () => p.waitForFunction(() => BafoTela.T && BafoTela.T.fase === "pronto", null, { timeout: 9000 }), testa = async (d) => { await pronto(); await p.focus(".bt-teste"); await p.keyboard.down("Space"); await p.waitForFunction((d) => BafoTela.T.fase === "bate" && !BafoTela.T.auto && BafoTela.T.pc >= (d ? BafoTela.T.meio - .8 : 20), d, { polling: 4 }); await p.keyboard.up("Space"); await p.waitForFunction(() => BafoTela.T.fase === "cai"); return t.tx(".bt-dz"); };
  assert.match(await testa(0), /Cedo demais/); assert.match(await testa(1), /virou [123]/); const n = t.st.log.length; await p.click(".bt-px"); await p.click(".bt-px"); assert.match(await t.tx("#btPop-t"), /Virou, levou/); await p.click(".bt-px"); assert.strictEqual(await p.locator("#btPop.open").count(), 0); await p.waitForSelector("[data-m]"); assert.ok(t.st.log.slice(n).every(([k]) => k.startsWith("GET")), "a explicação não joga nada de verdade");
  await p.evaluate(() => mesaBafo.abrir()); await p.waitForTimeout(400); assert.strictEqual(await p.locator("#btPop.open").count(), 0, "uma vez só"); await p.click("[data-como]"); await p.waitForSelector("#btPop.open"); await p.keyboard.press("ArrowRight"); assert.match(await t.tx("#btPop-t"), /Case as repetidas/); await p.keyboard.press("Escape"); assert.strictEqual(await p.locator("#btPop.open").count(), 0); assert.strictEqual(await p.locator("#mesaDet:not([hidden])").count(), 1, "o painel do bafo continua aberto"); await t.fecha();
});
