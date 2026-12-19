// Baixa uma imagem por link (para o envio e o painel aceitarem "colar o link da imagem"), com proteção contra SSRF
// (lib/rede-segura.js): só http(s), porta padrão, nenhum endereço interno em nenhuma forma, conferido NA HORA DA CONEXÃO
// (vale contra DNS rebinding), no máximo 3 redirecionamentos (cada um conferido de novo), 10 MB e 10 s. A falha de rede não
// diz nada sobre o destino (nem o status que o site respondeu). Qualquer formato que o sharp lê (gif, avif, bmp, tiff…)
// vira PNG estático antes de ir para otimizarImagem (que só aceita jpeg, png e webp).
import sharp from 'sharp';
import { ErroImagem } from './imagens.js';
import { detectarImagem } from '../mcp/imagem.js';
import { baixarUrl, lookupSeguro, urlPermitida, ErroRede } from './rede-segura.js';

export const MAX_BAIXAR = 10 * 1024 * 1024;
let rede = { lookup: lookupSeguro, validarUrl: urlPermitida };
/** Teste: troca o lookup (DNS na hora da conexão) e/ou o validador de URL. Sem argumentos, volta ao padrão. */
export function usarRedeImagem({ lookup, validarUrl } = {}) { rede = { lookup: lookup || lookupSeguro, validarUrl: validarUrl || urlPermitida }; }

/** Devolve um Buffer (jpeg, png ou webp) pronto para otimizarImagem, ou lança ErroImagem com mensagem em pt-BR. */
export async function baixarImagem(link, { tempo = 10000 } = {}) {
  let r;
  try {
    r = await baixarUrl(String(link || '').trim(), { maxBytes: MAX_BAIXAR, timeoutMs: tempo, ...rede });
  } catch (e) {
    if (!(e instanceof ErroRede)) throw new ErroImagem('não consegui baixar a imagem desse link');
    if (/^url inválida/.test(e.message) || /redirecionamento aponta/.test(e.message)) throw new ErroImagem('esse endereço não é aceito (use o link http(s) público da imagem)');
    if (/^tempo esgotado/.test(e.message)) throw new ErroImagem('o site da imagem demorou demais');
    if (/^redirecionamentos demais/.test(e.message)) throw new ErroImagem('o link redireciona demais');
    throw new ErroImagem(e.message);
  }
  if (r.tipo && !r.tipo.startsWith('image/') && !r.tipo.startsWith('application/octet-stream')) throw new ErroImagem('esse link não é de uma imagem (abra a imagem e copie o endereço dela)');
  const buf = r.buffer;
  if (!buf.length) throw new ErroImagem('a imagem veio vazia');
  if (detectarImagem(buf)) return buf;
  try { return await sharp(buf, { limitInputPixels: 40_000_000, animated: false }).png().toBuffer(); } catch { throw new ErroImagem('esse link não é de uma imagem que eu consiga ler'); }
}
