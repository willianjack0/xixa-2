-- Página "Sobre o projeto" (sobre.html): o texto da equipe fica editável no painel (aba Sobre o projeto).
-- Cada salvamento é uma versão nova (nunca apaga): a atual é a mais recente; dá para restaurar uma antiga.
-- A história do Não Salvo (as quatro partes) continua vindo do verbete "cid-naosalvo" da Memepédia.
CREATE TABLE IF NOT EXISTS pagina_sobre (
  id         SERIAL PRIMARY KEY,
  conteudo   JSONB NOT NULL,
  autor      TEXT,
  criado_em  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS pagina_sobre_recente ON pagina_sobre (criado_em DESC, id DESC);
