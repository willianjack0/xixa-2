// Erros de JavaScript dos visitantes (para achar bugs antes de alguém mandar print).
//  - POST /api/erros                          o site manda { mensagem, arquivo, linha, coluna, pilha, pagina } (público, com limite)
//  - GET  /api/admin/erros                    lista: abertos primeiro, depois os resolvidos recentes (admin)
//  - POST /api/admin/erros/:id/resolver       marca como resolvido (se voltar a acontecer, reabre sozinho)
//  - POST /api/admin/erros/limpar             apaga os resolvidos
// Privacidade: não guarda IP, usuário nem endereço com ?query/#. O navegador vira só "Chrome 120 · Android · celular".
import { createHash } from 'node:crypto';
import { send, lerJson, clean, limited } from '../lib/http.js';
import { auditar } from '../lib/auditoria.js';

const LIMITE_POR_IP = 30;        // envios por IP a cada 10 min
const MAX_LINHAS = 2000;         // teto da tabela: acima disso, os resolvidos mais antigos saem

/** Só o caminho (sem domínio, ?query e #). Arquivo de outro domínio vira "externo" (extensões do navegador etc.). */
export function soCaminho(u, origem) {
  const s = clean(u, 400);
  if (!s) return null;
  try {
    const x = new URL(s, 'https://site.local');
    if (x.origin !== 'https://site.local' && (!origem || x.origin !== origem)) return 'externo';
    return x.pathname.slice(0, 200) || '/';
  } catch { return null; }
}

/**
 * A pilha começa num script de extensão do navegador (chrome-extension://, moz-extension://, safari-web-extension://)?
 * Promessa rejeitada não traz o arquivo do erro, então só a pilha diz de onde ele veio.
 */
export const deExtensao = (p) => /-extension:\/\/$/i.test((/[a-z][a-z-]*:\/\//i.exec(String(p || '').slice(0, 5000)) || [''])[0]);

/** "Chrome 120 · Android · celular" a partir do User-Agent (sem versão de sistema nem modelo do aparelho). */
export function navegadorDe(ua) {
  const s = String(ua || '');
  const nav = /Edg\/(\d+)/.exec(s) ? ['Edge', /Edg\/(\d+)/.exec(s)[1]]
    : /OPR\/(\d+)/.exec(s) ? ['Opera', /OPR\/(\d+)/.exec(s)[1]]
    : /SamsungBrowser\/(\d+)/.exec(s) ? ['Samsung Internet', /SamsungBrowser\/(\d+)/.exec(s)[1]]
    : /Firefox\/(\d+)/.exec(s) ? ['Firefox', /Firefox\/(\d+)/.exec(s)[1]]
    : /CriOS\/(\d+)/.exec(s) ? ['Chrome', /CriOS\/(\d+)/.exec(s)[1]]
    : /Chrome\/(\d+)/.exec(s) ? ['Chrome', /Chrome\/(\d+)/.exec(s)[1]]
    : /Version\/(\d+).*Safari/.exec(s) ? ['Safari', /Version\/(\d+)/.exec(s)[1]]
    : ['Outro', ''];
  const so = /iPhone|iPad|iPod/.test(s) ? 'iOS' : /Android/.test(s) ? 'Android' : /Windows/.test(s) ? 'Windows' : /Mac OS X/.test(s) ? 'macOS' : /Linux/.test(s) ? 'Linux' : 'outro';
  const tipo = /iPad|Tablet/.test(s) ? 'tablet' : /Mobi|iPhone|Android/.test(s) ? 'celular' : 'computador';
  return `${nav[0]}${nav[1] ? ' ' + nav[1] : ''} · ${so} · ${tipo}`;
}

/** Texto da pilha sem domínio, ?query e # (só caminho:linha:coluna), até 1500 caracteres. */
const limparPilha = (p) => clean(String(p || '').replace(/\r?\n/g, ' ⏎ '), 3000)
  .replace(/https?:\/\/[^/\s)]+/g, '').replace(/\?[^:\s)]*/g, '').slice(0, 1500) || null;

const inteiro = (v) => { const n = Number(v); return Number.isInteger(n) && n >= 0 && n < 10_000_000 ? n : null; };

export default function registrar(r) {
  r.post('/api/erros', async ({ req, res, pool, ip, auth }) => {
    if (limited('err:' + ip, LIMITE_POR_IP)) return send(res, 429, { erro: 'Muitos envios.' });
    const b = await lerJson(req);
    if (!b || typeof b !== 'object' || Array.isArray(b)) return send(res, 400, { erro: 'json inválido' });
    const mensagem = clean(b.mensagem, 300);
    if (mensagem.length < 3) return send(res, 422, { erro: 'mensagem vazia' });
    if (/^ResizeObserver loop/.test(mensagem)) return send(res, 202, { ok: true, ignorado: true }); // aviso do navegador, não é erro (página aberta com o script antigo)
    const origem = auth && auth.origemSite ? String(auth.origemSite).replace(/\/+$/, '') : '';
    const arquivo = soCaminho(b.arquivo, origem);
    if (arquivo === 'externo' || deExtensao(b.pilha)) return send(res, 202, { ok: true, ignorado: true }); // extensão do navegador, anúncio etc.
    const linha = inteiro(b.linha), coluna = inteiro(b.coluna);
    const pagina = soCaminho(b.pagina, origem);
    const chave = createHash('sha256').update([mensagem, arquivo || '', linha ?? ''].join('|')).digest('hex').slice(0, 40);
    await pool.query(
      `INSERT INTO erros_site (chave, mensagem, arquivo, linha, coluna, pilha, pagina, navegador)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       ON CONFLICT (chave) DO UPDATE SET vezes = erros_site.vezes + 1, ultimo_em = now(), resolvido_em = NULL,
         pagina = EXCLUDED.pagina, navegador = EXCLUDED.navegador, pilha = coalesce(EXCLUDED.pilha, erros_site.pilha)`,
      [chave, mensagem, arquivo, linha, coluna, limparPilha(b.pilha), pagina === 'externo' ? null : pagina, navegadorDe(req.headers['user-agent'])]);
    // teto: os resolvidos mais antigos saem primeiro
    await pool.query(`DELETE FROM erros_site WHERE id IN (SELECT id FROM erros_site ORDER BY resolvido_em IS NULL, ultimo_em ASC OFFSET ${MAX_LINHAS})`);
    return send(res, 201, { ok: true });
  });

  r.get('/api/admin/erros', async ({ res, pool }) => {
    const { rows } = await pool.query(
      `SELECT id, mensagem, arquivo, linha, coluna, pilha, pagina, navegador, vezes, primeiro_em, ultimo_em, resolvido_em
         FROM erros_site ORDER BY resolvido_em IS NOT NULL, ultimo_em DESC LIMIT 200`);
    const abertos = rows.filter((x) => !x.resolvido_em).length;
    return send(res, 200, { itens: rows, abertos });
  });

  r.post(/^\/api\/admin\/erros\/(\d{1,9})\/resolver$/, async (ctx) => {
    const { rowCount } = await ctx.pool.query('UPDATE erros_site SET resolvido_em = now() WHERE id = $1 AND resolvido_em IS NULL', [Number(ctx.params[0])]);
    if (!rowCount) return send(ctx.res, 404, { erro: 'erro não encontrado ou já resolvido' });
    await auditar(ctx, 'erros.resolver', 'erros_site:' + ctx.params[0], {});
    return send(ctx.res, 200, { ok: true });
  });

  r.post('/api/admin/erros/limpar', async (ctx) => {
    const { rowCount } = await ctx.pool.query('DELETE FROM erros_site WHERE resolvido_em IS NOT NULL');
    await auditar(ctx, 'erros.limpar', 'erros_site', { apagados: rowCount });
    return send(ctx.res, 200, { ok: true, apagados: rowCount });
  });
}
