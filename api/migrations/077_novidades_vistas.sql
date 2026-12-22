-- Pop-up "Boas novas!": guarda na conta quais novidades a pessoa já viu, para não repetir em outro aparelho.
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS novidades_vistas TEXT[] NOT NULL DEFAULT '{}';
