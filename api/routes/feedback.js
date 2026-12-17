import { send, lerJson, clean, limited } from '../lib/http.js';
import { verificarCsrf } from '../lib/csrf.js';

export default function registrar(r) {
  r.post('/api/feedback', async ({ req, res, pool, ip, usuarioOpcional, auth }) => {
    if (limited('f:' + ip, 10)) return send(res, 429, { erro: 'Muitas tentativas.' });
    const b = await lerJson(req);
    if (b === undefined) return send(res, 400, { erro: 'json inválido' });
    if (b['bot-field']) return send(res, 201, { ok: true });
    const msg = clean(b.msg, 2000);
    if (msg.length < 5) return send(res, 422, { erro: 'Mensagem curta demais.' });
    // quem manda logado fica ligado ao feedback (é assim que recebe o aviso quando a ideia é aceita);
    // sessão por cookie só conta com o CSRF certo; sem ele o feedback entra anônimo, como antes
    const u = usuarioOpcional ? await usuarioOpcional() : null;
    const usuarioId = u && !u.banido && !(u.via === 'sessao' && verificarCsrf(req, u.csrf, auth?.origemSite)) ? u.id : null;
    await pool.query('INSERT INTO feedback (tipo, msg, contato, pagina, usuario_id) VALUES ($1,$2,$3,$4,$5)',
      [clean(b.tipo, 20) || 'ideia', msg, clean(b.contato, 120) || null, clean(b.pagina, 200) || null, usuarioId]);
    return send(res, 201, { ok: true });
  });
}
