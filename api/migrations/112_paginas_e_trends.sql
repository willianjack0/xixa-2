-- 112 · Álbum: a coleção "Redes & Trends" vira "Páginas & Trends" e fica só com as páginas e as trends (pedido da equipe).
--  1) Saem 98 figurinhas (tweets famosos e afins). Cada CÓPIA que a pessoa tem vira 20 moedas (motivo 'carta_apagada', ref = id da carta),
--     com um aviso no sininho. XP e conquistas já ganhos ficam como estão.
--  2) Troca aberta com uma delas é cancelada, com aviso para quem ofereceu. O histórico de trocas continua: trocas.apagadas guarda
--     nome, emoji e raridade da carta que saiu (a coluna carta_oferecida/carta_pedida fica vazia).
--  3) As que ficam (as 41 escolhidas e as criadas pelo painel ou pelo MCP depois) mantêm o id e são renumeradas a partir de 1. colecoes.proxima_carta impede que uma carta nova reaproveite o id de uma apagada.
--  4) Quem já tem todas as que ficaram completa a coleção agora e recebe o prêmio de sempre (uma vez só).
--  A lista é por id, e não "tudo menos as que ficam": carta criada depois disto não é apagada. Idempotente.
SET LOCAL lock_timeout = '5s';

-- ninguém abre pacote nem troca no meio: senão uma cópia nova entraria depois da conta e sumiria sem virar moeda.
-- usuarios primeiro: é a ordem em que a API trava (travarUsuario), então as duas não se esperam em círculo.
LOCK TABLE usuarios IN EXCLUSIVE MODE;
LOCK TABLE trocas, inventario_cartas IN SHARE ROW EXCLUSIVE MODE;

ALTER TABLE colecoes ADD COLUMN IF NOT EXISTS proxima_carta INT NOT NULL DEFAULT 0; -- menor sufixo livre para o id de uma carta nova
ALTER TABLE trocas ADD COLUMN IF NOT EXISTS apagadas JSONB;                        -- {"oferecida": {...}, "pedida": {...}} das cartas que saíram do álbum
ALTER TABLE trocas ALTER COLUMN carta_oferecida DROP NOT NULL;

DROP TABLE IF EXISTS pg_temp._sai;
CREATE TEMP TABLE _sai (id TEXT PRIMARY KEY) ON COMMIT DROP;
INSERT INTO _sai (id) VALUES
  ('redes-0'), ('redes-1'), ('redes-2'), ('redes-3'), ('redes-4'), ('redes-5'), ('redes-6'), ('redes-7'),
  ('redes-8'), ('redes-15'), ('redes-16'), ('redes-18'), ('redes-19'), ('redes-20'), ('redes-21'), ('redes-22'),
  ('redes-23'), ('redes-24'), ('redes-25'), ('redes-26'), ('redes-27'), ('redes-28'), ('redes-29'), ('redes-30'),
  ('redes-31'), ('redes-32'), ('redes-33'), ('redes-34'), ('redes-35'), ('redes-36'), ('redes-37'), ('redes-38'),
  ('redes-39'), ('redes-40'), ('redes-41'), ('redes-51'), ('redes-55'), ('redes-59'), ('redes-60'), ('redes-61'),
  ('redes-62'), ('redes-63'), ('redes-64'), ('redes-65'), ('redes-66'), ('redes-68'), ('redes-69'), ('redes-72'),
  ('redes-73'), ('redes-74'), ('redes-75'), ('redes-76'), ('redes-77'), ('redes-78'), ('redes-80'), ('redes-81'),
  ('redes-83'), ('redes-84'), ('redes-85'), ('redes-86'), ('redes-88'), ('redes-90'), ('redes-94'), ('redes-95'),
  ('redes-96'), ('redes-97'), ('redes-98'), ('redes-99'), ('redes-100'), ('redes-101'), ('redes-102'), ('redes-103'),
  ('redes-106'), ('redes-107'), ('redes-108'), ('redes-109'), ('redes-110'), ('redes-111'), ('redes-117'), ('redes-118'),
  ('redes-120'), ('redes-121'), ('redes-122'), ('redes-123'), ('redes-124'), ('redes-125'), ('redes-126'), ('redes-127'),
  ('redes-128'), ('redes-129'), ('redes-130'), ('redes-131'), ('redes-132'), ('redes-134'), ('redes-135'), ('redes-136'),
  ('redes-137'), ('redes-138');
DELETE FROM _sai s WHERE NOT EXISTS (SELECT 1 FROM cartas c WHERE c.id = s.id AND c.colecao_id = 'redes');

-- 1) cada cópia vira 20 moedas
DROP TABLE IF EXISTS pg_temp._pago;
CREATE TEMP TABLE _pago ON COMMIT DROP AS
SELECT i.usuario_id, i.carta_id, i.quantidade, i.quantidade * 20 AS valor
  FROM inventario_cartas i JOIN _sai s ON s.id = i.carta_id WHERE i.quantidade > 0;

INSERT INTO movimentos_moeda (usuario_id, valor, motivo, ref)
SELECT usuario_id, valor, 'carta_apagada', carta_id FROM _pago;

UPDATE usuarios u SET moedas = u.moedas + t.total
  FROM (SELECT usuario_id, sum(valor)::int AS total FROM _pago GROUP BY usuario_id) t WHERE u.id = t.usuario_id;

INSERT INTO notificacoes (usuario_id, tipo, texto, link)
SELECT usuario_id, 'carta_apagada',
       'Redes & Trends virou Páginas & Trends e algumas figurinhas saíram. Você tinha ' || sum(quantidade)
         || CASE WHEN sum(quantidade) = 1 THEN ' cópia' ELSE ' cópias' END || ' delas e ganhou ' || sum(valor) || ' moedas.', '/album.html'
  FROM _pago GROUP BY usuario_id;

-- 2) trocas: cancela as abertas e guarda no histórico como era a carta
WITH canceladas AS (
  UPDATE trocas SET status = 'cancelada', decidido_em = now()
   WHERE status = 'aberta' AND expira_em > now() AND (carta_oferecida IN (SELECT id FROM _sai) OR carta_pedida IN (SELECT id FROM _sai))
  RETURNING proponente_id)
INSERT INTO notificacoes (usuario_id, tipo, texto, link)
SELECT proponente_id, 'carta_apagada',
       CASE WHEN count(*) = 1 THEN 'Uma troca sua foi cancelada porque a figurinha saiu do álbum.'
            ELSE count(*) || ' trocas suas foram canceladas porque as figurinhas saíram do álbum.' END, '/trocas.html#minhas'
  FROM canceladas GROUP BY proponente_id;

UPDATE trocas t SET apagadas = coalesce(t.apagadas, '{}'::jsonb) || jsonb_build_object('oferecida',
         jsonb_build_object('id', c.id, 'nome', c.nome, 'emoji', c.emoji, 'raridade', c.raridade, 'colecao_id', c.colecao_id))
  FROM cartas c WHERE c.id = t.carta_oferecida AND c.id IN (SELECT id FROM _sai);
UPDATE trocas t SET apagadas = coalesce(t.apagadas, '{}'::jsonb) || jsonb_build_object('pedida',
         jsonb_build_object('id', c.id, 'nome', c.nome, 'emoji', c.emoji, 'raridade', c.raridade, 'colecao_id', c.colecao_id))
  FROM cartas c WHERE c.id = t.carta_pedida AND c.id IN (SELECT id FROM _sai);
UPDATE trocas SET carta_oferecida = NULL WHERE carta_oferecida IN (SELECT id FROM _sai);
UPDATE trocas SET carta_pedida = NULL WHERE carta_pedida IN (SELECT id FROM _sai);

-- 3) apaga (publicações do perfil e artes enviadas dessas cartas saem junto; carta favorita fica vazia) e renumera
UPDATE colecoes k SET proxima_carta = greatest(k.proxima_carta, (SELECT max(substring(c.id FROM '(\d+)$')::int) + 1 FROM cartas c WHERE c.colecao_id = 'redes'))
 WHERE k.id = 'redes' AND EXISTS (SELECT 1 FROM _sai);
DELETE FROM inventario_cartas WHERE carta_id IN (SELECT id FROM _sai);
DELETE FROM cartas WHERE id IN (SELECT id FROM _sai);

-- em dois passos por causa do UNIQUE (colecao_id, numero)
UPDATE cartas c SET numero = -n.novo
  FROM (SELECT id, row_number() OVER (ORDER BY numero)::int AS novo FROM cartas WHERE colecao_id = 'redes') n WHERE n.id = c.id;
UPDATE cartas SET numero = -numero WHERE colecao_id = 'redes' AND numero < 0;

UPDATE colecoes SET nome = 'Páginas & Trends', sobre = 'Páginas do Facebook, Tumblrs, grupos gigantes e as trends do Instagram, WhatsApp e TikTok.'
 WHERE id = 'redes';

-- 4) coleção que ficou completa agora
DROP TABLE IF EXISTS pg_temp._completa;
CREATE TEMP TABLE _completa ON COMMIT DROP AS
SELECT i.usuario_id FROM inventario_cartas i JOIN cartas c ON c.id = i.carta_id
 WHERE c.colecao_id = 'redes' AND i.quantidade > 0
   AND NOT EXISTS (SELECT 1 FROM eventos_xp e WHERE e.usuario_id = i.usuario_id AND e.motivo = 'colecao_completa' AND e.ref = 'redes')
   AND NOT EXISTS (SELECT 1 FROM movimentos_moeda m WHERE m.usuario_id = i.usuario_id AND m.motivo = 'colecao_completa' AND m.ref = 'redes')
 GROUP BY i.usuario_id HAVING count(*) = (SELECT count(*) FROM cartas WHERE colecao_id = 'redes');

WITH v AS (SELECT coalesce((SELECT (valor ->> 'colecao_completa')::int FROM regras_economia WHERE chave = 'xp_ganho'), 100) AS xp),
     e AS (INSERT INTO eventos_xp (usuario_id, valor, motivo, ref) SELECT c.usuario_id, v.xp, 'colecao_completa', 'redes' FROM _completa c, v RETURNING usuario_id, valor)
UPDATE usuarios u SET xp = u.xp + e.valor FROM e WHERE u.id = e.usuario_id;

WITH v AS (SELECT coalesce((SELECT (valor ->> 'colecao_completa')::int FROM regras_economia WHERE chave = 'recompensa_moedas'), 100) AS moedas),
     m AS (INSERT INTO movimentos_moeda (usuario_id, valor, motivo, ref) SELECT c.usuario_id, v.moedas, 'colecao_completa', 'redes' FROM _completa c, v RETURNING usuario_id, valor)
UPDATE usuarios u SET moedas = u.moedas + m.valor FROM m WHERE u.id = m.usuario_id;
