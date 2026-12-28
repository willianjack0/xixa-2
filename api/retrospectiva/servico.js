// Retrospectiva do ano. A contagem começa do zero em 01/01 (a primeira, em 2027) e o resultado sai em 20/12, calculado uma vez para todos.
import { ErroNegocio, transacao } from '../economia/servico.js';
import { notificar } from '../lib/notificacoes.js';
import { POR_ID as CONQUISTAS } from '../conquistas/catalogo.js';
import { escolherTipo } from './tipos.js';

export const PRIMEIRO_ANO = 2027, DIA_ABRE = '12-20', MINIMO_MEMES = 10, FUSO = 'America/Sao_Paulo';
export const TELAS = ['resumo', 'vistos', 'ano', 'quem', 'acoes', 'tipo', 'todas'];
export const VISUAIS = ['padrao', 'ceu', 'inferno', 'orkut', 'msn', 'fotolog', 'myspace', 'winamp', 'facebook', 'twitter', 'instagram', 'tumblr'];
const REPETE_MIN = 20; // abrir o mesmo meme de novo em menos de 20 minutos não conta outra vez
const RARIDADE = ['mitica', 'lendaria', 'epica', 'rara', 'comum'];

let relogio = () => new Date();
/** Teste: troca o relógio. */
export const usarRelogio = (f) => { relogio = f || (() => new Date()); gerado.clear(); };
const hoje = () => new Intl.DateTimeFormat('en-CA', { timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit' }).format(relogio());
/** O ano da retrospectiva que está no ar (de 20/12 até a véspera da próxima), ou null se a primeira ainda não abriu. */
export function anoNoAr(dia = hoje()) { const a = Number(dia.slice(0, 4)), ano = dia.slice(5) >= DIA_ABRE ? a : a - 1; return ano >= PRIMEIRO_ANO ? ano : null; }

/** Conta um meme aberto, um verbete lido ou um tweet lido (ref = número do tweet no site). Antes de 2027 não conta nada. */
export async function contar(pool, usuario, tipo, ref) {
  if (!['meme', 'verbete', 'tweet'].includes(tipo)) throw new ErroNegocio(422, 'tipo inválido');
  if (typeof ref !== 'string' || !/^[a-z0-9-]{1,80}$/.test(ref)) throw new ErroNegocio(422, 'meme inválido');
  const ano = Number(hoje().slice(0, 4)); if (ano < PRIMEIRO_ANO) return { contou: false };
  const { rowCount } = await pool.query(
    `INSERT INTO retro_vistos AS r (usuario_id, ano, tipo, ref, ultima) SELECT $1, $2, $3, m.id::text, $5::timestamptz FROM ${tipo === 'tweet' ? 'tweets' : 'memes'} m WHERE m.id::text = $4 AND m.status = 'publicado'
     ON CONFLICT (usuario_id, ano, tipo, ref) DO UPDATE SET vezes = r.vezes + 1, ultima = EXCLUDED.ultima WHERE r.ultima < EXCLUDED.ultima - interval '${REPETE_MIN} minutes'`,
    [usuario.id, ano, tipo, ref, relogio()]);
  return { contou: rowCount > 0 };
}

/** Os números de cada pessoa no ano (de 01/01 até a véspera da abertura). so = id de uma pessoa, ou null para todas. */
async function numeros(db, ano, so, minimo, ate) {
  const P = [ano, `${ano}-01-01`, ate, so], NO = (c) => `${c} >= $2::date::timestamp AT TIME ZONE '${FUSO}' AND ${c} < $3::date::timestamp AT TIME ZONE '${FUSO}'`;
  const eu = (c) => `($4::bigint IS NULL OR ${c} = $4)`;
  const { rows: gente } = await db.query(
    `SELECT v.usuario_id::text AS id, count(*)::int AS memes, sum(v.vezes)::int AS vezes, u.criado_em FROM retro_vistos v JOIN memes m ON m.id = v.ref AND m.status = 'publicado' JOIN usuarios u ON u.id = v.usuario_id AND NOT u.banido AND u.removida_em IS NULL
      WHERE v.ano = $1 AND v.tipo = 'meme' AND ($2::text IS NOT NULL) AND ($3::text IS NOT NULL) AND ${eu('v.usuario_id')} GROUP BY 1, 4 HAVING count(*) >= ${Number(minimo)}`, P);
  const M = new Map(gente.map((g) => [g.id, { ...g, dias_de_casa: Math.floor((new Date(ate + 'T03:00:00Z') - new Date(g.criado_em)) / 864e5), anos: {}, quem: [], mais: [], capas: [], votos: 0, comentarios: 0, envios: 0, figurinhas: 0, jogos: 0, verbetes: 0, sequencia: 0, conquistas: 0, emblemas: [] }]));
  if (!M.size) return M;
  const cada = async (sql, fn) => { for (const r of (await db.query(sql, P)).rows) { const p = M.get(r.id); if (p) fn(p, r); } };
  const soma = (campo, tabela, quando, extra = '') => cada(
    `SELECT t.usuario_id::text AS id, count(*)::int AS n FROM ${tabela} t WHERE $1::int IS NOT NULL AND ${NO('t.' + quando)} AND ${eu('t.usuario_id')} ${extra} GROUP BY 1`, (p, r) => { p[campo] += r.n; });
  await cada(`SELECT v.usuario_id::text AS id, m.ano, count(*)::int AS n FROM retro_vistos v JOIN memes m ON m.id = v.ref AND m.status = 'publicado'
               WHERE v.ano = $1 AND v.tipo = 'meme' AND $2::text IS NOT NULL AND $3::text IS NOT NULL AND ${eu('v.usuario_id')} GROUP BY 1, 2`, (p, r) => { p.anos[r.ano] = r.n; });
  // os memes que ela mais abriu e que têm capa (sem selo de cuidado: a arte vai para o perfil e para o Discord)
  await cada(`SELECT * FROM (SELECT v.usuario_id::text AS id, m.id AS meme, m.titulo, m.youtube_id, v.vezes,
                (SELECT i.caminho FROM midias i WHERE i.meme_id = m.id AND i.tipo = 'imagem' ORDER BY i.ordem, i.id LIMIT 1) AS imagem,
                row_number() OVER (PARTITION BY v.usuario_id ORDER BY v.vezes DESC, v.ultima DESC) AS pos
               FROM retro_vistos v JOIN memes m ON m.id = v.ref AND m.status = 'publicado' AND m.cuidado_tipo IS NULL
              WHERE v.ano = $1 AND v.tipo = 'meme' AND $2::text IS NOT NULL AND $3::text IS NOT NULL AND ${eu('v.usuario_id')}) x WHERE pos <= 12`,
  (p, r) => { const c = { id: r.meme, nome: r.titulo, n: r.vezes, foto: r.imagem || null, yt: r.imagem ? null : r.youtube_id || null }; p.mais.push(c); });
  // quem mais apareceu: pessoas, personagens e programas com página na Memepédia
  await cada(`SELECT * FROM (SELECT v.usuario_id::text AS id, q.id AS quem, q.nome, q.foto, q.foto_ajuste AS ajuste, count(*)::int AS n,
                max((SELECT i.caminho FROM midias i JOIN memes m ON m.id = i.meme_id AND m.cuidado_tipo IS NULL AND m.status = 'publicado' WHERE i.meme_id = v.ref AND i.tipo = 'imagem' ORDER BY i.ordem, i.id LIMIT 1)) AS capa,
                max((SELECT m.youtube_id FROM memes m WHERE m.id = v.ref AND m.cuidado_tipo IS NULL AND m.status = 'publicado')) AS yt,
                row_number() OVER (PARTITION BY v.usuario_id::text ORDER BY count(*) DESC, sum(v.vezes) DESC, q.nome) AS pos
               FROM retro_vistos v JOIN personalidade_memes pm ON pm.meme_id = v.ref JOIN personalidades q ON q.id = pm.personalidade_id
              WHERE v.ano = $1 AND v.tipo = 'meme' AND $2::text IS NOT NULL AND $3::text IS NOT NULL AND ${eu('v.usuario_id')} GROUP BY 1, 2, 3, 4, 5) x WHERE pos <= 4`,
  (p, r) => p.quem.push({ id: r.quem, nome: r.nome, foto: r.foto || r.capa || null, ajuste: r.foto ? r.ajuste || null : null, yt: r.foto || r.capa ? null : r.yt || null, n: r.n }));
  await cada(`SELECT v.usuario_id::text AS id, count(*)::int AS n FROM retro_vistos v WHERE v.ano = $1 AND v.tipo = 'verbete' AND $2::text IS NOT NULL AND $3::text IS NOT NULL AND ${eu('v.usuario_id')} GROUP BY 1`, (p, r) => { p.verbetes = r.n; });
  await soma('votos', 'votos_usuario', 'atualizado_em', 'AND (t.voto <> 0 OR t.estrelas > 0)');
  await soma('comentarios', 'comentarios', 'criado_em');
  await soma('envios', 'envios', 'decidido_em', "AND t.status = 'aprovado'");
  await soma('envios', 'eventos_xp', 'criado_em', "AND t.motivo IN ('meme_direto', 'tweet_direto')");
  await soma('figurinhas', 'eventos_xp', 'criado_em', "AND t.motivo = 'carta_nova'");
  await soma('jogos', 'ano_partidas', 'criado_em'); await soma('jogos', 'juizo_votos', 'criado_em'); await soma('jogos', 'copa_votos', 'criado_em');
  await cada(`SELECT id, max(n)::int AS n FROM (SELECT id, g, count(*) AS n FROM (
                SELECT e.usuario_id::text AS id, e.ref::date - (row_number() OVER (PARTITION BY e.usuario_id ORDER BY e.ref))::int AS g
                  FROM eventos_xp e WHERE $1::int IS NOT NULL AND e.motivo = 'visita_diaria' AND e.ref ~ '^\\d{4}-\\d\\d-\\d\\d$' AND e.ref >= $2::text AND e.ref < $3::text AND ${eu('e.usuario_id')}) a GROUP BY 1, 2) b GROUP BY 1`, (p, r) => { p.sequencia = r.n; });
  const gan = new Map();
  await cada(`SELECT t.usuario_id::text AS id, t.conquista_id FROM conquistas_usuario t WHERE $1::int IS NOT NULL AND ${NO('t.ganha_em')} AND ${eu('t.usuario_id')} ORDER BY t.ganha_em DESC`,
    (p, r) => { if (!CONQUISTAS.has(r.conquista_id)) return; if (!gan.has(p.id)) gan.set(p.id, []); gan.get(p.id).push(CONQUISTAS.get(r.conquista_id)); });
  for (const [id, L] of gan) { const p = M.get(id); p.conquistas = L.length; p.emblemas = [...L].sort((a, b) => RARIDADE.indexOf(a.raridade) - RARIDADE.indexOf(b.raridade)).slice(0, 3).map((c) => ({ id: c.id, raridade: c.raridade, nome: c.nome })); }
  return M;
}

/** Fração das pessoas com menos do que v, para cada campo. */
function posicoes(L) {
  const O = {}; for (const c of ['memes', 'votos', 'comentarios', 'envios', 'figurinhas', 'jogos', 'verbetes', 'sequencia']) O[c] = L.map((p) => p[c]).sort((a, b) => a - b);
  return (c, v) => { const l = O[c]; let a = 0, b = l.length; while (a < b) { const m = (a + b) >> 1; if (l[m] < v) a = m + 1; else b = m; } return l.length > 1 ? a / (l.length - 1) : 1; };
}
const favorito = (anos) => Number(Object.entries(anos).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0]);

/** O que o site recebe: só o que vai para as telas e para as artes. */
function montar(p, ano, museu, pos, tipo, pctTipo, gente) {
  const q = p.quem.length ? p.quem : p.mais.slice(0, 4);
  return { ano, memes: p.memes, vezes: p.vezes, museu, pct: Math.min(100, Math.max(1, Math.round((p.memes / Math.max(1, museu)) * 100))), frente: gente >= 10 ? Math.min(99, Math.floor(pos('memes', p.memes) * 100)) : null,
    anos: p.anos, ano_fav: favorito(p.anos), quem: q, quem_tipo: p.quem.length ? 'pessoas' : 'memes', capas: p.mais.slice(0, 5).map(({ nome, foto, yt }) => ({ nome, foto, yt })), repetido: p.mais[0] && p.mais[0].n > 1 ? p.mais[0] : null,
    envios: p.envios, votos: p.votos, comentarios: p.comentarios, figurinhas: p.figurinhas, jogos: p.jogos, verbetes: p.verbetes, sequencia: p.sequencia, conquistas: p.conquistas, emblemas: p.emblemas, tipo, tipo_pct: pctTipo };
}
const totalDoMuseu = async (db) => (await db.query("SELECT count(*)::int AS n FROM memes WHERE status = 'publicado'")).rows[0].n;

const gerado = new Map(); // ano -> promessa: gera uma vez por processo; no banco, uma trava garante uma vez só
/** No dia 20/12, calcula a de todo mundo de uma vez (as porcentagens dependem de todos) e avisa no sininho. */
export function gerarTodas(pool, ano) {
  if (!gerado.has(ano)) gerado.set(ano, transacao(pool, async (cli) => {
    await cli.query('SELECT pg_advisory_xact_lock(720107, $1)', [ano]);
    if ((await cli.query('SELECT 1 FROM retrospectivas WHERE ano = $1 LIMIT 1', [ano])).rowCount) return 0;
    const L = [...(await numeros(cli, ano, null, MINIMO_MEMES, `${ano}-${DIA_ABRE}`)).values()]; if (!L.length) return 0;
    const pos = posicoes(L), museu = await totalDoMuseu(cli), T = new Map(L.map((p) => [p.id, escolherTipo(p, pos)])), q = {};
    for (const t of T.values()) q[t] = (q[t] || 0) + 1;
    for (const p of L) { const t = T.get(p.id);
      await cli.query('INSERT INTO retrospectivas (usuario_id, ano, dados) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING', [p.id, ano, JSON.stringify(montar(p, ano, museu, pos, t, L.length >= 10 ? Math.round((q[t] / L.length) * 1000) / 10 : null, L.length))]);
      await notificar(cli, p.id, 'retrospectiva', `A sua retrospectiva de ${ano} está pronta!`, '/?retrospectiva=1'); }
    return L.length;
  }).catch((e) => { gerado.delete(ano); throw e; }));
  return gerado.get(ano);
}

// ---------- revisão: um mês antes, um aviso no sininho de quem cuida da retrospectiva (docs/retrospectiva.md) ----------
export const DIA_REVISAO = '11-20', RESPONSAVEL = '429830033641570307'; // conta do Discord na tabela equipe
/** Chamado de tempos em tempos pelo server.js: de 20/11 a 19/12, avisa uma vez por ano. */
export async function avisarRevisao(pool) {
  const dia = hoje(), ano = Number(dia.slice(0, 4)); if (ano < PRIMEIRO_ANO || dia.slice(5) < DIA_REVISAO || dia.slice(5) >= DIA_ABRE) return false;
  return transacao(pool, async (cli) => {
    const { rows: [u] } = await cli.query("SELECT usuario_id FROM contas_oauth WHERE provedor = 'discord' AND provedor_id = $1", [RESPONSAVEL]); if (!u) return false;
    if (!(await cli.query('INSERT INTO retro_revisoes (ano) VALUES ($1) ON CONFLICT DO NOTHING', [ano])).rowCount) return false;
    return notificar(cli, u.usuario_id, 'retrospectiva', `Falta 1 mês para a retrospectiva de ${ano}. Hora de revisar! Combinado: os mais vistos em vídeos, em imagens e em tweets.`, '/?retrospectiva=previa');
  });
}

const estado = (r) => ({ pronta: true, ano: Number(r.ano), dados: r.dados, avisada: !!r.aviso_em, vista: !!r.vista_em, fechada: !!r.fechada_em, desde: r.aviso_em || null });
/** A retrospectiva no ar para esta pessoa. Quem ainda não tinha 10 memes no dia 20/12 recebe a dela quando chegar lá. */
export async function minha(pool, usuario) {
  const ano = anoNoAr(); if (!ano) return { pronta: false, abre: `${PRIMEIRO_ANO}-${DIA_ABRE}` };
  await gerarTodas(pool, ano);
  const busca = async () => (await pool.query('SELECT * FROM retrospectivas WHERE usuario_id = $1 AND ano = $2', [usuario.id, ano])).rows[0];
  let r = await busca(); if (r) return estado(r);
  const dia = hoje(), fim = `${ano}-12-31`, p = [...(await numeros(pool, ano, usuario.id, MINIMO_MEMES, dia > fim ? `${ano + 1}-01-01` : dia > `${ano}-${DIA_ABRE}` ? dia : `${ano}-${DIA_ABRE}`)).values()][0];
  if (!p) return { pronta: false, ano, faltam: true };
  const { rows: L } = await pool.query("SELECT (dados->>'memes')::int AS memes, (dados->>'votos')::int AS votos, (dados->>'comentarios')::int AS comentarios, (dados->>'envios')::int AS envios, (dados->>'figurinhas')::int AS figurinhas, (dados->>'jogos')::int AS jogos, (dados->>'verbetes')::int AS verbetes, (dados->>'sequencia')::int AS sequencia, dados->>'tipo' AS tipo FROM retrospectivas WHERE ano = $1", [ano]);
  const pos = posicoes([...L, p]), t = escolherTipo(p, pos), n = L.length + 1;
  await pool.query('INSERT INTO retrospectivas (usuario_id, ano, dados) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
    [usuario.id, ano, JSON.stringify(montar(p, ano, await totalDoMuseu(pool), pos, t, n >= 10 ? Math.round(((L.filter((x) => x.tipo === t).length + 1) / n) * 1000) / 10 : null, n))]);
  r = await busca(); return estado(r);
}

/** Admin: a própria retrospectiva como está hoje, antes do dia 20/12. Sem memes suficientes, avisa para o site usar o exemplo. */
export async function previa(pool, usuario) {
  const ano = Math.max(PRIMEIRO_ANO, Number(hoje().slice(0, 4))), amanha = new Date(relogio().getTime() + 864e5).toISOString().slice(0, 10);
  const p = [...(await numeros(pool, ano, usuario.id, 1, amanha)).values()][0];
  if (!p || p.memes < MINIMO_MEMES) return { pronta: true, previa: true, ano, exemplo: true };
  const pos = posicoes([p]);
  return { pronta: true, previa: true, ano, dados: montar(p, ano, await totalDoMuseu(pool), pos, escolherTipo(p, pos), null, 1) };
}

const MARCAS = { aviso: 'aviso_em', vista: 'vista_em', fechada: 'fechada_em' };
export async function marcar(pool, usuario, oque) {
  if (!Object.hasOwn(MARCAS, oque)) throw new ErroNegocio(422, 'marca inválida');
  const ano = anoNoAr(); if (!ano) return { ok: false };
  const { rowCount } = await pool.query(`UPDATE retrospectivas SET ${MARCAS[oque]} = coalesce(${MARCAS[oque]}, now()) WHERE usuario_id = $1 AND ano = $2`, [usuario.id, ano]);
  return { ok: rowCount > 0 };
}

// ---------- publicar no próprio perfil ----------
// só os dados da tela escolhida saem para quem visita o perfil
const CAMPOS = { vistos: ['memes', 'pct', 'frente', 'capas'], ano: ['anos', 'ano_fav'], quem: ['quem', 'quem_tipo'], acoes: ['envios', 'votos', 'comentarios', 'figurinhas', 'jogos', 'verbetes', 'sequencia', 'conquistas', 'emblemas'], tipo: ['tipo', 'tipo_pct'],
  resumo: ['memes', 'ano_fav', 'envios', 'votos', 'comentarios', 'sequencia', 'quem', 'quem_tipo', 'tipo'] };
CAMPOS.todas = [...new Set(Object.values(CAMPOS).flat())];
const recorte = (d, tela) => Object.fromEntries(['ano', ...CAMPOS[tela]].filter((k) => k in d).map((k) => [k, d[k]]));
const publica = (r, ehMeu) => ({ id: 'r' + r.id, tipo: 'retrospectiva', em: r.criado_em, legenda: null, pode_apagar: !!ehMeu, retro: { ano: Number(r.ano), tela: r.tela, visual: r.visual, dados: recorte(r.dados, r.tela) } });
const COLUNAS = 'p.id, p.ano, p.tela, p.visual, p.criado_em, r.dados';

export async function publicar(pool, usuario, { ano, tela, visual = 'padrao' } = {}) {
  if (!Number.isInteger(ano)) throw new ErroNegocio(422, 'ano inválido');
  if (!TELAS.includes(tela)) throw new ErroNegocio(422, 'tela inválida');
  if (!VISUAIS.includes(visual)) throw new ErroNegocio(422, 'visual inválido');
  if (tela !== 'resumo') visual = 'padrao'; // o visual personalizado é só do resumo
  if (!(await pool.query('SELECT 1 FROM retrospectivas WHERE usuario_id = $1 AND ano = $2', [usuario.id, ano])).rowCount) throw new ErroNegocio(422, 'você ainda não tem esta retrospectiva');
  const { rows: [p] } = await pool.query(
    `INSERT INTO publicacoes_retro (usuario_id, ano, tela, visual) VALUES ($1, $2, $3, $4)
     ON CONFLICT (usuario_id, ano, tela) DO UPDATE SET visual = EXCLUDED.visual, criado_em = now() RETURNING id`, [usuario.id, ano, tela, visual]);
  return publica((await pool.query(`SELECT ${COLUNAS} FROM publicacoes_retro p JOIN retrospectivas r USING (usuario_id, ano) WHERE p.id = $1`, [p.id])).rows[0], true);
}
export async function publicadasDe(pool, usuarioId, ehMeu, limite = 30) {
  const { rows } = await pool.query(`SELECT ${COLUNAS} FROM publicacoes_retro p JOIN retrospectivas r USING (usuario_id, ano) WHERE usuario_id = $1 ORDER BY p.criado_em DESC LIMIT $2`, [usuarioId, limite]);
  return rows.map((r) => publica(r, ehMeu));
}
export async function apagar(pool, id, usuario) {
  const { rowCount } = await pool.query('DELETE FROM publicacoes_retro WHERE id = $1 AND usuario_id = $2', [String(id).slice(1), usuario.id]);
  if (!rowCount) throw new ErroNegocio(404, 'publicação não encontrada');
  return { ok: true };
}
