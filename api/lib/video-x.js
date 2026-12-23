// Vídeo de post do X tocando no player do site: o link do post (x.com/…/status/ID ou …/status/ID/video/1, o
// "Copiar link do vídeo") vira o endereço do arquivo do vídeo em video.twimg.com, lido do endpoint público de
// incorporação do X (o mesmo que o widget oficial usa). Nada é baixado nem hospedado aqui: só o endereço e a capa.

const POST = /^https:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/[A-Za-z0-9_]{1,15}\/status\/(\d{5,25})(?:[/?#]|$)/;
export const idDoPostX = (url) => { const m = POST.exec(String(url || '').trim()); return m ? m[1] : null; };
// o endpoint pede um token derivado do id (mesma conta do widget do X)
const tokenX = (id) => ((Number(id) / 1e15) * Math.PI).toString(36).replace(/(0+|\.)/g, '');
const ARQUIVO = /^https:\/\/video\.twimg\.com\/[\w./-]+\.mp4(\?[\w=&.-]*)?$/;
const CAPA = /^https:\/\/pbs\.twimg\.com\/[\w./-]+\.(jpg|jpeg|png|webp)(\?[\w=&.-]*)?$/;
const lado = (v) => { const m = /\/(\d{2,5})x(\d{2,5})\//.exec(v.url); return m ? Math.min(+m[1], +m[2]) : 0; };

/**
 * Lê o vídeo do post. Devolve { arquivo, capa, largura, altura } ou null (não é post do X, post sem vídeo, X fora do
 * ar, demora mais que `tempo`). Nunca lança. `buscar` é o fetch (os testes trocam por um falso).
 */
export async function videoDoX(url, { buscar = globalThis.fetch, tempo = 6000 } = {}) {
  const id = idDoPostX(url);
  if (!id || typeof buscar !== 'function') return null;
  const ctl = new AbortController();
  let t;
  // o tempo vale mesmo se a busca ignorar o abort
  const esgotou = new Promise((_, rej) => { t = setTimeout(() => { ctl.abort(); rej(new Error('tempo')); }, tempo); });
  try {
    const r = await Promise.race([esgotou, buscar(`https://cdn.syndication.twimg.com/tweet-result?id=${id}&lang=pt&token=${tokenX(id)}`,
      { signal: ctl.signal, headers: { accept: 'application/json', 'user-agent': 'Mozilla/5.0 (compatible; naosalvo)' } })]);
    if (!r || !r.ok) return null;
    const d = await Promise.race([esgotou, r.json()]);
    const md = (Array.isArray(d && d.mediaDetails) ? d.mediaDetails : []).find((x) => x && (x.type === 'video' || x.type === 'animated_gif'));
    if (!md) return null;
    const mp4 = (md.video_info?.variants || []).filter((v) => v && v.content_type === 'video/mp4' && ARQUIVO.test(v.url || '') && v.url.length <= 500);
    if (!mp4.length) return null;
    // a melhor qualidade até 720p: o player é pequeno e o arquivo maior só pesa no celular
    mp4.sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0));
    const v = mp4.find((x) => lado(x) <= 720) || mp4[mp4.length - 1];
    const capa = CAPA.test(md.media_url_https || '') && md.media_url_https.length <= 500 ? md.media_url_https : null;
    const num = (n) => (Number.isInteger(n) && n >= 1 && n <= 10000 ? n : null);
    return { arquivo: v.url, capa, largura: num(md.original_info?.width), altura: num(md.original_info?.height) };
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

/**
 * Depois de salvar um meme: se o video_url é post do X, guarda o vídeo dele; se não é (ou mudou para outra rede),
 * limpa. Melhor esforço: falhar aqui nunca desfaz o salvamento (o site mostra o post do X como antes).
 * `forcar` lê de novo mesmo se já tem vídeo guardado (o link mudou).
 */
// testes: VIDEO_X=0 desliga a busca (sem rede); usarBuscaX(fn) troca o fetch por um falso
let buscaX = null;
export const usarBuscaX = (f) => { buscaX = f; };
export async function completarVideoX(pool, memeId, { forcar = false, buscar = buscaX } = {}) {
  if (!buscar && process.env.VIDEO_X === '0') return null;
  try {
    const { rows: [m] } = await pool.query('SELECT video_url, video_arquivo, video_capa FROM memes WHERE id = $1', [memeId]);
    if (!m) return null;
    if (!idDoPostX(m.video_url)) {
      if (m.video_arquivo || m.video_capa) await pool.query('UPDATE memes SET video_arquivo = NULL, video_capa = NULL, video_largura = NULL, video_altura = NULL WHERE id = $1', [memeId]);
      return null;
    }
    if (m.video_arquivo && !forcar) return null;
    const v = await videoDoX(m.video_url, buscar ? { buscar } : {});
    if (!v) {
      if (forcar && (m.video_arquivo || m.video_capa)) await pool.query('UPDATE memes SET video_arquivo = NULL, video_capa = NULL, video_largura = NULL, video_altura = NULL WHERE id = $1', [memeId]);
      return null;
    }
    await pool.query('UPDATE memes SET video_arquivo = $2, video_capa = $3, video_largura = $4, video_altura = $5 WHERE id = $1',
      [memeId, v.arquivo, v.capa, v.largura, v.altura]);
    return v;
  } catch {
    return null;
  }
}
