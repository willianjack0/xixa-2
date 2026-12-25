// Visual "do céu ao inferno": nuvens, rochas, fumaça e fogo (ceu.js/ceu.css + rodapé do theme.css) e o papiro do "Hoje na história".
// Precisa do Playwright (sem ele os testes são pulados). node --test tests/front-ceu-inferno.test.js
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
let chromium = null;
for (const m of [process.env.PLAYWRIGHT_MODULE, "playwright"]) { if (!m) continue; try { ({ chromium } = require(m)); break; } catch { /* tenta o próximo */ } }
const RAIZ = path.join(__dirname, "..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const opts = { skip: chromium ? false : "playwright não instalado" };
let srv, base, nav; const pedidos = [];
test.before(async () => {
  if (!chromium) return;
  srv = await new Promise((ok) => { const s = http.createServer((q, r) => {
    const u = decodeURIComponent(new URL(q.url, "http://x").pathname), a = path.join(RAIZ, u); pedidos.push(u);
    if (!a.startsWith(RAIZ) || !fs.existsSync(a) || fs.statSync(a).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { "content-type": MIME[path.extname(a)] || "application/octet-stream" }); fs.createReadStream(a).pipe(r);
  }).listen(0, "127.0.0.1", () => ok(s)); });
  base = `http://127.0.0.1:${srv.address().port}`;
  nav = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
});
test.after(async () => { await nav?.close(); srv?.close(); });
async function abrir({ w = 1280, tema = "light", url = "index.html", mov = "no-preference", dia } = {}) {
  const ctx = await nav.newContext({ viewport: { width: w, height: 850 }, reducedMotion: mov });
  await ctx.addInitScript((t) => { try { localStorage.setItem("ns_theme", t); } catch { /* sem storage */ } }, tema);
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  const page = await ctx.newPage(), erros = [];
  if (dia) await page.clock.setFixedTime(new Date(dia + "T12:00:00")); // a página inicial muda com o dia (com ou sem meme na data)
  page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(`${base}/${url}`); await page.waitForSelector("#today .folha"); await page.waitForTimeout(400);
  return { page, erros, fechar: () => ctx.close() };
}

// papiro: nada pode passar da borda rasgada (o "há N anos" já saiu por baixo). Confere os cantos de cada texto contra o alfa da arte.
for (const [w, url] of [[1280, "index.html"], [1280, "index.html?ala=lgbt"], [390, "index.html"], [390, "index.html?ala=lgbt"], [320, "index.html"]]) {
  test(`papiro ${w}px ${url}: mês, dia, ano e "há N anos" ficam dentro do papel, com 4px de folga`, opts, async () => {
    const { page, fechar } = await abrir({ w, url });
    const fora = await page.evaluate(async () => {
      const im = new Image(); im.src = "/tema/papiro.webp"; await im.decode();
      const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0);
      const box = document.querySelector("#today"), ruins = [];
      const casos = [["setembro", "28", "2003", "há 23 anos"], ["fevereiro", "20", "2000", "há 26 anos"], ["Do acervo", "2006", null, "há 20 anos"]];
      for (const [mes, dia, ano, ha] of casos) {
        box.querySelector(".hj-slide,.folha").closest("#today").querySelector(".folha").outerHTML =
          `<div class="folha"><small>${mes}</small><b${ano ? "" : ' class="a4"'}>${dia}</b>${ano ? `<em>${ano}</em>` : ""}<span class="ago-b">${ha}</span></div>`;
        const f = box.querySelector(".folha"); f.style.transform = "none"; f.style.transition = "none"; const F = f.getBoundingClientRect();
        for (const e of f.children) {
          const r = document.createRange(); r.selectNodeContents(e); const t = e.matches(".ago-b") ? e.getBoundingClientRect() : r.getBoundingClientRect(), g = 4;
          // a caixa da letra tem sobra em cima e embaixo: para os números vale o miolo dela
          const corte = e.matches(".ago-b") ? 0 : t.height * .18;
          for (const [px, py] of [[t.left - g, t.top + corte], [t.right + g, t.top + corte], [t.left - g, t.bottom - corte + (corte ? 0 : g)], [t.right + g, t.bottom - corte + (corte ? 0 : g)]]) {
            const X = Math.round((px - F.left) / F.width * im.width), Y = Math.round((py - F.top) / F.height * im.height);
            const a = X < 0 || Y < 0 || X >= im.width || Y >= im.height ? 0 : x.getImageData(X, Y, 1, 1).data[3];
            if (a < 250) ruins.push(`${e.textContent} (${X},${Y})`);
          }
        }
      }
      return ruins;
    });
    assert.deepStrictEqual(fora, []);
    await fechar();
  });
}

test("papiro: letras escuras no papel e brancas na etiqueta, nos dois temas (contraste 7:1 ou mais)", opts, async () => {
  for (const tema of ["light", "dark"]) {
    const { page, fechar } = await abrir({ tema });
    const r = await page.evaluate(() => {
      const L = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map((n) => { n /= 255; return n <= .03928 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
      const cr = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
      const papel = "rgb(235,222,180)", s = getComputedStyle(document.querySelector("#today .ago-b"));
      return [...document.querySelectorAll("#today .folha :is(small,b,em)")].map((e) => cr(getComputedStyle(e).color, papel)).concat(cr(s.color, s.backgroundColor));
    });
    assert.ok(Math.min(...r) >= 7, `${tema}: ${r.map((n) => n.toFixed(1))}`);
    await fechar();
  }
});

test("home: céu, descida e rochas atrás do conteúdo, no lugar certo e sem receber clique", opts, async () => {
  const { page, erros, fechar } = await abrir();
  const r = await page.evaluate(() => {
    const y = (s) => { const b = document.querySelector(s).getBoundingClientRect(); return [b.top + scrollY, b.bottom + scrollY]; };
    return { nuvens: document.querySelectorAll(".ceu .cm").length, raios: !!document.querySelector(".ceu .rays"), limiar: y(".limiar"), facts: y(".facts"), rod: y(".ft-band"), meio: y(".meio"),
      clique: [".ceu", ".meio", ".limiar", ".ft-inferno"].map((s) => getComputedStyle(document.querySelector(s)).pointerEvents), oculto: [".ceu", ".meio", ".limiar", ".ft-inferno"].every((s) => document.querySelector(s).getAttribute("aria-hidden") === "true"), sobra: document.documentElement.scrollWidth - innerWidth };
  });
  assert.strictEqual(r.nuvens, 4); assert.ok(r.raios, "os raios do logo continuam");
  assert.ok(r.limiar[0] < r.facts[0] && Math.abs(r.limiar[1] - r.rod[0]) <= 1, "rochas encostam no rodapé");
  assert.ok(Math.abs(r.meio[1] - r.rod[0]) <= 1, "sem vão antes do rodapé");
  assert.deepStrictEqual(r.clique, ["none", "none", "none", "none"]); assert.ok(r.oculto); assert.ok(r.sobra <= 0, "sem rolagem para o lado");
  assert.deepStrictEqual(erros, []);
  await fechar();
});

test("a fumaça se mexe; com movimento reduzido tudo fica parado (e continua desenhado)", opts, async () => {
  const foto = (page) => page.evaluate(() => { const c = document.querySelector(".fumaca"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let h = 0, n = 0; for (let i = 3; i < d.length; i += 44) { if (d[i]) n++; h = (h * 31 + d[i] + d[i - 1]) | 0; } return { h, n }; });
  for (const mov of ["no-preference", "reduce"]) {
    const { page, fechar } = await abrir({ mov });
    await page.evaluate(() => document.querySelector(".facts").scrollIntoView()); await page.waitForTimeout(300);
    const a = await foto(page); await page.waitForTimeout(500); const b = await foto(page);
    assert.ok(a.n > 100, "fumaça desenhada");
    assert.strictEqual(a.h !== b.h, mov === "no-preference");
    if (mov === "reduce") assert.deepStrictEqual(await page.evaluate(() => [".ceu .cm", ".rays", ".fogo"].map((s) => getComputedStyle(document.querySelector(s))[s === ".fogo" ? "backgroundImage" : "animationName"].replace(/.*tema\//, "").replace(/".*/, ""))), ["none", "none", "fogo-hd-parado.webp"]);
    await fechar();
  }
});

// o fundo destes textos é desenhado atrás (não é ancestral deles): mede pelos pixels da tela, com o texto escondido e a cena parada
for (const w of [390, 820, 1280]) test(`textos sobre as rochas ${w}px: contraste 4,5:1 com o que está atrás (pior caso de cada letra)`, opts, async () => {
  for (const [tema, url] of [["light", "index.html"], ["dark", "index.html"], ["light", "index.html?ala=lgbt"], ["dark", "index.html?ala=lgbt"]]) {
    const { page, fechar } = await abrir({ w, tema, url, mov: "reduce" });
    await page.evaluate(() => { const b = document.querySelector(".facts").getBoundingClientRect(); scrollTo(0, b.top + scrollY - 120); }); await page.waitForTimeout(300);
    const L = await page.evaluate(() => [...document.querySelectorAll(".facts b,.facts span,.note")].flatMap((e) => { const g = document.createRange(); g.selectNodeContents(e); return [...g.getClientRects()].filter((r) => r.width > 4).map((r) => ({ t: e.textContent.slice(0, 20), x: r.x, y: r.y, w: r.width, h: r.height, cor: getComputedStyle(e).color })); }));
    await page.addStyleTag({ content: ".facts *,.note{transition:none!important;color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important}" });
    await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
    const img = (await page.screenshot()).toString("base64");
    const ruins = await page.evaluate(async ([img, L]) => {
      const i = new Image(); i.src = "data:image/png;base64," + img; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const x = c.getContext("2d"); x.drawImage(i, 0, 0);
      const lum = (v) => { v = v.map((n) => { n /= 255; return n <= .03928 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
      const out = [];
      for (const r of L) { if (r.y + r.h > innerHeight) continue; const d = x.getImageData(r.x, r.y, r.w, r.h).data, l = []; for (let k = 0; k < d.length; k += 4) l.push(lum([d[k], d[k + 1], d[k + 2]])); l.sort((a, b) => a - b); // 98%: uma brasa de poucos pixels não conta
        const pior = l[Math.floor(l.length * .98)], cr = (lum(r.cor.match(/[\d.]+/g).slice(0, 3).map(Number)) + .05) / (pior + .05); if (cr < 4.5) out.push(`${r.t} ${cr.toFixed(2)}`); }
      return out;
    }, [img, L]);
    assert.ok(L.length >= 8); assert.deepStrictEqual(ruins, [], `${tema} ${url}`);
    await fechar();
  }
});

test("bateria: a fumaça só é desenhada quando está na tela, em poucas vezes por segundo e em telas pequenas", opts, async () => {
  const { page, fechar } = await abrir({ w: 390 });
  await page.evaluate(() => { window.__n = 0; const o = CanvasRenderingContext2D.prototype.clearRect; CanvasRenderingContext2D.prototype.clearRect = function (...a) { if (this.canvas.matches(".fumaca")) window.__n++; return o.apply(this, a); }; });
  const conta = async (ms) => { await page.evaluate(() => { window.__n = 0; }); await page.waitForTimeout(ms); return page.evaluate(() => window.__n / 2); }; // 2 telas por quadro
  assert.strictEqual(await conta(600), 0, "no topo da página fica parada");
  await page.evaluate(() => document.querySelector(".facts").scrollIntoView()); await page.waitForTimeout(400);
  const n = await conta(1000); assert.ok(n >= 3 && n <= 17, "quadros por segundo: " + n);
  const area = await page.evaluate(() => [...document.querySelectorAll(".fumaca")].reduce((t, c) => t + c.width * c.height, 0)); assert.ok(area < 200000, "área desenhada " + area);
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(400);
  assert.strictEqual(await conta(600), 0, "voltou ao topo: para de novo");
  await fechar();
});

test("trocar o tema redesenha o céu (estrelas só no noturno), sem duplicar nada", opts, async () => {
  const { page, fechar } = await abrir();
  const ver = () => page.evaluate(() => ({ est: document.querySelectorAll(".est").length, pisca: document.querySelectorAll(".pisca").length, n: document.querySelectorAll(".ceu,.meio,.limiar,.rays-wrap").length }));
  assert.deepStrictEqual(await ver(), { est: 0, pisca: 0, n: 4 });
  await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; }); await page.waitForTimeout(200);
  assert.deepStrictEqual(await ver(), { est: 1, pisca: 12, n: 4 });
  await page.evaluate(() => { document.documentElement.dataset.theme = "light"; }); await page.waitForTimeout(200);
  assert.deepStrictEqual(await ver(), { est: 0, pisca: 0, n: 4 });
  await fechar();
});

test("noite: sem lua nem constelações; as estrelas que brilham ficam fora dos textos", opts, async () => {
  for (const dia of ["2026-12-21", "2026-12-22"]) for (const [w, url] of [[1280, "index.html"], [1280, "index.html?ala=lgbt"], [1500, "index.html"], [1900, "index.html"], [1000, "index.html"], [820, "index.html"], [390, "index.html"], [390, "index.html?ala=lgbt"], [320, "index.html"]]) {
    const { page, fechar } = await abrir({ w, url, tema: "dark", dia });
    const r = await page.evaluate(() => {
      const E = [...document.querySelectorAll(".pisca")].filter((e) => getComputedStyle(e).display !== "none" && getComputedStyle(e).visibility !== "hidden"), bate = [], it = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const D = E.map((e) => { const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2, parseFloat(getComputedStyle(e).width) * .3]; });
      while (it.nextNode()) { const n = it.currentNode; if (!n.data.trim() || n.parentElement.closest("script,style,.ceu,.ala-faixa") || !n.parentElement.offsetParent || getComputedStyle(n.parentElement).visibility === "hidden") continue; const g = document.createRange(); g.selectNodeContents(n); for (const b of g.getClientRects()) if (D.some(([x, y, d]) => Math.hypot(Math.max(b.left - x, 0, x - b.right), Math.max(b.top - y, 0, y - b.bottom)) < d)) bate.push(n.data.trim().slice(0, 30)); }
      return { bate, n: E.length, lua: document.querySelectorAll(".lua").length, linhas: document.querySelectorAll(".noite path").length };
    });
    assert.deepStrictEqual(r.bate, [], `${dia} ${w}px ${url}`); assert.ok(r.n >= 6, `${w}px: ${r.n} estrelas`);
    assert.strictEqual(r.lua, 0); assert.strictEqual(r.linhas, 1, "só a estrela cadente");
    await fechar();
  }
});

test("noite: as estrelas brilham uma de cada vez, todas antes de repetir; quietas com movimento reduzido", opts, async () => {
  const { page, fechar } = await abrir({ w: 390, tema: "dark" });
  const r = await page.evaluate(async () => {
    const E = [...document.querySelectorAll(".pisca")], ordem = [], vis = E.filter((e) => e.style.visibility !== "hidden" && e.getClientRects().length).length; let max = 0, ant = null;
    const fim = performance.now() + 1250 * (vis + 1);
    while (performance.now() < fim) { const b = E.filter((e) => e.classList.contains("brilha")); max = Math.max(max, b.length); if (b[0] && b[0] !== ant) ordem.push(E.indexOf(b[0])); ant = b[0] || null; await new Promise((k) => setTimeout(k, 25)); }
    return { max, ordem, vis };
  });
  assert.strictEqual(r.max, 1, "nunca duas juntas"); assert.ok(r.ordem.length >= r.vis - 1, JSON.stringify(r)); const k = r.ordem.slice(0, r.vis - 1); assert.strictEqual(new Set(k).size, k.length, "sem repetir antes da hora");
  await page.emulateMedia({ reducedMotion: "reduce" }); await page.evaluate(() => { document.documentElement.dataset.theme = "light"; }); await page.waitForTimeout(200); await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; }); await page.waitForTimeout(1600);
  assert.strictEqual(await page.locator(".brilha").count(), 0);
  await fechar();
});

test("ala LGBTQIAPN+: nuvens com arco-íris e fogo nas cores da bandeira; fora dela, não", opts, async () => {
  for (const [url, sim] of [["index.html?ala=lgbt", true], ["index.html", false]]) {
    const { page, fechar } = await abrir({ url });
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await page.waitForTimeout(300);
    const r = await page.evaluate(() => ({ nuvem: getComputedStyle(document.querySelector(".ceu .perto"), "::after").mixBlendMode === "multiply", fogo: getComputedStyle(document.querySelector(".ft-inferno .fogo"), "::after").mixBlendMode === "hue" }));
    assert.deepStrictEqual(r, { nuvem: sim, fogo: sim });
    await fechar();
  }
});

// as nuvens andam por trás dos textos do topo: mede em várias posições delas. Letra grande precisa de 3:1; o resto, 4,5:1
for (const w of [390, 1280, 1900]) test(`textos sobre as nuvens ${w}px: contraste bom com as nuvens em qualquer posição`, opts, async () => {
  for (const [tema, url] of [["light", "index.html"], ["dark", "index.html"], ["light", "index.html?ala=lgbt"], ["dark", "index.html?ala=lgbt"]]) {
    const { page, fechar } = await abrir({ w, tema, url, mov: "reduce", dia: "2026-12-22" }); // dia sem meme: aparece também o aviso
    await page.setViewportSize({ width: w, height: 1000 }); await page.waitForTimeout(200);
    await page.evaluate(() => document.querySelectorAll("body *").forEach((e) => { if (getComputedStyle(e).position === "fixed") e.style.display = "none"; })); // avisos flutuantes (sem servidor no teste)
    await page.addStyleTag({ content: ".ceu .cm{--x:var(--teste,0px)!important}" });
    const L = await page.evaluate(() => [...document.querySelectorAll(".hero h1,.hero h1 em,.hero-sub,#today .hj-nota,#today h3,#today .hj-corpo p,#today .lnk")].flatMap((e) => { const g = document.createRange(), s = getComputedStyle(e), px = parseFloat(s.fontSize), min = px >= 24 || (px >= 18.6 && +s.fontWeight >= 700) ? 3 : 4.5; return [...e.childNodes].filter((n) => n.nodeType === 3 && n.data.trim()).flatMap((n) => { g.selectNodeContents(n); return [...g.getClientRects()].filter((r) => r.width > 4).map((r) => ({ t: e.textContent.slice(0, 20), x: r.x, y: r.y, w: r.width, h: r.height, min, cor: s.color })); }); }));
    await page.addStyleTag({ content: ".top *{transition:none!important;color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important}" });
    for (const pos of [0, -273, -547, -820, -1093, -1367]) {
      await page.evaluate((v) => { document.documentElement.style.setProperty("--teste", v + "px"); return new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))); }, pos);
      const img = (await page.screenshot()).toString("base64");
      const ruins = await page.evaluate(async ([img, L]) => {
        const i = new Image(); i.src = "data:image/png;base64," + img; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const x = c.getContext("2d"); x.drawImage(i, 0, 0);
        const lum = (v) => { v = v.map((n) => { n /= 255; return n <= .03928 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }, cr = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05), out = [];
        for (const r of L) { if (r.y + r.h > innerHeight) continue; const d = x.getImageData(r.x, r.y, r.w, r.h).data, l = []; for (let k = 0; k < d.length; k += 4) l.push(lum([d[k], d[k + 1], d[k + 2]])); l.sort((a, b) => a - b);
          const cor = lum(r.cor.match(/[\d.]+/g).slice(0, 3).map(Number)), pior = Math.min(cr(cor, l[Math.floor(l.length * .02)]), cr(cor, l[Math.floor(l.length * .98)])); if (pior < r.min) out.push(`${r.t} ${pior.toFixed(2)} (mínimo ${r.min})`); }
        return out;
      }, [img, L]);
      assert.ok(L.length >= 4); assert.deepStrictEqual(ruins, [], `${tema} ${url}, nuvens em ${pos}px`);
    }
    await fechar();
  }
});

test("textos de apoio do topo: mesma cor, peso normal e menores que os títulos", opts, async () => {
  for (const w of [390, 1280]) for (const tema of ["light", "dark"]) {
    const { page, fechar } = await abrir({ w, tema, dia: "2026-12-22" });
    const [a, b, t] = await page.evaluate(() => [".hero-sub", ".hj-nota", ".hoje-top .sec-title"].map((s) => { const c = getComputedStyle(document.querySelector(s)); return { cor: c.color, peso: c.fontWeight, px: parseFloat(c.fontSize) }; }));
    assert.strictEqual(a.cor, b.cor); assert.notStrictEqual(a.cor, t.cor); assert.deepStrictEqual([a.peso, b.peso], ["500", "500"]); assert.ok(a.px < t.px && b.px < t.px && b.px >= 14);
    await fechar();
  }
});

test("nuvens: só as imagens do tema em uso são baixadas, e as do Juízo Final esperam ele aparecer", opts, async () => {
  for (const [tema, sim, nao] of [["light", "claro", "escuro"], ["dark", "escuro", "claro"]]) {
    pedidos.length = 0; const { page, fechar } = await abrir({ tema }); await page.waitForTimeout(400);
    const n = pedidos.filter((u) => u.startsWith("/tema/nuvem-")).sort();
    assert.deepStrictEqual(n, ["frente", "longe", "meio", "soltas"].map((c) => `/tema/nuvem-${c}-${sim}.webp`)); assert.ok(!n.some((u) => u.includes(nao)));
    await fechar();
  }
});

test("o fogo do rodapé só é baixado quando a pessoa chega perto dele", opts, async () => {
  pedidos.length = 0;
  const { page, fechar } = await abrir();
  assert.ok(!pedidos.includes("/tema/fogo-hd-cel.webp"), "não baixa no topo da página");
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); for (let i = 0; i < 40 && !pedidos.includes("/tema/fogo-hd-cel.webp"); i++) await page.waitForTimeout(100);
  assert.ok(pedidos.includes("/tema/fogo-hd-cel.webp"));
  await fechar();
});

test("veias de lava: o clarão laranja pulsa e, com menos movimento, fica parado", opts, async () => {
  assert.ok(fs.existsSync(path.join(__dirname, "..", "tema", "lava-brilho.svg")));
  for (const reducedMotion of ["no-preference", "reduce"]) {
    const ctx = await nav.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion }); await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
    await ctx.addInitScript(() => localStorage.setItem("ns_convidado", "1")); const page = await ctx.newPage(); await page.goto(base + "/index.html"); await page.waitForSelector(".limiar .rochas.e", { state: "attached" });
    const r = await page.evaluate(() => { const c = getComputedStyle(document.querySelector(".limiar .rochas.e"), "::before"); return [c.animationName, /lava-brilho\.svg/.test(c.backgroundImage)]; });
    assert.deepStrictEqual(r, [reducedMotion === "reduce" ? "none" : "ceuBrasa", true]); await ctx.close();
  }
});

test("nuvens dos cantos dos memes: a mesma arte das do topo, um lado mais alto que o outro, sem rolagem para o lado", opts, async () => {
  for (const [w, tema] of [[1440, "light"], [360, "dark"]]) {
    const { page, erros, fechar } = await abrir({ w, tema }); await page.waitForSelector(".meio .canto b");
    const r = await page.evaluate(() => { const q = (s) => [...document.querySelectorAll(s)].map((e) => { const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, w: b.width, h: b.height, bg: getComputedStyle(e).backgroundImage }; });
      return { e: q(".meio .canto.e b"), d: q(".meio .canto.d b"), velhas: document.querySelectorAll(".meio svg.canto").length, sobra: document.documentElement.scrollWidth - innerWidth, W: innerWidth }; });
    assert.strictEqual(r.velhas, 0); assert.strictEqual(r.e.length + r.d.length, 4);
    for (const n of [...r.e, ...r.d]) { assert.match(n.bg, tema === "dark" ? /solta-(grande|media)-escuro/ : /solta-(grande|media)-claro/); assert.ok(n.w > 60 && n.h > 30); }
    assert.ok(r.e.every((n) => n.l < 0 && n.r > 0) && r.d.every((n) => n.r > r.W && n.l < r.W), "saem de cada borda da tela");
    assert.ok(r.d[0].t - r.e[0].t >= 40, "o lado direito fica mais para baixo"); assert.ok(r.sobra <= 0); assert.deepStrictEqual(erros, []); await fechar();
  }
});

test("página de categoria: céu leve atrás da lista (sol e pássaros de dia; lua e estrelas à noite), sem clique e sem rolagem para o lado", opts, async () => {
  for (const [w, tema] of [[1440, "light"], [1440, "dark"], [360, "light"], [360, "dark"]]) {
    const ctx = await nav.newContext({ viewport: { width: w, height: 850 } }); await ctx.addInitScript((t) => { try { localStorage.setItem("ns_theme", t); } catch { /* sem storage */ } }, tema);
    await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort()); const page = await ctx.newPage(), erros = []; page.on("pageerror", (e) => erros.push(e.message));
    await page.goto(`${base}/index.html?categoria=zoeira`); await page.waitForSelector(".ltp"); await page.waitForSelector(".ceu-lista .trecho", { state: "attached" }); await page.waitForTimeout(400);
    const r = await page.evaluate(() => { const c = document.querySelector(".ceu-lista"), n = (s) => c.querySelectorAll(s).length, b = (s) => document.querySelector(s).getBoundingClientRect(), a = b(".ceu-lista .astro"), k = b(".ltp"), v = b(".lt-volta");
      return { clique: getComputedStyle(c).pointerEvents, oculto: c.getAttribute("aria-hidden"), nuvens: n(".canto"), pass: n(".passaros"), est: n(".pisca"), pesado: document.querySelectorAll(".ceu,.meio,.limiar,.fumaca").length, alt: Math.abs(c.getBoundingClientRect().bottom - b(".ft-band").top), trechos: n(".trecho"), precisa: Math.ceil(c.offsetHeight / 900),
        astro: a.top < k.top && a.bottom > k.top && a.right - a.width * .2 <= k.right /* o disco; o halo pode passar */, sobra: document.documentElement.scrollWidth - innerWidth,
        volta: [...c.querySelectorAll(".pisca")].some((e) => { const x = e.getBoundingClientRect(); return x.right > v.left && x.left < v.right && x.bottom > v.top && x.top < v.bottom; }) }; });
    assert.strictEqual(r.clique, "none"); assert.strictEqual(r.oculto, "true"); assert.strictEqual(r.pesado, 0, "nada das rochas nem da fumaça aqui"); assert.ok(r.nuvens >= 4 && r.nuvens <= 4 + Math.ceil(r.trechos / 2), "poucas nuvens: " + r.nuvens + " em " + r.trechos + " trechos"); assert.ok(r.alt <= 1, "vai até o rodapé"); assert.strictEqual(r.trechos, r.precisa);
    assert.ok(r.astro, "o sol ou a lua surge atrás do cartão"); assert.ok(r.sobra <= 0); assert.strictEqual(r.volta, false, "nenhuma estrela em cima do link");
    if (tema === "dark") { assert.ok(r.est >= 8); assert.strictEqual(r.pass, 0); await page.waitForSelector(".ceu-lista .pisca.brilha", { state: "attached", timeout: 5000 }); } else { assert.strictEqual(r.est, 0); assert.ok(r.trechos < 2 || r.pass >= 1); }
    await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, tema === "dark" ? "light" : "dark"); await page.waitForFunction((d) => !!document.querySelector(".ceu-lista .pisca") === d, tema !== "dark"); assert.strictEqual(await page.$$eval(".ceu-lista", (l) => l.length), 1);
    assert.deepStrictEqual(erros, []); await ctx.close();
  }
});

test("linha do tempo: o céu aparece só com a imersão desligada, liga e desliga na hora e não fica em cima de nada", opts, async () => {
  for (const [w, tema] of [[1440, "light"], [1440, "dark"], [360, "light"], [360, "dark"]]) {
    const ctx = await nav.newContext({ viewport: { width: w, height: 850 } }); await ctx.addInitScript((t) => { try { localStorage.setItem("ns_theme", t); if (!localStorage.getItem("ns_imersiva")) localStorage.setItem("ns_imersiva", "0"); } catch { /* sem storage */ } }, tema);
    await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort()); const page = await ctx.newPage(), erros = []; page.on("pageerror", (e) => erros.push(e.message));
    await page.goto(`${base}/linha-do-tempo.html#2016`); await page.waitForSelector(".ceu-lista .trecho", { state: "attached" }); await page.waitForTimeout(400);
    const r = await page.evaluate(() => { const c = document.querySelector(".ceu-lista"), b = (s) => document.querySelector(s).getBoundingClientRect(); return { clique: getComputedStyle(c).pointerEvents, oculto: c.getAttribute("aria-hidden"), raios: !!c.querySelector("#rays path"), alt: Math.abs(c.getBoundingClientRect().bottom - b(".ft-band").top), sobra: document.documentElement.scrollWidth - innerWidth, est: c.querySelectorAll(".pisca").length, fundo: getComputedStyle(document.body, "::before").display }; });
    assert.strictEqual(r.clique, "none"); assert.strictEqual(r.oculto, "true"); assert.ok(r.raios); assert.ok(r.alt <= 1, "vai até o rodapé"); assert.ok(r.sobra <= 0); assert.strictEqual(r.fundo, "none"); assert.strictEqual(r.est > 0, tema === "dark");
    await page.click("#imvBtn"); await page.waitForFunction(() => !document.querySelector(".ceu-lista") && !document.documentElement.classList.contains("linha-ceu"));
    assert.ok(await page.$eval(".rays-wrap", (e) => e.hidden), "com a imersão ligada fica só o fundo da rede do ano");
    await page.click("#imvBtn"); await page.waitForSelector(".ceu-lista .trecho", { state: "attached" }); assert.strictEqual(await page.$$eval(".ceu-lista", (l) => l.length), 1); assert.deepStrictEqual(erros, []); await ctx.close();
  }
});
