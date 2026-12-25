-- Miniatura dos memes do X que entraram depois da 081: o X continua sem entregar os dados do vídeo ao servidor.
-- Endereços vistos no post oficial incorporado (24/12/2026). Só preenche quem está vazio e continua com o mesmo post.
UPDATE memes m SET video_capa = 'https://pbs.twimg.com/' || v.capa
FROM (VALUES
  ('2108667027493736496', 'amplify_video_thumb/2108667007931473921/img/cFbhAciMYOhcXTim.jpg'),
  ('1277696948607299585', 'ext_tw_video_thumb/1277696918450307074/pu/img/ampEv6W1Bb0SH_YB.jpg'),
  ('1365054373299179528', 'ext_tw_video_thumb/1365054134962028551/pu/img/gbMo-LWTyY6KSqzg.jpg'),
  ('2011132184917143583', 'amplify_video_thumb/2011132099739160576/img/vF-uGJrlBuob4Gml.jpg'),
  ('1815904599963771010', 'ext_tw_video_thumb/1815904549040799744/pu/img/Xmd04rJrlKNcnEQQ.jpg'),
  ('2041138867693035770', 'amplify_video_thumb/2039676998893649920/img/6hmQpZ7pStXNSK2E.jpg'),
  ('2075017702981202417', 'amplify_video_thumb/2075017443328593920/img/-cHIXWChNkZoRDKY.jpg'),
  ('2123024869449195598', 'amplify_video_thumb/2123024853888380928/img/cD3AtaU-oIlXOTw3.jpg')
) AS v(post, capa)
WHERE m.video_capa IS NULL AND m.video_url ~ ('^https://(www\.|mobile\.)?(x|twitter)\.com/[A-Za-z0-9_]+/status/' || v.post || '($|[/?#])');
