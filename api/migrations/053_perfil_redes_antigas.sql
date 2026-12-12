-- Visuais do perfil: só redes como eram antigamente.
--  saem 'tiktok' e 'youtube' (layout atual): quem usava vai para 'vine' (vídeo curto da época) e 'orkut' (o padrão);
--  entram as redes antigas que já estão na linha do tempo: 'flogao' (2005), 'myspace' (2007), 'blog' (blogs de humor, 2010),
--  'tumblr' (2011) e 'pinterest' (2012).
UPDATE usuarios SET perfil_layout = 'vine' WHERE perfil_layout = 'tiktok';
UPDATE usuarios SET perfil_layout = 'orkut' WHERE perfil_layout = 'youtube';
ALTER TABLE usuarios DROP CONSTRAINT IF EXISTS usuarios_perfil_layout_ck;
ALTER TABLE usuarios ADD CONSTRAINT usuarios_perfil_layout_ck CHECK (perfil_layout IN ('homepage', 'icq', 'orkut', 'fotolog', 'msn', 'twitter', 'facebook', 'ask', 'whatsapp', 'vine', 'snapchat', 'instagram', 'batepapo', 'winamp', 'kazaa', 'flogao', 'myspace', 'blog', 'tumblr', 'pinterest'));
