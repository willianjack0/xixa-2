// Configuração lida do ambiente. Sem dependências (testável sem banco).
import { readFileSync } from 'node:fs';

/** Tamanho do pool do pg: DB_POOL_MAX (inteiro >= 1). Ausente ou inválido = 10. */
export function tamanhoDoPool(env = process.env) {
  const bruto = String(env.DB_POOL_MAX ?? '').trim();
  const n = /^\d+$/.test(bruto) ? Number(bruto) : 0;
  return n >= 1 ? Math.min(n, 100) : 10;
}

/** Inteiro do ambiente entre min e max; ausente ou inválido = padrao. */
export function inteiroDoAmbiente(nome, padrao, min, max, env = process.env) {
  const bruto = String(env[nome] ?? '').trim();
  if (!/^\d+$/.test(bruto)) return padrao;
  return Math.max(min, Math.min(max, Number(bruto)));
}

/** Quanto uma requisição espera por conexão do pool cheio: DB_POOL_ESPERA_MS (1 s a 60 s, padrão 10 s). */
export const esperaDoPool = (env = process.env) => inteiroDoAmbiente('DB_POOL_ESPERA_MS', 10_000, 1_000, 60_000, env);

/** Segredo vindo de arquivo (NOME_FILE, Docker secret) ou, em dev, da variável NOME. Nunca é logado. */
export const segredo = (nome, env = process.env) => {
  const arq = env[nome + '_FILE'];
  return arq ? readFileSync(arq, 'utf8').trim() : (env[nome] || '');
};

/**
 * Quantos proxies confiáveis ficam entre o cliente e a API (TRUSTED_PROXY_HOPS, padrão 2: Cloudflare e Traefik).
 * 0 = não confia em X-Forwarded-For (usa o IP do socket). Inteiro de 0 a 10; valor inválido = 2.
 */
export function saltosDeProxy(env = process.env) {
  const bruto = String(env.TRUSTED_PROXY_HOPS ?? '').trim();
  if (!/^\d+$/.test(bruto)) return 2;
  return Math.min(Number(bruto), 10);
}
