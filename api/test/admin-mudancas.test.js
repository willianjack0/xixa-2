// Aba Mudanças do admin: GET /api/admin/mudancas entrega o histórico gerado do git (data/mudancas.json), só para admin.
// Sem banco real (pool falso só responde o papel).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { servidor } from './helpers.js';

const pool = (papel) => ({ query: async (sql) => (/SELECT papel FROM usuarios/.test(sql) ? { rows: [{ papel }], rowCount: 1 } : { rows: [], rowCount: 0 }) });
const logado = async (req) => (req.headers['x-test-user'] ? { id: 7, apelido: 'adm', banido: false, via: 'stub' } : null);
const H = { 'X-Test-User': 'adm' };

test('admin recebe a lista de mudanças: título, tipo, quem fez, data e commits', async () => {
  const s = await servidor(pool('admin'), { autenticar: logado });
  const r = await s.get('/api/admin/mudancas', { headers: H });
  assert.equal(r.status, 200);
  assert.ok(Array.isArray(r.json.itens) && r.json.itens.length > 0);
  assert.equal(r.json.total, r.json.itens.length);
  for (const m of r.json.itens.slice(0, 30)) {
    assert.ok(['novidade', 'correcao', 'ajuste'].includes(m.tipo), m.tipo);
    assert.ok(m.titulo && m.autor && !isNaN(Date.parse(m.data)), JSON.stringify(m).slice(0, 200));
    assert.ok(Array.isArray(m.commits) && m.commits.length > 0);
  }
  // do mais novo para o mais antigo
  const datas = r.json.itens.map((m) => Date.parse(m.data));
  assert.deepEqual(datas, [...datas].sort((a, b) => b - a));
  await s.fechar();
});

test('quem não é admin não vê (401 sem login, 403 para moderador)', async () => {
  const s1 = await servidor(pool('admin'), { autenticar: logado });
  assert.equal((await s1.get('/api/admin/mudancas')).status, 401);
  await s1.fechar();
  const s2 = await servidor(pool('moderador'), { autenticar: logado });
  assert.ok([401, 403].includes((await s2.get('/api/admin/mudancas', { headers: H })).status));
  await s2.fechar();
});

test('o gerador lê um repositório git: PR vira mudança com autor, colaboradores e data do merge; commit direto também entra', () => {
  const dir = mkdtempSync(join(tmpdir(), 'mud-'));
  const g = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8', env: { ...process.env, GIT_COMMITTER_NAME: 'willianjack0', GIT_COMMITTER_EMAIL: 'w@x', GIT_AUTHOR_DATE: '2026-01-01T10:00:00Z', GIT_COMMITTER_DATE: '2026-01-01T10:00:00Z' } });
  const c = (autor, msg) => g('-c', 'user.name=' + autor, '-c', 'user.email=a@b', 'commit', '-q', '--allow-empty', '-m', msg);
  g('init', '-q', '-b', 'main'); c('willianjack0', 'feat: começo do site');
  g('checkout', '-q', '-b', 'dev'); g('checkout', '-q', '-b', 'feat/sininho');
  c('Subversivo', 'Notificações no topo'); c('willianjack0', 'ajuste de teste');
  g('checkout', '-q', 'dev');
  g('-c', 'user.name=willianjack0', '-c', 'user.email=w@x', 'merge', '-q', '--no-ff', 'feat/sininho', '-m', 'Merge pull request #7 from Subversivo011/feat/sininho', '-m', 'Feat/Notificações (sininho)');
  c('willianjack0', 'fix: corrige rodapé direto no dev');
  const saida = join(dir, 'mudancas.json');
  const gerador = fileURLToPath(new URL('../../scripts/gerar-mudancas.mjs', import.meta.url));
  // roda o gerador "de dentro" do repositório falso (ele usa a pasta acima do script como raiz): copia o script para lá
  execFileSync('mkdir', ['-p', join(dir, 'scripts')]);
  execFileSync('cp', [gerador, join(dir, 'scripts', 'gerar-mudancas.mjs')]);
  execFileSync(process.execPath, [join(dir, 'scripts', 'gerar-mudancas.mjs'), saida], { cwd: dir });
  const d = JSON.parse(readFileSync(saida, 'utf8'));
  const pr = d.itens.find((m) => m.pr === 7);
  assert.ok(pr, 'PR #7 na lista');
  assert.equal(pr.tipo, 'novidade'); assert.equal(pr.autor, 'Subversivo011'); assert.equal(pr.titulo, 'Notificações (sininho)');
  assert.deepEqual(pr.colaboradores, ['willianjack0']);
  assert.equal(pr.commits.length, 2);
  assert.equal(pr.no_ar, null, 'só no dev: ainda não está no ar');
  const direto = d.itens.find((m) => m.titulo === 'Corrige rodapé direto no dev');
  assert.ok(direto && direto.tipo === 'correcao' && direto.pr === null);
  const inicio = d.itens.find((m) => m.titulo === 'Começo do site');
  assert.ok(inicio && inicio.no_ar, 'o que está na main está no ar');
});
