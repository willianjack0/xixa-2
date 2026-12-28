// nãotwitter: leitura do link, consulta ao serviço oficial do X (oEmbed, sem chave) e validação do que vai para o banco.
import { categoriaCanonica } from './categorias.js';
import { ID_MEME } from './acervo-validacao.js';
import { ID_PERSONALIDADE } from './personalidades.js';

const LINK = /^https?:\/\/(?:www\.|mobile\.|m\.)?(?:x|twitter)\.com\/(?:#!\/)?([A-Za-z0-9_]{1,15})\/status(?:es)?\/(\d{1,25})(?:[/?#].*)?$/i;
export const MAX_TEXTO = 4000, MAX_MEMES = 6, PRIMEIRO_DIA = '2006-03-21';
const MAX_CONTEXTO = 1500;
const USUARIO = /^[A-Za-z0-9_]{1,15}$/;

/** Link de um post do X/Twitter → { usuario, post_id, url } sem rastreio, ou null. */
export function lerLink(v) {
  const m = typeof v === 'string' && v.length <= 500 ? LINK.exec(v.trim()) : null;
  return m && m[1].toLowerCase() !== 'i' ? { usuario: m[1], post_id: m[2], url: `https://x.com/${m[1]}/status/${m[2]}` } : null;
}

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '\u2014', ndash: '\u2013', hellip: '…' };
const semEntidades = (s) => s.replace(/&(#x[0-9a-f]{1,6}|#\d{1,7}|[a-z]{2,8});/gi, (t, e) => {
  if (e[0] !== '#') return ENT[e.toLowerCase()] ?? t;
  const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
  return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : t;
});
const MESES = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const diaNoBrasil = (ms) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms));
/** Desde novembro de 2010 o número do post carrega a hora em que ele foi escrito: dá o dia certo no Brasil. Antes disso, null. */
export function diaDoPost(id) {
  const n = BigInt(id);
  return n > 10n ** 13n ? diaNoBrasil(Number((n >> 22n) + 1288834974657n)) : null;
}

/** Resposta do oEmbed → { nome, usuario, texto, data, tem_imagem } ou null se veio num formato que não conhecemos. */
export function lerOembed(d, post_id) {
  const html = d && typeof d.html === 'string' ? d.html : '';
  const p = /<p\b[^>]*>([\s\S]*?)<\/p>/i.exec(html), nome = semEntidades(String((d && d.author_name) || '')).trim().slice(0, 80);
  const usuario = (/^https?:\/\/(?:www\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})\/?$/i.exec(String((d && d.author_url) || '')) || [])[1];
  if (!p || !nome || !usuario) return null;
  const bruto = semEntidades(p[1].replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ''));
  const FOTO = /\s*(?:https?:\/\/)?pic\.(?:twitter|x)\.com\/\w+/gi;
  const texto = bruto.replace(FOTO, '').replace(/[ \t]+\n/g, '\n').trim().slice(0, MAX_TEXTO);
  let data = diaDoPost(post_id);
  if (!data) {
    const m = /<a\b[^>]*>\s*([A-Za-z]+) (\d{1,2}), (\d{4})\s*<\/a>\s*<\/blockquote>/i.exec(html), mes = m ? MESES.indexOf(m[1].toLowerCase()) : -1;
    if (mes >= 0) data = `${m[3]}-${String(mes + 1).padStart(2, '0')}-${m[2].padStart(2, '0')}`;
  }
  return { nome, usuario, texto, data, tem_imagem: bruto.search(FOTO) >= 0 };
}

let busca = (...a) => globalThis.fetch(...a);
/** Teste: troca o fetch (sem rede). */
export function usarBuscaTweet(f) { busca = f; cache.clear(); }
const cache = new Map(); // post_id -> { ate, r }

const CURTO = /\s*https:\/\/t\.co\/([A-Za-z0-9]{1,20})\s*$/;
const CABECALHOS = { accept: 'application/json', 'user-agent': 'naosalvo (+https://naosalvo.fishlab.com.br)' };
const pedirOembed = (link) => busca(`https://publish.twitter.com/oembed?omit_script=1&dnt=1&url=${encodeURIComponent(`https://twitter.com/${link.usuario}/status/${link.post_id}`)}`, { headers: CABECALHOS, signal: AbortSignal.timeout(7000) });
/** Tweet que comenta outro: o X só manda o link curto do outro no fim do texto. Descobre para onde ele aponta (sem seguir) e busca o tweet citado.
 *  Devolve o que muda nos dados: { texto, citado } ou { texto, citado_faltou: '@' } quando o X não libera o citado. Link de outra coisa: nada muda. */
async function acharCitado(d, link) {
  const m = CURTO.exec(d.texto); if (!m) return {};
  try {
    const r = await busca('https://t.co/' + m[1], { method: 'HEAD', redirect: 'manual', headers: { 'user-agent': CABECALHOS['user-agent'] }, signal: AbortSignal.timeout(5000) });
    const alvo = lerLink(r.headers && r.headers.get('location')); if (!alvo || alvo.post_id === link.post_id) return {};
    const texto = d.texto.slice(0, m.index).trim() || d.texto; let c = null;
    try { const x = await pedirOembed(alvo); c = x.ok ? lerOembed(await x.json(), alvo.post_id) : null; } catch { /* fica para a pessoa escrever */ }
    if (!c) return { texto, citado_faltou: alvo.usuario };
    const doCitado = c.texto.replace(CURTO, '').trim() || c.texto;
    return doCitado ? { texto, citado: { nome: c.nome, usuario: c.usuario, texto: doCitado } } : { texto, citado_faltou: c.usuario };
  } catch { return {}; }
}

/** Pergunta ao X. { achou: true, ...dados } | { achou: false, motivo: 'nao_existe' | 'fora_do_ar' }. Nunca lança. */
export async function consultarX(link) {
  const c = cache.get(link.post_id); if (c && c.ate > Date.now()) return c.r;
  let r = { achou: false, motivo: 'fora_do_ar' };
  try {
    const resp = await pedirOembed(link);
    if (resp.status === 404 || resp.status === 403) r = { achou: false, motivo: 'nao_existe' };
    else if (resp.ok) { const d = lerOembed(await resp.json(), link.post_id); if (d) r = { achou: true, ...d, ...await acharCitado(d, link) }; }
  } catch { /* sem rede, demorou ou veio outra coisa: preenche à mão */ }
  cache.set(link.post_id, { ate: Date.now() + (r.achou ? 3600e3 : r.motivo === 'nao_existe' ? 300e3 : 20e3), r });
  if (cache.size > 1000) cache.delete(cache.keys().next().value);
  return r;
}

const linha = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max + 1) : '');
export const dataValida = (v) => {
  const d = typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(v + 'T00:00:00Z') : null;
  return !!d && !Number.isNaN(+d) && d.toISOString().slice(0, 10) === v && v >= PRIMEIRO_DIA && +d <= Date.now() + 864e5;
};
// imagem mandada pelo formulário; a equipe também usa a do painel e as que vêm no próprio site (pasta tweets/)
const FORA_DO_TWEET = ['Tweets', 'Vídeos', 'Imagens', 'Fotos'];
const IMG_ENVIO = /^midias\/envio-[a-f0-9]{12}\.webp$/, IMG_EQUIPE = /^(?:midias|tweets)\/[A-Za-z0-9_-]{1,100}\.(?:webp|png|jpe?g)$/;
const lado = (n) => (Number.isInteger(n) && n > 0 && n <= 20000 ? n : null);

/**
 * Confere os campos de um tweet. `x` = resposta do X (consultarX): quando achou, nome, @, texto e data são os dele, não os digitados.
 * equipe: pode corrigir nome e texto (o nome de hoje pode não ser o da época; texto longo pode vir cortado).
 * Devolve { erros } ou { dados } prontos para gravar.
 */
export function validarTweet(b, { x = null, equipe = false } = {}) {
  const erros = {}, link = b.url == null || b.url === '' ? null : lerLink(b.url);
  const modo = b.modo === 'print' ? 'print' : 'link', veio = modo === 'link' && x && x.achou ? x : null;
  if (b.modo !== 'link' && b.modo !== 'print') erros.modo = 'link ou print';
  if ((modo === 'link' && !link) || (b.url && !link)) erros.url = 'link de um tweet, como x.com/perfil/status/123';
  const corrige = (k) => equipe && typeof b[k] === 'string' && b[k].trim() !== '';
  const nome = veio && !corrige('nome') ? veio.nome : linha(b.nome, 80);
  const usuario = veio ? veio.usuario : link ? link.usuario : linha(b.usuario, 20).replace(/^@/, '');
  const texto = veio && !corrige('texto') ? veio.texto : typeof b.texto === 'string' ? b.texto.replace(/\r\n?/g, '\n').trim() : '';
  const data = veio && veio.data ? veio.data : b.data;
  if (!nome || nome.length > 80) erros.nome = 'nome do perfil, até 80 letras';
  if (!USUARIO.test(usuario)) erros.usuario = 'o @ do perfil: letras, números e _ (até 15)';
  if (texto.length > MAX_TEXTO) erros.texto = `até ${MAX_TEXTO} letras`;
  if (!dataValida(data)) erros.data = 'dia em que o tweet foi escrito';
  if (b.precisao != null && !['dia', 'mes', 'ano'].includes(b.precisao)) erros.precisao = 'dia, mes ou ano';
  // tweet citado (o quadradinho dentro do tweet): o oEmbed não entrega, a pessoa escreve
  let citado = null; const q = b.citado;
  if (q != null && typeof q === 'object' && !Array.isArray(q) && [q.nome, q.usuario, q.texto].some((v) => typeof v === 'string' && v.trim())) {
    citado = { nome: linha(q.nome, 80), usuario: linha(q.usuario, 20).replace(/^@/, ''), texto: typeof q.texto === 'string' ? q.texto.replace(/\r\n?/g, '\n').trim() : '' };
    if (!citado.nome || citado.nome.length > 80 || !USUARIO.test(citado.usuario) || !citado.texto || citado.texto.length > MAX_TEXTO) erros.citado = 'preencha o nome, o @ e o texto do tweet citado';
  }
  // contexto: opcional, só para o tweet que precisa de explicação
  const contexto = typeof b.contexto === 'string' ? b.contexto.replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n').trim() : '';
  if (contexto.length > MAX_CONTEXTO) erros.contexto = `até ${MAX_CONTEXTO} letras`;
  const imagem = (k, rot) => { const v = b[k]; if (v == null || v === '') return null; if (typeof v === 'string' && (IMG_ENVIO.test(v) || (equipe && IMG_EQUIPE.test(v)))) return v; erros[k] = `mande ${rot} de novo`; return null; };
  // a foto que o site já tem deste @ (pasta tweets/) volta no envio de qualquer pessoa
  const doSite = typeof b.foto === 'string' && /^tweets\/foto-([a-z0-9_-]+)\.webp$/.exec(b.foto), dele = doSite && doSite[1].replace(/-/g, '_') === String(usuario).toLowerCase();
  const foto = dele ? b.foto : imagem('foto', 'a foto'), img = imagem('imagem', 'a imagem'), print = modo === 'print' ? imagem('print', 'o print') : null;
  if (modo === 'print' && !print && !equipe && !erros.print) erros.print = 'coloque o print do tweet';
  if (!texto && !img && !erros.texto) erros.texto = 'escreva o texto do tweet';
  const pessoa = b.personalidade_id == null || b.personalidade_id === '' ? null : String(b.personalidade_id);
  if (pessoa && !ID_PERSONALIDADE.test(pessoa)) erros.personalidade_id = 'página da Memepédia inválida';
  const memes = b.memes == null ? [] : Array.isArray(b.memes) ? [...new Set(b.memes)] : null;
  if (!memes || memes.length > MAX_MEMES || memes.some((m) => typeof m !== 'string' || !ID_MEME.test(m))) erros.memes = `até ${MAX_MEMES} memes do acervo`;
  // meme que já estava no acervo como print deste tweet (só a equipe diz qual é): precisa ser um dos ligados
  const lugar = equipe && b.lugar_de != null && b.lugar_de !== '' ? String(b.lugar_de) : null;
  if (lugar && !(memes || []).includes(lugar)) erros.lugar_de = 'escolha um dos memes ligados';
  // "Tweets" é de todo tweet, e "Vídeos"/"Imagens" são só formato: não se gravam
  const cats = b.categorias == null ? [] : Array.isArray(b.categorias) && b.categorias.length <= 12 && b.categorias.every((c) => typeof c === 'string' && c.length <= 40) ? [...new Set(b.categorias.map((c) => categoriaCanonica(c)))].filter((c) => c && !FORA_DO_TWEET.includes(c)) : null;
  if (!cats || cats.length > 6) erros.categorias = 'até 6 categorias';
  if (Object.keys(erros).length) return { erros };
  return { dados: { post_id: link ? link.post_id : null, url: link ? `https://x.com/${usuario}/status/${link.post_id}` : null, modo, usuario, nome, texto, data, apagado: b.apagado === true, adulto: b.adulto === true, precisao: veio ? 'dia' : b.precisao || 'dia', nao_oficial: b.nao_oficial === true, tem_imagem: veio ? veio.tem_imagem : b.tem_imagem === true, citado, contexto: contexto || null, so_print: !!print && b.so_print === true,
    conferido: !!veio, foto, imagem: img, imagem_largura: img ? lado(b.imagem_largura) : null, imagem_altura: img ? lado(b.imagem_altura) : null, print, personalidade_id: pessoa, memes, categorias: cats, lugar_de: lugar } };
}

/** A pessoa e os memes escolhidos existem? Devolve { campo: mensagem } (vazio = tudo certo). */
export async function conferirLigacoes(cli, d) {
  const erros = {};
  if (d.personalidade_id && !(await cli.query('SELECT 1 FROM personalidades WHERE id = $1', [d.personalidade_id])).rowCount) erros.personalidade_id = 'essa página não existe mais na Memepédia';
  if (d.memes.length && (await cli.query("SELECT 1 FROM memes WHERE id = ANY($1) AND status = 'publicado'", [d.memes])).rowCount !== d.memes.length) erros.memes = 'um dos memes não está no acervo';
  if ((d.categorias || []).length && (await cli.query('SELECT 1 FROM categorias WHERE nome = ANY($1)', [d.categorias])).rowCount !== d.categorias.length) erros.categorias = 'uma das categorias não existe mais';
  return erros;
}

export const COLUNAS_TWEET = ['post_id', 'url', 'modo', 'usuario', 'nome', 'texto', 'data', 'citado', 'contexto', 'precisao', 'apagado', 'adulto', 'nao_oficial', 'tem_imagem', 'so_print', 'conferido', 'foto', 'imagem', 'imagem_largura', 'imagem_altura', 'print', 'personalidade_id', 'memes', 'categorias', 'lugar_de'];
/** Grava um tweet novo e devolve o id. Link repetido: erro 23505 do banco. */
export async function criarTweet(cli, d, usuarioId = null) {
  const v = COLUNAS_TWEET.map((c) => (c === 'citado' && d[c] ? JSON.stringify(d[c]) : d[c] ?? (c === 'categorias' ? [] : null)));
  const { rows: [t] } = await cli.query(`INSERT INTO tweets (${COLUNAS_TWEET.join(', ')}, enviado_por) VALUES (${v.map((_, i) => '$' + (i + 1)).join(', ')}, $${v.length + 1}) RETURNING id`, [...v, usuarioId]);
  return Number(t.id);
}

/** O que já sabemos deste @: a última foto e a página da Memepédia. */
export async function perfilConhecido(pool, usuario) {
  const { rows: [p] } = await pool.query(
    `SELECT (SELECT foto FROM tweets WHERE lower(usuario) = lower($1) AND foto IS NOT NULL ORDER BY id DESC LIMIT 1) AS foto,
            (SELECT personalidade_id FROM tweets WHERE lower(usuario) = lower($1) AND personalidade_id IS NOT NULL ORDER BY id DESC LIMIT 1) AS personalidade_id`, [usuario]);
  return p;
}
export const tituloDoTweet = (d) => `Tweet de @${d.usuario}${d.texto ? ': ' + d.texto.replace(/\s+/g, ' ') : ''}`.slice(0, 160);
