// Compartilhar no Discord: os canais do servidor da comunidade e o envio da arte (PNG ou GIF) para o canal escolhido.
import { send, limited, readBodyBuffer } from '../lib/http.js';
import { ErroBot, criarBot } from '../lib/discord-bot.js';

const MAX = 8 * 1024 * 1024;
const ASSINATURA = { 'image/png': (b) => b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), 'image/gif': (b) => /^GIF8[79]a$/.test(b.subarray(0, 6).toString('latin1')) };
/** Texto da mensagem: uma linha, sem controle; os sinais de formatação do Discord viram texto comum. Até 300 caracteres. */
export const limparTexto = (v) => String(v || '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 300).replace(/([\\*_~`|<>[\]()#])/g, '\\$1');

export default function registrar(r) {
  let bot; // criado no primeiro uso, com a configuração da aplicação
  const pegar = (ctx) => (bot === undefined ? (bot = ctx.auth.bot ? criarBot(ctx.auth.bot, ctx.auth.fetch) : null) : bot);
  const idDiscord = async (pool, usuario) => (await pool.query("SELECT provedor_id FROM contas_oauth WHERE usuario_id = $1 AND provedor = 'discord' LIMIT 1", [usuario.id])).rows[0]?.provedor_id || null;
  const falhou = (res, e) => { if (e instanceof ErroBot) return send(res, e.status, { erro: e.message }); throw e; };

  r.get('/api/discord/canais', async (ctx) => {
    const { res, pool, usuario } = ctx, servidorId = ctx.auth.bot?.guildId || null, b = pegar(ctx);
    if (limited('dccanais:' + usuario.id, 60)) return send(res, 429, { erro: 'Muitas ações. Aguarde um pouco.' });
    if (!b) return send(res, 200, { ativo: false, servidor: servidorId ? { id: servidorId } : null, canais: [] });
    const id = await idDiscord(pool, usuario);
    if (!id) return send(res, 200, { ativo: true, servidor: { id: servidorId }, membro: false, canais: [] });
    try { return send(res, 200, { ativo: true, ...(await b.listar(id)) }); } catch (e) { return falhou(res, e); }
  }, { autenticada: true });

  // corpo = o arquivo (image/png ou image/gif); ?canal=<id>&texto=<legenda>
  r.post('/api/discord/compartilhar', async (ctx) => {
    const { req, res, pool, usuario, url } = ctx, b = pegar(ctx);
    if (!b) return send(res, 503, { erro: 'O envio direto para o Discord ainda não está ligado.' });
    if (limited('dcenvio:' + usuario.id, 6)) return send(res, 429, { erro: 'Muitos envios seguidos. Aguarde um pouco.' });
    const canal = url.searchParams.get('canal') || '';
    if (!/^\d{5,25}$/.test(canal)) return send(res, 422, { erro: 'escolha um canal' });
    const tipo = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    if (!Object.hasOwn(ASSINATURA, tipo)) return send(res, 415, { erro: 'envie um PNG ou um GIF' });
    if (Number(req.headers['content-length'] || 0) > MAX) return send(res, 413, { erro: 'arquivo maior que 8 MB' }, { Connection: 'close' });
    let buf; try { buf = await readBodyBuffer(req, MAX); } catch (e) { return send(res, e.message === 'too-large' ? 413 : 400, { erro: e.message === 'too-large' ? 'arquivo maior que 8 MB' : 'não consegui ler o arquivo' }); }
    if (!ASSINATURA[tipo](buf)) return send(res, 415, { erro: 'esse arquivo não é um PNG nem um GIF' });
    const id = await idDiscord(pool, usuario);
    if (!id) return send(res, 403, { erro: 'Entre com o Discord para compartilhar lá.' });
    try {
      const out = await b.enviar(id, canal, { buf, tipo, nome: 'naosalvo.' + (tipo === 'image/gif' ? 'gif' : 'png'), texto: limparTexto(url.searchParams.get('texto')) });
      return send(res, 200, { ok: true, ...out });
    } catch (e) { return falhou(res, e); }
  }, { autenticada: true });
}
