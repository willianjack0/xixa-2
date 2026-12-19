// Minuto de início dos vídeos (…?t=1m30s): links aprovados com minuto, o player abre no minuto e o formulário de
// link manda o minuto do link colado. Roda com: node --test tests/front-minutagem.test.js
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


async function abrir(aprovados, posts = []) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem("ns_convidado", "1"); } catch (e) { /* */ } });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.abort());
  await ctx.route("**/api/**", (r) => {
    const p = new URL(r.request().url()).pathname;
    if (p === "/api/links/aprovados") return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(aprovados) });
    if (r.request().method() === "POST") posts.push([p, r.request().postDataJSON()]);
    return r.fulfill({ status: 401, contentType: "application/json", body: "{}" });
  });
  const page = await ctx.newPage();
  await page.goto(base + "/index.html");
  await page.waitForFunction(() => typeof LINKS_OK !== "undefined");
  return { ctx, page };
}

test("link aprovado com minuto: o meme abre no minuto; sem minuto, mantém o início que o meme já tinha", opts, async () => {
  const { ctx, page } = await abrir({ "o-pintinho-piu": { yt: "CCCCCCCCCCC", inicio: 42 }, "havaianas-de-pau": "DDDDDDDDDDD" });
  await page.waitForFunction(() => MEMES.find((m) => m.id === "o-pintinho-piu").yt === "CCCCCCCCCCC");
  const r = await page.evaluate(() => { const a = MEMES.find((m) => m.id === "o-pintinho-piu"), b = MEMES.find((m) => m.id === "havaianas-de-pau"); return { a: [a.yt, a.ini], b: [b.yt, b.ini || 0], link: ytLink(a) }; });
  assert.deepStrictEqual(r.a, ["CCCCCCCCCCC", 42]);
  assert.deepStrictEqual(r.b, ["DDDDDDDDDDD", 0]);
  assert.match(r.link, /[?&]t=42s$/);
  // mesmo vídeo, link sem minuto: o início do painel continua
  const k = await page.evaluate(() => { const m = { id: "x", yt: "EEEEEEEEEEE", ini: 30 }; trocarYt(m, "EEEEEEEEEEE", 0); const keep = m.ini; trocarYt(m, "FFFFFFFFFFF", 0); return [keep, m.ini]; });
  assert.deepStrictEqual(k, [30, undefined]);
  // o player começa no minuto
  await page.evaluate(() => openM("o-pintinho-piu"));
  await page.waitForSelector(".vp [data-a=play]");
  await page.click(".vp .vp-big");
  const src = await page.waitForFunction(() => { const f = document.querySelector(".vp iframe"); return f && f.src; }).then((h) => h.jsonValue());
  assert.match(src, /embed\/CCCCCCCCCCC\?.*[?&]start=42(&|$)/);
  await ctx.close();
});

test("formulário de link: lê o minuto de todos os jeitos de link", opts, async () => {
  const { ctx, page } = await abrir({});
  const r = await page.evaluate(() => [
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=1m30s", "https://youtu.be/dQw4w9WgXcQ?t=90", "youtu.be/dQw4w9WgXcQ?t=90s",
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ#t=2m", "https://www.youtube.com/embed/dQw4w9WgXcQ?start=45", "https://youtu.be/dQw4w9WgXcQ?t=1h2m3s",
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ", "https://youtu.be/dQw4w9WgXcQ?t=abc"].map(inicioDoLink));
  assert.deepStrictEqual(r, [90, 90, 90, 120, 45, 3723, 0, 0]);
  await ctx.close();
});

test("post do X com vídeo lido pela API: o player toca só o vídeo (sem o card do post), num quadro sem Referer", opts, async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem("ns_convidado", "1"); } catch (e) { /* */ } });
  const pedidos = [];
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => { pedidos.push([r.request().url(), r.request().headers().referer || ""]); return r.fulfill({ status: 404, body: "" }); });
  const X = { id: "meme-do-x", titulo: "Do X", ano: 2025, categoria: "Vídeos", tipo: "video", raridade: "Comum", youtube_id: null, video_url: "https://x.com/qqrmeme/status/2096385473044160925",
    video_arquivo: "https://video.twimg.com/amplify_video/1/vid/avc1/450x360/b.mp4", video_capa: "https://pbs.twimg.com/amplify_video_thumb/1/img/capa.jpg", video_largura: 360, video_altura: 640, categorias: [], midias: [] };
  await ctx.route("**/api/**", (r) => {
    const u = new URL(r.request().url());
    if (u.pathname === "/api/memes") return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ total: 1, itens: [X] }) });
    return r.fulfill({ status: 401, contentType: "application/json", body: "{}" });
  });
  const page = await ctx.newPage();
  await page.goto(base + "/index.html");
  await page.waitForFunction(() => MEMES.length === 1 && MEMES[0].mp4);
  const m = await page.evaluate(() => ({ mp4: MEMES[0].mp4, img: MEMES[0].img, vert: !!MEMES[0].vert }));
  assert.equal(m.mp4.src, X.video_arquivo); assert.equal(m.img, X.video_capa, "a capa vira a miniatura"); assert.equal(m.vert, true, "vídeo em pé");
  await page.evaluate(() => openM("meme-do-x"));
  await page.waitForSelector(".vp iframe.vp-mp4", { state: "attached" });
  const r = await page.evaluate(() => { const f = document.querySelector(".vp-mp4"); return { srcdoc: f.srcdoc, rede: !!document.querySelector(".vp-rede"), pedeLink: /Vídeo original não encontrado/.test(document.body.innerText) }; });
  assert.match(r.srcdoc, /<meta name="referrer" content="no-referrer">/);
  assert.match(r.srcdoc, /<video [^>]*src="https:\/\/video\.twimg\.com\/amplify_video\/1\/vid\/avc1\/450x360\/b\.mp4"/);
  assert.equal(r.rede, false, "sem o card do post");
  assert.equal(r.pedeLink, false, "não pede link do YouTube para meme que já tem vídeo");
  await page.waitForTimeout(300);
  const tw = pedidos.filter(([u]) => /video\.twimg\.com/.test(u));
  assert.ok(tw.length > 0 && tw.every(([, ref]) => ref === ""), "o vídeo é pedido sem Referer: " + JSON.stringify(tw));
  await ctx.close();
});

test("Reel do Instagram e vídeo do TikTok: sempre em pé, com o app de origem, e a tela recorta só o vídeo (sem cabeçalho, curtidas nem rodapé da rede)", opts, async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem("ns_convidado", "1"); } catch (e) { /* */ } });
  await ctx.route((u) => u.hostname !== "127.0.0.1", (r) => r.fulfill({ status: 200, contentType: "text/html", body: "<body style='margin:0;background:#123'></body>" }));
  const base0 = { ano: 2024, categoria: "Vídeos", tipo: "video", raridade: "Comum", youtube_id: null, categorias: [], midias: [] };
  const itens = [{ ...base0, id: "reel", titulo: "Reel", video_url: "https://www.instagram.com/reel/DBDpN1fuNtP/" },
    { ...base0, id: "tk", titulo: "Tk", video_url: "https://www.tiktok.com/@scout2015/video/6718335390845095173" }];
  await ctx.route("**/api/**", (r) => {
    const u = new URL(r.request().url());
    if (u.pathname === "/api/memes") return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ total: 2, itens }) });
    return r.fulfill({ status: 401, contentType: "application/json", body: "{}" });
  });
  const page = await ctx.newPage();
  await page.goto(base + "/index.html");
  await page.waitForFunction(() => MEMES.length === 2);
  assert.deepStrictEqual(await page.evaluate(() => MEMES.map((m) => [!!m.vert, appCurto(m)])), [[true, "reels"], [true, "tiktok"]]);
  // sem rede de origem: cada abertura sorteia um app da época, nunca o mesmo da vez anterior
  const apps = await page.evaluate(() => Array.from({ length: 10 }, () => appCurto({ id: "curto-x", y: 2022 })));
  const daEpoca = await page.evaluate(() => APPS_DO_ANO(2022));
  assert.ok(apps.every((a, i) => daEpoca.includes(a) && (i === 0 || a !== apps[i - 1])), "sorteio do app: " + apps);
  assert.ok(new Set(apps).size >= 3, "varia: " + apps);
  for (const [id, w, h, vw, vh] of [["reel", 400, 708, 281, 500], ["tk", 360, 1240, 360, 640]]) {
    await page.evaluate((i) => openM(i), id);
    await page.waitForSelector(".vp-screen");
    await page.evaluate(() => (document.querySelector(".vp-big") || document.querySelector(".vp-screen")).click());
    await page.waitForSelector(".vp-rcorte iframe.vp-rede", { state: "attached" });
    const r = await page.evaluate(() => {
      const s = document.querySelector(".vp-screen").getBoundingClientRect(), c = document.querySelector(".vp-rcorte"), f = c.querySelector("iframe"), b = f.getBoundingClientRect();
      return { s: [s.left, s.top, s.width, s.height], b: [b.left, b.top, b.width, b.height], w: f.offsetWidth, h: f.offsetHeight, ov: getComputedStyle(c).overflow, pe: getComputedStyle(f).pointerEvents };
    });
    assert.deepStrictEqual([r.w, r.h], [w, h]);
    assert.equal(r.ov, "hidden"); assert.equal(r.pe, "auto", "dá para tocar no player da rede");
    const k = r.b[2] / w, [sx, sy, sw, sh] = r.s;
    // a área do vídeo (vw×vh) ocupa a tela inteira: o que sobra do player da rede fica fora do recorte
    const vx = r.b[0] + (w - vw) / 2 * k, vy = r.b[1] + ({ reel: 54, tk: 300 })[id] * k;
    assert.ok(Math.abs(vx - sx) < 2 && Math.abs(vy - sy) < 2 && Math.abs(vw * k - sw) < 3 && Math.abs(vh * k - sh) < 3, JSON.stringify({ id, r, vx, vy }));
    await page.evaluate(() => closeViewer());
  }
  await ctx.close();
});

test("post do X sem arquivo do vídeo: o post oficial fica recortado só na área do vídeo (automático ou ajuste do admin)", opts, async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem("ns_convidado", "1"); } catch (e) { /* */ } });
  // embed falso do X: avisa a altura do post (700px) como o de verdade
  await ctx.route((u) => u.hostname === "platform.twitter.com", (r) => r.fulfill({ status: 200, contentType: "text/html",
    body: "<body style='margin:0;background:#123'><script>setTimeout(()=>parent.postMessage(JSON.stringify({'twttr.embed':{jsonrpc:'2.0',method:'twttr.private.resize',id:'embed-0',params:[{width:535,height:700}]}}),'*'),150)</script></body>" }));
  await ctx.route((u) => u.hostname !== "127.0.0.1" && u.hostname !== "platform.twitter.com", (r) => r.abort());
  const base0 = { ano: 2026, categoria: "Vídeos", tipo: "video", raridade: "Comum", youtube_id: null, categorias: [], midias: [] };
  const itens = [{ ...base0, id: "xa", titulo: "X auto", video_url: "https://x.com/a/status/2119543061797564459" },
    { ...base0, id: "xb", titulo: "X ajustado", video_url: "https://x.com/a/status/835331727543369728", video_corte: { y: 158, h: 281, H: 568 } }];
  await ctx.route("**/api/**", (r) => {
    const u = new URL(r.request().url());
    if (u.pathname === "/api/memes") return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ total: 2, itens }) });
    return r.fulfill({ status: 401, contentType: "application/json", body: "{}" });
  });
  const page = await ctx.newPage();
  await page.goto(base + "/index.html");
  await page.waitForFunction(() => MEMES.length === 2);
  // xa: automático = 16:9 (281) acima do rodapé de 127 → y = 700-127-281 = 292; xb: ajuste ancorado no fim (700-568 = +132) → y = 290
  for (const [id, y, vh] of [["xa", 292, 281], ["xb", 290, 281]]) {
    await page.evaluate((i) => openM(i), id);
    await page.waitForSelector(".vp-screen");
    await page.evaluate(() => (document.querySelector(".vp-big") || document.querySelector(".vp-screen")).click());
    await page.waitForSelector(".vp-xcorte.ok iframe.vp-rede", { state: "attached", timeout: 5000 });
    const r = await page.evaluate(() => {
      const s = document.querySelector(".vp-screen").getBoundingClientRect(), c = document.querySelector(".vp-xcorte"), f = c.querySelector("iframe"), b = f.getBoundingClientRect();
      return { s: [s.left, s.top, s.width, s.height], b: [b.left, b.top, b.width, b.height], w: f.offsetWidth, ov: getComputedStyle(c).overflow };
    });
    assert.equal(r.w, 550); assert.equal(r.ov, "hidden");
    const k = r.b[2] / 550, [sx, sy, sw, sh] = r.s;
    // centro da área do vídeo (x 18…517, y…y+vh) no centro da tela; a área cabe inteira
    const cx = r.b[0] + (18 + 499 / 2) * k, cy = r.b[1] + (y + vh / 2) * k;
    assert.ok(Math.abs(cx - (sx + sw / 2)) < 2 && Math.abs(cy - (sy + sh / 2)) < 2, JSON.stringify({ id, r, cx, cy }));
    assert.ok(499 * k <= sw + 1 && vh * k <= sh + 1 && (Math.abs(499 * k - sw) < 2 || Math.abs(vh * k - sh) < 2), "encaixa: " + JSON.stringify({ id, k, r }));
    await page.evaluate(() => closeViewer());
  }
  await ctx.close();
});
