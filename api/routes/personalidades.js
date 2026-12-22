// Personalidades e programas: leitura pública (página da Memepédia, busca e formulário de envio), textos com moderação e
// o cadastro do painel (criar, editar, excluir, foto e quais memes entram na página). Regras em lib/personalidades.js.
import { send, sendCacheavel, lerJson, clean, cleanTexto, limited } from '../lib/http.js';
import { auditar } from '../lib/auditoria.js';
import { podeEditarDireto } from '../lib/equipe.js';
import { Erro422, urlOuNula, imagemDoSite } from '../lib/acervo-validacao.js';
import { CAMPOS_MEMEPEDIA } from './memepedia.js';
import {
  TIPOS_PERSONALIDADE, COLUNAS_PERSONALIDADE, ID_PERSONALIDADE, dobrar, posicaoDoNome,
  carregarPersonalidades, esquecerPersonalidades, criarPersonalidade
} from '../lib/personalidades.js';

const PENDENTES_POR_PESSOA = 5;
const ID = '([a-z0-9][a-z0-9-]{0,79})';

const listaDeTermos = (v) => {
  if (!Array.isArray(v) || v.length > 12) return null;
  const l = [...new Set(v.map((x) => (typeof x === 'string' ? dobrar(x) : '')))].filter(Boolean);
  return l.some((x) => x.length < 2 || x.length > 60) ? null : l;
};
/** Campos do cadastro que vieram no corpo: { dados, erros, desconhecidos }. */
function lerCadastro(b, criando) {
  const dados = {}, erros = {};
  const tenta = (k, fn) => { if (b[k] === undefined) return; try { dados[k] = fn(b[k]); } catch (e) { if (!(e instanceof Erro422)) throw e; erros[k] = e.message; } };
  const txt = (max) => (v) => (v === null || v === '' ? null : clean(v, max + 1).length > max ? (() => { throw new Erro422(`até ${max} caracteres`); })() : clean(v, max));
  if (criando || b.nome !== undefined) { const n = clean(b.nome, 61); if (n.length < 2 || n.length > 60) erros.nome = 'de 2 a 60 caracteres'; else dados.nome = n; }
  if (criando || b.tipo !== undefined) { if (!TIPOS_PERSONALIDADE.includes(b.tipo)) erros.tipo = 'pessoa, personagem ou programa'; else dados.tipo = b.tipo; }
  for (const k of ['termos', 'excluir']) if (b[k] !== undefined) { const l = listaDeTermos(b[k]); if (!l) erros[k] = 'até 12 nomes, de 2 a 60 letras cada'; else dados[k] = l; }
  tenta('descricao', txt(600)); tenta('foto_credito_por', txt(120)); tenta('foto_credito_url', urlOuNula); tenta('foto', imagemDoSite);
  const conhecidos = ['nome', 'tipo', 'termos', 'excluir', 'descricao', 'foto', 'foto_credito_por', 'foto_credito_url'];
  return { dados, erros, desconhecidos: Object.keys(b).filter((k) => !conhecidos.includes(k)) };
}
async function corpo(req, res) {
  const b = await lerJson(req);
  if (!b || typeof b !== 'object' || Array.isArray(b)) { send(res, 400, { erro: 'json inválido' }); return null; }
  return b;
}

export default function registrar(r) {
  // ---------- público ----------
  r.get('/api/personalidades', async ({ req, res, pool }) => {
    const { itens, verbetes } = await carregarPersonalidades(pool);
    return sendCacheavel(req, res, { itens, verbetes }, { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=300' });
  });

  // textos publicados: { personalidadeId: { campo: { texto, fonte, autor } } }
  r.get('/api/personalidades/textos', async ({ res, pool }) => {
    const { rows } = await pool.query(
      `SELECT DISTINCT ON (t.personalidade_id, t.campo) t.personalidade_id, t.campo, t.texto, t.fonte, u.apelido AS autor
         FROM personalidade_textos t LEFT JOIN usuarios u ON u.id = t.usuario_id
        WHERE t.status = 'aprovado' ORDER BY t.personalidade_id, t.campo, t.revisado_em DESC, t.id DESC`);
    const out = {};
    for (const x of rows) (out[x.personalidade_id] ||= {})[x.campo] = { texto: x.texto, fonte: x.fonte, autor: x.autor };
    return send(res, 200, out, { 'Cache-Control': 'public, max-age=60' });
  });

  // escrever uma seção: a equipe publica direto; o resto vai para a moderação
  r.post('/api/personalidades/texto', async (ctx) => {
    const { req, res, pool, usuario } = ctx;
    if (limited('pstxt:' + usuario.id, 12)) return send(res, 429, { erro: 'Muitos envios seguidos. Aguarde um pouco.' });
    const b = await corpo(req, res); if (!b) return;
    const id = String(b.id || ''), campo = String(b.campo || ''), texto = cleanTexto(b.texto, 2000);
    let fonte = clean(b.fonte, 300); if (fonte && !/^https?:\/\/\S+$/i.test(fonte)) fonte = '';
    if (!ID_PERSONALIDADE.test(id)) return send(res, 400, { erro: 'id inválido' });
    if (!CAMPOS_MEMEPEDIA.includes(campo)) return send(res, 422, { erro: 'Campo inválido.' });
    if (texto.length < 10) return send(res, 422, { erro: 'Escreva pelo menos 10 caracteres.' });
    if (!(await pool.query('SELECT 1 FROM personalidades WHERE id = $1', [id])).rowCount) return send(res, 404, { erro: 'página não encontrada' });
    const direto = await podeEditarDireto(pool, usuario.id);
    if (!direto) {
      const { rows: [{ n }] } = await pool.query("SELECT count(*)::int AS n FROM personalidade_textos WHERE usuario_id = $1 AND personalidade_id = $2 AND status = 'pendente'", [usuario.id, id]);
      if (n >= PENDENTES_POR_PESSOA) return send(res, 429, { erro: 'Você já tem textos desta página esperando a moderação.' });
    }
    await pool.query(
      `INSERT INTO personalidade_textos (personalidade_id, campo, texto, fonte, usuario_id, status, revisado_em) VALUES ($1,$2,$3,$4,$5,$6,${direto ? 'now()' : 'NULL'})`,
      [id, campo, texto, fonte || null, usuario.id, direto ? 'aprovado' : 'pendente']);
    if (direto) await auditar(ctx, 'personalidade.texto', 'personalidades:' + id, { campo });
    return send(res, 201, { ok: true, publicado: direto });
  }, { autenticada: true });

  // ---------- moderação dos textos ----------
  r.get('/api/mod/personalidades/textos', async ({ res, pool }) => {
    const { rows } = await pool.query(
      `SELECT t.id, t.personalidade_id, p.nome, p.tipo, t.campo, t.texto, t.fonte, t.criado_em, u.apelido AS autor,
              (SELECT a.texto FROM personalidade_textos a WHERE a.personalidade_id = t.personalidade_id AND a.campo = t.campo AND a.status = 'aprovado'
                ORDER BY a.revisado_em DESC, a.id DESC LIMIT 1) AS atual
         FROM personalidade_textos t JOIN personalidades p ON p.id = t.personalidade_id LEFT JOIN usuarios u ON u.id = t.usuario_id
        WHERE t.status = 'pendente' ORDER BY t.criado_em, t.id LIMIT 200`);
    return send(res, 200, { itens: rows });
  }, { papel: 'moderador' });
  r.post(/^\/api\/mod\/personalidades\/textos\/(\d{1,18})$/, async (ctx) => {
    const { req, res, pool, params } = ctx;
    const b = await corpo(req, res); if (!b) return;
    if (!['aprovado', 'recusado'].includes(b.status)) return send(res, 400, { erro: 'status inválido' });
    const { rows: [t] } = await pool.query(
      "UPDATE personalidade_textos SET status = $2, revisado_em = now() WHERE id = $1 AND status = 'pendente' RETURNING personalidade_id, campo", [params[0], b.status]);
    if (!t) return send(res, 409, { erro: 'esse texto já foi decidido' });
    await auditar(ctx, 'personalidade.moderar', 'personalidades:' + t.personalidade_id, { campo: t.campo, para: b.status });
    return send(res, 200, { ok: true });
  }, { papel: 'moderador' });

  // ---------- cadastro (admin: o roteador exige em /api/admin/) ----------
  r.get('/api/admin/personalidades', async ({ res, pool }) => {
    const { itens } = await carregarPersonalidades(pool, { agora: true });
    return send(res, 200, { itens: itens.map(({ memes, ...p }) => ({ ...p, memes: memes.length })) });
  });
  // uma página: os memes dela (e como entraram), os tirados à mão e sugestões (o nome só aparece na descrição)
  r.get(new RegExp(`^/api/admin/personalidades/${ID}$`), async ({ res, pool, params }) => {
    const { rows: [p] } = await pool.query(`SELECT ${COLUNAS_PERSONALIDADE} FROM personalidades WHERE id = $1`, [params[0]]);
    if (!p) return send(res, 404, { erro: 'não encontrado' });
    const [{ rows: ms }, { rows: man }] = await Promise.all([
      pool.query("SELECT id, titulo, ano, descricao FROM memes WHERE status = 'publicado' ORDER BY ano, data NULLS LAST, id"),
      pool.query('SELECT meme_id, incluir FROM personalidade_memes WHERE personalidade_id = $1', [p.id])]);
    const mao = new Map(man.map((x) => [x.meme_id, x.incluir]));
    const memes = [], fora = [], sugestoes = [];
    for (const { descricao, ...m } of ms) {
      const peloTitulo = posicaoDoNome(p, m.titulo) >= 0, x = mao.get(m.id);
      if (x === false) { if (peloTitulo) fora.push(m); }
      else if (x || peloTitulo) memes.push({ ...m, como: peloTitulo ? 'titulo' : 'mao' });
      else if (posicaoDoNome(p, descricao) >= 0) sugestoes.push(m);
    }
    return send(res, 200, { ...p, memes, fora, sugestoes });
  });
  r.post('/api/admin/personalidades', async (ctx) => {
    const { req, res, pool } = ctx;
    const b = await corpo(req, res); if (!b) return;
    const { dados, erros, desconhecidos } = lerCadastro(b, true);
    if (Object.keys(erros).length || desconhecidos.length) return send(res, 422, { erro: 'campos inválidos', campos: erros, desconhecidos });
    const p = await criarPersonalidade(pool, dados);
    if (p.existia) return send(res, 409, { erro: `já existe "${p.nome}"`, campos: { nome: 'já existe' } });
    esquecerPersonalidades(pool);
    await auditar(ctx, 'personalidade.criar', 'personalidades:' + p.id, { nome: p.nome, tipo: p.tipo });
    return send(res, 201, { ok: true, personalidade: p });
  });
  r.patch(new RegExp(`^/api/admin/personalidades/${ID}$`), async (ctx) => {
    const { req, res, pool, params } = ctx;
    const b = await corpo(req, res); if (!b) return;
    const { dados, erros, desconhecidos } = lerCadastro(b, false);
    if (Object.keys(erros).length || desconhecidos.length) return send(res, 422, { erro: 'campos inválidos', campos: erros, desconhecidos });
    const campos = Object.keys(dados);
    if (!campos.length) return send(res, 400, { erro: 'nada para alterar' });
    try {
      const { rows: [p] } = await pool.query(
        `UPDATE personalidades SET ${campos.map((c, i) => `${c} = $${i + 2}`).join(', ')}, atualizado_em = now() WHERE id = $1 RETURNING ${COLUNAS_PERSONALIDADE}`, // nomes vêm da lista fixa
        [params[0], ...campos.map((c) => dados[c])]);
      if (!p) return send(res, 404, { erro: 'não encontrado' });
      esquecerPersonalidades(pool);
      await auditar(ctx, 'personalidade.editar', 'personalidades:' + p.id, { campos });
      return send(res, 200, { ok: true, personalidade: p });
    } catch (e) {
      if (e.code === '23505') return send(res, 409, { erro: 'já existe uma página com esse nome', campos: { nome: 'já existe' } });
      throw e;
    }
  });
  // excluir a página não apaga meme nenhum: cada um volta a ter o próprio verbete
  r.delete(new RegExp(`^/api/admin/personalidades/${ID}$`), async (ctx) => {
    const { res, pool, params } = ctx;
    const { rows: [p] } = await pool.query('DELETE FROM personalidades WHERE id = $1 RETURNING id, nome', [params[0]]);
    if (!p) return send(res, 404, { erro: 'não encontrado' });
    await pool.query("UPDATE envios SET personalidades = array_remove(personalidades, $1) WHERE status = 'aberto' AND $1 = ANY(personalidades)", [p.id]);
    esquecerPersonalidades(pool);
    await auditar(ctx, 'personalidade.excluir', 'personalidades:' + p.id, { nome: p.nome });
    return send(res, 200, { ok: true });
  });
  // coloca ou tira um meme da página: { meme_id, dentro: true|false }
  r.post(new RegExp(`^/api/admin/personalidades/${ID}/memes$`), async (ctx) => {
    const { req, res, pool, params } = ctx;
    const b = await corpo(req, res); if (!b) return;
    if (typeof b.meme_id !== 'string' || typeof b.dentro !== 'boolean') return send(res, 422, { erro: 'envie meme_id e dentro (true ou false)' });
    const { rows: [p] } = await pool.query('SELECT id, termos, excluir FROM personalidades WHERE id = $1', [params[0]]);
    const { rows: [m] } = await pool.query('SELECT id, titulo FROM memes WHERE id = $1', [b.meme_id]);
    if (!p || !m) return send(res, 404, { erro: p ? 'meme não encontrado' : 'não encontrado' });
    await pool.query('DELETE FROM personalidade_memes WHERE personalidade_id = $1 AND meme_id = $2', [p.id, m.id]);
    if ((posicaoDoNome(p, m.titulo) >= 0) !== b.dentro) await pool.query('INSERT INTO personalidade_memes (personalidade_id, meme_id, incluir) VALUES ($1,$2,$3) ON CONFLICT (personalidade_id, meme_id) DO UPDATE SET incluir = EXCLUDED.incluir', [p.id, m.id, b.dentro]);
    esquecerPersonalidades(pool);
    await auditar(ctx, 'personalidade.memes', 'personalidades:' + p.id, { meme: m.id, dentro: b.dentro });
    return send(res, 200, { ok: true });
  });
}
