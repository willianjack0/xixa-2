// Catálogo das conquistas. Cada uma leva o nome de um meme do acervo e uma regra simples: métrica >= meta.
// As métricas são contadas no servidor (servico.js). As de exploração (memes assistidos, verbetes lidos, anos da
// linha do tempo, perfis visitados, página 404 e código secreto) vêm de marcas que o site manda (POST /api/conquistas/evento),
// validadas no servidor; como não dão prêmio, não há o que ganhar trapaceando.
//  raridade: comum < rara < épica < lendária < mítica (quanto mais rara, mais bonita e mais longa a animação)
//  grupo: album | envios | trocas | comunidade | exploracao | frequencia | jogos | patentes | pixelmeme | secretas | especial
//  meme: id do verbete da Memepédia que deu nome à conquista
//  secreta: até ganhar, aparece como "???"
//  em_breve: aparece na lista, bloqueada para todos, e ninguém ganha ainda (a métrica não existe). Fica de fora da platina.
//    Para lançar: tire o em_breve e passe a contar a métrica em servico.js.
// Nunca reaproveite um id: ele fica gravado em conquistas_usuario.
export const RARIDADES = ['comum', 'rara', 'epica', 'lendaria', 'mitica'];
export const GRUPOS = ['album', 'envios', 'trocas', 'comunidade', 'exploracao', 'frequencia', 'jogos', 'patentes', 'pixelmeme', 'secretas', 'especial'];

const c = (id, nome, desc, emoji, raridade, grupo, meme, metrica, meta = 1, extra = {}) => ({ id, nome, desc, emoji, raridade, grupo, meme, metrica, meta, ...extra });
const S = { secreta: true };
const EB = { em_breve: true };

export const CONQUISTAS = [
  // ---- álbum ----
  c('primeiro-pacote', 'Para a Nossa Alegria', 'Abriu o primeiro pacote de figurinhas.', '🎁', 'comum', 'album', 'para-nossa-alegria', 'pacotes', 1),
  c('pacotes-25', 'É uma Cilada, Bino!', 'Abriu 25 pacotes de figurinhas.', '🪤', 'rara', 'album', 'e-cilada-bino', 'pacotes', 25),
  c('pacotes-100', 'Vai Ganhar. Vai Perder.', 'Abriu 100 pacotes de figurinhas.', '🎰', 'epica', 'album', 'vai-ganhar-vai-perder', 'pacotes', 100),
  c('figurinhas-50', 'Birl!', 'Juntou 50 figurinhas diferentes.', '💪', 'comum', 'album', 'bambam-birl', 'distintas', 50),
  c('figurinhas-150', 'Aqui Tem Coragem!', 'Juntou 150 figurinhas diferentes.', '🤠', 'rara', 'album', 'serjao-berranteiro', 'distintas', 150),
  c('figurinhas-400', 'O Rei do Camarote', 'Juntou 400 figurinhas diferentes.', '🍾', 'epica', 'album', 'rei-do-camarote', 'distintas', 400),
  c('favorita', 'Meu Ursinho', 'Escolheu a figurinha favorita do perfil.', '💖', 'comum', 'album', 'meu-ursinho-idolos', 'favorita', 1),
  c('colecao-1', 'Acertou, Mizerávi!', 'Completou a primeira coleção do álbum.', '🎯', 'rara', 'album', 'acertou-mizeravi', 'colecoes', 1),
  c('colecao-4', 'É Tetra!', 'Completou 4 coleções do álbum.', '🏆', 'epica', 'album', 'galvao-e-tetra', 'colecoes', 4),
  c('colecoes-todas', 'A Vida Presta!', 'Completou todas as coleções do álbum.', '🌟', 'mitica', 'album', 'fernanda-torres-a-vida-presta', 'colecoes_todas', 1),
  c('lendaria', 'Pikachu Surpreso', 'Tirou a primeira figurinha Lendária.', '✨', 'rara', 'album', 'pikachu-surpreso', 'lendaria', 1),
  c('mitica', 'Olha Ela!', 'Tirou a primeira figurinha Mítica.', '🦄', 'lendaria', 'album', 'olha-ela-ana-paula', 'mitica', 1),
  c('moedas-1000', 'Sou Rica!', 'Teve 1.000 moedas guardadas ao mesmo tempo.', '💰', 'epica', 'album', 'sou-rica-norma', 'moedas', 1000),
  // ---- trocas ----
  c('troca-1', 'Quer Pagar Quanto?', 'Fez a primeira troca de figurinhas.', '🤝', 'comum', 'trocas', 'casas-bahia-quer-pagar-quanto', 'trocas', 1),
  c('trocas-10', 'Receba!', 'Fez 10 trocas de figurinhas.', '📦', 'rara', 'trocas', 'luva-de-pedreiro-receba', 'trocas', 10),
  c('trocas-50', 'Qual o Valor para Tal Capricho?', 'Fez 50 trocas de figurinhas.', '🏷️', 'epica', 'trocas', 'qual-o-valor-para-tal-capricho', 'trocas', 50),
  // ---- perfil e comunidade ----
  c('publicou', 'Meu Nome É Júlia!', 'Fez o primeiro compartilhamento no perfil.', '📸', 'comum', 'comunidade', 'meu-nome-e-julia', 'publicacoes', 1),
  c('visual', 'Cabeleleila Leila', 'Trocou o visual do perfil.', '💇', 'comum', 'comunidade', 'cabeleleila-leila', 'visual', 1),
  c('perfis-10', 'Você Conhece o Mario?', 'Visitou o perfil de 10 colecionadores.', '👀', 'comum', 'comunidade', 'voce-conhece-mario', 'perfis', 10),
  c('recados-10', 'Alô, Alô, Graças a Deus!', 'Deixou 10 recados em perfis de outras pessoas.', '📣', 'comum', 'comunidade', 'ines-brasil', 'recados', 10),
  c('comentarios-10', 'Meça Suas Palavras, Parça!', 'Fez 10 comentários nos memes.', '💬', 'comum', 'comunidade', 'mc-brinquedo-meca-suas-palavras', 'comentarios', 10),
  c('votos-20', 'Classificando as Divas', 'Avaliou 20 memes.', '⭐', 'comum', 'comunidade', 'ladygaga-rihanna-katyperry-madonna-beyonce', 'votos', 20),
  c('link-aprovado', 'Sônia, Você Tá no YouTube!', 'Sugeriu um link de vídeo que foi aprovado.', '📺', 'rara', 'comunidade', 'sonia-no-youtube', 'links', 1),
  c('memepedia-1', 'Raciocínio Racional', 'Teve o primeiro texto publicado na Memepédia.', '📖', 'rara', 'comunidade', 'raciocinio-racional', 'memepedia', 1),
  c('memepedia-25', 'Charles Henriquepédia', 'Teve 25 textos publicados na Memepédia.', '🎓', 'lendaria', 'comunidade', 'charles-henriquepedia', 'memepedia', 25),
  // ---- memes enviados e aprovados: degraus e volta todo mês ----
  c('envio-aprovado', 'Vocês Vão Ter Que Me Engolir', 'Teve o primeiro meme aprovado no acervo.', '📼', 'epica', 'envios', 'zagallo-vao-ter-que-me-engolir', 'envios', 1),
  c('envios-3', 'Três Reais', 'Teve 3 memes aprovados no acervo.', '💵', 'epica', 'envios', 'tres-reais', 'envios', 3),
  c('envios-5', 'Me Dá Ibagens!', 'Teve 5 memes aprovados no acervo.', '👑', 'lendaria', 'envios', 'datena-me-da-imagens', 'envios', 5),
  c('envios-10', 'Casca de Bala', 'Teve 10 memes aprovados no acervo.', '💥', 'lendaria', 'envios', 'casca-de-bala', 'envios', 10),
  c('envios-25', 'Carreta Furacão', 'Teve 25 memes aprovados no acervo.', '🚚', 'lendaria', 'envios', 'carreta-furacao', 'envios', 25),
  c('envios-50', 'Vira-Lata Caramelo', 'Teve 50 memes aprovados no acervo.', '🐕', 'mitica', 'envios', 'vira-lata-caramelo', 'envios', 50),
  c('envios-100', 'Eu Sou Faraó', 'Teve 100 memes aprovados no acervo.', '🔺', 'mitica', 'envios', 'eu-sou-farao', 'envios', 100),
  c('envios-mes-3', 'Desenrola, Bate, Joga de Ladin', 'Teve 3 memes aprovados no mesmo mês.', '🕺', 'epica', 'envios', 'desenrola-bate-joga-de-ladin', 'envios_mes', 3),
  c('envios-meses-3', 'Acorda, Pedrinho!', 'Teve memes aprovados em 3 meses diferentes.', '⏰', 'epica', 'envios', 'acorda-pedrinho', 'envios_meses', 3),
  c('envios-decadas-3', 'Voltei Pra Te Arrasar', 'Teve memes aprovados de 3 décadas diferentes.', '⏪', 'epica', 'envios', 'pisponelly-voltei-pra-te-arrasar', 'envios_decadas', 3),
  c('envios-meses-12', 'Um Ano de Namoro', 'Teve memes aprovados em 12 meses diferentes.', '💍', 'lendaria', 'envios', 'casal-dancando-1-ano-de-namoro', 'envios_meses', 12),
  // ---- exploração ----
  c('memes-25', 'Pipoca com Sal', 'Assistiu 25 memes diferentes.', '🍿', 'comum', 'exploracao', 'pipoca-com-sal-palhaco-cacarola', 'memes', 25),
  c('memes-100', 'Taca-le Pau Nesse Carrinho!', 'Assistiu 100 memes diferentes.', '🛒', 'rara', 'exploracao', 'taca-le-pau-marcos', 'memes', 100),
  c('memes-300', 'Absolute Cinema', 'Assistiu 300 memes diferentes.', '🎬', 'epica', 'exploracao', 'absolute-cinema', 'memes', 300),
  c('verbetes-10', 'É Muito Importante Estudar!', 'Leu 10 verbetes da Memepédia.', '📚', 'comum', 'exploracao', 'anitta-importante-estudar', 'verbetes', 10),
  c('verbetes-50', 'Filósofo Piton', 'Leu 50 verbetes da Memepédia.', '🦉', 'rara', 'exploracao', 'filosofo-piton', 'verbetes', 50),
  c('verbetes-200', 'Cérebro Expandindo', 'Leu 200 verbetes da Memepédia.', '🧠', 'epica', 'exploracao', 'cerebro-expandindo', 'verbetes', 200),
  c('linha-completa', 'Onde É Que Eu Tô?', 'Passou por todos os anos da linha do tempo.', '🗺️', 'epica', 'exploracao', 'aonde-e-que-eu-to-sertaozinho', 'linha', 1),
  c('tweets-1', 'Só tuitada Violenta!', 'Entrou no nãotwitter, a categoria dos tweets.', '🐦', 'comum', 'exploracao', 'tweets-do-neymar-never-gonna-give-you-up', 'tweets', 1),
  // ---- frequência ----
  c('sequencia-3', 'Fala Zezé, Bom Dia!', 'Entrou no museu 3 dias seguidos.', '☕', 'comum', 'frequencia', 'fala-zeze-bom-dia', 'sequencia', 3),
  c('sequencia-7', 'Tô Triste Não, Tô Feliz!', 'Entrou no museu 7 dias seguidos.', '📅', 'rara', 'frequencia', 'to-triste-nao-to-feliz', 'sequencia', 7),
  c('dias-50', 'Graças a Deus Hoje É Sexta-Feira', 'Visitou o museu em 50 dias diferentes.', '☀️', 'rara', 'frequencia', 'chico-pinheiro-sexta-feira', 'dias', 50),
  c('sequencia-30', 'Fiz uma Promessa pra Mim Mesmo', 'Entrou no museu 30 dias seguidos.', '🤞', 'epica', 'frequencia', 'fiz-uma-promessa-pra-mim-mesmo', 'sequencia', 30),
  c('sequencia-100', 'Vá Devagar, Pai!', 'Entrou no museu 100 dias seguidos.', '🥤', 'mitica', 'frequencia', 'devagar-pai-refrigerante', 'sequencia', 100),
  // ---- mais conquistas (dez/2026): o site todo ----
  c('pacotes-250', 'Que Show da Xuxa É Esse?!', 'Abriu 250 pacotes de figurinhas.', '🎪', 'lendaria', 'album', 'que-show-da-xuxa-e-esse', 'pacotes', 250),
  c('figurinhas-250', 'Querem Roubar Minha Makita', 'Juntou 250 figurinhas diferentes.', '🪚', 'rara', 'album', 'homer-simpson-makita', 'distintas', 250),
  c('moedas-5000', 'Chico Moedas', 'Teve 5.000 moedas guardadas ao mesmo tempo.', '🪙', 'lendaria', 'album', 'chico-moedas', 'moedas', 5000),
  c('mesa', 'Gato na Mesa', 'Abriu o álbum expandido na mesa.', '🐱', 'comum', 'album', 'gato-na-mesa', 'mesa', 1),
  c('trocas-100', 'Homem-Aranha Apontando pro Homem-Aranha', 'Fez 100 trocas de figurinhas.', '👉', 'lendaria', 'trocas', 'homem-aranha-apontando', 'trocas', 100),
  c('publicou-10', 'Beijinho no Ombro', 'Fez 10 compartilhamentos no perfil.', '💋', 'rara', 'comunidade', 'beijinho-no-ombro', 'publicacoes', 10),
  c('recados-50', 'Oii, É pra Ler?', 'Deixou 50 recados em perfis de outras pessoas.', '✉️', 'rara', 'comunidade', 'oii-e-pra-ler', 'recados', 50),
  c('comentarios-50', 'Drauzio Comentando Comentários', 'Fez 50 comentários nos memes.', '🗨️', 'rara', 'comunidade', 'drauzio-comentando-comentarios', 'comentarios', 50),
  c('votos-100', 'Não Gostei, Amei', 'Avaliou 100 memes.', '😍', 'rara', 'comunidade', 'nao-gostei-amei', 'votos', 100),
  c('perfis-50', 'Senhora? Senhora!', 'Visitou o perfil de 50 colecionadores.', '🚪', 'rara', 'comunidade', 'senhora-senhora', 'perfis', 50),
  c('links-5', 'Bota Essa Porra pra Funcionar', 'Sugeriu 5 links de vídeo que foram aprovados.', '🔌', 'epica', 'comunidade', 'caetano-veloso-vmb-mtv-bota-essa-porra-pra-funcionar', 'links', 5),
  c('anos-10', 'Indo Ali', 'Passou por 10 anos da linha do tempo.', '🚶', 'comum', 'exploracao', 'indo-ali', 'anos', 10),
  c('decadas', 'Toguro: Em Pleno 2022...', 'Visitou as quatro décadas da Memepédia.', '🕰️', 'rara', 'exploracao', 'toguro-em-pleno-2022', 'decadas', 4),
  c('aleatorio-20', 'A Vida É uma Caixinha de Surpresas', 'Jogou o dado do meme aleatório e caiu em 20 memes diferentes.', '🎲', 'rara', 'exploracao', 'joseph-climber', 'aleatorio', 20),
  c('ala-lgbt', 'Uns Bons Drinques', 'Entrou na ala LGBTQIAPN+ do museu.', '🏳️‍🌈', 'comum', 'exploracao', 'luisa-marilac-bons-drinques', 'ala', 1),
  c('categorias-5', 'Dois Botões', 'Abriu 5 categorias diferentes na página inicial.', '🔘', 'rara', 'exploracao', 'two-buttons', 'categorias', 5),
  c('compartilhou', 'Gemidão do WhatsApp', 'Mandou a primeira imagem do museu para os amigos (copiou, baixou ou compartilhou a arte).', '📲', 'comum', 'comunidade', 'gemidao-do-whatsapp', 'compartilhou', 1),
  c('sobre', 'Quem Não Tem Dinheiro Conta História', 'Leu a história do Não Salvo em Sobre o projeto.', '📜', 'comum', 'exploracao', 'paulinho-gogo-conta-historia', 'sobre', 1),
  c('dias-100', 'Aguardem Mais 72 Horas', 'Visitou o museu em 100 dias diferentes.', '⏳', 'epica', 'frequencia', 'aguardem-72-horas', 'dias', 100),
  c('dias-365', 'Hoje É Dia de Rock, Bebê!', 'Visitou o museu em 365 dias diferentes.', '🎸', 'mitica', 'frequencia', 'hoje-e-dia-de-rock-bebe', 'dias', 365),
  // ---- todos os anos juntos (dez/2026) ----
  c('todos-anos', 'Rap dos Memes', 'Abriu a lista com os memes de todos os anos juntos.', '🎤', 'comum', 'exploracao', 'rap-dos-memes', 'todos_anos', 1),
  c('memes-anos-15', 'Como Vim Parar Aqui? Eu Só Tenho 6 Anos', 'Assistiu memes de 15 anos diferentes.', '👶', 'rara', 'exploracao', 'como-vim-parar-aqui-eu-so-tenho-6-anos', 'memes_anos', 15),
  c('memes-anos-todos', 'Bomba Patch: 100% Atualizado', 'Assistiu pelo menos um meme de cada ano da linha do tempo.', '💿', 'epica', 'exploracao', 'bomba-patch-100-atualizado', 'memes_anos_todos', 1),
  // ---- jogos da página inicial (Juízo Final, Que ano foi isso? e Copa dos Memes) ----
  c('juizo-1', 'Morre, Diabo!', 'Deu o primeiro veredito no Juízo Final.', '😈', 'comum', 'jogos', 'morre-diabo', 'juizo_votos', 1),
  c('ano-1', 'Posso Perguntare?', 'Jogou a primeira partida de Que ano foi isso?', '❓', 'comum', 'jogos', 'posso-perguntare', 'ano_partidas', 1),
  c('copa-1', 'Canarinho Pistola', 'Deu o primeiro voto na Copa dos Memes.', '🐤', 'comum', 'jogos', 'canarinho-pistola', 'copa_votos', 1),
  c('jogos-todos', 'Topa Tudo Por Dinheiro', 'Jogou os três jogos da página inicial.', '🕹️', 'rara', 'jogos', 'topa-tudo-por-dinheiro-nao-consegue-ne-moises', 'jogos_jogados', 3),
  c('juizo-completo', 'O Sangue de Jesus Tem Poder', 'Julgou todos os memes de um mesmo Juízo Final.', '😇', 'rara', 'jogos', 'o-sangue-de-jesus-tem-poder', 'juizo_completos', 1),
  c('ano-10', 'Já Acabou, Jéssica?', 'Acertou 10 anos em uma só partida de Que ano foi isso?', '🥊', 'rara', 'jogos', 'ja-acabou-jessica', 'ano_acertos', 10),
  c('copa-fases', 'Hoje Tem Gol do Gabigol', 'Votou nas oitavas, nas quartas, na semifinal e na final da mesma Copa.', '🥅', 'rara', 'jogos', 'hoje-tem-gol-do-gabigol', 'copa_fases', 4),
  c('juizo-30', 'Aceita Que Dói Menos', 'Ficou do lado do veredito final em 30 memes do Juízo Final.', '⚖️', 'epica', 'jogos', 'aceita-que-doi-menos', 'juizo_acertos', 30),
  c('copa-campeao', 'A Cambalhota do Vampeta', 'Votou no meme campeão na final da Copa.', '🤸', 'epica', 'jogos', 'galvao-e-penta', 'copa_campeao', 1),
  c('ano-25', 'Eu Zerei Todos!', 'Acertou 25 anos em uma só partida de Que ano foi isso?', '🏴‍☠️', 'lendaria', 'jogos', 'davy-jones-eu-zerei-todos', 'ano_acertos', 25),
  // ---- lote de dez/2026: Zapeando, jogos, personalidades e comunidade (nomes do acervo novo) ----
  c('tv-1', 'Corta pra Mim!', 'Ligou a TV do Zapeando pela primeira vez.', '📺', 'comum', 'jogos', 'marcelo-rezende-corta-pra-mim', 'tv', 1),
  c('tv-canais', 'Banheira do Gugu', 'Passou por todas as categorias do controle do Zapeando.', '🛁', 'rara', 'jogos', 'banheira-do-gugu', 'tv_todas', 1),
  c('tv-30', 'Bob Esponja Cansado', 'Assistiu 30 minutos de Zapeando sem desligar a TV.', '🥱', 'epica', 'jogos', 'bob-esponja-cansado', 'tv_30', 1),
  c('juizo-7', 'O 7 a 1', 'Ficou do lado perdedor em 7 memes do mesmo Juízo Final.', '🥅', 'rara', 'jogos', 'sete-a-um', 'juizo_derrotas', 7),
  c('ano-zero', 'Isso É um Pombo?', 'Perdeu as 3 vidas de Que ano foi isso? sem chegar perto de nenhum ano.', '🦋', 'rara', 'jogos', 'isso-e-um-pombo', 'ano_zeradas', 1),
  c('ano-dias-7', 'O Miserável É um Gênio', 'Jogou Que ano foi isso? em 7 dias seguidos.', '🧠', 'epica', 'jogos', 'o-miseravel-e-um-genio', 'ano_sequencia', 7),
  c('copa-campeoes-3', 'Aí Sim, Fomos Surpreendidos Novamente', 'Votou no meme campeão na final de 3 Copas diferentes.', '🎉', 'lendaria', 'jogos', 'ai-sim-fomos-surpreendidos', 'copa_campeoes', 3),
  c('pessoas-10', 'Quem É Essa Gente Toda Aqui', 'Visitou a página de 10 personalidades ou programas na Memepédia.', '👥', 'comum', 'exploracao', 'quem-e-essa-gente-toda-aqui', 'pessoas', 10),
  c('pessoas-50', 'De Frente com Blogueirinha', 'Visitou a página de 50 personalidades ou programas na Memepédia.', '🎤', 'rara', 'exploracao', 'de-frente-com-blogueirinha', 'pessoas', 50),
  c('verbetes-decadas', 'Tava Ruim, Tava Bom, Mas Parece que Piorou', 'Leu verbetes de memes das quatro décadas.', '📉', 'rara', 'exploracao', 'tava-ruim-tava-bom-mas-parece-que-piorou', 'verbetes_decadas', 4),
  c('fontes-5', 'Fonte: Não Foi Preciso', 'Teve 5 textos com fonte publicados na Memepédia.', '🔎', 'epica', 'comunidade', 'fonte-nao-foi-preciso', 'fontes', 5),
  c('arte-aprovada', 'Romero Britto?', 'Teve uma arte de figurinha aprovada.', '🎨', 'epica', 'album', 'felipe-smith-romero-britto', 'artes', 1),
  c('gastou-1000', 'Mil Reais ou Show do Raça Negra?', 'Gastou 1.000 moedas em pacotes de figurinhas.', '💸', 'rara', 'album', 'mil-reais-raca-negra', 'gasto', 1000),
  c('deu-rara', 'Tô Pagando!', 'Deu uma figurinha Rara ou melhor numa troca.', '💳', 'rara', 'trocas', 'lady-kate-to-pagando', 'deu_rara', 1),
  c('comentou-memes-25', 'Mamilos São Muito Polêmicos', 'Comentou em 25 memes diferentes.', '🌶️', 'rara', 'comunidade', 'mamilos-polemicos', 'memes_comentados', 25),
  c('notas-baixas-10', 'Que Deselegante!', 'Deu nota baixa para 10 memes.', '👎', 'comum', 'comunidade', 'que-deselegante', 'notas_baixas', 10),
  // ---- patentes e moderação (a meta é o XP da patente: igual a PATENTES em seed/acervo.js) ----
  c('patente-colaborador', 'Doidão do Napster', 'Chegou à patente Colaborador.', '🔗', 'comum', 'patentes', 'doidao-do-napster', 'xp', 500),
  c('patente-moderador', 'Estou Sentindo uma Treta', 'Chegou à patente Moderador e abriu a Moderação.', '🛡️', 'rara', 'patentes', 'estou-sentindo-uma-treta', 'xp', 2500),
  c('patente-zap', 'A Negociação do Fogão', 'Chegou à patente Tio do Zap.', '💬', 'epica', 'patentes', 'fogao-whatsapp-audio-compra-venda', 'xp', 10000),
  c('patente-viral', 'Menos a Luiza, Que Está no Canadá', 'Chegou à patente Viral nacional.', '✈️', 'lendaria', 'patentes', 'luiza-esta-no-canada', 'xp', 22000),
  c('patente-lenda', 'Stefhany Absoluta', 'Chegou à última patente: Lenda da internet.', '🚗', 'mitica', 'patentes', 'stefhany-crossfox', 'xp', 60000),
  c('mod-1', 'Carimbo Miguel', 'Acertou a primeira decisão na Moderação.', '📮', 'rara', 'patentes', 'carimbo-miguel', 'mod_certas', 1),
  c('mod-25', 'Para, Para, Para!', 'Acertou 25 decisões na Moderação.', '✋', 'epica', 'patentes', 'joao-kleber-para-para-para', 'mod_certas', 25),
  c('mod-100', 'Isso É uma Vergonha!', 'Acertou 100 decisões na Moderação.', '📰', 'lendaria', 'patentes', 'boris-casoy-isso-e-uma-vergonha', 'mod_certas', 100),
  // ---- secretas ----
  c('todos-anos-fim', 'Ficamos Fechado Dentro do Supermercado', 'Rolou até o fim da lista com os memes de todos os anos.', '🛒', 'epica', 'secretas', 'ficamos-fechado-dentro-do-supermercado', 'todos_anos_fim', 1, S),
  c('pagina-404', 'Drake, Cadê a Porta?', 'Achou a página que não existe (erro 404).', '🚪', 'rara', 'secretas', 'drake-josh-drake-cade-a-porta', 'pagina404', 1, S),
  c('madrugada', 'Nunca Mais Eu Vou Dormir', 'Começou o dia no museu entre meia-noite e 5 da manhã.', '🌙', 'rara', 'secretas', 'joao-brasil-michael-douglas-nunca-mais-eu-vou-dormir', 'madrugada', 1, S),
  c('jujubas-10', 'Cadê a Teté? Sumiu!', 'Achou a jujuba escondida 10 vezes.', '🍬', 'epica', 'secretas', 'sumiu-cade-cadeatete-tete', 'jujubas', 10, S),
  c('konami', 'PlayStation!', 'Fez o código secreto dos videogames, no teclado ou no controle do Zapeando.', '🎮', 'epica', 'secretas', 'yudi-playstation', 'konami', 1, S),
  c('todas-raridades', 'Eu Vou Matar o Picomon', 'Tem ao mesmo tempo figurinhas das 6 raridades.', '🐉', 'lendaria', 'secretas', 'eu-vou-matar-o-pokemon', 'raridades', 6, S),
  c('jujuba-1', 'Morango do Amor', 'Achou a jujuba escondida pela primeira vez.', '🍓', 'comum', 'secretas', 'morango-do-amor', 'jujubas', 1, S),
  c('noturno', 'O Lobisomem de Joanópolis', 'Apagou a luz: ligou o modo noturno.', '🐺', 'comum', 'secretas', 'lobisomem-de-joanopolis', 'noturno', 1, S),
  c('memes-42', '42', 'Assistiu 42 memes novos num dia só. É a resposta para tudo.', '🌌', 'epica', 'secretas', 'meme-42', 'memes_dia', 42, S),
  c('busca-vazia', 'Cadê o Richard?', 'Procurou uma coisa que não existe no acervo.', '🔍', 'comum', 'secretas', 'cade-o-richard', 'busca_vazia', 1, S),
  c('parado-10', 'Tartaruga da Brahma', 'Ficou 10 minutos parado na mesma página, sem mexer em nada.', '🐢', 'rara', 'secretas', 'tartaruga-da-brahma', 'parado', 1, S),
  // ---- Pixel Meme (o jogo de adivinhar o meme pelos pixels, que vai entrar na Memepédia): EM BREVE, bloqueadas para todos ----
  c('pixel-1', 'Raio X Scanner', 'Acertou o primeiro meme no Pixel Meme.', '🩻', 'comum', 'pixelmeme', 'raio-x-scanner', 'pixel_acertos', 1, EB),
  c('pixel-partidas-10', 'Tá Tranquilo, Tá Favorável', 'Jogou 10 partidas do Pixel Meme.', '🕹️', 'rara', 'pixelmeme', 'ta-tranquilo-ta-favoravel', 'pixel_partidas', 10, EB),
  c('pixel-zerou', 'Como Você É Burro, Cara!', 'Errou todas as 7 rodadas de uma partida do Pixel Meme.', '🫏', 'rara', 'pixelmeme', 'caetano-como-voce-e-burro', 'pixel_zerou', 1, EB),
  c('pixel-sem-zoom', 'Não É Feitiçaria, É Tecnologia', 'Acertou um meme no Pixel Meme sem usar o Zoom-out.', '🔍', 'epica', 'pixelmeme', 'nao-e-feiticaria-e-tecnologia', 'pixel_sem_zoom', 1, EB),
  c('pixel-acertos-100', 'Oto Patamar', 'Acertou 100 memes no Pixel Meme.', '📈', 'epica', 'pixelmeme', 'bruno-henrique-oto-patamar', 'pixel_acertos', 100, EB),
  c('pixel-perfeita', 'Que Tiro Foi Esse?', 'Acertou as 7 rodadas de uma partida do Pixel Meme.', '🎯', 'lendaria', 'pixelmeme', 'que-tiro-foi-esse', 'pixel_perfeitas', 1, EB),
  c('pixel-top10', 'O Pai Tá On', 'Entrou no top 10 do ranking do Pixel Meme.', '🏅', 'mitica', 'pixelmeme', 'o-pai-ta-on', 'pixel_top10', 1, EB),
  // ---- o topo: todas as outras ----
  c('platina', 'Cid Cidoso', 'Desbloqueou todas as outras conquistas do museu.', '💎', 'mitica', 'especial', 'mauricio-cid-nao-salvo-jornal-da-globo', 'outras', 0)
];
// a platina pede todas as outras (menos as que ainda estão em breve)
CONQUISTAS.find((x) => x.id === 'platina').meta = CONQUISTAS.filter((x) => x.id !== 'platina' && !x.em_breve).length;

export const POR_ID = new Map(CONQUISTAS.map((x) => [x.id, x]));
export const cumpre = (x, m) => !x.em_breve && Number(m[x.metrica] || 0) >= x.meta;
