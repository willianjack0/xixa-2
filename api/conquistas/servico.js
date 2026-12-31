// Conquistas: mede o que a pessoa já fez (tudo no banco), grava as que ela passou a cumprir e devolve as que ainda
// não viu (para o site tocar a animação). Retroativo: a primeira verificação já dá as antigas.
import { CONQUISTAS, POR_ID, RARIDADES, cumpre } from './catalogo.js';
import { ErroNegocio, sequenciaDeLogin, carregarRegras } from '../economia/servico.js';
import { notificar } from '../lib/notificacoes.js';
const APELIDO_URL = /^[A-Za-z0-9_.\-]{3,20}$/; // igual ao de perfil/publico.js (sem importar: evita import circular)

export const MAX_DESTAQUE = 3;
const FUSO_PADRAO = 'America/Sao_Paulo';
const REF = /^[a-z0-9-]{1,80}$/;

/** O que a pessoa já fez, contado no banco (consultas em paralelo, só leitura). */
export async function metricas(pool, usuario) {
  const id = usuario.id;
  const regras = await carregarRegras(pool).catch(() => null);
  const fuso = (regras && regras.limites && regras.limites.fuso) || FUSO_PADRAO;
  const um = async (sql, v = [id]) => (await pool.query(sql, v)).rows[0] || {};
  const [inv, pac, col, moe, tro, env, lnk, mp, rec, pub, com, vot, u, xp, ev, seq, jz, an, cp, em, xt] = await Promise.all([
    um(`SELECT count(*)::int AS distintas, count(DISTINCT c.raridade)::int AS raridades,
               bool_or(c.raridade = 'Lendário') AS lendaria, bool_or(c.raridade = 'Mítico') AS mitica
          FROM inventario_cartas i JOIN cartas c ON c.id = i.carta_id WHERE i.usuario_id = $1 AND i.quantidade > 0`),
    um('SELECT count(*)::int AS n FROM pacotes_abertos WHERE usuario_id = $1'),
    // coleção completa conta para sempre (o razão paga uma vez por coleção), mesmo que a pessoa troque cartas depois
    um(`SELECT (SELECT count(*) FROM colecoes)::int AS total, greatest(
          (SELECT count(*) FROM eventos_xp WHERE usuario_id = $1 AND motivo = 'colecao_completa'),
          (SELECT count(*) FROM (SELECT c.colecao_id FROM cartas c
             LEFT JOIN inventario_cartas i ON i.carta_id = c.id AND i.usuario_id = $1 AND i.quantidade > 0
             GROUP BY c.colecao_id HAVING count(*) = count(i.carta_id)) k))::int AS n`),
    um('SELECT coalesce(sum(valor), 0)::bigint AS n FROM movimentos_moeda WHERE usuario_id = $1'),
    um("SELECT count(*)::int AS n FROM trocas WHERE status = 'aceita' AND (proponente_id = $1 OR aceito_por = $1)"),
    // envios aprovados + memes que a pessoa (admin) pôs direto no acervo, pelo painel ou pela chave MCP dela, e estão no ar
    um(`SELECT ((SELECT count(*) FROM envios WHERE usuario_id = $1 AND status = 'aprovado')
              + (SELECT count(DISTINCT l.alvo) FROM log_auditoria l JOIN memes m ON 'memes:' || m.id = l.alvo AND m.status = 'publicado'
                  WHERE l.usuario_id = $1 AND l.acao = 'meme.criar'))::int AS n`),
    // links aprovados que a pessoa sugeriu + os que ela (equipe) publicou direto no player + os que pôs editando o meme no painel.
    // O mesmo link no mesmo meme conta uma vez só (UNION); link direto recusado depois deixa de contar.
    um(`SELECT count(*)::int AS n FROM (
          SELECT meme_id, yt AS link FROM links_sugeridos WHERE usuario_id = $1 AND status = 'aprovado'
          UNION
          SELECT s.meme_id, s.yt FROM log_auditoria l
            JOIN links_sugeridos s ON 'memes:' || s.meme_id = l.alvo AND s.yt = l.detalhe->>'yt' AND s.status = 'aprovado'
           WHERE l.usuario_id = $1 AND l.acao = 'link.direto'
          UNION
          SELECT m.id, v.link FROM log_auditoria l JOIN memes m ON 'memes:' || m.id = l.alvo
           CROSS JOIN LATERAL (VALUES (l.detalhe #>> '{campos,youtube_id,para}'), (l.detalhe #>> '{campos,video_url,para}')) v(link)
           WHERE l.usuario_id = $1 AND l.acao = 'meme.editar' AND v.link <> '') k`),
    // memepedia_edicoes não tem usuario_id: casa pelo apelido (mesmo limite conhecido da exclusão de conta)
    um(`SELECT ((SELECT count(*) FROM memepedia_edicoes WHERE status = 'aprovado' AND lower(autor) = lower($1))
              + (SELECT count(*) FROM personalidade_textos WHERE status = 'aprovado' AND usuario_id = $2))::int AS n`, [usuario.apelido || '', usuario.id]),
    um('SELECT count(*)::int AS n FROM recados WHERE autor_id = $1'),
    um('SELECT count(*)::int AS n FROM publicacoes WHERE usuario_id = $1'),
    um('SELECT count(*)::int AS n FROM comentarios WHERE usuario_id = $1 AND NOT oculto'),
    um('SELECT count(*)::int AS n FROM votos_usuario WHERE usuario_id = $1 AND (voto <> 0 OR estrelas > 0)'),
    um("SELECT carta_favorita IS NOT NULL AS favorita, coalesce(perfil_layout, 'orkut') <> 'orkut' AS visual FROM usuarios WHERE id = $1"),
    um(`SELECT count(*) FILTER (WHERE motivo = 'visita_diaria')::int AS dias,
               count(*) FILTER (WHERE motivo = 'jujuba')::int AS jujubas,
               count(*) FILTER (WHERE motivo = 'mod_alinhado')::int AS mod_certas, coalesce(sum(valor), 0)::int AS total,
               bool_or(motivo = 'visita_diaria' AND extract(hour FROM criado_em AT TIME ZONE $2) < 5) AS madrugada
          FROM eventos_xp WHERE usuario_id = $1`, [id, fuso]),
    um(`SELECT count(*) FILTER (WHERE tipo = 'meme')::int AS memes,
               count(*) FILTER (WHERE tipo = 'verbete')::int AS verbetes,
               count(*) FILTER (WHERE tipo = 'perfil')::int AS perfis,
               bool_or(tipo = 'pagina404') AS pagina404, bool_or(tipo = 'konami') AS konami,
               bool_or(tipo = 'sobre') AS sobre, bool_or(tipo = 'mesa') AS mesa, bool_or(tipo = 'tweets') AS tweets, bool_or(tipo = 'noturno') AS noturno,
               bool_or(tipo = 'todosanos') AS todos_anos, bool_or(tipo = 'todosfim') AS todos_anos_fim,
               (SELECT count(DISTINCT e.ano) FROM conquistas_eventos x JOIN memes m ON m.id = x.ref JOIN eras e ON m.ano BETWEEN e.ano AND coalesce(e.ano_fim, e.ano)
                 WHERE x.usuario_id = $1 AND x.tipo = 'meme')::int AS memes_anos,
               -- só os anos que têm meme no ar (um ano vazio não trava a conquista)
               (SELECT count(*) FROM eras e WHERE EXISTS (SELECT 1 FROM memes m WHERE m.status = 'publicado' AND m.ano BETWEEN e.ano AND coalesce(e.ano_fim, e.ano)))::int AS anos_com_meme,
               count(*) FILTER (WHERE tipo = 'decada')::int AS decadas, count(*) FILTER (WHERE tipo = 'aleatorio')::int AS aleatorio,
               bool_or(tipo = 'ala') AS ala, bool_or(tipo = 'compartilhou') AS compartilhou, count(*) FILTER (WHERE tipo = 'categoria')::int AS categorias,
               (SELECT count(*) FROM eras)::int AS eras,
               count(*) FILTER (WHERE tipo = 'ano' AND ref ~ '^[0-9]{4}$' AND ref::int IN (SELECT ano FROM eras))::int AS anos
          FROM conquistas_eventos WHERE usuario_id = $1`),
    sequenciaDeLogin(pool, id).catch(() => 0),
    // jogos da página inicial. Acerto do Juízo: ficou do lado que venceu (empate vale para os dois), só em campanha fechada
    um(`SELECT coalesce(sum(n), 0)::int AS votos, count(*) FILTER (WHERE n >= memes)::int AS completos, coalesce(sum(certos), 0)::int AS acertos FROM (
          SELECT v.dia, count(*) AS n, (SELECT count(*) FROM juizo_memes t WHERE t.dia = v.dia) AS memes,
                 count(*) FILTER (WHERE j.fechado_em IS NOT NULL AND CASE WHEN v.salvo THEN j.salvo >= j.nao_salvo ELSE j.nao_salvo >= j.salvo END) AS certos
            FROM juizo_votos v JOIN juizo_memes j USING (dia, meme_id) WHERE v.usuario_id = $1 GROUP BY v.dia) k`),
    um('SELECT count(*)::int AS partidas, coalesce(max(acertos), 0)::int AS acertos FROM ano_partidas WHERE usuario_id = $1'),
    um(`SELECT coalesce(sum(n), 0)::int AS votos, coalesce(max(fases), 0)::int AS fases, coalesce(bool_or(campeao), false) AS campeao FROM (
          SELECT v.copa_id, count(*) AS n, count(DISTINCT v.fase) AS fases, bool_or(v.fase = c.fases AND v.meme_id = c.campeao) AS campeao
            FROM copa_votos v JOIN copas c ON c.id = v.copa_id WHERE v.usuario_id = $1 GROUP BY v.copa_id) k`),
    // memes aprovados (enviados ou postos direto no acervo): maior número num mês só, meses diferentes e décadas diferentes
    um(`WITH a AS (SELECT decidido_em AS em, ano FROM envios WHERE usuario_id = $1 AND status = 'aprovado'
          UNION ALL SELECT min(l.criado_em), m.ano FROM log_auditoria l JOIN memes m ON 'memes:' || m.id = l.alvo AND m.status = 'publicado'
                     WHERE l.usuario_id = $1 AND l.acao = 'meme.criar' GROUP BY m.id, m.ano),
        mes AS (SELECT date_trunc('month', em AT TIME ZONE $2) AS m, count(*) AS n FROM a WHERE em IS NOT NULL GROUP BY 1)
        SELECT (SELECT coalesce(max(n), 0) FROM mes)::int AS mes, (SELECT count(*) FROM mes)::int AS meses, (SELECT count(DISTINCT ano / 10) FROM a)::int AS decadas`, [id, fuso]),
    um(`SELECT
      -- Juízo Final: mais derrotas numa campanha fechada (empate não é derrota)
      (SELECT coalesce(max(n), 0) FROM (SELECT count(*) AS n FROM juizo_votos v JOIN juizo_memes j USING (dia, meme_id)
         WHERE v.usuario_id = $1 AND j.fechado_em IS NOT NULL AND CASE WHEN v.salvo THEN j.salvo < j.nao_salvo ELSE j.nao_salvo < j.salvo END GROUP BY v.dia) k)::int AS juizo_derrotas,
      (SELECT count(*) FROM ano_partidas WHERE usuario_id = $1 AND acertos = 0)::int AS ano_zeradas,
      -- maior sequência de dias jogados (dia menos a posição dele é igual dentro da mesma sequência)
      (SELECT coalesce(max(n), 0) FROM (SELECT count(*) AS n FROM (SELECT dia - (row_number() OVER (ORDER BY dia))::int AS g FROM (SELECT DISTINCT dia FROM ano_partidas WHERE usuario_id = $1) d) i GROUP BY g) k)::int AS ano_sequencia,
      (SELECT count(DISTINCT c.id) FROM copa_votos v JOIN copas c ON c.id = v.copa_id WHERE v.usuario_id = $1 AND v.fase = c.fases AND v.meme_id = c.campeao)::int AS copa_campeoes,
      (SELECT count(DISTINCT CASE WHEN m.ano < 2000 THEN 1990 ELSE least(m.ano / 10 * 10, 2020) END) FROM conquistas_eventos x JOIN memes m ON m.id = x.ref WHERE x.usuario_id = $1 AND x.tipo = 'verbete')::int AS verbetes_decadas,
      ((SELECT count(*) FROM memepedia_edicoes WHERE status = 'aprovado' AND lower(autor) = lower($3) AND fonte <> '')
        + (SELECT count(*) FROM personalidade_textos WHERE status = 'aprovado' AND usuario_id = $1 AND fonte <> ''))::int AS fontes,
      (SELECT count(*) FROM envios_arte_carta WHERE usuario_id = $1 AND status = 'aprovado')::int AS artes,
      (SELECT coalesce(-sum(valor), 0) FROM movimentos_moeda WHERE usuario_id = $1 AND motivo = 'pacote_comprado' AND valor < 0)::int AS gasto,
      (SELECT count(*) FROM trocas t LEFT JOIN cartas c ON c.id = CASE WHEN t.proponente_id = $1 THEN t.carta_oferecida ELSE t.carta_pedida END
        WHERE t.status = 'aceita' AND (t.proponente_id = $1 OR t.aceito_por = $1)
          AND coalesce(c.raridade, t.apagadas #>> ARRAY[CASE WHEN t.proponente_id = $1 THEN 'oferecida' ELSE 'pedida' END, 'raridade']) NOT IN ('Comum', 'Relevante'))::int AS deu_rara,
      (SELECT count(DISTINCT meme_id) FROM comentarios WHERE usuario_id = $1 AND NOT oculto)::int AS memes_comentados,
      (SELECT count(*) FROM votos_usuario WHERE usuario_id = $1 AND (voto = -1 OR estrelas IN (1, 2)))::int AS notas_baixas,
      (SELECT coalesce(max(n), 0) FROM (SELECT count(*) AS n FROM conquistas_eventos WHERE usuario_id = $1 AND tipo = 'meme' GROUP BY (em AT TIME ZONE $2)::date) k)::int AS memes_dia,
      (SELECT count(*) FROM conquistas_eventos WHERE usuario_id = $1 AND tipo = 'pessoa')::int AS pessoas,
      (SELECT array_agg(tipo) FROM conquistas_eventos WHERE usuario_id = $1 AND tipo IN ('tv', 'tvtodas', 'tv30', 'buscavazia', 'parado')) AS marcas`, [id, fuso, usuario.apelido || ''])
  ]);
  const marca = (t) => ((xt.marcas || []).includes(t) ? 1 : 0);
  const m = {
    pacotes: pac.n || 0, distintas: inv.distintas || 0, raridades: inv.raridades || 0,
    lendaria: inv.lendaria ? 1 : 0, mitica: inv.mitica ? 1 : 0, colecoes: col.n || 0,
    colecoes_todas: col.total > 0 && col.n >= col.total ? 1 : 0, moedas: Number(moe.n || 0),
    trocas: tro.n || 0, envios: env.n || 0, links: lnk.n || 0, memepedia: mp.n || 0, recados: rec.n || 0,
    publicacoes: pub.n || 0, comentarios: com.n || 0, votos: vot.n || 0,
    favorita: u.favorita ? 1 : 0, visual: u.visual ? 1 : 0,
    dias: xp.dias || 0, jujubas: xp.jujubas || 0, madrugada: xp.madrugada ? 1 : 0, sequencia: Number(seq) || 0,
    memes: ev.memes || 0, verbetes: ev.verbetes || 0, perfis: ev.perfis || 0,
    pagina404: ev.pagina404 ? 1 : 0, konami: ev.konami ? 1 : 0,
    sobre: ev.sobre ? 1 : 0, ala: ev.ala ? 1 : 0, compartilhou: ev.compartilhou ? 1 : 0, categorias: ev.categorias || 0, mesa: ev.mesa ? 1 : 0, tweets: ev.tweets ? 1 : 0, noturno: ev.noturno ? 1 : 0, decadas: ev.decadas || 0, aleatorio: ev.aleatorio || 0,
    todos_anos: ev.todos_anos ? 1 : 0, todos_anos_fim: ev.todos_anos_fim ? 1 : 0, memes_anos: ev.memes_anos || 0,
    memes_anos_todos: ev.anos_com_meme > 0 && ev.memes_anos >= ev.anos_com_meme ? 1 : 0,
    juizo_votos: jz.votos || 0, juizo_completos: jz.completos || 0, juizo_acertos: jz.acertos || 0,
    ano_partidas: an.partidas || 0, ano_acertos: an.acertos || 0,
    copa_votos: cp.votos || 0, copa_fases: cp.fases || 0, copa_campeao: cp.campeao ? 1 : 0,
    jogos_jogados: (jz.votos ? 1 : 0) + (an.partidas ? 1 : 0) + (cp.votos ? 1 : 0),
    envios_mes: em.mes || 0, envios_meses: em.meses || 0, envios_decadas: em.decadas || 0,
    juizo_derrotas: xt.juizo_derrotas || 0, ano_zeradas: xt.ano_zeradas || 0, ano_sequencia: xt.ano_sequencia || 0,
    copa_campeoes: xt.copa_campeoes || 0, verbetes_decadas: xt.verbetes_decadas || 0, fontes: xt.fontes || 0, artes: xt.artes || 0, gasto: xt.gasto || 0,
    deu_rara: xt.deu_rara || 0, memes_comentados: xt.memes_comentados || 0, notas_baixas: xt.notas_baixas || 0,
    memes_dia: xt.memes_dia || 0, pessoas: xt.pessoas || 0, tv: marca('tv'), tv_todas: marca('tvtodas'), tv_30: marca('tv30'), busca_vazia: marca('buscavazia'), parado: marca('parado'),
    xp: xp.total || 0, mod_certas: xp.mod_certas || 0,
    linha: ev.eras > 0 && ev.anos >= ev.eras ? 1 : 0, anos: ev.anos || 0, anos_total: ev.eras || 0
  };
  return m;
}

/** Grava as conquistas que a pessoa passou a cumprir. Devolve { novas, m }. Idempotente (PK + DO NOTHING). */
export async function verificar(pool, usuario) {
  const m = await metricas(pool, usuario);
  const { rows: ja } = await pool.query('SELECT conquista_id FROM conquistas_usuario WHERE usuario_id = $1', [usuario.id]);
  const tem = new Set(ja.map((r) => r.conquista_id).filter((i) => POR_ID.has(i)));
  for (const x of CONQUISTAS) if (x.metrica !== 'outras' && cumpre(x, m)) tem.add(x.id);
  // a platina conta as outras (as que a pessoa já tinha + as que ganhou agora)
  m.outras = [...tem].filter((i) => i !== 'platina' && !POR_ID.get(i).em_breve).length;
  const cumpridas = CONQUISTAS.filter((x) => !x.em_breve && (x.metrica === 'outras' ? cumpre(x, m) : tem.has(x.id))).map((x) => x.id);
  const { rows } = await pool.query(
    `INSERT INTO conquistas_usuario (usuario_id, conquista_id) SELECT $1, unnest($2::text[])
     ON CONFLICT DO NOTHING RETURNING conquista_id`, [usuario.id, cumpridas]);
  // sininho: só para quem já tinha conquistas (a primeira verificação é retroativa e daria uma enxurrada) e no máximo 3 de uma vez
  if (ja.length) {
    for (const r of rows.slice(0, 3)) {
      const x = POR_ID.get(r.conquista_id);
      if (x) await notificar(pool, usuario.id, 'conquista', `Conquista desbloqueada: ${x.nome}`, '/perfil.html#conquista-' + encodeURIComponent(x.id));
    }
  }
  return { novas: rows.map((r) => r.conquista_id), m };
}

/** Forma pública. Secreta ainda não ganha: nome e texto escondidos ("???"), com o nome de verdade em `spoiler` para quem pedir para revelar (o texto não vai). */
export function publica(x, ganha) {
  const base = { id: x.id, raridade: x.raridade, grupo: x.grupo, secreta: !!x.secreta, ganha_em: ganha ? ganha.ganha_em : null };
  if (x.em_breve) base.em_breve = true;
  // spoiler: só o nome de verdade (o texto continua secreto), para a lista mostrar quando a pessoa pedir para revelar
  if (x.secreta && !ganha) return { ...base, nome: '???', desc: 'Conquista secreta. Continue explorando o museu.', emoji: null, meme: null, spoiler: { nome: x.nome } };
  return { ...base, nome: x.nome, desc: x.desc, emoji: x.emoji, meme: x.meme || null };
}

/** Quantas pessoas (com pelo menos uma conquista) têm cada uma: a raridade real. */
async function quemTem(pool) {
  const { rows } = await pool.query(
    `SELECT conquista_id, count(*)::int AS n, (SELECT count(DISTINCT usuario_id) FROM conquistas_usuario)::int AS total
       FROM conquistas_usuario GROUP BY conquista_id`);
  const total = rows.length ? rows[0].total : 0, por = {};
  for (const r of rows) por[r.conquista_id] = r.n;
  return { total, por };
}

const ordemRara = (id) => -RARIDADES.indexOf(POR_ID.get(id).raridade);

/** Catálogo com o que a pessoa ganhou, a vitrine e a porcentagem de quem tem cada uma. Com `m`, inclui o progresso. */
export async function listarDe(pool, usuarioId, m = null) {
  const [{ rows: ganhas }, { rows: [u] }, rar] = await Promise.all([
    pool.query('SELECT conquista_id, ganha_em, vista_em FROM conquistas_usuario WHERE usuario_id = $1', [usuarioId]),
    pool.query('SELECT conquistas_destaque FROM usuarios WHERE id = $1', [usuarioId]),
    quemTem(pool)
  ]);
  const mapa = new Map(ganhas.filter((g) => POR_ID.has(g.conquista_id)).map((g) => [g.conquista_id, g]));
  const itens = CONQUISTAS.map((x) => {
    const g = mapa.get(x.id), it = { ...publica(x, g), pct: rar.total ? Math.round(((rar.por[x.id] || 0) / rar.total) * 1000) / 10 : 0 };
    // progresso (só para o dono, só nas que têm contagem e não são secretas): "37 de 100"
    if (m && x.meta > 1 && !x.secreta && !x.em_breve) it.progresso = { atual: Math.min(Number(m[x.metrica] || 0), x.meta), meta: x.meta };
    return it;
  });
  let destaque = ((u && u.conquistas_destaque) || []).filter((id) => mapa.has(id)).slice(0, MAX_DESTAQUE);
  const escolheu = destaque.length > 0;
  // sem escolha: as mais raras (empate: a mais recente)
  if (!escolheu) destaque = [...mapa.values()].sort((a, b) => ordemRara(a.conquista_id) - ordemRara(b.conquista_id) || new Date(b.ganha_em) - new Date(a.ganha_em)).slice(0, MAX_DESTAQUE).map((g) => g.conquista_id);
  return {
    // as "em breve" aparecem na lista, mas não contam no total
    itens, total: CONQUISTAS.filter((x) => !x.em_breve).length, ganhas: mapa.size, destaque, destaque_escolhido: escolheu,
    nao_vistas: ganhas.filter((g) => !g.vista_em && POR_ID.has(g.conquista_id)).map((g) => g.conquista_id)
  };
}

/** Do dono: verifica (grava as novas) e devolve tudo, com progresso e as não vistas (da menos para a mais rara). */
export async function minhas(pool, usuario) {
  const { m } = await verificar(pool, usuario);
  const r = await listarDe(pool, usuario.id, m);
  const ordem = new Map(r.itens.map((x) => [x.id, x]));
  r.nao_vistas.sort((a, b) => RARIDADES.indexOf(ordem.get(a).raridade) - RARIDADES.indexOf(ordem.get(b).raridade) || new Date(ordem.get(a).ganha_em) - new Date(ordem.get(b).ganha_em));
  return r;
}

/** Marca como vistas (a animação já tocou). Só as da própria pessoa; ids desconhecidos são ignorados. */
export async function marcarVistas(pool, usuario, ids) {
  if (!Array.isArray(ids) || ids.length > CONQUISTAS.length) throw new ErroNegocio(422, 'ids inválidos');
  const ok = ids.filter((i) => typeof i === 'string' && POR_ID.has(i));
  if (!ok.length) return { vistas: 0 };
  const { rowCount } = await pool.query(
    'UPDATE conquistas_usuario SET vista_em = now() WHERE usuario_id = $1 AND conquista_id = ANY($2) AND vista_em IS NULL', [usuario.id, ok]);
  return { vistas: rowCount };
}

/** Vitrine do perfil: até 3 conquistas que a pessoa TEM, sem repetir. Lista vazia = volta para as mais raras. */
export async function definirDestaque(pool, usuario, ids) {
  if (!Array.isArray(ids) || ids.length > MAX_DESTAQUE || ids.some((i) => typeof i !== 'string' || !POR_ID.has(i)) || new Set(ids).size !== ids.length) {
    throw new ErroNegocio(422, `escolha até ${MAX_DESTAQUE} conquistas diferentes`);
  }
  if (ids.length) {
    const { rows } = await pool.query('SELECT conquista_id FROM conquistas_usuario WHERE usuario_id = $1 AND conquista_id = ANY($2)', [usuario.id, ids]);
    if (rows.length !== ids.length) throw new ErroNegocio(422, 'você só pode destacar conquistas que já desbloqueou');
  }
  await pool.query('UPDATE usuarios SET conquistas_destaque = $2 WHERE id = $1', [usuario.id, ids]);
  return { destaque: ids };
}

export const TIPOS_EVENTO = ['meme', 'verbete', 'ano', 'perfil', 'pagina404', 'konami', 'sobre', 'mesa', 'noturno', 'decada', 'aleatorio', 'ala', 'categoria', 'compartilhou', 'todosanos', 'todosfim', 'pessoa', 'tv', 'tvtodas', 'tv30', 'buscavazia', 'parado', 'tweets'];
// nome da categoria no jeito do link ("Vídeos Virais" → "videos-virais", "LGBTQIAPN+" → "lgbtqiapn")
export const slugCategoria = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
const DECADAS = ['90', '2000', '2010', '2020'];
/** Marca de exploração mandada pelo site. Valida o item no banco (meme publicado, ano da linha do tempo, perfil existente).
 *  Devolve { nova } (false = já tinha essa marca ou o item não vale). */
export async function registrarEvento(pool, usuario, tipo, ref) {
  if (!TIPOS_EVENTO.includes(tipo)) throw new ErroNegocio(422, 'tipo inválido');
  let r = typeof ref === 'string' ? ref.trim() : '';
  if (tipo === 'meme' || tipo === 'verbete' || tipo === 'aleatorio') {
    if (!REF.test(r)) throw new ErroNegocio(422, 'meme inválido');
    const { rows } = await pool.query("SELECT 1 FROM memes WHERE id = $1 AND status = 'publicado'", [r]);
    if (!rows.length) return { nova: false };
  } else if (tipo === 'ano') {
    // a linha do tempo chama os anos 90 de "1995–1999"; no banco a era começa em 1995
    const m = /^(\d{4})/.exec(r);
    if (!m) throw new ErroNegocio(422, 'ano inválido');
    const { rows } = await pool.query('SELECT ano FROM eras WHERE ano = $1 OR (ano <= $1 AND coalesce(ano_fim, ano) >= $1) ORDER BY ano DESC LIMIT 1', [Number(m[1])]);
    if (!rows.length) return { nova: false };
    r = String(rows[0].ano);
  } else if (tipo === 'perfil') {
    if (!APELIDO_URL.test(r)) throw new ErroNegocio(422, 'perfil inválido');
    const { rows } = await pool.query('SELECT id FROM usuarios WHERE lower(apelido) = lower($1) AND NOT banido AND removida_em IS NULL', [r]);
    if (!rows.length || Number(rows[0].id) === Number(usuario.id)) return { nova: false };
    r = String(rows[0].id);
  } else if (tipo === 'pessoa') {
    // página de personalidade ou programa da Memepédia
    if (!REF.test(r)) throw new ErroNegocio(422, 'página inválida');
    if (!(await pool.query('SELECT 1 FROM personalidades WHERE id = $1', [r])).rowCount) return { nova: false };
  } else if (tipo === 'decada') {
    // as quatro décadas da Memepédia ("d90", "d2000"... ou só "90", "2000"...)
    r = r.replace(/^d/, '');
    if (!DECADAS.includes(r)) throw new ErroNegocio(422, 'década inválida');
  } else if (tipo === 'categoria') {
    // só categoria que existe no acervo (pelo nome, no jeito do link)
    r = slugCategoria(r);
    if (!r) throw new ErroNegocio(422, 'categoria inválida');
    const { rows } = await pool.query('SELECT nome FROM categorias');
    if (!rows.some((c) => slugCategoria(c.nome) === r)) return { nova: false };
  } else {
    r = tipo; // pagina404, konami, sobre, mesa, noturno, ala, compartilhou, todosanos, todosfim, TV, busca vazia, parado e tweets: uma marca só
  }
  const { rowCount } = await pool.query(
    'INSERT INTO conquistas_eventos (usuario_id, tipo, ref) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING', [usuario.id, tipo, r]);
  return { nova: rowCount > 0 };
}
