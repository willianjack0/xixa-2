// O que a equipe ganha pelo que põe DIRETO no site (sem passar pela fila): vai para o mesmo razão de XP e moedas de todo mundo.
//  - meme no ar: 25 XP (o usuário ganha 50 por envio aprovado) e as mesmas moedas de um envio aprovado. Admin que manda pela fila também ganha 25 XP. Rascunho só paga quando for publicado, para quem criou.
//  - link de vídeo em meme que já existia: igual a um link sugerido e aprovado.
// Uma vez por pessoa e por meme (ocultar e publicar de novo, ou trocar o link outra vez, não paga de novo).
// Ação pelo token de emergência não tem dono: não paga. Falha aqui não derruba a ação já feita.
import { transacao, travarUsuario, criarRazao, carregarRegras } from './servico.js';

const XP_MEME_ADMIN_PADRAO = 25; // se regras_economia.xp_ganho não tiver "meme_direto"
/** XP do admin por meme no acervo, direto ou pela fila. */
export const xpMemeAdmin = (regras) => (Number.isInteger(regras.xp_ganho.meme_direto) ? regras.xp_ganho.meme_direto : XP_MEME_ADMIN_PADRAO);

// tweet vale menos que meme: metade para quem envia (25 XP e 13 moedas); admin ganha 15 XP e as mesmas moedas
const TWEET_PADRAO = { xp: 25, xp_admin: 15, moedas: 13 };
/** XP e moedas de um tweet que entrou no nãotwitter. regras_economia pode mudar: xp_ganho.tweet_aprovado, xp_ganho.tweet_admin e recompensa_moedas.tweet_aprovado. */
export const premioTweet = (regras, admin) => {
  const n = (v, padrao) => (Number.isInteger(v) ? v : padrao);
  return { xp: admin ? n(regras.xp_ganho.tweet_admin, TWEET_PADRAO.xp_admin) : n(regras.xp_ganho.tweet_aprovado, TWEET_PADRAO.xp), moedas: n(regras.recompensa_moedas.tweet_aprovado, TWEET_PADRAO.moedas) };
};

/** Quem pôs o meme direto no acervo (painel ou chave MCP), pelo log de auditoria; null se veio de envio ou de antes do log. */
async function criadorDo(db, memeId) {
  const { rows: [l] } = await db.query("SELECT usuario_id FROM log_auditoria WHERE acao = 'meme.criar' AND alvo = $1 AND usuario_id IS NOT NULL ORDER BY id LIMIT 1", ['memes:' + memeId]);
  return l ? Number(l.usuario_id) : null;
}

async function pagarUmaVez(pool, usuarioId, motivo, memeId, valores, tipo = 'meme:') {
  return transacao(pool, async (cli) => {
    await travarUsuario(cli, usuarioId); // a trava serializa: dois pedidos juntos não pagam duas vezes
    const ref = tipo + memeId;
    if ((await cli.query('SELECT 1 FROM eventos_xp WHERE usuario_id = $1 AND motivo = $2 AND ref = $3', [usuarioId, motivo, ref])).rowCount) return false;
    const { xp, moedas } = valores(await carregarRegras(cli));
    const razao = criarRazao(cli, usuarioId);
    await razao.xp(xp, motivo, ref); await razao.moedas(moedas, motivo, ref);
    await razao.aplicar();
    return true;
  });
}
const semDerrubar = async (nome, memeId, fn) => { try { return await fn(); } catch (e) { console.error(new Date().toISOString(), nome, 'falhou:', memeId, e.message); return false; } };

/** Chamar depois de criar (e auditar) ou publicar um meme. Só paga se ele está no ar. */
export const premiarMemeDireto = (pool, memeId) => semDerrubar('premiarMemeDireto', memeId, async () => {
  if (!(await pool.query("SELECT 1 FROM memes WHERE id = $1 AND status = 'publicado'", [memeId])).rowCount) return false;
  const dono = await criadorDo(pool, memeId);
  // meme antigo que passou do teto do retroativo (migração 093): não paga nem se for publicado de novo
  if (dono && (await pool.query('SELECT 1 FROM memes_diretos_sem_premio WHERE usuario_id = $1 AND ref = $2', [dono, 'meme:' + memeId])).rowCount) return false;
  return dono ? pagarUmaVez(pool, dono, 'meme_direto', memeId, (r) => ({ xp: xpMemeAdmin(r), moedas: r.recompensa_moedas.envio_aprovado })) : false;
});

/** Tweet que o admin pôs direto no nãotwitter: uma vez por tweet. Pelo token de emergência não há dono, então não paga. */
export const premiarTweetDireto = (pool, usuarioId, tweetId) => semDerrubar('premiarTweetDireto', tweetId, async () =>
  (usuarioId ? pagarUmaVez(pool, usuarioId, 'tweet_direto', tweetId, (r) => premioTweet(r, true), 'tweet:') : false));

/** Chamar depois de pôr ou trocar o link de vídeo de um meme. No meme que a própria pessoa criou não paga: já está no prêmio do meme. */
export const premiarLinkDireto = (pool, usuarioId, memeId) => semDerrubar('premiarLinkDireto', memeId, async () => {
  if (!usuarioId || (await criadorDo(pool, memeId)) === Number(usuarioId)) return false;
  return pagarUmaVez(pool, usuarioId, 'link_direto', memeId, (r) => ({ xp: r.xp_ganho.link_antigo, moedas: r.recompensa_moedas.link_antigo }));
});
