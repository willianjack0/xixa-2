// Compartilhar no Discord: permissões dos canais, ordem, envio pelo bot e o modo sem bot.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';
import { canaisPara, lerConfigBot, SERVIDOR_PADRAO } from '../lib/discord-bot.js';
import { limparTexto } from '../routes/discord.js';

const G = SERVIDOR_PADRAO, V = 1 << 10, E = 1 << 11, X = 1 << 15, T = String(V | E | X);
const SERV = { id: G, name: 'Xet', owner_id: '99999', roles: [{ id: G, permissions: T }, { id: '70001', permissions: '0' }, { id: '70002', permissions: String(1 << 3) }] };
const c = (id, name, position, o = {}) => ({ id, name, position, type: 0, parent_id: null, permission_overwrites: [], ...o });
const CANAIS = [c('80010', 'Texto', 1, { type: 4 }), c('80003', 'geral', 1, { parent_id: '80010' }), c('80002', 'memes', 0, { parent_id: '80010' }), c('80001', 'avisos', 5, { type: 5 }), c('80004', 'voz', 0, { type: 2 }),
  c('80005', 'equipe', 2, { permission_overwrites: [{ id: G, type: 0, deny: String(V), allow: '0' }, { id: '70001', type: 0, deny: '0', allow: String(V) }] }),
  c('80006', 'so-leitura', 3, { permission_overwrites: [{ id: G, type: 0, deny: String(E), allow: '0' }] })];
const membro = (id, roles = []) => ({ user: { id }, roles }), nomes = (m) => canaisPara(SERV, CANAIS, m).map((x) => x.nome);

test('canais: só texto e anúncios onde a pessoa e o bot podem ver, escrever e anexar; na ordem do Discord', () => {
  assert.deepEqual(nomes([membro('11111')]), ['avisos', 'memes', 'geral']);
  assert.deepEqual(nomes([membro('11111', ['70001'])]), ['equipe', 'avisos', 'memes', 'geral'], 'cargo libera o canal da equipe');
  assert.deepEqual(nomes([membro('11111', ['70001']), membro('22222')]), ['avisos', 'memes', 'geral'], 'o bot também precisa poder');
  assert.equal(nomes([membro('11111', ['70002'])]).length, 5, 'administrador vê todos'); assert.equal(nomes([membro('99999')]).length, 5, 'dono também');
});
test('configuração e texto: token só por arquivo fora de teste; sem arquivo não derruba; menções e formatação viram texto', () => {
  assert.deepEqual(lerConfigBot({ NODE_ENV: 'production', DB_NAME: 'naosalvo', DISCORD_BOT_TOKEN: 'x' }), { token: '', guildId: G });
  assert.equal(lerConfigBot({ DISCORD_BOT_TOKEN_FILE: '/nao/existe' }).token, '');
  assert.equal(limparTexto('oi\n**@everyone** <@1>'), 'oi \\*\\*@everyone\\*\\* \\<@1\\>'); assert.equal(limparTexto('x'.repeat(900)).length, 300);
});

const skip = semBanco(); let db, s, s0; const pedidos = []; let msgs = [];
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(40)]);
const falso = async (url, o = {}) => { const p = String(url).replace('https://discord.com/api/v10', ''); pedidos.push([o.method || 'GET', p, o.headers.Authorization]); const J = (b, st = 200) => new Response(JSON.stringify(b), { status: st });
  if (p === '/guilds/' + G) return J(SERV); if (p === `/guilds/${G}/channels`) return J(CANAIS); if (p === '/users/@me') return J({ id: '22222' }); if (p === `/guilds/${G}/members/22222`) return J(membro('22222'));
  if (p === `/guilds/${G}/members/11111`) return J(membro('11111')); if (/members/.test(p)) return J({}, 404);
  if (/^\/channels\/80002\/messages$/.test(p)) { msgs.push({ corpo: JSON.parse(o.body.get('payload_json')), arq: o.body.get('files[0]') }); return J({ id: '90001' }); } return J({}, 403); };
before(async () => { if (skip) return; db = await bancoDeTeste({ seed: true }); const a = { pool: db.pool, autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) };
  s = await servidor(db.pool, { ...a, auth: { bot: { token: 'segredo', guildId: G }, fetch: falso } }); s0 = await servidor(db.pool, { ...a, auth: { bot: { token: '', guildId: G }, fetch: falso } });
  for (const [u, d] of [['membro', '11111'], ['fora', '33333'], ['semdc', null]]) { await s.get('/api/carteira', { headers: { 'X-Test-User': u } }); if (d) await db.pool.query("INSERT INTO contas_oauth (usuario_id, provedor, provedor_id) SELECT id, 'discord', $2 FROM usuarios WHERE apelido = $1", [u, d]); } });
after(async () => { if (skip) return; await s.fechar(); await s0.fechar(); await db.fechar(); });
const canais = async (x, u) => (await x.get('/api/discord/canais', { headers: { 'X-Test-User': u } })).json;
const mandar = async (x, u, q, corpo = PNG, tipo = 'image/png') => { const r = await fetch(x.base + '/api/discord/compartilhar' + q, { method: 'POST', body: corpo, headers: { 'X-Test-User': u, 'Content-Type': tipo } }); return { status: r.status, json: await r.json() }; };

test('rotas: lista os canais, publica no escolhido e recusa canal sem permissão, arquivo falso e quem não é membro', { skip }, async () => {
  const l = await canais(s, 'membro'); assert.equal(l.ativo, true); assert.deepEqual(l.servidor, { id: G, nome: 'Xet' }); assert.deepEqual(l.canais.map((x) => x.nome), ['avisos', 'memes', 'geral']); assert.equal(l.canais[1].categoria, 'Texto');
  assert.deepEqual([(await canais(s, 'fora')).membro, (await canais(s, 'semdc')).membro], [false, false]);
  const r = await mandar(s, 'membro', '?canal=80002&texto=' + encodeURIComponent('Desbloqueei @everyone'));
  assert.equal(r.status, 200, JSON.stringify(r.json)); assert.equal(r.json.caminho, `${G}/80002/90001`);
  assert.equal(msgs[0].corpo.content, '<@11111> Desbloqueei @everyone'); assert.deepEqual(msgs[0].corpo.allowed_mentions, { parse: [] }); assert.equal(msgs[0].arq.name, 'naosalvo.png');
  assert.equal((await mandar(s, 'membro', '?canal=80005')).status, 403); assert.equal((await mandar(s, 'membro', '?canal=80002', Buffer.from('<html>'))).status, 415); assert.equal((await mandar(s, 'fora', '?canal=80002')).status, 403); assert.equal((await mandar(s, 'membro', '?canal=abc')).status, 422);
  assert.equal(msgs.length, 1); assert.ok(pedidos.every((p) => p[2] === 'Bot segredo')); assert.equal((await s.get('/api/discord/canais')).status, 401);
});
test('sem bot configurado: avisa que está desligado e não chama o Discord', { skip }, async () => {
  const n = pedidos.length; assert.deepEqual(await canais(s0, 'membro'), { ativo: false, servidor: { id: G }, canais: [] }); assert.equal((await mandar(s0, 'membro', '?canal=80002')).status, 503); assert.equal(pedidos.length, n);
});
