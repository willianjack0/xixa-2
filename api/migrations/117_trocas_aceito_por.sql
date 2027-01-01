-- 117 · Trocas: a aba "Minhas" procura também por quem aceitou (proponente OU destinatário OU aceito_por) e não havia índice em aceito_por.
-- Só ADICIONA (compatível com a versão anterior da API rodando durante o deploy).
SET LOCAL lock_timeout = '5s';
CREATE INDEX IF NOT EXISTS trocas_aceito_por_idx ON trocas (aceito_por, status) WHERE aceito_por IS NOT NULL;
