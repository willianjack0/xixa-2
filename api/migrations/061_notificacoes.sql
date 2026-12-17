-- Notificações dentro do site (o sininho no topo): recado no perfil, proposta de troca, troca aceita ou recusada,
-- meme enviado aprovado ou recusado, conquista desbloqueada. Ficam 90 dias (as mais velhas saem sozinhas).
-- Só o texto curto e o endereço interno para onde o clique leva; nada de dado sensível. Quem fez a ação (ator) fica como id:
-- o apelido entra na hora de mostrar ("{ator}" no texto), então troca de apelido ou exclusão de conta já aparecem certas.
CREATE TABLE IF NOT EXISTS notificacoes (
  id         BIGSERIAL PRIMARY KEY,
  usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  tipo       TEXT NOT NULL,
  ator_id    BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
  texto      TEXT NOT NULL,
  link       TEXT,
  criada_em  TIMESTAMPTZ NOT NULL DEFAULT now(),
  lida_em    TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS notificacoes_usuario_idx ON notificacoes (usuario_id, criada_em DESC);
CREATE INDEX IF NOT EXISTS notificacoes_nao_lidas_idx ON notificacoes (usuario_id) WHERE lida_em IS NULL;
