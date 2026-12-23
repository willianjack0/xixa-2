-- 083 · Memepédia das pessoas: redes sociais oficiais, na ordem em que aparecem embaixo da foto.
-- Lista de { rede, url }; a API confere a rede e o site do link (lib/redes-sociais.js). Personagens e programas não mostram.
ALTER TABLE personalidades ADD COLUMN IF NOT EXISTS redes JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(redes) = 'array');
