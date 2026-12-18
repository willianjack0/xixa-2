-- Selo de cuidado: novo tema "adulto" (+18: sexo, nudez, violência forte ou drogas). Fica borrado e só abre para quem diz ter 18 anos ou mais.
ALTER TABLE memes DROP CONSTRAINT IF EXISTS memes_cuidado_tipo_check;
ALTER TABLE memes ADD CONSTRAINT memes_cuidado_tipo_check
  CHECK (cuidado_tipo IS NULL OR cuidado_tipo IN ('racismo', 'lgbtfobia', 'machismo', 'capacitismo', 'xenofobia', 'intolerancia_religiosa', 'gordofobia', 'etarismo', 'suicidio', 'adulto'));
ALTER TABLE envios DROP CONSTRAINT IF EXISTS envios_cuidado_tipo_check;
ALTER TABLE envios ADD CONSTRAINT envios_cuidado_tipo_check
  CHECK (cuidado_tipo IS NULL OR cuidado_tipo IN ('racismo', 'lgbtfobia', 'machismo', 'capacitismo', 'xenofobia', 'intolerancia_religiosa', 'gordofobia', 'etarismo', 'suicidio', 'adulto'));
