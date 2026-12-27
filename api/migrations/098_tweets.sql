-- nãotwitter: tweets que marcaram a internet, com página própria (/tweets e /tweet/<id>).
-- modo "link": os dados vêm do serviço oficial do X (oEmbed); "print": a pessoa preenche olhando o print.
-- conferido = os dados vieram mesmo do X (o que foi digitado à mão fica falso).
CREATE TABLE IF NOT EXISTS tweets (
  id               BIGSERIAL PRIMARY KEY,
  post_id          TEXT UNIQUE CHECK (post_id IS NULL OR post_id ~ '^[0-9]{1,25}$'), -- número do post no endereço dele
  url              TEXT,
  modo             TEXT NOT NULL CHECK (modo IN ('link', 'print')),
  usuario          TEXT NOT NULL CHECK (usuario ~ '^[A-Za-z0-9_]{1,15}$'),           -- o @, sem o @
  nome             TEXT NOT NULL CHECK (char_length(nome) BETWEEN 1 AND 80),
  texto            TEXT NOT NULL DEFAULT '' CHECK (char_length(texto) <= 4000),
  data             DATE NOT NULL CHECK (data >= '2006-03-21'),                        -- dia do primeiro tweet do mundo
  precisao         TEXT NOT NULL DEFAULT 'dia' CHECK (precisao IN ('dia', 'mes', 'ano')), -- print sem data: só o mês, ou por volta do ano
  citado           JSONB,                                                             -- tweet comentado dentro deste: { nome, usuario, texto }
  contexto         TEXT CHECK (char_length(contexto) BETWEEN 1 AND 1500),              -- opcional: a história por trás, no botão "Ver contexto"
  apagado          BOOLEAN NOT NULL DEFAULT false,                                    -- carimbo "Apagado, mas não esquecido"
  conferido        BOOLEAN NOT NULL DEFAULT false,
  adulto           BOOLEAN NOT NULL DEFAULT false,                                    -- +18: fica coberto até a pessoa escolher ver
  nao_oficial      BOOLEAN NOT NULL DEFAULT false,                                    -- perfil que usava o nome de um famoso sem ser dele
  tem_imagem       BOOLEAN NOT NULL DEFAULT false,                                    -- o tweet tem imagem ou vídeo no X, mesmo que não esteja aqui
  foto             TEXT,                                                              -- foto do perfil no Twitter
  imagem           TEXT,                                                              -- imagem que veio no tweet
  imagem_largura   INT,
  imagem_altura    INT,
  print            TEXT,
  so_print         BOOLEAN NOT NULL DEFAULT false,                                    -- resposta ou discussão: mostra o print inteiro no lugar do texto
  personalidade_id TEXT REFERENCES personalidades(id) ON UPDATE CASCADE ON DELETE SET NULL, -- quem escreveu
  memes            TEXT[] NOT NULL DEFAULT '{}',
  categorias       TEXT[] NOT NULL DEFAULT '{}',                                      -- além de "Tweets", que vale para todos e não se grava
  lugar_de         TEXT UNIQUE REFERENCES memes(id) ON UPDATE CASCADE ON DELETE SET NULL, -- meme que era o print deste tweet: abre o tweet no lugar da imagem
  status           TEXT NOT NULL DEFAULT 'publicado' CHECK (status IN ('publicado', 'oculto')),
  enviado_por      BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
  criado_em        TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (texto <> '' OR imagem IS NOT NULL OR print IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS tweets_lista_idx ON tweets (status, data DESC, id DESC);
CREATE INDEX IF NOT EXISTS tweets_usuario_idx ON tweets (lower(usuario), id DESC);

-- o envio de tweet entra na mesma fila dos memes
ALTER TABLE envios DROP CONSTRAINT IF EXISTS envios_tipo_check;
ALTER TABLE envios ADD CONSTRAINT envios_tipo_check CHECK (tipo IN ('video', 'imagem', 'tweet'));
ALTER TABLE envios ADD COLUMN IF NOT EXISTS tweet JSONB;
-- marca da conquista "Só tuitada Violenta!" (abriu o nãotwitter)
ALTER TABLE conquistas_eventos DROP CONSTRAINT IF EXISTS conquistas_eventos_tipo_check;
ALTER TABLE conquistas_eventos ADD CONSTRAINT conquistas_eventos_tipo_check
  CHECK (tipo IN ('meme', 'verbete', 'ano', 'perfil', 'pagina404', 'konami', 'sobre', 'mesa', 'noturno', 'decada', 'aleatorio', 'ala', 'categoria', 'compartilhou', 'todosanos', 'todosfim',
    'pessoa', 'tv', 'tvtodas', 'tv30', 'buscavazia', 'parado', 'tweets'));

ALTER TABLE envios ADD COLUMN IF NOT EXISTS tweet_id BIGINT REFERENCES tweets(id) ON DELETE SET NULL;
