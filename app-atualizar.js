// Só no site aberto pelo ícone da tela inicial (common.js carrega): 1) puxar a tela para baixo, no topo, atualiza a página;
// 2) quem volta depois de 30 minutos fora vê a página atualizada, no mesmo lugar. Se a pessoa está no meio de alguma coisa
// (escrevendo, vendo vídeo, jogando, com uma janela aberta), nada muda sozinho: só aparece um aviso com o botão Atualizar.
(()=>{
  const FORA=window.__foraMs||30*60e3,LIMIAR=84,MAX=128,CH="ns_app_volta",d=document,h=d.documentElement;
  const ANEL='<svg viewBox="0 0 80 52" aria-hidden="true"><ellipse cx="40" cy="26" rx="31" ry="12" fill="none" stroke="#a86400" stroke-width="10"/><ellipse cx="40" cy="26" rx="31" ry="12" fill="none" stroke="#ffc62e" stroke-width="7"/><path d="M15 20q11-6 25-6" fill="none" stroke="#fff3c4" stroke-width="2.500" stroke-linecap="round"/></svg>';
  const st=d.createElement("style");st.textContent=`
html.app-ns{overscroll-behavior-y:none}
.px{height:0;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;box-sizing:border-box;background:linear-gradient(#cdeaf8,#eaf6fd);color:#0b4a6e;font:700 14.5px/1.3 Inter,sans-serif;position:relative;z-index:1}
.px.solta{transition:height .22s ease-out}.px svg{width:60px;flex:none;transform:rotate(-10deg) scale(var(--k,.6));opacity:var(--k,.4)}.px.cheio svg{opacity:1;filter:drop-shadow(0 0 6px #ffc62e)}.px svg{margin-bottom:6px}.px span{flex:none;display:none;margin:-8px 0 11px}.px.fala span{display:block}
.px.gira svg{opacity:1;animation:pxg 1.1s linear infinite}@keyframes pxg{from{transform:rotate(-10deg)}to{transform:rotate(350deg)}}
.px-p{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 76px);transform:translateX(-50%);z-index:9999;display:flex;align-items:center;gap:12px;max-width:calc(100vw - 24px);box-sizing:border-box;padding:11px 20px;border-radius:99px;background:#0b2f45;color:#fff;font:700 14.5px/1.3 Inter,sans-serif;white-space:nowrap;box-shadow:0 8px 24px #0b2f4555;animation:pxa .2s ease-out}.px-p.bt{padding:5px 5px 5px 18px}.px-p button{min-height:44px;border:0;border-radius:99px;background:#ffc62e;color:#3a2600;font:inherit;padding:0 17px}.px-p .x{background:none;color:#fff;padding:0 12px;font-size:19px;margin-left:-12px}.px-p button:focus-visible{outline:3px solid #7cd3ff;outline-offset:2px}
@keyframes pxa{from{opacity:0}}
:root[data-theme="dark"] .px{background:linear-gradient(#0b1d2e,#060d18);color:#cfeafb}:root[data-theme="dark"] .px-p{background:#e6f4fd;color:#0b2f45}:root[data-theme="dark"] .px-p .x{color:#0b2f45}
@media(prefers-reduced-motion:reduce){.px.gira svg{animation:none}.px.solta{transition:none}.px-p{animation:none}}`;d.head.append(st);
  const ss={ler(){try{const v=JSON.parse(sessionStorage.getItem(CH)||"null");sessionStorage.removeItem(CH);return v}catch(e){return null}},por(v){try{sessionStorage.setItem(CH,JSON.stringify(v))}catch(e){}}};
  const vis=e=>e.getClientRects().length>0,aberta=()=>[...d.querySelectorAll('dialog[open],[aria-modal="true"],.modal.open,.nsp-ov.open,.vw')].some(vis)||d.body.matches(".vw-open,.mesa-on,.cg-trava")||h.classList.contains("nsp-trava")||!!d.fullscreenElement;
  const mexeu=()=>[...d.querySelectorAll("textarea,input,[contenteditable=true]")].some(e=>{if(e.matches("[type=hidden],[type=search],[type=radio],[type=button],[type=submit],[type=range],[readonly],:disabled")||!vis(e))return false;
    return e.type==="checkbox"?e.checked!==e.defaultChecked:e.type==="file"?e.files.length>0:e.isContentEditable?!!e.textContent.trim():e.value.trim()!==(e.defaultValue||"").trim()&&!!e.value.trim()});
  const tocando=()=>[...d.querySelectorAll("video,audio")].some(v=>!v.paused&&!v.ended)||!!d.querySelector(".jg-video,.jg-tela iframe,#abre");
  const ocupado=()=>aberta()||mexeu()||tocando();

  // ---- aviso no alto ----
  let pil=null,tp=0;const tira=()=>{clearTimeout(tp);if(pil)pil.remove();pil=null};
  function avisa(t,botao){tira();pil=d.createElement("div");pil.className="px-p"+(botao?" bt":"");pil.setAttribute("role","status");const s=d.createElement("span");s.textContent=t;pil.append(s);
    if(botao){const b=d.createElement("button"),x=d.createElement("button");b.type=x.type="button";b.textContent="Atualizar";b.onclick=()=>recarrega("volta");x.className="x";x.textContent="×";x.setAttribute("aria-label","Fechar o aviso");x.onclick=tira;pil.append(b,x)}
    // janela aberta com showModal fica por cima de tudo: o aviso entra dentro dela
    const dg=[...d.querySelectorAll("dialog[open]")].filter(vis).pop();(dg||d.body).append(pil);if(!botao)tp=setTimeout(tira,2000)}
  function recarrega(como){ss.por({como,url:location.pathname+location.search,y:como==="volta"?Math.round(scrollY):0,em:Date.now()});location.reload()}

  // ---- chegou de uma atualização: volta para a mesma altura e avisa ----
  const veio=ss.ler();if(veio&&Date.now()-veio.em<60e3&&veio.url===location.pathname+location.search){
    if(veio.y>0){let n=0,tocou=false;const para=()=>{tocou=true};addEventListener("touchstart",para,{once:true,passive:true});
      const t=setInterval(()=>{if(tocou||++n>40)return clearInterval(t);if(h.scrollHeight-innerHeight>=veio.y){if(Math.abs(scrollY-veio.y)>4)scrollTo({top:veio.y,behavior:"instant"});else if(n>12)clearInterval(t)}},120)}
    // só diz que atualizou quando os memes novos chegaram de verdade
    const fala=()=>setTimeout(async()=>{const ok=typeof ACERVO_PRONTO==="undefined"||await ACERVO_PRONTO||ACERVO_ESTADO==="sem";avisa(!ok?"Não deu para atualizar agora":veio.como==="puxou"?"Tudo atualizado":"Atualizado agora")},350);d.readyState==="complete"?fala():addEventListener("load",fala,{once:true})}

  // ---- voltou depois de um tempo fora ----
  let saiu=0;const some=()=>{if(!saiu)saiu=Date.now()},volta=()=>{const t=saiu;saiu=0;if(!t||Date.now()-t<FORA||navigator.onLine===false)return;ocupado()?avisa("Tem novidade no site",true):recarrega("volta")};
  d.addEventListener("visibilitychange",()=>d.hidden?some():volta());addEventListener("pagehide",some);addEventListener("pageshow",e=>{if(e.persisted)volta()});

  // ---- puxar para baixo ----
  const fx=d.createElement("div");fx.className="px";fx.setAttribute("aria-hidden","true");fx.innerHTML=ANEL+"<span></span>";const tx=fx.lastChild;d.body.prepend(fx);
  let y0=0,x0=0,vale=false,puxa=false,alt=0,quadro=0,carregando=false;
  // dentro de algo que rola por conta própria (uma lista, a régua dos anos) ou que se arrasta, o gesto é dele
  const deOutro=e=>{for(let n=e;n&&n!==d.body&&n.nodeType===1;n=n.parentElement){if(n.matches("input[type=range],textarea,select,:focus,canvas,iframe,video,[draggable=true],[data-sem-puxar]"))return true;if(n.scrollTop>0)return true;const o=getComputedStyle(n);if(/auto|scroll/.test(o.overflowY)&&n.scrollHeight>n.clientHeight+1)return true;if(o.touchAction==="none"||o.position==="fixed")return true}return false};
  const pinta=()=>{quadro=0;fx.style.height=alt+"px";fx.style.setProperty("--k",Math.min(1,.35+alt/LIMIAR*.65).toFixed(2));const c=alt>=LIMIAR;fx.classList.toggle("cheio",c);fx.classList.toggle("fala",alt>=70);tx.textContent=c?"Solte para atualizar":"Puxe para atualizar"};
  const fecha=()=>{vale=puxa=false;if(quadro)cancelAnimationFrame(quadro);quadro=0;alt=0;fx.classList.add("solta");fx.classList.remove("cheio","gira");fx.style.height="0px"};
  addEventListener("touchstart",e=>{vale=false;if(carregando||e.touches.length!==1||scrollY>0||aberta()||deOutro(e.target)){if(puxa)fecha();return}y0=e.touches[0].clientY;x0=e.touches[0].clientX;vale=true},{passive:true});
  addEventListener("touchmove",e=>{if(!vale)return;if(e.touches.length!==1)return fecha();const dy=e.touches[0].clientY-y0,dx=Math.abs(e.touches[0].clientX-x0);
    if(!puxa){if(dy<-6||dx>12&&dx>dy||scrollY>0){vale=false;return}if(dy<14)return;puxa=true;y0+=14;fx.classList.remove("solta")}
    alt=Math.max(0,Math.min(MAX,(e.touches[0].clientY-y0)*.5));if(!quadro)quadro=requestAnimationFrame(pinta)},{passive:true});
  addEventListener("touchend",()=>{if(!puxa){vale=false;return}if(alt<LIMIAR)return fecha();if(navigator.onLine===false){fecha();return avisa("Você está sem internet")}
    vale=puxa=false;carregando=true;if(quadro)cancelAnimationFrame(quadro);quadro=0;fx.classList.add("solta","gira","fala");fx.classList.remove("cheio");fx.style.height=LIMIAR+"px";tx.textContent="Buscando as novidades…";
    const t=setTimeout(()=>{carregando=false;fecha();avisa("Não deu para atualizar agora")},15e3);addEventListener("pagehide",()=>clearTimeout(t),{once:true});setTimeout(()=>recarrega("puxou"),250)});
  addEventListener("touchcancel",()=>{if(puxa)fecha();vale=false});
})();
