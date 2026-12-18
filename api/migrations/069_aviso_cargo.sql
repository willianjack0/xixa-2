-- Aviso de cargo novo (dez/2026): na primeira visita depois de virar moderador(a) ou admin, o site abre um pop-up
-- explicando onde fica a Moderação / Área Admin. cargo_avisado guarda o papel que já foi explicado.
-- Quem já é da equipe hoje conhece o caminho: começa marcado e não vê o aviso.
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS cargo_avisado TEXT;
UPDATE usuarios SET cargo_avisado = papel WHERE papel IN ('moderador', 'admin') AND cargo_avisado IS NULL;
