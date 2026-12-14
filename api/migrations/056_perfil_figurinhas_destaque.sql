-- Perfil mais limpo: as figurinhas (e as repetidas para troca) ficam guardadas e só aparecem quando a pessoa clica.
-- De cara aparecem só as até 5 que o dono escolher para cada uma das duas vitrines.
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS figurinhas_destaque TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS trocas_destaque TEXT[] NOT NULL DEFAULT '{}';
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'usuarios_figurinhas_destaque_max') THEN
    ALTER TABLE usuarios ADD CONSTRAINT usuarios_figurinhas_destaque_max CHECK (cardinality(figurinhas_destaque) <= 5);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'usuarios_trocas_destaque_max') THEN
    ALTER TABLE usuarios ADD CONSTRAINT usuarios_trocas_destaque_max CHECK (cardinality(trocas_destaque) <= 5);
  END IF;
END $$;
