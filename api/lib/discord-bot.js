// Bot do Discord: lista os canais do servidor da comunidade onde a pessoa pode postar e manda a arte dela para o canal escolhido.
// O bot é do mesmo aplicativo do login. O token SÓ vem de arquivo (DISCORD_BOT_TOKEN_FILE) fora de dev/teste e nunca é logado.
// Sem token, criarBot devolve null e o site cai no modo sem bot (copia a imagem e abre o servidor no Discord da pessoa).
import { segredo } from './config.js';
import { stubPermitido } from '../auth-stub.js';

const API = 'https://discord.com/api/v10', TIMEOUT_MS = 10_000, CACHE_MS = 60_000;
export const SERVIDOR_PADRAO = '537014316713639946'; // servidor da comunidade
const ID = /^\d{5,25}$/;

export function lerConfigBot(env = process.env) {
  let token = '';
  try { token = env.DISCORD_BOT_TOKEN_FILE || stubPermitido(env) ? segredo('DISCORD_BOT_TOKEN', env) : ''; } catch { token = ''; } // arquivo ausente = sem bot, a API sobe igual
  return { token, guildId: ID.test(env.DISCORD_SHARE_GUILD_ID || '') ? env.DISCORD_SHARE_GUILD_ID : SERVIDOR_PADRAO };
}

export class ErroBot extends Error { constructor(status, msg) { super(msg); this.status = status; } }

// ---- permissões (https://discord.com/developers/docs/topics/permissions): dono e administrador podem tudo;
// depois @todos do canal, os cargos juntos e, por último, a exceção da própria pessoa ----
const ADMINISTRADOR = 1n << 3n, VER = 1n << 10n, ENVIAR = 1n << 11n, ANEXAR = 1n << 15n;
const PRECISA = VER | ENVIAR | ANEXAR;
const num = (v) => { try { return BigInt(v || 0); } catch { return 0n; } };
export function permissoes(servidor, membro, canal) {
  const uid = String(membro.user?.id || ''), cargos = new Set([servidor.id, ...(membro.roles || [])]);
  if (uid && uid === servidor.owner_id) return ~0n;
  let p = 0n; for (const r of servidor.roles || []) if (cargos.has(r.id)) p |= num(r.permissions);
  if (p & ADMINISTRADOR) return ~0n;
  const ex = canal.permission_overwrites || [], aplicar = (lista) => { let neg = 0n, sim = 0n; for (const e of lista) { neg |= num(e.deny); sim |= num(e.allow); } p = (p & ~neg) | sim; };
  aplicar(ex.filter((e) => e.id === servidor.id));
  aplicar(ex.filter((e) => Number(e.type) === 0 && e.id !== servidor.id && cargos.has(e.id)));
  aplicar(ex.filter((e) => Number(e.type) === 1 && e.id === uid));
  return p;
}
export const podePostar = (servidor, membro, canal) => (permissoes(servidor, membro, canal) & PRECISA) === PRECISA;

/** Só texto (0) e anúncios (5), na ordem do Discord: canais soltos primeiro, depois cada categoria. */
export function canaisPara(servidor, canais, membros) {
  const cat = new Map(canais.filter((c) => c.type === 4).map((c) => [c.id, c])), pos = (c) => Number(c?.position) || 0;
  return canais.filter((c) => (c.type === 0 || c.type === 5) && membros.every((m) => podePostar(servidor, m, c)))
    .map((c) => ({ c, k: cat.get(c.parent_id) }))
    .sort((a, b) => (a.k ? 1 : 0) - (b.k ? 1 : 0) || pos(a.k) - pos(b.k) || pos(a.c) - pos(b.c) || (a.c.id < b.c.id ? -1 : 1))
    .map(({ c, k }) => ({ id: c.id, nome: String(c.name || ''), categoria: k ? String(k.name || '') : null }));
}

export function criarBot({ token, guildId }, fetchFn = globalThis.fetch) {
  if (!token || !ID.test(guildId || '')) return null;
  const cache = new Map();
  async function chamar(caminho, opcoes = {}) {
    let r;
    try { r = await fetchFn(API + caminho, { ...opcoes, headers: { Authorization: 'Bot ' + token, 'User-Agent': 'DiscordBot (https://naosalvo.fishlab.com.br, 1.0)', ...(opcoes.headers || {}) }, signal: AbortSignal.timeout(TIMEOUT_MS) }); }
    catch { throw new ErroBot(502, 'O Discord não respondeu. Tente de novo.'); }
    if (r.ok) { try { return await r.json(); } catch { throw new ErroBot(502, 'O Discord respondeu algo inesperado.'); } }
    if (r.status === 404) throw new ErroBot(404, 'não encontrado no Discord');
    if (r.status === 429) throw new ErroBot(429, 'O Discord pediu uma pausa. Tente de novo em instantes.');
    if (r.status === 413) throw new ErroBot(413, 'Arquivo grande demais para o Discord.');
    console.error(`bot do Discord: HTTP ${r.status} em ${caminho.replace(/\d{5,}/g, ':id')}`); // sem corpo nem token
    throw new ErroBot(502, r.status === 403 ? 'O bot não tem permissão nesse canal.' : 'O Discord recusou o pedido. Tente de novo.');
  }
  async function guardado(chave, f) {
    const x = cache.get(chave); if (x && Date.now() - x.em < CACHE_MS) return x.v;
    const v = await f(); if (cache.size > 500) cache.clear(); cache.set(chave, { v, em: Date.now() }); return v;
  }
  const servidor = () => guardado('g', () => chamar('/guilds/' + guildId)), canais = () => guardado('c', () => chamar(`/guilds/${guildId}/channels`));
  const membro = (id) => guardado('m' + id, () => chamar(`/guilds/${guildId}/members/${id}`).catch((e) => { if (e.status === 404) return null; throw e; }));
  const euBot = async () => membro((await guardado('eu', () => chamar('/users/@me'))).id);
  async function listar(discordId) {
    const [g, cs, b, m] = await Promise.all([servidor(), canais(), euBot(), membro(discordId)]);
    const mudo = m && Date.parse(m.communication_disabled_until || '') > Date.now(); // de castigo no servidor
    return { servidor: { id: guildId, nome: String(g.name || '') }, membro: !!m, canais: m && b && !mudo ? canaisPara(g, cs, [m, b]) : [] };
  }
  async function enviar(discordId, canalId, { buf, tipo, nome, texto }) {
    const l = await listar(discordId);
    if (!l.membro) throw new ErroBot(403, 'Você não está no servidor do Discord.');
    const c = l.canais.find((x) => x.id === canalId);
    if (!c) throw new ErroBot(403, 'Você não pode postar nesse canal.');
    const f = new FormData();
    // allowed_mentions vazio: ninguém é notificado, nem com @everyone no texto; o autor aparece, sem aviso para ele
    f.set('payload_json', JSON.stringify({ content: `<@${discordId}>${texto ? ' ' + texto : ''}`, allowed_mentions: { parse: [] }, attachments: [{ id: 0, filename: nome }] }));
    f.set('files[0]', new Blob([buf], { type: tipo }), nome);
    const m = await chamar(`/channels/${c.id}/messages`, { method: 'POST', body: f });
    return { canal: c, servidor: l.servidor, caminho: `${guildId}/${c.id}${ID.test(String(m.id || '')) ? '/' + m.id : ''}` };
  }
  return { listar, enviar };
}
