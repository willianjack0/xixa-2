// Envios de memes, fila de moderação (consenso de 2 votos, desempate de admin) e remoções (prazo de 72 h).
//  - quem envia: patente Banda larga ou mais (permissão envio.criar); no máximo 5 envios abertos por pessoa;
//  - quem modera: papel moderador ou admin (não vota no próprio envio); o voto dos outros fica oculto (voto cego);
//  - 2 votos iguais fecham o envio; votos divididos esperam o desempate de um admin;
//  - aprovado: o meme entra no acervo, o autor ganha XP e moedas e quem votou com o resultado ganha XP;
//  - tudo grava em log_auditoria; XP e moedas só pelo razão (economia/servico.js), valores vindos de regras_economia.
import { idsDaBusca } from '../lib/busca-tolerante.js';
import { send, lerJson, limited, readBodyBuffer } from '../lib/http.js';
import { guardarImagem, guardarImagemDoLink, MAX_UPLOAD } from './admin-uploads.js';
import { maisParecidos, candidatosDoAcervo, candidatosDaFila, FAIXAS } from '../lib/semelhantes.js';

// conferência do envio: para quem envia, só memes PUBLICADOS (nada de oculto nem de envio dos outros); da fila, só um aviso
// de que já existe algo muito parecido aguardando moderação
async function conferirEnvio(pool, dados) {
  const [acervo, fila] = await Promise.all([candidatosDoAcervo(pool), candidatosDaFila(pool)]);
  const semelhantes = maisParecidos(dados, acervo.filter((m) => m.status === 'publicado'), { limite: 3 })
    .map(({ tipo, id, titulo, ano, imagem, youtube_id, pct, nivel, motivos }) => ({ tipo, id, titulo, ano, imagem, youtube_id, pct, nivel, motivos }));
  const naFila = maisParecidos(dados, fila, { limite: 1, minimo: FAIXAS.duplicado }).length > 0;
  const maior = semelhantes.length ? semelhantes[0].pct : 0;
  return { nivel: maior >= FAIXAS.duplicado ? 'duplicado' : maior >= FAIXAS.parecido ? 'parecido' : 'ok', maior_pct: maior, semelhantes, na_fila: naFila };
}
const RESPOSTAS_CONFERENCIA = ['outro_meme'];
import { auditar } from '../lib/auditoria.js';
import { transacao, ErroNegocio, criarRazao, carregarRegras, travarUsuario } from '../economia/servico.js';
import { VOTOS, decidir, normalizarUrl, slugDe, urlValida, youtubeId, inicioDoLinkYoutube, segundosDoTempo, videoDeRede, recusaCaixaAlta } from '../lib/envios.js';
import { corteXOuNulo, TEMAS_CUIDADO, MAX_MIDIAS, NOME_VERSAO_MAX, ID_MEME, memeOuNulo, tipoVersaoOuNulo, Erro422 } from '../lib/acervo-validacao.js';
import { originalDe } from '../lib/versoes.js';
import { xpMemeAdmin, premioTweet } from '../economia/equipe.js';
import { gravarCategorias } from '../lib/memes-db.js';
import { completarVideoX } from '../lib/video-x.js';
import { completarAutor, perfilDoLink, fonteComoAutor } from '../lib/autor-meme.js';
import { arrobaDigitada } from '../lib/perfil-do-link.js';
import { VOTE_ID } from './votos.js';
import { categoriaCanonica } from '../lib/categorias.js';
import { notificar } from '../lib/notificacoes.js';
import { lerIds, criarPersonalidade, esquecerPersonalidades } from '../lib/personalidades.js';
import { abaixoDoTeto, conferirAutor } from '../lib/moderacao.js';
import { criarTweet, conferirLigacoes } from '../lib/tweets.js';
import { motivoDaRecusa, recusaDoLink, recusaDaImagem, guardarImpressao } from '../lib/recusas.js';
import { lerAlvo, alvoDaDecisao, avisoDuplicado, duplicadoSql, alvoDoVotoSql } from '../lib/duplicado.js';
import { palavrasDaBusca } from './acervo.js';

const MAX_ABERTOS = 5;
const MAX_VERSOES_ABERTAS = 10; // versões de memes aguardando moderação, por pessoa (não contam no limite de memes)
const MAX_VERSOES_POR_ENVIO = 5;
const MAX_VERSOES_NO_NOVO = 20; // outras versões que vão junto com um meme de imagem novo
const XP_ALINHADO_PADRAO = 15; // se regras_economia.xp_ganho não tiver "mod_alinhado"

const texto = (v, min, max) => (typeof v === 'string' && v.trim().length >= min && v.trim().length <= max ? v.trim() : null);

async function corpo(req, res) {
  const b = await lerJson(req);
  if (!b || typeof b !== 'object' || Array.isArray(b)) { send(res, 400, { erro: 'json inválido' }); return null; }
  return b;
}

/** Nome de um programa que ainda não tem página (vira página quando o meme é aprovado). */
const programaNovo = (v) => { if (v == null || v === '') return { nome: null }; const n = texto(v, 2, 60); return n ? { nome: n.replace(/\s+/g, ' ') } : { erro: 'nome do programa de 2 a 60 letras' }; };

async function slugLivre(cli, titulo) {
  const base = slugDe(titulo);
  for (let i = 1; i <= 50; i++) {
    const id = i === 1 ? base : `${base.slice(0, 76)}-${i}`;
    if (!(await cli.query('SELECT 1 FROM memes WHERE id = $1', [id])).rowCount) return id;
  }
  throw new ErroNegocio(409, 'não consegui gerar um id livre para o meme');
}

/** Fecha o envio com `resultado`: grava o meme (se aprovado), as recompensas e o log. Roda dentro da transação do voto. */
async function fechar(cli, ctx, envio, votos, resultado, por, { avisar = true } = {}) {
  // recusa: vale o primeiro voto com motivo pronto (o texto e o tipo saem do mesmo voto)
  const doMotivo = votos.find((v) => v.voto === resultado && v.motivo_tipo) || votos.find((v) => v.voto === resultado && v.motivo), motivo = doMotivo?.motivo || null, motivoTipo = resultado === 'rejeitado' ? doMotivo?.motivo_tipo || null : null;
  let memeId = null, original = null, tweetId = null, ganho = null;
  if (envio.versao_de) original = (await cli.query('SELECT id, titulo, status, tipo FROM memes WHERE id = $1 FOR UPDATE', [envio.versao_de])).rows[0] || null;
  if (resultado === 'aprovado' && envio.versao_de) {
    // versão de um meme que já existe: entra como mais uma imagem dele, no fim da fila
    if (!original || original.status === 'removido' || original.tipo !== 'foto') throw new ErroNegocio(409, 'o meme original não está mais no acervo');
    const { rows: [{ n, prox }] } = await cli.query('SELECT count(*)::int AS n, COALESCE(max(ordem), -1) + 1 AS prox FROM midias WHERE meme_id = $1', [original.id]);
    if (n >= MAX_MIDIAS) throw new ErroNegocio(409, `esse meme já tem ${MAX_MIDIAS} imagens`);
    await cli.query(
      `INSERT INTO midias (meme_id, tipo, caminho, nome, credito_por, credito_url, largura, altura, ordem) VALUES ($1,'imagem',$2,$3,$4,$5,$6,$7,$8)`,
      [original.id, envio.imagem, envio.titulo, envio.credito_por, envio.credito_url, envio.imagem_largura, envio.imagem_altura, prox]);
    memeId = original.id;
  } else if (resultado === 'aprovado' && envio.tipo === 'tweet') {
    // tweet: vai para o nãotwitter. A pessoa ou um meme ligado pode ter saído do site enquanto esperava: entra sem essa ligação
    const d = { ...envio.tweet }, faltou = await conferirLigacoes(cli, d);
    if (faltou.personalidade_id) d.personalidade_id = null;
    if (faltou.memes) d.memes = (await cli.query("SELECT id FROM memes WHERE id = ANY($1) AND status = 'publicado'", [d.memes])).rows.map((m) => m.id);
    if (faltou.categorias) d.categorias = (await cli.query('SELECT nome FROM categorias WHERE nome = ANY($1)', [d.categorias])).rows.map((c) => c.nome);
    if (d.post_id && (await cli.query('SELECT 1 FROM tweets WHERE post_id = $1', [d.post_id])).rowCount) throw new ErroNegocio(409, 'esse tweet já está no museu: marque como duplicado');
    tweetId = await criarTweet(cli, d, envio.usuario_id);
  } else if (resultado === 'aprovado') {
    if (!envio.ano || !envio.categoria) throw new ErroNegocio(409, 'envio sem ano ou categoria: peça ajuste ao autor');
    memeId = await slugLivre(cli, envio.titulo);
    const dataTxt0 = envio.data ? (envio.data instanceof Date ? envio.data.toISOString().slice(0, 10) : String(envio.data).slice(0, 10)) : null;
    if (envio.tipo === 'imagem') {
      // meme por imagem: vira foto, com a imagem otimizada e a fonte (crédito) do envio
      await cli.query(
        `INSERT INTO memes (id, titulo, ano, data, categoria, tipo, descricao, autor, cuidado_tipo, status)
         VALUES ($1,$2,$3,$4,$5,'foto',$6,$7,$8,'publicado')`,
        [memeId, envio.titulo, envio.ano, dataTxt0, envio.categoria, envio.descricao, fonteComoAutor(envio.credito_por), envio.cuidado_tipo || null]);
      await cli.query(
        `INSERT INTO midias (meme_id, tipo, caminho, origem_url, credito_por, credito_url, largura, altura, ordem) VALUES ($1,'imagem',$2,$3,$4,$5,$6,$7,0)`,
        [memeId, envio.imagem, /^https?:\/\//.test(envio.url || '') ? envio.url : null, envio.credito_por, envio.credito_url, envio.imagem_largura, envio.imagem_altura]);
      for (const [i, x] of (envio.versoes || []).entries()) await cli.query(
        `INSERT INTO midias (meme_id, tipo, caminho, nome, credito_por, largura, altura, ordem) VALUES ($1,'imagem',$2,$3,$4,$5,$6,$7)`,
        [memeId, x.imagem, x.nome, x.credito_por, x.largura, x.altura, i + 1]);
      if (Array.isArray(envio.categorias) && envio.categorias.length) await gravarCategorias(cli, memeId, envio.categorias);
    }
    // vídeo do YouTube (com o minuto escolhido ou o do link …?t=1m30s) ou post de rede (X, Instagram, TikTok) tocado no player da época
    const yt = envio.tipo === 'imagem' ? null : youtubeId(envio.url), rede = yt || envio.tipo === 'imagem' ? null : videoDeRede(envio.url);
    const dataTxt = envio.data ? (envio.data instanceof Date ? envio.data.toISOString().slice(0, 10) : String(envio.data).slice(0, 10)) : null;
    if (envio.tipo !== 'imagem') await cli.query(
      `INSERT INTO memes (id, titulo, ano, data, categoria, tipo, descricao, autor, youtube_id, inicio, vertical, video_url, video_corte, cuidado_tipo, fim, status)
       VALUES ($1,$2,$3,$4,$5,'video',$6,$7,$8,$9,$10,$11,$12,$13,$14,'publicado')`,
      [memeId, envio.titulo, envio.ano, dataTxt, envio.categoria, envio.descricao, perfilDoLink(envio.url) || (rede && rede.rede === 'instagram' ? arrobaDigitada(envio.credito_por) : null), yt,
        yt ? (envio.inicio || inicioDoLinkYoutube(envio.url)) : null, envio.vertical ?? null, rede && rede.rede !== 'facebook' ? rede.url : null, rede && rede.rede === 'x' ? envio.video_corte || null : null, envio.cuidado_tipo || null, yt ? envio.fim || null : null]);
    // vídeo do X com a miniatura que a pessoa mandou (o X não entrega mais a dele): vira a imagem do cartão
    if (envio.tipo !== 'imagem' && envio.imagem && rede && rede.rede === 'x') await cli.query(
      `INSERT INTO midias (meme_id, tipo, caminho, largura, altura, ordem) VALUES ($1,'imagem',$2,$3,$4,0)`, [memeId, envio.imagem, envio.imagem_largura, envio.imagem_altura]);
    if (envio.tipo !== 'imagem' && Array.isArray(envio.categorias) && envio.categorias.length) await gravarCategorias(cli, memeId, envio.categorias);
  }
  // versão de outro meme (funk, remix…): o meme novo já nasce ligado ao original; se o original saiu do acervo, entra sem ligação
  if (memeId && envio.ligado_a) {
    let orig = null; try { orig = await originalDe(cli, envio.ligado_a); } catch (e) { if (!(e instanceof Erro422)) throw e; }
    if (orig) await cli.query("UPDATE memes SET versao_de = $2, versao_tipo = $3 WHERE id = $1", [memeId, orig, envio.versao_tipo || 'outra']);
  }
  // de quem é o meme: entra nas páginas escolhidas; programa que ainda não existia ganha a página agora
  if (memeId && !envio.versao_de) {
    const donos = [...(envio.personalidades || [])];
    if (envio.programa_novo) donos.push((await criarPersonalidade(cli, { nome: envio.programa_novo, tipo: 'programa' })).id);
    if (donos.length) await cli.query('INSERT INTO personalidade_memes (personalidade_id, meme_id) SELECT id, $2 FROM personalidades WHERE id = ANY($1) ON CONFLICT DO NOTHING', [donos, memeId]);
  }
  const dup = await alvoDaDecisao(cli, resultado === 'duplicado' ? votos : []);
  await cli.query(
    'UPDATE envios SET status = $2, motivo = $3, meme_id = $4, tweet_id = $5, dup_meme = $6, dup_tweet = $7, dup_envio = $8, motivo_tipo = $9, decidido_em = now() WHERE id = $1',
    [envio.id, resultado, motivo, memeId, tweetId, dup.dup_meme, dup.dup_tweet, dup.dup_envio, motivoTipo]);
  const tit = String(envio.titulo || '').slice(0, 80);
  // os avisos levam para "Meus envios", já no envio decidido (lá estão a situação, o motivo inteiro e o link do meme)
  const link = `/#envios/${envio.id}`, porque = motivo ? ': ' + String(motivo).slice(0, 90) : '.';
  if (!avisar) { /* admin que publicou na hora: já viu na tela */ }
  else if (resultado === 'aprovado') await notificar(cli, envio.usuario_id, 'envio_aprovado', tweetId ? `Seu ${tit.replace(/^Tweet/, 'tweet')} foi aprovado e já está no nãotwitter!` : original ? `Sua versão “${tit}” do meme “${String(original.titulo).slice(0, 60)}” foi aprovada!` : `Seu meme “${tit}” foi aprovado e já está no acervo!`, link);
  else if (resultado === 'ajuste') await notificar(cli, envio.usuario_id, 'envio_recusado', `Seu envio “${tit}” precisa de um ajuste${porque}`, link);
  else await notificar(cli, envio.usuario_id, 'envio_recusado', (await avisoDuplicado(cli, envio, dup)) || `Seu envio “${tit}” não foi aprovado${porque}`, link);

  // quem enviou só ganha se aprovado; quem votou com o resultado ganha também na recusa (senão valeria a pena aprovar tudo). Ajuste não fecha o envio de vez.
  if (resultado !== 'ajuste') {
    const regras = await carregarRegras(cli);
    const xpAlinhado = Number.isInteger(regras.xp_ganho.mod_alinhado) ? regras.xp_ganho.mod_alinhado : XP_ALINHADO_PADRAO;
    const premios = new Map(); // usuario_id -> { xp: [[valor, motivo]], moedas: [[valor, motivo]] }
    const dar = (id, tipo, valor, mot) => { const p = premios.get(id) || { xp: [], moedas: [] }; p[tipo].push([valor, mot]); premios.set(id, p); };
    if (resultado === 'aprovado') {
      const { rows: [quem] } = await cli.query('SELECT papel FROM usuarios WHERE id = $1', [envio.usuario_id]);
      const admin = quem?.papel === 'admin'; // admin: o mesmo do que ele põe direto
      ganho = envio.tipo === 'tweet' ? premioTweet(regras, admin) : { xp: admin ? xpMemeAdmin(regras) : regras.xp_ganho.envio_aprovado, moedas: regras.recompensa_moedas.envio_aprovado };
      dar(envio.usuario_id, 'xp', ganho.xp, 'envio_aprovado');
      dar(envio.usuario_id, 'moedas', ganho.moedas, 'envio_aprovado');
    }
    for (const v of votos.filter((x) => x.voto === resultado && x.moderador_id !== envio.usuario_id)) dar(v.moderador_id, 'xp', xpAlinhado, 'mod_alinhado');
    for (const id of [...premios.keys()].sort((a, b) => a - b)) { // ordem fixa: evita deadlock entre decisões simultâneas
      await travarUsuario(cli, id);
      const razao = criarRazao(cli, id), p = premios.get(id);
      for (const [valor, mot] of p.xp) await razao.xp(valor, mot, 'envio:' + envio.id);
      for (const [valor, mot] of p.moedas) await razao.moedas(valor, mot, 'envio:' + envio.id);
      await razao.aplicar();
    }
  }
  return { memeId, tweetId, motivo, por, ganho };
}

/** Imagem que acabou de subir: guarda a impressão dela e avisa se a mesma já foi recusada (corpo.recusado). */
async function comRecusa(pool, usuario, out) {
  if (out.status !== 201) return out;
  const impressao = await guardarImpressao(pool, out.corpo.caminho, out.buffer), recusado = impressao && await recusaDaImagem(pool, { impressao }, usuario.id);
  return recusado ? { ...out, corpo: { ...out.corpo, recusado } } : out;
}

/** Caminho de uma imagem mandada por POST /api/envios/imagem, ou null. */
const imagemEnviada = (v) => (typeof v === 'string' && /^midias\/envio-[a-f0-9]{12}\.webp$/.test(v) ? v : null);

const ladoOuNulo = (n) => (Number.isInteger(n) && n > 0 && n <= 20000 ? n : null);
/** As outras versões que vão junto com um meme de imagem novo: { lista } (null se não há) ou { erros } por campo. */
function versoesDoNovo(v, principal) {
  if (v == null || (Array.isArray(v) && !v.length)) return { lista: null };
  if (!Array.isArray(v) || v.length > MAX_VERSOES_NO_NOVO) return { erros: { versoes: `até ${MAX_VERSOES_NO_NOVO} versões` } };
  const erros = {}, lista = v.map((x, i) => {
    const nome = texto(x?.nome, 2, NOME_VERSAO_MAX), imagem = imagemEnviada(x?.imagem), por = x?.credito_por == null || x.credito_por === '' ? null : texto(x.credito_por, 1, 120);
    if (!nome) erros[`versoes.${i}.nome`] = `de 2 a ${NOME_VERSAO_MAX} caracteres`;
    else if (recusaCaixaAlta(nome)) erros[`versoes.${i}.nome`] = recusaCaixaAlta(nome);
    if (!imagem) erros[`versoes.${i}.imagem`] = 'envie a imagem de novo';
    if (x?.credito_por && !por) erros[`versoes.${i}.credito_por`] = 'até 120 caracteres';
    return { imagem, nome, credito_por: por, largura: ladoOuNulo(x?.largura), altura: ladoOuNulo(x?.altura) };
  });
  if (!Object.keys(erros).length && new Set([principal, ...lista.map((x) => x.imagem)]).size !== lista.length + 1) erros.versoes = 'a mesma imagem apareceu duas vezes';
  return Object.keys(erros).length ? { erros } : { lista };
}

/** Valida os campos de um envio (o do formulário ou o de um moderador editando). { erros } ou os valores prontos para gravar. */
function validarCampos(b, { versao = false } = {}) {
  const ehImagem = b.tipo === 'imagem';
  if (b.tipo != null && b.tipo !== 'video' && !ehImagem) return { erros: { tipo: 'imagem ou video' } };
  const min = versao ? 2 : 3, max = versao ? NOME_VERSAO_MAX : 200; // nome de versão é curto ("Uno", "Mano")
  const titulo = texto(b.titulo, min, max);
  const descricao = b.descricao == null || b.descricao === '' ? null : texto(b.descricao, 1, 2000);
  const erros = {};
  let url = null, yt = null, rede = null, imagem = null, credPor = null, credUrl = null;
  if (ehImagem) {
    // imagem já enviada por POST /api/envios/imagem (ou baixada do link): caminho midias/envio-*.webp
    imagem = imagemEnviada(b.imagem);
    if (!imagem) erros.imagem = 'envie a imagem (arquivo ou link) antes';
    if (b.origem_url != null && b.origem_url !== '') { url = urlValida(b.origem_url) && b.origem_url.trim(); if (!url) erros.origem_url = 'link http(s) válido'; }
    credPor = b.credito_por == null || b.credito_por === '' ? null : texto(b.credito_por, 1, 120);
    if (b.credito_por != null && b.credito_por !== '' && !credPor) erros.credito_por = 'até 120 caracteres';
    if (b.credito_url != null && b.credito_url !== '') { credUrl = urlValida(b.credito_url) && b.credito_url.trim(); if (!credUrl) erros.credito_url = 'link http(s) válido'; }
  } else {
    url = urlValida(b.url) && b.url.trim();
    // o vídeo precisa tocar no site: YouTube, ou post do X, Instagram ou TikTok
    yt = url ? youtubeId(url) : null; rede = url && !yt ? videoDeRede(url) : null;
    if (!url) erros.url = 'link http(s) válido, até 500 caracteres';
    else if (!yt && (!rede || rede.rede === 'facebook')) erros.url = 'link de vídeo do YouTube, TikTok, X (Twitter) ou Instagram';
  }
  // Instagram: o link quase nunca diz de quem é o post; o formulário manda o @ que o site achou ou que a pessoa escreveu
  if (rede && rede.rede === 'instagram' && b.credito_por != null && b.credito_por !== '') { credPor = arrobaDigitada(b.credito_por); if (!credPor) erros.credito_por = '@ do Instagram, como @fulano'; }
  // miniatura do vídeo do X: opcional; nas outras redes a capa vem sozinha e o campo é ignorado
  if (rede && rede.rede === 'x' && b.imagem != null && b.imagem !== '') { imagem = imagemEnviada(b.imagem); if (!imagem) erros.imagem = 'envie a miniatura de novo'; }
  if (!titulo) erros.titulo = `de ${min} a ${max} caracteres`;
  else if (recusaCaixaAlta(titulo)) erros.titulo = recusaCaixaAlta(titulo);
  if (!Number.isInteger(b.ano) || b.ano < 1990 || b.ano > new Date().getFullYear()) erros.ano = 'ano entre 1990 e o atual';
  // categorias: opcionais. A primeira é a principal; sem nenhuma, o meme fica em "Vídeos"
  let cats = [];
  if (b.categorias != null) {
    if (!Array.isArray(b.categorias) || b.categorias.length > 8 || b.categorias.some((c) => !texto(c, 1, 40))) erros.categorias = 'lista de até 8 categorias';
    else cats = [...new Set(b.categorias.map((c) => categoriaCanonica(c.trim())))];
  }
  if (b.categoria != null && b.categoria !== '') { const c = categoriaCanonica(texto(b.categoria, 1, 40)); if (!c) erros.categoria = 'até 40 caracteres'; else cats = [c, ...cats.filter((x) => x !== c)]; }
  const categoria = cats[0] || (ehImagem ? 'Imagens' : 'Vídeos'), extras = cats.slice(1);
  // data: AAAA-MM-DD do mesmo ano (dia e mês são opcionais; o ano vem do campo ano)
  let data = null;
  if (b.data != null && b.data !== '') {
    const m = typeof b.data === 'string' && /^(\d{4})-(\d{2})-(\d{2})$/.exec(b.data), d = m && new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    if (!m || !d || d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) erros.data = 'data AAAA-MM-DD válida';
    else if (+m[1] !== b.ano) erros.data = 'a data precisa ser do ano escolhido';
    else data = b.data;
  }
  // começar em: segundos ou "1:30"; só vale para YouTube
  let inicio = null;
  if (b.inicio != null && b.inicio !== '' && b.inicio !== 0) {
    const s = segundosDoTempo(typeof b.inicio === 'number' ? b.inicio : String(b.inicio));
    if (s === null || s < 1) erros.inicio = 'tempo como 90 ou 1:30';
    else if (url && !yt) erros.inicio = 'só para vídeo do YouTube';
    else inicio = s;
  }
  // terminar em: o player para ali; depois do começo (o escolhido ou o do link)
  let fim = null;
  if (b.fim != null && b.fim !== '' && b.fim !== 0) {
    const s = segundosDoTempo(typeof b.fim === 'number' ? b.fim : String(b.fim));
    if (s === null || s < 1) erros.fim = 'tempo como 90 ou 1:30';
    else if (url && !yt) erros.fim = 'só para vídeo do YouTube';
    else if (s <= (inicio || (yt && inicioDoLinkYoutube(url)) || 0)) erros.fim = 'precisa ser depois do começo';
    else fim = s;
  }
  if (!ehImagem && b.vertical != null && typeof b.vertical !== 'boolean') erros.vertical = 'true, false ou vazio (automático)';
  // recorte do vídeo do X (formato e posição escolhidos no formulário); em outra rede não existe
  let corte = null;
  if (rede && rede.rede === 'x' && b.video_corte != null) { try { corte = corteXOuNulo(b.video_corte); } catch (e) { erros.video_corte = e.message; } }
  const cuidado = b.cuidado_tipo == null || b.cuidado_tipo === '' ? null : b.cuidado_tipo;
  if (cuidado !== null && !TEMAS_CUIDADO.includes(cuidado)) erros.cuidado_tipo = 'tema do selo de cuidado';
  if (b.descricao != null && b.descricao !== '' && !descricao) erros.descricao = 'até 2000 caracteres';
  if (Object.keys(erros).length) return { erros };
  return { ehImagem, titulo, descricao, url, yt, rede, imagem, credPor, credUrl, categoria, extras, data, inicio, fim: ehImagem ? null : fim, vertical: ehImagem ? null : b.vertical ?? null, corte, cuidado };

}

export default function registrar(r) {
  // ---------- quem envia ----------
  r.post('/api/envios', async (ctx) => {
    const { req, res, pool, usuario } = ctx;
    if (limited('envio:' + usuario.id, 10)) return send(res, 429, { erro: 'Muitos envios seguidos. Aguarde um pouco.' });
    const b = await corpo(req, res); if (!b) return;
    const v = validarCampos(b);
    if (v.erros) return send(res, 422, { erro: 'campos inválidos', campos: v.erros });
    const { ehImagem, titulo, descricao, url, yt, rede, imagem, credPor, credUrl, categoria, extras, data, inicio, cuidado } = v;
    const outras = ehImagem ? versoesDoNovo(b.versoes, imagem) : { lista: null };
    if (outras.erros) return send(res, 422, { erro: 'campos inválidos', campos: outras.erros });
    // resposta da pessoa à conferência do formulário ("é outro meme" + nota opcional); a porcentagem é refeita aqui
    const cf = b.conferencia == null ? {} : b.conferencia;
    const resposta = cf.resposta == null || cf.resposta === '' ? null : cf.resposta;
    const nota = cf.nota == null || cf.nota === '' ? null : texto(cf.nota, 1, 200);
    if (typeof cf !== 'object' || Array.isArray(cf) || (resposta !== null && !RESPOSTAS_CONFERENCIA.includes(resposta)) || (cf.nota != null && cf.nota !== '' && !nota)) {
      return send(res, 422, { erro: 'campos inválidos', campos: { conferencia: 'resposta "outro_meme" e nota de até 200 caracteres' } });
    }

    const donos = await lerIds(pool, b.personalidades), novo = programaNovo(b.programa_novo);
    if (donos.erro || novo.erro) return send(res, 422, { erro: 'campos inválidos', campos: { ...(donos.erro ? { personalidades: donos.erro } : {}), ...(novo.erro ? { programa_novo: novo.erro } : {}) } });

    // "é versão de um meme que já está no site": { versao_de: id, versao_tipo }
    let ligadoA = null, versaoTipo = null;
    try { ligadoA = memeOuNulo(b.versao_de ?? null); versaoTipo = tipoVersaoOuNulo(b.versao_tipo ?? null); if (ligadoA) { ligadoA = await originalDe(pool, ligadoA); versaoTipo = versaoTipo || 'outra'; } else versaoTipo = null; }
    catch (e) { if (e instanceof Erro422) return send(res, 422, { erro: 'campos inválidos', campos: { versao_de: e.message } }); throw e; }

    const norm = url ? normalizarUrl(url) : '/' + imagem;
    const { rows: [abertos] } = await pool.query("SELECT count(*)::int AS n FROM envios WHERE usuario_id = $1 AND status = 'aberto' AND versao_de IS NULL", [usuario.id]);
    // admin não passa pela fila: o meme entra no site na hora (o papel é lido do banco, não do que veio no pedido)
    const admin = (await pool.query("SELECT 1 FROM usuarios WHERE id = $1 AND papel = 'admin'", [usuario.id])).rowCount > 0;
    if (!admin && abertos.n >= MAX_ABERTOS) return send(res, 429, { erro: `Você já tem ${MAX_ABERTOS} envios aguardando moderação.` });
    const { rows: [jaEnvio] } = await pool.query("SELECT id, status FROM envios WHERE url_normalizada = $1 AND status IN ('aberto','aprovado') LIMIT 1", [norm]);
    if (jaEnvio) return send(res, 409, { erro: 'esse link já foi enviado', duplicado_de: { envio: jaEnvio.id, status: jaEnvio.status } });
    if (rede) {
      const { rows: [jaMeme] } = await pool.query("SELECT id, titulo FROM memes WHERE video_url = $1 AND status <> 'removido' LIMIT 1", [rede.url]);
      if (jaMeme) return send(res, 409, { erro: 'esse vídeo já está no acervo', duplicado_de: { meme: jaMeme.id, titulo: jaMeme.titulo } });
    }
    // yt: o id do YouTube, lido na validação
    if (yt) {
      const { rows: [jaMeme] } = await pool.query("SELECT id, titulo FROM memes WHERE youtube_id = $1 AND status <> 'removido' LIMIT 1", [yt]);
      if (jaMeme) return send(res, 409, { erro: 'esse vídeo já está no acervo', duplicado_de: { meme: jaMeme.id, titulo: jaMeme.titulo } });
    }
    // o mesmo link ou a mesma imagem já foi recusado: motivo definitivo não entra de novo; os outros passam, e a moderação vê (admin só é avisado na tela)
    const recusado = ehImagem ? await recusaDaImagem(pool, { caminho: imagem }, usuario.id) : await recusaDoLink(pool, url, usuario.id);
    if (recusado && recusado.trava && !admin) return send(res, 409, { erro: `esse meme já foi enviado e não entrou: ${recusado.motivo}`, recusado });
    const conf = await conferirEnvio(pool, { titulo, ano: b.ano, categoria, categorias: extras, descricao, url, inicio });
    const conferencia = conf.semelhantes.length || resposta || recusado ? {
      resposta: resposta || (conf.maior_pct >= FAIXAS.parecido ? 'sem_resposta' : null), nota, maior_pct: conf.maior_pct, na_fila: conf.na_fila,
      viu: conf.semelhantes.map(({ id, titulo: t, ano, pct, nivel }) => ({ id, titulo: t, ano, pct, nivel })), em: new Date().toISOString(),
      ...(recusado ? { recusado: { motivo: recusado.motivo, em: recusado.em, parecida: recusado.parecida } } : {})
    } : null;
    const gravar = async (db) => (await db.query(
        `INSERT INTO envios (usuario_id, titulo, ano, categoria, url, url_normalizada, descricao, data, inicio, vertical, categorias, cuidado_tipo, tipo, imagem, imagem_largura, imagem_altura, credito_por, credito_url, conferencia, video_corte, personalidades, programa_novo, ligado_a, versao_tipo, fim, versoes)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26)
         RETURNING id, titulo, ano, categoria, url, status, criado_em, to_char(data, 'YYYY-MM-DD') AS data, inicio, fim, vertical, video_corte, categorias, cuidado_tipo, tipo, imagem, credito_por, credito_url, personalidades, programa_novo, versoes`,
        [usuario.id, titulo, b.ano, categoria, url || '/' + imagem, norm, descricao, data, ehImagem ? null : inicio, ehImagem ? null : b.vertical ?? null, extras, cuidado,
          ehImagem ? 'imagem' : 'video', imagem, imagem && Number.isInteger(b.imagem_largura) ? b.imagem_largura : null, imagem && Number.isInteger(b.imagem_altura) ? b.imagem_altura : null, credPor, credUrl,
          conferencia, v.corte, donos.lista, novo.nome, ligadoA, versaoTipo, v.fim, outras.lista && JSON.stringify(outras.lista)])).rows[0];
    try {
      if (!admin) return send(res, 201, { ok: true, envio: await gravar(pool), conferencia });
      const { e, fim } = await transacao(pool, async (cli) => {
        const novoEnvio = await gravar(cli), { rows: [linha] } = await cli.query('SELECT * FROM envios WHERE id = $1 FOR UPDATE', [novoEnvio.id]);
        const f = await fechar(cli, ctx, linha, [], 'aprovado', 'admin', { avisar: false });
        await auditar({ ...ctx, pool: cli }, 'envio.publicar', 'envios:' + linha.id, { meme: f.memeId });
        return { e: { ...novoEnvio, status: 'aprovado' }, fim: f };
      });
      esquecerPersonalidades(pool);
      await completarVideoX(pool, fim.memeId); await completarAutor(pool, fim.memeId);
      return send(res, 201, { ok: true, envio: e, conferencia, publicado: { meme_id: fim.memeId, ...fim.ganho } });
    } catch (e) {
      if (e instanceof ErroNegocio) return send(res, e.status, { erro: e.message });
      if (e.code === '23503') return send(res, 422, { erro: 'campos inválidos', campos: { categorias: 'categoria inexistente' } });
      throw e;
    }
  }, { patente: 'banda_larga' });

  // versões de um meme de imagem que já está no site: { meme_id, versoes: [{ imagem, nome, largura?, altura? }], credito_por?, credito_url? }
  // Cada versão vira um envio na fila; ano, categorias e selo de cuidado vêm do original.
  r.post('/api/envios/versoes', async (ctx) => {
    const { req, res, pool, usuario } = ctx;
    if (limited('envio:' + usuario.id, 10)) return send(res, 429, { erro: 'Muitos envios seguidos. Aguarde um pouco.' });
    const b = await corpo(req, res); if (!b) return;
    if (typeof b.meme_id !== 'string' || !ID_MEME.test(b.meme_id)) return send(res, 422, { erro: 'campos inválidos', campos: { meme_id: 'id do meme original' } });
    if (!Array.isArray(b.versoes) || !b.versoes.length || b.versoes.length > MAX_VERSOES_POR_ENVIO) return send(res, 422, { erro: 'campos inválidos', campos: { versoes: `de 1 a ${MAX_VERSOES_POR_ENVIO} imagens` } });
    const lidas = [];
    for (const [i, x] of b.versoes.entries()) {
      const v = validarCampos({ tipo: 'imagem', titulo: x?.nome, imagem: x?.imagem, ano: 2000, credito_por: b.credito_por, credito_url: b.credito_url }, { versao: true });
      if (v.erros) return send(res, 422, { erro: 'campos inválidos', campos: { ...(v.erros.titulo ? { [`versoes.${i}.nome`]: v.erros.titulo } : {}), ...(v.erros.imagem ? { [`versoes.${i}.imagem`]: v.erros.imagem } : {}), ...(v.erros.credito_por ? { credito_por: v.erros.credito_por } : {}), ...(v.erros.credito_url ? { credito_url: v.erros.credito_url } : {}) } });
      lidas.push({ ...v, largura: ladoOuNulo(x.largura), altura: ladoOuNulo(x.altura) });
    }
    if (new Set(lidas.map((v) => v.imagem)).size !== lidas.length) return send(res, 422, { erro: 'campos inválidos', campos: { versoes: 'a mesma imagem apareceu duas vezes' } });
    try {
      let publicado = null;
      const itens = await transacao(pool, async (cli) => {
        const { rows: [eu] } = await cli.query('SELECT papel FROM usuarios WHERE id = $1 FOR UPDATE', [usuario.id]); // conta os abertos sem corrida
        const admin = eu?.papel === 'admin'; // admin não passa pela fila
        const { rows: [m] } = await cli.query("SELECT id, titulo, ano, categoria, tipo, cuidado_tipo FROM memes WHERE id = $1 AND status = 'publicado'", [b.meme_id]);
        if (!m) throw new ErroNegocio(404, 'meme não encontrado');
        if (m.tipo !== 'foto') throw new ErroNegocio(409, 'só meme de imagem tem versões');
        const { rows: [c] } = await cli.query(
          `SELECT (SELECT count(*)::int FROM envios WHERE usuario_id = $1 AND status = 'aberto' AND versao_de IS NOT NULL) AS minhas,
                  (SELECT count(*)::int FROM midias WHERE meme_id = $2) + (SELECT count(*)::int FROM envios WHERE versao_de = $2 AND status = 'aberto') AS total`, [usuario.id, m.id]);
        if (!admin && c.minhas + lidas.length > MAX_VERSOES_ABERTAS) throw new ErroNegocio(429, `Você pode ter até ${MAX_VERSOES_ABERTAS} versões aguardando moderação (tem ${c.minhas}).`);
        if (c.total + lidas.length > MAX_MIDIAS) throw new ErroNegocio(409, `esse meme chegou ao limite de ${MAX_MIDIAS} imagens`);
        const out = [];
        for (const v of lidas) {
          const { rowCount: usada } = await cli.query("SELECT 1 FROM envios WHERE imagem = $1 AND status IN ('aberto','aprovado')", [v.imagem]);
          if (usada) throw new ErroNegocio(409, 'essa imagem já foi enviada');
          const { rows: [e] } = await cli.query(
            `INSERT INTO envios (usuario_id, titulo, ano, categoria, url, url_normalizada, categorias, cuidado_tipo, tipo, imagem, imagem_largura, imagem_altura, credito_por, credito_url, versao_de)
             VALUES ($1,$2,$3,$4,$5,$5,'{}',$6,'imagem',$7,$8,$9,$10,$11,$12) RETURNING id, titulo, status, imagem, versao_de`,
            [usuario.id, v.titulo, m.ano, m.categoria, '/' + v.imagem, m.cuidado_tipo, v.imagem, v.largura, v.altura, v.credPor, v.credUrl, m.id]);
          if (admin) {
            const { rows: [linha] } = await cli.query('SELECT * FROM envios WHERE id = $1', [e.id]), fim = await fechar(cli, ctx, linha, [], 'aprovado', 'admin', { avisar: false });
            await auditar({ ...ctx, pool: cli }, 'envio.publicar', 'envios:' + e.id, { meme: fim.memeId });
            e.status = 'aprovado'; publicado = { meme_id: fim.memeId, xp: (publicado?.xp || 0) + fim.ganho.xp, moedas: (publicado?.moedas || 0) + fim.ganho.moedas };
          }
          out.push(e);
        }
        return out;
      });
      return send(res, 201, { ok: true, envios: itens, ...(publicado ? { publicado } : {}) });
    } catch (e) {
      if (e instanceof ErroNegocio) return send(res, e.status, { erro: e.message });
      throw e;
    }
  }, { patente: 'banda_larga' });

  // conferência ao preencher o formulário: os 3 memes publicados mais parecidos com o que está sendo enviado
  r.post('/api/envios/conferir', async ({ req, res, pool, usuario }) => {
    if (limited('envconf:' + usuario.id, 60)) return send(res, 429, { erro: 'Muitas conferências seguidas. Aguarde um pouco.' });
    const b = await corpo(req, res); if (!b) return;
    const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
    const titulo = str(b.titulo, 200), url = urlValida(str(b.url, 500)) ? str(b.url, 500) : null;
    if (titulo.length < 3 && !url) return send(res, 422, { erro: 'informe o título (3+ letras) ou o link' });
    const ano = Number.isInteger(b.ano) ? b.ano : null;
    const categorias = Array.isArray(b.categorias) ? b.categorias.filter((c) => typeof c === 'string').slice(0, 8).map((c) => c.slice(0, 40)) : [];
    const inicio = segundosDoTempo(typeof b.inicio === 'number' ? b.inicio : String(b.inicio || '')) || 0;
    const recusado = url ? await recusaDoLink(pool, url, usuario.id) : null;
    const out = await conferirEnvio(pool, { titulo, url, ano, categorias, descricao: str(b.descricao, 2000), inicio });
    return send(res, 200, recusado ? { ...out, recusado } : out);
  }, { patente: 'banda_larga' });

  // imagem do envio: o arquivo (já convertido pelo navegador para webp, jpeg ou png) ou o link dela; o servidor otimiza e guarda
  r.post('/api/envios/imagem', async ({ req, res, pool, usuario }) => {
    if (limited('envimg:' + usuario.id, 60)) return send(res, 429, { erro: 'Muitas imagens seguidas. Aguarde um pouco.' });
    const tipo = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(tipo)) return send(res, 415, { erro: 'envie a imagem como jpeg, png ou webp' });
    if (Number(req.headers['content-length'] || 0) > MAX_UPLOAD) return send(res, 413, { erro: 'imagem maior que 10 MB' }, { Connection: 'close' });
    let buf;
    try { buf = await readBodyBuffer(req, MAX_UPLOAD); } catch (e) { return send(res, e.message === 'too-large' ? 413 : 400, { erro: e.message === 'too-large' ? 'imagem maior que 10 MB' : 'não consegui ler o arquivo' }); }
    const out = await comRecusa(pool, usuario, await guardarImagem(buf, { perfil: 'meme', prefixo: 'envio' }));
    return send(res, out.status, out.corpo);
  }, { patente: 'banda_larga' });
  r.post('/api/envios/imagem-link', async ({ req, res, pool, usuario }) => {
    if (limited('envimg:' + usuario.id, 60)) return send(res, 429, { erro: 'Muitas imagens seguidas. Aguarde um pouco.' });
    const b = await corpo(req, res); if (!b) return;
    if (typeof b.url !== 'string' || b.url.length > 1000) return send(res, 422, { erro: 'campos inválidos', campos: { url: 'link da imagem' } });
    const out = await comRecusa(pool, usuario, await guardarImagemDoLink(b.url, { perfil: 'meme', prefixo: 'envio' }));
    return send(res, out.status, out.status === 422 ? { erro: out.corpo.erro, campos: { url: out.corpo.erro } } : out.corpo);
  }, { patente: 'banda_larga' });

  r.get('/api/envios/meus', async ({ res, pool, usuario }) => {
    const { rows } = await pool.query(
      `SELECT id, titulo, ano, categoria, url, status, motivo, meme_id, tweet_id::int AS tweet_id, criado_em, decidido_em, tipo, imagem, editado_em, versao_de, coalesce(jsonb_array_length(versoes), 0) AS versoes, CASE WHEN status = 'duplicado' THEN ${duplicadoSql('envios')} END AS duplicado_de,
              (SELECT m.titulo FROM memes m WHERE m.id = coalesce(envios.versao_de, envios.ligado_a)) AS versao_titulo
         FROM envios WHERE usuario_id = $1 ORDER BY id DESC LIMIT 100`, [usuario.id]);
    // quantos em cada situação (todos, mesmo os que passam dos 100 da lista)
    const { rows: cont } = await pool.query('SELECT status, count(*)::int AS n FROM envios WHERE usuario_id = $1 GROUP BY status', [usuario.id]);
    const totais = { aberto: 0, aprovado: 0, rejeitado: 0, ajuste: 0, duplicado: 0 };
    for (const c of cont) totais[c.status] = c.n;
    return send(res, 200, { itens: rows, totais });
  }, { autenticada: true });

  // ---------- moderação ----------
  // fila: só envios abertos de outras pessoas; mostra o meu voto, QUANTOS votos há e as mensagens de recusa que a equipe escreveu
  // (o voto continua cego: aprovações, pedidos de ajuste e recusas sem mensagem não aparecem)
  const RECUSAS = `(SELECT coalesce(json_agg(json_build_object('quem', mu.apelido, 'voto', v.voto, 'motivo', v.motivo, 'duplicado_de', ${alvoDoVotoSql('v')}, 'em', v.criado_em) ORDER BY v.criado_em), '[]'::json)
                 FROM votos_moderacao v JOIN usuarios mu ON mu.id = v.moderador_id WHERE v.envio_id = e.id AND v.voto IN ('rejeitado','duplicado') AND (v.motivo IS NOT NULL OR v.dup_meme IS NOT NULL OR v.dup_tweet IS NOT NULL OR v.dup_envio IS NOT NULL))`
  r.get('/api/mod/fila', async ({ res, pool, usuario, mod }) => {
    const { rows } = await pool.query(
      `SELECT e.id, e.titulo, e.ano, e.categoria, e.url, e.descricao, e.criado_em, u.apelido AS autor,
              to_char(e.data, 'YYYY-MM-DD') AS data, e.inicio, e.fim, e.vertical, e.video_corte, e.categorias, e.cuidado_tipo, e.tipo, e.imagem, e.credito_por, e.credito_url,
              e.editado_em, (SELECT ed.apelido FROM usuarios ed WHERE ed.id = e.editado_por) AS editado_por, e.conferencia, e.personalidades, e.programa_novo, e.tweet, e.versoes,
              (SELECT json_build_object('id', m.id, 'titulo', m.titulo, 'imagens', (SELECT count(*) FROM midias d WHERE d.meme_id = m.id AND d.tipo = 'imagem'),
                  'imagem', (SELECT d.caminho FROM midias d WHERE d.meme_id = m.id AND d.tipo = 'imagem' ORDER BY d.ordem, d.id LIMIT 1)) FROM memes m WHERE m.id = e.versao_de) AS versao_de,
              (SELECT json_build_object('id', m.id, 'titulo', m.titulo, 'tipo', e.versao_tipo, 'youtube_id', m.youtube_id,
                  'imagem', (SELECT d.caminho FROM midias d WHERE d.meme_id = m.id AND d.tipo = 'imagem' ORDER BY d.ordem, d.id LIMIT 1)) FROM memes m WHERE m.id = e.ligado_a) AS ligado_a,
              (SELECT v.voto FROM votos_moderacao v WHERE v.envio_id = e.id AND v.moderador_id = $1) AS meu_voto,
              (SELECT count(*)::int FROM votos_moderacao v WHERE v.envio_id = e.id) AS votos, ${RECUSAS} AS recusas
         FROM envios e JOIN usuarios u ON u.id = e.usuario_id
        WHERE e.status = 'aberto' AND e.usuario_id <> $1 AND ${abaixoDoTeto('u', 2)} ORDER BY e.criado_em, e.id LIMIT 200`, [usuario.id, mod.teto]);
    // semelhantes: os 4 memes do acervo ou envios da fila mais parecidos, com a porcentagem (duplicado × parecido × outro meme)
    if (rows.length) {
      const [acervo, fila] = await Promise.all([candidatosDoAcervo(pool), candidatosDaFila(pool)]);
      const todos = acervo.concat(fila);
      for (const e of rows) e.semelhantes = e.versao_de || e.tipo === 'tweet' ? [] : maisParecidos(e, todos); // versão: compara-se com o original, não com o acervo
    }
    return send(res, 200, { itens: rows });
  }, { moderacao: true });

  // últimos envios recusados, com a mensagem de cada pessoa que moderou: quem modera lê (por patente, só os de quem tem patente menor)
  r.get('/api/mod/recusados', async ({ res, pool, mod }) => {
    const { rows } = await pool.query(
      `SELECT e.id, e.titulo, e.ano, e.status, e.decidido_em, u.apelido AS autor, ${RECUSAS} AS recusas
         FROM envios e JOIN usuarios u ON u.id = e.usuario_id
        WHERE e.status IN ('rejeitado','duplicado') AND ${abaixoDoTeto('u', 1)} ORDER BY e.decidido_em DESC NULLS LAST, e.id DESC LIMIT 30`, [mod.teto]);
    return send(res, 200, { itens: rows });
  }, { moderacao: true });

  // "duplicado de qual?": memes do site (ou tweets, se o envio é um tweet) e envios da fila que chegaram antes. ?busca= título, @ ou link do meme
  r.get(/^\/api\/mod\/fila\/(\d{1,18})\/duplicados$/, async ({ res, pool, params, url, mod }) => {
    const { rows: [e] } = await pool.query("SELECT id, usuario_id, tipo FROM envios WHERE id = $1 AND status = 'aberto'", [params[0]]);
    if (!e) return send(res, 404, { erro: 'esse envio não está mais na fila' });
    try { await conferirAutor(pool, mod, e.usuario_id); } catch (x) { if (x instanceof ErroNegocio) return send(res, x.status, { erro: x.message }); throw x; }
    const bruto = (url.searchParams.get('busca') || '').slice(0, 300), tw = e.tipo === 'tweet', link = /\/(meme|tweet)\/([a-z0-9-]{1,80})(?:[?#/]|$)/.exec(bruto), ps = link ? [] : palavrasDaBusca(bruto);
    if (!link && !ps.length) return send(res, 200, { itens: [] });
    // pelo título (tweet: @, nome e texto), aceitando erro de digitação; ou o link do meme
    const busca = ps.join(' '), nada = { rows: [] };
    const ids = link ? [link[2]] : (await idsDaBusca(pool, busca, tw ? "SELECT id::text AS id, usuario || ' ' || nome AS principal, texto AS resto FROM tweets WHERE status = 'publicado'" : "SELECT id, titulo AS principal FROM memes WHERE status = 'publicado'")).slice(0, 200);
    const site = tw
      ? link && !/^\d{1,15}$/.test(link[2]) ? nada : await pool.query(`SELECT 'tweet' AS tipo, t.id::text AS id, 'Tweet de @' || t.usuario || ': ' || left(t.texto, 90) AS titulo, extract(year FROM t.data)::int AS ano, t.foto AS imagem, NULL AS youtube_id
          FROM tweets t WHERE t.status = 'publicado' AND t.id::text = ANY($1) ORDER BY t.data DESC LIMIT 12`, [ids])
      : await pool.query(`SELECT 'meme' AS tipo, m.id, m.titulo, m.ano, m.youtube_id, (SELECT d.caminho FROM midias d WHERE d.meme_id = m.id AND d.tipo = 'imagem' ORDER BY d.ordem, d.id LIMIT 1) AS imagem
          FROM memes m WHERE m.status = 'publicado' AND m.id = ANY($1) ORDER BY m.ano, m.titulo LIMIT 12`, [ids]);
    const naFila = link ? [] : await idsDaBusca(pool, busca, "SELECT id::text AS id, titulo AS principal FROM envios WHERE status = 'aberto' AND versao_de IS NULL AND id < $1 AND (tipo = 'tweet') = $2", [e.id, tw]);
    const fila = !naFila.length || naFila.parecido && site.rows.length && !ids.parecido ? nada : await pool.query(`SELECT 'envio' AS tipo, f.id::text AS id, f.titulo, f.ano, f.imagem, f.url FROM envios f WHERE f.id::text = ANY($1) ORDER BY f.id LIMIT 8`, [naFila]);
    return send(res, 200, { itens: [...fila.rows.map(({ url: u, ...f }) => ({ ...f, youtube_id: tw ? null : youtubeId(u) || null })), ...site.rows] });
  }, { moderacao: true });

  // voto: { voto: aprovado | rejeitado | ajuste | duplicado, motivo?: texto até 300, motivo_tipo?: id de lib/recusas.js (só na recusa), duplicado_de?: { tipo: meme | tweet | envio, id } }. Pode trocar o voto enquanto o envio estiver aberto.
  r.post(/^\/api\/mod\/fila\/(\d{1,18})\/voto$/, async (ctx) => {
    const { req, res, pool, params, usuario } = ctx;
    if (limited('modvoto:' + usuario.id, 120)) return send(res, 429, { erro: 'Muitas ações. Aguarde um pouco.' });
    const b = await corpo(req, res); if (!b) return;
    if (!VOTOS.includes(b.voto)) return send(res, 400, { erro: 'voto inválido', validos: VOTOS });
    const escrito = b.motivo == null || b.motivo === '' ? null : texto(b.motivo, 1, 300);
    if (b.motivo != null && b.motivo !== '' && !escrito) return send(res, 422, { erro: 'motivo de 1 a 300 caracteres' });
    const recusa = motivoDaRecusa(b.voto === 'rejeitado' ? b.motivo_tipo : null, escrito);
    if (recusa.erro) return send(res, 422, { erro: recusa.erro });
    const motivo = recusa.motivo, motivo_tipo = recusa.tipo;
    let memeAprovado = null;
    try {
      const out = await transacao(pool, async (cli) => {
        const { rows: [e] } = await cli.query('SELECT * FROM envios WHERE id = $1 FOR UPDATE', [params[0]]);
        if (!e) throw new ErroNegocio(404, 'envio não encontrado');
        if (e.status !== 'aberto') throw new ErroNegocio(409, 'esse envio já foi decidido');
        if (Number(e.usuario_id) === Number(usuario.id)) throw new ErroNegocio(403, 'você não vota no próprio envio');
        await conferirAutor(cli, ctx.mod, e.usuario_id); // patente maior modera patente menor
        const alvo = await lerAlvo(cli, e, b.voto === 'duplicado' ? b.duplicado_de : null);
        const antes = (await cli.query('SELECT moderador_id, voto, motivo, motivo_tipo, dup_meme, dup_tweet, dup_envio FROM votos_moderacao WHERE envio_id = $1 AND moderador_id <> $2 ORDER BY criado_em', [e.id, usuario.id])).rows;
        await cli.query(
          `INSERT INTO votos_moderacao (envio_id, moderador_id, voto, motivo, dup_meme, dup_tweet, dup_envio, motivo_tipo) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
           ON CONFLICT (envio_id, moderador_id) DO UPDATE SET voto = EXCLUDED.voto, motivo = EXCLUDED.motivo, motivo_tipo = EXCLUDED.motivo_tipo, dup_meme = EXCLUDED.dup_meme, dup_tweet = EXCLUDED.dup_tweet, dup_envio = EXCLUDED.dup_envio, criado_em = now()`,
          [e.id, usuario.id, b.voto, motivo, alvo.dup_meme, alvo.dup_tweet, alvo.dup_envio, motivo_tipo]);
        const votos = [...antes.map((v) => ({ ...v, moderador_id: Number(v.moderador_id) })), { moderador_id: Number(usuario.id), voto: b.voto, motivo, motivo_tipo, ...alvo }];
        // desempate (voto de minerva): só vale o voto de um admin ou de quem é Dono de comunidade ou mais, dado DEPOIS de já haver 2+ votos sem consenso
        const dividido = antes.length >= 2 && !decidir(antes).resultado;
        const d = decidir(votos, { desempate: dividido && ctx.mod.desempata ? b.voto : null });
        await auditar({ ...ctx, pool: cli }, 'envio.votar', 'envios:' + e.id, { voto: b.voto }); // no mesmo cliente: se a transação desfizer, o log some junto
        // print é fácil de falsificar (e link que o X não confirmou é digitado à mão): só entra com a aprovação de um admin
        if (d.resultado === 'aprovado' && e.tipo === 'tweet' && !e.tweet.conferido) {
          const { rowCount } = await cli.query("SELECT 1 FROM usuarios WHERE id = ANY($1) AND papel = 'admin'", [votos.filter((v) => v.voto === 'aprovado').map((v) => v.moderador_id)]);
          if (!rowCount) return { decidido: null, votos: votos.length, espera_admin: true };
        }
        if (!d.resultado) return { decidido: null, votos: votos.length };
        const fim = await fechar(cli, ctx, e, votos, d.resultado, d.por);
        if (fim.memeId) memeAprovado = fim.memeId;
        await auditar({ ...ctx, pool: cli }, 'envio.decidir', 'envios:' + e.id, { resultado: d.resultado, por: d.por, votos: votos.length, ...(fim.memeId ? { meme: fim.memeId } : {}), ...(fim.tweetId ? { tweet: fim.tweetId } : {}) });
        return { decidido: d.resultado, por: d.por, meme_id: fim.memeId, tweet_id: fim.tweetId, votos: votos.length };
      });
      if (memeAprovado) esquecerPersonalidades(pool);
      if (memeAprovado) await completarVideoX(pool, memeAprovado); // post do X: guarda o vídeo para tocar no player do site (melhor esforço)
      if (memeAprovado) await completarAutor(pool, memeAprovado); // autor = quem publicou o vídeo, não quem mandou para o site
      return send(res, 200, { ok: true, ...out });
    } catch (e) {
      if (e instanceof ErroNegocio) return send(res, e.status, { erro: e.message });
      throw e;
    }
  }, { moderacao: true });

  // edição pelo moderador (no lugar de "pedir ajuste" ao autor): { campos do envio } — só os enviados mudam; valida igual ao envio.
  // O envio continua aberto e os votos de "ajuste" caem (o ajuste foi feito); os outros votos ficam. O autor é avisado.
  r.patch(/^\/api\/mod\/fila\/(\d{1,18})$/, async (ctx) => {
    const { req, res, pool, params, usuario } = ctx;
    if (limited('modedit:' + usuario.id, 60)) return send(res, 429, { erro: 'Muitas ações. Aguarde um pouco.' });
    const b = await corpo(req, res); if (!b) return;
    const EDITAVEIS = ['titulo', 'ano', 'data', 'categoria', 'categorias', 'descricao', 'url', 'inicio', 'fim', 'vertical', 'video_corte', 'cuidado_tipo', 'origem_url', 'credito_por', 'credito_url', 'personalidades', 'programa_novo', 'versoes'];
    const desconhecidos = Object.keys(b).filter((k) => !EDITAVEIS.includes(k));
    if (desconhecidos.length) return send(res, 422, { erro: 'campos inválidos', desconhecidos });
    try {
      const out = await transacao(pool, async (cli) => {
        const { rows: [e] } = await cli.query("SELECT *, to_char(data, 'YYYY-MM-DD') AS data_txt FROM envios WHERE id = $1 FOR UPDATE", [params[0]]);
        if (!e) throw new ErroNegocio(404, 'envio não encontrado');
        if (e.status !== 'aberto') throw new ErroNegocio(409, 'esse envio já foi decidido');
        if (Number(e.usuario_id) === Number(usuario.id)) throw new ErroNegocio(403, 'você não edita o próprio envio pela moderação');
        await conferirAutor(cli, ctx.mod, e.usuario_id);
        if (e.tipo === 'tweet') throw new ErroNegocio(409, 'tweet não se ajusta por aqui: aprove, e um admin corrige na página dele');
        const ehImagem = e.tipo === 'imagem';
        // o envio como está + o que o moderador mudou, validado como um envio novo
        const atual = { tipo: e.tipo, titulo: e.titulo, ano: e.ano, data: e.data_txt, categorias: [e.categoria, ...(e.categorias || [])].filter(Boolean),
          descricao: e.descricao, cuidado_tipo: e.cuidado_tipo, personalidades: e.personalidades, programa_novo: e.programa_novo,
          ...(ehImagem ? { imagem: e.imagem, origem_url: /^https?:\/\//.test(e.url || '') ? e.url : null, credito_por: e.credito_por, credito_url: e.credito_url }
            : { url: e.url, credito_por: e.credito_por, inicio: e.inicio, fim: e.fim, vertical: e.vertical, video_corte: e.video_corte }) };
        const novo = { ...atual, ...b };
        if (b.url !== undefined && b.url !== e.url && b.video_corte === undefined) novo.video_corte = null; // outro post: o recorte antigo não serve
        if (b.categoria != null && b.categorias === undefined) novo.categorias = (atual.categorias || []).slice(1);
        if (ehImagem) { delete novo.url; delete novo.inicio; delete novo.fim; delete novo.vertical; delete novo.video_corte; } else { delete novo.origem_url; delete novo.credito_url; if (b.url !== undefined && b.url !== e.url && !b.credito_por) delete novo.credito_por; }
        // ano trocado e data antiga de outro ano: a data cai (fica só o ano), em vez de travar a edição
        if (b.ano !== undefined && b.data === undefined && novo.data && +String(novo.data).slice(0, 4) !== novo.ano) novo.data = null;
        const v = validarCampos(novo, { versao: !!e.versao_de });
        if (v.erros) throw Object.assign(new ErroNegocio(422, 'campos inválidos'), { campos: v.erros });
        // versões: a moderação só tira as que não servem (manda as imagens que ficam)
        if (b.versoes !== undefined && (!Array.isArray(b.versoes) || !b.versoes.every((x) => (e.versoes || []).some((y) => y.imagem === x)))) throw Object.assign(new ErroNegocio(422, 'campos inválidos'), { campos: { versoes: 'as imagens das versões que ficam' } });
        const ficam = b.versoes === undefined ? e.versoes : (e.versoes || []).filter((x) => b.versoes.includes(x.imagem));
        const donos = await lerIds(cli, novo.personalidades), prog = programaNovo(novo.programa_novo);
        if (donos.erro || prog.erro) throw Object.assign(new ErroNegocio(422, 'campos inválidos'), { campos: donos.erro ? { personalidades: donos.erro } : { programa_novo: prog.erro } });
        const url = v.ehImagem ? (v.url || '/' + v.imagem) : v.url;
        const norm = v.url && !v.ehImagem ? normalizarUrl(v.url) : e.url_normalizada;
        if (norm !== e.url_normalizada) {
          const { rows: [ja] } = await cli.query("SELECT id FROM envios WHERE url_normalizada = $1 AND status IN ('aberto','aprovado') AND id <> $2 LIMIT 1", [norm, e.id]);
          if (ja) throw Object.assign(new ErroNegocio(409, 'esse link já foi enviado'), { campos: { url: 'esse link já está em outro envio' } });
          const yt = v.yt, rede = v.rede;
          const { rows: [jaMeme] } = yt ? await cli.query("SELECT id FROM memes WHERE youtube_id = $1 AND status <> 'removido' LIMIT 1", [yt])
            : rede ? await cli.query("SELECT id FROM memes WHERE video_url = $1 AND status <> 'removido' LIMIT 1", [rede.url]) : { rows: [] };
          if (jaMeme) throw Object.assign(new ErroNegocio(409, 'esse vídeo já está no acervo'), { campos: { url: 'já está no acervo: ' + jaMeme.id } });
        }
        const { rows: [x] } = await cli.query(
          `UPDATE envios SET titulo = $2, ano = $3, categoria = $4, categorias = $5, descricao = $6, data = $7, inicio = $8, vertical = $9, cuidado_tipo = $10,
                  url = $11, url_normalizada = $12, credito_por = $13, credito_url = $14, editado_em = now(), editado_por = $15, video_corte = $16, personalidades = $17, programa_novo = $18, fim = $19,
                  imagem = CASE WHEN $20 THEN NULL ELSE imagem END, versoes = $21
            WHERE id = $1
            RETURNING id, titulo, ano, categoria, categorias, descricao, to_char(data, 'YYYY-MM-DD') AS data, inicio, fim, vertical, video_corte, cuidado_tipo, url, credito_por, credito_url, editado_em, personalidades, programa_novo`,
          [e.id, v.titulo, novo.ano, v.categoria, v.extras, v.descricao, v.data, v.ehImagem ? null : v.inicio, v.ehImagem ? null : v.vertical, v.cuidado,
            url, norm, v.credPor, v.ehImagem ? v.credUrl : null, usuario.id, v.corte, donos.lista, prog.nome, v.fim, !v.ehImagem && norm !== e.url_normalizada, ficam && ficam.length ? JSON.stringify(ficam) : null]); // outro vídeo: a miniatura antiga não serve
        const { rowCount: ajustes } = await cli.query("DELETE FROM votos_moderacao WHERE envio_id = $1 AND voto = 'ajuste'", [e.id]);
        const mudou = EDITAVEIS.filter((k) => b[k] !== undefined && JSON.stringify(b[k]) !== JSON.stringify(atual[k] ?? null));
        await auditar({ ...ctx, pool: cli }, 'envio.editar', 'envios:' + e.id, { campos: mudou, votos_ajuste_removidos: ajustes });
        await notificar(cli, e.usuario_id, 'envio_editado', `A moderação ajustou o seu envio “${String(x.titulo).slice(0, 80)}”. Ele continua na fila.`, `/#envios/${e.id}`, usuario.id);
        return { envio: x, votos_ajuste_removidos: ajustes };
      });
      return send(res, 200, { ok: true, ...out });
    } catch (e) {
      if (e instanceof ErroNegocio) return send(res, e.status, { erro: e.message, ...(e.campos ? { campos: e.campos } : {}) });
      throw e;
    }
  }, { moderacao: true });

  // ---------- remoções (prazo de 72 h) ----------
  // público: dono do conteúdo pede a remoção (o botão do rodapé "Peça a remoção")
  r.post('/api/remocoes', async ({ req, res, pool, ip }) => {
    if (limited('rem:' + ip, 5)) return send(res, 429, { erro: 'Muitos pedidos seguidos. Aguarde um pouco.' });
    const b = await corpo(req, res); if (!b) return;
    const solicitante = texto(b.solicitante, 2, 120), motivo = texto(b.motivo, 10, 2000);
    const contato = b.contato == null || b.contato === '' ? null : texto(b.contato, 3, 200);
    const memeId = b.meme_id == null || b.meme_id === '' ? null : String(b.meme_id);
    const erros = {};
    if (!solicitante) erros.solicitante = 'de 2 a 120 caracteres';
    if (!motivo) erros.motivo = 'de 10 a 2000 caracteres';
    if (b.contato != null && b.contato !== '' && !contato) erros.contato = 'de 3 a 200 caracteres';
    if (memeId && !VOTE_ID.test(memeId)) erros.meme_id = 'id inválido';
    if (Object.keys(erros).length) return send(res, 422, { erro: 'campos inválidos', campos: erros });
    if (memeId && !(await pool.query('SELECT 1 FROM memes WHERE id = $1', [memeId])).rowCount) return send(res, 422, { erro: 'campos inválidos', campos: { meme_id: 'meme inexistente' } });
    const { rows: [x] } = await pool.query('INSERT INTO remocoes (meme_id, solicitante, motivo, contato) VALUES ($1,$2,$3,$4) RETURNING id, prazo_em', [memeId, solicitante, motivo, contato]);
    return send(res, 201, { ok: true, id: x.id, prazo_em: x.prazo_em });
  });

  r.get('/api/mod/remocoes', async ({ res, pool }) => {
    const { rows } = await pool.query(
      `SELECT x.id, x.meme_id, m.titulo AS meme_titulo, x.solicitante, x.motivo, x.contato, x.status, x.prazo_em, x.criado_em, x.respondido_em,
              (x.status = 'aberta' AND x.prazo_em < now()) AS atrasada
         FROM remocoes x LEFT JOIN memes m ON m.id = x.meme_id
        ORDER BY (x.status = 'aberta') DESC, x.prazo_em LIMIT 200`);
    return send(res, 200, { itens: rows });
  }, { papel: 'moderador' });

  // decide: { decisao: 'atendida' | 'negada' }. Atendida tira o meme do site (status removido).
  r.post(/^\/api\/mod\/remocoes\/(\d{1,18})$/, async (ctx) => {
    const { req, res, pool, params, usuario } = ctx;
    const b = await corpo(req, res); if (!b) return;
    if (b.decisao !== 'atendida' && b.decisao !== 'negada') return send(res, 400, { erro: 'decisao: atendida ou negada' });
    try {
      const out = await transacao(pool, async (cli) => {
        const { rows: [x] } = await cli.query('SELECT id, meme_id, status FROM remocoes WHERE id = $1 FOR UPDATE', [params[0]]);
        if (!x) throw new ErroNegocio(404, 'pedido não encontrado');
        if (x.status !== 'aberta') throw new ErroNegocio(409, 'esse pedido já foi respondido');
        await cli.query('UPDATE remocoes SET status = $2, respondido_por = $3, respondido_em = now() WHERE id = $1', [x.id, b.decisao, usuario.id]);
        if (b.decisao === 'atendida' && x.meme_id) await cli.query("UPDATE memes SET status = 'removido' WHERE id = $1", [x.meme_id]);
        await auditar({ ...ctx, pool: cli }, 'remocao.' + (b.decisao === 'atendida' ? 'atender' : 'negar'), 'remocoes:' + x.id, x.meme_id ? { meme: x.meme_id } : {});
        return { meme_removido: b.decisao === 'atendida' && !!x.meme_id };
      });
      return send(res, 200, { ok: true, ...out });
    } catch (e) {
      if (e instanceof ErroNegocio) return send(res, e.status, { erro: e.message });
      throw e;
    }
  }, { papel: 'moderador' });
}
