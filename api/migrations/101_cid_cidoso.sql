-- 101 · O criador do Não Salvo é tratado como "Cid Cidoso" no site todo. O nome de registro só fica onde o texto fala do nome dele.
--  Troca só o nome, no texto que estiver no banco. O endereço (id) dos memes não muda. Idempotente.
SET LOCAL lock_timeout = '5s';

-- memes: título e descrição
UPDATE memes SET titulo = replace(titulo, 'Maurício Cid', 'Cid Cidoso') WHERE titulo LIKE '%Maurício Cid%';
UPDATE memes SET descricao = replace(replace(descricao, 'Maurício Cid (Cid Cidoso)', 'Cid Cidoso'), 'Maurício Cid', 'Cid Cidoso')
 WHERE descricao LIKE '%Maurício Cid%' AND descricao !~* 'nome (real|verdadeiro|completo|de batismo|de registro)';

-- Memepédia
UPDATE memepedia_edicoes SET texto = replace(replace(texto, 'Maurício Cid (Cid Cidoso)', 'Cid Cidoso'), 'Maurício Cid', 'Cid Cidoso')
 WHERE status = 'aprovado' AND texto LIKE '%Maurício Cid%' AND texto !~* 'nome (real|verdadeiro|completo|de batismo|de registro)';

-- páginas de pessoas e programas (a apresentação da página dele fica como está: é onde o nome verdadeiro aparece)
UPDATE personalidade_textos SET texto = replace(texto, 'Maurício Cid', 'Cid Cidoso')
 WHERE status = 'aprovado' AND personalidade_id <> 'cid-cidoso' AND texto LIKE '%Maurício Cid%' AND texto !~* 'nome (real|verdadeiro|completo|de batismo|de registro)';

-- Sobre o projeto: entra como versão nova, igual ao painel (o histórico nunca é alterado)
INSERT INTO pagina_sobre (conteudo, autor)
SELECT jsonb_set(conteudo, '{historia}', to_jsonb(replace(conteudo->>'historia',
         '**Maurício Cid**, o Cid, também conhecido como Cid Cidoso e Cid Não Salvo', '**Cid Cidoso**, o Cid, também conhecido como Cid Não Salvo'))), autor
  FROM (SELECT conteudo, autor FROM pagina_sobre ORDER BY criado_em DESC, id DESC LIMIT 1) atual
 WHERE conteudo->>'historia' LIKE '%**Maurício Cid**, o Cid, também conhecido como Cid Cidoso e Cid Não Salvo%';
