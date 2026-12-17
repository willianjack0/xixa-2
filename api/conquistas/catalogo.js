// Catálogo das conquistas. Cada uma leva o nome de um meme do acervo e uma regra simples: métrica >= meta.
// As métricas são contadas no servidor (servico.js). As de exploração (memes assistidos, verbetes lidos, anos da
// linha do tempo, perfis visitados, página 404 e código secreto) vêm de marcas que o site manda (POST /api/conquistas/evento),
// validadas no servidor; como não dão prêmio, não há o que ganhar trapaceando.
//  raridade: comum < rara < épica < lendária < mítica (quanto mais rara, mais bonita e mais longa a animação)
//  grupo: album | trocas | comunidade | exploracao | frequencia | secretas | especial
//  meme: id do verbete da Memepédia que deu nome à conquista
//  secreta: até ganhar, aparece como "???"
//  em_breve: aparece na lista, bloqueada para todos, e ninguém ganha ainda (a métrica não existe). Fica de fora da platina.
//    Para lançar: tire o em_breve e passe a contar a métrica em servico.js.
// Nunca reaproveite um id: ele fica gravado em conquistas_usuario.
export const RARIDADES = ['comum', 'rara', 'epica', 'lendaria', 'mitica'];
export const GRUPOS = ['album', 'trocas', 'comunidade', 'exploracao', 'frequencia', 'pixelmeme', 'secretas', 'especial'];

const c = (id, nome, desc, emoji, raridade, grupo, meme, metrica, meta = 1, extra = {}) => ({ id, nome, desc, emoji, raridade, grupo, meme, metrica, meta, ...extra });
const S = { secreta: true };
const EB = { em_breve: true };

export const CONQUISTAS = [
  // ---- álbum ----
  c('primeiro-pacote', 'Para a Nossa Alegria', 'Abriu o primeiro pacote de figurinhas.', '🎁', 'comum', 'album', 'para-nossa-alegria', 'pacotes', 1),
  c('pacotes-25', 'Tá Pegando Fogo, Bicho!', 'Abriu 25 pacotes de figurinhas.', '🔥', 'rara', 'album', 'faustao-churrasqueira', 'pacotes', 25),
  c('pacotes-100', 'Vai Ganhar. Vai Perder.', 'Abriu 100 pacotes de figurinhas.', '🎰', 'epica', 'album', 'vai-ganhar-vai-perder', 'pacotes', 100),
  c('figurinhas-50', 'Birl!', 'Juntou 50 figurinhas diferentes.', '💪', 'comum', 'album', 'bambam-birl', 'distintas', 50),
  c('figurinhas-150', 'Aqui Tem Coragem!', 'Juntou 150 figurinhas diferentes.', '🤠', 'rara', 'album', 'serjao-berranteiro', 'distintas', 150),
  c('figurinhas-400', 'O Rei do Camarote', 'Juntou 400 figurinhas diferentes.', '🍾', 'epica', 'album', 'rei-do-camarote', 'distintas', 400),
  c('favorita', 'Meu Ursinho', 'Escolheu a figurinha favorita do perfil.', '💖', 'comum', 'album', 'meu-ursinho-idolos', 'favorita', 1),
  c('colecao-1', 'Acertou, Mizerávi!', 'Completou a primeira coleção do álbum.', '🎯', 'rara', 'album', 'acertou-mizeravi', 'colecoes', 1),
  c('colecao-4', 'É Tetra!', 'Completou 4 coleções do álbum.', '🏆', 'epica', 'album', 'galvao-e-tetra', 'colecoes', 4),
  c('colecoes-todas', 'A Vida Presta!', 'Completou todas as coleções do álbum.', '🌟', 'mitica', 'album', 'fernanda-torres-a-vida-presta', 'colecoes_todas', 1),
  c('lendaria', 'Uepa!', 'Tirou a primeira figurinha Lendária.', '✨', 'rara', 'album', 'ratinho-uepa', 'lendaria', 1),
  c('mitica', 'Olha Ela!', 'Tirou a primeira figurinha Mítica.', '🦄', 'lendaria', 'album', 'olha-ela-ana-paula', 'mitica', 1),
  c('moedas-1000', 'Sou Rica!', 'Teve 1.000 moedas guardadas ao mesmo tempo.', '💰', 'epica', 'album', 'sou-rica-norma', 'moedas', 1000),
  // ---- trocas ----
  c('troca-1', 'Quer Pagar Quanto?', 'Fez a primeira troca de figurinhas.', '🤝', 'comum', 'trocas', 'casas-bahia-quer-pagar-quanto', 'trocas', 1),
  c('trocas-10', 'Receba!', 'Fez 10 trocas de figurinhas.', '📦', 'rara', 'trocas', 'luva-de-pedreiro-receba', 'trocas', 10),
  c('trocas-50', 'Cê É o Bichão Mesmo', 'Fez 50 trocas de figurinhas.', '😎', 'epica', 'trocas', 'ce-e-o-bichao', 'trocas', 50),
  // ---- perfil e comunidade ----
  c('publicou', 'Meu Nome É Júlia!', 'Fez o primeiro compartilhamento no perfil.', '📸', 'comum', 'comunidade', 'meu-nome-e-julia', 'publicacoes', 1),
  c('visual', 'Cabeleleila Leila', 'Trocou o visual do perfil.', '💇', 'comum', 'comunidade', 'cabeleleila-leila', 'visual', 1),
  c('perfis-10', 'Você Conhece o Mario?', 'Visitou o perfil de 10 colecionadores.', '👀', 'comum', 'comunidade', 'voce-conhece-mario', 'perfis', 10),
  c('recados-10', 'Alô, Alô, Graças a Deus!', 'Deixou 10 recados em perfis de outras pessoas.', '📣', 'comum', 'comunidade', 'ines-brasil', 'recados', 10),
  c('comentarios-10', 'Meça Suas Palavras, Parça!', 'Fez 10 comentários nos memes.', '💬', 'comum', 'comunidade', 'mc-brinquedo-meca-suas-palavras', 'comentarios', 10),
  c('votos-20', 'Classificando as Divas', 'Avaliou 20 memes.', '⭐', 'comum', 'comunidade', 'ladygaga-rihanna-katyperry-madonna-beyonce', 'votos', 20),
  c('link-aprovado', 'Sônia, Você Tá no YouTube!', 'Sugeriu um link de vídeo que foi aprovado.', '📺', 'rara', 'comunidade', 'sonia-no-youtube', 'links', 1),
  c('memepedia-1', 'Raciocínio Racional', 'Teve o primeiro texto publicado na Memepédia.', '📖', 'rara', 'comunidade', 'raciocinio-racional', 'memepedia', 1),
  c('envio-aprovado', 'Vocês Vão Ter Que Me Engolir', 'Teve o primeiro meme aprovado no acervo.', '📼', 'epica', 'comunidade', 'zagallo-vao-ter-que-me-engolir', 'envios', 1),
  c('memepedia-25', 'Charles Henriquepédia', 'Teve 25 textos publicados na Memepédia.', '🎓', 'lendaria', 'comunidade', 'charles-henriquepedia', 'memepedia', 25),
  c('envios-5', 'Me Dá Ibagens!', 'Teve 5 memes aprovados no acervo.', '👑', 'lendaria', 'comunidade', 'datena-me-da-imagens', 'envios', 5),
  // ---- exploração ----
  c('memes-25', 'Pipoca com Sal', 'Assistiu 25 memes diferentes.', '🍿', 'comum', 'exploracao', 'pipoca-com-sal-palhaco-cacarola', 'memes', 25),
  c('memes-100', 'Taca-le Pau Nesse Carrinho!', 'Assistiu 100 memes diferentes.', '🛒', 'rara', 'exploracao', 'taca-le-pau-marcos', 'memes', 100),
  c('memes-300', 'Bora Bill', 'Assistiu 300 memes diferentes.', '🏁', 'epica', 'exploracao', 'bora-bill', 'memes', 300),
  c('verbetes-10', 'É Muito Importante Estudar!', 'Leu 10 verbetes da Memepédia.', '📚', 'comum', 'exploracao', 'anitta-importante-estudar', 'verbetes', 10),
  c('verbetes-50', 'Filósofo Piton', 'Leu 50 verbetes da Memepédia.', '🦉', 'rara', 'exploracao', 'filosofo-piton', 'verbetes', 50),
  c('verbetes-200', 'Cérebro Expandindo', 'Leu 200 verbetes da Memepédia.', '🧠', 'epica', 'exploracao', 'cerebro-expandindo', 'verbetes', 200),
  c('linha-completa', 'Onde É Que Eu Tô?', 'Passou por todos os anos da linha do tempo.', '🗺️', 'epica', 'exploracao', 'aonde-e-que-eu-to-sertaozinho', 'linha', 1),
  // ---- frequência ----
  c('sequencia-3', 'Fala Zezé, Bom Dia!', 'Entrou no museu 3 dias seguidos.', '☕', 'comum', 'frequencia', 'fala-zeze-bom-dia', 'sequencia', 3),
  c('sequencia-7', 'Tô Triste Não, Tô Feliz!', 'Entrou no museu 7 dias seguidos.', '📅', 'rara', 'frequencia', 'to-triste-nao-to-feliz', 'sequencia', 7),
  c('dias-50', 'Graças a Deus Hoje É Sexta-Feira', 'Visitou o museu em 50 dias diferentes.', '☀️', 'rara', 'frequencia', 'chico-pinheiro-sexta-feira', 'dias', 50),
  c('sequencia-30', 'Vai, Filhão!', 'Entrou no museu 30 dias seguidos.', '🏃', 'epica', 'frequencia', 'vai-filhao', 'sequencia', 30),
  c('sequencia-100', 'Não É Feitiçaria, É Tecnologia', 'Entrou no museu 100 dias seguidos.', '🔮', 'mitica', 'frequencia', 'nao-e-feiticaria-e-tecnologia', 'sequencia', 100),
  // ---- mais conquistas (dez/2026): o site todo ----
  c('pacotes-250', 'Que Show da Xuxa É Esse?!', 'Abriu 250 pacotes de figurinhas.', '🎪', 'lendaria', 'album', 'que-show-da-xuxa-e-esse', 'pacotes', 250),
  c('figurinhas-250', 'Tá Tranquilo, Tá Favorável', 'Juntou 250 figurinhas diferentes.', '😌', 'rara', 'album', 'ta-tranquilo-ta-favoravel', 'distintas', 250),
  c('moedas-5000', 'Chico Moedas', 'Teve 5.000 moedas guardadas ao mesmo tempo.', '🪙', 'lendaria', 'album', 'chico-moedas', 'moedas', 5000),
  c('mesa', 'Festa no Apê', 'Abriu o álbum expandido na mesa.', '🛋️', 'comum', 'album', 'festa-no-ape', 'mesa', 1),
  c('trocas-100', 'Pedala, Robinho!', 'Fez 100 trocas de figurinhas.', '⚽', 'lendaria', 'trocas', 'pedala-robinho', 'trocas', 100),
  c('publicou-10', 'Beijinho no Ombro', 'Fez 10 compartilhamentos no perfil.', '💋', 'rara', 'comunidade', 'beijinho-no-ombro', 'publicacoes', 10),
  c('recados-50', 'Senta Lá, Cláudia!', 'Deixou 50 recados em perfis de outras pessoas.', '🪑', 'rara', 'comunidade', 'senta-la-claudia', 'recados', 50),
  c('comentarios-50', 'É Complicado Isso Aí, Cara', 'Fez 50 comentários nos memes.', '🗨️', 'rara', 'comunidade', 'e-complicado-isso-ai-cara', 'comentarios', 50),
  c('votos-100', 'Não Gostei, Amei', 'Avaliou 100 memes.', '😍', 'rara', 'comunidade', 'nao-gostei-amei', 'votos', 100),
  c('perfis-50', 'Senhora? Senhora!', 'Visitou o perfil de 50 colecionadores.', '🚪', 'rara', 'comunidade', 'senhora-senhora', 'perfis', 50),
  c('links-5', 'Caneta Azul', 'Sugeriu 5 links de vídeo que foram aprovados.', '🖊️', 'epica', 'comunidade', 'caneta-azul', 'links', 5),
  c('anos-10', 'Indo Ali', 'Passou por 10 anos da linha do tempo.', '🚶', 'comum', 'exploracao', 'indo-ali', 'anos', 10),
  c('decadas', 'Toguro: Em Pleno 2022...', 'Visitou as quatro décadas da Memepédia.', '🕰️', 'rara', 'exploracao', 'toguro-em-pleno-2022', 'decadas', 4),
  c('aleatorio-20', 'A Vida É uma Caixinha de Surpresas', 'Jogou o dado do meme aleatório e caiu em 20 memes diferentes.', '🎲', 'rara', 'exploracao', 'joseph-climber', 'aleatorio', 20),
  c('ala-lgbt', 'Uns Bons Drinques', 'Entrou na ala LGBTQIAPN+ do museu.', '🏳️‍🌈', 'comum', 'exploracao', 'luisa-marilac-bons-drinques', 'ala', 1),
  c('categorias-5', 'Aonde É Que Eu Tô?', 'Abriu 5 categorias diferentes na página inicial.', '🧭', 'rara', 'exploracao', 'aonde-e-que-eu-to-sertaozinho', 'categorias', 5),
  c('compartilhou', 'Gemidão do WhatsApp', 'Mandou a primeira imagem do museu para os amigos (copiou, baixou ou compartilhou a arte).', '📲', 'comum', 'comunidade', 'gemidao-do-whatsapp', 'compartilhou', 1),
  c('sobre', 'Quem Não Tem Dinheiro Conta História', 'Leu a história do Não Salvo em Sobre o projeto.', '📜', 'comum', 'exploracao', 'paulinho-gogo-conta-historia', 'sobre', 1),
  c('dias-100', 'Aguardem Mais 72 Horas', 'Visitou o museu em 100 dias diferentes.', '⏳', 'epica', 'frequencia', 'aguardem-72-horas', 'dias', 100),
  c('dias-365', 'Hoje É Dia de Rock, Bebê!', 'Visitou o museu em 365 dias diferentes.', '🎸', 'mitica', 'frequencia', 'hoje-e-dia-de-rock-bebe', 'dias', 365),
  // ---- secretas ----
  c('pagina-404', 'Cadê o Chinelo?', 'Achou a página que não existe (erro 404).', '🩴', 'rara', 'secretas', 'cade-o-chinelo', 'pagina404', 1, S),
  c('madrugada', 'Que Viagem É Essa, Véi?', 'Começou o dia no museu entre meia-noite e 5 da manhã.', '🌙', 'rara', 'secretas', 'que-viagem-e-essa-vei', 'madrugada', 1, S),
  c('jujubas-10', 'Cadê a Teté? Sumiu!', 'Achou a jujuba escondida 10 vezes.', '🍬', 'epica', 'secretas', 'sumiu-cade-cadeatete-tete', 'jujubas', 10, S),
  c('konami', 'PlayStation!', 'Digitou o código secreto dos videogames.', '🎮', 'epica', 'secretas', 'yudi-playstation', 'konami', 1, S),
  c('todas-raridades', 'Eu Vou Matar o Picomon', 'Tem ao mesmo tempo figurinhas das 6 raridades.', '🐉', 'lendaria', 'secretas', 'eu-vou-matar-o-pokemon', 'raridades', 6, S),
  c('jujuba-1', 'Morango do Amor', 'Achou a jujuba escondida pela primeira vez.', '🍓', 'comum', 'secretas', 'morango-do-amor', 'jujubas', 1, S),
  c('noturno', 'O Lobisomem de Joanópolis', 'Apagou a luz: ligou o modo noturno.', '🐺', 'comum', 'secretas', 'lobisomem-de-joanopolis', 'noturno', 1, S),
  // ---- Pixel Meme (o jogo de adivinhar o meme pelos pixels, que vai entrar na Memepédia): EM BREVE, bloqueadas para todos ----
  c('pixel-1', 'Datena: Me Dá Imagens!', 'Acertou o primeiro meme no Pixel Meme.', '🖼️', 'comum', 'pixelmeme', 'datena-me-da-imagens', 'pixel_acertos', 1, EB),
  c('pixel-partidas-10', 'Tá Tranquilo, Tá Favorável', 'Jogou 10 partidas do Pixel Meme.', '🕹️', 'rara', 'pixelmeme', 'ta-tranquilo-ta-favoravel', 'pixel_partidas', 10, EB),
  c('pixel-zerou', 'Como Você É Burro, Cara!', 'Errou todas as 7 rodadas de uma partida do Pixel Meme.', '🫏', 'rara', 'pixelmeme', 'caetano-como-voce-e-burro', 'pixel_zerou', 1, EB),
  c('pixel-sem-zoom', 'Não É Feitiçaria, É Tecnologia', 'Acertou um meme no Pixel Meme sem usar o Zoom-out.', '🔍', 'epica', 'pixelmeme', 'nao-e-feiticaria-e-tecnologia', 'pixel_sem_zoom', 1, EB),
  c('pixel-acertos-100', 'Oto Patamar', 'Acertou 100 memes no Pixel Meme.', '📈', 'epica', 'pixelmeme', 'bruno-henrique-oto-patamar', 'pixel_acertos', 100, EB),
  c('pixel-perfeita', 'Que Tiro Foi Esse?', 'Acertou as 7 rodadas de uma partida do Pixel Meme.', '🎯', 'lendaria', 'pixelmeme', 'que-tiro-foi-esse', 'pixel_perfeitas', 1, EB),
  c('pixel-top10', 'O Pai Tá On', 'Entrou no top 10 do ranking do Pixel Meme.', '🏅', 'mitica', 'pixelmeme', 'o-pai-ta-on', 'pixel_top10', 1, EB),
  // ---- o topo: todas as outras ----
  c('platina', 'Ednaldo Pereira', 'Desbloqueou todas as outras conquistas do museu.', '💎', 'mitica', 'especial', 'ednaldo-pereira', 'outras', 0)
];
// a platina pede todas as outras (menos as que ainda estão em breve)
CONQUISTAS.find((x) => x.id === 'platina').meta = CONQUISTAS.filter((x) => x.id !== 'platina' && !x.em_breve).length;

export const POR_ID = new Map(CONQUISTAS.map((x) => [x.id, x]));
export const cumpre = (x, m) => !x.em_breve && Number(m[x.metrica] || 0) >= x.meta;
