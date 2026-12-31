// nãotwitter. Público: GET /api/tweets. Envio (Banda larga ou mais): consultar o link e mandar para a fila dos memes.
// Admin: publicar direto, corrigir e esconder. Regras dos campos em lib/tweets.js; a aprovação do envio fica em routes/envios.js.
import { send, sendCacheavel, lerJson, limited } from '../lib/http.js';
import { auditar } from '../lib/auditoria.js';
import { conferirTweet } from '../lib/recusas.js';
import { transacao, ErroNegocio } from '../economia/servico.js';
import { premiarTweetDireto } from '../economia/equipe.js';
import { lerLink, consultarX, validarTweet, conferirLigacoes, criarTweet, perfilConhecido, tituloDoTweet, COLUNAS_TWEET } from '../lib/tweets.js';

// foto: sempre a do Twitter. Tweet sem foto usa a que já temos de outro tweet do mesmo @; sem nenhuma, fica o bonequinho
const PUBLICO = `t.id::int AS id, t.url, t.modo, t.usuario, t.nome, t.texto, to_char(t.data, 'YYYY-MM-DD') AS data, t.citado, t.contexto, t.precisao, t.apagado, t.nao_oficial, t.tem_imagem, t.so_print,
  coalesce(t.foto, (SELECT o.foto FROM tweets o WHERE lower(o.usuario) = lower(t.usuario) AND o.foto IS NOT NULL AND o.status = 'publicado' ORDER BY o.id DESC LIMIT 1)) AS foto, t.imagem, t.imagem_largura, t.imagem_altura, t.print, t.personalidade_id AS pessoa, t.categorias,
  (t.adulto OR EXISTS (SELECT 1 FROM memes m WHERE m.id = ANY(t.memes) AND m.cuidado_tipo = 'adulto')) AS adulto,
  (SELECT coalesce(json_agg(json_build_object('id', m.id, 'titulo', m.titulo) ORDER BY m.titulo), '[]'::json) FROM memes m WHERE m.id = ANY(t.memes) AND m.status = 'publicado') AS memes`;
const repetido = (e) => e.code === '23505' && /lugar_de/.test(e.constraint || '') ? { lugar_de: 'esse meme já tem outro tweet no lugar dele' } : null;
const MAX_ABERTOS = 5; // o mesmo limite dos memes, somado com eles

async function corpo(req, res) {
  const b = await lerJson(req);
  if (!b || typeof b !== 'object' || Array.isArray(b)) { send(res, 400, { erro: 'json inválido' }); return null; }
  return b;
}
const invalido = (res, campos) => send(res, 422, { erro: 'campos inválidos', campos });
const jaTem = async (pool, post_id) => (post_id ? (await pool.query("SELECT id::int AS id, status FROM tweets WHERE post_id = $1", [post_id])).rows[0] : null) || null;

export default function registrar(r) {
  r.get('/api/tweets', async ({ req, res, pool }) => {
    const { rows } = await pool.query(`SELECT ${PUBLICO} FROM tweets t WHERE t.status = 'publicado' ORDER BY t.data DESC, t.id DESC LIMIT 3000`);
    return sendCacheavel(req, res, { itens: rows }, { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=300' });
  });

  // colou o link: diz se já temos e traz nome, @, texto e data do X, mais a foto e a página que já conhecemos deste @
  r.post('/api/tweets/consultar', async ({ req, res, pool, usuario }) => {
    if (limited('twcons:' + usuario.id, 30)) return send(res, 429, { erro: 'Muitas consultas seguidas. Aguarde um pouco.' });
    const b = await corpo(req, res); if (!b) return;
    const link = lerLink(b.url);
    if (!link) return invalido(res, { url: 'link de um tweet, como x.com/perfil/status/123' });
    const ja = await jaTem(pool, link.post_id);
    if (ja && ja.status === 'publicado') return send(res, 200, { ja: ja.id });
    const antes = await conferirTweet(pool, { post_id: link.post_id }, usuario.id); // na fila ou já rejeitado: avisa antes de preencher
    if (antes && antes.na_fila) return send(res, 200, { na_fila: true });
    const x = await consultarX(link);
    // o X disse o que está escrito: compara também com os que entraram por print (sem link)
    const c = antes || (x.achou ? await conferirTweet(pool, { post_id: link.post_id, usuario: x.usuario || link.usuario, texto: x.texto, data: x.data }, usuario.id) : null);
    if (c && !c.parecido && c.ja) return send(res, 200, { ja: c.ja });
    if (c && !c.parecido && c.na_fila) return send(res, 200, { na_fila: true });
    return send(res, 200, { usuario: link.usuario, ...x, perfil: await perfilConhecido(pool, x.usuario || link.usuario), ...(c && c.recusado ? { recusado: c.recusado } : {}), ...(c ? { antes: c } : {}) });
  }, { patente: 'banda_larga' });

  // tweet pelo print (ou digitado): o mesmo print, ou o mesmo @ com o mesmo texto, já está no museu, na fila ou foi rejeitado?
  r.post('/api/tweets/conferir', async ({ req, res, pool, usuario }) => {
    if (limited('twconf:' + usuario.id, 60)) return send(res, 429, { erro: 'Muitas conferências seguidas. Aguarde um pouco.' });
    const b = await corpo(req, res); if (!b) return;
    const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : null), link = lerLink(b.url);
    return send(res, 200, (await conferirTweet(pool, { post_id: link && link.post_id, usuario: str(b.usuario, 30), texto: str(b.texto, 4000), data: str(b.data, 10), print: str(b.print, 100) }, usuario.id)) || {});
  }, { patente: 'banda_larga' });

  r.post('/api/envios/tweet', async ({ req, res, pool, usuario }) => {
    if (limited('envio:' + usuario.id, 10)) return send(res, 429, { erro: 'Muitos envios seguidos. Aguarde um pouco.' });
    const b = await corpo(req, res); if (!b) return;
    const link = b.modo === 'link' ? lerLink(b.url) : null, x = link ? await consultarX(link) : null;
    const v = validarTweet(b, { x }); if (v.erros) return invalido(res, v.erros);
    const d = v.dados, erros = await conferirLigacoes(pool, d); if (Object.keys(erros).length) return invalido(res, erros);
    const ja = await jaTem(pool, d.post_id);
    if (ja) return send(res, 409, ja.status === 'publicado' ? { erro: 'esse tweet já está no museu', tweet: ja.id } : { erro: 'esse tweet já passou pela equipe' });
    const norm = d.post_id ? 'tweet:' + d.post_id : '/' + d.print;
    // já está no museu, na fila, ou já foi rejeitado (pelo link, pelo print ou pelo mesmo @, texto e data)
    const c = await conferirTweet(pool, d, usuario.id), certo = c && !c.parecido;
    if (certo && c.ja) return send(res, 409, { erro: 'esse tweet já está no museu', tweet: c.ja });
    if (certo && c.na_fila) return send(res, 409, { erro: 'esse tweet já foi enviado e está com a equipe' });
    if (c && c.recusado && c.recusado.trava && !(await pool.query("SELECT 1 FROM usuarios WHERE id = $1 AND papel = 'admin'", [usuario.id])).rowCount) return send(res, 409, { erro: `esse tweet já foi enviado e não entrou: ${c.recusado.motivo}`, recusado: c.recusado });
    const conferencia = !c ? null : c.recusado ? { recusado: { motivo: c.recusado.motivo, em: c.recusado.em, parecida: c.recusado.parecida } } : { tweet_parecido: c.ja || 'fila' }; // a moderação vê
    try {
      const e = await transacao(pool, async (cli) => {
        await cli.query('SELECT id FROM usuarios WHERE id = $1 FOR UPDATE', [usuario.id]); // conta os abertos sem corrida
        const { rows: [a] } = await cli.query("SELECT count(*)::int AS n FROM envios WHERE usuario_id = $1 AND status = 'aberto' AND versao_de IS NULL", [usuario.id]);
        if (a.n >= MAX_ABERTOS) throw new ErroNegocio(429, `Você já tem ${MAX_ABERTOS} envios aguardando moderação.`);
        if ((await cli.query("SELECT 1 FROM envios WHERE url_normalizada = $1 AND status IN ('aberto','aprovado') LIMIT 1", [norm])).rowCount) throw new ErroNegocio(409, 'esse tweet já foi enviado e está com a equipe');
        const { rows: [n] } = await cli.query(
          `INSERT INTO envios (usuario_id, titulo, ano, url, url_normalizada, data, tipo, imagem, personalidades, tweet, conferencia) VALUES ($1,$2,$3,$4,$5,$6,'tweet',$7,$8,$9,$10) RETURNING id, titulo, status`,
          [usuario.id, tituloDoTweet(d), +d.data.slice(0, 4), d.url || '/' + d.print, norm, d.data, d.print || d.imagem, d.personalidade_id ? [d.personalidade_id] : [], JSON.stringify(d), conferencia]);
        return n;
      });
      return send(res, 201, { ok: true, envio: e });
    } catch (e) { if (e instanceof ErroNegocio) return send(res, e.status, { erro: e.message }); throw e; }
  }, { patente: 'banda_larga' });

  // ---------- admin (o roteador já exigiu o papel ou o token) ----------
  r.get('/api/admin/tweets', async ({ res, pool }) => {
    const { rows } = await pool.query(`SELECT ${PUBLICO}, t.status, t.conferido, t.lugar_de, t.foto AS foto_propria FROM tweets t ORDER BY t.data DESC, t.id DESC LIMIT 5000`);
    return send(res, 200, { itens: rows });
  });
  // para o cartão "Memes" do painel. a_mais: os que não estão no lugar de um meme publicado (esse já foi contado como meme)
  r.get('/api/admin/tweets/total', async ({ res, pool }) => {
    const { rows: [n] } = await pool.query(`SELECT count(*) FILTER (WHERE t.status = 'publicado')::int AS publicados, count(*) FILTER (WHERE t.status = 'oculto')::int AS ocultos,
      count(*) FILTER (WHERE t.status = 'publicado' AND NOT EXISTS (SELECT 1 FROM memes m WHERE m.id = t.lugar_de AND m.status = 'publicado'))::int AS a_mais FROM tweets t`);
    return send(res, 200, n);
  });
  r.post('/api/admin/tweets', async (ctx) => {
    const { req, res, pool } = ctx, b = await corpo(req, res); if (!b) return;
    const link = b.modo === 'link' ? lerLink(b.url) : null, x = link ? await consultarX(link) : null;
    const v = validarTweet(b, { x, equipe: true }); if (v.erros) return invalido(res, v.erros);
    const erros = await conferirLigacoes(pool, v.dados); if (Object.keys(erros).length) return invalido(res, erros);
    // o mesmo tweet (link, print, ou @ com texto e data iguais) já está no museu: nem a equipe publica de novo
    const c = await conferirTweet(pool, v.dados, ctx.adminPorSessao ? ctx.adminPorSessao.id : null);
    if (c && c.ja && !c.parecido) return send(res, 409, { erro: 'esse tweet já está no museu', tweet: c.ja });
    try {
      const id = await criarTweet(pool, v.dados, ctx.adminPorSessao ? ctx.adminPorSessao.id : null);
      await auditar(ctx, 'tweet.criar', 'tweets:' + id, { usuario: v.dados.usuario });
      await premiarTweetDireto(pool, ctx.adminPorSessao ? ctx.adminPorSessao.id : null, id);
      return send(res, 201, { ok: true, id });
    } catch (e) { if (repetido(e)) return invalido(res, repetido(e)); if (e.code === '23505') { const ja = await jaTem(pool, v.dados.post_id); return send(res, 409, { erro: ja && ja.status === 'oculto' ? 'esse tweet já existe, mas está escondido' : 'esse tweet já está no museu', tweet: ja && ja.id }); } throw e; }
  });
  // corrige qualquer campo, menos o @ e a data de um tweet conferido no X; status: publicado | oculto
  r.patch(/^\/api\/admin\/tweets\/(\d{1,15})$/, async (ctx) => {
    const { req, res, pool, params } = ctx, b = await corpo(req, res); if (!b) return;
    const { rows: [t] } = await pool.query("SELECT *, to_char(data, 'YYYY-MM-DD') AS data FROM tweets WHERE id = $1", [params[0]]);
    if (!t) return send(res, 404, { erro: 'tweet não encontrado' });
    if (b.status !== undefined && b.status !== 'publicado' && b.status !== 'oculto') return invalido(res, { status: 'publicado ou oculto' });
    if (b.memes !== undefined && b.lugar_de === undefined && t.lugar_de && !(Array.isArray(b.memes) && b.memes.includes(t.lugar_de))) b.lugar_de = null;
    const novo = { ...t, ...b, modo: t.modo, url: t.url, print: t.print, ...(t.conferido ? { usuario: t.usuario, data: t.data } : {}) };
    const v = validarTweet(novo, { equipe: true }); if (v.erros) return invalido(res, v.erros);
    const d = { ...v.dados, conferido: t.conferido }, erros = await conferirLigacoes(pool, d);
    if (b.categorias === undefined) delete erros.categorias;
    if (b.memes === undefined) delete erros.memes; // meme que saiu do acervo não trava a correção de outro campo
    if (Object.keys(erros).length) return invalido(res, erros);
    const cols = COLUNAS_TWEET.filter((c) => !['post_id', 'url', 'modo', 'print', 'conferido'].includes(c));
    try { await pool.query(`UPDATE tweets SET ${cols.map((c, i) => `${c} = $${i + 2}`).join(', ')}, status = $${cols.length + 2} WHERE id = $1`, [t.id, ...cols.map((c) => (c === 'citado' && d[c] ? JSON.stringify(d[c]) : d[c])), b.status || t.status]); } catch (e) { if (repetido(e)) return invalido(res, repetido(e)); throw e; }
    await auditar(ctx, 'tweet.editar', 'tweets:' + t.id, { campos: Object.keys(b).slice(0, 20) });
    return send(res, 200, { ok: true });
  });
  // apagar de vez (o "Ocultar" é que dá para desfazer). O registro do painel guarda quem apagou e o que dizia
  r.delete(/^\/api\/admin\/tweets\/(\d{1,15})$/, async (ctx) => {
    const { res, pool, params } = ctx;
    const t = await transacao(pool, async (cli) => {
      const { rows: [x] } = await cli.query("DELETE FROM tweets WHERE id = $1 RETURNING id::int AS id, usuario, nome, texto, url, to_char(data, 'YYYY-MM-DD') AS data", [params[0]]);
      if (x) await cli.query('DELETE FROM votos_usuario WHERE meme_id = $1', ['tweet-' + x.id]);
      return x;
    });
    if (!t) return send(res, 404, { erro: 'tweet não encontrado' });
    const { id, ...era } = t; await auditar(ctx, 'tweet.apagar', 'tweets:' + id, era);
    return send(res, 200, { ok: true });
  });
}
