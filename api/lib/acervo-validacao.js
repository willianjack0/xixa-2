// Validações e esquemas compartilhados do acervo: memes, cartas, coleções, eras.
// Reutilizado pelo painel admin (/api/admin/...) e pelas ferramentas do MCP (/mcp).
import { youtubeId, inicioDoLinkYoutube, segundosDoTempo, videoDeRede, recusaCaixaAlta } from './envios.js';
import { categoriaCanonica } from './categorias.js';

export const ID_MEME = /^[a-z0-9-]{1,80}$/;
export const ID_CARTA = /^[a-z0-9-]{1,100}$/;
export const RARIDADES_CARTA = ['Comum', 'Relevante', 'Raro', 'Relíquia', 'Lendário', 'Mítico'];
export const RARIDADES_MEME = [...RARIDADES_CARTA, 'Clássico'];
export const STATUS = ['publicado', 'oculto', 'removido'];
export const TIPOS_MEME = ['video', 'foto'];
export const TIPOS_MIDIA = ['imagem', 'video_arquivo'];
// temas do selo de cuidado (o texto, a lei e as ONGs de cada um ficam no site: viewer.js, CUIDADO)
export const TEMAS_CUIDADO = ['racismo', 'lgbtfobia', 'machismo', 'capacitismo', 'xenofobia', 'intolerancia_religiosa', 'gordofobia', 'etarismo', 'suicidio', 'adulto'];

export class Erro422 extends Error {}
export const falha = (msg) => { throw new Erro422(msg); };

export const texto = (min, max) => (v) => {
  if (typeof v !== 'string') falha('precisa ser texto');
  const t = v.trim();
  if (t.length < min || t.length > max) falha(`de ${min} a ${max} caracteres`);
  return t;
};

export const textoOuNulo = (max) => (v) => (v === null || v === '' ? null : texto(1, max)(v));
export const inteiro = (min, max) => (v) => {
  if (!Number.isInteger(v) || v < min || v > max) falha(`inteiro de ${min} a ${max}`);
  return v;
};
export const inteiroOuNulo = (min, max) => (v) => (v === null ? null : inteiro(min, max)(v));
export const um = (lista) => (v) => {
  if (!lista.includes(v)) falha(`um de: ${lista.join(', ')}`);
  return v;
};

export const dataOuNula = (v) => {
  if (v === null || v === '') return null;
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v + 'T00:00:00Z'))) falha('data AAAA-MM-DD');
  return v;
};

/** Aceita o id de 11 caracteres OU o link do YouTube (watch, youtu.be, shorts, embed) e devolve só o id. Vídeo é sempre link externo. */
export const youtubeOuNulo = (v) => {
  if (v === null || v === '') return null;
  if (typeof v === 'string' && /^[A-Za-z0-9_-]{11}$/.test(v.trim())) return v.trim();
  const viaLink = typeof v === 'string' ? youtubeId(v.trim()) : null;
  if (!viaLink) falha('id do YouTube (11 caracteres) ou link do YouTube');
  return viaLink;
};

/** Imagem que o próprio site guardou no S3 (nome gerado pelo servidor): midias/<arquivo> */
export const imagemDoSite = (v) => {
  if (v === null || v === '') return null;
  if (typeof v !== 'string' || !/^midias\/[A-Za-z0-9._-]{1,120}$/.test(v) || v.includes('..')) falha('imagem enviada pelo painel (midias/arquivo.webp)');
  return v;
};

export const urlOuNula = (v) => {
  if (v === null || v === '') return null;
  let u;
  try { u = new URL(String(v)); } catch { falha('URL inválida'); }
  if (!/^https?:$/.test(u.protocol) || String(v).length > 500) falha('só http(s), até 500 caracteres');
  return String(v);
};

export const caminhoDeMidia = (v) => {
  if (typeof v !== 'string' || !/^[A-Za-z0-9_\-./]{1,200}$/.test(v) || v.startsWith('/') || v.includes('..') || v.includes('//')) {
    falha('caminho relativo ao site (ex.: memes/arquivo.jpg), sem .. nem barra inicial');
  }
  return v;
};

/** Segundo em que o vídeo começa: número de segundos ou "1:30" / "1m30s". */
export const inicioOuNulo = (v) => {
  if (v === null || v === '') return null;
  const s = segundosDoTempo(v);
  if (s === null) falha('segundos (ex.: 90) ou tempo como 1:30 ou 1m30s');
  return s;
};
/** Segundo em que o meme acaba. Zero não corta nada: vira nulo. */
export const fimOuNulo = (v) => inicioOuNulo(v) || null;
/** O fim precisa vir depois do começo. `antes` = o meme como está no banco (na edição parcial vem só o que mudou). Lança Erro422. */
export function conferirCorte(dados, antes = {}) {
  if (dados.fim === undefined && dados.inicio === undefined) return;
  const de = dados.inicio !== undefined ? dados.inicio : antes.inicio, ate = dados.fim !== undefined ? dados.fim : antes.fim;
  if (ate != null && ate <= (de || 0)) { const e = new Erro422('precisa ser depois do começo'); e.campo = 'fim'; throw e; }
}
export const simNaoOuNulo = (v) => {
  if (v !== null && typeof v !== 'boolean') falha('true, false ou null');
  return v;
};
/**
 * Recorte do vídeo do X no quadro de 550px: { y, h, H } inteiros (topo, altura do vídeo, altura do post) ou null.
 * x e w (esquerda e largura) são opcionais e andam juntos; sem eles vale a largura toda do vídeo no post (18 a 517).
 */
export const corteXOuNulo = (v) => {
  if (v === null || v === '') return null;
  if (!v || typeof v !== 'object' || Array.isArray(v)) falha('{ y, h, H } ou null');
  const n = (x, a, b) => (Number.isInteger(x) && x >= a && x <= b ? x : falha('y 0–4000, h 40–1200 e H 100–5000 (inteiros)'));
  const c = { y: n(v.y, 0, 4000), h: n(v.h, 40, 1200), H: n(v.H, 100, 5000) };
  if (c.y + c.h > c.H) falha('o recorte passa do fim do post');
  if (v.x != null || v.w != null) {
    if (!Number.isInteger(v.x) || !Number.isInteger(v.w) || v.x < 0 || v.w < 40 || v.x + v.w > 550) falha('x e w inteiros, dentro dos 550px do post');
    c.x = v.x; c.w = v.w;
  }
  return c;
};
/** Link do post com vídeo no X (Twitter), Instagram, TikTok ou Facebook; devolve o link canônico. */
export const videoDeRedeOuNulo = (v) => {
  if (v === null || v === '') return null;
  if (typeof v === 'string' && youtubeId(v.trim())) falha('link do YouTube vai no campo do YouTube');
  const r = typeof v === 'string' ? videoDeRede(v.trim()) : null;
  if (!r) falha('link completo do post: x.com/…/status/…, instagram.com/reel/…, tiktok.com/@…/video/… ou facebook.com/…/videos/…');
  return r.url;
};
/** Categorias a mais (além da principal): lista de nomes, sem repetir, até 6. */
export function lerCategoriasExtras(v) {
  if (!Array.isArray(v) || v.length > 6) falha('lista de até 6 categorias');
  const out = [];
  for (const c of v) { const t = categoriaCanonica(texto(1, 40)(c)); if (!out.includes(t)) out.push(t); }
  return out;
}
/**
 * Antes de validar: link do YouTube com minuto (?t=1m30s) preenche "inicio" sozinho, se ele não veio no corpo.
 * Não altera o corpo recebido.
 */
export function prepararMeme(corpo) {
  const c = { ...corpo };
  if (typeof c.youtube_id === 'string' && !('inicio' in c)) { const s = inicioDoLinkYoutube(c.youtube_id.trim()); if (s !== null) c.inicio = s; }
  return c;
}

/** Tipo de uma versão ligada a outro meme (regras em lib/versoes.js; os nomes da tela ficam no viewer.js e no painel). */
export const TIPOS_VERSAO = ['funk', 'remix', 'parodia', 'dublagem', 'cover', 'montagem', 'outra'];
export const tipoVersaoOuNulo = (v) => (v === null || v === '' ? null : TIPOS_VERSAO.includes(v) ? v : falha('um de: ' + TIPOS_VERSAO.join(', ')));
export const memeOuNulo = (v) => (v === null || v === '' ? null : typeof v === 'string' && ID_MEME.test(v) ? v : falha('id do meme original'));

export const ESQUEMA_MEME = {
  titulo: (v) => { const t = texto(1, 200)(v), caps = recusaCaixaAlta(t); if (caps) falha(caps); return t; },
  ano: inteiro(1990, 2100),
  data: dataOuNula,
  categoria: (v) => categoriaCanonica(texto(1, 40)(v)),
  tipo: um(TIPOS_MEME),
  emoji: textoOuNulo(16),
  descricao: textoOuNulo(2000),
  autor: textoOuNulo(80),
  duracao: inteiroOuNulo(0, 86400),
  youtube_id: youtubeOuNulo,
  inicio: inicioOuNulo,
  fim: fimOuNulo,
  vertical: simNaoOuNulo,
  video_url: videoDeRedeOuNulo,
  video_corte: corteXOuNulo,
  cuidado_tipo: (v) => (v === null || v === '' ? null : um(TEMAS_CUIDADO)(v)),
  cuidado_nota: textoOuNulo(600),
  versao_de: memeOuNulo,
  versao_tipo: tipoVersaoOuNulo,
  status: um(STATUS)
};

// memes não têm mais raridade (só as cartas do álbum têm): o campo é ignorado se vier
export const OBRIGATORIOS_MEME = ['titulo', 'ano', 'categoria'];

export const ESQUEMA_CARTA = {
  nome: texto(1, 80),
  emoji: textoOuNulo(16),
  raridade: um(RARIDADES_CARTA),
  meme_id: (v) => (v === null || v === '' ? null : (ID_MEME.test(String(v)) ? String(v) : falha('id de meme inválido'))),
  imagem: imagemDoSite
};

export const ESQUEMA_COLECAO = {
  nome: texto(1, 80),
  icone: textoOuNulo(40),
  cor: textoOuNulo(20),
  sobre: textoOuNulo(2000),
  ordem: inteiro(0, 10000),
  cores_fundo: (v) => {
    if (!Array.isArray(v) || v.length > 6 || v.some((c) => typeof c !== 'string' || c.length > 20)) falha('lista de até 6 cores');
    return v;
  }
};

export const ESQUEMA_ERA = {
  rotulo: texto(1, 20),
  lema: texto(1, 120),
  texto: texto(1, 2000)
};

/** Lê só os campos do esquema presentes no corpo. Devolve { dados, erros, desconhecidos }. */
export function lerCampos(corpo, esquema, obrigatorios = []) {
  const dados = {}, erros = {};
  for (const [campo, validar] of Object.entries(esquema)) {
    if (!(campo in corpo)) {
      if (obrigatorios.includes(campo)) erros[campo] = 'obrigatório';
      continue;
    }
    try {
      dados[campo] = validar(corpo[campo]);
    } catch (e) {
      if (e instanceof Erro422) erros[campo] = e.message;
      else throw e;
    }
  }
  const desconhecidos = Object.keys(corpo).filter((k) => !(k in esquema));
  return { dados, erros, desconhecidos };
}

/**
 * Vídeo só por link externo (youtube_id): NÃO se cria mídia nova do tipo 'video_arquivo'. As que já existem no meme
 * (legado estático) podem ser mantidas: passe os caminhos atuais em `videosExistentes`.
 */
/** Imagens por meme (a original e as versões dela). */
export const MAX_MIDIAS = 100;
export const NOME_VERSAO_MAX = 40;
export function lerMidias(lista, videosExistentes = []) {
  if (!Array.isArray(lista) || lista.length > MAX_MIDIAS) return { erro: `midias: lista de até ${MAX_MIDIAS} itens` };
  const out = [];
  for (const [i, m] of lista.entries()) {
    if (!m || typeof m !== 'object') return { erro: `midias[${i}] inválida` };
    try {
      out.push({
        tipo: um(TIPOS_MIDIA)(m.tipo),
        caminho: caminhoDeMidia(m.caminho),
        nome: textoOuNulo(NOME_VERSAO_MAX)(m.nome ?? null),
        origem_url: urlOuNula(m.origem_url ?? null),
        credito_por: textoOuNulo(120)(m.credito_por ?? null),
        credito_url: urlOuNula(m.credito_url ?? null),
        largura: inteiroOuNulo(1, 20000)(m.largura ?? null),
        altura: inteiroOuNulo(1, 20000)(m.altura ?? null)
      });
    } catch (e) {
      if (e instanceof Erro422) return { erro: `midias[${i}]: ${e.message}` };
      throw e;
    }
  }
  const videoNovo = out.find((m) => m.tipo === 'video_arquivo' && !videosExistentes.includes(m.caminho));
  if (videoNovo) return { erro: 'vídeo só por link externo (campo "ID ou link do YouTube"): envio de arquivo de vídeo não é permitido' };
  if (new Set(out.map((m) => m.tipo + '|' + m.caminho)).size !== out.length) return { erro: 'midias repetidas (mesmo tipo e caminho)' };
  return { midias: out };
}

export const corta = (v) => (typeof v === 'string' && v.length > 80 ? v.slice(0, 80) + '…' : v);

/** { campo: { de, para } } só dos que mudaram. */
export const diff = (antes, dados) => Object.fromEntries(
  Object.entries(dados)
    .filter(([k, v]) => String(antes[k] ?? '') !== String(v ?? ''))
    .map(([k, v]) => [k, { de: corta(antes[k] ?? null), para: corta(v) }])
);

export const ehoDia = (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v);
