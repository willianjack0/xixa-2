-- Primeiros tweets do nãotwitter, lidos nos links originais ou nos prints (imagens na pasta tweets/ do site).
-- Meme ou página que não existir neste banco fica só sem a ligação; tweet que já existir não é repetido.
INSERT INTO tweets (post_id, url, modo, usuario, nome, texto, data, precisao, conferido, adulto, nao_oficial, tem_imagem, so_print, foto, print, personalidade_id, memes, lugar_de, imagem, imagem_largura, imagem_altura, citado)
SELECT v.post_id, 'https://x.com/' || v.usuario || '/status/' || v.post_id, v.modo, v.usuario, v.nome, v.texto, v.data::date, v.precisao, v.post_id IS NOT NULL, v.adulto, v.nao_oficial, v.tem_imagem, v.so_print, v.foto, v.print,
       (SELECT id FROM personalidades WHERE id = v.pessoa), ARRAY(SELECT id FROM memes WHERE id = v.meme), (SELECT id FROM memes WHERE id = v.lugar_de), i.caminho, i.largura, i.altura, i.citado::jsonb
  FROM (VALUES
    ('17029418162', 'link', 'neymarjr', 'Neymar Jr', 'Acabo de completar "que famoso você parece?" e meu resultado foi: kesha! Experimente: http://bit.ly/ams3k4', '2010-06-25', 'dia', false, false, false, false, NULL::text, NULL::text, 'neymar', NULL, NULL),
    ('306140591790624768', 'link', 'xuxameneghel', 'Xuxa Meneghel', 'oi gente sou eu xu ....caraca q calor .....affff , vamos beber bastante liquido .', '2013-02-25', 'dia', false, false, false, false, NULL, NULL, 'xuxa', NULL, NULL),
    ('11547815037632512', 'link', 'Anitta', 'Anitta', 'Gennnnnnnteeee, hoje eu fui completamente inútil ao meu país, não fiz NADA o dia inteiro hahaha', '2010-12-05', 'dia', false, false, false, false, NULL, NULL, 'anitta', NULL, NULL),
    ('18886556771', 'link', 'Petkovic10', 'Petkovic Oficial', 'Animo galera tudo vai melhorar depois da copa 2014', '2010-07-19', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('232216254495219712', 'link', 'monicatrintin1', 'monica trintin', 'eu na antena parabolica', '2012-08-05', 'dia', false, false, true, false, NULL, NULL, NULL, NULL, NULL),
    ('1621527951190679552', 'link', 'lucca', 'lucca', '“ridículo homem que trabalha em necrotério e toca berimbau no horário de almoço”

eu sendo horroroso:', '2023-02-03', 'dia', false, false, true, false, NULL, NULL, NULL, NULL, NULL),
    ('82984803963650048', 'link', 'neymarjr', 'Neymar Jr', 'To chegando com os refrii rapaziada !!', '2011-06-20', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('15644791043', 'link', 'CoelhoArnaldoC', 'Arnaldo Cezar Coelho', 'Ja estou em um belo hotel , comendo um japones para depois dormir , estou miodo da viagem', '2010-06-07', 'dia', false, false, false, false, 'tweets/foto-coelhoarnaldoc.webp', NULL, NULL, NULL, NULL),
    ('486284339106562048', 'link', 'andrizek', 'André Rizek', 'Coragem, Felipão! O meio-campo da Alemanha não marca muito. Escala o Willian. Deixa os 3 volantes para depois. Joga sem medo. Como Brasil...', '2014-07-07', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('22626407960027136', 'link', 'Botafogo', 'Botafogo F.R.', 'Somália não compareceu ao treino por ter sido vítima de um sequestro-relâmpago. O jogador está bem e presta queixa na delegacia.', '2011-01-05', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('2333152539', 'link', 'Gremio', 'Grêmio FBPA', 'Site americano afirma que Michael Jackson morreu http://bit.ly/EeRHF', '2009-06-25', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('10654613886', 'link', 'LucianaGimenez', 'Luciana Gimenez', 'Estou exausta! Vou falar que nao da para explicar a falta de energia que eu estou sentindo!!', '2010-03-18', 'dia', false, false, false, false, NULL, NULL, 'luciana-gimenez', NULL, NULL),
    ('387752398850371584', 'link', 'AriadnaArantes', 'Ariadna Arantes', 'Gente, que história é essa que morri? Tava lavando o cabelo....', '2013-10-08', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('908396468821774336', 'link', 'ladygaga', 'Lady Gaga', 'Brazil, I''m devastated that I''m not well enough 2 come to Rock In Rio. I would do anything 4 u but I have to take care of my body right now.', '2017-09-14', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('311816901137412096', 'link', 'ValescaOficial', 'Valesca Popozuda💋', 'Gente mas e o Vaticano soltando essa fumaça preta todaaaa! olha a Poluição meu povo hahaha Vamos escolher logo esse Papa, e parar de poluir.', '2013-03-13', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('150680853616406529', 'link', 'LucianoHuck', 'Luciano Huck', 'Daqui a pouco posto uma foto do meu peru!!!!!!', '2011-12-24', 'dia', false, false, false, false, 'tweets/foto-lucianohuck.webp', NULL, NULL, 'luciano-hulk-mostrando-o-peru', 'luciano-hulk-mostrando-o-peru'),
    ('173964704476180481', 'link', 'LucianaGimenez', 'Luciana Gimenez', 'dou block torque nao posso dar um soco', '2012-02-26', 'dia', false, false, false, false, NULL, NULL, 'luciana-gimenez', NULL, NULL),
    ('29330087280', 'link', 'RobertaMiranda1', 'Roberta Miranda', 'GENTE..É VERDADE QUE NA LINGUAGEM DA INTERNETE QDO A GENTE ESCREVE EM MAISCULO É PORQUE TA BRAVA?..EU SÓ ESCREVO EM MAISCULA.POQUE SOU MIOPE', '2010-10-31', 'dia', false, false, false, false, 'tweets/foto-robertamiranda1.webp', NULL, NULL, NULL, NULL),
    ('184469113043828736', 'link', 'eususanavieira', 'Susana Vieira', 'O Jonas tem 22 cm de .... E não chega a 2 milímetros de cérebro !!! Puxado Brasil!!!', '2012-03-26', 'dia', false, false, false, false, NULL, NULL, 'susana-vieira', NULL, NULL),
    ('212725130500116480', 'link', 'eususanavieira', 'Susana Vieira', 'Eu nao fiz twitter para falar com artista. Quando quero falar com eles, eu pego o telefone e ligo. Fiz o twitter para falar com vocês!', '2012-06-12', 'dia', false, false, false, false, NULL, NULL, 'susana-vieira', NULL, NULL),
    ('19370237272', 'link', 'neymarjr', 'Neymar Jr', 'Deus é TOP', '2010-07-23', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('265583574126845954', 'link', 'RealTonyRamos', 'Tony Ramos', 'Minha mulher Lidiane perdeu o controle da caminhonete na nossa fazenda e atropelou 15 galinhas. Fizemos um velório para todas.', '2012-11-05', 'dia', false, true, false, false, NULL, NULL, NULL, NULL, NULL),
    ('88425926626521088', 'link', 'realwbonner', 'William Bonner', 'Tuitando escondido com o computador do meu filho.', '2011-07-05', 'dia', false, false, false, false, 'tweets/foto-realwbonner.webp', NULL, NULL, NULL, NULL),
    ('19717549674', 'link', 'eikebatista', 'Eike Batista', 'Boa noite para todos amigos! Voces estao com a vida ganha,eu tenho que ralar amanha! Obrigado', '2010-07-28', 'dia', false, false, false, false, 'tweets/foto-eikebatista.webp', NULL, NULL, NULL, NULL),
    ('582413077754195968', 'link', 'MichelTemer', 'Michel Temer', '“O impeachment é impensável, geraria uma crise institucional. Não tem base jurídica e nem política"', '2015-03-30', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('168519087658512384', 'link', 'RobertaMiranda1', 'Roberta Miranda', 'FIQUEI MEIO ATORDOADA COM A NOTICIA..OLHO PRO TECLADO D MEU PC...E NÃO SEI MAIS O Q DIZER...SÓ SENTIR...', '2012-02-12', 'dia', false, false, false, false, 'tweets/foto-robertamiranda1.webp', NULL, NULL, NULL, NULL),
    ('65094688671137792', 'link', 'Latinooficial', 'LATINO', 'Sou grato por Deus ter me dado 1 S2 de OURO! Se eu tivesse estudado tanto, talvez ñ seria qm eu sou hj. Qm sabe 1 professor de português.', '2011-05-02', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('105462641887162369', 'link', 'neymarjr', 'Neymar Jr', 'Cansado.com.br/mortocomfarofa', '2011-08-21', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('1829140909172379697', 'link', 'narcisa', 'NARCISA', 'Quanto custa o twitter?', '2024-08-29', 'dia', false, false, false, false, NULL, NULL, 'narcisa', NULL, NULL),
    ('1146243090346336256', 'link', 'realwbonner', 'William Bonner', 'É aquilo que eu sempre digo. 

Boa noite.', '2019-07-02', 'dia', false, false, false, false, 'tweets/foto-realwbonner.webp', NULL, NULL, NULL, NULL),
    ('151146154988539904', 'link', 'ivetesangalo', 'Ivete Sangalo', 'O peru tava grande, suculento e saboroso. Ai , Natal tem que ter peru grande!!', '2011-12-26', 'dia', false, false, false, false, NULL, NULL, 'ivete-sangalo', NULL, NULL),
    ('226163419802386432', 'link', 'Marquitodosbt', 'Marquito', 'VAI DORMIR MEU . CADE SEU PAI', '2012-07-20', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('811642539002527744', 'link', 'PVC', 'PVC', 'a   Compartilhar  Mais Especial de Natal Tresloucsdos', '2016-12-21', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('148623097241681920', 'link', 'LucianaGimenez', 'Luciana Gimenez', 'estou cansada, vou dormir! muito frio aqui>
Natal chegando... gostaria que as pessoas boas fossem cada vez mais unidas contra o mal...', '2011-12-19', 'dia', false, false, false, false, NULL, NULL, 'luciana-gimenez', NULL, NULL),
    ('892740627980529665', 'link', 'otempo', 'O TEMPO', 'Cazares classifica filme sobre a vida de Jesus como ''pika''
 otempo.com.br/superfc/cazare…', '2017-08-02', 'dia', false, false, true, false, NULL, NULL, NULL, NULL, NULL),
    ('811294094496595969', 'link', 'VascodaGama', 'Vasco da Gama', 'Presidente Eurico Miranda: "A torcida vascaína receberá um presente antes do Natal".', '2016-12-20', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('1829394077801972075', 'link', 'Raquelbritooofc', 'Raquel Brito', 'Quem tem ansiedade é foda demais❤️❤️❤️', '2024-08-30', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('661664632', 'link', 'g1', 'g1', 'Lula pede', '2008-01-31', 'dia', false, false, false, false, 'tweets/foto-g1.webp', NULL, NULL, NULL, NULL),
    ('1158039168', 'link', 'g1', 'g1', 'Mãe de quadrigêmeos chama almoço de', '2009-01-29', 'dia', false, false, false, false, 'tweets/foto-g1.webp', NULL, NULL, NULL, NULL),
    ('768903771', 'link', 'g1', 'g1', 'Japonesa dos seios', '2008-03-09', 'dia', false, false, false, false, 'tweets/foto-g1.webp', NULL, NULL, NULL, NULL),
    ('1030591080', 'link', 'g1', 'g1', 'Homem que usava as próprias nádegas como', '2008-11-30', 'dia', false, false, false, false, 'tweets/foto-g1.webp', NULL, NULL, NULL, NULL),
    ('1061621669', 'link', 'g1', 'g1', 'Casal de pingüins gays é', '2008-12-16', 'dia', false, false, false, false, 'tweets/foto-g1.webp', NULL, NULL, NULL, NULL),
    ('810872979', 'link', 'g1', 'g1', 'Sutiã', '2008-05-14', 'dia', false, false, false, false, 'tweets/foto-g1.webp', NULL, NULL, NULL, NULL),
    ('901564653', 'link', 'g1', 'g1', 'Obama dá', '2008-08-28', 'dia', false, false, false, false, 'tweets/foto-g1.webp', NULL, NULL, NULL, NULL),
    ('1182574223', 'link', 'g1', 'g1', 'Pererecas ajudam a achar', '2009-02-06', 'dia', false, false, false, false, 'tweets/foto-g1.webp', NULL, NULL, NULL, NULL),
    ('462333712', 'link', 'g1', 'g1', 'Mulheres dão menos', '2007-12-02', 'dia', false, false, false, false, 'tweets/foto-g1.webp', NULL, NULL, NULL, NULL),
    ('109253263936851969', 'link', 'EdMotta', 'Ed Motta', '@AnderssonVieira Mas eu respeito muito a rapaziada do Pagode. Eu não respeito indie barbudinho de camisa xadrez rsrs. Abração!', '2011-09-01', 'dia', false, false, false, false, NULL, NULL, 'ed-motta', NULL, NULL),
    ('17095525379', 'link', 'neymarjr', 'Neymar Jr', 'Só tuitada Violenta !', '2010-06-26', 'dia', false, false, false, false, NULL, NULL, 'neymar', 'tweets-do-neymar-never-gonna-give-you-up', NULL),
    ('21369080449', 'link', 'RomarioOnze', 'Romário', 'E esse frio, bom pra fazer a...................!!!!!!!!!!!!!', '2010-08-17', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('464166347887640576', 'link', 'neymarjr', 'Neymar Jr', '@birigdjow agora só falta virar #CraqueDaClaro e ganhar o carro. Cadastre-se e concorra claro.tl/1nizmxj', '2014-05-07', 'dia', false, false, true, false, NULL, NULL, 'neymar', NULL, NULL),
    ('1574251508987793408', 'link', 'FloraMatos', 'FLOWRA FM (4) NAS RUAS Flora Matos', 'Jesus tbm foi tirado de louco. Lembra?', '2022-09-26', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('1246316440283742209', 'link', 'RobertaMiranda1', 'Roberta Miranda', 'Quem achar ele lindo bate uma!!!!👏👏👏👏👏🏃‍♀️🏃‍♀️🏃‍♀️🏃‍♀️🏃‍♀️', '2020-04-04', 'dia', false, false, true, false, 'tweets/foto-robertamiranda1.webp', NULL, NULL, NULL, NULL),
    ('10036541359', 'link', 'narcisa', 'NARCISA', 'ouvindo claudinho e buceta e fazendo as coreografias', '2010-03-05', 'dia', false, false, false, false, NULL, NULL, 'narcisa', NULL, NULL),
    ('1012052267367845888', 'link', 'LucianaGimenez', 'Luciana Gimenez', 'Boraaaaaa dia de enfiar ou tomar', '2018-06-27', 'dia', false, false, false, false, NULL, NULL, 'luciana-gimenez', NULL, NULL),
    ('2066910356681711893', 'link', 'mauriciojornal_', 'Maurício Mendes', 'URGENTE:

Ancelotti disse a Endrick que ele será TITULAR contra o Haiti.

Com isso, o trio de ataque do Brasil deve ser formado por Vini Jr, Raphinha e Ancelotti.', '2026-06-16', 'dia', false, false, true, false, NULL, NULL, NULL, NULL, NULL),
    ('377235215258624000', 'link', 'MeuPaiNoGoogle', '~ Pesquisas Google ~', 'dormir sem camisa faz mau', '2013-09-09', 'dia', false, false, false, false, 'tweets/foto-meupainogoogle.webp', NULL, NULL, NULL, NULL),
    ('372811307453792256', 'link', 'MeuPaiNoGoogle', '~ Pesquisas Google ~', 'Como cancelar multa de carro por fora', '2013-08-28', 'dia', false, false, false, false, 'tweets/foto-meupainogoogle.webp', NULL, NULL, NULL, NULL),
    ('363415849408790528', 'link', 'MeuPaiNoGoogle', '~ Pesquisas Google ~', 'roupa legal para homem caminhar no calçadao', '2013-08-02', 'dia', false, false, false, false, 'tweets/foto-meupainogoogle.webp', NULL, NULL, NULL, NULL),
    ('276818818532257793', 'link', 'MeuPaiNoGoogle', '~ Pesquisas Google ~', 'quero foto do oscar nimayer fumando maconha', '2012-12-06', 'dia', false, false, false, false, 'tweets/foto-meupainogoogle.webp', NULL, NULL, NULL, NULL),
    ('268430854764765184', 'link', 'MeuPaiNoGoogle', '~ Pesquisas Google ~', 'teleton e verdade ou pilantragem', '2012-11-13', 'dia', false, false, false, false, 'tweets/foto-meupainogoogle.webp', NULL, NULL, NULL, NULL),
    ('250266981054439424', 'link', 'MeuPaiNoGoogle', '~ Pesquisas Google ~', 'quero reclamar', '2012-09-24', 'dia', false, false, false, false, 'tweets/foto-meupainogoogle.webp', NULL, NULL, NULL, NULL),
    ('1510793215707734019', 'link', 'quasemiss', 'Catharina', 'Eu: preciso comer coisas geladas por x dias

Meu pai:', '2022-04-03', 'dia', false, false, true, false, 'tweets/foto-quasemiss.webp', NULL, NULL, NULL, NULL),
    ('238688229023428608', 'link', 'xuxameneghel', 'Xuxa Meneghel', 'Quando eu acordei hj e me olhei no espelho, eu disse: ''Oi, muito prazer!''', '2012-08-23', 'dia', false, false, false, false, NULL, NULL, 'xuxa', NULL, NULL),
    ('162661300491665408', 'link', 'LucianaGimenez', 'Luciana Gimenez', 'olha so o twitter e meu falo o que bem quiser', '2012-01-26', 'dia', false, false, false, false, NULL, NULL, 'luciana-gimenez', NULL, NULL),
    ('24328262442', 'link', 'neymarjr', 'Neymar Jr', 'Chateado, estou cansado de tudo !', '2010-09-12', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('47832206390996992', 'link', 'neymarjr', 'Neymar Jr', 'o ousado chegouu !!! kkkk', '2011-03-15', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('107194629358747649', 'link', 'neymarjr', 'Neymar Jr', 'Se der certo "beleza" se nao der "paciência"', '2011-08-26', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('112595671554600961', 'link', 'neymarjr', 'Neymar Jr', 'Quero mandar um BEIJO pro meu PAI, pra minha MÃE e pra voce XUXA !!!', '2011-09-10', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('28342467409477632', 'link', 'neymarjr', 'Neymar Jr', 'Aqui na LanHouse (corredor do hotel) ... sozinho =( ... escutando Sorriso Maroto ...', '2011-01-21', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('31433182322630656', 'link', 'neymarjr', 'Neymar Jr', 'Abandonado, é assim que eu me sinto.... #carente rsrs', '2011-01-29', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('97874362706825216', 'link', 'neymarjr', 'Neymar Jr', 'Assistindo #Filme e passando #Frio.. nessas horas uma "namorada" faz falta =/', '2011-08-01', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('489143321936556032', 'link', 'neymarjr', 'Neymar Jr', 'Tô poliglota hoje... kkkkkkk', '2014-07-15', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('17029449977', 'link', 'neymarjr', 'Neymar Jr', 'esse resultado é tudo mentiraa kkkkk', '2010-06-25', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    (NULL, 'print', 'LitaRee_real', 'Rita Lee', 'E eu lá sou mulher d fazer back up? Perdi tudo, foda-se eu.', '2013-07-12', 'dia', false, false, false, false, 'tweets/foto-litaree-real.webp', NULL, 'rita-lee', NULL, NULL),
    (NULL, 'print', 'LitaRee_real', 'Rita Lee', 'Vou dar unfollow em mim, tô mto chata, só falo besteira e cansei d ver minha cara no espelho...', '2010-09-24', 'dia', false, false, false, false, 'tweets/foto-litaree-real.webp', NULL, 'rita-lee', NULL, NULL),
    (NULL, 'print', 'LitaRee_real', 'Rita Lee', 'Eu ñ SOU louca! ESTOU emocionalmente desequilibrada. Viver é perigoso', '2011-05-17', 'dia', false, false, false, false, 'tweets/foto-litaree-real.webp', NULL, 'rita-lee', NULL, NULL),
    ('29041140511', 'link', 'ahickmann', 'Ana Hickmann', 'Ainda bem que tem um jatinho me esperando. Senão, seria impossível!', '2010-10-29', 'dia', false, false, false, false, 'tweets/foto-ahickmann.webp', NULL, NULL, NULL, NULL),
    ('1103270588850806787', 'link', 'jairbolsonaro', 'Jair M. Bolsonaro', 'O que é golden shower?', '2019-03-06', 'dia', false, false, false, false, NULL, NULL, 'jair-bolsonaro', NULL, NULL),
    ('671028260118089729', 'link', 'nicesthing', 'ana', '“será que eu sou a única pessoa que…” sim só tu just you pioneira inovadora vanguardista 7 bilhão de pessoa no mundo mas VC', '2015-11-29', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    (NULL, 'print', 'lucy_flows', 'same energy', 'Chaves tinha atraso de aluguel, criança em situação de barril, fome, escola, pai agredindo filha, mãe solo, bruxa - sempre acho surreal a ideia disso ser programa infantil e que aparentemente não nos traumatizou', '2020-08-01', 'dia', false, false, false, false, 'tweets/foto-lucy_flows.webp', 'tweets/print-situacao-de-barril.webp', NULL, NULL, NULL),
    ('1418804158212284416', 'link', 'MaurilioBOS', 'maumau', 'Aconteceu com Chico Buarque. O cavalo dele só falava inglês.', '2021-07-24', 'dia', false, false, false, false, 'tweets/foto-mauriliobos.webp', NULL, NULL, NULL, NULL),
    ('88395614450229248', 'link', 'neymarjr', 'Neymar Jr', 'Quando começar a novela Me avisem rsrs obrigado, bjo', '2011-07-05', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('39900821344878593', 'link', 'neymarjr', 'Neymar Jr', 'Neste momento experimentando um Mc chicken primeira vez que eu como esse lanche !!', '2011-02-22', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('20967187573', 'link', 'neymarjr', 'Neymar Jr', 'Acabei de comer pao,ovo, bacon e pao de queijo com suco de laranja eeee coisa boa hein !', '2010-08-12', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('19094917564', 'link', 'neymarjr', 'Neymar Jr', 'minha mãe me disse que quando eu era pequeno, só durmia ouvindo RAÇA NEGRA ...', '2010-07-21', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('119885210056785920', 'link', 'neymarjr', 'Neymar Jr', 'Obrigado trânsito #boladao', '2011-09-30', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('80272374666235904', 'link', 'neymarjr', 'Neymar Jr', '"As vezes você tem que saber a hora de ir embora"', '2011-06-13', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('799662506226712576', 'link', 'neymarjr', 'Neymar Jr', 'Tô pensando em voltar a tuitar igual à época de 2008/2009 ... hahahaha', '2016-11-18', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('17620143676', 'link', 'neymarjr', 'Neymar Jr', 'Muita melação !! Gosto de mais AÇÃO', '2010-07-03', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('1356341557130092544', 'link', 'neymarjr', 'Neymar Jr', 'Só eu queria a jojo todynho no bbb?', '2021-02-01', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('14647488408', 'link', 'Anitta', 'Anitta', 'essa greve de ônibus me ferrou hoje ¬¬ que raiva', '2010-05-24', 'dia', false, false, false, false, NULL, NULL, 'anitta', NULL, NULL),
    ('47126730418298881', 'link', 'Anitta', 'Anitta', 'uhuuuuuuuuuuuuuulll... vai que é tua lixo humano', '2011-03-13', 'dia', false, false, false, false, NULL, NULL, 'anitta', NULL, NULL),
    ('871570330514534401', 'link', 'Anitta', 'Anitta', 'Meu dia dos namorados será complicado. Eu e meu namorado somos muito diferentes. Por exemplo... eu existo e ele não...', '2017-06-05', 'dia', false, false, false, false, NULL, NULL, 'anitta', NULL, NULL),
    ('822270247495434241', 'link', 'Anitta', 'Anitta', 'Shit.. peguei ranço', '2017-01-20', 'dia', false, false, false, false, NULL, NULL, 'anitta', NULL, NULL),
    ('75135227713945600', 'link', 'ahickmann', 'Ana Hickmann', 'Tomando café em New York e vou jantar em São Paulo.', '2011-05-30', 'dia', false, false, false, false, 'tweets/foto-ahickmann.webp', NULL, NULL, NULL, NULL),
    ('33998764746219520', 'link', 'ahickmann', 'Ana Hickmann', 'Eu não estou acreditando! O mala do Alê acaba de aparecer com um saco de carne de cordeiro para o churrasco e diz que NÃO sabe preparar.', '2011-02-05', 'dia', false, false, false, false, 'tweets/foto-ahickmann.webp', NULL, NULL, NULL, NULL),
    ('6111789748', 'link', 'ahickmann', 'Ana Hickmann', 'Gente comecei a fazer o tratamento de pele da Madonna! É incrível! A pele fica linda, um pêssego!', '2009-11-27', 'dia', false, false, false, false, 'tweets/foto-ahickmann.webp', NULL, NULL, NULL, NULL),
    ('14759653422', 'link', 'ahickmann', 'Ana Hickmann', 'Meu marido Alê acordou as 5:30am, já foi malhar, voltou e há 1 hora só fala de Euro e de Dollar. Chato,chato! Quero falar de Gucci, Prada...', '2010-05-26', 'dia', false, false, false, false, 'tweets/foto-ahickmann.webp', NULL, NULL, NULL, NULL),
    ('25892001366', 'link', 'ahickmann', 'Ana Hickmann', 'Ganhei um carro blindado do meu marido que custa 500 mil reais. É a QUINTA vez que ele volta para a oficina com um problema sério.', '2010-09-29', 'dia', false, false, false, false, 'tweets/foto-ahickmann.webp', NULL, NULL, NULL, NULL),
    ('17577853774', 'link', 'LucianaGimenez', 'Luciana Gimenez', 'Enfia que cabe mais....', '2010-07-02', 'dia', false, false, false, false, NULL, NULL, 'luciana-gimenez', NULL, NULL),
    ('294937486419980288', 'link', 'LucianaGimenez', 'Luciana Gimenez', 'Chocada roubos em ny', '2013-01-25', 'dia', false, false, false, false, NULL, NULL, 'luciana-gimenez', NULL, NULL),
    ('292005597426102272', 'link', 'LucianaGimenez', 'Luciana Gimenez', 'I am not sending u to aquele lugar pois tenho kids em casa', '2013-01-17', 'dia', false, false, false, false, NULL, NULL, 'luciana-gimenez', NULL, NULL),
    ('1012055966127443968', 'link', 'LucianaGimenez', 'Luciana Gimenez', 'Alguem reparou como o árbitro corre? Parece uma garça 🤣🤣🤣', '2018-06-27', 'dia', false, false, false, false, NULL, NULL, 'luciana-gimenez', NULL, NULL),
    ('1012058650037407744', 'link', 'LucianaGimenez', 'Luciana Gimenez', 'Serio acaba q quero ver o mickey 🙀😂', '2018-06-27', 'dia', false, false, false, false, NULL, NULL, 'luciana-gimenez', NULL, NULL),
    ('1016764150708568067', 'link', 'LucianaGimenez', 'Luciana Gimenez', 'O galvao o azarado e voce... q deu azar p o Brasil!', '2018-07-10', 'dia', false, false, false, false, NULL, NULL, 'luciana-gimenez', NULL, NULL),
    ('1074067294119178241', 'link', 'pefabiodemelo', 'padrefabiodemelo', 'Só agora eu entendo porque a criança chora quando está com sono.', '2018-12-15', 'dia', false, false, false, false, 'tweets/foto-pefabiodemelo.webp', NULL, NULL, NULL, NULL),
    ('971571677317554176', 'link', 'pefabiodemelo', 'padrefabiodemelo', 'A pessoa não janta porque está de dieta e quando chega a fome devastadora da madrugada ela se atraca num pacote de bolacha com margarina e café com leite.', '2018-03-07', 'dia', false, false, false, false, 'tweets/foto-pefabiodemelo.webp', NULL, NULL, NULL, NULL),
    ('1121566486680821761', 'link', 'pefabiodemelo', 'padrefabiodemelo', 'Mais cansado do que palhaço de festa infantil após tentar animar 97 crianças das quais 42 eram agressivas.', '2019-04-25', 'dia', false, false, false, false, 'tweets/foto-pefabiodemelo.webp', NULL, NULL, NULL, NULL),
    ('1156727823815651328', 'link', 'pefabiodemelo', 'padrefabiodemelo', 'Quando a gente abre a carteira e percebe que está na xepa.', '2019-07-31', 'dia', false, false, true, false, 'tweets/foto-pefabiodemelo.webp', NULL, NULL, NULL, NULL),
    (NULL, 'print', 'LitaRee_real', 'Rita Lee', 'Vc nem imagina a imensidão do qto estou pouco me fudendo p o q dizem. A vida é curta, e eu grossa.', '2011-10-08', 'dia', false, false, false, false, 'tweets/foto-litaree-real.webp', NULL, 'rita-lee', NULL, NULL),
    (NULL, 'print', 'LitaRee_real', 'Rita Lee', 'Já disse e repito: ñ me levem a sério, sou falsa, manipuladora, mentirosa e filha da puta. Escrevo o q vem na cabeça, só futilidades', '2011-08-01', 'dia', false, false, false, false, 'tweets/foto-litaree-real.webp', NULL, 'rita-lee', NULL, NULL),
    (NULL, 'print', 'LitaRee_real', 'Rita Lee', 'A dor mostra quem a gente realmente é. Eu sou uma viadona.', '2013-06-02', 'dia', false, false, false, false, 'tweets/foto-litaree-real.webp', NULL, 'rita-lee', NULL, NULL),
    (NULL, 'print', 'LitaRee_real', 'Rita Lee', 'Gosto de mim mas não é mto confortável ser eu.', '2013-01-19', 'dia', false, false, false, false, 'tweets/foto-litaree-real.webp', NULL, 'rita-lee', NULL, NULL),
    (NULL, 'print', 'LitaRee_real', 'Rita Lee', 'Eu não estou drogada, eu sou a droga', '2012-12-12', 'dia', false, false, false, false, 'tweets/foto-litaree-real.webp', NULL, 'rita-lee', NULL, NULL),
    (NULL, 'print', 'LitaRee_real', 'Rita Lee', 'Típica segunda feira, cinza e gelada. Eu ia escrever bom dia mas estaria mentindo.', '2013-05-06', 'dia', false, false, false, false, 'tweets/foto-litaree-real.webp', NULL, 'rita-lee', NULL, NULL),
    ('355422251555885056', 'link', 'nicolebahls', 'Nicole Bahls', 'Hoje a maquiagem tenta esconder a dor da alma ...', '2013-07-11', 'dia', false, false, false, false, 'tweets/foto-nicolebahls.webp', NULL, NULL, NULL, NULL),
    ('379295450643177472', 'link', 'TatiQBOficial', 'Tati Quebra Barraco', 'Quem ta comendo nao ta reclamando!', '2013-09-15', 'dia', false, false, true, false, 'tweets/foto-tatiqboficial.webp', NULL, NULL, NULL, NULL),
    ('402948152502013952', 'link', 'realwbonner', 'William Bonner', 'Boy magia?', '2013-11-19', 'dia', false, false, false, false, 'tweets/foto-realwbonner.webp', NULL, NULL, NULL, NULL),
    ('1942393250', 'link', 'LucianoHuck', 'Luciano Huck', 'Aqui é o Luciano Huck, o verdadeiro, e estou puto que tem um mané fingindo que sou eu e seguindo um monte de gente.', '2009-05-27', 'dia', false, false, false, false, 'tweets/foto-lucianohuck.webp', NULL, NULL, NULL, NULL),
    ('3589627617214464', 'link', 'WesleySafadao', 'Wesley Safadão', 'Jantando no favorito grill em terezina.', '2010-11-13', 'dia', false, false, false, false, 'tweets/foto-wesleysafadao.webp', NULL, NULL, NULL, NULL),
    ('2361761069', 'link', 'SandyLeah', 'Sandy Leah', '...Enfim me rendi a uma das ferramentas da era digital! Justo eu, que sou tããão analógica... Ai, vamos ver no que vai dar!...', '2009-06-27', 'dia', false, false, false, false, 'tweets/foto-sandyleah.webp', NULL, NULL, NULL, NULL),
    ('423180410391379968', 'link', 'Tatawerneck', 'Tata werneck', 'Senhor, Pq me deixastes sairtes da academiasvos?', '2014-01-14', 'dia', false, false, false, false, 'tweets/foto-tatawerneck.webp', NULL, NULL, NULL, NULL),
    ('12010683944', 'link', 'dilmabr', 'Dilma Rousseff', 'Bom dia, boa tarde, boa noite p/ quem me lê em qquer lugar do mundo. Começo hoje minha aventura no twitter. Quero aprender c/ vcs.', '2010-04-11', 'dia', false, false, false, false, NULL, NULL, 'dilma', NULL, NULL),
    ('712735642703278080', 'link', 'AecioNeves', 'Aécio Neves', 'É inaceitável o que está acontecendo.', '2016-03-23', 'dia', false, false, false, false, 'tweets/foto-aecioneves.webp', NULL, NULL, NULL, NULL),
    ('873634713965121536', 'link', 'EduardoHanzo', 'hanzo', 'tô esperando pão de queijo aqui na padaria então deixa eu contar o conflito que já ultrapassa 50 anos entre minha vó e a vizinha dela, a Boi', '2017-06-10', 'dia', false, false, false, false, 'tweets/foto-eduardohanzo.webp', NULL, NULL, NULL, NULL),
    (NULL, 'print', 'AbrahamWeint', 'Abraham Weintraub', 'Caro @BolsonaroSP, agradeço seu apoio. Mais imprecionante: Não havia a área de pesquisa em Segurança Pública. Agora, pesquisadores em mestrados, doutorados e pós doutorados poderão receber bolsas para pesquisar temas, como o mencionado por ti, que gerem redução da criminalidade.', '2020-01-08', 'dia', false, false, false, false, 'tweets/foto-abrahamweint.webp', NULL, NULL, NULL, NULL),
    ('1851023004496789695', 'link', 'vinijr', 'Vini Jr.', 'Eu farei 10x se for preciso. Eles não estão preparados.', '2024-10-28', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('10586334897', 'link', 'Dolly_Guarana', 'Dolly_Guarana', 'Dolly é BRASIL na Copa do Mundo. 100% Brasil. Acompanhem os jogos tomando Dolly.', '2010-03-16', 'dia', false, false, false, false, 'tweets/foto-dolly_guarana.webp', NULL, NULL, NULL, NULL),
    ('21802612206', 'link', 'neymarjr', 'Neymar Jr', 'Triste e Carente de Carinho..Sinto aqui no peito um Vazio em Mim .....', '2010-08-22', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('1700358930705039572', 'link', 'andrehernan', 'André Hernan', 'Posso falar uma parada? Ancelloti, cumpra seu contrato! A seleção já tem treinador! Obrigado! 🤙🏻', '2023-09-09', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('41710844999892992', 'link', 'CoelhoArnaldoC', 'Arnaldo Cezar Coelho', 'Peru molhado', '2011-02-27', 'dia', false, false, false, false, 'tweets/foto-coelhoarnaldoc.webp', NULL, NULL, NULL, NULL),
    ('35141394670694400', 'link', 'neymarjr', 'Neymar Jr', 'Ai galera tomem cuidado que tem um "orkut do bob sponja" se passando por mim ... Eu não tenho orkut !', '2011-02-08', 'dia', false, false, false, false, NULL, NULL, 'neymar', NULL, NULL),
    ('22040168026341376', 'link', 'gabigol', 'Gabriel B.', 'MSN - gabigol_matador@hotmail.com', '2011-01-03', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('107883312453922817', 'link', 'Cuzudo', 'Phelippe garcia', 'Como faço p mudar esse nome d cuzudo?', '2011-08-28', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('85773681237827585', 'link', 'ahickmann', 'Ana Hickmann', 'Que piada sem graça! "O único que morreu e ressuscitou no mesmo dia em poucas horas: Amin Khader" http://twitpic.com/5i85uu', '2011-06-28', 'dia', false, false, false, false, 'tweets/foto-ahickmann.webp', NULL, NULL, NULL, NULL),
    ('1012045480350666753', 'link', 'LucianaGimenez', 'Luciana Gimenez', 'Enfia q CABE MUITOOO MAIS 🦄🦄🦄', '2018-06-27', 'dia', false, false, false, false, NULL, NULL, 'luciana-gimenez', NULL, NULL),
    ('10576299970', 'link', 'Dolly_Guarana', 'Dolly_Guarana', 'pessoal, muito obrigada pelos elogios. aos que estão criticando, vocês ainda vão provar o nosso sabor.', '2010-03-16', 'dia', false, false, false, false, 'tweets/foto-dolly_guarana.webp', NULL, NULL, NULL, NULL),
    ('25131008761', 'link', 'jornalhoje', 'Jornal Hoje', 'Vc deixaria o corte do seu cabelo nesse estilo: andrógeno? riso. Evaristo.', '2010-09-21', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('19556682218', 'link', 'zcloficial', 'ZezéDiCamargoeLuciano', 'O Cú do Morto 

Numa faculdade de medicina o professor diz:
Os médicos têm que aprender duas coisas importantes:', '2010-07-26', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('494954090666147840', 'link', 'frioanal', 'frio anal', 'frio anal', '2014-07-31', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('55295536663756800', 'link', '10neto', 'Craque Neto', 'Acabei de saber que o Ronaldo esta trazendo o Seedorf para o Corinthians.', '2011-04-05', 'dia', false, false, false, false, NULL, NULL, 'craque-neto', NULL, NULL),
    ('162383064645902336', 'link', 'fbbreal', 'Fatima Bernardes', 'Que delícia ter filhos e amigos adolescentes.', '2012-01-26', 'dia', false, false, true, false, NULL, NULL, NULL, NULL, NULL),
    ('1342622242329526277', 'link', 'BezerroZs', 'Bezerro Profissional 1️⃣4️⃣K', 'O ativo babaca chamou vários passivos e o 1o que chegou no local dele entrou. O resto ele deixou na chuva. Não sejam babacas a esse ponto, sério', '2020-12-25', 'dia', true, false, false, false, NULL, NULL, NULL, 'o-ativo-babaca-do-natal', 'o-ativo-babaca-do-natal'),
    ('1144743148301762560', 'link', 'PSG_inside', 'Paris Saint-Germain', 'Vasco', '2019-06-28', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('1157828381603504131', 'link', 'eikebatista', 'Eike Batista', 'DESDE QUANDO ISSO É  TABU!!! ACORDA!', '2019-08-03', 'dia', false, false, false, false, 'tweets/foto-eikebatista.webp', NULL, NULL, NULL, NULL),
    (NULL, 'print', 'dinhoouropreto', 'Dinho Ouro Preto', 'falta uma banda q una todas as tribos.Como foi o Norvana', '2013-04-02', 'dia', false, false, false, false, 'tweets/foto-dinhoouropreto.webp', 'tweets/print-norvana.webp', NULL, NULL, NULL),
    (NULL, 'print', 'ahickmann', 'Ana Hickmann', 'Eu estou de férias, mas meus advogados NÃO!', '2012-01-06', 'dia', false, false, false, false, 'tweets/foto-ahickmann.webp', 'tweets/print-advogados-nao.webp', NULL, NULL, NULL),
    (NULL, 'print', 'LitaRee_real', 'Rita Lee', 'Nossa amizade nunca mais foi a mesma depois q vc tentou me matar', '2012-08-30', 'dia', false, false, false, false, 'tweets/foto-litaree-real.webp', 'tweets/print-nossa-amizade.webp', 'rita-lee', NULL, NULL),
    (NULL, 'print', 'angbismarchi', 'Ângela Bismarchi', 'Não gosto muito de calor e nem de frio. 0º grau pra mim tá perfeito.', '2013-03-21', 'dia', false, false, false, false, 'tweets/foto-angbismarchi.webp', 'tweets/print-zero-grau.webp', NULL, NULL, NULL),
    (NULL, 'print', 'ECJuventude', 'E.C. Juventude', '@Marcelodedois: Isso não pode ser um campo de série A do campeonato Brasileiro
@ECJuventude: Da neblina tu não reclama né?
@Marcelodedois: Hahahahhahahhah', '2021-06-27', 'dia', false, false, false, true, 'tweets/foto-ecjuventude.webp', 'tweets/print-da-neblina.webp', NULL, NULL, NULL),
    (NULL, 'print', 'NetflixBrasil', 'netflixbrasil', '@FlavioBolsonaro: Se a esquerda está apavorada com a série “Mecanismo”, imagina se eles soubessem que a @NetflixBrasil poderia estar interessada em fazer uma série sobre Bolsonaro.
@NetflixBrasil: Você está louca, querida.', '2018-03-27', 'dia', false, false, false, true, 'tweets/foto-netflixbrasil.webp', 'tweets/print-voce-esta-louca-querida.webp', NULL, NULL, NULL),
    (NULL, 'print', 'Alex10', 'alex', '@denilson: falou tudo irmao... vc sempre foi um cara cabeça kkk
@Alex10: Assunto sério, irmão! Faleceu um dos grandes do clube...', '2019-04-11', 'mes', false, false, false, true, 'tweets/foto-alex10.webp', 'tweets/print-assunto-serio-irmao.webp', NULL, NULL, NULL),
    ('1284572820534464512', 'print', 'jorgenicola', 'Jorge Nicola', '@jorgenicola: Marcos Braz está embarcando para Portugal, onde se encontrará com Giuliano Bertolucci e com o técnico português escolhido pelo Flamengo para substituir Jorge Jesus
@marcosbrazrio: Estou no RJ .
@jorgenicola: Vai amanhã?', '2020-07-18', 'dia', false, false, false, true, 'tweets/foto-jorgenicola.webp', 'tweets/print-vai-amanha.webp', NULL, NULL, NULL),
    ('42402401298296832', 'print', 'lyotomachidafw', 'Lyoto Machida', '@Mattheus7: @lyotomachidafw Fala parceiro,sou um grane fã seu,sou filho do bebeto eele falou pra falar contigo que te acompanha mt tbm,abs !
@lyotomachidafw: @Mattheus7 Matheus, desculpa, mas Bebeto da onde? Da academia? Abracos!', '2011-02-28', 'dia', false, false, false, true, 'tweets/foto-lyotomachidafw.webp', 'tweets/print-bebeto-da-onde.webp', NULL, NULL, NULL),
    (NULL, 'print', 'ddemisns', 'matheus', '@hitchhikwer: socorro eu não sabia que a demi tinha tanto furo na orelha assim
@stopdxworld: pode ser de pressão
@ddemisns: que depressão o que more ela já superou isso', '2018-01-01', 'ano', false, false, false, true, 'tweets/foto-ddemisns.webp', 'tweets/print-demi-de-pressao.webp', NULL, NULL, NULL),
    ('7945437790', 'link', 'SCInternacional', 'Sport Club Internacional', 'Inter esquece Wilson Mathias no hotel da concentração http://bit.ly/5vkkm1', '2010-01-19', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('5460861413', 'link', '10neto', 'Craque Neto', 'Bomba!!! Riquelme assina contrato com o Corinthians nesta segunda-feira. Saiba os detalhes no meu Blog. http://blogdoneto.blog.uol.com.br', '2009-11-05', 'dia', false, false, false, false, NULL, NULL, 'craque-neto', NULL, NULL),
    ('461245994332864513', 'link', 'Corinthians', 'Corinthians', 'Eliminado por nós do Mundial de 2000, @realmadrid avança na UCL e mantém vivo o sonho de conquistar o Mundial da FIFA pela 1ª vez.', '2014-04-29', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('3548933995', 'link', 'xuxameneghel', 'Xuxa Meneghel', 'fui vcs não merecem falar comigo nem com meu anjo', '2009-08-25', 'dia', false, false, false, false, NULL, NULL, 'xuxa', NULL, NULL),
    (NULL, 'print', 'yurigenteboa', 'yuri', 'estava com meu bonezin do MST na rua e uma senhora me parou e perguntou:
- tem viado no MST agora?
respondi: oi?
ela reinterando:
- tem viado no MST agora?!
respondi: que?
ela cansada, pela terceira vez:
- TEVE ATO DO MST AGORA?', '2022-08-21', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('1295696031099822081', 'link', 'neymarjr', 'Neymar Jr', 'Passando pra avisar que o PAI acordou ONLINE✌🏽🤪 salve pra geral e vamo que vamo ... ALLEZ PSG', '2020-08-18', 'dia', false, false, false, false, NULL, NULL, 'neymar', 'o-pai-ta-on', NULL),
    ('502485448045117440', 'link', 'el_mago_oficial', 'Jorge Valdivia', '@TiagoLeifert vtnc seu arrombado fdp.. Quero ver se tu fala isso na minha cara pau no cu..! tu vai sentir não e a coxa e sim o cu.Fdp', '2014-08-21', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL),
    ('243883309137022976', 'link', 'ivetesangalo', 'Ivete Sangalo', 'Hj é dia do sexo?
Então tem algum engano ai porque ontem tb foi , e tô achando q amanhã tb', '2012-09-06', 'dia', false, false, false, false, NULL, NULL, 'ivete-sangalo', NULL, NULL),
    ('383624608986836992', 'link', 'dilmabr', 'Dilma Rousseff', 'Sim & me diverti pra valer. Será que vc tem carteira pra dirigir moto? Se tiver, da próxima vez, podemos atuar no 8º  Velozes e Furiosas.', '2013-09-27', 'dia', false, false, false, false, NULL, NULL, 'dilma', NULL, NULL),
    (NULL, 'print', 'geisyarrudareal', 'Geisy Arruda', 'Mas não quero que o mundo acabe e eu tendo um Couve-Flor no lugar da vagina!!', '2012-11-08', 'dia', false, false, false, false, NULL, NULL, 'geisy-arruda', NULL, NULL),
    ('166683227547910145', 'link', 'RobertaMiranda1', 'Roberta Miranda', 'GALERINHA...Q CALOR É ESTE?? DEUS MEU ME DERRETO EM BARRAS D GELO...SE EU FOSSE UM PICOLE ..ESTARIA HOJE NA BOCA D TDS...RSRSRRSRS CREDOOOOO', '2012-02-06', 'dia', false, false, false, false, 'tweets/foto-robertamiranda1.webp', NULL, NULL, NULL, NULL),
    ('1445115028286414854', 'link', 'ValescaOficial', 'Valesca Popozuda💋', 'Carreguem os celulares antes das 18! Não questionem galera !!! APENAS CARREGUEM se não quiserem ficar sem contato, a luz vai parar!', '2021-10-04', 'dia', false, false, false, false, NULL, NULL, NULL, NULL, NULL)
  ) AS v (post_id, modo, usuario, nome, texto, data, precisao, adulto, nao_oficial, tem_imagem, so_print, foto, print, pessoa, meme, lugar_de)
  -- imagem que veio no tweet e o tweet que ele comenta
  LEFT JOIN (VALUES
    ('232216254495219712', 'tweets/imagem-antena.webp', 1050, 1400, NULL),
    ('1510793215707734019', 'tweets/imagem-sorvetes.webp', 1012, 756, NULL),
    ('1418804158212284416', NULL, NULL, NULL, '{"nome": "sofia", "usuario": "aaaaasofia", "texto": "no hipismo cada um leva seu proprio cavalo ou o país que ta sediando as olimpíadas que distribui"}'),
    ('162383064645902336', 'tweets/imagem-fatima.webp', 1200, 900, NULL),
    ('1246316440283742209', 'tweets/imagem-roberta.webp', 767, 1144, NULL),
    ('464166347887640576', 'tweets/imagem-claro.webp', 1200, 1200, NULL),
    ('892740627980529665', 'tweets/imagem-cazares.webp', 626, 789, NULL),
    ('1157828381603504131', NULL, NULL, NULL, '{"nome": "爪卂ㄥ丨乙乇 ❁", "usuario": "estevaomalize", "texto": "Eike hentai é desenho japonês porno"}')
  ) AS i (post_id, caminho, largura, altura, citado) ON i.post_id = v.post_id
ON CONFLICT DO NOTHING;

-- as outras categorias de cada um, além de Tweets (chave: o número do post ou, sem link, o print ou o texto). Não mexe no que a equipe já corrigiu
UPDATE tweets t SET categorias = v.categorias
  FROM (VALUES
    ('tweets/print-assunto-serio-irmao.webp', ARRAY['Esportes']),
    ('85773681237827585', ARRAY['TV']),
    ('tweets/print-advogados-nao.webp', ARRAY['TV']),
    ('1700358930705039572', ARRAY['Esportes']),
    ('486284339106562048', ARRAY['Esportes']),
    ('11547815037632512', ARRAY['Música']),
    ('387752398850371584', ARRAY['TV']),
    ('15644791043', ARRAY['Esportes']),
    ('41710844999892992', ARRAY['Esportes']),
    ('1342622242329526277', ARRAY['LGBTQIAPN+']),
    ('55295536663756800', ARRAY['Esportes']),
    ('tweets/print-norvana.webp', ARRAY['Música']),
    ('10576299970', ARRAY['Zoeira']),
    ('10586334897', ARRAY['Zoeira']),
    ('tweets/print-da-neblina.webp', ARRAY['Esportes']),
    ('109253263936851969', ARRAY['Música']),
    ('162383064645902336', ARRAY['TV']),
    ('1574251508987793408', ARRAY['Música']),
    ('494954090666147840', ARRAY['Zoeira']),
    ('462333712', ARRAY['Zoeira']),
    ('661664632', ARRAY['Zoeira', 'Política']),
    ('768903771', ARRAY['Zoeira']),
    ('810872979', ARRAY['Zoeira']),
    ('901564653', ARRAY['Zoeira', 'Política']),
    ('1030591080', ARRAY['Zoeira']),
    ('1061621669', ARRAY['Zoeira', 'LGBTQIAPN+']),
    ('1158039168', ARRAY['Zoeira']),
    ('1182574223', ARRAY['Zoeira']),
    ('22040168026341376', ARRAY['Esportes']),
    ('2333152539', ARRAY['Esportes', 'Música']),
    ('151146154988539904', ARRAY['Música']),
    ('1284572820534464512', ARRAY['Esportes']),
    ('25131008761', ARRAY['TV']),
    ('908396468821774336', ARRAY['Música']),
    ('65094688671137792', ARRAY['Música']),
    ('1621527951190679552', ARRAY['Zoeira']),
    ('10654613886', ARRAY['TV']),
    ('148623097241681920', ARRAY['TV']),
    ('173964704476180481', ARRAY['TV']),
    ('1012045480350666753', ARRAY['TV']),
    ('1012052267367845888', ARRAY['TV']),
    ('150680853616406529', ARRAY['TV']),
    ('42402401298296832', ARRAY['Esportes']),
    ('226163419802386432', ARRAY['TV']),
    ('tweets/print-demi-de-pressao.webp', ARRAY['Música']),
    ('2066910356681711893', ARRAY['Esportes']),
    ('582413077754195968', ARRAY['Política']),
    ('232216254495219712', ARRAY['Zoeira']),
    ('10036541359', ARRAY['TV']),
    ('1829140909172379697', ARRAY['TV']),
    ('tweets/print-voce-esta-louca-querida.webp', ARRAY['TV', 'Política']),
    ('17029418162', ARRAY['Esportes']),
    ('17095525379', ARRAY['Esportes']),
    ('19370237272', ARRAY['Esportes']),
    ('21802612206', ARRAY['Esportes']),
    ('35141394670694400', ARRAY['Esportes']),
    ('82984803963650048', ARRAY['Esportes']),
    ('105462641887162369', ARRAY['Esportes']),
    ('464166347887640576', ARRAY['Esportes']),
    ('892740627980529665', ARRAY['Esportes']),
    ('1144743148301762560', ARRAY['Esportes']),
    ('18886556771', ARRAY['Esportes']),
    ('107883312453922817', ARRAY['Zoeira']),
    ('811642539002527744', ARRAY['Esportes']),
    ('1829394077801972075', ARRAY['TV']),
    ('tweets/print-nossa-amizade.webp', ARRAY['Música']),
    ('29330087280', ARRAY['Música']),
    ('168519087658512384', ARRAY['Música']),
    ('1246316440283742209', ARRAY['Música']),
    ('21369080449', ARRAY['Esportes']),
    ('184469113043828736', ARRAY['TV']),
    ('212725130500116480', ARRAY['TV']),
    ('265583574126845954', ARRAY['Zoeira']),
    ('311816901137412096', ARRAY['Música']),
    ('811294094496595969', ARRAY['Esportes']),
    ('377235215258624000', ARRAY['Zoeira']),
    ('372811307453792256', ARRAY['Zoeira']),
    ('363415849408790528', ARRAY['Zoeira']),
    ('276818818532257793', ARRAY['Zoeira']),
    ('268430854764765184', ARRAY['Zoeira']),
    ('250266981054439424', ARRAY['Zoeira']),
    ('1510793215707734019', ARRAY['Zoeira']),
    ('238688229023428608', ARRAY['TV']),
    ('162661300491665408', ARRAY['TV']),
    ('24328262442', ARRAY['Esportes']),
    ('47832206390996992', ARRAY['Esportes']),
    ('107194629358747649', ARRAY['Esportes']),
    ('112595671554600961', ARRAY['Esportes']),
    ('28342467409477632', ARRAY['Esportes']),
    ('31433182322630656', ARRAY['Esportes']),
    ('97874362706825216', ARRAY['Esportes']),
    ('489143321936556032', ARRAY['Esportes']),
    ('17029449977', ARRAY['Esportes']),
    ('E eu lá sou mulher d fazer back up? Perdi tudo, foda-se eu.', ARRAY['Música']),
    ('Vou dar unfollow em mim, tô mto chata, só falo besteira e cansei d ver minha cara no espelho...', ARRAY['Música']),
    ('Eu ñ SOU louca! ESTOU emocionalmente desequilibrada. Viver é perigoso', ARRAY['Música']),
    ('29041140511', ARRAY['TV']),
    ('1103270588850806787', ARRAY['Política']),
    ('671028260118089729', ARRAY['Zoeira']),
    ('tweets/print-situacao-de-barril.webp', ARRAY['TV']),
    ('1418804158212284416', ARRAY['Zoeira']),
    ('88395614450229248', ARRAY['Esportes']),
    ('39900821344878593', ARRAY['Esportes']),
    ('20967187573', ARRAY['Esportes']),
    ('19094917564', ARRAY['Esportes']),
    ('119885210056785920', ARRAY['Esportes']),
    ('80272374666235904', ARRAY['Esportes']),
    ('799662506226712576', ARRAY['Esportes']),
    ('17620143676', ARRAY['Esportes']),
    ('1356341557130092544', ARRAY['Esportes']),
    ('14647488408', ARRAY['Música']),
    ('47126730418298881', ARRAY['Música']),
    ('871570330514534401', ARRAY['Música']),
    ('822270247495434241', ARRAY['Música']),
    ('75135227713945600', ARRAY['TV']),
    ('33998764746219520', ARRAY['TV']),
    ('6111789748', ARRAY['TV']),
    ('14759653422', ARRAY['TV']),
    ('25892001366', ARRAY['TV']),
    ('17577853774', ARRAY['TV']),
    ('294937486419980288', ARRAY['TV']),
    ('292005597426102272', ARRAY['TV']),
    ('1012055966127443968', ARRAY['TV']),
    ('1012058650037407744', ARRAY['TV']),
    ('1016764150708568067', ARRAY['TV']),
    ('1074067294119178241', ARRAY['Zoeira']),
    ('971571677317554176', ARRAY['Zoeira']),
    ('1121566486680821761', ARRAY['Zoeira']),
    ('1156727823815651328', ARRAY['Zoeira']),
    ('Vc nem imagina a imensidão do qto estou pouco me fudendo p o q dizem. A vida é curta, e eu grossa.', ARRAY['Música']),
    ('Já disse e repito: ñ me levem a sério, sou falsa, manipuladora, mentirosa e filha da puta. Escrevo o q vem na cabeça, só futilidades', ARRAY['Música']),
    ('A dor mostra quem a gente realmente é. Eu sou uma viadona.', ARRAY['Música']),
    ('Gosto de mim mas não é mto confortável ser eu.', ARRAY['Música']),
    ('Eu não estou drogada, eu sou a droga', ARRAY['Música']),
    ('Típica segunda feira, cinza e gelada. Eu ia escrever bom dia mas estaria mentindo.', ARRAY['Música']),
    ('355422251555885056', ARRAY['TV']),
    ('379295450643177472', ARRAY['Música']),
    ('402948152502013952', ARRAY['TV']),
    ('1942393250', ARRAY['TV']),
    ('3589627617214464', ARRAY['Música']),
    ('2361761069', ARRAY['Música']),
    ('423180410391379968', ARRAY['TV']),
    ('12010683944', ARRAY['Política']),
    ('712735642703278080', ARRAY['Política']),
    ('873634713965121536', ARRAY['Zoeira']),
    ('Caro @BolsonaroSP, agradeço seu apoio. Mais imprecionante: Não havia a área de pesquisa em Segurança Pública. Agora, pesquisadores em mestrados, doutorados e pós doutorados poderão receber bolsas para pesquisar temas, como o mencionado por ti, que gerem redução da criminalidade.', ARRAY['Política']),
    ('22626407960027136', ARRAY['Esportes']),
    ('1851023004496789695', ARRAY['Esportes']),
    ('88425926626521088', ARRAY['TV']),
    ('1146243090346336256', ARRAY['TV']),
    ('306140591790624768', ARRAY['TV']),
    ('19556682218', ARRAY['Música']),
    ('tweets/print-zero-grau.webp', ARRAY['TV']),
    ('7945437790', ARRAY['Esportes']),
    ('5460861413', ARRAY['Esportes']),
    ('461245994332864513', ARRAY['Esportes']),
    ('3548933995', ARRAY['TV']),
    ('1295696031099822081', ARRAY['Esportes']),
    ('502485448045117440', ARRAY['Esportes', 'TV']),
    ('243883309137022976', ARRAY['Música']),
    ('166683227547910145', ARRAY['Música']),
    ('1445115028286414854', ARRAY['Música'])
  ) AS v (chave, categorias)
 WHERE v.chave IN (t.post_id, t.print, t.texto) AND t.categorias = '{}';
UPDATE tweets SET categorias = ARRAY['Zoeira'] WHERE usuario = 'yurigenteboa' AND data = '2022-08-21' AND categorias = '{}';
UPDATE tweets SET categorias = ARRAY['Política'] WHERE usuario = 'dilmabr' AND data = '2013-09-27' AND categorias = '{}';
UPDATE tweets SET categorias = ARRAY['TV'] WHERE usuario = 'geisyarrudareal' AND data = '2012-11-08' AND categorias = '{}';

-- saíram do ar no X: texto e data conferidos em jornais e no Museu de Memes, não mais no próprio X
UPDATE tweets SET apagado = true, conferido = false WHERE post_id IN ('29041140511', '1103270588850806787', '671028260118089729', '14759653422', '25892001366', '3548933995')
    OR (usuario = 'AbrahamWeint' AND data = '2020-01-08');

-- contexto: a história por trás do perfil, a mesma em todos os tweets dele
UPDATE tweets SET contexto = 'Em 2012, Cid Cidoso, do blog [Não Salvo](https://www.naosalvo.com.br), deu um computador ao pai, Ricardo, e criou este perfil dizendo a ele que o Twitter era o Google. Cada coisa que Ricardo "pesquisava" virava um tweet.

Quem respondia eram os seguidores do blog, no papel do buscador, e ele acreditava que as respostas eram os resultados da pesquisa. Cid acompanhava tudo pelo acesso remoto ao computador e gravou as reações do pai pela webcam.

Por isso os tweets deste perfil parecem buscas no Google. A história está no [post do Não Salvo](https://www.naosalvo.com.br/desafio-aceito-16-ser-o-google-do-meu-pai-conclusao/) e no [vídeo em que Cid conta tudo](https://youtu.be/uQzgFGyqmyY).'
 WHERE usuario = 'MeuPaiNoGoogle' AND contexto IS NULL;
UPDATE tweets SET contexto = 'O sequestro nunca aconteceu. Em 5 de janeiro de 2011, o volante Somália faltou ao primeiro treino do ano e contou ao Botafogo que tinha sido vítima de um sequestro-relâmpago. O clube acreditou e publicou este tweet.

Dois dias depois, a polícia do Rio disse que ele inventou a história porque estava atrasado. As câmeras do prédio dele mostravam que, no horário do suposto crime, o jogador estava em casa. Segundo o clube, atrasos podiam custar até 40% do salário.

Somália [pediu desculpas chorando](https://dol.com.br/esporte/esporte-brasil/noticia-129742-somalia-chora-e-promete-nao-repetir-erro-no-bota.html) na semana seguinte. A história foi contada na época pela [Fox Sports](https://www.foxsports.com/stories/soccer/brazilian-player-faked-own-kidnapping).'
 WHERE post_id = '22626407960027136' AND contexto IS NULL;

-- contexto: a graça está no que veio depois
UPDATE tweets t SET contexto = v.contexto
  FROM (VALUES
    ('486284339106562048', 'André Rizek escreveu isto em 7 de julho de 2014, na véspera da semifinal da Copa entre Brasil e Alemanha. Neymar estava machucado, e a dúvida era se Felipão reforçaria o meio-campo com três volantes ou escalaria um time mais ofensivo.

Felipão deixou os três volantes de lado, como o tweet pedia, mas [escolheu Bernard](https://www.maisgoias.com.br/esportes/felipao-assume-culpa-na-pior-derrota-da-selecao/) em vez de Willian. A Alemanha marcou muito, sim: venceu por 7 a 1, a pior derrota do Brasil em Copas.'),
    ('18886556771', 'Petkovic escreveu isto em julho de 2010, dias depois de o Brasil ser eliminado pela Holanda na Copa da África do Sul. Era para animar a torcida, já que a Copa seguinte seria no Brasil.

Em 2014 veio o 7 a 1 da Alemanha, e o tweet virou uma das profecias mais lembradas da internet brasileira. Em 2018, Petkovic [brincou com a previsão](https://www.tnh1.com.br/noticia/nid/petkovic-lembra-profecia-da-copa-de-2014-e-diz-que-futebol-brasileiro-melhorou/): disse que tinha escrito “depois de 2014”, sem prometer o ano. Em 2022, [repetiu a frase](https://www.lance.com.br/fora-de-campo/em-ano-de-copa-do-mundo-petkovic-relembra-comentario-viral-de-2010-animo-galera.html) com a Copa daquele ano.'),
    ('811294094496595969', 'Em 20 de dezembro de 2016, Eurico Miranda, então presidente do Vasco, prometeu um presente de Natal à torcida. Na entrevista, ele foi perguntado sobre o atacante Luis Fabiano, e muita gente esperou um reforço de peso.

O presente saiu na madrugada do dia 25: o meia argentino [Damián Escudero](https://www.lance.com.br/vasco/muito-alem-de-escudero-relembre-sete-presentes-de-natal-do-vasco-a-torcida.html). Virou piada entre os rivais e até entre os vascaínos. Escudero [fez 23 jogos e um gol](https://www.netvasco.com.br/n/398935/relembre-reforcos-anunciados-pelo-vasco-perto-do-natal) pelo clube.'),
    ('55295536663756800', 'Em abril de 2011, o ex-jogador e apresentador Neto garantiu que o holandês Seedorf, então no Milan, viria para o Corinthians. A contratação não aconteceu, e em 2012 Seedorf acertou com o [Botafogo](https://www.band.com.br/esportes/primeiro-holandes-no-pais-seedorf-mudou-patamar-do-botafogo-e-viu-queda-do-clube-apos-saida-202409111852).

A previsão errada virou meme e ganhou um final inesperado: em outubro de 2026, 15 anos depois, o Corinthians [anunciou Seedorf como técnico](https://www.gazetasp.com.br/esportes/anuncio-de-seedorf-como-tecnico-do-corinthians-resgata-previsao-de-craque-neto-que-deu-errado-ha-15-anos/).'),
    ('582413077754195968', 'Michel Temer era vice-presidente de Dilma Rousseff quando publicou esta frase, em março de 2015. Um ano depois, o PMDB, partido dele, deixou o governo, e os [internautas resgataram o tweet](https://oimparcial.com.br/brasil/2016/03/internautas-relembram-declaracao-de-temer-contra-impeachment-feita-ha-um-ano/).

Em 31 de agosto de 2016, o Senado aprovou o impeachment de Dilma. Temer [tomou posse como presidente](https://www.cartacapital.com.br/politica/estamos-juntos-diz-renan-calheiros-a-michel-temer-durante-a-posse/) no mesmo dia.'),
    ('7945437790', 'Aconteceu mesmo, e quem contou foi o próprio clube. O volante Wilson Matias tinha acabado de chegar ao Inter e ficou para trás no hotel da concentração.

Anos depois, ele [explicou a história num podcast](https://zonamista.com.br/wilson-matias-diz-quando-foi-esquecido-no-hotel/): dormiu demais, com o quarto escuro e o celular quase sem bateria. Quando acordou, já passava das 9h30 e havia umas dez chamadas perdidas. Foi de táxi para o Beira-Rio.'),
    ('5460861413', 'Riquelme nunca jogou no Corinthians. O clube [queria mesmo o argentino](https://www.si.com/soccer/2009/09/18/juan-roman-riquelme) para a temporada de 2010, a do centenário, mas ele continuou no Boca Juniors. O tweet entrou na lista de [gafes de jornalistas esportivos no Twitter](https://www.torcedores.com/noticias/2020/03/rizek-neto-10-gafes-jornalistas-esportivos-twitter).

Em 2012, Riquelme jogou no Pacaembu numa noite histórica do Corinthians, só que do outro lado: o time [venceu o Boca na final](https://www.jb.com.br/esportes/noticias/2012/07/05/corinthians-vence-boca-e-campeao-da-libertadores-e-encerra-trauma.html) e ganhou a primeira Libertadores.'),
    ('461245994332864513', 'Em 29 de abril de 2014, o Real Madrid se classificou para a final da Liga dos Campeões, e o Corinthians aproveitou para lembrar o Mundial de 2000. Naquele torneio, os dois [empataram por 2 a 2](https://www.lance.com.br/corinthians/como-foi-o-mundial-de-2000-do-corinthians.html) na fase de grupos. O Corinthians foi à final e ganhou o título, e o Real ficou pelo caminho.

O sonho citado no tweet se realizou no mesmo ano: em dezembro de 2014, o Real Madrid [ganhou o Mundial da Fifa pela primeira vez](https://uefa.com/uefachampionsleague/news/025a-0ea6e105e132-ed9adc68e1ac-1000--real-madrid-claim-fifa-club-world-cup).'),
    ('3548933995', 'Xuxa estava no Twitter havia poucas semanas quando deixou a filha, Sasha, mandar um recado pelo perfil dela. Os seguidores fizeram piada com um erro de escrita da menina, e Xuxa saiu em defesa da filha.

Depois de explicar que Sasha tinha sido alfabetizada em inglês, ela se despediu com esta frase, até hoje [uma das mais lembradas](https://www.guiadasemana.com.br/famosos/noticia/os-melhores-momentos-das-celebridades-nacionais-nas-redes-sociais) dos famosos no Twitter. O caso foi contado no dia seguinte pelo [Baguete](https://www.baguete.com.br/noticias/xuxa-e-sasha-gafe-no-twitter).')
  ) AS v (post_id, contexto)
 WHERE t.post_id = v.post_id AND t.contexto IS NULL;
UPDATE tweets SET contexto = 'O Globo Esporte fez uma brincadeira com as lesões de Valdivia, então meia do Palmeiras, e Tiago Leifert, apresentador do programa, compartilhou. O chileno [respondeu com esta sequência de palavrões](https://exame.com/tecnologia/valdivia-se-irrita-com-brincadeira-e-xinga-tiago-leifert-no-twitter/) no mesmo dia.'
 WHERE post_id = '502485448045117440' AND contexto IS NULL;
UPDATE tweets SET contexto = 'Neste dia, Dilma Rousseff, então presidente, voltou ao Twitter depois de quase três anos parada. Para marcar a volta, ela conversou com Dilma Bolada, o perfil de humor criado por Jeferson Monteiro. Os dois [escreviam lado a lado](https://atarde.com.br/politica/dilma-diz-no-twitter-que-revista-esta-desinformada-547975), no gabinete da Presidência.

O assunto era um passeio de moto que ela tinha feito por Brasília. Dilma Bolada escreveu [“Êta presidenta veloz e furiosa!!!”](https://cidadeverde.com/noticias/144483/twitter-dilma-interage-comdilma-bolada), e ela respondeu com este tweet.'
 WHERE usuario = 'dilmabr' AND data = '2013-09-27' AND contexto IS NULL;
UPDATE tweets SET contexto = 'Em 4 de outubro de 2021, WhatsApp, Instagram e Facebook saíram do ar ao mesmo tempo e ficaram [mais de cinco horas parados](https://bahia.ba/entretenimento/fora-do-ar-a-mais-de-5-horas-redes-sociais-viram-meme-no-twitter/). O Twitter continuou funcionando e virou o lugar das piadas sobre a queda.

No meio da confusão, Valesca avisou que a luz também ia acabar às 18h. Era alarme falso, e o tweet entrou para os memes daquele dia.'
 WHERE post_id = '1445115028286414854' AND contexto IS NULL;
UPDATE tweets SET contexto = 'Em novembro de 2012, Geisy Arruda fez várias cirurgias plásticas, entre elas uma íntima, e [contou tudo no Twitter](https://www.terra.com.br/vida-e-estilo/autocuidado/apos-cirurgia-intima-geisy-arruda-vira-piada-no-twitter,02919ede261ea310VgnVCM3000009acceb0aRCRD.html). “Couve-flor” foi o apelido que ela mesma inventou, e a frase virou piada na hora.

O fim do mundo entrou na história porque, naquele ano, muita gente falava da profecia maia, marcada para 21 de dezembro de 2012.'
 WHERE usuario = 'geisyarrudareal' AND data = '2012-11-08' AND contexto IS NULL;

-- foto do perfil: uma por @, com o nome em minúsculas na pasta tweets/
UPDATE tweets SET foto = 'tweets/foto-' || lower(usuario) || '.webp'
 WHERE foto IS NULL AND usuario IN ('neymarjr', 'xuxameneghel', 'Anitta', 'LucianaGimenez', 'eususanavieira', 'narcisa', 'ivetesangalo', 'EdMotta', '10neto', 'dilmabr', 'jairbolsonaro', 'ladygaga', 'mauriciojornal_', 'andrehernan', 'andrizek', 'AriadnaArantes', 'BezerroZs', 'Botafogo', 'fbbreal', 'FloraMatos', 'frioanal', 'gabigol', 'Gremio', 'jornalhoje', 'Latinooficial', 'lucca', 'Marquitodosbt', 'MichelTemer', 'monicatrintin1', 'otempo', 'Petkovic10', 'PSG_inside', 'PVC', 'Raquelbritooofc', 'RealTonyRamos', 'RomarioOnze', 'ValescaOficial', 'VascodaGama', 'vinijr', 'zcloficial', 'SCInternacional', 'Corinthians', 'yurigenteboa', 'el_mago_oficial', 'geisyarrudareal');

-- O Pai Tá On: "Vamo que o pai tá on" é de abril de 2021; em agosto de 2020 o tweet foi o do "PAI acordou ONLINE". Só troca se o texto ainda for o antigo
UPDATE memes SET descricao = 'Em agosto de 2020, antes da semifinal da Liga dos Campeões pelo PSG, Neymar tuitou que “o PAI acordou ONLINE”. O bordão “o pai tá on” tomou conta das redes, e ele voltou a usar em 2021.'
 WHERE id = 'o-pai-ta-on' AND descricao LIKE 'Em agosto de 2020, antes da semifinal da Liga dos Campeões pelo PSG, Neymar postou%';
UPDATE memepedia_edicoes SET texto = 'Em agosto de 2020, horas antes da semifinal da Liga dos Campeões contra o RB Leipzig, Neymar tuitou “Passando pra avisar que o PAI acordou ONLINE”. O bordão “o pai tá on” tomou conta das redes naquela semana, e em abril de 2021 ele voltou com “Vamo que o pai tá on”, antes da semifinal contra o Manchester City.'
 WHERE meme_id = 'o-pai-ta-on' AND campo = 'origem' AND status = 'aprovado' AND texto = 'Em agosto de 2020, antes da semifinal da Liga dos Campeões contra o RB Leipzig, Neymar postou “Vamo que o pai tá on”, e a frase dominou o Twitter em minutos.';
