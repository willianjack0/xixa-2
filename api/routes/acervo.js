// Leitura do acervo (público): memes, eras, categorias. Só memes com status 'publicado'.
// Cache curto: o acervo muda raramente (aprovação de envio/edição) e o site pode tolerar ~1 min.
// É também a API pública de busca (guia em desenvolvedores.html): limite por IP por minuto, teto de itens por resposta
// e fila curta para a listagem, para ninguém (robô ou integração) derrubar o servidor.
import { idsDaBusca } from '../lib/busca-tolerante.js';
import { send, sendCacheavel } from '../lib/http.js';
import { VOTE_ID } from './votos.js';
import { categoriaCanonica } from '../lib/categorias.js';
import { criarLimitador, cabecalhos429 } from '../lib/limite-taxa.js';
import { criarSemaforo } from '../lib/semaforo.js';
import { inteiroDoAmbiente } from '../lib/config.js';

// s-maxage + stale-while-revalidate: o Cloudflare (com regra de cache para /api/) serve da borda e revalida em segundo plano.
// Dados públicos e sem cookie: qualquer site pode ler (CORS aberto só para leitura).
const CACHE = { 'Cache-Control': 'public, max-age=60, s-maxage=60, stale-while-revalidate=300', 'Access-Control-Allow-Origin': '*' };
export const LIMITES = Object.freeze({
  LISTA_MAX: 500,      // itens por página na listagem (o site pede de 500 em 500)
  LISTA_PADRAO: 100,   // sem ?limite=
  BUSCA_MAX: 50,       // itens por página com ?q=
  BUSCA_PADRAO: 20,
  Q_MIN: 2, Q_MAX: 60, PALAVRAS_MAX: 5
});

// busca sem acento e sem caixa, sem extensão no Postgres (unaccent): troca as letras acentuadas na consulta
const COM_ACENTO = 'ÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑáàâãäéèêëíìîïóòôõöúùûüçñ';
const SEM_ACENTO = 'aaaaaeeeeiiiiooooouuuucnaaaaaeeeeiiiiooooouuuucn';
export const normalizadoSql = (col) => `lower(translate(${col}, '${COM_ACENTO}', '${SEM_ACENTO}'))`;
export const normalizarBusca = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const escaparLike = (t) => t.replace(/[\\%_]/g, (c) => '\\' + c);
/** Palavras da busca (cada uma precisa aparecer no título, na descrição ou no autor). Vazia = busca inválida. */
export function palavrasDaBusca(q) {
  const limpa = normalizarBusca(q).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, LIMITES.Q_MAX);
  if (limpa.length < LIMITES.Q_MIN) return [];
  return [...new Set(limpa.split(/\s+/).filter((p) => p.length >= 1))].slice(0, LIMITES.PALAVRAS_MAX);
}

const COLUNAS = `m.id, m.titulo, m.ano, m.data, m.categoria, m.tipo, m.raridade, m.emoji, m.descricao, m.autor,
  m.duracao, m.youtube_id, m.inicio, m.fim, m.vertical, m.video_url, m.video_arquivo, m.video_capa, m.video_largura, m.video_altura, m.video_corte, m.cuidado_tipo, m.cuidado_nota,
  (SELECT o.id FROM memes o WHERE o.id = m.versao_de AND o.status = 'publicado') AS versao_de, m.versao_tipo, m.adicionado_em, m.publicado_em,
  (SELECT w.id::int FROM tweets w WHERE w.lugar_de = m.id AND w.status = 'publicado') AS tweet,
  (SELECT u.apelido FROM envios e JOIN usuarios u ON u.id = e.usuario_id WHERE e.meme_id = m.id AND u.removida_em IS NULL ORDER BY e.id LIMIT 1) AS enviado_por,
  (SELECT u.foto_gato FROM envios e JOIN usuarios u ON u.id = e.usuario_id WHERE e.meme_id = m.id AND u.removida_em IS NULL ORDER BY e.id LIMIT 1) AS enviado_gato,
  COALESCE((SELECT json_agg(t.e ORDER BY t.e) FROM (
      SELECT 'copa:' || to_char(c.inicio + CASE c.fases WHEN 3 THEN 13 ELSE 27 END, 'YYYY') AS e FROM copas c WHERE c.campeao = m.id
      UNION SELECT 'juizo:' || to_char(j.dia + 2, 'YYYY') FROM juizo_memes j WHERE j.meme_id = m.id AND j.fechado_em IS NOT NULL AND j.salvo > j.nao_salvo) t), '[]'::json) AS etiquetas,
  COALESCE((SELECT json_agg(x.categoria ORDER BY x.categoria) FROM meme_categorias x WHERE x.meme_id = m.id), '[]'::json) AS categorias,
  COALESCE((SELECT json_agg(json_build_object('tipo', d.tipo, 'caminho', d.caminho, 'nome', d.nome, 'origem_url', d.origem_url,
      'credito_por', d.credito_por, 'credito_url', d.credito_url, 'largura', d.largura, 'altura', d.altura) ORDER BY d.ordem, d.id)
    FROM midias d WHERE d.meme_id = m.id), '[]'::json) AS midias`;

const inteiro = (v, padrao, min, max) => {
  if (v === null || v === '') return padrao;
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : padrao;
};

export default function registrar(r) {
  // um limitador por app (os testes sobem várias): API_PUBLICA_POR_MINUTO e API_BUSCA_POR_MINUTO ajustam sem novo deploy de código
  const leitura = criarLimitador({ porMinuto: inteiroDoAmbiente('API_PUBLICA_POR_MINUTO', 120, 1, 100_000) });
  const busca = criarLimitador({ porMinuto: inteiroDoAmbiente('API_BUSCA_POR_MINUTO', 30, 1, 100_000) });
  // listagem: no máximo 3 ao mesmo tempo (2 consultas cada, num pool de 10) e 30 esperando; além disso, 503
  const listagens = criarSemaforo(inteiroDoAmbiente('API_LISTAGENS_SIMULTANEAS', 3, 1, 20), { maxEspera: 30 });
  /** Conta a requisição; passou do limite, já responde 429 e devolve false. */
  const dentroDoLimite = (limitador, ip, res) => {
    const r = limitador.registrar(ip || '?');
    if (r.ok) return true;
    send(res, 429, { erro: `limite de ${r.limite} requisições por minuto atingido; tente de novo em ${r.reset} s` },
      { ...cabecalhos429(r), 'Access-Control-Allow-Origin': '*' });
    return false;
  };

  // filtros: ?q=busca ?ano=2008 ?categoria=Vídeos ?raridade=Mítico ?limite=100 ?offset=0
  r.get('/api/memes', async ({ req, res, url, pool, ip, prontas }) => {
    if (!dentroDoLimite(leitura, ip, res)) return;
    const q = url.searchParams;
    const onde = ["m.status = 'publicado'"], val = [];
    const texto = q.get('q');
    let palavras = [], parecidos = false;
    if (texto !== null) {
      palavras = palavrasDaBusca(texto);
      if (!palavras.length) return send(res, 400, { erro: `a busca (q) precisa ter de ${LIMITES.Q_MIN} a ${LIMITES.Q_MAX} letras` }, { 'Access-Control-Allow-Origin': '*' });
      if (!dentroDoLimite(busca, ip, res)) return;
      // quem tem as palavras no título, na descrição ou no autor; sem ninguém, os parecidos (aceita erro de digitação)
      const ids = await listagens.rodar(() => idsDaBusca(pool, palavras.join(' '), "SELECT id, titulo AS principal, COALESCE(descricao, '') || ' ' || COALESCE(autor, '') AS resto FROM memes WHERE status = 'publicado'"));
      val.push(ids); onde.push(`m.id = ANY($${val.length})`); parecidos = ids.parecido; val.push(`%${escaparLike(palavras[0])}%`); onde.push(`$${val.length}::text IS NOT NULL`);
    }
    const ano = q.get('ano'); if (ano) { val.push(inteiro(ano, 0, 0, 9999)); onde.push(`m.ano = $${val.length}`); }
    const cat = q.get('categoria'); if (cat) { val.push(categoriaCanonica(cat.slice(0, 40))); onde.push(`(m.categoria = $${val.length} OR EXISTS (SELECT 1 FROM meme_categorias x WHERE x.meme_id = m.id AND x.categoria = $${val.length}))`); }
    const rar = q.get('raridade'); if (rar) { val.push(rar.slice(0, 20)); onde.push(`m.raridade = $${val.length}`); }
    const [padrao, max] = palavras.length ? [LIMITES.BUSCA_PADRAO, LIMITES.BUSCA_MAX] : [LIMITES.LISTA_PADRAO, LIMITES.LISTA_MAX];
    const limite = inteiro(q.get('limite'), padrao, 1, max), offset = inteiro(q.get('offset'), 0, 0, 1_000_000);
    const where = onde.join(' AND ');
    // na busca, quem tem a 1ª palavra no título vem antes; depois a ordem de sempre (ano, data)
    const ordem = palavras.length ? `${parecidos ? 'array_position($1::text[], m.id::text)' : `(${normalizadoSql('m.titulo')} LIKE $2) DESC`}, m.ano, m.data NULLS LAST, m.id` : 'm.ano, m.data NULLS LAST, m.id';
    // a listagem do site (sem filtro, de 500 em 500) sai pronta da memória; o resto consulta o banco
    const doSite = prontas && onde.length === 1 && limite === LIMITES.LISTA_MAX && offset % LIMITES.LISTA_MAX === 0 && offset < 20_000;
    const montar = async () => {
      const [{ rows }, { rows: [{ total }] }] = await listagens.rodar(() => Promise.all([
        pool.query(`SELECT ${COLUNAS} FROM memes m WHERE ${where} ORDER BY ${ordem} LIMIT ${limite} OFFSET ${offset}`, val),
        pool.query(`SELECT count(*)::int AS total FROM memes m WHERE ${where}`, val)
      ]));
      return { total, limite, offset, ...(parecidos ? { parecidos: true } : {}), itens: rows };
    };
    return doSite ? prontas.responder(req, res, `memes:${offset}`, 60, montar, CACHE) : sendCacheavel(req, res, await montar(), CACHE);
  });

  r.get(/^\/api\/memes\/([^/]+)$/, async ({ res, pool, params, ip }) => {
    if (!dentroDoLimite(leitura, ip, res)) return;
    const id = params[0];
    if (!VOTE_ID.test(id)) return send(res, 400, { erro: 'id inválido' });
    const { rows } = await pool.query(`SELECT ${COLUNAS} FROM memes m WHERE m.id = $1 AND m.status = 'publicado'`, [id]);
    if (!rows.length) return send(res, 404, { erro: 'meme não encontrado' });
    return send(res, 200, rows[0], CACHE);
  });

  // cartas do álbum como estão no banco (edições do painel: nome, emoji, raridade, meme e imagem; carta nova entra no fim da coleção)
  r.get('/api/cartas', async ({ res, pool, ip }) => {
    if (!dentroDoLimite(leitura, ip, res)) return;
    const { rows } = await pool.query(
      `SELECT c.id, c.colecao_id, c.numero, c.nome, c.emoji, c.raridade, c.meme_id, c.imagem
         FROM cartas c JOIN colecoes k ON k.id = c.colecao_id ORDER BY k.ordem, c.numero`);
    return send(res, 200, { itens: rows }, CACHE);
  });

  r.get('/api/eras', async ({ res, pool, ip }) => {
    if (!dentroDoLimite(leitura, ip, res)) return;
    const { rows } = await pool.query('SELECT ano, ano_fim, rotulo, lema, texto FROM eras ORDER BY ano');
    return send(res, 200, { itens: rows }, CACHE);
  });

  // números do menu Categorias, iguais aos da página inicial (common.js: itensCategorias). ?ala=1: só os memes da ala LGBTQIAPN+
  r.get('/api/categorias/menu', async ({ req, res, url, pool, ip }) => {
    if (!dentroDoLimite(leitura, ip, res)) return;
    const ala = url.searchParams.get('ala') === '1', ALA = 'LGBTQIAPN+';
    const { rows: [n] } = await pool.query(
      `WITH todos AS (SELECT m.id, m.tipo, m.categoria, m.cuidado_tipo IS NULL AND (m.categoria = $1 OR EXISTS (SELECT 1 FROM meme_categorias x WHERE x.meme_id = m.id AND x.categoria = $1)) AS na_ala
                        FROM memes m WHERE m.status = 'publicado'),
            me AS (SELECT * FROM todos WHERE na_ala OR NOT $2::boolean),
            cats AS (SELECT categoria AS nome, id FROM me UNION SELECT x.categoria, x.meme_id FROM meme_categorias x JOIN me ON me.id = x.meme_id),
            tw AS (SELECT t.categorias, t.adulto OR EXISTS (SELECT 1 FROM memes m WHERE m.id = ANY(t.memes) AND m.cuidado_tipo = 'adulto') AS adulto, EXISTS (SELECT 1 FROM me WHERE me.id = t.lugar_de) AS ja_e_meme
                     FROM tweets t WHERE t.status = 'publicado')
       SELECT (SELECT count(*)::int FROM me WHERE tipo = 'foto') AS imagens, (SELECT count(*)::int FROM me WHERE tipo IS DISTINCT FROM 'foto') AS videos,
              (SELECT count(*)::int FROM todos WHERE na_ala) AS ala, (SELECT count(*)::int FROM tw) AS tweets,
              (SELECT coalesce(json_agg(json_build_object('nome', c.nome, 'total', c.n + (SELECT count(*) FROM tw WHERE c.nome = ANY(tw.categorias) AND NOT ja_e_meme AND NOT ($2::boolean AND adulto)))), '[]'::json)
                 FROM (SELECT nome, count(*) AS n FROM cats GROUP BY nome) c) AS itens`, [ALA, ala]);
    return sendCacheavel(req, res, n, CACHE);
  });

  r.get('/api/categorias', async ({ res, pool, ip }) => {
    if (!dentroDoLimite(leitura, ip, res)) return;
    const { rows } = await pool.query(
      `SELECT c.nome, c.icone, c.emoji, count(x.id)::int AS total
         FROM categorias c
         LEFT JOIN (SELECT id, categoria FROM memes WHERE status = 'publicado'
              UNION SELECT m.id, mc.categoria FROM meme_categorias mc JOIN memes m ON m.id = mc.meme_id AND m.status = 'publicado') x ON x.categoria = c.nome
        GROUP BY c.nome, c.icone, c.emoji, c.ordem ORDER BY c.ordem, c.nome`);
    return send(res, 200, { itens: rows }, CACHE);
  });
}
