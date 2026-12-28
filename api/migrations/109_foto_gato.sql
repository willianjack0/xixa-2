-- 109 · Foto de gato de cada pessoa na linha do tempo (imersão ligada). Quem tem meme no site ganha um número só dela;
-- o número vira a foto (GATOS_USU, em linha-imersiva.js). O número não muda e não se repete.
-- Idempotente.
SET LOCAL lock_timeout = '5s';

ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS foto_gato INT CHECK (foto_gato > 0);
CREATE UNIQUE INDEX IF NOT EXISTS usuarios_foto_gato_idx ON usuarios (foto_gato) WHERE foto_gato IS NOT NULL;

-- quem já tem meme no site: na ordem em que chegou
WITH base AS (SELECT COALESCE(max(foto_gato), 0) AS n FROM usuarios),
     fila AS (SELECT e.usuario_id, row_number() OVER (ORDER BY min(e.id)) AS i
                FROM envios e JOIN usuarios u ON u.id = e.usuario_id AND u.foto_gato IS NULL
               WHERE e.meme_id IS NOT NULL GROUP BY e.usuario_id)
UPDATE usuarios u SET foto_gato = base.n + fila.i FROM fila, base WHERE u.id = fila.usuario_id;

-- daqui para a frente: no primeiro meme aprovado, o menor número livre
CREATE OR REPLACE FUNCTION dar_foto_gato() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.meme_id IS NULL OR NEW.usuario_id IS NULL
     OR NOT EXISTS (SELECT 1 FROM usuarios WHERE id = NEW.usuario_id AND foto_gato IS NULL) THEN RETURN NULL; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('foto_gato'));
  UPDATE usuarios SET foto_gato = (
      SELECT min(n) FROM generate_series(1, (SELECT count(foto_gato) + 1 FROM usuarios)::int) n
       WHERE NOT EXISTS (SELECT 1 FROM usuarios x WHERE x.foto_gato = n))
   WHERE id = NEW.usuario_id AND foto_gato IS NULL;
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS envios_foto_gato ON envios;
CREATE TRIGGER envios_foto_gato AFTER INSERT OR UPDATE OF meme_id ON envios FOR EACH ROW EXECUTE FUNCTION dar_foto_gato();
