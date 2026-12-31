-- 115 · Bafo em tempo real: a hora em que o giz de cada batida saiu fica no servidor (POST /api/bafo/:id/vez).
-- A batida só vale se chegar depois de o giz ter tido tempo de chegar onde a pessoa soltou; sem isso um script mandava todas na mosca.
-- Só ADICIONA (compatível com a versão anterior da API rodando durante o deploy).
SET LOCAL lock_timeout = '5s';
ALTER TABLE bafos ADD COLUMN IF NOT EXISTS vez_n SMALLINT, ADD COLUMN IF NOT EXISTS vez_em TIMESTAMPTZ;
