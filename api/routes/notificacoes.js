// Sininho do site: GET /api/notificacoes (últimas 40 + quantas não lidas), POST /api/notificacoes/lidas { ids?: [] }.
// Só a própria pessoa vê as suas (login obrigatório; escrita com CSRF pelo router).
import { send, lerJson } from '../lib/http.js';
import { listar, marcarLidas } from '../lib/notificacoes.js';

const A = { autenticada: true };

export default function registrar(r) {
  r.get('/api/notificacoes', async ({ res, pool, usuario }) => {
    send(res, 200, await listar(pool, usuario.id), { 'Cache-Control': 'no-store' });
  }, A);
  r.post('/api/notificacoes/lidas', async ({ req, res, pool, usuario }) => {
    const b = await lerJson(req);
    if (b != null && (typeof b !== 'object' || Array.isArray(b))) return send(res, 400, { erro: 'json inválido' });
    send(res, 200, await marcarLidas(pool, usuario.id, b && b.ids));
  }, A);
}
