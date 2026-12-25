-- Boas novas: "Não mostrar novamente as novidades". Vale para a conta em qualquer aparelho; dá para ligar de novo em "Novidades" (rodapé).
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS novidades_desligadas BOOLEAN NOT NULL DEFAULT false;
