-- 103 · nãotwitter: sai Aécio Neves (2016), EduardoHanzo (2017) e Abraham Weintraub (2020), a pedido da equipe; entra o contexto dos sorvetes.
--  As curtidas dos três vão junto. O contexto só entra se ninguém tiver escrito um pelo painel. Idempotente.
SET LOCAL lock_timeout = '5s';

WITH fora AS (
  DELETE FROM tweets WHERE post_id IN ('712735642703278080', '873634713965121536')
     OR (modo = 'print' AND lower(usuario) = 'abrahamweint' AND data = '2020-01-08')
  RETURNING id)
DELETE FROM votos_usuario v USING fora WHERE v.meme_id = 'tweet-' || fora.id;

UPDATE tweets SET contexto = 'Catharina, de Florianópolis, tinha passado por uma cirurgia e só podia comer alimentos gelados. O pai apareceu com cinco potes de sorvete da Bacio di Latte, e ela postou a foto porque [achou o exagero fofo](https://www.nsctotal.com.br/cotidiano/post-de-moradora-de-sc-com-foto-de-sorvetes-caros-provoca-discussao-sobre-classe-social).

Cada pote custava cerca de R$ 40, e o tweet virou uma [discussão sobre preço e classe social](https://aventurasnahistoria.com.br/noticias/historia-hoje/post-com-ostentacao-de-sorvetes-viraliza-e-gera-debate.phtml), com mais de 11 mil comentários em dois dias. No meio da confusão, ela entrou na brincadeira: colocou um sorvete no nome do perfil e passou a chamar os seguidores de ["sorveters"](https://www.midianews.com.br/variedades/pai-de-influenciadora-gasta-mais-de-r-200-em-potes-de-sorvete/419961).'
 WHERE post_id = '1510793215707734019' AND contexto IS NULL;
