// Recorte do vídeo do X (video_corte): { y, h, H } inteiros dentro dos limites, ou null.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { corteXOuNulo, lerCampos, ESQUEMA_MEME } from '../lib/acervo-validacao.js';

test('video_corte: aceita { y, h, H } válido e null; recusa o resto', () => {
  assert.deepEqual(corteXOuNulo({ y: 158, h: 281, H: 568, lixo: 1 }), { y: 158, h: 281, H: 568 });
  assert.equal(corteXOuNulo(null), null);
  assert.equal(corteXOuNulo(''), null);
  for (const v of [{ y: 1.5, h: 281, H: 568 }, { y: 10, h: 20, H: 568 }, { y: 400, h: 281, H: 568 }, [1, 2, 3], 'x', { y: -1, h: 100, H: 500 }]) {
    assert.throws(() => corteXOuNulo(v), undefined, JSON.stringify(v));
  }
  const { dados, erros } = lerCampos({ video_corte: { y: 86, h: 499, H: 714 } }, ESQUEMA_MEME);
  assert.deepEqual(erros, {}); assert.deepEqual(dados.video_corte, { y: 86, h: 499, H: 714 });
});
