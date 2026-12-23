-- Miniatura dos memes do X que ficaram sem capa: desde dez/2026 o X não entrega mais os dados do vídeo ao servidor.
-- Endereços vistos no post oficial incorporado (23/12/2026). Só preenche quem está vazio e continua com o mesmo post.
UPDATE memes m SET video_capa = 'https://pbs.twimg.com/' || v.capa
FROM (VALUES
  ('1461779716113850371', 'ext_tw_video_thumb/1461779612795645953/pu/img/CLPfbq3eHQGX-8DS.jpg'),
  ('835331727543369728', 'ext_tw_video_thumb/835331418431574017/pu/img/jdwDylgarZ4vFiv3.jpg'),
  ('1553745564868935680', 'ext_tw_video_thumb/1553745388238262272/pu/img/EukgPlHc7bGXMd0x.jpg'),
  ('1545893361999020033', 'ext_tw_video_thumb/1545892999544070144/pu/img/kr_Cvg-UTKoW_NGG.jpg'),
  ('1568370983425216515', 'ext_tw_video_thumb/1568370953377177601/pu/img/ilUTNnhv8xbwxif0.jpg'),
  ('2050964241432072432', 'amplify_video_thumb/2050964168396648448/img/htllPzORJVZSF1R2.jpg'),
  ('1560680076873695233', 'ext_tw_video_thumb/1560680007483129856/pu/img/a394ne9X7cfHzYql.jpg'),
  ('1571266433463586816', 'ext_tw_video_thumb/1571266410751328257/pu/img/ZU_BhMygVAyN2S2I.jpg'),
  ('1881905149209346114', 'amplify_video_thumb/1881905089712951296/img/ZzFG69mRvgiFj0ge.jpg'),
  ('1870338313921401009', 'ext_tw_video_thumb/1870338280064946176/pu/img/t7Zz4tVN7IEigHCC.jpg'),
  ('1949648497038258455', 'ext_tw_video_thumb/1949648135380201472/pu/img/o8fhUOO3nCzvqEWx.jpg'),
  ('2116221383856271800', 'amplify_video_thumb/2116221367443984384/img/bV31y-a070eM2Fio.jpg'),
  ('2119543061797564459', 'amplify_video_thumb/2119543041014759424/img/S-U5t42Dn0afCg-Q.jpg')
) AS v(post, capa)
WHERE m.video_capa IS NULL AND m.video_url ~ ('^https://(www\.|mobile\.)?(x|twitter)\.com/[A-Za-z0-9_]+/status/' || v.post || '($|[/?#])');
