// Recusa de meme: os motivos prontos e o aviso para quem tenta mandar de novo o que já foi recusado (o mesmo link ou a mesma imagem).
import sharp from 'sharp';
import { youtubeId, videoDeRede, normalizarUrl } from './envios.js';

// [id, texto que a pessoa lê, trava]. trava: não dá para mandar de novo; sem trava, só avisa (o caso pode ter mudado).
// O painel (seppzone/admin.js, RECUSA_MOTIVOS) mostra os mesmos, com a explicação de cada um.
export const MOTIVOS_RECUSA = [
  ['nao-brasileiro', 'Não é brasileiro', true],
  ['nao-meme', 'Não é um meme', true],
  ['ofensivo', 'Conteúdo ofensivo ou preconceituoso', true],
  ['improprio', 'Conteúdo sexual ou violento demais', true],
  ['autopromocao', 'Autopromoção', true],
  ['propaganda', 'É propaganda ou spam', true],
  ['falso', 'Informação falsa ou montagem enganosa', true],
  ['pouco-conhecido', 'Ainda não é conhecido o bastante', false],
  ['fora-do-ar', 'O vídeo não abre ou foi apagado', false],
  ['qualidade', 'Qualidade muito ruim', false],
  ['sem-contexto', 'Não deu para entender o meme', false],
  ['outro', null, false] // o texto é o que o moderador escreve
];
const POR_ID = new Map(MOTIVOS_RECUSA.map(([id, texto, trava]) => [id, { texto, trava }]));

/** { tipo, motivo } do voto de recusa: o texto pronto + o que o moderador escreveu. { erro } se o motivo não existe ou "outro" veio vazio. */
export function motivoDaRecusa(tipo, detalhe) {
  if (tipo == null || tipo === '') return { tipo: null, motivo: detalhe };
  const m = POR_ID.get(tipo); if (!m) return { erro: 'motivo desconhecido' };
  if (!m.texto && (!detalhe || detalhe.length < 3)) return { erro: 'escreva o motivo (pelo menos 3 letras)' };
  return { tipo, motivo: m.texto ? (detalhe ? `${m.texto}. ${detalhe}` : m.texto).slice(0, 300) : detalhe };
}

const LADO = 32, G = 4;
/** Impressão da imagem: uma miniatura cinza de 32×32 pontos (Buffer). null se a imagem é lisa demais para comparar. */
export async function impressaoDaImagem(buf) {
  try {
    const n = LADO * G, p = await sharp(buf).flatten({ background: '#fff' }).greyscale().resize(n, n, { fit: 'fill' }).raw().toBuffer();
    const soma = new Float64Array(LADO * LADO);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) soma[Math.floor(y / G) * LADO + Math.floor(x / G)] += p[y * n + x] / (G * G);
    const media = soma.reduce((a, b) => a + b, 0) / soma.length, desvio = Math.sqrt(soma.reduce((a, b) => a + (b - media) ** 2, 0) / soma.length);
    return desvio < 4 ? null : Buffer.from(soma.map(Math.round));
  } catch { return null; }
}
/** { geral, pico }: diferença média entre as duas e a do ponto que mais mudou (0 a 255). */
export function diferenca(a, b) {
  let s = 0, pico = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); s += d * d; if (d > pico) pico = d; }
  return { geral: Math.sqrt(s / a.length), pico };
}
// a mesma imagem em outro tamanho ou compressão muda pouco em todo lugar; o mesmo modelo com outra legenda muda muito num canto só.
// Só a primeira conta como igual; a segunda é "parecida" e nunca trava
export const igual = (d) => d.geral <= 5 && d.pico <= 24, parecida = (d) => d.geral <= 10;

export async function guardarImpressao(pool, caminho, buf) {
  const h = await impressaoDaImagem(buf);
  if (h) await pool.query('INSERT INTO impressoes_imagem (caminho, impressao) VALUES ($1,$2) ON CONFLICT DO NOTHING', [caminho, h]);
  return h;
}

const resposta = (e, usuarioId, soParecida = false) => {
  const m = e.motivo_tipo && POR_ID.get(e.motivo_tipo);
  return { motivo: e.motivo || null, trava: !!(m && m.trava) && !soParecida, parecida: soParecida, meu: Number(e.usuario_id) === Number(usuarioId), em: e.decidido_em };
};
const COLUNAS = 'e.usuario_id, e.motivo, e.motivo_tipo, e.decidido_em';

/** Recusa anterior do mesmo link (em qualquer formato: youtu.be, twitter.com, link com minuto…), ou null. */
export async function recusaDoLink(db, url, usuarioId) {
  const norm = url && normalizarUrl(url); if (!norm) return null;
  const yt = youtubeId(url), rede = yt ? null : videoDeRede(url);
  // nas redes o que vale é o código do post (o endereço muda: twitter.com, /p/ e /reel/, com ou sem o perfil)
  const cod = rede && rede.rede !== 'facebook' ? new URL(rede.url).pathname.split('/').filter(Boolean).pop().toLowerCase() : null;
  const casa = cod ? { x: 'x\\.com|twitter\\.com', instagram: 'instagram\\.com', tiktok: 'tiktok\\.com' }[rede.rede] : null;
  const { rows: [e] } = await db.query(
    `SELECT ${COLUNAS} FROM envios e WHERE e.status = 'rejeitado' AND e.tipo <> 'tweet' AND (e.url_normalizada = $1 ${cod ? "OR (e.url_normalizada ~ $2 AND $3 = ANY(string_to_array(e.url_normalizada, '/')))" : ''})
      ORDER BY e.decidido_em DESC NULLS LAST, e.id DESC LIMIT 1`, cod ? [norm, `(^|\\.)(${casa})/`, cod] : [norm]);
  return e ? resposta(e, usuarioId) : null;
}

/** Recusa anterior da mesma imagem (ou de uma quase igual), ou null. `impressao` já calculada, ou o caminho da imagem enviada. */
export async function recusaDaImagem(db, { caminho = null, impressao = null }, usuarioId) {
  if (!impressao && caminho) impressao = (await db.query('SELECT impressao FROM impressoes_imagem WHERE caminho = $1', [caminho])).rows[0]?.impressao;
  if (!impressao) return null;
  const { rows } = await db.query(
    `SELECT ${COLUNAS}, i.impressao FROM envios e JOIN impressoes_imagem i ON i.caminho = e.imagem WHERE e.status = 'rejeitado' AND e.tipo = 'imagem' ORDER BY e.decidido_em DESC NULLS LAST, e.id DESC LIMIT 2000`);
  const perto = rows.map((e) => ({ e, d: diferenca(impressao, e.impressao) })).filter((x) => parecida(x.d));
  const mesma = perto.find((x) => igual(x.d)), melhor = mesma || perto.sort((a, b) => a.d.geral - b.d.geral)[0];
  return melhor ? resposta(melhor.e, usuarioId, !mesma) : null;
}

// print: dois tweets diferentes têm quase a mesma cara, então só vale a mesma imagem de verdade (o mesmo arquivo ou ele recomprimido)
export const mesmoPrint = (d) => d.geral <= 1.5 && d.pico <= 10;
const soTexto = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/https?:\/\/\S+|\b(?:pic\.twitter\.com|t\.co)\/\S+/g, '').replace(/[^a-z0-9]+/g, '');
// quanto dois textos se parecem (0 a 1), pelos pares de letras: a leitura do print pode errar um acento, uma letra ou pular um emoji
const pares = (t) => { const m = new Map(); for (let i = 0; i < t.length - 1; i++) { const p = t.slice(i, i + 2); m.set(p, (m.get(p) || 0) + 1); } return m; };
export function semelhanca(a, b) {
  if (a === b) return 1; if (a.length < 2 || b.length < 2) return 0;
  const x = pares(a), y = pares(b); let n = 0; for (const [p, q] of x) n += Math.min(q, y.get(p) || 0);
  return 2 * n / (a.length + b.length - 2);
}
const mesmoDia = (a, b) => !!a && !!b && Math.abs(Date.parse(a) - Date.parse(b)) <= 864e5; // o X e o print podem dar dias vizinhos (fuso)
/** O texto diz que é o mesmo tweet? 'certo', 'parecido' ou null. n: o que chegou; r: o que já temos. */
function peloTexto(n, r) {
  const a = n.t, b = r.t, menor = Math.min(a.length, b.length); if (menor < 12) return null; // "kkkk", "bom dia": muita gente (e a mesma pessoa) repete
  const s = semelhanca(a, b), arroba = !!n.u && n.u === r.u;
  if (arroba && s >= .9 && mesmoDia(n.data, r.data)) return 'certo';
  if (arroba && s >= .85) return 'parecido';
  if (arroba && menor >= 30 && (a.includes(b) || b.includes(a))) return 'parecido'; // o print de uma conversa traz o tweet junto com outros
  return !arroba && menor >= 40 && s >= .92 ? 'parecido' : null; // o @ lido errado no print
}
/**
 * Este tweet já está no museu, na fila ou já foi recusado? A pessoa manda por link ou por print, e o que já temos também veio de um ou de outro:
 *  - link com link: vale o número do post (dois números diferentes são dois tweets);
 *  - print com print: a mesma imagem, ou o texto;
 *  - link com print (e o contrário): o mesmo @, o texto e a data.
 * Texto parecido sem bater tudo: "parecido", que só avisa. { ja: id } | { na_fila: true } | { recusado } | null.
 */
export async function conferirTweet(db, { post_id = null, print = null, usuario = null, texto = null, data = null }, usuarioId) {
  const n = { u: String(usuario || '').trim().replace(/^@/, '').toLowerCase(), t: soTexto(texto), data }, h = print ? (await db.query('SELECT impressao FROM impressoes_imagem WHERE caminho = $1', [print])).rows[0]?.impressao : null;
  if (!post_id && !n.t && !h) return null;
  const { rows } = await db.query(
    `SELECT 0 AS peso, w.id::int AS tweet, w.post_id, lower(w.usuario) AS usuario, w.texto, to_char(w.data, 'YYYY-MM-DD') AS data, i.impressao, NULL::bigint AS usuario_id, NULL AS motivo, NULL AS motivo_tipo, NULL::timestamptz AS decidido_em
       FROM tweets w LEFT JOIN impressoes_imagem i ON $1 AND i.caminho = w.print WHERE w.status = 'publicado'
     UNION ALL
     SELECT CASE e.status WHEN 'aberto' THEN 1 ELSE 2 END, NULL, substring(e.url_normalizada from '^tweet:(.+)$'), lower(e.tweet->>'usuario'), e.tweet->>'texto', e.tweet->>'data', i.impressao, e.usuario_id, e.motivo, e.motivo_tipo, e.decidido_em
       FROM envios e LEFT JOIN impressoes_imagem i ON $1 AND i.caminho = e.tweet->>'print' WHERE e.tipo = 'tweet' AND e.status IN ('aberto','rejeitado')
     ORDER BY peso, decidido_em DESC NULLS LAST LIMIT 5000`, [!!h]);
  const achados = rows.map((r) => {
    if (post_id && r.post_id) return String(r.post_id) === String(post_id) ? { r, certo: true } : null;
    if (h && r.impressao && mesmoPrint(diferenca(h, r.impressao))) return { r, certo: true };
    const como = peloTexto(n, { u: r.usuario, t: soTexto(r.texto), data: r.data }); return como && { r, certo: como === 'certo' };
  }).filter(Boolean);
  const a = achados.find((x) => x.certo) || achados[0]; if (!a) return null;
  const parecido = a.certo ? {} : { parecido: true };
  return a.r.peso === 0 ? { ja: a.r.tweet, ...parecido } : a.r.peso === 1 ? { na_fila: true, ...parecido } : { recusado: resposta(a.r, usuarioId, !a.certo), ...parecido };
}

/** Imagens (recusadas e prints de tweets) de antes de existir a impressão: lê do armazenamento e completa. Melhor esforço (a que já saiu de lá fica sem). */
export async function completarImpressoes(pool, ler, { limite = 500 } = {}) {
  const { rows } = await pool.query(
    `SELECT x.imagem FROM (SELECT e.imagem FROM envios e WHERE e.status = 'rejeitado' AND e.tipo = 'imagem' UNION SELECT e.tweet->>'print' FROM envios e WHERE e.tipo = 'tweet' AND e.status IN ('aberto','rejeitado')
         UNION SELECT w.print FROM tweets w WHERE w.status = 'publicado') x
      WHERE x.imagem IS NOT NULL AND NOT EXISTS (SELECT 1 FROM impressoes_imagem i WHERE i.caminho = x.imagem) LIMIT $1`, [limite]);
  let n = 0;
  for (const { imagem } of rows) { try { if (await guardarImpressao(pool, imagem, await ler(imagem))) n++; } catch { /* não está mais lá */ } }
  return n;
}
