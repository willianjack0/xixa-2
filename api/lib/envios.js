// Apoio puro dos envios: normalização de URL (anti-duplicação), id do YouTube e slug do meme. Sem banco.

const HOSTS_YT = new Set(['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com']);
const ID_YT = /^[A-Za-z0-9_-]{11}$/;

/** URL http(s) válida (até 500 caracteres) ou null. */
export function urlValida(bruto) {
  if (typeof bruto !== 'string' || bruto.length > 500) return null;
  let u;
  try { u = new URL(bruto.trim()); } catch { return null; }
  if (!/^https?:$/.test(u.protocol) || !u.hostname.includes('.') || u.username || u.password) return null;
  return u;
}

/** Id de 11 caracteres de um link do YouTube (watch, youtu.be, shorts, embed, live) ou null. */
export function youtubeId(bruto) {
  const u = urlValida(bruto);
  if (!u) return null;
  const host = u.hostname.toLowerCase().replace(/^www\./, '');
  let id = null;
  if (host === 'youtu.be') id = u.pathname.split('/')[1];
  else if (HOSTS_YT.has(host)) {
    const m = /^\/(?:shorts|embed|live|v)\/([^/?#]+)/.exec(u.pathname);
    id = u.pathname === '/watch' ? u.searchParams.get('v') : m && m[1];
  }
  return id && ID_YT.test(id) ? id : null;
}

/**
 * Chave de comparação: "yt:<id>" para YouTube (qualquer formato de link); senão host + caminho, sem www, sem query,
 * sem âncora e sem barra final, tudo em minúsculas. Links diferentes do mesmo vídeo caem na mesma chave.
 */
export function normalizarUrl(bruto) {
  const yt = youtubeId(bruto);
  if (yt) return 'yt:' + yt;
  const u = urlValida(bruto);
  if (!u) return null;
  const host = u.hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '');
  return (host + u.pathname.replace(/\/+$/, '')).toLowerCase().slice(0, 300);
}

/** Slug a-z0-9- de um título (sem acento), no formato aceito em memes.id. Vazio vira "meme". */
export function slugDe(titulo, max = 70) {
  const s = String(titulo || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, max).replace(/-+$/g, '');
  return s || 'meme';
}

export const VOTOS = ['aprovado', 'rejeitado', 'ajuste', 'duplicado'];

/**
 * Consenso: 2 votos iguais fecham. Se há 2 ou mais votos e nenhuma opção chegou a 2 (votos divididos), espera o
 * desempate de um admin (`desempate` = o voto do admin, se já existir). Devolve { resultado } ou { resultado: null }.
 */
export function decidir(votos, { desempate = null } = {}) {
  const cont = {};
  for (const v of votos) cont[v.voto] = (cont[v.voto] || 0) + 1;
  const vencedor = Object.entries(cont).find(([, n]) => n >= 2);
  if (vencedor) return { resultado: vencedor[0], por: 'consenso' };
  if (votos.length >= 2 && desempate) return { resultado: desempate, por: 'desempate' };
  return { resultado: null, por: null };
}

/**
 * Segundo de início que vem no link do YouTube: ?t=90, ?t=90s, ?t=1m30s, ?t=1h2m3s, ?start=90, #t=1m30s ou "1:30".
 * Devolve null quando o link não diz o minuto (ou o tempo é inválido).
 */
export function segundosDoTempo(v) {
  if (typeof v === 'number') return Number.isInteger(v) && v >= 0 && v <= 86400 ? v : null;
  if (typeof v !== 'string') return null;
  const t = v.trim().toLowerCase();
  let s = null;
  if (/^\d{1,5}s?$/.test(t)) s = parseInt(t, 10);
  else if (/^(?:\d{1,2}:)?\d{1,2}:\d{2}$/.test(t)) s = t.split(':').reduce((a, x) => a * 60 + parseInt(x, 10), 0);
  else { const m = /^(?:(\d{1,2})h)?(?:(\d{1,3})m)?(?:(\d{1,5})s?)?$/.exec(t); if (m && (m[1] || m[2] || m[3])) s = (+(m[1] || 0)) * 3600 + (+(m[2] || 0)) * 60 + (+(m[3] || 0)); }
  return s !== null && s >= 0 && s <= 86400 ? s : null;
}
export function inicioDoLinkYoutube(bruto) {
  const u = urlValida(bruto);
  if (!u || !youtubeId(bruto)) return null;
  const hash = new URLSearchParams(u.hash.replace(/^#/, ''));
  const t = u.searchParams.get('t') ?? u.searchParams.get('start') ?? hash.get('t');
  return t == null ? null : segundosDoTempo(t);
}

/**
 * Vídeo de rede social (X/Twitter, Instagram, TikTok, Facebook): devolve { rede, url } com o link canônico do post, ou null.
 * Link curto que só resolve com redirecionamento (vm.tiktok.com, t.co, fb.watch) não serve: o embed precisa do link completo.
 */
export function videoDeRede(bruto) {
  const u = urlValida(bruto);
  if (!u || u.protocol !== 'https:') return null;
  const host = u.hostname.toLowerCase().replace(/^(www|mobile|m)\./, '');
  const p = u.pathname;
  let m;
  if (host === 'x.com' || host === 'twitter.com') {
    if ((m = /^\/([A-Za-z0-9_]{1,15})\/status\/(\d{5,25})/.exec(p))) return { rede: 'x', url: `https://x.com/${m[1]}/status/${m[2]}` };
  } else if (host === 'instagram.com') {
    if ((m = /^\/(?:[A-Za-z0-9_.]{1,30}\/)?(p|reel|reels|tv)\/([A-Za-z0-9_-]{5,40})/.exec(p))) return { rede: 'instagram', url: `https://www.instagram.com/${m[1] === 'reels' ? 'reel' : m[1]}/${m[2]}/` };
  } else if (host === 'tiktok.com') {
    if ((m = /^\/@([A-Za-z0-9_.]{1,40})\/video\/(\d{8,25})/.exec(p))) return { rede: 'tiktok', url: `https://www.tiktok.com/@${m[1]}/video/${m[2]}` };
  } else if (host === 'facebook.com') {
    if (/^\/(?:[^/]+\/videos\/|watch\/?|reel\/|share\/v\/)/.test(p)) return { rede: 'facebook', url: `https://www.facebook.com${p.replace(/\/+$/, '')}${p.startsWith('/watch') && u.searchParams.get('v') ? '?v=' + encodeURIComponent(u.searchParams.get('v')) : ''}` };
  }
  return null;
}

// ---- título em CAIXA ALTA (capslock): o site corrige sozinho ----
// Só mexe quando quase todas as letras são maiúsculas (6+ letras e 80%+ maiúsculas): "BBB 2024: Karol" fica como está.
// Vira "Título Assim", com as palavrinhas (de, da, e, o…) em minúscula no meio da frase e as siglas conhecidas mantidas.
const MINUSCULAS = new Set('a o as os e é de da do das dos em na no nas nos num numa um uma com por pra pro pras pros para que se ou à ao aos às'.split(' '));
const SIGLAS = new Set('MC DJ TV BBB SBT MTV GTA EUA CEO ONU FIFA CBF UFC PT SP RJ MG BH RS SC PR BA PE CE DF USP ENEM MSN ICQ NBA NFL FBI CIA PS2 PS3 PS4 PS5 XP OK LOL WTF VMA COVID'.split(' '));
export function semCapsLock(titulo) {
  const t = String(titulo ?? '');
  const letras = t.match(/\p{L}/gu) || [];
  const maiusc = letras.filter((c) => /\p{Lu}/u.test(c)).length;
  if (letras.length < 6 || maiusc / letras.length < 0.8) return t;
  let inicioFrase = true;
  return t.split(/(\s+)/).map((pedaco) => {
    if (/^\s*$/.test(pedaco)) return pedaco;
    const nucleo = pedaco.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
    let saida;
    if (SIGLAS.has(nucleo.toUpperCase()) || nucleo.length > 1 && /^X{0,3}(IX|IV|V?I{0,3})$/.test(nucleo)) saida = pedaco.toUpperCase();
    else {
      const baixo = pedaco.toLocaleLowerCase('pt-BR');
      saida = !inicioFrase && MINUSCULAS.has(nucleo.toLocaleLowerCase('pt-BR')) ? baixo : baixo.replace(/\p{L}/u, (c) => c.toLocaleUpperCase('pt-BR'));
    }
    inicioFrase = /[.!?:…]["”’)]*$/.test(pedaco);
    return saida;
  }).join('');
}
