// O site como aplicativo no celular: manifesto e ícones, quem recebe o convite (e quando), Android e iPhone, TV em tela cheia
// só para quem abriu pelo ícone, e o álbum expandido usando a tela inteira.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
let chromium = null;
try { ({ chromium } = require("playwright")); } catch (e) { /* sem playwright: pula */ }
const opts = { skip: chromium ? false : "playwright indisponível", timeout: 90000 };
const ROOT = path.join(__dirname, "..");
const MIME = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".json": "application/json" };
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";
const ANDROID = "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36";

async function abrir({ url = "/index.html", ua = IPHONE, vp = { width: 390, height: 844 }, guarda = {}, app = false, celular = true } = {}, f) {
  const srv = http.createServer((q, r) => {
    const a = path.join(ROOT, decodeURIComponent(new URL(q.url, "http://x").pathname));
    if (!a.startsWith(ROOT) || !fs.existsSync(a) || fs.statSync(a).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { "content-type": MIME[path.extname(a)] || "application/octet-stream" }); fs.createReadStream(a).pipe(r);
  });
  await new Promise((o) => srv.listen(0, "127.0.0.1", o));
  const nav = await chromium.launch();
  try {
    const ctx = await nav.newContext({ viewport: vp, userAgent: ua, isMobile: celular, hasTouch: celular, reducedMotion: "reduce" });
    await ctx.route("**/api/**", (r) => r.fulfill({ status: 404, contentType: "application/json", body: "{}" }));
    await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
    await ctx.addInitScript(([g, app]) => {
      window.__convite = 1;
      localStorage.setItem("ns_convidado", "1");
      for (const k in g) if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(g[k]));
      if (app) Object.defineProperty(navigator, "standalone", { value: true });
    }, [guarda, app]);
    const page = await ctx.newPage(), erros = [];
    page.on("pageerror", (e) => erros.push(e.message));
    await page.goto(`http://127.0.0.1:${srv.address().port}${url}`);
    await page.waitForFunction(() => typeof APP !== "undefined" && document.querySelector("header"));
    await f(page, ctx);
    assert.deepStrictEqual(erros, []);
  } finally { await nav.close(); srv.close(); }
}
const NOV = { ns_novidades: ["envios", "progresso", "sininho", "jogos", "conquistas-19", "redes", "versoes", "pessoas", "todos", "ceu", "tour", "app"] };

test("manifesto: nome curto, abre sem a barra do navegador e os ícones existem no tamanho certo", () => {
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, "manifest.json"), "utf8"));
  assert.strictEqual(m.short_name, "Não Salvo");
  assert.strictEqual(m.display, "standalone");
  assert.ok(m.icons.some((i) => i.purpose === "maskable"), "ícone que o Android recorta em círculo");
  for (const i of [...m.icons, { src: "/app/icone-180.png", sizes: "180x180" }]) {
    const b = fs.readFileSync(path.join(ROOT, i.src));
    assert.strictEqual(`${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`, i.sizes, i.src);
    assert.ok(![4, 6].includes(b[25]), i.src + ": sem transparência (o iPhone pinta de preto)");
  }
  for (const f of ["index.html", "album.html", "memepedia.html", "meme.html", "perfil.html", "linha-do-tempo.html"]) {
    const t = fs.readFileSync(path.join(ROOT, f), "utf8");
    assert.match(t, /rel="manifest" href="\/manifest\.json"/, f);
    assert.match(t, /rel="apple-touch-icon" sizes="180x180" href="\/app\/icone-180\.png"/, f);
    assert.match(t, /apple-mobile-web-app-title" content="Não Salvo"/, f);
  }
});

test("sw.js não guarda nada: só troca o erro de falta de internet por um aviso nosso", () => {
  const s = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
  assert.doesNotMatch(s, /caches/);
  assert.match(s, /mode!=="navigate"/);
  assert.match(s, /navigationPreload/); assert.match(s, /preloadResponse/); // a página não espera o sw.js acordar
});

test("iPhone: o convite espera o 3º dia de visita, ensina os passos e, fechado, volta só depois de 30 dias", opts, async () => {
  await abrir({ guarda: NOV }, async (p) => {
    assert.deepStrictEqual(await p.evaluate(() => [APP.pode(), APP.convida(), JSON.parse(localStorage.ns_app).dias]), [true, false, 1]);
  });
  await abrir({ guarda: { ...NOV, ns_app: { dias: 2, ult: "2026-01-01" } } }, async (p) => {
    assert.strictEqual(await p.evaluate(() => APP.convida()), true);
    // sem servidor no teste, o aviso de conexão fica na tela e o convite espera
    await p.evaluate(() => setInterval(() => document.querySelector("#ecooff")?.remove(), 50));
    await p.waitForSelector(".apc", { timeout: 25000 });
    assert.match(await p.textContent(".apc"), /Compartilhar[\s\S]*Adicionar à Tela de Início[\s\S]*Abrir como App da Web/);
    assert.strictEqual(!!(await p.$(".apc-ir")), false, "no iPhone não existe botão que instala");
    await p.click(".apc-x");
    assert.strictEqual(!!(await p.$(".apc")), false);
    const v = await p.evaluate(() => JSON.parse(localStorage.ns_app));
    assert.strictEqual(v.fechou, 1);
    assert.ok((Date.parse(v.ate) - Date.now()) / 864e5 > 28);
    assert.strictEqual(await p.evaluate(() => APP.convida()), false);
  });
  await abrir({ guarda: { ...NOV, ns_app: { dias: 9, ult: "2026-01-01", fechou: 2, ate: "2026-01-01" } } }, async (p) => {
    assert.strictEqual(await p.evaluate(() => APP.convida()), false, "fechou duas vezes: não aparece mais sozinho");
    assert.strictEqual(await p.evaluate(() => APP.pode()), true, "mas continua no menu");
  });
});

test("quem não recebe: computador, quem já abriu pelo ícone e navegador dentro de outro app", opts, async () => {
  const g = { ...NOV, ns_app: { dias: 5, ult: "2026-01-01" } }, ve = (p) => p.evaluate(() => [APP.pode(), [...document.querySelectorAll("#sub button")].some((b) => /Instalar o app/.test(b.textContent))]);
  await abrir({ guarda: g, celular: false, vp: { width: 1280, height: 800 }, ua: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140.0.0.0 Safari/537.36" }, async (p) => assert.deepStrictEqual(await ve(p), [false, false]));
  await abrir({ guarda: g, app: true }, async (p) => assert.deepStrictEqual(await ve(p), [false, false]));
  await abrir({ guarda: g, ua: IPHONE + " Instagram 380.0" }, async (p) => assert.deepStrictEqual(await ve(p), [false, false]));
  await abrir({ guarda: g }, async (p) => assert.deepStrictEqual(await ve(p), [true, true]));
});

test("Android: o botão usa a instalação do navegador e, instalado, o item some do menu", opts, async () => {
  await abrir({ ua: ANDROID, guarda: { ...NOV, ns_app: { dias: 5, ult: "2026-01-01" } } }, async (p) => {
    assert.strictEqual(await p.evaluate(() => APP.convida()), false, "sem o aviso do navegador não convida sozinho");
    await p.evaluate(() => { const e = new Event("beforeinstallprompt", { cancelable: true }); e.prompt = () => { window.__pediu = 1; }; e.userChoice = Promise.resolve({ outcome: "accepted" }); dispatchEvent(e); window.__barrou = e.defaultPrevented; });
    assert.deepStrictEqual(await p.evaluate(() => [__barrou, APP.convida()]), [true, true]);
    await p.evaluate(() => abrirConviteApp());
    await p.addStyleTag({ content: "#ecooff{display:none!important}" });
    await p.click(".apc-ir");
    await p.waitForFunction(() => window.__pediu === 1 && !APP.pode());
    assert.strictEqual(await p.evaluate(() => [...document.querySelectorAll("#sub button")].some((b) => /Instalar o app/.test(b.textContent))), false);
  });
});

test("Zapeando: tela cheia no app e no computador; cobre a tela, não recarrega o vídeo e, ao sair, volta para a TV", opts, async () => {
  const zap = async (p) => {
    await p.evaluate(() => { document.querySelector("#ecooff")?.remove(); document.querySelector("#jogos").scrollIntoView({ behavior: "instant" }); });
    await p.waitForSelector("#jogos [role=tab]");
    await p.evaluate(() => [...document.querySelectorAll("#jogos [role=tab]")].find((x) => /Zapeando/.test(x.textContent + x.ariaLabel)).click());
    await p.waitForSelector(".jg-tv .jg-rc");
  };
  await abrir({}, async (p) => { await zap(p); assert.strictEqual(!!(await p.$(".jg-exp")), false, "no navegador do celular não tem o botão"); });
  for (const [vp, app] of [[{ width: 390, height: 844 }, true], [{ width: 844, height: 390 }, true], [{ width: 667, height: 375 }, true], [{ width: 1366, height: 768 }, false], [{ width: 1920, height: 1080 }, false], [{ width: 1024, height: 620 }, false]]) await abrir({ app, vp, celular: app }, async (p) => {
    await zap(p);
    await p.evaluate(() => { const f = document.createElement("iframe"); f.className = "prova"; document.querySelector(".jg-tela").prepend(f); });
    await p.waitForTimeout(300);
    await p.evaluate(() => { window.__c = 0; document.querySelector(".prova").onload = () => window.__c++; });
    const antes = await p.evaluate(() => Math.round(document.querySelector(".jg-tv").getBoundingClientRect().left));
    await p.click(".jg-exp");
    await p.waitForTimeout(500);
    const m = await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(), t = r(".jg-tv"), dentro = (s) => { const q = r(s); return q.left >= 0 && q.top >= 0 && q.right <= innerWidth && q.bottom <= innerHeight; };
      return { cobre: [t.left, t.top, t.width, t.height].map(Math.round).join() === [0, 0, innerWidth, innerHeight].join(), rc: dentro(".jg-rc"), tela: dentro(".jg-mold"), bts: Math.min(...[...document.querySelectorAll(".jg-rc button")].map((b) => { const q = b.getBoundingClientRect(); return Math.min(q.width, q.height); })), foco: document.activeElement.className }; });
    assert.ok(m.cobre && m.rc && m.tela, JSON.stringify([vp, m]));
    assert.ok(m.bts >= 34, "botões do controle no tamanho do dedo: " + m.bts);
    assert.strictEqual(m.foco, "jg-sai");
    if (!app) assert.ok(await p.evaluate(() => !!document.fullscreenElement), "tela cheia do navegador");
    if (vp.width === 1920) await p.keyboard.press("Escape"); else await p.click(".jg-sai");
    await p.waitForTimeout(500);
    const d = await p.evaluate(() => ({ c: window.__c, cheia: document.querySelector(".jg-tv").classList.contains("cheia"), aba: document.querySelector("#jogos [role=tab][aria-selected=true]").textContent, x: Math.round(document.querySelector(".jg-tv").getBoundingClientRect().left) }));
    assert.strictEqual(d.c, 0, "o vídeo não recarrega");
    assert.strictEqual(d.cheia, false);
    assert.match(d.aba, /Zapeando/);
    assert.ok(Math.abs(d.x - antes) <= 2, `a TV continua no lugar: ${antes} e ${d.x}`);
  });
});

test("álbum expandido deitado: o fundo ocupa a tela toda e os botões desviam da câmera", opts, async () => {
  await abrir({ url: "/album.html", vp: { width: 844, height: 390 } }, async (p) => {
    await p.waitForFunction(() => typeof abrirMesa === "function" && typeof mesaAbriu === "function");
    const c = await p.context().newCDPSession(p);
    await p.evaluate(() => abrirMesa());
    await c.send("Emulation.setSafeAreaInsetsOverride", { insets: { left: 59, right: 59 } });
    await p.waitForFunction(() => document.querySelector("#btAnt").getBoundingClientRect().left >= 59, null, { timeout: 5000 }).catch(() => {}); // o navegador aplica no quadro seguinte
    const m = await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); return { vp: document.querySelector("meta[name=viewport]").content, w: r("#mesa").width, ant: r("#btAnt").left, fecha: innerWidth - r("#btFechar").right, le: r("#livro").left - r("#btAnt").right, ld: r("#btProx").left - r("#livro").right, nome: document.querySelector("#btFechar").getAttribute("aria-label") }; });
    assert.match(m.vp, /viewport-fit=cover/);
    assert.strictEqual(m.w, 844);
    assert.ok(m.ant >= 59 && m.fecha >= 59, JSON.stringify(m));
    assert.ok(m.le >= 0 && m.ld >= 0, "botões não ficam em cima do livro: " + JSON.stringify(m));
    assert.strictEqual(m.nome, "Fechar álbum");
    await p.evaluate(() => fecharMesa());
    assert.doesNotMatch(await p.getAttribute("meta[name=viewport]", "content"), /viewport-fit/);
  });
});

test("Zapeando no app: com a TV ligada a tela do celular não apaga; desligar, sair da TV ou do app solta", opts, async () => {
  for (const app of [true, false]) await abrir({ app }, async (p) => {
    await p.route("**/*youtube*/**", (r) => r.fulfill({ contentType: "text/html", body: "<p>tv</p>" }));
    await p.evaluate(() => {
      window.__on = 0; window.__pedidos = 0;
      const lock = { request: async () => { window.__pedidos++; window.__on++; const t = new EventTarget(); let solto = false; t.release = async () => { if (solto) return; solto = true; window.__on--; t.dispatchEvent(new Event("release")); }; window.__sistema = () => t.release(); return t; } };
      Object.defineProperty(navigator, "wakeLock", { value: lock, configurable: true });
      window.__olho = (h) => { Object.defineProperty(document, "hidden", { value: h, configurable: true }); document.dispatchEvent(new Event("visibilitychange")); };
      document.querySelector("#ecooff")?.remove(); document.querySelector("#jogos").scrollIntoView({ behavior: "instant" });
    });
    await p.waitForSelector("#jogos [role=tab]"); const aba = (n) => p.evaluate((n) => [...document.querySelectorAll("#jogos [role=tab]")].find((x) => x.textContent.includes(n)).click(), n);
    await aba("Zapeando"); await p.waitForSelector(".jg-tv .jg-rc"); const on = async () => { await p.waitForTimeout(250); return p.evaluate(() => window.__on); }, liga = () => p.evaluate(() => document.querySelector(".jg-pw").click());
    assert.strictEqual(await on(), 0, "desligada"); await liga();
    if (!app) { assert.strictEqual(await on(), 0, "no navegador comum não mexe"); return; }
    assert.strictEqual(await on(), 1); await p.evaluate(() => document.querySelector('[data-r="v+"]').click()); assert.strictEqual(await on(), 1, "um pedido só");
    await p.evaluate(() => { window.__olho(true); window.__sistema(); }); assert.strictEqual(await on(), 0, "saiu do app"); await p.evaluate(() => window.__olho(false)); assert.strictEqual(await on(), 1, "voltou");
    await aba("Copa"); assert.strictEqual(await on(), 0, "foi para outro jogo"); await aba("Zapeando"); assert.strictEqual(await on(), 1);
    await liga(); assert.strictEqual(await on(), 0, "desligou");
  });
});
