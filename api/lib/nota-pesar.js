// Nota de pesar: a homenagem em tela cheia (nota-pesar.js no site) para alguém da Memepédia que morreu há pouco.
// O texto padrão mora no site; aqui ficam as regras: quem pode ter nota, por quanto tempo e o que aparece nela.
import { diaNoFuso } from '../economia/servico.js';
import { carregarPersonalidades } from './personalidades.js';

export const DIAS_RECENTE = 30;            // só dá para publicar até tantos dias depois do falecimento
export const PRAZOS = [3, 7, 15, 30];      // dias no ar
export const MAX_MEMES = 4;
export const TRATAMENTOS = ['ela', 'ele', 'nome'];
const FUSO = 'America/Sao_Paulo';

/** Morreu nos últimos DIAS_RECENTE dias? dia = 'AAAA-MM-DD' ou null. */
export function ehRecente(dia, agora = new Date()) {
  if (!dia) return false;
  const d = Math.round((Date.parse(diaNoFuso(agora, FUSO)) - Date.parse(dia)) / 864e5);
  return d >= 0 && d <= DIAS_RECENTE;
}

const COLUNAS = `n.id::int AS id, n.personalidade_id, n.tratamento, n.foto, n.foto_ajuste, n.causa, n.info, n.mensagem, n.memes, n.noticia, n.dias, n.publicada_em, n.termina_em`;

/** As notas que estão no ar, da mais nova para a mais antiga, prontas para a tela (sem o link da fonte, que é só da equipe). */
export async function notasNoAr(pool) {
  const { rows } = await pool.query(
    `SELECT ${COLUNAS}, p.nome, p.faleceu_em::text AS faleceu_em, p.foto AS foto_cadastro
       FROM notas_pesar n JOIN personalidades p ON p.id = n.personalidade_id
      WHERE n.termina_em > now() AND p.faleceu_em IS NOT NULL ORDER BY n.publicada_em DESC, n.id DESC LIMIT 5`);
  if (!rows.length) return [];
  const [capas, { itens }] = await Promise.all([capasDosMemes(pool, rows.flatMap((n) => n.memes)), carregarPersonalidades(pool)]);
  const total = new Map(itens.map((p) => [p.id, p.memes.length]));
  return rows.map(({ noticia, dias, publicada_em, termina_em, foto, foto_ajuste, foto_cadastro, memes, ...n }) => ({
    ...n, foto: foto || foto_cadastro, foto_ajuste: foto_ajuste || null, memes: memes.map((id) => capas.get(id)).filter(Boolean), total: total.get(n.personalidade_id) || 0
  }));
}

export async function notaDe(pool, id) {
  const { rows: [n] } = await pool.query(`SELECT ${COLUNAS}, n.termina_em > now() AS no_ar FROM notas_pesar n WHERE n.personalidade_id = $1`, [id]);
  return n || null;
}

/** Título, ano e imagem dos memes publicados da lista: Map id -> meme. */
export async function capasDosMemes(pool, ids) {
  if (!ids.length) return new Map();
  const { rows } = await pool.query(
    `SELECT m.id, m.titulo, m.ano, m.youtube_id, (SELECT i.caminho FROM midias i WHERE i.meme_id = m.id AND i.tipo = 'imagem' ORDER BY i.ordem LIMIT 1) AS imagem
       FROM memes m WHERE m.id = ANY($1) AND m.status = 'publicado'`, [ids]);
  return new Map(rows.map((m) => [m.id, m]));
}
