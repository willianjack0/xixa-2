-- 107 · Retrospectiva do ano. Conta do zero a partir de 01/01/2027; aparece para a pessoa em 20/12 de cada ano.
--  retro_vistos:      cada meme aberto, verbete lido e tweet lido (nãotwitter) no ano, e quantas vezes (o conquistas_eventos só guarda a primeira vez de todas).
--  retrospectivas:    o resultado de cada pessoa, calculado uma vez no dia 20/12 (não muda depois) e o que ela já viu ou fechou.
--  publicacoes_retro: arte da retrospectiva que a pessoa publicou no próprio perfil (a arte é desenhada pelo site a partir dos dados).
--  retro_revisoes:    o aviso de 20/11 para revisar a retrospectiva antes de ela sair (uma vez por ano).
-- Idempotente.
SET LOCAL lock_timeout = '5s';

CREATE TABLE IF NOT EXISTS retro_vistos (
  usuario_id  BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  ano         SMALLINT NOT NULL,
  tipo        TEXT NOT NULL CHECK (tipo IN ('meme', 'verbete', 'tweet')),
  ref         TEXT NOT NULL CHECK (ref ~ '^[a-z0-9-]{1,80}$'),
  vezes       INT NOT NULL DEFAULT 1 CHECK (vezes > 0),
  ultima      TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (usuario_id, ano, tipo, ref)
);
CREATE INDEX IF NOT EXISTS retro_vistos_ano_idx ON retro_vistos (ano, tipo);

CREATE TABLE IF NOT EXISTS retrospectivas (
  usuario_id  BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  ano         SMALLINT NOT NULL,
  dados       JSONB NOT NULL,
  criada_em   TIMESTAMPTZ NOT NULL DEFAULT now(),
  aviso_em    TIMESTAMPTZ,  -- a janela da página inicial já abriu
  vista_em    TIMESTAMPTZ,  -- assistiu
  fechada_em  TIMESTAMPTZ,  -- fechou a faixa da página inicial
  PRIMARY KEY (usuario_id, ano)
);

CREATE TABLE IF NOT EXISTS publicacoes_retro (
  id          BIGSERIAL PRIMARY KEY,
  usuario_id  BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  ano         SMALLINT NOT NULL,
  tela        TEXT NOT NULL CHECK (tela IN ('resumo', 'vistos', 'ano', 'quem', 'acoes', 'tipo', 'todas')),
  visual      TEXT NOT NULL DEFAULT 'padrao' CHECK (visual ~ '^[a-z]{2,20}$'),
  criado_em   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (usuario_id, ano, tela),
  FOREIGN KEY (usuario_id, ano) REFERENCES retrospectivas(usuario_id, ano) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS publicacoes_retro_usuario_idx ON publicacoes_retro (usuario_id, criado_em DESC);

CREATE TABLE IF NOT EXISTS retro_revisoes (
  ano         SMALLINT PRIMARY KEY,
  avisado_em  TIMESTAMPTZ NOT NULL DEFAULT now()
);
