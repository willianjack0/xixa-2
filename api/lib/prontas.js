// Respostas públicas prontas na memória (texto, ETag e gzip): a lista de memes é a mesma para todo mundo, e montar os mais de mil
// memes a cada pedido fazia o site esperar. Vale por pouco tempo e é jogada fora assim que alguém grava qualquer coisa (ver `mudou`),
// então quem publica um meme vê o resultado na hora. Desligada por padrão: só o servidor de verdade liga (server.js), os testes não.
import { createHash } from 'node:crypto';
import { gzip } from 'node:zlib';
import { promisify } from 'node:util';

const comprimir = promisify(gzip);
// gravações que não mudam o que fica guardado aqui e acontecem o tempo todo (contadores, votos, visita do dia…)
const NAO_MUDA = /^\/api\/(nav|eventos|erros|votos|visita|comentarios|jogos|alertas|notificacoes|pacotes|conquistas|feedback)(\/|$)/;

export function criarProntas({ ligada = false } = {}) {
  const M = new Map();
  return {
    /** Chamado depois de cada pedido atendido: gravou alguma coisa que pode aparecer na lista, começa de novo. */
    mudou(metodo, caminho, status) { if (M.size && !/^(GET|HEAD|OPTIONS)$/.test(metodo) && status < 400 && !NAO_MUDA.test(caminho)) M.clear(); },
    /** Responde o que `montar()` devolve, guardando por `segundos`. Pedidos iguais ao mesmo tempo esperam a mesma montagem. */
    async responder(req, res, chave, segundos, montar, headers = {}) {
      let p = ligada ? M.get(chave) : null;
      if (p && Date.now() - p.em > segundos * 1000) p = null;
      if (!p) {
        p = { em: Date.now(), r: (async () => {
          const texto = JSON.stringify(await montar());
          return { texto, etag: 'W/"' + createHash('sha1').update(texto).digest('base64url') + '"', gz: ligada && texto.length > 2048 ? await comprimir(texto) : null };
        })() };
        if (ligada) { if (M.size > 60) M.clear(); M.set(chave, p); const eu = p; p.r.catch(() => { if (M.get(chave) === eu) M.delete(chave); }); }
      }
      const { texto, etag, gz } = await p.r;
      const h = { 'Content-Type': 'application/json; charset=utf-8', 'X-Content-Type-Options': 'nosniff', ETag: etag, ...headers };
      const inm = req.headers['if-none-match'];
      if (inm && inm.split(',').some((v) => v.trim() === etag)) { res.writeHead(304, h); return res.end(); }
      if (gz && /\bgzip\b/.test(String(req.headers['accept-encoding'] || ''))) { res.writeHead(200, { ...h, 'Content-Encoding': 'gzip', 'Content-Length': gz.length, Vary: 'Accept-Encoding' }); return res.end(gz); }
      res.writeHead(200, h); res.end(texto);
    }
  };
}
