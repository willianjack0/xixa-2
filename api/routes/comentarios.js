// Comentários da comunidade nos memes: fotos e vídeos, cada um com a cara da rede da época.
// Editar (PATCH /api/comentarios/:id): só quem escreveu; nem a moderação muda o texto dos outros.
// Excluir (DELETE /api/comentarios/:id): quem escreveu, moderador ou admin. O papel vem do banco, nunca do cliente;
// comentário antigo sem conta (usuario_id NULL) só sai por moderador ou admin. Quando não é o autor, fica no log de auditoria.
import { send, sendCacheavel, lerJson, clean, limited } from '../lib/http.js';
import { papelDoUsuario, papelAtinge } from '../lib/papel.js';
import { auditar } from '../lib/auditoria.js';
import { VOTE_ID } from './votos.js';

const UM_COMENTARIO = /^\/api\/comentarios\/([0-9]{1,18})$/;
const LIMITE_EXCLUSOES_10MIN = 60;
const LIMITE_EDICOES_10MIN = 40;

export default function registrar(r) {
  // quantos comentários cada meme tem (só os que têm algum): números da linha do tempo
  r.get('/api/comentarios/totais', async ({ req, res, pool }) => {
    const { rows } = await pool.query('SELECT meme_id, count(*)::int AS n FROM comentarios GROUP BY meme_id');
    return sendCacheavel(req, res, { totais: Object.fromEntries(rows.map((x) => [x.meme_id, x.n])) }, { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=300' });
  });

  r.get('/api/comentarios', async ({ res, url, pool, usuarioOpcional }) => {
    const id = url.searchParams.get('id') || '';
    if (!VOTE_ID.test(id)) return send(res, 400, { erro: 'id inválido' });
    const { rows } = await pool.query(
      `SELECT c.id, c.autor, c.texto, c.criado_em, c.editado_em, c.usuario_id, c.total, u.avatar_gato
         FROM (SELECT *, count(*) OVER ()::int AS total FROM comentarios WHERE meme_id = $1 ORDER BY criado_em DESC LIMIT 100) c
         LEFT JOIN usuarios u ON u.id = c.usuario_id ORDER BY c.criado_em ASC, c.id ASC`, [id]);
    // quem está logado vê em quais pode clicar em "Excluir"; sem sessão, nenhum
    const u = rows.length ? await usuarioOpcional() : null;
    const modera = u && !u.banido ? papelAtinge(await papelDoUsuario(pool, u.id), 'moderador') : false;
    const meu = (x) => !!u && !u.banido && x.usuario_id != null && Number(x.usuario_id) === Number(u.id);
    return send(res, 200, { total: rows.length ? rows[0].total : 0,
      itens: rows.map((x) => ({ id: +x.id, autor: x.autor, texto: x.texto, em: x.criado_em, editado: !!x.editado_em, gato: x.avatar_gato || null, pode_apagar: modera || meu(x), pode_editar: meu(x) })) });
  });

  r.patch(UM_COMENTARIO, async ({ req, res, pool, params, usuario }) => {
    if (limited('cedt:' + usuario.id, LIMITE_EDICOES_10MIN)) return send(res, 429, { erro: 'Muitas edições seguidas. Aguarde um pouco.' });
    const b = await lerJson(req);
    if (!b || typeof b !== 'object' || Array.isArray(b)) return send(res, 400, { erro: 'json inválido' });
    const texto = clean(b.texto, 300);
    if (texto.length < 1) return send(res, 422, { erro: 'Escreva alguma coisa.' });
    const { rows: [c] } = await pool.query('SELECT id, texto, usuario_id, editado_em FROM comentarios WHERE id = $1', [params[0]]);
    if (!c) return send(res, 404, { erro: 'comentário não encontrado' });
    if (c.usuario_id == null || Number(c.usuario_id) !== Number(usuario.id)) return send(res, 403, { erro: 'só quem escreveu edita este comentário' });
    if (texto === c.texto) return send(res, 200, { ok: true, texto, editado: !!c.editado_em });
    const { rowCount } = await pool.query('UPDATE comentarios SET texto = $2, editado_em = now() WHERE id = $1 AND usuario_id = $3', [c.id, texto, usuario.id]);
    if (!rowCount) return send(res, 404, { erro: 'comentário não encontrado' });
    return send(res, 200, { ok: true, texto, editado: true });
  }, { autenticada: true });

  r.delete(UM_COMENTARIO, async (ctx) => {
    const { res, pool, params, usuario } = ctx;
    if (limited('cdel:' + usuario.id, LIMITE_EXCLUSOES_10MIN)) return send(res, 429, { erro: 'Muitas exclusões seguidas. Aguarde um pouco.' });
    const { rows: [c] } = await pool.query('SELECT id, meme_id, usuario_id FROM comentarios WHERE id = $1', [params[0]]);
    if (!c) return send(res, 404, { erro: 'comentário não encontrado' });
    const ehAutor = c.usuario_id != null && Number(c.usuario_id) === Number(usuario.id);
    const papel = ehAutor ? null : await papelDoUsuario(pool, usuario.id);
    if (!ehAutor && !papelAtinge(papel, 'moderador')) return send(res, 403, { erro: 'só quem escreveu, a moderação ou um admin exclui este comentário' });
    const d = await pool.query('DELETE FROM comentarios WHERE id = $1', [c.id]);
    if (!d.rowCount) return send(res, 404, { erro: 'comentário não encontrado' });
    if (!ehAutor) await auditar({ ...ctx, adminPorSessao: null }, 'comentario.excluir', 'comentarios:' + c.id,
      { meme_id: c.meme_id, autor_id: c.usuario_id == null ? null : Number(c.usuario_id), papel });
    return send(res, 200, { ok: true });
  }, { autenticada: true });

  r.post('/api/comentarios', async ({ req, res, pool, ip, usuario }) => {
    if (limited('c:' + ip, 20)) return send(res, 429, { erro: 'Muitos comentários seguidos. Aguarde um pouco.' });
    const b = await lerJson(req);
    if (b === undefined || b === null || typeof b !== 'object' || Array.isArray(b)) return send(res, 400, { erro: 'json inválido' });
    if (b['bot-field']) return send(res, 201, { ok: true });
    if ('autor' in b && b.autor !== undefined) return send(res, 422, { erro: 'O autor é definido pela conta logada e não deve ser enviado.' });
    const id = String(b.id || ''), texto = clean(b.texto, 300);
    if (!VOTE_ID.test(id)) return send(res, 400, { erro: 'id inválido' });
    if (texto.length < 1) return send(res, 422, { erro: 'Escreva alguma coisa.' });

    const { rows: uRows } = await pool.query('SELECT apelido, avatar_gato FROM usuarios WHERE id = $1', [usuario.id]);
    if (!uRows.length || !uRows[0].apelido) return send(res, 401, { erro: 'usuário não encontrado' });
    const autor = uRows[0].apelido;

    let rows;
    try {
      ({ rows } = await pool.query(
        'INSERT INTO comentarios (meme_id, autor, texto, usuario_id) VALUES ($1,$2,$3,$4) RETURNING id, criado_em', [id, autor, texto, usuario.id]));
    } catch (e) {
      if (e.code === '23503') return send(res, 404, { erro: 'meme não encontrado' }); // FK: meme_id inexistente
      throw e;
    }
    return send(res, 201, { id: +rows[0].id, autor, texto, em: rows[0].criado_em, editado: false, gato: uRows[0].avatar_gato || null, pode_apagar: true, pode_editar: true });
  }, { autenticada: true });
}
