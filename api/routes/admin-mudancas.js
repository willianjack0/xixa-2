// GET /api/admin/mudancas: o "patch notes" do site para a aba Mudanças do painel (só admin: o roteador já exige).
// Os dados vêm de data/mudancas.json, gerado do histórico do git por scripts/gerar-mudancas.mjs
// (o workflow de publicação gera de novo a cada deploy; o arquivo no repositório é só a última foto).
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { send } from '../lib/http.js';

const ARQUIVO = fileURLToPath(new URL('../data/mudancas.json', import.meta.url));
let cache = null; // { mtime, dados }

export async function lerMudancas(arquivo = ARQUIVO) {
  const st = await stat(arquivo);
  if (cache && cache.arquivo === arquivo && cache.mtime === st.mtimeMs) return cache.dados;
  const dados = JSON.parse(await readFile(arquivo, 'utf8'));
  cache = { arquivo, mtime: st.mtimeMs, dados };
  return dados;
}

export default function registrar(r) {
  r.get('/api/admin/mudancas', async ({ res }) => {
    try {
      const d = await lerMudancas();
      return send(res, 200, { gerado_em: d.gerado_em || null, total: Array.isArray(d.itens) ? d.itens.length : 0, itens: Array.isArray(d.itens) ? d.itens : [] });
    } catch (e) {
      if (e && e.code === 'ENOENT') return send(res, 200, { gerado_em: null, total: 0, itens: [] });
      return send(res, 500, { erro: 'Não consegui ler o histórico de mudanças.' });
    }
  });
}
