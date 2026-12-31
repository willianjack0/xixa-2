// Personalidades e programas ("memes ambulantes"): cada um tem UMA página na Memepédia com todos os memes dele.
// Quem entra na página: meme publicado com um dos termos no TÍTULO, mais os colocados à mão, menos os tirados à mão.
// Só o título conta sozinho: na descrição o nome aparece em memes de outras pessoas (vira sugestão no painel).
import { slugDe } from './envios.js';

export const TIPOS_PERSONALIDADE = ['pessoa', 'personagem', 'programa'];
export const MAX_POR_MEME = 6;
export const ID_PERSONALIDADE = /^[a-z0-9][a-z0-9-]{0,79}$/;
export const COLUNAS_PERSONALIDADE = 'id, nome, tipo, termos, excluir, descricao, foto, foto_ajuste, foto_credito_por, foto_credito_url, redes, faleceu_em::text AS faleceu_em'; // data como texto: sem fuso

/** sem acento, minúsculo, espaços simples */
export const dobrar = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const regexDe = (termos) => (termos.length ? new RegExp('(?:^|[^a-z0-9])(?:' + termos.map((t) => esc(dobrar(t))).join('|') + ')(?:$|[^a-z0-9])') : null);

/** Prepara a procura do nome uma vez só: devolve (texto já dobrado) => posição (0 = começo) ou -1. */
function procurador(p) {
  const termos = (p.termos || []).map(dobrar), excluir = (p.excluir || []).map(dobrar), re = regexDe(p.termos || []);
  return (t) => {
    if (!re) return -1;
    for (const x of excluir) t = t.split(x).join(' ');
    if (!termos.some((x) => t.includes(x))) return -1; // quase sempre para aqui, sem usar a regex
    const m = re.exec(t);
    return m ? m.index : -1;
  };
}
/** Posição do nome no texto (0 = começo) ou -1. */
export const posicaoDoNome = (p, texto) => procurador(p)(dobrar(texto));

/**
 * Junta tudo: { itens: [{ ...personalidade, memes: [ids] }], verbetes: { memeId: personalidadeId } }.
 * verbetes diz em qual página o verbete do meme foi parar. Meme de uma pessoa e de um programa ao mesmo tempo vai para a pessoa;
 * entre duas pessoas, para quem aparece antes no título (quem foi colocado à mão, sem o nome no título, fica por último).
 */
export function montar(personalidades, memes, manuais) {
  const manual = new Map();
  for (const x of manuais) { if (!manual.has(x.personalidade_id)) manual.set(x.personalidade_id, new Map()); manual.get(x.personalidade_id).set(x.meme_id, x.incluir); }
  const donos = new Map(), titulos = memes.map((m) => dobrar(m.titulo)); // cada título é preparado uma vez: por pessoa, eram 250 mil vezes e a API parava
  const itens = personalidades.map((p) => {
    const ids = [], onde = procurador(p), mexidos = manual.get(p.id);
    for (let i = 0; i < memes.length; i++) {
      const m = memes[i], pos = onde(titulos[i]), mao = mexidos && mexidos.get(m.id);
      if (mao === false || (pos < 0 && mao !== true)) continue;
      ids.push(m.id);
      const peso = (p.tipo === 'programa' ? 10000 : 0) + (pos < 0 ? 5000 : pos), dono = donos.get(m.id);
      if (!dono || peso < dono.peso) donos.set(m.id, { id: p.id, peso });
    }
    return { ...p, memes: ids };
  });
  return { itens, verbetes: Object.fromEntries([...donos].map(([m, d]) => [m, d.id])) };
}

const guardados = new WeakMap(); // pool -> { em, dados }
const VALIDADE = 30_000;
export const esquecerPersonalidades = (pool) => { guardados.delete(pool); };
export async function carregarPersonalidades(pool, { agora = false } = {}) {
  const g = guardados.get(pool);
  if (!agora && g && Date.now() - g.em < VALIDADE) return g.dados;
  const [{ rows: ps }, { rows: ms }, { rows: man }] = await Promise.all([
    pool.query(`SELECT ${COLUNAS_PERSONALIDADE} FROM personalidades ORDER BY lower(nome), id`),
    pool.query("SELECT id, titulo FROM memes WHERE status = 'publicado' ORDER BY ano, data NULLS LAST, id"),
    pool.query('SELECT personalidade_id, meme_id, incluir FROM personalidade_memes')
  ]);
  const dados = montar(ps, ms, man);
  guardados.set(pool, { em: Date.now(), dados });
  return dados;
}

/** Lista de ids vinda do corpo: { lista } (sem repetir) ou { erro }. Confere se existem. */
export async function lerIds(db, v) {
  if (v == null) return { lista: [] };
  if (!Array.isArray(v) || v.length > MAX_POR_MEME || v.some((x) => typeof x !== 'string' || !ID_PERSONALIDADE.test(x))) return { erro: `lista de até ${MAX_POR_MEME} personalidades ou programas` };
  const lista = [...new Set(v)];
  if (!lista.length) return { lista };
  const { rows } = await db.query('SELECT id FROM personalidades WHERE id = ANY($1)', [lista]);
  return rows.length === lista.length ? { lista } : { erro: 'personalidade ou programa que não existe mais' };
}

/** Deixa o meme exatamente nas páginas da lista: o que o título já faz sozinho não vira registro; o resto entra ou sai à mão. */
export async function gravarDoMeme(db, memeId, lista) {
  const { rows: [m] } = await db.query('SELECT titulo FROM memes WHERE id = $1', [memeId]);
  if (!m) return;
  const { rows: ps } = await db.query('SELECT id, termos, excluir FROM personalidades');
  await db.query('DELETE FROM personalidade_memes WHERE meme_id = $1', [memeId]);
  for (const p of ps) {
    const peloTitulo = posicaoDoNome(p, m.titulo) >= 0, quer = lista.includes(p.id);
    if (peloTitulo !== quer) await db.query('INSERT INTO personalidade_memes (personalidade_id, meme_id, incluir) VALUES ($1,$2,$3)', [p.id, memeId, quer]);
  }
}
/** Páginas em que o meme está (pelo título ou à mão), direto do banco. */
export async function doMeme(db, memeId) {
  const { rows: [m] } = await db.query('SELECT titulo FROM memes WHERE id = $1', [memeId]);
  if (!m) return [];
  const { rows } = await db.query(
    `SELECT p.id, p.termos, p.excluir, x.incluir FROM personalidades p
       LEFT JOIN personalidade_memes x ON x.personalidade_id = p.id AND x.meme_id = $1 ORDER BY lower(p.nome)`, [memeId]);
  return rows.filter((p) => p.incluir ?? posicaoDoNome(p, m.titulo) >= 0).map((p) => p.id);
}

/** Cria a personalidade com um id livre (o slug do nome). Nome repetido devolve a que já existe. */
export async function criarPersonalidade(db, d) {
  const { rows: [ja] } = await db.query('SELECT id, nome FROM personalidades WHERE lower(nome) = lower($1)', [d.nome]);
  if (ja) return { ...ja, existia: true };
  const base = slugDe(d.nome);
  let id = base;
  for (let i = 2; (await db.query('SELECT 1 FROM personalidades WHERE id = $1', [id])).rowCount; i++) id = `${base}-${i}`;
  const { rows: [p] } = await db.query(
    `INSERT INTO personalidades (id, nome, tipo, termos, excluir, descricao, foto, foto_credito_por, foto_credito_url, redes, foto_ajuste, faleceu_em)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING ${COLUNAS_PERSONALIDADE}`,
    [id, d.nome, d.tipo, d.termos?.length ? d.termos : [dobrar(d.nome)], d.excluir || [], d.descricao || null, d.foto || null, d.foto_credito_por || null, d.foto_credito_url || null, d.redes || '[]', d.foto_ajuste || null, d.faleceu_em || null]);
  return p;
}
