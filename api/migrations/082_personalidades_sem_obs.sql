-- 082 · Memepédia das pessoas e programas: os textos publicados deixam de terminar com a linha "Obs.: ...".
-- Tira só essa última linha (no fim do texto, depois de uma linha em branco); o resto do texto, a fonte e o autor ficam como estão.
UPDATE personalidade_textos
   SET texto = regexp_replace(texto, '\s*\n\s*Obs\.:[^\n]*\s*$', '')
 WHERE texto ~ '\n\s*Obs\.:[^\n]*\s*$'
   AND char_length(regexp_replace(texto, '\s*\n\s*Obs\.:[^\n]*\s*$', '')) >= 10;
