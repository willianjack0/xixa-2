// A taça é só da Copa dos Memes: "Todos os tempos" (Sobe.Desce), Ranking dos fiéis e o resto do site têm cada um o próprio ícone.
const test = require("node:test"), assert = require("node:assert"), fs = require("node:fs"), path = require("node:path");
const ler = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8"), common = ler("common.js");
const desenho = (k) => (new RegExp(`\\n ${k}:'(.*?)',\\n`).exec(common) || [])[1];
test("só a etiqueta de campeão da Copa usa a taça; os outros existem e são diferentes", () => {
  const usos = ["index.html", "album.html", "common.js", "boas-novas.js", "perfil.html", "memepedia.html", "linha-do-tempo.html"].flatMap((f) => [...ler(f).matchAll(/icon\("trofeu"\)|"trofeu"/g)].map(() => f));
  assert.deepStrictEqual(usos, ["common.js"]); assert.match(common, /t==="copa"\?icon\("trofeu"\)/);
  assert.strictEqual(new Set(["trofeu", "fieis", "grafico", "medalha", "clock", "star", "user"].map((k) => { assert.ok(desenho(k), k); return desenho(k); })).size, 7);
  assert.match(ler("index.html"), /\["sempre","grafico","Todos os tempos"\]/); assert.match(ler("index.html"), /data-ic="fieis"><\/i>Ranking dos fiéis/);
  assert.match(common, /ICONS\.ranking=ICONS\.medalha/, "o Pacote Ouro usa o nome antigo no banco");
  for (const f of ["index.html", "album.html", "common.js", "boas-novas.js"]) assert.doesNotMatch(ler(f).replace(/RETRO[^\n]*/g, ""), /icon\("ranking"\)|ic:"ranking"|data-ic="ranking"/, f);
});
