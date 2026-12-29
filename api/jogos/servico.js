// Jogos da página inicial. O dia vira à meia-noite de Brasília. Nada depende de agendador: quem abre o site depois da virada
// dispara o fechamento (com trava no banco) e o server.js confere a cada 10 minutos, para o XP sair mesmo sem visita.
import { ErroNegocio, transacao, travarUsuario, criarRazao, diaNoFuso } from '../economia/servico.js';

// vagas de cada sorteio guardadas para os memes que acabaram de entrar no site; se faltar novo, a vaga vai para os outros
export const JUIZO_NOVOS = 5, COPA_NOVOS = 4;
export const FUSO = 'America/Sao_Paulo', JUIZO_MEMES = 10, JUIZO_DIAS = 3, JUIZO_RECENTES = 7, XP = { juizo: 5, copa: 10, campeao: 25 };
// Copa: uma rodada por semana. As de 3 fases (8 memes, 14 dias) são as de antes da migration 088 e terminam como começaram.
const NOMES = ['oitavas', 'quartas', 'semifinal', 'final'];
export const COPA_MEMES = 16, FASES = { 4: [7, 14, 21, 28], 3: [5, 9, 14] };
const nomeFase = (c, f) => NOMES[NOMES.length - c.fases + f - 1], fimFase = (c, f) => somaDias(c.inicio, FASES[c.fases][f - 1]);
const TRAVA = 760_001;
export const somaDias = (dia, n) => new Date(Date.parse(dia + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
export const inicioDoDia = (dia) => new Date(dia + 'T00:00:00-03:00'); // Brasília não tem horário de verão desde 2019
const hojeEm = (agora) => diaNoFuso(agora, FUSO);

// memes que podem jogar: publicados, sem selo nenhum e com o que mostrar; vídeo que o YouTube recusou fica de fora,
// e também o que não toca no jogo (post do Instagram, do TikTok ou do X sem o arquivo).
// O do Facebook toca; o da Hebe tem o link só no data.js, por isso vídeo sem link no banco também joga.
// Versão (funk, paródia…) de um meme que está no site também não joga: quem joga é o original
const BOM = `m.status = 'publicado' AND m.cuidado_tipo IS NULL
  AND NOT EXISTS (SELECT 1 FROM memes o WHERE o.id = m.versao_de AND o.status = 'publicado')
  AND (m.tipo <> 'video' OR m.youtube_id IS NOT NULL OR m.video_arquivo IS NOT NULL OR m.video_url IS NULL OR m.video_url LIKE 'https://www.facebook.com/%' OR EXISTS (SELECT 1 FROM links_sugeridos s WHERE s.meme_id = m.id AND s.status = 'aprovado'))
  AND (EXISTS (SELECT 1 FROM midias md WHERE md.meme_id = m.id AND md.tipo = 'imagem') OR m.youtube_id IS NOT NULL)
  AND NOT EXISTS (SELECT 1 FROM videos_bloqueados vb WHERE vb.meme_id = m.id AND vb.youtube_id = m.youtube_id)
  AND NOT EXISTS (SELECT 1 FROM tweets t WHERE t.lugar_de = m.id)`; // print de tweet é do nãotwitter, não entra nos jogos

async function pagar(cli, usuarioId, valor, motivo, ref) {
  const { rows: [u] } = await cli.query('SELECT removida_em FROM usuarios WHERE id = $1', [usuarioId]);
  if (!u || u.removida_em) return;
  await travarUsuario(cli, usuarioId);
  const razao = criarRazao(cli, usuarioId); await razao.xp(valor, motivo, ref); await razao.aplicar();
}

// ---------- Juízo Final: campanhas de 3 dias (a coluna "dia" é o dia em que a campanha começou) ----------
async function fecharJuizos(cli, hoje) {
  const { rows: dias } = await cli.query("SELECT DISTINCT to_char(dia, 'YYYY-MM-DD') AS dia FROM juizo_memes WHERE fechado_em IS NULL AND dia <= $1 ORDER BY 1", [somaDias(hoje, -JUIZO_DIAS)]);
  for (const { dia } of dias) {
    await cli.query(
      `UPDATE juizo_memes j SET salvo = v.s, nao_salvo = v.n, fechado_em = now()
         FROM (SELECT x.meme_id, count(*) FILTER (WHERE t.salvo)::int AS s, count(*) FILTER (WHERE NOT t.salvo)::int AS n
                 FROM juizo_memes x LEFT JOIN juizo_votos t ON t.dia = x.dia AND t.meme_id = x.meme_id WHERE x.dia = $1 GROUP BY x.meme_id) v
        WHERE j.dia = $1 AND j.meme_id = v.meme_id`, [dia]);
    const { rows } = await cli.query(
      `SELECT v.usuario_id AS id, count(*)::int AS n FROM juizo_votos v JOIN juizo_memes j USING (dia, meme_id)
        WHERE v.dia = $1 AND v.usuario_id IS NOT NULL AND (CASE WHEN v.salvo THEN j.salvo >= j.nao_salvo ELSE j.nao_salvo >= j.salvo END)
        GROUP BY 1 ORDER BY 1`, [dia]); // empate vale para os dois lados
    for (const x of rows) await pagar(cli, x.id, x.n * XP.juizo, 'juizo', dia);
    await cli.query('DELETE FROM juizo_votos WHERE dia = $1 AND usuario_id IS NULL', [dia]); // o total já está gravado
  }
}
const juizoAberto = async (db) => (await db.query("SELECT to_char(max(dia), 'YYYY-MM-DD') AS dia FROM juizo_memes WHERE fechado_em IS NULL")).rows[0].dia;
async function abrirJuizo(cli, hoje) {
  if (await juizoAberto(cli)) return;
  // sorteio de cada campanha: até 5 dos que entraram nos últimos 7 dias e o resto de todo o acervo. Ninguém volta enquanto houver
  // quem nunca foi julgado; se um dia acabar, volta quem está há mais tempo sem jogar. Quem está na Copa do momento espera
  await cli.query(
    `WITH bons AS (
       SELECT m.id, m.publicado_em >= $3::timestamptz AS novo, (SELECT max(dia) FROM juizo_memes x WHERE x.meme_id = m.id) AS ult, random() AS sorte,
              EXISTS (SELECT 1 FROM copa_jogos j JOIN copas c ON c.id = j.copa_id AND c.fechada_em IS NULL WHERE m.id IN (j.meme_a, j.meme_b)) AS na_copa
         FROM memes m WHERE ${BOM}),
     novos AS (SELECT id FROM bons WHERE novo AND ult IS NULL AND NOT na_copa ORDER BY sorte LIMIT $4)
     INSERT INTO juizo_memes (dia, ordem, meme_id)
     SELECT $1, row_number() OVER (ORDER BY random()), id FROM (
       SELECT b.id FROM bons b LEFT JOIN novos n ON n.id = b.id ORDER BY n.id IS NULL, b.ult NULLS FIRST, b.na_copa, b.sorte LIMIT $2) s`,
    [hoje, JUIZO_MEMES, inicioDoDia(somaDias(hoje, -JUIZO_RECENTES)), JUIZO_NOVOS]);
}

// ---------- Copa dos Memes ----------
async function abrirCopa(cli, hoje) {
  // até 4 estreantes: os mais visitados entre os que entraram desde que a copa anterior começou. O resto sai dos 160 mais visitados.
  // Ninguém joga duas copas enquanto houver quem nunca jogou. Quem está no Juízo Final do momento espera
  const { rows: bons } = await cli.query(
    `SELECT m.id, m.publicado_em >= $1::timestamptz AS novo, (SELECT max(j.copa_id) FROM copa_jogos j WHERE j.fase = 1 AND m.id IN (j.meme_a, j.meme_b)) AS ult,
            EXISTS (SELECT 1 FROM juizo_memes x WHERE x.meme_id = m.id AND x.fechado_em IS NULL) AS no_juizo,
            (SELECT coalesce(sum(e.total), 0) FROM eventos_meme_dia e WHERE e.meme_id = m.id) AS visitas
       FROM memes m WHERE ${BOM} ORDER BY ult NULLS FIRST, no_juizo, visitas DESC, random()`, [inicioDoDia(somaDias(hoje, -FASES[4][3]))]);
  if (bons.length < COPA_MEMES) return;
  const misturar = (l) => { for (let i = l.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; };
  const novos = bons.filter((m) => m.novo && !m.ult && !m.no_juizo).slice(0, COPA_NOVOS), resto = bons.filter((m) => !novos.includes(m));
  const livres = resto.filter((m) => !m.ult && !m.no_juizo).slice(0, 160), vagas = COPA_MEMES - novos.length;
  const outros = livres.length >= vagas ? misturar(livres).slice(0, vagas) : resto.slice(0, vagas);
  // cada estreante pega um dos outros na primeira rodada, em jogos espalhados pela chave
  const pares = novos.map((n) => misturar([n, outros.pop()])); while (outros.length) pares.push([outros.pop(), outros.pop()]);
  const rows = misturar(pares).flat();
  const { rows: [c] } = await cli.query('INSERT INTO copas (inicio) VALUES ($1) ON CONFLICT DO NOTHING RETURNING id', [hoje]);
  if (c) for (let i = 0; i < COPA_MEMES / 2; i++) await cli.query('INSERT INTO copa_jogos (copa_id, fase, ordem, meme_a, meme_b) VALUES ($1, 1, $2, $3, $4)', [c.id, i + 1, rows[i * 2].id, rows[i * 2 + 1].id]);
}
const copaAtual = async (db) => (await db.query("SELECT id, fases, to_char(inicio, 'YYYY-MM-DD') AS inicio FROM copas WHERE fechada_em IS NULL ORDER BY id DESC LIMIT 1")).rows[0] || null;
async function andarCopa(cli, hoje) {
  const c = await copaAtual(cli); if (!c) return abrirCopa(cli, hoje);
  for (let f = 1; f <= c.fases && hoje >= fimFase(c, f); f++) {
    const { rows: js } = await cli.query('SELECT ordem, meme_a, meme_b, vencedor FROM copa_jogos WHERE copa_id = $1 AND fase = $2 ORDER BY ordem', [c.id, f]);
    for (const j of js.filter((x) => !x.vencedor)) {
      const { rows: [v] } = await cli.query(
        `SELECT count(*) FILTER (WHERE meme_id = $4)::int AS a, count(*) FILTER (WHERE meme_id = $5)::int AS b,
                (SELECT coalesce(sum(total), 0) FROM eventos_meme_dia WHERE meme_id = $4)::bigint AS va, (SELECT coalesce(sum(total), 0) FROM eventos_meme_dia WHERE meme_id = $5)::bigint AS vb,
                (SELECT status = 'publicado' FROM memes WHERE id = $4) AS pa, (SELECT status = 'publicado' FROM memes WHERE id = $5) AS pb
           FROM copa_votos WHERE copa_id = $1 AND fase = $2 AND ordem = $3`, [c.id, f, j.ordem, j.meme_a, j.meme_b]);
      // meme que saiu do site perde; empate: passa o mais visitado
      const a = v.pa !== v.pb && (v.pa || v.pb) ? !!v.pa : v.a !== v.b ? v.a > v.b : Number(v.va) >= Number(v.vb);
      j.vencedor = a ? j.meme_a : j.meme_b;
      await cli.query('UPDATE copa_jogos SET votos_a = $4, votos_b = $5, vencedor = $6 WHERE copa_id = $1 AND fase = $2 AND ordem = $3', [c.id, f, j.ordem, v.a, v.b, j.vencedor]);
      const { rows: certos } = await cli.query('SELECT usuario_id AS id FROM copa_votos WHERE copa_id = $1 AND fase = $2 AND ordem = $3 AND meme_id = $4 ORDER BY 1', [c.id, f, j.ordem, j.vencedor]);
      for (const x of certos) await pagar(cli, x.id, f === c.fases ? XP.campeao : XP.copa, 'copa', `${c.id}-${f}-${j.ordem}`);
    }
    if (f < c.fases) for (let i = 0; i < js.length; i += 2) await cli.query('INSERT INTO copa_jogos (copa_id, fase, ordem, meme_a, meme_b) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING', [c.id, f + 1, i / 2 + 1, js[i].vencedor, js[i + 1].vencedor]);
    else { await cli.query('UPDATE copas SET campeao = $2, fechada_em = now() WHERE id = $1', [c.id, js[0].vencedor]); await abrirCopa(cli, hoje); }
  }
}

/** Fecha o que venceu e abre o do dia. Uma vez por dia e por processo; a trava evita que duas visitas façam junto. */
const FEITO = new WeakMap();
export async function virarDia(pool, agora = new Date()) {
  const hoje = hojeEm(agora); if (FEITO.get(pool) === hoje) return hoje;
  await transacao(pool, async (cli) => {
    await cli.query('SELECT pg_advisory_xact_lock($1)', [TRAVA]);
    await fecharJuizos(cli, hoje); await abrirJuizo(cli, hoje); await andarCopa(cli, hoje);
  });
  FEITO.set(pool, hoje); return hoje;
}

const pct = (a, b) => (a + b ? Math.round(a / (a + b) * 100) : 50);

export async function verJuizo(pool, { quem, usuarioId = null, agora = new Date() }) {
  await virarDia(pool, agora); const dia = await juizoAberto(pool);
  if (typeof quem === 'function') quem = quem(dia);
  const [{ rows: memes }, { rows: ult }, { rows: [on] }] = await Promise.all([
    pool.query(`SELECT j.meme_id AS id, m.titulo, m.ano, v.salvo AS voto FROM juizo_memes j JOIN memes m ON m.id = j.meme_id AND m.status = 'publicado' AND m.cuidado_tipo IS NULL
                  LEFT JOIN juizo_votos v ON v.dia = j.dia AND v.meme_id = j.meme_id AND v.quem = $2 WHERE j.dia = $1 ORDER BY j.ordem`, [dia, quem]),
    pool.query(`SELECT j.meme_id AS id, m.titulo, j.salvo, j.nao_salvo, v.salvo AS voto FROM juizo_memes j JOIN memes m ON m.id = j.meme_id AND m.status = 'publicado' AND m.cuidado_tipo IS NULL
                  LEFT JOIN juizo_votos v ON v.dia = j.dia AND v.meme_id = j.meme_id AND v.usuario_id = $1
                 WHERE j.fechado_em IS NOT NULL AND j.salvo + j.nao_salvo > 0 ORDER BY j.dia DESC, j.salvo + j.nao_salvo DESC, j.ordem LIMIT 4`, [usuarioId]),
    usuarioId ? pool.query(`SELECT to_char(v.dia, 'YYYY-MM-DD') AS dia, count(*)::int AS votos, coalesce((SELECT valor FROM eventos_xp e WHERE e.usuario_id = $1 AND e.motivo = 'juizo' AND e.ref = to_char(v.dia, 'YYYY-MM-DD')), 0)::int AS xp
                              FROM juizo_votos v WHERE v.usuario_id = $1 AND v.dia < $2 GROUP BY v.dia ORDER BY v.dia DESC LIMIT 1`, [usuarioId, dia]) : { rows: [] }
  ]);
  return { inicio: dia, fecha_em: dia ? inicioDoDia(somaDias(dia, JUIZO_DIAS)) : null, xp_por_acerto: XP.juizo, memes,
    ultimo: on ? { inicio: on.dia, votos: on.votos, acertos: Math.round(on.xp / XP.juizo), xp: on.xp } : null,
    julgados: ult.map((x) => ({ id: x.id, titulo: x.titulo, pct_salvo: pct(x.salvo, x.nao_salvo), voto: x.voto })) };
}
export async function votarJuizo(pool, { quem, usuarioId = null, memeId, salvo, agora = new Date() }) {
  await virarDia(pool, agora); const dia = await juizoAberto(pool);
  if (typeof quem === 'function') quem = quem(dia);
  const { rows: [j] } = await pool.query('SELECT 1 FROM juizo_memes WHERE dia = $1 AND meme_id = $2 AND fechado_em IS NULL', [dia, memeId]);
  if (!j) throw new ErroNegocio(409, 'esse meme não está mais em julgamento');
  await pool.query('INSERT INTO juizo_votos (dia, meme_id, quem, usuario_id, salvo) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING', [dia, memeId, quem, usuarioId, salvo]);
  const { rows: [v] } = await pool.query('SELECT salvo FROM juizo_votos WHERE dia = $1 AND meme_id = $2 AND quem = $3', [dia, memeId, quem]);
  return { ok: true, voto: v.salvo }; // o primeiro voto é o que vale
}

export async function verCopa(pool, { usuarioId = null, agora = new Date() }) {
  await virarDia(pool, agora);
  const c = await copaAtual(pool);
  const { rows: [camp] } = await pool.query("SELECT m.id, m.titulo FROM copas c JOIN memes m ON m.id = c.campeao AND m.status = 'publicado' WHERE c.fechada_em IS NOT NULL ORDER BY c.id DESC LIMIT 1");
  if (!c) return { copa: null, campeao: camp || null };
  const { rows } = await pool.query(
    `SELECT j.fase, j.ordem, j.meme_a, a.titulo AS ta, j.meme_b, b.titulo AS tb, j.votos_a, j.votos_b, j.vencedor, v.meme_id AS meu
       FROM copa_jogos j LEFT JOIN memes a ON a.id = j.meme_a LEFT JOIN memes b ON b.id = j.meme_b
       LEFT JOIN copa_votos v ON v.copa_id = j.copa_id AND v.fase = j.fase AND v.ordem = j.ordem AND v.usuario_id = $2
      WHERE j.copa_id = $1 ORDER BY j.fase, j.ordem`, [c.id, usuarioId]);
  const fase = Math.max(...rows.map((x) => x.fase));
  return { copa: Number(c.id), fases: c.fases, fase, fase_nome: nomeFase(c, fase), fecha_em: inicioDoDia(fimFase(c, fase)), xp: { fase: XP.copa, campeao: XP.campeao }, campeao: camp || null,
    jogos: rows.map((x) => ({ fase: x.fase, ordem: x.ordem, a: { id: x.meme_a, titulo: x.ta || 'Meme' }, b: { id: x.meme_b, titulo: x.tb || 'Meme' }, meu: x.meu || null,
      ...(x.vencedor ? { vencedor: x.vencedor, pct_a: pct(x.votos_a, x.votos_b), acertou: x.meu ? x.meu === x.vencedor : null } : {}) })) };
}
export async function votarCopa(pool, { usuarioId, fase, ordem, memeId, agora = new Date() }) {
  await virarDia(pool, agora);
  const c = await copaAtual(pool);
  const { rows: [j] } = c ? await pool.query('SELECT 1 FROM copa_jogos WHERE copa_id = $1 AND fase = $2 AND ordem = $3 AND vencedor IS NULL AND $4 IN (meme_a, meme_b)', [c.id, fase, ordem, memeId]) : { rows: [] };
  if (!j) throw new ErroNegocio(409, 'esse jogo já fechou');
  await pool.query('INSERT INTO copa_votos (copa_id, fase, ordem, usuario_id, meme_id) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING', [c.id, fase, ordem, usuarioId, memeId]);
  const { rows: [v] } = await pool.query('SELECT meme_id FROM copa_votos WHERE copa_id = $1 AND fase = $2 AND ordem = $3 AND usuario_id = $4', [c.id, fase, ordem, usuarioId]);
  return { ok: true, meu: v.meme_id };
}

// ---------- Que ano foi isso? (só o placar da própria pessoa) ----------
export async function verAno(pool, usuarioId, agora = new Date()) {
  const [{ rows: [r] }, { rows: dias }] = await Promise.all([
    pool.query('SELECT coalesce(max(pontos), 0)::int AS recorde, count(*)::int AS partidas FROM ano_partidas WHERE usuario_id = $1', [usuarioId]),
    pool.query("SELECT to_char(dia, 'YYYY-MM-DD') AS dia, max(pontos)::int AS pontos, count(*)::int AS partidas FROM ano_partidas WHERE usuario_id = $1 GROUP BY dia ORDER BY dia DESC LIMIT 7", [usuarioId])
  ]);
  return { hoje: hojeEm(agora), recorde: r.recorde, partidas: r.partidas, dias };
}
// uma partida por dia: a segunda do mesmo dia não entra (duas abas, voltar a página); devolve o placar que já estava valendo
export async function gravarAno(pool, usuarioId, { pontos, acertos }, agora = new Date()) {
  const antes = await verAno(pool, usuarioId, agora);
  const entrou = await transacao(pool, async (cli) => {
    await travarUsuario(cli, usuarioId);
    return (await cli.query('INSERT INTO ano_partidas (usuario_id, dia, pontos, acertos) SELECT $1, $2::date, $3, $4 WHERE NOT EXISTS (SELECT 1 FROM ano_partidas WHERE usuario_id = $1 AND dia = $2::date)', [usuarioId, hojeEm(agora), pontos, acertos])).rowCount > 0;
  });
  return { ...(await verAno(pool, usuarioId, agora)), recorde_anterior: antes.recorde, novo_recorde: entrou && pontos > antes.recorde, ja_jogou: !entrou };
}
