// Contagem de acessos por IP e conta (tabela acessos_ip). Acumula em memória e grava de tempos em tempos:
// nenhuma requisição espera pelo banco. Os IPs nunca vão para o log.
import { isIP, BlockList } from 'node:net';

// chamadas internas (healthcheck, rede do Docker, máquina local) não são acesso de visitante
const interno = new BlockList();
for (const [rede, bits] of [['127.0.0.0', 8], ['10.0.0.0', 8], ['172.16.0.0', 12], ['192.168.0.0', 16]]) interno.addSubnet(rede, bits, 'ipv4');
interno.addAddress('::1', 'ipv6');
interno.addSubnet('fc00::', 7, 'ipv6');

export const ipPublico = (ip) => {
  const v = isIP(ip);
  return v !== 0 && !interno.check(ip, v === 4 ? 'ipv4' : 'ipv6');
};

const HORA_MS = 3_600_000;

/**
 * @param {{ pool: object, intervaloMs?: number, maxChaves?: number, log?: object }} opcoes
 *   maxChaves: teto de combinações IP+conta+hora na memória (um ataque com muitos IPs não estoura a RAM).
 */
export function criarColetor({ pool, intervaloMs = 60_000, maxChaves = 20_000, log = console }) {
  let contas = new Map();
  let perdidas = 0;

  const anotar = (ip, usuarioId, status, agora = Date.now()) => {
    if (!ipPublico(ip)) return;
    const usuario = Number(usuarioId) || 0;
    const hora = agora - (agora % HORA_MS);
    const chave = `${ip}|${usuario}|${hora}`;
    let c = contas.get(chave);
    if (!c) {
      if (contas.size >= maxChaves) { perdidas++; return; }
      c = { ip, usuario, hora, n: 0, limitadas: 0, erros: 0, primeiro: agora, ultimo: agora };
      contas.set(chave, c);
    }
    c.n++;
    if (status === 429) c.limitadas++;
    else if (status >= 400 && status < 500) c.erros++;
    c.ultimo = agora;
  };

  /** Grava o acumulado num só comando. Falhou: o lote é descartado (melhor que crescer sem fim). Devolve as linhas gravadas. */
  const gravar = async () => {
    if (perdidas) { log.error(`acessos por IP: ${perdidas} requisições fora da contagem (teto de ${maxChaves} chaves)`); perdidas = 0; }
    if (!contas.size) return 0;
    const lote = [...contas.values()];
    contas = new Map();
    const col = (f) => lote.map(f);
    try {
      await pool.query(
        `INSERT INTO acessos_ip AS a (ip, usuario_id, hora, requisicoes, limitadas, erros, primeiro_em, ultimo_em)
         SELECT * FROM unnest($1::inet[], $2::bigint[], $3::timestamptz[], $4::int[], $5::int[], $6::int[], $7::timestamptz[], $8::timestamptz[])
         ON CONFLICT (ip, usuario_id, hora) DO UPDATE SET
           requisicoes = a.requisicoes + EXCLUDED.requisicoes,
           limitadas = a.limitadas + EXCLUDED.limitadas,
           erros = a.erros + EXCLUDED.erros,
           primeiro_em = LEAST(a.primeiro_em, EXCLUDED.primeiro_em),
           ultimo_em = GREATEST(a.ultimo_em, EXCLUDED.ultimo_em)`,
        [col((c) => c.ip), col((c) => c.usuario), col((c) => new Date(c.hora)), col((c) => c.n), col((c) => c.limitadas),
          col((c) => c.erros), col((c) => new Date(c.primeiro)), col((c) => new Date(c.ultimo))]);
      return lote.length;
    } catch (e) {
      log.error('gravação dos acessos por IP falhou: ' + (e && e.code || 'erro'));
      return 0;
    }
  };

  const timer = setInterval(gravar, intervaloMs);
  timer.unref();
  return { anotar, gravar, get chaves() { return contas.size; }, parar: () => clearInterval(timer) };
}
