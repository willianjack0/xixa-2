// Regras do bafo: o mesmo monte e a mesma jogada dão sempre o mesmo resultado, a rara dificulta e o empate é decidido
const test = require("node:test"), assert = require("node:assert"); require("../bafo-regras.js"); const R = globalThis.BafoRegras;
const k = (...r) => r.map((x, i) => ({ id: x + i, r: x })), noMeio = (m, seed, n, d = 0) => { let resto = [...m]; const j = []; for (let i = 0; i < n; i++) { const a = R.alvo(resto, seed, i), pc = +(a.meio + d * a.zona / 2).toFixed(2), v = R.viram(resto, R.nivel(pc, a)); j.push(pc); resto = resto.filter((x) => !v.includes(x)); } return j; };
test("quanto mais rara a figurinha no monte, menor o dourado e mais rápido o giz; virou a rara, afrouxa", () => {
  const a = R.alvo(k("Lendário", "Comum"), 9, 0), b = R.alvo(k("Comum"), 9, 0); assert.ok(a.zona < b.zona && a.volta < b.volta); assert.strictEqual(a.meio, b.meio);
  for (let i = 1; i < 6; i++) assert.ok(R.ZONA[i] < R.ZONA[i - 1] && R.VOLTA[i] < R.VOLTA[i - 1]);
});
test("Lendário só vira com batida boa, Mítico só na mosca, e fora do dourado ninguém vira", () => {
  const m = k("Lendário", "Mítico"); assert.deepStrictEqual(R.viram(m, 1), []); assert.deepStrictEqual(R.viram(m, 2).map((x) => x.r), ["Lendário"]); assert.deepStrictEqual(R.viram(m, 3).map((x) => x.r), ["Mítico", "Lendário"]); assert.deepStrictEqual(R.viram(k("Comum"), 0), []);
});
test("a mesma semente e a mesma jogada refazem a partida igual", () => {
  const m = R.monte(k("Raro", "Comum", "Comum"), k("Raro", "Comum", "Comum"), 77), j = noMeio(m, 77, 3, .5); assert.deepStrictEqual(R.jogar(m, 77, j), R.jogar(m, 77, j)); assert.deepStrictEqual(R.monte(k("Raro"), k("Raro"), 5), R.monte(k("Raro"), k("Raro"), 5));
});
test("empate nos pontos: ganha quem bateu mais perto do meio; igual em tudo ou ninguém virou nada, empate de verdade", () => {
  const m = R.monte(k("Comum", "Comum", "Comum"), k("Comum", "Comum", "Comum"), 3), a = R.jogar(m, 3, noMeio(m, 3, 3, .45)), b = R.jogar(m, 3, noMeio(m, 3, 3, .6)); assert.strictEqual(a.pontos, b.pontos);
  assert.strictEqual(R.venceu(a, b), 1); assert.strictEqual(R.venceu(b, a), -1); assert.strictEqual(R.venceu(a, a), 0);
  const x = R.jogar(m, 3, [100, 100, 100]), y = R.jogar(m, 3, [5, 5, 5]); assert.strictEqual(x.pontos, 0); assert.strictEqual(R.venceu(x, y), 0); assert.strictEqual(R.venceu(a, x), 1);
});
test("o monte é o mesmo para os dois lados: quem encara vê as figurinhas nas mesmas posições, com os donos trocados", () => {
  const A = k("Raro", "Comum", "Comum").map((x) => ({ ...x, id: "a" + x.id })), B = k("Raro", "Comum", "Comum").map((x) => ({ ...x, id: "b" + x.id }));
  for (const seed of [1, 77, 90210, 2 ** 31 - 2]) { const um = R.monte(A, B, seed), outro = R.monte(B, A, seed, true); assert.deepStrictEqual(um.map((x) => x.id), outro.map((x) => x.id)); assert.ok(um.every((x, i) => x.dono !== outro[i].dono)); }
});
test("quem sai no meio nunca ganha no desempate: batida que faltou é o pior erro", () => {
  const m = R.monte(k("Comum"), k("Comum"), 8), boa = noMeio(m, 8, 1)[0], tres = R.monte(k("Raro", "Comum", "Comum"), k("Raro", "Comum", "Comum"), 8), j = noMeio(tres, 8, 3);
  assert.ok(boa > 0); const jogou = R.jogar(tres, 8, [j[0], 5, 5]), saiu = R.jogar(tres, 8, [j[0], 100, 100]); assert.strictEqual(jogou.pontos, saiu.pontos); assert.strictEqual(R.venceu(jogou, saiu), 1);
});
