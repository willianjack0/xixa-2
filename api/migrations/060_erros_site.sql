-- Erros de JavaScript que acontecem nos aparelhos dos visitantes (painel admin > Erros do site).
-- Sem dado pessoal: só a mensagem, o arquivo/linha, a página (sem ?query nem #) e o tipo de navegador/aparelho.
-- O mesmo erro (mensagem + arquivo + linha) vira uma linha só, que conta as vezes e guarda quando apareceu pela última vez.
CREATE TABLE IF NOT EXISTS erros_site (
  id           SERIAL PRIMARY KEY,
  chave        TEXT NOT NULL UNIQUE,
  mensagem     TEXT NOT NULL,
  arquivo      TEXT,
  linha        INT,
  coluna       INT,
  pilha        TEXT,
  pagina       TEXT,
  navegador    TEXT,
  vezes        INT NOT NULL DEFAULT 1,
  primeiro_em  TIMESTAMPTZ NOT NULL DEFAULT now(),
  ultimo_em    TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolvido_em TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS erros_site_ultimo_idx ON erros_site (resolvido_em NULLS FIRST, ultimo_em DESC);
