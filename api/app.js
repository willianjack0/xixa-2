// Monta a aplicação HTTP: roteador + módulos de rotas por assunto (api/routes/).
// Separado do server.js para os testes subirem a API com um pool próprio, sem migrar nem abrir a porta 3000.
import http from 'node:http';
import { criarRouter } from './lib/router.js';
import { criarProntas } from './lib/prontas.js';
import saude from './routes/saude.js';
import acervo from './routes/acervo.js';
import contribuidores from './routes/contribuidores.js';
import votos from './routes/votos.js';
import feedback from './routes/feedback.js';
import comentarios from './routes/comentarios.js';
import links from './routes/links.js';
import yt from './routes/yt.js';
import capa from './routes/capa.js';
import admin from './routes/admin.js';
import adminUsuarios from './routes/admin-usuarios.js';
import adminAcervo from './routes/admin-acervo.js';
import envios from './routes/envios.js';
import arteCarta from './routes/arte-carta.js';
import adminMcp from './routes/admin-mcp.js';
import adminUploads from './routes/admin-uploads.js';
import mcp from './routes/mcp.js';
import economia from './routes/economia.js';
import trocas from './routes/trocas.js';
import bafo from './routes/bafo.js';
import authRotas from './routes/auth.js';
import sobedesce from './routes/sobedesce.js';
import analytics from './routes/analytics.js';
import memepedia from './routes/memepedia.js';
import adminMemepedia from './routes/admin-memepedia.js';
import adminMudancas from './routes/admin-mudancas.js';
import perfis from './routes/perfis.js';
import og from './routes/og.js';
import conta from './routes/conta.js';
import videosBloqueados from './routes/videos-bloqueados.js';
import conquistas from './routes/conquistas.js';
import sobre from './routes/sobre.js';
import erros from './routes/erros.js';
import notificacoes from './routes/notificacoes.js';
import personalidades from './routes/personalidades.js';
import textos from './routes/textos.js';
import discordRotas from './routes/discord.js';
import jogos from './routes/jogos.js';
import novidades from './routes/novidades.js';
import retrospectiva from './routes/retrospectiva.js';
import tweets from './routes/tweets.js';
import seguranca from './routes/seguranca.js';

// auth = { discord: config | null, fetch, cookieSecure, origemSite }  (ver routes/auth.js e auth/discord.js)
export function criarApp({ pool, adminToken = '', chaveHmac = '', ytKey = '', autenticar = null, auth = {}, acessos = null, segurancaChave = '', guardarProntas = false } = {}) {
  const cfgAuth = { discord: null, fetch: globalThis.fetch, cookieSecure: true, origemSite: '', ...auth };
  const prontas = criarProntas({ ligada: guardarProntas });
  const router = criarRouter({ pool, adminToken, autenticar, acessos, extras: { ytKey, auth: cfgAuth, chaveHmac: chaveHmac || adminToken, segurancaChave, prontas } });
  for (const modulo of [saude, personalidades, textos, discordRotas, jogos, novidades, retrospectiva, tweets, videosBloqueados, acervo, contribuidores, votos, feedback, comentarios, links, yt, capa, authRotas, conta, economia, trocas, bafo, sobedesce, analytics, memepedia, adminMemepedia, perfis, conquistas, sobre, erros, notificacoes, og, admin, adminUsuarios, adminAcervo, envios, arteCarta, adminMcp, adminUploads, adminMudancas, mcp, seguranca]) modulo(router);
  return { router, server: http.createServer((req, res) => {
    res.on('finish', () => prontas.mudou(req.method, String(req.url).split('?')[0], res.statusCode));
    return router.tratar(req, res);
  }) };
}
