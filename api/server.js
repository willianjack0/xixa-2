// API do Não Salvo — Node puro + pg. Segredos via *_FILE (Docker secrets).
// Rotas por assunto em routes/, roteador em lib/router.js, montagem em app.js.
import { avisarRevisao } from './retrospectiva/servico.js';
import { migrar, segredo, criarPoolDoAmbiente } from './migrate.js';
import { criarApp } from './app.js';
import { criarAutenticadorStub } from './auth-stub.js';
import { criarAutenticador } from './auth/autenticador.js';
import { lerConfigDiscord } from './auth/discord.js';
import { lerConfigBot } from './lib/discord-bot.js';
import { virarDia } from './jogos/servico.js';
import { limparExpiradas } from './auth/sessao.js';
import { agendarLimpezaEventosIp } from './lib/limpeza.js';
import { agendarLimpezaArtes } from './lib/limpeza-arte.js';
import { criarColetor } from './lib/acessos.js';
import { configDoAmbiente, criarS3 } from './mcp/s3.js';
import { completarInstagram } from './lib/autor-meme.js';
import { completarImpressoes } from './lib/recusas.js';
import { semearMemepedia } from './lib/memepedia-acervo.js';

// falha ANTES de tocar no banco se o stub estiver ligado fora da allowlist (ver auth-stub.js)
const stub = criarAutenticadorStub();

const pool = criarPoolDoAmbiente();

// esquema do banco: migrações numeradas em api/migrations/ (executor em migrate.js)
await migrar(pool);
// Memepédia: textos do acervo (pesquisados, com fonte) que ainda não foram publicados; nunca sobrescreve a comunidade
await semearMemepedia(pool);

// login com Discord: segredos só por arquivo (DISCORD_CLIENT_ID_FILE, DISCORD_CLIENT_SECRET_FILE, DISCORD_GUILD_ID_FILE)
const discord = lerConfigDiscord();
const bot = lerConfigBot(); // compartilhar no Discord: DISCORD_BOT_TOKEN_FILE (opcional)
console.log(bot.token ? 'compartilhar no Discord: bot configurado' : 'compartilhar no Discord: sem bot (o site copia a imagem e abre o servidor)');
const cookieSecure = process.env.COOKIE_SECURE !== '0'; // só desligue em teste/local sem HTTPS
const origemSite = process.env.SITE_ORIGIN || (discord ? new URL(discord.redirectUri).origin : '');
console.log(discord ? `login Discord: configurado (callback ${discord.redirectUri})` : 'login Discord: NÃO configurado (rotas /api/auth/discord respondem 503)');

// sessões expiradas: limpa na subida e a cada hora (a leitura já ignora as expiradas)
const limpar = () => limparExpiradas(pool).then((n) => n && console.log(`sessões expiradas removidas: ${n}`)).catch((e) => console.error('limpeza de sessões falhou:', e.message));
await limpar();
setInterval(limpar, 3_600_000).unref();

// jogos da página inicial: fecha o dia e paga o XP mesmo sem ninguém abrir o site
const virar = () => virarDia(pool).catch((e) => console.error('virada dos jogos falhou:', e.message));
await virar();
setInterval(virar, 600_000).unref();

// retrospectiva: em 20/11 avisa quem cuida dela para revisar
const revisao = () => avisarRevisao(pool).catch((e) => console.error('aviso da retrospectiva falhou:', e.message));
await revisao();
setInterval(revisao, 3_600_000).unref();

// imagens recusadas antes de o site guardar a impressão delas: completa aos poucos, para reconhecer quem mandar de novo
const impressoes = () => { const cfg = configDoAmbiente(); if (!cfg) return; const s3 = criarS3(cfg); return completarImpressoes(pool, (c) => s3.get(c)).then((n) => n && console.log(`impressões de imagens recusadas: ${n}`)).catch((e) => console.error('impressões das recusadas falharam:', e.message)); };
setTimeout(impressoes, 90_000).unref();

// memes do Instagram sem o @ de quem publicou: completa aos poucos, sem segurar a subida
const arrobas = () => completarInstagram(pool).then((n) => n && console.log(`@ do Instagram preenchidos: ${n}`)).catch((e) => console.error('@ do Instagram falhou:', e.message));
setTimeout(arrobas, 60_000).unref();
setInterval(arrobas, 6 * 3_600_000).unref();

const { server } = criarApp({
  pool,
  adminToken: segredo('ADMIN_TOKEN'),   // chave de emergência do /api/admin (a aposentar)
  chaveHmac: segredo('HMAC_KEY'),       // chave dos hashes (ip, visitante, banimento); sem ela cai no ADMIN_TOKEN
  ytKey: segredo('YT_API_KEY'), // opcional: sem chave, /api/yt-stats devolve {}
  autenticar: criarAutenticador({ stub, cookieSecure }), // sessão do login Discord; o stub só existe em dev/teste (allowlist)
  acessos: criarColetor({ pool }), // contagem por IP e conta (7 dias), para cruzar com o Cloudflare
  segurancaChave: segredo('SEGURANCA_KEY'), // opcional: sem ela a consulta por IP fica desligada
  guardarProntas: process.env.GUARDAR_PRONTAS !== '0', // lista de memes e links já montados na memória (lib/prontas.js)
  auth: { discord, cookieSecure, origemSite, bot }
});
agendarLimpezaEventosIp(pool); // apaga eventos_meme_ip antigos: já no boot e a cada 6h
agendarLimpezaArtes(pool, () => { const cfg = configDoAmbiente(); return cfg ? criarS3(cfg) : null; }); // artes pendentes: expira em 30 dias e apaga órfãos de pendentes/
server.listen(3000, () => console.log('naosalvo-api :3000'));
