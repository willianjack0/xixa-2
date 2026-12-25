// Convite para pôr o site na tela inicial do celular. Quem decide quando aparece é o common.js (APP); aqui ficam os textos e o desenho.
// Android: o botão abre a instalação do próprio navegador. iPhone: a Apple não deixa instalar por botão, então o convite ensina os 3 toques.
(function(){
"use strict";
const S=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const COMPARTILHAR=S('<path d="M12 15V3M8 7l4-4 4 4M7 10H5v11h14V10h-2"/>'),MAIS=S('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/>'),OK=S('<path d="M5 12.500l4.500 4.500L19 7.500"/>'),PONTOS=S('<path d="M12 5.500v.01M12 12v.01M12 18.500v.01" stroke-width="3.400"/>');
const passo=(ic,t,s)=>`<li><i>${ic}</i><span>${t}${s?`<small>${s}</small>`:""}</span></li>`;
const IPHONE=`<ol>${passo(COMPARTILHAR,"Toque em <b>Compartilhar</b>","Não achou? Toque antes nos três pontinhos")}${passo(MAIS,"Escolha <b>Adicionar à Tela de Início</b>")}${passo(OK,"Deixe <b>Abrir como App da Web</b> ligado e toque em <b>Adicionar</b>")}</ol>`;
const ANDROID=`<ol>${passo(PONTOS,"Toque nos <b>três pontinhos</b> do navegador")}${passo(MAIS,"Escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>")}</ol>`;
let el=null,volta=null;
function fechar(){if(!el)return;el.remove();el=null;removeEventListener("keydown",esc);if(volta&&volta.isConnected)volta.focus({preventScroll:true});volta=null}
const esc=e=>{if(e.key==="Escape"){APP.dispensou(el&&el.classList.contains("sozinho"));fechar()}};
/** sozinho = apareceu por conta própria (fechar conta como "não quero"); sem isso, a pessoa pediu pelo menu ou pelas Boas novas */
function abrir(sozinho){
  fechar();volta=sozinho?null:document.activeElement;
  const bt=!!APP.evento;el=document.createElement("section");el.className="apc"+(sozinho?" sozinho":"");el.setAttribute("aria-labelledby","apcT");
  el.innerHTML=`<div class="apc-t"><img src="/app/icone-192.png" alt="" width="50" height="50"><div><h2 id="apcT">Leve o Não Salvo no bolso</h2><p>Abre direto da tela inicial, e o álbum e a TV ficam em tela cheia.</p></div></div>
    <button type="button" class="apc-x" aria-label="Fechar">${S('<path d="M6 6l12 12M18 6L6 18"/>')}</button>${bt?'<button type="button" class="apc-ir">Instalar o app</button>':APP.ios?IPHONE:ANDROID}`;
  document.body.append(el);
  el.querySelector(".apc-x").onclick=()=>{APP.dispensou(sozinho);fechar()};
  if(bt)el.querySelector(".apc-ir").onclick=async()=>{const e=APP.evento;APP.evento=null;fechar();if(!e)return;
    try{e.prompt();const r=await e.userChoice;if(r&&r.outcome==="accepted")APP.instalou();else APP.dispensou(sozinho)}catch(x){}};
  addEventListener("keydown",esc);if(!sozinho)el.querySelector(".apc-x").focus({preventScroll:true})}
window.AppCelular={abrir,fechar};
})();
