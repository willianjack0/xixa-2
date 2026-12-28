// Carimbo de versão dos arquivos (roda no Dockerfile, na cópia do site, nunca no repositório).
// O navegador e a Cloudflare guardam .js e .css com ?v= por 1 ano. Se dois PRs usam o mesmo número e entram no ar em dias diferentes, quem já
// visitou ficaria com o arquivo velho e a página nova. Aqui o número ganha no fim um código tirado do conteúdo de todos os .js e .css:
// mudou qualquer um deles, muda o endereço de todos; não mudou nada, o cache continua valendo.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

const FORA = new Set(['node_modules', 'api', 'scripts', 'tests', 'docs', 'deploy', 'memes', 'sons', 'gatos', 'midias']);
async function arquivos(dir, ext) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || FORA.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...await arquivos(p, ext));
    else if (ext.test(e.name)) out.push(p);
  }
  return out.sort();
}
// 1) os números no padrão do site (20261231zzz), no HTML e nas constantes dos scripts; 2) os números curtos do painel (admin.js?v=115)
export const carimbarTexto = (t, h) => t
  .replace(/\b(20\d{6}[a-z]+)(?=["'`&])/g, `$1-${h}`)
  .replace(/(\.(?:js|css)\?v=\d{1,4})(?=["'`&])/g, `$1-${h}`);

/** Carimba os .html e .js da pasta. Devolve o código usado e quantos arquivos mudaram. */
export async function carimbar(raiz) {
  const soma = createHash('sha256');
  for (const f of await arquivos(raiz, /\.(js|css)$/)) soma.update(path.relative(raiz, f)).update('\0').update(await readFile(f)).update('\0');
  const codigo = soma.digest('hex').slice(0, 8); let mudou = 0;
  for (const f of await arquivos(raiz, /\.(html|js)$/)) {
    const t = await readFile(f, 'utf8'), n = carimbarTexto(t, codigo);
    if (n !== t) { await writeFile(f, n); mudou++; }
  }
  return { codigo, mudou };
}
