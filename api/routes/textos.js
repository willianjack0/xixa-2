// Textos do site editados no painel. Hoje: o "Aviso legal" do rodapé.
//  - GET  /api/textos/aviso-legal                          texto atual (público; { texto: null } = o site usa o texto padrão do common.js)
//  - GET  /api/admin/textos/aviso-legal                    atual + últimas versões
//  - POST /api/admin/textos/aviso-legal                    { texto } publica uma versão nova
//  - POST /api/admin/textos/aviso-legal/versoes/:id/restaurar
import { send, lerJson, cleanTexto } from '../lib/http.js';
import { auditar } from '../lib/auditoria.js';

const CHAVE = '(aviso-legal)', MAX = 3000;
const ultimo = async (pool, chave) => (await pool.query('SELECT id, texto, autor, criado_em FROM site_textos WHERE chave = $1 ORDER BY id DESC LIMIT 1', [chave])).rows[0] || null;
async function gravar(ctx, chave, texto, acao, detalhe) {
  const u = ctx.adminPorSessao;
  const { rows: [x] } = u ? await ctx.pool.query('SELECT apelido FROM usuarios WHERE id = $1', [u.id]) : { rows: [] };
  const antes = await ultimo(ctx.pool, chave);
  const { rows: [v] } = await ctx.pool.query('INSERT INTO site_textos (chave, texto, autor) VALUES ($1,$2,$3) RETURNING id, texto, autor, criado_em', [chave, texto, x?.apelido || 'admin']);
  await auditar(ctx, acao, 'textos:' + chave, { ...detalhe, campos: { texto: { de: (antes?.texto || '(texto padrão)').slice(0, 200), para: texto.slice(0, 200) } } });
  return send(ctx.res, 201, { ok: true, atual: v });
}

export default function registrar(r) {
  r.get(new RegExp(`^/api/textos/${CHAVE}$`), async ({ res, pool, params }) => {
    const a = await ultimo(pool, params[0]);
    return send(res, 200, { texto: a?.texto ?? null }, { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=600' });
  });
  r.get(new RegExp(`^/api/admin/textos/${CHAVE}$`), async ({ res, pool, params }) => {
    const { rows } = await pool.query('SELECT id, texto, autor, criado_em FROM site_textos WHERE chave = $1 ORDER BY id DESC LIMIT 20', [params[0]]);
    return send(res, 200, { atual: rows[0] || null, versoes: rows });
  });
  r.post(new RegExp(`^/api/admin/textos/${CHAVE}$`), async (ctx) => {
    const b = await lerJson(ctx.req);
    if (!b || typeof b !== 'object' || typeof b.texto !== 'string') return send(ctx.res, 400, { erro: 'json inválido' });
    const texto = cleanTexto(b.texto, MAX + 1);
    if (texto.length < 10 || texto.length > MAX) return send(ctx.res, 422, { erro: 'campos inválidos', campos: { texto: `de 10 a ${MAX} caracteres` } });
    return gravar(ctx, ctx.params[0], texto, 'texto.editar', {});
  });
  r.post(new RegExp(`^/api/admin/textos/${CHAVE}/versoes/(\\d{1,15})/restaurar$`), async (ctx) => {
    const { rows: [v] } = await ctx.pool.query('SELECT id, texto FROM site_textos WHERE chave = $1 AND id = $2', ctx.params);
    if (!v) return send(ctx.res, 404, { erro: 'versão não encontrada' });
    return gravar(ctx, ctx.params[0], v.texto, 'texto.restaurar', { versao: Number(v.id) });
  });
}
