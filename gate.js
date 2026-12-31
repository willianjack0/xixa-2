// Barreira de login (provisória): o site inteiro exige sessão. Carregado no <head>, antes de tudo.
// Esconde a página, consulta /api/eu e, se der 401, manda para /entrar.html. Em erro de rede/5xx NÃO trava o site.
// Modo convidado: com localStorage.ns_convidado="1" (botão "Continuar sem login" da entrar.html) o 401 NÃO redireciona.
// Obs.: é só UX. A proteção de verdade dos dados fica nas rotas da API; arquivos estáticos continuam públicos.
(function(){
  var h=document.documentElement;
  // aberto pelo ícone da tela inicial (app): a página já nasce com o espaço da barra de baixo, e o fundo vai até a borda do iPhone.
  // O resto do app fica em common.js (APP), app-toque.js e no fim do theme.css. No navegador e dentro de outra janela nada disso liga.
  try{if(window.parent===window&&!/^\/entrar/.test(location.pathname)&&matchMedia("(pointer:coarse)").matches&&(navigator.standalone===true||matchMedia("(display-mode:standalone)").matches)){
    h.classList.add("app-casca","app-espera");
    var borda=function(){var m=document.querySelector('meta[name="viewport"]');if(!m)return false;if(!/viewport-fit/.test(m.content))m.content+=", viewport-fit=cover";return true};
    if(!borda()){var ob=new MutationObserver(function(){if(borda())ob.disconnect()});ob.observe(h,{childList:true,subtree:true})}
  }}catch(e){}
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
  // a resposta também serve para o resto da página (cliente-economia.js): sem perguntar a conta duas vezes seguidas
  var eu=fetch("/api/eu",{credentials:"same-origin",cache:"no-store"});window.EU_CEDO=eu.catch(function(){return null});
  eu.then(function(r){
    clearTimeout(timer);
    if(r.ok){try{localStorage.setItem("ns_gate_ok",String(Date.now()))}catch(e){}}
    if(r.status===401){
      try{localStorage.removeItem("ns_gate_ok")}catch(e){}
      if(convidado){mostrar();return}
      var vai=location.pathname+location.search+location.hash;
      window.NS_INDO_ENTRAR=true; // o cliente-economia.js recebe a mesma resposta: um só manda para a entrada
      location.replace("/entrar.html?voltar="+encodeURIComponent(vai));
      return;
    }
    mostrar();
  }).catch(function(){clearTimeout(timer);mostrar()});
})();
