-- 097 · Memepédia das pessoas: data de falecimento. Com ela, a página mostra "Em memória" embaixo do nome. NULL = nada aparece.
-- Editável no painel (Cadastro). Só preenche quem ainda está sem data. Datas conferidas em dezembro de 2026.
ALTER TABLE personalidades ADD COLUMN IF NOT EXISTS faleceu_em DATE;
UPDATE personalidades p SET faleceu_em = v.dia::date
  FROM (VALUES
  ('alborghetti', '2009-12-09'),
  ('clodovil', '2009-03-17'),
  ('eneas', '2007-05-06'),
  ('gil-brother-away', '2023-12-03'),
  ('gloria-maria', '2023-02-02'),
  ('gugu', '2019-11-21'),
  ('rita-lee', '2023-05-08'),
  ('silvio-santos', '2024-08-17'),
  ('ygona', '2021-01-27')
  ) AS v (id, dia)
 WHERE p.id = v.id AND p.tipo = 'pessoa' AND p.faleceu_em IS NULL;
