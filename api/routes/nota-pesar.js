// Nota de pesar (lib/nota-pesar.js): a homenagem que aparece uma vez para cada visitante quando alguém da Memepédia morre.
//  GET    /api/nota-de-pesar                     { itens: [...] } as que estão no ar
//  GET    /api/admin/personalidades/:id/nota     { nota, recente, memes } para o formulário do painel
//  POST   /api/admin/personalidades/:id/nota     publica ou edita (editar não mostra de novo a quem já viu)
//  DELETE /api/admin/personalidades/:id/nota     tira do ar na hora
import { send, sendCacheavel, lerJson, clean, cleanTexto } from '../lib/http.js';
import { auditar } from '../lib/auditoria.js';
import { Erro422, urlOuNula, imagemDoSite } from '../lib/acervo-validacao.js';
import { carregarPersonalidades } from '../lib/personalidades.js';
import { DIAS_RECENTE, PRAZOS, MAX_MEMES, TRATAMENTOS, ehRecente, notasNoAr, notaDe, capasDosMemes } from '../lib/nota-pesar.js';

const ROTA = /^\/api\/admin\/personalidades\/([a-z0-9][a-z0-9-]{0,79})\/nota$/;
const CAMPOS = ['tratamento', 'foto', 'foto_ajuste', 'causa', 'info', 'mensagem', 'memes', 'noticia', 'dias', 'confirmado'];

function lerNota(b, dela) {
  const d = {}, erros = {};
  const tenta = (k, fn) => { try { d[k] = fn(b[k] ?? null); } catch (e) { if (!(e instanceof Erro422)) throw e; erros[k] = e.message; } };
  const texto = (max, limpa) => (v) => { const t = String(v ?? '').trim(); if (t.length > max) throw new Erro422(`até ${max} letras`); return limpa(t, max) || null; };
  if (TRATAMENTOS.includes(b.tratamento)) d.tratamento = b.tratamento; else erros.tratamento = 'escolha como tratar a pessoa';
  tenta('causa', texto(160, clean)); tenta('info', texto(600, cleanTexto)); tenta('mensagem', texto(800, cleanTexto)); tenta('foto', imagemDoSite); tenta('noticia', urlOuNula);
  const a = b.foto_ajuste ?? null, n = (v, de, ate) => typeof v === 'number' && v >= de && v <= ate;
  if (a === null) d.foto_ajuste = null;
  else if (typeof a !== 'object' || !n(a.x, -1000, 1000) || !n(a.y, -1000, 1000) || !n(a.z, 0.2, 40)) erros.foto_ajuste = 'ajuste inválido: x, y e z (tamanho)';
  else d.foto_ajuste = JSON.stringify({ x: a.x, y: a.y, z: a.z });
  const m = b.memes ?? [];
  if (!Array.isArray(m) || m.some((x) => !dela.has(x))) erros.memes = 'escolha entre os memes da página da pessoa';
  else if (new Set(m).size !== m.length || m.length > MAX_MEMES) erros.memes = `até ${MAX_MEMES} memes, sem repetir`;
  else d.memes = m;
  const dias = b.dias ?? 7; if (PRAZOS.includes(dias)) d.dias = dias; else erros.dias = 'prazo inválido: ' + PRAZOS.join(', ') + ' dias';
  if (b.confirmado !== true) erros.confirmado = 'confira a notícia em uma fonte confiável e marque aqui';
  return { d, erros, desconhecidos: Object.keys(b).filter((k) => !CAMPOS.includes(k)) };
}

export default function registrar(r) {
  r.get('/api/nota-de-pesar', async ({ req, res, pool }) =>
    sendCacheavel(req, res, { itens: await notasNoAr(pool) }, { 'Cache-Control': 'public, max-age=60' }));

  const pessoa = async (pool, id) => (await carregarPersonalidades(pool, { agora: true })).itens.find((p) => p.id === id) || null;

  r.get(ROTA, async ({ res, pool, params }) => {
    const p = await pessoa(pool, params[0]);
    if (!p) return send(res, 404, { erro: 'não encontrado' });
    const capas = await capasDosMemes(pool, p.memes);
    return send(res, 200, { nota: await notaDe(pool, p.id), recente: p.tipo === 'pessoa' && ehRecente(p.faleceu_em), foto: p.foto, faleceu_em: p.faleceu_em, memes: p.memes.map((id) => capas.get(id)).filter(Boolean) });
  });

  r.post(ROTA, async (ctx) => {
    const { req, res, pool, params } = ctx, b = await lerJson(req);
    if (!b || typeof b !== 'object' || Array.isArray(b)) return send(res, 400, { erro: 'json inválido' });
    const p = await pessoa(pool, params[0]);
    if (!p) return send(res, 404, { erro: 'não encontrado' });
    const ja = await notaDe(pool, p.id);
    if (p.tipo !== 'pessoa' || !p.faleceu_em) return send(res, 422, { erro: 'coloque antes a data do falecimento no cadastro da pessoa' });
    if (!(ja && ja.no_ar) && !ehRecente(p.faleceu_em)) return send(res, 422, { erro: `a nota de pesar só vale até ${DIAS_RECENTE} dias depois do falecimento` });
    const { d, erros, desconhecidos } = lerNota(b, new Set(p.memes));
    if (Object.keys(erros).length || desconhecidos.length) return send(res, 422, { erro: 'campos inválidos', campos: erros, desconhecidos });
    // a que já saiu do ar começa de novo (id novo: aparece outra vez); a que está no ar só é corrigida e o prazo conta do primeiro dia
    if (ja && !ja.no_ar) await pool.query('DELETE FROM notas_pesar WHERE id = $1', [ja.id]);
    const cols = Object.keys(d);
    await pool.query(
      `INSERT INTO notas_pesar (personalidade_id, ${cols.join(', ')}, termina_em) VALUES ($1, ${cols.map((_, i) => '$' + (i + 2)).join(', ')}, now() + make_interval(days => $${cols.length + 2}))
       ON CONFLICT (personalidade_id) DO UPDATE SET ${cols.map((c) => `${c} = EXCLUDED.${c}`).join(', ')}, termina_em = notas_pesar.publicada_em + make_interval(days => EXCLUDED.dias), atualizada_em = now()`, // nomes vêm da lista fixa
      [p.id, ...cols.map((c) => d[c]), d.dias]);
    await auditar(ctx, 'personalidade.nota', 'personalidades:' + p.id, { nota: ja && ja.no_ar ? 'editada' : 'publicada', dias: d.dias });
    return send(res, 200, { ok: true, nota: await notaDe(pool, p.id) });
  });

  r.delete(ROTA, async (ctx) => {
    const { res, pool, params } = ctx;
    if (!(await pool.query('DELETE FROM notas_pesar WHERE personalidade_id = $1', [params[0]])).rowCount) return send(res, 404, { erro: 'essa pessoa não tem nota de pesar' });
    await auditar(ctx, 'personalidade.nota', 'personalidades:' + params[0], { nota: 'tirada do ar' });
    return send(res, 200, { ok: true });
  });
}
