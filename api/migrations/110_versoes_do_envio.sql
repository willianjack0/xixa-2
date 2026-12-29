-- 110 · Meme de imagem enviado já com as outras versões (remixes) dele: [{ imagem, nome, credito_por, largura, altura }], na ordem.
-- Aprovado, cada uma entra como mais uma imagem do meme novo. (versao_de é outra coisa: versão de um meme que já está no site.)
ALTER TABLE envios ADD COLUMN IF NOT EXISTS versoes JSONB CHECK (versoes IS NULL OR jsonb_typeof(versoes) = 'array');
