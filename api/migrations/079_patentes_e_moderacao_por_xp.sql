-- 14 patentes (Moderador passa a 2.500 XP e Lenda da internet a 60.000) e a moderação por XP valendo de verdade:
-- quem chega a Moderador modera memes e edições da Memepédia de quem tem patente menor (api/lib/moderacao.js).
-- Banco novo: a tabela ainda está vazia aqui e o seed grava as 14; por isso só mexe se já houver patentes.
UPDATE patentes SET xp_minimo = 60000 WHERE id = 'lenda';
UPDATE patentes SET xp_minimo = 2500, descricao = 'Modera os memes e as edições da Memepédia de quem tem patente menor.', permissoes = '{mod.fila,mod.edicoes}' WHERE id = 'moderador';
UPDATE patentes SET descricao = 'Selo dourado e voto de minerva: desempata a moderação.', permissoes = '{mod.desempate}' WHERE id = 'dono';
UPDATE patentes SET permissoes = '{}' WHERE id = 'lenda';
INSERT INTO patentes (id, nome, xp_minimo, cor, descricao)
SELECT v.* FROM (VALUES
  ('lan_house', 'Rato de lan house', 1000, '#0ea5a4', 'Passou da meia hora grátis e já tem máquina preferida.'),
  ('scrap', 'Só add com scrap', 1500, '#e0489b', 'Não aceita qualquer um: tem que deixar recado antes.'),
  ('textao', 'Autor de textão', 6500, '#3b5bdb', 'Não discute: escreve um textão e sai andando.'),
  ('zap', 'Tio do Zap', 10000, '#16a34a', 'Bom dia, grupo! Repasse para 10 contatos.'),
  ('verificado', 'Verificado raiz', 15000, '#0891d1', 'Tem o selo de quem é verificado na zoeira.'),
  ('viral', 'Viral nacional', 22000, '#f97316', 'Saiu da bolha e foi parar no jornal da noite.'),
  ('patrimonio', 'Patrimônio da zoeira', 30000, '#b45309', 'Tombado pelo museu: não pode mais ser removido da internet.'),
  ('zoeira', 'Zoeira sem limites', 42000, '#d946ef', 'A zoeira nunca termina, e a prova é esta patente.')
) AS v(id, nome, xp_minimo, cor, descricao) WHERE EXISTS (SELECT 1 FROM patentes) ON CONFLICT DO NOTHING;

-- freio da equipe: tira a moderação por XP de alguém sem mexer na patente nem banir
ALTER TABLE usuarios ADD COLUMN moderacao_bloqueada BOOLEAN NOT NULL DEFAULT false;

-- quem escreveu a edição da Memepédia (até aqui só havia o apelido digitado): sem isso não dá para comparar patentes
-- nem impedir que alguém troque de apelido e aprove o próprio texto
ALTER TABLE memepedia_edicoes ADD COLUMN usuario_id BIGINT REFERENCES usuarios(id) ON DELETE SET NULL;
UPDATE memepedia_edicoes e SET usuario_id = u.id FROM usuarios u WHERE lower(u.apelido) = lower(e.autor) AND e.usuario_id IS NULL;
CREATE INDEX memepedia_edicoes_pendentes_idx ON memepedia_edicoes (criado_em) WHERE status = 'pendente';
