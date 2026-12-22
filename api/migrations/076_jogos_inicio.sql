-- Jogos da página inicial: Juízo Final (10 memes por semana), Que ano foi isso? (recorde de cada pessoa) e Copa dos Memes (8 a cada duas semanas).
-- Os votos ficam escondidos até a campanha (ou a fase) fechar; quem acertou ganha XP no fechamento (motivos 'juizo' e 'copa' no razão).
CREATE TABLE juizo_memes (
  dia        DATE NOT NULL,           -- dia em que a campanha de 7 dias começou
  ordem      SMALLINT NOT NULL,
  meme_id    TEXT NOT NULL REFERENCES memes(id) ON DELETE CASCADE,
  salvo      INTEGER,                 -- totais gravados no fechamento
  nao_salvo  INTEGER,
  fechado_em TIMESTAMPTZ,
  PRIMARY KEY (dia, meme_id)
);
CREATE INDEX juizo_memes_abertos_idx ON juizo_memes (dia) WHERE fechado_em IS NULL;
-- quem = 'u:<id>' (conta) ou 'v:<hash>' (visitante sem login; o hash muda a cada campanha e é apagado quando ela fecha)
CREATE TABLE juizo_votos (
  dia        DATE NOT NULL,
  meme_id    TEXT NOT NULL,
  quem       TEXT NOT NULL,
  usuario_id BIGINT REFERENCES usuarios(id) ON DELETE CASCADE,
  salvo      BOOLEAN NOT NULL,
  criado_em  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (dia, meme_id, quem),
  FOREIGN KEY (dia, meme_id) REFERENCES juizo_memes(dia, meme_id) ON DELETE CASCADE
);
CREATE INDEX juizo_votos_usuario_idx ON juizo_votos (usuario_id, dia) WHERE usuario_id IS NOT NULL;

CREATE TABLE ano_partidas (
  id         BIGSERIAL PRIMARY KEY,
  usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  dia        DATE NOT NULL,
  pontos     INTEGER NOT NULL CHECK (pontos BETWEEN 0 AND 1000000),
  acertos    INTEGER NOT NULL CHECK (acertos BETWEEN 0 AND 10000),
  criado_em  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ano_partidas_usuario_idx ON ano_partidas (usuario_id, dia DESC);

CREATE TABLE copas (
  id         BIGSERIAL PRIMARY KEY,
  inicio     DATE NOT NULL UNIQUE,    -- 14 dias: quartas 5, semifinal 4, final 5
  campeao    TEXT,
  fechada_em TIMESTAMPTZ
);
CREATE TABLE copa_jogos (
  copa_id  BIGINT NOT NULL REFERENCES copas(id) ON DELETE CASCADE,
  fase     SMALLINT NOT NULL CHECK (fase BETWEEN 1 AND 3), -- 1 quartas, 2 semifinal, 3 final
  ordem    SMALLINT NOT NULL,
  meme_a   TEXT NOT NULL,
  meme_b   TEXT NOT NULL,
  votos_a  INTEGER,
  votos_b  INTEGER,
  vencedor TEXT,
  PRIMARY KEY (copa_id, fase, ordem)
);
CREATE TABLE copa_votos (
  copa_id    BIGINT NOT NULL,
  fase       SMALLINT NOT NULL,
  ordem      SMALLINT NOT NULL,
  usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  meme_id    TEXT NOT NULL,
  criado_em  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (copa_id, fase, ordem, usuario_id),
  FOREIGN KEY (copa_id, fase, ordem) REFERENCES copa_jogos(copa_id, fase, ordem) ON DELETE CASCADE
);
CREATE INDEX copa_votos_usuario_idx ON copa_votos (usuario_id, copa_id);
-- o prêmio de cada dia/jogo só entra uma vez, mesmo que o fechamento seja repetido
CREATE UNIQUE INDEX eventos_xp_unico_jogos_idx ON eventos_xp (usuario_id, motivo, ref) WHERE motivo IN ('juizo', 'copa');
-- etiquetas dos memes (campeão da Copa, sobreviveu ao Juízo Final) saem direto destas tabelas, na listagem do acervo
CREATE INDEX juizo_memes_meme_idx ON juizo_memes (meme_id);
CREATE INDEX copas_campeao_idx ON copas (campeao) WHERE campeao IS NOT NULL;
