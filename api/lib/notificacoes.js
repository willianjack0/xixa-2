// Notificações do sininho. `notificar` nunca derruba a ação principal: se gravar falhar, só registra no console.
// O texto pode ter "{ator}", trocado pelo apelido atual de quem fez a ação na hora de listar.
const MAX_TEXTO = 200, MAX_LINK = 300, DIAS = 90, POR_USUARIO = 200;
export const TIPOS = ['recado', 'troca_proposta', 'troca_aceita', 'troca_recusada', 'envio_aprovado', 'envio_recusado', 'envio_editado', 'conquista',
  // bafo (economia/bafo.js): alguém te chamou, o placar saiu, não toparam
  'bafo_chamou', 'bafo_resultado', 'bafo_recusado',
  // interações no perfil (perfil/interacoes.js)
  'toque_cutucar', 'toque_atencao', 'toque_uhoh', 'toque_sorrir', 'marca_fa', 'marca_seguir', 'marca_curtir', 'marca_amigo', 'marca_favorito', 'nota',
  // feedback aceito pela equipe (routes/admin.js)
  'feedback_aceito', 'feedback_implementado',
  // virou moderador(a) ou admin (routes/admin-usuarios.js e lib/equipe.js): o link abre o pop-up que explica onde fica a área
  'cargo',
  // a retrospectiva do ano saiu (retrospectiva/servico.js)
  'retrospectiva',
  // figurinha que saiu do álbum (gravada pela migração 112)
  'carta_apagada',
  // vídeo que parou de tocar, só para admin (lib/videos-caidos.js)
  'video_caido'];

/** Link só interno (começa com / e não é //algo nem javascript:). */
export const linkInterno = (l) => {
  const s = String(l || '').trim().slice(0, MAX_LINK);
  return /^\/(?!\/)[^\s<>"'`\\]*$/.test(s) ? s : null;
};

export async function notificar(db, usuarioId, tipo, texto, link = null, atorId = null) {
  if (!usuarioId || !TIPOS.includes(tipo)) return false;
  if (atorId != null && Number(atorId) === Number(usuarioId)) return false; // ninguém é avisado da própria ação
  // dentro de uma transação (cliente do pool): um SAVEPOINT impede que uma falha aqui desfaça a ação principal
  const emTransacao = typeof db.release === 'function';
  try {
    if (emTransacao) await db.query('SAVEPOINT notificar');
    await db.query(
      'INSERT INTO notificacoes (usuario_id, tipo, texto, link, ator_id) VALUES ($1, $2, $3, $4, $5)',
      [usuarioId, tipo, String(texto).replace(/\s+/g, ' ').trim().slice(0, MAX_TEXTO), linkInterno(link), atorId]);
    if (emTransacao) await db.query('RELEASE SAVEPOINT notificar');
    return true;
  } catch (e) {
    if (emTransacao) await db.query('ROLLBACK TO SAVEPOINT notificar').catch(() => {});
    console.error('notificar:', e.message);
    return false;
  }
}

export async function listar(pool, usuarioId) {
  const { rows } = await pool.query(
    `SELECT n.id, n.tipo, n.texto, n.link, n.criada_em, n.lida_em, a.apelido AS ator, a.removida_em AS ator_removido
       FROM notificacoes n LEFT JOIN usuarios a ON a.id = n.ator_id
      WHERE n.usuario_id = $1 AND n.criada_em > now() - ($2::int * interval '1 day')
      ORDER BY n.criada_em DESC, n.id DESC LIMIT 40`, [usuarioId, DIAS]);
  const { rows: [c] } = await pool.query(
    `SELECT count(*)::int AS n FROM notificacoes WHERE usuario_id = $1 AND lida_em IS NULL AND criada_em > now() - ($2::int * interval '1 day')`, [usuarioId, DIAS]);
  return {
    nao_lidas: c.n,
    itens: rows.map((r) => ({
      id: String(r.id), tipo: r.tipo, link: r.link, criada_em: r.criada_em, lida: !!r.lida_em,
      ator: r.ator && !r.ator_removido ? r.ator : null,
      texto: r.texto.replace(/\{ator\}/g, r.ator && !r.ator_removido ? r.ator : 'Alguém')
    }))
  };
}

/** Marca como lidas: as de `ids` (strings numéricas) ou todas, se `ids` vier vazio. */
export async function marcarLidas(pool, usuarioId, ids) {
  const lista = Array.isArray(ids) ? ids.map(String).filter((x) => /^[0-9]{1,18}$/.test(x)).slice(0, 100) : [];
  const { rowCount } = lista.length
    ? await pool.query('UPDATE notificacoes SET lida_em = now() WHERE usuario_id = $1 AND lida_em IS NULL AND id = ANY($2::bigint[])', [usuarioId, lista])
    : await pool.query('UPDATE notificacoes SET lida_em = now() WHERE usuario_id = $1 AND lida_em IS NULL', [usuarioId]);
  return { marcadas: rowCount };
}

/** Faxina: tira as velhas e o que passar do teto por pessoa (roda junto com a limpeza diária). */
export async function limparNotificacoes(pool) {
  await pool.query(`DELETE FROM notificacoes WHERE criada_em < now() - ($1::int * interval '1 day')`, [DIAS]);
  await pool.query(
    `DELETE FROM notificacoes n USING (
       SELECT id FROM (SELECT id, row_number() OVER (PARTITION BY usuario_id ORDER BY criada_em DESC, id DESC) AS k FROM notificacoes) x WHERE k > $1
     ) v WHERE n.id = v.id`, [POR_USUARIO]);
}

/** Texto e link do aviso de cargo novo (moderador | admin). */
export function avisoCargo(papel) {
  if (papel === 'admin') return { texto: 'Agora você é admin! Veja onde fica a Área Admin.', link: '/#cargo' };
  if (papel === 'moderador') return { texto: 'Agora você é moderador(a)! Veja onde fica a Moderação.', link: '/#cargo' };
  return null;
}
