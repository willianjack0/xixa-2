-- Conquistas (dez/2026): novas marcas da lista com os memes de todos os anos
--  todosanos: abriu a lista completa · todosfim: rolou até o último meme dela
ALTER TABLE conquistas_eventos DROP CONSTRAINT IF EXISTS conquistas_eventos_tipo_check;
ALTER TABLE conquistas_eventos ADD CONSTRAINT conquistas_eventos_tipo_check
  CHECK (tipo IN ('meme', 'verbete', 'ano', 'perfil', 'pagina404', 'konami', 'sobre', 'mesa', 'noturno', 'decada', 'aleatorio', 'ala', 'categoria', 'compartilhou', 'todosanos', 'todosfim'));
