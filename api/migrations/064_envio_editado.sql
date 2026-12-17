-- Moderador corrige o envio em vez de só pedir ajuste ao autor: quem editou e quando (o log completo fica em log_auditoria).
ALTER TABLE envios ADD COLUMN IF NOT EXISTS editado_em  TIMESTAMPTZ;
ALTER TABLE envios ADD COLUMN IF NOT EXISTS editado_por BIGINT REFERENCES usuarios(id) ON DELETE SET NULL;
