// Menu do site: todas as páginas (menos o álbum, que tem menu próprio) usam o mesmo menu completo do início.
// Roda com arquivo explícito: node --test tests/front-menu-site.test.js
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const RAIZ = path.join(__dirname, "..");
const ler = (f) => fs.readFileSync(path.join(RAIZ, f), "utf8");

test("menuSite: os mesmos itens do início (Categorias, Aleatório, Ranking; a Moderação fica no menu do gatinho) com endereços que o início entende", () => {
  const js = ler("common.js"), i = js.indexOf("function menuSite("), f = js.indexOf("\n]}", i) + 3;
  assert.ok(i > 0, "menuSite existe");
  const ctx = vm.createContext({}); vm.runInContext(js.slice(i, f) + ";this.m=menuSite;", ctx);
  const itens = ctx.m([{ k: "trocas", label: "Trocas", href: "trocas.html" }]).filter((x) => !x.sp);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(itens.map((x) => x.k))), ["inicio", "tl", "cat", "rand", "rank", "wiki", "album", "trocas", "send"]);
  const idx = ler("index.html");
  for (const x of itens.filter((y) => /^index\.html#/.test(y.href))) {
    const h = x.href.split("#")[1];
    assert.match(idx, new RegExp(`\\[[^\\]]*"${h}"[^\\]]*\\]\\.includes\\(h\\)`), "o início abre #" + h);
  }
});

test("páginas do site usam menuSite; o álbum continua com o menu próprio", () => {
  for (const p of ["memepedia.html", "linha-do-tempo.html", "perfil.html", "trocas.html", "404.html", "enviar-arte.html", "roteiro-teste.html", "privacidade.html", "sobre.html", "termos.html"]) {
    assert.match(ler(p), /renderHeader\("[^"]+",\{sub:menuSite\(/, p);
  }
  assert.ok(!/menuSite\(/.test(ler("album.html")), "álbum tem menu próprio");
  assert.match(ler("trocas.html"), /menuSite\(\[\{k:"trocas"/);
});
