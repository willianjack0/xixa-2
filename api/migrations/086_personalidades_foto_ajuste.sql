-- 086 · Memepédia das pessoas: como a foto (ou o logo) se encaixa na moldura. A imagem guardada não muda, dá para reajustar quando quiser.
-- { x, y, z }: quanto andou (em % da moldura) e o tamanho (1 = a imagem inteira cabendo na moldura). NULL = encaixe automático de sempre.
ALTER TABLE personalidades ADD COLUMN IF NOT EXISTS foto_ajuste JSONB CHECK (foto_ajuste IS NULL OR jsonb_typeof(foto_ajuste) = 'object');
