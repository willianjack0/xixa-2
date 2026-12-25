// Gravação de memes compartilhada pelo painel admin e pelo MCP: colunas, INSERT com só os campos que vieram e categorias extras.
/** Vai entrar outro vídeo no meme por um link aprovado: o fim marcado e a duração eram do vídeo antigo. Chamar ANTES de gravar o link. */
export const soltarFim = (db, id, yt) => db.query(`UPDATE memes m SET fim = NULL, duracao = NULL WHERE m.id = $1 AND (m.fim IS NOT NULL OR m.duracao IS NOT NULL)
  AND COALESCE((SELECT s.yt FROM links_sugeridos s WHERE s.meme_id = m.id AND s.status = 'aprovado' ORDER BY s.revisado_em DESC LIMIT 1), m.youtube_id) IS DISTINCT FROM $2`, [id, yt]);
/** Trocou o link do vídeo sem mandar a duração do novo: a antiga não vale mais (o player mostra a certa quando o vídeo carrega). */
export function soltarDuracao(dados, antes) {
  const trocou = ['youtube_id', 'video_url'].some((c) => c in dados && (dados[c] ?? null) !== (antes[c] ?? null));
  if (trocou && !('duracao' in dados) && antes.duracao != null) dados.duracao = null;
}
export const COLUNAS_MEME = 'id, titulo, ano, data, categoria, tipo, raridade, emoji, descricao, autor, duracao, youtube_id, inicio, fim, vertical, video_url, video_corte, cuidado_tipo, cuidado_nota, versao_de, versao_tipo, adicionado_em, status';
/** categorias a mais do meme (além da principal), em ordem alfabética: usar com o meme como "m" */
export const CATEGORIAS_EXTRAS = `COALESCE((SELECT json_agg(x.categoria ORDER BY x.categoria) FROM meme_categorias x WHERE x.meme_id = m.id), '[]'::json) AS categorias`;
const INSERIVEIS = ['titulo', 'ano', 'data', 'categoria', 'tipo', 'emoji', 'descricao', 'autor', 'duracao', 'youtube_id', 'inicio', 'fim', 'vertical', 'video_url', 'video_corte', 'cuidado_tipo', 'cuidado_nota', 'versao_de', 'versao_tipo', 'status'];

/** INSERT do meme com os campos de `d` que vieram (nomes vêm da lista fixa, nunca do corpo). */
export async function inserirMeme(cli, id, d) {
  const cols = INSERIVEIS.filter((c) => d[c] !== undefined);
  const { rows: [m] } = await cli.query(
    `INSERT INTO memes (id, ${cols.join(', ')}) VALUES ($1, ${cols.map((_, i) => '$' + (i + 2)).join(', ')}) RETURNING ${COLUNAS_MEME}`,
    [id, ...cols.map((c) => d[c])]);
  return m;
}

/** Troca as categorias extras do meme pela lista (a principal nunca entra repetida como extra). Devolve a lista gravada. */
export async function gravarCategorias(cli, memeId, extras) {
  const { rows: [m] } = await cli.query('SELECT categoria FROM memes WHERE id = $1', [memeId]);
  const lista = extras.filter((c) => !m || c !== m.categoria);
  await cli.query('DELETE FROM meme_categorias WHERE meme_id = $1', [memeId]);
  for (const c of lista) await cli.query('INSERT INTO meme_categorias (meme_id, categoria) VALUES ($1, $2) ON CONFLICT DO NOTHING', [memeId, c]);
  return lista.sort();
}
