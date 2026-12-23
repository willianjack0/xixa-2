-- 085 · Versões que são memes próprios (funk, remix, paródia, dublagem… de um vídeo): cada uma continua com a página, a data e os votos
-- dela e aponta para o original. Só um nível: o original não pode ser versão de outro (a API confere em lib/versoes.js).
ALTER TABLE memes ADD COLUMN IF NOT EXISTS versao_de TEXT REFERENCES memes(id) ON DELETE SET NULL ON UPDATE CASCADE CHECK (versao_de IS NULL OR versao_de <> id);
ALTER TABLE memes ADD COLUMN IF NOT EXISTS versao_tipo TEXT CHECK (versao_tipo IS NULL OR versao_tipo IN ('funk', 'remix', 'parodia', 'dublagem', 'cover', 'montagem', 'outra'));
CREATE INDEX IF NOT EXISTS memes_versao_idx ON memes (versao_de) WHERE versao_de IS NOT NULL;
-- envio que já diz de qual meme é versão: aprovado, o meme novo entra ligado a ele (versao_de do envio é outra coisa: imagem que entra DENTRO do meme)
ALTER TABLE envios ADD COLUMN IF NOT EXISTS ligado_a TEXT REFERENCES memes(id) ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE envios ADD COLUMN IF NOT EXISTS versao_tipo TEXT CHECK (versao_tipo IS NULL OR versao_tipo IN ('funk', 'remix', 'parodia', 'dublagem', 'cover', 'montagem', 'outra'));
