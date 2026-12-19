// Download de URL externa sem deixar o servidor "espiar" a rede interna (SSRF). Usado pelo envio/painel ("colar o link da
// imagem") e pelo MCP. Três regras:
//  1. ipProibido reconhece QUALQUER forma de endereço interno (IPv4, IPv6, IPv4 escondido em IPv6 como [::ffff:7f00:1],
//     NAT64, 6to4, Teredo…), usando o net.BlockList do Node em vez de comparar texto.
//  2. O endereço é conferido NA HORA DA CONEXÃO (lookupSeguro no http.request): o IP checado é o mesmo IP usado, então um
//     domínio que responde "público" numa consulta e "interno" na seguinte (DNS rebinding) não passa. Link com IP direto
//     não passa pelo lookup e é conferido por urlPermitida, assim como cada redirecionamento.
//  3. Falha de rede não conta nada sobre o destino: status remoto, conexão recusada, DNS ou destino interno viram a mesma
//     mensagem (o detalhe fica em e.detalhe, só para log).
import dns from 'node:dns';
import net from 'node:net';
import http from 'node:http';
import https from 'node:https';

// duas listas separadas: o BlockList compara IPv4 com regras IPv6 convertendo para ::ffff:x, então misturar as duas famílias
// numa lista só faria uma regra ::ffff:0:0/96 bloquear todo IPv4. O IPv4 mapeado é extraído à mão (ipv4Embutido).
const BLOQUEIO_V4 = new net.BlockList();
const BLOQUEIO_V6 = new net.BlockList();
for (const [ip, prefixo] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12],
  ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24],
  ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4]
]) BLOQUEIO_V4.addSubnet(ip, prefixo, 'ipv4');
for (const [ip, prefixo] of [
  ['::', 96], //            não especificado, loopback e o antigo "IPv4 compatível" (::7f00:1)
  ['64:ff9b::', 96], ['64:ff9b:1::', 48], // NAT64
  ['100::', 64], //         descarte
  ['2001::', 23], //        blocos de protocolo da IETF (inclui Teredo 2001::/32)
  ['2001:db8::', 32], //    documentação
  ['2002::', 16], //        6to4 (embute um IPv4)
  ['fc00::', 7], ['fe80::', 10], ['fec0::', 10], ['ff00::', 8] // privados, link-local, site-local antigo e multicast
]) BLOQUEIO_V6.addSubnet(ip, prefixo, 'ipv6');

/** true para qualquer endereço que não seja público na internet (e para o que nem é IP: não confie). */
export function ipProibido(ip) {
  const v = net.isIP(String(ip || ''));
  if (!v) return true;
  if (v === 4) return BLOQUEIO_V4.check(ip, 'ipv4');
  const v4 = ipv4Embutido(ip);
  if (v4) return BLOQUEIO_V4.check(v4, 'ipv4');
  return BLOQUEIO_V6.check(ip, 'ipv6');
}

/** IPv4 mapeado em IPv6 (::ffff:a.b.c.d, em qualquer grafia) → 'a.b.c.d'; senão null. A URL normaliza a grafia para hexadecimal. */
function ipv4Embutido(ip6) {
  let h;
  try { h = new URL(`http://[${ip6}]/`).hostname.slice(1, -1); } catch { return null; }
  const m = /^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(h);
  if (!m) return null;
  const a = parseInt(m[1], 16), b = parseInt(m[2], 16);
  return `${a >> 8}.${a & 255}.${b >> 8}.${b & 255}`;
}

/** URL aceitável para baixar: http(s), portas 80/443, sem usuário/senha, sem IP interno nem nome de rede local. Devolve URL ou null. */
export function urlPermitida(bruta) {
  let u;
  try { u = new URL(String(bruta)); } catch { return null; }
  if (!/^https?:$/.test(u.protocol) || u.username || u.password) return null;
  const porta = u.port ? Number(u.port) : (u.protocol === 'https:' ? 443 : 80);
  if (![80, 443].includes(porta)) return null;
  const host = u.hostname.replace(/^\[|\]$/g, '').replace(/\.+$/, '').toLowerCase();
  if (!host) return null;
  if (net.isIP(host)) return ipProibido(host) ? null : u;
  if (!host.includes('.') || /\.(local|internal|localhost|lan|home|corp|intranet)$/.test(host)) return null;
  return u;
}

/** Monta um lookup para http(s).request que recusa a conexão se QUALQUER endereço resolvido for interno. */
export function criarLookupSeguro(resolver = dns.lookup) {
  return function lookupSeguro(host, opcoes, cb) {
    if (typeof opcoes === 'function') { cb = opcoes; opcoes = {}; }
    const op = typeof opcoes === 'object' && opcoes ? opcoes : { family: opcoes };
    resolver(host, { ...op, all: true }, (err, enderecos) => {
      if (err) return cb(err);
      if (!Array.isArray(enderecos) || !enderecos.length || enderecos.some((e) => ipProibido(e.address))) {
        const e = new Error('destino não permitido'); e.code = 'EDESTINO'; return cb(e);
      }
      return op.all ? cb(null, enderecos) : cb(null, enderecos[0].address, enderecos[0].family);
    });
  };
}
export const lookupSeguro = criarLookupSeguro();

export class ErroRede extends Error {
  constructor(mensagem, detalhe) { super(mensagem); this.name = 'ErroRede'; this.detalhe = detalhe || mensagem; }
}
export const MSG_FALHA = 'não consegui baixar a imagem desse link';

/**
 * Baixa uma URL pública: até 3 redirecionamentos (cada um revalidado), timeoutMs no total, no máximo maxBytes.
 * Devolve { buffer, tipo } (tipo = Content-Type em minúsculas). Lança ErroRede com mensagem em pt-BR segura para mostrar.
 */
export async function baixarUrl(bruta, { maxBytes, timeoutMs = 10_000, lookup = lookupSeguro, validarUrl = urlPermitida, userAgent = 'Mozilla/5.0 (compatible; naosalvo)' } = {}) {
  const mb = Math.round(maxBytes / (1024 * 1024));
  let atual = validarUrl(bruta);
  if (!atual) throw new ErroRede('url inválida ou não permitida (só http/https público, portas 80 e 443)');
  const limite = Date.now() + timeoutMs;
  for (let salto = 0; salto <= 3; salto++) {
    const r = await pedir(atual, { maxBytes, mb, restante: limite - Date.now(), lookup, userAgent });
    if (r.redirecionar) {
      let prox = null;
      try { prox = validarUrl(new URL(r.redirecionar, atual).href); } catch { /* location inválido */ }
      if (!prox) throw new ErroRede('o redirecionamento aponta para um destino não permitido');
      atual = prox; continue;
    }
    return r;
  }
  throw new ErroRede('redirecionamentos demais');
}

function pedir(u, { maxBytes, mb, restante, lookup, userAgent }) {
  return new Promise((resolve, reject) => {
    if (restante <= 0) return reject(new ErroRede('tempo esgotado ao baixar a imagem'));
    let fim = false;
    const falhar = (e) => { if (!fim) { fim = true; clearTimeout(relogio); reject(e); } };
    const modulo = u.protocol === 'https:' ? https : http;
    // agent: false = conexão nova a cada pedido (nada de reaproveitar um socket aberto para outro destino)
    const req = modulo.request(u, { method: 'GET', lookup, agent: false, headers: { 'User-Agent': userAgent, Accept: 'image/*' } }, (res) => {
      if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location) {
        res.resume(); fim = true; clearTimeout(relogio); return resolve({ redirecionar: res.headers.location });
      }
      if (res.statusCode !== 200) { res.resume(); req.destroy(); return falhar(new ErroRede(MSG_FALHA, 'status ' + res.statusCode)); }
      if (Number(res.headers['content-length'] || 0) > maxBytes) { req.destroy(); return falhar(new ErroRede(`imagem maior que ${mb} MB`)); }
      const partes = []; let total = 0;
      res.on('data', (c) => { total += c.length; if (total > maxBytes) { req.destroy(); falhar(new ErroRede(`imagem maior que ${mb} MB`)); } else partes.push(c); });
      res.on('end', () => { if (!fim) { fim = true; clearTimeout(relogio); resolve({ buffer: Buffer.concat(partes), tipo: String(res.headers['content-type'] || '').toLowerCase() }); } });
      res.on('error', (e) => falhar(new ErroRede(MSG_FALHA, e.message)));
    });
    // o tempo vale para o pedido inteiro (conexão + corpo), não só para a inatividade do socket
    const relogio = setTimeout(() => { req.destroy(); falhar(new ErroRede('tempo esgotado ao baixar a imagem')); }, Math.min(restante, 15_000));
    req.on('error', (e) => falhar(new ErroRede(MSG_FALHA, e.code === 'EDESTINO' ? 'destino interno' : e.message)));
    req.end();
  });
}
