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



const GATO = { fur: 1, pat: 0, eye: 2, acc: 3, clo: 0, bg: 4 }, PAT = { id: "banda_larga", nome: "Banda larga", xp_minimo: 150, cor: "#2fbf5b" };
const IT = [{ id: "konami", nome: "PlayStation!", desc: "Digitou o código secreto.", raridade: "epica", grupo: "secretas", meme: null, secreta: false, ganha_em: "2026-12-10T10:00:00Z", pct: 12.5, progresso: null },
  { id: "troca-1", nome: "Quer Pagar Quanto?", desc: "Fez a primeira troca.", raridade: "comum", grupo: "trocas", meme: null, secreta: false, ganha_em: null, pct: 3, progresso: { atual: 0, meta: 1 } }];

async function abrirPerfil({ ehMeu = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (route) => {
    const p = decodeURIComponent(new URL(route.request().url()).pathname).toLowerCase(), j = (s, o) => route.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) });
    if (p === "/api/eu") return j(200, { usuario: { id: 1, apelido: "Ana", avatar_gato: GATO, cadastro_completo: true }, patente: PAT, moedas: 10, xp: 200, csrf: "t" });
    if (p === "/api/perfil/ana/recados") return j(200, { itens: [] });
    if (p === "/api/perfil/ana") return j(200, { perfil: { apelido: "Ana", avatar_gato: GATO, layout: "orkut", membro_desde: "2026-11-01T12:00:00Z", eh_meu: ehMeu }, patente: { id: PAT.id, nome: PAT.nome, cor: PAT.cor }, xp: 200, carta_favorita: null, meme_favorito: null, recados: 0, conquistas: { itens: IT, total: 64, ganhas: 1, destaque: ["konami"] }, album: { total: 120, tenho: 0, colecoes_completas: 0, colecoes: [], cartas: [] } });
    if (p === "/api/carteira") return j(200, { usuario: { id: 1, apelido: "Ana" }, moedas: 10, xp: 200, pacotes: [] });
    return j(404, {});
  });
  await ctx.addInitScript(() => { try { localStorage.removeItem("ns_share_pref"); } catch (e) { /* sem storage */ } });
  const page = await ctx.newPage(); const erros = []; page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(base + "/perfil.html?u=Ana");
  await page.waitForSelector(".cq-vit-i");
  return { ctx, page, erros };
}

test("conquista: o detalhe tem \"Compartilhar no Discord\" (só ganha), o diálogo desenha cada layout no tamanho certo e baixa o PNG", opts, async () => {
  const { ctx, page, erros } = await abrirPerfil();
  await page.click(".cq-vit-i");
  await page.waitForSelector("dialog.cq-zoom [data-shr]");
  await page.click("dialog.cq-zoom [data-shr]");
  await page.waitForSelector("dialog.shr-dlg[open]");
  const tam = async () => { await page.waitForTimeout(400); return page.$eval(".shr-cv", (c) => [c.width, c.height]); };
  assert.deepStrictEqual(await tam(), [1200, 630], "cartão");
  // o desenho não é um retângulo vazio: tem várias cores
  const cores = await page.$eval(".shr-cv", (c) => { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, s = new Set(); for (let i = 0; i < d.length; i += 4 * 997) s.add(d[i] >> 4 << 8 | d[i + 1] >> 4 << 4 | d[i + 2] >> 4); return s.size; });
  assert.ok(cores > 40, "arte com conteúdo: " + cores + " cores");
  await page.click(".shr-lay:has-text('Quadrado')"); assert.deepStrictEqual(await tam(), [1080, 1080], "quadrado");
  await page.click(".shr-lay:has-text('Faixa')"); assert.deepStrictEqual(await tam(), [1500, 500], "faixa");
  assert.deepStrictEqual(await page.$$eval(".shr-fd input", (l) => l.map((i) => i.value)), ["raridade", "ceu", "noite", "retro"], "conquista: fundos sem o do perfil");
  for (const f of ["ceu", "noite", "retro", "raridade"]) { await page.click(`.shr-fd:has(input[value=${f}])`); await tam(); }
  // chaves liga/desliga com nome e estado
  const chaves = await page.$$eval(".shr-swl input", (l) => l.map((i) => [i.getAttribute("role"), i.closest("label").textContent.trim()]));
  assert.ok(chaves.length >= 3 && chaves.every(([r, t]) => r === "switch" && t), JSON.stringify(chaves));
  await page.click(".shr-swl:has(input[name=apelido])");
  assert.strictEqual(await page.$eval(".shr-swl input[name=apelido]", (i) => i.checked), false);
  await page.fill(".shr-leg input", "finalmente!!!"); await tam();
  // a escolha fica guardada (sem a legenda)
  const pref = await page.evaluate(() => JSON.parse(localStorage.getItem("ns_share_pref")));
  assert.strictEqual(pref.layout, "faixa"); assert.strictEqual(pref.legenda, undefined); assert.strictEqual(pref.apelido, false);
  assert.strictEqual(await page.textContent(".shr-leg-n"), String(80 - "finalmente!!!".length), "contador da legenda");
  const [dl] = await Promise.all([page.waitForEvent("download"), page.click('[data-acao="baixar"]')]);
  assert.strictEqual(dl.suggestedFilename(), "naosalvo-conquista-konami.png");
  assert.match(await page.textContent(".shr-msg"), /baixado/);
  // GIF animado: 20 quadros que repetem, baixado como .gif
  await page.click(".shr-arq:has(input[value=gif])");
  await page.waitForFunction(() => { const b = document.querySelector('[data-acao="discord"]'); return b && !b.disabled; }, null, { timeout: 60000 });
  const [dg] = await Promise.all([page.waitForEvent("download"), page.click('[data-acao="baixar"]')]);
  assert.strictEqual(dg.suggestedFilename(), "naosalvo-conquista-konami.gif");
  const gif = fs.readFileSync(await dg.path());
  assert.strictEqual(gif.subarray(0, 6).toString(), "GIF89a");
  let quadros = 0; for (let i = 0; i < gif.length - 1; i++) if (gif[i] === 0x21 && gif[i + 1] === 0xf9 && gif[i + 2] === 4) quadros++;
  assert.ok(quadros >= 20, "quadros: " + quadros);
  assert.ok(gif.length < 8 * 1024 * 1024, "cabe no Discord: " + gif.length);
  await page.click(".shr-arq:has(input[value=png])");
  await page.waitForFunction(() => !document.querySelector('[data-acao="discord"]').disabled);
  // Discord sem o bot ligado: copia a imagem e abre direto no servidor da comunidade (nunca nas conversas da pessoa)
  assert.ok(await page.$('[data-acao="discord"] svg path'));
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: base });
  await page.evaluate(() => { window.open = (u) => { window.__aberto = u; return null; }; });
  await page.click('[data-acao="discord"]'); await page.click(".dcs [data-vai]");
  await page.waitForFunction(() => window.__aberto, null, { timeout: 8000 });
  assert.strictEqual(await page.evaluate(() => window.__aberto), "https://discord.com/channels/537014316713639946");
  assert.match(await page.textContent(".dcs-ok"), /Copiada/); await page.click(".dcs-x"); await page.waitForFunction(() => !document.querySelector("dialog.dcs"));
  // controles com nome e alvo de toque
  const pequenos = await page.$$eval("dialog.shr-dlg button, dialog.shr-dlg .shr-lay-c, dialog.shr-dlg .shr-fd-c, dialog.shr-dlg .shr-swl", (l) => l.filter((e) => e.offsetParent && e.getBoundingClientRect().height < 43.5).map((e) => e.textContent.trim()));
  assert.deepStrictEqual(pequenos, []);
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("dialog.shr-dlg"));
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("perfil de outra pessoa: a conquista ganha abre normal, mas sem \"Imagem para o Discord\" (só quem ganhou compartilha)", opts, async () => {
  const { ctx, page, erros } = await abrirPerfil({ ehMeu: false });
  await page.click(".cq-vit-i");
  await page.waitForSelector("dialog.cq-zoom[open]");
  assert.match(await page.textContent("dialog.cq-zoom"), /Desbloqueada em/);
  assert.strictEqual(!!(await page.$("dialog.cq-zoom [data-shr]")), false);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("conquista bloqueada não oferece a imagem; lista de conquistas sem emoji", opts, async () => {
  const { ctx, page } = await abrirPerfil();
  await page.evaluate(() => Conquistas.detalhe({ id: "troca-1", nome: "Quer Pagar Quanto?", desc: "x", raridade: "comum", grupo: "trocas", ganha_em: null, pct: 3, progresso: { atual: 0, meta: 1 } }));
  await page.waitForSelector("dialog.cq-zoom[open]");
  assert.strictEqual(!!(await page.$("dialog.cq-zoom [data-shr]")), false);
  assert.ok(!/\p{Extended_Pictographic}/u.test(await page.textContent("dialog.cq-zoom")), "sem emoji no detalhe");
  await page.keyboard.press("Escape");
  await page.click(".cq-vit-topo");
  await page.waitForSelector("dialog.cq-dlg[open]");
  assert.ok(!/\p{Extended_Pictographic}/u.test(await page.textContent("dialog.cq-dlg")), "sem emoji na lista");
  await ctx.close();
});

test("perfil: o dono tem \"Imagem para o Discord\" na barra; a arte usa a rede do perfil e o fundo \"Do meu perfil\"", opts, async () => {
  const { ctx, page, erros } = await abrirPerfil();
  await page.click("#btImgPerfil");
  await page.waitForSelector("dialog.shr-dlg[open]");
  assert.match(await page.textContent(".shr-k"), /meu perfil/i);
  assert.deepStrictEqual(await page.$$eval(".shr-fd input", (l) => l.map((i) => i.value)), ["rede", "ceu", "noite", "retro"]);
  await page.waitForTimeout(600);
  assert.deepStrictEqual(await page.$eval(".shr-cv", (c) => [c.width, c.height]), [1200, 630]);
  // a barra da rede (orkut) no topo da arte: o mesmo tom do perfil
  const topo = await page.$eval(".shr-cv", (c) => [...c.getContext("2d").getImageData(600, 10, 1, 1).data].slice(0, 3));
  assert.deepStrictEqual(topo, [255, 255, 255], "barra branca do orkut");
  for (const l of ["quadrado", "faixa"]) { await page.click(`.shr-lay:has(input[value=${l}])`); await page.waitForTimeout(400); }
  const [dl] = await Promise.all([page.waitForEvent("download"), page.click('[data-acao="baixar"]')]);
  assert.strictEqual(dl.suggestedFilename(), "naosalvo-perfil-ana.png");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("Discord: a prévia do GIF é animada; o botão mostra só os canais do servidor e publica no escolhido (celular)", opts, async () => {
  const { ctx, page, erros } = await abrirPerfil(); await page.setViewportSize({ width: 360, height: 740 }); let env = null;
  const j = (r, o) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(o) }), serv = { id: "537014316713639946", nome: "Comunidade" };
  await page.route("**/api/discord/canais", (r) => j(r, { ativo: true, membro: true, servidor: serv, canais: [{ id: "80001", nome: "avisos", categoria: null }, { id: "80002", nome: "memes", categoria: "Conversa" }, { id: "80003", nome: "geral", categoria: "Conversa" }] }));
  await page.route("**/api/discord/compartilhar*", (r) => { const q = r.request(); env = { u: new URL(q.url()).searchParams, tipo: q.headers()["content-type"], ini: q.postDataBuffer().subarray(0, 6).toString() }; return j(r, { ok: true, servidor: serv, canal: { id: "80002", nome: "memes" }, caminho: "537014316713639946/80002/90001" }); });
  await page.click(".cq-vit-i"); await page.click("dialog.cq-zoom [data-shr]"); await page.click(".shr-lay:has-text('Faixa')"); await page.click(".shr-arq:has(input[value=gif])");
  await page.waitForSelector(".shr-gif:not([hidden])", { timeout: 60000 });
  assert.ok(await page.$eval(".shr-gif", async (i) => { await i.decode(); return i.naturalWidth === 750 && i.src.startsWith("blob:"); })); assert.ok(await page.$eval("canvas.shr-cv", (c) => c.hidden));
  // o GIF mexe mesmo: duas fotos da prévia são diferentes
  const el = await page.$(".shr-gif"), a = await el.screenshot(); await page.waitForTimeout(450); assert.ok(!a.equals(await el.screenshot()), "prévia parada");
  await page.evaluate(() => { window.open = (u) => { window.__aberto = u; return null; }; }); await page.click('[data-acao="discord"]'); await page.waitForSelector(".dcs-c");
  assert.deepStrictEqual(await page.$$eval(".dcs-c b,.dcs-cat", (l) => l.map((x) => x.textContent)), ["avisos", "Conversa", "memes", "geral"]); assert.ok(await page.$eval(".dcs-ok", (b) => b.disabled));
  await page.fill(".dcs [type=search]", "mem"); assert.strictEqual(await page.$$eval(".dcs-c", (l) => l.length), 1); await page.click(".dcs-c");
  assert.strictEqual(await page.textContent(".dcs-ok"), "Enviar em #memes"); assert.ok(await page.evaluate(() => { const r = document.querySelector(".dcs").getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }));
  await page.click(".dcs-ok"); await page.waitForSelector(".dcs [data-ver]");
  assert.deepStrictEqual([env.u.get("canal"), env.tipo, env.ini], ["80002", "image/gif", "GIF89a"]); assert.match(env.u.get("texto"), /Desbloqueei a conquista/);
  await page.waitForFunction(() => window.__aberto, null, { timeout: 8000 }); assert.strictEqual(await page.evaluate(() => window.__aberto), "https://discord.com/channels/537014316713639946/80002/90001");
  // voltar para imagem: a prévia volta ao desenho parado
  await page.click(".dcs-x"); await page.click(".shr-arq:has(input[value=png])"); await page.waitForFunction(() => document.querySelector(".shr-gif").hidden && !document.querySelector("canvas.shr-cv").hidden);
  assert.deepStrictEqual(erros, []); await ctx.close();
});
