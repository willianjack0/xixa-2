-- Feedback: situação de cada mensagem no painel (Comunidade > Feedback) e aviso para quem mandou.
-- status: novo (padrão), em_analise, planejado ("vai ser feito"), em_andamento, implementado, pausado, recusado.
-- status_em/status_por: quando e quem mudou por último. avisado_status: a última situação que já virou notificação
-- (para a pessoa não ser avisada duas vezes da mesma coisa). Só quem mandou logado (usuario_id) recebe aviso.
ALTER TABLE feedback
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'novo',
  ADD COLUMN IF NOT EXISTS status_em TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS status_por BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS avisado_status TEXT;
ALTER TABLE feedback DROP CONSTRAINT IF EXISTS feedback_status_check;
ALTER TABLE feedback ADD CONSTRAINT feedback_status_check
  CHECK (status IN ('novo', 'em_analise', 'planejado', 'em_andamento', 'implementado', 'pausado', 'recusado'));
CREATE INDEX IF NOT EXISTS feedback_usuario_idx ON feedback (usuario_id) WHERE usuario_id IS NOT NULL;
