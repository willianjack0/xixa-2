-- 116 · Menu do app do jeito da pessoa: {"barra":[4 atalhos da barra de baixo],"menu":[ordem do menu do lado],"fora":[o que fica no "Mais"]}.
-- NULL = nunca mexeu (o menu padrão). Vale em qualquer aparelho. O "Enviar meme" é fixo e não entra em "barra" nem em "fora".
-- Só ADICIONA. Idempotente.
SET LOCAL lock_timeout = '5s';

ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS menu_app JSONB;
