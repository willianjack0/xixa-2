// Versões que são memes próprios (funk, remix, paródia… de outro meme): memes.versao_de aponta para o original.
// Só existe um nível: escolher uma versão como "original" liga ao original dela; quem já tem versões não pode virar versão.
import { Erro422 } from './acervo-validacao.js';

/** Id do original de verdade (se `alvo` já é versão, o original dele). Lança Erro422 se não existe ou foi removido. */
export async function originalDe(db, alvo) {
  const { rows: [o] } = await db.query("SELECT id, versao_de, status FROM memes WHERE id = $1", [alvo]);
  if (!o || o.status === 'removido') throw new Erro422('esse meme não existe no acervo');
  return o.versao_de || o.id;
}

/** Confere versao_de/versao_tipo do corpo e completa `dados` (no lugar) antes de gravar o meme `id`. Lança Erro422. */
export async function conferirVersao(db, id, dados) {
  if (dados.versao_de === undefined) return;
  if (dados.versao_de === null) { dados.versao_tipo = null; return; }
  const original = await originalDe(db, dados.versao_de);
  if (original === id) throw new Erro422('um meme não pode ser versão dele mesmo');
  if ((await db.query('SELECT 1 FROM memes WHERE versao_de = $1 LIMIT 1', [id])).rowCount) throw new Erro422('este meme já tem versões: ele é um original');
  dados.versao_de = original;
  if (dados.versao_tipo == null) dados.versao_tipo = 'outra';
}
