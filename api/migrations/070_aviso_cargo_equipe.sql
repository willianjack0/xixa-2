-- Aviso de cargo para quem JÁ era da equipe (dez/2026): a Moderação / Área Admin mudou de lugar (foi para o menu do gatinho).
-- A 069 marcou essas pessoas como já avisadas; aqui elas passam a 'antigo:<papel>' e veem o mesmo pop-up uma vez,
-- com o texto "mudou de lugar". Ao fechar, POST /api/eu/cargo-visto grava o papel e não abre mais.
UPDATE usuarios SET cargo_avisado = 'antigo:' || papel WHERE papel IN ('moderador', 'admin') AND (cargo_avisado IS NULL OR cargo_avisado = papel);
