// Capa (miniatura) dos vídeos do TikTok, do X e do Instagram, para os cards do site.
// GET /api/capa?u=<link do post> → 302 para a imagem da capa no servidor da própria rede (nada é baixado nem guardado aqui).
// As capas dessas redes vencem em alguns dias, por isso o site pede sempre por aqui. Cache em memória: 6 h (vazio, 1 h).
import { send } from '../lib/http.js';

let busca = (...a) => globalThis.fetch(...a);
/** Teste: troca o fetch (sem rede). */
export function usarBuscaCapa(f) { busca = f; }
const cache = new Map(); // url -> { ate, capa }
export const limparCacheCapa = () => cache.clear();

const TIKTOK = /^https:\/\/(www\.)?tiktok\.com\/@[\w.-]{1,40}\/video\/\d{5,25}/;
const X = /^https:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/[A-Za-z0-9_]{1,15}\/status\/(\d{5,25})/;
const INSTA = /^https:\/\/(?:www\.)?instagram\.com\/(?:[\w.]+\/)?(p|reel|reels|tv)\/([\w-]{5,40})/;
// só imagem dos servidores das próprias redes
const CAPA_OK = /^https:\/\/([\w-]+\.)*(tiktokcdn(-[a-z]+)?\.com|tiktokcdn\.us|pbs\.twimg\.com|cdninstagram\.com|fbcdn\.net)\//;
const tokenX = (id) => ((Number(id) / 1e15) * Math.PI).toString(36).replace(/(0+|\.)/g, '');
async function comTempo(p, ms = 5000) { let t; try { return await Promise.race([p, new Promise((_, n) => { t = setTimeout(() => n(new Error('tempo')), ms); })]); } finally { clearTimeout(t); } }
const H = { 'user-agent': 'Mozilla/5.0 (compatible; naosalvo)', 'accept-language': 'pt-BR' };
// a página do vídeo do TikTok só traz os dados para um navegador comum
const UA_NAVEGADOR = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

async function capaDe(u) {
  if (TIKTOK.test(u)) {
    // 1º o oEmbed oficial; desde 12/2026 ele vem sem thumbnail_url em muitos vídeos, então 2º a página do vídeo,
    // que traz a capa nos dados da própria página ("cover", "originCover")
    const r = await comTempo(busca(`https://www.tiktok.com/oembed?url=${encodeURIComponent(u)}`, { headers: H }));
    if (r.ok) { const t = (await r.json().catch(() => null))?.thumbnail_url; if (t) return t; }
    const pg = await comTempo(busca(TIKTOK.exec(u)[0], { headers: { ...H, 'user-agent': UA_NAVEGADOR, accept: 'text/html' } }), 8000);
    if (!pg.ok) return null;
    const html = (await pg.text()).slice(0, 1500000);
    const m = /"(?:cover|originCover)":"(https:[^"]{10,1500})"/.exec(html);
    return m ? m[1].replace(/\\u002F/gi, '/').replace(/\\\//g, '/').replace(/\\u0026/gi, '&') : null;
  }
  const x = X.exec(u);
  if (x) {
    const r = await comTempo(busca(`https://cdn.syndication.twimg.com/tweet-result?id=${x[1]}&lang=pt&token=${tokenX(x[1])}`, { headers: { ...H, accept: 'application/json' } }));
    if (!r.ok) return null;
    const d = await r.json(), md = Array.isArray(d && d.mediaDetails) ? d.mediaDetails : [];
    return (md[0] && md[0].media_url_https) || (Array.isArray(d.photos) && d.photos[0] && d.photos[0].url) || null;
  }
  const ig = INSTA.exec(u);
  if (ig) {
    // a página pública de incorporação do post traz a imagem (sem precisar de conta)
    const r = await comTempo(busca(`https://www.instagram.com/${ig[1] === 'reels' ? 'reel' : ig[1]}/${ig[2]}/embed/captioned/`, { headers: H }));
    if (!r.ok) return null;
    const html = (await r.text()).slice(0, 800000);
    const tag = /<img[^>]*class="EmbeddedMediaImage"[^>]*>/.exec(html), m = tag && /\ssrc="([^"]+)"/.exec(tag[0]);
    return m ? m[1].replace(/&amp;/g, '&') : null;
  }
  return null;
}

export async function capaDaRede(u) {
  const url = String(u || '').trim().slice(0, 500);
  if (!TIKTOK.test(url) && !X.test(url) && !INSTA.test(url)) return null;
  const c = cache.get(url); if (c && c.ate > Date.now()) return c.capa;
  let capa = null;
  try { const v = await capaDe(url); capa = typeof v === 'string' && v.length <= 2000 && CAPA_OK.test(v) ? v : null; } catch { capa = null; }
  cache.set(url, { ate: Date.now() + (capa ? 6 : 1) * 3600 * 1000, capa });
  if (cache.size > 5000) cache.delete(cache.keys().next().value);
  return capa;
}

export default function registrar(r) {
  r.get('/api/capa', async ({ res, url }) => {
    const capa = await capaDaRede(url.searchParams.get('u'));
    if (!capa) return send(res, 404, { erro: 'sem capa' }, { 'Cache-Control': 'public, max-age=600' });
    res.writeHead(302, { Location: capa, 'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' });
    res.end();
  });
}
