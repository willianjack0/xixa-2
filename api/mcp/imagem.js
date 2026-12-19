// Imagens vindas do MCP: detecção pelos BYTES (nunca pelo nome nem pelo Content-Type), dimensões e download seguro contra SSRF.
import { ipProibido, urlPermitida, lookupSeguro, baixarUrl } from '../lib/rede-segura.js';

export const MAX_BYTES = 5 * 1024 * 1024;

// ---------- tipo e tamanho pelos bytes ----------
export function detectarImagem(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 16) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: 'jpg', tipo: 'image/jpeg', ...dimJpeg(buf) };
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: 'png', tipo: 'image/png', largura: buf.readUInt32BE(16), altura: buf.readUInt32BE(20) };
  if (buf.subarray(0, 4).toString('latin1') === 'RIFF' && buf.subarray(8, 12).toString('latin1') === 'WEBP') return { ext: 'webp', tipo: 'image/webp', ...dimWebp(buf) };
  return null;
}
function dimJpeg(b) {
  let i = 2;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) { i++; continue; }
    const m = b[i + 1];
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { altura: b.readUInt16BE(i + 5), largura: b.readUInt16BE(i + 7) };
    i += 2 + b.readUInt16BE(i + 2);
  }
  return { largura: null, altura: null };
}
function dimWebp(b) {
  const f = b.subarray(12, 16).toString('latin1');
  if (f === 'VP8X' && b.length >= 30) return { largura: 1 + b.readUIntLE(24, 3), altura: 1 + b.readUIntLE(27, 3) };
  if (f === 'VP8 ' && b.length >= 30) return { largura: b.readUInt16LE(26) & 0x3fff, altura: b.readUInt16LE(28) & 0x3fff };
  if (f === 'VP8L' && b.length >= 25) { const v = b.readUInt32LE(21); return { largura: 1 + (v & 0x3fff), altura: 1 + ((v >> 14) & 0x3fff) }; }
  return { largura: null, altura: null };
}

// ---------- SSRF: nada de rede interna (regras em ../lib/rede-segura.js, as mesmas do envio por link) ----------
export { ipProibido, urlPermitida, lookupSeguro };

/**
 * Baixa uma imagem de uma URL pública: até 3 redirecionamentos (cada um revalidado), 15 s, no máximo MAX_BYTES; o endereço é
 * conferido na hora da conexão. Devolve o Buffer; lança Error com mensagem em pt-BR (segura para mostrar à IA) se algo não valer.
 */
export async function baixarImagem(bruta, { maxBytes = MAX_BYTES, timeoutMs = 15_000, lookup = lookupSeguro, validarUrl = urlPermitida } = {}) {
  const r = await baixarUrl(bruta, { maxBytes, timeoutMs, lookup, validarUrl, userAgent: 'naosalvo-mcp/1.0' });
  return r.buffer;
}
