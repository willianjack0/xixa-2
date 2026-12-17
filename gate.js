// Barreira de login (provisória): o site inteiro exige sessão. Carregado no <head>, antes de tudo.
// Esconde a página, consulta /api/eu e, se der 401, manda para /entrar.html. Em erro de rede/5xx NÃO trava o site.
// Modo convidado: com localStorage.ns_convidado="1" (botão "Continuar sem login" da entrar.html) o 401 NÃO redireciona.
// Obs.: é só UX. A proteção de verdade dos dados fica nas rotas da API; arquivos estáticos continuam públicos.
(function(){
  var h=document.documentElement;
  // quem já entrou há pouco (sessão confirmada nas últimas 12 h neste navegador) vê a página na hora, sem tela em branco
  // esperando o /api/eu: a navegação fica mais rápida e a transição entre páginas fica suave. Se a sessão tiver
  // caído, o 401 abaixo manda para o login do mesmo jeito.
  var recente=false;try{recente=Date.now()-Number(localStorage.getItem("ns_gate_ok")||0)<12*3600e3}catch(e){}
  if(!recente)h.style.visibility="hidden";
  var mostrar=function(){h.style.visibility=""};
  var convidado=false;try{convidado=localStorage.getItem("ns_convidado")==="1"}catch(e){}
  // páginas abertas a quem ainda não entrou (o botão "Conheça o Não Salvo" da tela de login leva ao Sobre)
  if(/^\/sobre(\.html)?$/.test(location.pathname))convidado=true;
  var timer=setTimeout(mostrar,6000); // rede morta: não deixa a tela em branco para sempre
  fetch("/api/eu",{credentials:"same-origin",cache:"no-store"}).then(function(r){
    clearTimeout(timer);
    if(r.ok){try{localStorage.setItem("ns_gate_ok",String(Date.now()))}catch(e){}}
    if(r.status===401){
      try{localStorage.removeItem("ns_gate_ok")}catch(e){}
      if(convidado){mostrar();return}
      var vai=location.pathname+location.search+location.hash;
      location.replace("/entrar.html?voltar="+encodeURIComponent(vai));
      return;
    }
    mostrar();
  }).catch(function(){clearTimeout(timer);mostrar()});
})();
