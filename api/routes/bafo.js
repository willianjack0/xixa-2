// Bafo: disputa de figurinhas repetidas (economia/bafo.js). Aqui só HTTP. Todas exigem login; erro de regra sai como { erro, codigo }.
import { send, lerJson, limited } from '../lib/http.js';
import { ErroNegocio } from '../economia/servico.js';
import { criarBafo, listarBafos, verBafo, encararBafo, vezBafo, baterBafo, desistirBafo, recusarBafo } from '../economia/bafo.js';

const A = { autenticada: true };
const LIMITE = 90; // ações por usuário a cada 10 min: os bafos do dia inteiro dão bem menos que isso

const ouErro = async (res, fn) => {
  try { return await fn(); } catch (e) {
    if (e instanceof ErroNegocio) return send(res, e.status, e.codigo ? { erro: e.message, codigo: e.codigo } : { erro: e.message });
    throw e;
  }
};

export default function registrar(r) {
  r.get('/api/bafo', ({ res, pool, usuario }) => ouErro(res, async () => send(res, 200, await listarBafos(pool, usuario))), A);
  r.get(/^\/api\/bafo\/([0-9]{1,15})$/, ({ res, pool, usuario, params }) => ouErro(res, async () => send(res, 200, await verBafo(pool, usuario, Number(params[0])))), A);

  const acao = (caminho, status, fn) => r.post(caminho, ({ req, res, pool, usuario, params }) => ouErro(res, async () => {
    if (limited('bafo:' + usuario.id, LIMITE)) return send(res, 429, { erro: 'Muitas ações. Aguarde um pouco.' });
    const b = await lerJson(req);
    if (!b || typeof b !== 'object' || Array.isArray(b)) return send(res, 400, { erro: 'json inválido' });
    return send(res, status, await fn(pool, usuario, Number(params?.[0]), b));
  }), A);
  const com = (nome) => new RegExp(`^/api/bafo/([0-9]{1,15})/${nome}$`);
  acao('/api/bafo', 201, (pool, u, _, b) => criarBafo(pool, u, { cartas: b.cartas, para: b.para ?? null })); // { cartas: [ids], para?: apelido }; sem "para" a mesa fica aberta
  acao(com('encarar'), 200, (pool, u, id, b) => encararBafo(pool, u, id, { cartas: b.cartas }));
  acao(com('vez'), 200, (pool, u, id, b) => vezBafo(pool, u, id, { n: b.n })); // { n }: o giz da batida n sai agora (a hora fica no servidor)
  acao(com('bater'), 200, (pool, u, id, b) => baterBafo(pool, u, id, { n: b.n, pc: b.pc }));
  acao(com('desistir'), 200, (pool, u, id) => desistirBafo(pool, u, id));
  acao(com('recusar'), 200, (pool, u, id) => recusarBafo(pool, u, id));
}
