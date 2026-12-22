-- 073 · Recorte do vídeo do X já no envio (dez/2026): quem envia (ou a moderação, ao ajustar) escolhe o formato (16:9, quadrado
-- ou vertical) e centraliza o vídeo do post na caixa. Mesmo formato de memes.video_corte (071), agora com x e w opcionais:
-- { y, h, H, x?, w? } em px do post oficial de 550px. Ao aprovar, o recorte vai junto para o meme. Vazio = automático.
ALTER TABLE envios ADD COLUMN IF NOT EXISTS video_corte JSONB;
