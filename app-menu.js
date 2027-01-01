// "Personalizar menu", só no app (common.js carrega na hora e desenha a barra e o menu; aqui fica a tela de mudar).
// Cada mudança já vale e vai sozinha para a conta, sem botão de salvar. O Enviar meme é fixo: muda de lugar no menu, mas não some.
window.AppMenu=(()=>{
  const ID="amPop";
  const PEGA='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></svg>';
  let E=null,vez=-1,t=0,pend=false,m=null,fila=Promise.resolve();
  const tem=k=>k!=="mod"||nsEhModerador(),curto=k=>{const x=itemMenu(k);return x.curto||MENU_CURTO[k]||x.label};
  const padrao=()=>({barra:[...MENU_PAD.barra],menu:[...MENU_PAD.menu],fora:[...MENU_PAD.fora]}),igual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const fala=x=>{const s=m&&m.querySelector(".am-fala");if(s)s.textContent=x};

  // ---- guardar: a tela muda na hora; a conta recebe meio segundo depois da última mudança (ou ao fechar) ----
  function mudou(){const u=SESSAO&&SESSAO.usuario;if(!u)return;u.menu_app=igual(E,padrao())?null:JSON.parse(JSON.stringify(E));appBarra();renderSub();
    const v=m.querySelector(".am-volta");if(v)v.disabled=!u.menu_app;pend=true;clearTimeout(t);t=setTimeout(envia,500)}
  function envia(){clearTimeout(t);if(!pend)return;pend=false;const v=SESSAO&&SESSAO.usuario&&SESSAO.usuario.menu_app||null;
    fila=fila.then(()=>Api.perfil({menu_app:v},{silencioso:true})).catch(()=>toast("Não deu para guardar o seu menu. Confira a internet e mude de novo."))}
  addEventListener("pagehide",envia);document.addEventListener("visibilitychange",()=>{if(document.hidden)envia()});

  // ---- barra de baixo: toca num atalho, escolhe o que entra no lugar; escolher um que já está na barra troca os dois ----
  function barra(foco){
    const c=m.querySelector(".am-barra"),bt=(k,i)=>`<button type="button" data-vaga="${i}" aria-pressed="${i===vez}" aria-label="Atalho ${i+1}: ${itemMenu(k).label}. Trocar"><i>${icon(itemMenu(k).ic)}</i><span>${curto(k)}</span></button>`;
    c.innerHTML=bt(E.barra[0],0)+bt(E.barra[1],1)+`<span class="am-fixo" aria-label="Enviar meme, fixo"><i>${icon("upload")}</i><span>Enviar</span></span>`+bt(E.barra[2],2)+bt(E.barra[3],3);
    const o=m.querySelector(".am-opc");o.hidden=vez<0;m.querySelector(".am-dica").hidden=vez>=0;
    o.innerHTML=vez<0?"":`<p>O que entra no lugar de <b>${curto(E.barra[vez])}</b>?</p><div>${MENU_PAD.menu.filter(k=>k!=="send"&&k!==E.barra[vez]&&tem(k)).map(k=>`<button type="button" data-poe="${k}">${icon(itemMenu(k).ic)}<span>${curto(k)}</span>${E.barra.includes(k)?"<small>troca de lugar</small>":""}</button>`).join("")}</div>`;
    if(foco>=0){const b=c.querySelector(`[data-vaga="${foco}"]`);b&&b.focus({preventScroll:true})}}
  function poe(k){const i=vez,j=E.barra.indexOf(k),sai=E.barra[i];E.barra[i]=k;if(j>=0)E.barra[j]=sai;vez=-1;barra(i);fala(`${curto(k)} entrou no lugar de ${curto(sai)}`);mudou()}

  // ---- menu do lado: arrasta pela alcinha (ou setas do teclado); a chave liga e desliga ----
  const linha=k=>{const x=itemMenu(k),fixo=k==="send",on=!E.fora.includes(k);
    return`<li data-k="${k}" class="${on?"":"off"}${fixo?" cta":""}"><button type="button" class="am-pega" aria-label="Mudar ${x.label} de lugar: arraste ou use as setas">${PEGA}</button>${icon(x.ic)}<span>${x.label}</span>${fixo?`<small>sempre no menu</small>`:`<button type="button" class="am-ch" role="switch" aria-checked="${on}" aria-label="Mostrar ${x.label} no menu"></button>`}</li>`};
  const lista=()=>{m.querySelector(".am-l").innerHTML=E.menu.filter(tem).map(linha).join("")};
  function guardaOrdem(){const v=[...m.querySelectorAll(".am-l>li")].map(l=>l.dataset.k),novo=[...v,...E.menu.filter(k=>!v.includes(k))];if(igual(novo,E.menu))return;E.menu=novo;mudou()}
  function arrasta(p,ev){
    const li=p.closest("li"),rola=m.querySelector(".nsp-bd");let y=ev.clientY,base=y,q=0,vivo=true;
    ev.preventDefault();try{p.setPointerCapture(ev.pointerId)}catch(x){}li.classList.add("am-vai");
    const passo=()=>{if(!vivo)return;const r=rola.getBoundingClientRect(),antes=rola.scrollTop,B=46;
      if(y<r.top+B)rola.scrollTop-=Math.min(12,(r.top+B-y)/4);else if(y>r.bottom-B)rola.scrollTop+=Math.min(12,(y-r.bottom+B)/4);base-=rola.scrollTop-antes;
      // passou do meio do vizinho: o vizinho muda de lado (a linha do dedo não sai do lugar na página, senão o toque se perde)
      for(;;){const d=y-base,a=li.previousElementSibling,b=li.nextElementSibling,viz=d<0?a:b;if(!viz||Math.abs(d)<viz.offsetHeight/2+1)break;
        const t0=li.offsetTop;d<0?li.after(viz):li.before(viz);base+=li.offsetTop-t0}
      let d=y-base;if(!li.previousElementSibling)d=Math.max(0,d);if(!li.nextElementSibling)d=Math.min(0,d);li.style.translate=`0 ${d}px`;q=requestAnimationFrame(passo)};
    const anda=e=>{y=e.clientY},fim=()=>{vivo=false;cancelAnimationFrame(q);li.classList.remove("am-vai");li.style.translate="";for(const[n,f]of[["pointermove",anda],["pointerup",fim],["pointercancel",fim],["lostpointercapture",fim]])p.removeEventListener(n,f);guardaOrdem()};
    for(const[n,f]of[["pointermove",anda],["pointerup",fim],["pointercancel",fim],["lostpointercapture",fim]])p.addEventListener(n,f);passo()}

  function abrir(){
    E=menuApp()||padrao();vez=-1;
    m=nspAbrir(ID,"am-box",nspCab(ID,"ajustes","Personalizar menu","Mudou, já valeu: fica guardado na sua conta.")+`<div class="nsp-bd">
      <section><h3>Barra de baixo</h3><p class="am-dica">Toque num atalho para trocar.</p><div class="am-barra"></div><div class="am-opc" hidden></div></section>
      <section><h3>Menu do lado</h3><p>Arraste para mudar a ordem. O que você desligar fica guardado no “Mais”.</p><ul class="am-l"></ul></section>
      <p class="am-fala" role="status"></p></div>
      <footer class="am-pe"><button type="button" class="am-volta">Voltar ao padrão</button><button type="button" class="am-ok" data-nsp-x>Pronto</button></footer>`);
    m.querySelector(".am-volta").disabled=!(SESSAO.usuario&&SESSAO.usuario.menu_app);
    barra();lista();
    const cx=m.firstElementChild;
    cx.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
      if(b.dataset.vaga){const i=+b.dataset.vaga;vez=vez===i?-1:i;barra(i);return}
      if(b.dataset.poe)return poe(b.dataset.poe);
      if(b.matches(".am-ch")){const li=b.closest("li"),k=li.dataset.k,on=E.fora.includes(k);E.fora=on?E.fora.filter(x=>x!==k):[...E.fora,k];b.setAttribute("aria-checked",on);li.classList.toggle("off",!on);mudou();return}
      if(b.matches(".am-volta")){E=padrao();vez=-1;barra();lista();mudou();fala("O menu voltou ao padrão");m.querySelector(".am-ok").focus({preventScroll:true});return}
      if(b.matches("[data-nsp-x]"))envia()});
    cx.addEventListener("pointerdown",e=>{const p=e.target.closest(".am-pega");if(p&&e.button===0&&e.isPrimary)arrasta(p,e)});
    cx.addEventListener("keydown",e=>{const p=e.target.closest(".am-pega");if(!p||!/^Arrow(Up|Down)$/.test(e.key))return;e.preventDefault();
      const li=p.closest("li"),v=e.key==="ArrowUp"?li.previousElementSibling:li.nextElementSibling;if(!v)return;e.key==="ArrowUp"?v.before(li):v.after(li);p.focus();li.scrollIntoView({block:"nearest"});
      fala(`${itemMenu(li.dataset.k).label}: posição ${[...li.parentElement.children].indexOf(li)+1}`);guardaOrdem()})}
  return{abrir}
})();
