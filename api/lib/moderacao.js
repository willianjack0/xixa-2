// Quem pode moderar o quê. Dois caminhos, conferidos no banco a cada chamada:
//  - EQUIPE: papel moderador ou admin (dado por um admin). Vê todos os envios e, no painel, as áreas do papel dela.
//  - PATENTE: chegou a Moderador (ou mais) pelo XP. Só memes enviados e edições da Memepédia, e só de quem tem patente MENOR.
//    Não alcança nada de quem é da equipe, nem remoções, artes de carta, pessoas, comentários, usuários ou configurações.
// O "freio" (usuarios.moderacao_bloqueada) tira a moderação por patente de alguém sem mexer no XP.
import { send } from './http.js';
import { papelDoUsuario, papelAtinge } from './papel.js';
import { patenteDoUsuario } from './patente.js';
import { ErroNegocio } from '../economia/servico.js';

export const PATENTE_MODERA = 'moderador', PATENTE_DESEMPATA = 'dono';

/** null = não modera. Senão { tipo: 'equipe' | 'patente', papel, desempata, teto }. teto = só autores com menos XP que isso (null = todos). */
export async function acessoModeracao(db, usuarioId) {
  const papel = await papelDoUsuario(db, usuarioId);
  if (papel === 'admin') return { tipo: 'equipe', papel, desempata: true, teto: null, patente: null };
  const [{ atual, patentes }, { rows: [u] }] = await Promise.all([patenteDoUsuario(db, usuarioId),
    db.query('SELECT moderacao_bloqueada AS bloqueada, banido FROM usuarios WHERE id = $1', [usuarioId])]);
  const minimo = (id) => patentes.find((p) => p.id === id)?.xp_minimo ?? Infinity;
  const desempata = !!atual && !u?.bloqueada && atual.xp_minimo >= minimo(PATENTE_DESEMPATA);
  if (papelAtinge(papel, 'moderador')) return { tipo: 'equipe', papel, desempata, teto: null, patente: atual };
  if (!u || u.banido || u.bloqueada || !atual || atual.xp_minimo < minimo(PATENTE_MODERA)) return null;
  return { tipo: 'patente', papel, desempata, teto: atual.xp_minimo, patente: atual };
}

/**
 * Condição SQL: o autor `alias` (linha de usuarios) está abaixo do teto. $n = teto (null = sem limite).
 * XP do razão (o mesmo da patente) + patente fixa da equipe; quem tem papel na equipe nunca é moderado por patente.
 */
export const abaixoDoTeto = (alias, n) => `($${n}::int IS NULL OR (${alias}.papel = 'usuario'
   AND (SELECT coalesce(sum(x.valor), 0) FROM eventos_xp x WHERE x.usuario_id = ${alias}.id) < $${n}::int
   AND NOT EXISTS (SELECT 1 FROM contas_oauth co JOIN equipe eq ON eq.discord_id = co.provedor_id JOIN patentes pf ON pf.id = eq.patente_fixa
                    WHERE co.provedor = 'discord' AND co.usuario_id = ${alias}.id AND pf.xp_minimo >= $${n}::int)))`;

/** Lança 403 se quem modera não pode mexer no que esse autor mandou. Autor sem conta (null) passa aqui: na Memepédia, quem chama barra antes (admin-memepedia.js). */
export async function conferirAutor(db, mod, autorId) {
  if (mod.teto == null || autorId == null) return;
  const { rows: [r] } = await db.query(`SELECT ${abaixoDoTeto('u', 2)} AS ok FROM usuarios u WHERE u.id = $1`, [autorId, mod.teto]);
  if (!r || !r.ok) throw new ErroNegocio(403, 'você só modera quem tem patente menor que a sua');
}

/** Opção de rota { moderacao: true }: responde 403 sozinho; senão põe o acesso em ctx.mod. */
export async function exigeModeracao(ctx) {
  const mod = await acessoModeracao(ctx.pool, ctx.usuario.id);
  if (!mod) { send(ctx.res, 403, { erro: 'a moderação abre na patente Moderador' }); return false; }
  ctx.mod = mod;
  return true;
}
