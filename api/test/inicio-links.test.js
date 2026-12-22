// Minuto de início (…?t=1m30s) nos links que chegam pela comunidade e nos memes que vieram de envios.
// 1. POST /api/links com inicio grava o minuto; inválido vira "do começo";
// 2. /api/links/aprovados: sem minuto continua só o id; com minuto vira { yt, inicio };
// 3. /api/links/direto (equipe) grava e troca o minuto;
// 4. migração 043: recupera o minuto do link original dos envios aprovados (sem mexer em meme com início escolhido
//    ou com outro vídeo).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';

const skip = semBanco();
let db, s;
const q = async (sql, val) => (await db.pool.query(sql, val)).rows;
const adm = { headers: { Authorization: 'Bearer segredo-admin' } };

before(async () => {
  if (skip) return;
  db = await bancoDeTeste({ seed: true });
  s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test_p' }), adminToken: 'segredo-admin' });
});
after(async () => { if (s) await s.fechar(); if (db) await db.fechar(); });

async function usuario(apelido) {
  const { rows: [u] } = await db.pool.query('INSERT INTO usuarios (apelido, avatar_gato) VALUES ($1, $2) RETURNING id, apelido',
    [apelido, JSON.stringify({ fur: 0, pat: 0, eye: 0, acc: 0, clo: 0, bg: 0 })]);
  return u;
}

test('POST /api/links guarda o minuto do link; aprovados devolve { yt, inicio } só quando tem minuto', { skip }, async () => {
  const u = await usuario('link_minuto');
  await q("INSERT INTO eventos_xp (usuario_id, valor, motivo, ref) VALUES ($1, 500, 'teste', 'colab')", [u.id]); // salvar link: patente Colaborador
  const como = { headers: { 'X-Test-User': u.apelido } };
  assert.equal((await s.post('/api/links', { id: 'havaianas-de-pau', yt: 'AAAAAAAAAA1', inicio: 90 }, como)).status, 201);
  assert.equal((await s.post('/api/links', { id: 'o-pintinho-piu', yt: 'AAAAAAAAAA2', inicio: 'abc' }, como)).status, 201);
  assert.equal((await s.post('/api/links', { id: 'cala-boca-galvao', yt: 'AAAAAAAAAA3', inicio: '1m05s' }, como)).status, 201);
  const L = await q("SELECT meme_id, inicio FROM links_sugeridos WHERE yt LIKE 'AAAAAAAAAA%' ORDER BY yt");
  assert.deepEqual(L.map((x) => [x.meme_id, x.inicio]), [['havaianas-de-pau', 90], ['o-pintinho-piu', null], ['cala-boca-galvao', 65]]);
  for (const x of await q("SELECT id FROM links_sugeridos WHERE yt LIKE 'AAAAAAAAAA%'")) {
    assert.equal((await s.post(`/api/admin/links/${x.id}`, { status: 'aprovado' }, adm)).status, 200);
  }
  const r = await s.get('/api/links/aprovados');
  assert.deepEqual(r.json['havaianas-de-pau'], { yt: 'AAAAAAAAAA1', inicio: 90 });
  assert.equal(r.json['o-pintinho-piu'], 'AAAAAAAAAA2', 'sem minuto: continua só o id (compatível)');
  assert.deepEqual(r.json['cala-boca-galvao'], { yt: 'AAAAAAAAAA3', inicio: 65 });
});

test('migração 043: recupera o minuto dos envios aprovados', { skip }, async () => {
  const u = await usuario('envio_minuto');
  await q("INSERT INTO memes (id, titulo, ano, categoria, raridade, youtube_id, status) VALUES ('env-t1','T1',2012,'Zoeira','Comum','BBBBBBBBBB1','publicado'),('env-t2','T2',2012,'Zoeira','Comum','BBBBBBBBBB2','publicado'),('env-t3','T3',2012,'Zoeira','Comum','OUTROVIDEO3','publicado'),('env-t4','T4',2012,'Zoeira','Comum','BBBBBBBBBB4','publicado'),('env-t5','T5',2012,'Zoeira','Comum','BBBBBBBBBB5','publicado'),('env-t6','T6',2012,'Zoeira','Comum','BBBBBBBBBB6','publicado'),('env-t7','T7',2012,'Zoeira','Comum','BBBBBBBBBB7','publicado')");
  await q("UPDATE memes SET inicio = 7 WHERE id = 'env-t4'");
  const ins = (url, meme) => q("INSERT INTO envios (usuario_id, url, titulo, ano, categoria, status, meme_id) VALUES ($1,$2,'x',2012,'Zoeira','aprovado',$3)", [u.id, url, meme]);
  await ins('https://www.youtube.com/watch?v=BBBBBBBBBB1&t=1m30s', 'env-t1');
  await ins('https://youtu.be/BBBBBBBBBB2?t=45', 'env-t2');
  await ins('https://youtu.be/BBBBBBBBBB3?t=45', 'env-t3');   // o meme trocou de vídeo: não mexe
  await ins('https://youtu.be/BBBBBBBBBB4?t=99', 'env-t4');   // já tem início escolhido: não mexe
  // valores gigantes não podem estourar o inteiro e derrubar a migração (e o deploy): viram "do começo"
  await ins('https://youtu.be/BBBBBBBBBB5?t=99999999999', 'env-t5');
  await ins('https://youtu.be/BBBBBBBBBB6?t=9999999h', 'env-t6');
  await ins('https://youtu.be/BBBBBBBBBB7?t=999999999m999999999s', 'env-t7');
  await db.pool.query(readFileSync(new URL('../migrations/043_inicio_links.sql', import.meta.url), 'utf8').replace(/^SET LOCAL.*$/m, ''));
  const r = Object.fromEntries((await q("SELECT id, inicio FROM memes WHERE id LIKE 'env-t%'")).map((x) => [x.id, x.inicio]));
  assert.deepEqual(r, { 'env-t1': 90, 'env-t2': 45, 'env-t3': null, 'env-t4': 7, 'env-t5': null, 'env-t6': null, 'env-t7': null });
});

test('"Fotos" (nome antigo da 042) continua valendo como "Imagens" na API', { skip }, async () => {
  await q("INSERT INTO categorias (nome, ordem) VALUES ('Imagens', 99) ON CONFLICT DO NOTHING");
  await q("INSERT INTO memes (id, titulo, ano, categoria, raridade, status) VALUES ('alias-img','Alias',2012,'Imagens','Comum','publicado') ON CONFLICT DO NOTHING");
  const r = await s.get('/api/memes?categoria=Fotos&limite=500');
  assert.equal(r.status, 200);
  assert.ok(r.json.itens.some((m) => m.id === 'alias-img'), '?categoria=Fotos acha os memes de Imagens');
  const c = await s.post('/api/admin/memes', { id: 'alias-novo', titulo: 'Alias novo', ano: 2012, categoria: 'Fotos', raridade: 'Comum' }, adm);
  assert.equal(c.status, 201, JSON.stringify(c.json));
  assert.equal(c.json.meme.categoria, 'Imagens', 'criar com "Fotos" grava "Imagens"');
});
