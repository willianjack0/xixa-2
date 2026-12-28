-- 104 · Recusa por duplicidade diz de qual: um meme do site, um tweet do nãotwitter ou um envio que chegou antes e ainda está na fila.
--  Cada voto guarda o que a pessoa apontou; o envio guarda o que valeu na decisão (é o que quem enviou vê). Idempotente.
SET LOCAL lock_timeout = '5s';

ALTER TABLE votos_moderacao
  ADD COLUMN IF NOT EXISTS dup_meme  TEXT   REFERENCES memes(id)  ON UPDATE CASCADE ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS dup_tweet BIGINT REFERENCES tweets(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS dup_envio BIGINT REFERENCES envios(id) ON DELETE SET NULL;
ALTER TABLE envios
  ADD COLUMN IF NOT EXISTS dup_meme  TEXT   REFERENCES memes(id)  ON UPDATE CASCADE ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS dup_tweet BIGINT REFERENCES tweets(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS dup_envio BIGINT REFERENCES envios(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS envios_dup_envio_idx ON envios (dup_envio) WHERE dup_envio IS NOT NULL;
