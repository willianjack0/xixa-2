// Troca de figurinhas entre usuários (issue #159). Regras e transações em economia/trocas.js; aqui só HTTP.
// Todas exigem login. Erros de negócio saem como { erro, codigo } (o código é estável, o texto pode mudar).
import { send, lerJson, limited } from '../lib/http.js';
import { ErroNegocio } from '../economia/servico.js';
import { criarTroca, listarTrocas, limitesDoDia, aceitarTroca, recusarTroca, cancelarTroca } from '../economia/trocas.js';

const A = { autenticada: true };
const LIMITE_ESCRITAS = 60; // por usuário, janela de 10 min (o mesmo contador das outras escritas da economia)

const ouErro = async (res, fn) => {
  try { return await fn(); } catch (e) {
    if (e instanceof ErroNegocio) return send(res, e.status, e.codigo ? { erro: e.message, codigo: e.codigo } : { erro: e.message });
    throw e;
  }
};

export default function registrar(r) {
  r.get('/api/trocas/limites', ({ res, pool, usuario }) => ouErro(res, async () => send(res, 200, await limitesDoDia(pool, usuario))), A);

  r.get('/api/trocas', ({ res, url, pool, usuario }) => ouErro(res, async () =>
    send(res, 200, await listarTrocas(pool, usuario, { vista: url.searchParams.get('vista') || 'minhas' }))), A);

  // { carta_oferecida, carta_pedida, destinatario? }  destinatario = apelido (proposta direta); sem ele a oferta vai para o mural
  r.post('/api/trocas', ({ req, res, pool, usuario }) => ouErro(res, async () => {
    if (limited('eco:' + usuario.id, LIMITE_ESCRITAS)) return send(res, 429, { erro: 'Muitas ações. Aguarde um pouco.' });
    const b = await lerJson(req);
    if (!b || typeof b !== 'object' || Array.isArray(b)) return send(res, 400, { erro: 'json inválido' });
    return send(res, 201, await criarTroca(pool, usuario, { carta_oferecida: b.carta_oferecida, carta_pedida: b.carta_pedida, qualquer: b.qualquer === true, destinatario: b.destinatario ?? null }));
  }), A);

  const acao = (nome, fn) => r.post(new RegExp(`^/api/trocas/([0-9]{1,15})/${nome}$`), ({ res, pool, usuario, params }) => ouErro(res, async () => {
    if (limited('eco:' + usuario.id, LIMITE_ESCRITAS)) return send(res, 429, { erro: 'Muitas ações. Aguarde um pouco.' });
    return send(res, 200, await fn(pool, usuario, Number(params[0])));
  }), A);
  // aceitar: na oferta "qualquer uma que eu não tenha" o corpo diz qual repetida a pessoa entrega: { carta_entregue }
  r.post(/^\/api\/trocas\/([0-9]{1,15})\/aceitar$/, ({ req, res, pool, usuario, params }) => ouErro(res, async () => {
    if (limited('eco:' + usuario.id, LIMITE_ESCRITAS)) return send(res, 429, { erro: 'Muitas ações. Aguarde um pouco.' });
    const b = await lerJson(req);
    return send(res, 200, await aceitarTroca(pool, usuario, Number(params[0]), { carta_entregue: b && typeof b === 'object' ? b.carta_entregue : null }));
  }), A);
  acao('recusar', recusarTroca);
  acao('cancelar', cancelarTroca);
}
