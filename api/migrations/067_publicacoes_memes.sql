-- 067 · Meme do acervo compartilhado no próprio perfil (pelo botão Compartilhar do player): vira uma publicação da pessoa.
--  Uma por meme e pessoa (compartilhar de novo sobe a publicação). Só o dono apaga. Só meme publicado.
-- Idempotente.
SET LOCAL lock_timeout = '5s';

CREATE TABLE IF NOT EXISTS publicacoes_memes (
  id          BIGSERIAL PRIMARY KEY,
  usuario_id  BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  meme_id     TEXT NOT NULL,
  legenda     TEXT CHECK (legenda IS NULL OR char_length(legenda) BETWEEN 1 AND 140),
  criado_em   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (usuario_id, meme_id)
);
CREATE INDEX IF NOT EXISTS publicacoes_memes_usuario_idx ON publicacoes_memes (usuario_id, criado_em DESC);
