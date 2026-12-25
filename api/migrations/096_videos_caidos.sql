-- 096 · Vídeo caído: avisos também de X, Instagram, TikTok e Facebook, e o aviso no sino dos administradores.
-- Nas redes a checagem é menos certa que no YouTube (elas não dizem por que o vídeo não abriu), então contam os avisos de visitantes:
-- o sino só toca com 2 pessoas avisando do mesmo link. ok_em = a equipe conferiu e está tocando (os avisos param por 7 dias).
CREATE TABLE IF NOT EXISTS videos_rede_avisos (
  meme_id      TEXT NOT NULL REFERENCES memes(id) ON DELETE CASCADE ON UPDATE CASCADE,
  video_url    TEXT NOT NULL,
  motivo       TEXT NOT NULL,
  vezes        INT  NOT NULL DEFAULT 1,
  primeira_em  TIMESTAMPTZ NOT NULL DEFAULT now(),
  ultima_em    TIMESTAMPTZ NOT NULL DEFAULT now(),
  avisado_em   TIMESTAMPTZ,
  ok_em        TIMESTAMPTZ,
  PRIMARY KEY (meme_id, video_url)
);
ALTER TABLE videos_bloqueados ADD COLUMN IF NOT EXISTS avisado_em TIMESTAMPTZ;
-- o player manda o mesmo código (101/150) para "bloqueado fora do YouTube" e "restrição de idade": aqui fica o que o YouTube respondeu.
-- Só idade não é vídeo caído (não vai para o sino nem para a lista), mas a linha fica: os jogos usam para não sortear vídeo que não toca.
ALTER TABLE videos_bloqueados ADD COLUMN IF NOT EXISTS motivo TEXT;
-- os que já estavam na lista não viram "caiu hoje"
UPDATE videos_bloqueados SET avisado_em = primeira_em WHERE avisado_em IS NULL;
