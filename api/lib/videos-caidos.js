// Vídeo que parou de tocar: decide quando o caso é sério o bastante e avisa os administradores no sino.
import { notificar } from './notificacoes.js';

async function comTempo(p, ms) { let t; try { return await Promise.race([p, new Promise((_, n) => { t = setTimeout(() => n(new Error('tempo')), ms); })]); } finally { clearTimeout(t); } }

/** Confere os vídeos na API do YouTube (50 por chamada). Devolve { yt: motivo } só dos que têm algum problema. */
export async function conferirNoYoutube(ytKey, ids) {
  const out = {};
  for (let i = 0; i < ids.length; i += 50) {
    const lote = ids.slice(i, i + 50);
    const r = await comTempo(fetch(`https://www.googleapis.com/youtube/v3/videos?part=status,contentDetails&id=${lote.join(',')}&key=${encodeURIComponent(ytKey)}`), 8000);
    if (!r.ok) throw new Error('youtube ' + r.status);
    const d = await r.json(), achados = new Map((d.items || []).map((it) => [it.id, it]));
    for (const id of lote) {
      const it = achados.get(id);
      if (!it) out[id] = 'nao_encontrado';
      else if (it.status?.privacyStatus === 'private') out[id] = 'privado';
      else if (it.status?.embeddable === false) out[id] = 'incorporacao'; // antes da idade: com os dois, continua bloqueado aqui
      else if (it.contentDetails?.contentRating?.ytRating === 'ytAgeRestricted') out[id] = 'idade';
    }
  }
  return out;
}

/**
 * Por que o YouTube recusou (101/150): idade, incorporacao, privado, nao_encontrado, outro (bloqueado aqui por outra razão, como direitos autorais)
 * ou incerto. Sem YT_API_KEY usa o oEmbed público, que diz se foi removido ou bloqueado, mas não separa idade do resto: aí é incerto.
 * Devolve null se não deu para perguntar agora (tenta de novo no próximo aviso).
 */
export async function motivoDaRecusa(ytKey, id) {
  try {
    if (ytKey) return (await conferirNoYoutube(ytKey, [id]))[id] || 'outro';
    const r = await comTempo(fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent('https://www.youtube.com/watch?v=' + id)}`), 4000);
    if (r.ok) return 'incerto';
    return { 401: 'incorporacao', 403: 'privado', 400: 'nao_encontrado', 404: 'nao_encontrado' }[r.status] || null;
  } catch { return null; }
}

export const MOTIVO_REDE = {
  arquivo: 'o arquivo do vídeo não abre mais', player: 'a rede recusou o vídeo',
  nao_abriu: 'não carregou', visitante: 'um visitante avisou que não abre'
};
const REDES = [['x', /(^|\.)(x|twitter)\.com$/i], ['instagram', /(^|\.)instagram\.com$/i], ['tiktok', /(^|\.)tiktok\.com$/i], ['facebook', /(^|\.)(facebook\.com|fb\.watch)$/i]];
export function redeDoLink(url) {
  try { const h = new URL(url).hostname; return (REDES.find(([, re]) => re.test(h)) || ['outra'])[0]; } catch { return 'outra'; }
}

// a mesma pessoa avisando do mesmo meme conta uma vez por dia. Só na memória: nada sobre quem avisou vai para o banco
const vistos = new Map(), DIA = 864e5;
export function avisoRepetido(ip, memeId, agora = Date.now()) {
  if (vistos.size > 20000) for (const [k, t] of vistos) if (agora - t > DIA) vistos.delete(k);
  if (vistos.size > 40000) vistos.clear();
  const k = ip + '|' + memeId, t = vistos.get(k);
  if (t && agora - t < DIA) return true;
  vistos.set(k, agora);
  return false;
}

const DIA_SP = "AT TIME ZONE 'America/Sao_Paulo')::date", HOJE_SP = `(now() ${DIA_SP}`;
// Vídeo caído é o removido, o privado e o bloqueado fora do YouTube. Só restrição de idade não conta, nem o que não deu para confirmar.
// O 5 é problema do navegador de quem viu: precisa se repetir. Nas redes, 2 pessoas.
const SERIO_YT = "(v.codigo IN (2, 100) OR (v.codigo = 5 AND v.vezes >= 3) OR (v.codigo IN (101, 150) AND v.motivo IN ('nao_encontrado', 'privado', 'incorporacao', 'outro')))", SERIO_REDE = 'v.ok_em IS NULL AND v.vezes >= 2';

/**
 * Marca os casos novos e atualiza o sino: UMA notificação por dia para cada admin, com o número do dia ("3 vídeos caíram hoje").
 * Se outro cair depois, a mesma notificação sobe de número e volta a ficar não lida. Nunca derruba o aviso do player.
 */
export async function conferirSino(pool) {
  let cli;
  try {
    cli = await pool.connect();
    await cli.query('BEGIN');
    await cli.query("SELECT pg_advisory_xact_lock(hashtext('videos-caidos'))"); // dois avisos juntos não duplicam a notificação
    const a = await cli.query(`UPDATE videos_bloqueados v SET avisado_em = now() WHERE v.avisado_em IS NULL AND ${SERIO_YT}`);
    const b = await cli.query(`UPDATE videos_rede_avisos v SET avisado_em = now() WHERE v.avisado_em IS NULL AND ${SERIO_REDE}`);
    if (!a.rowCount && !b.rowCount) { await cli.query('COMMIT'); return false; }
    // só os que continuam caídos: link já trocado ou meme fora do ar não conta
    const { rows } = await cli.query(
      `SELECT m.titulo FROM videos_bloqueados v JOIN memes m ON m.id = v.meme_id AND m.youtube_id = v.youtube_id WHERE m.status = 'publicado' AND (v.avisado_em ${DIA_SP} = ${HOJE_SP}
       UNION ALL
       SELECT m.titulo FROM videos_rede_avisos v JOIN memes m ON m.id = v.meme_id AND m.video_url = v.video_url WHERE m.status = 'publicado' AND m.youtube_id IS NULL AND v.ok_em IS NULL AND (v.avisado_em ${DIA_SP} = ${HOJE_SP}`);
    if (rows.length) {
      const texto = rows.length === 1 ? `1 vídeo caiu hoje: “${rows[0].titulo.slice(0, 80)}”. Veja e troque o link.` : `${rows.length} vídeos caíram hoje. Veja a lista e troque os links.`;
      const { rows: adm } = await cli.query("SELECT id FROM usuarios WHERE papel = 'admin' AND NOT banido AND removida_em IS NULL");
      for (const { id } of adm) {
        const { rowCount } = await cli.query(
          `UPDATE notificacoes SET texto = $2, lida_em = NULL, criada_em = now() WHERE usuario_id = $1 AND tipo = 'video_caido' AND (criada_em ${DIA_SP} = ${HOJE_SP}`, [id, texto]);
        if (!rowCount) await notificar(cli, id, 'video_caido', texto, '/seppzone/#videos-caidos');
      }
    }
    await cli.query('COMMIT');
    return true;
  } catch (e) {
    if (cli) await cli.query('ROLLBACK').catch(() => {});
    console.error('videos-caidos:', e.message);
    return false;
  } finally { if (cli) cli.release(); }
}
