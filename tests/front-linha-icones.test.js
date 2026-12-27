// Linha do tempo imersiva da home: ligada por padrão, telas de época com ícones desenhados (sem emoji),
// barra do XP com o "iniciar" embaixo; menu "Trocas" só no álbum.
// Roda com: node --test tests/front-linha-icones.test.js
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


const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{2604}\u{2607}-\u{27BF}\u{2B50}\u{2B06}\u{2B07}]/u; // ★ tipográfico (anos 90) pode

test("telas de época da home e rodapés da linha do tempo sem emoji (ícones desenhados)", () => {
  const css = fs.readFileSync(path.join(RAIZ, "home.css"), "utf8");
  const regras = css.split("\n").filter((l) => /data-dec=/.test(l) && /content:/.test(l));
  assert.ok(regras.length > 8);
  for (const r of regras) assert.doesNotMatch(r, EMOJI, r.slice(0, 120));
  const lt = fs.readFileSync(path.join(RAIZ, "linha-do-tempo.html"), "utf8");
  const rod = lt.split("\n").find((l) => l.startsWith("const rodape="));
  assert.doesNotMatch(rod, EMOJI);
  assert.doesNotMatch(lt.split("\n").find((l) => l.startsWith(".th-xp .lt-hero:after")), EMOJI);
  const pl = fs.readFileSync(path.join(RAIZ, "player.js"), "utf8");
  assert.doesNotMatch(pl, /[👍👎🐱📼]/u);
});

test("menu Trocas só aparece no álbum (e na própria página de trocas)", () => {
  for (const f of fs.readdirSync(RAIZ).filter((x) => x.endsWith(".html"))) {
    const tem = /k:"trocas"/.test(fs.readFileSync(path.join(RAIZ, f), "utf8"));
    assert.strictEqual(tem, f === "album.html" || f === "trocas.html", f);
  }
});

for (const tema of ["light", "dark"]) {
  test(`home (${tema}): imersiva ligada por padrão; anos 2000 com a barra do XP embaixo e o iniciar com a bandeirinha`, opts, async () => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await ctx.addInitScript((t) => { try { localStorage.setItem("ns_convidado", "1"); localStorage.setItem("ns_theme", t); } catch (e) { /* */ } }, tema);
    await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
    await ctx.route("**/api/**", (r) => r.fulfill({ status: 401, contentType: "application/json", body: "{}" }));
    const page = await ctx.newPage();
    const erros = [];
    page.on("pageerror", (e) => erros.push(e.message));
    await page.goto(base + "/index.html");
    await page.waitForSelector("#imvBtn");
    assert.strictEqual(await page.getAttribute("#imvBtn", "aria-checked"), "true");
    await page.evaluate(() => irDecada("2000"));
    const r = await page.evaluate(() => {
      const tl = document.getElementById("tl"), st = tl.querySelector(".stage"), b = tl.getBoundingClientRect();
      const ini = getComputedStyle(st, "::before"), bar = getComputedStyle(tl, "::after"), tray = getComputedStyle(st, "::after");
      return { dec: tl.dataset.dec, ini: ini.content, iniBottom: ini.bottom, iniPos: ini.position, iniH: ini.height, bar: bar.bottom, tray: tray.content, tl: b.height };
    });
    assert.strictEqual(r.dec, "2000");
    assert.match(r.ini, /^url\("data:image\/svg\+xml.*iniciar/, "bandeirinha desenhada + iniciar");
    assert.strictEqual(r.iniPos, "absolute"); assert.strictEqual(r.iniBottom, "0px"); assert.strictEqual(r.bar, "0px");
    assert.match(r.tray, /url\("data:image\/svg\+xml.*21:47/);
    assert.doesNotMatch(r.ini + r.tray, EMOJI);
    assert.deepStrictEqual(erros, []);
    await ctx.close();
  });
}

test("chave Imersivo com a cara de cada década; desligada volta ao visual normal", opts, async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem("ns_convidado", "1"); localStorage.setItem("ns_theme", "light"); } catch (e) { /* */ } });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (r) => r.fulfill({ status: 401, contentType: "application/json", body: "{}" }));
  const page = await ctx.newPage();
  await page.goto(base + "/index.html");
  await page.waitForSelector("#imvBtn");
  const estilo = () => page.$eval("#imvBtn", (b) => { const s = getComputedStyle(b); return [s.backgroundColor + s.backgroundImage, s.borderRadius, s.fontFamily].join("|"); });
  const vistos = new Set();
  for (const d of ["90", "2000", "2010", "2020"]) { await page.evaluate((d) => irDecada(d), d); vistos.add(await estilo()); }
  assert.strictEqual(vistos.size, 4, "cada década tem o seu botão");
  await page.click("#imvBtn");
  const off = await estilo();
  assert.ok(!vistos.has(off), "desligado: visual normal");
  assert.match(off, /Inter/);
  const h = await page.$eval("#imvBtn", (b) => b.getBoundingClientRect().height);
  assert.ok(h >= 36);
  await ctx.close();
});

test("chave Imersivo na década de 2000: o pino branco fica centralizado no trilho verde (PC e celular)", opts, async () => {
  for (const w of [1280, 390]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    await ctx.addInitScript(() => { try { localStorage.setItem("ns_convidado", "1"); localStorage.setItem("ns_theme", "light"); } catch (e) { /* */ } });
    await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
    await ctx.route("**/api/**", (r) => r.fulfill({ status: 401, contentType: "application/json", body: "{}" }));
    const page = await ctx.newPage();
    await page.goto(base + "/index.html");
    await page.waitForSelector("#imvBtn");
    await page.evaluate(() => irDecada("2000"));
    const r = await page.$eval("#imvBtn .tg", (t) => { const cs = getComputedStyle(t), k = getComputedStyle(t, "::after"), bw = parseFloat(cs.borderTopWidth), inner = t.clientHeight;
      return { cima: parseFloat(k.top), baixo: inner - parseFloat(k.top) - parseFloat(k.height), dir: t.clientWidth - parseFloat(k.left) - parseFloat(k.width), bw }; });
    assert.ok(Math.abs(r.cima - r.baixo) <= 0.5, `pino fora do centro (${w}px): ` + JSON.stringify(r));
    assert.ok(r.dir >= 0, "pino dentro do trilho: " + JSON.stringify(r));
    await ctx.close();
  }
});

test("celular: década com um ano só (anos 90) deixa a bolinha no meio da linha do tempo; no PC não muda", opts, async () => {
  for (const w of [390, 1280]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    await ctx.addInitScript(() => { try { localStorage.setItem("ns_convidado", "1"); } catch (e) { /* */ } });
    await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
    await ctx.route("**/api/**", (r) => r.fulfill({ status: 401, contentType: "application/json", body: "{}" }));
    const page = await ctx.newPage();
    await page.goto(base + "/index.html");
    await page.waitForSelector("#years .y");
    // força uma década com um ano só, para não depender do acervo
    const r = await page.evaluate(() => { const ys = document.getElementById("years"); ys.innerHTML = '<button class="y on">1998</button>'; const a = ys.getBoundingClientRect(), b = ys.firstElementChild.getBoundingClientRect(); return { meio: Math.abs((a.left + a.right) / 2 - (b.left + b.right) / 2), jc: getComputedStyle(ys).justifyContent }; });
    if (w === 390) assert.ok(r.meio <= 2, "bolinha fora do meio: " + JSON.stringify(r));
    else assert.notStrictEqual(r.jc, "center", "no PC o trilho segue como antes");
    await ctx.close();
  }
});

test("grade de memes: a miniatura começa no topo de todo card, mesmo ao lado de título de 2 linhas", opts, async () => {
  for (const w of [390, 1280]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    await ctx.addInitScript(() => { try { localStorage.setItem("ns_convidado", "1"); } catch (e) { /* */ } });
    await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
    await ctx.route("**/api/**", (r) => r.fulfill({ status: 401, contentType: "application/json", body: "{}" }));
    const page = await ctx.newPage();
    await page.goto(base + "/index.html?ver=todos");
    await page.waitForSelector("#grid .card");
    await page.evaluate(() => setView("todos"));
    const ruins = await page.$$eval("#grid .card", (l) => l.filter((c) => Math.abs(c.querySelector(".thumb").getBoundingClientRect().top - c.getBoundingClientRect().top) > 1).length);
    assert.strictEqual(ruins, 0, `${w}px: cards com a miniatura deslocada`);
    await ctx.close();
  }
});

test("linha do tempo 2009/2010 (Twitter antigo): cabeçalho no mesmo molde dos outros anos (centrado, filtros embaixo), sem perder o visual do passarinho", opts, async () => {
  for (const vp of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
    const ctx = await browser.newContext({ viewport: vp });
    // com a imersão ligada 2009 é o Twitter antigo (2010 vira blog); desligada, não há rede nenhuma (teste abaixo)
    await ctx.addInitScript(() => { try { localStorage.setItem("ns_convidado", "1"); localStorage.setItem("ns_imersiva", "1"); } catch (e) { /* */ } });
    await ctx.route((u) => u.hostname !== "127.0.0.1" || u.pathname.startsWith("/api/"), (r) => r.fulfill({ status: 404, body: "" }));
    const page = await ctx.newPage();
    const medir = async (ano) => {
      await page.goto(base + "/linha-do-tempo.html#" + ano);
      await page.waitForSelector(".lt-hero .lt-big");
      return page.evaluate(() => {
        const h = document.querySelector(".lt-hero"), b = document.querySelector(".lt-big"), c = document.querySelector(".lt-chips");
        const hr = h.getBoundingClientRect(), br = b.getBoundingClientRect(), cr = c.getBoundingClientRect();
        return { centro: Math.abs((br.left + br.right) / 2 - (hr.left + hr.right) / 2), alinh: getComputedStyle(h).textAlign, larg: Math.round(hr.width),
          chipsAbaixo: cr.top >= hr.bottom - 1, chipsLarg: cr.width > hr.width * 0.8, avatar: getComputedStyle(h.querySelector(":scope>div"), "::before").content,
          tt: (document.querySelector(".ii-twt h4") || {}).textContent || "", fonte: getComputedStyle(b).color };
      });
    };
    const ref = await medir("2012");
    for (const ano of ["2009"]) {
      const r = await medir(ano);
      assert.ok(r.centro < 4, `${ano}: o ano fica no centro como nos outros (${r.centro})`);
      assert.equal(r.alinh, "center");
      assert.equal(r.larg, ref.larg, `${ano}: cabeçalho da mesma largura dos outros anos`);
      assert.ok(r.chipsAbaixo && r.chipsLarg, `${ano}: filtros embaixo do cabeçalho, em faixa, como nos outros anos`);
      assert.ok(r.avatar === "none" || r.avatar === "normal", `${ano}: sem o avatar ao lado do ano`);
      assert.match(r.tt, /Trending Topics/, "os Trending Topics ficam na lateral azul, como no original");
      assert.equal(r.fonte, "rgb(47, 194, 239)", "ano no azul do logo do passarinho");
    }
    await ctx.close();
  }
});

test("linha do tempo com a imersão desligada: sem layout de rede social, só a identidade do site (claro e escuro, PC e celular)", opts, async () => {
  for (const vp of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) for (const tema of ["light", "dark"]) {
    const ctx = await browser.newContext({ viewport: vp });
    await ctx.addInitScript((t) => { try { localStorage.setItem("ns_convidado", "1"); localStorage.setItem("ns_imersiva", "0"); localStorage.setItem("ns_theme", t); } catch (e) { /* */ } }, tema);
    await ctx.route((u) => u.hostname !== "127.0.0.1" || u.pathname.startsWith("/api/"), (r) => r.fulfill({ status: 404, body: "" }));
    const page = await ctx.newPage();
    const erros = []; page.on("pageerror", (e) => erros.push(e.message));
    for (const ano of ["1995–1999", "2004", "2009", "2012", "2016", "2019", "2021", "2024"]) {
      await page.goto(base + "/linha-do-tempo.html#" + encodeURIComponent(ano));
      await page.waitForSelector(".lt-hero .lt-big");
      const r = await page.evaluate(() => { const st = document.getElementById("stage"), cs = (e) => getComputedStyle(e);
        const lum = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
        const ct = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
        const it = st.querySelector(".lt-it h3"), bg = cs(st).backgroundColor;
        return { cls: st.className, body: document.body.className, era: !!st.querySelector(".lt-era"), deco: !!st.querySelector(".lt-deco"), ii: !!st.querySelector(".ii-cols,.ii"),
          marcas: cs(document.querySelector(".lt-marcas")).display, ano: ct(cs(st.querySelector(".lt-big")).color, bg), tit: it ? ct(cs(it).color, cs(it.closest(".lt-it")).backgroundColor) : 9 }; });
      assert.match(r.cls, /^lt-stage th-ns$/, `${ano}: palco sem tema de rede (${r.cls})`);
      assert.match(r.body, /\bep-ns\b/);
      assert.ok(!r.era && !r.deco && !r.ii, `${ano}: sem "Era do…", faixinha ou enfeites de rede`);
      assert.equal(r.marcas, "none", "sem o aviso de marcas");
      assert.ok(r.ano >= 3 && r.tit >= 4.5, `${ano} (${tema}): contraste ${r.ano.toFixed(2)} / ${r.tit.toFixed(2)}`);
    }
    assert.deepEqual(erros, []);
    await ctx.close();
  }
});

test("home: o link pequeno Aleatório saiu do Hoje na história; o cartão Meme aleatório embaixo dele abre um meme (44px+, sem estouro)", opts, async () => {
  for (const vp of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
    const ctx = await browser.newContext({ viewport: vp });
    await ctx.addInitScript(() => { try { localStorage.setItem("ns_convidado", "1"); } catch (e) { /* */ } });
    await ctx.route((u) => u.hostname !== "127.0.0.1" || u.pathname.startsWith("/api/"), (r) => r.fulfill({ status: 404, body: "" }));
    const page = await ctx.newPage();
    await page.goto(base + "/index.html");
    await page.waitForSelector(".hoje-top .dado-btn");
    const r = await page.evaluate(() => { const b = document.querySelector(".hoje-top .dado-btn"), t = document.getElementById("today").getBoundingClientRect(), br = b.getBoundingClientRect();
      return { link: document.querySelectorAll(".hoje-top .sec-title a").length, abaixo: br.top >= t.bottom - 1, h: br.height, ico: !!b.querySelector("svg.ico"), sw: document.documentElement.scrollWidth <= innerWidth, nome: b.textContent.replace(/\s+/g, " ").trim(),
        // compacto e centralizado, junto com as bolinhas, embaixo do vídeo (coluna ao lado da folhinha)
        estreito: br.width < t.width * 0.8, centro: (() => { const meio = (e) => { const q = e.getBoundingClientRect(); return (q.left + q.right) / 2; }, c = document.querySelector("#today .hj-corpo"), d = document.querySelector("#today .hj-dots");
          if (!c) return false; const m = meio(c); const dotsOk = !d || Math.abs((d.getBoundingClientRect().left + parseFloat(getComputedStyle(d).paddingLeft) + d.getBoundingClientRect().right) / 2 - m) <= 2;
          // no celular o dado fica no meio da tela; no PC, embaixo do vídeo
          return dotsOk && Math.abs(meio(b) - (innerWidth <= 600 ? document.documentElement.clientWidth / 2 : m)) <= 2; })() }; });
    assert.strictEqual(r.link, 0, "sem o link Aleatório no título");
    assert.ok(r.abaixo && r.h >= 44 && r.ico && r.sw && r.estreito && r.centro, JSON.stringify(r));
    assert.match(r.nome, /^Meme aleatório\s*Joga o dado/);
    await page.click(".dado-btn");
    await page.waitForSelector(".vw");
    await ctx.close();
  }
});

test("linha do tempo da home: o ano escolhido fica na frente da bolinha (e a bolinha na frente do trilho)", opts, async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem("ns_convidado", "1"); } catch (e) { /* */ } });
  await ctx.route((u) => u.hostname !== "127.0.0.1" || u.pathname.startsWith("/api/"), (r) => r.fulfill({ status: 404, body: "" }));
  const page = await ctx.newPage();
  // todos os anos, com o imersivo ligado e desligado
  for (const imv of ["1", "0"]) {
    await page.goto(base + "/index.html");
    await page.evaluate((v) => localStorage.setItem("ns_imersiva", v), imv);
    await page.reload();
    await page.waitForSelector(".timeline .y.on");
    const anos = await page.evaluate(() => [...new Set(Object.keys(YEAR_INFO))]);
    for (const k of anos) {
      await page.evaluate((k) => go(k), k);
      const z = await page.$eval(".timeline .y.on", (e) => [getComputedStyle(e).zIndex, getComputedStyle(e, "::after").zIndex, getComputedStyle(e, "::before").zIndex].map(Number));
      assert.ok(z[0] === 0 && z[2] < z[1] && z[1] < 0, `${k} (imersivo ${imv}): texto > bolinha > trilho: ${z}`);
    }
  }
  await ctx.close();
});
