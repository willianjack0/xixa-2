// Conquistas: catálogo, verificação no servidor (retroativa), secretas, exploração (eventos), "não vistas", vitrine
// e platina. Contra Postgres descartável (pulado sem TEST_DB_NAME); o teste do catálogo roda sempre.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';
import { CONQUISTAS, RARIDADES, GRUPOS, cumpre } from '../conquistas/catalogo.js';
import { publica } from '../conquistas/servico.js';

test('catálogo: ids únicos, raridade e grupo válidos, nome de verbete, platina pede todas as outras', () => {
  const ids = new Set();
  for (const x of CONQUISTAS) {
    assert.match(x.id, /^[a-z0-9-]{2,40}$/, x.id);
    assert.ok(!ids.has(x.id), 'id repetido: ' + x.id); ids.add(x.id);
    assert.ok(RARIDADES.includes(x.raridade), x.id + ' raridade'); assert.ok(GRUPOS.includes(x.grupo), x.id + ' grupo');
    assert.ok(x.nome && x.desc && x.emoji && x.metrica, x.id + ' textos');
    assert.match(x.meme, /^[a-z0-9-]{2,80}$/, x.id + ': id do verbete');
    assert.ok(x.meta >= 1, x.id + ' meta');
    assert.equal(cumpre(x, {}), false, x.id + ': sem métricas não ganha');
  }
  for (const r of RARIDADES) assert.ok(CONQUISTAS.some((x) => x.raridade === r), 'tem ' + r);
  assert.equal(CONQUISTAS.find((x) => x.id === 'platina').meta, CONQUISTAS.filter((x) => x.id !== 'platina' && !x.em_breve).length);
  const memes = CONQUISTAS.filter((x) => !x.em_breve).map((x) => x.meme); assert.equal(new Set(memes).size, memes.length, 'cada meme dá nome a uma conquista só');
  const sec = publica(CONQUISTAS.find((x) => x.secreta), null);
  assert.equal(sec.nome, '???'); assert.equal(sec.emoji, null); assert.equal(sec.meme, null);
});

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
const novo = async () => { const u = 'cq' + (++n) + 'x'; const e = await GET('/api/eu', u); return { u, id: e.json.usuario.id }; };
const abrirPacotes = async (id, k) => {
  const [t] = await q('SELECT id FROM pacotes_tipo ORDER BY id LIMIT 1');
  for (let i = 0; i < k; i++) await q("INSERT INTO pacotes_abertos (usuario_id, tipo, cartas) VALUES ($1, $2, '[]')", [id, t.id]);
};
const darCartas = async (id, k, raridade) => {
  const cs = await q(`SELECT id FROM cartas ${raridade ? 'WHERE raridade = $2' : ''} ORDER BY colecao_id, numero LIMIT $1`, raridade ? [k, raridade] : [k]);
  for (const c of cs) await q('INSERT INTO inventario_cartas (usuario_id, carta_id, quantidade) VALUES ($1,$2,1) ON CONFLICT DO NOTHING', [id, c.id]);
  return cs.map((c) => c.id);
};
const ganhas = (r) => r.json.itens.filter((x) => x.ganha_em).map((x) => x.id).sort();
const item = (r, id) => r.json.itens.find((x) => x.id === id);

test('conquistas exigem login', { skip }, async () => {
  assert.equal((await s.get('/api/conquistas')).status, 401);
  assert.equal((await s.post('/api/conquistas/vistas', { ids: [] })).status, 401);
  assert.equal((await s.patch('/api/conquistas/destaque', { ids: [] })).status, 401);
  assert.equal((await s.post('/api/conquistas/evento', { tipo: 'konami' })).status, 401);
});

test('conta nova: nada ganho, catálogo inteiro, progresso começa em zero', { skip }, async () => {
  const a = await novo();
  const r = await GET('/api/conquistas', a.u);
  assert.equal(r.status, 200);
  assert.equal(r.json.total, CONQUISTAS.filter((x) => !x.em_breve).length); assert.equal(r.json.itens.length, CONQUISTAS.length);
  for (const x of r.json.itens.filter((i) => i.id.startsWith('pixel-'))) { assert.equal(x.em_breve, true); assert.equal(x.ganha_em, null); assert.ok(!('progresso' in x)); }
  assert.deepEqual(r.json.nao_vistas, []); assert.deepEqual(r.json.destaque, []);
  assert.deepEqual(item(r, 'pacotes-25').progresso, { atual: 0, meta: 25 });
  for (const x of r.json.itens.filter((i) => i.secreta)) { assert.equal(x.nome, '???'); assert.ok(!('progresso' in x)); }
});

test('retroativo: quem já cumpria ganha de uma vez, como "não vistas" (da menos para a mais rara), e só uma vez', { skip }, async () => {
  const a = await novo();
  await abrirPacotes(a.id, 25);
  await darCartas(a.id, 1, 'Mítico');
  let r = await GET('/api/conquistas', a.u);
  for (const id of ['primeiro-pacote', 'pacotes-25', 'mitica']) assert.ok(ganhas(r).includes(id), id);
  assert.ok(!ganhas(r).includes('pacotes-100'));
  assert.deepEqual(r.json.nao_vistas.slice().sort(), ganhas(r));
  assert.equal(r.json.nao_vistas[0], 'primeiro-pacote', 'a comum vem antes');
  assert.equal(r.json.nao_vistas.at(-1), 'mitica', 'a lendária por último');
  const antes = item(r, 'primeiro-pacote').ganha_em;
  r = await GET('/api/conquistas', a.u);
  assert.equal(item(r, 'primeiro-pacote').ganha_em, antes);
  assert.equal((await q('SELECT count(*)::int AS n FROM conquistas_usuario WHERE usuario_id = $1', [a.id]))[0].n, ganhas(r).length);
});

test('perfil: figurinha favorita, visual trocado e primeiro compartilhamento', { skip }, async () => {
  const a = await novo();
  const [c1] = await darCartas(a.id, 2);
  assert.equal((await PATCH('/api/eu', { perfil_layout: 'myspace', carta_favorita: c1 }, a.u)).status, 200);
  assert.equal((await POST('/api/publicacoes', { carta_id: c1 }, a.u)).status, 201);
  const r = await GET('/api/conquistas', a.u);
  for (const id of ['favorita', 'visual', 'publicou']) assert.ok(ganhas(r).includes(id), id);
});

test('eventos de exploração: validados no servidor e contados sem repetir', { skip }, async () => {
  const a = await novo(), b = await novo();
  const memes = (await q("SELECT id FROM memes WHERE status = 'publicado' ORDER BY id LIMIT 26")).map((x) => x.id);
  for (const id of memes.slice(0, 25)) assert.equal((await POST('/api/conquistas/evento', { tipo: 'meme', ref: id }, a.u)).status, 200);
  assert.equal((await POST('/api/conquistas/evento', { tipo: 'meme', ref: memes[0] }, a.u)).json.nova, false, 'repetido não conta');
  assert.equal((await POST('/api/conquistas/evento', { tipo: 'meme', ref: 'nao-existe-zz' }, a.u)).json.nova, false);
  assert.equal((await POST('/api/conquistas/evento', { tipo: 'meme', ref: '<x>' }, a.u)).status, 422);
  assert.equal((await POST('/api/conquistas/evento', { tipo: 'hack', ref: 'x' }, a.u)).status, 422);
  assert.equal((await POST('/api/conquistas/evento', [1], a.u)).status, 400);
  // perfil: só de outra pessoa que existe
  assert.equal((await POST('/api/conquistas/evento', { tipo: 'perfil', ref: a.u }, a.u)).json.nova, false, 'o próprio não conta');
  assert.equal((await POST('/api/conquistas/evento', { tipo: 'perfil', ref: b.u.toUpperCase() }, a.u)).json.nova, true);
  assert.equal((await POST('/api/conquistas/evento', { tipo: 'perfil', ref: b.u }, a.u)).json.nova, false);
  // segredos
  assert.equal((await POST('/api/conquistas/evento', { tipo: 'pagina404', ref: 'qualquer' }, a.u)).json.nova, true);
  assert.equal((await POST('/api/conquistas/evento', { tipo: 'konami' }, a.u)).json.nova, true);
  const r = await GET('/api/conquistas', a.u);
  for (const id of ['memes-25', 'pagina-404', 'konami']) assert.ok(ganhas(r).includes(id), id);
  assert.equal(item(r, 'konami').nome, 'PlayStation!', 'secreta revelada depois de ganhar');
  assert.deepEqual(item(r, 'perfis-10').progresso, { atual: 1, meta: 10 });
});

test('novas marcas (dez/2026): Sobre o projeto, álbum expandido, modo noturno, décadas da Memepédia e dado do aleatório', { skip }, async () => {
  const a = await novo();
  for (const t of ['sobre', 'mesa', 'noturno']) {
    assert.equal((await POST('/api/conquistas/evento', { tipo: t }, a.u)).json.nova, true, t);
    assert.equal((await POST('/api/conquistas/evento', { tipo: t, ref: 'outra-coisa' }, a.u)).json.nova, false, t + ': uma marca só');
  }
  for (const d of ['d90', 'd2000', 'd2010']) assert.equal((await POST('/api/conquistas/evento', { tipo: 'decada', ref: d }, a.u)).json.nova, true, d);
  assert.equal((await POST('/api/conquistas/evento', { tipo: 'decada', ref: 'd1980' }, a.u)).status, 422, 'década que não existe');
  let r = await GET('/api/conquistas', a.u);
  for (const id of ['sobre', 'mesa', 'noturno']) assert.ok(ganhas(r).includes(id), id);
  assert.ok(!ganhas(r).includes('decadas'), 'faltam décadas');
  assert.deepEqual(item(r, 'decadas').progresso, { atual: 3, meta: 4 });
  assert.equal((await POST('/api/conquistas/evento', { tipo: 'decada', ref: '2020' }, a.u)).json.nova, true);
  // dado do aleatório: conta memes diferentes e só memes que existem
  const memes = (await q("SELECT id FROM memes WHERE status = 'publicado' ORDER BY id LIMIT 20")).map((x) => x.id);
  for (const id of memes) await POST('/api/conquistas/evento', { tipo: 'aleatorio', ref: id }, a.u);
  assert.equal((await POST('/api/conquistas/evento', { tipo: 'aleatorio', ref: 'nao-existe-zz' }, a.u)).json.nova, false);
  r = await GET('/api/conquistas', a.u);
  assert.ok(ganhas(r).includes('decadas'), 'as quatro décadas');
  assert.equal(ganhas(r).includes('aleatorio-20'), memes.length >= 20, 'dado em 20 memes diferentes');
  assert.equal(item(r, 'noturno').nome, 'O Lobisomem de Joanópolis', 'secreta revelada depois de ganhar');
});

test('linha do tempo completa: precisa passar por todas as eras (os anos 90 chegam como "1995–1999")', { skip }, async () => {
  const a = await novo();
  const eras = (await q('SELECT ano FROM eras ORDER BY ano')).map((r) => r.ano);
  assert.ok(eras.length > 2);
  for (const ano of eras.slice(1)) await POST('/api/conquistas/evento', { tipo: 'ano', ref: String(ano) }, a.u);
  assert.ok(!ganhas(await GET('/api/conquistas', a.u)).includes('linha-completa'), 'falta uma era');
  assert.equal((await POST('/api/conquistas/evento', { tipo: 'ano', ref: '1995–1999' }, a.u)).json.nova, true);
  assert.equal((await POST('/api/conquistas/evento', { tipo: 'ano', ref: '1800' }, a.u)).json.nova, false);
  assert.ok(ganhas(await GET('/api/conquistas', a.u)).includes('linha-completa'));
});

test('secreta da madrugada vale pelo fuso do Brasil; trocas e recados contam pelo servidor', { skip }, async () => {
  const a = await novo(), b = await novo();
  await q("INSERT INTO eventos_xp (usuario_id, valor, motivo, ref, criado_em) VALUES ($1, 10, 'visita_diaria', '2030-01-02', '2030-01-02T06:30:00Z') ON CONFLICT DO NOTHING", [a.id]);
  const [c1, c2] = (await q('SELECT id FROM cartas ORDER BY id LIMIT 2')).map((r) => r.id);
  await q(`INSERT INTO trocas (proponente_id, aceito_por, carta_oferecida, carta_pedida, status, expira_em, decidido_em)
           VALUES ($1, $2, $3, $4, 'aceita', now() + interval '1 day', now())`, [a.id, b.id, c1, c2]);
  await q("INSERT INTO recados (dono_id, autor_id, texto) SELECT $1, $2, 'oi ' || g FROM generate_series(1, 10) g", [b.id, a.id]);
  const r = await GET('/api/conquistas', a.u);
  for (const id of ['madrugada', 'troca-1', 'recados-10']) assert.ok(ganhas(r).includes(id), id);
  assert.ok(ganhas(await GET('/api/conquistas', b.u)).includes('troca-1'), 'quem aceitou também ganha');
});

test('platina: só com todas as outras', { skip }, async () => {
  const a = await novo();
  const outras = CONQUISTAS.filter((x) => x.id !== 'platina').map((x) => x.id);
  await q('INSERT INTO conquistas_usuario (usuario_id, conquista_id) SELECT $1, unnest($2::text[])', [a.id, outras.slice(1)]);
  assert.ok(!ganhas(await GET('/api/conquistas', a.u)).includes('platina'));
  await q('INSERT INTO conquistas_usuario (usuario_id, conquista_id) VALUES ($1, $2)', [a.id, outras[0]]);
  assert.ok(ganhas(await GET('/api/conquistas', a.u)).includes('platina'));
});

test('vistas e vitrine: só da própria pessoa, até 3, sem repetir; perfil público mostra (sem progresso)', { skip }, async () => {
  const a = await novo(), b = await novo();
  await abrirPacotes(a.id, 25); await darCartas(a.id, 1, 'Lendário'); await abrirPacotes(b.id, 1);
  await GET('/api/conquistas', a.u); await GET('/api/conquistas', b.u);
  let r = await POST('/api/conquistas/vistas', { ids: ['primeiro-pacote', 'nao-existe'] }, a.u);
  assert.equal(r.status, 200); assert.equal(r.json.vistas, 1);
  assert.ok(!(await GET('/api/conquistas', a.u)).json.nao_vistas.includes('primeiro-pacote'));
  assert.deepEqual((await GET('/api/conquistas', b.u)).json.nao_vistas, ['primeiro-pacote'], 'não mexe na de outra pessoa');
  assert.equal((await POST('/api/conquistas/vistas', { ids: 'x' }, a.u)).status, 422);
  assert.equal((await PATCH('/api/conquistas/destaque', { ids: ['mitica'] }, a.u)).status, 422, 'não tem');
  assert.equal((await PATCH('/api/conquistas/destaque', { ids: ['lendaria', 'lendaria'] }, a.u)).status, 422);
  assert.equal((await PATCH('/api/conquistas/destaque', { ids: ['a', 'b', 'c', 'd'] }, a.u)).status, 422);
  r = await PATCH('/api/conquistas/destaque', { ids: ['lendaria', 'primeiro-pacote'] }, a.u);
  assert.equal(r.status, 200); assert.deepEqual(r.json.destaque, ['lendaria', 'primeiro-pacote']);
  const p = (await GET('/api/perfil/' + a.u, b.u)).json;
  assert.deepEqual(p.conquistas.destaque, ['lendaria', 'primeiro-pacote']); assert.equal(p.conquistas.destaque_escolhido, true);
  assert.equal(p.conquistas.ganhas, 3); assert.equal(p.conquistas.itens.length, CONQUISTAS.length);
  assert.ok(!('nao_vistas' in p.conquistas)); assert.ok(p.conquistas.itens.every((x) => !('progresso' in x)));
  await PATCH('/api/conquistas/destaque', { ids: [] }, a.u);
  const p2 = (await GET('/api/perfil/' + a.u, b.u)).json;
  assert.equal(p2.conquistas.destaque[0], 'pacotes-25', 'sem escolha: a mais rara primeiro');
  assert.equal(p2.conquistas.destaque_escolhido, false);
});

test('novas marcas: ala LGBTQIAPN+, categorias (só as que existem, uma vez cada) e primeira imagem compartilhada', { skip }, async () => {
  const a = await novo();
  for (const t of ['ala', 'compartilhou']) {
    assert.equal((await POST('/api/conquistas/evento', { tipo: t }, a.u)).json.nova, true, t);
    assert.equal((await POST('/api/conquistas/evento', { tipo: t }, a.u)).json.nova, false, t + ': uma marca só');
  }
  const cats = (await q('SELECT nome FROM categorias ORDER BY nome LIMIT 5')).map((x) => x.nome);
  assert.equal((await POST('/api/conquistas/evento', { tipo: 'categoria', ref: 'nao-existe-zz' }, a.u)).json.nova, false, 'categoria que não existe');
  assert.equal((await POST('/api/conquistas/evento', { tipo: 'categoria', ref: '' }, a.u)).status, 422);
  for (const c of cats) assert.equal((await POST('/api/conquistas/evento', { tipo: 'categoria', ref: c }, a.u)).json.nova, true, c);
  assert.equal((await POST('/api/conquistas/evento', { tipo: 'categoria', ref: cats[0].toUpperCase() }, a.u)).json.nova, false, 'mesma categoria de novo');
  const r = await GET('/api/conquistas', a.u);
  for (const id of ['ala-lgbt', 'compartilhou']) assert.ok(ganhas(r).includes(id), id);
  assert.equal(ganhas(r).includes('categorias-5'), cats.length >= 5, '5 categorias');
});

test('jogos: primeiro voto, campanha inteira, acertos, partida e copa viram conquista', { skip }, async () => {
  const { u, id } = await novo(), ms = await q("SELECT id FROM memes WHERE status = 'publicado' ORDER BY id LIMIT 10");
  assert.equal(ganhas(await GET('/api/conquistas', u)).filter((x) => /^(juizo|ano-\d+|copa|jogos)/.test(x) && !/^anos/.test(x)).length, 0);
  for (const [i, m] of ms.entries()) await q("INSERT INTO juizo_memes (dia, ordem, meme_id, salvo, nao_salvo, fechado_em) VALUES ('2025-01-01', $1, $2, 3, $3, now())", [i + 1, m.id, i < 4 ? 1 : 9]);
  await q("INSERT INTO juizo_votos (dia, meme_id, quem, usuario_id, salvo) VALUES ('2025-01-01', $1, 'u:' || $2, $2::bigint, true)", [ms[0].id, id]);
  let r = await GET('/api/conquistas', u); assert.ok(ganhas(r).includes('juizo-1')); assert.ok(!ganhas(r).includes('juizo-completo'));
  for (const m of ms.slice(1)) await q("INSERT INTO juizo_votos (dia, meme_id, quem, usuario_id, salvo) VALUES ('2025-01-01', $1, 'u:' || $2, $2::bigint, true)", [m.id, id]);
  r = await GET('/api/conquistas', u); assert.ok(ganhas(r).includes('juizo-completo'));
  assert.deepEqual(item(r, 'juizo-30').progresso, { atual: 4, meta: 30 }, 'só os 4 em que venceu "salvo"');
  await q("INSERT INTO ano_partidas (usuario_id, dia, pontos, acertos) VALUES ($1, '2025-01-01', 100, 9), ($1, '2025-01-01', 900, 12)", [id]);
  const [c] = await q("INSERT INTO copas (inicio, campeao, fechada_em) VALUES ('2025-01-01', $1, now()) RETURNING id", [ms[0].id]);
  for (const f of [1, 2, 3, 4]) { await q('INSERT INTO copa_jogos (copa_id, fase, ordem, meme_a, meme_b) VALUES ($1,$2,1,$3,$4)', [c.id, f, ms[0].id, ms[1].id]); await q('INSERT INTO copa_votos (copa_id, fase, ordem, usuario_id, meme_id) VALUES ($1,$2,1,$3,$4)', [c.id, f, id, ms[f === 4 ? 0 : 1].id]); }
  const g = ganhas(await GET('/api/conquistas', u));
  for (const x of ['ano-1', 'ano-10', 'copa-1', 'copa-fases', 'copa-campeao', 'jogos-todos']) assert.ok(g.includes(x), x);
  assert.ok(!g.includes('ano-25')); assert.ok(!g.includes('juizo-30'));
});

test('patentes e moderação: metas iguais às patentes do banco; decisões certas contam', { skip }, async () => {
  const P = Object.fromEntries((await q('SELECT id, xp_minimo FROM patentes')).map((p) => [p.id, p.xp_minimo]));
  for (const x of CONQUISTAS.filter((y) => y.metrica === 'xp')) assert.equal(x.meta, P[x.id.replace('patente-', '')], x.id);
  const { u, id } = await novo();
  await q("INSERT INTO eventos_xp (usuario_id, valor, motivo, ref) VALUES ($1, 2499, 'teste', 'x')", [id]);
  assert.ok(!ganhas(await GET('/api/conquistas', u)).includes('patente-moderador'));
  await q("INSERT INTO eventos_xp (usuario_id, valor, motivo, ref) VALUES ($1, 15, 'mod_alinhado', 'envio:1')", [id]);
  const g = ganhas(await GET('/api/conquistas', u)); for (const x of ['patente-colaborador', 'patente-moderador', 'mod-1']) assert.ok(g.includes(x), x);
  assert.ok(!g.includes('patente-zap')); assert.ok(!g.includes('mod-25'));
});

test('todos os anos: abrir a lista, chegar ao fim (secreta) e assistir um meme de cada ano', { skip }, async () => {
  const { u } = await novo();
  assert.equal(item(await GET('/api/conquistas', u), 'todos-anos-fim').nome, '???');
  assert.equal((await POST('/api/conquistas/evento', { tipo: 'todosanos' }, u)).json.nova, true);
  assert.equal((await POST('/api/conquistas/evento', { tipo: 'todosanos', ref: 'outra' }, u)).json.nova, false, 'uma marca só');
  let g = ganhas(await GET('/api/conquistas', u)); assert.ok(g.includes('todos-anos')); assert.ok(!g.includes('todos-anos-fim'));
  await POST('/api/conquistas/evento', { tipo: 'todosfim' }, u);
  const porAno = await q("SELECT DISTINCT ON (e.ano) m.id FROM eras e JOIN memes m ON m.status = 'publicado' AND m.ano BETWEEN e.ano AND coalesce(e.ano_fim, e.ano) ORDER BY e.ano, m.id");
  for (const m of porAno.slice(1)) await POST('/api/conquistas/evento', { tipo: 'meme', ref: m.id }, u);
  g = ganhas(await GET('/api/conquistas', u)); assert.ok(g.includes('todos-anos-fim')); assert.ok(!g.includes('memes-anos-todos'));
  await POST('/api/conquistas/evento', { tipo: 'meme', ref: porAno[0].id }, u);
  g = ganhas(await GET('/api/conquistas', u)); assert.ok(g.includes('memes-anos-todos')); assert.equal(g.includes('memes-anos-15'), porAno.length >= 15);
});

test('memes aprovados: degraus, 3 no mês, meses e décadas diferentes; recusado e pendente não contam', { skip }, async () => {
  const { u, id } = await novo(); let k = 0;
  const env = (em, ano, st = 'aprovado') => q("INSERT INTO envios (usuario_id, url, titulo, ano, categoria, status, decidido_em) VALUES ($1, $2, $3, $4, 'TV', $5, $6)", [id, 'https://exemplo.com/' + u + ++k, 'Meme ' + k, ano, st, em]);
  await env('2025-01-31T23:30:00-03:00', 1999); await env('2025-02-01T12:00:00Z', 2005); await env('2025-02-10T12:00:00Z', 2006, 'rejeitado'); await env(null, 2015, 'aberto');
  let r = await GET('/api/conquistas', u); assert.ok(ganhas(r).includes('envio-aprovado'));
  assert.deepEqual(['envios-3', 'envios-mes-3', 'envios-meses-3', 'envios-decadas-3'].map((x) => item(r, x).progresso.atual), [2, 1, 2, 2], 'mês pelo horário de Brasília');
  await env('2025-02-11T12:00:00Z', 2006); await env('2025-02-12T12:00:00Z', 2015); await env('2025-03-12T12:00:00Z', 2015);
  r = await GET('/api/conquistas', u); for (const x of ['envios-3', 'envios-5', 'envios-mes-3', 'envios-meses-3', 'envios-decadas-3']) assert.ok(ganhas(r).includes(x), x);
  assert.ok(!ganhas(r).includes('envios-10')); assert.equal(item(r, 'envios-meses-12').progresso.atual, 3); assert.equal(item(r, 'envios-100').grupo, 'envios');
});

test('lote novo: marcas do site (TV, busca, parado, personalidades) e o que já está no banco', { skip }, async () => {
  const { u, id } = await novo(), outro = await novo(), ev = (tipo, ref) => POST('/api/conquistas/evento', { tipo, ref }, u);
  for (const t of ['tv', 'tvtodas', 'tv30', 'buscavazia', 'parado']) { assert.equal((await ev(t)).json.nova, true, t); assert.equal((await ev(t, 'x')).json.nova, false, t); }
  assert.equal((await ev('pessoa', 'nao-existe-zz')).json.nova, false); assert.equal((await ev('pessoa', 'A B')).status, 422);
  const ps = await q('SELECT id FROM personalidades ORDER BY id LIMIT 10'); for (const p of ps) assert.equal((await ev('pessoa', p.id)).json.nova, true);
  const ms = (await q("SELECT id FROM memes WHERE status = 'publicado' ORDER BY id LIMIT 45")).map((m) => m.id);
  // jogos: 7 derrotas, partida zerada e 7 dias seguidos (com um buraco antes)
  for (const [i, m] of ms.slice(0, 8).entries()) {
    await q("INSERT INTO juizo_memes (dia, ordem, meme_id, salvo, nao_salvo, fechado_em) VALUES ('2025-02-02', $1, $2, 1, 5, now())", [i + 1, m]);
    if (i < 6) await q("INSERT INTO juizo_votos (dia, meme_id, quem, usuario_id, salvo) VALUES ('2025-02-02', $1, 'u:' || $2, $2::bigint, true)", [m, id]);
  }
  for (const d of ['01', '03', '04', '05', '06', '07', '08']) await q("INSERT INTO ano_partidas (usuario_id, dia, pontos, acertos) VALUES ($1, $2, 0, $3)", [id, '2025-03-' + d, d === '01' ? 0 : 3]);
  // comunidade: 10 notas baixas, comentários e compra de pacotes
  for (const [i, m] of ms.slice(0, 10).entries()) await q('INSERT INTO votos_usuario (usuario_id, meme_id, voto, estrelas) VALUES ($1,$2,$3,$4)', [id, m, i % 2 ? -1 : 0, i % 2 ? 0 : 2]);
  const com = (quem, m, em) => q("INSERT INTO comentarios (meme_id, autor, texto, usuario_id, criado_em) VALUES ($1,'x','comentário',$2,$3)", [m, quem, em]);
  await com(id, ms[0], '2025-01-02'); await com(id, ms[0], '2025-01-04');
  await q("INSERT INTO movimentos_moeda (usuario_id, valor, motivo, ref) VALUES ($1,-999,'pacote_comprado','a'), ($1,5000,'teste','b')", [id]);
  let r = await GET('/api/conquistas', u), g = ganhas(r);
  for (const x of ['tv-1', 'tv-canais', 'tv-30', 'busca-vazia', 'parado-10', 'pessoas-10', 'ano-zero', 'notas-baixas-10']) assert.ok(g.includes(x), x);
  for (const x of ['juizo-7', 'ano-dias-7', 'gastou-1000', 'memes-42', 'deu-rara', 'arte-aprovada', 'copa-campeoes-3', 'pessoas-50']) assert.ok(!g.includes(x), x + ' ainda não');
  assert.deepEqual([item(r, 'juizo-7').progresso.atual, item(r, 'ano-dias-7').progresso.atual, item(r, 'gastou-1000').progresso.atual], [6, 6, 999]);
  // completa o que faltava
  await q("INSERT INTO juizo_votos (dia, meme_id, quem, usuario_id, salvo) VALUES ('2025-02-02', $1, 'u:' || $2, $2::bigint, true)", [ms[6], id]);
  await q("INSERT INTO juizo_votos (dia, meme_id, quem, usuario_id, salvo) VALUES ('2025-02-02', $1, 'u:' || $2, $2::bigint, false)", [ms[7], id]);
  await q("INSERT INTO ano_partidas (usuario_id, dia, pontos, acertos) VALUES ($1, '2025-03-02', 0, 1)", [id]);
  await q("INSERT INTO movimentos_moeda (usuario_id, valor, motivo, ref) VALUES ($1,-1,'pacote_comprado','c')", [id]);
  for (const m of ms.slice(0, 42)) await ev('meme', m); for (const m of ms.slice(10, 34)) await com(id, m, '2025-01-02');
  const cs = Object.fromEntries((await q("SELECT DISTINCT ON (raridade) raridade, id FROM cartas ORDER BY raridade, id")).map((c) => [c.raridade, c.id]));
  await q("INSERT INTO trocas (proponente_id, aceito_por, carta_oferecida, carta_pedida, status, expira_em, decidido_em) VALUES ($1,$2,$3,$4,'aceita',now(),now())", [outro.id, id, cs.Comum, cs.Raro]);
  await q("INSERT INTO envios_arte_carta (carta_id, usuario_id, arquivo, status) VALUES ($1,$2,'pendentes/a.webp','aprovado')", [cs.Comum, id]);
  for (const a of [1995, 2005, 2015, 2024]) { const [m] = await q('SELECT id FROM memes WHERE ano BETWEEN $1::int - 5 AND $1::int + 4 AND status = $2 LIMIT 1', [a === 2024 ? 2025 : a, 'publicado']); if (m) await ev('verbete', m.id); }
  g = ganhas(await GET('/api/conquistas', u));
  for (const x of ['juizo-7', 'ano-dias-7', 'gastou-1000', 'memes-42', 'comentou-memes-25', 'deu-rara', 'arte-aprovada', 'verbetes-decadas']) assert.ok(g.includes(x), x);
  assert.ok(!ganhas(await GET('/api/conquistas', outro.u)).includes('deu-rara'), 'quem deu a Comum não ganha');
});
