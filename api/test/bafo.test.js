// Bafo (economia/bafo.js) contra Postgres descartável (pulado sem TEST_DB_NAME): quem chama joga primeiro, as batidas ficam gravadas e só
// aparecem uma a uma para quem encara; o servidor refaz a partida, passa as figurinhas e nunca deixa a primeira cópia sair.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';
import { excluirConta } from '../lib/lgpd.js';
import '../economia/bafo-regras.js';

const R = globalThis.BafoRegras, skip = semBanco();
let db, s, cartas, ultima = 0;
const como = (apelido) => ({ headers: { 'X-Test-User': apelido } });
const GET = (c, u) => s.get(c, como(u));
const POST = (c, corpo, u) => s.post(c, corpo, como(u));
const q = async (sql, v) => (await db.pool.query(sql, v)).rows;
const ok = (r, status = 200) => { assert.equal(r.status, status, JSON.stringify(r.json)); return r.json; };
const falha = (r, status, codigo) => { assert.equal(r.status, status, JSON.stringify(r.json)); assert.equal(r.json.codigo, codigo); };

before(async () => {
  if (skip) return;
  db = await bancoDeTeste({ seed: true });
  s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) });
  const por = async (r, n) => (await q('SELECT id FROM cartas WHERE raridade = $1 ORDER BY id LIMIT $2', [r, n])).map((c) => c.id);
  cartas = { Comum: await por('Comum', 60), Raro: await por('Raro', 20), 'Mítico': await por('Mítico', 2) };
});
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });

// ---- apoio ----
async function pessoa(apelido, { apta = true } = {}) {
  await GET('/api/carteira', apelido);
  const [{ id }] = await q('SELECT id FROM usuarios WHERE lower(apelido) = lower($1)', [apelido]);
  if (apta) await q("UPDATE usuarios SET criado_em = now() - interval '10 days', cadastro_completo_em = now(), avatar_gato = '{\"fur\":3}' WHERE id = $1", [id]);
  return Number(id);
}
const dar = (id, carta, n) => q('INSERT INTO inventario_cartas (usuario_id, carta_id, quantidade) VALUES ($1,$2,$3) ON CONFLICT (usuario_id, carta_id) DO UPDATE SET quantidade = $3', [id, carta, n]);
const qtd = async (id, carta) => (await q('SELECT quantidade FROM inventario_cartas WHERE usuario_id = $1 AND carta_id = $2', [id, carta]))[0]?.quantidade ?? 0;
const novas = (r, n) => { const l = cartas[r].slice(ultima, ultima + n); ultima += n; if (l.length < n) { ultima = n; return cartas[r].slice(0, n); } return l; };
/** as batidas perfeitas (d = 0) ou erradas (d = 9, solta cedo demais) de uma partida: d em meias zonas a partir do meio do dourado */
function batidas(raridades, semente, d) {
  const lado = raridades.map((r) => ({ r })); let resto = R.monte(lado, lado, semente); const L = [];
  for (let n = 0; n < raridades.length && resto.length; n++) {
    const a = R.alvo(resto, semente, n), x = d[n] ?? d.at(-1), pc = Math.round((x === 9 ? 5 : a.meio + x * a.zona / 2) * 100) / 100, v = R.viram(resto, R.nivel(pc, a));
    L.push(pc); resto = resto.filter((k) => !v.includes(k));
  }
  return L;
}
// a batida em tempo real: pede a vez (o giz sai) e adianta o relógio da vez, para os testes não esperarem a volta do giz
const bater = async (u, id, n, pc) => {
  await POST(`/api/bafo/${id}/vez`, { n }, u);
  await q("UPDATE bafos SET vez_em = vez_em - interval '5 seconds' WHERE id = $1 AND vez_em IS NOT NULL", [id]);
  return POST(`/api/bafo/${id}/bater`, { n, pc }, u);
};
/** duas pessoas com repetidas das mesmas raridades */
async function dupla(a, b, raridades = ['Raro', 'Comum', 'Comum']) {
  const ia = await pessoa(a), ib = await pessoa(b), pega = () => raridades.map((r) => novas(r, 1)[0]), ca = pega(), cb = pega();
  for (const c of ca) await dar(ia, c, 2);
  for (const c of cb) await dar(ib, c, 2);
  return { ia, ib, ca, cb, raridades };
}
/** quem chama monta e joga tudo; devolve { id, semente, j } */
async function chamar(a, d, forca, para) {
  const c = ok(await POST('/api/bafo', { cartas: d.ca, ...(para ? { para } : {}) }, a), 201), j = batidas(d.raridades, c.semente, forca);
  for (const [n, pc] of j.entries()) { const r = ok(await bater(a, c.id, n, pc)); assert.equal(r.fim, n === j.length - 1); }
  return { ...c, j };
}
async function encarar(b, c, d, forca) {
  const e = ok(await POST(`/api/bafo/${c.id}/encarar`, { cartas: d.cb }, b)), j = batidas(d.raridades, e.semente, forca); let r;
  for (const [n, pc] of j.entries()) { r = ok(await bater(b, c.id, n, pc)); if (!r.fim) assert.deepEqual(r.dele, c.j.slice(0, n + 1), 'só as batidas já liberadas'); }
  return r;
}

test('a cópia das regras na API é idêntica à do site', () => {
  assert.equal(readFileSync(new URL('../economia/bafo-regras.js', import.meta.url), 'utf8'), readFileSync(new URL('../../bafo-regras.js', import.meta.url), 'utf8'));
});

test('partida completa: chamado direto, batidas escondidas, quem ganha leva só o que virou do outro', { skip }, async () => {
  const d = await dupla('bf-ana', 'bf-bia'), c = await chamar('bf-ana', d, [9], 'BF-Bia');
  // o que foi casado fica reservado e não serve para troca
  assert.equal((await GET('/api/trocas/limites', 'bf-ana')).json.reservadas[d.ca[0]], 1);
  falha(await POST('/api/trocas', { carta_oferecida: d.ca[0], carta_pedida: d.cb[0] }, 'bf-ana'), 409, 'carta_reservada');
  // quem foi chamado vê o convite, sem pontos nem batidas
  const L = ok(await GET('/api/bafo', 'bf-bia')); assert.equal(L.chamados.length, 1); assert.equal(L.mesas.length, 0);
  assert.deepEqual(L.chamados[0].cartas, d.ca); assert.equal(L.chamados[0].quem, 'bf-ana'); assert.equal(L.chamados[0].gato.fur, 3);
  assert.ok(!/ponto|batida|jogada|semente/.test(JSON.stringify(L.chamados)));
  const av = (await GET('/api/notificacoes', 'bf-bia')).json.itens[0]; assert.equal(av.tipo, 'bafo_chamou'); assert.equal(av.texto, 'bf-ana te chamou para um bafo valendo 3 figurinhas'); assert.equal(av.link, '/album.html?bafo');
  // outra pessoa não vê nem encara
  await pessoa('bf-xereta'); falha(await POST(`/api/bafo/${c.id}/encarar`, { cartas: d.cb }, 'bf-xereta'), 404, 'bafo_inexistente'); falha(await bater('bf-xereta', c.id, 0, 50), 404, 'bafo_inexistente');
  const xp0 = (await q('SELECT xp, moedas FROM usuarios WHERE id = $1', [d.ib]))[0], r = await encarar('bf-bia', c, d, [0]);
  assert.equal(r.resultado.venci, 1); assert.equal(r.resultado.segundo, true); assert.deepEqual(r.resultado.jogada_dele, c.j);
  // refaz a conta na mão: só o que era da ana E a bia virou
  const mt = R.monte(r.resultado.minhas, r.resultado.dele, c.semente, true), jb = R.jogar(mt, c.semente, r.resultado.jogada), levou = jb.viradas.filter((k) => k.dono === 'ele').map((k) => k.id);
  assert.ok(levou.length > 0);
  for (const x of d.ca) { assert.equal(await qtd(d.ia, x), levou.includes(x) ? 1 : 2, 'a primeira cópia fica'); assert.equal(await qtd(d.ib, x), levou.includes(x) ? 1 : 0); }
  for (const x of d.cb) assert.equal(await qtd(d.ib, x), 2);
  // partida não paga moeda; XP só da figurinha nova, e o razão confere
  const [u] = await q("SELECT xp::int, moedas::int, (SELECT coalesce(sum(valor),0) FROM eventos_xp WHERE usuario_id = u.id)::int AS rx, (SELECT coalesce(sum(valor),0) FROM eventos_xp WHERE usuario_id = u.id AND motivo NOT IN ('carta_nova','visita_diaria'))::int AS fora FROM usuarios u WHERE id = $1", [d.ib]);
  assert.equal(u.moedas, Number(xp0.moedas)); assert.equal(u.xp, u.rx); assert.equal(u.fora, 0); assert.equal(u.xp - Number(xp0.xp), r.resultado.xp_ganho);
  // quem chamou é avisado e vê o mesmo placar, do lado dele
  const n = (await GET('/api/notificacoes', 'bf-ana')).json.itens[0]; assert.equal(n.tipo, 'bafo_resultado'); assert.equal(n.texto, 'bf-bia encarou o seu bafo. Veja quem levou!'); assert.equal(n.link, '/album.html?bafo=' + c.id);
  const la = ok(await GET('/api/bafo', 'bf-ana')); assert.deepEqual(la.resultados.map((x) => [x.id, x.venci]), [[c.id, -1]]); assert.equal(la.hoje, 1);
  const pa = ok(await GET('/api/bafo/' + c.id, 'bf-ana')); assert.equal(pa.venci, -1); assert.equal(pa.segundo, false); assert.deepEqual(pa.jogada, c.j);
  assert.equal(ok(await GET('/api/bafo', 'bf-ana')).resultados.length, 0, 'visto uma vez, sai da lista');
  assert.deepEqual((await GET('/api/trocas/limites', 'bf-ana')).json.reservadas, {}); falha(await GET('/api/bafo/' + c.id, 'bf-xereta'), 404, 'bafo_inexistente');
  assert.equal((await q("SELECT count(*)::int AS n FROM log_auditoria WHERE acao = 'bafo.decidir' AND alvo = $1", ['bafos:' + c.id]))[0].n, 1);
});

test('o monte é o mesmo para os dois: a posição que vira na tela de quem chamou é a que muda de dono', { skip }, async () => {
  const d = await dupla('mo-ana', 'mo-bia', ['Comum', 'Comum', 'Raro']), c = await chamar('mo-ana', d, [0]);
  // na tela da ana, jogando sozinha: as dela têm nome, as do outro só a raridade
  const minhas = d.ca.map((id, i) => ({ id, r: d.raridades[i] })), soAna = R.jogar(R.monte(minhas, minhas.map((k) => ({ r: k.r })), c.semente), c.semente, c.j), dela = soAna.viradas.filter((k) => k.dono === 'eu').map((k) => k.id), doOutro = soAna.viradas.filter((k) => k.dono === 'ele').length;
  const r = await encarar('mo-bia', c, { ...d, cb: [d.cb[2], d.cb[1], d.cb[0]] }, [9]); assert.equal(r.resultado.venci, -1);
  const v = ok(await GET('/api/bafo/' + c.id, 'mo-ana')), vista = R.jogar(R.monte(v.minhas, v.dele, v.semente, v.segundo), v.semente, v.jogada).viradas;
  assert.deepEqual(vista.filter((k) => k.dono === 'eu').map((k) => k.id), dela); assert.equal(vista.filter((k) => k.dono === 'ele').length, doOutro);
  for (const x of vista.filter((k) => k.dono === 'ele')) { assert.equal(await qtd(d.ia, x.id), 1); assert.equal(await qtd(d.ib, x.id), 1); }
});

test('mesa aberta: um só encara, mesmo com dois ao mesmo tempo; empate devolve tudo', { skip }, async () => {
  const d = await dupla('ma-ana', 'ma-bia'), ic = await pessoa('ma-caio'); for (const x of d.cb) await dar(ic, x, 2);
  const c = await chamar('ma-ana', d, [9]);
  assert.ok(ok(await GET('/api/bafo', 'ma-caio')).mesas.some((m) => m.id === c.id)); assert.ok(!ok(await GET('/api/bafo', 'ma-ana')).mesas.some((m) => m.id === c.id), 'a minha não aparece para mim');
  falha(await POST(`/api/bafo/${c.id}/encarar`, { cartas: d.ca }, 'ma-ana'), 409, 'proprio_bafo');
  const [x, y] = await Promise.all(['ma-bia', 'ma-caio'].map((u) => POST(`/api/bafo/${c.id}/encarar`, { cartas: d.cb }, u))); assert.deepEqual([x.status, y.status].sort(), [200, 409]);
  assert.equal([x, y].find((r) => r.status === 409).json.codigo, 'bafo_ocupado');
  const quem = x.status === 200 ? 'ma-bia' : 'ma-caio', j = batidas(d.raridades, c.semente, [9]); let r; for (const [n, pc] of j.entries()) r = ok(await bater(quem, c.id, n, pc));
  assert.equal(r.resultado.venci, 0); for (const k of [...d.ca]) assert.equal(await qtd(d.ia, k), 2); assert.deepEqual((await GET('/api/trocas/limites', quem)).json.reservadas, {});
});

test('batida gravada não volta: reenvio responde igual, outra batida no lugar é recusada, fora de ordem também', { skip }, async () => {
  const d = await dupla('bg-ana', 'bg-bia'), c = await chamar('bg-ana', d, [.5]); ok(await POST(`/api/bafo/${c.id}/encarar`, { cartas: d.cb }, 'bg-bia'));
  const j = batidas(d.raridades, c.semente, [9]); falha(await bater('bg-bia', c.id, 1, 50), 409, 'batida_fora_de_ordem');
  const um = ok(await bater('bg-bia', c.id, 0, j[0])); assert.deepEqual(ok(await bater('bg-bia', c.id, 0, j[0])), um, 'a resposta se perdeu: manda de novo');
  falha(await bater('bg-bia', c.id, 0, 61.5), 409, 'batida_gravada'); assert.equal((await q('SELECT cardinality(batidas_b) AS n FROM bafos WHERE id = $1', [c.id]))[0].n, 1);
  for (const pc of [-1, 101, 'x', null]) assert.equal((await bater('bg-bia', c.id, 1, pc)).status, 400);
  // no meio: a lista devolve de onde continuar, sem adiantar as batidas do outro
  const m = ok(await GET('/api/bafo', 'bg-bia')).no_meio; assert.equal(m.id, c.id); assert.equal(m.segundo, true); assert.deepEqual(m.jogada, [j[0]]); assert.deepEqual(m.jogada_dele, c.j.slice(0, 1)); assert.deepEqual(m.dele.map((k) => k.id), d.ca);
  falha(await POST('/api/bafo', { cartas: [d.cb[0]] }, 'bg-bia'), 409, 'ja_jogando');
  await bater('bg-bia', c.id, 1, j[1]); const f = ok(await bater('bg-bia', c.id, 2, j[2])); assert.equal(f.fim, true); assert.equal(f.resultado.venci, -1);
  const de = ok(await bater('bg-bia', c.id, 2, j[2])); assert.equal(de.resultado.venci, -1, 'reenvio da última: o placar de novo'); assert.equal((await q('SELECT count(*)::int AS n FROM log_auditoria WHERE alvo = $1', ['bafos:' + c.id]))[0].n, 1);
});

test('sair no meio e sumir: as batidas que faltam contam como erradas; sem nenhuma batida, a mesa volta', { skip }, async () => {
  const d = await dupla('sm-ana', 'sm-bia'), c = await chamar('sm-ana', d, [0]); ok(await POST(`/api/bafo/${c.id}/encarar`, { cartas: d.cb }, 'sm-bia'));
  const passou = () => q("UPDATE bafos SET ativo_em = now() - interval '11 minutes' WHERE id = $1", [c.id]);
  await passou(); let L = ok(await GET('/api/bafo', 'sm-bia')); assert.equal(L.no_meio, null); assert.ok(L.mesas.some((m) => m.id === c.id), 'não bateu nenhuma: volta a ficar aberta'); assert.equal(L.hoje, 0); assert.deepEqual((await GET('/api/trocas/limites', 'sm-bia')).json.reservadas, {});
  ok(await POST(`/api/bafo/${c.id}/encarar`, { cartas: d.cb }, 'sm-bia')); ok(await bater('sm-bia', c.id, 0, 10)); await passou(); L = ok(await GET('/api/bafo', 'sm-ana')); assert.deepEqual(L.resultados.map((r) => r.venci), [1]);
  assert.match((await GET('/api/notificacoes', 'sm-bia')).json.itens[0].texto, /^O seu bafo contra sm-ana acabou: você perdeu/);
  // quem chama também: desistir abre a mesa com o que já fez; sumir sem bater cancela e não gasta o dia
  const e = await dupla('sm-caio', 'sm-duda'), k = ok(await POST('/api/bafo', { cartas: e.ca }, 'sm-caio'), 201); ok(await bater('sm-caio', k.id, 0, batidas(e.raridades, k.semente, [0])[0]));
  const s1 = ok(await POST(`/api/bafo/${k.id}/desistir`, {}, 'sm-caio')); assert.equal(s1.fim, true); assert.ok(s1.pontos > 0); assert.deepEqual((await q('SELECT status, batidas_a FROM bafos WHERE id = $1', [k.id]))[0].batidas_a.slice(1).map(Number), [100, 100]);
  for (const x of e.ca) await dar(e.ia, x, 3); const v = ok(await POST('/api/bafo', { cartas: e.ca }, 'sm-caio'), 201); await q("UPDATE bafos SET ativo_em = now() - interval '11 minutes' WHERE id = $1", [v.id]);
  assert.equal(ok(await GET('/api/bafo', 'sm-caio')).hoje, 1); assert.equal((await q('SELECT status FROM bafos WHERE id = $1', [v.id]))[0].status, 'cancelado');
});

test('só repetida livre, mesma raridade, 1, 3 ou 5, e nunca Mítico', { skip }, async () => {
  const d = await dupla('rg-ana', 'rg-bia', ['Comum']), [so, outra, rara] = [...novas('Comum', 2), novas('Raro', 1)[0]], cria = (cartas, u = 'rg-ana', x = {}) => POST('/api/bafo', { cartas, ...x }, u);
  await dar(d.ia, so, 1); falha(await cria([so]), 409, 'carta_unica'); falha(await cria([outra]), 409, 'sem_a_carta'); falha(await cria([d.ca[0], so]), 422, 'tamanho_invalido'); falha(await cria([]), 422, 'tamanho_invalido');
  await dar(d.ia, outra, 9); falha(await cria([d.ca[0], outra, outra]), 422, 'carta_repetida'); falha(await cria(['nao-existe']), 404, 'carta_inexistente'); falha(await cria('x'), 400, 'dados_invalidos');
  await dar(d.ia, cartas['Mítico'][0], 3); falha(await cria([cartas['Mítico'][0]]), 422, 'raridade_bloqueada');
  falha(await cria(d.ca, 'rg-ana', { para: 'ninguem-aqui' }), 404, 'pessoa_invalida'); falha(await cria(d.ca, 'rg-ana', { para: 'rg-ana' }), 422, 'pessoa_invalida');
  await pessoa('rg-nova', { apta: false }); falha(await cria(d.ca, 'rg-ana', { para: 'rg-nova' }), 409, 'pessoa_inapta'); falha(await cria(d.ca, 'rg-nova'), 403, 'conta_inapta'); assert.equal((await s.post('/api/bafo', { cartas: d.ca })).status, 401);
  await dar(d.ia, novas('Raro', 1)[0], 2); const [{ carta_id: meuRaro }] = await q("SELECT carta_id FROM inventario_cartas i JOIN cartas c ON c.id = i.carta_id WHERE i.usuario_id = $1 AND c.raridade = 'Raro' AND i.quantidade > 1", [d.ia]);
  falha(await cria([meuRaro], 'rg-ana', { para: 'rg-bia' }), 409, 'pessoa_sem_repetidas');
  // em oferta de troca aberta também está reservada
  await q("INSERT INTO trocas (proponente_id, carta_oferecida, carta_pedida, expira_em) VALUES ($1,$2,$3, now() + interval '1 day')", [d.ia, d.ca[0], so]); falha(await cria(d.ca), 409, 'carta_reservada'); await q('DELETE FROM trocas WHERE proponente_id = $1', [d.ia]);
  const c = await chamar('rg-ana', d, [9]); await dar(d.ib, rara, 2); falha(await POST(`/api/bafo/${c.id}/encarar`, { cartas: [rara] }, 'rg-bia'), 422, 'raridade_diferente'); falha(await POST(`/api/bafo/${c.id}/encarar`, { cartas: [d.cb[0], rara, outra] }, 'rg-bia'), 409, 'sem_a_carta');
  ok(await POST(`/api/bafo/${c.id}/encarar`, { cartas: d.cb }, 'rg-bia'));
});

test('limites: 3 por dia (chamar e encarar), 2 por dia com a mesma pessoa, e o jogo pode ser desligado na tabela', { skip }, async () => {
  const d = await dupla('li-ana', 'li-bia', ['Comum']); await dar(d.ia, d.ca[0], 9); await dar(d.ib, d.cb[0], 9);
  for (let i = 0; i < 2; i++) await encarar('li-bia', await chamar('li-ana', d, [9]), d, [9]);
  falha(await POST('/api/bafo', { cartas: d.ca, para: 'li-bia' }, 'li-ana'), 409, 'limite_par');
  const c = await chamar('li-ana', d, [9]); falha(await POST(`/api/bafo/${c.id}/encarar`, { cartas: d.cb }, 'li-bia'), 409, 'limite_par'); falha(await POST('/api/bafo', { cartas: d.ca }, 'li-ana'), 409, 'limite_diario');
  const L = ok(await GET('/api/bafo', 'li-ana')); assert.deepEqual([L.hoje, L.max, L.meus.length, L.meus[0].pontos], [3, 3, 1, 0]);
  await q(`UPDATE regras_economia SET valor = valor || '{"ativa":false}' WHERE chave = 'bafo'`);
  try { falha(await POST('/api/bafo', { cartas: d.cb }, 'li-bia'), 403, 'bafo_desativado'); assert.equal(ok(await GET('/api/bafo', 'li-bia')).ativo, false); } finally { await q(`UPDATE regras_economia SET valor = valor || '{"ativa":true}' WHERE chave = 'bafo'`); }
});

test('recusar devolve tudo e não gasta o dia; mesa vencida expira; conta excluída cancela', { skip }, async () => {
  const d = await dupla('rc-ana', 'rc-bia', ['Comum']), c = await chamar('rc-ana', d, [0], 'rc-bia'); falha(await POST(`/api/bafo/${c.id}/recusar`, {}, 'rc-ana'), 404, 'bafo_inexistente');
  ok(await POST(`/api/bafo/${c.id}/recusar`, {}, 'rc-bia')); falha(await POST(`/api/bafo/${c.id}/recusar`, {}, 'rc-bia'), 409, 'bafo_encerrado'); falha(await POST(`/api/bafo/${c.id}/encarar`, { cartas: d.cb }, 'rc-bia'), 409, 'bafo_encerrado');
  assert.equal((await GET('/api/notificacoes', 'rc-ana')).json.itens[0].texto, 'rc-bia não topou o bafo: suas figurinhas voltaram'); assert.equal(ok(await GET('/api/bafo', 'rc-ana')).hoje, 0);
  const v = await chamar('rc-ana', d, [0]); await q("UPDATE bafos SET expira_em = now() - interval '1 minute' WHERE id = $1", [v.id]); assert.deepEqual((await GET('/api/trocas/limites', 'rc-ana')).json.reservadas, {}); assert.equal(ok(await GET('/api/bafo', 'rc-ana')).meus.length, 0); assert.equal((await q('SELECT status FROM bafos WHERE id = $1', [v.id]))[0].status, 'expirado');
  const x = await chamar('rc-ana', d, [0]); ok(await POST(`/api/bafo/${x.id}/encarar`, { cartas: d.cb }, 'rc-bia'));
  const [{ apelido }] = await q('SELECT apelido FROM usuarios WHERE id = $1', [d.ia]); await excluirConta({ pool: db.pool, usuario: { id: d.ia }, adminToken: 'x', chaveHmac: 'x' }, apelido);
  assert.equal((await q('SELECT status FROM bafos WHERE id = $1', [x.id]))[0].status, 'cancelado'); assert.equal(await qtd(d.ib, d.cb[0]), 2); assert.deepEqual((await GET('/api/trocas/limites', 'rc-bia')).json.reservadas, {});
});

test('tempo real: sem a vez ou antes de o giz chegar a batida não vale; tudo na mosca vai para a auditoria', { skip }, async () => {
  const d = await dupla('tr-ana', 'tr-bia', ['Comum', 'Comum', 'Comum', 'Comum', 'Comum']);
  const c = ok(await POST('/api/bafo', { cartas: d.ca }, 'tr-ana'), 201), j = batidas(d.raridades, c.semente, [0]), cru = (n, pc) => POST(`/api/bafo/${c.id}/bater`, { n, pc }, 'tr-ana');
  assert.ok(j.length >= 3, 'três batidas ou mais');
  falha(await cru(0, j[0]), 409, 'batida_sem_vez');
  ok(await POST(`/api/bafo/${c.id}/vez`, { n: 0 }, 'tr-ana'));
  falha(await cru(0, j[0]), 409, 'batida_adiantada');
  falha(await POST(`/api/bafo/${c.id}/vez`, { n: 1 }, 'tr-ana'), 409, 'batida_fora_de_ordem');
  falha(await POST(`/api/bafo/${c.id}/vez`, { n: 0 }, 'tr-bia'), 404, 'bafo_inexistente');
  falha(await POST(`/api/bafo/${c.id}/vez`, { n: 'x' }, 'tr-ana'), 400, 'dados_invalidos');
  // esperando de verdade a volta do giz (a mais lenta tem 1350 ms), a batida vale
  await new Promise((r) => setTimeout(r, Math.ceil((j[0] / 100) * 1350) + 30));
  ok(await cru(0, j[0]));
  falha(await cru(1, j[1]), 409, 'batida_sem_vez'); // cada vez vale para uma batida só
  for (let n = 1; n < j.length; n++) ok(await bater('tr-ana', c.id, n, j[n]));
  const [{ n }] = await q("SELECT count(*)::int AS n FROM log_auditoria WHERE acao = 'bafo.suspeito' AND alvo = $1", ['usuarios:' + d.ia]);
  assert.equal(n, 1, 'a partida toda na mosca fica registrada para a equipe');
});
