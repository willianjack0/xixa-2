-- Conquistas (dez/2026, lote 2): novas marcas.
--  pessoa: página de personalidade ou programa · tv, tvtodas, tv30: Zapeando · buscavazia: busca sem resultado · parado: 10 min sem mexer
ALTER TABLE conquistas_eventos DROP CONSTRAINT IF EXISTS conquistas_eventos_tipo_check;
ALTER TABLE conquistas_eventos ADD CONSTRAINT conquistas_eventos_tipo_check
  CHECK (tipo IN ('meme', 'verbete', 'ano', 'perfil', 'pagina404', 'konami', 'sobre', 'mesa', 'noturno', 'decada', 'aleatorio', 'ala', 'categoria', 'compartilhou', 'todosanos', 'todosfim',
    'pessoa', 'tv', 'tvtodas', 'tv30', 'buscavazia', 'parado'));
