// Capa (miniatura) dos vídeos do TikTok, do X e do Instagram, para os cards do site.
// GET /api/capa?u=<link do post> → 302 para a imagem da capa no servidor da própria rede (nada é baixado nem guardado aqui).
// GET /api/perfil-do-post?u=<link do Instagram> → { perfil: '@fulano' | null }: quem publicou, lido da mesma página de incorporação.
// As capas dessas redes vencem em alguns dias, por isso o site pede sempre por aqui. Cache em memória: 6 h (vazio, 1 h).
import { limited, send } from '../lib/http.js';
import { perfilDoLink } from '../lib/perfil-do-link.js';

let busca = (...a) => globalThis.fetch(...a);
/** Teste: troca o fetch (sem rede). */
export function usarBuscaCapa(f) { busca = f; trocada = true; }
let trocada = false;
const cache = new Map(); // url -> { ate, capa }
const paginas = new Map(); // código do post do Instagram -> { ate, dados: promessa de { capa, perfil } }
export const limparCacheCapa = () => { cache.clear(); paginas.clear(); };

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

// ---------- Instagram: a página pública de incorporação do post traz a imagem e o @ de quem publicou (sem precisar de conta) ----------
const ARROBA_IG = /^(?!\.)(?!.*\.\.)[a-z0-9._]{1,30}(?<!\.)$/i, NAO_E_PERFIL = new Set(['p', 'reel', 'reels', 'tv', 'explore', 'stories', 'accounts', 'share', 'about', 'legal', 'developer', 'direct', 'instagram']);
const arroba = (n) => (n && ARROBA_IG.test(n) && !NAO_E_PERFIL.has(n.toLowerCase()) ? '@' + n : null);
/** O @ de quem publicou, na página de incorporação: o nome no topo, o nome antes da legenda ou o dono nos dados da página. */
export function perfilNaPagina(html) {
  const h = String(html || '');
  const texto = /class="(?:[^"]* )?UsernameText(?: [^"]*)?"[^>]*>\s*([^<\s]+)\s*</.exec(h) || /class="(?:[^"]* )?CaptionUsername(?: [^"]*)?"[^>]*>\s*([^<\s]+)\s*</.exec(h);
  if (texto && arroba(texto[1])) return arroba(texto[1]);
  for (const [tag] of h.matchAll(/<a\s[^>]*class="[^"]*(?:Username|HoverCard|Avatar)[^"]*"[^>]*>/g)) {
    const m = /href="https?:\/\/(?:www\.)?instagram\.com\/([^\/?"#]+)\/?(?:[?#][^"]*)?"/.exec(tag); if (m && arroba(m[1])) return arroba(m[1]);
  }
  const dono = /\\*"(?:owner|user)\\*":\s*\{[^{}]*?\\*"username\\*":\s*\\*"([a-z0-9._]{1,30})\\*"/i.exec(h);
  return dono ? arroba(dono[1]) : null;
}
function paginaDoInstagram(ig) {
  const c = paginas.get(ig[2]); if (c && c.ate > Date.now()) return c.dados;
  const dados = (async () => {
    const r = await comTempo(busca(`https://www.instagram.com/${ig[1] === 'reels' ? 'reel' : ig[1]}/${ig[2]}/embed/captioned/`, { headers: H }));
    if (!r.ok) return { capa: null, perfil: null };
    const html = (await r.text()).slice(0, 800000);
    const tag = /<img[^>]*class="EmbeddedMediaImage"[^>]*>/.exec(html), m = tag && /\ssrc="([^"]+)"/.exec(tag[0]);
    return { capa: m ? m[1].replace(/&amp;/g, '&') : null, perfil: perfilNaPagina(html) };
  })();
  paginas.set(ig[2], { ate: Date.now() + 10 * 60000, dados }); dados.catch(() => paginas.delete(ig[2]));
  if (paginas.size > 500) paginas.delete(paginas.keys().next().value);
  return dados;
}
/** O @ de quem publicou o post do Instagram, ou null (post que não deixa incorporar, conta fechada ou Instagram fora do ar). */
export async function perfilDoInstagram(u) {
  const ig = INSTA.exec(String(u || '').trim().slice(0, 500)); if (!ig || (!trocada && process.env.VIDEO_X === '0')) return null;
  try { return (await paginaDoInstagram(ig)).perfil; } catch { return null; }
}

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
  if (ig) return (await paginaDoInstagram(ig)).capa;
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
  // formulário "Enviar meme": preenche o @ assim que a pessoa cola o link
  r.get('/api/perfil-do-post', async ({ res, url, usuario }) => {
    if (limited('perfilpost:' + usuario.id, 30)) return send(res, 429, { erro: 'Muitas consultas. Aguarde um pouco.' });
    const u = url.searchParams.get('u');
    return send(res, 200, { perfil: perfilDoLink(u) || await perfilDoInstagram(u) }, { 'Cache-Control': 'no-store' });
  }, { autenticada: true });
}
