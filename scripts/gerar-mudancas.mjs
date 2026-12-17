// Gera api/data/mudancas.json: o "patch notes" do site para a aba Mudanças do admin.
// Lê o histórico do git (main + dev): cada PR mergeado vira uma mudança (título, quem abriu, quem mais mexeu,
// data do merge, commits); commits que entraram direto, sem PR, viram mudanças avulsas. Também marca quando
// cada mudança foi para o ar (o primeiro merge dev → main que a contém).
// Uso: node scripts/gerar-mudancas.mjs [saída]   (precisa do histórico inteiro: actions/checkout com fetch-depth: 0)
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const saida = resolve(raiz, process.argv[2] || 'api/data/mudancas.json');
const git = (...a) => execFileSync('git', a, { cwd: raiz, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).trim();
const existe = (ref) => { try { git('rev-parse', '--verify', '--quiet', ref + '^{commit}'); return true; } catch { return false; } };

// refs: o que está no ar (main) e o que já entrou no dev; no CI são origin/*, localmente podem ser upstream/*
const candidatos = (nome) => [`upstream/${nome}`, `origin/${nome}`, nome]; // upstream = repositório original (num fork local); no CI só existe origin
const refMain = candidatos('main').find(existe) || 'HEAD';
const refDev = candidatos('dev').find(existe);
const refs = [...new Set([refMain, refDev].filter(Boolean))];

// nome do git → como aparece no painel (mesma pessoa com nomes diferentes)
const APELIDOS = { Subversivo: 'Subversivo011' };
const quem = (n) => APELIDOS[n] || n;

const SEP = '\u001f', FIM = '\u001e';
const lerCommits = (...args) => git('log', ...args, `--format=%H${SEP}%P${SEP}%an${SEP}%aI${SEP}%s${SEP}%b${FIM}`)
  .split(FIM).map((l) => l.trim()).filter(Boolean)
  .map((l) => { const [sha, pais, autor, data, assunto, corpo] = l.split(SEP); return { sha, pais: pais.split(' ').filter(Boolean), autor: quem(autor), data, assunto, corpo: (corpo || '').trim() }; });

const todos = lerCommits(...refs);
const reMergePR = /^Merge pull request #(\d+) from ([^/\s]+)\/(\S+)/;
const ehPromocao = (ramo) => ramo === 'dev' || ramo === 'main';

// PRs de verdade (feature → dev/main), do mais antigo para o mais novo
const prs = todos.filter((c) => c.pais.length > 1 && reMergePR.test(c.assunto))
  .map((c) => { const [, n, dono, ramo] = reMergePR.exec(c.assunto); return { c, n: +n, dono: quem(dono), ramo }; })
  .sort((a, b) => a.c.data.localeCompare(b.c.data));
const merges = prs.filter((p) => !ehPromocao(p.ramo));
const promocoes = prs.filter((p) => ehPromocao(p.ramo));

const dono = new Map(); // sha do commit → número do PR que o trouxe
const porPR = new Map();
for (const p of merges) {
  const lista = lerCommits('--no-merges', `${p.c.pais[0]}..${p.c.pais[1]}`).filter((c) => !dono.has(c.sha));
  for (const c of lista) dono.set(c.sha, p.n);
  porPR.set(p.n, lista);
}

// quando entrou no ar: o primeiro merge dev → main que contém o merge do PR (ou o commit avulso)
const noAr = new Map();
for (const r of promocoes) {
  for (const sha of git('rev-list', `${r.c.pais[0]}..${r.c.pais[1]}`).split('\n').filter(Boolean)) if (!noAr.has(sha)) noAr.set(sha, r.c.data);
  if (!noAr.has(r.c.sha)) noAr.set(r.c.sha, r.c.data);
}
// o que está na main sem passar por uma promoção (merge direto na main) também está no ar
for (const sha of git('rev-list', refMain).split('\n').filter(Boolean)) if (!noAr.has(sha)) noAr.set(sha, null);

const tipoDoRamo = (ramo) => {
  const p = String(ramo).toLowerCase().split('/')[0];
  if (/^(feat|feature|novo|nova)$/.test(p)) return 'novidade';
  if (/^(fix|hotfix|bugfix|correcao)$/.test(p)) return 'correcao';
  return 'ajuste';
};
const tipoDoAssunto = (s) => /^(feat|novo|nova)\b/i.test(s) ? 'novidade' : /^(fix|corrige|corrigido|conserta)\b/i.test(s) ? 'correcao' : 'ajuste';
// título para gente: sem o "Feat/", "fix:", "fix(perfil):" do começo nem o "memepedia: " repetido; primeira letra maiúscula
const limpa = (t) => {
  let x = String(t || '').split('\n')[0].trim()
    .replace(/^(feat|feature|fix|hotfix|bugfix|docs|chore|test|tests|ci|refactor|perf|style)\s*(\([^)]*\))?\s*[/:]\s*/i, '')
    .replace(/^[a-z0-9-]+(?: [a-z0-9-]+)*: (?=\p{Lu})/u, '');
  return x ? x[0].toLocaleUpperCase('pt-BR') + x.slice(1) : x;
};
const limpaTitulo = (t, ramo) => limpa(t) || limpa(ramo.replace(/^[^/]+\//, '').replace(/[-_]/g, ' '));
const resumoCommit = (c) => ({ sha: c.sha.slice(0, 7), titulo: c.assunto, autor: c.autor, data: c.data });

const itens = [];
for (const p of merges) {
  const commits = porPR.get(p.n) || [];
  const autores = [...new Set(commits.map((c) => c.autor))];
  const quando = noAr.get(p.c.sha);
  itens.push({
    id: 'pr-' + p.n, pr: p.n, tipo: tipoDoRamo(p.ramo), titulo: limpaTitulo(p.c.corpo, p.ramo), ramo: p.ramo,
    autor: p.dono, colaboradores: autores.filter((a) => a !== p.dono), mergeado_por: p.c.autor,
    data: p.c.data, no_ar: noAr.has(p.c.sha) ? (quando || p.c.data) : null,
    commits: commits.map(resumoCommit)
  });
}
// commits avulsos (sem PR): o que foi direto para o dev ou para a main
for (const c of todos) {
  if (c.pais.length > 1 || dono.has(c.sha)) continue;
  const quando = noAr.get(c.sha);
  itens.push({
    id: 'c-' + c.sha.slice(0, 7), pr: null, tipo: tipoDoAssunto(c.assunto), titulo: limpa(c.assunto) || c.assunto, ramo: null,
    autor: c.autor, colaboradores: [], mergeado_por: null, data: c.data,
    no_ar: noAr.has(c.sha) ? (quando || c.data) : null, commits: [resumoCommit(c)]
  });
}
itens.sort((a, b) => b.data.localeCompare(a.data));

const out = { gerado_em: new Date().toISOString(), refs, total: itens.length, itens };
mkdirSync(dirname(saida), { recursive: true });
writeFileSync(saida, JSON.stringify(out) + '\n');
console.log(`mudancas: ${itens.length} itens (${merges.length} PRs, ${itens.length - merges.length} commits avulsos) de ${refs.join(' + ')} → ${saida}`);
