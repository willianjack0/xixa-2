// Registro de erros do site: quando um script quebra no aparelho de alguém, manda um resumo para o painel admin
// (Erros do site). Sem dado pessoal: só a mensagem, o arquivo/linha, a pilha e a página (o servidor tira ?query e #).
// Carregado antes de todos os outros scripts. No máximo 5 envios por página aberta, sem repetir o mesmo erro.
(function(){
  "use strict";
  if(!/^https?:$/.test(location.protocol))return;
  const vistos=new Set();let n=0;
  // a pilha começa num script de extensão do navegador (chrome-extension://, moz-extension://, safari-web-extension://)?
  const deExtensao=p=>/-extension:\/\/$/i.test((/[a-z][a-z-]*:\/\//i.exec(String(p||""))||[""])[0]);
  function enviar(d){
    const msg=String(d.mensagem||"").slice(0,300);
    // "Script error." = erro de script de outro domínio (extensão, anúncio): não diz nada útil
    if(!msg||/^Script error\.?$/i.test(msg)||deExtensao(d.pilha)||n>=5)return;
    const k=msg+"|"+(d.arquivo||"")+"|"+(d.linha||"");if(vistos.has(k))return;vistos.add(k);n++;
    const corpo=JSON.stringify({mensagem:msg,arquivo:d.arquivo||"",linha:d.linha||null,coluna:d.coluna||null,pilha:String(d.pilha||"").slice(0,3000),pagina:location.pathname});
    try{if(navigator.sendBeacon&&navigator.sendBeacon("/api/erros",new Blob([corpo],{type:"application/json"})))return}catch(e){}
    try{fetch("/api/erros",{method:"POST",headers:{"Content-Type":"application/json"},body:corpo,keepalive:true,credentials:"omit"}).catch(()=>{})}catch(e){}
  }
  window.addEventListener("error",e=>{
    if(e.target&&e.target!==window)return; // imagem ou arquivo que não carregou: não é erro de script
    if(/^ResizeObserver loop/.test(e.message||""))return; // aviso do navegador (a medida fica para o quadro seguinte), quase sempre de uma extensão: nada quebra
    enviar({mensagem:e.message,arquivo:e.filename,linha:e.lineno,coluna:e.colno,pilha:e.error&&e.error.stack});
  });
  window.addEventListener("unhandledrejection",e=>{const r=e.reason;
    // pedido à API que falhou (rede, 401, 429...) já é tratado na tela: só vale erro de código
    if(!r||!(r instanceof Error)||r.name==="AbortError"||/transition/i.test(r.message||""))return;
    enviar({mensagem:"Promise: "+(r.message||r),pilha:r.stack,arquivo:((/\((https?:\/\/[^)]+?):\d+:\d+\)/.exec(r.stack||"")||[])[1])||""});
  });
  // transição entre páginas (theme.css): se o navegador cancela a animação (troca rápida de página, "reduzir movimento"),
  // as promessas dela rejeitam. Não é erro do site: trata aqui para não sujar o console nem o registro.
  const calar=t=>{if(!t)return;for(const k of ["ready","finished","updateCallbackDone"])if(t[k]&&t[k].catch)t[k].catch(()=>{})};
  window.addEventListener("pagereveal",e=>calar(e.viewTransition));
  window.addEventListener("unhandledrejection",e=>{const r=e.reason;if(/Transition was aborted|ViewTransition|view transition/i.test(String(r&&r.message||r||"")))e.preventDefault()});
  // redirecionamento (location.replace: login, saída, tela de entrar) não anima: a página nova pode nem estar pronta
  window.addEventListener("pageswap",e=>{const t=e.viewTransition;calar(t);try{if(t&&e.activation&&e.activation.navigationType==="replace")t.skipTransition()}catch(er){}});
  window.NS_ERRO=enviar; // para registrar um erro tratado à mão, se precisar
})();
