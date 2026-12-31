// Nota de pesar: quem pode publicar, prazo, o que aparece para o público e quando sai do ar. Precisa de Postgres descartável, menos a parte pura.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';
import { ehRecente } from '../lib/nota-pesar.js';
import { buscarCaminhosReferenciados } from '../scripts/limpar-orfaos-s3.js';

test('recente: até 30 dias, contando o dia no Brasil; futuro e vazio não valem', () => {
  const agora = new Date('2026-12-30T02:00:00Z'); // ainda 29/12 no Brasil
  for (const [dia, vale] of [['2026-12-29', true], ['2026-11-29', true], ['2026-11-28', false], ['2026-12-30', false], [null, false], ['2023-02-02', false]]) assert.equal(ehRecente(dia, agora), vale, String(dia));
});

const skip = semBanco(), dia = (n) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date(Date.now() - n * 864e5));
let db, s;
const q = async (sql, v = []) => (await db.pool.query(sql, v)).rows, chefe = { headers: { 'X-Test-User': 'chefe' } }, R = '/api/admin/personalidades/cida-da-buzina';
const NOTA = { tratamento: 'ela', memes: ['cb-2', 'cb-1'], dias: 7, confirmado: true }, publica = (o = {}) => s.post(R + '/nota', { ...NOTA, ...o }, chefe);
const noAr = async () => (await s.get('/api/nota-de-pesar')).json.itens;
before(async () => {
  if (skip) return;
  db = await bancoDeTeste({ seed: true });
  s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) });
  for (const a of ['chefe', 'moda']) await s.get('/api/eu', { headers: { 'X-Test-User': a } });
  await q("UPDATE usuarios SET papel = CASE apelido WHEN 'chefe' THEN 'admin' ELSE 'moderador' END WHERE apelido IN ('chefe','moda')");
  await q("INSERT INTO memes (id, titulo, ano, categoria, status, youtube_id) VALUES ('cb-1','Cida da Buzina: Fom fom',2015,'TV','publicado','abcdefghijk'),('cb-2','Cida da Buzina no trânsito',2016,'TV','publicado',NULL),('cb-3','Outra coisa',2017,'TV','publicado',NULL)");
  await q("INSERT INTO midias (meme_id, tipo, caminho, ordem) VALUES ('cb-2','imagem','midias/cb.webp',0)");
  await s.post('/api/admin/personalidades', { nome: 'Cida da Buzina', tipo: 'pessoa', foto: 'midias/cida.webp' }, chefe);
});
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });

test('só admin publica, e só depois da data do falecimento, que precisa ser recente', { skip }, async () => {
  assert.ok([401, 403].includes((await s.post(R + '/nota', NOTA, { headers: { 'X-Test-User': 'moda' } })).status));
  assert.match((await publica()).json.erro, /data do falecimento/);
  const antiga = await s.patch(R, { faleceu_em: dia(40) }, chefe); assert.equal(antiga.json.personalidade.recente, false);
  assert.match((await publica()).json.erro, /até 30 dias/); assert.deepEqual(await noAr(), []);
  const nova = await s.patch(R, { faleceu_em: dia(1) }, chefe); assert.equal(nova.json.personalidade.recente, true, 'o painel abre a nota sozinho');
  const f = (await s.get(R + '/nota', chefe)).json; assert.deepEqual([f.nota, f.recente, f.foto, f.memes.map((m) => m.id)], [null, true, 'midias/cida.webp', ['cb-1', 'cb-2']]);
});

test('campos: tratamento e confirmação são obrigatórios; meme só da página dela, até 4', { skip }, async () => {
  const r = await s.post(R + '/nota', { memes: ['cb-3'], dias: 90, foto: 'https://x/y.png', noticia: 'javascript:alert(1)', causa: 'x'.repeat(161), foto_ajuste: { x: 'a' } }, chefe);
  assert.equal(r.status, 422); assert.deepEqual(Object.keys(r.json.campos).sort(), ['causa', 'confirmado', 'dias', 'foto', 'foto_ajuste', 'memes', 'noticia', 'tratamento']);
  for (const memes of [['cb-1', 'cb-1'], 'cb-1', [1]]) assert.ok((await publica({ memes })).json.campos.memes);
  assert.deepEqual((await publica({ outro: 1 })).json.desconhecidos, ['outro']); assert.deepEqual(await noAr(), []);
});

test('no ar: sai com foto do cadastro ou a escolhida, memes na ordem e sem o link da fonte; editar não troca o id', { skip }, async () => {
  assert.equal((await publica({ noticia: 'https://g1.globo.com/x', mensagem: '  ' })).status, 200);
  const [n] = await noAr();
  assert.deepEqual({ ...n, id: 0 }, { id: 0, personalidade_id: 'cida-da-buzina', nome: 'Cida da Buzina', tratamento: 'ela', faleceu_em: dia(1), foto: 'midias/cida.webp', foto_ajuste: null, causa: null, info: null, mensagem: null,
    memes: [{ id: 'cb-2', titulo: 'Cida da Buzina no trânsito', ano: 2016, youtube_id: null, imagem: 'midias/cb.webp' }, { id: 'cb-1', titulo: 'Cida da Buzina: Fom fom', ano: 2015, youtube_id: 'abcdefghijk', imagem: null }], total: 2 });
  await publica({ memes: [], foto: 'midias/nova.webp', foto_ajuste: { x: 1, y: -2, z: 1.5 }, causa: 'Infarto', dias: 15 });
  const [e] = await noAr(); assert.deepEqual([e.id, e.foto, e.foto_ajuste, e.causa, e.memes], [n.id, 'midias/nova.webp', { x: 1, y: -2, z: 1.5 }, 'Infarto', []]);
  const [{ d }] = await q('SELECT extract(day FROM termina_em - publicada_em)::int AS d FROM notas_pesar'); assert.equal(d, 15);
  assert.ok((await buscarCaminhosReferenciados(db.pool)).has('midias/nova.webp'), 'a limpeza do S3 não apaga a foto da nota');
  await publica(); await q("UPDATE memes SET status = 'oculto' WHERE id = 'cb-2'"); assert.deepEqual((await noAr())[0].memes.map((m) => m.id), ['cb-1'], 'meme ocultado some da nota'); await q("UPDATE memes SET status = 'publicado' WHERE id = 'cb-2'");
  assert.ok((await s.get('/api/admin/personalidades', chefe)).json.itens.find((p) => p.id === 'cida-da-buzina').nota);
});

test('sai do ar: pelo prazo, tirada na mão ou quando a data era engano; publicar de novo vale como nota nova', { skip }, async () => {
  const [antes] = await noAr();
  await q("UPDATE notas_pesar SET termina_em = now() - interval '1 minute'"); assert.deepEqual(await noAr(), []);
  await publica(); const [nova] = await noAr(); assert.ok(nova.id > antes.id);
  assert.equal((await s.del(R + '/nota', chefe)).status, 200); assert.equal((await s.del(R + '/nota', chefe)).status, 404); assert.deepEqual(await noAr(), []);
  await publica(); assert.equal((await s.patch(R, { faleceu_em: null }, chefe)).status, 200); assert.deepEqual(await noAr(), []);
  await s.patch(R, { faleceu_em: dia(0) }, chefe); assert.deepEqual(await noAr(), [], 'a nota do engano não volta');
  const acoes = await q("SELECT detalhe->>'nota' AS n FROM log_auditoria WHERE acao = 'personalidade.nota' ORDER BY id"); assert.ok(['publicada', 'editada', 'tirada do ar'].every((n) => acoes.some((a) => a.n === n)));
});
