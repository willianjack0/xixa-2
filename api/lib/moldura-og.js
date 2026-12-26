// Imagem da prévia de link dos verbetes da Memepédia (issue #330): a imagem do meme encaixada na moldura do Subversivo011 (#359).
// Moldura 1200x630 com a janela transparente; a imagem fica embaixo, inteira e sem esticar, e a sobra leva a cor da janela.
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { criarSemaforo } from './semaforo.js';

export const LARGURA = 1200, ALTURA = 630;
export const JANELA = Object.freeze({ x: 340, y: 28, largura: 520, altura: 500, cor: '#0b2a3a' });
const VERSAO = 1; // mudou a moldura ou a composição: suba, para o endereço (?v=) mudar e as redes buscarem de novo
const LIMITE_PIXELS = 40_000_000;
const MAX_GUARDADAS = 60; // ~100 KB cada

let moldura;
const lerMoldura = () => (moldura ||= readFile(new URL('../data/og/moldura-memepedia.png', import.meta.url)).catch((e) => { moldura = null; throw e; }));

/** Versão curta para o endereço da imagem: muda quando muda a imagem do verbete ou a moldura. */
export const versaoDaPrevia = (fonte) => createHash('sha1').update(`${VERSAO}|${fonte}`).digest('hex').slice(0, 10);

/** Tira as tarjas pretas da miniatura do YouTube (4:3 com o vídeo no meio). Se sobrar pouco, a cena é que é escura: fica como veio. */
async function semTarjas(buf) {
  try {
    const { data, info } = await sharp(buf, { limitInputPixels: LIMITE_PIXELS }).trim({ background: '#000', threshold: 24 }).png().toBuffer({ resolveWithObject: true });
    return info.width >= 150 && info.height >= 150 ? data : buf;
  } catch { return buf; }
}

/** Buffer da imagem do meme -> JPEG 1200x630 com a moldura. */
export async function comporMoldura(buf, { tarjas = false } = {}) {
  const [arte, entrada] = await Promise.all([lerMoldura(), tarjas ? semTarjas(buf) : buf]);
  const janela = await sharp(entrada, { limitInputPixels: LIMITE_PIXELS, animated: false }).rotate()
    .resize(JANELA.largura, JANELA.altura, { fit: 'contain', background: JANELA.cor }).flatten({ background: JANELA.cor }).png().toBuffer();
  return sharp({ create: { width: LARGURA, height: ALTURA, channels: 3, background: JANELA.cor } })
    .composite([{ input: janela, left: JANELA.x, top: JANELA.y }, { input: arte, left: 0, top: 0 }])
    .jpeg({ quality: 84, mozjpeg: true }).toBuffer();
}

/** Compõe com memória das últimas imagens, um trabalho só por imagem e no máximo 2 ao mesmo tempo (fila cheia: FilaCheia). */
export function criarPrevias({ baixar, max = MAX_GUARDADAS }) {
  const guardadas = new Map(); // fonte -> Promise<Buffer>
  const vagas = criarSemaforo(2, { maxEspera: 20 });
  return {
    tem: (fonte) => guardadas.has(fonte),
    async pegar(fonte, opcoes) {
      let p = guardadas.get(fonte);
      if (p) guardadas.delete(fonte); // volta para o fim: a menos usada sai primeiro
      else p = vagas.rodar(async () => comporMoldura(await baixar(fonte), opcoes));
      guardadas.set(fonte, p);
      if (guardadas.size > max) guardadas.delete(guardadas.keys().next().value);
      try { return await p; } catch (e) { if (guardadas.get(fonte) === p) guardadas.delete(fonte); throw e; }
    }
  };
}
