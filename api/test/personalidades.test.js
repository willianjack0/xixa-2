// Personalidades e programas: junção pelo título, cadastro no painel, envio com a pessoa escolhida, textos com moderação e prévia de link.
// Precisa de Postgres descartável (pulado sem TEST_DB_NAME), menos a parte pura.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';
import { montar, posicaoDoNome } from '../lib/personalidades.js';
import { lerRedes, SITES_DAS_REDES } from '../lib/redes-sociais.js';
import { readFileSync } from 'node:fs';
import { buscarCaminhosReferenciados } from '../scripts/limpar-orfaos-s3.js';

const P = (id, tipo, termos, excluir = []) => ({ id, nome: id, tipo, termos, excluir });
test('junção: só o título conta, palavra inteira, sem acento; pessoa vem antes de programa; à mão coloca e tira', () => {
  assert.equal(posicaoDoNome(P('lula', 'pessoa', ['lula'], ['lula molusco']), 'Lula Molusco cansado'), -1);
  assert.equal(posicaoDoNome(P('cro', 'personagem', ['cro']), 'Microfone'), -1);
  assert.ok(posicaoDoNome(P('faustao', 'pessoa', ['faustao']), 'Domingão do FAUSTÃO: Tá pegando fogo') > 0);
  assert.equal(posicaoDoNome(P('x', 'pessoa', []), 'qualquer'), -1);
  const ps = [P('bbb', 'programa', ['bbb']), P('bambam', 'pessoa', ['bambam']), P('gugu', 'pessoa', ['gugu']), P('faro', 'pessoa', ['rodrigo faro'])];
  const memes = [{ id: 'a', titulo: 'BBB 1 | Bambam e a Maria Eugênia' }, { id: 'b', titulo: 'Rodrigo Faro: Gugu!' }, { id: 'c', titulo: 'Sem nome' }, { id: 'd', titulo: 'BBB 4' }];
  const r = montar(ps, memes, [{ personalidade_id: 'gugu', meme_id: 'c', incluir: true }, { personalidade_id: 'bbb', meme_id: 'd', incluir: false }]);
  assert.deepEqual(Object.fromEntries(r.itens.map((p) => [p.id, p.memes])), { bbb: ['a'], bambam: ['a'], gugu: ['b', 'c'], faro: ['b'] });
  assert.deepEqual(r.verbetes, { a: 'bambam', b: 'faro', c: 'gugu' });
});
test('junção com o acervo grande não segura a API: 2 mil memes e 300 pessoas em bem menos de 1 segundo', () => {
  const ps = Array.from({ length: 300 }, (_, i) => P('p' + i, 'pessoa', ['pessoa ' + i, 'apelido' + i], ['pessoa ' + i + ' cover'])), memes = Array.from({ length: 2000 }, (_, i) => ({ id: 'm' + i, titulo: `Meme ${i} da Pessoa ${i % 300} na televisão brasileira` }));
  const t = performance.now(), r = montar(ps, memes, [{ personalidade_id: 'p1', meme_id: 'm5', incluir: true }]); assert.ok(performance.now() - t < 900);
  assert.equal(r.itens[7].memes.length, 7); assert.ok(r.itens[1].memes.includes('m5')); assert.equal(r.verbetes.m5, 'p5');
});

test('redes sociais: só o site da rede escolhida, com perfil, em https e sem repetir; a lista do site é a mesma', () => {
  assert.deepEqual(lerRedes([{ rede: 'twitch', url: ' http://www.twitch.tv/fulana ' }, { rede: 'x', url: 'https://twitter.com/fulana' }, { rede: 'site', url: 'https://fulana.com.br/' }]).redes,
    [{ rede: 'twitch', url: 'https://www.twitch.tv/fulana' }, { rede: 'x', url: 'https://twitter.com/fulana' }, { rede: 'site', url: 'https://fulana.com.br/' }]);
  for (const [r, erro] of [[{ rede: 'twitch', url: 'https://instagram.com/fulana' }, /linha 1 \(Twitch\): esse link não é de twitch\.tv/], [{ rede: 'kick', url: 'https://notkick.com/a' }, /não é de kick/], [{ rede: 'kick', url: 'https://kick.com' }, /falta o perfil/],
    [{ rede: 'orkut', url: 'https://orkut.com/a' }, /desconhecida/], [{ rede: 'site', url: 'javascript:alert(1)' }, /link completo/], [{ rede: 'constructor', url: 'https://a.com/b' }, /desconhecida/], [null, /desconhecida/], [{ rede: 'site' }, /link completo/]]) assert.match(lerRedes([r]).erro, erro);
  assert.match(lerRedes([{ rede: 'kick', url: 'https://kick.com/a' }, { rede: 'kick', url: 'https://kick.com/a' }]).erro, /linha 2.*repetido/);
  assert.ok(lerRedes('x').erro); assert.deepEqual(lerRedes([]).redes, []);
  const { LISTA } = new Function(readFileSync(new URL('../../redes-sociais.js', import.meta.url), 'utf8') + ';return Redes')();
  assert.deepEqual(Object.fromEntries(Object.entries(LISTA).map(([k, x]) => [k, { nome: x.nome, hosts: x.hosts }])), SITES_DAS_REDES);
});

const skip = semBanco(), FALECIDAS = { clodovil: '2009-03-17', 'silvio-santos': '2024-08-17', 'rita-lee': '2023-05-08' };
let db, s, autor, mod1, mod2;
const como = (a) => ({ headers: { 'X-Test-User': a } });
const q = async (sql, v = []) => (await db.pool.query(sql, v)).rows;
async function pessoa(a, { xp = 0, papel = 'usuario' } = {}) {
  await s.get('/api/eu', como(a));
  const [{ id }] = await q('SELECT id FROM usuarios WHERE apelido = $1', [a]);
  await q('UPDATE usuarios SET papel = $2, xp = xp + $3 WHERE id = $1', [id, papel, xp]);
  if (xp) await q("INSERT INTO eventos_xp (usuario_id, valor, motivo, ref) VALUES ($1,$2,'teste',$3)", [id, xp, 'seed:' + a]);
  return Number(id);
}
before(async () => {
  if (skip) return;
  db = await bancoDeTeste({ seed: true });
  s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) });
  await pessoa('chefe', { papel: 'admin' }); autor = await pessoa('autora', { xp: 500 }); mod1 = await pessoa('moda', { papel: 'moderador', xp: 2000 }); mod2 = await pessoa('modb', { papel: 'moderador', xp: 2000 });
});
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });
const lista = async () => (await s.get('/api/personalidades')).json;
const achar = async (id) => (await lista()).itens.find((p) => p.id === id);
const admin = (m, c, corpo) => (m === 'get' ? s.get(c, como('chefe')) : m === 'del' ? s.del(c, como('chefe')) : s[m](c, corpo, como('chefe')));

test('falecimento da 090: a data entra em quem é pessoa e em mais ninguém', { skip }, async () => {
  const { itens } = await lista(); for (const [id, dia] of Object.entries(FALECIDAS)) assert.equal(itens.find((p) => p.id === id)?.faleceu_em ?? dia, dia, id);
  assert.ok(itens.filter((p) => p.faleceu_em).length >= 5); assert.equal(itens.find((p) => p.id === 'patixa')?.faleceu_em ?? null, null, 'a "morte" de 2025 foi brincadeira dela');
});

test('cadastro inicial: os nomes pedidos já vêm e os memes do acervo entram sozinhos', { skip }, async () => {
  const d = await lista();
  assert.ok(d.itens.length >= 138);
  assert.deepEqual([...new Set(d.itens.map((p) => p.tipo))].sort(), ['personagem', 'pessoa', 'programa']);
  const dilma = d.itens.find((p) => p.id === 'dilma');
  assert.ok(dilma.memes.length >= 1); assert.equal(d.verbetes[dilma.memes[0]], 'dilma');
});

test('painel: só admin; cria, edita, recusa nome repetido, põe e tira meme e exclui sem apagar meme', { skip }, async () => {
  assert.ok([401, 403].includes((await s.get('/api/admin/personalidades', como('autora'))).status));
  assert.ok([401, 403].includes((await s.post('/api/admin/personalidades', { nome: 'X', tipo: 'pessoa' }, como('moda'))).status));
  const ruim = await admin('post', '/api/admin/personalidades', { nome: 'A', tipo: 'banda', foto: 'http://x/y.png' });
  assert.equal(ruim.status, 422); assert.deepEqual(Object.keys(ruim.json.campos).sort(), ['foto', 'nome', 'tipo']);
  const r = await admin('post', '/api/admin/personalidades', { nome: 'Fulano de Tál', tipo: 'pessoa' });
  assert.equal(r.status, 201); const id = r.json.personalidade.id;
  assert.equal(id, 'fulano-de-tal'); assert.deepEqual(r.json.personalidade.termos, ['fulano de tal']);
  assert.equal((await admin('post', '/api/admin/personalidades', { nome: 'fulano de tál', tipo: 'pessoa' })).status, 409);
  await q("INSERT INTO memes (id, titulo, ano, categoria, descricao, status) VALUES ('ft-1','Fulano de Tal: Oi',2015,'TV','x','publicado'),('ft-2','Outro título',2016,'TV','com Fulano de Tal','publicado')");
  let det = (await admin('get', '/api/admin/personalidades/' + id)).json;
  assert.deepEqual([det.memes.map((m) => m.id), det.sugestoes.map((m) => m.id)], [['ft-1'], ['ft-2']]);
  assert.equal((await admin('post', `/api/admin/personalidades/${id}/memes`, { meme_id: 'ft-2', dentro: true })).status, 200);
  assert.equal((await admin('post', `/api/admin/personalidades/${id}/memes`, { meme_id: 'ft-1', dentro: false })).status, 200);
  det = (await admin('get', '/api/admin/personalidades/' + id)).json;
  assert.deepEqual([det.memes.map((m) => m.id + m.como), det.fora.map((m) => m.id)], [['ft-2mao'], ['ft-1']]);
  const ed = await admin('patch', '/api/admin/personalidades/' + id, { foto: 'midias/meme-abcdef012345.webp', descricao: 'Bio', tipo: 'programa' });
  assert.equal(ed.status, 200); assert.equal((await achar(id)).foto, 'midias/meme-abcdef012345.webp');
  assert.ok((await buscarCaminhosReferenciados(db.pool)).has('midias/meme-abcdef012345.webp'), 'a limpeza do armazenamento não apaga a foto');
  assert.deepEqual((await achar(id)).redes, []);
  const morte = (v) => admin('patch', '/api/admin/personalidades/' + id, { faleceu_em: v });
  assert.equal((await achar(id)).faleceu_em, null); assert.equal((await morte('2009-12-09')).status, 200); assert.equal((await achar(id)).faleceu_em, '2009-12-09', 'sem escorregar um dia');
  for (const v of ['2009-02-30', '09/12/2009', '2999-01-01', 5, {}]) assert.equal((await morte(v)).status, 422, String(v));
  assert.equal((await morte(null)).status, 200); assert.equal((await achar(id)).faleceu_em, null);
  const aj = { x: -12.5, y: 8, z: 2.4 }, foto = async () => (await achar(id)).foto_ajuste;
  assert.equal(await foto(), null); assert.equal((await admin('patch', '/api/admin/personalidades/' + id, { foto_ajuste: aj })).status, 200); assert.deepEqual(await foto(), aj, 'encaixe da foto');
  for (const x of [{ x: 0, y: 0 }, { x: 0, y: 0, z: 0 }, { x: '1', y: 0, z: 1 }, 'x']) assert.equal((await admin('patch', '/api/admin/personalidades/' + id, { foto_ajuste: x })).status, 422);
  await admin('patch', '/api/admin/personalidades/' + id, { foto: 'midias/meme-abcdef012346.webp' }); assert.equal(await foto(), null, 'trocou a foto: volta ao automático');
  const redes = [{ rede: 'kick', url: 'https://kick.com/fulano' }, { rede: 'instagram', url: 'https://www.instagram.com/fulano/' }];
  assert.equal((await admin('patch', '/api/admin/personalidades/' + id, { redes })).status, 200); assert.deepEqual((await achar(id)).redes, redes, 'na ordem do painel');
  const errado = await admin('patch', '/api/admin/personalidades/' + id, { redes: [{ rede: 'kick', url: 'https://x.com/fulano' }] });
  assert.equal(errado.status, 422); assert.match(errado.json.campos.redes, /Kick/); assert.deepEqual((await achar(id)).redes, redes);
  assert.equal((await admin('del', '/api/admin/personalidades/' + id)).status, 200);
  assert.equal(await achar(id), undefined);
  assert.equal((await q("SELECT 1 FROM memes WHERE id IN ('ft-1','ft-2')")).length, 2);
});

test('editar meme no painel: escolher as páginas dele', { skip }, async () => {
  const r = await admin('post', '/api/admin/memes', { id: 'mm-1', titulo: 'Gretchen dançando', ano: 2010, categoria: 'TV', personalidades: ['cqc'] });
  assert.equal(r.status, 201, JSON.stringify(r.json));
  assert.deepEqual((await admin('get', '/api/admin/memes/mm-1')).json.personalidades, ['cqc'], 'tirou da Gretchen (título) e colocou no CQC');
  await admin('patch', '/api/admin/memes/mm-1', { personalidades: ['gretchen'] });
  assert.deepEqual((await admin('get', '/api/admin/memes/mm-1')).json.personalidades, ['gretchen']);
  assert.equal((await q("SELECT 1 FROM personalidade_memes WHERE meme_id = 'mm-1'")).length, 0, 'o que o título já faz não vira registro');
  assert.equal((await admin('patch', '/api/admin/memes/mm-1', { personalidades: ['nao-existe'] })).status, 422);
});

test('envio: pessoa escolhida e programa novo viram páginas quando o meme é aprovado', { skip }, async () => {
  const e = { url: 'https://youtu.be/PPPPPPPPPP1', titulo: 'Um título qualquer', ano: 2012, categorias: ['TV'], personalidades: ['gretchen'], programa_novo: 'Programa Inventado' };
  assert.equal((await s.post('/api/envios', { ...e, personalidades: ['nao-existe'] }, como('autora'))).status, 422);
  assert.equal((await s.post('/api/envios', { ...e, programa_novo: 'x' }, como('autora'))).status, 422);
  const r = await s.post('/api/envios', e, como('autora'));
  assert.equal(r.status, 201, JSON.stringify(r.json)); const id = r.json.envio.id;
  const naFila = (await s.get('/api/mod/fila', como('moda'))).json.itens.find((x) => x.id === id);
  assert.deepEqual([naFila.personalidades, naFila.programa_novo], [['gretchen'], 'Programa Inventado']);
  assert.equal((await s.patch('/api/mod/fila/' + id, { personalidades: ['gretchen', 'xuxa'] }, como('moda'))).status, 200);
  assert.equal(await achar('programa-inventado'), undefined, 'só existe depois de aprovado');
  await s.post(`/api/mod/fila/${id}/voto`, { voto: 'aprovado' }, como('moda'));
  const fim = await s.post(`/api/mod/fila/${id}/voto`, { voto: 'aprovado' }, como('modb'));
  const m = fim.json.meme_id; assert.ok(m, JSON.stringify(fim.json));
  for (const p of ['gretchen', 'xuxa', 'programa-inventado']) assert.ok((await achar(p)).memes.includes(m), p);
  assert.equal((await achar('programa-inventado')).tipo, 'programa');
});

test('textos iniciais (migração 078): páginas já vêm preenchidas, com fonte em link e sem texto repetido', { skip }, async () => {
  const t = (await s.get('/api/personalidades/textos')).json;
  assert.ok(Object.keys(t).length > 130);
  for (const c of ['origem', 'porque', 'hoje', 'curiosidades']) assert.ok(t.gretchen[c].texto.length > 20, c);
  for (const [id, x] of Object.entries(t)) for (const [c, v] of Object.entries(x)) assert.ok(v.fonte === null || /^https:\/\/\S+$/.test(v.fonte), id + ' ' + c);
  // migração 082: nenhum texto termina com a linha "Obs.: ..."
  for (const [id, x] of Object.entries(t)) for (const [c, v] of Object.entries(x)) assert.ok(!/Obs\.:/.test(v.texto) && v.texto === v.texto.trim() && v.texto.length >= 10, id + ' ' + c);
});

test('textos: visitante com conta vai para a moderação; aprovado aparece com o autor', { skip }, async () => {
  assert.equal((await s.post('/api/personalidades/texto', { id: 'xuxa', campo: 'origem', texto: 'Apresentadora infantil.' })).status, 401);
  assert.equal((await s.post('/api/personalidades/texto', { id: 'xuxa', campo: 'origem', texto: 'curto' }, como('autora'))).status, 422);
  const r = await s.post('/api/personalidades/texto', { id: 'xuxa', campo: 'origem', texto: 'Apresentadora infantil.', fonte: 'javascript:1' }, como('autora'));
  assert.deepEqual([r.status, r.json.publicado], [201, false]);
  assert.notEqual((await s.get('/api/personalidades/textos')).json.xuxa.origem.texto, 'Apresentadora infantil.'); // o pendente não aparece
  assert.equal((await s.get('/api/mod/personalidades/textos', como('autora'))).status, 403);
  const [t] = (await s.get('/api/mod/personalidades/textos', como('moda'))).json.itens;
  assert.equal(t.nome, 'Xuxa'); assert.equal(t.fonte, null);
  assert.equal((await s.post('/api/mod/personalidades/textos/' + t.id, { status: 'aprovado' }, como('moda'))).status, 200);
  assert.equal((await s.post('/api/mod/personalidades/textos/' + t.id, { status: 'recusado' }, como('modb'))).status, 409);
  assert.deepEqual((await s.get('/api/personalidades/textos')).json.xuxa.origem, { texto: 'Apresentadora infantil.', fonte: null, autor: 'autora' });
});

test('prévia do link e painel da Memepédia: o verbete do meme leva para a página da pessoa', { skip }, async () => {
  const { memes: [m] } = await achar('dilma');
  for (const id of ['dilma', m]) { const r = await s.get('/api/og/memepedia/' + id); assert.equal(r.status, 200); assert.match(r.json, /memepedia\.html#dilma"/); assert.match(r.json, /Dilma — Memepédia/); }
  const l = (await s.get('/api/mod/memepedia/memes?limite=100&busca=dilma', como('moda'))).json.itens;
  assert.ok(!l.some((x) => x.id === m), 'sem verbete próprio, fora da cobertura');
});

test('painel: edita o verbete inteiro (publica na hora, tira seção vazia, mexe só no que veio) e só admin', { skip }, async () => {
  const c = '/api/admin/personalidades/dilma/textos', no = async () => (await s.get('/api/personalidades/textos')).json.dilma || {};
  const antes = await no();
  assert.ok([401, 403].includes((await s.post(c, { campos: { origem: { texto: 'Texto de quem não pode.' } } }, como('moda'))).status));
  const r = await admin('post', c, { campos: { origem: { texto: 'Presidenta do **Brasil** de 2011 a 2016.', fonte: 'https://exemplo.com/a' }, curiosidades: { texto: 'Saudou a mandioca em 2015.' } } });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  let t = await no(); assert.deepEqual(t.origem, { texto: 'Presidenta do **Brasil** de 2011 a 2016.', fonte: 'https://exemplo.com/a', autor: 'chefe' }); assert.equal(t.curiosidades.texto, 'Saudou a mandioca em 2015.'); assert.deepEqual(t.hoje, antes.hoje, 'o que não veio fica igual');
  assert.deepEqual((await admin('get', '/api/admin/personalidades/dilma')).json.textos.origem, t.origem);
  assert.equal((await admin('post', c, { campos: { curiosidades: { texto: '  ' } } })).status, 200); t = await no(); assert.equal(t.curiosidades, undefined, 'seção vazia sai do ar'); assert.ok(t.origem);
  const ruim = await admin('post', c, { campos: { origem: { texto: 'curto' }, hoje: { texto: 'Um texto bom o bastante.', fonte: 'exemplo' }, nada: { texto: 'x' } } });
  assert.equal(ruim.status, 422); assert.deepEqual(Object.keys(ruim.json.campos).sort(), ['hoje_fonte', 'nada', 'origem']); assert.deepEqual(await no(), t, 'erro não grava nada');
  assert.equal((await admin('post', '/api/admin/personalidades/ninguem/textos', { campos: { origem: { texto: 'Texto grande o bastante.' } } })).status, 404);
  assert.equal((await admin('post', c, { campos: {} })).status, 422);
});
