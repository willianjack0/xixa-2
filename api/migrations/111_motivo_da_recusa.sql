-- 111 · Motivo pronto da recusa ("não é brasileiro"…) e impressão das imagens enviadas, para avisar quem manda de novo o que já foi recusado.
-- motivo_tipo: id de api/lib/recusas.js (nulo: recusa antiga ou sem motivo pronto). O texto que a pessoa lê continua em "motivo".
ALTER TABLE votos_moderacao ADD COLUMN IF NOT EXISTS motivo_tipo TEXT;
ALTER TABLE envios ADD COLUMN IF NOT EXISTS motivo_tipo TEXT;
-- impressão de cada imagem enviada (miniatura cinza de 32x32 pontos): serve para reconhecer a mesma imagem em outro tamanho ou arquivo
CREATE TABLE IF NOT EXISTS impressoes_imagem (
  caminho   TEXT PRIMARY KEY,
  impressao BYTEA NOT NULL,
  criada_em TIMESTAMPTZ NOT NULL DEFAULT now()
);
