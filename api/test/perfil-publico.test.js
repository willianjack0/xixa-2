// Perfil público (layout, carta favorita, álbum, patente) e recados, contra Postgres descartável (pulado sem TEST_DB_NAME).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';
import { limparTexto } from '../perfil/publico.js';

const skip = semBanco();
let db, s, n = 0;
before(async () => {
  if (skip) return;
  db = await bancoDeTeste({ seed: true });
  s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) });
});
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });

const q = async (sql, v) => (await db.pool.query(sql, v)).rows;
const como = (u) => ({ headers: { 'X-Test-User': u } });
const GET = (c, u) => s.get(c, como(u));
const POST = (c, corpo, u) => s.post(c, corpo, como(u));
const PATCH = (c, corpo, u) => s.patch(c, corpo, como(u));
const DEL = (c, u) => s.del(c, como(u));
const novo = async () => { const u = 'pub' + (++n) + 'x'; const e = await GET('/api/eu', u); return { u, id: e.json.usuario.id }; };
const darCartas = async (id, k) => {
  const cs = await q('SELECT id FROM cartas ORDER BY colecao_id, numero LIMIT $1', [k]);
  for (const c of cs) await q('INSERT INTO inventario_cartas (usuario_id, carta_id, quantidade) VALUES ($1,$2,1) ON CONFLICT DO NOTHING', [id, c.id]);
  return cs.map((c) => c.id);
};

test('limparTexto: tira controle e espaços repetidos, recusa vazio e acima de 300', () => {
  assert.equal(limparTexto('  oi\n\n  tudo\tbem?\u202e '), 'oi tudo bem?');
  assert.throws(() => limparTexto('   '), /escreva/);
  assert.throws(() => limparTexto(42), /escreva/);
  assert.throws(() => limparTexto('a'.repeat(301)), /300/);
  assert.equal(limparTexto('a'.repeat(300)).length, 300);
});

test('GET /api/perfil/:apelido: dados públicos, álbum e layout padrão orkut; 404 para inexistente e banido', { skip }, async () => {
  const a = await novo(), b = await novo();
  await darCartas(a.id, 3);
  const r = await GET('/api/perfil/' + a.u.toUpperCase(), b.u);
  assert.equal(r.status, 200);
  assert.equal(r.json.perfil.apelido, a.u); assert.equal(r.json.perfil.layout, 'orkut'); assert.equal(r.json.perfil.eh_meu, false);
  assert.equal(r.json.album.tenho, 3); assert.equal(r.json.album.cartas.length, 3); assert.ok(r.json.album.total >= 3);
  assert.ok(Array.isArray(r.json.album.colecoes)); assert.equal(r.json.carta_favorita, null);
  assert.equal(typeof r.json.xp, 'number'); assert.ok(r.json.patente && r.json.patente.nome);
  assert.ok(!('avatar_url' in r.json.perfil) && !('usar_foto' in r.json.perfil), 'sem foto do Discord');
  for (const k of ['moedas', 'csrf', 'banido', 'id']) assert.ok(!(k in r.json.perfil) && !(k in r.json), 'não vaza ' + k);
  assert.equal((await GET('/api/perfil/' + a.u, a.u)).json.perfil.eh_meu, true);
  assert.equal((await GET('/api/perfil/naoexiste_zz', b.u)).status, 404);
  assert.equal((await GET('/api/perfil/%3Cscript%3E', b.u)).status, 404);
  await q('UPDATE usuarios SET banido = true WHERE id = $1', [a.id]);
  assert.equal((await GET('/api/perfil/' + a.u, b.u)).status, 404);
  await q('UPDATE usuarios SET banido = false WHERE id = $1', [a.id]);
});

test('perfil exige login', { skip }, async () => {
  const a = await novo();
  assert.equal((await s.get('/api/perfil/' + a.u)).status, 401);
  assert.equal((await s.post('/api/perfil/' + a.u + '/recados', { texto: 'oi' })).status, 401);
});

test('PATCH /api/eu: perfil_layout (lista fechada) e carta_favorita (só carta que tem)', { skip }, async () => {
  const a = await novo(), b = await novo();
  const [c1] = await darCartas(a.id, 2);
  const outra = (await q('SELECT id FROM cartas WHERE id <> ALL($1) ORDER BY id DESC LIMIT 1', [[c1]]))[0].id;
  let r = await PATCH('/api/eu', { perfil_layout: 'fotolog', carta_favorita: c1 }, a.u);
  assert.equal(r.status, 200); assert.equal(r.json.usuario.perfil_layout, 'fotolog'); assert.equal(r.json.usuario.carta_favorita, c1);
  const p = (await GET('/api/perfil/' + a.u, b.u)).json;
  assert.equal(p.perfil.layout, 'fotolog'); assert.equal(p.carta_favorita.id, c1);
  r = await PATCH('/api/eu', { perfil_layout: 'friendster' }, a.u); assert.equal(r.status, 422); assert.equal(r.json.campo, 'perfil_layout');
  r = await PATCH('/api/eu', { perfil_layout: 3 }, a.u); assert.equal(r.status, 422);
  r = await PATCH('/api/eu', { carta_favorita: outra }, a.u); assert.equal(r.status, 422); assert.equal(r.json.campo, 'carta_favorita');
  r = await PATCH('/api/eu', { carta_favorita: '../x' }, a.u); assert.equal(r.status, 422);
  r = await PATCH('/api/eu', { perfil_layout: 'msn', carta_favorita: outra }, a.u);
  assert.equal(r.status, 422); assert.equal((await GET('/api/eu', a.u)).json.usuario.perfil_layout, 'fotolog', 'tudo ou nada');
  // carta favorita que a pessoa deixou de ter some do perfil
  await q('UPDATE inventario_cartas SET quantidade = 0 WHERE usuario_id = $1 AND carta_id = $2', [a.id, c1]);
  assert.equal((await GET('/api/perfil/' + a.u, b.u)).json.carta_favorita, null);
  r = await PATCH('/api/eu', { carta_favorita: null }, a.u); assert.equal(r.status, 200); assert.equal(r.json.usuario.carta_favorita, null);
});

test('recados: criar, listar, apagar (dono ou autor), sem recado para si mesmo', { skip }, async () => {
  const dono = await novo(), autor = await novo(), outro = await novo();
  let r = await POST(`/api/perfil/${dono.u}/recados`, { texto: '  Passando pra deixar um scrap!  ' }, autor.u);
  assert.equal(r.status, 201); assert.equal(r.json.texto, 'Passando pra deixar um scrap!'); assert.equal(r.json.autor.apelido, autor.u);
  assert.equal(r.json.pode_apagar, true);
  const id1 = r.json.id;
  const id2 = (await POST(`/api/perfil/${dono.u}/recados`, { texto: '<img src=x onerror=alert(1)>' }, outro.u)).json.id;
  r = await GET(`/api/perfil/${dono.u}/recados`, outro.u);
  assert.equal(r.status, 200); assert.equal(r.json.itens.length, 2);
  assert.equal(r.json.itens[0].id, id2, 'mais recente primeiro'); assert.equal(r.json.itens[0].texto, '<img src=x onerror=alert(1)>', 'guardado como texto; o front escapa');
  assert.deepEqual(r.json.itens.map((x) => x.pode_apagar), [true, false]);
  assert.equal((await GET('/api/perfil/' + dono.u, outro.u)).json.recados, 2);
  assert.equal((await POST(`/api/perfil/${dono.u}/recados`, { texto: 'eu mesmo' }, dono.u)).status, 422);
  assert.equal((await POST(`/api/perfil/${dono.u}/recados`, { texto: '' }, autor.u)).status, 422);
  assert.equal((await POST(`/api/perfil/${dono.u}/recados`, [1], autor.u)).status, 400);
  assert.equal((await POST('/api/perfil/ninguem_aqui/recados', { texto: 'oi' }, autor.u)).status, 404);
  // apagar: terceiro não pode (404), autor pode o seu, dono pode qualquer um
  assert.equal((await DEL('/api/recados/' + id1, outro.u)).status, 404);
  assert.equal((await DEL('/api/recados/abc', outro.u)).status, 404);
  assert.equal((await DEL('/api/recados/' + id1, autor.u)).status, 200);
  assert.equal((await DEL('/api/recados/' + id2, dono.u)).status, 200);
  assert.equal((await GET(`/api/perfil/${dono.u}/recados`, dono.u)).json.itens.length, 0);
});

test('recados: moderador e admin apagam recado de terceiros, com auditoria; usuário comum segue com 404', { skip }, async () => {
  const dono = await novo(), autor = await novo(), mod = await novo(), adm = await novo(), outro = await novo();
  await q("UPDATE usuarios SET papel = 'moderador' WHERE id = $1", [mod.id]);
  await q("UPDATE usuarios SET papel = 'admin' WHERE id = $1", [adm.id]);
  const id1 = (await POST(`/api/perfil/${dono.u}/recados`, { texto: 'recado um' }, autor.u)).json.id;
  const id2 = (await POST(`/api/perfil/${dono.u}/recados`, { texto: 'recado dois' }, autor.u)).json.id;
  assert.deepEqual((await GET(`/api/perfil/${dono.u}/recados`, mod.u)).json.itens.map((x) => x.pode_apagar), [true, true], 'moderador vê pode_apagar');
  assert.deepEqual((await GET(`/api/perfil/${dono.u}/recados`, outro.u)).json.itens.map((x) => x.pode_apagar), [false, false]);
  assert.equal((await DEL('/api/recados/' + id1, outro.u)).status, 404);
  let r = await DEL('/api/recados/' + id1, mod.u);
  assert.equal(r.status, 200); assert.deepEqual(r.json, { ok: true });
  assert.equal((await DEL('/api/recados/' + id2, adm.u)).status, 200);
  assert.equal((await DEL('/api/recados/' + id2, adm.u)).status, 404, 'já apagado');
  const log = await q("SELECT usuario_id, alvo, detalhe FROM log_auditoria WHERE acao = 'recado.excluir' AND alvo IN ($1, $2) ORDER BY id", ['recados:' + id1, 'recados:' + id2]);
  assert.deepEqual(log.map((x) => [Number(x.usuario_id), x.detalhe.dono_id, x.detalhe.autor_id, x.detalhe.papel]),
    [[mod.id, dono.id, autor.id, 'moderador'], [adm.id, dono.id, autor.id, 'admin']]);
  // dono apagando o próprio recado não vai para a auditoria
  const id3 = (await POST(`/api/perfil/${dono.u}/recados`, { texto: 'recado três' }, autor.u)).json.id;
  assert.equal((await DEL('/api/recados/' + id3, dono.u)).status, 200);
  assert.equal((await q("SELECT 1 FROM log_auditoria WHERE alvo = $1", ['recados:' + id3])).length, 0);
});

test('recados: autor banido some da lista; limite de 10 por 10 min', { skip }, async () => {
  const dono = await novo(), chato = await novo();
  for (let i = 0; i < 10; i++) assert.equal((await POST(`/api/perfil/${dono.u}/recados`, { texto: 'oi ' + i }, chato.u)).status, 201);
  assert.equal((await POST(`/api/perfil/${dono.u}/recados`, { texto: 'mais um' }, chato.u)).status, 429);
  await q('UPDATE usuarios SET banido = true WHERE id = $1', [chato.id]);
  assert.equal((await GET(`/api/perfil/${dono.u}/recados`, dono.u)).json.itens.length, 0);
});

test('visuais kwai e bluesky saíram (422); a migração 018 leva quem usava para tiktok e twitter', { skip }, async () => {
  const a = await novo();
  for (const l of ['kwai', 'bluesky']) {
    const r = await PATCH('/api/eu', { perfil_layout: l }, a.u);
    assert.equal(r.status, 422); assert.equal(r.json.campo, 'perfil_layout');
  }
  for (const l of ['twitter', 'instagram', 'vine']) assert.equal((await PATCH('/api/eu', { perfil_layout: l }, a.u)).status, 200);
  // o CHECK do banco também recusa
  await assert.rejects(q("UPDATE usuarios SET perfil_layout = 'kwai' WHERE id = $1", [a.id]));
});

test('publicações: compartilhar figurinha que tem (sobe de novo sem duplicar), legenda, apagar só o dono, memes aprovados', { skip }, async () => {
  const a = await novo(), b = await novo();
  const [c1, c2] = await darCartas(a.id, 2);
  const nao = (await q('SELECT id FROM cartas WHERE id <> ALL($1) ORDER BY id DESC LIMIT 1', [[c1, c2]]))[0].id;
  assert.equal((await s.post('/api/publicacoes', { carta_id: c1 })).status, 401);
  let r = await POST('/api/publicacoes', { carta_id: nao }, a.u); assert.equal(r.status, 422);
  r = await POST('/api/publicacoes', { carta_id: '../x' }, a.u); assert.equal(r.status, 422);
  r = await POST('/api/publicacoes', { carta_id: c1, legenda: 'a'.repeat(141) }, a.u); assert.equal(r.status, 422);
  r = await POST('/api/publicacoes', { carta_id: c1, legenda: '  olha  essa\n' }, a.u);
  assert.equal(r.status, 201); assert.equal(r.json.tipo, 'figurinha'); assert.equal(r.json.carta.id, c1); assert.equal(r.json.legenda, 'olha essa');
  const id1 = r.json.id;
  assert.equal((await POST('/api/publicacoes', { carta_id: c2 }, a.u)).status, 201);
  r = await POST('/api/publicacoes', { carta_id: c1 }, a.u); assert.equal(r.status, 201); assert.equal(r.json.id, id1, 'mesma publicação');
  // meme enviado e aprovado vira publicação; pendente não
  const meme = (await q('SELECT id, titulo FROM memes ORDER BY id LIMIT 1'))[0];
  await q("INSERT INTO envios (usuario_id, titulo, ano, url, status, meme_id, decidido_em) VALUES ($1, 'Meu meme', 2012, 'https://x.y/1', 'aprovado', $2, now() - interval '1 day')", [a.id, meme.id]);
  await q("INSERT INTO envios (usuario_id, titulo, ano, url, status) VALUES ($1, 'Pendente', 2013, 'https://x.y/2', 'aberto')", [a.id]);
  let p = (await GET('/api/perfil/' + a.u, b.u)).json.publicacoes;
  assert.deepEqual(p.map((x) => x.tipo), ['figurinha', 'figurinha', 'meme']);
  assert.equal(p[0].carta.id, c1, 'compartilhar de novo sobe para o topo');
  assert.equal(p[2].meme.id, meme.id); assert.equal(p[2].meme.titulo, meme.titulo);
  assert.ok(p.every((x) => x.pode_apagar === false), 'visitante não apaga');
  assert.equal((await DEL('/api/publicacoes/' + id1, b.u)).status, 404, 'outro usuário não apaga');
  assert.equal((await DEL('/api/publicacoes/xyz', a.u)).status, 404);
  p = (await GET('/api/perfil/' + a.u, a.u)).json.publicacoes;
  assert.ok(p.filter((x) => x.tipo === 'figurinha').every((x) => x.pode_apagar === true));
  assert.equal((await DEL('/api/publicacoes/' + id1, a.u)).status, 200);
  p = (await GET('/api/perfil/' + a.u, b.u)).json.publicacoes;
  assert.equal(p.length, 2); assert.ok(!p.some((x) => x.id === id1));
});

test('imagens do painel chegam ao perfil: carta (álbum, favorita, figurinha publicada) e meme publicado', { skip }, async () => {
  const a = await novo(); await darCartas(a.id, 2);
  const [c1, c2] = (await q('SELECT carta_id AS id FROM inventario_cartas WHERE usuario_id = $1 ORDER BY carta_id', [a.id])).map((x) => x.id);
  await q("UPDATE cartas SET imagem = 'midias/carta-aabbccddeeff.webp' WHERE id = $1", [c1]);
  assert.equal((await PATCH('/api/eu', { carta_favorita: c1 }, a.u)).status, 200);
  let p = (await GET('/api/perfil/' + a.u, a.u)).json;
  assert.equal(p.carta_favorita.imagem, 'midias/carta-aabbccddeeff.webp');
  assert.equal(p.album.cartas.find((x) => x.id === c1).imagem, 'midias/carta-aabbccddeeff.webp');
  assert.equal(p.album.cartas.find((x) => x.id === c2).imagem, null);
  const r = await POST('/api/publicacoes', { carta_id: c1 }, a.u);
  assert.equal(r.json.carta.imagem, 'midias/carta-aabbccddeeff.webp', 'resposta de publicar');
  const meme = (await q('SELECT id FROM memes ORDER BY id LIMIT 1'))[0];
  await q("DELETE FROM midias WHERE meme_id = $1", [meme.id]);
  await q("INSERT INTO midias (meme_id, tipo, caminho, ordem) VALUES ($1, 'imagem', 'midias/meme-segunda.webp', 2), ($1, 'imagem', 'midias/meme-primeira.webp', 1), ($1, 'video_arquivo', 'memes/v.mp4', 0)", [meme.id]);
  await q("INSERT INTO envios (usuario_id, titulo, ano, url, status, meme_id, decidido_em) VALUES ($1, 'Meu meme', 2012, 'https://x.y/9', 'aprovado', $2, now())", [a.id, meme.id]);
  p = (await GET('/api/perfil/' + a.u, a.u)).json;
  assert.equal(p.publicacoes.find((x) => x.tipo === 'figurinha').carta.imagem, 'midias/carta-aabbccddeeff.webp');
  assert.equal(p.publicacoes.find((x) => x.tipo === 'meme').meme.imagem, 'midias/meme-primeira.webp', 'primeira imagem por ordem; vídeo-arquivo não conta');
});

test('vitrine de trocas: só repetidas trocáveis (excedente sem reserva, sem raridade bloqueada); visitante só vê se a pessoa escolheu mostrar', { skip }, async () => {
  const a = await novo(), b = await novo();
  const cs = await q(`SELECT id, raridade FROM cartas WHERE raridade <> 'Mítico' ORDER BY colecao_id, numero LIMIT 3`);
  const [mit] = await q(`SELECT id FROM cartas WHERE raridade = 'Mítico' LIMIT 1`);
  await q('INSERT INTO inventario_cartas (usuario_id, carta_id, quantidade) VALUES ($1,$2,3),($1,$3,1),($1,$4,2),($1,$5,4)', [a.id, cs[0].id, cs[1].id, cs[2].id, mit.id]);
  // uma cópia da terceira já está reservada numa oferta aberta: não sobra nada dela
  await q(`INSERT INTO trocas (proponente_id, carta_oferecida, carta_pedida, expira_em) VALUES ($1,$2,$3, now() + interval '1 day')`, [a.id, cs[2].id, cs[1].id]);
  // padrão: não mostra para visitante, mas o dono vê a prévia
  let p = (await GET('/api/perfil/' + a.u, b.u)).json;
  assert.equal(p.trocas.mostrar, false); assert.deepEqual(p.trocas.para_trocar, []);
  p = (await GET('/api/perfil/' + a.u, a.u)).json;
  assert.deepEqual(p.trocas.para_trocar.map((c) => [c.id, c.sobra]), [[cs[0].id, 2]], 'só o excedente livre, sem Mítico');
  let r = await PATCH('/api/eu', { mostrar_trocas: 'sim' }, a.u); assert.equal(r.status, 422); assert.equal(r.json.campo, 'mostrar_trocas');
  r = await PATCH('/api/eu', { mostrar_trocas: true }, a.u); assert.equal(r.status, 200); assert.equal(r.json.usuario.mostrar_trocas, true);
  p = (await GET('/api/perfil/' + a.u, b.u)).json;
  assert.equal(p.trocas.mostrar, true); assert.equal(p.perfil.mostrar_trocas, true);
  assert.deepEqual(p.trocas.para_trocar.map((c) => c.id), [cs[0].id]);
  // novos visuais da linha do tempo
  for (const lay of ['batepapo', 'winamp', 'kazaa', 'flogao', 'myspace', 'blog', 'tumblr', 'pinterest']) assert.equal((await PATCH('/api/eu', { perfil_layout: lay }, a.u)).status, 200, lay);
});

test('perfil público mostra as ofertas abertas da pessoa no mural, com o que quem visita pode aceitar', { skip }, async () => {
  const a = await novo(), b = await novo();
  const cs = await q(`SELECT id FROM cartas WHERE raridade = 'Raro' ORDER BY colecao_id, numero LIMIT 3`);
  await q('INSERT INTO inventario_cartas (usuario_id, carta_id, quantidade) VALUES ($1,$2,3)', [a.id, cs[0].id]);
  await q(`INSERT INTO trocas (proponente_id, carta_oferecida, carta_pedida, expira_em) VALUES ($1,$2,$3, now() + interval '1 day')`, [a.id, cs[0].id, cs[1].id]);
  await q(`INSERT INTO trocas (proponente_id, carta_oferecida, carta_pedida, expira_em) VALUES ($1,$2,$3, now() - interval '1 hour')`, [a.id, cs[0].id, cs[2].id]);
  await q(`INSERT INTO trocas (proponente_id, destinatario_id, carta_oferecida, carta_pedida, expira_em) VALUES ($1,$4,$2,$3, now() + interval '1 day')`, [a.id, cs[0].id, cs[2].id, b.id]);
  let p = (await GET('/api/perfil/' + a.u, b.u)).json;
  assert.equal(p.trocas.mostrar, false, 'a vitrine de repetidas continua desligada');
  assert.deepEqual(p.trocas.ofertas.map((o) => [o.oferecida.id, o.pedida.id]), [[cs[0].id, cs[1].id]], 'só a oferta aberta do mural');
  assert.equal(p.trocas.ofertas[0].pode_aceitar, false, 'b não tem a carta pedida');
  p = (await GET('/api/perfil/' + a.u, a.u)).json;
  assert.equal(p.trocas.ofertas.length, 1); assert.equal(p.trocas.ofertas[0].minha, true); assert.equal(p.trocas.ofertas[0].pode_aceitar, undefined, 'dono não aceita a própria');
});

test('perfil público mostra o selo da equipe: admin ou moderador (usuário comum, nenhum)', { skip }, async () => {
  const a = await novo();
  assert.equal((await GET('/api/perfil/' + a.u)).json.perfil.papel, null);
  await q("UPDATE usuarios SET papel = 'admin' WHERE id = $1", [a.id]);
  assert.equal((await GET('/api/perfil/' + a.u)).json.perfil.papel, 'admin');
  await q("UPDATE usuarios SET papel = 'moderador' WHERE id = $1", [a.id]);
  assert.equal((await GET('/api/perfil/' + a.u)).json.perfil.papel, 'moderador');
});

test('só redes antigas: tiktok e youtube saíram (422 e CHECK do banco); quem usava foi para vine e orkut', { skip }, async () => {
  const a = await novo();
  for (const l of ['tiktok', 'youtube']) {
    const r = await PATCH('/api/eu', { perfil_layout: l }, a.u);
    assert.equal(r.status, 422, l); assert.equal(r.json.campo, 'perfil_layout');
    await assert.rejects(q('UPDATE usuarios SET perfil_layout = $2 WHERE id = $1', [a.id, l]));
  }
  const sql = readFileSync(new URL('../migrations/053_perfil_redes_antigas.sql', import.meta.url), 'utf8');
  assert.match(sql, /SET perfil_layout = 'vine' WHERE perfil_layout = 'tiktok'/);
  assert.match(sql, /SET perfil_layout = 'orkut' WHERE perfil_layout = 'youtube'/);
});

test('whatsapp e snapchat saíram (422 e CHECK do banco); quem usava foi para msn e instagram', { skip }, async () => {
  const a = await novo();
  for (const l of ['whatsapp', 'snapchat']) {
    const r = await PATCH('/api/eu', { perfil_layout: l }, a.u);
    assert.equal(r.status, 422, l); assert.equal(r.json.campo, 'perfil_layout');
    await assert.rejects(q('UPDATE usuarios SET perfil_layout = $2 WHERE id = $1', [a.id, l]));
  }
  const sql = readFileSync(new URL('../migrations/054_perfil_sem_whatsapp_snapchat.sql', import.meta.url), 'utf8');
  assert.match(sql, /SET perfil_layout = 'msn' WHERE perfil_layout = 'whatsapp'/);
  assert.match(sql, /SET perfil_layout = 'instagram' WHERE perfil_layout = 'snapchat'/);
});

test('PATCH /api/eu: figurinhas_destaque e trocas_destaque (até 5, só o que tem; troca só repetida)', { skip }, async () => {
  const a = await novo(), b = await novo();
  const cs = await darCartas(a.id, 7);
  let r = await PATCH('/api/eu', { figurinhas_destaque: cs.slice(0, 5) }, a.u);
  assert.equal(r.status, 200); assert.deepEqual(r.json.usuario.figurinhas_destaque, cs.slice(0, 5));
  let p = (await GET('/api/perfil/' + a.u, b.u)).json;
  assert.deepEqual(p.perfil.figurinhas_destaque, cs.slice(0, 5));
  r = await PATCH('/api/eu', { figurinhas_destaque: cs.slice(0, 6) }, a.u); assert.equal(r.status, 422); assert.equal(r.json.campo, 'figurinhas_destaque');
  r = await PATCH('/api/eu', { figurinhas_destaque: 'x' }, a.u); assert.equal(r.status, 422);
  r = await PATCH('/api/eu', { figurinhas_destaque: ['../x'] }, a.u); assert.equal(r.status, 422);
  const outra = (await q('SELECT id FROM cartas WHERE id <> ALL($1) ORDER BY id DESC LIMIT 1', [cs]))[0].id;
  r = await PATCH('/api/eu', { figurinhas_destaque: [outra] }, a.u); assert.equal(r.status, 422, 'carta que não tem');
  // troca: só repetida (quantidade >= 2)
  r = await PATCH('/api/eu', { trocas_destaque: [cs[0]] }, a.u); assert.equal(r.status, 422); assert.equal(r.json.campo, 'trocas_destaque');
  await q('UPDATE inventario_cartas SET quantidade = 3 WHERE usuario_id = $1 AND carta_id = $2', [a.id, cs[0]]);
  r = await PATCH('/api/eu', { trocas_destaque: [cs[0]], mostrar_trocas: true }, a.u); assert.equal(r.status, 200); assert.deepEqual(r.json.usuario.trocas_destaque, [cs[0]]);
  p = (await GET('/api/perfil/' + a.u, b.u)).json;
  const livre = p.trocas.para_trocar.some((c) => c.id === cs[0]);
  assert.deepEqual(p.trocas.destaque, livre ? [cs[0]] : []);
  // a que deixou de ter some do destaque
  await q('UPDATE inventario_cartas SET quantidade = 0 WHERE usuario_id = $1 AND carta_id = $2', [a.id, cs[1]]);
  p = (await GET('/api/perfil/' + a.u, b.u)).json;
  assert.ok(!p.perfil.figurinhas_destaque.includes(cs[1]));
  r = await PATCH('/api/eu', { figurinhas_destaque: [], trocas_destaque: [] }, a.u); assert.equal(r.status, 200); assert.deepEqual(r.json.usuario.figurinhas_destaque, []);
});

test('meme favorito: escolhe um meme publicado, aparece no perfil público, recusa inválido e some se o meme sair do acervo', { skip }, async () => {
  const a = await novo(), b = await novo();
  const [m] = await q("SELECT id, titulo FROM memes WHERE status = 'publicado' ORDER BY id LIMIT 1");
  // sem meme favorito
  assert.equal((await GET('/api/perfil/' + a.u, b.u)).json.meme_favorito, null);
  // formato inválido e meme inexistente
  assert.equal((await PATCH('/api/eu', { meme_favorito: 'NÃO VALE' }, a.u)).status, 422);
  assert.equal((await PATCH('/api/eu', { meme_favorito: 42 }, a.u)).status, 422);
  const r404 = await PATCH('/api/eu', { meme_favorito: 'meme-que-nao-existe' }, a.u);
  assert.equal(r404.status, 422);
  // escolhe
  const ok = await PATCH('/api/eu', { meme_favorito: m.id }, a.u);
  assert.equal(ok.status, 200);
  assert.equal((await GET('/api/eu', a.u)).json.usuario.meme_favorito, m.id);
  const pub = (await GET('/api/perfil/' + a.u, b.u)).json.meme_favorito;
  assert.equal(pub.id, m.id); assert.equal(pub.titulo, m.titulo); assert.ok('ano' in pub && 'imagem' in pub && 'youtube_id' in pub);
  // meme oculto: o perfil fica sem (sem quebrar)
  await q("UPDATE memes SET status = 'oculto' WHERE id = $1", [m.id]);
  try {
    assert.equal((await GET('/api/perfil/' + a.u, b.u)).json.meme_favorito, null);
    assert.equal((await PATCH('/api/eu', { meme_favorito: m.id }, a.u)).status, 422);
  } finally { await q("UPDATE memes SET status = 'publicado' WHERE id = $1", [m.id]); }
  // tirar
  assert.equal((await PATCH('/api/eu', { meme_favorito: null }, a.u)).status, 200);
  assert.equal((await GET('/api/perfil/' + a.u, b.u)).json.meme_favorito, null);
});
