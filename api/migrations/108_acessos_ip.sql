-- Contagem de acessos à API por IP e conta, por hora, para cruzar com os picos vistos no Cloudflare.
-- usuario_id 0 = sem login. Retenção de 7 dias (lib/limpeza.js). Sem página, navegador, cookie ou conteúdo.
CREATE TABLE acessos_ip (
  ip           INET        NOT NULL,
  usuario_id   BIGINT      NOT NULL DEFAULT 0,
  hora         TIMESTAMPTZ NOT NULL,
  requisicoes  INTEGER     NOT NULL DEFAULT 0,
  limitadas    INTEGER     NOT NULL DEFAULT 0,  -- respostas 429
  erros        INTEGER     NOT NULL DEFAULT 0,  -- outras respostas 4xx
  primeiro_em  TIMESTAMPTZ NOT NULL,
  ultimo_em    TIMESTAMPTZ NOT NULL,
  PRIMARY KEY (ip, usuario_id, hora)
);
CREATE INDEX acessos_ip_hora_idx ON acessos_ip (hora);
CREATE INDEX acessos_ip_usuario_idx ON acessos_ip (usuario_id) WHERE usuario_id <> 0;
