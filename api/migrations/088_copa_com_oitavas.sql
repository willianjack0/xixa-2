-- Copa dos Memes com oitavas: 16 memes e uma rodada por semana (oitavas, quartas, semifinal e final; quatro semanas).
-- "fases" guarda quantas rodadas aquela copa tem: as antigas (8 memes, duas semanas) seguem com 3, para o histórico e as etiquetas não mudarem.
ALTER TABLE copas ADD COLUMN fases SMALLINT NOT NULL DEFAULT 3 CHECK (fases IN (3, 4));
ALTER TABLE copas ALTER COLUMN fases SET DEFAULT 4;
ALTER TABLE copa_jogos DROP CONSTRAINT IF EXISTS copa_jogos_fase_check;
ALTER TABLE copa_jogos ADD CONSTRAINT copa_jogos_fase_check CHECK (fase BETWEEN 1 AND 4);
COMMENT ON COLUMN copa_jogos.fase IS 'com 4 fases: 1 oitavas, 2 quartas, 3 semifinal, 4 final; com 3 (copas antigas): 1 quartas, 2 semifinal, 3 final';

-- A copa que está no ar, se ainda está na primeira fase, vira a nova: os 4 jogos dela (com os votos já dados) são metade das oitavas,
-- entram mais 4 jogos e a semana das oitavas começa a contar hoje. Se já passou da primeira fase, termina como começou.
DO $$
DECLARE c BIGINT; novos TEXT[];
BEGIN
  SELECT k.id INTO c FROM copas k WHERE k.fechada_em IS NULL
     AND NOT EXISTS (SELECT 1 FROM copa_jogos j WHERE j.copa_id = k.id AND (j.fase > 1 OR j.vencedor IS NOT NULL)) ORDER BY k.id DESC LIMIT 1;
  IF c IS NULL THEN RETURN; END IF;
  SELECT array_agg(id) INTO novos FROM (
    SELECT s.id FROM (
      SELECT m.id FROM memes m
       WHERE m.status = 'publicado' AND m.cuidado_tipo IS NULL
         AND (EXISTS (SELECT 1 FROM midias md WHERE md.meme_id = m.id AND md.tipo = 'imagem') OR m.youtube_id IS NOT NULL)
         AND NOT EXISTS (SELECT 1 FROM videos_bloqueados vb WHERE vb.meme_id = m.id AND vb.youtube_id = m.youtube_id)
         AND NOT EXISTS (SELECT 1 FROM copa_jogos j WHERE m.id IN (j.meme_a, j.meme_b))
       ORDER BY (SELECT coalesce(sum(e.total), 0) FROM eventos_meme_dia e WHERE e.meme_id = m.id) DESC, random() LIMIT 160) s
     ORDER BY random() LIMIT 8) n;
  IF coalesce(array_length(novos, 1), 0) < 8 THEN RETURN; END IF;
  INSERT INTO copa_jogos (copa_id, fase, ordem, meme_a, meme_b)
    SELECT c, 1, 4 + i, novos[i * 2 - 1], novos[i * 2] FROM generate_series(1, 4) i;
  UPDATE copas SET fases = 4, inicio = (now() AT TIME ZONE 'America/Sao_Paulo')::date WHERE id = c;
END $$;
