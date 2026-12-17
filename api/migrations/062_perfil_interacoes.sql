-- Perfil: visitas de verdade e interações simples entre as pessoas, cada uma no jeito da rede escolhida no perfil.
-- perfil_visitas: uma linha por visitante por dia (o dono não conta). O contador da home page anos 90 é o total;
--                 "visitas hoje" (Fotolog, Flogão) é a contagem do dia.
-- perfil_notas:   Confiável, Legal e Sexy do Orkut (0 a 3 cada), uma avaliação por pessoa (pode mudar). A média aparece no perfil.
-- perfil_marcas:  liga/desliga (virar fã, seguir, curtir, adicionar aos amigos, aos favoritos). Contagem pública.
-- perfil_toques:  ação que avisa a pessoa (cutucar, chamar a atenção, uh-oh, sorrir). Vai para o sininho dela.
CREATE TABLE IF NOT EXISTS perfil_visitas (
  dono_id      BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  visitante_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  dia          DATE NOT NULL DEFAULT (now() AT TIME ZONE 'America/Sao_Paulo')::date,
  PRIMARY KEY (dono_id, visitante_id, dia)
);
CREATE INDEX IF NOT EXISTS perfil_visitas_dia_idx ON perfil_visitas (dono_id, dia);
CREATE INDEX IF NOT EXISTS perfil_visitas_limpeza_idx ON perfil_visitas (dia);
-- perfil_visitas_total: o contador da home page anos 90. As linhas de perfil_visitas (quem visitou quem, por dia) são
-- apagadas depois de 90 dias (api/lib/limpeza.js); o total acumulado fica aqui, sem dizer quem visitou.
CREATE TABLE IF NOT EXISTS perfil_visitas_total (
  dono_id BIGINT PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
  total   BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS perfil_notas (
  dono_id       BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  autor_id      BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  confiavel     SMALLINT NOT NULL DEFAULT 0 CHECK (confiavel BETWEEN 0 AND 3),
  legal         SMALLINT NOT NULL DEFAULT 0 CHECK (legal BETWEEN 0 AND 3),
  sexy          SMALLINT NOT NULL DEFAULT 0 CHECK (sexy BETWEEN 0 AND 3),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (dono_id, autor_id),
  CHECK (dono_id <> autor_id)
);

CREATE TABLE IF NOT EXISTS perfil_marcas (
  dono_id   BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  autor_id  BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  tipo      TEXT NOT NULL CHECK (tipo IN ('fa', 'seguir', 'curtir', 'amigo', 'favorito')),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (dono_id, autor_id, tipo),
  CHECK (dono_id <> autor_id)
);

CREATE TABLE IF NOT EXISTS perfil_toques (
  id        BIGSERIAL PRIMARY KEY,
  dono_id   BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  autor_id  BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  tipo      TEXT NOT NULL CHECK (tipo IN ('cutucar', 'atencao', 'uhoh', 'sorrir')),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (dono_id <> autor_id)
);
CREATE INDEX IF NOT EXISTS perfil_toques_dono_idx ON perfil_toques (dono_id, criado_em DESC);
CREATE INDEX IF NOT EXISTS perfil_toques_par_idx ON perfil_toques (autor_id, dono_id, tipo, criado_em DESC);
