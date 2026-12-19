-- 072 · Conferência do envio (dez/2026): o formulário mostra a quem envia os memes do acervo mais parecidos com o que está
-- sendo enviado (porcentagem, api/lib/semelhantes.js) e pede uma resposta quando passa de 60%: "é outro meme" (com uma nota
-- opcional do que muda). O servidor refaz a conta no envio (não confia no navegador) e guarda aqui o que a pessoa viu e o que
-- respondeu, para a moderação avaliar: { resposta, nota, maior_pct, viu: [{ id, titulo, ano, pct, nivel }], em }.
ALTER TABLE envios ADD COLUMN IF NOT EXISTS conferencia JSONB;
