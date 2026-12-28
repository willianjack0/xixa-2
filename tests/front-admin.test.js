// Tela de admin (seppzone/index.html): acesso por papel, abas, CSRF, confirmações, erros 403/422, XSS, mobile e contraste.
// API mockada via page.route. Roda com arquivo explícito: node --test tests/front-admin.test.js
// Precisa do Playwright; sem ele os testes são pulados. PLAYWRIGHT_MODULE=/caminho/node_modules/playwright, CHROMIUM_PATH=/caminho/chrome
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
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname); if (p.endsWith("/")) p += "index.html";
    const arq = path.join(RAIZ, p);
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

const XSS = '<img src=x onerror="window.__xss=1">';
const futuro = (h) => new Date(Date.now() + h * 36e5).toISOString();

function dadosIniciais() {
  return {
    usuarios: [
      { id: 1, apelido: "Ana", papel: "admin", xp: 200, moedas: 10, banido: false, criado_em: "2026-01-01T10:00:00Z", ultimo_acesso: "2026-11-20T10:00:00Z" },
      { id: 2, apelido: "Bruno", papel: "usuario", xp: 50, moedas: 3, banido: false, criado_em: "2026-02-01T10:00:00Z", ultimo_acesso: null },
      { id: 3, apelido: XSS, papel: "usuario", xp: 5, moedas: 0, banido: false, criado_em: "2026-03-01T10:00:00Z", ultimo_acesso: null },
      { id: 4, apelido: "Chefe", papel: "admin", xp: 900, moedas: 0, banido: false, criado_em: "2026-03-01T10:00:00Z", ultimo_acesso: null }
    ],
    memes: [
      { id: "nyan-cat", titulo: "Nyan Cat", ano: 2011, data: "2011-04-02", categoria: "Memes", tipo: "video", raridade: "Raro", emoji: "🐱", descricao: "Gato", autor: "prguitarman", duracao: 180, youtube_id: "QH2-TGUlwu4", adicionado_em: "2026-01-01", status: "publicado" },
      { id: "xss-meme", titulo: XSS, ano: 2012, data: null, categoria: "Memes", tipo: "foto", raridade: "Comum", emoji: null, descricao: null, autor: null, duracao: null, youtube_id: null, adicionado_em: "2026-01-01", status: "oculto" }
    ],
    chaves: [
      { id: 1, usuario_id: 1, dono: "Ana", minha: true, nome: "Notebook da Ana", prefixo: "AbCdEfGh", escopos: ["ler", "escrever"], estado: "ativa", criada_em: "2026-11-20T10:00:00Z", expira_em: "2027-02-18T10:00:00Z", ultimo_uso_em: null, revogada_em: null },
      { id: 2, usuario_id: 4, dono: "Chefe", minha: false, nome: XSS, prefixo: "ZyXwVuTs", escopos: ["ler", "escrever", "publicar"], estado: "ativa", criada_em: "2026-11-21T10:00:00Z", expira_em: "2027-02-19T10:00:00Z", ultimo_uso_em: "2026-11-22T10:00:00Z", revogada_em: null },
      { id: 3, usuario_id: 1, dono: "Ana", minha: true, nome: "Antiga", prefixo: "QqQqQqQq", escopos: ["ler"], estado: "revogada", criada_em: "2026-10-01T10:00:00Z", expira_em: "2027-01-01T10:00:00Z", ultimo_uso_em: null, revogada_em: "2026-10-05T10:00:00Z" }
    ],
    fila: [{ id: 10, titulo: "Meme novo", ano: 2020, categoria: "Memes", url: "https://exemplo.com/x", descricao: XSS, criado_em: "2026-11-20T10:00:00Z", autor: "Carla", meu_voto: null, votos: 1 }],
    remocoes: [
      { id: 1, meme_id: "nyan-cat", meme_titulo: "Nyan Cat", solicitante: "Dono", motivo: "É meu", contato: "d@x.com", status: "aberta", prazo_em: futuro(10), criado_em: "2026-11-24T10:00:00Z", respondido_em: null, atrasada: false },
      { id: 2, meme_id: "velho", meme_titulo: "Velho", solicitante: "Outro", motivo: "Tarde", contato: "o@x.com", status: "aberta", prazo_em: futuro(-5), criado_em: "2026-11-20T10:00:00Z", respondido_em: null, atrasada: true }
    ]
  };
}

/** API falsa. st.papel: null = 401. Guarda cada chamada em st.log com método, caminho, csrf e corpo. */
function criarApi(over = {}) {
  const st = { papel: "admin", modAusente: false, log: [], ...dadosIniciais(), ...over };
  const json = (route, status, corpo) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(corpo) });
  async function instalar(ctx) {
    await ctx.route((url) => url.hostname !== "127.0.0.1", (r) => r.abort());
    await ctx.route("**/api/**", async (route) => {
      const req = route.request(), u = new URL(req.url()), p = u.pathname, m = req.method(), q = u.searchParams;
      let corpo = null; try { corpo = req.postDataJSON(); } catch { /* sem corpo */ }
      st.log.push({ m, p, csrf: req.headers()["x-csrf"], ct: req.headers()["content-type"], corpo });
      if (p === "/api/eu") return st.papel ? json(route, 200, { usuario: { id: 1, apelido: "Ana" }, papel: st.papel, csrf: "tok-csrf", moedas: 1, xp: 1 }) : json(route, 401, { erro: "não autenticado" });
      if (st.expirou && p !== "/api/eu") return json(route, 401, { erro: "sessão expirada" });
      if (p === "/api/mod/memepedia/memes") return json(route, 200, { total: 0, pagina: 1, limite: 30, campos: [], resumo: { memes: 0, sem_nenhum: 0, incompletos: 0, completos: 0, campos_preenchidos: 0, campos_total: 0, pendentes: 0 }, itens: [] });
      if (p === "/api/categorias") return json(route, 200, { itens: [{ nome: "Memes" }, { nome: "Música" }] });
      if (p === "/api/eras") return json(route, 200, { itens: [{ ano: 2000, ano_fim: 2005, rotulo: "Discado", lema: "Lema", texto: "Texto da era" }] });
      if (p === "/api/envios/meus") return json(route, 200, { itens: st.meus || [] });
      if (p === "/api/mod/fila") return st.modAusente ? json(route, 404, { erro: "não existe" }) : json(route, 200, { itens: st.fila });
      if (p === "/api/mod/remocoes" && m === "GET") return st.modAusente ? json(route, 404, { erro: "não existe" }) : json(route, 200, { itens: st.remocoes });
      let x;
      if ((x = p.match(/^\/api\/mod\/fila\/(\d+)\/voto$/))) { st.fila = []; return json(route, 200, { ok: true, decidido: "aprovado", por: "consenso", meme_id: "meme-novo", votos: 2 }); }
      if ((x = p.match(/^\/api\/mod\/remocoes\/(\d+)$/))) { st.remocoes = st.remocoes.filter((r) => String(r.id) !== x[1]); return json(route, 200, { ok: true }); }
      if (p === "/api/admin/usuarios") { let it = st.usuarios; if (q.get("busca")) it = it.filter((a) => a.apelido.toLowerCase().includes(q.get("busca").toLowerCase())); return json(route, 200, { items: it, proximo: null }); }
      if ((x = p.match(/^\/api\/admin\/usuarios\/(\d+)\/papel$/))) { if (x[1] === "4") return json(route, 403, { erro: "só o token de emergência altera outro admin" }); const u2 = st.usuarios.find((a) => String(a.id) === x[1]); u2.papel = corpo.papel; return json(route, 200, { ok: true, usuario: u2 }); }
      if ((x = p.match(/^\/api\/admin\/usuarios\/(\d+)\/banir$/))) { const u2 = st.usuarios.find((a) => String(a.id) === x[1]); u2.banido = corpo.banido; return json(route, 200, { ok: true, usuario: u2 }); }
      if (p === "/api/admin/mcp/chaves" && m === "GET") return st.mcpErro ? json(route, 500, { erro: "falha" }) : json(route, 200, { items: st.chaves });
      if (p === "/api/admin/mcp/chaves" && m === "POST") {
        if (st.mcpLimite) return json(route, 409, { erro: "Você já tem 5 chaves ativas. Revogue uma antes de criar outra." });
        if (!corpo || !String(corpo.nome || "").trim()) return json(route, 422, { erro: "campos inválidos", campos: { nome: "de 1 a 60 caracteres" } });
        const item = { id: 9, usuario_id: 1, dono: "Ana", minha: true, nome: corpo.nome, prefixo: "NoVaChAv", escopos: corpo.escopos, estado: "ativa", criada_em: "2026-11-25T10:00:00Z", expira_em: "2027-02-23T10:00:00Z", ultimo_uso_em: null, revogada_em: null };
        st.chaves = [item, ...st.chaves];
        return json(route, 201, { ok: true, chave: "ns_mcp_NoVaChAv" + "x".repeat(35), item });
      }
      if ((x = p.match(/^\/api\/admin\/mcp\/chaves\/(\d+)$/)) && m === "DELETE") { const k = st.chaves.find((c) => String(c.id) === x[1]); if (k) { k.estado = "revogada"; k.revogada_em = "2026-11-25T11:00:00Z"; } return json(route, 200, { ok: true }); }
      if (p === "/api/admin/mcp/llms.txt") return route.fulfill({ status: 200, contentType: "text/plain; charset=utf-8", body: "# Não Salvo · MCP do acervo\n\n## Ferramentas\nNenhuma ferramenta está ativa ainda: <b>x</b>\n" });
      if (p === "/api/admin/erros" && m === "GET") return json(route, 200, { abertos: 1, itens: [{ id: 3, mensagem: XSS, arquivo: "/viewer.js", linha: 42, coluna: 7, pilha: "at f (/viewer.js:42:7)", pagina: "/index.html", navegador: "Chrome 120 · Android · celular", vezes: 4, primeiro_em: "2026-11-19T10:00:00Z", ultimo_em: "2026-11-20T10:00:00Z", resolvido_em: null }, { id: 4, mensagem: "ReferenceError: x is not defined", arquivo: "/common.js", linha: 9, coluna: 1, pilha: null, pagina: "/perfil.html", navegador: "Safari 17 · iOS · celular", vezes: 1, primeiro_em: "2026-11-18T10:00:00Z", ultimo_em: "2026-11-18T10:00:00Z", resolvido_em: "2026-11-19T10:00:00Z" }] });
      if (/^\/api\/admin\/erros\/\d+\/resolver$/.test(p) || p === "/api/admin/erros/limpar") return json(route, 200, { ok: true, apagados: 1 });
      if (p === "/api/admin/log") return json(route, 200, { items: [{ id: 9, usuario_id: 1, apelido: "Ana", acao: "meme.editar", alvo: "memes:nyan-cat", detalhe: { campos: { titulo: { de: "Antigo", para: "Novo" } } }, criado_em: "2026-11-20T10:00:00Z" }], proximo: null });
      if (p === "/api/admin/memes" && m === "GET") { const s = q.get("status"); const it = st.memes.filter((a) => !s || a.status === s); return json(route, 200, { total: it.length, itens: it }); }
      if (p === "/api/admin/memes" && m === "POST") { if (!/^[a-z0-9-]+$/.test(corpo.id || "")) return json(route, 422, { erro: "campos inválidos", campos: { id: "slug a-z, 0-9 e hífen, até 80" }, desconhecidos: [] }); return json(route, 201, { ok: true, meme: { ...corpo, status: "publicado" } }); }
      if ((x = p.match(/^\/api\/admin\/memes\/([a-z0-9-]+)$/))) { const a = st.memes.find((k) => k.id === x[1]); if (m === "GET") return json(route, 200, { ...a, midias: [{ id: 1, tipo: "imagem", caminho: "memes/nyan.jpg", origem_url: null, credito_por: "Fulano", credito_url: null, largura: 10, altura: 20 }] }); Object.assign(a, corpo); return json(route, 200, { ok: true, meme: a }); }
      if (p === "/api/admin/tweets") return json(route, 200, { itens: st.tweets || [] });
      if ((x = p.match(/^\/api\/admin\/tweets\/(\d+)$/))) { if (m === "DELETE") st.tweets = st.tweets.filter((t) => String(t.id) !== x[1]); else Object.assign(st.tweets.find((t) => String(t.id) === x[1]), corpo); return json(route, 200, { ok: true }); }
      if (p === "/api/admin/colecoes" && m === "GET") return json(route, 200, { itens: [{ id: "c1", nome: "Clássicos", icone: "★", cor: "#25aae3", cores_fundo: ["#000"], sobre: "Sobre", ordem: 1, cartas: 1 }] });
      if (p === "/api/admin/cartas" && m === "GET") return json(route, 200, { itens: [{ id: "c1-01", colecao_id: "c1", numero: 1, nome: "Carta Um", emoji: "🐱", raridade: "Raro", meme_id: null }] });
      if (p === "/api/admin/links") return json(route, 200, { items: [{ id: 5, meme_id: "nyan-cat", yt: "QH2-TGUlwu4", autor: "Zé", status: "pendente", criado_em: "2026-11-20T10:00:00Z" }] });
      if (p === "/api/admin/memepedia" && m === "GET") return json(route, 200, { items: st.memepedia || [{ id: 12, meme_id: "nyan-cat", campo: "origem", texto: XSS, fonte: "https://example.com", autor: "AutorX", status: "pendente", criado_em: "2026-11-20T10:00:00Z", revisado_em: null }] });
      if ((x = p.match(/^\/api\/admin\/memepedia\/(\d+)$/)) && m === "POST") return json(route, 200, { ok: true });
      if (p === "/api/admin/feedback") return json(route, 200, { items: [{ id: 6, tipo: "bug", msg: XSS, contato: null, pagina: "/index.html", criado_em: "2026-11-20T10:00:00Z" }] });
      if (p === "/api/admin/comentarios") return json(route, 200, { items: [] });
      if (p === "/api/admin/contribuidores") return json(route, 200, { items: [{ id: 7, nome: "Dani", nick: "dani", discord: "dani#1", areas: ["Código"], area_outros: null, horas_semana: 4, experiencia: "pouca", ferramentas: "git", mensagem: null, criado_em: "2026-11-20T10:00:00Z" }] });
      if ((x = p.match(/^\/api\/admin\/feedback\/(\d+)$/)) && m === "DELETE") return json(route, 200, { ok: true });
      if (p === "/api/admin/analytics" && m === "GET") { const per = q.get("periodo") || "hoje"; const z = { visualizacoes: 0, sessoes: 0, visitantes: 0, segundos: 0, tempo_medio_sessao: 0 }; return json(route, 200, { periodo: per, periodos: { hoje: { visualizacoes: 1234, sessoes: 300, visitantes: 210, segundos: 36000, tempo_medio_sessao: 120 }, "7d": z, "30d": z, total: z }, serie: Array.from({ length: 30 }, (_, i) => ({ dia: "2026-11-" + String(i + 1).padStart(2, "0"), visualizacoes: i * 10, sessoes: i, visitantes: i, segundos: i * 60 })), paginas: [{ nome: "home", visualizacoes: 900, sessoes: 250, segundos: 30000 }, { nome: "album", visualizacoes: 334, sessoes: 50, segundos: 6000 }], origens: [{ nome: "google", visualizacoes: 700, sessoes: 200, segundos: 0 }, { nome: "direto", visualizacoes: 534, sessoes: 100, segundos: 0 }], dispositivos: [{ nome: "celular", visualizacoes: 1000, sessoes: 250, segundos: 0 }, { nome: "desktop", visualizacoes: 234, sessoes: 50, segundos: 0 }] }); }
      if (p === "/api/admin/analytics/memes" && m === "GET") return json(route, 200, { periodo: q.get("periodo"), tipo: q.get("tipo"), itens: q.get("tipo") === "clique" ? [] : [{ id: "nyan-cat", titulo: XSS, status: "publicado", total: 80 }, { id: "velho", titulo: "Velho", status: "oculto", total: 20 }] });
      if (p === "/api/admin/uploads/imagem" && m === "POST") { const b = req.postDataBuffer() || Buffer.alloc(0); st.uploads = (st.uploads || []).concat({ perfil: q.get("perfil"), ct: req.headers()["content-type"], bytes: b.length }); if (st.uploadErro) return json(route, st.uploadErro, { erro: "não consegui gravar a imagem no armazenamento" }); return json(route, 201, { ok: true, caminho: "midias/" + q.get("perfil") + "-aabbccddeeff.webp", url_publica: "/midias/" + q.get("perfil") + "-aabbccddeeff.webp", largura: 800, altura: 533, bytes: 20480, bytes_original: 2097152 }); }
      if ((p === "/api/admin/cartas" && m === "POST") || (m === "PATCH" && p.startsWith("/api/admin/cartas/"))) return json(route, m === "POST" ? 201 : 200, { ok: true, carta: { id: "c1-02", ...corpo } });
      return json(route, 404, { erro: "não mockado: " + p });
    });
  }
  return { st, instalar, n: (re) => st.log.filter((l) => re.test(l.m + " " + l.p)).length };
}

async function abrir(over = {}, { largura = 1280, tema, hash = "" } = {}) {
  const api = criarApi(over);
  const ctx = await browser.newContext({ viewport: { width: largura, height: largura < 500 ? 800 : 900 } });
  await api.instalar(ctx);
  if (tema) await ctx.addInitScript((t) => { try { localStorage.setItem("ns_theme", t); } catch (e) { /* */ } }, tema);
  const page = await ctx.newPage();
  const erros = [];
  page.on("pageerror", (e) => erros.push("pageerror: " + e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|fonts\.g/.test(m.text())) erros.push("console: " + m.text()); });
  await page.goto(base + "/seppzone/" + hash);
  return { ctx, page, api, erros };
}
const abas = (page) => page.$$eval('[role="tab"]', (n) => n.map((x) => x.textContent.trim()));
// no celular/tablet o menu é gaveta: abre antes de clicar na aba (fecha sozinha ao escolher)
const irPara = async (page, nome) => {
  const menu = page.locator("#menu-btn");
  if (await menu.isVisible() && (await menu.getAttribute("aria-expanded")) === "false") await menu.click();
  await page.click(`[role="tab"]:has-text("${nome}")`);
};

test("sem sessão (401): pede para entrar, com link de volta para /seppzone/, sem abas", opts, async () => {
  const { ctx, page, api, erros } = await abrir({ papel: null });
  await page.waitForSelector("text=Entre para acessar");
  assert.strictEqual(await page.getAttribute("#app a.b", "href"), "/entrar.html?voltar=/seppzone/");
  assert.deepStrictEqual(await abas(page), []);
  assert.strictEqual(api.n(/\/api\/admin|\/api\/mod/), 0);
  assert.strictEqual(!!(await page.$("text=Tela de exemplo")), false, "sem banner de exemplo");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("papel usuário: acesso negado e nenhuma chamada além de /api/eu", opts, async () => {
  const { ctx, page, api } = await abrir({ papel: "usuario" });
  await page.waitForSelector("text=Acesso negado");
  assert.deepStrictEqual(api.st.log.map((l) => l.p), ["/api/eu"]);
  assert.deepStrictEqual(await abas(page), []);
  await ctx.close();
});

test("moderador: só a aba Moderação; fila ausente (404) vira aviso, sem quebrar e sem chamar /api/admin", opts, async () => {
  const { ctx, page, api, erros } = await abrir({ papel: "moderador", modAusente: true });
  await page.waitForSelector("text=ainda não está disponível");
  assert.deepStrictEqual(await abas(page), ["Moderação", "Memepédia", "Personalidades e programas"]);
  assert.strictEqual(api.n(/\/api\/admin/), 0);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("admin: todas as abas, visão geral só com números das rotas, sem Ver como/Reiniciar/banner", opts, async () => {
  const { ctx, page, erros } = await abrir();
  await page.waitForSelector("#p-visao .num");
  assert.deepStrictEqual(await abas(page), ["Visão geral", "Moderação", "Memepédia", "Personalidades e programas", "Memes", "Cartas e coleções", "Eras", "Sobre e Aviso legal", "Usuários", "Comunidade", "Erros do site", "Mudanças do site", "Log", "MCP"]);
  await page.waitForFunction(() => [...document.querySelectorAll("#p-visao .num")].every((n) => n.textContent !== "…"));
  const nums = await page.$$eval("#p-visao .card:has(h2)", (c) => c.map((x) => x.querySelector("h2").textContent + "=" + x.querySelector(".num").textContent));
  assert.deepStrictEqual(nums, ["Memes=1", "Moderação=1", "Remoções=2", "Links sugeridos=1", "Feedback=1"]);
  const corpo = await page.textContent("body");
  for (const proibido of ["Ver como", "Reiniciar exemplo", "Tela de exemplo"]) assert.ok(!corpo.includes(proibido), proibido);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("usuários: nome com HTML vira texto (sem XSS), papel e ban mandam X-CSRF, 403 mostra a mensagem do servidor", opts, async () => {
  const { ctx, page, api, erros } = await abrir();
  await irPara(page, "Usuários");
  await page.waitForSelector("#p-usuarios .item");
  assert.strictEqual(await page.evaluate(() => window.__xss), undefined);
  assert.strictEqual(!!(await page.$("#p-usuarios img")), false, "nada de <img> vindo da API");
  assert.ok((await page.textContent("#p-usuarios")).includes(XSS));
  // a própria conta não tem controles
  assert.match(await page.textContent("#p-usuarios .item:first-child"), /não dá para alterá-la/);
  // muda o papel de Bruno
  await page.selectOption('select[aria-label="Papel de Bruno"]', "moderador");
  await page.click('dialog button:has-text("Mudar papel")');
  await page.waitForSelector("#av-ok .aviso");
  const post = api.st.log.find((l) => l.p === "/api/admin/usuarios/2/papel");
  assert.strictEqual(post.csrf, "tok-csrf"); assert.match(post.ct, /application\/json/); assert.deepStrictEqual(post.corpo, { papel: "moderador" });
  // 403 em outro admin
  await page.selectOption('select[aria-label="Papel de Chefe"]', "usuario");
  await page.click('dialog button:has-text("Mudar papel")');
  await page.waitForSelector("#av-erro .aviso");
  assert.match(await page.textContent("#av-erro"), /só o token de emergência altera outro admin/);
  assert.strictEqual(await page.inputValue('select[aria-label="Papel de Chefe"]'), "admin", "volta ao papel anterior");
  // banir com motivo
  await page.click('.item:has-text("Bruno") button:has-text("Banir")');
  await page.fill("dialog textarea", "spam");
  await page.click('dialog button:has-text("Banir")');
  await page.waitForSelector('.item:has-text("Bruno") button:has-text("Desbanir")');
  assert.deepStrictEqual(api.st.log.find((l) => l.p === "/api/admin/usuarios/2/banir").corpo, { banido: true, motivo: "spam" });
  // cancelar não chama a API
  const antes = api.n(/POST/);
  await page.click('.item:has-text("Bruno") button:has-text("Desbanir")');
  await page.click('dialog button:has-text("Cancelar")');
  assert.strictEqual(api.n(/POST/), antes);
  assert.strictEqual(await page.evaluate(() => window.__xss), undefined);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("moderação: voto manda CSRF e mostra o resultado; remoção atrasada em destaque, contagem e confirmação", opts, async () => {
  const { ctx, page, api, erros } = await abrir({}, { hash: "#moderacao" });
  await page.waitForSelector("#p-moderacao .item");
  assert.strictEqual(await page.evaluate(() => window.__xss), undefined);
  const prazos = await page.$$eval("#p-moderacao .cd", (n) => n.map((x) => x.textContent));
  assert.ok(prazos.some((t) => /Prazo de 72 h: faltam \d+ h \d\d min/.test(t)), prazos.join("|"));
  assert.ok(prazos.some((t) => /atrasada há/.test(t)));
  assert.strictEqual(await page.$$eval("#p-moderacao .item.atrasada", (n) => n.length), 1);
  assert.match(await page.textContent("#p-moderacao .item.atrasada"), /Velho/);
  // voto
  await page.click("#p-moderacao .mod-motivo summary");
  await page.fill("#p-moderacao textarea", "ok");
  await page.click('#p-moderacao button:has-text("Aprovar")');
  await page.waitForSelector("#av-ok .aviso");
  assert.match(await page.textContent("#av-ok"), /Decidido: aprovado.*Meme criado: meme-novo/);
  const v = api.st.log.find((l) => /voto$/.test(l.p));
  assert.strictEqual(v.csrf, "tok-csrf"); assert.deepStrictEqual(v.corpo, { voto: "aprovado", motivo: "ok" });
  await page.waitForSelector("text=Nenhum envio esperando o seu voto");
  // atender remoção pede confirmação
  await page.click('#p-moderacao .item:has-text("Nyan Cat") button:has-text("Atender")');
  assert.match(await page.textContent("dialog"), /sai do site/);
  await page.click('dialog button:has-text("Atender e tirar")');
  await page.waitForFunction(() => !document.body.textContent.includes("É meu"));
  assert.deepStrictEqual(api.st.log.find((l) => /remocoes\/1$/.test(l.p) && l.m === "POST").corpo, { decisao: "atendida" });
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("moderação: não lista os envios da própria conta; a fila vazia diz onde acompanhar", opts, async () => {
  const { ctx, page, erros } = await abrir({ fila: [] }, { hash: "#moderacao" });
  await page.waitForSelector("text=acompanhe em"); assert.match(await page.textContent("#p-moderacao .mod-fila"), /Meus envios/);
  assert.doesNotMatch(await page.textContent("#p-moderacao"), /Seus envios/i);
  assert.deepStrictEqual(erros, []); await ctx.close();
});

test("memes: meme com HTML no título é texto; criar com slug inválido mostra o erro junto do campo; editar manda só o que mudou", opts, async () => {
  const { ctx, page, api, erros } = await abrir();
  await irPara(page, "Memes");
  await page.waitForSelector("#p-memes .item");
  assert.strictEqual(await page.evaluate(() => window.__xss), undefined);
  await page.click('#p-memes button:has-text("Novo meme")');
  await page.click('dialog .tipo-op:has-text("Vídeo")');
  // digitando: espaço vira hífen, maiúscula vira minúscula e acento sai na hora
  await page.fill('dialog input[id^="f-id-"]', "Slug Ação Ruim");
  assert.strictEqual(await page.inputValue('dialog input[id^="f-id-"]'), "slug-acao-ruim");
  // valor que não passou pelo campo (ex.: colado por script): o erro do servidor aparece junto do campo
  await page.$eval('dialog input[id^="f-id-"]', (el) => { el.value = "Slug Ruim"; });
  await page.fill('dialog input[id^="f-titulo-"]', "Teste");
  await page.fill('dialog input[id^="f-ano-"]', "2020");
  await page.click('dialog button:has-text("Criar meme")');
  await page.waitForSelector('dialog .erro:not(:empty)');
  assert.match(await page.textContent('dialog [id^="f-id-"][id$="-e"]'), /slug/);
  assert.strictEqual(await page.getAttribute('dialog input[id^="f-id-"]', "aria-invalid"), "true");
  await page.fill('dialog input[id^="f-id-"]', "slug-bom");
  await page.click('dialog button:has-text("Criar meme")');
  await page.waitForSelector("#av-ok .aviso");
  assert.strictEqual(api.st.log.filter((l) => l.m === "POST" && l.p === "/api/admin/memes").length, 2);
  // editar só o título
  await page.click('#p-memes .item:has-text("Nyan Cat") button:has-text("Editar")');
  await page.fill('dialog input[id^="f-titulo-"]', "Nyan Cat 2");
  await page.click('dialog button:has-text("Salvar meme")');
  await page.waitForSelector('#p-memes .item:has-text("Nyan Cat 2")');
  const pa = api.st.log.find((l) => l.m === "PATCH");
  assert.strictEqual(pa.csrf, "tok-csrf"); assert.deepStrictEqual(pa.corpo, { titulo: "Nyan Cat 2" });
  // ocultar pede confirmação e manda só o status
  await page.click('#p-memes .item:has-text("Nyan Cat 2") button:has-text("Ocultar")');
  await page.click('dialog button:has-text("Ocultar")');
  await page.waitForSelector('#p-memes .item:has-text("Nyan Cat 2"):has-text("Oculto")');
  assert.deepStrictEqual(api.st.log.filter((l) => l.m === "PATCH").pop().corpo, { status: "oculto" });
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("log mostra de/para legível; comunidade exclui feedback com confirmação e lista vazia mostra estado vazio", opts, async () => {
  const { ctx, page, api, erros } = await abrir();
  await irPara(page, "Log");
  await page.waitForSelector("#p-log .item");
  const t = await page.textContent("#p-log .item");
  assert.match(t, /meme\.editar/); assert.match(t, /titulo: Antigo → Novo/);
  await irPara(page, "Comunidade");
  await page.click('#p-comunidade button:has-text("Feedback")');
  await page.waitForSelector("#p-comunidade .item");
  assert.strictEqual(await page.evaluate(() => window.__xss), undefined);
  await page.click('#p-comunidade button:has-text("Excluir")');
  await page.click('dialog button:has-text("Excluir")');
  await page.waitForSelector("text=Nenhum feedback recebido ainda");
  assert.strictEqual(api.st.log.find((l) => l.m === "DELETE").csrf, "tok-csrf");
  await page.click('#p-comunidade button:has-text("Comentários")');
  await page.waitForSelector("text=Nenhum comentário ainda");
  // aba Memepédia (edições colaborativas da comunidade)
  await page.click('#p-comunidade button:has-text("Memepédia")');
  await page.waitForSelector("#p-comunidade .item");
  assert.strictEqual(await page.evaluate(() => window.__xss), undefined, "XSS não executou");
  assert.strictEqual(!!(await page.$("#p-comunidade img")), false, "tag <img> não é inserida como elemento");
  assert.match(await page.textContent("#p-comunidade .item h3"), /nyan-cat/);
  assert.strictEqual(await page.getAttribute('#p-comunidade .item h3 a', 'href'), '/memepedia.html#nyan-cat');
  await page.click('#p-comunidade button:has-text("Aprovar")');
  await page.waitForSelector("#av-ok .aviso");
  const postMp = api.st.log.find((l) => /memepedia\/12$/.test(l.p) && l.m === "POST");
  assert.ok(postMp, "chamou POST /api/admin/memepedia/12");
  assert.strictEqual(postMp.csrf, "tok-csrf");
  assert.deepStrictEqual(postMp.corpo, { status: "aprovado" });
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("cartas, coleções e eras carregam e abrem o formulário de edição", opts, async () => {
  const { ctx, page, erros } = await abrir();
  await irPara(page, "Cartas e coleções");
  await page.waitForSelector("#p-cartas .item");
  assert.match(await page.textContent("#p-cartas"), /Carta Um/);
  await page.click('#p-cartas button:has-text("Nova carta")');
  assert.ok(await page.$('dialog select option[value="Mítico"]'));
  assert.strictEqual(!!(await page.$('dialog select option[value="Clássico"]')), false, "carta não tem Clássico");
  await page.click('dialog button:has-text("Cancelar")');
  await irPara(page, "Eras");
  await page.waitForSelector("#p-eras .item");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

const PNG1 = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");

test("carta: busca de meme por título com teclado, ligar/desligar, enviar imagem (CSRF, perfil carta) e salvar com meme_id e imagem", opts, async () => {
  const { ctx, page, api, erros } = await abrir();
  await irPara(page, "Cartas e coleções");
  await page.waitForSelector("#p-cartas .item");
  await page.click('#p-cartas button:has-text("Nova carta")');
  await page.fill('dialog input[id^="f-nome-"]', "Carta Nova");
  const busca = page.locator('dialog input[role="combobox"]');
  await busca.fill("ny");
  await page.waitForSelector('dialog [role="option"]');
  assert.match(await page.textContent('dialog [role="listbox"]'), /Nyan/i);
  assert.strictEqual(await busca.getAttribute("aria-expanded"), "true");
  await busca.press("Enter");
  assert.match(await page.textContent("dialog .pick-atual"), /Ligado a:/);
  assert.strictEqual(await busca.getAttribute("aria-expanded"), "false");
  await page.click('dialog button:has-text("Desligar do meme")');
  assert.match(await page.textContent("dialog .pick-atual"), /Sem meme ligado/);
  await busca.fill("ny"); await page.waitForSelector('dialog [role="option"]'); await page.click('dialog [role="option"]');
  // vídeo nunca sai do navegador
  await page.setInputFiles('dialog input[type="file"]', { name: "v.mp4", mimeType: "video/mp4", buffer: Buffer.from("xxxx") });
  await page.waitForSelector("#av-erro .aviso");
  assert.match(await page.textContent("#av-erro"), /Vídeo não pode ser enviado/);
  await page.setInputFiles('dialog input[type="file"]', { name: "a.gif", mimeType: "image/gif", buffer: Buffer.from("GIF89a") });
  // GIF (e outros formatos) o painel converte no navegador; um arquivo que não abre como imagem avisa e não sobe
  await page.waitForFunction(() => /Não consegui abrir essa imagem/.test(document.getElementById("av-erro").textContent));
  assert.strictEqual(api.st.uploads, undefined, "nada foi enviado ao servidor");
  // imagem válida
  await page.setInputFiles('dialog input[type="file"]', { name: "c.png", mimeType: "image/png", buffer: PNG1 });
  await page.waitForSelector("dialog .preview img");
  assert.match(await page.textContent("dialog .up-linha"), /Pronta: 20 KB .original 2,0 MB./);
  assert.deepStrictEqual(api.st.uploads, [{ perfil: "carta", ct: "image/png", bytes: PNG1.length }]);
  assert.strictEqual(api.st.log.find((l) => l.p === "/api/admin/uploads/imagem").csrf, "tok-csrf");
  assert.strictEqual(await page.getAttribute("dialog .preview img", "src"), "/midias/carta-aabbccddeeff.webp");
  await page.click('dialog button:has-text("Criar carta")');
  await page.waitForSelector("#av-ok .aviso");
  const post = api.st.log.find((l) => l.m === "POST" && l.p === "/api/admin/cartas");
  assert.strictEqual(post.corpo.imagem, "midias/carta-aabbccddeeff.webp");
  assert.match(post.corpo.meme_id, /^[a-z0-9-]+$/);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("carta: erro do armazenamento aparece como aviso e não muda a imagem", opts, async () => {
  const { ctx, page, api, erros } = await abrir({ uploadErro: 502 });
  await irPara(page, "Cartas e coleções");
  await page.waitForSelector("#p-cartas .item");
  await page.click('#p-cartas .item button:has-text("Editar")');
  await page.setInputFiles('dialog input[type="file"]', { name: "c.png", mimeType: "image/png", buffer: PNG1 });
  await page.waitForFunction(() => /não consegui gravar/.test(document.getElementById("av-erro").textContent));
  assert.match(await page.textContent("dialog .preview"), /Sem imagem/);
  assert.deepStrictEqual(erros.filter((e) => !/502/.test(e)), []);
  await ctx.close();
});

test("meme: o editor de mídias não oferece vídeo-arquivo novo, o botão envia a imagem (perfil meme) e preenche caminho e tamanho; YouTube aceita link", opts, async () => {
  const { ctx, page, api, erros } = await abrir();
  await irPara(page, "Memes");
  await page.waitForSelector("#p-memes .item");
  await page.click('#p-memes button:has-text("Novo meme")');
  await page.click('dialog .tipo-op:has-text("Vídeo")');
  assert.match(await page.textContent('dialog label[for^="f-youtube_id-"]'), /link ou ID do YouTube/i);
  await page.click('dialog button:has-text("Adicionar mídia")');
  assert.strictEqual(!!(await page.$('dialog .midia select option[value="video_arquivo"]')), false, "sem vídeo-arquivo");
  await page.setInputFiles('dialog .midia input[type="file"]', { name: "m.png", mimeType: "image/png", buffer: PNG1 });
  await page.waitForFunction(() => document.querySelector("dialog .midia input[id$=c]").value !== "");
  assert.strictEqual(await page.inputValue("dialog .midia input[id$=c]"), "midias/meme-aabbccddeeff.webp");
  assert.strictEqual(await page.inputValue("dialog .midia input[id$=w]"), "800");
  assert.strictEqual(await page.inputValue("dialog .midia input[id$=a]"), "533");
  assert.strictEqual(api.st.uploads[0].perfil, "meme");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("visão geral: navegação do site (números, gráfico, páginas, origens, dispositivos e memes) troca de período e de tipo; título com HTML vira texto", opts, async () => {
  const { ctx, page, api, erros } = await abrir();
  await page.waitForSelector("#p-visao .barras");
  const txt = await page.textContent("#p-visao");
  assert.match(txt, /Navegação do site/); assert.match(txt, /1\.234/); assert.match(txt, /2 min 00 s/); assert.match(txt, /Google/); assert.match(txt, /Celular/); assert.match(txt, /Início/);
  assert.strictEqual(await page.$$eval("#p-visao .barras span", (n) => n.length), 30);
  assert.ok(await page.$('#p-visao [role="img"][aria-label*="Gráfico"]'));
  await page.waitForSelector("#p-visao .rk-memes li");
  assert.strictEqual(await page.evaluate(() => window.__xss), undefined, "título com HTML não executa");
  assert.match(await page.textContent("#p-visao .rk-memes"), /80 visitas/); assert.match(await page.textContent("#p-visao .rk-memes"), /Oculto/);
  await page.click('#p-visao button:has-text("7 dias")');
  await page.waitForFunction(() => document.querySelector('#p-visao button[aria-pressed="true"]').textContent === "7 dias");
  assert.ok(api.st.log.some((l) => l.p === "/api/admin/analytics" && /periodo=7d/.test(l.q || "") || l.p === "/api/admin/analytics"));
  await page.click('#p-visao button:has-text("Mais clicados")');
  await page.waitForFunction(() => /Nenhum meme com play/.test(document.getElementById("p-visao").textContent));
  assert.match(await page.textContent("#p-visao"), /Nenhum meme com play/);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("sessão que expira no meio (401) leva à tela de entrar", opts, async () => {
  const { ctx, page, api } = await abrir();
  await irPara(page, "Usuários"); await page.waitForSelector("#p-usuarios .item"); await page.waitForLoadState("networkidle"); // "quem alterou" chega logo depois da lista
  await page.waitForTimeout(300); api.st.expirou = true;
  await irPara(page, "Log");
  await page.waitForSelector("text=Sua sessão expirou");
  assert.deepStrictEqual(await abas(page), []);
  await ctx.close();
});

test("celular 390px: sem rolagem horizontal, fonte >= 12px e alvos >= 44px em todas as abas", opts, async () => {
  const { ctx, page, erros } = await abrir({}, { largura: 390 });
  for (const nome of ["Visão geral", "Moderação", "Memepédia", "Personalidades e programas", "Memes", "Cartas e coleções", "Eras", "Sobre e Aviso legal", "Usuários", "Comunidade", "Erros do site", "Mudanças do site", "Log", "MCP"]) {
    await irPara(page, nome);
    await page.waitForTimeout(300);
    await page.waitForFunction(() => !document.querySelector(".spin"));
    const r = await page.evaluate(() => {
      const vis = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
      const pequenos = [...document.querySelectorAll("button, a.b, select, input:not([type=checkbox])")].filter(vis).filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.tagName + ":" + (e.textContent || e.id).trim().slice(0, 20));
      const fontes = [...document.querySelectorAll("#app *")].filter((e) => vis(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).filter((e) => parseFloat(getComputedStyle(e).fontSize) < 12).map((e) => e.tagName + ":" + e.textContent.trim().slice(0, 20));
      return { sobra: document.documentElement.scrollWidth - innerWidth, pequenos, fontes };
    });
    assert.ok(r.sobra <= 0, nome + ": rolagem horizontal " + r.sobra);
    assert.deepStrictEqual(r.pequenos, [], nome + ": alvos pequenos");
    assert.deepStrictEqual(r.fontes, [], nome + ": fonte < 12px");
  }
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

for (const tema of ["light", "dark"]) {
  test(`contraste >= 4,5:1 no tema ${tema} (texto, chips e botões em Moderação e Usuários)`, opts, async () => {
    const { ctx, page } = await abrir({}, { tema, hash: "#moderacao" });
    const medir = () => page.evaluate(() => {
      const rgb = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const [r, g, b, a = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r, g, b, a }; };
      const lum = ({ r, g, b }) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const fundo = (e) => { for (let n = e; n; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c && c.a > 0.95) return c; } return rgb(getComputedStyle(document.body).backgroundColor); };
      const ruins = [];
      for (const e of document.querySelectorAll("#app *, header *")) {
        if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
        const b = e.getBoundingClientRect(); if (!b.width || !b.height || e.disabled) continue;
        const fg = rgb(getComputedStyle(e).color), bg = fundo(e); if (!fg || !bg) continue;
        const L1 = lum(fg), L2 = lum(bg), c = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
        if (c < 4.5) ruins.push(e.tagName + "." + e.className + " '" + e.textContent.trim().slice(0, 20) + "' " + c.toFixed(2));
      }
      return ruins;
    });
    await page.waitForSelector("#p-moderacao .item");
    assert.deepStrictEqual(await medir(), [], "moderação");
    await irPara(page, "Usuários"); await page.waitForSelector("#p-usuarios .item");
    assert.deepStrictEqual(await medir(), [], "usuários");
    await ctx.close();
  });
}

test("MCP: lista chaves de todos os admins (nome com HTML vira texto), sem segredo nem hash, e o llms.txt aparece como texto", opts, async () => {
  const { ctx, page, erros } = await abrir();
  await irPara(page, "MCP");
  await page.waitForSelector("#p-mcp .lista .item");
  const itens = await page.$$eval("#p-mcp .lista .item", (n) => n.map((x) => ({ h: x.querySelector("h3").textContent, txt: x.textContent, revogar: !!x.querySelector("button.bad") })));
  assert.strictEqual(itens.length, 3);
  assert.ok(itens[0].h === "Notebook da Ana" && itens[0].txt.includes("ns_mcp_AbCdEfGh…") && itens[0].txt.includes("Minha") && itens[0].revogar);
  assert.ok(itens[1].h.includes("<img"), "nome com HTML aparece como texto");
  assert.strictEqual(await page.$$eval("#p-mcp .lista img", (n) => n.length), 0, "sem HTML injetado");
  assert.ok(itens[2].txt.includes("Revogada") && !itens[2].revogar, "revogada não tem botão de revogar");
  assert.ok(itens[1].txt.includes("Publicar") && itens[0].txt.includes("nunca"));
  await page.waitForSelector("#p-mcp pre.llms");
  assert.match(await page.textContent("#p-mcp pre.llms"), /Nenhuma ferramenta está ativa ainda: <b>x<\/b>/);
  assert.strictEqual(await page.$$eval("#p-mcp pre.llms b", (n) => n.length), 0);
  assert.ok(await page.isVisible('#p-mcp button:has-text("Copiar")') && await page.isVisible('#p-mcp button:has-text("Baixar llms.txt")'));
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("MCP: criar chave manda CSRF e corpo certo, mostra o segredo uma vez (com comando) e fecha sem guardá-lo", opts, async () => {
  const { ctx, page, api, erros } = await abrir();
  await irPara(page, "MCP");
  await page.waitForSelector("#p-mcp form.form-chave");
  assert.strictEqual(await page.$eval("#p-mcp input[type=checkbox][disabled]", (e) => e.checked), true, "ler vem marcado e fixo");
  await page.fill('#p-mcp input[type=text][maxlength="60"]', "Chave do teste");
  await page.check('#p-mcp .escopos label:has-text("Publicar") input');
  await page.selectOption("#p-mcp select", "30");
  await page.click('#p-mcp button:has-text("Criar chave")');
  await page.waitForSelector("#p-mcp .segredo");
  const req = api.st.log.find((l) => l.m === "POST" && l.p === "/api/admin/mcp/chaves");
  assert.ok(req); assert.strictEqual(req.csrf, "tok-csrf"); assert.match(req.ct, /application\/json/);
  assert.deepStrictEqual(req.corpo, { nome: "Chave do teste", escopos: ["ler", "escrever", "publicar"], dias: 30 });
  const segredo = await page.$eval("#p-mcp .segredo input", (e) => e.value);
  assert.match(segredo, /^ns_mcp_/); assert.strictEqual(await page.$eval("#p-mcp .segredo input", (e) => e.readOnly), true);
  assert.match(await page.textContent("#p-mcp .segredo pre"), /claude mcp add --transport http naosalvo .*\/mcp --header "Authorization: Bearer ns_mcp_/);
  assert.match(await page.textContent("#p-mcp .segredo"), /única vez/);
  await page.waitForSelector('#p-mcp .lista .item:has-text("Chave do teste")');
  await page.click('#p-mcp .segredo button:has-text("Já guardei")');
  assert.strictEqual(await page.$$eval("#p-mcp .segredo", (n) => n.length), 0);
  assert.ok(!(await page.textContent("#p-mcp")).includes(segredo), "o segredo sumiu da tela");
  assert.ok(!(await page.textContent("#p-mcp .lista")).includes("ns_mcp_NoVaChAvx"), "a lista só mostra o prefixo");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("MCP: nome vazio é barrado antes de enviar; limite de chaves e erro de servidor aparecem com a mensagem", opts, async () => {
  const a = await abrir();
  await irPara(a.page, "MCP");
  await a.page.waitForSelector("#p-mcp form.form-chave");
  await a.page.click('#p-mcp button:has-text("Criar chave")');
  assert.match(await a.page.textContent("#p-mcp form .erro"), /Dê um nome/);
  assert.strictEqual(a.api.n(/POST \/api\/admin\/mcp\/chaves/), 0, "nada enviado sem nome");
  await a.ctx.close();
  const b = await abrir({ mcpLimite: true });
  await irPara(b.page, "MCP");
  await b.page.fill('#p-mcp input[type=text][maxlength="60"]', "outra");
  await b.page.click('#p-mcp button:has-text("Criar chave")');
  await b.page.waitForFunction(() => /5 chaves ativas/.test(document.querySelector("#p-mcp form [role=alert]")?.textContent || ""));
  assert.strictEqual(await b.page.$$eval("#p-mcp .segredo", (n) => n.length), 0);
  await b.ctx.close();
  const c = await abrir({ mcpErro: true });
  await irPara(c.page, "MCP");
  await c.page.waitForSelector('#p-mcp .estado.erro:has-text("falha")');
  await c.ctx.close();
});

test("MCP: revogar pede confirmação, manda CSRF e a chave passa a revogada", opts, async () => {
  const { ctx, page, api, erros } = await abrir();
  await irPara(page, "MCP");
  await page.waitForSelector("#p-mcp .lista .item");
  await page.click('#p-mcp .item:has-text("Notebook da Ana") button:has-text("Revogar")');
  await page.waitForSelector("dialog[open]");
  assert.match(await page.textContent("dialog[open]"), /para de funcionar na hora/);
  await page.click('dialog[open] button:has-text("Cancelar")');
  assert.strictEqual(api.n(/DELETE \/api\/admin\/mcp/), 0, "cancelar não revoga");
  await page.click('#p-mcp .item:has-text("Notebook da Ana") button:has-text("Revogar")');
  await page.click('dialog[open] button:has-text("Revogar")');
  await page.waitForSelector('#p-mcp .item:has-text("Notebook da Ana"):has-text("Revogada")');
  const del = api.st.log.find((l) => l.m === "DELETE" && l.p === "/api/admin/mcp/chaves/1");
  assert.ok(del); assert.strictEqual(del.csrf, "tok-csrf");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

// ---------------------------------------------------------------- shell: sidebar agrupada, topbar, gaveta
test("shell: arquivos de CSS por aba existem, estão ligados no index com ?v= e os PNG do Stitch ficam fora do git", () => {
  const html = fs.readFileSync(path.join(RAIZ, "seppzone/index.html"), "utf8");
  for (const aba of ["visao", "moderacao", "memepedia", "usuarios", "memes", "cartas", "eras", "comunidade", "log", "mcp"]) {
    assert.ok(fs.existsSync(path.join(RAIZ, `seppzone/admin-${aba}.css`)), aba);
    assert.ok(html.includes(`/seppzone/admin-${aba}.css?v=`), "ligado: " + aba);
  }
  assert.match(html, /\/seppzone\/admin\.css\?v=\d+/);
  const ign = fs.readFileSync(path.join(RAIZ, ".gitignore"), "utf8");
  assert.match(ign, /docs\/admin-stitch\/\*\.png/);
});

test("shell: abas agrupadas (Moderação, Acervo, Pessoas, Sistema), role=tablist vertical, hash de rota e título da página", opts, async () => {
  const { ctx, page, erros } = await abrir({}, { hash: "#memes" });
  await page.waitForSelector("#p-memes:not([hidden])");
  assert.strictEqual(await page.getAttribute('[role="tablist"]', "aria-orientation"), "vertical");
  const grupos = await page.$$eval(".nav-grupo", (g) => g.map((x) => [(x.querySelector(".nav-rot") || {}).textContent || null, [...x.querySelectorAll('[role="tab"]')].map((t) => t.textContent.trim())]));
  assert.deepStrictEqual(grupos, [
    [null, ["Visão geral"]], ["Moderação", ["Moderação", "Memepédia", "Personalidades e programas"]], ["Acervo", ["Memes", "Cartas e coleções", "Eras", "Sobre e Aviso legal"]],
    ["Pessoas", ["Usuários", "Comunidade"]], ["Sistema", ["Erros do site", "Mudanças do site", "Log", "MCP"]]]);
  assert.strictEqual(await page.textContent("#titulo"), "Memes");
  assert.strictEqual(await page.getAttribute("#t-memes", "aria-selected"), "true");
  await irPara(page, "Eras");
  await page.waitForFunction(() => location.hash === "#eras");
  await page.waitForFunction(() => document.getElementById("titulo").textContent === "Eras");
  assert.strictEqual(await page.textContent("#titulo"), "Eras");
  assert.strictEqual(await page.getAttribute("#t-eras", "aria-controls"), "p-eras");
  // teclado: seta para baixo anda pela lista na ordem visual e muda o hash
  await page.focus("#t-eras"); await page.keyboard.press("ArrowDown");
  await page.waitForFunction(() => location.hash === "#sobre");
  assert.strictEqual(await page.evaluate(() => document.activeElement.id), "t-sobre");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("shell: topbar com usuário, chip de papel, switch de tema e Voltar ao site; moderador só vê o grupo Moderação", opts, async () => {
  const { ctx, page } = await abrir({}, { hash: "#visao" });
  await page.waitForSelector("#quem .chip");
  assert.strictEqual((await page.textContent("#quem")).replace(/\s+/g, " ").trim(), "AnaAdmin");
  assert.strictEqual(await page.getAttribute("#tema", "role"), "switch");
  assert.strictEqual(await page.getAttribute(".bar a.b", "href"), "/");
  await page.click("#tema");
  assert.strictEqual(await page.getAttribute("html", "data-theme"), "dark");
  assert.strictEqual(await page.getAttribute("#tema", "aria-checked"), "true");
  await ctx.close();
  const m = await abrir({ papel: "moderador" });
  await m.page.waitForSelector("#quem .chip");
  assert.match(await m.page.textContent("#quem"), /Moderador/);
  assert.deepStrictEqual(await m.page.$$eval(".nav-rot", (n) => n.map((x) => x.textContent)), ["Moderação"]);
  await m.ctx.close();
});

test("shell: selo da fila de moderação mostra a contagem da API e some se a rota não existe", opts, async () => {
  const a = await abrir({}, { hash: "#visao" });
  await a.page.waitForFunction(() => { const s = document.querySelector("#t-moderacao + .nav-selo"); return s && !s.hidden && s.textContent === "1"; });
  assert.strictEqual(await a.page.getAttribute("#t-moderacao", "aria-describedby"), "bd-moderacao");
  assert.strictEqual(await a.page.textContent("#bd-moderacao"), "1 envio esperando o seu voto");
  assert.strictEqual(await a.page.textContent("#t-moderacao"), "Moderação", "o selo não entra no nome da aba");
  await a.ctx.close();
  const b = await abrir({ modAusente: true }, { hash: "#visao" });
  await b.page.waitForSelector("#t-moderacao");
  await b.page.waitForTimeout(300);
  assert.strictEqual(await b.page.$eval("#t-moderacao + .nav-selo", (s) => s.hidden), true);
  assert.strictEqual(await b.page.getAttribute("#t-moderacao", "aria-describedby"), null);
  await b.ctx.close();
});

test("shell desktop: botão recolhe a sidebar (só ícones, nome acessível mantido) e lembra a escolha", opts, async () => {
  const { ctx, page } = await abrir({}, { hash: "#visao" });
  await page.waitForSelector("#t-visao");
  const larg = () => page.$eval("#side", (e) => Math.round(e.getBoundingClientRect().width));
  assert.ok((await larg()) >= 240);
  await page.click("#recolher-btn");
  await page.waitForFunction(() => document.getElementById("side").getBoundingClientRect().width < 100);
  assert.strictEqual(await page.getAttribute("#recolher-btn", "aria-expanded"), "false");
  assert.strictEqual(await page.getAttribute("#t-moderacao", "title"), "Moderação");
  assert.strictEqual(await page.$eval("#t-moderacao .tab-nome", (e) => e.getBoundingClientRect().width), 1, "texto só para leitor de tela");
  await page.reload(); await page.waitForSelector("#t-visao");
  await page.waitForFunction(() => document.getElementById("side").getBoundingClientRect().width < 100);
  await ctx.close();
});

test("shell celular: sidebar vira gaveta (fora da tela e sem foco), abre pelo botão, fecha com Escape/escolha/fundo e devolve o foco", opts, async () => {
  const { ctx, page } = await abrir({}, { largura: 360, hash: "#visao" });
  await page.waitForSelector("#menu-btn");
  assert.strictEqual(await page.isVisible("#side"), false);
  assert.strictEqual(await page.isVisible("#recolher-btn"), false);
  await page.click("#menu-btn");
  await page.waitForSelector("#side", { state: "visible" });
  assert.strictEqual(await page.getAttribute("#menu-btn", "aria-expanded"), "true");
  assert.strictEqual(await page.evaluate(() => document.activeElement.id), "t-visao");
  await page.keyboard.press("Escape");
  await page.waitForSelector("#side", { state: "hidden" });
  assert.strictEqual(await page.evaluate(() => document.activeElement.id), "menu-btn");
  await page.click("#menu-btn"); await page.click('[role="tab"]:has-text("Log")');
  await page.waitForFunction(() => location.hash === "#log");
  await page.waitForSelector("#side", { state: "hidden" });
  await page.waitForFunction(() => document.getElementById("titulo").textContent === "Log");
  assert.strictEqual(await page.textContent("#titulo"), "Log");
  await page.click("#menu-btn"); await page.click("#scrim", { position: { x: 340, y: 400 } });
  await page.waitForSelector("#side", { state: "hidden" });
  await ctx.close();
});

for (const largura of [360, 768, 1280]) {
  for (const tema of ["light", "dark"]) {
    test(`shell ${largura}px ${tema}: sem rolagem lateral, alvos >= 44px, fonte >= 12px e contraste >= 4,5:1 na sidebar e na topbar`, opts, async () => {
      const { ctx, page, erros } = await abrir({}, { largura, tema, hash: "#visao" });
      await page.waitForSelector("#t-visao", { state: "attached" });
      if (await page.isVisible("#menu-btn")) await page.click("#menu-btn");
      await page.waitForSelector("#side", { state: "visible" });
      await page.waitForTimeout(300);
      const r = await page.evaluate(() => {
        const rgb = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const [r, g, b, a = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r, g, b, a }; };
        const lum = ({ r, g, b }) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
        const fundo = (e) => { for (let n = e; n; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c && c.a > 0.95) return c; } return rgb(getComputedStyle(document.body).backgroundColor); };
        const vis = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
        const ruins = [], pequenos = [], fontes = [];
        for (const e of document.querySelectorAll("#side *, .bar *")) {
          if (!vis(e)) continue;
          if (e.matches("button, a")) { const b = e.getBoundingClientRect(); if (b.height < 43.5 || b.width < 43.5) pequenos.push(e.id || e.textContent.trim().slice(0, 20)); }
          if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
          if (parseFloat(getComputedStyle(e).fontSize) < 12) fontes.push(e.textContent.trim().slice(0, 20));
          const fg = rgb(getComputedStyle(e).color), bg = fundo(e); if (!fg || !bg) continue;
          const L1 = lum(fg), L2 = lum(bg), c = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
          if (c < 4.5) ruins.push(e.className + " '" + e.textContent.trim().slice(0, 20) + "' " + c.toFixed(2));
        }
        return { ruins, pequenos, fontes, sobra: document.documentElement.scrollWidth - innerWidth };
      });
      assert.ok(r.sobra <= 0, "rolagem horizontal " + r.sobra);
      assert.deepStrictEqual(r.pequenos, [], "alvos pequenos");
      assert.deepStrictEqual(r.fontes, [], "fonte < 12px");
      assert.deepStrictEqual(r.ruins, [], "contraste");
      assert.deepStrictEqual(erros, []);
      await ctx.close();
    });
  }
}

// ---------------------------------------------------------------- aba Memes (Stitch): linhas com faixa de situação, filtros em painel
for (const tema of ["claro", "escuro"]) {
  for (const largura of [360, 768, 1280]) {
    test(`memes (${tema}, ${largura}px): linha com faixa por situação, ações >= 44px, sem rolagem horizontal, filtros e ações intactos`, opts, async () => {
      const { ctx, page, erros } = await abrir({}, { largura, tema, hash: "#memes" });
      await page.waitForSelector("#p-memes .meme-lin");
      const r = await page.evaluate(() => {
        const l = [...document.querySelectorAll("#p-memes .meme-lin")];
        return {
          n: l.length, filtros: !!document.querySelector("#p-memes form.mem-filtros[role=search]"),
          classes: l.map((x) => [...x.classList].find((c) => c.startsWith("st-"))),
          botoes: [...document.querySelectorAll("#p-memes .meme-lin .acts .b, #p-memes .mem-filtros .b")].map((b) => b.getBoundingClientRect().height),
          faixa: getComputedStyle(l[0]).borderLeftWidth, rolou: document.documentElement.scrollWidth > innerWidth + 1
        };
      });
      assert.ok(r.n >= 1 && r.filtros);
      assert.ok(r.classes.every((c) => /^st-(publicado|oculto|removido)$/.test(c)), r.classes.join());
      assert.strictEqual(r.faixa, "4px");
      assert.ok(r.botoes.every((a) => a >= 43.5), "alvo de toque " + Math.min(...r.botoes));
      assert.strictEqual(r.rolou, false);
      assert.deepStrictEqual(erros, []);
      await ctx.close();
    });
  }
}

test("memes: selo de cuidado no cadastro (tema + porquê), pergunta quando o texto sugere preconceito e filtro 'Só com selo'", opts, async () => {
  const { ctx, page, api, erros } = await abrir();
  await irPara(page, "Memes");
  await page.waitForSelector("#p-memes .item");
  await page.click('#p-memes button:has-text("Novo meme")');
  await page.click('dialog .tipo-op:has-text("Vídeo")');
  const temas = await page.$$eval('dialog select[id^="f-cuidado_tipo-"] option', (l) => l.map((o) => o.value));
  assert.deepStrictEqual(temas, ["", "racismo", "lgbtfobia", "machismo", "capacitismo", "xenofobia", "intolerancia_religiosa", "gordofobia", "etarismo", "suicidio", "adulto"]);
  await page.fill('dialog input[id^="f-id-"]', "piada-de-baiano");
  await page.fill('dialog input[id^="f-titulo-"]', "Piada de baiano");
  await page.fill('dialog input[id^="f-ano-"]', "2008");
  await page.click('dialog button:has-text("Criar meme")');
  // sem selo e com palavra de alerta: pergunta antes de salvar
  await page.waitForSelector('dialog:has-text("Este meme precisa do selo de cuidado?")');
  assert.match(await page.textContent('dialog:has-text("Este meme precisa do selo de cuidado?")'), /Xenofobia/);
  await page.click('dialog:has-text("Este meme precisa do selo de cuidado?") button:has-text("Cancelar")');
  assert.strictEqual(api.st.log.filter((l) => l.m === "POST" && l.p === "/api/admin/memes").length, 0, "cancelar não salva");
  // +18 também pergunta no painel: "Não" tira o selo, "Sim" mantém; o formulário continua aberto
  const selo = 'dialog select[id^="f-cuidado_tipo-"]'; await page.focus(selo); await page.selectOption(selo, "adulto"); await page.waitForSelector(".cf18[open]"); assert.match(await page.textContent(".cf18"), /Palavrão não é \+18/);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  await page.click(".cf18 [data-nao]"); await page.waitForFunction(() => !document.querySelector(".cf18")); assert.strictEqual(await page.inputValue(selo), "");
  await page.selectOption(selo, "adulto"); await page.click(".cf18 [data-sim]"); await page.waitForFunction(() => !document.querySelector(".cf18")); assert.strictEqual(await page.inputValue(selo), "adulto");
  await page.selectOption('dialog select[id^="f-cuidado_tipo-"]', "xenofobia");
  await page.fill('dialog textarea[id^="f-cuidado_nota-"]', "A piada é sobre o sotaque nordestino.");
  await page.click('dialog button:has-text("Criar meme")');
  await page.waitForSelector("#av-ok .aviso");
  const post = api.st.log.filter((l) => l.m === "POST" && l.p === "/api/admin/memes").at(-1).corpo;
  assert.strictEqual(post.cuidado_tipo, "xenofobia"); assert.strictEqual(post.cuidado_nota, "A piada é sobre o sotaque nordestino.");
  // filtro
  const pedido = page.waitForRequest((r) => /\/api\/admin\/memes\?.*cuidado=1/.test(r.url()));
  await page.selectOption('#p-memes form.filtros select:has(option[value="1"]:text("Só com selo"))', "1");
  await page.click('#p-memes button:has-text("Filtrar")');
  await pedido;
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("memes: data que viralizou presa ao Ano (dia e mês opcionais; sem dia vale o mês) no editar e no criar", opts, async () => {
  const { ctx, page, api, erros } = await abrir();
  await irPara(page, "Memes");
  await page.waitForSelector("#p-memes .item");
  await page.click('#p-memes .item:has-text("Nyan Cat") button:has-text("Editar")');
  await page.waitForSelector("dialog .diames");
  const r = await page.evaluate(() => { const d = document.querySelector("dialog .diames"), [dia, mes] = d.querySelectorAll("select"); return [dia.value, mes.value, d.querySelector(".dm-ano").textContent]; });
  assert.deepStrictEqual(r, ["02", "04", "de 2011"]);
  await page.fill('dialog input[id^="f-ano-"]', "2012");
  assert.strictEqual(await page.textContent("dialog .dm-ano"), "de 2012", "o ano acompanha o campo Ano");
  await page.click('dialog button:has-text("Salvar meme")');
  await page.waitForSelector("#av-ok .aviso");
  assert.deepStrictEqual(api.st.log.filter((l) => l.m === "PATCH").pop().corpo, { ano: 2012, data: "2012-04-02" });
  // novo meme: só o mês
  await page.click('#p-memes button:has-text("Novo meme")');
  await page.click('dialog .tipo-op:has-text("Vídeo")');
  await page.fill('dialog input[id^="f-id-"]', "meme-com-mes");
  await page.fill('dialog input[id^="f-titulo-"]', "Meme com mês");
  assert.ok(await page.$eval("dialog .diames select:first-child", (s) => s.disabled), "sem mês, dia desligado");
  await page.fill('dialog input[id^="f-ano-"]', "2020");
  await page.selectOption('dialog select[id^="f-data-"]', "03");
  await page.click('dialog button:has-text("Criar meme")');
  await page.waitForSelector("#av-ok .aviso");
  const post = api.st.log.filter((l) => l.m === "POST" && l.p === "/api/admin/memes").pop();
  assert.strictEqual(post.corpo.data, "2020-03-01");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

// YouTube de mentira: responde ao "listening" com a duração do vídeo (197 s; 60 s no BBBBBBBBBBB; o CCCCCCCCCCC não toca)
const YT_DURACAO = `<script>const id=location.pathname.split("/").pop();addEventListener("message",e=>{if(JSON.parse(e.data).event!=="listening")return;parent.postMessage(JSON.stringify(id==="CCCCCCCCCCC"?{event:"onError",info:150}:{event:"infoDelivery",info:{duration:id==="BBBBBBBBBBB"?60:197.2}}),"*")})</script>`;
test("duração do vídeo: sem campo para digitar; o painel lê do YouTube, mostra e salva; vídeo que não toca salva sem ela", opts, async () => {
  const { ctx, page, api, erros } = await abrir();
  await ctx.route("https://www.youtube-nocookie.com/**", (r) => r.fulfill({ contentType: "text/html", body: YT_DURACAO }));
  const posts = () => api.st.log.filter((l) => l.m === "POST" && l.p === "/api/admin/memes");
  const novo = async (id, link) => {
    await page.click('#p-memes button:has-text("Novo meme")'); await page.click('dialog .tipo-op:has-text("Vídeo")');
    assert.strictEqual(await page.$$eval("dialog input[id^='f-duracao-'],dialog label", (l) => l.filter((e) => e.tagName === "INPUT" || /Duração/.test(e.textContent)).length), 0, "campo saiu");
    await page.fill('dialog input[id^="f-id-"]', id); await page.fill('dialog input[id^="f-titulo-"]', "Meme " + id); await page.fill('dialog input[id^="f-ano-"]', "2015");
    if (link) await page.fill('dialog input[id^="f-youtube_id-"]', link);
  };
  const criar = async () => { const n = posts().length; await page.click('dialog button:has-text("Criar meme")'); await page.waitForFunction(() => !document.querySelector("dialog[open]")); assert.strictEqual(posts().length, n + 1); return posts().pop().corpo; };
  await irPara(page, "Memes"); await page.waitForSelector("#p-memes .item");
  await novo("com-duracao", "https://www.youtube.com/watch?v=AAAAAAAAAAA&t=5s");
  await page.waitForFunction(() => /Duração do vídeo: 3:17 \(automática\)/.test(document.querySelector("dialog").textContent));
  assert.strictEqual(!!(await page.$('iframe[title="Lendo a duração do vídeo"]')), false, "o vídeo fecha depois de ler");
  assert.strictEqual((await criar()).duracao, 197);
  // salvar logo depois de colar: espera a leitura
  await novo("rapido", "https://youtu.be/BBBBBBBBBBB"); assert.strictEqual((await criar()).duracao, 60);
  await novo("nao-toca", "https://youtu.be/CCCCCCCCCCC"); await page.waitForFunction(() => /Não deu para ler a duração agora/.test(document.querySelector("dialog").textContent)); assert.ok(!("duracao" in (await criar())));
  await novo("sem-link", ""); assert.ok(!("duracao" in (await criar())));
  // editar só o título não mexe na duração; trocar o link manda a do vídeo novo
  const patch = () => api.st.log.filter((l) => l.m === "PATCH" && /^\/api\/admin\/memes\//.test(l.p)).pop();
  const editar = async (f) => { await page.click('#p-memes .item button:has-text("Editar")'); await page.waitForSelector('dialog input[id^="f-titulo-"]'); await f(); await page.click('dialog button:has-text("Salvar meme")'); await page.waitForFunction(() => !document.querySelector("dialog[open]")); return patch().corpo; };
  assert.ok(!("duracao" in (await editar(() => page.fill('dialog input[id^="f-titulo-"]', "Outro nome")))));
  assert.strictEqual((await editar(() => page.fill('dialog input[id^="f-youtube_id-"]', "https://youtu.be/BBBBBBBBBBB"))).duracao, 60);
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

test("novo meme por IMAGEM: escolhe Imagem, só aparecem os campos de imagem; envia do computador ou por link, com a fonte", opts, async () => {
  const { ctx, page, api, erros } = await abrir();
  await irPara(page, "Memes");
  await page.waitForSelector("#p-memes .item");
  await page.click('#p-memes button:has-text("Novo meme")');
  await page.click('dialog .tipo-op:has-text("Imagem")');
  assert.strictEqual(!!(await page.$('dialog input[id^="f-youtube_id-"]')), false, "sem campos de vídeo");
  assert.strictEqual(!!(await page.$('dialog input[id^="f-duracao-"]')), false);
  await page.fill('dialog input[id^="f-id-"]', "meme-de-imagem");
  await page.fill('dialog input[id^="f-titulo-"]', "Meme de imagem");
  await page.fill('dialog input[id^="f-ano-"]', "2011");
  await page.click('dialog button:has-text("Criar meme")');
  await page.waitForFunction(() => /imagem/i.test(document.querySelector("dialog .erro-geral")?.textContent || "") || /obrigat/.test([...document.querySelectorAll("dialog .erro")].map((e) => e.textContent).join(" ")));
  await page.setInputFiles('dialog .img-meme input[type="file"]', { name: "m.png", mimeType: "image/png", buffer: PNG1 });
  await page.waitForSelector("dialog .img-meme-prev img");
  await page.fill('dialog .img-meme input[id$="p"]', "Fulano");
  await page.click('dialog button:has-text("Criar meme")');
  await page.waitForSelector("#av-ok .aviso");
  const post = api.st.log.filter((l) => l.m === "POST" && l.p === "/api/admin/memes").pop();
  assert.strictEqual(post.corpo.tipo, "foto");
  assert.strictEqual(post.corpo.midias[0].caminho, "midias/meme-aabbccddeeff.webp");
  assert.strictEqual(post.corpo.midias[0].credito_por, "Fulano");
  assert.deepStrictEqual(erros, []);
  await ctx.close();
});

for (const largura of [1280, 390]) test(`memes: filtro Tweets (${largura}px) lista, busca, edita só o que mudou, oculta e apaga`, opts, async () => {
  const tw = (id, o) => ({ id, usuario: "fulano", nome: "Fulano", texto: "Tweet " + id, data: "2011-02-0" + id, precisao: "dia", citado: null, contexto: null, apagado: false, adulto: false, nao_oficial: false, foto: null, foto_propria: null, imagem: null, categorias: [], memes: [], conferido: true, status: "publicado", ...o });
  const { page, api, erros, ctx } = await abrir({ tweets: [tw(1, { texto: XSS + " é clássico" }), tw(2, { usuario: "gretchen", nome: "Gretchen", conferido: false, categorias: ["Música"] }), tw(3, { status: "oculto", data: "2019-01-03" })] }, { largura, hash: "#memes" });
  await page.waitForSelector("#p-memes .meme-lin"); const L = page.locator("#p-memes .meme-lin"), n = () => L.count(), chamou = (m) => api.st.log.filter((l) => l.m === m && l.p.startsWith("/api/admin/tweets/")).pop();
  await page.getByLabel("Mostrar").selectOption("tweets"); await page.waitForSelector("#p-memes .tw-lin"); assert.strictEqual(await n(), 3); assert.strictEqual(await page.locator("#p-memes .tw-lin img[src=x]").count(), 0);
  assert.strictEqual(await page.locator("#p-memes .so-meme:visible").count(), 0); assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.ok((await page.$$eval("#p-memes .meme-lin .acts .b", (l) => l.map((b) => b.getBoundingClientRect().height))).every((a) => a >= (largura < 500 ? 44 : 32)));
  await page.getByLabel("Texto, nome ou @").fill("CLASSICO @fulano"); await page.click("#p-memes .mem-filtros [type=submit]"); await page.waitForFunction(() => document.querySelectorAll("#p-memes .meme-lin").length === 1);
  await page.getByLabel("Texto, nome ou @").fill(""); await page.locator("#p-memes .mem-filtros").getByLabel("Situação").selectOption("oculto"); await page.click("#p-memes .mem-filtros [type=submit]"); await page.waitForFunction(() => /2019/.test((document.querySelector("#p-memes .meta") || {}).textContent) && document.querySelectorAll("#p-memes .meme-lin").length === 1);
  await L.first().getByRole("button", { name: "Publicar" }).click(); await page.click("dialog[open] footer [type=submit]"); await page.waitForFunction(() => !document.querySelector("dialog[open]")); assert.deepStrictEqual(chamou("PATCH").corpo, { status: "publicado" });
  await page.locator("#p-memes .mem-filtros").getByLabel("Situação").selectOption(""); await page.click("#p-memes .mem-filtros [type=submit]"); await page.waitForFunction(() => document.querySelectorAll("#p-memes .meme-lin").length === 3);
  await L.nth(0).getByRole("button", { name: "Editar" }).click(); assert.ok(await page.getByLabel("@ do perfil").isDisabled(), "conferido no X: o @ não muda"); await page.getByLabel("Contexto (opcional)").fill("A história"); await page.getByLabel("É +18?").selectOption("sim"); await page.waitForTimeout(150); if (await page.locator("dialog.cf18[open]").count()) await page.locator("dialog.cf18[open] button").last().click(); /* confirmação do +18, quando existe */ await page.click("dialog[open] footer [type=submit]"); await page.waitForFunction(() => !document.querySelector("dialog[open]"));
  assert.deepStrictEqual(chamou("PATCH").corpo, { contexto: "A história", adulto: true }); await page.waitForFunction(() => /Tem contexto/.test((document.querySelector("#p-memes .meme-lin") || {}).textContent));

  await L.nth(1).getByRole("button", { name: "Apagar" }).click(); assert.match(await page.textContent("dialog[open]"), /Não dá para desfazer/); await page.click("dialog[open] footer [type=button]"); assert.strictEqual(chamou("DELETE"), undefined, "cancelar não apaga");
  await L.nth(1).getByRole("button", { name: "Apagar" }).click(); await page.click("dialog[open] footer [type=submit]"); await page.waitForFunction(() => document.querySelectorAll("#p-memes .meme-lin").length === 2); assert.strictEqual(chamou("DELETE").p, "/api/admin/tweets/2");
  await page.getByLabel("Mostrar").selectOption(""); await page.waitForFunction(() => !document.querySelector("#p-memes .tw-lin") && document.querySelector("#p-memes .meme-lin")); assert.deepStrictEqual(erros, []); await ctx.close();
});
