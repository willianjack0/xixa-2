// Vídeos que não tocam no site (YouTube, X, Instagram, TikTok e Facebook).
//  POST /api/videos-bloqueados  (público) o player avisa: { meme_id, codigo } quando o YouTube recusa o vídeo, ou
//       { meme_id, motivo } nas outras redes (motivo: arquivo | player | nao_abriu | visitante). Avisa os admins no sino.
//  POST /api/admin/videos-bloqueados/tocando  { meme_id } a equipe conferiu e está tocando: sai da lista.
//  GET  /api/admin/videos-bloqueados  lista os memes com aviso para o link atual; com ?conferir=1 e a chave da API do
//       YouTube (YT_API_KEY), confere TODOS os vídeos publicados agora: removido, privado e incorporação desligada.
//       Vídeo só com restrição de idade não é vídeo caído: fica de fora da lista e do sino.
import { send, lerJson, limited } from '../lib/http.js';
import { redeDoLink, avisoRepetido, conferirSino, conferirNoYoutube, motivoDaRecusa, MOTIVO_REDE } from '../lib/videos-caidos.js';
import { auditar } from '../lib/auditoria.js';

const CODIGOS = new Set([2, 5, 100, 101, 150]);
export const MOTIVO = {
  2: 'link quebrado', 5: 'o navegador não toca este vídeo', 100: 'removido ou privado',
  101: 'incorporação desligada ou restrição de idade', 150: 'incorporação desligada ou restrição de idade',
  nao_encontrado: 'removido ou privado', incorporacao: 'o dono desligou a incorporação', idade: 'restrição de idade', privado: 'privado',
  outro: 'bloqueado fora do YouTube', incerto: 'pode ser só restrição de idade'
};

const linkYt = (id) => 'https://www.youtube.com/watch?v=' + id;
const HOJE = (t) => `COALESCE((${t}.avisado_em AT TIME ZONE 'America/Sao_Paulo')::date = (now() AT TIME ZONE 'America/Sao_Paulo')::date, false)`;

export default function registrar(r) {
  r.post('/api/videos-bloqueados', async ({ req, res, pool, ip, ytKey }) => {
    if (limited('vbloq:' + ip, 30)) return send(res, 429, { erro: 'calma' });
    const b = await lerJson(req);
    if (!b || typeof b !== 'object' || Array.isArray(b)) return send(res, 400, { erro: 'json inválido' });
    const id = String(b.meme_id || ''), codigo = Number(b.codigo);
    if (typeof b.motivo === 'string' && b.codigo === undefined) {
      if (!/^[a-z0-9-]{1,80}$/.test(id) || !Object.hasOwn(MOTIVO_REDE, b.motivo)) return send(res, 400, { erro: 'dados inválidos' });
      if (avisoRepetido(ip, id)) return send(res, 202, { ok: true }); // a mesma pessoa conta uma vez por dia
      // vale só para o link atual; conferido pela equipe há menos de 7 dias não volta
      const { rowCount: n } = await pool.query(
        `INSERT INTO videos_rede_avisos AS a (meme_id, video_url, motivo)
         SELECT m.id, m.video_url, $2 FROM memes m WHERE m.id = $1 AND m.status = 'publicado' AND m.youtube_id IS NULL AND m.video_url IS NOT NULL
         ON CONFLICT (meme_id, video_url) DO UPDATE SET motivo = EXCLUDED.motivo, ultima_em = now(),
           vezes = CASE WHEN a.ok_em IS NULL THEN a.vezes + 1 ELSE 1 END, avisado_em = CASE WHEN a.ok_em IS NULL THEN a.avisado_em END, ok_em = NULL
         WHERE a.ok_em IS NULL OR a.ok_em < now() - interval '7 days'`, [id, b.motivo]);
      if (n) await conferirSino(pool);
      return send(res, 202, { ok: n > 0 });
    }
    if (!/^[a-z0-9-]{1,80}$/.test(id) || !CODIGOS.has(codigo)) return send(res, 400, { erro: 'dados inválidos' });
    // só vale para o link atual de um meme publicado (o cliente não escolhe qual vídeo)
    const { rows: [novo] } = await pool.query(
      `INSERT INTO videos_bloqueados (meme_id, youtube_id, codigo)
       SELECT m.id, m.youtube_id, $2 FROM memes m WHERE m.id = $1 AND m.status = 'publicado' AND m.youtube_id IS NOT NULL
       ON CONFLICT (meme_id, youtube_id) DO UPDATE SET codigo = EXCLUDED.codigo, vezes = videos_bloqueados.vezes + 1, ultima_em = now()
       RETURNING youtube_id, motivo`,
      [id, codigo]);
    if (novo) {
      // 101/150 também é o código da restrição de idade: pergunta ao YouTube qual é (uma vez por vídeo)
      if ((codigo === 101 || codigo === 150) && !novo.motivo) {
        const motivo = await motivoDaRecusa(ytKey, novo.youtube_id);
        if (motivo) await pool.query('UPDATE videos_bloqueados SET motivo = $3 WHERE meme_id = $1 AND youtube_id = $2', [id, novo.youtube_id, motivo]);
      }
      await conferirSino(pool);
    }
    return send(res, 202, { ok: !!novo });
  });

  r.get('/api/admin/videos-bloqueados', async ({ res, pool, url, ytKey }) => {
    const { rows } = await pool.query(
      `SELECT m.id, m.titulo, m.ano, m.youtube_id, v.codigo, v.motivo, v.vezes, v.ultima_em, ${HOJE('v')} AS hoje
         FROM videos_bloqueados v JOIN memes m ON m.id = v.meme_id AND m.youtube_id = v.youtube_id
        WHERE m.status = 'publicado' ORDER BY v.ultima_em DESC LIMIT 500`);
    // os antigos (de antes da conferência) ainda não têm motivo: pergunta agora. Sem a chave, de 6 em 6 e no máximo 60 por vez
    const duvida = rows.filter((x) => (x.codigo === 101 || x.codigo === 150) && (!x.motivo || (ytKey && x.motivo === 'incerto')));
    const gravar = async (x, motivo) => { x.motivo = motivo; await pool.query('UPDATE videos_bloqueados SET motivo = $3 WHERE meme_id = $1 AND youtube_id = $2', [x.id, x.youtube_id, motivo]); };
    if (duvida.length && ytKey) {
      try { const m = await conferirNoYoutube(ytKey, [...new Set(duvida.map((x) => x.youtube_id))]); for (const x of duvida) await gravar(x, m[x.youtube_id] || 'outro'); } catch { /* o YouTube não respondeu: continua sem motivo */ }
    } else for (let i = 0; i < Math.min(60, duvida.length); i += 6) {
      await Promise.all(duvida.slice(i, i + 6).map(async (x) => { const m = await motivoDaRecusa('', x.youtube_id); if (m) await gravar(x, m); }));
    }
    // só restrição de idade não é vídeo caído (um removido depois disso volta com o código 100)
    const soIdade = (x) => x.motivo === 'idade' && (x.codigo === 101 || x.codigo === 150);
    const itens = new Map(rows.filter((x) => !soIdade(x)).map((x) => [x.id, { id: x.id, titulo: x.titulo, ano: x.ano, youtube_id: x.youtube_id, rede: 'youtube', url: linkYt(x.youtube_id), hoje: x.hoje, motivo: ((x.codigo === 101 || x.codigo === 150) && MOTIVO[x.motivo]) || MOTIVO[x.codigo] || 'não toca', avisos: x.vezes, ultimo_aviso: x.ultima_em, fonte: 'site' }]));
    const { rows: redes } = await pool.query(
      `SELECT m.id, m.titulo, m.ano, v.video_url, v.motivo, v.vezes, v.ultima_em, ${HOJE('v')} AS hoje
         FROM videos_rede_avisos v JOIN memes m ON m.id = v.meme_id AND m.video_url = v.video_url
        WHERE m.status = 'publicado' AND m.youtube_id IS NULL AND v.ok_em IS NULL ORDER BY v.ultima_em DESC LIMIT 500`);
    for (const x of redes) itens.set(x.id, { id: x.id, titulo: x.titulo, ano: x.ano, youtube_id: null, rede: redeDoLink(x.video_url), url: x.video_url, hoje: x.hoje, motivo: MOTIVO_REDE[x.motivo] || 'não abre', avisos: x.vezes, ultimo_aviso: x.ultima_em, fonte: 'site' });
    let conferido = false, erro = null;
    if (url.searchParams.get('conferir') === '1') {
      if (!ytKey) erro = 'sem YT_API_KEY no servidor: a lista mostra só os avisos do site';
      else {
        try {
          const { rows: ms } = await pool.query("SELECT id, titulo, ano, youtube_id FROM memes WHERE status = 'publicado' AND youtube_id IS NOT NULL ORDER BY ano, id");
          const ruins = await conferirNoYoutube(ytKey, [...new Set(ms.map((m) => m.youtube_id))]);
          for (const m of ms) {
            if (!ruins[m.youtube_id] || ruins[m.youtube_id] === 'idade') continue;
            const ja = itens.get(m.id);
            itens.set(m.id, { ...(ja || { id: m.id, titulo: m.titulo, ano: m.ano, youtube_id: m.youtube_id, rede: 'youtube', url: linkYt(m.youtube_id), hoje: false, avisos: 0, ultimo_aviso: null }), motivo: MOTIVO[ruins[m.youtube_id]], fonte: ja ? 'site e YouTube' : 'YouTube' });
          }
          conferido = true;
        } catch { erro = 'não deu para consultar o YouTube agora'; }
      }
    }
    // os de hoje primeiro; depois, o aviso mais recente; o que pode ser só idade fica por último
    const talvez = (x) => x.motivo === MOTIVO.incerto, lista = [...itens.values()].sort((a, b) => talvez(a) - talvez(b) || b.hoje - a.hoje || new Date(b.ultimo_aviso || 0) - new Date(a.ultimo_aviso || 0));
    return send(res, 200, { conferido, erro, total: lista.length, itens: lista });
  });

  r.post('/api/admin/videos-bloqueados/tocando', async (ctx) => {
    const { req, res, pool } = ctx, b = await lerJson(req), id = String((b && b.meme_id) || '');
    if (!/^[a-z0-9-]{1,80}$/.test(id)) return send(res, 400, { erro: 'dados inválidos' });
    const a = await pool.query('DELETE FROM videos_bloqueados v USING memes m WHERE m.id = v.meme_id AND m.youtube_id = v.youtube_id AND m.id = $1', [id]);
    const c = await pool.query('UPDATE videos_rede_avisos v SET ok_em = now() FROM memes m WHERE m.id = v.meme_id AND m.video_url = v.video_url AND m.id = $1 AND v.ok_em IS NULL', [id]);
    if (!a.rowCount && !c.rowCount) return send(res, 404, { erro: 'este vídeo não está mais na lista' });
    await auditar(ctx, 'video.tocando', 'memes:' + id, {});
    return send(res, 200, { ok: true });
  });
}
