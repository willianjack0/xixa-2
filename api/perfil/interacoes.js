// Interações simples no perfil de outra pessoa, cada uma no jeito da rede do perfil (o site mostra só as daquela rede):
//  - notas do Orkut (Confiável, Legal, Sexy: 0 a 3), uma avaliação por pessoa, com a média no perfil;
//  - marcas liga/desliga (virar fã, seguir, curtir, adicionar aos amigos/favoritos), com a contagem;
//  - toques que avisam no sininho (cutucar, chamar a atenção, uh-oh, sorrir), no máximo 1 do mesmo tipo a cada 10 min por pessoa.
// Visitas: uma por visitante por dia (o dono não conta).
import { ErroNegocio, transacao } from '../economia/servico.js';
import { acharPorApelido } from './publico.js';
import { notificar } from '../lib/notificacoes.js';

export const MARCAS = ['fa', 'seguir', 'curtir', 'amigo', 'favorito'];
export const TOQUES = ['cutucar', 'atencao', 'uhoh', 'sorrir'];
export const NOTAS = ['confiavel', 'legal', 'sexy'];
const TEXTO_MARCA = { fa: '{ator} virou seu fã', seguir: '{ator} começou a seguir você', curtir: '{ator} curtiu o seu perfil', amigo: '{ator} adicionou você aos amigos', favorito: '{ator} adicionou o seu perfil aos favoritos' };
const TEXTO_TOQUE = { cutucar: '{ator} cutucou você', atencao: '{ator} chamou a sua atenção!', uhoh: '{ator} mandou um uh-oh! para você', sorrir: '{ator} sorriu para você' };
const ESPERA_TOQUE_MIN = 10;
const linkDe = (apelido) => `/perfil.html?u=${encodeURIComponent(apelido)}`;

/** Conta a visita (uma por visitante por dia) e devolve { total, hoje }. */
export async function visitar(pool, donoId, visitante) {
  if (visitante && Number(visitante.id) !== Number(donoId)) {
    // visita nova do dia soma 1 no total acumulado (as linhas diárias somem em 90 dias; o total fica)
    await pool.query(
      `WITH nova AS (INSERT INTO perfil_visitas (dono_id, visitante_id) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING dono_id)
       INSERT INTO perfil_visitas_total (dono_id, total) SELECT dono_id, 1 FROM nova
       ON CONFLICT (dono_id) DO UPDATE SET total = perfil_visitas_total.total + 1`, [donoId, visitante.id]).catch(() => {});
  }
  const { rows: [v] } = await pool.query(
    `SELECT coalesce((SELECT total FROM perfil_visitas_total WHERE dono_id = $1), 0)::int AS total,
            (SELECT count(*) FROM perfil_visitas WHERE dono_id = $1 AND dia = (now() AT TIME ZONE 'America/Sao_Paulo')::date)::int AS hoje`, [donoId]);
  return v;
}

/** Resumo das interações do perfil: médias das notas, contagem das marcas e de toques recebidos; com o que "eu" já fiz. */
export async function resumo(pool, donoId, visitante) {
  const eu = visitante ? Number(visitante.id) : 0;
  const [{ rows: [n] }, { rows: ms }, { rows: ts }, { rows: minhaNota }, { rows: minhasMarcas }] = await Promise.all([
    pool.query(`SELECT count(*)::int AS votos, round(avg(confiavel), 1)::float AS confiavel, round(avg(legal), 1)::float AS legal, round(avg(sexy), 1)::float AS sexy
                  FROM perfil_notas WHERE dono_id = $1`, [donoId]),
    pool.query('SELECT tipo, count(*)::int AS n FROM perfil_marcas WHERE dono_id = $1 GROUP BY tipo', [donoId]),
    pool.query('SELECT tipo, count(*)::int AS n FROM perfil_toques WHERE dono_id = $1 GROUP BY tipo', [donoId]),
    eu ? pool.query('SELECT confiavel, legal, sexy FROM perfil_notas WHERE dono_id = $1 AND autor_id = $2', [donoId, eu]) : { rows: [] },
    eu ? pool.query('SELECT tipo FROM perfil_marcas WHERE dono_id = $1 AND autor_id = $2', [donoId, eu]) : { rows: [] }
  ]);
  const conta = (rows) => Object.fromEntries(rows.map((r) => [r.tipo, r.n]));
  return {
    notas: { votos: n.votos, confiavel: n.confiavel || 0, legal: n.legal || 0, sexy: n.sexy || 0, minha: minhaNota[0] || null },
    marcas: conta(ms), minhas_marcas: minhasMarcas.map((r) => r.tipo), toques: conta(ts)
  };
}

async function dono(pool, apelido, autor) {
  const d = await acharPorApelido(pool, apelido);
  if (Number(d.id) === Number(autor.id)) throw new ErroNegocio(422, 'isso é para fazer no perfil de outra pessoa');
  return d;
}

export async function darNota(pool, apelido, autor, corpo) {
  const d = await dono(pool, apelido, autor);
  const v = {};
  for (const k of NOTAS) {
    const x = corpo && corpo[k];
    if (!Number.isInteger(x) || x < 0 || x > 3) throw new ErroNegocio(400, `${k} deve ser um número de 0 a 3`);
    v[k] = x;
  }
  const { rows: [r] } = await pool.query(
    `INSERT INTO perfil_notas (dono_id, autor_id, confiavel, legal, sexy) VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (dono_id, autor_id) DO UPDATE SET confiavel = $3, legal = $4, sexy = $5, atualizado_em = now()
     RETURNING (xmax = 0) AS nova`, [d.id, autor.id, v.confiavel, v.legal, v.sexy]);
  if (r.nova) await notificar(pool, d.id, 'nota', '{ator} avaliou o seu perfil (Confiável, Legal e Sexy)', linkDe(d.apelido), autor.id);
  return resumo(pool, d.id, autor);
}

export async function marcar(pool, apelido, autor, corpo) {
  const tipo = corpo && corpo.tipo, on = corpo && corpo.on;
  if (!MARCAS.includes(tipo) || typeof on !== 'boolean') throw new ErroNegocio(400, 'tipo ou on inválido');
  const d = await dono(pool, apelido, autor);
  if (on) {
    const { rowCount } = await pool.query('INSERT INTO perfil_marcas (dono_id, autor_id, tipo) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING', [d.id, autor.id, tipo]);
    if (rowCount) await notificar(pool, d.id, 'marca_' + tipo, TEXTO_MARCA[tipo], linkDe(autor.apelido), autor.id);
  } else {
    await pool.query('DELETE FROM perfil_marcas WHERE dono_id = $1 AND autor_id = $2 AND tipo = $3', [d.id, autor.id, tipo]);
  }
  return resumo(pool, d.id, autor);
}

export async function tocar(pool, apelido, autor, corpo) {
  const tipo = corpo && corpo.tipo;
  if (!TOQUES.includes(tipo)) throw new ErroNegocio(400, 'tipo inválido');
  const d = await dono(pool, apelido, autor);
  return transacao(pool, async (cli) => {
    await cli.query('SELECT pg_advisory_xact_lock($1, $2)', [Number(autor.id) % 2147483647, Number(d.id) % 2147483647]);
    const { rows: [ult] } = await cli.query(
      `SELECT 1 FROM perfil_toques WHERE autor_id = $1 AND dono_id = $2 AND tipo = $3 AND criado_em > now() - ($4::int * interval '1 minute') LIMIT 1`,
      [autor.id, d.id, tipo, ESPERA_TOQUE_MIN]);
    if (ult) throw new ErroNegocio(429, 'Você acabou de fazer isso. Espere um pouco para repetir.');
    await cli.query('INSERT INTO perfil_toques (dono_id, autor_id, tipo) VALUES ($1, $2, $3)', [d.id, autor.id, tipo]);
    await notificar(cli, d.id, 'toque_' + tipo, TEXTO_TOQUE[tipo], linkDe(autor.apelido), autor.id);
    return { ok: true };
  });
}
