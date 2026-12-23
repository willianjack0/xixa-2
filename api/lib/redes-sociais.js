// Redes sociais oficiais de uma pessoa da Memepédia: [{ rede, url }], na ordem em que aparecem. Os ids e os sites são os mesmos do
// redes-sociais.js do site (os ícones ficam lá); o teste personalidades.test.js confere que as duas listas batem.
export const SITES_DAS_REDES = {
  instagram: { nome: 'Instagram', hosts: ['instagram.com'] },
  tiktok: { nome: 'TikTok', hosts: ['tiktok.com'] },
  youtube: { nome: 'YouTube', hosts: ['youtube.com', 'youtu.be'] },
  x: { nome: 'X (Twitter)', hosts: ['x.com', 'twitter.com'] },
  facebook: { nome: 'Facebook', hosts: ['facebook.com', 'fb.com'] },
  threads: { nome: 'Threads', hosts: ['threads.com', 'threads.net'] },
  twitch: { nome: 'Twitch', hosts: ['twitch.tv'] },
  kick: { nome: 'Kick', hosts: ['kick.com'] },
  kwai: { nome: 'Kwai', hosts: ['kwai.com'] },
  discord: { nome: 'Discord', hosts: ['discord.gg', 'discord.com'] },
  bluesky: { nome: 'Bluesky', hosts: ['bsky.app'] },
  spotify: { nome: 'Spotify', hosts: ['spotify.com'] },
  applemusic: { nome: 'Apple Music', hosts: ['music.apple.com'] },
  deezer: { nome: 'Deezer', hosts: ['deezer.com'] },
  soundcloud: { nome: 'SoundCloud', hosts: ['soundcloud.com'] },
  telegram: { nome: 'Telegram', hosts: ['t.me', 'telegram.me'] },
  whatsapp: { nome: 'WhatsApp (canal)', hosts: ['whatsapp.com'] },
  linkedin: { nome: 'LinkedIn', hosts: ['linkedin.com'] },
  pinterest: { nome: 'Pinterest', hosts: ['pinterest.com'] },
  snapchat: { nome: 'Snapchat', hosts: ['snapchat.com'] },
  reddit: { nome: 'Reddit', hosts: ['reddit.com'] },
  site: { nome: 'Site oficial', hosts: [] }
};
export const MAX_REDES = 22;

/** Confere a lista vinda do painel: { redes } pronta para gravar ou { erro } dizendo qual linha está errada. Só https. */
export function lerRedes(v) {
  if (!Array.isArray(v) || v.length > MAX_REDES) return { erro: `lista de até ${MAX_REDES} redes` };
  const redes = [];
  for (const [i, r] of v.entries()) {
    const site = r && typeof r === 'object' && Object.hasOwn(SITES_DAS_REDES, r.rede) ? SITES_DAS_REDES[r.rede] : null;
    if (!site) return { erro: `linha ${i + 1}: rede desconhecida` };
    const onde = `linha ${i + 1} (${site.nome})`, texto = typeof r.url === 'string' ? r.url.trim() : '';
    let u;
    try { u = new URL(texto); } catch { return { erro: `${onde}: cole o link completo do perfil (começa com https://)` }; }
    if (!/^https?:$/.test(u.protocol) || u.username || u.password || !u.hostname.includes('.')) return { erro: `${onde}: cole o link completo do perfil (começa com https://)` };
    if (site.hosts.length && !site.hosts.some((h) => u.hostname === h || u.hostname.endsWith('.' + h))) return { erro: `${onde}: esse link não é de ${site.hosts.join(' nem de ')}` };
    if (site.hosts.length && u.pathname === '/') return { erro: `${onde}: falta o perfil no link` };
    u.protocol = 'https:';
    if (u.href.length > 300) return { erro: `${onde}: link com mais de 300 letras` };
    if (redes.some((x) => x.url === u.href)) return { erro: `${onde}: esse link está repetido` };
    redes.push({ rede: r.rede, url: u.href });
  }
  return { redes };
}
