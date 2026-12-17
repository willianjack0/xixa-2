// Utilidades HTTP compartilhadas pelas rotas: resposta JSON, corpo, limpeza de texto, rate limit.
import { timingSafeEqual, createHash } from 'node:crypto';
import { saltosDeProxy } from './config.js';

export const send = (res, code, body, headers = {}) => {
  const isStr = typeof body === 'string';
  res.writeHead(code, {
    'Content-Type': isStr ? 'text/plain; charset=utf-8' : 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...headers
  });
  res.end(isStr ? body : JSON.stringify(body));
};

/**
 * Como `send`, mas para GET público cacheável: calcula um ETag fraco do corpo e responde 304 quando o cliente
 * (ou o Cloudflare, ao revalidar) já tem a mesma versão. Poupa o download do JSON; a consulta ao banco ainda roda.
 */
export const sendCacheavel = (req, res, body, headers = {}) => {
  const texto = JSON.stringify(body);
  const etag = 'W/"' + createHash('sha1').update(texto).digest('base64url') + '"';
  const h = { 'Content-Type': 'application/json; charset=utf-8', 'X-Content-Type-Options': 'nosniff', ETag: etag, ...headers };
  const inm = req.headers['if-none-match'];
  if (inm && inm.split(',').some((v) => v.trim() === etag)) { res.writeHead(304, h); return res.end(); }
  res.writeHead(200, h);
  res.end(texto);
};

export const readBody = (req, max = 20_000) => new Promise((resolve, reject) => {
  let size = 0; const chunks = [];
  req.on('data', (c) => { size += c.length; if (size > max) { reject(new Error('too-large')); req.destroy(); } else chunks.push(c); });
  req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
  req.on('error', reject);
});

/** Lê o corpo como bytes (Buffer), até `max`. Estoura com Error('too-large') e encerra a conexão. */
export const readBodyBuffer = (req, max) => new Promise((resolve, reject) => {
  let size = 0; const chunks = [];
  req.on('data', (c) => { size += c.length; if (size > max) { reject(new Error('too-large')); req.destroy(); } else chunks.push(c); });
  req.on('end', () => resolve(Buffer.concat(chunks)));
  req.on('error', reject);
});

/** Lê o corpo como JSON. Devolve undefined se inválido (quem chama responde 400 com a mensagem do seu formato). */
export const lerJson = async (req) => {
  try { return JSON.parse(await readBody(req)); } catch { return undefined; }
};

export const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);

/** Como clean, mas mantém as quebras de linha (texto da Memepédia: listas "- item" e parágrafos). \r\n vira \n,
 *  espaço antes da quebra sai e 3+ quebras seguidas viram 2. Os outros caracteres de controle viram espaço. */
export const cleanTexto = (v, max) => String(v ?? '')
  .replace(/\r\n?/g, '\n')
  .replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ')
  .replace(/[ \t]+\n/g, '\n')
  .replace(/\n{3,}/g, '\n\n')
  .trim().slice(0, max);

// rate limit simples em memória: janela de 10 min por chave (ex.: "f:<ip>")
// Guarda no máximo max+1 marcas por chave: quem insiste continua bloqueado, mas não enche a memória (antes era 1 por tentativa).
const hits = new Map();
export const limited = (chave, max = 8) => {
  const now = Date.now(), win = 10 * 60_000;
  const list = (hits.get(chave) || []).filter((t) => now - t < win);
  list.push(now);
  if (list.length > max + 1) list.splice(0, list.length - (max + 1));
  hits.set(chave, list);
  return list.length > max;
};
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (!v.some((t) => now - t < 600_000)) hits.delete(k); }, 600_000).unref();

const PARECE_IP = /^[0-9a-fA-F:.]{2,45}$/;
const limpaIp = (v) => String(v || '').trim().replace(/^::ffff:/i, '');

/**
 * IP do cliente. O X-Forwarded-For é uma lista que CADA proxy acrescenta à direita; o que está à esquerda
 * pode ser forjado pelo cliente. Na cadeia cliente -> Cloudflare -> Traefik -> API, o Cloudflare acrescenta o IP real
 * do cliente e o Traefik acrescenta o IP da borda do Cloudflare, então o IP do cliente é o item na posição `saltos`
 * contando a partir da DIREITA (saltos = 2 => penúltimo). Itens à esquerda são ignorados.
 * Cadeia com menos itens que o esperado: usa o último (o mais próximo de nós). Sem cabeçalho, item inválido
 * ou saltos = 0: IP do socket.
 */
export function extrairIp(req, saltos = 2) {
  const socket = limpaIp(req.socket?.remoteAddress);
  if (!(saltos >= 1)) return socket;
  const itens = String(req.headers['x-forwarded-for'] || '').split(',').map(limpaIp).filter(Boolean);
  if (!itens.length) return socket;
  const escolhido = itens.length >= saltos ? itens[itens.length - saltos] : itens[itens.length - 1];
  return PARECE_IP.test(escolhido) ? escolhido : socket;
}

const SALTOS = saltosDeProxy(); // lido uma vez, na subida
export const ipDe = (req) => extrairIp(req, SALTOS);

export function ehAdmin(req, adminToken) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!adminToken || !token) return false;
  const a = Buffer.from(token), b = Buffer.from(adminToken);
  return a.length === b.length && timingSafeEqual(a, b);
}
