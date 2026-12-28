-- Selos de cuidado que a pessoa escolheu não ver no site (cadastro e "Editar perfil / Selos").
-- NULL = ainda não respondeu (o site pergunta uma vez); '{}' = quer ver tudo.
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS selos_ocultos TEXT[];
