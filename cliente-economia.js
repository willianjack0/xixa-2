// Cliente da API (economia e sessão). Carregado no <head>, depois de gate.js, antes de common.js.
// - fetch com cookie de sessão (same-origin), JSON e header X-CSRF vindo de GET /api/eu (em cache; renova em 403).
// - erros normalizados: a promessa rejeita com { status, erro } (status 0 = sem conexão).
// - 401: manda para /entrar.html?voltar=<página>, EXCETO no modo convidado (localStorage.ns_convidado="1"): aí não redireciona
//   (sem laço) e o chamador decide o que mostrar. 402, 429 e 503 mostram um aviso (toast) claro.
// - sessão válida em GET /api/eu apaga a marca de convidado (quem logou volta ao fluxo normal).
// Passe { silencioso: true } no último argumento para não mostrar o aviso (o erro continua sendo lançado).
(function () {
  var csrf = null;
  var redirecionando = false;

  function aviso(msg) { if (typeof toast === 'function') toast(msg, 3600); }

  // o Sobre é aberto a quem ainda não entrou (atalho da tela de login): lá o 401 não redireciona, como no modo convidado
  function paginaAberta() { return /^\/sobre(\.html)?$/.test(location.pathname); }
  function convidado() { if (paginaAberta()) return true; try { return localStorage.getItem('ns_convidado') === '1'; } catch (e) { return false; } }
  function limparConvidado() { try { localStorage.removeItem('ns_convidado'); } catch (e) { /* sem storage */ } }

  function irParaEntrar() {
    if (convidado() || redirecionando || window.NS_INDO_ENTRAR) return;
    redirecionando = true;
    var vai = location.pathname + location.search + location.hash;
    location.replace('/entrar.html?voltar=' + encodeURIComponent(vai));
  }

  function erro(status, texto) { return { status: status, erro: texto || 'erro inesperado' }; }

  // o que a página já pediu no <head> (CEDO) serve uma vez; depois, ou se falhou, pede de novo
  window.cedo = function (u, o) {
    var p = window.CEDO && window.CEDO[u];
    if (!p) return fetch(u, o);
    delete window.CEDO[u];
    return p.then(function (r) { return r && r.ok ? r : fetch(u, o); });
  };

  async function bruto(metodo, caminho, corpo, comCsrf) {
    var headers = { Accept: 'application/json' };
    var arquivo = typeof Blob !== 'undefined' && corpo instanceof Blob; // imagem enviada como corpo binário (envio de arte de carta)
    if (corpo !== undefined) headers['Content-Type'] = arquivo ? corpo.type : 'application/json';
    if (comCsrf && csrf) headers['X-CSRF'] = csrf;
    var r;
    try {
      // a conta: o gate.js acabou de perguntar, no começo da página; a resposta dele serve para a primeira vez
      var eu0 = metodo === 'GET' && caminho === '/api/eu' && window.EU_CEDO;
      if (eu0) { window.EU_CEDO = null; r = await eu0; }
      else if (metodo === 'GET' && window.CEDO && window.CEDO[caminho]) r = await window.cedo(caminho, { headers: headers, credentials: 'same-origin' });
      if (!r) r = await fetch(caminho, {
        method: metodo, credentials: 'same-origin', cache: 'no-store', headers: headers,
        body: corpo === undefined ? undefined : arquivo ? corpo : JSON.stringify(corpo)
      });
    } catch (e) { throw erro(0, 'sem conexão'); }
    var json = null, lido = true;
    try { json = await r.json(); } catch (e) { lido = false; /* corpo vazio, não-JSON ou cortado */ }
    return { status: r.status, ok: r.ok, json: json, lido: lido };
  }

  async function pedir(metodo, caminho, corpo, opcoes) {
    var escrita = metodo !== 'GET';
    if (escrita && csrf === null) await eu({ silencioso: true });
    var r = await bruto(metodo, caminho, corpo, escrita);
    if (r.status === 403 && escrita) { // token de CSRF velho: renova e tenta uma vez
      csrf = null;
      await eu({ silencioso: true });
      r = await bruto(metodo, caminho, corpo, true);
    }
    // a resposta chegou pela metade (a conexão caiu ou o celular pausou a página): vale como sem conexão, e não como "veio vazio"
    if (r.ok && !r.lido && !escrita) throw erro(0, 'sem conexão');
    if (r.ok) return r.json;
    var texto = (r.json && (r.json.erro || r.json.error)) || '';
    var e = erro(r.status, texto);
    if (r.json && typeof r.json.campo === 'string') e.campo = r.json.campo; // 422 do PATCH /api/eu: qual campo falhou
    if (r.json && r.json.campos && typeof r.json.campos === 'object') e.campos = r.json.campos; // 422 de envio/remoção: qual campo falhou
    if (r.json && r.json.recusado && typeof r.json.recusado === 'object') e.recusado = r.json.recusado; // 409 do envio: o mesmo meme já foi recusado, com o motivo
    if (r.json && typeof r.json.codigo === 'string') e.codigo = r.json.codigo; // erro de regra (troca): código estável (limite_diario, carta_unica...)
    if (r.json && typeof r.json.tente_em_segundos === 'number') e.tente_em_segundos = r.json.tente_em_segundos; // 429 do apelido: quanto falta
    var quieto = opcoes && opcoes.silencioso;
    if (r.status === 401) { irParaEntrar(); throw e; }
    if (!quieto) {
      if (r.status === 402) aviso('Moedas insuficientes.');
      else if (r.status === 429) aviso('Calma! Muitas ações em pouco tempo. Tente de novo daqui a pouco.');
      else if (r.status === 503) aviso('Serviço indisponível no momento. Tente de novo em instantes.');
    }
    throw e;
  }

  async function eu(opcoes) {
    var r = await bruto('GET', '/api/eu', undefined, false);
    if (r.status === 401) { irParaEntrar(); throw erro(401, (r.json && r.json.erro) || 'não autenticado'); }
    if (!r.ok) {
      var e = erro(r.status, (r.json && (r.json.erro || r.json.error)) || '');
      if (!(opcoes && opcoes.silencioso) && r.status === 503) aviso('Serviço indisponível no momento. Tente de novo em instantes.');
      throw e;
    }
    if (r.json && r.json.csrf) csrf = r.json.csrf;
    limparConvidado();
    return r.json;
  }

  window.Api = {
    convidado: convidado,
    eu: eu,
    carteira: function (o) { return pedir('GET', '/api/carteira', undefined, o); },
    album: function (o) { return pedir('GET', '/api/album', undefined, o); },
    visitanteMilhao: function (o) { return pedir('POST', '/api/visitante-milhao', {}, o); },
    visita: function (o) { return pedir('POST', '/api/visita', {}, o); },
    jujuba: function (o) { return pedir('POST', '/api/jujuba', {}, o); },
    kwai: function (memeId, o) { return pedir('POST', '/api/kwai', { meme_id: memeId }, o); },
    tipos: function (o) { return pedir('GET', '/api/pacotes/tipos', undefined, o); },
    comprar: function (p, o) { return pedir('POST', '/api/pacotes/comprar', p, o); },
    abrir: function (p, o) { return pedir('POST', '/api/pacotes/abrir', p, o); },
    perfil: function (p, o) { return pedir('PATCH', '/api/eu', p, o); },
    // LGPD: exclui (anonimiza) a própria conta; confirmar = apelido digitado. A API encerra a sessão e limpa o cookie
    excluirConta: function (confirmar, o) { return pedir('POST', '/api/eu/excluir', { confirmar: confirmar }, o); },
    // trocas de figurinhas repetidas (trocas.html, album.html, perfil.html)
    // vista: 'minhas' | 'mural' | 'recebidas' -> { vista, itens }
    trocas: function (vista, o) { return pedir('GET', '/api/trocas?vista=' + encodeURIComponent(vista || 'minhas'), undefined, o); },
    trocasLimites: function (o) { return pedir('GET', '/api/trocas/limites', undefined, o); },
    trocaCriar: function (p, o) { return pedir('POST', '/api/trocas', p, o); },
    // carta: só na oferta "qualquer uma que eu não tenha" (id da repetida que você entrega)
    trocaAceitar: function (id, o, carta) { return pedir('POST', '/api/trocas/' + encodeURIComponent(id) + '/aceitar', carta ? { carta_entregue: carta } : {}, o); },
    trocaRecusar: function (id, o) { return pedir('POST', '/api/trocas/' + encodeURIComponent(id) + '/recusar', {}, o); },
    trocaCancelar: function (id, o) { return pedir('POST', '/api/trocas/' + encodeURIComponent(id) + '/cancelar', {}, o); },
    // bafo: disputa de repetidas no álbum expandido (album-bafo.js). acao = encarar { cartas } | bater { n, pc } | desistir | recusar
    bafos: function (o) { return pedir('GET', '/api/bafo', undefined, o); },
    bafoVer: function (id, o) { return pedir('GET', '/api/bafo/' + encodeURIComponent(id), undefined, o); },
    bafoCriar: function (p, o) { return pedir('POST', '/api/bafo', p, o); },
    bafoAcao: function (id, acao, p, o) { return pedir('POST', '/api/bafo/' + encodeURIComponent(id) + '/' + acao, p || {}, o); },
    // votos: um por pessoa e por meme (POST exige login); meusVotos marca o botão de curtir/as estrelas
    votar: function (p, o) { return pedir('POST', '/api/votos', p, o); },
    // envio de meme para a moderação (patente Banda larga+); o pedido de remoção é público e usa fetch direto (common.js)
    enviar: function (p, o) { return pedir('POST', '/api/envios', p, o); },
    discordCanais: function (o) { return pedir('GET', '/api/discord/canais', undefined, o); },
    discordEnviar: function (blob, canal, texto, o) { return pedir('POST', '/api/discord/compartilhar?canal=' + encodeURIComponent(canal) + '&texto=' + encodeURIComponent(texto || ''), blob, o); },
    // nãotwitter: consultar o link no X, mandar para a fila; publicar e corrigir são só de admin
    tweetConsultar: function (url, o) { return pedir('POST', '/api/tweets/consultar', { url: url }, o); },
    tweetConferir: function (d, o) { return pedir('POST', '/api/tweets/conferir', d, o); },
    tweetEnviar: function (d, o) { return pedir('POST', '/api/envios/tweet', d, o); },
    tweetPublicar: function (d, o) { return pedir('POST', '/api/admin/tweets', d, o); },
    tweetCorrigir: function (id, d, o) { return pedir('PATCH', '/api/admin/tweets/' + encodeURIComponent(id), d, o); },
    enviarImagem: function (blob, o) { return pedir('POST', '/api/envios/imagem', blob, o); },
    enviarImagemLink: function (url, o) { return pedir('POST', '/api/envios/imagem-link', { url: url }, o); },
    // conferência do formulário: os memes publicados mais parecidos com o envio (porcentagem) -> { nivel, maior_pct, semelhantes, na_fila }
    conferirEnvio: function (p, o) { return pedir('POST', '/api/envios/conferir', p, o); },
    meusVotos: function (ids, o) { return pedir('GET', '/api/votos/meus?ids=' + encodeURIComponent((ids || []).join(',')), undefined, o); },
    // perfil público e recados (perfil.html)
    perfilDe: function (apelido, o) { return pedir('GET', '/api/perfil/' + encodeURIComponent(apelido), undefined, o); },
    recados: function (apelido, o) { return pedir('GET', '/api/perfil/' + encodeURIComponent(apelido) + '/recados', undefined, o); },
    recadar: function (apelido, texto, o) { return pedir('POST', '/api/perfil/' + encodeURIComponent(apelido) + '/recados', { texto: texto }, o); },
    apagarRecado: function (id, o) { return pedir('DELETE', '/api/recados/' + encodeURIComponent(id), undefined, o); },
    publicar: function (p, o) { return pedir('POST', '/api/publicacoes', p, o); },
    apagarPublicacao: function (id, o) { return pedir('DELETE', '/api/publicacoes/' + encodeURIComponent(id), undefined, o); },
    // envio de arte de carta (enviar-arte.html): lista das cartas sem arte, envio da imagem (Blob) e meus envios
    arteCartas: function (qs, o) { return pedir('GET', '/api/arte/cartas' + (qs ? '?' + qs : ''), undefined, o); },
    arteEnviar: function (cartaId, arquivo, o) { return pedir('POST', '/api/arte/envios?carta=' + encodeURIComponent(cartaId), arquivo, o); },
    arteMeus: function (o) { return pedir('GET', '/api/arte/meus', undefined, o); },
    arteCancelar: function (id, o) { return pedir('DELETE', '/api/arte/envios/' + encodeURIComponent(id), undefined, o); },
    // reserva de carta para produzir a arte (48 h): reservar, listar as minhas ativas e cancelar
    arteReservar: function (cartaId, o) { return pedir('POST', '/api/arte/reservas', { carta: cartaId }, o); },
    arteReservas: function (o) { return pedir('GET', '/api/arte/reservas', undefined, o); },
    arteReservaCancelar: function (id, o) { return pedir('DELETE', '/api/arte/reservas/' + encodeURIComponent(id), undefined, o); },
    // moderação das artes (seppzone): fila, aprovar e rejeitar
    // retrospectiva do ano: conta um meme, verbete ou tweet aberto; a de quem está logado; marca aviso, vista ou fechada; publica no perfil
    retroConta: function (tipo, ref, o) { return pedir('POST', '/api/retrospectiva/conta', { tipo: tipo, ref: ref }, o); },
    retrospectiva: function (previa, o) { return pedir('GET', '/api/retrospectiva' + (previa ? '?previa=1' : ''), undefined, o); },
    retroMarca: function (oque, o) { return pedir('POST', '/api/retrospectiva/marca', { oque: oque }, o); },
    retroPublicar: function (p, o) { return pedir('POST', '/api/retrospectiva/publicar', p, o); },
    arteFila: function (status, o) { return pedir('GET', '/api/mod/arte/envios?status=' + encodeURIComponent(status || 'pendente'), undefined, o); },
    arteAprovar: function (id, o) { return pedir('POST', '/api/mod/arte/envios/' + encodeURIComponent(id) + '/aprovar', {}, o); },
    arteRejeitar: function (id, motivo, o) { return pedir('POST', '/api/mod/arte/envios/' + encodeURIComponent(id) + '/rejeitar', { motivo: motivo }, o); },
    // conquistas: GET verifica no servidor e devolve catálogo, ganhas, progresso e não vistas; evento = marca de exploração
    // boas novas: memes por dia, os mais novos e, com conta, a última visita e os avisos desde então
    novidades: function (o) { return pedir('GET', '/api/novidades', undefined, o); },
    novidadesMemes: function (dia, o) { return pedir('GET', '/api/novidades/memes?dia=' + encodeURIComponent(dia), undefined, o); },
    conquistas: function (o) { return pedir('GET', '/api/conquistas', undefined, o); },
    conquistasVistas: function (ids, o) { return pedir('POST', '/api/conquistas/vistas', { ids: ids }, o); },
    conquistasDestaque: function (ids, o) { return pedir('PATCH', '/api/conquistas/destaque', { ids: ids }, o); },
    conquistaEvento: function (tipo, ref, o) { return pedir('POST', '/api/conquistas/evento', { tipo: tipo, ref: ref }, o); },
    ranking: function (metrica, limite, o) {
      return pedir('GET', '/api/ranking?metrica=' + encodeURIComponent(metrica || 'xp') + '&limite=' + encodeURIComponent(limite || 50), undefined, o);
    }
  };
})();
