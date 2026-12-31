// Memepédia: textos de cada meme escritos pela comunidade (a moderação aprova antes de publicar).
import { hashIp } from '../lib/ip.js';
import { send, lerJson, clean, cleanTexto, limited } from '../lib/http.js';
import { VOTE_ID } from './votos.js';
import { podeEditarDireto } from '../lib/equipe.js';
import { auditar } from '../lib/auditoria.js';

// seções do verbete (as mesmas da memepedia.html). "usos" e "rede" saíram: os textos antigos ficam no banco, mas não aparecem nem recebem texto novo
export const CAMPOS_MEMEPEDIA = ['origem', 'porque', 'hoje', 'curiosidades'];
export const EDICOES_PENDENTES_POR_IP = 5; // por meme

export default function registrar(r) {
  // texto publicado: último aprovado de cada campo (de um meme, ou de todos para a lista)
  r.get('/api/memepedia', async ({ req, res, url, pool, prontas }) => {
    const id = url.searchParams.get('id');
    if (id && !VOTE_ID.test(id)) return send(res, 400, { erro: 'id inválido' });
    const ler = async () => {
      const { rows } = await pool.query(
        `SELECT DISTINCT ON (meme_id, campo) meme_id, campo, texto, fonte, autor, revisado_em
         FROM memepedia_edicoes WHERE status = 'aprovado' AND EXISTS (SELECT 1 FROM memes m WHERE m.id = meme_id AND m.status = 'publicado') ${id ? 'AND meme_id = $1' : ''}
        ORDER BY meme_id, campo, revisado_em DESC`, id ? [id] : []);
      const out = {};
      rows.forEach((x) => { (out[x.meme_id] ||= {})[x.campo] = { texto: x.texto, fonte: x.fonte, autor: x.autor, em: x.revisado_em }; });
      return out;
    };
    if (id) return send(res, 200, await ler(), { 'Cache-Control': 'public, max-age=120' });
    // todos os textos passam de 1,6 MB: com ETag, quem já tem a mesma versão não baixa de novo a cada visita à Memepédia
    return prontas.responder(req, res, 'memepedia', 60, ler, { 'Cache-Control': 'public, max-age=120, stale-while-revalidate=600' });
  });

  r.post('/api/memepedia', async ({ req, res, pool, ip, chaveHmac, usuarioOpcional }) => {
    if (limited('mp:' + ip, 12)) return send(res, 429, { erro: 'Muitos envios seguidos. Aguarde um pouco.' });
    const b = await lerJson(req);
    if (b === undefined) return send(res, 400, { erro: 'json inválido' });
    if (b['bot-field']) return send(res, 201, { ok: true });
    const id = String(b.id || ''), campo = String(b.campo || ''), texto = cleanTexto(b.texto, 2000);
    // com conta, quem assina é a conta (o usuario_id diz a patente de quem escreveu); sem conta, o nome digitado
    const conta = await usuarioOpcional(), dono = conta && !conta.banido ? (await pool.query('SELECT id, apelido FROM usuarios WHERE id = $1', [conta.id])).rows[0] : null;
    const autor = dono && dono.apelido || clean(b.autor, 20);
    let fonte = clean(b.fonte, 300);
    if (!VOTE_ID.test(id)) return send(res, 400, { erro: 'id inválido' });
    if (!CAMPOS_MEMEPEDIA.includes(campo)) return send(res, 422, { erro: 'Campo inválido.' });
    if (texto.length < 10) return send(res, 422, { erro: 'Escreva pelo menos 10 caracteres.' });
    if (!/^[\w.\-]{3,20}$/.test(autor)) return send(res, 422, { erro: 'Nome de usuário inválido.' });
    if (fonte && !/^https?:\/\/\S+$/i.test(fonte)) fonte = '';
    const ipHash = hashIp(chaveHmac, ip);
    const { rows: [qt] } = await pool.query(
      "SELECT count(*)::int AS n FROM memepedia_edicoes WHERE meme_id = $1 AND ip_hash = $2 AND status = 'pendente'", [id, ipHash]);
    if (qt.n >= EDICOES_PENDENTES_POR_IP) return send(res, 429, { erro: 'Você já tem edições deste meme esperando a moderação.' });
    try {
      await pool.query('INSERT INTO memepedia_edicoes (meme_id, campo, texto, fonte, autor, ip_hash, usuario_id) VALUES ($1,$2,$3,$4,$5,$6,$7)',
        [id, campo, texto, fonte || null, autor, ipHash, dono ? dono.id : null]);
    } catch (e) {
      if (e.code === '23503') return send(res, 404, { erro: 'meme não encontrado' });
      throw e;
    }
    return send(res, 201, { ok: true });
  });

  // equipe (edita_direto) ou admin: o texto entra publicado, sem fila. Autor = apelido da conta. Não dá XP.
  r.post('/api/memepedia/direto', async (ctx) => {
    const { req, res, pool, usuario } = ctx;
    if (!(await podeEditarDireto(pool, usuario.id))) return send(res, 403, { erro: 'Só a equipe publica direto. Use o envio normal.' });
    if (limited('mpd:' + usuario.id, 60)) return send(res, 429, { erro: 'Muitos envios seguidos. Aguarde um pouco.' });
    const b = await lerJson(req);
    if (!b || typeof b !== 'object' || Array.isArray(b)) return send(res, 400, { erro: 'json inválido' });
    const id = String(b.id || ''), campo = String(b.campo || ''), texto = cleanTexto(b.texto, 2000);
    let fonte = clean(b.fonte, 300);
    if (!VOTE_ID.test(id)) return send(res, 400, { erro: 'id inválido' });
    if (!CAMPOS_MEMEPEDIA.includes(campo)) return send(res, 422, { erro: 'Campo inválido.' });
    if (texto.length < 10) return send(res, 422, { erro: 'Escreva pelo menos 10 caracteres.' });
    if (fonte && !/^https?:\/\/\S+$/i.test(fonte)) fonte = '';
    const { rows: [u] } = await pool.query('SELECT apelido FROM usuarios WHERE id = $1', [usuario.id]);
    try {
      await pool.query(
        "INSERT INTO memepedia_edicoes (meme_id, campo, texto, fonte, autor, status, revisado_em, usuario_id) VALUES ($1,$2,$3,$4,$5,'aprovado',now(),$6)",
        [id, campo, texto, fonte || null, u.apelido, usuario.id]);
      await auditar(ctx, 'memepedia.direto', 'memes:' + id, { campo, fonte: fonte || null });
    } catch (e) {
      if (e.code === '23503') return send(res, 404, { erro: 'meme não encontrado' });
      throw e;
    }
    return send(res, 201, { ok: true, publicado: true });
  }, { autenticada: true });

  // moderação (o roteador exige o token de admin em /api/admin/*)
  r.get('/api/admin/memepedia', async ({ res, pool }) => {
    const { rows } = await pool.query(
      `SELECT id, meme_id, campo, texto, fonte, autor, status, criado_em, revisado_em FROM memepedia_edicoes
        ORDER BY (status = 'pendente') DESC, criado_em DESC LIMIT 500`);
    return send(res, 200, { items: rows });
  });
  r.post(/^\/api\/admin\/memepedia\/(\d+)$/, async (ctx) => {
    const { req, res, params } = ctx;
    const b = await lerJson(req);
    const st = b && ['aprovado', 'recusado', 'pendente'].includes(b.status) ? b.status : null;
    if (!st) return send(res, 400, { erro: 'status inválido' });
    const out = await decidirEdicao(ctx, params[0], st);
    return send(res, out.status, out.corpo);
  });
}

/**
 * Muda o status de uma edição e audita (usado por /api/admin/memepedia/:id e pelo painel em /api/mod/memepedia/edicoes/:id/decidir).
 * somentePendente: só decide edição que ainda está pendente (409 senão). O UPDATE é condicional ao status lido: duas decisões
 * ao mesmo tempo não se atropelam (a segunda recebe 409). Devolve { status, corpo } para quem chama responder.
 */
export async function decidirEdicao(ctx, id, st, { somentePendente = false, conferir = null } = {}) {
  const { pool } = ctx;
  const { rows: [antes] } = await pool.query('SELECT id, meme_id, campo, status, usuario_id FROM memepedia_edicoes WHERE id = $1', [id]);
  if (!antes) return { status: 404, corpo: { erro: 'não encontrado' } };
  if (conferir) await conferir(antes);
  if (somentePendente && antes.status !== 'pendente') return { status: 409, corpo: { erro: 'essa edição já foi decidida' } };
  if (antes.status !== st) {
    const { rowCount } = await pool.query('UPDATE memepedia_edicoes SET status = $1, revisado_em = now() WHERE id = $2 AND status = $3', [st, id, antes.status]);
    if (!rowCount) return { status: 409, corpo: { erro: 'essa edição mudou ao mesmo tempo; recarregue' } };
    await auditar(ctx, 'memepedia.moderar', 'memes:' + antes.meme_id, { edicao_id: Number(antes.id), campo: antes.campo, de: antes.status, para: st });
  }
  return { status: 200, corpo: { ok: true, edicao_id: Number(antes.id), meme_id: antes.meme_id, campo: antes.campo, status_novo: st } };
}
