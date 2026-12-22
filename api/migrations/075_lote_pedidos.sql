-- 075 · Lote de pedidos (dez/2026)
-- 1) Troca "qualquer uma que eu não tenha": carta_pedida vazia = quem aceita escolhe qual repetida dela (da mesma raridade) entrega.
--    Ao aceitar, a carta escolhida é gravada em carta_pedida, então o histórico continua completo.
ALTER TABLE trocas ALTER COLUMN carta_pedida DROP NOT NULL;

-- 2) Textos do site editados pelo painel (por enquanto, o "Aviso legal" do rodapé). Cada salvamento é uma versão: nada é apagado.
CREATE TABLE IF NOT EXISTS site_textos (
  id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  chave      TEXT NOT NULL CHECK (chave IN ('aviso-legal')),
  texto      TEXT NOT NULL CHECK (char_length(texto) BETWEEN 10 AND 3000),
  autor      TEXT,
  criado_em  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS site_textos_recente ON site_textos (chave, id DESC);

-- 3) "Quem alterou" em cada tela do painel: busca no log pelo item
CREATE INDEX IF NOT EXISTS log_auditoria_alvo_id_idx ON log_auditoria (alvo, id DESC);
-- 4) quem mandou o meme (nome nas redes da linha do tempo)
CREATE INDEX IF NOT EXISTS envios_meme_idx ON envios (meme_id) WHERE meme_id IS NOT NULL;
