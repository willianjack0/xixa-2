-- 106 · Quem comentou pode corrigir o próprio comentário (PATCH /api/comentarios/:id): guarda quando foi a última mudança.
ALTER TABLE comentarios ADD COLUMN IF NOT EXISTS editado_em TIMESTAMPTZ;
