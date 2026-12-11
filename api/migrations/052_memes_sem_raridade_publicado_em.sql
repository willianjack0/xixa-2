-- 1) Memes não têm mais raridade: só as cartas do álbum têm (a carta é que é a figurinha).
--    A coluna fica (respostas antigas e o MCP continuam lendo), mas vazia e opcional.
ALTER TABLE memes ALTER COLUMN raridade DROP NOT NULL;
UPDATE memes SET raridade = NULL WHERE raridade IS NOT NULL;

-- 2) "Últimos adicionados" na ordem real: adicionado_em é só o dia (vários memes no mesmo dia ficavam fora de ordem).
--    publicado_em = quando o meme entrou no acervo publicado (criado já publicado ou publicado depois).
ALTER TABLE memes ADD COLUMN publicado_em TIMESTAMPTZ;

-- memes antigos: a hora vem do log de auditoria (criação/publicação pelo painel ou MCP, aprovação de envio);
-- sem registro, meio-dia do dia em que foi adicionado (desempate pela ordem em que foram gravados)
WITH log AS (
  SELECT substr(alvo, 7) AS id, max(criado_em) FILTER (WHERE acao = 'meme.publicar') AS pub, min(criado_em) FILTER (WHERE acao = 'meme.criar') AS cri
    FROM log_auditoria WHERE alvo LIKE 'memes:%' AND acao IN ('meme.criar', 'meme.publicar') GROUP BY 1),
env AS (SELECT meme_id AS id, max(decidido_em) AS em FROM envios WHERE meme_id IS NOT NULL AND status = 'aprovado' GROUP BY 1),
ordem AS (SELECT id, row_number() OVER (PARTITION BY adicionado_em ORDER BY ctid) AS n FROM memes)
UPDATE memes m
   SET publicado_em = COALESCE(log.pub, log.cri, env.em, m.adicionado_em::timestamp AT TIME ZONE 'America/Sao_Paulo' + interval '12 hours' + ordem.n * interval '1 second')
  FROM ordem LEFT JOIN log ON log.id = ordem.id LEFT JOIN env ON env.id = ordem.id
 WHERE ordem.id = m.id
   AND NOT (m.status <> 'publicado' AND log.cri IS NOT NULL AND log.pub IS NULL); -- rascunho que nunca foi publicado fica sem hora

CREATE INDEX memes_publicado_em_idx ON memes (publicado_em DESC NULLS LAST) WHERE status = 'publicado';

-- a hora é marcada na PRIMEIRA vez que o meme fica publicado (criado já publicado, ou rascunho oculto do MCP publicado depois).
-- Ocultar e mostrar de novo não muda a hora: o meme não volta para o topo dos "últimos adicionados".
CREATE FUNCTION memes_marca_publicado() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.status = 'publicado' AND NEW.publicado_em IS NULL AND (TG_OP = 'INSERT' OR OLD.publicado_em IS NULL) THEN
    NEW.publicado_em := clock_timestamp(); -- clock_timestamp: memes gravados na mesma transação não empatam
    IF TG_OP = 'UPDATE' THEN NEW.adicionado_em := current_date; END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER memes_marca_publicado BEFORE INSERT OR UPDATE OF status ON memes
  FOR EACH ROW EXECUTE FUNCTION memes_marca_publicado();
