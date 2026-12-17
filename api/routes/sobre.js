// Página "Sobre o projeto": o texto da equipe (título, chamada, "de onde veio a ideia", títulos da história e o convite do fim).
//  - GET  /api/sobre                                  texto atual (público; sem versão salva = { conteudo: null } e a página usa o texto padrão)
//  - GET  /api/admin/sobre                            texto atual + últimas versões (admin)
//  - POST /api/admin/sobre                            { conteudo } salva uma versão nova (admin)
//  - POST /api/admin/sobre/versoes/:id/restaurar      vira a atual de novo, como versão nova (nunca apaga histórico)
// A história do Não Salvo (o texto da homenagem) fica no sobre.html; o painel pode salvar uma versão dela no campo historia (formato de sobre-historia.js).
import { send, lerJson, clean, cleanTexto } from '../lib/http.js';
import { auditar } from '../lib/auditoria.js';

// campo: [tamanho máximo, obrigatório, com quebras de linha]
export const CAMPOS_SOBRE = {
  chapeu: [40, false, false],          // "Sobre o projeto"
  titulo: [90, true, false],           // *trecho* entre asteriscos aparece destacado em azul
  chamada: [400, true, true],
  ideia_titulo: [60, true, false],
  ideia: [2000, true, true],           // parágrafos separados por linha em branco; **trecho** em negrito
  historia_titulo: [60, true, false],
  historia_sub: [200, false, false],
  fim: [300, false, true],
  historia: [20000, false, true]       // a história inteira (sobre-historia.js); vazio = fica o texto que está no sobre.html
};
const VERSOES = 20;

/** { conteudo } validado ou { erro }. Campos desconhecidos são recusados. */
export function lerConteudo(c) {
  if (!c || typeof c !== 'object' || Array.isArray(c)) return { erro: 'conteudo deve ser um objeto' };
  const extra = Object.keys(c).find((k) => !Object.hasOwn(CAMPOS_SOBRE, k));
  if (extra) return { erro: `campo desconhecido: ${extra}` };
  const out = {};
  for (const [k, [max, req, linhas]] of Object.entries(CAMPOS_SOBRE)) {
    const v = c[k];
    if (v === undefined || v === null || v === '') { if (req) return { erro: `preencha o campo ${k}` }; continue; }
    if (typeof v !== 'string') return { erro: `${k} deve ser texto` };
    if (v.trim().length > max) return { erro: `${k} passa de ${max} caracteres` };
    const t = linhas ? cleanTexto(v, max) : clean(v, max);
    if (req && t.length < 2) return { erro: `preencha o campo ${k}` };
    if (t) out[k] = t;
  }
  return { conteudo: out };
}

const atual = async (pool) => (await pool.query('SELECT id, conteudo, autor, criado_em FROM pagina_sobre ORDER BY criado_em DESC, id DESC LIMIT 1')).rows[0] || null;
const autorDe = async (ctx) => {
  const u = ctx.adminPorSessao;
  if (!u) return 'admin';
  const { rows: [x] } = await ctx.pool.query('SELECT apelido FROM usuarios WHERE id = $1', [u.id]);
  return (x && x.apelido) || 'admin';
};

export default function registrar(r) {
  r.get('/api/sobre', async ({ res, pool }) => {
    const a = await atual(pool);
    return send(res, 200, a ? { conteudo: a.conteudo, em: a.criado_em } : { conteudo: null }, { 'Cache-Control': 'public, max-age=60' });
  });

  r.get('/api/admin/sobre', async ({ res, pool }) => {
    const { rows } = await pool.query(`SELECT id, autor, criado_em FROM pagina_sobre ORDER BY criado_em DESC, id DESC LIMIT ${VERSOES}`);
    const a = await atual(pool);
    return send(res, 200, { atual: a ? { id: a.id, conteudo: a.conteudo, autor: a.autor, em: a.criado_em } : null, versoes: rows, campos: CAMPOS_SOBRE });
  });

  r.post('/api/admin/sobre', async (ctx) => {
    const b = await lerJson(ctx.req);
    if (!b || typeof b !== 'object' || Array.isArray(b)) return send(ctx.res, 400, { erro: 'json inválido' });
    const v = lerConteudo(b.conteudo);
    if (v.erro) return send(ctx.res, 422, { erro: v.erro });
    const autor = await autorDe(ctx);
    const { rows: [x] } = await ctx.pool.query('INSERT INTO pagina_sobre (conteudo, autor) VALUES ($1, $2) RETURNING id, criado_em', [v.conteudo, autor]);
    await auditar(ctx, 'sobre.editar', 'pagina_sobre:' + x.id, { campos: Object.keys(v.conteudo) });
    return send(ctx.res, 201, { ok: true, id: x.id, em: x.criado_em, conteudo: v.conteudo });
  });

  r.post(/^\/api\/admin\/sobre\/versoes\/(\d{1,9})\/restaurar$/, async (ctx) => {
    const { rows: [v] } = await ctx.pool.query('SELECT conteudo FROM pagina_sobre WHERE id = $1', [Number(ctx.params[0])]);
    if (!v) return send(ctx.res, 404, { erro: 'versão não encontrada' });
    const autor = await autorDe(ctx);
    const { rows: [x] } = await ctx.pool.query('INSERT INTO pagina_sobre (conteudo, autor) VALUES ($1, $2) RETURNING id, criado_em', [v.conteudo, autor]);
    await auditar(ctx, 'sobre.restaurar', 'pagina_sobre:' + x.id, { de: Number(ctx.params[0]) });
    return send(ctx.res, 201, { ok: true, id: x.id, em: x.criado_em, conteudo: v.conteudo });
  });
}
