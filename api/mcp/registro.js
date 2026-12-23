// Registro das ferramentas do MCP: FONTE ÚNICA de nome, escopo, descrição e parâmetros. O llms.txt (aba MCP do painel) e o
// tools/list do endpoint /mcp saem daqui, então a documentação nunca fica desatualizada. `ativa: false` = ainda não existe
// no servidor (não aparece no llms.txt nem no tools/list).
export const FERRAMENTAS = [
  { nome: 'listar_referencias', escopo: 'ler', ativa: true,
    resumo: 'Lista os valores válidos: categorias, eras, coleções, raridades e limites. Chame antes de criar algo, para não inventar valor.', params: {} },
  { nome: 'buscar_memes', escopo: 'ler', ativa: true,
    resumo: 'Busca memes por texto, ano, categoria ou situação (publicado, oculto, removido). Paginado.',
    params: { busca: { tipo: 'texto', descricao: 'trecho do título' }, ano: { tipo: 'inteiro' }, categoria: { tipo: 'texto' }, status: { tipo: 'texto', descricao: 'publicado | oculto | removido' }, limite: { tipo: 'inteiro', descricao: 'até 50' }, offset: { tipo: 'inteiro' } } },
  { nome: 'obter_meme', escopo: 'ler', ativa: true,
    resumo: 'Obtém os dados completos de um meme pelo id, incluindo a lista de mídias anexadas ordenadas.',
    params: { id: { tipo: 'texto', obrigatorio: true, descricao: 'id do meme (slug a-z, 0-9 e hífen)' } } },
  { nome: 'conferir_duplicado', escopo: 'ler', ativa: true,
    resumo: 'Confere se um link ou título já existe no acervo ou na fila de envios. Use sempre antes de criar_meme.',
    params: { url: { tipo: 'texto', descricao: 'link do vídeo ou da imagem' }, titulo: { tipo: 'texto' } } },
  { nome: 'criar_meme', escopo: 'escrever', ativa: true,
    resumo: 'Cria um meme como rascunho oculto. Com o escopo publicar e publicar=true, já entra publicado. Recusa duplicado, salvo forcar=true.',
    params: {
      id: { tipo: 'texto', obrigatorio: true, descricao: 'slug a-z, 0-9 e hífen' },
      titulo: { tipo: 'texto', obrigatorio: true },
      ano: { tipo: 'inteiro', obrigatorio: true },
      categoria: { tipo: 'texto', obrigatorio: true },
      tipo: { tipo: 'texto', descricao: 'video | foto (padrão video)' },
      data: { tipo: 'texto', descricao: 'AAAA-MM-DD' },
      emoji: { tipo: 'texto' },
      descricao: { tipo: 'texto' },
      autor: { tipo: 'texto' },
      duracao: { tipo: 'inteiro', descricao: 'em segundos' },
      youtube_id: { tipo: 'texto', descricao: '11 caracteres ou link do YouTube (link com ?t=1m30s preenche inicio)' },
      inicio: { tipo: 'inteiro', descricao: 'segundo em que o vídeo começa (opcional)' },
      fim: { tipo: 'inteiro', descricao: 'segundo em que o meme acaba e o player para (opcional; depois do inicio)' },
      vertical: { tipo: 'booleano', descricao: 'true = vídeo em pé (TikTok/Shorts/Reels/Kwai); false = deitado; omita para o site decidir' },
      cuidado_tipo: { tipo: 'texto', descricao: 'selo de cuidado (conteúdo preconceituoso ou +18): racismo, lgbtfobia, machismo, capacitismo, xenofobia, intolerancia_religiosa, gordofobia, etarismo, suicidio ou adulto (+18); null tira o selo' },
      cuidado_nota: { tipo: 'texto', descricao: 'por que este meme tem o selo, em 1 ou 2 frases (opcional)' },
      video_url: { tipo: 'texto', descricao: 'link do post com vídeo no X, Instagram, TikTok ou Facebook (quando não está no YouTube)' },
      publicar: { tipo: 'booleano', descricao: 'só com o escopo publicar' },
      forcar: { tipo: 'booleano', descricao: 'ignora aviso de duplicado' }
    } },
  { nome: 'editar_meme', escopo: 'escrever', ativa: true,
    resumo: 'Altera campos de um meme existente (mesma validação do painel).',
    params: {
      id: { tipo: 'texto', obrigatorio: true },
      versao_de: { tipo: 'texto', descricao: 'id do meme original, quando este é uma versão dele (funk, remix, paródia…). Vazio desliga' },
      versao_tipo: { tipo: 'texto', descricao: 'funk | remix | parodia | dublagem | cover | montagem | outra' },
      titulo: { tipo: 'texto' },
      ano: { tipo: 'inteiro' },
      data: { tipo: 'texto', descricao: 'AAAA-MM-DD' },
      categoria: { tipo: 'texto' },
      tipo: { tipo: 'texto', descricao: 'video | foto' },
      emoji: { tipo: 'texto' },
      descricao: { tipo: 'texto' },
      autor: { tipo: 'texto' },
      duracao: { tipo: 'inteiro', descricao: 'em segundos' },
      youtube_id: { tipo: 'texto', descricao: '11 caracteres ou link do YouTube (link com ?t=1m30s preenche inicio)' },
      inicio: { tipo: 'inteiro', descricao: 'segundo em que o vídeo começa (opcional)' },
      fim: { tipo: 'inteiro', descricao: 'segundo em que o meme acaba e o player para (opcional; depois do inicio)' },
      vertical: { tipo: 'booleano', descricao: 'true = vídeo em pé (TikTok/Shorts/Reels/Kwai); false = deitado; omita para o site decidir' },
      cuidado_tipo: { tipo: 'texto', descricao: 'selo de cuidado (conteúdo preconceituoso ou +18): racismo, lgbtfobia, machismo, capacitismo, xenofobia, intolerancia_religiosa, gordofobia, etarismo, suicidio ou adulto (+18); null tira o selo' },
      cuidado_nota: { tipo: 'texto', descricao: 'por que este meme tem o selo, em 1 ou 2 frases (opcional)' },
      video_url: { tipo: 'texto', descricao: 'link do post com vídeo no X, Instagram, TikTok ou Facebook (quando não está no YouTube)' },
      video_corte: { tipo: 'texto', descricao: 'post do X sem arquivo do vídeo: área do vídeo no post oficial de 550px, objeto { y, h, H, x?, w? } (topo, altura do vídeo, altura do post e, se o vídeo for vertical, esquerda e largura); null = automático' }
    } },
  { nome: 'publicar_meme', escopo: 'publicar', ativa: true,
    resumo: 'Muda um meme de oculto para publicado.', params: { id: { tipo: 'texto', obrigatorio: true } } },
  { nome: 'ocultar_meme', escopo: 'publicar', ativa: true,
    resumo: 'Muda um meme de publicado para oculto.', params: { id: { tipo: 'texto', obrigatorio: true, descricao: 'id do meme (slug a-z, 0-9 e hífen)' } } },
  { nome: 'anexar_midia', escopo: 'escrever', ativa: true,
    resumo: 'Anexa uma imagem (jpeg, png ou webp, até 5 MB) a um meme existente. Informe exatamente um entre url (link público, baixado pelo servidor) e base64 (só imagens pequenas, até uns 700 KB, por causa do limite de 1 MB da requisição).',
    params: { id: { tipo: 'texto', obrigatorio: true, descricao: 'id do meme' }, url: { tipo: 'texto', descricao: 'link público http/https da imagem (portas 80 e 443)' }, base64: { tipo: 'texto', descricao: 'conteúdo da imagem em base64' }, credito_por: { tipo: 'texto', descricao: 'quem fez a imagem (até 120 caracteres)' }, credito_url: { tipo: 'texto', descricao: 'link da fonte/crédito' }, nome: { tipo: 'texto', descricao: 'nome da versão (até 40), para os remixes de um meme de imagem: a 1ª imagem é a original' } } },
  { nome: 'remover_midia', escopo: 'escrever', ativa: true,
    resumo: 'Remove uma mídia de um meme existente. Apaga a mídia do banco e, se for arquivo no armazenamento sem outros usos, apaga o arquivo.',
    params: { id: { tipo: 'texto', obrigatorio: true, descricao: 'id do meme' }, midia_id: { tipo: 'inteiro', obrigatorio: true, descricao: 'id da mídia' } } },
  { nome: 'criar_carta', escopo: 'escrever', ativa: true,
    resumo: 'Cria uma carta no fim de uma coleção, ligada ou não a um meme.',
    params: {
      colecao_id: { tipo: 'texto', obrigatorio: true },
      nome: { tipo: 'texto', obrigatorio: true },
      raridade: { tipo: 'texto', obrigatorio: true },
      emoji: { tipo: 'texto' },
      meme_id: { tipo: 'texto' }
    } },
  { nome: 'buscar_cartas', escopo: 'ler', ativa: true,
    resumo: 'Busca cartas do álbum por parte do nome e/ou coleção, na ordem das coleções. Devolve id (ex.: plataformas-2), coleção, número, nome, raridade, meme ligado e a imagem atual. Use sem_imagem para achar as que ainda não têm arte.',
    params: {
      busca: { tipo: 'texto', descricao: 'parte do nome da carta (até 60 caracteres)' },
      colecao_id: { tipo: 'texto', descricao: 'id da coleção (ver listar_referencias), ex.: plataformas' },
      sem_imagem: { tipo: 'booleano', descricao: 'true: só cartas sem imagem' },
      limite: { tipo: 'inteiro', descricao: '1 a 50 (padrão 20)' }
    } },
  { nome: 'editar_carta', escopo: 'escrever', ativa: true,
    resumo: 'Edita uma carta existente: nome, emoji, raridade, meme ligado e a imagem. Para a imagem informe só um entre imagem_url (link público http/https, baixado pelo servidor) e imagem_base64 (só imagens pequenas, até uns 700 KB) ou remover_imagem. A imagem é reduzida (800 px) e convertida para WebP; o álbum e o perfil passam a mostrá-la.',
    params: {
      id: { tipo: 'texto', obrigatorio: true, descricao: 'id da carta, ex.: plataformas-2 (use buscar_cartas)' },
      nome: { tipo: 'texto' },
      emoji: { tipo: 'texto' },
      raridade: { tipo: 'texto', descricao: 'Comum, Relevante, Raro, Relíquia, Lendário ou Mítico' },
      meme_id: { tipo: 'texto', descricao: 'id do meme ligado; vazio desliga' },
      imagem_url: { tipo: 'texto', descricao: 'link público http/https da imagem (portas 80 e 443)' },
      imagem_base64: { tipo: 'texto', descricao: 'conteúdo da imagem em base64' },
      remover_imagem: { tipo: 'booleano', descricao: 'true: tira a imagem da carta' }
    } },
  { nome: 'obter_memepedia', escopo: 'ler', ativa: true,
    resumo: 'Devolve o verbete da Memepédia de um meme: o texto publicado de cada campo (origem, porque, hoje, curiosidades), as edições pendentes na fila (com id) e os campos que ainda faltam.',
    params: { id: { tipo: 'texto', obrigatorio: true, descricao: 'id do meme (slug a-z, 0-9 e hífen)' } } },
  { nome: 'escrever_memepedia', escopo: 'escrever', ativa: true,
    resumo: 'Escreve o texto de um campo do verbete de um meme. Por padrão entra na fila da moderação (pendente). Com o escopo publicar e publicar=true entra já publicado e substitui o texto atual do campo. Cite sempre a fonte (link).',
    params: {
      id: { tipo: 'texto', obrigatorio: true, descricao: 'id do meme' },
      campo: { tipo: 'texto', obrigatorio: true, descricao: 'origem | porque | hoje | curiosidades' },
      texto: { tipo: 'texto', obrigatorio: true, descricao: 'de 10 a 2000 caracteres' },
      fonte: { tipo: 'texto', descricao: 'link http/https da fonte (até 300 caracteres)' },
      publicar: { tipo: 'booleano', descricao: 'só com o escopo publicar' }
    } },
  { nome: 'moderar_memepedia', escopo: 'publicar', ativa: true,
    resumo: 'Aprova, recusa ou devolve à fila uma edição da Memepédia. O id da edição vem de obter_memepedia (pendentes).',
    params: {
      edicao_id: { tipo: 'inteiro', obrigatorio: true, descricao: 'id da edição' },
      status: { tipo: 'texto', obrigatorio: true, descricao: 'aprovado | recusado | pendente' }
    } }
];

export const ativas = () => FERRAMENTAS.filter((f) => f.ativa);

const TIPO_MAP = {
  texto: 'string',
  inteiro: 'integer',
  booleano: 'boolean'
};

export function schemaDe(ferramenta) {
  const properties = {};
  const required = [];
  for (const [nome, p] of Object.entries(ferramenta.params || {})) {
    const prop = { type: TIPO_MAP[p.tipo] || 'string' };
    if (p.descricao) prop.description = p.descricao;
    properties[nome] = prop;
    if (p.obrigatorio) required.push(nome);
  }
  const s = {
    type: 'object',
    properties,
    additionalProperties: false
  };
  if (required.length) s.required = required;
  return s;
}
