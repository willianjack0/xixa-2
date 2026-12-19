// Semelhantes na moderação: porcentagem de "mesmo meme" × "parecido" × "outro meme" e os top 4 na fila.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { preparar, pontuar, maisParecidos, similaridadeTitulo, limparCacheSemelhantes } from '../lib/semelhantes.js';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';

const P = (x) => preparar(x);
const meme = (x) => ({ ...P(x), tipo_alvo: 'meme' });

// ---- puro ----
test('mesmo vídeo do YouTube: 100% no mesmo trecho, 80% em trecho distante (outro meme da mesma compilação)', () => {
  const a = P({ titulo: 'Qualquer coisa', url: 'https://youtu.be/I8MC6-BuU28', inicio: 5 });
  const r = pontuar(a, P({ titulo: 'Outro nome', youtube_id: 'I8MC6-BuU28', inicio: 0 }));
  assert.equal(r.pct, 100); assert.equal(r.nivel, 'duplicado'); assert.ok(r.motivos.includes('mesmo vídeo do YouTube'));
  const longe = pontuar(a, P({ titulo: 'Outro nome', youtube_id: 'I8MC6-BuU28', inicio: 300 }));
  assert.equal(longe.pct, 80); assert.equal(longe.nivel, 'parecido'); assert.ok(longe.motivos[0].includes('trecho diferente'));
});

test('mesmo link fora do YouTube (normalizado) é 100%', () => {
  const r = pontuar(P({ titulo: 'x', url: 'https://www.tiktok.com/@a/video/123?is_copy=1' }), P({ titulo: 'y', video_url: 'https://tiktok.com/@a/video/123/' }));
  assert.equal(r.pct, 100); assert.ok(r.motivos.includes('mesmo link'));
});

test('título: acento, caixa, pontuação e palavras vazias não contam; erro de digitação ainda pega', () => {
  assert.equal(similaridadeTitulo(P({ titulo: 'Para Nossa Alegria!' }), P({ titulo: 'para nossa alegria' })), 1);
  assert.equal(similaridadeTitulo(P({ titulo: 'O meme do Para nossa alegria' }), P({ titulo: 'Para nossa alegria' })), 1);
  assert.ok(similaridadeTitulo(P({ titulo: 'Para nossa alegia' }), P({ titulo: 'Para nossa alegria' })) >= 0.7, 'erro de digitação');
  assert.ok(similaridadeTitulo(P({ titulo: 'Luiza que está no Canadá (versão completa)' }), P({ titulo: 'Luiza que está no Canadá' })) >= 0.9, 'um título dentro do outro');
  assert.ok(similaridadeTitulo(P({ titulo: 'Não sei' }), P({ titulo: 'Entrevista: eu não sei o que aconteceu' })) < 0.6, 'título curto dentro de uma frase não vale');
  assert.ok(similaridadeTitulo(P({ titulo: 'Melhores momentos do futebol (2020)' }), P({ titulo: 'Melhores momentos do futebol (2021)' })) <= 0.6, 'número diferente = outro da série');
  assert.ok(similaridadeTitulo(P({ titulo: 'Grávida de Taubaté' }), P({ titulo: 'Para nossa alegria' })) < 0.2);
});

test('faixas: título igual e mesmo ano = provável duplicado; título igual em outro ano = parecido; nada em comum não aparece', () => {
  const base = { titulo: 'Para nossa alegria', ano: 2012, categoria: 'Zoeira' };
  assert.equal(pontuar(P(base), P(base)).nivel, 'duplicado');
  const outroAno = pontuar(P(base), P({ ...base, ano: 2018, categoria: 'Música' }));
  assert.equal(outroAno.nivel, 'parecido'); assert.ok(outroAno.pct >= 60 && outroAno.pct < 90, String(outroAno.pct));
  const diferente = pontuar(P(base), P({ titulo: 'Grávida de Taubaté', ano: 2012, categoria: 'Zoeira' }));
  assert.ok(diferente.pct < 35, String(diferente.pct));
});

test('título igual no mesmo ano fica em provável duplicado mesmo com descrição diferente', () => {
  const e = preparar({ titulo: 'Joelma triste e feliz', ano: 2019, categoria: 'Imagens', descricao: 'As duas caras da Joelma, uma triste e outra rindo, num print.' });
  const c = preparar({ titulo: 'Joelma Triste e Feliz', ano: 2019, categoria: 'Imagens', descricao: 'Duas caras da cantora viraram o meme de quem finge pena mas está aliviado com a notícia.' });
  const r = pontuar(e, c);
  assert.ok(r.pct >= 90, String(r.pct)); assert.equal(r.nivel, 'duplicado');
  assert.ok(pontuar(e, preparar({ titulo: 'Joelma Triste e Feliz', ano: 2016, descricao: c.descricao })).pct < 90, 'outro ano não ganha o piso');
});

test('mesmo bordão entre aspas na descrição: título longo × título curto do mesmo meme vira parecido (70%)', () => {
  const longo = preparar({ titulo: '"Doação é o caralho, porra, não tenho dinheiro nem pra comprar um jogo de video game, morô cara.', ano: 2016, categoria: 'TV',
    descricao: '"Doação é o caralho" é um meme clássico do humorista Gil Brother Away, numa ligação de telemarketing pedindo doação.' });
  const curto = preparar({ titulo: 'Doação é o caralho - Gil Away', ano: 2013, categoria: 'Zoeira',
    descricao: 'O meme "Doação é o caralho" é um áudio do Gil Brother Away xingando uma atendente que pede R$ 70 para caridade.' });
  const r = pontuar(longo, curto);
  assert.equal(r.pct, 70); assert.equal(r.nivel, 'parecido');
  assert.ok(r.motivos.includes('mesmo bordão: "Doação é o caralho"'), r.motivos.join());
  // o bordão de um só lado já basta quando aparece no título do outro
  assert.equal(pontuar(preparar({ titulo: 'Gil Away no telefone', descricao: 'Ele grita "doação é o caralho" para a atendente.' }),
    preparar({ titulo: 'Doação é o caralho' })).pct, 70);
  // entre aspas, mas é nome de programa (está no título de 3+ memes do acervo): não é bordão
  const env = { tipo_alvo: 'envio', id: 9, titulo: 'Mano Quietinho', descricao: 'Quadro do "Pânico na TV" com o Mano.' };
  const panico = ['Uh, Lady Gaga!', 'Gorete Quer Ser Gisele', 'Homem-Aranha Gay'].map((t, i) => meme({ id: 'p' + i, titulo: 'Pânico na TV: ' + t }));
  assert.deepEqual(maisParecidos(env, panico), []);
  assert.equal(maisParecidos(env, panico.slice(0, 1))[0].pct, 70, 'com um só no acervo ainda vale (pode ser o bordão)');
  // aspas curtas ou de uma palavra só não contam
  assert.ok(pontuar(preparar({ titulo: 'Fulano bravo', descricao: 'Ele diz "não sei" e sai.' }), preparar({ titulo: 'Não sei' })).pct < 60);
});

test('maisParecidos: top 4 em ordem, sem o próprio envio e sem os abaixo de 35%', () => {
  const env = { id: 7, titulo: 'Para nossa alegria', ano: 2012, categoria: 'Zoeira' };
  const cands = [
    meme({ id: 'para-nossa-alegria', titulo: 'Para nossa alegria', ano: 2012, categoria: 'Zoeira' }),
    meme({ id: 'para-nossa-alegria-remix', titulo: 'Para nossa alegria remix', ano: 2013, categoria: 'Música' }),
    meme({ id: 'nossa', titulo: 'Nossa senhora da bicicletinha', ano: 2012, categoria: 'Zoeira' }),
    meme({ id: 'gravida', titulo: 'Grávida de Taubaté', ano: 2012, categoria: 'Zoeira' }),
    { ...P({ id: 7, titulo: 'Para nossa alegria', ano: 2012 }), tipo_alvo: 'envio' }, // ele mesmo
    { ...P({ id: 8, titulo: 'Para nossa alegria', ano: 2012 }), tipo_alvo: 'envio' } // outra pessoa mandou igual
  ];
  const r = maisParecidos(env, cands);
  assert.ok(r.length <= 4);
  assert.ok(!r.some((x) => x.tipo === 'envio' && x.id === 7), 'não compara consigo');
  assert.ok(r.some((x) => x.tipo === 'envio' && x.id === 8), 'acha o mesmo meme na fila');
  assert.equal(r[0].pct, 100);
  for (let i = 1; i < r.length; i++) assert.ok(r[i - 1].pct >= r[i].pct, 'ordem decrescente');
  assert.ok(!r.some((x) => x.id === 'gravida'), 'outro meme não aparece');
});

// ---- com banco: a fila traz os semelhantes ----
const skip = semBanco();
let db, s;
const como = (u) => ({ headers: { 'X-Test-User': u } });
before(async () => {
  if (skip) return;
  db = await bancoDeTeste({ seed: true });
  s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) });
});
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });

test('GET /api/mod/fila: cada envio traz os semelhantes com porcentagem, nível e motivos', { skip }, async () => {
  limparCacheSemelhantes();
  const pessoa = async (u, papel, xp = 200) => {
    await s.get('/api/eu', como(u));
    await db.pool.query("UPDATE usuarios SET xp = xp + $2, papel = $3 WHERE apelido = $1", [u, xp, papel]);
    const { rows: [x] } = await db.pool.query('SELECT id FROM usuarios WHERE apelido = $1', [u]);
    await db.pool.query("INSERT INTO eventos_xp (usuario_id, valor, motivo, ref) VALUES ($1,$2,'teste',$3)", [x.id, xp, 'seed:' + u]);
  };
  await pessoa('semautor', 'usuario'); await pessoa('semmod', 'moderador');
  const { rows: [m] } = await db.pool.query("SELECT id, titulo, ano, categoria FROM memes WHERE status = 'publicado' ORDER BY id LIMIT 1");
  const r = await s.post('/api/envios', { url: 'https://www.youtube.com/watch?v=SEMELHANT01', titulo: m.titulo, ano: m.ano, categoria: m.categoria }, como('semautor'));
  assert.equal(r.status, 201, JSON.stringify(r.json));
  const f = await s.get('/api/mod/fila', como('semmod'));
  assert.equal(f.status, 200);
  const it = f.json.itens.find((x) => x.id === r.json.envio.id);
  assert.ok(it && Array.isArray(it.semelhantes), 'envio com semelhantes');
  const top = it.semelhantes[0];
  assert.equal(top.tipo, 'meme'); assert.equal(top.id, m.id);
  assert.ok(top.pct >= 90, String(top.pct)); assert.equal(top.nivel, 'duplicado'); assert.ok(top.motivos.includes('título igual'));
  assert.ok(it.semelhantes.length <= 4);
});

test('conferência do formulário: só memes publicados, resposta guardada no envio e mostrada na fila', { skip }, async () => {
  limparCacheSemelhantes();
  const pessoa = async (u, papel, xp = 200) => {
    await s.get('/api/eu', como(u));
    await db.pool.query('UPDATE usuarios SET xp = xp + $2, papel = $3 WHERE apelido = $1', [u, xp, papel]);
    const { rows: [x] } = await db.pool.query('SELECT id FROM usuarios WHERE apelido = $1', [u]);
    if (xp) await db.pool.query("INSERT INTO eventos_xp (usuario_id, valor, motivo, ref) VALUES ($1,$2,'teste',$3)", [x.id, xp, 'seed:' + u]);
  };
  await pessoa('confautor', 'usuario'); await pessoa('confmod', 'moderador'); await pessoa('confnovato', 'usuario', 0);
  const { rows: [m] } = await db.pool.query("SELECT id, titulo, ano, categoria FROM memes WHERE status = 'publicado' ORDER BY id DESC LIMIT 1");
  // um meme oculto com título único não pode aparecer para quem envia
  await db.pool.query("INSERT INTO memes (id, titulo, ano, categoria, raridade, status) VALUES ('conf-oculto-xyz', 'Segredo oculto xyz', 2015, $1, 'Comum', 'oculto')", [m.categoria]);
  limparCacheSemelhantes();

  assert.equal((await s.post('/api/envios/conferir', { titulo: m.titulo }, como('confnovato'))).status, 403, 'patente mínima de envio');
  assert.equal((await s.post('/api/envios/conferir', { titulo: 'x' }, como('confautor'))).status, 422);
  const c = await s.post('/api/envios/conferir', { titulo: m.titulo, ano: m.ano, categorias: [m.categoria] }, como('confautor'));
  assert.equal(c.status, 200, JSON.stringify(c.json));
  assert.equal(c.json.nivel, 'duplicado'); assert.equal(c.json.semelhantes[0].id, m.id); assert.ok(c.json.semelhantes.length <= 3);
  const oc = await s.post('/api/envios/conferir', { titulo: 'Segredo oculto xyz', ano: 2015 }, como('confautor'));
  assert.ok(!oc.json.semelhantes.some((x) => x.id === 'conf-oculto-xyz'), 'meme oculto não aparece para quem envia');

  assert.equal((await s.post('/api/envios', { url: 'https://www.youtube.com/watch?v=CONFERENC01', titulo: m.titulo, ano: m.ano, conferencia: { resposta: 'talvez' } }, como('confautor'))).status, 422);
  const r = await s.post('/api/envios', { url: 'https://www.youtube.com/watch?v=CONFERENC01', titulo: m.titulo, ano: m.ano, categoria: m.categoria,
    conferencia: { resposta: 'outro_meme', nota: 'é a versão remix', maior_pct: 1 } }, como('confautor'));
  assert.equal(r.status, 201, JSON.stringify(r.json));
  assert.equal(r.json.conferencia.resposta, 'outro_meme'); assert.equal(r.json.conferencia.nota, 'é a versão remix');
  assert.ok(r.json.conferencia.maior_pct >= 90, 'a porcentagem é a do servidor, não a do navegador');
  const sem = await s.post('/api/envios', { url: 'https://www.youtube.com/watch?v=CONFERENC02', titulo: m.titulo + ' de novo', ano: m.ano, categoria: m.categoria }, como('confautor'));
  assert.equal(sem.status, 201); assert.equal(sem.json.conferencia.resposta, 'sem_resposta');

  const f = await s.get('/api/mod/fila', como('confmod'));
  const it = f.json.itens.find((x) => x.id === r.json.envio.id);
  assert.equal(it.conferencia.resposta, 'outro_meme'); assert.equal(it.conferencia.viu[0].id, m.id);
});
