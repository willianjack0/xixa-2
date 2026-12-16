-- Conquistas (dez/2026): novas marcas de exploração mandadas pelo site
--  sobre: leu "Sobre o projeto" · mesa: abriu o álbum expandido · noturno: ligou o modo noturno
--  decada: visitou uma década da Memepédia (90, 2000, 2010, 2020) · aleatorio: o dado caiu num meme (um por meme)
ALTER TABLE conquistas_eventos DROP CONSTRAINT IF EXISTS conquistas_eventos_tipo_check;
ALTER TABLE conquistas_eventos ADD CONSTRAINT conquistas_eventos_tipo_check
  CHECK (tipo IN ('meme', 'verbete', 'ano', 'perfil', 'pagina404', 'konami', 'sobre', 'mesa', 'noturno', 'decada', 'aleatorio'));
