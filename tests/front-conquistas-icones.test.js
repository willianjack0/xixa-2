// Emblemas das conquistas: cada conquista tem o seu ícone desenhado (sem emoji) e as raras ganham mais adornos e animações.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
let chromium = null;
for (const m of [process.env.PLAYWRIGHT_MODULE, "playwright"]) {
  if (!m) continue;
  try { ({ chromium } = require(m)); break; } catch { /* tenta o próximo */ }
}
const opts = { skip: chromium ? false : "playwright não instalado" };
const RAIZ = path.join(__dirname, "..");
const cat = fs.readFileSync(path.join(RAIZ, "api/conquistas/catalogo.js"), "utf8");
const itens = [...cat.matchAll(/^  c\('([^']*)', '[^']*', '[^']*', '[^']*', '([a-z]*)'/gm)].map((m) => ({ id: m[1], raridade: m[2], emoji: "⭐" }));

test("emblemas: ícone próprio para cada conquista, sem emoji, e mais vida quanto mais rara", { ...opts, timeout: 60000 }, async () => {
  assert.ok(itens.length >= 60);
  const b = await chromium.launch();
  try {
    const p = await b.newPage();
    await p.setContent("<html><body></body></html>");
    await p.addScriptTag({ path: path.join(RAIZ, "conquistas.js") });
    const r = await p.evaluate((it) => {
      const E = window.Conquistas.emblema, emoji = /\p{Extended_Pictographic}/u;
      const ico = (x, o) => { const d = document.createElement("div"); d.innerHTML = E(x, o); return d.querySelector(".cq-ico g:last-child").innerHTML; };
      const estrela = ico({ id: "nao-existe", raridade: "comum" });
      const sem = it.filter((x) => x.id !== "votos-20" && ico(x) === estrela).map((x) => x.id);
      const comEmoji = it.filter((x) => emoji.test(E(x)) || /<text/.test(E(x))).map((x) => x.id);
      const iguais = new Set(it.map((x) => ico(x))).size;
      const conta = (r) => { const d = document.createElement("div"); d.innerHTML = E({ id: "troca-1", raridade: r }); return d.querySelectorAll("svg > :not(defs) *, svg > :not(defs)").length - d.querySelectorAll(".cq-ico *").length; };
      const bloq = ico({ id: "troca-1", raridade: "rara" }, { bloqueada: true }) !== ico({ id: "troca-1", raridade: "rara" });
      return { sem, comEmoji, iguais, total: it.length, niveis: ["comum", "rara", "epica", "lendaria", "mitica"].map(conta), bloq };
    }, itens);
    assert.deepStrictEqual(r.sem, [], "conquistas sem ícone próprio");
    assert.deepStrictEqual(r.comEmoji, [], "emblemas com emoji ou texto");
    assert.ok(r.iguais >= r.total - 1, "ícones diferentes entre si");
    for (let i = 1; i < 5; i++) assert.ok(r.niveis[i] > r.niveis[i - 1], "mais adornos a cada raridade: " + r.niveis.join(","));
    assert.ok(r.bloq, "bloqueada mostra o cadeado");
  } finally { await b.close(); }
});
