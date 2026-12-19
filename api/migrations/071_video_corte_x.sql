-- Recorte do vídeo de post do X (dez/2026): desde 12/2026 o X não entrega mais o arquivo do vídeo (video_arquivo fica vazio
-- nos memes novos). O player mostra o post oficial do X num quadro de 550px e recorta só a área do vídeo, como já faz com
-- o Instagram e o TikTok. video_corte = { y, h, H }: topo e altura do vídeo e a altura total do post, em px do quadro de 550.
-- Vazio = o player calcula sozinho (vídeo 16:9 logo acima do rodapé do post); o admin ajusta no player quando não bate.
ALTER TABLE memes ADD COLUMN IF NOT EXISTS video_corte JSONB;
