// Registro de erros do site: quando um script quebra no aparelho de alguém, manda um resumo para o painel admin
// (Erros do site). Sem dado pessoal: só a mensagem, o arquivo/linha, a pilha e a página (o servidor tira ?query e #).
// Carregado antes de todos os outros scripts. No máximo 5 envios por página aberta, sem repetir o mesmo erro.
(function(){
  "use strict";
  if(!/^https?:$/.test(location.protocol))return;
  const vistos=new Set();let n=0;
  function enviar(d){
    const msg=String(d.mensagem||"").slice(0,300);
    // "Script error." = erro de script de outro domínio (extensão, anúncio): não diz nada útil
    if(!msg||/^Script error\.?$/i.test(msg)||n>=5)return;
    const k=msg+"|"+(d.arquivo||"")+"|"+(d.linha||"");if(vistos.has(k))return;vistos.add(k);n++;
    const corpo=JSON.stringify({mensagem:msg,arquivo:d.arquivo||"",linha:d.linha||null,coluna:d.coluna||null,pilha:String(d.pilha||"").slice(0,3000),pagina:location.pathname});
    try{if(navigator.sendBeacon&&navigator.sendBeacon("/api/erros",new Blob([corpo],{type:"application/json"})))return}catch(e){}
    try{fetch("/api/erros",{method:"POST",headers:{"Content-Type":"application/json"},body:corpo,keepalive:true,credentials:"omit"}).catch(()=>{})}catch(e){}
  }
  window.addEventListener("error",e=>{
    if(e.target&&e.target!==window)return; // imagem ou arquivo que não carregou: não é erro de script
    enviar({mensagem:e.message,arquivo:e.filename,linha:e.lineno,coluna:e.colno,pilha:e.error&&e.error.stack});
  });
  window.addEventListener("unhandledrejection",e=>{const r=e.reason;
    // pedido à API que falhou (rede, 401, 429...) já é tratado na tela: só vale erro de código
    if(!r||!(r instanceof Error)||r.name==="AbortError")return;
    enviar({mensagem:"Promise: "+(r.message||r),pilha:r.stack,arquivo:((/\((https?:\/\/[^)]+?):\d+:\d+\)/.exec(r.stack||"")||[])[1])||""});
  });
  window.NS_ERRO=enviar; // para registrar um erro tratado à mão, se precisar
})();
