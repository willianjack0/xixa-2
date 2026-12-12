-- Visuais do perfil: saem 'whatsapp' e 'snapchat'.
--  quem usava WhatsApp vai para 'msn' (o mensageiro da época) e quem usava Snapchat vai para 'instagram' (fotos e stories).
UPDATE usuarios SET perfil_layout = 'msn' WHERE perfil_layout = 'whatsapp';
UPDATE usuarios SET perfil_layout = 'instagram' WHERE perfil_layout = 'snapchat';
ALTER TABLE usuarios DROP CONSTRAINT IF EXISTS usuarios_perfil_layout_ck;
ALTER TABLE usuarios ADD CONSTRAINT usuarios_perfil_layout_ck CHECK (perfil_layout IN ('homepage', 'icq', 'orkut', 'fotolog', 'msn', 'twitter', 'facebook', 'ask', 'vine', 'instagram', 'batepapo', 'winamp', 'kazaa', 'flogao', 'myspace', 'blog', 'tumblr', 'pinterest'));
