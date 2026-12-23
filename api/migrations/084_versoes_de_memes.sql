-- 084 · Versões de um meme de imagem ("remixes": Desumano → Mano, Uno, Espumano…).
-- As versões são as próprias imagens do meme, na ordem: a primeira é a original. nome = o trocadilho que aparece no player e na busca.
ALTER TABLE midias ADD COLUMN IF NOT EXISTS nome TEXT CHECK (nome IS NULL OR char_length(nome) BETWEEN 1 AND 40);
-- envio de uma versão nova: aprovado, entra como mais uma imagem do meme original em vez de virar outro meme
ALTER TABLE envios ADD COLUMN IF NOT EXISTS versao_de TEXT REFERENCES memes(id) ON DELETE CASCADE ON UPDATE CASCADE;
CREATE INDEX IF NOT EXISTS envios_versao_idx ON envios (versao_de) WHERE versao_de IS NOT NULL;
