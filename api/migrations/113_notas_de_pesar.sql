-- 113 · Nota de pesar: quando alguém da Memepédia morre, a equipe publica uma homenagem em tela cheia que aparece uma vez para cada
-- visitante. Uma por pessoa; sai do ar sozinha em termina_em. Sem data de falecimento no cadastro (personalidades.faleceu_em) ela não aparece.
CREATE TABLE IF NOT EXISTS notas_pesar (
  id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  personalidade_id TEXT NOT NULL UNIQUE REFERENCES personalidades(id) ON DELETE CASCADE,
  tratamento       TEXT NOT NULL CHECK (tratamento IN ('ela', 'ele', 'nome')), -- nome = sem pronome
  foto             TEXT,           -- só para a nota; NULL = a do cadastro
  foto_ajuste      JSONB,          -- { x, y, z } na moldura em arco; NULL = automático
  causa            TEXT,
  info             TEXT,
  mensagem         TEXT,           -- NULL = a mensagem padrão (nota-pesar.js)
  memes            TEXT[] NOT NULL DEFAULT '{}' CHECK (cardinality(memes) <= 4), -- escolhidos à mão, na ordem
  noticia          TEXT,           -- link da fonte: só a equipe vê
  dias             INT NOT NULL DEFAULT 7 CHECK (dias BETWEEN 1 AND 30),
  publicada_em     TIMESTAMPTZ NOT NULL DEFAULT now(),
  termina_em       TIMESTAMPTZ NOT NULL,
  atualizada_em    TIMESTAMPTZ NOT NULL DEFAULT now()
);
