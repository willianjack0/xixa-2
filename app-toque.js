// Só no site aberto pelo ícone da tela inicial (common.js carrega; no painel, o seppzone/index.html): os gestos de app.
// 1) arrastar para a esquerda abre o menu, que acompanha o dedo; para a direita, fecha;
// 2) o voltar (botão ou gesto do aparelho) fecha primeiro a janela aberta e só depois sai da página;
// 3) meme e janelas fecham arrastando para baixo, a partir do topo.
// O que já anda para o lado (carrosséis, listas, jogos, álbum) continua com o gesto dele: ali o menu abre pela borda direita.
// Este arquivo pode chegar antes de o cabeçalho ser desenhado: aí espera a página ser lida até o fim.
{const liga=()=>{
  const d=document,h=d.documentElement,BORDA=56;if(window.parent!==window)return;
  // no painel (seppzone) o menu é outro, com os mesmos gestos: #side é a gaveta e #scrim, o fundo escuro. Lá ele fica do lado esquerdo,
  // então o gesto é ao contrário: para a direita abre, para a esquerda fecha (LADOM: 1 = gaveta na direita, -1 = na esquerda)
  const adm=d.getElementById("adm"),hd=adm||d.querySelector("header.hd"),FORTE=adm?1:.55,LADOM=adm?-1:1;
  const menu=()=>d.querySelector(adm?"#menu-btn":".menu-toggle"),painel=()=>d.getElementById(adm?"side":"header-menu"),menuAberto=()=>{const m=menu();return!!m&&m.getAttribute("aria-expanded")==="true"};
  const vis=e=>e.getClientRects().length>0,estreita=()=>innerWidth<(adm?901:1200);

  // ---- fundo escuro atrás do menu ----
  let fundo=adm?d.getElementById("scrim"):null;
  if(!adm&&hd&&painel()){fundo=d.createElement("div");fundo.className="mn-fundo";fundo.setAttribute("aria-hidden","true");painel().after(fundo)}

  // ---- janelas abertas ----
  // menus pequenos ficam por cima de tudo (peso maior); as outras valem pela altura delas na tela
  const PEQ='.vsh,#acct-menu:not([hidden]),#ntP:not([hidden]),.hd .srch:not([hidden])';
  const JAN='dialog[open],.vw,#sgm.open,#fbm.open,.nsp-ov.open,.cg-ov.open,.modal.open,.env-pop,.cq-ov,body.mesa-on .mesa,.jg-tv.cheia,.rx-ed.cheio';
  const peso=e=>e.matches(PEQ)?1e6:e.matches("dialog,.jg-tv,.rx-ed")?1e5:+getComputedStyle(e).zIndex||0;
  /** as janelas abertas, a de cima por último */
  const abertas=()=>[...d.querySelectorAll(PEQ+","+JAN)].filter(vis).map((e,i)=>[e,peso(e),i]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).map(x=>x[0]);
  const tecla=alvo=>alvo.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",code:"Escape",bubbles:true,cancelable:true}));
  /** fecha só esta janela, do jeito dela: quem pergunta antes de fechar continua perguntando */
  function fecha(e){
    const foco=e.contains(d.activeElement)?d.activeElement:e;
    // formulário do painel em que alguém já mexeu: pergunta antes
    if(adm&&e._mexeu&&window.NS_CONFIRMAR){NS_CONFIRMAR({titulo:"Sair sem salvar?",texto:"O que você mudou nesta janela vai se perder.",ok:"Sair sem salvar",perigo:true}).then(r=>{if(r&&e.open)e.close()});return}
    if(e.matches("dialog")){ // o mesmo caminho do Esc de verdade: a tecla, o "cancel" e o fechar. A tecla não passa daqui (fecharia também o que está atrás)
      e.addEventListener("keydown",x=>x.stopPropagation(),{once:true});
      if(tecla(foco)&&e.open&&e.dispatchEvent(new Event("cancel",{cancelable:true}))&&e.open)e.close();return}
    if(e.matches(".vw")){ // um menu de dentro do meme (comentário, versões) segura a tecla e fecha só ele
      let passou=false;const v=()=>{passou=true};addEventListener("keydown",v,{once:true});if(foco!==e)tecla(foco);else passou=true;removeEventListener("keydown",v);
      if(passou&&e.isConnected&&typeof closeViewer==="function")closeViewer();return}
    if(e.id==="acct-menu")return fecharMenuConta(true); // dentro do menu: só ele fecha, o menu fica
    if(e.id==="sgm")return closeSignup();
    if(e.id==="fbm")return e.classList.remove("open");
    if(e.matches(".nsp-ov"))return nspFechar(e.id);
    if(e.matches(".hd .srch")){const b=d.querySelector(".search-toggle");return b&&b.click()}
    tecla(e.matches(".modal")?e:foco)}
  const algoAberto=()=>menuAberto()||abertas().length>0;
  if(adm)for(const k of ["input","change"])d.addEventListener(k,e=>{const j=e.target.closest&&e.target.closest("dialog");if(j&&e.target.type!=="search")j._mexeu=true},true);
  function fechaDeCima(){const L=abertas(),t=L[L.length-1];if(menuAberto()&&(!t||t.id==="acct-menu")){if(t)return fecha(t);const c=painel().querySelector("#pop");return c?tecla(c):fecharMenu()}if(t)fecha(t)} // as Categorias abertas no menu fecham antes dele

  // ---- voltar fecha a janela ----
  // com algo aberto, entra um passo no histórico com o mesmo endereço: o voltar gasta esse passo e a página fica onde está
  let marca=!!(history.state&&history.state.nsJanela),onde=location.href;
  const empurra=history.pushState;history.pushState=function(...a){marca=false;return empurra.apply(this,a)};
  function poe(){if(marca)return;onde=location.href;
    try{history.scrollRestoration="manual";empurra.call(history,{nsJanela:1},"");history.scrollRestoration="auto";marca=true}catch(e){}} // manual: o voltar não pode rolar a página para onde ela estava quando a janela abriu
  addEventListener("popstate",e=>{const era=marca;marca=!!(e.state&&e.state.nsJanela);if(marca)onde=location.href;if(!era||marca||location.href!==onde)return;
    e.stopImmediatePropagation();
    if(!algoAberto()){history.back();return} // a janela já tinha sido fechada no X: segue para a página anterior
    fechaDeCima();setTimeout(()=>{if(algoAberto())poe();else try{history.scrollRestoration="auto"}catch(x){}},80)},true);

  // ---- vigia: quando uma janela abre ----
  const segura=e=>{if(g&&g.tipo==="desce"&&e.cancelable&&(g.modo||g.dy>0&&g.dy>Math.abs(g.dx)))e.preventDefault()},ligadas=new WeakSet();
  let espera=0;const olha=()=>{espera=0;const L=abertas();for(const e of L)if(!ligadas.has(e)){ligadas.add(e);e.addEventListener("touchmove",segura,{passive:false})}if(L.length||menuAberto())poe()};
  new MutationObserver(()=>{if(!espera)espera=setTimeout(olha,60)}).observe(d.body,{childList:true,subtree:true,attributes:true,attributeFilter:["class","open","hidden","aria-expanded"]});
  olha();

  // ---- menu ----
  const larg=()=>painel().offsetWidth||320;
  function poeMenu(p){const q=painel();q.style.transform=`translateX(${(LADOM*(1-p)*100).toFixed(2)}%)`;if(fundo)fundo.style.opacity=(p*FORTE).toFixed(3)}
  function soltaMenu(abre){hd.classList.remove("puxa");if(menuAberto()!==abre)menu().click();painel().style.transform="";if(fundo)fundo.style.opacity=""}
  function fecharMenu(){if(menuAberto())menu().click()}

  // ---- de quem é o gesto ----
  const PRESO='input[type=range],textarea,select,canvas,iframe,video,[draggable=true],[contenteditable=true]';
  // o que troca de conteúdo arrastando para o lado
  const LADO='#cur,#jogos,.livro,.mesa,.vs-cx,.vp,#abre,[data-sem-gesto]';
  function andaDeLado(e){for(let n=e;n&&n!==d.body&&n.nodeType===1;n=n.parentElement){if(n.matches(PRESO+","+LADO)||n.id==="today"&&n.querySelector(".hj-dots"))return true;
    const o=getComputedStyle(n);if(/auto|scroll/.test(o.overflowX)&&n.scrollWidth>n.clientWidth+2||/none|pan-y/.test(o.touchAction))return true}return false}
  // a janela desce se tudo entre o dedo e ela está no topo, e se ninguém está no meio de um texto (o envio de meme pergunta antes de fechar)
  const DESCE='.vw,#sgm.open,#fbm.open,.nsp-ov.open,.cg-ov.open,.modal.open,dialog[open]:not(.cf18,.rt,.cq-zoom)';
  function podeDescer(e,j){for(let n=e;n&&n.nodeType===1;n=n.parentElement){if(n.matches(PRESO)||n.matches(":focus")&&n.matches("input")||n.scrollTop>0||getComputedStyle(n).touchAction==="none")return false;if(n===j)break}
    return!j.querySelector(".pkstage,.rx-ed.cheio")&&!j._mexeu&&(adm||j.matches(".modal")||![...j.querySelectorAll("textarea")].some(t=>t.value.trim()&&vis(t)))}
  const caixa=j=>j.matches("dialog")?j:j.firstElementChild;

  // ---- os gestos ----
  let g=null,quadro=0;
  const pinta=()=>{quadro=0;if(!g||!g.modo)return;
    if(g.tipo==="desce"){g.cx.style.translate=`0 ${Math.max(0,g.dy)}px`;return}
    poeMenu(Math.max(0,Math.min(1,(g.tipo==="abre"?-g.dx*LADOM:g.w-g.dx*LADOM)/g.w)))};
  function larga(){if(quadro)cancelAnimationFrame(quadro);quadro=0;const x=g;g=null;return x}
  addEventListener("touchstart",e=>{if(g&&g.modo)cancela();g=null;if(e.touches.length!==1)return;const t=e.touches[0],el=e.target;if(!el||el.nodeType!==1||!el.closest)return;
    const n={x:t.clientX,y:t.clientY,dx:0,dy:0,modo:false,tipo:"",ult:[[e.timeStamp,t.clientX,t.clientY]]},j=el.closest(DESCE);
    if(menuAberto()){if(!estreita()||!painel().contains(el)&&el!==fundo)return;n.tipo="fecha";n.fora=el===fundo}
    else if(j){if(!podeDescer(el,j))return;n.tipo="desce";n.j=j;n.cx=caixa(j);if(!n.cx)return}
    else{if(!hd||!fundo||!estreita()||abertas().length||(adm?t.clientX>BORDA:t.clientX<innerWidth-BORDA)&&andaDeLado(el))return;n.tipo="abre"}
    g=n},{passive:true,capture:true});
  addEventListener("touchmove",e=>{if(!g)return;if(e.touches.length!==1)return cancela();const t=e.touches[0];g.dx=t.clientX-g.x;g.dy=t.clientY-g.y;
    if(!g.modo){const ax=Math.abs(g.dx),ay=Math.abs(g.dy);if(ax<9&&ay<9)return;
      if(!(g.tipo==="abre"?g.dx*LADOM<0&&ax>ay*1.25:g.tipo==="fecha"?g.dx*LADOM>0&&ax>ay*1.25:g.dy>0&&ay>ax*1.25)){g=null;return}
      g.modo=true;g.x=t.clientX;g.y=t.clientY;g.dx=g.dy=0; // o começo do gesto não dá tranco
      if(g.tipo==="desce"){g.cx.style.transition="none"}else{g.w=larg();hd.classList.add("puxa");poeMenu(g.tipo==="abre"?0:1)}}
    g.ult.push([e.timeStamp,t.clientX,t.clientY]);if(g.ult.length>5)g.ult.shift();if(!quadro)quadro=requestAnimationFrame(pinta)},{passive:true,capture:true});
  function volta(cx){cx.style.transition="translate .24s cubic-bezier(.22,.8,.24,1)";cx.style.translate="0 0";setTimeout(()=>{cx.style.transition=cx.style.translate=""},260)}
  function cancela(){const x=larga();if(!x||!x.modo)return;if(x.tipo==="desce")volta(x.cx);else soltaMenu(x.tipo==="fecha")}
  addEventListener("touchend",e=>{const x=larga();if(x&&!x.modo&&x.fora)return fecharMenu(); // tocou fora do menu
    if(!x||!x.modo)return;e.stopImmediatePropagation(); // o gesto foi nosso: o carrossel que está embaixo não troca junto
    // velocidade em px/ms no fim do gesto; dedo parado antes de soltar (mais de 30 ms sem mexer) não está puxando: velocidade zero
    const a=x.ult[0],b=x.ult[x.ult.length-1],dt=Math.max(1,b[0]-a[0]),parado=e.timeStamp-b[0]>30,vx=parado?0:(b[1]-a[1])/dt,vy=parado?0:(b[2]-a[2])/dt;
    if(x.tipo!=="desce"){const v=vx*LADOM,dx=x.dx*LADOM;soltaMenu(x.tipo==="abre"?v<-.35||v<.2&&-dx>x.w*.33:!(v>.35||v>-.2&&dx>x.w*.33));return}
    if(!(x.dy>130&&vy>-.2||vy>.55&&x.dy>28))return volta(x.cx);
    const fim=()=>{fecha(x.j);setTimeout(()=>{if(x.j.isConnected&&vis(x.j)&&vis(x.cx))volta(x.cx);else x.cx.style.transition=x.cx.style.translate=""},60)}; // continuou aberta (perguntou antes de fechar): volta para o lugar
    if(matchMedia("(prefers-reduced-motion:reduce)").matches)return fim();
    x.cx.style.transition="translate .18s ease-in";x.cx.style.translate=`0 ${innerHeight}px`;setTimeout(fim,170)},{capture:true});
  addEventListener("touchcancel",cancela,{passive:true,capture:true});

  // ---- com o teclado aberto, a barra de baixo sai da frente ----
  const vv=window.visualViewport;if(vv)vv.addEventListener("resize",()=>h.classList.toggle("app-tecla",vv.scale<1.05&&vv.height<innerHeight*.78));
};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",liga,{once:true});else liga()}
