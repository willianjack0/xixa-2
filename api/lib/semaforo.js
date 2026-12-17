// Semáforo simples (fila FIFO) para limitar trabalho pesado simultâneo, como a conversão de imagens com sharp/libvips
// ou a listagem pública do acervo. A fila pode ter teto (maxEspera): cheia, recusa na hora com FilaCheia em vez de
// acumular requisições (e a memória delas) até o servidor cair. Sem teto, a fila é ilimitada (comportamento antigo).
export class FilaCheia extends Error {
  constructor() { super('fila cheia'); this.name = 'FilaCheia'; }
}

export function criarSemaforo(max, { maxEspera = Infinity } = {}) {
  if (!Number.isInteger(max) || max < 1) throw new Error('semáforo: max precisa ser inteiro >= 1');
  if (!(maxEspera >= 0)) throw new Error('semáforo: maxEspera precisa ser >= 0');
  let ativos = 0;
  const fila = [];
  const proximo = () => { while (ativos < max && fila.length) { ativos++; fila.shift()(); } };
  return {
    /** Roda fn quando houver vaga; libera a vaga mesmo se fn lançar. Fila cheia: lança FilaCheia sem rodar fn. */
    async rodar(fn) {
      if (ativos >= max && fila.length >= maxEspera) throw new FilaCheia();
      await new Promise((ok) => { fila.push(ok); proximo(); });
      try { return await fn(); } finally { ativos--; proximo(); }
    },
    get ativos() { return ativos; },
    get espera() { return fila.length; }
  };
}
