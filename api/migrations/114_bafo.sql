-- 114 · Bafo: duas pessoas casam o mesmo tanto de repetidas (mesmas raridades), cada uma bate no mesmo monte e quem fizer mais pontos
-- leva as figurinhas da outra que virou. Não é ao vivo: quem chama joga primeiro, as batidas ficam gravadas e quem encara vê uma de cada vez.
-- Só ADICIONA (compatível com a versão anterior da API rodando durante o deploy).
--  bafos: chamado_id NULL = mesa aberta (qualquer conta apta encara); desafiado_id = quem encarou de verdade.
--    semente + batidas (onde a pessoa soltou, 0 a 100% da volta) reproduzem a partida inteira em economia/bafo-regras.js.
--    jogando = quem chamou ainda está batendo · aberto = esperando alguém · disputa = alguém encarou e está batendo.
--  bafo_cartas: o que cada lado casou (a = quem chamou, b = quem encarou), na ordem; a raridade fica guardada para a partida não mudar.
--  cartas_reservadas: repetidas presas em oferta de troca ou em bafo. É a única conta de "reservada" da API.
SET LOCAL lock_timeout = '5s';

CREATE TABLE IF NOT EXISTS bafos (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  desafiante_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  chamado_id    BIGINT REFERENCES usuarios(id) ON DELETE CASCADE,
  desafiado_id  BIGINT REFERENCES usuarios(id) ON DELETE CASCADE,
  tamanho       SMALLINT NOT NULL CHECK (tamanho IN (1, 3, 5)),
  semente       INT NOT NULL CHECK (semente > 0),
  batidas_a     NUMERIC(5,2)[] NOT NULL DEFAULT '{}',
  batidas_b     NUMERIC(5,2)[] NOT NULL DEFAULT '{}',
  pontos_a      INT,
  pontos_b      INT,
  vencedor      TEXT CHECK (vencedor IN ('a', 'b', 'empate')),
  status        TEXT NOT NULL DEFAULT 'jogando' CHECK (status IN ('jogando', 'aberto', 'disputa', 'decidido', 'recusado', 'cancelado', 'expirado')),
  criado_em     TIMESTAMPTZ NOT NULL DEFAULT now(),
  encarado_em   TIMESTAMPTZ,
  ativo_em      TIMESTAMPTZ NOT NULL DEFAULT now(), -- última batida: quem some no meio perde as que faltam
  expira_em     TIMESTAMPTZ NOT NULL,
  decidido_em   TIMESTAMPTZ,
  visto_em      TIMESTAMPTZ,                        -- quem chamou já viu o placar
  CHECK (chamado_id IS NULL OR chamado_id <> desafiante_id),
  CHECK (desafiado_id IS NULL OR desafiado_id <> desafiante_id),
  CHECK (status NOT IN ('disputa', 'decidido') OR desafiado_id IS NOT NULL),
  CHECK (status <> 'decidido' OR vencedor IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS bafos_desafiante_idx ON bafos (desafiante_id, status);
CREATE INDEX IF NOT EXISTS bafos_chamado_idx ON bafos (chamado_id, status) WHERE chamado_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS bafos_desafiado_idx ON bafos (desafiado_id, status) WHERE desafiado_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS bafos_vivos_idx ON bafos (status, expira_em) WHERE status IN ('jogando', 'aberto', 'disputa');

CREATE TABLE IF NOT EXISTS bafo_cartas (
  bafo_id  BIGINT NOT NULL REFERENCES bafos(id) ON DELETE CASCADE,
  lado     TEXT NOT NULL CHECK (lado IN ('a', 'b')),
  vaga     SMALLINT NOT NULL CHECK (vaga BETWEEN 0 AND 4),
  carta_id TEXT REFERENCES cartas(id) ON UPDATE CASCADE ON DELETE SET NULL, -- NULL = figurinha que saiu do álbum
  raridade TEXT NOT NULL,
  mudou    BOOLEAN NOT NULL DEFAULT false,          -- foi para o outro lado
  PRIMARY KEY (bafo_id, lado, vaga)
);
CREATE INDEX IF NOT EXISTS bafo_cartas_carta_idx ON bafo_cartas (carta_id);

CREATE OR REPLACE VIEW cartas_reservadas AS
  SELECT usuario_id, carta_id, count(*)::int AS n FROM (
    SELECT proponente_id AS usuario_id, carta_oferecida AS carta_id FROM trocas WHERE status = 'aberta' AND expira_em > now()
    UNION ALL
    SELECT b.desafiante_id, c.carta_id FROM bafos b JOIN bafo_cartas c ON c.bafo_id = b.id AND c.lado = 'a'
     WHERE b.status IN ('jogando', 'disputa') OR (b.status = 'aberto' AND b.expira_em > now())
    UNION ALL
    SELECT b.desafiado_id, c.carta_id FROM bafos b JOIN bafo_cartas c ON c.bafo_id = b.id AND c.lado = 'b' WHERE b.status = 'disputa'
  ) r WHERE carta_id IS NOT NULL GROUP BY usuario_id, carta_id;

INSERT INTO regras_economia (chave, valor, descricao) VALUES
  ('bafo', '{"ativa":true,"max_por_dia":3,"validade_horas":48,"par_por_dia":2,"par_por_semana":5,"conta_min_dias":3,"raridades_bloqueadas":["Mítico"],"minutos_parado":10}',
   'Bafo: partidas por dia (chamar e encarar contam), validade da mesa, limite com a mesma pessoa, idade mínima da conta, raridades fora e minutos parado até as batidas que faltam contarem como erradas')
ON CONFLICT (chave) DO NOTHING;
