// Admin · acervo: memes (com mídias), cartas, coleções e eras. Tudo sob /api/admin/ (sessão de admin ou token de emergência).
// O banco é a fonte da verdade: o seed (api/seed/acervo.js) só carrega um banco vazio e não sobrescreve estas edições.
// Regras:
//  - memes não são apagados (cartas e comentários apontam para eles): saem do site com status 'oculto' ou 'removido';
//  - cartas não são apagadas (inventários apontam para elas); só criar e editar;
//  - toda mudança grava em log_auditoria com os campos alterados (de/para, valores longos cortados).
import { idsDaBusca } from '../lib/busca-tolerante.js';
import { completarVideoX } from '../lib/video-x.js';
import { completarAutor } from '../lib/autor-meme.js';
import { send, lerJson } from '../lib/http.js';
import { auditar, atorDe } from '../lib/auditoria.js';
import {
  ID_MEME, ID_CARTA, RARIDADES_CARTA, RARIDADES_MEME, STATUS, TIPOS_MEME, TIPOS_MIDIA,
  Erro422, falha, texto, textoOuNulo, inteiro, inteiroOuNulo, um, dataOuNula, youtubeOuNulo,
  urlOuNula, caminhoDeMidia, ESQUEMA_MEME, OBRIGATORIOS_MEME, ESQUEMA_CARTA, ESQUEMA_COLECAO,
  ESQUEMA_ERA, lerCampos, lerMidias, corta, diff, ehoDia, prepararMeme, lerCategoriasExtras, conferirCorte
} from '../lib/acervo-validacao.js';
import { conferirVersao } from '../lib/versoes.js';
import { lerIds, gravarDoMeme, doMeme, esquecerPersonalidades } from '../lib/personalidades.js';
import { premiarMemeDireto, premiarLinkDireto } from '../economia/equipe.js';
import { COLUNAS_MEME, CATEGORIAS_EXTRAS, inserirMeme, gravarCategorias } from '../lib/memes-db.js';
import { soltarDuracao } from '../lib/memes-db.js';

async function emTransacao(pool, fn) {
  const cli = await pool.connect();
  try { await cli.query('BEGIN'); const r = await fn(cli); await cli.query('COMMIT'); return r; }
  catch (e) { await cli.query('ROLLBACK').catch(() => {}); throw e; }
  finally { cli.release(); }
}

/** `categorias` (extras) do corpo: undefined quando não veio; { erro } quando inválida. */
function lerExtras(b) {
  if (!('categorias' in b)) return { extras: undefined };
  try { return { extras: lerCategoriasExtras(b.categorias) }; } catch (e) { if (e instanceof Erro422) return { erro: e.message }; throw e; }
}

/** Erros de banco que são do usuário (referência, duplicidade, regra): viram 409/422 em vez de 500. */
function erroDeBanco(res, e) {
  if (e instanceof Erro422) return send(res, 422, { erro: 'campos inválidos', campos: { [e.campo || 'versao_de']: e.message }, desconhecidos: [] }); // só conferirVersao e conferirCorte lançam dentro da transação
  if (e.code === '23503') return send(res, 422, { erro: 'referência inexistente (categoria, meme ou coleção)', detalhe: e.constraint || null });
  if (e.code === '23505') return send(res, 409, { erro: 'já existe (id ou posição repetidos)', detalhe: e.constraint || null });
  if (e.code === '23514' || e.code === '22007' || e.code === '22008') return send(res, 422, { erro: 'valor fora da regra do banco', detalhe: e.constraint || null });
  throw e;
}

async function corpoJson(req, res) {
  const b = await lerJson(req);
  if (!b || typeof b !== 'object' || Array.isArray(b)) { send(res, 400, { erro: 'json inválido' }); return null; }
  return b;
}
const rejeitar = (res, { erros, desconhecidos }) => {
  if (Object.keys(erros).length || desconhecidos.length) { send(res, 422, { erro: 'campos inválidos', campos: erros, desconhecidos }); return true; }
  return false;
};

const MIDIAS_DO_MEME = `COALESCE((SELECT json_agg(json_build_object('id', d.id, 'tipo', d.tipo, 'caminho', d.caminho, 'nome', d.nome, 'origem_url', d.origem_url,
    'credito_por', d.credito_por, 'credito_url', d.credito_url, 'largura', d.largura, 'altura', d.altura) ORDER BY d.ordem, d.id)
  FROM midias d WHERE d.meme_id = m.id), '[]'::json) AS midias`;

async function gravarMidias(cli, memeId, midias) {
  await cli.query('DELETE FROM midias WHERE meme_id = $1', [memeId]);
  for (const [i, m] of midias.entries()) {
    await cli.query(
      'INSERT INTO midias (meme_id, tipo, caminho, origem_url, credito_por, credito_url, largura, altura, ordem, nome) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)',
      [memeId, m.tipo, m.caminho, m.origem_url, m.credito_por, m.credito_url, m.largura, m.altura, i, m.nome]);
  }
}

// filtro "Link" da lista de memes (?link=)
const LINK_APROVADO = "EXISTS (SELECT 1 FROM links_sugeridos s WHERE s.meme_id = m.id AND s.status = 'aprovado')";
const SITE_DO_LINK = { x: 'x\\.com|twitter\\.com', instagram: 'instagram\\.com', tiktok: 'tiktok\\.com' };

export default function registrar(r) {
  // ---------- memes ----------
  // lista (inclui ocultos e removidos): busca (título contém), ano, categoria, status, cursor antes=<ordem> não existe: usa offset simples
  r.get('/api/admin/memes', async ({ res, pool, url }) => {
    const q = url.searchParams;
    const limite = Math.min(Math.max(parseInt(q.get('limite'), 10) || 50, 1), 200), offset = Math.min(Math.max(parseInt(q.get('offset'), 10) || 0, 0), 100000);
    const onde = [], val = [];
    const add = (cond, v) => { val.push(v); onde.push(cond.replace('?', '$' + val.length)); };
    const busca = (q.get('busca') || '').trim();
    if (busca && busca.length <= 60) add('m.id = ANY(?)', await idsDaBusca(pool, busca, 'SELECT id, titulo AS principal FROM memes')); // aceita erro de digitação
    if (/^\d{4}$/.test(q.get('ano') || '')) add('m.ano = ?', Number(q.get('ano')));
    if ((q.get('categoria') || '').length && q.get('categoria').length <= 40) {
      val.push(q.get('categoria')); const n = '$' + val.length;
      onde.push(`(m.categoria = ${n} OR EXISTS (SELECT 1 FROM meme_categorias x WHERE x.meme_id = m.id AND x.categoria = ${n}))`);
    }
    if (STATUS.includes(q.get('status'))) add('m.status = ?', q.get('status'));
    // de onde vem o vídeo. YouTube: o do cadastro ou o sugerido e aprovado (é ele que toca no site)
    const link = q.get('link') || '';
    if (link === 'sem') onde.push(`m.tipo = 'video' AND m.youtube_id IS NULL AND m.video_url IS NULL AND m.video_arquivo IS NULL AND NOT ${LINK_APROVADO}`); // vídeo sem nada para tocar
    else if (link === 'youtube') onde.push(`(m.youtube_id IS NOT NULL OR ${LINK_APROVADO})`);
    else if (Object.hasOwn(SITE_DO_LINK, link)) add('m.video_url ~* ?', `^https?://([a-z0-9-]+\\.)*(${SITE_DO_LINK[link]})/`);
    const ordem = q.get('ordem') === 'recentes' ? 'COALESCE(m.publicado_em, m.adicionado_em::timestamptz) DESC NULLS LAST, m.id' : 'm.ano, m.data NULLS LAST, m.id';
    if (q.get('cuidado') === '1') onde.push('m.cuidado_tipo IS NOT NULL'); // só os com selo de cuidado
    const where = onde.length ? 'WHERE ' + onde.join(' AND ') : '';
    const [{ rows }, { rows: [{ total }] }] = await Promise.all([
      pool.query(`SELECT ${COLUNAS_MEME.split(', ').map((c) => 'm.' + c).join(', ')}, m.publicado_em, (SELECT s.yt FROM links_sugeridos s WHERE s.meme_id = m.id AND s.status = 'aprovado' ORDER BY s.revisado_em DESC LIMIT 1) AS yt_aprovado, ${CATEGORIAS_EXTRAS} FROM memes m ${where} ORDER BY ${ordem} LIMIT ${limite} OFFSET ${offset}`, val),
      pool.query(`SELECT count(*)::int AS total FROM memes m ${where}`, val)
    ]);
    return send(res, 200, { total, itens: rows });
  });

  r.get(/^\/api\/admin\/memes\/([a-z0-9-]{1,80})$/, async ({ res, pool, params }) => {
    const { rows: [m] } = await pool.query(`SELECT ${COLUNAS_MEME.split(', ').map((c) => 'm.' + c).join(', ')}, (m.video_arquivo IS NOT NULL) AS video_direto, (m.video_capa IS NOT NULL) AS tem_capa, (SELECT o.titulo FROM memes o WHERE o.id = m.versao_de) AS versao_titulo, (SELECT count(*)::int FROM memes v WHERE v.versao_de = m.id AND v.status <> 'removido') AS versoes_ligadas, ${MIDIAS_DO_MEME}, ${CATEGORIAS_EXTRAS} FROM memes m WHERE m.id = $1`, [params[0]]);
    if (!m) return send(res, 404, { erro: 'meme não encontrado' });
    m.personalidades = await doMeme(pool, m.id); // páginas da Memepédia em que ele está (personalidades e programas)
    return send(res, 200, m);
  });

  // cria: { id, titulo, ano, categoria, ...opcionais, midias?: [...] }
  r.post('/api/admin/memes', async (ctx) => {
    const { req, res, pool } = ctx;
    const b = await corpoJson(req, res); if (!b) return;
    if (!ID_MEME.test(String(b.id || ''))) return send(res, 422, { erro: 'campos inválidos', campos: { id: 'slug a-z, 0-9 e hífen, até 80' }, desconhecidos: [] });
    const { id, midias: midiasBrutas, categorias: _c, raridade: _r, personalidades: _p, ...resto } = b; // raridade: memes não têm mais
    const lido = lerCampos(prepararMeme(resto), ESQUEMA_MEME, OBRIGATORIOS_MEME);
    const ex = lerExtras(b); if (ex.erro) lido.erros.categorias = ex.erro;
    const donos = await lerIds(pool, b.personalidades); if (donos.erro) lido.erros.personalidades = donos.erro;
    if (rejeitar(res, lido)) return;
    let midias = [];
    if (midiasBrutas !== undefined) { const m = lerMidias(midiasBrutas, []); if (m.erro) return send(res, 422, { erro: m.erro }); midias = m.midias; }
    const d = { tipo: 'video', status: 'publicado', ...lido.dados };
    try {
      const novo = await emTransacao(pool, async (cli) => {
        await conferirVersao(cli, id, d); conferirCorte(d);
        const m = await inserirMeme(cli, id, d);
        await gravarMidias(cli, id, midias);
        m.categorias = ex.extras ? await gravarCategorias(cli, id, ex.extras) : [];
        if (b.personalidades !== undefined) await gravarDoMeme(cli, id, donos.lista);
        return m;
      });
      esquecerPersonalidades(pool);
      await auditar(ctx, 'meme.criar', 'memes:' + id, { titulo: corta(d.titulo), midias: midias.length, ...(novo.categorias.length ? { categorias: novo.categorias } : {}) });
      await premiarMemeDireto(pool, id); // XP e moedas de quem adicionou (rascunho: só quando publicar)
      await completarVideoX(pool, id); // post do X: guarda o vídeo para tocar no player do site
      await completarAutor(pool, id);
      return send(res, 201, { ok: true, meme: novo });
    } catch (e) { return erroDeBanco(res, e); }
  });

  // edita parcialmente: qualquer campo do meme (inclusive status) e, se vier `midias`, substitui a lista inteira
  r.patch(/^\/api\/admin\/memes\/([a-z0-9-]{1,80})$/, async (ctx) => {
    const { req, res, pool, params } = ctx;
    const b = await corpoJson(req, res); if (!b) return;
    const { midias: midiasBrutas, categorias: _c, raridade: _r, personalidades: _p, ...resto } = b;
    const lido = lerCampos(prepararMeme(resto), ESQUEMA_MEME);
    const ex = lerExtras(b); if (ex.erro) lido.erros.categorias = ex.erro;
    const donos = await lerIds(pool, b.personalidades); if (donos.erro) lido.erros.personalidades = donos.erro;
    if (rejeitar(res, lido)) return;
    let midias = null;
    if (midiasBrutas !== undefined) {
      const { rows: vids } = await pool.query("SELECT caminho FROM midias WHERE meme_id = $1 AND tipo = 'video_arquivo'", [params[0]]);
      const m = lerMidias(midiasBrutas, vids.map((v) => v.caminho)); if (m.erro) return send(res, 422, { erro: m.erro }); midias = m.midias;
    }
    if (!Object.keys(lido.dados).length && midias === null && ex.extras === undefined && b.personalidades === undefined) return send(res, 400, { erro: 'nada para alterar' });
    try {
      const resultado = await emTransacao(pool, async (cli) => {
        const { rows: [antes] } = await cli.query('SELECT * FROM memes WHERE id = $1 FOR UPDATE', [params[0]]);
        if (!antes) return null;
        antes.data = ehoDia(antes.data);
        // trocou o link do post: o recorte do post antigo não vale para o novo (o player volta a calcular sozinho)
        if ('video_url' in lido.dados && lido.dados.video_url !== antes.video_url && !('video_corte' in lido.dados) && antes.video_corte) lido.dados.video_corte = null;
        soltarDuracao(lido.dados, antes);
        await conferirVersao(cli, params[0], lido.dados); conferirCorte(lido.dados, antes);
        const campos = Object.keys(lido.dados);
        let novo = antes;
        if (campos.length) {
          const sets = campos.map((c, i) => `${c} = $${i + 2}`).join(', '); // nomes vêm do esquema fixo, nunca do corpo
          ({ rows: [novo] } = await cli.query(`UPDATE memes SET ${sets} WHERE id = $1 RETURNING ${COLUNAS_MEME}`, [params[0], ...campos.map((c) => lido.dados[c])]));
        }
        if (midias !== null) await gravarMidias(cli, params[0], midias);
        const { rows: cs } = await cli.query('SELECT categoria FROM meme_categorias WHERE meme_id = $1 ORDER BY categoria', [params[0]]);
        const catsAntes = cs.map((x) => x.categoria);
        // trocar a principal para uma que era extra: ela sai das extras
        novo.categorias = ex.extras !== undefined ? await gravarCategorias(cli, params[0], ex.extras)
          : lido.dados.categoria ? await gravarCategorias(cli, params[0], catsAntes) : catsAntes;
        let donosAntes = null;
        if (b.personalidades !== undefined) { donosAntes = await doMeme(cli, params[0]); await gravarDoMeme(cli, params[0], donos.lista); }
        return { antes, novo, catsAntes, donosAntes };
      });
      if (!resultado) return send(res, 404, { erro: 'meme não encontrado' });
      const mudou = diff(resultado.antes, lido.dados);
      if (ex.extras !== undefined && resultado.catsAntes.join() !== resultado.novo.categorias.join()) mudou.categorias = { de: resultado.catsAntes, para: resultado.novo.categorias };
      if (resultado.donosAntes && [...resultado.donosAntes].sort().join() !== [...donos.lista].sort().join()) mudou.personalidades = { de: resultado.donosAntes, para: donos.lista };
      esquecerPersonalidades(pool);
      if (Object.keys(mudou).length || midias !== null) await auditar(ctx, 'meme.editar', 'memes:' + params[0], { campos: mudou, ...(midias !== null ? { midias: midias.length } : {}) });
      if (mudou.status && lido.dados.status === 'publicado') await premiarMemeDireto(pool, params[0]);
      if (['youtube_id', 'video_url'].some((c) => mudou[c] && lido.dados[c])) await premiarLinkDireto(pool, atorDe(ctx).usuario_id, params[0]);
      await completarVideoX(pool, params[0], { forcar: 'video_url' in lido.dados }); // trocou o link: lê o vídeo de novo
      await completarAutor(pool, params[0], { forcar: ['youtube_id', 'video_url'].some((c) => mudou[c]) && !mudou.autor }); // e quem publicou
      return send(res, 200, { ok: true, meme: resultado.novo });
    } catch (e) { return erroDeBanco(res, e); }
  });

  // ---------- categorias ----------
  // cria categoria nova: { nome, emoji?, icone? }. Entra no fim da ordem. Nome repetido (sem diferenciar maiúsculas) = 409.
  r.post('/api/admin/categorias', async (ctx) => {
    const { req, res, pool } = ctx;
    const b = await corpoJson(req, res); if (!b) return;
    const lido = lerCampos(b, { nome: texto(1, 40), emoji: textoOuNulo(16), icone: textoOuNulo(40) }, ['nome']);
    if (rejeitar(res, lido)) return;
    const d = lido.dados;
    try {
      const nova = await emTransacao(pool, async (cli) => {
        await cli.query('LOCK TABLE categorias IN SHARE ROW EXCLUSIVE MODE');
        const { rows: igual } = await cli.query('SELECT nome FROM categorias WHERE lower(nome) = lower($1)', [d.nome]);
        if (igual.length) return { existe: igual[0].nome };
        const { rows: [c] } = await cli.query(
          'INSERT INTO categorias (nome, emoji, icone, ordem) VALUES ($1, $2, $3, (SELECT COALESCE(max(ordem), 0) + 1 FROM categorias)) RETURNING nome, emoji, icone, ordem',
          [d.nome, d.emoji ?? null, d.icone ?? null]);
        return c;
      });
      if (nova.existe) return send(res, 409, { erro: `já existe a categoria "${nova.existe}"`, campos: { nome: 'já existe' } });
      await auditar(ctx, 'categoria.criar', 'categorias:' + d.nome, { nome: d.nome });
      return send(res, 201, { ok: true, categoria: nova });
    } catch (e) { return erroDeBanco(res, e); }
  });

  // ---------- cartas ----------
  r.get('/api/admin/cartas', async ({ res, pool, url }) => {
    const col = url.searchParams.get('colecao');
    const { rows } = await pool.query(
      `SELECT c.id, c.colecao_id, c.numero, c.nome, c.emoji, c.raridade, c.meme_id, c.imagem, m.titulo AS meme_titulo
         FROM cartas c LEFT JOIN memes m ON m.id = c.meme_id ${col && ID_CARTA.test(col) ? 'WHERE c.colecao_id = $1' : ''} ORDER BY c.colecao_id, c.numero`,
      col && ID_CARTA.test(col) ? [col] : []);
    return send(res, 200, { itens: rows });
  });

  // cria a próxima carta da coleção: { colecao_id, nome, raridade, emoji?, meme_id? } (numero = último + 1; id = "<colecao>-<numero-1>")
  r.post('/api/admin/cartas', async (ctx) => {
    const { req, res, pool } = ctx;
    const b = await corpoJson(req, res); if (!b) return;
    const { colecao_id: colecao, ...resto } = b;
    if (!ID_CARTA.test(String(colecao || ''))) return send(res, 422, { erro: 'campos inválidos', campos: { colecao_id: 'obrigatório' }, desconhecidos: [] });
    const lido = lerCampos(resto, ESQUEMA_CARTA, ['nome', 'raridade']);
    if (rejeitar(res, lido)) return;
    const d = lido.dados;
    try {
      const nova = await emTransacao(pool, async (cli) => {
        const { rows: [c] } = await cli.query('SELECT id FROM colecoes WHERE id = $1 FOR UPDATE', [colecao]);
        if (!c) return null;
        const { rows: [{ prox }] } = await cli.query('SELECT COALESCE(max(numero), 0) + 1 AS prox FROM cartas WHERE colecao_id = $1', [colecao]);
        const { rows: [x] } = await cli.query(
          'INSERT INTO cartas (id, colecao_id, numero, nome, emoji, raridade, meme_id, imagem) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id, colecao_id, numero, nome, emoji, raridade, meme_id, imagem',
          [`${colecao}-${prox - 1}`, colecao, prox, d.nome, d.emoji ?? null, d.raridade, d.meme_id ?? null, d.imagem ?? null]);
        return x;
      });
      if (!nova) return send(res, 404, { erro: 'coleção não encontrada' });
      await auditar(ctx, 'carta.criar', 'cartas:' + nova.id, { nome: corta(nova.nome), raridade: nova.raridade });
      return send(res, 201, { ok: true, carta: nova });
    } catch (e) { return erroDeBanco(res, e); }
  });

  r.patch(/^\/api\/admin\/cartas\/([a-z0-9-]{1,100})$/, async (ctx) => {
    const { req, res, pool, params } = ctx;
    const b = await corpoJson(req, res); if (!b) return;
    const lido = lerCampos(b, ESQUEMA_CARTA);
    if (rejeitar(res, lido)) return;
    const campos = Object.keys(lido.dados);
    if (!campos.length) return send(res, 400, { erro: 'nada para alterar' });
    try {
      const out = await emTransacao(pool, async (cli) => {
        const { rows: [antes] } = await cli.query('SELECT * FROM cartas WHERE id = $1 FOR UPDATE', [params[0]]);
        if (!antes) return null;
        const sets = campos.map((c, i) => `${c} = $${i + 2}`).join(', ');
        const { rows: [novo] } = await cli.query(`UPDATE cartas SET ${sets} WHERE id = $1 RETURNING id, colecao_id, numero, nome, emoji, raridade, meme_id, imagem`, [params[0], ...campos.map((c) => lido.dados[c])]);
        return { antes, novo };
      });
      if (!out) return send(res, 404, { erro: 'carta não encontrada' });
      const mudou = diff(out.antes, lido.dados);
      if (Object.keys(mudou).length) await auditar(ctx, 'carta.editar', 'cartas:' + params[0], { campos: mudou });
      return send(res, 200, { ok: true, carta: out.novo });
    } catch (e) { return erroDeBanco(res, e); }
  });

  // ---------- coleções ----------
  r.get('/api/admin/colecoes', async ({ res, pool }) => {
    const { rows } = await pool.query(
      `SELECT c.id, c.nome, c.icone, c.cor, c.cores_fundo, c.sobre, c.ordem, count(x.id)::int AS cartas
         FROM colecoes c LEFT JOIN cartas x ON x.colecao_id = c.id GROUP BY c.id ORDER BY c.ordem, c.id`);
    return send(res, 200, { itens: rows });
  });

  r.patch(/^\/api\/admin\/colecoes\/([a-z0-9-]{1,100})$/, async (ctx) => {
    const { req, res, pool, params } = ctx;
    const b = await corpoJson(req, res); if (!b) return;
    const lido = lerCampos(b, ESQUEMA_COLECAO);
    if (rejeitar(res, lido)) return;
    const campos = Object.keys(lido.dados);
    if (!campos.length) return send(res, 400, { erro: 'nada para alterar' });
    const { rows: [antes] } = await pool.query('SELECT * FROM colecoes WHERE id = $1', [params[0]]);
    if (!antes) return send(res, 404, { erro: 'coleção não encontrada' });
    const sets = campos.map((c, i) => `${c} = $${i + 2}`).join(', ');
    const { rows: [nova] } = await pool.query(`UPDATE colecoes SET ${sets} WHERE id = $1 RETURNING id, nome, icone, cor, cores_fundo, sobre, ordem`, [params[0], ...campos.map((c) => lido.dados[c])]);
    const mudou = diff({ ...antes, cores_fundo: (antes.cores_fundo || []).join(',') }, { ...lido.dados, ...(lido.dados.cores_fundo ? { cores_fundo: lido.dados.cores_fundo.join(',') } : {}) });
    if (Object.keys(mudou).length) await auditar(ctx, 'colecao.editar', 'colecoes:' + params[0], { campos: mudou });
    return send(res, 200, { ok: true, colecao: nova });
  });

  // ---------- eras ----------
  r.patch(/^\/api\/admin\/eras\/(\d{4})$/, async (ctx) => {
    const { req, res, pool, params } = ctx;
    const b = await corpoJson(req, res); if (!b) return;
    const lido = lerCampos(b, ESQUEMA_ERA);
    if (rejeitar(res, lido)) return;
    const campos = Object.keys(lido.dados);
    if (!campos.length) return send(res, 400, { erro: 'nada para alterar' });
    const { rows: [antes] } = await pool.query('SELECT * FROM eras WHERE ano = $1', [Number(params[0])]);
    if (!antes) return send(res, 404, { erro: 'era não encontrada' });
    const sets = campos.map((c, i) => `${c} = $${i + 2}`).join(', ');
    const { rows: [nova] } = await pool.query(`UPDATE eras SET ${sets} WHERE ano = $1 RETURNING ano, ano_fim, rotulo, lema, texto`, [Number(params[0]), ...campos.map((c) => lido.dados[c])]);
    const mudou = diff(antes, lido.dados);
    if (Object.keys(mudou).length) await auditar(ctx, 'era.editar', 'eras:' + params[0], { campos: mudou });
    return send(res, 200, { ok: true, era: nova });
  });
}
