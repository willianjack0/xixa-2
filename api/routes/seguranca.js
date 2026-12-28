// Consulta de acessos por IP, para cruzar com os picos do Cloudflare (n8n).
// Só pela rede interna do Docker, com chave própria (SEGURANCA_KEY) e só sobre os IPs enviados: não há rota que liste a tabela.
import { createHash, timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';
import { send, readBody, limited } from '../lib/http.js';
import { auditar } from '../lib/auditoria.js';

export const MAX_IPS = 50;
export const CHAVE_MINIMA = 32;
const JANELA_PADRAO = 30;
const JANELA_MAXIMA = 7 * 24 * 60;

const resumo = (t) => createHash('sha256').update(t).digest();
const chaveConfere = (cabecalho, chave) =>
  cabecalho.startsWith('Bearer ') && timingSafeEqual(resumo(cabecalho.slice(7)), resumo(chave));

export default function registrar(r) {
  r.post('/api/seguranca/ips', async (ctx) => {
    const { req, res, pool, ip, segurancaChave } = ctx;
    // desligada sem chave; e quem vem de fora (Traefik/Cloudflare põem estes cabeçalhos) vê a mesma resposta de rota que não existe
    if (!segurancaChave || segurancaChave.length < CHAVE_MINIMA || req.headers['x-forwarded-for'] || req.headers['cf-connecting-ip']) {
      return send(res, 404, { error: 'Não encontrado.' });
    }
    if (limited('seguranca:' + ip, 100)) return send(res, 429, { erro: 'muitas consultas, aguarde' });
    if (!chaveConfere(String(req.headers.authorization || ''), segurancaChave)) {
      return send(res, 401, { erro: 'chave inválida' }, { 'WWW-Authenticate': 'Bearer' });
    }

    let corpo;
    try { corpo = JSON.parse(await readBody(req, 8_000)); } catch { return send(res, 400, { erro: 'corpo inválido' }); }
    const ips = Array.isArray(corpo?.ips) ? [...new Set(corpo.ips)] : [];
    if (!ips.length || ips.length > MAX_IPS || !ips.every((v) => typeof v === 'string' && isIP(v))) {
      return send(res, 422, { erro: `envie de 1 a ${MAX_IPS} IPs válidos em "ips"` });
    }
    const janela = corpo.janela_min === undefined ? JANELA_PADRAO : corpo.janela_min;
    if (!Number.isInteger(janela) || janela < 1 || janela > JANELA_MAXIMA) {
      return send(res, 422, { erro: `"janela_min" vai de 1 a ${JANELA_MAXIMA}` });
    }

    // IPv6 muda dentro do mesmo /64 (mesmo aparelho ou casa): consulta a faixa inteira
    const { rows } = await pool.query(
      `SELECT q.ip AS pedido, a.usuario_id, u.apelido, u.papel, u.criado_em, u.banido,
              SUM(a.requisicoes)::int AS requisicoes, SUM(a.limitadas)::int AS limitadas, SUM(a.erros)::int AS erros,
              MIN(a.primeiro_em) AS primeiro_em, MAX(a.ultimo_em) AS ultimo_em
         FROM unnest($1::text[]) AS q(ip)
         JOIN acessos_ip a ON a.ip <<= network(set_masklen(q.ip::inet, CASE WHEN family(q.ip::inet) = 6 THEN 64 ELSE 32 END))
         LEFT JOIN usuarios u ON u.id = a.usuario_id
        WHERE a.ultimo_em >= now() - make_interval(mins => $2)
        GROUP BY q.ip, a.usuario_id, u.apelido, u.papel, u.criado_em, u.banido
        ORDER BY requisicoes DESC`, [ips, janela]);

    const itens = ips.map((pedido) => {
      const linhas = rows.filter((l) => l.pedido === pedido);
      const soma = (campo) => linhas.reduce((t, l) => t + l[campo], 0);
      return {
        ip: pedido,
        requisicoes: soma('requisicoes'),
        limitadas: soma('limitadas'),
        erros: soma('erros'),
        anonimas: linhas.filter((l) => Number(l.usuario_id) === 0).reduce((t, l) => t + l.requisicoes, 0),
        primeiro_em: linhas.length ? new Date(Math.min(...linhas.map((l) => +l.primeiro_em))).toISOString() : null,
        ultimo_em: linhas.length ? new Date(Math.max(...linhas.map((l) => +l.ultimo_em))).toISOString() : null,
        contas: linhas.filter((l) => Number(l.usuario_id) !== 0 && l.apelido !== null).map((l) => ({
          id: Number(l.usuario_id), apelido: l.apelido, papel: l.papel, criada_em: l.criado_em, banida: l.banido, requisicoes: l.requisicoes
        }))
      };
    });
    // auditoria sem os IPs consultados (dado pessoal): só quantos e a janela
    await auditar(ctx, 'seguranca.consulta_ips', null, { ips: ips.length, janela_min: janela });
    return send(res, 200, { janela_min: janela, itens });
  });
}
