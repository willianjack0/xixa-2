// Limite de requisições por minuto, por chave (normalmente o IP), em memória.
// Janela fixa de 60 s: barato (um contador por chave) e previsível para quem consome a API.
// Nada é gravado em disco nem no banco; a contagem some quando a janela acaba.

/**
 * @param {{ porMinuto: number, janelaMs?: number, maxChaves?: number }} opcoes
 *   maxChaves: teto de chaves na memória (muitos IPs diferentes não estouram a RAM; a mais antiga sai primeiro).
 */
export function criarLimitador({ porMinuto, janelaMs = 60_000, maxChaves = 50_000 }) {
  if (!Number.isInteger(porMinuto) || porMinuto < 1) throw new Error('limitador: porMinuto precisa ser inteiro >= 1');
  const contas = new Map(); // chave -> { inicio, n }
  const faxina = setInterval(() => {
    const agora = Date.now();
    for (const [k, c] of contas) if (agora - c.inicio >= janelaMs) contas.delete(k);
  }, janelaMs);
  faxina.unref();

  return {
    porMinuto,
    /** Conta uma requisição. ok=false quando passou do limite; reset = segundos até a janela recomeçar. */
    registrar(chave, agora = Date.now()) {
      let c = contas.get(chave);
      if (!c || agora - c.inicio >= janelaMs) {
        contas.delete(chave); // reinsere no fim: a ordem do Map fica "mais antiga primeiro"
        if (contas.size >= maxChaves) contas.delete(contas.keys().next().value);
        c = { inicio: agora, n: 0 };
        contas.set(chave, c);
      }
      c.n++;
      return {
        ok: c.n <= porMinuto,
        limite: porMinuto,
        restante: Math.max(0, porMinuto - c.n),
        reset: Math.max(1, Math.ceil((c.inicio + janelaMs - agora) / 1000))
      };
    },
    get chaves() { return contas.size; },
    parar() { clearInterval(faxina); }
  };
}

/** Cabeçalhos da resposta 429 (o 200 não leva: ele é cacheado pelo Cloudflare e serviria o contador de outra pessoa). */
export const cabecalhos429 = (r) => ({
  'Retry-After': String(r.reset),
  'RateLimit-Limit': String(r.limite),
  'RateLimit-Remaining': '0',
  'RateLimit-Reset': String(r.reset)
});
