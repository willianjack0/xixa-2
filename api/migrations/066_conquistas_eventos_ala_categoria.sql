-- Conquistas (dez/2026): novas marcas de exploração mandadas pelo site
--  ala: entrou na ala LGBTQIAPN+ · categoria: abriu uma categoria da página inicial (uma por categoria)
--  compartilhou: mandou uma imagem do museu para fora (copiou, baixou ou compartilhou a arte do Discord)
ALTER TABLE conquistas_eventos DROP CONSTRAINT IF EXISTS conquistas_eventos_tipo_check;
ALTER TABLE conquistas_eventos ADD CONSTRAINT conquistas_eventos_tipo_check
  CHECK (tipo IN ('meme', 'verbete', 'ano', 'perfil', 'pagina404', 'konami', 'sobre', 'mesa', 'noturno', 'decada', 'aleatorio', 'ala', 'categoria', 'compartilhou'));
