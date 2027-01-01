// LGPD: exclusão de conta pelo próprio usuário = ANONIMIZAÇÃO (não apaga em cascata).
// A linha de usuarios fica, sem dado pessoal; o conteúdo público (comentários, envios aprovados, votos, edições da Memepédia),
// o razão de XP/moedas e o log de auditoria continuam apontando para o id, agora anônimo ('removida-<id>').
// Tudo numa transação. Nada aqui grava dado pessoal no log de auditoria (só o id da conta).
import { createHmac } from 'node:crypto';
import { auditar } from './auditoria.js';

export const PREFIXO_REMOVIDA = 'removida-';
export const apelidoDeRemovida = (id) => PREFIXO_REMOVIDA + id;

/** HMAC do id do provedor (ex.: Discord) para lembrar de um banimento sem guardar o id. Mesma chave do ip_hash (token de admin). */
export const hashProvedor = (chave, provedor, provedorId) =>
  createHmac('sha256', chave || 'naosalvo').update(`ban:${provedor}:${provedorId}`).digest('hex');

export class ErroConta extends Error {
  constructor(status, mensagem, campo) { super(mensagem); this.status = status; this.campo = campo; }
}

/**
 * Anonimiza a conta. `ctx` = contexto da rota (pool, usuario, adminToken): usado só para a auditoria.
 * `confirmar` = apelido digitado pela pessoa (sem diferenciar maiúsculas). Lança ErroConta (4xx) quando não pode.
 */
export async function excluirConta(ctx, confirmar) {
  const { pool, usuario } = ctx;
  const cli = await pool.connect();
  try {
    await cli.query('BEGIN');
    const { rows: [u] } = await cli.query(
      'SELECT id, apelido, papel, banido, removida_em FROM usuarios WHERE id = $1 FOR UPDATE', [usuario.id]);
    if (!u || u.removida_em) throw new ErroConta(409, 'conta já removida');
    if (typeof confirmar !== 'string' || confirmar.trim().toLowerCase() !== u.apelido.toLowerCase()) {
      throw new ErroConta(422, 'digite o seu apelido exatamente como ele aparece para confirmar', 'confirmar');
    }
    if (u.papel !== 'usuario') {
      throw new ErroConta(409, 'contas da equipe (moderação/admin) precisam ter o papel retirado antes de excluir; peça a um admin');
    }
    const id = Number(u.id), novo = apelidoDeRemovida(id);

    // dados pessoais: vínculo OAuth (nome de exibição, foto), sessões e chaves
    // banimento sobrevive: só o HMAC do id do provedor (assim um novo cadastro com a mesma conta do Discord continua banido)
    const { rows: oauth } = await cli.query('SELECT provedor, provedor_id FROM contas_oauth WHERE usuario_id = $1', [id]);
    if (u.banido) {
      for (const o of oauth) {
        await cli.query('INSERT INTO banimentos_provedor (hash) VALUES ($1) ON CONFLICT DO NOTHING', [hashProvedor(ctx.chaveHmac ?? ctx.adminToken, o.provedor, o.provedor_id)]);
      }
    }
    await cli.query('DELETE FROM contas_oauth WHERE usuario_id = $1', [id]);
    await cli.query('DELETE FROM sessoes WHERE usuario_id = $1', [id]);
    await cli.query('DELETE FROM acessos_ip WHERE usuario_id = $1', [id]); // contagem de acessos ligada à conta
    await cli.query('UPDATE chaves_api SET revogada_em = COALESCE(revogada_em, now()), ultimo_ip = NULL WHERE usuario_id = $1', [id]);

    // conteúdo do perfil e contatos
    await cli.query('DELETE FROM recados WHERE dono_id = $1', [id]);          // o que os outros escreveram NO perfil dela
    await cli.query('DELETE FROM publicacoes WHERE usuario_id = $1', [id]);   // publicações do perfil
    await cli.query('DELETE FROM publicacoes_memes WHERE usuario_id = $1', [id]);  // memes compartilhados no perfil
    await cli.query('DELETE FROM publicacoes_tweets WHERE usuario_id = $1', [id]); // tweets retweetados no perfil
    await cli.query('DELETE FROM publicacoes_conquistas WHERE usuario_id = $1', [id]); // conquistas compartilhadas no perfil
    await cli.query('DELETE FROM notificacoes WHERE usuario_id = $1', [id]);  // o sininho dela
    for (const t of ['publicacoes_retro', 'retrospectivas', 'retro_vistos']) await cli.query(`DELETE FROM ${t} WHERE usuario_id = $1`, [id]); // retrospectiva e o que ela viu
    await cli.query('DELETE FROM ano_partidas WHERE usuario_id = $1', [id]);  // placar do "Que ano foi isso?"
    // visitas, notas, marcas e toques: os que ela recebeu e os que ela deu
    for (const t of ['perfil_visitas', 'perfil_notas', 'perfil_marcas', 'perfil_toques']) {
      await cli.query(`DELETE FROM ${t} WHERE dono_id = $1 OR ${t === 'perfil_visitas' ? 'visitante_id' : 'autor_id'} = $1`, [id]);
    }
    await cli.query('DELETE FROM perfil_visitas_total WHERE dono_id = $1', [id]);
    await cli.query('DELETE FROM envios_arte_carta WHERE usuario_id = $1 AND status = \'pendente\'', [id]); // arte ainda sem decisão
    await cli.query('DELETE FROM reservas_arte_carta WHERE usuario_id = $1', [id]); // cartas reservadas voltam ao normal
    // trocas: as ofertas abertas dela (e as propostas diretas para ela) são canceladas e a reserva das cartas some; o histórico das
    // trocas feitas fica (só ids, sem dado pessoal), como o razão
    await cli.query("UPDATE trocas SET status = 'cancelada', decidido_em = now() WHERE status = 'aberta' AND (proponente_id = $1 OR destinatario_id = $1)", [id]);
    // bafos: os que ainda não acabaram são cancelados e as figurinhas casadas dos dois lados voltam; os decididos ficam (só ids), como as trocas
    await cli.query("UPDATE bafos SET status = 'cancelado', decidido_em = now() WHERE status IN ('jogando', 'aberto', 'disputa') AND (desafiante_id = $1 OR chamado_id = $1 OR desafiado_id = $1)", [id]);
    await cli.query('UPDATE feedback SET contato = NULL WHERE usuario_id = $1', [id]);

    // conteúdo público fica, sem o nome: onde o apelido foi copiado como texto, troca pelo neutro
    await cli.query('UPDATE comentarios SET autor = $2 WHERE usuario_id = $1', [id, novo]);
    await cli.query('UPDATE links_sugeridos SET autor = $2, ip_hash = NULL WHERE usuario_id = $1', [id, novo]);
    // memepedia_edicoes: pela conta e pelo apelido atual (edições antigas, sem usuario_id, só casam pelo apelido)
    await cli.query('UPDATE memepedia_edicoes SET autor = $2, ip_hash = NULL WHERE lower(autor) = lower($1) OR usuario_id = $3', [u.apelido, novo, id]);

    await cli.query(
      `UPDATE usuarios SET apelido = $2, avatar_gato = '{}', usar_foto = false, perfil_layout = 'orkut', carta_favorita = NULL, meme_favorito = NULL, mostrar_trocas = false, conquistas_destaque = '{}', figurinhas_destaque = '{}', trocas_destaque = '{}', sons_epoca = NULL, alertas_epoca = NULL, linha_imersiva = NULL, menu_app = NULL, selos_ocultos = NULL, novidades_vistas = '{}',
              cadastro_completo_em = NULL, apelido_alterado_em = NULL, ultimo_acesso = NULL, removida_em = now()
        WHERE id = $1`, [id, novo]);

    // auditoria na MESMA transação, sem dado pessoal (nem o apelido antigo)
    const gravou = await auditar({ ...ctx, pool: cli }, 'conta.excluir', 'usuarios:' + id, { banida: !!u.banido });
    if (!gravou) throw new Error('auditoria da exclusão não gravada');
    await cli.query('COMMIT');
    return { id, apelido: novo };
  } catch (e) {
    await cli.query('ROLLBACK').catch(() => {});
    throw e;
  } finally { cli.release(); }
}
