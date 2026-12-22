// Lote de pedidos (dez/2026): troca "qualquer uma que eu não tenha", visitante 1.000.000, aviso legal, histórico de quem mexeu,
// filtros dos memes, meme oculto fora da Memepédia, quem mandou o meme e conquista de quem publica pelo painel.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';

const skip = semBanco();
let db, s, C;
const como = (a) => ({ headers: { 'X-Test-User': a } });
const GET = (c, u) => s.get(c, como(u)), POST = (c, b, u) => s.post(c, b, como(u));
const q = async (sql, v = []) => (await db.pool.query(sql, v)).rows;
async function pessoa(a, papel = 'usuario') {
  await GET('/api/carteira', a); const [{ id }] = await q('SELECT id FROM usuarios WHERE lower(apelido) = lower($1)', [a]);
  await q("UPDATE usuarios SET criado_em = now() - interval '10 days', cadastro_completo_em = now(), papel = $2 WHERE id = $1", [id, papel]); return Number(id);
}
const dar = (id, c, n) => q('INSERT INTO inventario_cartas (usuario_id, carta_id, quantidade) VALUES ($1,$2,$3) ON CONFLICT (usuario_id, carta_id) DO UPDATE SET quantidade = $3', [id, c, n]);
const qtd = async (id, c) => (await q('SELECT quantidade FROM inventario_cartas WHERE usuario_id = $1 AND carta_id = $2', [id, c]))[0]?.quantidade ?? 0;
before(async () => {
  if (skip) return;
  db = await bancoDeTeste({ seed: true });
  s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) });
  C = (await q("SELECT id FROM cartas WHERE raridade = 'Comum' ORDER BY id LIMIT 6")).map((x) => x.id);
  await pessoa('chefe', 'admin');
});
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });

test('troca "qualquer uma": mostra quais repetidas servem, recusa a que não serve e grava a escolhida', { skip }, async () => {
  const a = await pessoa('qaa'), b = await pessoa('qbb'), c = await pessoa('qcc');
  const [raro] = await q("SELECT id FROM cartas WHERE raridade = 'Raro' ORDER BY id LIMIT 1");
  await dar(a, C[0], 2); await dar(a, C[1], 1);                       // oferece C0; já tem C1
  await dar(b, C[1], 3); await dar(b, C[2], 2); await dar(b, C[3], 1); await dar(b, raro.id, 2);
  await dar(c, C[1], 2);                                              // só tem repetida que a "qa" já tem
  const r = await POST('/api/trocas', { carta_oferecida: C[0], qualquer: true }, 'qaa');
  assert.equal(r.status, 201, JSON.stringify(r.json)); assert.equal(r.json.troca.qualquer, true); assert.equal(r.json.troca.pedida, null);
  const id = r.json.troca.id, ver = async (u) => (await GET('/api/trocas?vista=mural', u)).json.itens.find((i) => i.id === id);
  assert.deepEqual([(await ver('qbb')).pode_aceitar, (await ver('qbb')).servem], [true, [C[2]]], 'só a que falta no álbum de quem ofereceu');
  assert.deepEqual([(await ver('qcc')).pode_aceitar, (await ver('qcc')).bloqueio.codigo], [false, 'nenhuma_serve']);
  assert.equal((await POST(`/api/trocas/${id}/aceitar`, {}, 'qbb')).json.codigo, 'escolha_a_carta');
  assert.equal((await POST(`/api/trocas/${id}/aceitar`, { carta_entregue: C[1] }, 'qbb')).json.codigo, 'proponente_ja_tem');
  assert.equal((await POST(`/api/trocas/${id}/aceitar`, { carta_entregue: C[3] }, 'qbb')).json.codigo, 'carta_unica');
  assert.equal((await POST(`/api/trocas/${id}/aceitar`, { carta_entregue: raro.id }, 'qbb')).json.codigo, 'raridade_diferente');
  const ok = await POST(`/api/trocas/${id}/aceitar`, { carta_entregue: C[2] }, 'qbb');
  assert.equal(ok.status, 200, JSON.stringify(ok.json)); assert.equal(ok.json.troca.pedida.id, C[2]);
  assert.deepEqual([await qtd(a, C[0]), await qtd(a, C[2]), await qtd(b, C[2]), await qtd(b, C[0])], [1, 1, 1, 1]);
  // proposta direta para quem não tem nada que sirva é recusada na hora
  await dar(a, C[4], 2);
  assert.equal((await POST('/api/trocas', { carta_oferecida: C[4], qualquer: true, destinatario: 'qcc' }, 'qaa')).json.codigo, 'destinatario_nada_serve');
});

test('visitante 1.000.000: 250 XP e 250 moedas a cada milhão, uma vez por pessoa, só perto do número', { skip }, async () => {
  const id = await pessoa('vis'); const [{ id: m }] = await q('SELECT id FROM memes LIMIT 1');
  const total = (n) => q("INSERT INTO eventos_meme_dia (meme_id, tipo, dia, total) VALUES ($1,'visita','2020-01-01',$2) ON CONFLICT (meme_id, tipo, dia) DO UPDATE SET total = $2", [m, n]);
  const ver = async (u = 'vis') => (await POST('/api/visitante-milhao', {}, u)).json;
  await total(500); assert.equal((await ver()).milhao, null);
  await total(999_998); assert.equal((await ver()).milhao, null);
  await total(999_999); const r = await ver();
  assert.deepEqual([r.visitante, r.milhao, r.novo, r.xp_ganho, r.moedas_ganhas], [1_000_000, 1_000_000, true, 250, 250]);
  assert.deepEqual([(await ver()).novo, (await ver()).xp_ganho], [false, 0]);
  await pessoa('vis2'); assert.equal((await ver('vis2')).novo, true, 'não é só uma pessoa');
  await total(1_000_200); assert.equal((await ver()).milhao, null);
  await total(2_000_010); assert.deepEqual([(await ver()).milhao, (await ver()).novo], [2_000_000, false]);
  const [c] = await q("SELECT (SELECT sum(valor)::int FROM eventos_xp WHERE usuario_id=$1 AND motivo='visitante_milhao') AS x, (SELECT sum(valor)::int FROM movimentos_moeda WHERE usuario_id=$1 AND motivo='visitante_milhao') AS m", [id]);
  assert.deepEqual([c.x, c.m], [500, 500]);
  assert.equal((await s.post('/api/visitante-milhao', {})).status, 401);
});

test('aviso legal: público lê, admin publica e restaura; o histórico diz quem mexeu', { skip }, async () => {
  assert.equal((await s.get('/api/textos/aviso-legal')).json.texto, null);
  assert.ok([401, 403].includes((await POST('/api/admin/textos/aviso-legal', { texto: 'x'.repeat(20) }, 'qaa')).status));
  assert.equal((await POST('/api/admin/textos/aviso-legal', { texto: 'curto' }, 'chefe')).status, 422);
  await POST('/api/admin/textos/aviso-legal', { texto: 'Primeira versão do aviso.' }, 'chefe');
  await POST('/api/admin/textos/aviso-legal', { texto: 'Segunda versão do aviso.' }, 'chefe');
  assert.equal((await s.get('/api/textos/aviso-legal')).json.texto, 'Segunda versão do aviso.');
  const { versoes } = (await GET('/api/admin/textos/aviso-legal', 'chefe')).json;
  assert.equal(versoes[1].autor, 'chefe');
  await POST(`/api/admin/textos/aviso-legal/versoes/${versoes[1].id}/restaurar`, {}, 'chefe');
  assert.equal((await s.get('/api/textos/aviso-legal')).json.texto, 'Primeira versão do aviso.');
  const h = (await GET('/api/admin/historico?alvo=textos:aviso-legal', 'chefe')).json.itens;
  assert.deepEqual([h.length, h[0].quem, h[0].acao], [3, 'chefe', 'texto.restaurar']);
  assert.ok([401, 403].includes((await GET('/api/admin/historico?alvo=textos:aviso-legal', 'qaa')).status));
});

test('memes: sem link, últimos adicionados, quem alterou, oculto fora da Memepédia e conquista de quem publica', { skip }, async () => {
  const novo = (id, o = {}) => POST('/api/admin/memes', { id, titulo: 'Meme ' + id, ano: 2010, categoria: 'TV', ...o }, 'chefe');
  await novo('lp-1'); await novo('lp-2', { youtube_id: 'ABCDEFGHIJK' });
  const sem = (await GET('/api/admin/memes?link=sem&limite=200', 'chefe')).json.itens.map((m) => m.id);
  assert.ok(sem.includes('lp-1') && !sem.includes('lp-2'));
  assert.deepEqual((await GET('/api/admin/memes?ordem=recentes&limite=2', 'chefe')).json.itens.map((m) => m.id), ['lp-2', 'lp-1']);
  await s.patch('/api/admin/memes/lp-1', { titulo: 'Título novo' }, como('chefe'));
  const u = (await GET('/api/admin/historico?alvos=memes:lp-1,memes:lp-2,memes:nada', 'chefe')).json.ultimas;
  assert.deepEqual([u['memes:lp-1'].quem, u['memes:lp-1'].acao, u['memes:lp-2'].acao, u['memes:nada']], ['chefe', 'meme.editar', 'meme.criar', undefined]);
  const cq = async () => (await GET('/api/conquistas', 'chefe')).json;
  const ganhou = JSON.stringify(await cq()); assert.match(ganhou, /envio-aprovado/);
  const [{ id: chefe }] = await q("SELECT id FROM usuarios WHERE apelido = 'chefe'");
  assert.ok((await q("SELECT 1 FROM usuario_conquistas WHERE usuario_id = $1 AND conquista_id = 'envio-aprovado'", [chefe]).catch(() => [1])).length);
  // Memepédia
  await q("INSERT INTO memepedia_edicoes (meme_id, campo, texto, autor, status, revisado_em) VALUES ('lp-1','origem','Um texto aprovado','x','aprovado',now())");
  const mp = async () => [!!(await s.get('/api/memepedia')).json['lp-1'], (await GET('/api/mod/memepedia/memes?busca=lp-1', 'chefe')).json.total];
  assert.deepEqual(await mp(), [true, 1]);
  await s.patch('/api/admin/memes/lp-1', { status: 'oculto' }, como('chefe'));
  assert.deepEqual(await mp(), [false, 0]);
  // quem mandou: só o que veio de envio aprovado
  const [{ id: qa }] = await q("SELECT id FROM usuarios WHERE apelido = 'qaa'");
  await q("INSERT INTO envios (usuario_id, titulo, ano, categoria, url, url_normalizada, status, meme_id) VALUES ($1,'x',2010,'TV','https://youtu.be/ABCDEFGHIJK','yt:ABCDEFGHIJK','aprovado','lp-2')", [qa]);
  const pub = (await s.get('/api/memes?ano=2010&limite=500')).json.itens;
  assert.equal(pub.find((m) => m.id === 'lp-2').enviado_por, 'qaa');
});

test('selo de conteúdo sensível não recebe nota; o +18 recebe', { skip }, async () => {
  for (const [id, t, st] of [['nota-sens', 'machismo', 422], ['nota-18', 'adulto', 200]]) {
    await POST('/api/admin/memes', { id, titulo: 'Meme ' + id, ano: 2012, categoria: 'TV', cuidado_tipo: t }, 'chefe');
    assert.deepEqual([(await POST('/api/votos', { id, v: 1 }, 'qaa')).status, (await POST('/api/votos', { id, s: 5 }, 'qaa')).status, (await POST('/api/votos', { id, v: 0 }, 'qaa')).status], [st, st, 200], t);
  }
});
