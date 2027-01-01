// Perfil do usuário: apelido editável, gato (avatar padrão), fim do cadastro,
// e o perfil público: layout (perfil_layout) e carta favorita (carta_favorita).
// O servidor valida tudo: nada do que vem do cliente entra no banco sem passar por lista fechada ou regra.
import { ErroNegocio, MSG_INDISPONIVEL, transacao } from '../economia/servico.js';
import { ehReservado, ESPERA_TROCA_HORAS } from './apelidos.js';
import { TEMAS_CUIDADO } from '../lib/acervo-validacao.js';

export class ErroPerfil extends ErroNegocio {
  constructor(status, mensagem, campo = null, extra = null) { super(status, mensagem); this.campo = campo; this.extra = extra; } // extra: campos a mais no corpo (ex.: tente_em_segundos)
}

// ---- lista fechada do gato: as opções do criador de gato (common.js: SG.fur/pat/eye/acc/clo/bg), tamanho de cada lista ----
//  fur 15 (9 = Sphynx) · pat 9 · eye 8 · acc 21 · clo 43 (15 roupas e 28 uniformes de time) · bg 22 (12 cores e 10 bandeiras). Opções novas entram sempre no fim (o gato salvo guarda o índice). Se o criador ganhar opções, atualize aqui (e os testes).
export const OPCOES_GATO = Object.freeze({ fur: 15, pat: 9, eye: 8, acc: 21, clo: 43, bg: 22 });
const CHAVES_GATO = Object.keys(OPCOES_GATO);
// expressão (GATINHO.EXP, no common.js): opcional, porque os gatos salvos antes dela não têm a chave; sem ela vale 0, "Tranquilo"
export const EXPRESSOES_GATO = 12;

/** Devolve o gato normalizado ({fur,pat,eye,acc,clo,bg} e, se veio, exp) ou lança 422. Só aceita objeto simples, todas as 6 chaves (exp é opcional), inteiros na faixa. */
export function validarAvatarGato(v) {
  const erro = (m) => new ErroPerfil(422, m, 'avatar_gato');
  if (v === null || typeof v !== 'object' || Array.isArray(v)) throw erro('avatar_gato deve ser um objeto');
  const chaves = Object.keys(v);
  const extra = chaves.find((k) => k !== 'exp' && !CHAVES_GATO.includes(k));
  if (extra !== undefined) throw erro('avatar_gato tem uma opção desconhecida');
  const out = {};
  for (const k of CHAVES_GATO) {
    const x = v[k];
    if (!Number.isInteger(x) || x < 0 || x >= OPCOES_GATO[k]) throw erro(`avatar_gato.${k} fora das opções (0 a ${OPCOES_GATO[k] - 1})`);
    out[k] = x;
  }
  if ('exp' in v) {
    if (!Number.isInteger(v.exp) || v.exp < 0 || v.exp >= EXPRESSOES_GATO) throw erro(`avatar_gato.exp fora das opções (0 a ${EXPRESSOES_GATO - 1})`);
    out.exp = v.exp;
  }
  return out;
}

const APELIDO = /^[A-Za-z0-9_.\-]{3,20}$/; // mesma regra do CHECK de usuarios.apelido
export function validarApelido(v) {
  if (typeof v !== 'string') throw new ErroPerfil(422, 'apelido deve ser texto', 'apelido');
  const a = v.trim();
  if (!APELIDO.test(a)) throw new ErroPerfil(422, 'apelido: 3 a 20 caracteres, só letras, números, _ . -', 'apelido');
  if (ehReservado(a)) throw new ErroPerfil(422, 'esse apelido é reservado, escolha outro', 'apelido');
  return a;
}

// visual do perfil público (lista fechada; a mesma do CHECK da migração 054): só redes como eram antigamente
export const LAYOUTS = Object.freeze(['homepage', 'icq', 'orkut', 'fotolog', 'msn', 'twitter', 'facebook', 'ask', 'vine', 'instagram', 'batepapo', 'winamp', 'kazaa', 'flogao', 'myspace', 'blog', 'tumblr', 'pinterest']);
const CARTA_ID = /^[a-z0-9_-]{1,60}$/i;
const MEME_ID = /^[a-z0-9-]{1,80}$/; // mesmo formato do CHECK de memes.id
export const MAX_DESTAQUE = 5;

const CAMPOS = ['apelido', 'avatar_gato', 'usar_foto', 'perfil_layout', 'carta_favorita', 'meme_favorito', 'sons_epoca', 'alertas_epoca', 'linha_imersiva', 'mostrar_trocas', 'figurinhas_destaque', 'trocas_destaque', 'novidades_vistas', 'novidades_desligadas', 'selos_ocultos', 'menu_app'];
// menu do app: a tela conhece os nomes das opções (common.js) e ignora os que não existem mais; aqui só o formato e o tamanho
const MENU_ID = /^[a-z]{1,12}$/, MENU_MAX = 30, MENU_BARRA = 4;
function validarMenuApp(m) {
  const erro = () => { throw new ErroPerfil(422, 'menu_app inválido', 'menu_app'); };
  if (m === null) return null; // volta ao padrão
  if (typeof m !== 'object' || Array.isArray(m) || Object.keys(m).some((k) => !['barra', 'menu', 'fora'].includes(k))) erro();
  const lista = (l, max) => { if (!Array.isArray(l) || l.length > max || l.some((x) => typeof x !== 'string' || !MENU_ID.test(x)) || new Set(l).size !== l.length) erro(); return l; };
  const r = { barra: lista(m.barra, MENU_BARRA), menu: lista(m.menu, MENU_MAX), fora: lista(m.fora, MENU_MAX) };
  if (r.barra.length !== MENU_BARRA || r.barra.includes('send') || r.fora.includes('send')) erro();
  return r;
}
const NOVIDADE_ID = /^[a-z0-9-]{1,40}$/;
// preferências do player: true/false = escolha da pessoa; null = volta ao padrão do site
const PREFS_PLAYER = ['sons_epoca', 'alertas_epoca', 'linha_imersiva'];

/** Perfil público do próprio usuário (o que /api/eu devolve em "usuario"). */
export async function lerPerfil(db, usuarioId) {
  const { rows } = await db.query(
    `SELECT u.id, u.apelido, u.avatar_gato, u.cadastro_completo_em, u.selos_ocultos, u.perfil_layout, u.carta_favorita, u.meme_favorito, u.sons_epoca, u.alertas_epoca, u.linha_imersiva, u.mostrar_trocas, u.figurinhas_destaque, u.trocas_destaque, u.novidades_vistas, u.novidades_desligadas, u.menu_app
       FROM usuarios u WHERE u.id = $1`, [usuarioId]);
  if (!rows.length) throw new ErroNegocio(401, 'usuário não encontrado');
  const u = rows[0];
  return {
    id: Number(u.id), apelido: u.apelido, avatar_gato: u.avatar_gato || {},
    cadastro_completo: u.cadastro_completo_em != null,
    perfil_layout: u.perfil_layout || 'orkut', carta_favorita: u.carta_favorita ?? null, meme_favorito: u.meme_favorito ?? null,
    sons_epoca: u.sons_epoca ?? null, alertas_epoca: u.alertas_epoca ?? null, linha_imersiva: u.linha_imersiva ?? null,
    mostrar_trocas: !!u.mostrar_trocas,
    figurinhas_destaque: u.figurinhas_destaque || [], trocas_destaque: u.trocas_destaque || [],
    novidades_vistas: u.novidades_vistas || [], novidades_desligadas: !!u.novidades_desligadas,
    menu_app: u.menu_app ?? null, // null = menu padrão do app
    selos_ocultos: u.selos_ocultos ?? null // null = ainda não respondeu; [] = quer ver tudo
  };
}

/**
 * PATCH /api/eu. Tudo ou nada, numa transação com a linha do usuário travada (FOR UPDATE).
 * Primeira vez que o avatar_gato é salvo: preenche cadastro_completo_em e põe 1 pacote "boas" no estoque (nunca 2:
 * a trava da linha serializa as requisições e o índice único parcial pacotes_estoque_boas_uq é a segunda barreira).
 */
export async function atualizarPerfil(pool, usuario, corpo) {
  if (corpo === null || typeof corpo !== 'object' || Array.isArray(corpo)) throw new ErroPerfil(400, 'corpo deve ser um objeto JSON');
  const desconhecida = Object.keys(corpo).find((k) => !CAMPOS.includes(k));
  if (desconhecida !== undefined) throw new ErroPerfil(400, `campo não permitido: ${desconhecida.slice(0, 40)}`);
  if (!CAMPOS.some((k) => k in corpo)) throw new ErroPerfil(400, 'envie ao menos um campo: apelido, avatar_gato, perfil_layout, carta_favorita, meme_favorito, sons_epoca, alertas_epoca, linha_imersiva, mostrar_trocas, figurinhas_destaque, trocas_destaque, novidades_vistas ou novidades_desligadas');

  // validação de formato antes de abrir transação
  const novo = {};
  if ('apelido' in corpo) novo.apelido = validarApelido(corpo.apelido);
  if ('avatar_gato' in corpo) novo.avatar_gato = validarAvatarGato(corpo.avatar_gato);
  // usar_foto: legado (clientes em cache). Aceito e ignorado — a foto do Discord não é mais uma opção.
  if ('perfil_layout' in corpo) {
    if (typeof corpo.perfil_layout !== 'string' || !LAYOUTS.includes(corpo.perfil_layout))
      throw new ErroPerfil(422, `perfil_layout deve ser um destes: ${LAYOUTS.join(', ')}`, 'perfil_layout');
    novo.perfil_layout = corpo.perfil_layout;
  }
  if ('carta_favorita' in corpo) { // null = sem carta favorita
    const c = corpo.carta_favorita;
    if (c !== null && (typeof c !== 'string' || !CARTA_ID.test(c))) throw new ErroPerfil(422, 'carta_favorita inválida', 'carta_favorita');
    novo.carta_favorita = c;
  }
  if ('meme_favorito' in corpo) { // null = sem meme favorito
    const m = corpo.meme_favorito;
    if (m !== null && (typeof m !== 'string' || !MEME_ID.test(m))) throw new ErroPerfil(422, 'meme_favorito inválido', 'meme_favorito');
    novo.meme_favorito = m;
  }
  // vitrine de trocas no perfil: só true ou false
  if ('mostrar_trocas' in corpo) {
    if (typeof corpo.mostrar_trocas !== 'boolean') throw new ErroPerfil(422, 'mostrar_trocas deve ser true ou false', 'mostrar_trocas');
    novo.mostrar_trocas = corpo.mostrar_trocas;
  }
  // até 5 figurinhas que aparecem de cara no perfil (o resto fica guardado atrás de um botão); [] = nenhuma
  for (const k of ['figurinhas_destaque', 'trocas_destaque']) {
    if (!(k in corpo)) continue;
    const l = corpo[k];
    if (!Array.isArray(l) || l.length > MAX_DESTAQUE || l.some((c) => typeof c !== 'string' || !CARTA_ID.test(c)))
      throw new ErroPerfil(422, `${k} deve ser uma lista de até ${MAX_DESTAQUE} figurinhas`, k);
    novo[k] = [...new Set(l)];
  }
  // pop-up de novidades: as que a pessoa acabou de ver (somam às que já estavam na conta)
  if ('novidades_vistas' in corpo) {
    const l = corpo.novidades_vistas;
    if (!Array.isArray(l) || l.length > 50 || l.some((x) => typeof x !== 'string' || !NOVIDADE_ID.test(x))) throw new ErroPerfil(422, 'novidades_vistas inválida', 'novidades_vistas');
    novo.novidades_vistas = l;
  }
  if ('novidades_desligadas' in corpo) {
    if (typeof corpo.novidades_desligadas !== 'boolean') throw new ErroPerfil(422, 'novidades_desligadas deve ser true ou false', 'novidades_desligadas');
    novo.novidades_desligadas = corpo.novidades_desligadas;
  }
  // selos que a pessoa não quer ver no site: lista fechada, sem repetir; [] = ver tudo
  if ('selos_ocultos' in corpo) {
    const l = corpo.selos_ocultos;
    if (!Array.isArray(l) || l.length > TEMAS_CUIDADO.length || l.some((x) => !TEMAS_CUIDADO.includes(x))) throw new ErroPerfil(422, 'selos_ocultos deve ser uma lista de selos', 'selos_ocultos');
    novo.selos_ocultos = [...new Set(l)];
  }
  if ('menu_app' in corpo) novo.menu_app = validarMenuApp(corpo.menu_app);
  for (const k of PREFS_PLAYER) {
    if (!(k in corpo)) continue;
    if (corpo[k] !== null && typeof corpo[k] !== 'boolean') throw new ErroPerfil(422, `${k} deve ser true, false ou null`, k);
    novo[k] = corpo[k];
  }

  return transacao(pool, async (cli) => {
    // espera = segundos que faltam para poder trocar o apelido de novo (NULL = nunca trocou: primeira troca livre). Relógio do banco.
    const { rows: [u] } = await cli.query(
      `SELECT id, apelido, cadastro_completo_em,
              CEIL(GREATEST(0, EXTRACT(EPOCH FROM (apelido_alterado_em + make_interval(hours => $2) - now()))))::int AS espera
         FROM usuarios WHERE id = $1 FOR UPDATE`, [usuario.id, ESPERA_TROCA_HORAS]);
    if (!u) throw new ErroNegocio(401, 'usuário não encontrado');
    let pacote = null;

    // mesmo valor = nada a fazer (não conta como troca e não gasta a janela)
    if (novo.apelido !== undefined && novo.apelido !== u.apelido) {
      if (u.espera > 0) throw new ErroPerfil(429, `você já trocou o apelido há pouco; tente de novo em ${Math.ceil(u.espera / 60)} min`, 'apelido', { tente_em_segundos: u.espera });
      const { rows: ocupado } = await cli.query('SELECT 1 FROM usuarios WHERE lower(apelido) = lower($1) AND id <> $2', [novo.apelido, u.id]);
      if (ocupado.length) throw new ErroPerfil(409, 'apelido já está em uso', 'apelido');
      try { await cli.query('UPDATE usuarios SET apelido = $2, apelido_alterado_em = now() WHERE id = $1', [u.id, novo.apelido]); }
      catch (e) { if (e.code === '23505') throw new ErroPerfil(409, 'apelido já está em uso', 'apelido'); throw e; }
    }

    // colunas fixas (nunca vêm do corpo): sem risco de injeção no nome
    if (novo.sons_epoca !== undefined) await cli.query('UPDATE usuarios SET sons_epoca = $2 WHERE id = $1', [u.id, novo.sons_epoca]);
    if (novo.alertas_epoca !== undefined) await cli.query('UPDATE usuarios SET alertas_epoca = $2 WHERE id = $1', [u.id, novo.alertas_epoca]);
    if (novo.linha_imersiva !== undefined) await cli.query('UPDATE usuarios SET linha_imersiva = $2 WHERE id = $1', [u.id, novo.linha_imersiva]);
    if (novo.novidades_vistas !== undefined) await cli.query( // guarda só as 200 mais recentes
      `UPDATE usuarios SET novidades_vistas = ARRAY(SELECT x FROM unnest(novidades_vistas || ARRAY(SELECT DISTINCT n FROM unnest($2::text[]) n WHERE n <> ALL(novidades_vistas))) WITH ORDINALITY t(x, i) ORDER BY i DESC LIMIT 200) WHERE id = $1`, [u.id, novo.novidades_vistas]);
    if (novo.novidades_desligadas !== undefined) await cli.query('UPDATE usuarios SET novidades_desligadas = $2 WHERE id = $1', [u.id, novo.novidades_desligadas]);
    if (novo.selos_ocultos !== undefined) await cli.query('UPDATE usuarios SET selos_ocultos = $2 WHERE id = $1', [u.id, novo.selos_ocultos]);
    if (novo.menu_app !== undefined) await cli.query('UPDATE usuarios SET menu_app = $2 WHERE id = $1', [u.id, novo.menu_app && JSON.stringify(novo.menu_app)]);
    if (novo.perfil_layout !== undefined) await cli.query('UPDATE usuarios SET perfil_layout = $2 WHERE id = $1', [u.id, novo.perfil_layout]);
    if (novo.mostrar_trocas !== undefined) await cli.query('UPDATE usuarios SET mostrar_trocas = $2 WHERE id = $1', [u.id, novo.mostrar_trocas]);
    for (const k of ['figurinhas_destaque', 'trocas_destaque']) {
      if (novo[k] === undefined) continue;
      // só figurinhas que a pessoa TEM; para a troca, só as que têm cópia sobrando (repetida)
      if (novo[k].length) {
        const min = k === 'trocas_destaque' ? 2 : 1;
        const { rows: tem } = await cli.query('SELECT carta_id FROM inventario_cartas WHERE usuario_id = $1 AND carta_id = ANY($2) AND quantidade >= $3', [u.id, novo[k], min]);
        if (tem.length !== novo[k].length) throw new ErroPerfil(422, k === 'trocas_destaque' ? 'só dá para destacar repetidas que você tem' : 'você não tem essa figurinha no álbum', k);
      }
      const col = k === 'trocas_destaque' ? 'trocas_destaque' : 'figurinhas_destaque'; // nome fixo, nunca do corpo
      await cli.query(`UPDATE usuarios SET ${col} = $2 WHERE id = $1`, [u.id, novo[k]]);
    }
    if (novo.carta_favorita !== undefined) {
      // só uma carta que a pessoa TEM (quantidade > 0) pode ser a favorita
      if (novo.carta_favorita !== null) {
        const { rows: tem } = await cli.query('SELECT 1 FROM inventario_cartas WHERE usuario_id = $1 AND carta_id = $2 AND quantidade > 0', [u.id, novo.carta_favorita]);
        if (!tem.length) throw new ErroPerfil(422, 'você não tem essa carta no álbum', 'carta_favorita');
      }
      await cli.query('UPDATE usuarios SET carta_favorita = $2 WHERE id = $1', [u.id, novo.carta_favorita]);
    }
    if (novo.meme_favorito !== undefined) {
      // só um meme publicado no acervo
      if (novo.meme_favorito !== null) {
        const { rows: ok } = await cli.query("SELECT 1 FROM memes WHERE id = $1 AND status = 'publicado'", [novo.meme_favorito]);
        if (!ok.length) throw new ErroPerfil(422, 'esse meme não está no acervo', 'meme_favorito');
      }
      await cli.query('UPDATE usuarios SET meme_favorito = $2 WHERE id = $1', [u.id, novo.meme_favorito]);
    }

    if (novo.avatar_gato !== undefined) {
      await cli.query('UPDATE usuarios SET avatar_gato = $2 WHERE id = $1', [u.id, JSON.stringify(novo.avatar_gato)]);
      if (u.cadastro_completo_em == null) {
        // primeira vez: sem o pacote cadastrado (seed não rodou) não completa o cadastro, senão a pessoa perderia o presente
        const { rows: [t] } = await cli.query("SELECT 1 AS ok FROM pacotes_tipo WHERE id = 'boas' AND ativo");
        if (!t) {
          console.error(new Date().toISOString(), "perfil: pacote 'boas' não cadastrado (rode node api/seed/acervo.js)");
          throw new ErroNegocio(503, MSG_INDISPONIVEL);
        }
        await cli.query('UPDATE usuarios SET cadastro_completo_em = now() WHERE id = $1', [u.id]);
        const { rows: [e] } = await cli.query(
          "INSERT INTO pacotes_estoque (usuario_id, tipo, origem) VALUES ($1, 'boas', 'boas') ON CONFLICT DO NOTHING RETURNING id", [u.id]);
        if (e) pacote = { estoque_id: Number(e.id) }; // conta antiga que já tinha ganho 'boas' pela visita: não ganha de novo
      }
    }

    return { usuario: await lerPerfil(cli, u.id), pacote_boas_vindas: pacote };
  });
}
