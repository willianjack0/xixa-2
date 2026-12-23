-- 087 · Segundo em que o meme acaba dentro do vídeo do YouTube (par do "inicio"). O player para ali e a barra mostra só esse trecho. NULL = até o fim.
ALTER TABLE memes ADD COLUMN IF NOT EXISTS fim INT CHECK (fim IS NULL OR fim BETWEEN 1 AND 86400);
ALTER TABLE envios ADD COLUMN IF NOT EXISTS fim INT CHECK (fim IS NULL OR fim BETWEEN 1 AND 86400);
