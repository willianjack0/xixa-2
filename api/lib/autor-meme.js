// "Autor" do meme = o perfil que publicou o vídeo ou a imagem (canal do YouTube, @ do X ou do TikTok, fonte da imagem).
// Quem mandou o meme para o site nunca é o autor: esse nome sai do envio (enviado_por).
import { canalDoVideo } from '../routes/yt.js';

const X = /^https?:\/\/(?:www\.|mobile\.|m\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})\/status\/\d/i;
const TIKTOK = /^https?:\/\/(?:www\.|m\.)?tiktok\.com\/@([\w.]{1,30})\//i;
/** O @ que está no próprio link do post (x.com/i/status não diz de quem é). Instagram não traz o perfil no link. */
export const perfilDoLink = (url) => { const u = String(url || '').trim(), x = X.exec(u); if (x) return x[1].toLowerCase() === 'i' ? null : '@' + x[1]; const t = TIKTOK.exec(u); return t ? '@' + t[1] : null; };
/** Nome do canal como aparece para as pessoas: sem o " - Topic" que o YouTube põe nos canais automáticos de música. */
export const nomeDoCanal = (n) => (typeof n === 'string' ? n.replace(/\s+-\s+(?:Topic|Tópico)\s*$/i, '').replace(/\s+/g, ' ').trim().slice(0, 80).trim() || null : null);
/** Fonte da imagem que serve de autor: um nome, não um endereço. */
export const fonteComoAutor = (f) => { const t = typeof f === 'string' ? f.trim() : ''; return t && t.length <= 80 && !/^(?:https?:\/\/|www\.)/i.test(t) ? t : null; };

/** Depois de salvar: sem autor (ou com o link trocado, `forcar`), põe o perfil que publicou. Melhor esforço: nunca desfaz o salvamento. */
export async function completarAutor(pool, memeId, { forcar = false } = {}) {
  try {
    const { rows: [m] } = await pool.query('SELECT autor, youtube_id, video_url FROM memes WHERE id = $1', [memeId]);
    if (!m || (m.autor && !forcar) || (!m.youtube_id && !m.video_url)) return null;
    const autor = m.youtube_id ? nomeDoCanal(await canalDoVideo(m.youtube_id)) : perfilDoLink(m.video_url);
    if (autor === m.autor || (!autor && !forcar)) return autor;
    await pool.query('UPDATE memes SET autor = $2 WHERE id = $1 AND autor IS NOT DISTINCT FROM $3', [memeId, autor, m.autor]);
    return autor;
  } catch { return null; }
}
