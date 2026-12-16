-- Meme favorito no perfil: qualquer meme publicado do acervo. Se o meme sair do acervo, o perfil fica sem.
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS meme_favorito TEXT REFERENCES memes(id) ON DELETE SET NULL;
