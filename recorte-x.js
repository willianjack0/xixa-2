// Vídeo do X (Twitter): explicação e escolha do recorte, na hora de enviar ou editar um meme.
// O X só libera o post inteiro (dez/2026), então a pessoa escolhe o formato da caixa (16:9, quadrado ou vertical) e arrasta o
// post até o vídeo ficar centralizado nela. Usado no "Enviar meme" (index.html), no painel (seppzone/admin.js) e no "Ajustar
// recorte" do player (viewer.js). No toque (celular e tablet) o ajuste abre em tela cheia: na página, a caixa é só a prévia e não
// atrapalha a rolagem. Resultado: { y, h, H, x, w } em px do post oficial de 550px (memes.video_corte), ou null = automático.
(function(){
const LARG=550,ESQ=18,VID=499,RODAPE=127; // medidas do post oficial (as mesmas do player.js)
const FORMATOS={"16:9":{nome:"Deitado",det:"16:9",r:16/9,w:VID},"1:1":{nome:"Quadrado",det:"1:1",r:1,w:VID},"9:16":{nome:"Vertical",det:"9:16",r:9/16,w:281}};
const idDoPost=u=>{const m=/^https?:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/\w{1,15}\/status\/(\d{5,25})/i.exec(String(u||"").trim());return m?m[1]:null};
const alturaDoPost=d=>{try{if(typeof d==="string")d=JSON.parse(d)}catch(e){return 0}const e=d&&d["twttr.embed"],h=e&&e.method==="twttr.private.resize"&&Array.isArray(e.params)?Number(e.params[0]&&e.params[0].height):0;return h>=100&&h<=5000?Math.round(h):0};
const lim=(v,a,b)=>Math.max(a,Math.min(Math.max(a,b),v));
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
const formatoDe=c=>{if(!c)return"16:9";const r=(c.w||VID)/c.h;return r>1.3?"16:9":r<.8?"9:16":"1:1"};
let n=0;
/** monta em `caixa`. op: { url, valor, explicar (padrão true), aoMudar(valor, formato) }. Devolve { ler(), id, destruir() }. */
function montar(caixa,op){
  const id=idDoPost(op.url);if(!id)return null;
  const k0="rx"+(++n);caixa.textContent="";
  const toque=matchMedia("(pointer:coarse)").matches,raiz=el("div","rx"+(toque?" toque":""));raiz.setAttribute("role","group");raiz.setAttribute("aria-label","Recorte do vídeo do X");
  if(op.explicar!==false){const a=el("div","rx-ex");a.append(el("b","","Vídeo do X: como ele vai aparecer"),
    el("p","","O X não deixa outros sites tocarem só o vídeo, ele libera apenas o post inteiro. Por isso o museu mostra o post oficial com o texto e as bordas escondidos, e quem visita vê só o que estiver dentro da caixa."),
    el("p","",toque?"Escolha o formato do vídeo e toque em \"Centralizar o vídeo\".":"Escolha o formato do vídeo e arraste o post até o vídeo ficar centralizado na caixa."));raiz.append(a)}
  const fs=el("div","rx-fs");fs.setAttribute("role","radiogroup");fs.setAttribute("aria-label","Formato do vídeo");
  const botoes={};for(const [f,d] of Object.entries(FORMATOS)){const l=el("label","rx-f"),i=el("input");i.type="radio";i.name=k0;i.value=f;const s=el("span"),ic=el("i","rx-i rx-i"+f.replace(":","x"));ic.setAttribute("aria-hidden","true");s.append(ic,el("b","",d.nome),el("small","",d.det));l.append(i,s);fs.append(l);botoes[f]=i}
  const palco=el("div","rx-palco"),post=el("iframe","rx-post"),cx=el("div","rx-cx"),pega=el("div","rx-pega"),esp=el("p","rx-esp","Carregando o post do X…");
  post.title="Post do X";post.tabIndex=-1;post.src=`https://platform.twitter.com/embed/Tweet.html?id=${id}&dnt=true&hideThread=true&hideCard=false&lang=pt&theme=dark`;
  pega.tabIndex=0;pega.setAttribute("role","application");pega.setAttribute("aria-label","Arraste o post, ou use as setas do teclado, até o vídeo ficar centralizado na caixa");pega.hidden=true;cx.hidden=true;
  palco.append(post,cx,pega,esp);
  // zoom: − régua +; e setas para o ajuste fino (segurar repete)
  const bt=(cls,txt,rot)=>{const b=el("button",cls,txt);b.type="button";b.disabled=true;if(rot)b.setAttribute("aria-label",rot);return b};
  const lz=el("div","rx-z"),z=el("input");z.type="range";z.min=60;z.max=250;z.step=1;z.value=100;z.disabled=true;z.setAttribute("aria-label","Zoom");
  const zm=bt("rx-k","−","Diminuir o zoom"),zM=bt("rx-k","+","Aumentar o zoom");lz.append(el("span","","Zoom"),zm,z,zM);
  const auto=bt("rx-b","Centralizar sozinho"),st=el("div","rx-st");st.setAttribute("role","group");st.setAttribute("aria-label","Mover o vídeo aos poucos");
  const setas=[["▲","Mover para cima",0,1],["▼","Mover para baixo",0,-1],["◀","Mover para a esquerda",1,0],["▶","Mover para a direita",-1,0]].map(([t,rot,dx,dy])=>{const b=bt("rx-k",t,rot);st.append(b);return[b,dx,dy]});
  const msg=el("p","rx-m");msg.setAttribute("aria-live","polite");
  const pe=el("div","rx-pe");pe.append(st,lz,auto);
  // editor: na página é uma parte do formulário; no toque, vira tela cheia (popover: fica por cima de tudo sem tirar o post do lugar, que recarregaria)
  const ed=el("div","rx-ed"),topo=el("div","rx-topo"),cancela=el("button","rx-b","Cancelar"),pronto=el("button","rx-b rx-ok","Pronto"),abre=bt("rx-abre","Centralizar o vídeo");
  cancela.type=pronto.type="button";topo.append(cancela,el("b","","Centralizar"),pronto);
  ed.append(topo,fs,el("p","rx-dica","Um dedo move, dois dedos dão zoom."),palco,abre,pe,msg);raiz.append(ed);caixa.append(raiz);
  let valor=op.valor||null,H=0,f=formatoDe(valor),x=0,y=0,w=0;botoes[f].checked=true;
  const alt=()=>Math.round(w/FORMATOS[f].r);
  const maxW=()=>Math.floor(Math.min(LARG,H*FORMATOS[f].r)),minW=()=>Math.min(Math.ceil(FORMATOS[f].w/2.5),maxW());
  const prender=()=>{w=Math.round(lim(w,minW(),maxW()));x=Math.round(lim(x,0,LARG-w));y=Math.round(lim(y,0,H-alt()))};
  const padrao=()=>{w=Math.min(FORMATOS[f].w,maxW());x=Math.round(ESQ+(VID-w)/2);y=H-RODAPE-alt();prender()};
  // a régua só vai até onde o zoom muda de fato
  const regua=()=>{z.min=Math.min(100,Math.ceil(FORMATOS[f].w/maxW()*100));z.value=Math.round(FORMATOS[f].w/w*100)};
  // perto do meio da coluna do vídeo, ou do fim dele (logo acima do rodapé do post), a caixa encaixa sozinha
  const ima=()=>{const mx=ESQ+(VID-w)/2,my=H-RODAPE-alt(),d=7;const ix=Math.abs(x-mx)<=d,iy=Math.abs(y-my)<=d;if(ix)x=mx;if(iy)y=my;prender();cx.classList.toggle("ix",ix);cx.classList.toggle("iy",iy)};
  let k=1;
  const desenhar=()=>{if(!H)return;const W=palco.clientWidth,A=palco.clientHeight;if(!W||!A)return;const r=FORMATOS[f].r,bw=Math.min(W-28,(A-28)*r),bh=bw/r;k=bw/w;
    cx.style.cssText=`width:${bw}px;height:${bh}px;left:${(W-bw)/2}px;top:${(A-bh)/2}px`;
    post.style.cssText=`width:${LARG}px;height:${H}px;transform:translate(${(W-bw)/2-x*k}px,${(A-bh)/2-y*k}px) scale(${k})`};
  const mudou=porFormato=>{prender();valor={y,h:alt(),H,x,w};desenhar();op.aoMudar&&op.aoMudar(valor,porFormato?f:null)};
  const chegou=ev=>{if(ev.source!==post.contentWindow)return;const h=alturaDoPost(ev.data);if(!h||h===H)return;const primeiro=!H;const antes=H;H=h;
    // o post cresceu depois (carregou uma imagem): o que já foi ajustado fica no mesmo lugar, contando do fim do post, como no player
    if(!primeiro){y+=H-antes;if(a)a.y+=H-antes;prender();if(valor)valor={y,h:alt(),H,x,w}}
    else if(valor){w=valor.w||VID;x=valor.w?valor.x:ESQ;y=valor.y+(H-valor.H);prender()}else padrao();
    if(primeiro){esp.remove();cx.hidden=pega.hidden=false;[z,zm,zM,auto,abre,...setas.map(q=>q[0])].forEach(b=>{b.disabled=false});clearTimeout(tempo);raiz.classList.add("ok");msg.textContent=""}
    regua();desenhar()};
  addEventListener("message",chegou);
  // o prazo só conta com a caixa na tela: fora dela (no meio de um formulário comprido) o navegador segura o post
  let tempo=0;const olho=new IntersectionObserver(l=>{if(H)return olho.disconnect();if(!l[l.length-1].isIntersecting){clearTimeout(tempo);tempo=0;return}if(tempo)return;
    tempo=setTimeout(()=>{if(!H){esp.textContent="Não deu para carregar o post agora.";msg.textContent="Pode salvar assim mesmo: o site recorta sozinho e a equipe ajusta depois."}},12000)});olho.observe(palco);
  fs.addEventListener("change",e=>{f=e.target.value;if(!H)return op.aoMudar&&op.aoMudar(valor,f);padrao();regua();mudou(true)});
  // um dedo (ou o mouse) arrasta; dois dão zoom em volta do ponto entre eles. `a` guarda de onde o gesto partiu
  let a=null;const dedos=new Map();
  const ponto=()=>{const p=[...dedos.values()],c=palco.getBoundingClientRect(),m=p.length>1?{x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2,d:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)}:{x:p[0].x,y:p[0].y,d:0};
    const bw=k*w,bh=k*alt();return{mx:m.x-c.left-(c.width-bw)/2,my:m.y-c.top-(c.height-bh)/2,d:m.d}};
  const partir=()=>{if(!dedos.size){a=null;return}const p=ponto();a={...p,x,y,w,k}};
  const livre=()=>!toque||ed.classList.contains("cheio");
  pega.addEventListener("pointerdown",e=>{if(e.button||!livre()||dedos.size>1)return;dedos.set(e.pointerId,{x:e.clientX,y:e.clientY});try{pega.setPointerCapture(e.pointerId)}catch(x){}pega.classList.add("pegou");partir()});
  pega.addEventListener("pointermove",e=>{if(!a||!dedos.has(e.pointerId))return;dedos.set(e.pointerId,{x:e.clientX,y:e.clientY});const p=ponto();
    if(a.d>10&&p.d>10){w=a.w*a.d/p.d;prender();const k2=a.k*a.w/w;x=a.x+a.mx/a.k-p.mx/k2;y=a.y+a.my/a.k-p.my/k2}else{x=a.x-(p.mx-a.mx)/k;y=a.y-(p.my-a.my)/k}
    prender();ima();regua();desenhar()});
  const solta=e=>{if(!dedos.delete(e.pointerId))return;partir();if(!dedos.size){pega.classList.remove("pegou");cx.classList.remove("ix","iy");mudou()}};
  pega.addEventListener("pointerup",solta);pega.addEventListener("pointercancel",solta);
  const passo=(dx,dy,p)=>{x+=dx*p;y+=dy*p;mudou()};
  const zoom=v=>{const mx=x+w/2,my=y+alt()/2;w=FORMATOS[f].w*100/v;prender();x=mx-w/2;y=my-alt()/2;mudou()};
  // segurar o botão repete; o clique (teclado, leitor de tela) vale um passo
  const repete=(b,fn)=>{let t=0,rep=false;const para=()=>{clearTimeout(t);t=0};b.addEventListener("pointerdown",e=>{if(e.button)return;rep=false;const vai=()=>{rep=true;fn();t=setTimeout(vai,55)};t=setTimeout(vai,380)});
    for(const n of ["pointerup","pointercancel","pointerleave"])b.addEventListener(n,para);b.addEventListener("contextmenu",e=>e.preventDefault());b.addEventListener("click",()=>{if(rep){rep=false;return}fn()})};
  setas.forEach(([b,dx,dy])=>repete(b,()=>passo(dx,dy,2)));
  repete(zm,()=>{zoom(Math.max(+z.min,+z.value-3));regua()});repete(zM,()=>{zoom(Math.min(+z.max,+z.value+3));regua()});
  // setas movem o post (como arrastar); Shift anda mais
  pega.addEventListener("keydown",e=>{const d={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[1,0],ArrowRight:[-1,0]}[e.key];if(!d)return;e.preventDefault();passo(d[0],d[1],e.shiftKey?20:3)});
  z.addEventListener("input",()=>zoom(+z.value));
  auto.addEventListener("click",()=>{padrao();regua();mudou()});
  // tela cheia no toque. Fechar pelo voltar do Android ou pelo Esc vale como "Pronto"; "Cancelar" volta ao que era
  let guarda=null;
  const abrir=()=>{if(!H||ed.classList.contains("cheio"))return;guarda={valor,x,y,w,f};raiz.style.minHeight=raiz.offsetHeight+"px";ed.classList.add("cheio");ed.setAttribute("role","dialog");ed.setAttribute("aria-label","Centralizar o vídeo do X");
    if(ed.showPopover){ed.setAttribute("popover","auto");try{ed.showPopover()}catch(e){ed.removeAttribute("popover")}}desenhar();pronto.focus({preventScroll:true})};
  const fechar=()=>{if(!ed.classList.contains("cheio"))return;ed.classList.remove("cheio");dedos.clear();a=null;try{ed.hidePopover&&ed.hasAttribute("popover")&&ed.hidePopover()}catch(e){}ed.removeAttribute("popover");ed.removeAttribute("role");ed.removeAttribute("aria-label");raiz.style.minHeight="";desenhar();abre.focus({preventScroll:true})};
  ed.addEventListener("toggle",e=>{if(e.target===ed&&e.newState==="closed")fechar()});
  ed.addEventListener("keydown",e=>{if(e.key==="Escape"&&ed.classList.contains("cheio")){e.stopPropagation();e.preventDefault();fechar()}});
  if(toque){abre.addEventListener("click",abrir);pega.addEventListener("click",abrir)}
  pronto.addEventListener("click",()=>{mudou();fechar()});
  cancela.addEventListener("click",()=>{const g=guarda;if(g){({x,y,w}=g);const troca=f!==g.f;f=g.f;botoes[f].checked=true;valor=g.valor;prender();regua();op.aoMudar&&op.aoMudar(valor,troca?f:null)}fechar()});
  const ro=new ResizeObserver(desenhar);ro.observe(palco);
  return{id,ler:()=>valor,destruir(){fechar();removeEventListener("message",chegou);clearTimeout(tempo);olho.disconnect();ro.disconnect();caixa.textContent=""}};
}
window.RecorteX={montar,idDoPost,formatoDe};
})();
