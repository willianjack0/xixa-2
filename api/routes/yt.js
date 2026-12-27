// Estatísticas do YouTube (opcional: sem YT_API_KEY devolve {}).
import { send } from '../lib/http.js';

const ytCache = new Map(); // id -> { at, data }
async function ytStats(ytKey, ids) {
  const out = {};
  if (!ytKey) return out;
  const now = Date.now();
  const need = ids.filter((i) => !ytCache.has(i) || now - ytCache.get(i).at > 6 * 3600 * 1000);
  if (need.length) {
    const r = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=statistics&id=${need.join(',')}&key=${ytKey}`);
    if (r.ok) {
      const d = await r.json();
      for (const it of d.items || []) ytCache.set(it.id, { at: now, data: { views: +it.statistics.viewCount || 0, likes: +it.statistics.likeCount || 0 } });
    }
  }
  for (const i of ids) if (ytCache.has(i)) out[i] = ytCache.get(i).data;
  return out;
}

export default function registrar(r) {
  r.get('/api/yt-stats', async ({ res, url, ytKey }) => {
    const ids = [...new Set((url.searchParams.get('ids') || '').split(',').filter((i) => /^[\w-]{11}$/.test(i)))].slice(0, 50);
    return send(res, 200, ids.length ? await ytStats(ytKey, ids) : {}, { 'Cache-Control': 'public, max-age=600' });
  });
  r.get('/api/yt-info', async ({ res, url, ytKey, pool }) => {
    const pedidos = [...new Set((url.searchParams.get('ids') || '').split(',').filter((i) => /^[\w-]{11}$/.test(i)))].slice(0, 50);
    // só ids que estão no acervo: endpoint público não pode servir de proxy (nem gastar a cota) para qualquer vídeo
    const ids = pedidos.length ? (await pool.query("SELECT DISTINCT youtube_id FROM memes WHERE youtube_id = ANY($1) AND status <> 'removido'", [pedidos])).rows.map((x) => x.youtube_id) : [];
    return send(res, 200, ids.length ? await infoYt(ytKey, ids) : {}, { 'Cache-Control': 'public, max-age=3600' });
  });
}

// ---- canal e duração dos vídeos (linha do tempo imersiva: o Orkut mostra o canal de verdade, o ICQ e o Winamp o tempo do vídeo) ----
// Com YT_API_KEY: YouTube Data API (duração, nome e foto do canal). Sem chave: só o nome do canal, pelo oEmbed público do YouTube.
// Cache em memória: 24 h (o que veio vazio, 1 h). No máximo 50 ids por pedido e 6 pedidos ao YouTube ao mesmo tempo.
let buscaYt = (...a) => globalThis.fetch(...a);
/** Teste: troca o fetch (sem rede). */
export function usarBuscaYt(f) { buscaYt = f; buscaTrocada = true; }
let buscaTrocada = false;
const infoCache = new Map(); // id -> { ate, data }
const isoSeg = (d) => { const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(d || ''); return m ? (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0) : null; };
const urlFoto = (u) => (typeof u === 'string' && /^https:\/\/yt3\.(ggpht|googleusercontent)\.com\//.test(u) ? u : null);
async function comTempo(p, ms = 5000) { let t; try { return await Promise.race([p, new Promise((_, n) => { t = setTimeout(() => n(new Error('tempo')), ms); })]); } finally { clearTimeout(t); } }

async function infoPelaApi(ytKey, ids) {
  const out = {};
  const r = await comTempo(buscaYt(`https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&id=${ids.join(',')}&key=${ytKey}`));
  if (!r.ok) return out;
  const d = await r.json(), canais = {};
  for (const it of d.items || []) {
    out[it.id] = { canal: it.snippet?.channelTitle || null, canal_url: it.snippet?.channelId ? `https://www.youtube.com/channel/${it.snippet.channelId}` : null,
      foto: null, duracao: isoSeg(it.contentDetails?.duration) };
    if (it.snippet?.channelId) (canais[it.snippet.channelId] ||= []).push(it.id);
  }
  const ch = Object.keys(canais);
  if (ch.length) {
    const rc = await comTempo(buscaYt(`https://www.googleapis.com/youtube/v3/channels?part=snippet&id=${ch.join(',')}&key=${ytKey}`));
    if (rc.ok) for (const c of (await rc.json()).items || []) {
      const foto = urlFoto(c.snippet?.thumbnails?.default?.url);
      for (const id of canais[c.id] || []) out[id].foto = foto;
    }
  }
  return out;
}
async function infoPeloOembed(ids) {
  const out = {};
  for (let i = 0; i < ids.length; i += 6) {
    await Promise.all(ids.slice(i, i + 6).map(async (id) => {
      try {
        const r = await comTempo(buscaYt(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent('https://www.youtube.com/watch?v=' + id)}`), 4000);
        if (!r.ok) return;
        const d = await r.json();
        out[id] = { canal: typeof d.author_name === 'string' ? d.author_name.slice(0, 100) : null,
          canal_url: typeof d.author_url === 'string' && /^https:\/\/www\.youtube\.com\//.test(d.author_url) ? d.author_url : null, foto: null, duracao: null };
      } catch { /* sem rede ou vídeo fora do ar: fica sem */ }
    }));
  }
  // sem chave, a foto do canal vem da própria página pública do canal (a imagem de compartilhamento, og:image)
  const urls = [...new Set(Object.values(out).map((x) => x.canal_url).filter(Boolean))];
  for (let i = 0; i < urls.length; i += 4) {
    await Promise.all(urls.slice(i, i + 4).map(async (u) => {
      const foto = await fotoDoCanal(u);
      if (foto) for (const x of Object.values(out)) if (x.canal_url === u) x.foto = foto;
    }));
  }
  return out;
}
const fotoCache = new Map(); // canal_url -> { ate, foto }
async function fotoDoCanal(u) {
  const c = fotoCache.get(u); if (c && c.ate > Date.now()) return c.foto;
  let foto = null;
  try {
    const r = await comTempo(buscaYt(u, { headers: { 'Accept-Language': 'pt-BR' } }), 4000);
    if (r.ok) {
      // a página do canal tem mais de 1 MB e o og:image fica lá pelo byte 900 mil: lê até 3 MB (antes cortava em 600 mil e nunca achava)
      const html = (await r.text()).slice(0, 3000000);
      const m = /<meta\s+property="og:image"\s+content="([^"]+)"/i.exec(html) || /<link\s+rel="image_src"\s+href="([^"]+)"/i.exec(html);
      foto = m ? urlFoto(m[1].replace(/&amp;/g, '&').replace(/=s\d+(-[^&?]*)?$/, '=s88-c-k-c0x00ffffff-no-rj')) : null;
    }
  } catch { /* sem rede: fica sem foto */ }
  fotoCache.set(u, { ate: Date.now() + (foto ? 24 : 1) * 3600 * 1000, foto });
  return foto;
}
export async function infoYt(ytKey, ids) {
  const agora = Date.now(), out = {};
  const falta = ids.filter((i) => { const c = infoCache.get(i); return !c || c.ate < agora; });
  if (falta.length) {
    let novo = {};
    try { novo = ytKey ? await infoPelaApi(ytKey, falta) : await infoPeloOembed(falta); } catch { novo = {}; }
    for (const i of falta) infoCache.set(i, { ate: agora + (novo[i] ? 24 : 1) * 3600 * 1000, data: novo[i] || null });
  }
  for (const i of ids) { const c = infoCache.get(i); if (c && c.data) out[i] = c.data; }
  return out;
}
/** Só o nome do canal de um vídeo (oEmbed público, sem chave), ou null. Nos testes, sem rede: só quando o teste troca a busca. */
export async function canalDoVideo(id) {
  const c = infoCache.get(id); if (c && c.data && c.data.canal) return c.data.canal;
  if (!buscaTrocada && process.env.VIDEO_X === '0') return null;
  try {
    const r = await comTempo(buscaYt(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent('https://www.youtube.com/watch?v=' + id)}`), 4000);
    if (!r.ok) return null;
    const d = await r.json(); return typeof d.author_name === 'string' ? d.author_name : null;
  } catch { return null; }
}
export const limparCacheYt = () => { infoCache.clear(); fotoCache.clear(); };
