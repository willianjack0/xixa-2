// Páginas legais: existem, têm título/canonical, linkam entre si e o rodapé aponta para elas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ler = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

for (const [arq, titulo, outra] of [['privacidade.html', 'Política de privacidade', 'termos.html'], ['termos.html', 'Termos de uso', 'privacidade.html']]) {
  test(`${arq}: título, canonical, link para a outra página e sem rastreio`, () => {
    const h = ler(arq);
    assert.match(h, new RegExp(`<title>${titulo} · NÃO SALVO</title>`));
    assert.ok(h.includes(`<link rel="canonical" href="https://naosalvo.fishlab.com.br/${arq}">`));
    assert.ok(h.includes(`href="${outra}"`));
    assert.doesNotMatch(h, /noindex/);
    assert.match(h, /<h1>/);
  });
}

test('rodapé liga as duas páginas legais', () => {
  const c = ler('common.js');
  assert.ok(c.includes('href="privacidade.html"') && c.includes('href="termos.html"'));
});

test('guia da API pública: título, canonical, linkado da privacidade e dos termos', () => {
  const h = ler('desenvolvedores.html');
  assert.match(h, /<title>API pública do acervo · NÃO SALVO<\/title>/);
  assert.ok(h.includes('<link rel="canonical" href="https://naosalvo.fishlab.com.br/desenvolvedores.html">'));
  assert.match(h, /<h1>/); assert.doesNotMatch(h, /noindex/);
  assert.ok(h.includes('href="privacidade.html#api"'));
  assert.ok(ler('privacidade.html').includes('href="desenvolvedores.html"'));
  assert.ok(ler('termos.html').includes('href="desenvolvedores.html"'));
  assert.ok(ler('api/routes/og.js').includes("'/desenvolvedores.html'"), 'no sitemap');
});

test('limites escritos no guia e na privacidade batem com o código da API', () => {
  const api = ler('api/routes/acervo.js'), guia = ler('desenvolvedores.html'), priv = ler('privacidade.html');
  const num = (re) => Number(api.match(re)[1]);
  const porMin = num(/'API_PUBLICA_POR_MINUTO', (\d+)/), busca = num(/'API_BUSCA_POR_MINUTO', (\d+)/);
  const listaMax = num(/LISTA_MAX: (\d+)/), listaPadrao = num(/LISTA_PADRAO: (\d+)/), buscaMax = num(/BUSCA_MAX: (\d+)/), buscaPadrao = num(/BUSCA_PADRAO: (\d+)/);
  assert.ok(guia.includes(`<b>${porMin} requisições por minuto</b>`) && guia.includes(`<b>${busca} buscas por minuto</b>`));
  assert.ok(guia.includes(`<b>Até ${listaMax} memes por resposta</b> na lista (padrão ${listaPadrao}) e <b>até ${buscaMax}</b> na busca (padrão ${buscaPadrao})`));
  assert.ok(priv.includes(`até ${porMin} requisições por minuto (até ${busca} delas de busca)`) && priv.includes(`no máximo ${listaMax} memes (${buscaMax} na busca)`));
});

test('privacidade cita só o que o código faz: login com identify, sessão de 30/90 dias, IP por 3 dias', () => {
  const h = ler('privacidade.html');
  assert.match(h, /30 dias/); assert.match(h, /90 dias/);
  assert.match(h, /não recebemos e-mail nem senha/i);
  assert.match(ler('api/auth/sessao.js'), /VIDA_DA_SESSAO = 30 \* DIA/);
  assert.match(ler('api/auth/sessao.js'), /LIMITE_ABSOLUTO = 90 \* DIA/);
  assert.match(ler('api/lib/limpeza.js'), /MANTER_DIAS = 2/);
});
