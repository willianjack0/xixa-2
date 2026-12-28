// nãotwitter: leitura do link e da resposta do X, regras dos campos, envio → fila → museu, print só com admin, correção e +18.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';
import { lerLink, lerOembed, diaDoPost, validarTweet, usarBuscaTweet, consultarX } from '../lib/tweets.js';
import { existsSync, readFileSync } from 'node:fs';
import { htmlDoTweet, xmlDoMapa } from '../routes/og.js';

const skip = semBanco();
let db, s, n = 0;
const q = async (sql, v = []) => (await db.pool.query(sql, v)).rows;
const como = (u) => ({ headers: { 'X-Test-User': u } });
const ADM = { headers: { authorization: 'Bearer ' + 'token-de-teste' } };
const POST = (c, corpo, u) => s.post(c, corpo, como(u));
const img = () => `midias/envio-${String(++n).padStart(12, '0')}.webp`;
const oembed = (o = {}) => ({ author_name: 'Fulano &amp; Cia', author_url: 'https://twitter.com/fulano', html: `<blockquote class="twitter-tweet"><p lang="pt" dir="ltr">${o.p ?? 'Oi <a href="https://twitter.com/x">@amigo</a><br>tudo &quot;bem&quot;?'}</p>&mdash; Fulano (@fulano) <a href="https://twitter.com/fulano/status/1?ref_src=x">June 25, 2010</a></blockquote>\n` });
const CURTOS = {}; // link curto -> para onde aponta
const X = {}; // post_id -> resposta de mentira
before(async () => {
  usarBuscaTweet(async (u, o) => { const c = /^https:\/\/t\.co\/(\w+)$/.exec(u); if (c) { assert.equal(o.redirect, 'manual', 'não segue o link'); if (CURTOS[c[1]] === 'fora') throw new Error('sem rede'); return { status: 301, headers: new Headers(CURTOS[c[1]] ? { location: CURTOS[c[1]] } : {}) }; } const id = /status%2F(\d+)/.exec(u)[1], r = X[id]; if (!r) return { ok: false, status: 404 }; if (r === 'fora') throw new Error('sem rede'); return { ok: true, status: 200, json: async () => r }; });
  if (skip) return; db = await bancoDeTeste({ seed: true }); s = await servidor(db.pool, { adminToken: 'token-de-teste', autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) });
});
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });
async function pessoa(a, { xp = 0, papel = 'usuario' } = {}) {
  await s.get('/api/eu', como(a));
  const id = Number((await q('SELECT id FROM usuarios WHERE apelido = $1', [a]))[0].id);
  if (xp) { await q("INSERT INTO eventos_xp (usuario_id, valor, motivo, ref) VALUES ($1,$2,'teste',$3)", [id, xp, 'seed:' + a]); await q('UPDATE usuarios SET xp = xp + $2 WHERE id = $1', [id, xp]); }
  if (papel !== 'usuario') await q('UPDATE usuarios SET papel = $2 WHERE id = $1', [id, papel]);
}

test('link: aceita x.com e twitter.com, tira o rastreio e recusa o resto', () => {
  assert.deepEqual(lerLink('https://x.com/neymarjr/status/17029418162?5F=9u&s=46'), { usuario: 'neymarjr', post_id: '17029418162', url: 'https://x.com/neymarjr/status/17029418162' });
  assert.equal(lerLink('http://mobile.twitter.com/a_b/statuses/20/photo/1').post_id, '20');
  for (const r of ['https://x.com/neymarjr', 'https://x.com.golpe.com/a/status/1', 'https://golpe.com/?x.com/a/status/1', 'javascript:alert(1)', 'https://x.com/i/status/1', null, 5]) assert.equal(lerLink(r), null, String(r));
});

test('resposta do X: texto limpo, data certa e aviso de imagem', () => {
  assert.deepEqual(lerOembed(oembed(), '17029418162'), { nome: 'Fulano & Cia', usuario: 'fulano', texto: 'Oi @amigo\ntudo "bem"?', data: '2010-06-25', tem_imagem: false });
  const f = lerOembed(oembed({ p: 'olha isso <a href="https://t.co/a">pic.twitter.com/AbC1</a>' }), '17029418162'); assert.deepEqual([f.texto, f.tem_imagem], ['olha isso', true]);
  assert.equal(lerOembed(oembed({ p: '&lt;script&gt;' }), '1').texto, '<script>', 'vira texto; quem mostra escapa');
  assert.equal(lerOembed({ html: 'outra coisa' }, '1'), null); assert.equal(lerOembed(null, '1'), null);
  assert.equal(diaDoPost('1342622242329526277'), '2020-12-25', 'dia no horário do Brasil'); assert.equal(diaDoPost('17029418162'), null);
});

test('tweet que comenta outro: acha o citado pelo link curto; se o X não libera, avisa de quem era', async () => {
  const com = (t, c) => oembed({ p: `${t} <a href="https://t.co/${c}">https://t.co/${c}</a>` }), ver = (id) => consultarX(lerLink('https://x.com/a/status/' + id));
  Object.assign(CURTOS, { cit: 'https://twitter.com/beltrano/status/602', sumiu: 'https://twitter.com/Anitta/status/699', site: 'https://exemplo.com/x', eu: 'https://twitter.com/a/status/605/video/1', caiu: 'fora' });
  X[602] = { author_name: 'Beltrano', author_url: 'https://twitter.com/beltrano', html: '<blockquote><p>a pergunta <a href="https://t.co/z">https://t.co/z</a></p>x</blockquote>' };
  X[601] = com('resposta', 'cit'); let r = await ver(601); assert.deepEqual([r.texto, r.citado, r.citado_faltou], ['resposta', { nome: 'Beltrano', usuario: 'beltrano', texto: 'a pergunta' }, undefined]);
  X[603] = com('jogo cancelado', 'sumiu'); r = await ver(603); assert.deepEqual([r.texto, r.citado, r.citado_faltou], ['jogo cancelado', undefined, 'Anitta']);
  for (const [id, c] of [[604, 'site'], [605, 'eu'], [606, 'caiu'], [607, 'nada']]) { X[id] = com('leia', c); r = await ver(id); assert.deepEqual([r.texto, r.citado, r.citado_faltou], ['leia https://t.co/' + c, undefined, undefined], c); }
});

test('campos: o que veio do X não se troca; a equipe corrige nome e texto, nunca o @ e a data', () => {
  const x = { achou: true, nome: 'Real', usuario: 'real', texto: 'original', data: '2012-06-18' }, b = { modo: 'link', url: 'https://x.com/real/status/9', nome: 'Falso', usuario: 'falso', texto: 'trocado', data: '2020-01-01' };
  const u = validarTweet(b, { x }).dados; assert.deepEqual([u.nome, u.usuario, u.texto, u.data, u.conferido], ['Real', 'real', 'original', '2012-06-18', true]);
  const e = validarTweet({ ...b, lugar_de: null }, { x, equipe: true }).dados; assert.deepEqual([e.nome, e.usuario, e.texto, e.data], ['Falso', 'real', 'trocado', '2012-06-18']);
  const f = validarTweet({ modo: 'print', nome: '', usuario: 'com espaço', data: '1999-01-01' }).erros; assert.deepEqual(Object.keys(f).sort(), ['data', 'nome', 'print', 'texto', 'usuario']);
  const m = { modo: 'link', url: 'https://x.com/a/status/9', nome: 'A', texto: 't', data: '2012-02-02' };
  assert.equal(validarTweet(m).dados.conferido, false); assert.ok(validarTweet({ ...m, data: '2012-02-31' }).erros.data);
  assert.equal(validarTweet({ ...m, url: 'https://x.com/LitaRee_real/status/9', foto: 'tweets/foto-litaree-real.webp' }).dados.foto, 'tweets/foto-litaree-real.webp', 'a foto que já temos deste @'); assert.ok(validarTweet({ ...m, foto: 'tweets/foto-neymarjr.webp' }).erros.foto);
  assert.ok(validarTweet({ ...m, foto: 'https://golpe.com/a.png' }).erros.foto); assert.ok(validarTweet({ ...m, foto: 'tweets/a.webp' }).erros.foto); assert.ok(validarTweet({ ...m, foto: 'tweets/a.webp' }, { equipe: true }).dados);
  assert.ok(validarTweet({ ...m, lugar_de: 'x', memes: [] }, { equipe: true }).erros.lugar_de); assert.equal(validarTweet({ ...m, memes: ['x'], lugar_de: 'x' }).dados.lugar_de, null, 'só a equipe escolhe');
});

test('tweet citado: precisa dos três campos; vazio não conta', () => {
  const m = { modo: 'link', url: 'https://x.com/a/status/9', nome: 'A', texto: 't', data: '2012-02-02' };
  assert.deepEqual(validarTweet({ ...m, citado: { nome: 'B', usuario: '@b', texto: ' oi ' } }).dados.citado, { nome: 'B', usuario: 'b', texto: 'oi' });
  assert.equal(validarTweet({ ...m, citado: { nome: '', usuario: ' ', texto: '' } }).dados.citado, null); assert.ok(validarTweet({ ...m, citado: { nome: 'B', usuario: '', texto: 'x' } }).erros.citado);
});

test('contexto: opcional, com limite; a equipe salva tweet sem print', () => {
  const m = { modo: 'print', nome: 'N', usuario: 'n', texto: 't', data: '2012-01-02', print: 'midias/envio-000000000001.webp' };
  assert.equal(validarTweet(m).dados.contexto, null); assert.equal(validarTweet({ ...m, contexto: '  ' }).dados.contexto, null);
  assert.equal(validarTweet({ ...m, contexto: ' a\r\n\n\n\nb ' }).dados.contexto, 'a\n\nb'); assert.ok(validarTweet({ ...m, contexto: 'x'.repeat(1501) }).erros.contexto);
  assert.ok(validarTweet({ ...m, print: null }).erros.print); assert.ok(!validarTweet({ ...m, print: null }, { equipe: true }).erros);
});

test('categorias: "Tweets" e os formatos não se gravam; as outras precisam existir', async () => {
  const m = { modo: 'link', url: 'https://x.com/a/status/9', nome: 'A', texto: 't', data: '2012-02-02' };
  assert.deepEqual(validarTweet(m).dados.categorias, []); assert.deepEqual(validarTweet({ ...m, categorias: ['Tweets', 'Esportes', 'fotos', 'Esportes', 'TV'] }).dados.categorias, ['Esportes', 'TV']);
  assert.ok(validarTweet({ ...m, categorias: 'TV' }).erros.categorias); assert.ok(validarTweet({ ...m, categorias: [1] }).erros.categorias); assert.ok(validarTweet({ ...m, categorias: ['a', 'b', 'c', 'd', 'e', 'f', 'g'] }).erros.categorias);
});

test('X fora do ar ou tweet apagado: nunca quebra', async () => {
  X[501] = 'fora'; assert.deepEqual(await consultarX(lerLink('https://x.com/a/status/501')), { achou: false, motivo: 'fora_do_ar' });
  assert.deepEqual(await consultarX(lerLink('https://x.com/a/status/502')), { achou: false, motivo: 'nao_existe' });
});

test('menu Categorias: os números do servidor batem com a conta da página inicial (acervo + tweets), no site e na ala', { skip }, async () => {
  const [{ id }] = await q("SELECT id FROM memes WHERE status = 'publicado' AND categoria = 'TV' ORDER BY id LIMIT 1"), tw = await q("SELECT id FROM tweets WHERE status = 'publicado' AND lugar_de IS NULL ORDER BY id LIMIT 3");
  await q("UPDATE tweets SET categorias = '{TV}' WHERE id = ANY($1)", [tw.map((t) => t.id)]); await q('UPDATE tweets SET lugar_de = $1 WHERE id = $2', [id, tw[0].id]); await q('UPDATE tweets SET adulto = true WHERE id = $1', [tw[1].id]);
  const todos = []; for (let o = 0; ; o += 500) { const r = (await s.get('/api/memes?limite=500&offset=' + o)).json; todos.push(...r.itens); if (todos.length >= r.total) break; }
  const T = (await s.get('/api/tweets')).json.itens, A = 'LGBTQIAPN+', cats = (m) => [m.categoria, ...(m.categorias || [])], naAla = (m) => cats(m).includes(A) && !m.cuidado && !m.cuidado_tipo;
  for (const ala of [false, true]) { const L = ala ? todos.filter(naAla) : todos, r = (await s.get('/api/categorias/menu' + (ala ? '?ala=1' : ''))).json, nomes = [...new Set(L.flatMap(cats))].sort();
    assert.deepEqual([r.imagens, r.videos, r.ala, r.tweets], [L.filter((m) => m.tipo === 'foto').length, L.filter((m) => m.tipo !== 'foto').length, todos.filter(naAla).length, T.length], 'ala ' + ala);
    assert.deepEqual(Object.fromEntries(r.itens.map((x) => [x.nome, x.total])), Object.fromEntries(nomes.map((c) => [c, L.filter((m) => cats(m).includes(c)).length + T.filter((t) => t.categorias.includes(c) && !L.some((m) => m.tweet === t.id) && !(ala && t.adulto)).length]))); }
  await q('UPDATE tweets SET lugar_de = NULL, adulto = false, categorias = $1 WHERE id = ANY($2)', [[], tw.map((t) => t.id)]);
});

test('envio pelo link: consulta, fila com o tweet, 2 votos e vai para o museu com o aviso', { skip }, async () => {
  await pessoa('t_autor', { xp: 200 }); await pessoa('t_novato'); await pessoa('t_m1', { xp: 200, papel: 'moderador' }); await pessoa('t_m2', { papel: 'moderador' }); await pessoa('t_adm', { papel: 'admin' });
  await q("INSERT INTO personalidades (id, nome, tipo) VALUES ('fulano','Fulano','pessoa') ON CONFLICT DO NOTHING"); await q("INSERT INTO memes (id, titulo, ano, categoria, tipo, status) VALUES ('meme-print','Meme print',2010,'TV','foto','publicado'),('meme-18','Adulto',2010,'TV','foto','publicado')"); await q("UPDATE memes SET cuidado_tipo = 'adulto' WHERE id = 'meme-18'");
  X[600] = oembed(); const url = 'https://x.com/fulano/status/600?s=46';
  assert.equal((await POST('/api/tweets/consultar', { url }, 't_novato')).status, 403); assert.equal((await POST('/api/tweets/consultar', { url: 'oi' }, 't_autor')).status, 422);
  const c = (await POST('/api/tweets/consultar', { url }, 't_autor')).json; assert.deepEqual([c.achou, c.nome, c.data, c.perfil], [true, 'Fulano & Cia', '2010-06-25', { foto: null, personalidade_id: null }]);
  const corpo = { modo: 'link', url, texto: 'texto falso', personalidade_id: 'fulano', memes: ['meme-print'], foto: img(), categorias: ['Tweets', 'TV'], lugar_de: 'meme-print', contexto: 'a história', citado: { nome: 'Quem', usuario: 'quem', texto: 'citado' } };
  assert.equal((await POST('/api/envios/tweet', corpo, 't_novato')).status, 403); assert.ok((await POST('/api/envios/tweet', { ...corpo, memes: ['nao-tem'] }, 't_autor')).json.campos.memes);
  assert.ok((await POST('/api/envios/tweet', { ...corpo, categorias: ['Inventada'] }, 't_autor')).json.campos.categorias);
  const r = await POST('/api/envios/tweet', corpo, 't_autor'); assert.equal(r.status, 201, JSON.stringify(r.json));
  assert.equal((await POST('/api/envios/tweet', corpo, 't_m1')).status, 409, 'repetido');
  const f = (await s.get('/api/mod/fila', como('t_m1'))).json.itens.find((x) => x.id === r.json.envio.id); assert.deepEqual([f.tipo, f.tweet.texto, f.tweet.conferido, f.semelhantes, f.personalidades], ['tweet', 'Oi @amigo\ntudo "bem"?', true, [], ['fulano']]);
  assert.equal((await s.patch('/api/mod/fila/' + f.id, { titulo: 'Outro' }, como('t_m1'))).status, 409);
  await POST(`/api/mod/fila/${f.id}/voto`, { voto: 'aprovado' }, 't_m1'); const fim = (await POST(`/api/mod/fila/${f.id}/voto`, { voto: 'aprovado' }, 't_m2')).json; assert.equal(fim.decidido, 'aprovado', JSON.stringify(fim)); assert.ok(fim.tweet_id); assert.equal(fim.meme_id, null);
  const t = (await s.get('/api/tweets')).json.itens.find((x) => x.id === fim.tweet_id); assert.deepEqual([t.usuario, t.data, t.pessoa, t.memes, t.adulto], ['fulano', '2010-06-25', 'fulano', [{ id: 'meme-print', titulo: 'Meme print' }], false]); assert.deepEqual(t.categorias, ['TV']); assert.ok(!('enviado_por' in t)); assert.deepEqual(t.citado, { nome: 'Quem', usuario: 'quem', texto: 'citado' }); assert.equal(t.contexto, 'a história');
  assert.match((await q("SELECT texto FROM notificacoes WHERE tipo = 'envio_aprovado' ORDER BY id DESC LIMIT 1"))[0].texto, /já está no nãotwitter/); assert.equal((await s.get('/api/envios/meus', como('t_autor'))).json.itens[0].tweet_id, fim.tweet_id);
  assert.equal((await s.get('/api/memes/meme-print')).json.tweet ?? (await s.get('/api/memes/meme-print')).json.meme?.tweet ?? null, null, 'quem envia não troca o meme de lugar');
  assert.equal((await POST('/api/tweets/consultar', { url }, 't_autor')).json.ja, fim.tweet_id); X[601] = oembed(); const p = (await POST('/api/tweets/consultar', { url: 'https://x.com/Fulano/status/601' }, 't_autor')).json.perfil; assert.deepEqual([p.foto, p.personalidade_id], [corpo.foto, 'fulano'], 'foto e página lembradas');
});

test('migration 103: os três tweets saem, o contexto dos sorvetes entra e não passa por cima do que foi escrito no painel', { skip }, async () => {
  assert.equal((await q("SELECT 1 FROM tweets WHERE usuario IN ('AecioNeves','EduardoHanzo','AbrahamWeint')")).length, 0); const c = async () => (await q("SELECT contexto FROM tweets WHERE post_id = '1510793215707734019'"))[0].contexto, era = await c(); assert.match(era, /cinco potes/); assert.ok(era.length <= 1500);
  const sql = readFileSync(new URL('../migrations/103_tweets_ajustes.sql', import.meta.url), 'utf8').replace(/^SET LOCAL.*$/m, ''); await q("UPDATE tweets SET contexto = 'do painel' WHERE post_id = '1510793215707734019'"); await db.pool.query(sql); assert.equal(await c(), 'do painel'); await q("UPDATE tweets SET contexto = $1 WHERE post_id = '1510793215707734019'", [era]);
});

test('print: precisa da aprovação de um admin; recusa não', { skip }, async () => {
  const env = async (o = {}) => (await POST('/api/envios/tweet', { modo: 'print', print: img(), nome: 'Alguém', usuario: '@alguem', texto: 'sumiu', data: '2013-05-06', apagado: true, ...o }, 't_autor')).json.envio.id;
  const id = await env(), voto = (i, v, u, m) => POST(`/api/mod/fila/${i}/voto`, { voto: v, motivo: m }, u);
  await voto(id, 'aprovado', 't_m1'); const e = (await voto(id, 'aprovado', 't_m2')).json; assert.deepEqual([e.decidido, e.espera_admin], [null, true]);
  const f = (await voto(id, 'aprovado', 't_adm')).json; assert.equal(f.decidido, 'aprovado'); const t = (await s.get('/api/tweets')).json.itens.find((x) => x.id === f.tweet_id); assert.deepEqual([t.usuario, t.apagado, !!t.print, t.url], ['alguem', true, true, null]);
  const id2 = await env(); await voto(id2, 'rejeitado', 't_m1', 'montagem'); assert.equal((await voto(id2, 'rejeitado', 't_m2', 'montagem')).json.decidido, 'rejeitado');
});

test('admin: publica direto, troca o print do meme pelo tweet, corrige, esconde; +18 vem do meme ligado', { skip }, async () => {
  X[700] = oembed(); const corpo = { modo: 'link', url: 'https://x.com/fulano/status/700', memes: ['meme-18'], lugar_de: 'meme-18', foto: 'tweets/fulano.webp' };
  assert.equal((await POST('/api/admin/tweets', corpo, 't_autor')).status, 401); const r = await s.post('/api/admin/tweets', corpo, ADM); assert.equal(r.status, 201, JSON.stringify(r.json));
  assert.equal((await s.post('/api/admin/tweets', corpo, ADM)).status, 409); const lista = async () => (await s.get('/api/tweets')).json.itens.find((x) => x.id === r.json.id); assert.equal((await lista()).adulto, true);
  const m = (await s.get('/api/memes?limite=500')).json.itens.find((x) => x.id === 'meme-18'); assert.equal(m.tweet, r.json.id);
  const P = (b) => s.patch('/api/admin/tweets/' + r.json.id, b, ADM); assert.equal((await P({ texto: 'corrigido', usuario: 'outro', data: '2020-01-01' })).status, 200); const c = await lista(); assert.deepEqual([c.texto, c.usuario, c.data, c.foto], ['corrigido', 'fulano', '2010-06-25', 'tweets/fulano.webp']);
  assert.equal((await P({ categorias: ['Música'] })).status, 200); assert.deepEqual((await lista()).categorias, ['Música']); assert.equal((await P({ status: 'sumiu' })).status, 422); assert.equal((await P({ memes: [] })).status, 200); assert.equal((await s.get('/api/memes?limite=500')).json.itens.find((x) => x.id === 'meme-18').tweet, null);
  assert.equal((await s.get('/api/og/tweet/' + r.json.id)).status, 200); assert.equal((await P({ status: 'oculto' })).status, 200); assert.equal(await lista(), undefined); assert.equal((await s.get('/api/og/tweet/' + r.json.id)).status, 404); assert.equal((await s.get('/api/og/tweet')).status, 200);
});

test('os tweets que já vêm no site: entram, ligados ao que existir, sem repetir', { skip }, async () => {
  const L = await q("SELECT post_id, usuario, adulto FROM tweets WHERE conferido AND post_id IN ('17029418162','1342622242329526277') ORDER BY post_id"); assert.deepEqual(L.map((x) => [x.usuario, x.adulto]), [['BezerroZs', true], ['neymarjr', false]]);
  const C = await q("SELECT usuario, count(*)::int AS n FROM tweets WHERE contexto IS NOT NULL AND conferido AND usuario IN ('MeuPaiNoGoogle','Botafogo','andrizek','Petkovic10','VascodaGama','10neto','MichelTemer','SCInternacional','Corinthians') GROUP BY usuario ORDER BY usuario COLLATE \"C\"");
  assert.deepEqual(C.map((x) => x.usuario + ' ' + x.n), ['10neto 2', 'Botafogo 1', 'Corinthians 1', 'MeuPaiNoGoogle 6', 'MichelTemer 1', 'Petkovic10 1', 'SCInternacional 1', 'VascodaGama 1', 'andrizek 1']);
  const N = await q("SELECT usuario FROM tweets WHERE foto IS NULL AND usuario IN ('nicesthing','Cuzudo','neymarjr','xuxameneghel','Anitta','LucianaGimenez','eususanavieira','narcisa','ivetesangalo','EdMotta','10neto','dilmabr','jairbolsonaro','ladygaga','mauriciojornal_','SCInternacional','Corinthians','yurigenteboa','el_mago_oficial','geisyarrudareal')");
  assert.deepEqual(N.map((x) => x.usuario).sort(), ['Cuzudo', 'nicesthing'], 'a foto é a do Twitter; só estes dois ficam com o bonequinho');
  const P = await q("SELECT foto, print FROM tweets WHERE foto LIKE 'tweets/%' OR print LIKE 'tweets/%'"); assert.ok(P.length >= 9); assert.ok(P.some((x) => x.foto === 'tweets/foto-vinijr.webp')); for (const x of P) for (const c of [x.foto, x.print]) if (/^tweets\/(print|foto)-/.test(c || '')) assert.ok(existsSync(new URL('../../' + c, import.meta.url)), c);
});

test('foto: tweet sem foto usa a de outro tweet do mesmo @; a da Memepédia nunca entra', { skip }, async () => {
  await q("INSERT INTO personalidades (id, nome, tipo, termos, foto) VALUES ('pessoa-foto', 'Pessoa', 'pessoa', '{pessoa}', 'midias/meme-000000000009.webp') ON CONFLICT (id) DO NOTHING");
  await q("INSERT INTO tweets (modo, usuario, nome, texto, data, personalidade_id, foto) VALUES ('print', 'NEYMARJR', 'N', 'novo do mesmo perfil', '2013-01-01', NULL, NULL), ('print', 'sem_foto_1', 'P', 'com pagina na memepedia', '2013-01-02', 'pessoa-foto', NULL)");
  const I = (await s.get('/api/tweets')).json.itens, f = (t) => I.find((x) => x.texto === t).foto;
  assert.equal(f('novo do mesmo perfil'), 'tweets/foto-neymarjr.webp'); assert.equal(f('com pagina na memepedia'), null);
});

test('admin apaga o tweet de vez: some do site, leva as curtidas, fica no registro; só a equipe', { skip }, async () => {
  const [{ id }] = await q("INSERT INTO tweets (modo, usuario, nome, texto, data) VALUES ('print', 'apagavel', 'Apagável', 'vou sumir', '2012-01-02') RETURNING id::int AS id"), url = '/api/admin/tweets/' + id;
  await pessoa('fa_do_tweet'); const [{ id: u }] = await q("SELECT id FROM usuarios WHERE apelido = 'fa_do_tweet'"); await q('INSERT INTO votos_usuario (usuario_id, meme_id, voto) VALUES ($1, $2, 1)', [u, 'tweet-' + id]);
  assert.equal((await s.del(url)).status, 401); assert.equal((await s.del(url, como('fa_do_tweet'))).status >= 401, true);
  assert.equal((await s.del(url, ADM)).status, 200); assert.equal((await s.del(url, ADM)).status, 404);
  assert.ok(!(await s.get('/api/tweets')).json.itens.some((t) => t.id === id)); assert.equal((await q('SELECT 1 FROM votos_usuario WHERE meme_id = $1', ['tweet-' + id])).length, 0);
  const [log] = await q("SELECT detalhe FROM log_auditoria WHERE acao = 'tweet.apagar' AND alvo = $1", ['tweets:' + id]); assert.equal(log.detalhe.texto, 'vou sumir');
});

test('prévia: escapa o texto, não mostra o +18, e o mapa do site ganha os tweets', () => {
  const t = { id: 3, nome: '<b>Oi', usuario: 'oi', texto: 'a "b" <script>', data: '2012-01-02', imagem: 'midias/a.webp', adulto: false };
  const h = htmlDoTweet(t, 'https://ns.test'); assert.ok(!/<script>|<b>Oi/.test(h)); assert.match(h, /og:url" content="https:\/\/ns\.test\/tweet\/3"/); assert.match(h, /midias\/a\.webp/);
  const a = htmlDoTweet({ ...t, adulto: true }, 'https://ns.test'); assert.ok(!/midias\/a\.webp|a &quot;b/.test(a)); assert.match(xmlDoMapa([], 'https://ns.test', [{ id: 3 }]), /ns\.test\/tweet\/3</);
});

test('total para o painel: tweet no lugar de um meme publicado não conta duas vezes; só a equipe vê', { skip }, async () => {
  const t = async () => (await s.get('/api/admin/tweets/total', ADM)).json, a = await t(); assert.ok(a.publicados > 0); assert.equal((await s.get('/api/admin/tweets/total')).status, 401);
  const [{ id }] = await q("SELECT id FROM tweets WHERE status = 'publicado' AND lugar_de IS NULL ORDER BY id LIMIT 1"), [m] = await q("SELECT id FROM memes WHERE status = 'publicado' AND id NOT IN (SELECT lugar_de FROM tweets WHERE lugar_de IS NOT NULL) LIMIT 1");
  await q('UPDATE tweets SET lugar_de = $1 WHERE id = $2', [m.id, id]); assert.deepEqual(await t(), { ...a, a_mais: a.a_mais - 1 });
  await q("UPDATE memes SET status = 'oculto' WHERE id = $1", [m.id]); assert.deepEqual(await t(), a); await q("UPDATE memes SET status = 'publicado' WHERE id = $1", [m.id]);
  await q("UPDATE tweets SET lugar_de = NULL, status = 'oculto' WHERE id = $1", [id]); assert.deepEqual(await t(), { publicados: a.publicados - 1, ocultos: a.ocultos + 1, a_mais: a.a_mais - 1 }); await q("UPDATE tweets SET status = 'publicado' WHERE id = $1", [id]);
});
