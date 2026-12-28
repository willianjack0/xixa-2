// Otimiza a cópia do site que vai para a imagem do nginx (roda no Dockerfile, nunca no repositório):
// - minifica todo .js e .css do site no próprio lugar (mesmos nomes: o HTML e o ?v= continuam valendo).
//   Os scripts do site não são módulos: o esbuild não renomeia nomes globais (funções chamadas pelo HTML ficam iguais).
// - carimba o ?v= dos .js e .css com um código do conteúdo (versao.mjs), para ninguém ficar com arquivo velho no cache.
// - gera miniaturas WebP das imagens de memes/ em memes/p/<nome>.webp (480px de largura). O site pede a miniatura nas
//   grades e listas; se ela não existir (rodando local, sem build), cai sozinho na imagem original.
// Uso: node otimizar.mjs <pasta-do-site>
import { readdir, readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { transform } from 'esbuild';
import sharp from 'sharp';
import { carimbar } from './versao.mjs';

const RAIZ = path.resolve(process.argv[2] || '.');
const FORA = new Set(['node_modules', 'api', 'scripts', 'tests', 'docs', 'deploy', '.git', '.github', 'memes', 'sons', 'gatos', 'leitor-print']);

async function arquivos(dir, ext) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || FORA.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...await arquivos(p, ext));
    else if (ext.test(e.name)) out.push(p);
  }
  return out;
}

let antes = 0, depois = 0;
for (const f of await arquivos(RAIZ, /\.(js|css)$/)) {
  const src = await readFile(f, 'utf8');
  const loader = f.endsWith('.css') ? 'css' : 'js';
  // target esnext: não reescreve a sintaxe (só tira espaços, comentários e encurta nomes locais)
  const { code } = await transform(src, { loader, minify: true, target: 'esnext', legalComments: 'none', charset: 'utf8' });
  await writeFile(f, code);
  antes += Buffer.byteLength(src); depois += Buffer.byteLength(code);
}
console.log(`JS e CSS: ${(antes / 1024).toFixed(0)} KB → ${(depois / 1024).toFixed(0)} KB`);

const v = await carimbar(RAIZ);
console.log(`Versão dos arquivos: ${v.codigo} (${v.mudou} arquivos carimbados)`);

const MEMES = path.join(RAIZ, 'memes'), MINI = path.join(MEMES, 'p');
await mkdir(MINI, { recursive: true });
let n = 0, ia = 0, ib = 0;
for (const nome of await readdir(MEMES)) {
  if (!/\.(jpe?g|png|webp)$/i.test(nome)) continue;
  const orig = path.join(MEMES, nome), dest = path.join(MINI, nome.replace(/\.[^.]+$/, '') + '.webp');
  const buf = await sharp(orig).rotate().resize({ width: 480, withoutEnlargement: true }).webp({ quality: 74 }).toBuffer();
  await writeFile(dest, buf);
  ia += (await stat(orig)).size; ib += buf.length; n++;
}
console.log(`Miniaturas: ${n} imagens, ${(ia / 1024).toFixed(0)} KB → ${(ib / 1024).toFixed(0)} KB`);
