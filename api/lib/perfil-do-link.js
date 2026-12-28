// O @ que já está no próprio link do post, sem perguntar nada à rede.
const X = /^https?:\/\/(?:www\.|mobile\.|m\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})\/status\/\d/i;
const TIKTOK = /^https?:\/\/(?:www\.|m\.)?tiktok\.com\/@([\w.]{1,30})\//i;
// o Instagram só às vezes traz o perfil no link (instagram.com/fulano/reel/…)
const INSTA = /^https?:\/\/(?:www\.)?instagram\.com\/(?!(?:share|stories|explore|p|reels?|tv)\/)([A-Za-z0-9_.]{1,30})\/(?:p|reels?|tv)\/[\w-]{5,40}/i;
/** '@fulano' ou null (x.com/i/status não diz de quem é). */
export const perfilDoLink = (url) => { const u = String(url || '').trim(), x = X.exec(u); if (x) return x[1].toLowerCase() === 'i' ? null : '@' + x[1]; const t = TIKTOK.exec(u) || INSTA.exec(u); return t ? '@' + t[1] : null; };
/** O que a pessoa digitou como @ do Instagram ("fulano", "@fulano" ou o link do perfil) → '@fulano', ou null. */
export const arrobaDigitada = (v) => { const m = /^(?:(?:https?:\/\/)?(?:www\.)?instagram\.com\/|@)?([A-Za-z0-9_.]{1,30})\/?(?:\?.*)?$/.exec(String(v || '').trim()); return m && !/^\.|\.$|\.\./.test(m[1]) ? '@' + m[1] : null; };
