-- 065 · Conquista compartilhada no próprio perfil (como a figurinha do álbum): vira uma publicação da pessoa.
--  Uma por conquista e pessoa (compartilhar de novo sobe a publicação). Só o dono apaga. Só conquista que a pessoa ganhou.
-- Idempotente.
SET LOCAL lock_timeout = '5s';

CREATE TABLE IF NOT EXISTS publicacoes_conquistas (
  id            BIGSERIAL PRIMARY KEY,
  usuario_id    BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  conquista_id  TEXT NOT NULL,
  legenda       TEXT CHECK (legenda IS NULL OR char_length(legenda) BETWEEN 1 AND 140),
  criado_em     TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (usuario_id, conquista_id)
);
CREATE INDEX IF NOT EXISTS publicacoes_conquistas_usuario_idx ON publicacoes_conquistas (usuario_id, criado_em DESC);
