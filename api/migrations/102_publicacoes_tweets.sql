-- 102 · Tweet do nãotwitter compartilhado no próprio perfil (botão Retweetar): vira uma publicação da pessoa.
--  Uma por tweet e pessoa (compartilhar de novo sobe a publicação). Só o dono apaga. Só tweet publicado.
-- Idempotente.
SET LOCAL lock_timeout = '5s';

CREATE TABLE IF NOT EXISTS publicacoes_tweets (
  id          BIGSERIAL PRIMARY KEY,
  usuario_id  BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  tweet_id    BIGINT NOT NULL REFERENCES tweets(id) ON DELETE CASCADE,
  legenda     TEXT CHECK (legenda IS NULL OR char_length(legenda) BETWEEN 1 AND 140),
  criado_em   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (usuario_id, tweet_id)
);
CREATE INDEX IF NOT EXISTS publicacoes_tweets_usuario_idx ON publicacoes_tweets (usuario_id, criado_em DESC);
