// Moderação por patente (XP): quem chega a Moderador modera memes e edições da Memepédia de quem tem patente MENOR, e só isso.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';

const skip = semBanco(); let db, s; const U = {};
const q = async (sql, v = []) => (await db.pool.query(sql, v)).rows, H = (u) => ({ headers: { 'X-Test-User': u } });
async function pessoa(nome, { xp = 0, papel = 'usuario' } = {}) {
  await s.get('/api/carteira', H(nome)); const [u] = await q('SELECT id FROM usuarios WHERE apelido = $1', [nome]); U[nome] = Number(u.id);
  await q('DELETE FROM eventos_xp WHERE usuario_id = $1', [u.id]); if (xp) await q("INSERT INTO eventos_xp (usuario_id, valor, motivo, ref) VALUES ($1, $2, 'teste', 't')", [u.id, xp]);
  await q('UPDATE usuarios SET xp = $2, papel = $3 WHERE id = $1', [u.id, xp, papel]);
}
let n = 0;
const envio = async (autor) => Number((await q(`INSERT INTO envios (usuario_id, titulo, ano, categoria, url, url_normalizada) VALUES ($1, $2, 2015, 'Zoeira', $3, $4) RETURNING id`, [U[autor], 'Envio número ' + ++n, 'https://youtu.be/zzzzzzzz' + String(n).padStart(3, '0'), 'yt:zzzzzzzz' + String(n).padStart(3, '0')]))[0].id);
const edicao = async (autor, campo = 'origem') => Number((await q("INSERT INTO memepedia_edicoes (meme_id, campo, texto, autor, usuario_id) VALUES ('dorgas-mano', $1, 'Texto novo de teste número ' || $2, $3, $4) RETURNING id", [campo, ++n, autor || 'visitante', autor ? U[autor] : null]))[0].id);
const fila = async (u) => (await s.get('/api/mod/fila', H(u))).json.itens.map((x) => Number(x.id)), votar = (u, id, voto, motivo) => s.post(`/api/mod/fila/${id}/voto`, { voto, ...(motivo ? { motivo } : {}) }, H(u));
before(async () => { if (skip) return; db = await bancoDeTeste({ seed: true }); s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) });
  await pessoa('novato', { xp: 200 }); await pessoa('quase', { xp: 2499 }); await pessoa('mod_a', { xp: 2500 }); await pessoa('mod_b', { xp: 3000 }); await pessoa('dona', { xp: 4000 }); await pessoa('lendaria', { xp: 60000 }); await pessoa('equipe', { papel: 'moderador' }); await pessoa('chefe', { papel: 'admin' }); });
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });

test('as 14 patentes saem do seed na ordem certa: Moderador em 2.500 e Lenda por último, em 60.000', { skip }, async () => {
  const p = await q('SELECT id, xp_minimo FROM patentes ORDER BY xp_minimo'); assert.equal(p.length, 14);
  assert.deepEqual(p.find((x) => x.id === 'moderador').xp_minimo, 2500); assert.deepEqual(p.at(-1), { id: 'lenda', xp_minimo: 60000 });
});

test('a fila abre sozinha na patente Moderador e mostra só quem tem patente menor', { skip }, async () => {
  const doNovato = await envio('novato'), doQuase = await envio('quase'), doB = await envio('mod_b'), daDona = await envio('dona'), daEquipe = await envio('equipe');
  assert.equal((await s.get('/api/mod/fila', H('quase'))).status, 403); assert.equal((await s.get('/api/mod/fila')).status, 401);
  assert.deepEqual(await fila('mod_a'), [doNovato, doQuase], 'nem a mesma patente, nem maior, nem a equipe');
  assert.deepEqual(await fila('dona'), [doNovato, doQuase, doB]); assert.deepEqual(await fila('lendaria'), [doNovato, doQuase, doB, daDona]);
  assert.deepEqual(await fila('equipe'), [doNovato, doQuase, doB, daDona]); assert.equal((await fila('chefe')).length, 5);
  for (const [quem, id] of [['mod_a', doB], ['mod_a', daDona], ['lendaria', daEquipe], ['mod_a', daEquipe]]) { assert.equal((await votar(quem, id, 'aprovado')).status, 403, `${quem} não vota`); assert.equal((await s.patch(`/api/mod/fila/${id}`, { titulo: 'Outro nome qualquer' }, H(quem))).status, 403, `${quem} não edita`); }
  assert.equal((await votar('quase', doNovato, 'aprovado')).status, 403);
  // dois votos iguais fecham, o autor ganha os prêmios e quem moderou ganha XP
  assert.equal((await votar('mod_a', doNovato, 'aprovado')).json.decidido, null); const f = (await votar('mod_b', doNovato, 'aprovado')).json; assert.equal(f.decidido, 'aprovado'); assert.ok(f.meme_id);
  assert.equal((await q("SELECT sum(valor)::int AS n FROM eventos_xp WHERE usuario_id = $1 AND motivo = 'mod_alinhado'", [U.mod_a]))[0].n, 15);
});

test('voto de minerva: empate só fecha com Dono de comunidade (ou admin); outro Moderador não desempata', { skip }, async () => {
  await pessoa('mod_c', { xp: 2600 }); const id = await envio('novato');
  await votar('mod_a', id, 'aprovado'); await votar('mod_b', id, 'rejeitado', 'não é meme'); assert.equal((await votar('mod_c', id, 'ajuste')).json.decidido, null);
  const f = (await votar('dona', id, 'duplicado')).json; assert.deepEqual([f.decidido, f.por], ['duplicado', 'desempate']);
  assert.ok((await s.get('/api/mod/recusados', H('mod_a'))).json.itens.some((x) => Number(x.id) === id));
  assert.equal((await q("UPDATE envios SET status = 'rejeitado', decidido_em = now() WHERE usuario_id = $1 RETURNING id", [U.dona])).length, 1); assert.ok(!(await s.get('/api/mod/recusados', H('mod_a'))).json.itens.some((x) => x.autor === 'dona'));
});

test('Memepédia: decide só edições de quem tem patente menor, nunca a própria; o resto do painel continua fechado', { skip }, async () => {
  const doNovato = await edicao('novato'), semConta = await edicao(null, 'hoje'), daDona = await edicao('dona', 'porque'), propria = await edicao('mod_a', 'curiosidades');
  assert.equal((await s.get('/api/mod/memepedia/pendentes', H('quase'))).status, 403);
  assert.deepEqual((await s.get('/api/mod/memepedia/pendentes', H('mod_a'))).json.itens.map((x) => x.id), [doNovato], 'edição sem conta não aparece: pode ser da própria pessoa, deslogada');
  assert.equal((await s.get('/api/mod/memepedia/pendentes', H('chefe'))).json.itens.length, 4);
  const dec = (u, id, status = 'aprovado') => s.post(`/api/mod/memepedia/edicoes/${id}/decidir`, { status }, H(u));
  assert.equal((await dec('mod_a', daDona)).status, 403); assert.equal((await dec('mod_a', propria)).status, 403); await q("UPDATE usuarios SET apelido = 'outro_nome' WHERE id = $1", [U.mod_a]); assert.equal((await dec('outro_nome', propria)).status, 403, 'trocar o apelido não engana'); await q("UPDATE usuarios SET apelido = 'mod_a' WHERE id = $1", [U.mod_a]);
  assert.equal((await dec('mod_a', doNovato)).status, 200); for (const u of ['mod_a', 'dona', 'lendaria']) assert.equal((await dec(u, semConta)).status, 403, `${u} não decide edição sem conta`); assert.equal((await dec('equipe', semConta, 'recusado')).status, 200);
  for (const u of ['mod_a', 'dona', 'lendaria']) {
    for (const p of ['/api/mod/remocoes', '/api/mod/memepedia/memes', '/api/mod/memepedia/memes/dorgas-mano', '/api/mod/arte/envios']) assert.equal((await s.get(p, H(u))).status, 403, `${u} ${p}`);
    for (const p of ['/api/admin/usuarios', '/api/admin/log', '/api/admin/feedback']) assert.equal((await s.get(p, H(u))).status, 401, `${u} ${p}`);
    assert.equal((await s.post('/api/mod/memepedia/memes/dorgas-mano/campos/origem', { texto: 'Tentando publicar direto' }, H(u))).status, 403); assert.equal((await s.post(`/api/mod/memepedia/edicoes/${doNovato}/restaurar`, {}, H(u))).status, 403);
  }
});

test('Memepédia: quem está logado assina pela conta, mesmo digitando outro nome', { skip }, async () => {
  assert.equal((await s.post('/api/memepedia', { id: 'dorgas-mano', campo: 'hoje', texto: 'Um texto com mais de dez letras', autor: 'lendaria' }, H('novato'))).status, 201);
  const [e] = await q('SELECT autor, usuario_id FROM memepedia_edicoes ORDER BY id DESC LIMIT 1'); assert.deepEqual([e.autor, Number(e.usuario_id)], ['novato', U.novato]);
});

test('/api/eu diz como a pessoa modera; o aviso aparece uma vez; o freio do admin tira na hora', { skip }, async () => {
  const eu = async (u) => (await s.get('/api/eu', H(u))).json;
  assert.equal((await eu('quase')).moderacao, null); assert.deepEqual((await eu('dona')).moderacao, { tipo: 'patente', desempata: true }); assert.equal((await eu('equipe')).moderacao.tipo, 'equipe');
  const a = await eu('mod_a'); assert.deepEqual([a.papel, a.moderacao, a.aviso_cargo], ['usuario', { tipo: 'patente', desempata: false }, 'patente']);
  assert.equal((await s.post('/api/eu/cargo-visto', {}, H('mod_a'))).json.cargo_avisado, 'patente'); assert.equal((await eu('mod_a')).aviso_cargo, null); assert.equal((await s.post('/api/eu/cargo-visto', {}, H('quase'))).json.cargo_avisado, null);
  const frear = (v, u = 'chefe') => s.post(`/api/admin/usuarios/${U.mod_a}/moderacao`, { bloqueada: v, motivo: 'teste' }, H(u));
  assert.equal((await frear(true, 'dona')).status, 401); assert.equal((await frear('sim')).status, 400); const r = await frear(true); assert.equal(r.json.usuario.moderacao_bloqueada, true);
  assert.equal((await s.get('/api/mod/fila', H('mod_a'))).status, 403); assert.equal((await eu('mod_a')).moderacao, null); assert.equal((await eu('mod_a')).patente.id, 'moderador', 'a patente continua');
  await frear(false); assert.equal((await s.get('/api/mod/fila', H('mod_a'))).status, 200); assert.equal((await q("SELECT count(*)::int AS n FROM log_auditoria WHERE acao LIKE 'usuario.moderacao_%'"))[0].n, 2);
  await q('UPDATE usuarios SET banido = true WHERE id = $1', [U.mod_a]); assert.equal((await s.get('/api/mod/fila', H('mod_a'))).status, 403);
});

test('salvar link de vídeo antigo pede a patente Colaborador também no servidor', { skip }, async () => {
  const b = { id: 'dorgas-mano', yt: 'abcdefghijk' }; assert.equal((await s.post('/api/links', b, H('novato'))).status, 403); assert.equal((await s.post('/api/links', b, H('quase'))).status, 201);
});
