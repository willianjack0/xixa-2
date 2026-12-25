-- Retroativo: quem já tinha posto meme direto no site (painel ou chave MCP) recebe o mesmo que passa a valer daqui para a frente
-- (api/economia/equipe.js): 25 XP e as moedas de um envio aprovado por meme que está no ar. O dono vem do log de auditoria;
-- meme de carga inicial ou de antes do log não tem dono registrado e fica de fora. Uma vez por pessoa e meme: rodar de novo não paga outra vez.
-- Teto de 1.000 XP por pessoa (40 memes a 25 XP), com as moedas desses mesmos memes. Os que passam do teto ficam anotados em
-- memes_diretos_sem_premio, para não pagarem depois se alguém ocultar e publicar de novo. Meme novo não tem teto.
CREATE TABLE memes_diretos_sem_premio (
  usuario_id  BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  ref         TEXT NOT NULL,
  PRIMARY KEY (usuario_id, ref)
);
CREATE TEMP TABLE diretos ON COMMIT DROP AS
SELECT DISTINCT ON (m.id) l.usuario_id, 'meme:' || m.id AS ref, l.criado_em
  FROM memes m JOIN log_auditoria l ON l.acao = 'meme.criar' AND l.alvo = 'memes:' || m.id AND l.usuario_id IS NOT NULL
 WHERE m.status = 'publicado' ORDER BY m.id, l.id;
DELETE FROM diretos d WHERE NOT EXISTS (SELECT 1 FROM usuarios u WHERE u.id = d.usuario_id)
    OR EXISTS (SELECT 1 FROM eventos_xp e WHERE e.usuario_id = d.usuario_id AND e.motivo = 'meme_direto' AND e.ref = d.ref);

-- do mais antigo para o mais novo, até o teto
INSERT INTO memes_diretos_sem_premio (usuario_id, ref)
SELECT usuario_id, ref FROM (SELECT usuario_id, ref, row_number() OVER (PARTITION BY usuario_id ORDER BY criado_em, ref) AS n FROM diretos) x
 WHERE n * coalesce((SELECT (valor->>'meme_direto')::int FROM regras_economia WHERE chave = 'xp_ganho'), 25) > 1000;
DELETE FROM diretos d USING memes_diretos_sem_premio p WHERE p.usuario_id = d.usuario_id AND p.ref = d.ref;

-- a data é a do dia em que o meme entrou: o ranking da semana não muda por causa de meme antigo
INSERT INTO eventos_xp (usuario_id, valor, motivo, ref, criado_em)
SELECT usuario_id, coalesce((SELECT (valor->>'meme_direto')::int FROM regras_economia WHERE chave = 'xp_ganho'), 25), 'meme_direto', ref, criado_em FROM diretos;
INSERT INTO movimentos_moeda (usuario_id, valor, motivo, ref, criado_em)
SELECT usuario_id, coalesce((SELECT (valor->>'envio_aprovado')::int FROM regras_economia WHERE chave = 'recompensa_moedas'), 25), 'meme_direto', ref, criado_em FROM diretos;

UPDATE usuarios u SET xp = u.xp + s.xp, moedas = u.moedas + s.moedas
  FROM (SELECT d.usuario_id, sum(e.valor) AS xp, sum(v.valor) AS moedas FROM diretos d
          JOIN eventos_xp e ON e.usuario_id = d.usuario_id AND e.motivo = 'meme_direto' AND e.ref = d.ref
          JOIN movimentos_moeda v ON v.usuario_id = d.usuario_id AND v.motivo = 'meme_direto' AND v.ref = d.ref GROUP BY 1) s
 WHERE u.id = s.usuario_id;
