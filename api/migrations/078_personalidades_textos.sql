-- 078 · Memepédia das pessoas e programas: primeiros textos (quem é, por que virou meme, onde está hoje, curiosidades).
-- Só preenche campo VAZIO: se alguém da equipe já publicou um texto naquele campo, o dela fica. Página que não existe é pulada.
-- Autor: a conta Subversivo, quando existir (em banco novo fica sem autor). Tudo continua editável pela Memepédia, como qualquer texto.
INSERT INTO personalidade_textos (personalidade_id, campo, texto, fonte, usuario_id, status, revisado_em)
SELECT p.id, v.campo, v.texto, v.fonte, (SELECT u.id FROM usuarios u WHERE lower(u.apelido) = 'subversivo'), 'aprovado', now()
  FROM (VALUES
  ('a-praca-e-nossa', 'origem', 'Humorístico do SBT no ar desde 7 de maio de 1987. É herdeiro da Praça da Alegria, que Manuel de Nóbrega criou em 1956. O filho dele, Carlos Alberto de Nóbrega, fica no banco enquanto os personagens passam.', 'https://pt.wikipedia.org/wiki/A_Pra%C3%A7a_%C3%89_Nossa'),
  ('a-praca-e-nossa', 'porque', 'Personagem com bordão, repetido toda semana, é praticamente uma fábrica de meme. Vera Verão, Paulinho Gogó e companhia já vinham com a frase pronta para repetir na escola.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/A_Pra%C3%A7a_%C3%89_Nossa'),
  ('a-praca-e-nossa', 'hoje', 'Continua no ar no SBT, com Carlos Alberto de Nóbrega e o filho Marcelo.', 'https://pt.wikipedia.org/wiki/A_Pra%C3%A7a_%C3%89_Nossa'),
  ('a-praca-e-nossa', 'curiosidades', '- Já teve cerca de 250 personagens e mais de mil programas inéditos.
- Em 2010, abriu espaço fixo para o stand-up na TV aberta.
- Em 2015, virou peça: o Proibidão da Praça, só com piadas que não podiam ir ao ar.', 'https://pt.wikipedia.org/wiki/A_Pra%C3%A7a_%C3%89_Nossa'),
  ('alanzoka', 'origem', 'Alan Ferreira Pereira, paulistano de 1990, é um dos streamers mais seguidos do Brasil. Começou no YouTube em 2011, no canal EDGE, com jogos de terror e partidas com amigos, e migrou para a Twitch em 2018.', 'https://pt.wikipedia.org/wiki/Alanzoka'),
  ('alanzoka', 'porque', 'Ele passa horas ao vivo falando besteira com a maior calma do mundo, e a comunidade recorta tudo. Uma piada ruim contada no meio do jogo, como a do tijolinho, vira referência interna por anos.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Alanzoka'),
  ('alanzoka', 'hoje', 'Continua ligado às lives de jogos. Em julho de 2022, passava de 5,8 milhões de seguidores e aparecia entre os 20 maiores streamers do mundo na Twitch.', 'https://pt.wikipedia.org/wiki/Alanzoka'),
  ('alanzoka', 'curiosidades', '- Formado em Gastronomia pela Anhembi Morumbi.
- EDGE era sigla de Electronic Desire Gamers Entertainment.
- Jogou pela seleção brasileira de Overwatch em 2016, com o nome Nextage.
- O primeiro vídeo dele foi de Minecraft.', 'https://pt.wikipedia.org/wiki/Alanzoka'),
  ('alborghetti', 'origem', 'Luiz Carlos Alborghetti (1945 a 2009) foi jornalista policial, radialista e político do Paraná. Criou o programa Cadeia, que saiu do rádio para a TV e, em 1992, ganhou versão nacional.', 'https://pt.wikipedia.org/wiki/Luiz_Carlos_Alborghetti'),
  ('alborghetti', 'porque', 'Ele apresentava notícia aos berros, com um porrete de madeira batendo na mesa. Muito antes de existir corte de internet, cada bronca já vinha pronta para virar um.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Luiz_Carlos_Alborghetti'),
  ('alborghetti', 'hoje', 'Alborghetti morreu em Curitiba, em 9 de dezembro de 2009, aos 64 anos. Os vídeos continuam circulando e ele é lembrado como o pai do jornalismo policial de estúdio com gritaria.', 'https://pt.wikipedia.org/wiki/Luiz_Carlos_Alborghetti'),
  ('alborghetti', 'curiosidades', '- Revelou Ratinho, que foi repórter dele por doze anos.
- Foi deputado estadual por 16 anos.
- No fim da carreira, foi para a internet com o Cadeia Sem Censura.', 'https://pt.wikipedia.org/wiki/Luiz_Carlos_Alborghetti'),
  ('amada-foca', 'origem', 'Amada Foca é um canal de esquetes de humor criado em maio de 2013, com Bento Ribeiro, Bruno Sutter, Paulinho Serra e Daniel Furlan, todos vindos da MTV. A direção era de Marcelo Botta e Gabriel Di Giacomo.', 'https://rollingstone.com.br/artigo/com-mtv-brasileira-sendo-reformatada-na-tv-paga-ex-vjs-da-emissora-antiga-migram-para-o-youtube/'),
  ('amada-foca', 'porque', 'Era o humor da MTV sem a MTV: conversa comum que vai ficando absurda, e ninguém rindo da própria piada. O “eu li num artigo!”, do Daniel Furlan, ainda descreve muita gente.

Obs.: o motivo é a nossa leitura do meme.', 'https://rollingstone.com.br/artigo/com-mtv-brasileira-sendo-reformatada-na-tv-paga-ex-vjs-da-emissora-antiga-migram-para-o-youtube/'),
  ('amada-foca', 'hoje', 'O canal ficou como lembrança querida da década passada. Não achamos notícia de uma volta.', 'https://rollingstone.com.br/artigo/com-mtv-brasileira-sendo-reformatada-na-tv-paga-ex-vjs-da-emissora-antiga-migram-para-o-youtube/'),
  ('amada-foca', 'curiosidades', '- Em poucos meses, já tinha 76 mil inscritos e fazia comercial para uma rede de hotéis.
- Daniel Furlan apresentava o Foca News, o jornal do canal.
- Os vídeos saíam às segundas, ao meio-dia.', 'https://tv-quase.fandom.com/pt-br/wiki/Daniel_Furlan'),
  ('ana-maria-braga', 'origem', 'Jornalista e apresentadora nascida em São Joaquim da Barra (SP). Fez sucesso na Record com o Note e Anote e, desde 1999, comanda o Mais Você, nas manhãs da Globo.', 'https://pt.wikipedia.org/wiki/Ana_Maria_Braga'),
  ('ana-maria-braga', 'porque', 'São décadas de programa ao vivo todo dia: receita que dá errado, fantasia inacreditável, comentário sem filtro e um papagaio de espuma como parceiro. Em 2021, ela contou que já se importou com as críticas e que hoje se diverte com os memes.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Ana_Maria_Braga'),
  ('ana-maria-braga', 'hoje', 'Segue no Mais Você, depois de renovar com a Globo.', 'https://pt.wikipedia.org/wiki/Ana_Maria_Braga'),
  ('ana-maria-braga', 'curiosidades', '- Antes da TV, se formou em Ciências Biológicas pela Unesp.
- O Note e Anote rendeu a ela um título no Guinness.
- O Louro José era manipulado e dublado por Tom Veiga, que morreu em 2020.
- As cadelas dela também aparecem no cenário.', 'https://pt.wikipedia.org/wiki/Ana_Maria_Braga'),
  ('ana-mary-b', 'origem', 'Ana Mary B. é uma personagem drag que nasceu como paródia da Ana Maria Braga, num perfil falso do Orkut, por volta de 2007. O visual de hoje só apareceu na pandemia, e a personagem foi ficando cada vez menos parecida com a original.', 'https://quenty.com.br/resumo/6-novembro-2026/paizinho-dos-looks-trava-na-maquiagem-da-ana-mary-b-no-corrida-das-blogueiras-8-e-vira-assunto'),
  ('ana-mary-b', 'porque', 'Batom no dente, sobrancelha lá em cima, peruca fora do lugar e a certeza de que está linda. Cada crítica à maquiagem virava um exagero novo. E o “legal, né?” dela quer dizer exatamente o contrário.

Obs.: o motivo é a nossa leitura do meme.', 'https://quenty.com.br/resumo/6-novembro-2026/paizinho-dos-looks-trava-na-maquiagem-da-ana-mary-b-no-corrida-das-blogueiras-8-e-vira-assunto'),
  ('ana-mary-b', 'hoje', 'Apresenta o Reage DiaTV, ao lado de Jenny Prioli, e aparece em vários programas do canal.', 'https://diatv.live/programas/reage-diatv'),
  ('ana-mary-b', 'curiosidades', '- O público ajudou a criar o visual sem querer: as reclamações nos comentários viravam ideia.
- Na Corrida das Blogueiras 8, a prova de copiar a maquiagem dela fez um participante desistir na hora. Foi a primeira desistência da história do programa.
- Tem cerca de 280 mil seguidores no Instagram.', 'https://quenty.com.br/resumo/6-novembro-2026/paizinho-dos-looks-trava-na-maquiagem-da-ana-mary-b-no-corrida-das-blogueiras-8-e-vira-assunto'),
  ('andressa-urach', 'origem', 'Modelo, apresentadora e escritora gaúcha, nascida em Ijuí em 1987. Apareceu na TV em 2011, no Legendários, e ficou nacionalmente conhecida em A Fazenda 6, em 2013.', 'https://pt.wikipedia.org/wiki/Andressa_Urach'),
  ('andressa-urach', 'porque', 'Ela muda de fase por inteiro e em público, e cada uma rende frases ditas com convicção total. As brigas em A Fazenda e as respostas curtas em entrevista viraram figurinha.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Andressa_Urach'),
  ('andressa-urach', 'hoje', 'Segue muito ativa nas redes. Em 2026, voltou ao noticiário por uma troca de provocações com Patixa Teló no Rancho do Maia.', 'https://pt.wikipedia.org/wiki/Andressa_Urach'),
  ('andressa-urach', 'curiosidades', '- A autobiografia Morri para Viver passou de 1 milhão de cópias.
- Já foi chamada de Musa do Kuduro, por dançar com Latino.
- Em 2023, disse que queria passar a se chamar Andressa Fênix.', 'https://pt.wikipedia.org/wiki/Andressa_Urach'),
  ('anitta', 'origem', 'Larissa de Macedo Machado nasceu no Rio de Janeiro em 1993 e começou a cantar no coral de uma igreja em Honório Gurgel. Em 2010, entrou para a Furacão 2000, e em 2013 estourou com o Show das Poderosas.', 'https://pt.wikipedia.org/wiki/Anitta'),
  ('anitta', 'porque', 'Ela responde a tudo na lata, faz careta em entrevista e nunca teve medo de rir da própria história. O “é muito importante estudar”, gravado antes da fama, volta todo ano na época do Enem.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Anitta'),
  ('anitta', 'hoje', 'Virou o nome brasileiro mais conhecido do pop lá fora: levou Envolver ao topo do ranking global do Spotify em 2022 e lançou Funk Generation em 2024.', 'https://pt.wikipedia.org/wiki/Anitta'),
  ('anitta', 'curiosidades', '- Foi a primeira brasileira a ganhar um prêmio do VMA, em 2022.
- Tem estátua de cera no Madame Tussauds de Nova York.
- A maior referência musical dela é Mariah Carey.
- Fez curso técnico em Administração antes da carreira.', 'https://pt.wikipedia.org/wiki/Anitta'),
  ('arminda', 'origem', 'Arminda Melo Dantas é a vilã de Grazi Massafera em Três Graças, novela de Aguinaldo Silva que estreou na Globo em 20 de outubro de 2025. Rica, viúva e maldosa com todo mundo, da mãe à empregada.', 'https://www.itatiaia.com.br/entretenimento/quem-e-grazi-massafera-em-tres-gracas-conheca-arminda/'),
  ('arminda', 'porque', 'Ela veio de fábrica com frase venenosa e figurino de vilã clássica. Até a escada da mansão viralizou no primeiro capítulo, com o público apostando quem ia rolar por ela.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.cnnbrasil.com.br/pop/tv/tres-gracas-escada-de-arminda-viraliza-nas-redes-e-autor-reage/'),
  ('arminda', 'hoje', 'A novela terminou em 15 de maio de 2026. Na última cena, Arminda encara a câmera e diz que está pronta para o close, uma homenagem ao filme Crepúsculo dos Deuses.', 'https://www.adorocinema.com/noticias/series/noticia-1000204467/'),
  ('arminda', 'curiosidades', '- O “Luiz Henrique Rios” que ela cita no fim é o diretor da novela.
- Aguinaldo Silva também é o pai da Nazaré Tedesco, homenageada no último capítulo.
- Antes da estreia, a Globo gravou Arminda reagindo à morte de Odete Roitman.
- Grazi ficou famosa no BBB 5, em que foi vice.', 'https://www.cnnbrasil.com.br/pop/quem-e-luiz-henrique-rios-que-arminda-cita-no-final-tres-gracas-conheca/'),
  ('barbixas', 'origem', 'Grupo de humor formado por Daniel Nascimento, Anderson Bizzocchi e Elidio Sanna, em atividade desde 2004. O maior sucesso é o Improvável, espetáculo de improviso criado em 2007.', 'https://pt.wikipedia.org/wiki/Barbixas'),
  ('barbixas', 'porque', 'No improviso, a plateia dá o tema e ninguém sabe o que vem. Os erros e as sacadas viraram vídeos curtos no YouTube numa época em que quase ninguém fazia isso, e a websérie passou de 500 milhões de acessos.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Barbixas'),
  ('barbixas', 'hoje', 'Em 2021, eles abriram o próprio espaço em São Paulo, o Clube Barbixas, na Rua Augusta.', 'https://pt.wikipedia.org/wiki/Barbixas'),
  ('barbixas', 'curiosidades', '- Ganharam um campeonato de improviso em Bogotá, em 2010.
- Já se apresentaram num festival de improviso em Amsterdã.
- Passaram pela MTV Brasil a partir de 2009.', 'https://pt.wikipedia.org/wiki/Barbixas'),
  ('bbb', 'origem', 'Reality show da Globo, no ar desde 29 de janeiro de 2002, baseado num formato holandês. Um grupo fica trancado numa casa cheia de câmeras, e o público decide quem sai.', 'https://pt.wikipedia.org/wiki/Big_Brother_Brasil'),
  ('bbb', 'porque', 'São três meses de gente confinada, cansada e filmada 24 horas. Sempre sai uma frase errada, um choro ou uma cara estranha, e a internet trabalha mais rápido que a edição do programa.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Big_Brother_Brasil'),
  ('bbb', 'hoje', 'Segue como uma das maiores audiências da Globo, com Tadeu Schmidt no comando desde 2022.', 'https://pt.wikipedia.org/wiki/Big_Brother_Brasil'),
  ('bbb', 'curiosidades', '- O nome vem do livro 1984, de George Orwell.
- O paredão entre Felipe Prior, Manu Gavassi e Mari Gonzalez, em 2020, teve cerca de 1,5 bilhão de votos e entrou no Guinness.
- Marisa Orth dividiu a apresentação com Pedro Bial no comecinho.
- As estalecas só apareceram no BBB 5, e o Big Fone, no BBB 8.', 'https://pt.wikipedia.org/wiki/Big_Brother_Brasil'),
  ('belle-belinha', 'origem', 'Belle Belinha é uma influenciadora que apareceu no TikTok no começo da pandemia. Ficou conhecida pelos vídeos de passeio por São Paulo, principalmente pela Liberdade, narrados com um jeito de falar só dela.', 'https://ohoje.com/2022/08/15/saiba-quem-e-belle-belinha-a-nova-personalidade-da-internet/'),
  ('belle-belinha', 'porque', 'Ela faz perguntas para o nada com cara de desconfiada, e a frase gruda. O “cadê o banheiro dos não-bináries?”, dito no meio de um shopping, virou resposta pronta.

Obs.: o motivo é a nossa leitura do meme.', 'https://ohoje.com/2022/08/15/saiba-quem-e-belle-belinha-a-nova-personalidade-da-internet/'),
  ('belle-belinha', 'hoje', 'Seguiu como influenciadora, com bordões que ainda circulam em figurinha e dublagem.', 'https://ohoje.com/2022/08/15/saiba-quem-e-belle-belinha-a-nova-personalidade-da-internet/'),
  ('belle-belinha', 'curiosidades', '- Foi chamada para o clipe de Cachorrinhas, de Luísa Sonza, que já tinha imitado um bordão dela.
- Antes da fama, trabalhou com telemarketing.
- Cita Luísa Sonza, Larissa Manoela e Kéfera como inspirações.', 'https://ohoje.com/2022/08/15/saiba-quem-e-belle-belinha-a-nova-personalidade-da-internet/'),
  ('bibi-perigosa', 'origem', 'Personagem de Juliana Paes em A Força do Querer, novela de Gloria Perez exibida pela Globo entre abril e outubro de 2017. Bibi larga a vida certinha para seguir o marido, Rubinho, no crime.', 'https://pt.wikipedia.org/wiki/A_For%C3%A7a_do_Querer'),
  ('bibi-perigosa', 'porque', 'O amor cego, as desculpas cada vez piores para o marido e a mudança de visual fizeram o país discutir Bibi como se fosse vizinha. O nome virou apelido para quem defende namorado indefensável.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/A_For%C3%A7a_do_Querer'),
  ('bibi-perigosa', 'hoje', 'A novela foi reprisada entre setembro de 2020 e março de 2021, em plena pandemia, e apresentou a personagem para mais gente.', 'https://pt.wikipedia.org/wiki/A_For%C3%A7a_do_Querer'),
  ('bibi-perigosa', 'curiosidades', '- Foi inspirada na história real de Fabiana Escobar, que escreveu o livro Perigosa.
- A grande rival dela na trama é a policial Jeiza, de Paolla Oliveira.', 'https://pt.wikipedia.org/wiki/A_For%C3%A7a_do_Querer'),
  ('blogueirinha', 'origem', 'Blogueirinha é a personagem de Bruno Matos, criador de Mesquita (RJ). É uma influenciadora mimada, mal informada e convencida, que nasceu nos stories para tirar sarro das blogueiras de verdade.', 'https://viva.com.br/cultura-e-lazer/quem-e-blogueirinha-personagem-em-meio-a-especulacoes-sobre-novo-destino.html'),
  ('blogueirinha', 'porque', 'No De Frente com Blogueirinha, ela trata a celebridade mal, erra o nome, interrompe e cobra explicação. O convidado perde o eixo, e o corte já sai pronto.

Obs.: o motivo é a nossa leitura do meme.', 'https://viva.com.br/cultura-e-lazer/quem-e-blogueirinha-personagem-em-meio-a-especulacoes-sobre-novo-destino.html'),
  ('blogueirinha', 'hoje', 'Depois da temporada de 2025, Bruno Matos deixou a DiaTV e acertou com o Grupo Globo um programa ao vivo da personagem no Multishow.', 'https://diariodonordeste.verdesmares.com.br/entretenimento/zoeira/blogueirinha-tera-novo-programa-ao-vivo-no-multishow-e-globoplay-1.3784724'),
  ('blogueirinha', 'curiosidades', '- O cenário do programa é uma brincadeira com o De Frente com Gabi, de Marília Gabriela.
- As fontes não combinam sobre o nascimento da personagem: algumas dizem 2016, outras 2017.
- Bruno Matos entrou na lista Forbes Under 30 de 2023.', 'https://forbes.com.br/forbes-tech/2024/01/blogueirinha-como-bruno-matos-criou-a-personagem-do-ano/'),
  ('bob-esponja', 'origem', 'Bob Esponja Calça Quadrada foi criado pelo biólogo marinho e animador Stephen Hillenburg. A estreia oficial foi em julho de 1999 e, no Brasil, em fevereiro de 2000, na Nickelodeon.', 'https://pt.wikipedia.org/wiki/SpongeBob_SquarePants'),
  ('bob-esponja', 'porque', 'O desenho exagera cada expressão, então qualquer quadro pausado serve para alguma situação: cansaço, deboche, pânico, preguiça. É provavelmente o personagem com mais memes por episódio.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/SpongeBob_SquarePants'),
  ('bob-esponja', 'hoje', 'A série continua em produção, com filmes e derivados como Kamp Koral e o programa do Patrick.', 'https://pt.wikipedia.org/wiki/SpongeBob_SquarePants'),
  ('bob-esponja', 'curiosidades', '- Quase se chamou SpongeBoy, mas o nome já tinha dono.
- A ideia veio de uma revistinha que Hillenburg fez para ensinar biologia marinha.
- Existe um cogumelo batizado em homenagem a ele, o Spongiforma squarepantsii.
- No Brasil, já passou pela Globo e pelo SBT.', 'https://pt.wikipedia.org/wiki/SpongeBob_SquarePants'),
  ('brino', 'origem', 'Brino é Bruno Moreira, criador de conteúdo que cresceu no YouTube com vídeos de reação e humor. O canal dele foi aberto em 2021.', 'https://www.meioemensagem.com.br/videos/brino-alem-do-react'),
  ('brino', 'porque', 'Ele reage às coisas sem fazer esforço para parecer engraçado, e é aí que funciona. A cara dele diante de um vídeo ruim costuma ser melhor que o vídeo.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.meioemensagem.com.br/videos/brino-alem-do-react'),
  ('brino', 'hoje', 'Em março de 2026, tinha mais de 7 milhões de inscritos no YouTube e 10,8 milhões de seguidores no TikTok, e estava indo além do react, com programa e projetos com marcas.', 'https://www.meioemensagem.com.br/videos/brino-alem-do-react'),
  ('brino', 'curiosidades', '- O canal já se chamou BruninZor, segundo o TheTVDB.
- Ele costuma aparecer em vídeos com T3ddy e Felipe Neto.', 'https://www.meioemensagem.com.br/videos/brino-alem-do-react'),
  ('brksedu', 'origem', 'BRKsEDU é Eduardo Benvenuti, um dos pioneiros dos vídeos de games no Brasil, com canal desde 2010. Antes disso, trabalhava no mercado financeiro.', 'https://pt.wikipedia.org/wiki/BRKsEDU'),
  ('brksedu', 'porque', 'Ele é o tiozão educado dos games: fala com calma, elogia a geometria do cenário e, quando escapa uma palavra torta, o contraste faz tudo sozinho.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/BRKsEDU'),
  ('brksedu', 'hoje', 'Continua como um dos nomes mais antigos dos games no YouTube brasileiro. Também fez um documentário sobre a busca pela licença de piloto.', 'https://pt.wikipedia.org/wiki/BRKsEDU'),
  ('brksedu', 'curiosidades', '- BRKs era o nome do clã dele nos jogos online.
- Foi capitão do Brasil na Copa do Mundo de Overwatch, em 2016.
- Virou personagem do jogo Humankind e dublou o Dandy Ace.', 'https://pt.wikipedia.org/wiki/BRKsEDU'),
  ('broxada', 'origem', 'Broxada Sinistra é um podcast de humor que começou em março de 2020, com Magalzão, Totoro e Galatron. A própria descrição promete desinformação, ideia errada e banana chips.', 'https://thetvdb.com/series/broxada-sinistra'),
  ('broxada', 'porque', 'É conversa de bar gravada, sem freio e com piada interna em cima de piada interna. Quem entra no meio não entende nada, e isso faz parte.

Obs.: o motivo é a nossa leitura do meme.', 'https://thetvdb.com/series/broxada-sinistra'),
  ('broxada', 'hoje', 'Voltou em agosto de 2022 como Broxada Sinistra Shippuden, com Magal, Totoro, Lil Vinicinho e Márcio Pastor.', 'https://www.thetvdb.com/series/broxada-sinistra-shippuden'),
  ('broxada', 'curiosidades', '- Shippuden é referência ao nome da segunda fase do anime Naruto.
- Casimiro foi convidado em dezembro de 2020, antes de virar o Cazé que todo mundo conhece.', 'https://thetvdb.com/series/broxada-sinistra'),
  ('bruno-henrique', 'origem', 'Bruno Henrique é atacante e chegou ao Flamengo em janeiro de 2019. Naquele mesmo ano, ganhou a Libertadores e o Brasileirão e foi eleito o melhor jogador do torneio continental.', 'https://pt.wikipedia.org/wiki/Bruno_Henrique'),
  ('bruno-henrique', 'porque', 'Ele disse que o time estava em “outro patamar”, a pronúncia saiu “otô patamar”, e a torcida adotou na hora. Depois ainda vieram a leitura decorada do recado da pandemia e a criança chorando no hino.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.lance.com.br/flamengo/bruno-henrique-pronuncia-sobre-caso-com-marca-oto-patamar-sigo-tranquilo.html'),
  ('bruno-henrique', 'hoje', 'Virou um dos jogadores com mais títulos da história do Flamengo e passou dos 100 gols pelo clube. O bordão continua sendo usado por ele e pela torcida.', 'https://pt.wikipedia.org/wiki/Bruno_Henrique'),
  ('bruno-henrique', 'curiosidades', '- Gabigol tatuou “Oto Patamá” na perna.
- A expressão foi parar na Justiça, numa disputa com uma marca de mesmo nome.
- Em 2024, outra criança chorou no colo dele durante o hino. Dessa vez, ele acalmou o pequeno e saiu elogiado.', 'https://pt.wikipedia.org/wiki/Bruno_Henrique'),
  ('cabo-daciolo', 'origem', 'Benevenuto Daciolo, nascido em Florianópolis em 1976, é bombeiro militar, pastor e político. Foi eleito deputado federal pelo Rio em 2014 e disputou a Presidência em 2018.', 'https://pt.wikipedia.org/wiki/Cabo_Daciolo'),
  ('cabo-daciolo', 'porque', 'Nos debates de 2018, ele citava a Bíblia, falava em conspirações e encerrava tudo com “Glória a Deus!” gritado. No meio de políticos ensaiados, era impossível não notar.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Cabo_Daciolo'),
  ('cabo-daciolo', 'hoje', 'Terminou a eleição de 2018 em sexto lugar, com 1,26% dos votos, à frente de nomes bem mais conhecidos. Em 2022, filiou-se ao PDT e tentou o Senado pelo Rio.', 'https://pt.wikipedia.org/wiki/Cabo_Daciolo'),
  ('cabo-daciolo', 'curiosidades', '- Passou boa parte da campanha de 2018 orando num monte, no Rio.
- Entrou na política pelo PSOL, partido que o expulsou em 2015.', 'https://pt.wikipedia.org/wiki/Cabo_Daciolo'),
  ('camila-loures', 'origem', 'Youtuber, cantora e atriz de Belo Horizonte, nascida em 1995. Começou no Vine, com vídeos de seis segundos, e virou uma das maiores do YouTube brasileiro.', 'https://pt.wikipedia.org/wiki/Camila_Loures'),
  ('camila-loures', 'porque', 'Ela topa tudo: caçar Pokémon, fazer publi com produção de cinema e rir de si mesma. Também estava na cena em que Juliette perguntou para onde ia o dinheiro do superchat.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Camila_Loures'),
  ('camila-loures', 'hoje', 'Segue com o canal, que passa de 16 milhões de inscritos.', 'https://pt.wikipedia.org/wiki/Camila_Loures'),
  ('camila-loures', 'curiosidades', '- Comprou uma casa só para gravar vídeos.
- O reality XIS, criado por ela, virou jogo de tabuleiro.
- Estreou no cinema em 2023, num filme com a Xuxa.', 'https://pt.wikipedia.org/wiki/Camila_Loures'),
  ('cariucha', 'origem', 'Alessandra Mendes Firmiano, de Nova Iguaçu (RJ), é cantora e apresentadora. Apareceu para o Brasil em 2009, no concurso Garota da Laje, e voltou com tudo em A Fazenda 15, em 2023.', 'https://pt.wikipedia.org/wiki/Cari%C3%BAcha'),
  ('cariucha', 'porque', 'Eliminada do concurso, ela saiu disparando “Eu sou toda natural, sou bonita pra caramba!”, e o desabafo virou um clássico. Anos depois, a língua afiada em A Fazenda rendeu uma segunda leva de memes.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Cari%C3%BAcha'),
  ('cariucha', 'hoje', 'Passou pelo Fofocalizando, no SBT, e em 2026 assumiu o SuperPop, da RedeTV!, no lugar de Luciana Gimenez, que ficou 25 anos no programa.', 'https://www.band.com.br/entretenimento/cariucha-assume-o-superpop-na-redetv-apos-saida-de-luciana-gimenez-202601271341'),
  ('cariucha', 'curiosidades', '- O apelido junta carioca com gaúcha, por causa da origem dos pais.
- Cresceu cantando no coral da igreja.
- Em 2024, ganhou um prêmio de apresentadora revelação.', 'https://pt.wikipedia.org/wiki/Cari%C3%BAcha'),
  ('carminha', 'origem', 'Carminha é a vilã de Adriana Esteves em Avenida Brasil, novela de João Emanuel Carneiro exibida pela Globo em 2012. Boa mãe de família na frente do marido, Tufão, e um terror longe dele.', 'https://www.folhape.com.br/cultura/avenida-brasil-2-carminha-vingativa-volta-de-nina-tufao-e-mae/490352/'),
  ('carminha', 'porque', 'Ela grita, chora, finge e ofende na mesma cena. O congelado no fim de cada capítulo ainda entregava a careta pronta para montagem, e o “me serve, vadia!” virou funk.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.folhape.com.br/cultura/avenida-brasil-2-carminha-vingativa-volta-de-nina-tufao-e-mae/490352/'),
  ('carminha', 'hoje', 'Avenida Brasil foi reprisada entre 2019 e 2020. Em maio de 2026, a imprensa falava numa continuação com Adriana Esteves e Débora Falabella, ainda sem confirmação oficial.', 'https://www.folhape.com.br/cultura/avenida-brasil-2-carminha-vingativa-volta-de-nina-tufao-e-mae/490352/'),
  ('carminha', 'curiosidades', '- Adriana Esteves diz que não pensou em Carminha como vilã e se diverte com os memes.
- Em 2013, a novela Sangue Bom refez a cena da vingança com Ingrid Guimarães.
- A atriz também foi a Nazaré jovem, em Senhora do Destino.', 'https://www.agazeta.com.br/entretenimento/famosos/adriana-esteves-nao-pensou-em-carminha-como-vila-em-avenida-brasil-1019'),
  ('carrossel', 'origem', 'Novela infantil do SBT, exibida de 21 de maio de 2012 a 26 de julho de 2013, com adaptação de Íris Abravanel. É a versão brasileira de uma história que já tinha feito sucesso no México, em 1989.', 'https://pt.wikipedia.org/wiki/Carrossel_(telenovela_brasileira)'),
  ('carrossel', 'porque', 'Cirilo apaixonado, Maria Joaquina esnobando e a professora Helena com paciência de santa. As cenas de drama infantil ficam perfeitas quando usadas para problema de adulto.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Carrossel_(telenovela_brasileira)'),
  ('carrossel', 'hoje', 'Já foi reprisada várias vezes e entrou na Netflix em 2021. Larissa Manoela, a Maria Joaquina, virou estrela da Globo.', 'https://pt.wikipedia.org/wiki/Carrossel_(telenovela_brasileira)'),
  ('carrossel', 'curiosidades', '- Teve 310 capítulos.
- Rendeu a série Patrulha Salvadora e filmes no cinema.
- O nome da música de abertura, Carro-céu, junta carro com céu.
- Quem canta o tema é Priscilla Alcantara e Yudi Tamashiro.', 'https://pt.wikipedia.org/wiki/Carrossel_(telenovela_brasileira)'),
  ('casimiro', 'origem', 'Casimiro Miguel, o Cazé, é um carioca de 1993. Trabalhou no Esporte Interativo e no SBT antes de estourar na Twitch, em 2021, comentando futebol e vídeos aleatórios.', 'https://pt.wikipedia.org/wiki/Casimiro_Miguel'),
  ('casimiro', 'porque', 'Ele reage às coisas como o amigo engraçado do grupo reagiria: chora de rir, comenta casa de rico e dança sem vergonha. Fica fácil recortar e mandar para alguém.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Casimiro_Miguel'),
  ('casimiro', 'hoje', 'É um dos donos da CazéTV, que transmitiu a Copa de 2022 de graça na internet e virou uma das maiores transmissões esportivas do país.', 'https://pt.wikipedia.org/wiki/Casimiro_Miguel'),
  ('casimiro', 'curiosidades', '- Vascaíno a ponto de usar uma aliança do clube no casamento.
- Já juntou mais de 545 mil pessoas ao mesmo tempo na Twitch.
- Foi suspenso da Twitch por 48 horas em 2022, por direitos autorais.', 'https://pt.wikipedia.org/wiki/Casimiro_Miguel'),
  ('casos-de-familia', 'origem', 'Programa do SBT que estreou em 18 de maio de 2004, baseado num formato venezuelano. Famílias levavam a briga para o palco, e a plateia dava palpite.', 'https://pt.wikipedia.org/wiki/Casos_de_Fam%C3%ADlia'),
  ('casos-de-familia', 'porque', 'Tema absurdo na tarja, convidado sem papas na língua e plateia pegando fogo. Bastava um print da tela para ter um meme, e as frases, como a do naitebruique, viviam sozinhas depois.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Casos_de_Fam%C3%ADlia'),
  ('casos-de-familia', 'hoje', 'Saiu do ar em 17 de março de 2023, com a promessa de que era só um descanso.', 'https://pt.wikipedia.org/wiki/Casos_de_Fam%C3%ADlia'),
  ('casos-de-familia', 'curiosidades', '- Regina Volpato apresentou até 2009 e saiu por não concordar com o tom mais apelativo.
- Christina Rocha comandou a fase mais barulhenta, de 2009 a 2023.
- A psicóloga Anahy D''Amico ficou 19 anos no programa.', 'https://pt.wikipedia.org/wiki/Casos_de_Fam%C3%ADlia'),
  ('casseta-e-planeta', 'origem', 'Humorístico da Globo exibido de 28 de abril de 1992 a 21 de dezembro de 2010, feito pela turma que juntou a revista Casseta Popular com o jornal O Planeta Diário.', 'https://pt.wikipedia.org/wiki/Casseta_%26_Planeta,_Urgente!'),
  ('casseta-e-planeta', 'porque', 'O programa parodiava a novela, o jornal e o político da semana, e soltava bordão novo toda terça. Seu Creysson falando tudo errado era meme antes de o Brasil usar essa palavra.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Casseta_%26_Planeta,_Urgente!'),
  ('casseta-e-planeta', 'hoje', 'Acabou em 2010 e teve uma volta curta em 2012, com o Casseta & Planeta Vai Fundo. Bussunda, o rosto mais lembrado do grupo, morreu em 2006, durante a Copa da Alemanha.', 'https://pt.wikipedia.org/wiki/Casseta_%26_Planeta,_Urgente!'),
  ('casseta-e-planeta', 'curiosidades', '- Em 2002, eles lançaram Seu Creysson a presidente, com direito a comício de verdade.
- Depois de uma sátira ao caso Favela Naval, enfrentaram 132 processos de policiais, e nenhum foi aceito.
- As apresentadoras foram Kátia Maranhão e, depois, Maria Paula.', 'https://pt.wikipedia.org/wiki/Casseta_%26_Planeta,_Urgente!'),
  ('caue-moura', 'origem', 'Cauê Moura é o criador do Desce a Letra, um dos maiores canais de humor e opinião do YouTube brasileiro no começo dos anos 2010.', 'https://thetvdb.com/people/468499'),
  ('caue-moura', 'porque', 'Ele reclamava da vida em voz alta, com palavrão na medida, e fazia rap sobre a própria internet. O Rap dos Memes, de 2011, é um retrato cantado daquela época.

Obs.: o motivo é a nossa leitura do meme.', 'https://thetvdb.com/people/468499'),
  ('caue-moura', 'hoje', 'Desde 2022, apresenta o Desce a Letra Show com o Load Comics. Também comandou o talk show Poucas.', 'https://thetvdb.com/people/468499'),
  ('caue-moura', 'curiosidades', '- Tem outros raps, como Eu Sou 1337 e Classe Média Sofre.
- O canal passa de 5 milhões de inscritos.', 'https://thetvdb.com/people/468499'),
  ('chiquititas', 'origem', 'Novela infantil do SBT sobre as crianças do orfanato Raio de Luz, criada pela argentina Cris Morena. A primeira versão brasileira foi ao ar de 28 de julho de 1997 a 19 de janeiro de 2001, e a segunda, de 2013 a 2015.', 'https://en.wikipedia.org/wiki/Chiquititas_(1997_Brazilian_TV_series)'),
  ('chiquititas', 'porque', 'Clipe musical no meio do drama, coreografia que todo mundo sabia de cor e letra que só fica estranha quando você cresce. A cena da calçola da Ana é o maior exemplo.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.adorocinema.com/noticias/series/noticia-1000134867/'),
  ('chiquititas', 'hoje', 'O SBT reuniu o elenco original num especial em 2024 e colocou a versão de 1997 no +SBT.', 'https://diariodonordeste.verdesmares.com.br/entretenimento/zoeira/apos-reencontro-da-primeira-geracao-de-chiquititas-sbt-reexibira-novela-de-1997-no-streaming-1.3594814'),
  ('chiquititas', 'curiosidades', '- A primeira versão era gravada na Argentina, e o elenco brasileiro se mudou para Buenos Aires.
- Fernanda Souza, Bruno Gagliasso, Débora Falabella e Carla Diaz passaram por lá.
- O disco da novela vendeu mais de um milhão de cópias no primeiro ano.', 'https://www.adorocinema.com/noticias/series/noticia-164711/'),
  ('cleber-machado', 'origem', 'Narrador esportivo paulistano, nascido em 1962. Passou 35 anos na Globo, onde narrou Copas, Fórmula 1 e finais de Libertadores.', 'https://pt.wikipedia.org/wiki/Cl%C3%A9ber_Machado'),
  ('cleber-machado', 'porque', 'Ele pensa em voz alta enquanto narra, faz piada seca e às vezes se perde no próprio raciocínio. O “Hoje não, hoje não... hoje sim!”, do GP da Áustria de 2002, é uma das frases mais repetidas do esporte brasileiro.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Cl%C3%A9ber_Machado'),
  ('cleber-machado', 'hoje', 'Saiu da Globo em março de 2023, passou pelo SBT e, em 2024, acertou com a Record.', 'https://pt.wikipedia.org/wiki/Cl%C3%A9ber_Machado'),
  ('cleber-machado', 'curiosidades', '- O “hoje sim” foi dito uma vez só, quando Barrichello deixou Schumacher passar na reta final.
- Fez o papel de si mesmo em Avenida Brasil.
- Ganhou dez vezes o troféu da associação de cronistas de São Paulo.', 'https://pt.wikipedia.org/wiki/Cl%C3%A9ber_Machado'),
  ('clodovil', 'origem', 'Clodovil Hernandes (1937 a 2009) foi estilista, apresentador e político. Nasceu em Elisiário (SP), virou um dos costureiros mais famosos do país nos anos 1970 e foi para a TV na década seguinte.', 'https://pt.wikipedia.org/wiki/Clodovil_Hernandes'),
  ('clodovil', 'porque', 'Ele dizia na cara, com elegância e veneno, o que os outros só pensavam. Qualquer trecho dele com outra celebridade vira aula de resposta atravessada.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Clodovil_Hernandes'),
  ('clodovil', 'hoje', 'Em 2006, foi eleito deputado federal com 493.951 votos, o terceiro mais votado do país. Morreu em Brasília, em 17 de março de 2009, ainda no mandato.', 'https://pt.wikipedia.org/wiki/Clodovil_Hernandes'),
  ('clodovil', 'curiosidades', '- Foi o primeiro deputado federal assumidamente gay do Brasil.
- Em 1977, venceu um programa de perguntas e recusou o prêmio por causa do desconto do imposto de renda.
- O ateliê dele ficava na Rua Oscar Freire.
- Ubatuba criou o Dia de Clodovil Hernandes, em 17 de junho.', 'https://pt.wikipedia.org/wiki/Clodovil_Hernandes'),
  ('comedia-mtv', 'origem', 'Humorístico da MTV Brasil exibido de março de 2010 a dezembro de 2011, com 80 episódios. Tinha Marcelo Adnet, Dani Calabresa, Tatá Werneck, Bento Ribeiro, Paulinho Serra e companhia.', 'https://pt.wikipedia.org/wiki/Com%C3%A9dia_MTV'),
  ('comedia-mtv', 'porque', 'As paródias de clipe saíam com letra afiada e produção de clipe de verdade. Muita gente conheceu o elenco pelo YouTube, sem nunca ter ligado a TV na MTV.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Com%C3%A9dia_MTV'),
  ('comedia-mtv', 'hoje', 'Acabou no fim de 2011. Boa parte do elenco foi para a Globo, e as músicas continuam circulando como lembrança da época.', 'https://pt.wikipedia.org/wiki/Com%C3%A9dia_MTV'),
  ('comedia-mtv', 'curiosidades', '- As inspirações iam de Monty Python a TV Pirata.
- Os clipes fizeram tanto sucesso que ganharam espaço próprio na programação.
- Tatá Werneck, Paulinho Serra e Rodrigo Capella vinham do grupo Deznecessários.', 'https://pt.wikipedia.org/wiki/Com%C3%A9dia_MTV'),
  ('corrida-das-blogueiras', 'origem', 'Reality criado em 2018 por Edu Camargo e Fih Oliveira, do Diva Depressão, com produção da DiaTV. Criadores de conteúdo disputam provas de internet até sobrar um dono da Coroa de Cola Quente.', 'https://pt.wikipedia.org/wiki/Corrida_das_Blogueiras'),
  ('corrida-das-blogueiras', 'porque', 'É gente talentosa, sob pressão, tendo que fazer publi de mentira com cola quente na mão. Os jurados não perdoam, e cada fala deles vira figurinha.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Corrida_das_Blogueiras'),
  ('corrida-das-blogueiras', 'hoje', 'Chegou à oitava temporada em outubro de 2026, com direito à primeira turnê.', 'https://pt.wikipedia.org/wiki/Corrida_das_Blogueiras'),
  ('corrida-das-blogueiras', 'curiosidades', '- O nome é uma brincadeira com RuPaul''s Drag Race.
- A final da quinta temporada lotou o Vibra São Paulo, com 4 mil ingressos esgotados e show da Pabllo Vittar.
- A sexta temporada, Nova Chance, reuniu só ex-participantes.', 'https://pt.wikipedia.org/wiki/Corrida_das_Blogueiras'),
  ('cqc', 'origem', 'O Custe o Que Custar foi a versão brasileira de um programa argentino, exibida pela Band de 17 de março de 2008 a 21 de dezembro de 2015. Marcelo Tas, Marco Luque e Rafinha Bastos foram a primeira bancada.', 'https://pt.wikipedia.org/wiki/Custe_o_Que_Custar'),
  ('cqc', 'porque', 'Repórter de terno fazendo pergunta constrangedora para político rendia vídeo toda semana. O Proteste Já ainda juntava humor com denúncia, e as caras dos entrevistados faziam o resto.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Custe_o_Que_Custar'),
  ('cqc', 'hoje', 'A Band anunciou um ano sabático em 2016, e o programa nunca voltou. Danilo Gentili, Dani Calabresa, Monica Iozzi e Felipe Andreoli seguiram carreira em outros programas.', 'https://pt.wikipedia.org/wiki/Custe_o_Que_Custar'),
  ('cqc', 'curiosidades', '- Foram oito temporadas e 339 episódios.
- O terno preto fez a turma ser chamada de Homens de Preto, mas a inspiração era Cães de Aluguel.
- A música da abertura é do White Zombie.', 'https://pt.wikipedia.org/wiki/Custe_o_Que_Custar'),
  ('craque-neto', 'origem', 'José Ferreira Neto, nascido em 1966, foi meia e ídolo do Corinthians, campeão brasileiro em 1990. Virou comentarista e apresentador da Band.', 'https://pt.wikipedia.org/wiki/Neto_(futebolista)'),
  ('craque-neto', 'porque', 'Ele fala de futebol como torcedor em mesa de bar: grita, xinga, muda de ideia na semana seguinte e jura que sempre pensou assim. A sinceridade e os tropeços na fala enchem as redes de cortes.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Neto_(futebolista)'),
  ('craque-neto', 'hoje', 'Comanda Os Donos da Bola, na Band, e segue como uma das vozes mais barulhentas do futebol na TV.', 'https://pt.wikipedia.org/wiki/Neto_(futebolista)'),
  ('craque-neto', 'curiosidades', '- Foi medalha de prata na Olimpíada de Seul, em 1988.
- Tom Zé fez uma música para ele, “Neto, Craque da Copa”.
- Entrou no lugar do Pelé num jogo festivo em Milão, em 1990.', 'https://pt.wikipedia.org/wiki/Neto_(futebolista)'),
  ('cro', 'origem', 'Crodoaldo Valério, o Crô, é o mordomo de Marcelo Serrado em Fina Estampa, novela de Aguinaldo Silva exibida pela Globo entre agosto de 2011 e março de 2012. Vive para servir a patroa, Tereza Cristina.', 'https://pt.wikipedia.org/wiki/Fina_Estampa'),
  ('cro', 'porque', 'Cada entrada dele era um espetáculo: figurino, pose e um elogio novo para a rainha dele. O público gostou tanto do coadjuvante que ele virou protagonista de filme.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Fina_Estampa'),
  ('cro', 'hoje', 'Ganhou dois longas, em 2013 e 2018. Em 2026, Marcelo Serrado voltou ao personagem em Três Graças, também de Aguinaldo Silva.', 'https://en.wikipedia.org/wiki/Marcelo_Serrado'),
  ('cro', 'curiosidades', '- O primeiro filme levou mais de um milhão de pessoas ao cinema.
- Ivete Sangalo, Ana Maria Braga e Gaby Amarantos fazem participação nele.
- O papel rendeu a Serrado um prêmio de melhor ator coadjuvante em 2012.', 'https://www.adorocinema.com/filmes/filme-217223/'),
  ('datena', 'origem', 'José Luiz Datena é jornalista e apresentador, dono de um estilo que marcou os programas policiais de fim de tarde. Ficou famoso no Cidade Alerta, na Record, e no Brasil Urgente, na Band.', 'https://www.gazetasp.com.br/cotidiano/datena-prepara-retorno-ao-jornalismo-policial-em-projeto-inedito-de-luiz-bacci-apos-passagens-por-band-sbt-redetv-e-tv-brasil/'),
  ('datena', 'porque', 'Ele briga com a produção, com o helicóptero e com a notícia, tudo ao vivo. O “me dá imagens!” já era clássico quando, em 2024, ele acertou Pablo Marçal com uma cadeira num debate.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.gazetasp.com.br/cotidiano/datena-prepara-retorno-ao-jornalismo-policial-em-projeto-inedito-de-luiz-bacci-apos-passagens-por-band-sbt-redetv-e-tv-brasil/'),
  ('datena', 'hoje', 'Em dois anos, passou por Band, SBT, RedeTV! e TV Brasil. Foi candidato a deputado federal em 2026 e tem um programa policial previsto para janeiro de 2027 no canal de Luiz Bacci no YouTube.', 'https://istoe.com.br/datena-data-estreia-canal-luiz-bacci-bntv'),
  ('datena', 'curiosidades', '- A versão “ibagens” é a mais repetida pelos fãs.
- O parceiro do helicóptero era o Comandante Hamilton.
- A cadeira do debate foi parar no palco do The Noite, de Danilo Gentili.', 'https://www.gazetasp.com.br/cotidiano/datena-prepara-retorno-ao-jornalismo-policial-em-projeto-inedito-de-luiz-bacci-apos-passagens-por-band-sbt-redetv-e-tv-brasil/'),
  ('davi-brito', 'origem', 'Davi Brito nasceu em Salvador, em 2002, e era motorista de aplicativo quando entrou no BBB 24. Saiu campeão em 16 de abril de 2024, com 60,52% dos votos.', 'https://en.wikipedia.org/wiki/Davi_Brito'),
  ('davi-brito', 'porque', 'Ele não deixava pergunta sem resposta nem briga sem bordão. Saíram dele o “di guê?” e a versão mais famosa do “calma, calabreso”.

Obs.: o motivo é a nossa leitura do meme.', 'https://en.wikipedia.org/wiki/Davi_Brito'),
  ('davi-brito', 'hoje', 'Seguiu como influenciador e transformou os bordões em trabalho. O “de guê?” virou campanha de um aplicativo de entregas.', 'https://www.correio24horas.com.br/em-alta/davi-brito-viraliza-com-publicidade-para-o-ifood-e-reacende-imagem-no-mercado-0325'),
  ('davi-brito', 'curiosidades', '- O prêmio dele foi de R$ 2,92 milhões.
- Aos oito anos, vendia água e picolé nos ônibus de Salvador.
- O Globoplay fez uma série documental sobre ele.
- O “calabreso” original é do humorista Toninho Tornado.', 'https://en.wikipedia.org/wiki/Davi_Brito'),
  ('davy-jones', 'origem', 'Davy Jones é Gustavo Sanches, carioca que largou a administração de empresas em 2010 para viver de games no canal Gameplayrj.', 'https://pt.wikipedia.org/wiki/Davy_Jones_(youtuber)'),
  ('davy-jones', 'porque', 'Ele fala com a segurança de quem jogou todos e zerou todos. A frase virou carteirada universal, e o jeito carioca de chamar os outros de mané fez o resto.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Davy_Jones_(youtuber)'),
  ('davy-jones', 'hoje', 'Foi para o Grupo Flow, onde comandou o Flow Sport Club, a partir de 2021, e o Flow Games, a partir de 2022.', 'https://pt.wikipedia.org/wiki/Davy_Jones_(youtuber)'),
  ('davy-jones', 'curiosidades', '- Em 2015, estava entre os dez maiores youtubers de games do Brasil.
- O canal antigo chegou a ser invadido por golpistas de criptomoeda em 2022.', 'https://pt.wikipedia.org/wiki/Davy_Jones_(youtuber)'),
  ('didi', 'origem', 'Didi Mocó é o personagem de Renato Aragão, cearense que virou um dos maiores nomes do humor do país. Com Dedé, Mussum e Zacarias, formou Os Trapalhões, que dominou a TV por décadas.', 'https://pt.wikipedia.org/wiki/Renato_Arag%C3%A3o'),
  ('didi', 'porque', 'O humor era físico, simples e repetível: tombo, careta, provocação e bordão. Quem cresceu vendo passou para a internet, e as cenas viraram GIF e reação.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Renato_Arag%C3%A3o'),
  ('didi', 'hoje', 'Renato Aragão deixou a Globo em 2020 e continua aparecendo nas redes, onde já teve que desmentir boatos sobre ele.', 'https://pt.wikipedia.org/wiki/Renato_Arag%C3%A3o'),
  ('didi', 'curiosidades', '- Nome completo do personagem: Didi Mocó Sonrisal Colesterol Novalgino Mufumbo.
- O nome saiu de improviso, num programa de auditório.
- A história de que ele demitiu gente por não chamá-lo de Seu Didi é lenda, segundo ele.', 'https://pt.wikipedia.org/wiki/Renato_Arag%C3%A3o'),
  ('dilma', 'origem', 'Dilma Rousseff, economista nascida em Belo Horizonte em 1947, foi a primeira mulher a presidir o Brasil. Assumiu em janeiro de 2011 e foi reeleita em 2014.', 'https://pt.wikipedia.org/wiki/Dilma_Rousseff'),
  ('dilma', 'porque', 'De improviso, as frases dela tomavam caminhos inesperados: o cachorro oculto, a mandioca, o vento estocado, a meta dobrada. Os trechos viraram remix, dublagem e camiseta, usados por fãs e por críticos.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Dilma_Rousseff'),
  ('dilma', 'hoje', 'Teve o mandato cassado em agosto de 2016. Desde 2023, preside o Novo Banco de Desenvolvimento, o banco do Brics, em Xangai, e foi reeleita para o cargo em 2025.', 'https://agenciagov.ebc.com.br/noticias/202503/reeleicao-de-dilma-rousseff-para-a-presidencia-do-novo-banco-de-desenvolvimento-ndb'),
  ('dilma', 'curiosidades', '- O pai dela era búlgaro.
- Serj Tankian, do System of a Down, viu a montagem System of a Dilma e achou hilária.
- “Dobrar a meta” já foi parodiada até por ministra de outro governo.', 'https://pt.wikipedia.org/wiki/Dilma_Rousseff'),
  ('diogo-defante', 'origem', 'Humorista, youtuber e músico carioca, nascido em 1988. Começou na internet em 2012, passou pela Parafernalha e ficou conhecido como o Repórter Doidão.', 'https://pt.wikipedia.org/wiki/Diogo_Defante'),
  ('diogo-defante', 'porque', 'Ele faz a pergunta mais sem sentido possível para um desconhecido e segue a conversa como se nada tivesse acontecido. Foi assim que nasceu o “Valeu, Natalina!”.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Diogo_Defante'),
  ('diogo-defante', 'hoje', 'Virou um dos rostos da CazéTV, com coberturas nas Copas de 2022 e 2026. Na música, lançou o disco Tífane em 2024.', 'https://www.gazetasp.com.br/entretenimento/quem-e-diogo-defante-reporter-da-cazetv-que-tretou-com-neymar-e-enganou-argentinos/'),
  ('diogo-defante', 'curiosidades', '- Aprendeu bateria na igreja e teve uma banda de emocore, a Let''s Go.
- Descreve o EP Robson como a “Disney do absurdo”.
- Em 2022, foi homenageado pela prefeitura do Rio.
- A “prisão” dele na Copa de 2026 era encenação.', 'https://pt.wikipedia.org/wiki/Diogo_Defante'),
  ('diva-depressao', 'origem', 'É o canal do casal Edu Camargo e Fih Oliveira, de São Caetano do Sul (SP). Nasceu como página de Facebook e foi para o YouTube em 2013, falando de cultura pop, looks e famosos.', 'https://pt.wikipedia.org/wiki/Diva_Depress%C3%A3o'),
  ('diva-depressao', 'porque', 'Eles comentam tapete vermelho e reality como quem fofoca no sofá, com bordão próprio e zero cerimônia. As reações dos dois viram figurinha para quem gosta de julgar com carinho.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Diva_Depress%C3%A3o'),
  ('diva-depressao', 'hoje', 'Comandam a Corrida das Blogueiras, que chegou à oitava temporada em outubro de 2026 e ganhou a primeira turnê, por dez capitais.', 'https://pt.wikipedia.org/wiki/Diva_Depress%C3%A3o'),
  ('diva-depressao', 'curiosidades', '- Os dois se conheceram no bate-papo do UOL.
- O prêmio da Corrida é a Coroa de Cola Quente.
- Fizeram um podcast chamado Filhos da Grávida de Taubaté.', 'https://pt.wikipedia.org/wiki/Diva_Depress%C3%A3o'),
  ('domingo-legal', 'origem', 'Programa de auditório do SBT que estreou em 17 de janeiro de 1993 com Gugu Liberato. Desde julho de 2009, quem apresenta é Celso Portiolli.', 'https://pt.wikipedia.org/wiki/Domingo_Legal'),
  ('domingo-legal', 'porque', 'Era o domingo do vale-tudo: banheira com sabonete, sonâmbulo, lenda urbana e convidado internacional sem entender nada. Muito do que passou lá hoje parece inventado, e é por isso que viraliza.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Domingo_Legal'),
  ('domingo-legal', 'hoje', 'Continua no ar aos domingos, com Celso Portiolli e o Passa ou Repassa.', 'https://pt.wikipedia.org/wiki/Domingo_Legal'),
  ('domingo-legal', 'curiosidades', '- A visita de Van Damme, em 6 de maio de 2001, marcou 44 pontos de audiência.
- A Justiça de Minas chegou a proibir a Banheira do Gugu antes das 20h.
- Foi pioneiro em ler mensagens da internet no ar.', 'https://pt.wikipedia.org/wiki/Domingo_Legal'),
  ('dragon-ball-z', 'origem', 'Anime baseado no mangá de Akira Toriyama, exibido no Japão de 26 de abril de 1989 a 31 de janeiro de 1996, com 291 episódios. Goku já é adulto e descobre que veio de outro planeta.', 'https://pt.wikipedia.org/wiki/Dragon_Ball_Z'),
  ('dragon-ball-z', 'porque', 'Grito que dura um episódio inteiro, poder que não acaba mais e uma dublagem brasileira que virou patrimônio. As falas saíram do desenho e hoje servem para prova, futebol e fila de banco.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Dragon_Ball_Z'),
  ('dragon-ball-z', 'hoje', 'A história continuou em outras séries, como Dragon Ball Super, e voltou remasterizada em Dragon Ball Z Kai, que passou no Cartoon Network e na Band.', 'https://pt.wikipedia.org/wiki/Dragon_Ball_Z'),
  ('dragon-ball-z', 'curiosidades', '- O Z foi escolhido por ser a última letra do alfabeto: Toriyama achava que estava ficando sem ideias.
- No Japão, a mesma dubladora, Masako Nozawa, faz Goku, Gohan e Goten.
- O primeiro DVD oficial brasileiro só saiu em 2012.', 'https://pt.wikipedia.org/wiki/Dragon_Ball_Z'),
  ('ed-motta', 'origem', 'Cantor, compositor e produtor carioca, nascido em 1971. Estreou em 1988 com o grupo Conexão Japeri, já com sucessos como Manuel e Vamos Dançar.', 'https://pt.wikipedia.org/wiki/Ed_Motta'),
  ('ed-motta', 'porque', 'Ele fala de vinho, disco e quadrinho com a intensidade de quem defende uma tese, e às vezes a comparação sai longe demais. Cortar uma entrevista dele é quase covardia.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Ed_Motta'),
  ('ed-motta', 'hoje', 'Continua na música. O disco mais recente que encontramos é Behind the Tea Chronicles, de outubro de 2023.', 'https://pt.wikipedia.org/wiki/Ed_Motta'),
  ('ed-motta', 'curiosidades', '- É sobrinho de Tim Maia.
- Tem mais de 30 mil discos em casa.
- Cantou em três animações da Disney: O Corcunda de Notre Dame, Tarzan e A Nova Onda do Imperador.
- Já cantou o hino americano na abertura da Fórmula Indy em São Paulo.', 'https://pt.wikipedia.org/wiki/Ed_Motta'),
  ('ednaldo-pereira', 'origem', 'Cantor e compositor de Guarabira, na Paraíba, nascido em 1973. Ficou famoso em 2008, com clipes caseiros de músicas como “What Is the Brother” e “Vale Nada, Vale Tudo”.', 'https://pt.wikipedia.org/wiki/Ednaldo_Pereira'),
  ('ednaldo-pereira', 'porque', 'Teclado, beatbox, inglês inventado e uma sinceridade enorme. Ele leva a própria arte a sério e ao mesmo tempo entra na brincadeira, e a internet o adotou como Mestre.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Ednaldo_Pereira'),
  ('ednaldo-pereira', 'hoje', 'Continua alimentando o meme nas redes e trabalhando na limpeza urbana de Guarabira. Em outubro de 2023, fez o primeiro show com banda própria, em João Pessoa.', 'https://jornaldaparaiba.com.br/cultura/quem-e-ednaldo-pereira'),
  ('ednaldo-pereira', 'curiosidades', '- Foi ao Programa do Jô depois de uma campanha dos fãs.
- Existem jogos feitos em homenagem a ele.
- O apelido Mestre Adm vem dos tempos de Orkut e comunidades.', 'https://pt.wikipedia.org/wiki/Ednaldo_Pereira'),
  ('eduardo-suplicy', 'origem', 'Economista e político paulistano, nascido em 1941, um dos fundadores do PT. Foi senador por São Paulo de 1991 a 2015.', 'https://pt.wikipedia.org/wiki/Eduardo_Suplicy'),
  ('eduardo-suplicy', 'porque', 'O contraste é imbatível: um senador de fala pausada e formal citando Racionais MC''s inteiro, com sonoplastia e tudo. Ele canta Bob Dylan, luta boxe e fala de renda básica com a mesma seriedade.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Eduardo_Suplicy'),
  ('eduardo-suplicy', 'hoje', 'É deputado estadual em São Paulo e segue defendendo a renda básica, causa da vida dele.', 'https://pt.wikipedia.org/wiki/Eduardo_Suplicy'),
  ('eduardo-suplicy', 'curiosidades', '- A lei da Renda Básica de Cidadania, proposta por ele, foi sancionada em 2004.
- Em 2016, foi o vereador mais votado da história de São Paulo.
- Já em 1996, recomendava ouvir Racionais para entender a periferia.', 'https://pt.wikipedia.org/wiki/Eduardo_Suplicy'),
  ('el-gato', 'origem', 'El Gato é um youtuber brasileiro, com canal aberto em fevereiro de 2016 e mais de 9 milhões de inscritos. Aqui no acervo, ele aparece enfrentando o Claude, a inteligência artificial da Anthropic.', 'https://vidiq.com/youtube-stats/channel/@rodrigof/'),
  ('el-gato', 'porque', 'Brigar com um robô educado é uma disputa que ninguém ganha. Quanto mais calma a resposta, mais engraçada fica a revolta.

Obs.: o motivo é a nossa leitura do meme.', 'https://vidiq.com/youtube-stats/channel/@rodrigof/'),
  ('el-gato', 'hoje', 'O canal segue no ar em 2026, com ritmo menor que o do auge.', 'https://vidiq.com/youtube-stats/channel/@rodrigof/'),
  ('el-gato', 'curiosidades', '- O meme dele aqui é um dos mais novos do acervo, registrado como de dezembro de 2026.', 'https://vidiq.com/youtube-stats/channel/@rodrigof/'),
  ('eneas', 'origem', 'Enéas Carneiro (1938 a 2007) foi cardiologista e político, fundador do PRONA. Disputou a Presidência em 1989, 1994 e 1998.', 'https://pt.wikipedia.org/wiki/En%C3%A9as_Carneiro'),
  ('eneas', 'porque', 'Com poucos segundos de TV, ele falava rápido, de barba e óculos grandes, e fechava com “Meu nome é Enéas!”. O bordão era tão bom que virou imitação nacional e nunca mais saiu de circulação.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/En%C3%A9as_Carneiro'),
  ('eneas', 'hoje', 'Enéas morreu em 6 de maio de 2007, no Rio. A imagem dele segue em montagens, camisetas e remixes.', 'https://pt.wikipedia.org/wiki/En%C3%A9as_Carneiro'),
  ('eneas', 'curiosidades', '- A propaganda de 1989 tinha a Quinta Sinfonia de Beethoven de fundo.
- Em 1994, ficou em terceiro lugar na eleição presidencial.
- Em 2002, teve cerca de 1,57 milhão de votos para deputado federal, recorde que durou até 2018.', 'https://pt.wikipedia.org/wiki/En%C3%A9as_Carneiro'),
  ('everson-zoio', 'origem', 'Everson Zoio é um dos veteranos do YouTube brasileiro, com canal desde março de 2009. Ficou famoso pelos desafios, pelas pegadinhas e pelas paródias.', 'https://vidiq.com/youtube-stats/channel/@eversonzoioo/'),
  ('everson-zoio', 'porque', 'Era a fase em que valia tudo por um vídeo, e ele topava antes de pensar. O resultado misturava gargalhada com “isso não vai dar certo”.

Obs.: o motivo é a nossa leitura do meme.', 'https://vidiq.com/youtube-stats/channel/@eversonzoioo/'),
  ('everson-zoio', 'hoje', 'O canal continua no ar, com mais de 13 milhões de inscritos em 2026, em ritmo bem mais lento que o da época dos desafios.', 'https://vidiq.com/youtube-stats/channel/@eversonzoioo/'),
  ('everson-zoio', 'curiosidades', '- Tem paródia própria aqui no acervo, a Gordolândia.
- Fãs fizeram com inteligência artificial uma música chamada Zoio, Eu Te Desafio.', 'https://vidiq.com/youtube-stats/channel/@eversonzoioo/'),
  ('fabao', 'origem', 'Fabão é Fábio Cruz, influenciador conhecido por diálogos do dia a dia que vão ficando cada vez mais absurdos.', 'https://content.rio2c.com/en/palestrantes_rio2c/fabao'),
  ('fabao', 'porque', 'A conversa começa normal e, quando você percebe, já não faz sentido nenhum. Ele segura a cena sem rir, e aí não tem defesa.

Obs.: o motivo é a nossa leitura do meme.', 'https://content.rio2c.com/en/palestrantes_rio2c/fabao'),
  ('fabao', 'hoje', 'Apresenta o Pod da Play, podcast de entretenimento da Play9.', 'https://content.rio2c.com/en/palestrantes_rio2c/fabao'),
  ('fabao', 'curiosidades', '- Já entrevistou Ana Paula Padrão, Milton Cunha e Felipe Neto.
- Também aparece em vídeos do canal da Valentina.', 'https://content.rio2c.com/en/palestrantes_rio2c/fabao'),
  ('faustao', 'origem', 'Fausto Silva é um apresentador e radialista paulistano, nascido em 1950. Comandou o Domingão do Faustão, na Globo, de 1989 a 2021.', 'https://pt.wikipedia.org/wiki/Fausto_Silva'),
  ('faustao', 'porque', 'Foram mais de 30 anos ao vivo, interrompendo convidado, elogiando com frase enorme e gritando bordão. “Ô loco, meu!” e “Tá pegando fogo, bicho!” sobrevivem sem precisar do programa.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Fausto_Silva'),
  ('faustao', 'hoje', 'Depois da Globo, apresentou o Faustão na Band até 2023 e se afastou da TV. Os bordões seguem trabalhando por ele.', 'https://pt.wikipedia.org/wiki/Fausto_Silva'),
  ('faustao', 'curiosidades', '- Foi coroinha e chegou a pensar em ser padre.
- Estudou na mesma turma de Regina Duarte.
- “Quem sabe faz ao vivo” também é dele.', 'https://pt.wikipedia.org/wiki/Fausto_Silva'),
  ('felipe-neto', 'origem', 'Felipe Neto nasceu no Rio de Janeiro em 1988 e começou no YouTube em abril de 2010, com vídeos reclamando de tudo que fazia sucesso. Em 2012, foi o primeiro canal em português a chegar a 1 milhão de inscritos.', 'https://pt.wikipedia.org/wiki/Felipe_Neto'),
  ('felipe-neto', 'porque', 'Ele já teve cabelo de todas as cores, já brigou com fã de tudo e já mudou de opinião em público. São mais de dez anos de material para quem gosta de resgatar vídeo antigo.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Felipe_Neto'),
  ('felipe-neto', 'hoje', 'Segue como um dos maiores youtubers do país, com mais de 46 milhões de inscritos em 2024. É sócio da Play9 e lançou o livro Como Enfrentar o Ódio.', 'https://pt.wikipedia.org/wiki/Felipe_Neto'),
  ('felipe-neto', 'curiosidades', '- Fundou a Parafernalha, em 2011.
- Entrou na lista das 100 pessoas mais influentes da Time em 2020.
- Botafoguense, já patrocinou o próprio time.
- Foi banido do Chess.com em 2021 depois de admitir ajuda de computador.', 'https://pt.wikipedia.org/wiki/Felipe_Neto'),
  ('felix', 'origem', 'Félix Khoury é o personagem de Mateus Solano em Amor à Vida, novela de Walcyr Carrasco exibida pela Globo de maio de 2013 a janeiro de 2014. Começa jogando a sobrinha recém-nascida numa caçamba e termina perdoado pelo público.', 'https://pt.wikipedia.org/wiki/Amor_%C3%A0_Vida'),
  ('felix', 'porque', 'Ele era cruel, mas com frase pronta e desaforo criativo para cada situação. O vilão ficou tão divertido que o país passou a torcer por ele.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Amor_%C3%A0_Vida'),
  ('felix', 'hoje', 'No último capítulo, Félix e Niko deram o primeiro beijo gay de uma novela da Globo. O papel é lembrado como um dos melhores de Mateus Solano.', 'https://pt.wikipedia.org/wiki/Amor_%C3%A0_Vida'),
  ('felix', 'curiosidades', '- O personagem foi pensado primeiro como mulher.
- O capítulo em que a família descobre o segredo dele bateu recorde de audiência na época.
- Solano ganhou o prêmio de melhor ator nos Melhores do Ano.', 'https://pt.wikipedia.org/wiki/Amor_%C3%A0_Vida'),
  ('fernando-rocha', 'origem', 'Jornalista que passou quase 30 anos na Globo e ficou famoso no Bem Estar, programa de saúde que apresentou com Mariana Ferrão de 2011 a 2019.', 'https://www.uai.com.br/app/noticia/series-e-tv/2020/10/30/noticias-series-e-tv,264324/fernando-rocha-conta-como-reinventou-carreira-ao-sair-da-globo-apos-qu.shtml'),
  ('fernando-rocha', 'porque', 'Ele fazia piada de tiozão no meio de assunto sério, ao vivo, e ficava feliz com ela. A do encontro da clara com o ovo, em 2018, viralizou pela cara do médico Roberto Kalil, que não esboçou reação.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.maisgoias.com.br/entretenimento/fernando-rocha-faz-desabafo-e-fala-em-tapete-puxado-em-saida-da-globo/'),
  ('fernando-rocha', 'hoje', 'Deixou o Bem Estar em fevereiro de 2019 e passou a trabalhar com palestras, publicidade e projetos próprios. Não achamos notícia recente sobre ele.', 'https://www.uai.com.br/app/noticia/series-e-tv/2020/10/30/noticias-series-e-tv,264324/fernando-rocha-conta-como-reinventou-carreira-ao-sair-da-globo-apos-qu.shtml'),
  ('fernando-rocha', 'curiosidades', '- Em 2018, o encontro dele com Sérgio Mallandro também virou meme. Ele disse que foi mais um para a coleção.
- O Tá no Ar fez paródia do jeito agitado dele.', 'https://www.uai.com.br/app/noticia/series-e-tv/2020/10/30/noticias-series-e-tv,264324/fernando-rocha-conta-como-reinventou-carreira-ao-sair-da-globo-apos-qu.shtml'),
  ('gaga-de-ilheus', 'origem', 'Solange Damasceno Santana nasceu em Ilhéus (BA), em 1953. Ficou conhecida em 2004, quando foi a um programa de rádio da cidade reclamar dos problemas de lá.', 'https://en.wikipedia.org/wiki/Gaga_de_Ilh%C3%A9us'),
  ('gaga-de-ilheus', 'porque', 'A indignação dela é legítima e o jeito é despachado: ninguém segura a mulher quando ela começa. O carinho do público vem justamente dessa falta de papas na língua.

Obs.: o motivo é a nossa leitura do meme.', 'https://en.wikipedia.org/wiki/Gaga_de_Ilh%C3%A9us'),
  ('gaga-de-ilheus', 'hoje', 'Segue na ativa. Em abril de 2025, estrelou um vídeo da Prefeitura de Salvador que brincava com o show da Lady Gaga no Brasil.', 'https://www.correio24horas.com.br/em-alta/gaga-em-salvador-video-da-gaga-de-ilheus-diverte-web-antes-de-show-de-lady-gaga-no-brasil-0425'),
  ('gaga-de-ilheus', 'curiosidades', '- Já vendeu cocada em frente ao Bataclan, ponto turístico de Ilhéus.
- A irmã dela, Cremilda, também apareceu com ela no Pânico na Band.', 'https://www.bahianoticias.com.br/holofote/noticia/22953-039gaga-de-ilheus039-sai-das-telinhas-para-vender-cocada-de-039cho-cho-cho-cho-cho-cho-cho-chocolate039'),
  ('galo-frito', 'origem', 'Galo Frito é um canal de humor do YouTube que fez sucesso no começo dos anos 2010, com esquetes e paródias musicais.', 'https://www.cartacapital.com.br/?p=56211'),
  ('galo-frito', 'porque', 'Eles pegavam uma irritação que todo mundo tinha e botavam refrão. Tô Sem Sinal da TIM virou hino de quem levantava o celular na janela procurando barrinha.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.cartacapital.com.br/?p=56211'),
  ('galo-frito', 'hoje', 'A paródia da TIM ainda volta sempre que a operadora vira assunto. Não achamos informação recente sobre o grupo.', 'https://www.cartacapital.com.br/?p=56211'),
  ('galo-frito', 'curiosidades', '- Tô Sem Sinal da TIM teve cerca de 18,7 milhões de visualizações em 2013, à frente do Porta dos Fundos no ranking daquele ano.', 'https://www.cartacapital.com.br/?p=56211'),
  ('galvao-bueno', 'origem', 'Galvão Bueno nasceu no Rio de Janeiro em 1950 e é o narrador esportivo mais popular do Brasil. Foram 41 anos ligados à Globo, com os títulos de Senna, o tetra e o penta.', 'https://pt.wikipedia.org/wiki/Galv%C3%A3o_Bueno'),
  ('galvao-bueno', 'porque', 'Ele narra como torcedor, fala por cima de tudo e fabrica bordão: “É tetra!”, “Haja coração!”. Em 2010, o Brasil inteiro mandou ele calar a boca no Twitter, e o mundo achou que era campanha para salvar um passarinho.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Galv%C3%A3o_Bueno'),
  ('galvao-bueno', 'hoje', 'Despediu-se das Copas pela Globo na final de 2022. Abriu canal no YouTube e, em fevereiro de 2025, voltou à Band.', 'https://pt.wikipedia.org/wiki/Galv%C3%A3o_Bueno'),
  ('galvao-bueno', 'curiosidades', '- Tem uma vinícola, a Bueno Wines.
- Já chamou Plácido Domingo de Plácido Iglesias.
- Em 1994, gritou “é tetra” abraçado a Pelé.
- A biografia dele se chama Fala, Galvão!.', 'https://pt.wikipedia.org/wiki/Galv%C3%A3o_Bueno'),
  ('gil-brother-away', 'origem', 'Jaime Gil da Costa (1957 a 2023), o Away de Petrópolis, era dançarino de rua e lavador de carros quando a turma do Hermes e Renato o levou para a MTV, em 2002.', 'https://pt.wikipedia.org/wiki/Gil_Brother'),
  ('gil-brother-away', 'porque', 'Indignação teatral, tapa na mesa e um vocabulário que só ele tinha. O grito de “Away!” e as broncas com qualquer coisa viraram patrimônio dos áudios brasileiros.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Gil_Brother'),
  ('gil-brother-away', 'hoje', 'Morreu em 3 de dezembro de 2023, aos 66 anos, no Rio de Janeiro. Os áudios seguem circulando como se fossem de ontem.', 'https://pt.wikipedia.org/wiki/Gil_Brother'),
  ('gil-brother-away', 'curiosidades', '- O apelido nasceu de um cliente que gritou “aí, brother Away!”.
- Teve o próprio canal no YouTube entre 2011 e 2014.
- Um dos quadros dele era a Cozinha do Away.
- Dançava imitando James Brown.', 'https://pt.wikipedia.org/wiki/Gil_Brother'),
  ('gil-do-vigor', 'origem', 'Gilberto Nogueira, o Gil do Vigor, é economista e nasceu em Jaboatão dos Guararapes (PE), em 1991. Ficou em quarto lugar no BBB 21 e em primeiro no campeonato de bordões.', 'https://pt.wikipedia.org/wiki/Gilberto_Nogueira'),
  ('gil-do-vigor', 'porque', 'Ele vive tudo no máximo: chora, dança, briga e comemora no mesmo minuto. “O Brasil tá lascado” e o “vou vigorar” saíram da casa direto para o vocabulário.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Gilberto_Nogueira'),
  ('gil-do-vigor', 'hoje', 'Foi fazer doutorado em Economia na Universidade da Califórnia em Davis, em 2021, e ganhou quadro no Mais Você para falar de dinheiro.', 'https://pt.wikipedia.org/wiki/Gilberto_Nogueira'),
  ('gil-do-vigor', 'curiosidades', '- Diz que sonha em presidir o Banco Central. A instituição respondeu que ficaria feliz em contar com ele.
- O livro dele se chama Tem Que Vigorar!.
- Também tinha sido aprovado numa universidade do Texas.', 'https://pt.wikipedia.org/wiki/Gilberto_Nogueira'),
  ('gilberto-barros', 'origem', 'Gilberto Barros, o Leão, é apresentador, jornalista e radialista de Piracicaba (SP), nascido em 1958. Comandou o Leão Livre, na Record, e o Sabadaço e o Boa Noite Brasil, na Band.', 'https://pt.wikipedia.org/wiki/Gilberto_Barros'),
  ('gilberto-barros', 'porque', 'Voz de trovão, emoção no talo e assunto bizarro tratado com urgência nacional. Os programas dele no começo dos anos 2000 são um baú de cena inacreditável.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Gilberto_Barros'),
  ('gilberto-barros', 'hoje', 'Saiu da RedeTV! em 2015 e passou a se dedicar a um canal no YouTube, a TV Leão.', 'https://pt.wikipedia.org/wiki/Gilberto_Barros'),
  ('gilberto-barros', 'curiosidades', '- Assumiu na Record a vaga deixada por Ratinho.
- Já fez participação em novela da Globo, Pega Pega, em 2017.', 'https://pt.wikipedia.org/wiki/Gilberto_Barros'),
  ('gloria-maria', 'origem', 'Glória Maria foi repórter e apresentadora, um dos rostos mais queridos da Globo. Foi a primeira repórter a entrar ao vivo e em cores na TV brasileira e comandou o Fantástico de 1998 a 2007.', 'https://pt.wikipedia.org/wiki/Gl%C3%B3ria_Maria'),
  ('gloria-maria', 'porque', 'Ela testava tudo na própria pele. A viagem à Jamaica para o Globo Repórter, em 2016, com ganja e montanha-russa, virou figurinha eterna, e ela se dizia a Rainha dos Memes.

Obs.: o motivo é a nossa leitura do meme.', 'https://catracalivre.com.br/entretenimento/relembre-8-memes-memoraveis-de-gloria-maria-na-tv/'),
  ('gloria-maria', 'hoje', 'Morreu em 2 de fevereiro de 2023, no Rio de Janeiro. Os vídeos dela voltam sempre, com muito carinho.', 'https://pt.wikipedia.org/wiki/Gl%C3%B3ria_Maria'),
  ('gloria-maria', 'curiosidades', '- Começou como telefonista.
- Entrevistou Freddie Mercury, Madonna, Mick Jagger e Michael Jackson.
- Nunca gostou de contar a idade: dizia ter nascido em 1959, e várias fontes falam em 1949.
- Antes da TV, desfilava no Cacique de Ramos.', 'https://pt.wikipedia.org/wiki/Gl%C3%B3ria_Maria'),
  ('gretchen', 'origem', 'Gretchen é a Rainha do Rebolado, cantora que marcou a virada dos anos 1970 para os 1980 com músicas como Freak Le Boom Boom e Conga, Conga, Conga. É irmã de Sula Miranda e mãe de Thammy Miranda.', 'https://pt.wikipedia.org/wiki/Gretchen'),
  ('gretchen', 'porque', 'Ela tem uma cara para cada situação: tédio, choque, deboche, despedida. Boa parte dos GIFs saiu do documentário Gretchen: Filme Estrada, de 2010, e da saída dela de A Fazenda 5.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.maisgoias.com.br/entretenimento/gretchen-presidente-meme-matam-de-rir/'),
  ('gretchen', 'hoje', 'Segue ativa na TV e nas redes. Em 2025, participou do Power Couple Brasil com o marido, Esdras de Souza, e desistiu de novo.', 'https://www.itatiaia.com.br/entretenimento/gretchen-deolane-e-andressa-urach-diretor-fala-sobre-ex-participantes-e-qual-saida-doeu-mais/'),
  ('gretchen', 'curiosidades', '- Em 2017, estrelou o lyric video de Swish Swish, de Katy Perry.
- Em 2015, chegou a falar em processar Facebook e Google por causa das montagens. Depois entrou na brincadeira.
- Ficou 39 dias em A Fazenda antes de tocar o sino.', 'https://billboard.com.br/selena-gomez-nunca-mais-quer-ser-meme-mas-o-que-outros-cantores-acham-disso/'),
  ('gugu', 'origem', 'Antônio Augusto Liberato (1959 a 2019) começou aos 14 anos como assistente de produção no SBT, depois de mandar sugestões de programa para Silvio Santos. Comandou o Viva a Noite, o Sabadão e o Domingo Legal.', 'https://pt.wikipedia.org/wiki/Gugu_Liberato'),
  ('gugu', 'porque', 'O domingo dele tinha de tudo: banheira com sabonete, Van Damme, lenda urbana e entrevista falsa. Era TV feita para prender qualquer um no sofá, e o acervo rende até hoje.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Gugu_Liberato'),
  ('gugu', 'hoje', 'Foi para a Record em 2009. Morreu em 21 de novembro de 2019, depois de um acidente doméstico nos Estados Unidos.', 'https://pt.wikipedia.org/wiki/Gugu_Liberato'),
  ('gugu', 'curiosidades', '- Teve gibi próprio nos anos 1980.
- Ajudou a popularizar a música sertaneja na TV.
- O último trabalho dele foi o Canta Comigo.
- Ganhou onze vezes o Troféu Imprensa.', 'https://pt.wikipedia.org/wiki/Gugu_Liberato'),
  ('hermes-e-renato', 'origem', 'Grupo de humor formado por amigos de infância de Petrópolis (RJ). Estreou em 1999, na MTV Brasil, e ficou famoso pelos esquetes baratos, mal-educados e muito bem escritos.', 'https://pt.wikipedia.org/wiki/Hermes_%26_Renato'),
  ('hermes-e-renato', 'porque', 'Joselito Sem Noção, Boça, Charlinho, Massacration e as redublagens do Tela Class: cada quadro deixou uma frase para a vida. A turma já fazia vídeo de internet antes de existir YouTube.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Hermes_%26_Renato'),
  ('hermes-e-renato', 'hoje', 'Fausto Fanti, o Renato, morreu em 2014. O grupo voltou ao ar em 2015 com Franco Fanti, irmão dele, e levou o humor para o teatro.', 'https://pt.wikipedia.org/wiki/Hermes_%26_Renato'),
  ('hermes-e-renato', 'curiosidades', '- Na Record, tiveram que se chamar Banana Mecânica, porque a MTV não liberou o nome.
- O Massacration, banda de mentira, fez show de verdade.
- Foram eles que levaram Gil Brother Away para a TV.', 'https://pt.wikipedia.org/wiki/Hermes_%26_Renato'),
  ('igor-guimaraes', 'origem', 'Igor Guimarães é humorista e ficou conhecido no Pânico, onde fazia o Master Trash, uma paródia de concurso de culinária com o boneco Josias.', 'https://visitesaopaulo.com/evento/igor-guimaraes-stand-up-de-humor-2026/'),
  ('igor-guimaraes', 'porque', 'O humor dele é esquisito de propósito: voz estranha, boneco feio e uma lógica que só faz sentido na cabeça dele. Ou você ama ou fica olhando sem entender.

Obs.: o motivo é a nossa leitura do meme.', 'https://visitesaopaulo.com/evento/igor-guimaraes-stand-up-de-humor-2026/'),
  ('igor-guimaraes', 'hoje', 'Segue na estrada com stand-up, com show em São Paulo em agosto de 2026. Também atuou no filme Partiu América, de 2024.', 'https://visitesaopaulo.com/evento/igor-guimaraes-stand-up-de-humor-2026/'),
  ('igor-guimaraes', 'curiosidades', '- Foi o Master Trash, em 2017, que garantiu a contratação dele pelo Pânico.
- Outros personagens dele são o Índio Ana Jones e o Advogado Paloma.
- Lançou uma música chamada Vem Chegando na Boate.', 'https://visitesaopaulo.com/evento/igor-guimaraes-stand-up-de-humor-2026/'),
  ('ines-brasil', 'origem', 'Inês Brasil é cantora e dançarina carioca. Mandou vídeos de inscrição para o BBB durante cinco anos e nunca entrou. Os do BBB 13, publicados no fim de 2012, tomaram conta da internet.', 'https://pt.wikipedia.org/wiki/In%C3%AAs_Brasil'),
  ('ines-brasil', 'porque', 'Fé, sensualidade e autoestima na mesma frase, sempre abrindo com “Alô, alô, graças a Deus!”. É o tipo de confiança que todo mundo queria ter numa entrevista de emprego.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/In%C3%AAs_Brasil'),
  ('ines-brasil', 'hoje', 'Vive de música e shows. Em 2026, filiou-se ao PSB e anunciou pré-candidatura a deputada estadual pelo Rio.', 'https://jovempan.com.br/entretenimento/famosos/ines-brasil-se-filia-ao-psb-e-anuncia-pre-candidatura-a-deputada-estadual/'),
  ('ines-brasil', 'curiosidades', '- Morou cerca de 18 anos na Alemanha, onde começou a cantar.
- Cardi B já a chamou de “irmã perdida”.
- Em 2015, fãs fizeram campanha no Facebook do Grammy pedindo a indicação dela.
- Participou da divulgação de Orange Is the New Black.', 'https://pt.wikipedia.org/wiki/In%C3%AAs_Brasil'),
  ('jair-bolsonaro', 'origem', 'Jair Messias Bolsonaro, ex-capitão do Exército, foi deputado federal por quase três décadas e presidiu o Brasil de 2019 a 2022.', 'https://www.congressoemfoco.com.br/governo/bolsonaro-nega-uso-do-termo-gripezinha-mencionado-por-ele-duas-vezes'),
  ('jair-bolsonaro', 'porque', 'Ele falava de improviso, em live e na porta do Alvorada, e as frases corriam sozinhas. “Gripezinha”, “histórico de atleta” e “e daí?” viraram meme e também símbolo das críticas à condução da pandemia.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.congressoemfoco.com.br/governo/bolsonaro-nega-uso-do-termo-gripezinha-mencionado-por-ele-duas-vezes'),
  ('jair-bolsonaro', 'hoje', 'Perdeu a eleição de 2022. Depois, foi condenado pelo STF a 27 anos e três meses no processo da trama golpista. Em outubro de 2026, cumpria prisão domiciliar.', 'https://www.maisgoias.com.br/politica/vota-em-mim-bolsonaro-imprensa-internacional-repercute-fala-de-lula-sobre-voto-de-presidiarios/'),
  ('jair-bolsonaro', 'curiosidades', '- O “sou Messias, mas não faço milagre” é trocadilho com o nome do meio dele.
- Em novembro de 2020, disse que nunca tinha usado a palavra gripezinha. Os vídeos mostram duas vezes.
- O sinal com celular na cabeça para o céu, de 2022, foi feito por apoiadores, não por ele.', 'https://www.congressoemfoco.com.br/governo/bolsonaro-nega-uso-do-termo-gripezinha-mencionado-por-ele-duas-vezes'),
  ('jenny-prioli', 'origem', 'Jenniffer Prioli é criadora de conteúdo e streamer. Faz vídeos desde 2017 e ficou conhecida pelas opiniões sinceras sobre cultura pop e pelos reacts de disco.', 'https://www.nsctotal.com.br/?p=7678315'),
  ('jenny-prioli', 'porque', 'Ela dá nota para as músicas, e o público paga para subir ou descer. É treta de fã-clube organizada como leilão, com ela no meio dizendo o que pensa.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.nsctotal.com.br/?p=7678315'),
  ('jenny-prioli', 'hoje', 'Segue com lives e vídeos. Em outubro de 2025, faturou cerca de R$ 20 mil em duas horas reagindo ao disco novo da Taylor Swift.', 'https://www.nsctotal.com.br/?p=7678315'),
  ('jenny-prioli', 'curiosidades', '- Nasceu em Lisboa e mora em Porto Ferreira (SP).
- É formada em Ciências Econômicas e em Relações Internacionais pela UFABC.
- Apresenta o Reage DiaTV com Ana Mary B.', 'https://www.nsctotal.com.br/?p=7678315'),
  ('jojo-toddynho', 'origem', 'Jordana Gleise de Jesus Menezes, a Jojo Todynho, nasceu no Rio de Janeiro em 1997 e foi criada em Bangu. Começou com vídeos no Facebook e no YouTube e estourou com Que Tiro Foi Esse.', 'https://pt.wikipedia.org/wiki/Jojo_Todynho'),
  ('jojo-toddynho', 'porque', 'Ela não mede palavra, e a bronca sai com ritmo de música. “Que tiro foi esse?” derrubou o país no chão, e “Ô Denise, sai da live” ganhou nova vida em 2025.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Jojo_Todynho'),
  ('jojo-toddynho', 'hoje', 'Venceu A Fazenda 12, em 2020, e apresentou programa no Multishow. Continua muito presente nas redes, quase sempre no centro de alguma discussão.', 'https://pt.wikipedia.org/wiki/Jojo_Todynho'),
  ('jojo-toddynho', 'curiosidades', '- Antes da fama, vendeu picolé e foi babá e telefonista.
- Apareceu no clipe de Vai Malandra, de Anitta.
- Ninguém sabe quem era a Denise.', 'https://pt.wikipedia.org/wiki/Jojo_Todynho'),
  ('juliano-floss', 'origem', 'Juliano Floss é dançarino e influenciador catarinense, nascido em 2004. Começou a postar coreografias no TikTok durante a pandemia, e o primeiro vídeo passou de 1 milhão de visualizações.', 'https://en.wikipedia.org/wiki/Juliano_Floss'),
  ('juliano-floss', 'porque', 'Ele dança com o corpo inteiro e reage com a cara inteira, e a internet comenta os dois. No BBB 26, passou cem dias rendendo corte.

Obs.: o motivo é a nossa leitura do meme.', 'https://en.wikipedia.org/wiki/Juliano_Floss'),
  ('juliano-floss', 'hoje', 'Ficou em terceiro lugar no BBB 26, com 6,77% dos votos.', 'https://www.cnnbrasil.com.br/pop/bbb/bbb-26-juliano-floss-e-o-terceiro-colocado/'),
  ('juliano-floss', 'curiosidades', '- Aos 11 anos, perdeu um concurso de dança na escola e resolveu estudar.
- Na Dança dos Famosos de 2024, saiu por um décimo.
- Namora a cantora Marina Sena desde 2024.', 'https://en.wikipedia.org/wiki/Juliano_Floss'),
  ('juliette', 'origem', 'Juliette Freire nasceu em Campina Grande (PB), em 1989. É advogada, foi maquiadora e venceu o BBB 21 com 90,15% dos votos.', 'https://pt.wikipedia.org/wiki/Juliette_Freire'),
  ('juliette', 'porque', 'Ela falava sem parar, defendia o cuscuz como quem defende a pátria e perguntava o que ninguém tinha coragem. O “e esse dinheiro vai para onde?”, sobre superchat, é aula de constrangimento.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Juliette_Freire'),
  ('juliette', 'hoje', 'Virou cantora e apresentadora. Em setembro de 2026, um pedido de vídeo de uma fã no Rock in Rio, com o áudio do cuscuz, ainda rendeu assunto.', 'https://www.correio24horas.com.br/em-alta/juliette-recusa-pedido-de-video-com-fa-no-rock-in-rio-e-causa-climao-estou-morrendo-de-vergonha-0926'),
  ('juliette', 'curiosidades', '- Entrou no BBB com cerca de 3 mil seguidores e passou de 20 milhões ainda lá dentro.
- A torcida se chamava Cactos, e também usava #Cuscuzteam.
- O disco Ciclone saiu em 2023.
- Um fã criou um jogo de celular em que ela coleta cuscuz.', 'https://pt.wikipedia.org/wiki/Juliette_Freire'),
  ('kleber-bambam', 'origem', 'Kleber de Paula Pedra nasceu em Campinas (SP), em 1978, e foi o primeiro campeão do Big Brother Brasil, em 2002, com 68% dos votos.', 'https://pt.wikipedia.org/wiki/Kleber_Bambam'),
  ('kleber-bambam', 'porque', 'Ele virou meme duas vezes. Primeiro, com a Maria Eugênia, a boneca de vassoura que montou por carência no BBB 1. Depois, com o “Birl!” e o monstro saindo da jaula, em 2016.

Obs.: o motivo é a nossa leitura do meme.', 'https://knowyourmeme.com/memes/biiiirl-o-monstro-ta-saindo-da-jaula'),
  ('kleber-bambam', 'hoje', 'Seguiu no fisiculturismo e nos eventos. Em fevereiro de 2024, enfrentou Popó no boxe e foi nocauteado em 36 segundos.', 'https://pt.wikipedia.org/wiki/Kleber_Bambam'),
  ('kleber-bambam', 'curiosidades', '- Voltou ao BBB em 2013 e desistiu depois de cinco dias.
- Atuou na Turma do Didi.
- Ganhou um campeonato de fisiculturismo em Las Vegas em 2018.', 'https://pt.wikipedia.org/wiki/Kleber_Bambam'),
  ('larissa-manoela', 'origem', 'Atriz e cantora paranaense que trabalha desde os quatro anos. Ficou conhecida no país inteiro como a Maria Joaquina de Carrossel, em 2012.', 'https://pt.wikipedia.org/wiki/Larissa_Manoela'),
  ('larissa-manoela', 'porque', 'Ela cresceu na frente das câmeras, então tem meme de todas as idades. O mais lembrado é o do milho na praia, detalhe da história que ela contou ao Fantástico em 2023, sobre a gestão do próprio dinheiro.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Larissa_Manoela'),
  ('larissa-manoela', 'hoje', 'Cuida da própria carreira desde 2023 e segue na TV. Em 2025, entrou em Êta Mundo Melhor!, na Globo.', 'https://pt.wikipedia.org/wiki/Larissa_Manoela'),
  ('larissa-manoela', 'curiosidades', '- Foi descoberta por um olheiro no supermercado.
- Fez show solo na Disney em 2016.
- A primeira aparição na TV foi em Mothern, do GNT.', 'https://pt.wikipedia.org/wiki/Larissa_Manoela'),
  ('legendarios', 'origem', 'Programa de Marcos Mion na Record, no ar de 10 de abril de 2010 a 29 de dezembro de 2017. Misturava humor, reportagem e música, com boa parte da equipe vinda da MTV.', 'https://pt.wikipedia.org/wiki/Legend%C3%A1rios'),
  ('legendarios', 'porque', 'No Vale a Pena Ver Direito, Mion parava a imagem e comentava as bizarrices da TV brasileira. Era react antes de existir a palavra.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Legend%C3%A1rios'),
  ('legendarios', 'hoje', 'Acabou em 2017. A Record reprisou o programa em 2020, com um especial em formato de live.', 'https://pt.wikipedia.org/wiki/Legend%C3%A1rios'),
  ('legendarios', 'curiosidades', '- Hermes e Renato passaram por lá com o nome de Banana Mecânica, escolhido em concurso.
- João Gordo, Léo Lins e Miá Mello fizeram parte do elenco.
- O último programa teve show do Jota Quest.', 'https://pt.wikipedia.org/wiki/Legend%C3%A1rios'),
  ('leo-stronda', 'origem', 'Leonardo Schulz Cardoso nasceu em 1992 e fundou, em 2006, o Bonde da Stronda, dupla de rap que lotava matinê. Depois virou fisiculturista e youtuber.', 'https://en.wikipedia.org/wiki/L%C3%A9o_Stronda'),
  ('leo-stronda', 'porque', 'Primeiro vieram as letras de adolescente cheio de marra. Depois, o canal Fábrica de Monstros, em que ele tratava treino e comida como missão de guerra, com frase de efeito a cada série.

Obs.: o motivo é a nossa leitura do meme.', 'https://en.wikipedia.org/wiki/L%C3%A9o_Stronda'),
  ('leo-stronda', 'hoje', 'Em março de 2023, saiu do Bonde da Stronda depois de se converter. Segue nas redes falando de musculação.', 'https://www.correiobraziliense.com.br/diversao-e-arte/2023/03/5078522-leo-stronda-anuncia-saida-do-bonde-da-stronda-apos-virar-evangelico.html'),
  ('leo-stronda', 'curiosidades', '- Stronda vem de estrondo: é chegar num lugar e todo mundo saber quem é.
- Perdeu o canal Fábrica de Monstros, com mais de 2,5 milhões de inscritos, por problema de contrato.
- Participou de A Fazenda 10.', 'https://www.tribunadosertao.com.br/cultura-pop/2026/06/02/913196-quem-e-leo-stronda-ex-cantor-do-bonde-da-stronda-hoje-e-fisiculturista-e-viralizou-ao-falar-da-morte-de-gabriel-ganley'),
  ('lil-vinicinho', 'origem', 'Vinicius Moraes, o Lil Vinicinho, é rapper, compositor e streamer de Nova Iguaçu (RJ), nascido em 1995. A biografia dele no Last.fm já é uma piada, e das boas.', 'https://www.last.fm/music/Lil+Vinicinho/+similar'),
  ('lil-vinicinho', 'porque', 'Ele faz rap bem produzido sobre assunto que não merecia um rap. Uma música inteira sobre a cabeça da Rafa Kalimann é um bom resumo da obra.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.last.fm/music/Lil+Vinicinho/+similar'),
  ('lil-vinicinho', 'hoje', 'Além da música, entrou para o Broxada Sinistra Shippuden, a segunda fase do podcast de humor, em 2022.', 'https://www.thetvdb.com/series/broxada-sinistra-shippuden'),
  ('lil-vinicinho', 'curiosidades', '- É quase xará do poeta Vinicius de Moraes, e faz piada com isso.
- Tem músicas chamadas Careca Também Ama, Ganha Neymar e Louro José.', 'https://www.letras.mus.br/lil-vinicinho'),
  ('lorelay-fox', 'origem', 'Lorelay Fox é a drag queen de Danilo Dabague, publicitário de Sorocaba (SP). É uma das pioneiras do conteúdo drag no YouTube brasileiro, com canal aberto em 2015.', 'https://pt.wikipedia.org/wiki/Lorelay_Fox'),
  ('lorelay-fox', 'porque', 'Ela é calma, educada e elegante, então qualquer tropeço vira evento. Caiu da cadeira chamando por Jesus Nazareno e, em 2025, uma troca de olhares no Sem Censura disse mais que mil palavras.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Lorelay_Fox'),
  ('lorelay-fox', 'hoje', 'Segue no YouTube e na DiaTV, com o talk show Lorelive, e é jurada do Corrida das Blogueiras.', 'https://pt.wikipedia.org/wiki/Lorelay_Fox'),
  ('lorelay-fox', 'curiosidades', '- O canal começou com o nome Para Tudo.
- Bateu 1 milhão de inscritos em junho de 2023, mesmo ano do tombo.', 'https://pt.wikipedia.org/wiki/Lorelay_Fox'),
  ('luciana-gimenez', 'origem', 'Apresentadora e modelo paulistana, nascida em 1969. Começou nas passarelas aos 13 anos e, em janeiro de 2001, assumiu o SuperPop, na RedeTV!.', 'https://pt.wikipedia.org/wiki/Luciana_Gimenez'),
  ('luciana-gimenez', 'porque', 'O SuperPop juntava ex-BBB, pastor, sexóloga e lutador na mesma mesa e deixava ela no comando. As perguntas saíam tão sinceras quanto as confusões.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Luciana_Gimenez'),
  ('luciana-gimenez', 'hoje', 'Deixou a RedeTV! em janeiro de 2026, depois de 25 anos de SuperPop. Quem assumiu o programa foi Cariúcha.', 'https://www.cnnbrasil.com.br/pop/tv/luciana-gimenez-se-despede-apos-sair-da-rede-tv-segunda-casa/'),
  ('luciana-gimenez', 'curiosidades', '- Apresentou também o Mega Senha e o Luciana by Night.
- Em 2013, foi ao programa americano The View e foi comparada à Oprah.
- Já morou em Milão, Paris e Nova York.', 'https://pt.wikipedia.org/wiki/Luciana_Gimenez'),
  ('ludmilla', 'origem', 'Ludmilla Oliveira da Silva nasceu em 1995 e cresceu em Duque de Caxias (RJ). Estourou na internet em 2012 com Fala Mal de Mim, ainda com o nome de MC Beyoncé.', 'https://pt.wikipedia.org/wiki/Ludmilla'),
  ('ludmilla', 'porque', 'O clipe simples, a letra desaforada e o nome artístico ousado já eram meme antes de ela ser famosa. O tempo passou, e a tal da Beyoncé apareceu na abertura do show dela no Coachella.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Ludmilla'),
  ('ludmilla', 'hoje', 'Virou uma das maiores cantoras do país, com o projeto de pagode Numanice. Em abril de 2024, cantou no Coachella.', 'https://pt.wikipedia.org/wiki/Ludmilla'),
  ('ludmilla', 'curiosidades', '- Ganhou o Grammy Latino com Numanice 2.
- Começou a cantar em roda de pagode aos oito anos.
- Em 2023, anunciou que deixaria a gravadora para ser independente.
- É flamenguista.', 'https://pt.wikipedia.org/wiki/Ludmilla'),
  ('lula', 'origem', 'Luiz Inácio Lula da Silva, ex-metalúrgico e fundador do PT, presidiu o Brasil de 2003 a 2010 e voltou ao cargo em 2023.', 'https://www12.senado.leg.br/noticias/materias/2026/10/25/lula-e-reeleito-para-quarto-mandato-de-presidente'),
  ('lula', 'porque', 'Ele explica política com churrasco, futebol e história de família, e a frase já sai pronta para camiseta. Picanha com cervejinha e “cadê o Zé Gotinha?” são os exemplos mais famosos.

Obs.: o motivo é a nossa leitura do meme.', 'https://www12.senado.leg.br/noticias/materias/2026/10/25/lula-e-reeleito-para-quarto-mandato-de-presidente'),
  ('lula', 'hoje', 'Foi reeleito em 25 de outubro de 2026, com 51,79% dos votos válidos, para o quarto mandato.', 'https://www12.senado.leg.br/noticias/materias/2026/10/25/lula-e-reeleito-para-quarto-mandato-de-presidente'),
  ('lula', 'curiosidades', '- A picanha da campanha virou até tema de levantamento com dados do IBGE.
- “Eu quero que votem 100%, até seu pai” foi dito a Flávio Bolsonaro, num debate de 2026.
- A pergunta sobre o Zé Gotinha é de março de 2021.', 'https://diariodocomercio.com.br/economia/precos-picanha-alta-lula-3/'),
  ('luva-de-pedreiro', 'origem', 'Iran de Santana Alves nasceu em 2001, em Quijingue, no sertão da Bahia. Em 2021, começou a postar vídeos chutando bola num campo de terra, com luvas de pedreiro nas mãos.', 'https://pt.wikipedia.org/wiki/Luva_de_Pedreiro'),
  ('luva-de-pedreiro', 'porque', 'Golaço, braço aberto e “Receba! Obrigado, meu Deus!”. É alegria pura em dez segundos, e jogador do mundo inteiro passou a comemorar igual.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Luva_de_Pedreiro'),
  ('luva-de-pedreiro', 'hoje', 'Ganhou uma série documental na Max, Luva de Pedreiro: O Rei da Jogada, sobre a fama e a briga com o ex-empresário.', 'https://atarde.com.br/cineinsite/de-quijingue-a-fama-serie-mostra-a-trajetoria-de-luva-de-pedreiro-1294603'),
  ('luva-de-pedreiro', 'curiosidades', '- As luvas imitam as que os jogadores usam no frio europeu.
- Quando criança, jogava com bola de pano ou coco.
- É vascaíno e foi recebido em São Januário em 2022.
- Foi o primeiro criador brasileiro a fechar parceria com o UFC.', 'https://pt.wikipedia.org/wiki/Luva_de_Pedreiro'),
  ('maira-cardi', 'origem', 'Maíra Cardi entrou no BBB 9, em 2009, pela Casa de Vidro. Depois do programa, virou empresária e influenciadora.', 'https://diariodonordeste.verdesmares.com.br/entretenimento/zoeira/saiba-de-onde-vem-a-fortuna-de-maira-cardi-que-investiu-na-carreira-de-coach-de-emagrecimento-1.3216806'),
  ('maira-cardi', 'porque', 'Ela conta a vida inteira nas redes, inclusive o que ninguém perguntou, e cada regra da casa dela vira debate nacional. Em 2026, o assunto foi até o refrigerante do marido.

Obs.: o motivo é a nossa leitura do meme.', 'https://diariodonordeste.verdesmares.com.br/entretenimento/zoeira/saiba-de-onde-vem-a-fortuna-de-maira-cardi-que-investiu-na-carreira-de-coach-de-emagrecimento-1.3216806'),
  ('maira-cardi', 'hoje', 'É casada com Thiago Nigro, o Primo Rico, e continua muito comentada nas redes.', 'https://www.cnnbrasil.com.br/tudo-sobre/maira-cardi/'),
  ('maira-cardi', 'curiosidades', '- Era casada com Arthur Aguiar quando ele venceu o BBB 22, e é apontada como a cabeça por trás da estratégia dele.', 'https://www.bandab.com.br/?p=1041624'),
  ('malevola', 'origem', 'Malévola Alves é uma influenciadora de São Bernardo do Campo (SP), nascida em 2004. Ganhou público no TikTok com humor ácido, histórias do dia a dia e vídeos de “arrume-se comigo”.', 'https://www.itatiaia.com.br/entretenimento/quem-e-malevola-rival-de-jojo-todynho-que-ostenta-vida-de-luxo/'),
  ('malevola', 'porque', 'Ela responde rápido, não perde discussão e transforma qualquer perrengue em episódio. Cada treta rende uma semana de corte.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.itatiaia.com.br/entretenimento/quem-e-malevola-rival-de-jojo-todynho-que-ostenta-vida-de-luxo/'),
  ('malevola', 'hoje', 'Continua muito comentada nas redes. Em 2026, um dos assuntos foi a troca de farpas com Jojo Todynho, que tem página aqui.', 'https://www.itatiaia.com.br/entretenimento/quem-e-malevola-rival-de-jojo-todynho-que-ostenta-vida-de-luxo/'),
  ('malevola', 'curiosidades', '- Participou do Rancho do Maia em 2024.
- Já passou de 1 milhão de seguidores.
- Mulher trans, costuma usar as redes para denunciar casos de transfobia.', 'https://www.itatiaia.com.br/entretenimento/quem-e-malevola-rival-de-jojo-todynho-que-ostenta-vida-de-luxo/'),
  ('manoel-gomes', 'origem', 'Manoel Jardim Gomes nasceu em Balsas (MA), em 1969, e trabalhava como vigilante até 2019. Foi quando um vídeo dele cantando Caneta Azul, de olhos fechados, tomou conta do país.', 'https://pt.wikipedia.org/wiki/Manoel_Gomes'),
  ('manoel-gomes', 'porque', 'A música é sobre perder uma caneta na escola, e ele canta como se fosse a maior dor do mundo. É impossível ouvir uma vez só.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Manoel_Gomes'),
  ('manoel-gomes', 'hoje', 'Vive da música, com shows, clipes e parcerias, como Lá Ele, com Tierry.', 'https://pt.wikipedia.org/wiki/Manoel_Gomes'),
  ('manoel-gomes', 'curiosidades', '- Compõe desde os 15 anos e já disse ter mais de 21 mil músicas.
- Só registrou Caneta Azul depois do sucesso.
- Uma live dele em 2020 passou de 1,5 milhão de espectadores.
- A música tem versão em bachata e em axé.', 'https://pt.wikipedia.org/wiki/Manoel_Gomes'),
  ('marcia-sensitiva', 'origem', 'Márcia Fernandes, a Márcia Sensitiva, é astróloga e médium com mais de 40 anos de carreira. Ficou famosa nos programas da tarde da RedeTV!.', 'https://www.band.com.br/entretenimento/quem-e-marcia-sensitiva-e-como-ela-comecou-a-fazer-previsoes-para-os-famosos-16654054'),
  ('marcia-sensitiva', 'porque', 'A pessoa liga querendo consolo e leva bronca. “Para de ser doida!”, “acorda pra vida!” e “xô, encosto!” servem para qualquer amiga em crise.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.band.com.br/entretenimento/quem-e-marcia-sensitiva-e-como-ela-comecou-a-fazer-previsoes-para-os-famosos-16654054'),
  ('marcia-sensitiva', 'hoje', 'Os bordões viraram livro, publicidade e até coleção de camisetas da C&A, lançada em dezembro de 2025.', 'https://mercadoeconsumo.com.br/09/12/2025/produtos/ca-revive-memes-de-marcia-sensitiva-em-nova-colecao/'),
  ('marcia-sensitiva', 'curiosidades', '- É mestre em reiki e especialista em numerologia.
- Foi batizada na Igreja Católica e segue o kardecismo.
- Um dos livros dela se chama Para de Ser Doida!.', 'https://www.band.com.br/entretenimento/quem-e-marcia-sensitiva-e-como-ela-comecou-a-fazer-previsoes-para-os-famosos-16654054'),
  ('maria-jose', 'origem', 'Maria José Cardoso, também conhecida como Cururu ou Tia Cururu, é uma personalidade da internet de Cataguases, no interior de Minas Gerais. Ficou famosa com vídeos e lives no TikTok.', 'https://www.uai.com.br/app/entretenimento/trends/2023/03/15/not-trends,319980/influenciadora-mineira-acusa-virginia-fonseca-de-usa-la-para-limpar-imagem.shtml'),
  ('maria-jose', 'porque', 'Ela é sincera sem fazer força, e fama nenhuma a impressiona. Recebeu convite para conhecer mansão de famosa e reagiu como quem recebe panfleto.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.uai.com.br/app/entretenimento/trends/2023/03/15/not-trends,319980/influenciadora-mineira-acusa-virginia-fonseca-de-usa-la-para-limpar-imagem.shtml'),
  ('maria-jose', 'hoje', 'Não achamos notícia recente sobre ela. Os fãs cuidam da memória: existe até um perfil só de acervo, com vídeos e fotos dela.', 'https://x.com/acervocururu'),
  ('maria-jose', 'curiosidades', '- Em março de 2023, Virginia Fonseca entrou numa live dela e a convidou para ir a Goiânia. Maria José não se empolgou e, horas depois, disse que o convite era para limpar a imagem da outra.
- Também avisou que não usaria a base da marca da Virginia.', 'https://www.uai.com.br/app/entretenimento/trends/2023/03/15/not-trends,319980/influenciadora-mineira-acusa-virginia-fonseca-de-usa-la-para-limpar-imagem.shtml'),
  ('marinho', 'origem', 'Marinho é um atacante que ficou famoso em 2015, quando jogava pelo Ceará, por causa de uma entrevista na saída do gramado.', 'https://trivela.com.br/brasil/a-entrevista-de-marinho-ficou-ainda-melhor-transformada-em-pagode/'),
  ('marinho', 'porque', 'O repórter avisou que ele estava suspenso pelo terceiro cartão amarelo. Ele não sabia, e soltou ao vivo a reação mais sincera da história do futebol: “Que merda, hein?”.

Obs.: o motivo é a nossa leitura do meme.', 'https://trivela.com.br/brasil/a-entrevista-de-marinho-ficou-ainda-melhor-transformada-em-pagode/'),
  ('marinho', 'hoje', 'O meme mudou a carreira dele: o vídeo o deixou conhecido, e o Cruzeiro o contratou no mesmo ano.', 'https://www.goal.com/br/not%C3%ADcias/sabia-nao-meme-mudou-vida-de-marinho-e-motivou-raiva-de-mano-menezes/ldbnzxeamrtr1hb8yfg6pp7m1'),
  ('marinho', 'curiosidades', '- A entrevista foi dada logo depois de um empate por 3 a 3 com o Santa Cruz.
- Ela virou pagode, com o nome Sabia Não.', 'https://trivela.com.br/brasil/a-entrevista-de-marinho-ficou-ainda-melhor-transformada-em-pagode/'),
  ('masculynah', 'origem', 'Masculynah é o apelido de Arthur Benozzati, médico nascido em Sousa, na Paraíba, que ficou famoso no TikTok com dança, dueto e carão.', 'https://thetvdb.com/people/9134639-arthur-benozzati?types=all'),
  ('masculynah', 'porque', 'É um médico dançando na banheira de espuma com a seriedade de quem está operando. O “não é, Clayson?” para o companheiro virou pergunta oficial de casal.

Obs.: o motivo é a nossa leitura do meme.', 'https://thetvdb.com/people/9134639-arthur-benozzati?types=all'),
  ('masculynah', 'hoje', 'Concilia a medicina com os vídeos. Passou de 750 mil seguidores no TikTok.', 'https://thetvdb.com/people/9134639-arthur-benozzati?types=all'),
  ('masculynah', 'curiosidades', '- Também é chamado de ADM e de Doutor Colágeno.
- Foi convidado do Flow em 2020.
- Sousa, a cidade dele, é famosa pelas pegadas de dinossauro.', 'https://thetvdb.com/people/9134639-arthur-benozzati?types=all'),
  ('masterchef', 'origem', 'Competição de cozinha da Band, no ar desde 2 de setembro de 2014, baseada num formato da BBC. Os jurados mais lembrados são Érick Jacquin, Paola Carosella e Henrique Fogaça.', 'https://pt.wikipedia.org/wiki/MasterChef_Brasil'),
  ('masterchef', 'porque', 'Panela queimando, relógio correndo e Jacquin inconformado com sotaque francês. No auge, o Twitter comentava cada prato como se fosse final de Copa.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/MasterChef_Brasil'),
  ('masterchef', 'hoje', 'Ana Paula Padrão apresentou até a 11ª temporada, em 2024, quando o programa fez dez anos. Depois da saída dela, os chefs assumiram a apresentação.', 'https://pt.wikipedia.org/wiki/MasterChef_Brasil'),
  ('masterchef', 'curiosidades', '- A primeira campeã foi Elisa Fernandes.
- Rendeu versões Júnior, Profissionais, +, A Revanche e Confeitaria.
- O “vergonha da profission”, que muita gente credita ao MasterChef, é do Pesadelo na Cozinha.', 'https://pt.wikipedia.org/wiki/MasterChef_Brasil'),
  ('mayra-medeiros', 'origem', 'Maíra Medeiros é a criadora do canal Nunca Te Pedi Nada, que nasceu no YouTube em 2015, com histórias, comportamento e muito cabelo colorido.', 'https://www.meioemensagem.com.br/womentowatch/envelhecer-sem-filtros-criadoras-de-conteudo-desafiam-o-etarismo'),
  ('mayra-medeiros', 'porque', 'Ela conta caso como amiga no portão, com pausa dramática e final que ninguém esperava. O nome do canal já é meio meme.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.meioemensagem.com.br/womentowatch/envelhecer-sem-filtros-criadoras-de-conteudo-desafiam-o-etarismo'),
  ('mayra-medeiros', 'hoje', 'Segue como criadora de conteúdo e fala bastante sobre envelhecer na internet.', 'https://www.meioemensagem.com.br/womentowatch/envelhecer-sem-filtros-criadoras-de-conteudo-desafiam-o-etarismo'),
  ('mayra-medeiros', 'curiosidades', '- Começou o canal aos 31 anos, e muita gente se surpreendia com a idade.
- Já foi ao Encontro com Fátima Bernardes, em 2016.', 'https://www.meioemensagem.com.br/womentowatch/envelhecer-sem-filtros-criadoras-de-conteudo-desafiam-o-etarismo'),
  ('mc-bin-laden', 'origem', 'Jefferson Cristian dos Santos de Lima nasceu em São Paulo, em 1993, e virou um dos nomes mais falados do funk paulista com Bololo Haha e Tá Tranquilo, Tá Favorável.', 'https://pt.wikipedia.org/wiki/MC_Bin_Laden'),
  ('mc-bin-laden', 'porque', 'Risada estranha, clipe surreal e uma dancinha com as mãos que Neymar levou para o campo. Em 2016, “tá tranquilo, tá favorável” era resposta para tudo.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/MC_Bin_Laden'),
  ('mc-bin-laden', 'hoje', 'Participou do BBB 24 e, depois dele, passou a usar o nome MC Binn.', 'https://pt.wikipedia.org/wiki/MC_Bin_Laden'),
  ('mc-bin-laden', 'curiosidades', '- Cantou no Lollapalooza de 2016, com Skrillex e Diplo.
- Não conseguiu visto para se apresentar em Nova York.
- O nome antigo veio da música Bin Laden Não Morreu.
- Já trabalhou como vendedor na 25 de Março.', 'https://pt.wikipedia.org/wiki/MC_Bin_Laden'),
  ('mc-brinquedo', 'origem', 'Vinicius Ricardo de Santos Moura, o MC Brinquedo, é um funkeiro da zona sul de São Paulo que estourou em 2014 com Roça Roça.', 'https://billboard.com.br/mc-brinquedo-icone-do-funk-de-2010-volta-a-bombar-depois-de-hiato-dos-holofotes/'),
  ('mc-brinquedo', 'porque', 'Cabelo colorido, bigodinho ralo e uma marra bem maior que ele. Também é dele o “meça suas palavras, parça”, dito numa reunião da produtora.

Obs.: o motivo é a nossa leitura do meme.', 'https://billboard.com.br/mc-brinquedo-icone-do-funk-de-2010-volta-a-bombar-depois-de-hiato-dos-holofotes/'),
  ('mc-brinquedo', 'hoje', 'Voltou a bombar em 2024, com um medley que chegou ao primeiro lugar do Spotify Brasil. Mais tarde, anunciou a conversão religiosa e o fim da carreira no funk.', 'https://www.metropoles.com/entretenimento/musica/mc-brinquedo-anuncia-conversao-e-abandona-carreira-de-cantor-no-funk'),
  ('mc-brinquedo', 'curiosidades', '- Antes do sucesso solo, apareceu num clipe de MC Bin Laden.
- Roça Roça teve partes 2 e 3.
- No clipe da segunda, ele capina a roça e depois passeia de BMW na Paulista.', 'https://www.vice.com/pt/article/brinquedo-roca-roca-2-clipe/'),
  ('mc-carol', 'origem', 'MC Carol é funkeira de Niterói (RJ), criada no Morro do Preventório. Ficou conhecida com Bateu uma Onda Forte e Meu Namorado É Mó Otário.', 'https://en.wikipedia.org/wiki/MC_Carol'),
  ('mc-carol', 'porque', 'Ela conta a história mais absurda com a maior naturalidade: o macaco no poste, o namorado lavando calcinha. A letra já é o meme.

Obs.: o motivo é a nossa leitura do meme.', 'https://en.wikipedia.org/wiki/MC_Carol'),
  ('mc-carol', 'hoje', 'Também é atriz. Em 2026, estreou em novelas como a Mirtes de Quem Ama Cuida, na Globo.', 'https://ncnews.com.br/?p=59035'),
  ('mc-carol', 'curiosidades', '- É dela Não Foi Cabral, que questiona a história do descobrimento contada na escola.
- Gravou 100% Feminista com Karol Conká.
- Atuou em No Coração do Mundo e Regra 34.
- Foi candidata a deputada estadual em 2018.', 'https://en.wikipedia.org/wiki/MC_Carol'),
  ('mc-gorila', 'origem', 'Paulo dos Santos Fernandes, o MC Gorila, é funkeiro e humorista, cria da Rocinha, no Rio de Janeiro. Lançou a Dança do Gorila em 1995 e virou referência em paródia no funk.', 'https://www.meiahora.com.br/alo-comunidade/2022/04/6376994-maquina-de-memes-mc-gorila-relembra-trajetoria-no-funk-entrei-pra-sobreviver-mesmo.html'),
  ('mc-gorila', 'porque', 'Ele pega a música que está tocando em todo lugar e troca a letra por uma muito pior, no melhor sentido. Cheio de Sal e Meu Gato grudam na primeira ouvida.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.meiahora.com.br/alo-comunidade/2022/04/6376994-maquina-de-memes-mc-gorila-relembra-trajetoria-no-funk-entrei-pra-sobreviver-mesmo.html'),
  ('mc-gorila', 'hoje', 'Em 2022, tinha cerca de 600 mil inscritos no YouTube e estava montando o próprio estúdio. Segue ligado à música e ao humor.', 'https://www.meiahora.com.br/alo-comunidade/2022/04/6376994-maquina-de-memes-mc-gorila-relembra-trajetoria-no-funk-entrei-pra-sobreviver-mesmo.html'),
  ('mc-gorila', 'curiosidades', '- Uma produtora queria chamá-lo de MC Macaco. Ele preferiu Gorila, por achar mais gentil.
- Antes, pensava em usar o nome Paulo Bruxo, da época em que dançava quadrilha.
- Fez dupla com o MC Preto até 2014.
- Cheio de Sal passou de 12 milhões de visualizações.', 'https://www.meiahora.com.br/alo-comunidade/2022/04/6376994-maquina-de-memes-mc-gorila-relembra-trajetoria-no-funk-entrei-pra-sobreviver-mesmo.html'),
  ('millena', 'origem', 'Milena Moreira, a Tia Milena, é recreadora infantil, nascida em Itambacuri (MG). Entrou no BBB 26 pela Casa de Vidro do Sudeste e foi até a final.', 'https://www.opovo.com.br/divirtase/bbb/2026/04/22/bbb-26-veja-quem-ganhou-o-segundo-lugar-e-quanto-recebeu-do-premio.html'),
  ('millena', 'porque', 'Ela pulava na piscina, aprontava e repetia a mesma blusa rosa nos momentos decisivos. A blusa ganhou tanta fama que até o perfil dela entrou na piada.

Obs.: o motivo é a nossa leitura do meme.', 'https://diariodonordeste.verdesmares.com.br/entretenimento/zoeira/blusa-rosa-de-tia-milena-vira-simbolo-no-bbb-26-e-rende-enxurrada-de-memes-1.3742597'),
  ('millena', 'hoje', 'Terminou como vice-campeã, com 17,29% dos votos, atrás de Ana Paula Renault.', 'https://www.opovo.com.br/divirtase/bbb/2026/04/22/bbb-26-veja-quem-ganhou-o-segundo-lugar-e-quanto-recebeu-do-premio.html'),
  ('millena', 'curiosidades', '- Tem uma irmã gêmea, a Mile.
- Escapou logo do primeiro paredão da edição.', 'https://diariodonordeste.verdesmares.com.br/entretenimento/zoeira/quem-e-milena-moreira-confira-trajetoria-da-sister-ate-a-final-do-bbb-26-1.3758614'),
  ('monark', 'origem', 'Bruno Aiub, o Monark, começou no YouTube com vídeos de Minecraft e foi um dos criadores do Flow Podcast.', 'https://pt.wikipedia.org/wiki/Monark_(youtuber)'),
  ('monark', 'porque', 'Ele pensava em voz alta durante horas, sem roteiro, e o corte vinha sozinho. O “acorda!”, gritado numa live de 2023, virou despertador de muita gente.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Monark_(youtuber)'),
  ('monark', 'hoje', 'Saiu do Flow em fevereiro de 2022, depois de defender ao vivo a existência de um partido nazista, fala que foi amplamente condenada. Mudou-se para os Estados Unidos em 2023 e, em 2024, disse que queria voltar ao Brasil.', 'https://pt.wikipedia.org/wiki/Monark_(youtuber)'),
  ('monark', 'curiosidades', '- O vídeo do “acorda!” é da época em que a Justiça mandou bloquear as redes dele.', 'https://pt.wikipedia.org/wiki/Monark_(youtuber)'),
  ('mutantes', 'origem', 'Os Mutantes é a saga da Record que começou com a novela Caminhos do Coração, em 28 de agosto de 2007. Foi escrita por Tiago Santiago, com gente ganhando poderes depois de experiências genéticas.', 'https://pt.wikipedia.org/wiki/Caminhos_do_Cora%C3%A7%C3%A3o'),
  ('mutantes', 'porque', 'Homem-lobo, vampiro, menina que voa e dinossauro, tudo com efeito especial de 2007 e atuação de novela das oito. A coragem era tanta que ficou maravilhosa.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Caminhos_do_Cora%C3%A7%C3%A3o'),
  ('mutantes', 'hoje', 'A Record já reprisou a saga mais de uma vez, a última em 2019, e as cenas continuam rodando em vídeo de nostalgia.', 'https://pt.wikipedia.org/wiki/Caminhos_do_Cora%C3%A7%C3%A3o'),
  ('mutantes', 'curiosidades', '- O autor se inspirou em X-Men, Heroes e Lost.
- O último capítulo da primeira fase marcou 23 pontos de audiência.
- Os primeiros capítulos foram gravados em Miami.
- Lance Henriksen, de Aliens, fez participação.', 'https://pt.wikipedia.org/wiki/Caminhos_do_Cora%C3%A7%C3%A3o'),
  ('nando-moura', 'origem', 'Luis Fernando de Moura Cagnin nasceu em São Paulo, em 1984. É músico e youtuber: o canal começou em 2011 para divulgar a banda dele, a Pandora 101, e depois foi para a política.', 'https://pt.wikipedia.org/wiki/Nando_Moura'),
  ('nando-moura', 'porque', 'Ele discute gritando, encarando a câmera e com trilha de guerra. As brigas com outros youtubers e políticos renderam mais corte que as músicas.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Nando_Moura'),
  ('nando-moura', 'hoje', 'Segue com o canal, hoje descrito como “comentários sobre o cotidiano”. Apoiou Bolsonaro em 2018 e virou crítico dele no ano seguinte.', 'https://pt.wikipedia.org/wiki/Nando_Moura'),
  ('nando-moura', 'curiosidades', '- A Pandora 101 lançou quatro álbuns.
- Ajudou a popularizar a palavra “bolsopetismo”.
- É professor de música.', 'https://pt.wikipedia.org/wiki/Nando_Moura'),
  ('narcisa', 'origem', 'Narcisa Tamborindeguy é socialite, escritora e apresentadora carioca, moradora famosa do Edifício Chopin, em Copacabana.', 'https://pt.wikipedia.org/wiki/Narcisa_Tamborindeguy'),
  ('narcisa', 'porque', 'Ela vive em outro planeta e narra de lá, ao vivo. “Ai, que loucura!” ganhou o país no reality Mulheres Ricas, em 2012, e a live travada com Maitê Proença virou outro clássico.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.metropoles.com/colunas/leo-dias/o-reencontro-mais-esperado-narcisa-faz-foto-ao-lado-de-catharina'),
  ('narcisa', 'hoje', 'Continua com o Ai, que Loucura!, agora como programa de entrevistas, e recebendo meio mundo em casa.', 'https://pt.wikipedia.org/wiki/Narcisa_Tamborindeguy'),
  ('narcisa', 'curiosidades', '- É formada em Direito e em Jornalismo.
- Foi expulsa de um colégio na Suíça por não seguir as regras.
- Já foi casada com Boninho.
- Escreveu Ai, que Loucura! e Ai, que Absurdo!.', 'https://pt.wikipedia.org/wiki/Narcisa_Tamborindeguy'),
  ('nazare-tedesco', 'origem', 'Nazaré Tedesco é a vilã de Renata Sorrah em Senhora do Destino, novela de Aguinaldo Silva exibida pela Globo de junho de 2004 a março de 2005. Finge uma gravidez, rouba um bebê e empurra gente da escada.', 'https://pt.wikipedia.org/wiki/Senhora_do_Destino'),
  ('nazare-tedesco', 'porque', 'Em 2016, alguém colocou equações em volta do rosto dela, e o mundo inteiro passou a usar a Nazaré Confusa. Lá fora, ela é a Math Lady.

Obs.: o motivo é a nossa leitura do meme.', 'https://knowyourmeme.com/memes/confused-math-lady'),
  ('nazare-tedesco', 'hoje', 'Segue como a vilã mais lembrada das novelas. Renata Sorrah diz que gosta dos memes.', 'https://pt.wikipedia.org/wiki/Senhora_do_Destino'),
  ('nazare-tedesco', 'curiosidades', '- Usuários do Reddit abriram um tópico só para descobrir quem era a mulher das contas.
- Na primeira fase, Nazaré era Adriana Esteves, a futura Carminha.
- A queda final foi gravada em Paulo Afonso (BA), com uma dublê presa a um cabo de bungee jump.
- Três Graças, de 2025, fez homenagem a ela.', 'https://en.wikipedia.org/wiki/Math_Lady'),
  ('neymar', 'origem', 'Neymar Jr. surgiu no Santos, em 2009, passou por Barcelona, PSG e Al-Hilal e se tornou o maior artilheiro da Seleção Brasileira.', 'https://www.folhape.com.br/esportes/neymar-evita-pensar-em-2027-mas-pai-do-jogador-descarta-aposentadoria/504413/'),
  ('neymar', 'porque', 'Tem meme dele em qualquer fase: o cabelo, os tuítes antigos, a dancinha da Seara e, claro, as quedas da Copa de 2018, que viraram desafio no mundo inteiro.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.gazetaesportiva.com/campeonatos/copa-do-mundo/imitacoes-de-quedas-de-neymar-viralizam-nas-redes-vote-na-melhor/'),
  ('neymar', 'hoje', 'Voltou ao Santos em 2025, disputou a Copa de 2026, a quarta dele, e se despediu da Seleção depois dela.', 'https://www.folhape.com.br/esportes/neymar-evita-pensar-em-2027-mas-pai-do-jogador-descarta-aposentadoria/504413/'),
  ('neymar', 'curiosidades', '- Depois da Copa de 2018, ele mesmo brincou com as próprias quedas.
- Um clube mexicano fez corrida de Neymar rolando no gramado.
- Ele e Ganso dançaram Single Ladies num comercial em 2010 e acabaram fora daquela Copa.', 'https://442.perfil.com/2018-07-19-623125-neymar-se-rie-de-si-mismo-y-simula-una-falta-challenge/'),
  ('odete-roitman', 'origem', 'Odete Roitman é a grande vilã de Vale Tudo, novela da Globo de 1988, vivida por Beatriz Segall. Rica, arrogante e com horror a tudo que é brasileiro. No remake de 2025, o papel foi de Débora Bloch.', 'https://pt.wikipedia.org/wiki/Odete_Roitman'),
  ('odete-roitman', 'porque', 'Ela fala mal do país com uma elegância que dá raiva, e a internet descobriu que concorda mais do que deveria. No remake, cada fala já saía com cara de figurinha.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Odete_Roitman'),
  ('odete-roitman', 'hoje', 'Voltou a ser assunto nacional em outubro de 2025, quando a morte dela foi ao ar na nova versão.', 'https://pt.wikipedia.org/wiki/Odete_Roitman'),
  ('odete-roitman', 'curiosidades', '- “Quem matou Odete Roitman?” virou capa de jornal, campanha publicitária e até palpite no jogo do bicho.
- Uma promoção da época recebeu cerca de 3 milhões de cartas.
- Na primeira versão, a assassina foi Leila, que atirou na pessoa errada.', 'https://pt.wikipedia.org/wiki/Odete_Roitman'),
  ('pabllo-vittar', 'origem', 'Pabllo Vittar nasceu em São Luís (MA), em 1993, e apareceu em 2015 com Open Bar. Com o disco Vai Passar Mal, de 2017, virou uma das drags mais conhecidas do mundo.', 'https://pt.wikipedia.org/wiki/Pabllo_Vittar'),
  ('pabllo-vittar', 'porque', 'Ela é intensa até no agudo. Tem imitação, tem montagem, tem outdoor mal escrito que parecia anunciar que ela ia desmaiar às 17h.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Pabllo_Vittar'),
  ('pabllo-vittar', 'hoje', 'Segue lotando show. Em 2024, com Alibi, foi a primeira drag no top 50 global do Spotify.', 'https://pt.wikipedia.org/wiki/Pabllo_Vittar'),
  ('pabllo-vittar', 'curiosidades', '- Uma aranha fóssil de cerca de 120 milhões de anos, achada no Ceará, se chama Cretapalpus vittari.
- Foi a segunda drag a entrar na Billboard Hot 100, depois de RuPaul.
- Passou pelo Amor & Sexo, na Globo.
- A Time a colocou entre os líderes da próxima geração em 2019.', 'https://pt.wikipedia.org/wiki/Pabllo_Vittar'),
  ('panico-na-tv', 'origem', 'Versão para a TV do programa de rádio da Jovem Pan, comandada por Emílio Surita. Ficou na RedeTV! de 28 de setembro de 2003 a março de 2012 e depois foi para a Band, onde durou até o fim de 2017.', 'https://pt.wikipedia.org/wiki/P%C3%A2nico_na_TV'),
  ('panico-na-tv', 'porque', 'Invadia festa, perseguia famoso e transformava anônimo em celebridade da noite para o dia. É o programa com mais memes do nosso acervo, e boa parte deles seria impossível hoje.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/P%C3%A2nico_na_TV'),
  ('panico-na-tv', 'hoje', 'Acabou na TV no fim de 2017. Muita coisa envelheceu mal: ex-integrantes já relataram humilhações nos bastidores, e quadros foram parar na Justiça.', 'https://pt.wikipedia.org/wiki/P%C3%A2nico_na_TV'),
  ('panico-na-tv', 'curiosidades', '- A maior média de audiência foi de 13 pontos, em 23 de maio de 2010.
- Deram uma tartaruga de plástico para Michael Schumacher no GP do Brasil de 2006.
- Até Silvio Santos fez a Dança do Siri.
- Carolina Dieckmann processou o programa por causa das Sandálias da Humildade.', 'https://pt.wikipedia.org/wiki/P%C3%A2nico_na_TV'),
  ('parafernalha', 'origem', 'Canal de esquetes criado por Felipe Neto em 2011, com a ideia de fazer humor com cara de produção profissional no YouTube brasileiro.', 'https://pt.wikipedia.org/wiki/Parafernalha'),
  ('parafernalha', 'porque', 'Situação comum levada ao exagero, em vídeo curto, numa época em que quase todo mundo gravava com a câmera do notebook. Muita frase dali foi parar no recreio.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Parafernalha'),
  ('parafernalha', 'hoje', 'Foi vendida em 2015 para um grupo francês e voltou com novo elenco a partir de 2020.', 'https://pt.wikipedia.org/wiki/Parafernalha'),
  ('parafernalha', 'curiosidades', '- Foi o primeiro canal brasileiro a chegar a 2 milhões de inscritos.
- Produziu A Toca, em parceria com a Netflix.
- Diogo Defante passou por lá.', 'https://pt.wikipedia.org/wiki/Parafernalha'),
  ('patixa', 'origem', 'Patixa Teló nasceu em Juruti, no Pará, e foi criada em Manaus. Ganhou fama nacional no Rancho do Maia, reality de Carlinhos Maia, a partir de outubro de 2024.', 'https://portalamazonia.com/cultura/quem-e-patixa-telo/'),
  ('patixa', 'porque', 'Ela reage com o rosto inteiro, responde sem pensar e chora de rir no meio da briga. Em 2025, estava em todas as listas de memes do ano.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.oliberal.com/brasil/retrospectiva-2025-relembre-os-memes-que-bombaram-na-internet-1.1066349'),
  ('patixa', 'hoje', 'Segue como presença constante no Rancho e nas redes.', 'https://portalamazonia.com/cultura/quem-e-patixa-telo/'),
  ('patixa', 'curiosidades', '- É chamada de Rainha do Amazonas, mesmo tendo nascido no Pará.
- Já visitou os Estúdios Globo e tietou Cauã Reymond.', 'https://portalamazonia.com/cultura/quem-e-patixa-telo/'),
  ('paulo-kogos', 'origem', 'Paulo Kogos nasceu em São Paulo, em 1986. É youtuber e comentarista político, dono do canal Ocidente em Fúria.', 'https://pt.wikipedia.org/wiki/Paulo_Kogos'),
  ('paulo-kogos', 'porque', 'Ele fala como quem está convocando uma cruzada, com voz impostada e vocabulário medieval, mesmo que o assunto seja uma ida ao shopping.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Paulo_Kogos'),
  ('paulo-kogos', 'hoje', 'Em 2022, tentou uma vaga de deputado estadual e teve 33.109 votos, sem se eleger. Continua comentando política nas redes.', 'https://pt.wikipedia.org/wiki/Paulo_Kogos'),
  ('paulo-kogos', 'curiosidades', '- Uma discussão dele num shopping em 2020 ficou conhecida como Revolta do Sorvete.
- Já se definiu como anarcocapitalista e, desde 2023, usa o termo “ontolibertário”.
- Levou um caixão de mentira para um protesto na Avenida Paulista.', 'https://pt.wikipedia.org/wiki/Paulo_Kogos'),
  ('pepita', 'origem', 'Priscila Nogueira, a Pepita, é cantora e dançarina do Rio de Janeiro, nascida em 1983. É citada como uma das primeiras funkeiras trans do Brasil.', 'https://pt.wikipedia.org/wiki/Mulher_Pepita'),
  ('pepita', 'porque', 'Ela anuncia que hoje é sexta-feira com alegria de prêmio de loteria e pede cinco segundos de empatia com firmeza de juíza. Os dois áudios servem toda semana.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Mulher_Pepita'),
  ('pepita', 'hoje', 'Seguiu na música e no cinema, com um papel no filme Meu Preço, de 2019. O vídeo da sexta-feira continua sendo postado toda sexta.', 'https://pt.wikipedia.org/wiki/Mulher_Pepita'),
  ('pepita', 'curiosidades', '- O EP de estreia dela, de 2015, é batizado com o bordão que ela usa para responder comentário maldoso.
- Gravou Chifrudo com a drag Lia Clark.', 'https://pt.wikipedia.org/wiki/Mulher_Pepita'),
  ('pesadelo-na-cozinha', 'origem', 'Reality da Band que estreou em janeiro de 2017, versão brasileira de um programa de Gordon Ramsay. Érick Jacquin visita restaurantes à beira da falência e tenta salvar o que dá.', 'https://pt.wikipedia.org/wiki/Pesadelo_na_Cozinha'),
  ('pesadelo-na-cozinha', 'porque', 'O dono desliga o freezer à noite, jura que está certo, e Jacquin quase tem um troço. O “você é a vergonha da profission” saiu do episódio do Pé de Fava.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Pesadelo_na_Cozinha'),
  ('pesadelo-na-cozinha', 'hoje', 'O programa continua rendendo meme novo. Em 2024, uma votação da Band elegeu o “vergonha da profission” o melhor de todos.', 'https://www.band.com.br/entretenimento/pesadelo-na-cozinha/noticias/pesadelo-awards-veja-qual-foi-o-meme-eleito-o-melhor-de-todos-os-tempos-pela-band-202411141857'),
  ('pesadelo-na-cozinha', 'curiosidades', '- Fábio, do Pé de Fava, vendeu o restaurante anos depois e passou a tocar negócios por aplicativo.
- Quando perguntaram qual era o melhor meme do programa, ele mandou a figurinha dele mesmo.
- Jacquin já gravou um glossário das próprias expressões.', 'https://www.band.com.br/entretenimento/pesadelo-na-cozinha/noticias/o-que-aconteceu-com-o-fabio-do-pe-de-fava-202410282013'),
  ('porta-dos-fundos', 'origem', 'Grupo de humor criado em 2012 por Fábio Porchat, Antonio Tabet, Gregório Duvivier, João Vicente de Castro e Ian SBF. O primeiro vídeo saiu em 6 de agosto daquele ano.', 'https://pt.wikipedia.org/wiki/Porta_dos_Fundos'),
  ('porta-dos-fundos', 'porque', 'Texto afiado, dois atores e uma situação comum que desanda. As frases saíam da esquete direto para a conversa de escritório.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Porta_dos_Fundos'),
  ('porta-dos-fundos', 'hoje', 'Porchat, Duvivier e João Vicente seguem no comando desde março de 2025, quando os outros sócios venderam a parte deles.', 'https://pt.wikipedia.org/wiki/Porta_dos_Fundos'),
  ('porta-dos-fundos', 'curiosidades', '- Foi o maior canal brasileiro do YouTube de 2013 a 2016.
- Ganhou o Emmy Internacional de comédia em 2019.
- Zoou o Spoleto num dos primeiros vídeos, e a rede contratou o grupo.
- O livro deles tem QR Code para assistir às esquetes.', 'https://pt.wikipedia.org/wiki/Porta_dos_Fundos'),
  ('poze-do-rodo', 'origem', 'MC Poze do Rodo é um funkeiro carioca, criado na Favela do Rodo, em Santa Cruz. Estourou em 2019 com Tô Voando Alto.', 'https://pt.wikipedia.org/wiki/MC_Poze_do_Rodo'),
  ('poze-do-rodo', 'porque', 'Ele tem gíria própria, marra de sobra e solta frase de efeito até para comprar pão. Fã, montador e torcedor do Flamengo fazem o resto.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/MC_Poze_do_Rodo'),
  ('poze-do-rodo', 'hoje', 'Virou um dos nomes mais ouvidos do funk do Rio, com o álbum O Sábio, de 2022, e shows na Europa e nos Estados Unidos.', 'https://pt.wikipedia.org/wiki/MC_Poze_do_Rodo'),
  ('poze-do-rodo', 'curiosidades', '- O nome artístico vem do lugar onde ele nasceu.
- Uma montagem transformou o som dele em hit dos anos 80, e está aqui no acervo.', 'https://pt.wikipedia.org/wiki/MC_Poze_do_Rodo'),
  ('programa-do-joao-kleber', 'origem', 'João Kléber está na RedeTV! desde 1999, com intervalos. Os programas dele, como Eu Vi na TV, Tarde Quente e Você na TV, misturavam pegadinha, segredo de família e Teste de Fidelidade.', 'https://pt.wikipedia.org/wiki/Jo%C3%A3o_Kl%C3%A9ber'),
  ('programa-do-joao-kleber', 'porque', 'Bem na hora de acontecer alguma coisa, ele gritava “para, para, para!” e mandava esperar. O Brasil passou anos sofrendo com isso e achando ótimo.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Jo%C3%A3o_Kl%C3%A9ber'),
  ('programa-do-joao-kleber', 'hoje', 'Continua na RedeTV!, com o João Kléber Show e a volta do Teste de Fidelidade, desde 2023.', 'https://pt.wikipedia.org/wiki/Jo%C3%A3o_Kl%C3%A9ber'),
  ('programa-do-joao-kleber', 'curiosidades', '- Em 2005, a Justiça tirou o sinal da RedeTV! do ar em São Paulo por 25 horas, por causa das pegadinhas.
- Ele foi jurado do Cassino do Chacrinha.
- O Teste de Fidelidade teve versão em Portugal, apresentada por ele.
- Participou de A Fazenda 4.', 'https://pt.wikipedia.org/wiki/Jo%C3%A3o_Kl%C3%A9ber'),
  ('programa-silvio-santos', 'origem', 'Estreou em 2 de junho de 1963, na TV Paulista, e passou por Globo, Tupi e Record até chegar ao SBT, em 1981. Foi a casa do Show de Calouros, do Qual É a Música? e do Topa Tudo por Dinheiro.', 'https://pt.wikipedia.org/wiki/Programa_Silvio_Santos'),
  ('programa-silvio-santos', 'porque', 'Silvio deixava a cena correr, ria de nervoso e soltava a frase perfeita. “Não consegue, né, Moisés?” e a piada do bambu são desse palco.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Programa_Silvio_Santos'),
  ('programa-silvio-santos', 'hoje', 'Desde 2021, quem apresenta é Patrícia Abravanel, filha dele.', 'https://pt.wikipedia.org/wiki/Programa_Silvio_Santos'),
  ('programa-silvio-santos', 'curiosidades', '- Já foi reconhecido pelo Guinness como o programa mais duradouro da TV.
- Em 2011, ficou proibido de tocar “Silvio Santos vem aí” por uma briga de direitos autorais, resolvida em 2013.
- Em 2017, uma bola gigante acertou Silvio, e ele garantiu que aquilo era um tijolo.', 'https://pt.wikipedia.org/wiki/Programa_Silvio_Santos'),
  ('ratinho', 'origem', 'Carlos Massa, o Ratinho, nasceu em Águas de Lindóia (SP), em 1956. Foi vereador, deputado federal e repórter policial antes de estourar na Record, em 1997, e no SBT, no ano seguinte.', 'https://pt.wikipedia.org/wiki/Ratinho_(apresentador)'),
  ('ratinho', 'porque', 'Teste de DNA, briga de família, cassetete na mão e efeito sonoro para cada frase. O “uepa!” e o “rapaz!” foram parar em todo editor de vídeo do país.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Ratinho_(apresentador)'),
  ('ratinho', 'hoje', 'O Programa do Ratinho segue no SBT e completou 27 anos em 2025, com direito a série documental.', 'https://sbtnews.sbt.com.br/noticia/brasil/serie-documental-ratinho-sem-filtro-ganha-edicao-especial-no-sbt-reporter-desta-terca-feira-9'),
  ('ratinho', 'curiosidades', '- O apelido vem das peladas, em que ele sumia com a bola.
- Aprendeu o estilo com Alborghetti, de quem foi repórter.
- É dono da Rede Massa, no Paraná.
- Uma agência americana já o chamou de “Mouse”.', 'https://pt.wikipedia.org/wiki/Ratinho_(apresentador)'),
  ('ribamar', 'origem', 'Ribamar é atacante e jogou no Vasco até 2022. Fez um golaço contra o Botafogo em outubro de 2019 e ganhou música na hora.', 'https://netvasco.com.br/n/394614/vasco-reconhece-divida-de-r-17-milhao-com-ribamar'),
  ('ribamar', 'porque', '“Hoje tem gol do Ribamar!” é uma paródia feita pelo torcedor MC Nandinho. Quanto menos gol tinha, mais engraçada ficava, e ela apareceu até em panelaço.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.lance.com.br/fora-de-campo/gol-ribamar-torcedor-diverte-com-musica-vasco-panelaco.html'),
  ('ribamar', 'hoje', 'Rodou por outros clubes, como o Remo, e em outubro de 2026 jogava no Vietnã.', 'https://netvasco.com.br/n/394614/vasco-reconhece-divida-de-r-17-milhao-com-ribamar'),
  ('ribamar', 'curiosidades', '- No Vasco, foram oito gols em 61 jogos.
- O próprio clube lançou uma versão da música em 2020.', 'https://netvasco.com.br/n/394614/vasco-reconhece-divida-de-r-17-milhao-com-ribamar'),
  ('rita-lee', 'origem', 'Rita Lee (1947 a 2023) foi cantora, compositora e escritora, a rainha do rock brasileiro. Passou pelos Mutantes e pela Tutti Frutti e fez sucessos como Ovelha Negra, Lança Perfume e Mania de Você.', 'https://pt.wikipedia.org/wiki/Rita_Lee'),
  ('rita-lee', 'porque', 'Ela respondia entrevista com deboche fino e dizia verdades com cara de quem pede café. As frases viraram legenda de foto de várias gerações.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Rita_Lee'),
  ('rita-lee', 'hoje', 'Morreu em 8 de maio de 2023, em São Paulo, aos 75 anos. A segunda autobiografia dela saiu no mesmo mês.', 'https://pt.wikipedia.org/wiki/Rita_Lee'),
  ('rita-lee', 'curiosidades', '- Vendeu cerca de 55 milhões de discos.
- Fez a roqueira vampira Lita Ree na novela Vamp.
- O velório foi no Planetário do Ibirapuera.
- Também escreveu livro infantil.', 'https://pt.wikipedia.org/wiki/Rita_Lee'),
  ('rodrigo-apresentador', 'origem', 'Rodrigo Pereira é de Balneário Camboriú (SC). Começou aos 13 anos como cover da Xuxa, ficou famoso em 2012 como Rodrigo Xuxa e, em 2015, virou Rodrigo Apresentador, com programa no YouTube.', 'https://www.purepeople.com.br/noticia/quem-e-rodrigo-apresentador-famoso-por-memes-ex-cover-da-xuxa-faz-sucesso-com-programa-no-youtube_a393249/1'),
  ('rodrigo-apresentador', 'porque', 'No quadro Divas que Inspiram, ele descreve a convidada com uma admiração tão grande que a frase fica solene. Dá vontade de ser apresentado por ele em qualquer festa.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.purepeople.com.br/noticia/quem-e-rodrigo-apresentador-famoso-por-memes-ex-cover-da-xuxa-faz-sucesso-com-programa-no-youtube_a393249/1'),
  ('rodrigo-apresentador', 'hoje', 'Continua no YouTube e transformou o meme em trabalho, com comercial de hamburgueria e a websérie Divas Drags que Inspiram, de 2024.', 'https://www.purepeople.com.br/noticia/quem-e-rodrigo-apresentador-famoso-por-memes-ex-cover-da-xuxa-faz-sucesso-com-programa-no-youtube_a393249/1'),
  ('rodrigo-apresentador', 'curiosidades', '- A imitação da Xuxa começou como brincadeira no colégio.
- Já deu um selinho em Hebe Camargo ao vivo.
- Silvetty Montilla participou da websérie dele.', 'https://www.purepeople.com.br/noticia/quem-e-rodrigo-apresentador-famoso-por-memes-ex-cover-da-xuxa-faz-sucesso-com-programa-no-youtube_a393249/1'),
  ('rodrigo-faro', 'origem', 'Rodrigo Faro nasceu em São Paulo, em 1973. Foi do grupo Dominó, fez novela na Globo e virou apresentador na Record, em 2008.', 'https://pt.wikipedia.org/wiki/Rodrigo_Faro'),
  ('rodrigo-faro', 'porque', 'No Dança, Gatinho, ele se vestia de Beyoncé, Lady Gaga e Michael Jackson e dançava sem um pingo de vergonha. Foram mais de 350 edições.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.bemparana.com.br/cultura/rodrigo-faro-se-emociona-ao-desmontar-camarim-na-record-apos-anunciar-saida-da-emissora/'),
  ('rodrigo-faro', 'hoje', 'Saiu da Record no fim de 2024, depois de 16 anos, e foi para a Globo. Em 2026, reconheceu que errou ao falar de audiência na homenagem a Gugu, em 2019.', 'https://www.dgabc.com.br/Noticia/4366835/rodrigo-faro-relembra-polemica-de-ibope-na-morte-de-gugu-e-admite-erro'),
  ('rodrigo-faro', 'curiosidades', '- Estreou aos nove anos, num comercial de leite.
- É formado em Rádio e TV pela USP.
- Guardou as fotos das caracterizações do Dança, Gatinho para montar um painel em casa.', 'https://pt.wikipedia.org/wiki/Rodrigo_Faro'),
  ('rogerio-skylab', 'origem', 'Rogério Skylab é cantor, compositor e escritor carioca, conhecido por letras que misturam poesia, nojo e piada. A mais famosa é Matador de Passarinho, de 1999.', 'https://pt.wikipedia.org/wiki/Rog%C3%A9rio_Skylab'),
  ('rogerio-skylab', 'porque', 'Ele canta o verso mais absurdo com a cara mais séria. No talk show dele, também chamado Matador de Passarinho, o convidado às vezes era mais estranho que o apresentador.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Rog%C3%A9rio_Skylab'),
  ('rogerio-skylab', 'hoje', 'Continua lançando disco e livro.', 'https://pt.wikipedia.org/wiki/Rog%C3%A9rio_Skylab'),
  ('rogerio-skylab', 'curiosidades', '- Trabalhou 28 anos no Banco do Brasil.
- Diz que é um cadáver dentro da MPB.
- O nome artístico veio de uma música, o Samba do Skylab.
- Teve três músicas censuradas no começo dos anos 2000.', 'https://pt.wikipedia.org/wiki/Rog%C3%A9rio_Skylab'),
  ('ronaldinho-gaucho', 'origem', 'Ronaldinho Gaúcho nasceu em Porto Alegre, em 1980. Foi campeão mundial em 2002, ídolo do Barcelona e campeão da Libertadores pelo Atlético Mineiro, em 2013.', 'https://pt.wikipedia.org/wiki/Ronaldinho_Ga%C3%BAcho'),
  ('ronaldinho-gaucho', 'porque', 'O sorriso, o drible e a cantada ao vivo na repórter fizeram dele o Bruxo. Ele parece estar sempre voltando de uma festa ou indo para outra, e a internet adora.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Ronaldinho_Ga%C3%BAcho'),
  ('ronaldinho-gaucho', 'hoje', 'Aposentado desde 2018, vive de jogos festivos, eventos e publicidade.', 'https://pt.wikipedia.org/wiki/Ronaldinho_Ga%C3%BAcho'),
  ('ronaldinho-gaucho', 'curiosidades', '- Uma espécie de abelha ganhou o número 49 dele no nome científico.
- O 49 da camisa era homenagem ao ano de nascimento da mãe.
- Pelo Atlético, foram 28 gols em 88 jogos.
- O Ronaldinho do Broxada Sinistra é outro, um personagem.', 'https://pt.wikipedia.org/wiki/Ronaldinho_Ga%C3%BAcho'),
  ('sai-de-baixo', 'origem', 'Comédia da Globo gravada com plateia, como teatro, exibida aos domingos de 31 de março de 1996 a 31 de março de 2002. Uma família falida e esnobe se espreme num apartamento do Largo do Arouche.', 'https://pt.wikipedia.org/wiki/Sai_de_Baixo'),
  ('sai-de-baixo', 'porque', 'Caco Antibes tinha horror a pobre, Magda não acertava um ditado, e os atores erravam, riam e improvisavam na sua frente. O “cala a boca, Magda!” é usado até por quem nunca viu.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Sai_de_Baixo'),
  ('sai-de-baixo', 'hoje', 'Voltou com quatro episódios em 2013 e virou filme em 2019.', 'https://pt.wikipedia.org/wiki/Sai_de_Baixo'),
  ('sai-de-baixo', 'curiosidades', '- Era gravado no Teatro Procópio Ferreira, em São Paulo.
- Teve só um episódio ao vivo, em 1998.
- Cláudia Jimenez e Tom Cavalcante passaram pelo elenco.
- Miguel Falabella já disse que Caco é o papel mais marcante da carreira dele.', 'https://pt.wikipedia.org/wiki/Sai_de_Baixo'),
  ('samira-close', 'origem', 'Samira Close é drag queen, streamer e cantora de Fortaleza. Transmite jogos desde 2015 e é considerada pioneira entre as drags no mundo dos games.', 'https://knowyourmeme.com/memes/people/samira-close'),
  ('samira-close', 'porque', 'Ela comenta partida, vida amorosa e boleto no mesmo fôlego. Os fãs, que a chamam de Madrinha, dublam e remontam tudo.

Obs.: o motivo é a nossa leitura do meme.', 'https://knowyourmeme.com/memes/people/samira-close'),
  ('samira-close', 'hoje', 'Em 2023, tinha quase 1 milhão de inscritos no YouTube. Também comandou o programa Joystick da Samira.', 'https://knowyourmeme.com/memes/people/samira-close'),
  ('samira-close', 'curiosidades', '- A primeira peruca foi comprada com R$ 100 doados por um espectador.
- O clipe de Madrugada passou de 2,5 milhões de visualizações.', 'https://knowyourmeme.com/memes/people/samira-close'),
  ('show-do-tom', 'origem', 'Humorístico de Tom Cavalcante na Record, no ar de 27 de setembro de 2004 a 26 de dezembro de 2011, com Tiririca, Shaolin e Pedro Manso no elenco.', 'https://pt.wikipedia.org/wiki/Show_do_Tom'),
  ('show-do-tom', 'porque', 'Paródia de tudo que passava na TV, elenco rindo antes da piada e a plateia junto. O Infeliz, versão de O Aprendiz, é dessa época.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Show_do_Tom'),
  ('show-do-tom', 'hoje', 'Acabou em 2011 e ganhou reprises em 2020.', 'https://pt.wikipedia.org/wiki/Show_do_Tom'),
  ('show-do-tom', 'curiosidades', '- Tom Cavalcante estreou lá meses depois de deixar a Globo.
- Jarilene, a doméstica folgada, era um dos personagens mais conhecidos.
- Quando foi eleito deputado, em 2010, Tiririca fazia parte da turma.', 'https://pt.wikipedia.org/wiki/Show_do_Tom'),
  ('sikera-junior', 'origem', 'José Siqueira Barros Júnior nasceu em Palmares (PE), em 1966. Fez carreira em programas policiais do Nordeste e de Manaus e apresentou o Alerta Nacional, na RedeTV!, de 2020 a 2023.', 'https://pt.wikipedia.org/wiki/Sik%C3%AAra_J%C3%BAnior'),
  ('sikera-junior', 'porque', 'No fim de 2016, uma praga que ele rogou contra usuários de maconha viralizou. Pouco depois, voltou ao programa dentro de um caixão. Era notícia policial com plateia, música e dancinha.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Sik%C3%AAra_J%C3%BAnior'),
  ('sikera-junior', 'hoje', 'Apresenta o Alerta, em Manaus. Uma fala homofóbica em 2021 levou dezenas de patrocinadores a suspender anúncios, e a RedeTV! encerrou o contrato em 2023.', 'https://pt.wikipedia.org/wiki/Sik%C3%AAra_J%C3%BAnior'),
  ('sikera-junior', 'curiosidades', '- A praga virou música, o Reggae do Maconheiro.
- Começou no rádio aos 14 anos.', 'https://pt.wikipedia.org/wiki/Sik%C3%AAra_J%C3%BAnior'),
  ('silvio-santos', 'origem', 'Senor Abravanel (1930 a 2024) nasceu no Rio, começou como camelô e virou dono do SBT, que entrou no ar em 1981. Foi o maior animador de auditório da TV brasileira.', 'https://pt.wikipedia.org/wiki/Silvio_Santos'),
  ('silvio-santos', 'porque', '“Quem quer dinheiro?”, “ma oê!” e um aviãozinho de cédula voando. Ele caiu no tanque, beijou Gilberto Gil, brigou com criança e riu de tudo. Não existe domingo sem um trecho dele.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Silvio_Santos'),
  ('silvio-santos', 'hoje', 'Morreu em 17 de agosto de 2024, aos 93 anos. O SBT segue com as filhas dele, e os vídeos continuam entre os mais compartilhados da TV.', 'https://pt.wikipedia.org/wiki/Silvio_Santos'),
  ('silvio-santos', 'curiosidades', '- Tentou ser candidato a presidente em 1989, mas a candidatura foi cassada.
- A Casa dos Artistas, de 2001, foi o primeiro reality de confinamento do país.
- Criou o Teleton brasileiro em 1998.
- Depois do selinho de 2001, Gil usou a foto para se despedir dele.', 'https://pt.wikipedia.org/wiki/Silvio_Santos'),
  ('sonia-abrao', 'origem', 'Sonia Abrão é jornalista e apresentadora, especialista em TV e celebridades. Comanda o A Tarde É Sua, na RedeTV!, desde 2006.', 'https://www.gazetasp.com.br/entretenimento/a-tarde-e-sua-de-sonia-abrao-deixa-de-ter-duas-edicoes-e-redetv-muda-programacao-da-grade/'),
  ('sonia-abrao', 'porque', 'Ela trata briga de reality com seriedade de plantão, em horas de debate, e não esconde de que lado está. A cara de indignação já basta.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.gazetasp.com.br/entretenimento/a-tarde-e-sua-de-sonia-abrao-deixa-de-ter-duas-edicoes-e-redetv-muda-programacao-da-grade/'),
  ('sonia-abrao', 'hoje', 'Completou 20 anos de programa em 2026. Entre junho e outubro, chegou a ter duas edições por dia.', 'https://www.gazetasp.com.br/entretenimento/a-tarde-e-sua-de-sonia-abrao-deixa-de-ter-duas-edicoes-e-redetv-muda-programacao-da-grade/'),
  ('sonia-abrao', 'curiosidades', '- Antes, apresentou programas no SBT e na Record.
- Em 2025, renovou o contrato por mais quatro anos.', 'https://istoe.com.br/apos-negar-ser-substituta-de-catia-fonseca-na-band-sonia-abrao-renova-com-redetv'),
  ('susana-vieira', 'origem', 'Susana Vieira nasceu em São Paulo, em 1942, e está na Globo desde 1970. Fez Anjo Mau, A Sucessora, a Branca de Por Amor e a Maria do Carmo de Senhora do Destino.', 'https://pt.wikipedia.org/wiki/Susana_Vieira'),
  ('susana-vieira', 'porque', 'Ela não tem paciência para quem está começando e disse isso ao vivo. A Branca Letícia, com as grosserias elegantes de Por Amor, virou meme por conta própria, anos depois da novela.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Susana_Vieira'),
  ('susana-vieira', 'hoje', 'Segue atuando. Em 2023, esteve em Terra e Paixão, e também levou para o teatro o monólogo Shirley Valentine.', 'https://pt.wikipedia.org/wiki/Susana_Vieira'),
  ('susana-vieira', 'curiosidades', '- Gravou um disco em 2010, com direito a Per Amore.
- Já apresentou o Vídeo Show.
- Foi indicada três vezes ao Troféu Imprensa de melhor atriz e nunca ganhou.', 'https://pt.wikipedia.org/wiki/Susana_Vieira'),
  ('tiririca', 'origem', 'Francisco Everardo Oliveira Silva nasceu em Itapipoca (CE) e trabalha em circo desde criança. Estourou em 1996 com Florentina.', 'https://pt.wikipedia.org/wiki/Tiririca'),
  ('tiririca', 'porque', 'A música não passa muito do nome da moça, e ninguém consegue parar de cantar. Depois veio a campanha de 2010, com “pior do que tá não fica”, e o palhaço virou o deputado mais votado do país.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Tiririca'),
  ('tiririca', 'hoje', 'Foi deputado por São Paulo durante mais de uma década, com votação cada vez menor. Em 2026, tentou pelo Ceará e teve cerca de 5 mil votos.', 'https://www.agazeta.com.br/mundo/de-13-milhao-a-5-mil-votos-como-cearenses-derrubaram-tiririca-apos-14-anos-eleito-por-sp-1026'),
  ('tiririca', 'curiosidades', '- O apelido foi dado pela mãe, porque ele vivia bravo.
- Batizou a filha de Florentina, e hoje ela também é humorista.
- Fez parte do Show do Tom, na Record.', 'https://pt.wikipedia.org/wiki/Tiririca'),
  ('toguro', 'origem', 'Tiago Toguro é influenciador fitness, com canal no YouTube desde 2014. É o nome por trás da Mansão Maromba.', 'https://ncnews.com.br/2026/10/30/quem-e-toguro-influencer-memes-polemicas/'),
  ('toguro', 'porque', 'Em 2022, ele aparecia do nada no meio de uma situação e dava lição de moral começando por “em pleno 2022, ano da tecnologia, da Copa do Mundo...”. O sermão virou modelo pronto.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.tecmundo.com.br/internet/248398-pleno-2022-entenda-meme-maromba-toguro.htm'),
  ('toguro', 'hoje', 'Segue com milhões de seguidores e transformando meme em negócio, como o bordão “sabor energético”, de 2026.', 'https://ncnews.com.br/2026/10/30/quem-e-toguro-influencer-memes-polemicas/'),
  ('toguro', 'curiosidades', '- O primeiro canal se chamava Em Busca do Shape Inexplicável.
- Conta que ajudou a levar o fisiculturista Ramon Dino para São Paulo.', 'https://ncnews.com.br/2026/10/30/quem-e-toguro-influencer-memes-polemicas/'),
  ('toma-la-da-ca', 'origem', 'Comédia da Globo criada por Miguel Falabella e Maria Carmem Barbosa, exibida de 7 de agosto de 2007 a 22 de dezembro de 2009. Dois casais trocados vivem de porta aberta no condomínio Jambalaya Ocean Drive.', 'https://pt.wikipedia.org/wiki/Toma_L%C3%A1,_D%C3%A1_C%C3%A1'),
  ('toma-la-da-ca', 'porque', 'A empregada Bozena tinha uma história absurda para tudo, sempre começando por “lá em Pato Branco...”. Ladir, com o “mara!”, vem logo atrás.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Toma_L%C3%A1,_D%C3%A1_C%C3%A1'),
  ('toma-la-da-ca', 'hoje', 'Foi reprisada no Viva e na Globo, em 2020 e 2021, e continua viva nos cortes.', 'https://pt.wikipedia.org/wiki/Toma_L%C3%A1,_D%C3%A1_C%C3%A1'),
  ('toma-la-da-ca', 'curiosidades', '- Começou como especial de fim de ano, em 2005.
- Muita gente considera a série a sucessora do Sai de Baixo.
- Alessandra Maestrini, a Bozena, é de Sorocaba, bem longe de Pato Branco.
- Adriana Esteves estava no elenco, anos antes da Carminha.', 'https://pt.wikipedia.org/wiki/Toma_L%C3%A1,_D%C3%A1_C%C3%A1'),
  ('toquinho', 'origem', 'Guilherme Ribeiro dos Santos, o Tokinho, é humorista, ator, DJ e influenciador, nascido em Ibititá, no interior da Bahia. Foi para São Paulo aos 18 anos e ficou conhecido na TV, inclusive no Pânico na Band.', 'https://www.maisnovela.com.br/famosos/quem-e-tokinho-influenciador-que-passou-por-cirurgia-apos-incidente-com-vibrador.phtml'),
  ('toquinho', 'porque', 'Ele está em toda festa, dança sem vergonha nenhuma e sempre tem uma história melhor que a sua. O humor dele parte dele mesmo, no tempo dele.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.maisnovela.com.br/famosos/quem-e-tokinho-influenciador-que-passou-por-cirurgia-apos-incidente-com-vibrador.phtml'),
  ('toquinho', 'hoje', 'Tem cerca de 1 milhão de seguidores no Instagram, onde mostra a rotina, as viagens e as festas. Também fala de autoestima e do preconceito contra pessoas com nanismo.', 'https://www.metropoles.com/celebridades/quem-e-tokinho-influencer-que-levou-17-pontos-apos-acidente-com-vibrador'),
  ('toquinho', 'curiosidades', '- Vídeos dele já foram compartilhados por Katy Perry e Snoop Dogg.
- Foi dançarino de Tati Zaqui.
- Participou do filme Marte Um.
- É amigo de Anitta e Gkay.
- Em 2024, pediu publicamente que não o chamem de “anão”: ele tem nanismo e tem nome.', 'https://www.metropoles.com/celebridades/tokinho-e-chamado-de-anao-e-se-irrita-precisamos-ter-respeito'),
  ('tulla-luana', 'origem', 'Tulla Luana é uma youtuber pernambucana que se apresenta como Web Diva, com símbolo de marca registrada e tudo. Começou em 2009, reclamando de empresas e serviços.', 'https://thetvdb.com/series/340319-show/seasons/official/0'),
  ('tulla-luana', 'porque', 'Ela diz a data, o assunto e o culpado, como num documento oficial, e então explode. O desabafo sobre a propaganda enganosa da Colheita Feliz é um clássico de 2010.

Obs.: o motivo é a nossa leitura do meme.', 'https://thetvdb.com/series/340319-show/seasons/official/0'),
  ('tulla-luana', 'hoje', 'Segue nas redes, com centenas de milhares de seguidores em 2025.', 'https://www.band.com.br/entretenimento/tulla-luana-termina-casamento-de-21-anos-apos-flagrar-traicao-202608100944'),
  ('tulla-luana', 'curiosidades', '- Já reclamou de chocolate, de jogo do Orkut e de rede de atacado.
- O caso da Colheita Feliz foi publicado em novembro de 2010.', 'https://thetvdb.com/series/340319-show/seasons/official/0'),
  ('wanessa-wolf', 'origem', 'Wanessa Wolf é drag queen e streamer do Rio de Janeiro. Começou a transmitir jogos em março de 2018.', 'https://knowyourmeme.com/memes/people/wanessa-wolf'),
  ('wanessa-wolf', 'porque', 'O melhor da live não é o jogo, é ela respondendo às mensagens de quem doa. Sai conselho, grito, música da Ludmilla e um “quebra, quebra!” sem aviso.

Obs.: o motivo é a nossa leitura do meme.', 'https://knowyourmeme.com/memes/people/wanessa-wolf'),
  ('wanessa-wolf', 'hoje', 'Levou as lives para um formato de talk show. Em julho de 2023, passava de 200 mil seguidores em cada uma das principais redes.', 'https://knowyourmeme.com/memes/people/wanessa-wolf'),
  ('wanessa-wolf', 'curiosidades', '- Tem quatro memes aqui no acervo, um número e tanto para uma streamer.', 'https://knowyourmeme.com/memes/people/wanessa-wolf'),
  ('xuxa', 'origem', 'Maria da Graça Xuxa Meneghel nasceu em Santa Rosa (RS), em 1963. Estreou na TV no Clube da Criança, da Manchete, em 1983, e virou a Rainha dos Baixinhos com o Xou da Xuxa, na Globo, a partir de 1986.', 'https://pt.wikipedia.org/wiki/Xuxa'),
  ('xuxa', 'porque', 'Apresentar criança ao vivo, sem edição, rende. “Senta lá, Cláudia” é da época da Manchete, e “que show da Xuxa é esse?!” é de uma menina revoltada na fila, em 1988, redescoberta em 2024.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Xuxa'),
  ('xuxa', 'hoje', 'Voltou à Globo em 2024, com um quadro no Fantástico sobre adoção de animais, e cantou no Rock in Rio com a plateia gritando o meme.', 'https://pt.wikipedia.org/wiki/Xuxa'),
  ('xuxa', 'curiosidades', '- Teve programa na Argentina e nos Estados Unidos.
- Ganhou dois Grammys Latinos.
- O apelido foi dado por um irmão.
- A “Cláudia” do meme se chama Érica e só descobriu que era ela décadas depois.', 'https://pt.wikipedia.org/wiki/Xuxa'),
  ('ygona', 'origem', 'Ygona Moura foi uma influenciadora trans de São Paulo, conhecida pelo jeito espontâneo e pela boca-suja. Tinha mais de 200 mil seguidores.', 'https://www.correio24horas.com.br/em-alta/saiba-quem-e-ygona-moura-influencer-que-morreu-de-covid-19-nesta-quarta-0121'),
  ('ygona', 'porque', 'Ela gravava o dia a dia sem roteiro e sem filtro. A reação ao ver o Rio de Janeiro pela primeira vez, cheia de palavrão e de alegria, é a mais lembrada.

Obs.: o motivo é a nossa leitura do meme.', 'https://www.correio24horas.com.br/em-alta/saiba-quem-e-ygona-moura-influencer-que-morreu-de-covid-19-nesta-quarta-0121'),
  ('ygona', 'hoje', 'Ygona morreu em 27 de janeiro de 2021, aos 23 anos. Os vídeos continuam circulando, e os fãs lembram dela com carinho.', 'https://www.correio24horas.com.br/em-alta/saiba-quem-e-ygona-moura-influencer-que-morreu-de-covid-19-nesta-quarta-0121'),
  ('ygona', 'curiosidades', '- Falava abertamente do preconceito que sofria e da dificuldade de conseguir emprego.
- Contou com a ajuda de seguidores e com uma casa de acolhimento em São Paulo.', 'https://www.oliberal.com/cultura/celebridades/vitima-da-covid-19-influencer-ygona-sofreu-com-transfobia-e-gordofobia-1.349980'),
  ('zeca-pagodinho', 'origem', 'Jessé Gomes da Silva Filho nasceu no Rio de Janeiro, em 1959, e se criou nas rodas de samba do subúrbio. A primeira gravação foi em 1983, Camarão que Dorme a Onda Leva.', 'https://pt.wikipedia.org/wiki/Zeca_Pagodinho'),
  ('zeca-pagodinho', 'porque', 'Ele vive como todo mundo sonha: samba, amigos e cerveja gelada. Em 2013, porém, a imagem que ficou foi outra: Zeca de quadriciclo, ajudando os vizinhos de Xerém depois da enchente.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Zeca_Pagodinho'),
  ('zeca-pagodinho', 'hoje', 'Comemorou 40 anos de carreira em 2024, com show no Engenhão, e segue na estrada.', 'https://pt.wikipedia.org/wiki/Zeca_Pagodinho'),
  ('zeca-pagodinho', 'curiosidades', '- Mantém em Xerém uma escola de música para crianças e jovens, criada em 1999.
- Fez propaganda de uma cerveja em 2003 e, no ano seguinte, foi para a concorrente.
- Foi um dos primeiros sambistas a gravar o Acústico MTV.', 'https://institutozecapagodinho.org.br'),
  ('zorra-total', 'origem', 'Humorístico da Globo que estreou em 25 de março de 1999 e virou programa fixo das noites de sábado. Durou até 2015, quando passou a se chamar só Zorra.', 'https://pt.wikipedia.org/wiki/Zorra_Total'),
  ('zorra-total', 'porque', 'Cada quadro tinha um bordão, repetido toda semana até o país decorar: “tô pagando!”, da Lady Kate, e “ai, como eu tô bandida!”, da Valéria do metrô.

Obs.: o motivo é a nossa leitura do meme.', 'https://pt.wikipedia.org/wiki/Zorra_Total'),
  ('zorra-total', 'hoje', 'O nome saiu do ar em maio de 2015. Rodrigo Sant''Anna, Katiuscia Canoro e Thalita Carauta seguiram carreira no humor.', 'https://pt.wikipedia.org/wiki/Zorra_Total'),
  ('zorra-total', 'curiosidades', '- O porteiro Severino, de Paulo Silvino, foi o personagem mais lembrado numa pesquisa de 2009.
- Valéria e Janete vieram de uma peça de teatro.
- Em 2006, foi o segundo humorístico mais visto do país.', 'https://pt.wikipedia.org/wiki/Zorra_Total')
  ) AS v(id, campo, texto, fonte)
  JOIN personalidades p ON p.id = v.id
 WHERE NOT EXISTS (SELECT 1 FROM personalidade_textos t WHERE t.personalidade_id = p.id AND t.campo = v.campo AND t.status = 'aprovado');

-- Malévola é a influenciadora Malévola Alves, não a personagem do cinema
UPDATE personalidades SET tipo = 'pessoa' WHERE id = 'malevola' AND tipo = 'personagem';
-- o nome artístico é com K; o termo antigo continua valendo na busca
UPDATE personalidades SET nome = 'Tokinho', termos = ARRAY['tokinho', 'toquinho']::text[] WHERE id = 'toquinho' AND nome = 'Toquinho'
   AND NOT EXISTS (SELECT 1 FROM personalidades x WHERE lower(x.nome) = 'tokinho');
