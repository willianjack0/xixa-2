// "Boas novas" e a lista "Novidades" do rodapé (boas-novas.js). Os textos das novidades ficam no site; daqui saem os números, que
// se atualizam sozinhos: memes por dia, os mais novos e, para quem tem conta, a última visita e o que aconteceu com ela desde então.
//  GET /api/novidades              { hoje, dias: [{ dia, n }], memes: [...], tem: {...}, conta: null | { criada, ultima_visita, avisos } }
//  GET /api/novidades/memes?dia=   { dia, itens: [...] } os memes que entraram naquele dia (AAAA-MM-DD)
import { send, limited } from '../lib/http.js';
import { diaNoFuso } from '../economia/servico.js';
import { POR_ID } from '../conquistas/catalogo.js';
import { JUIZO_DIAS } from '../jogos/servico.js';

export const INICIO = '2026-12-01', FUSO = 'America/Sao_Paulo', TETO_DIA = 300; // antes disso o site ainda estava sendo montado
const DIA = /^\d{4}-\d{2}-\d{2}$/;
const CAPA = `m.id, m.titulo, m.ano, m.youtube_id, (SELECT i.caminho FROM midias i WHERE i.meme_id = m.id AND i.tipo = 'imagem' ORDER BY i.ordem LIMIT 1) AS imagem`;

export default function registrar(r) {
  r.get('/api/novidades', async (ctx) => {
    const { res, pool, ip } = ctx;
    if (limited('nov:' + ip, 120)) return send(res, 429, { erro: 'Muitas consultas. Aguarde um pouco.' });
    const u = await ctx.usuarioOpcional(), hoje = diaNoFuso(new Date(), FUSO);
    const [dias, memes, tem, conta] = await Promise.all([
      pool.query(`SELECT to_char(publicado_em AT TIME ZONE $1, 'YYYY-MM-DD') AS dia, count(*)::int AS n FROM memes
                   WHERE status = 'publicado' AND publicado_em >= ($2::date)::timestamp AT TIME ZONE $1 GROUP BY 1 ORDER BY 1 DESC`, [FUSO, INICIO]),
      // os mais novos que têm imagem para mostrar e nenhum aviso de conteúdo sensível
      pool.query(`SELECT * FROM (SELECT ${CAPA}, m.publicado_em FROM memes m WHERE m.status = 'publicado' AND m.cuidado_tipo IS NULL ORDER BY m.publicado_em DESC NULLS LAST LIMIT 40) k
                   WHERE youtube_id IS NOT NULL OR imagem IS NOT NULL ORDER BY publicado_em DESC NULLS LAST LIMIT 3`),
      // novidades que chegam por outros PRs: só aparecem quando já estão neste ambiente
      pool.query(`SELECT count(*) FILTER (WHERE redes <> '[]'::jsonb) >= 20 AS redes,
                    EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = 'usuarios' AND column_name = 'foto_gato') AS creditos
                    FROM personalidades WHERE tipo = 'pessoa'`),
      u && !u.banido ? doUsuario(pool, u.id, hoje) : null
    ]);
    const limpo = ({ publicado_em, ...m }) => m;
    return send(res, 200, { hoje, dias: dias.rows, memes: memes.rows.map(limpo), tem: { redes: !!tem.rows[0].redes, conquistas: POR_ID.has('tv-1'), juizo3: JUIZO_DIAS === 3, creditos: !!tem.rows[0].creditos }, conta }, { 'Cache-Control': 'no-store' });
  });

  r.get('/api/novidades/memes', async ({ res, pool, url, ip }) => {
    if (limited('nov:' + ip, 120)) return send(res, 429, { erro: 'Muitas consultas. Aguarde um pouco.' });
    const dia = url.searchParams.get('dia') || '', d = DIA.test(dia) ? new Date(dia + 'T00:00:00Z') : null;
    if (!d || Number.isNaN(+d) || d.toISOString().slice(0, 10) !== dia) return send(res, 400, { erro: 'dia inválido (AAAA-MM-DD)' });
    const { rows } = await pool.query(`SELECT ${CAPA} FROM memes m WHERE m.status = 'publicado'
        AND m.publicado_em >= ($2::date)::timestamp AT TIME ZONE $1 AND m.publicado_em < ($2::date + 1)::timestamp AT TIME ZONE $1
      ORDER BY m.publicado_em DESC LIMIT ${TETO_DIA}`, [FUSO, dia]);
    return send(res, 200, { dia, itens: rows }, { 'Cache-Control': 'public, max-age=60' });
  });
}

/** Última visita antes de hoje (o ref da visita diária é o dia) e os 3 avisos do sininho mais novos desde então. */
async function doUsuario(pool, id, hoje) {
  const { rows: [c] } = await pool.query(
    `SELECT to_char(u.criado_em AT TIME ZONE $3, 'YYYY-MM-DD') AS criada,
            (SELECT max(ref) FROM eventos_xp WHERE usuario_id = u.id AND motivo = 'visita_diaria' AND ref < $2) AS ultima_visita
       FROM usuarios u WHERE u.id = $1`, [id, hoje, FUSO]);
  if (!c) return null;
  const { rows: avisos } = c.ultima_visita ? await pool.query(
    `SELECT tipo, texto FROM notificacoes WHERE usuario_id = $1 AND lida_em IS NULL AND criada_em >= ($2::date)::timestamp AT TIME ZONE $3 ORDER BY criada_em DESC, id DESC LIMIT 3`, [id, c.ultima_visita, FUSO]) : { rows: [] };
  return { ...c, avisos };
}
