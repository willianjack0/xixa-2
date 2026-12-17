// Pré-visualização de link POR MEME (Open Graph / Twitter Card).
// O site é estático e os robôs (WhatsApp, Discord, Facebook, X...) não rodam JS, então o link compartilhado de um meme
// chegam a esta rota (o nginx manda os robôs de /meme/<id> para cá): ela devolve um HTML curto só com as metatags do meme
// e manda o navegador para a página do meme (/meme/<id>).
//   GET /api/og/meme/:id   (o Traefik já encaminha /api/* para a API; nada muda no nginx)
// Só meme 'publicado' (oculto/removido/inexistente = 404 sem dizer qual). Todo texto do banco passa por escape.
import { VOTE_ID } from './votos.js';
import { acharPorApelido } from '../perfil/publico.js';
import { patenteDoUsuario } from '../lib/patente.js';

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

/** HTML da prévia de um meme (já escapado). `meme` = linha do banco; `origem` = https://dominio sem barra final. */
export function htmlDoMeme(meme, origem) {
  const id = meme.id;
  const titulo = `${resumo(meme.titulo, 90)}${meme.ano ? ` (${meme.ano})` : ''} — NÃO SALVO`;
  const descricao = resumo(meme.descricao, 200) || 'Um meme do museu da internet brasileira. Veja no NÃO SALVO.';
  const img = meme.imagem ? `${origem}/${caminhoUrl(meme.imagem)}`
    : meme.youtube_id && /^[A-Za-z0-9_-]{6,20}$/.test(meme.youtube_id) ? `https://i.ytimg.com/vi/${meme.youtube_id}/hqdefault.jpg`
    : `${origem}/avatar-ns.png`;
  const alvo = `${origem}/meme/${encodeURIComponent(id)}`;
  const pagina = `${origem}/api/og/meme/${encodeURIComponent(id)}`;
  const [t, d, i, a, p] = [titulo, descricao, img, alvo, pagina].map(esc);
  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<title>${t}</title>
<meta name="description" content="${d}">
<link rel="canonical" href="${a}">
<meta property="og:locale" content="pt_BR">
<meta property="og:type" content="article">
<meta property="og:site_name" content="NÃO SALVO">
<meta property="og:title" content="${t}">
<meta property="og:description" content="${d}">
<meta property="og:url" content="${p}">
<meta property="og:image" content="${i}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${t}">
<meta name="twitter:description" content="${d}">
<meta name="twitter:image" content="${i}">
<meta http-equiv="refresh" content="0;url=${a}">
</head><body><p><a href="${a}">${t}</a></p></body></html>
`;
}

/** HTML da prévia de um perfil (já escapado). `p` = { apelido, patente, figurinhas, total, conquistas, meme }. */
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
const PAGINAS_MAPA = ['/', '/linha-do-tempo.html', '/memepedia.html', '/album.html', '/sobre.html', '/privacidade.html', '/termos.html'];

/** Mapa do site (sitemap.xml): páginas fixas + a página de cada meme publicado. */
export function xmlDoMapa(memes, origem) {
  const url = (loc, mod, pri) => `<url><loc>${esc(origem + loc)}</loc>${mod ? `<lastmod>${new Date(mod).toISOString().slice(0, 10)}</lastmod>` : ''}${pri ? `<priority>${pri}</priority>` : ''}</url>`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGINAS_MAPA.map((p) => url(p, null, p === '/' ? '1.0' : '0.7')).join('\n')}
${memes.map((m) => url(`/meme/${encodeURIComponent(m.id)}`, m.publicado_em, '0.6')).join('\n')}
</urlset>
`;
}

export default function registrar(r) {
  r.get('/api/sitemap.xml', async ({ res, pool, auth }) => {
    const { rows } = await pool.query(`SELECT id, publicado_em FROM memes WHERE status = 'publicado' ORDER BY publicado_em DESC NULLS LAST, id LIMIT 45000`);
    const origem = (auth?.origemSite || ORIGEM_PADRAO).replace(/\/+$/, '');
    res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff' });
    res.end(xmlDoMapa(rows, origem));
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

  r.get(/^\/api\/og\/meme\/([^/]+)$/, async ({ res, pool, params, auth }) => {
    const naoAchou = () => { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=60', 'X-Content-Type-Options': 'nosniff' }); res.end('meme não encontrado'); };
    const id = params[0];
    if (!VOTE_ID.test(id)) return naoAchou();
    const { rows } = await pool.query(
      `SELECT m.id, m.titulo, m.ano, m.descricao, m.youtube_id,
              (SELECT d.caminho FROM midias d WHERE d.meme_id = m.id AND d.tipo = 'imagem' ORDER BY d.ordem, d.id LIMIT 1) AS imagem
         FROM memes m WHERE m.id = $1 AND m.status = 'publicado'`, [id]);
    if (!rows.length) return naoAchou();
    const origem = (auth?.origemSite || ORIGEM_PADRAO).replace(/\/+$/, '');
    res.writeHead(200, CABECALHOS);
    res.end(htmlDoMeme(rows[0], origem));
  });
}
