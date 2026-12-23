// Rotas /api/admin/*: o roteador já exigiu o token de admin antes de chegar aqui.
// (O token fixo é "chave de emergência" e sai quando o login por patente entrar.)
import { send, lerJson } from '../lib/http.js';
import { auditar } from '../lib/auditoria.js';
import { soltarFim } from '../lib/memes-db.js';
import { transacao, carregarRegras, travarUsuario, criarRazao } from '../economia/servico.js';
import { notificar, linkInterno } from '../lib/notificacoes.js';

// situações do feedback (migração 063) e o aviso que cada uma manda para quem enviou logado
export const STATUS_FEEDBACK = ['novo', 'em_analise', 'planejado', 'em_andamento', 'implementado', 'pausado', 'recusado'];
const AVISO_FEEDBACK = {
  planejado: { tipo: 'feedback_aceito', texto: (t) => `Seu feedback foi aceito e vai entrar no site: “${t}”` },
  em_andamento: { tipo: 'feedback_aceito', texto: (t) => `Seu feedback foi aceito e já está sendo feito: “${t}”` },
  implementado: { tipo: 'feedback_implementado', texto: (t) => `Seu feedback já está no site! Obrigado: “${t}”` }
};

const csvCell = (v) => {
  let s = Array.isArray(v) ? v.join('; ') : v instanceof Date ? v.toISOString() : String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // evita injeção de fórmula em planilhas
  return '"' + s.replace(/"/g, '""') + '"';
};

export default function registrar(r) {
  r.get('/api/admin/contribuidores', async ({ res, pool }) => {
    const { rows } = await pool.query('SELECT * FROM contribuidores ORDER BY criado_em DESC LIMIT 5000');
    return send(res, 200, { items: rows });
  });

  r.get('/api/admin/contribuidores.csv', async ({ res, pool }) => {
    const { rows } = await pool.query('SELECT * FROM contribuidores ORDER BY criado_em DESC');
    const cols = ['id', 'nome', 'nick', 'discord', 'areas', 'area_outros', 'horas_semana', 'experiencia', 'ferramentas', 'mensagem', 'criado_em'];
    const csv = '﻿' + [cols.join(','), ...rows.map((x) => cols.map((c) => csvCell(x[c])).join(','))].join('\r\n');
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="contribuidores.csv"',
      'Cache-Control': 'no-store'
    });
    return res.end(csv);
  });

  r.delete(/^\/api\/admin\/feedback\/(\d+)$/, async (ctx) => {
    const { res, pool, params } = ctx;
    const d = await pool.query('DELETE FROM feedback WHERE id = $1', [params[0]]);
    if (d.rowCount) await auditar(ctx, 'feedback.excluir', 'feedback:' + params[0]);
    return send(res, d.rowCount ? 200 : 404, { ok: !!d.rowCount });
  });

  r.get('/api/admin/comentarios', async ({ res, pool }) => {
    const { rows } = await pool.query('SELECT * FROM comentarios ORDER BY criado_em DESC LIMIT 1000');
    return send(res, 200, { items: rows });
  });

  r.delete(/^\/api\/admin\/comentarios\/(\d+)$/, async (ctx) => {
    const { res, pool, params } = ctx;
    const d = await pool.query('DELETE FROM comentarios WHERE id = $1', [params[0]]);
    if (d.rowCount) await auditar(ctx, 'comentario.excluir', 'comentarios:' + params[0]);
    return send(res, d.rowCount ? 200 : 404, { ok: !!d.rowCount });
  });

  r.get('/api/admin/links', async ({ res, pool }) => {
    const { rows } = await pool.query(
      `SELECT id, meme_id, yt, autor, status, criado_em, revisado_em FROM links_sugeridos
        ORDER BY (status = 'pendente') DESC, criado_em DESC LIMIT 1000`);
    return send(res, 200, { items: rows });
  });

  r.post(/^\/api\/admin\/links\/(\d+)$/, async (ctx) => {
    const { req, res, pool, params } = ctx;
    const b = await lerJson(req);
    if (b === undefined) return send(res, 400, { erro: 'json inválido' });
    const st = b.status === 'aprovado' ? 'aprovado' : b.status === 'recusado' ? 'recusado' : null;
    if (!st) return send(res, 400, { erro: 'status inválido' });

    const linkId = params[0];
    const { ok, statusAnterior, usuarioId } = await transacao(pool, async (cli) => {
      const { rows: [link] } = await cli.query(
        'SELECT id, status, autor, usuario_id, meme_id, yt FROM links_sugeridos WHERE id = $1 FOR UPDATE',
        [linkId]
      );
      if (!link) return { ok: false };

      const statusAnt = link.status;
      if (st === 'aprovado') await soltarFim(cli, link.meme_id, link.yt);
      await cli.query('UPDATE links_sugeridos SET status = $1, revisado_em = now() WHERE id = $2', [st, linkId]);

      const autorUsuarioId = link.usuario_id || null;
      if (st === 'aprovado' && statusAnt !== 'aprovado' && autorUsuarioId) {
        const regras = await carregarRegras(cli);
        const xpGanho = regras.xp_ganho?.link_antigo || 0;
        const moedasGanhas = regras.recompensa_moedas?.link_antigo || 0;

        if (xpGanho > 0 || moedasGanhas > 0) {
          await travarUsuario(cli, autorUsuarioId);
          const razao = criarRazao(cli, autorUsuarioId);
          if (xpGanho > 0) await razao.xp(xpGanho, 'link_antigo', 'link:' + linkId);
          if (moedasGanhas > 0) await razao.moedas(moedasGanhas, 'link_antigo', 'link:' + linkId);
          await razao.aplicar();
        }
      }

      await auditar({ ...ctx, pool: cli }, 'link.' + (st === 'aprovado' ? 'aprovar' : 'recusar'), 'links_sugeridos:' + linkId, {
        status_anterior: statusAnt,
        ...(autorUsuarioId ? { autor_usuario_id: autorUsuarioId } : {})
      });

      return { ok: true, statusAnterior: statusAnt, usuarioId: autorUsuarioId };
    });

    return send(res, ok ? 200 : 404, { ok, status_anterior: statusAnterior });
  });

  r.get('/api/admin/feedback', async ({ res, pool }) => {
    const { rows } = await pool.query(
      `SELECT f.*, u.apelido AS usuario_apelido FROM feedback f LEFT JOIN usuarios u ON u.id = f.usuario_id
        ORDER BY f.criado_em DESC LIMIT 1000`);
    return send(res, 200, { items: rows });
  });

  // situação do feedback; quem mandou logado é avisado no sininho quando a ideia é aceita (vai ser feito,
  // em andamento) e quando entra no site (implementado). Cada situação avisa uma vez só.
  r.post(/^\/api\/admin\/feedback\/(\d+)$/, async (ctx) => {
    const { req, res, pool, params } = ctx;
    const b = await lerJson(req);
    if (b === undefined || !b || typeof b !== 'object') return send(res, 400, { erro: 'json inválido' });
    const status = String(b.status || '');
    if (!STATUS_FEEDBACK.includes(status)) return send(res, 422, { erro: 'Situação inválida.' });
    const quem = ctx.adminPorSessao ? ctx.adminPorSessao.id : null;
    const { rows: [ant] } = await pool.query('SELECT id, status, msg, pagina, usuario_id, avisado_status FROM feedback WHERE id = $1', [params[0]]);
    if (!ant) return send(res, 404, { erro: 'Feedback não encontrado.' });
    if (ant.status === status) return send(res, 200, { ok: true, status, avisado: false });
    await pool.query('UPDATE feedback SET status = $2, status_em = now(), status_por = $3, tratado = $4 WHERE id = $1',
      [ant.id, status, quem, status !== 'novo']);
    await auditar(ctx, 'feedback.status', 'feedback:' + ant.id, { de: ant.status, para: status });
    let avisado = false;
    const aviso = AVISO_FEEDBACK[status];
    if (aviso && ant.usuario_id && ant.avisado_status !== status && !(status !== 'implementado' && ['planejado', 'em_andamento', 'implementado'].includes(ant.avisado_status))) {
      const trecho = String(ant.msg || '').replace(/\s+/g, ' ').trim();
      const curto = trecho.length > 70 ? trecho.slice(0, 69) + '…' : trecho;
      avisado = await notificar(pool, ant.usuario_id, aviso.tipo, aviso.texto(curto), linkInterno(ant.pagina) || null, null);
      if (avisado) await pool.query('UPDATE feedback SET avisado_status = $2 WHERE id = $1', [ant.id, status]);
    }
    return send(res, 200, { ok: true, status, avisado });
  });

  r.delete(/^\/api\/admin\/contribuidores\/(\d+)$/, async (ctx) => {
    const { res, pool, params } = ctx;
    const d = await pool.query('DELETE FROM contribuidores WHERE id = $1', [params[0]]);
    if (d.rowCount) await auditar(ctx, 'contribuidor.excluir', 'contribuidores:' + params[0]);
    return send(res, d.rowCount ? 200 : 404, { ok: !!d.rowCount });
  });

  // log de auditoria (somente leitura). Filtros: acao, usuario_id; paginação por cursor: antes=<id> (mais antigos que ele).
  // quem mexeu: ?alvo=memes:x → as últimas mudanças do item; ?alvos=a,b,c → só a última de cada (o "Alterado por" das listas)
  r.get('/api/admin/historico', async ({ res, pool, url }) => {
    const ok = (x) => /^[a-z_]{1,30}:[^\s,]{1,100}$/.test(x);
    const um = url.searchParams.get('alvo'), varios = [...new Set((url.searchParams.get('alvos') || '').split(',').filter(ok))].slice(0, 200);
    const COLS = "l.id, l.acao, l.alvo, l.detalhe, l.criado_em, COALESCE(u.apelido, CASE WHEN l.detalhe->>'via' = 'mcp' THEN 'MCP' ELSE 'sistema' END) AS quem";
    if (um) {
      if (!ok(um)) return send(res, 400, { erro: 'alvo inválido' });
      const { rows } = await pool.query(`SELECT ${COLS} FROM log_auditoria l LEFT JOIN usuarios u ON u.id = l.usuario_id WHERE l.alvo = $1 ORDER BY l.id DESC LIMIT 40`, [um]);
      return send(res, 200, { itens: rows });
    }
    const { rows } = varios.length ? await pool.query(
      `SELECT x.* FROM unnest($1::text[]) AS a(alvo) CROSS JOIN LATERAL (
         SELECT l.alvo, l.acao, l.criado_em, COALESCE(u.apelido, CASE WHEN l.detalhe->>'via' = 'mcp' THEN 'MCP' ELSE 'sistema' END) AS quem
           FROM log_auditoria l LEFT JOIN usuarios u ON u.id = l.usuario_id WHERE l.alvo = a.alvo ORDER BY l.id DESC LIMIT 1) x`, [varios]) : { rows: [] };
    return send(res, 200, { ultimas: Object.fromEntries(rows.map(({ alvo, ...x }) => [alvo, x])) });
  });

  r.get('/api/admin/log', async ({ res, pool, url }) => {
    const q = url.searchParams;
    const limite = Math.min(Math.max(parseInt(q.get('limite'), 10) || 50, 1), 200);
    const onde = [], val = [];
    const add = (cond, v) => { val.push(v); onde.push(cond.replace('?', '$' + val.length)); };
    if (/^[a-z_.]{1,60}$/.test(q.get('acao') || '')) add('l.acao = ?', q.get('acao'));
    if (/^\d{1,18}$/.test(q.get('usuario_id') || '')) add('l.usuario_id = ?', q.get('usuario_id'));
    if (/^\d{1,18}$/.test(q.get('antes') || '')) add('l.id < ?', q.get('antes'));
    val.push(limite + 1);
    const { rows } = await pool.query(
      `SELECT l.id, l.usuario_id, u.apelido, l.acao, l.alvo, l.detalhe, l.criado_em
         FROM log_auditoria l LEFT JOIN usuarios u ON u.id = l.usuario_id
        ${onde.length ? 'WHERE ' + onde.join(' AND ') : ''}
        ORDER BY l.id DESC LIMIT $${val.length}`, val);
    const mais = rows.length > limite;
    const items = mais ? rows.slice(0, limite) : rows;
    return send(res, 200, { items, proximo: mais ? items[items.length - 1].id : null });
  });

}
