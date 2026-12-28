// "Autor" do meme = o perfil que publicou o vídeo ou a imagem (canal do YouTube, @ do X, do TikTok ou do Instagram, fonte da imagem).
// Quem mandou o meme para o site nunca é o autor: esse nome sai do envio (enviado_por).
import { canalDoVideo } from '../routes/yt.js';
import { perfilDoInstagram } from '../routes/capa.js';
import { perfilDoLink } from './perfil-do-link.js';

export { perfilDoLink };
/** Nome do canal como aparece para as pessoas: sem o " - Topic" que o YouTube põe nos canais automáticos de música. */
export const nomeDoCanal = (n) => (typeof n === 'string' ? n.replace(/\s+-\s+(?:Topic|Tópico)\s*$/i, '').replace(/\s+/g, ' ').trim().slice(0, 80).trim() || null : null);
/** Fonte da imagem que serve de autor: um nome, não um endereço. */
export const fonteComoAutor = (f) => { const t = typeof f === 'string' ? f.trim() : ''; return t && t.length <= 80 && !/^(?:https?:\/\/|www\.)/i.test(t) ? t : null; };

/** Depois de salvar: sem autor (ou com o link trocado, `forcar`), põe o perfil que publicou. Melhor esforço: nunca desfaz o salvamento. */
export async function completarAutor(pool, memeId, { forcar = false } = {}) {
  try {
    const { rows: [m] } = await pool.query('SELECT autor, youtube_id, video_url FROM memes WHERE id = $1', [memeId]);
    if (!m || (m.autor && !forcar) || (!m.youtube_id && !m.video_url)) return null;
    const autor = m.youtube_id ? nomeDoCanal(await canalDoVideo(m.youtube_id)) : perfilDoLink(m.video_url) || await perfilDoInstagram(m.video_url);
    if (autor === m.autor || (!autor && !forcar)) return autor;
    await pool.query('UPDATE memes SET autor = $2 WHERE id = $1 AND autor IS NOT DISTINCT FROM $3', [memeId, autor, m.autor]);
    return autor;
  } catch { return null; }
}

// ---------- memes do Instagram que ficaram sem o @ (os antigos, e os que o Instagram não respondeu na hora) ----------
const tentados = new Map(); // meme -> quando pode tentar de novo
/** Tenta até `lote` memes por vez, com calma entre um e outro. O que não deu volta a ser tentado depois de 7 dias. */
export async function completarInstagram(pool, { lote = 20, pausa = 3000 } = {}) {
  const { rows } = await pool.query("SELECT id FROM memes WHERE autor IS NULL AND youtube_id IS NULL AND video_url ~ '^https://(www\\.)?instagram\\.com/' AND status <> 'removido' ORDER BY id");
  let n = 0;
  for (const { id } of rows.filter((m) => !(tentados.get(m.id) > Date.now())).slice(0, lote)) {
    tentados.set(id, Date.now() + 7 * 864e5);
    if (await completarAutor(pool, id)) n++;
    await new Promise((ok) => setTimeout(ok, pausa));
  }
  return n;
}
