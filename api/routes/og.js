// Pré-visualização de link POR MEME (Open Graph / Twitter Card).
// O site é estático e os robôs (WhatsApp, Discord, Facebook, X...) não rodam JS, então o link compartilhado de um meme
// chegam a esta rota (o nginx manda os robôs de /meme/<id> para cá): ela devolve um HTML curto só com as metatags do meme
// e manda o navegador para a página do meme (/meme/<id>).
//   GET /api/og/meme/:id   (o Traefik já encaminha /api/* para a API; nada muda no nginx)
//   GET /api/og/memepedia/:id   verbete da Memepédia: o link curto /memepedia/<id> (o "#id" nunca chega ao servidor,
//   então memepedia.html#id não tem prévia própria) manda os robôs para cá e as pessoas para memepedia.html#id.
//   GET /api/og/memepedia/:id/imagem.jpg   a imagem do verbete dentro da moldura da Memepédia (lib/moldura-og.js), para o og:image
// Só meme 'publicado' (oculto/removido/inexistente = 404 sem dizer qual). Todo texto do banco passa por escape.
import { carregarPersonalidades } from '../lib/personalidades.js';
import { VOTE_ID } from './votos.js';
import { acharPorApelido } from '../perfil/publico.js';
import { patenteDoUsuario } from '../lib/patente.js';
import { baixarImagem } from '../lib/baixar-imagem.js';
import { criarPrevias, versaoDaPrevia, LARGURA, ALTURA } from '../lib/moldura-og.js';
import { criarLimitador, cabecalhos429 } from '../lib/limite-taxa.js';

const ORIGEM_PADRAO = 'https://naosalvo.fishlab.com.br';
const CABECALHOS = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'public, max-age=300',
  'X-Content-Type-Options': 'nosniff',
  'Content-Security-Policy': "default-src 'none'; img-src 'none'; style-src 'none'",
  'Referrer-Policy': 'no-referrer'
};

export const esc = (v) => String(v ?? '').replace(/[&<>"'`]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' }[c]));
const resumo = (t, max) => {
  const s = String(t ?? '').replace(/\s+/g, ' ').trim();
  return s.length <= max ? s : s.slice(0, max - 1).replace(/\s+\S*$/, '') + '…';
};
const caminhoUrl = (c) => String(c).split('/').map(encodeURIComponent).join('/');
const ID_YT = /^[A-Za-z0-9_-]{6,20}$/;
// texto da Memepédia vem com marcação simples (**negrito**, *itálico*, [texto](link), "- " lista): na prévia vai limpo
export const textoPuro = (t) => String(t ?? '')
  .replace(/\[([^\]\n]{1,200})\]\((https?:\/\/[^\s)]{1,500})\)/g, '$1')
  .replace(/\*\*([^*\n]+)\*\*/g, '$1').replace(/(^|[^*\w])\*([^*\n]+)\*(?![\w*])/g, '$1$2').replace(/(^|[^\w])_([^_\n]+)_(?!\w)/g, '$1$2')
  .replace(/^\s*[-*•]\s+/gm, '');

/**
 * Imagem da prévia: a 1ª imagem do meme, senão a miniatura do YouTube, senão `reserva`.
 * Meme com selo de cuidado (conteúdo sensível, que o site mostra borrado) nunca leva a própria imagem para a prévia.
 */
function imagemDaPrevia(meme, origem, reserva) {
  if (meme.cuidado_tipo) return { url: reserva.url, largura: reserva.largura, altura: reserva.altura };
  if (meme.imagem) return { url: `${origem}/${caminhoUrl(meme.imagem)}`, largura: meme.largura, altura: meme.altura };
  if (meme.youtube_id && ID_YT.test(meme.youtube_id)) return { url: `https://i.ytimg.com/vi/${meme.youtube_id}/hqdefault.jpg`, largura: 480, altura: 360 };
  return { url: reserva.url, largura: reserva.largura, altura: reserva.altura };
}

// arte pronta para verbete sem imagem ou com selo de cuidado
const verbeteSemImagem = (origem) => `${origem}/og/memepedia-verbete.jpg`;
/** Endereço da imagem de um verbete (meme ou página de personalidade/programa), ou null quando não tem ou não pode aparecer. */
const fonteDoMeme = (meme, origem) => imagemDaPrevia(meme, origem, { url: null }).url;
const fonteDaPagina = (p, origem) => (p.foto ? `${origem}/${caminhoUrl(p.foto)}` : null);
/** og:image do verbete: a imagem na moldura; sem imagem, a arte pronta. Sempre 1200x630. */
const imagemDoVerbete = (id, fonte, origem) => ({
  url: fonte ? `${origem}/api/og/memepedia/${encodeURIComponent(id)}/imagem.jpg?v=${versaoDaPrevia(fonte)}` : verbeteSemImagem(origem),
  largura: LARGURA, altura: ALTURA
});

/** HTML curto só com as metatags (tudo escapado aqui) e o redirecionamento de quem abre no navegador. */
function htmlDePrevia({ titulo, descricao, img, alvo, pagina, tipo = 'article' }) {
  const [t, d, i, a, p] = [titulo, descricao, img.url, alvo, pagina].map(esc);
  const dim = Number.isInteger(img.largura) && Number.isInteger(img.altura) && img.largura > 0 && img.altura > 0
    ? `\n<meta property="og:image:width" content="${img.largura}">\n<meta property="og:image:height" content="${img.altura}">` : '';
  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<title>${t}</title>
<meta name="description" content="${d}">
<link rel="canonical" href="${a}">
<meta property="og:locale" content="pt_BR">
<meta property="og:type" content="${esc(tipo)}">
<meta property="og:site_name" content="NÃO SALVO">
<meta property="og:title" content="${t}">
<meta property="og:description" content="${d}">
<meta property="og:url" content="${p}">
<meta property="og:image" content="${i}">${dim}
<meta property="og:image:alt" content="${t}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${t}">
<meta name="twitter:description" content="${d}">
<meta name="twitter:image" content="${i}">
<meta http-equiv="refresh" content="0;url=${a}">
</head><body><p><a href="${a}">${t}</a></p></body></html>
`;
}

/** HTML da prévia de um meme (já escapado). `meme` = linha do banco; `origem` = https://dominio sem barra final. */
export function htmlDoMeme(meme, origem) {
  const id = meme.id;
  return htmlDePrevia({
    titulo: `${resumo(meme.titulo, 90)}${meme.ano ? ` (${meme.ano})` : ''} — NÃO SALVO`,
    descricao: resumo(meme.descricao, 200) || 'Um meme do museu da internet brasileira. Veja no NÃO SALVO.',
    img: imagemDaPrevia(meme, origem, { url: `${origem}/avatar-ns.png` }),
    alvo: `${origem}/meme/${encodeURIComponent(id)}`,
    pagina: `${origem}/api/og/meme/${encodeURIComponent(id)}`
  });
}

/**
 * HTML da prévia de um verbete da Memepédia. `meme.verbete` = 1º texto aprovado do verbete (origem, por que viralizou...);
 * sem texto, usa a descrição do meme. O link oficial é /memepedia/<id>; quem abre vai para memepedia.html#<id>.
 */
export function htmlDoVerbete(meme, origem) {
  const id = encodeURIComponent(meme.id);
  return htmlDePrevia({
    titulo: `${resumo(meme.titulo, 90)}${meme.ano ? ` (${meme.ano})` : ''} — Memepédia · NÃO SALVO`,
    descricao: resumo(textoPuro(meme.verbete), 200) || resumo(meme.descricao, 200)
      || `${resumo(meme.titulo, 90)}${meme.ano ? `, meme de ${meme.ano}` : ''}: de onde veio, por que viralizou e por onde anda. Verbete da Memepédia do NÃO SALVO.`,
    img: imagemDoVerbete(meme.id, fonteDoMeme(meme, origem), origem),
    alvo: `${origem}/memepedia.html#${id}`,
    pagina: `${origem}/memepedia/${id}`
  });
}

/** Prévia da página de uma personalidade ou programa (link /memepedia/<id>): foto ou logo, o texto da página e quantos memes tem. */
export function htmlDaPersonalidade(p, texto, origem) {
  const n = p.memes.length;
  return htmlDePrevia({
    titulo: `${resumo(p.nome, 90)} — Memepédia · NÃO SALVO`,
    descricao: resumo(textoPuro(texto), 200) || resumo(p.descricao, 200) || `${n ? `${n} meme${n === 1 ? '' : 's'}` : 'Os memes'} de ${p.nome} em uma página só, na Memepédia do NÃO SALVO.`,
    img: imagemDoVerbete(p.id, fonteDaPagina(p, origem), origem),
    alvo: `${origem}/memepedia.html#${encodeURIComponent(p.id)}`,
    pagina: `${origem}/memepedia/${encodeURIComponent(p.id)}`
  });
}

// a categoria LGBTQIAPN+ tem link próprio (/lgbt): quem abre entra na ala (o site só com os memes dela, com o visual da bandeira)
export const ALA_CATEGORIA = 'LGBTQIAPN+';
/** HTML da prévia da ala LGBTQIAPN+. `n` = memes publicados da categoria (sem selo de cuidado, como no site). */
export function htmlDaAla(n, origem) {
  const qtd = Number.isInteger(n) && n > 0 ? `${n} meme${n === 1 ? '' : 's'} da` : 'Os memes da';
  return htmlDePrevia({
    titulo: 'LGBTQIAPN+ — NÃO SALVO',
    descricao: `${qtd} cultura LGBTQIAPN+ na internet brasileira: as divas, os bordões e os virais que fizeram história. Uma ala do museu com o visual da bandeira.`,
    img: { url: `${origem}/og/lgbt.jpg`, largura: 1200, altura: 630 },
    alvo: `${origem}/index.html?ala=lgbt`,
    pagina: `${origem}/lgbt`,
    tipo: 'website'
  });
}

/** Prévia do nãotwitter: a página toda (t = null) ou um tweet. O +18 não mostra o texto nem a imagem. */
export function htmlDoTweet(t, origem) {
  const [, m, d] = t ? t.data.split('-') : [], dia = t && `${d}/${m}/${t.data.slice(0, 4)}`;
  return htmlDePrevia({
    titulo: t ? `${resumo(t.nome, 60)} (@${t.usuario}) no nãotwitter · NÃO SALVO` : 'nãotwitter: os tweets que marcaram a internet · NÃO SALVO',
    descricao: !t ? 'Os tweets que todo mundo repete até hoje, com o visual do Twitter da época.' : t.adulto ? `Tweet de ${dia} com conteúdo +18. Abra para escolher se quer ver.` : resumo(t.texto, 200) || `Tweet de ${dia}, guardado no museu da internet brasileira.`,
    img: t && t.imagem && !t.adulto ? { url: `${origem}/${t.imagem}`, largura: t.imagem_largura, altura: t.imagem_altura } : { url: `${origem}/og/padrao.jpg`, largura: 1200, altura: 630 },
    alvo: origem + (t ? `/tweet/${t.id}` : '/tweets'), pagina: origem + (t ? `/tweet/${t.id}` : '/tweets'), tipo: t ? 'article' : 'website'
  });
}

export function htmlDoPerfil(p, origem) {
  const titulo = `${p.apelido} no NÃO SALVO`;
  const partes = [p.patente && `Patente ${p.patente}`, `${p.figurinhas} de ${p.total} figurinhas`, `${p.conquistas} conquista${p.conquistas === 1 ? '' : 's'}`, p.meme && `meme favorito: ${resumo(p.meme, 60)}`].filter(Boolean);
  const descricao = resumo(partes.join(' · ') + '. Veja o perfil de colecionador no museu da internet brasileira.', 200);
  const img = `${origem}/og/perfil.jpg`;
  const alvo = `${origem}/perfil.html?u=${encodeURIComponent(p.apelido)}`;
  const pagina = `${origem}/api/og/perfil/${encodeURIComponent(p.apelido)}`;
  const [t, d, i, a, pg] = [titulo, descricao, img, alvo, pagina].map(esc);
  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<title>${t}</title>
<meta name="description" content="${d}">
<link rel="canonical" href="${a}">
<meta property="og:locale" content="pt_BR">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="NÃO SALVO">
<meta property="og:title" content="${t}">
<meta property="og:description" content="${d}">
<meta property="og:url" content="${pg}">
<meta property="og:image" content="${i}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${t}">
<meta name="twitter:description" content="${d}">
<meta name="twitter:image" content="${i}">
<meta name="theme-color" content="#0a6a9a">
<meta http-equiv="refresh" content="0;url=${a}">
</head><body><p><a href="${a}">${t}</a></p></body></html>
`;
}

// páginas fixas que valem ir para o mapa do site (as fechadas ou de uso interno ficam de fora)
const PAGINAS_MAPA = ['/', '/lgbt', '/tweets', '/linha-do-tempo.html', '/memepedia.html', '/album.html', '/sobre.html', '/privacidade.html', '/termos.html', '/desenvolvedores.html'];

/** Mapa do site (sitemap.xml): páginas fixas + a página de cada meme publicado. */
export function xmlDoMapa(memes, origem, tweets = []) {
  const url = (loc, mod, pri) => `<url><loc>${esc(origem + loc)}</loc>${mod ? `<lastmod>${new Date(mod).toISOString().slice(0, 10)}</lastmod>` : ''}${pri ? `<priority>${pri}</priority>` : ''}</url>`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGINAS_MAPA.map((p) => url(p, null, p === '/' ? '1.0' : '0.7')).join('\n')}
${memes.map((m) => url(`/meme/${encodeURIComponent(m.id)}`, m.publicado_em, '0.6')).join('\n')}
${tweets.map((t) => url(`/tweet/${t.id}`, null, '0.5')).join('\n')}
</urlset>
`;
}

// o que a prévia precisa do meme: texto, vídeo, selo de cuidado e a 1ª imagem com as medidas
const COLUNAS_PREVIA = 'm.id, m.titulo, m.ano, m.descricao, m.youtube_id, m.cuidado_tipo, img.caminho AS imagem, img.largura, img.altura';
const IMAGEM_PREVIA = `LEFT JOIN LATERAL (SELECT d.caminho, d.largura, d.altura FROM midias d
    WHERE d.meme_id = m.id AND d.tipo = 'imagem' ORDER BY d.ordem, d.id LIMIT 1) img ON true`;

/** Página de personalidade ou programa do endereço, ou a do meme cujo verbete foi para uma delas. undefined = verbete próprio do meme. */
async function paginaDoEndereco(pool, id) {
  const { itens, verbetes } = await carregarPersonalidades(pool);
  return itens.find((p) => p.id === (itens.some((x) => x.id === id) ? id : verbetes[id]));
}

export default function registrar(r) {
  const previas = criarPrevias({ baixar: (url) => baixarImagem(url) });
  const montagens = criarLimitador({ porMinuto: 60 }); // por IP, só para imagem que ainda não está pronta
  r.get('/api/sitemap.xml', async ({ res, pool, auth }) => {
    const { rows } = await pool.query(`SELECT id, publicado_em FROM memes WHERE status = 'publicado' ORDER BY publicado_em DESC NULLS LAST, id LIMIT 45000`);
    const origem = (auth?.origemSite || ORIGEM_PADRAO).replace(/\/+$/, '');
    res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff' });
    const { rows: tweets } = await pool.query("SELECT id::int AS id FROM tweets WHERE status = 'publicado' AND NOT adulto ORDER BY id LIMIT 4000");
    res.end(xmlDoMapa(rows, origem, tweets));
  });

  // prévia do perfil (o "Copiar link" do perfil usa este endereço: no Discord/WhatsApp aparece o resumo de quem é)
  r.get(/^\/api\/og\/perfil\/([^/]+)$/, async ({ res, pool, params, auth }) => {
    let u;
    try { u = await acharPorApelido(pool, decodeURIComponent(params[0])); } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=60', 'X-Content-Type-Options': 'nosniff' });
      return res.end('perfil não encontrado');
    }
    const [pat, { rows: [n] }] = await Promise.all([
      patenteDoUsuario(pool, u.id).catch(() => ({})),
      pool.query(`SELECT (SELECT count(*)::int FROM inventario_cartas WHERE usuario_id = $1 AND quantidade > 0) AS figurinhas,
                         (SELECT count(*)::int FROM cartas) AS total,
                         (SELECT count(*)::int FROM conquistas_usuario WHERE usuario_id = $1) AS conquistas,
                         (SELECT titulo FROM memes WHERE id = $2 AND status = 'publicado') AS meme`, [u.id, u.meme_favorito || null])
    ]);
    const origem = (auth?.origemSite || ORIGEM_PADRAO).replace(/\/+$/, '');
    res.writeHead(200, CABECALHOS);
    res.end(htmlDoPerfil({ apelido: u.apelido, patente: pat.atual && pat.atual.nome, ...n }, origem));
  });

  // prévia do link próprio da categoria LGBTQIAPN+ (/lgbt): os robôs vêm para cá, as pessoas vão para a ala
  r.get(/^\/api\/og\/ala\/lgbt\/?$/, async ({ res, pool, auth }) => {
    const { rows: [c] } = await pool.query(
      `SELECT count(*)::int AS n FROM memes m WHERE m.status = 'publicado' AND m.cuidado_tipo IS NULL
         AND (m.categoria = $1 OR EXISTS (SELECT 1 FROM meme_categorias mc WHERE mc.meme_id = m.id AND mc.categoria = $1))`, [ALA_CATEGORIA]);
    const origem = (auth?.origemSite || ORIGEM_PADRAO).replace(/\/+$/, '');
    res.writeHead(200, CABECALHOS);
    res.end(htmlDaAla(c.n, origem));
  });

  r.get(/^\/api\/og\/tweets?(?:\/(\d{1,15}))?\/?$/, async ({ res, pool, params, auth }) => {
    let t = null;
    if (params[0]) {
      ({ rows: [t] } = await pool.query(`SELECT t.id::int AS id, t.nome, t.usuario, t.texto, to_char(t.data, 'YYYY-MM-DD') AS data, t.imagem, t.imagem_largura, t.imagem_altura,
          (t.adulto OR EXISTS (SELECT 1 FROM memes m WHERE m.id = ANY(t.memes) AND m.cuidado_tipo = 'adulto')) AS adulto FROM tweets t WHERE t.id = $1 AND t.status = 'publicado'`, [params[0]]));
      if (!t) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=60', 'X-Content-Type-Options': 'nosniff' }); return res.end('tweet não encontrado'); }
    }
    res.writeHead(200, CABECALHOS);
    res.end(htmlDoTweet(t, (auth?.origemSite || ORIGEM_PADRAO).replace(/\/+$/, '')));
  });

  r.get(/^\/api\/og\/meme\/([^/]+)$/, async ({ res, pool, params, auth }) => {
    const naoAchou = () => { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=60', 'X-Content-Type-Options': 'nosniff' }); res.end('meme não encontrado'); };
    const id = params[0];
    if (!VOTE_ID.test(id)) return naoAchou();
    const { rows } = await pool.query(
      `SELECT ${COLUNAS_PREVIA} FROM memes m ${IMAGEM_PREVIA} WHERE m.id = $1 AND m.status = 'publicado'`, [id]);
    if (!rows.length) return naoAchou();
    const origem = (auth?.origemSite || ORIGEM_PADRAO).replace(/\/+$/, '');
    res.writeHead(200, CABECALHOS);
    res.end(htmlDoMeme(rows[0], origem));
  });

  // verbete da Memepédia: o 1º campo aprovado na ordem da página (origem, por que viralizou, usos, rede, hoje, curiosidades)
  r.get(/^\/api\/og\/memepedia\/([^/]+)$/, async ({ res, pool, params, auth }) => {
    const naoAchou = () => { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=60', 'X-Content-Type-Options': 'nosniff' }); res.end('verbete não encontrado'); };
    const id = params[0];
    if (!VOTE_ID.test(id)) return naoAchou();
    const pagina = await paginaDoEndereco(pool, id);
    if (pagina) {
      const { rows: [t] } = await pool.query("SELECT texto FROM personalidade_textos WHERE personalidade_id = $1 AND status = 'aprovado' ORDER BY array_position(ARRAY['origem','porque','hoje','curiosidades'], campo), revisado_em DESC, id DESC LIMIT 1", [pagina.id]);
      res.writeHead(200, CABECALHOS);
      return res.end(htmlDaPersonalidade(pagina, t?.texto, (auth?.origemSite || ORIGEM_PADRAO).replace(/\/+$/, '')));
    }
    const { rows } = await pool.query(
      `SELECT ${COLUNAS_PREVIA},
              (SELECT e.texto FROM memepedia_edicoes e WHERE e.meme_id = m.id AND e.status = 'aprovado'
                ORDER BY array_position(ARRAY['origem','porque','usos','rede','hoje','curiosidades'], e.campo), e.revisado_em DESC NULLS LAST, e.id DESC
                LIMIT 1) AS verbete
         FROM memes m ${IMAGEM_PREVIA} WHERE m.id = $1 AND m.status = 'publicado'`, [id]);
    if (!rows.length) return naoAchou();
    const origem = (auth?.origemSite || ORIGEM_PADRAO).replace(/\/+$/, '');
    res.writeHead(200, CABECALHOS);
    res.end(htmlDoVerbete(rows[0], origem));
  });

  // a imagem do verbete na moldura. Se não der para montar, manda para a imagem original (a prévia nunca fica sem imagem).
  r.get(/^\/api\/og\/memepedia\/([^/]+)\/imagem\.jpg$/, async ({ res, pool, params, auth, ip }) => {
    const id = params[0];
    const origem = (auth?.origemSite || ORIGEM_PADRAO).replace(/\/+$/, '');
    const texto = (codigo, msg, extras) => { res.writeHead(codigo, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=60', 'X-Content-Type-Options': 'nosniff', ...extras }); res.end(msg); };
    const ir = (url) => texto(302, '', { Location: url });
    if (!VOTE_ID.test(id)) return texto(404, 'verbete não encontrado');
    const pagina = await paginaDoEndereco(pool, id);
    let fonte;
    if (pagina) fonte = fonteDaPagina(pagina, origem);
    else {
      const { rows: [meme] } = await pool.query(`SELECT ${COLUNAS_PREVIA} FROM memes m ${IMAGEM_PREVIA} WHERE m.id = $1 AND m.status = 'publicado'`, [id]);
      if (!meme) return texto(404, 'verbete não encontrado');
      fonte = fonteDoMeme(meme, origem);
    }
    if (!fonte) return ir(verbeteSemImagem(origem));
    if (!previas.tem(fonte)) {
      const l = montagens.registrar(ip || '?');
      if (!l.ok) return texto(429, 'muitas imagens seguidas; tente de novo daqui a pouco', { 'Cache-Control': 'no-store', ...cabecalhos429(l) });
    }
    let jpg;
    try { jpg = await previas.pegar(fonte, { tarjas: fonte.startsWith('https://i.ytimg.com/') }); } catch (e) {
      console.warn(`[og] moldura de ${id} não montada: ${e.message}`);
      return ir(fonte);
    }
    res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Content-Length': jpg.length, 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff' });
    res.end(jpg);
  });
}
