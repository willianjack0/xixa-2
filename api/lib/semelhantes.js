// Semelhantes de um envio: para a moderação achar duplicados (o mesmo meme de novo) e memes parecidos que são outro meme.
// Compara com o acervo (menos os removidos) e com os outros envios abertos, e devolve os mais parecidos com uma porcentagem.
//
//  Sinais de "mesmo meme" (piso da porcentagem):
//   - mesmo vídeo do YouTube, começando no mesmo trecho (até 30 s de diferença) .... 100
//   - mesmo vídeo do YouTube, trecho distante (mais de 60 s: compilação, outro meme) . 80
//   - mesmo vídeo do YouTube, trecho entre 30 e 60 s ................................. 90
//   - mesmo link (fora do YouTube, normalizado) ..................................... 100
//   - título igual (ou com as mesmas palavras) e mesmo ano ........................... 90
//   - mesmo bordão (frase entre aspas na descrição de um, no título ou nas aspas do outro) 70
//  Semelhança (média ponderada só dos sinais que existem dos dois lados):
//   - título 45% · descrição 15% · ano e categoria 10% (a imagem, 30%, entra na fase 2)
//  Faixas: 90+ provável duplicado · 60–89 parecido · 35–59 baixo · abaixo de 35 não aparece.
import { normalizarUrl, youtubeId } from './envios.js';

export const FAIXAS = { duplicado: 90, parecido: 60, minimo: 35 };
const PESOS = { titulo: 0.45, descricao: 0.15, anoCategoria: 0.10 };
const PARADAS = new Set(['meme', 'memes', 'video', 'videos', 'viral', 'o', 'a', 'os', 'as', 'de', 'da', 'do', 'das', 'dos', 'e', 'que', 'um',
  'uma', 'no', 'na', 'nos', 'nas', 'em', 'com', 'por', 'para', 'pra', 'pro', 'se', 'ao', 'aos', 'foi', 'eh', 'esse', 'essa', 'isso', 'the', 'of']);

export function normalizar(t) {
  return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}
export function palavras(t, min = 2) {
  const s = new Set();
  for (const p of normalizar(t).split(' ')) if (p.length >= min && !PARADAS.has(p)) s.add(p);
  return s;
}
/** Trigramas por palavra, como o pg_trgm ("  ab", " ab ", "ab  "…), para pegar erro de digitação e plural. */
function trigramas(ps) {
  const s = new Set();
  for (const p of ps) { const w = `  ${p} `; for (let i = 0; i + 3 <= w.length; i++) s.add(w.slice(i, i + 3)); }
  return s;
}
const inter = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n++; return n; };
const jaccard = (a, b) => (a.size && b.size ? inter(a, b) / (a.size + b.size - inter(a, b)) : 0);
const dice = (a, b) => (a.size && b.size ? (2 * inter(a, b)) / (a.size + b.size) : 0);

/** Bordões do meme: o que a descrição põe entre aspas ("Doação é o caralho" é um meme…). Só valem com 2+ palavras que
 *  contam e 10+ letras, para "Não sei" ou "Porra" não casarem com tudo. Trechos do título sozinhos não entram: o
 *  começo do título costuma ser o nome da pessoa ou do programa ("Pânico na TV: …"), que se repete em memes diferentes. */
function bordoes(x) {
  const s = new Map(); // normalizado → como está escrito (para mostrar no motivo)
  for (const m of String(x.descricao || '').matchAll(/["“«]([^"“”«»]{6,90})["”»]/g)) {
    const n = normalizar(m[1]); if (n.length >= 10 && palavras(n).size >= 2 && !s.has(n)) s.set(n, m[1].trim().replace(/[.,;:!?]+$/, ''));
  }
  return s;
}
const contemFrase = (texto, f) => !!texto && (' ' + texto + ' ').includes(' ' + f + ' ');
/** Um bordão de um lado que aparece no outro (nos bordões dele ou no título), ou null. `vale(f)` descarta os que
 *  são nome de pessoa ou programa (ver maisParecidos). */
function bordaoComum(a, b, vale) {
  for (const [f, txt] of a._fr) if ((b._fr.has(f) || contemFrase(b._tnorm, f)) && vale(f)) return txt;
  for (const [f, txt] of b._fr) if (contemFrase(a._tnorm, f) && vale(f)) return txt;
  return null;
}
/** Bordão que está no título de 3+ candidatos é nome ("Pânico na TV", "Silvio Santos"), não a frase de um meme. */
const VEZES_NOME = 3;
const cacheNomes = new WeakMap();
function filtroDeNomes(candidatos) {
  let memo = cacheNomes.get(candidatos);
  if (!memo) { memo = new Map(); cacheNomes.set(candidatos, memo); }
  return (f) => {
    if (!memo.has(f)) { let n = 0; for (const c of candidatos) if (contemFrase(c._tnorm, f) && ++n >= VEZES_NOME) break; memo.set(f, n < VEZES_NOME); }
    return memo.get(f);
  };
}

/** Prepara um meme ou envio para comparar (normaliza uma vez só). */
export function preparar(x) {
  const pt = palavras(x.titulo);
  const pd = palavras(x.descricao, 4);
  const yt = x.youtube_id || youtubeId(x.url || x.video_url || '') || null;
  const link = x.url || x.video_url || null;
  const chave = !yt && link ? normalizarUrl(link) : null;
  return {
    ...x, _pt: pt, _tri: trigramas(pt), _pd: pd, _yt: yt, _link: chave, _inicio: Number(x.inicio) || 0, _tnorm: normalizar(x.titulo), _fr: bordoes(x),
    _cats: new Set([x.categoria, ...(x.categorias || [])].filter(Boolean).map((c) => normalizar(c)))
  };
}

export function similaridadeTitulo(a, b) {
  if (!a._pt.size || !b._pt.size) return a._tnorm && a._tnorm === b._tnorm ? 1 : 0;
  if (a._tnorm === b._tnorm) return 1;
  let s = Math.max(dice(a._tri, b._tri), jaccard(a._pt, b._pt));
  // um título dentro do outro ("Para nossa alegria" × "Para nossa alegria versão completa"); com 3+ palavras, para
  // "Não sei" não casar com qualquer frase que tenha "não sei"
  const [menor, maior] = a._pt.size <= b._pt.size ? [a._pt, b._pt] : [b._pt, a._pt];
  if (menor.size >= 3 && inter(menor, maior) === menor.size) s = Math.max(s, 0.9);
  // números diferentes no título ("... (2020)" × "... (2021)", "parte 1" × "parte 2") indicam outro meme da série
  const na = [...a._pt].filter((p) => /^\d+$/.test(p)), nb = [...b._pt].filter((p) => /^\d+$/.test(p));
  if (na.length && nb.length && !na.some((n) => nb.includes(n))) s = Math.min(s, 0.6);
  return s;
}

/** Compara o envio `e` com o candidato `c` (os dois já preparados). Devolve { pct, nivel, motivos }. */
export function pontuar(e, c, { bordaoVale = () => true } = {}) {
  const motivos = [];
  let piso = 0;
  if (e._yt && c._yt && e._yt === c._yt) {
    const dif = Math.abs(e._inicio - c._inicio);
    if (dif <= 30) { piso = 100; motivos.push('mesmo vídeo do YouTube'); }
    else if (dif <= 60) { piso = 90; motivos.push('mesmo vídeo do YouTube, começo próximo'); }
    else { piso = 80; motivos.push('mesmo vídeo do YouTube, trecho diferente'); }
  } else if (e._link && c._link && e._link === c._link) { piso = 100; motivos.push('mesmo link'); }
  if (piso < 70) { const f = bordaoComum(e, c, bordaoVale); if (f) { piso = 70; motivos.push(`mesmo bordão: "${f}"`); } }

  let soma = 0, pesos = 0;
  const st = similaridadeTitulo(e, c);
  soma += st * PESOS.titulo; pesos += PESOS.titulo;
  if (st >= 0.999) motivos.push(e._tnorm === c._tnorm ? 'título igual' : 'título com as mesmas palavras');
  // a descrição escrita de outro jeito não pode tirar da faixa de duplicado um título igual no mesmo ano
  if (st >= 0.999 && e.ano && e.ano === c.ano) piso = Math.max(piso, FAIXAS.duplicado);
  else if (st >= 0.5) motivos.push(`título ${Math.round(st * 100)}% parecido`);
  if (e._pd.size >= 3 && c._pd.size >= 3) {
    const sd = jaccard(e._pd, c._pd);
    soma += sd * PESOS.descricao; pesos += PESOS.descricao;
    if (sd >= 0.35) motivos.push('descrição parecida');
  }
  const temAno = e.ano && c.ano, temCat = e._cats.size && c._cats.size;
  if (temAno || temCat) {
    const sa = temAno ? (e.ano === c.ano ? 1 : Math.abs(e.ano - c.ano) === 1 ? 0.5 : 0) : null;
    const sc = temCat ? (inter(e._cats, c._cats) ? 1 : 0) : null;
    const v = sa != null && sc != null ? sa * 0.6 + sc * 0.4 : (sa != null ? sa : sc);
    soma += v * PESOS.anoCategoria; pesos += PESOS.anoCategoria;
    if (sa === 1) motivos.push('mesmo ano');
    if (sc === 1) motivos.push('mesma categoria');
  }
  const pct = Math.max(piso, Math.round((soma / pesos) * 100));
  return { pct, nivel: pct >= FAIXAS.duplicado ? 'duplicado' : pct >= FAIXAS.parecido ? 'parecido' : 'baixo', motivos };
}

/** Os `limite` candidatos mais parecidos com o envio (pct >= minimo), do maior para o menor. */
export function maisParecidos(envio, candidatos, { limite = 4, minimo = FAIXAS.minimo } = {}) {
  const e = envio._pt ? envio : preparar(envio);
  const out = [];
  const bordaoVale = filtroDeNomes(candidatos);
  for (const c of candidatos) {
    if (c.tipo_alvo === 'envio' && Number(c.id) === Number(e.id)) continue;
    const r = pontuar(e, c, { bordaoVale });
    if (r.pct >= minimo) out.push({ tipo: c.tipo_alvo, id: c.tipo_alvo === 'envio' ? Number(c.id) : c.id, titulo: c.titulo, ano: c.ano || null,
      imagem: c.imagem || null, youtube_id: c._yt || null, status: c.status || null, ...r });
  }
  out.sort((a, b) => b.pct - a.pct || String(a.titulo).localeCompare(String(b.titulo)));
  return out.slice(0, limite);
}

// acervo preparado em memória: 784 memes hoje; refeito a cada minuto (aprovar um envio aparece na próxima leitura)
let cache = { em: 0, itens: null, pool: null };
export async function candidatosDoAcervo(pool, { ttlMs = 60_000 } = {}) {
  if (cache.itens && cache.pool === pool && Date.now() - cache.em < ttlMs) return cache.itens;
  const { rows } = await pool.query(
    `SELECT m.id, m.titulo, m.ano, m.categoria, m.descricao, m.youtube_id, m.inicio, m.video_url, m.status,
            (SELECT d.caminho FROM midias d WHERE d.meme_id = m.id AND d.tipo = 'imagem' ORDER BY d.ordem, d.id LIMIT 1) AS imagem
       FROM memes m WHERE m.status <> 'removido'`);
  cache = { em: Date.now(), pool, itens: rows.map((r) => ({ ...preparar(r), tipo_alvo: 'meme' })) };
  return cache.itens;
}
export function limparCacheSemelhantes() { cache = { em: 0, itens: null, pool: null }; }

/** Envios abertos preparados (para achar o mesmo meme mandado por duas pessoas). */
export async function candidatosDaFila(pool) {
  const { rows } = await pool.query(
    `SELECT id, titulo, ano, categoria, categorias, descricao, url, inicio, imagem, status FROM envios WHERE status = 'aberto' AND versao_de IS NULL AND tipo <> 'tweet' ORDER BY id DESC LIMIT 1000`);
  return rows.map((r) => ({ ...preparar(r), tipo_alvo: 'envio' }));
}
