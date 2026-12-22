// Vídeo do X (Twitter): explicação e escolha do recorte, na hora de enviar ou editar um meme.
// O X só libera o post inteiro (dez/2026), então a pessoa escolhe o formato da caixa (16:9, quadrado ou vertical) e arrasta o
// post até o vídeo ficar centralizado nela. Usado no "Enviar meme" (index.html), no painel (seppzone/admin.js) e no "Ajustar
// recorte" do player (viewer.js). Resultado: { y, h, H, x, w } em px do post oficial de 550px (memes.video_corte), ou null = automático.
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
  const raiz=el("div","rx");raiz.setAttribute("role","group");raiz.setAttribute("aria-label","Recorte do vídeo do X");
  if(op.explicar!==false){const a=el("div","rx-ex");a.append(el("b","","Vídeo do X: como ele vai aparecer"),
    el("p","","O X não deixa outros sites tocarem só o vídeo, ele libera apenas o post inteiro. Por isso o museu mostra o post oficial com o texto e as bordas escondidos, e quem visita vê só o que estiver dentro da caixa."),
    el("p","","Escolha o formato do vídeo e arraste o post até o vídeo ficar centralizado na caixa."));raiz.append(a)}
  const fs=el("div","rx-fs");fs.setAttribute("role","radiogroup");fs.setAttribute("aria-label","Formato do vídeo");
  const botoes={};for(const [f,d] of Object.entries(FORMATOS)){const l=el("label","rx-f"),i=el("input");i.type="radio";i.name=k0;i.value=f;const s=el("span"),ic=el("i","rx-i rx-i"+f.replace(":","x"));ic.setAttribute("aria-hidden","true");s.append(ic,el("b","",d.nome),el("small","",d.det));l.append(i,s);fs.append(l);botoes[f]=i}
  const palco=el("div","rx-palco"),post=el("iframe","rx-post"),cx=el("div","rx-cx"),pega=el("div","rx-pega"),esp=el("p","rx-esp","Carregando o post do X…");
  post.title="Post do X";post.tabIndex=-1;post.src=`https://platform.twitter.com/embed/Tweet.html?id=${id}&dnt=true&hideThread=true&hideCard=false&lang=pt&theme=dark`;
  pega.tabIndex=0;pega.setAttribute("role","application");pega.setAttribute("aria-label","Arraste o post, ou use as setas do teclado, até o vídeo ficar centralizado na caixa");pega.hidden=true;cx.hidden=true;
  palco.append(post,cx,pega,esp);
  const lz=el("label","rx-z");lz.append(el("span","","Zoom"));const z=el("input");z.type="range";z.min=60;z.max=250;z.step=1;z.value=100;z.disabled=true;lz.append(z);
  const auto=el("button","rx-b","Centralizar sozinho");auto.type="button";auto.disabled=true;
  const msg=el("p","rx-m");msg.setAttribute("aria-live","polite");
  const pe=el("div","rx-pe");pe.append(lz,auto);raiz.append(fs,palco,pe,msg);caixa.append(raiz);
  let valor=op.valor||null,H=0,f=formatoDe(valor),x=0,y=0,w=0;botoes[f].checked=true;
  const alt=()=>Math.round(w/FORMATOS[f].r);
  const maxW=()=>Math.floor(Math.min(LARG,H*FORMATOS[f].r));
  const prender=()=>{w=Math.round(lim(w,Math.min(120,maxW()),maxW()));x=Math.round(lim(x,0,LARG-w));y=Math.round(lim(y,0,H-alt()))};
  const padrao=()=>{w=Math.min(FORMATOS[f].w,maxW());x=Math.round(ESQ+(VID-w)/2);y=H-RODAPE-alt();prender()};
  let k=1;
  const desenhar=()=>{if(!H)return;const W=palco.clientWidth,A=palco.clientHeight;if(!W||!A)return;const r=FORMATOS[f].r,bw=Math.min(W-28,(A-28)*r),bh=bw/r;k=bw/w;
    cx.style.cssText=`width:${bw}px;height:${bh}px;left:${(W-bw)/2}px;top:${(A-bh)/2}px`;
    post.style.cssText=`width:${LARG}px;height:${H}px;transform:translate(${(W-bw)/2-x*k}px,${(A-bh)/2-y*k}px) scale(${k})`};
  const mudou=porFormato=>{prender();valor={y,h:alt(),H,x,w};desenhar();op.aoMudar&&op.aoMudar(valor,porFormato?f:null)};
  const chegou=ev=>{if(ev.source!==post.contentWindow)return;const h=alturaDoPost(ev.data);if(!h||h===H)return;const primeiro=!H;H=h;
    // posição guardada: ancorada no fim do post, como no player
    if(valor){w=valor.w||VID;x=valor.w?valor.x:ESQ;y=valor.y+(H-valor.H);prender()}else padrao();
    if(primeiro){esp.remove();cx.hidden=pega.hidden=false;z.disabled=auto.disabled=false;clearTimeout(tempo);raiz.classList.add("ok");msg.textContent=""}
    z.value=Math.round(FORMATOS[f].w/w*100);desenhar()};
  addEventListener("message",chegou);
  // o prazo só conta com a caixa na tela: fora dela (no meio de um formulário comprido) o navegador segura o post
  let tempo=0;const olho=new IntersectionObserver(l=>{if(H)return olho.disconnect();if(!l[l.length-1].isIntersecting){clearTimeout(tempo);tempo=0;return}if(tempo)return;
    tempo=setTimeout(()=>{if(!H){esp.textContent="Não deu para carregar o post agora.";msg.textContent="Pode salvar assim mesmo: o site recorta sozinho e a equipe ajusta depois."}},12000)});olho.observe(palco);
  fs.addEventListener("change",e=>{f=e.target.value;if(!H)return op.aoMudar&&op.aoMudar(valor,f);padrao();z.value=100;mudou(true)});
  let a=null;
  pega.addEventListener("pointerdown",e=>{if(e.button)return;a={px:e.clientX,py:e.clientY,x,y};pega.setPointerCapture(e.pointerId);pega.classList.add("pegou")});
  pega.addEventListener("pointermove",e=>{if(!a)return;x=a.x-(e.clientX-a.px)/k;y=a.y-(e.clientY-a.py)/k;prender();desenhar()});
  const solta=()=>{if(a){a=null;pega.classList.remove("pegou");mudou()}};pega.addEventListener("pointerup",solta);pega.addEventListener("pointercancel",solta);
  // setas movem o post (como arrastar); Shift anda mais
  pega.addEventListener("keydown",e=>{const d={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[1,0],ArrowRight:[-1,0]}[e.key];if(!d)return;e.preventDefault();const p=e.shiftKey?20:3;x+=d[0]*p;y+=d[1]*p;mudou()});
  z.addEventListener("input",()=>{const mx=x+w/2,my=y+alt()/2;w=FORMATOS[f].w*100/z.value;prender();x=mx-w/2;y=my-alt()/2;mudou()});
  auto.addEventListener("click",()=>{padrao();z.value=100;mudou()});
  const ro=new ResizeObserver(desenhar);ro.observe(palco);
  return{id,ler:()=>valor,destruir(){removeEventListener("message",chegou);clearTimeout(tempo);olho.disconnect();ro.disconnect();caixa.textContent=""}};
}
window.RecorteX={montar,idDoPost,formatoDe};
})();
