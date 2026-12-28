# Retrospectiva do ano

Só para quem está logado. Sem conta, o site não conta, não pergunta e não mostra nada.

| Quando | O que acontece |
|---|---|
| 01/01/2027 | começa a contagem, do zero (cada meme aberto, verbete lido e tweet lido) |
| 20/11 de cada ano | aviso no sininho de quem cuida da retrospectiva (`RESPONSAVEL`, em `api/retrospectiva/servico.js`) para revisar |
| 20/12 de cada ano | sai para todo mundo com 10 memes vistos ou mais; os números são calculados uma vez e não mudam |

Quem chega a 10 memes depois do dia 20/12 recebe a dela nesse momento.

## Combinado para a revisão de 2027 (pedido em 27/12/2026, ainda não feito)

- Separar os mais vistos em três listas: **vídeos**, **imagens** e **tweets**.
- Incluir a categoria Tweets (nãotwitter): os tweets que a pessoa mais leu.
- Os dados já são guardados desde 01/01/2027 em `retro_vistos` (`tipo` = `meme`, `verbete` ou `tweet`). Vídeo ou imagem sai do próprio meme.

## Onde fica cada coisa

- `api/retrospectiva/servico.js`: contagem, cálculo, aviso de revisão, publicação no perfil. `tipos.js`: como sai cada um dos 12 tipos.
- `common.js` (`retroInicio`): decide se mostra a janela (uma vez), a faixa (até ver, fechar ou passar 15 dias) e o item do menu.
- `retrospectiva.js` e `.css`: janela, faixa, as 7 telas e o compartilhar. `retro-arte.js`: as artes em 1080×1920.
- `sons/retro/`: um som por tela (`tela1` a `tela7`) e um por visual. Foram criados para o site, sem gravação de terceiros.

## Regras

- Compartilhar só no perfil da pessoa e no Discord.
- Os 12 visuais valem só para o resumo. As outras telas e "Todas" saem no visual padrão.
- Meme com selo de cuidado (+18) conta no total, mas não aparece com foto.
- Tweet conta como lido na página dele ou depois de 2 segundos na tela, na lista. Coberto (+18) não conta.
- Reabrir a mesma coisa em menos de 20 minutos não conta outra vez.

## Ver antes da hora

Admin logado: `/?retrospectiva=previa`. Mostra os próprios números de até agora ou, com menos de 10 memes, um exemplo. Na prévia não dá para publicar no perfil.
