// Página inicial: do céu ao inferno. Desenha atrás do conteúdo (nada aqui recebe clique nem é lido por leitor de tela):
// - .ceu: nuvens em quatro camadas andando para a esquerda, as da frente mais rápido, estrelas no modo noturno (brilham uma de cada vez) e os raios do logo (#rays);
// - .meio: o céu descendo, atrás dos memes, até ficar laranja/vermelho (no noturno: estrelas soltas);
// - .limiar: rochas com lava, fumaça subindo (canvas) e brasas, atrás dos "facts".
// O fogo do rodapé vale para o site todo e fica no theme.css + renderFooter (common.js).
(()=>{
const T=1868,raiz=document.documentElement,rays=document.querySelector(".rays-wrap");
if(!rays||!document.body.classList.contains("home"))return;
const parado=matchMedia("(prefers-reduced-motion:reduce)");
const topo=s=>{const e=document.querySelector(s);return e&&e.offsetParent!==null?e.getBoundingClientRect().top+scrollY:null};
const sorteio=s=>()=>(s=s*16807%2147483647)/2147483647; // sempre o mesmo desenho
const novo=(classe,html)=>{const e=document.createElement("div");e.className=classe;e.setAttribute("aria-hidden","true");e.innerHTML=html;return e};

/* ---- nuvens: quatro camadas desenhadas (tema/nuvem-*.webp), da mais longe para a mais perto. O tamanho e a velocidade ficam no ceu.css ---- */
const NUVENS=["soltas","longe","perto","frente"].map(n=>`<div class="cm ${n}"></div>`).join("");
// cor dos tufos nos cantos dos memes
const CORES={
  escuro:{canto:[["#1f3148","#1a293f"],["#2c425c","#243750"]],cantoAla:[["#33285e","#2a2350"],["#43347a","#362c66"]]},
  claro:{canto:[["#eef0e6","#f6f2de"],["#ffffff","#fffdf0"]],cantoAla:[["#f3e4fb","#fdf1fb"],["#ffffff","#fff6fb"]]}};
// estrelas: 110 pontinhos parados e 12 maiores que brilham uma de cada vez, em ordem sorteada (brilhar)
// [x em %, y em px, tamanho]; ficam nos vãos do topo, fora dos textos. As de baixo (y > 260) só aparecem em tela larga
const ESTRELAS=[[40,112,1.1],[46,250,.7],[57,100,.55],[70,94,.9],[83,122,.5],[92,98,.7],[97.4,230,.8],[97,340,.5],[2.2,130,.6],[2.6,236,.45],[3,340,.5],[41.5,330,.45]];
function estrelas(){
  const R=sorteio(3),pontos=Array.from({length:110},()=>`<circle cx="${(R()*T).toFixed()}" cy="${(12+R()*R()*560).toFixed()}" r="${(.6+R()*1.1).toFixed(2)}" opacity="${(.25+R()*.6).toFixed(2)}"/>`).join("");
  return `<svg class="est" viewBox="0 0 ${T} 900" preserveAspectRatio="xMidYMin slice"><g fill="#cfe4ff">${pontos}</g></svg>`+
    ESTRELAS.map(([x,y,s])=>`<svg class="pisca${y>260?" larga":""}" viewBox="-16 -16 32 32" style="left:${x}%;top:${y}px;--e:${(s*30).toFixed()}px"><circle r="7" fill="#9fd0ff" opacity=".25"/><path d="M0-16Q.9-.9 16 0 .9.9 0 16-.9.9-16 0-.9-.9 0-16Z" fill="#e6f3ff"/></svg>`).join("");
}
// uma estrela por vez: acende, apaga e só então vem a próxima. Passa por todas as que estão à vista antes de repetir; parada fora da tela ou em outra aba
let filaE=[],ultE=null,relE=0;
function brilhar(){
  if(!ceu||ceu.classList.contains("fora")||document.hidden||raiz.dataset.theme!=="dark")return;
  const V=[...ceu.querySelectorAll(".pisca")];if(V.some(e=>e.classList.contains("brilha")))return;
  const vale=e=>e.isConnected&&e.style.visibility!=="hidden"&&e.getClientRects().length;
  filaE=filaE.filter(vale);
  if(!filaE.length){filaE=V.filter(vale).sort(()=>Math.random()-.5);if(filaE.length>1&&filaE[0]===ultE)filaE.push(filaE.shift())}
  const e=ultE=filaE.shift();if(!e)return;e.classList.add("brilha");e.addEventListener("animationend",()=>e.classList.remove("brilha"),{once:true});
}
// atrás dos memes, à noite: poucas estrelas soltas e uma cadente, só no meio (nada atrás do título nem do "Enviar meme")
function noite(){
  const R=sorteio(5),p=Array.from({length:9},(_,i)=>`<circle cx="${(560+i*52+R()*30).toFixed()}" cy="${(14+R()*60).toFixed()}" r="${(.8+R()*.8).toFixed(2)}" opacity="${(.4+R()*.4).toFixed(2)}"/>`).join("");
  return `<svg class="noite" viewBox="0 0 1476 100" preserveAspectRatio="xMidYMin slice"><g fill="#dcebff">${p}</g><path d="M1000 50L1042 24" stroke="url(#met)" stroke-width="1.8" stroke-linecap="round"/><defs><linearGradient id="met" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs></svg>`;
}
function canto(cor,lado){
  const L=[[[0,40,58],[52,30,38],[84,52,34],[30,95,60]],[[-5,92,60],[45,105,46],[78,118,34]]];
  return `<svg class="canto ${lado}" viewBox="0 0 150 230">${L.map((b,i)=>`<g fill="${cor[1][i]}">${b.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g><g fill="${cor[0][i]}">${b.map(([x,y,r])=>`<circle cx="${x-4}" cy="${y+5}" r="${r-3}"/>`).join("")}</g>`).join("")}</svg>`;
}
function brasas(){
  const R=sorteio(9);
  return Array.from({length:22},(_,i)=>`<b class="brasa" style="${i%2?"left":"right"}:${(R()*13).toFixed(1)}%;bottom:${(20+R()*30).toFixed()}%;--t:${(6+R()*7).toFixed(1)}s;--d:-${(R()*12).toFixed(1)}s;--x:${((R()-.4)*70).toFixed()}px;--s:${(.6+R()*.9).toFixed(2)}"></b>`).join("");
}

/* ---- monta tudo (de novo quando muda o tema ou a largura da tela) ---- */
let ceu,meio,limiar,larg=0;
const obs=new IntersectionObserver(l=>l.forEach(e=>{e.target.classList.toggle("fora",!e.isIntersecting);e.target.ligarFumaca?.(e.isIntersecting)}),{rootMargin:"200px"});
function montar(){
  const N=raiz.dataset.theme==="dark",C=CORES[N?"escuro":"claro"],ala=typeof ALA!=="undefined"&&!!ALA,W=raiz.clientWidth;
  larg=W;document.body.prepend(rays);[ceu,meio,limiar].forEach(e=>{if(e){obs.unobserve(e);e.remove()}});
  ceu=novo("ceu",(N?estrelas():"")+NUVENS);
  const cc=ala?C.cantoAla:C.canto;
  meio=novo("meio",canto(cc,"e")+canto(cc,"d")+(N?noite():""));
  limiar=novo("limiar",`<canvas class="fumaca e"></canvas><canvas class="fumaca d"></canvas><i class="rochas e"></i><i class="rochas d"></i>${brasas()}`);
  document.body.prepend(ceu,meio,limiar);
  ceu.insertBefore(rays,ceu.querySelector(".cm"));
  posicionar();[ceu,limiar].forEach(e=>obs.observe(e));fumaca(limiar);
  clearInterval(relE);filaE=[];if(N&&!matchMedia("(prefers-reduced-motion:reduce)").matches)relE=setInterval(brilhar,1250);
}
// estrela que ficaria atrás de um texto do topo some (a frase de "Hoje na história da internet brasileira" muda de tamanho conforme o dia)
function livrarTextos(){
  const E=[...ceu.querySelectorAll(".pisca")];if(!E.length)return;const R=[],g=document.createRange();
  for(const a of [document.querySelector(".hero"),document.querySelector("#today")?.parentElement]){if(!a)continue;const w=document.createTreeWalker(a,NodeFilter.SHOW_TEXT);
    while(w.nextNode()){if(!w.currentNode.data.trim())continue;g.selectNodeContents(w.currentNode);R.push(...g.getClientRects())}}
  E.forEach(e=>{e.style.visibility="";const b=e.parentNode.getBoundingClientRect(),x=b.left+b.width*parseFloat(e.style.left)/100,y=b.top+parseFloat(e.style.top),d=parseFloat(e.style.getPropertyValue("--e"))*.5+2;
    if(R.some(r=>r.width&&Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom))<d))e.style.visibility="hidden"})}
function posicionar(){
  const fimCeu=Math.min(topo(".pulse")??9e9,topo("#tl")??9e9),ini=topo("#jogos")??topo("#browse"),facts=topo(".facts"),rod=topo(".ft-band");
  if(fimCeu<9e9){ceu.style.height=fimCeu+260+"px";rays.style.height=fimCeu+"px"}
  const l=document.querySelector(".hero .sun img");
  if(l){const b=l.getBoundingClientRect();ceu.style.setProperty("--gx",b.left+b.width/2+"px");ceu.style.setProperty("--gy",b.top+scrollY+b.height*.45+"px")}
  livrarTextos();
  const ok=ini!==null&&facts!==null&&rod!==null;meio.hidden=limiar.hidden=!ok;if(!ok)return;
  meio.style.top=ini-30+"px";meio.style.height=rod-ini+30+"px";
  limiar.style.top=facts-185+"px";limiar.style.height=rod-facts+185+"px";
}

/* ---- fumaça: bolas que nascem na boca da lava, sobem pelo caminho, crescem e se fundem numa fumaça só ---- */
// coordenadas da arte das rochas (2214 x 513). Cada lado fica preso na sua borda da tela: no celular as duas pontas aparecem
const CAMINHO=[[[288,462],[262,425],[205,382],[182,335],[136,292],[110,242],[92,190],[94,136],[118,84],[156,40]],[[1902,466],[1925,425],[1976,372],[2020,318],[2062,268],[2084,218],[2100,168],[2096,116],[2070,70],[2032,34]]];
// engrossa até o meio e depois afina: no alto as bolas ficam pequenas, se soltam e somem uma a uma (sem corte reto)
const RAIO=[11,25,35,42,46,47,41,31,18,3],QTD=17,CICLO=34;
const entre=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const curva=(L,p)=>{const x=p*(L.length-1),i=Math.min(L.length-2,x|0),t=x-i,em=j=>L[Math.max(0,Math.min(L.length-1,j))];const h=(a,b,c,d)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));const q=[em(i-1),em(i),em(i+1),em(i+2)];return Array.isArray(L[0])?[h(...q.map(v=>v[0])),h(...q.map(v=>v[1]))]:h(...q)};
const TONS=y=>{const u=Math.max(0,Math.min(1,(y-110)/300)),s=u*u*(3-2*u);return[entre([116,88,80],[186,98,66],s),entre([99,75,69],[158,80,56],s),entre([82,59,56],[128,62,48],s)]};
let relogioFum=0;
function fumaca(caixa){
  clearTimeout(relogioFum);
  const telas=[...caixa.querySelectorAll("canvas")],ctx=telas.map(t=>t.getContext("2d")),R=sorteio(7);
  // cada lado tem a sua tela, só do tamanho da fumaça (LARG x altura em coordenadas da arte): desenhar a faixa inteira pesava no celular
  const LARG=330;let tons=[],corte=null;
  const bolas=[0,1].map(()=>Array.from({length:QTD*2},(_,i)=>({f:(i%QTD+R()*.5)/QTD,tras:i>=QTD,k:.82+R()*.4,ox:R()-.5,oy:R()-.5,w:R()*6.28,meiaLua:i%3!==1})));
  let W=0,H=0,E=1,dpr=1,ult=0,alto=40;
  const desenhar=t=>{
    ult=t;if(!W||!H)return;
    const tom=tons;
    for(const l of [0,1]){
      const d=l?1:-1,c=ctx[l],cv=telas[l],bola=(x,y,r,cor)=>{c.fillStyle=cor;c.beginPath();c.arc(x,y,Math.max(0,r),0,6.2832);c.fill()};
      c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation="source-over";c.clearRect(0,0,cv.width,cv.height);
      c.setTransform(E*dpr,0,0,E*dpr,(l?-(2214-LARG)*E:0)*dpr,cv.height-513*E*dpr);
      const L=bolas[l].map(p=>{const f=(p.f+t/CICLO)%1,[x,y0]=curva(CAMINHO[l],f),y=y0<330?330-(330-y0)*(330-alto)/290:y0,e=Math.max(0,curva(RAIO,f)),solta=1+Math.max(0,f-.6)*3.2,b=Math.sin(t*.55+p.w);return{f,p,r:e*p.k*(1+.035*b)*(p.tras?.95:1),x:x+p.ox*(e*.8+(solta-1)*30)+(p.tras?d*e*1.05:0)+b*e*.05,y:y+p.oy*e*.5+(p.tras?e*.35:0)}}).sort((a,b)=>b.f-a.f);
      const tras=L.filter(o=>o.p.tras),frente=L.filter(o=>!o.p.tras);
      tras.forEach(o=>bola(o.x,o.y,o.r,tom[2]));
      tras.forEach(o=>o.p.meiaLua&&bola(o.x-d*o.r*.12,o.y-o.r*.14,o.r*.8,tom[1]));
      frente.forEach(o=>bola(o.x,o.y,o.r,tom[0]));
      frente.forEach(o=>{
        if(!o.p.meiaLua)return;
        const z=(l?.75:2.4)+Math.sin(t*.12+o.p.w)*.45,X=Math.cos(z),Y=Math.sin(z);
        bola(o.x+X*o.r*.2,o.y+Y*o.r*.2,o.r*.76,tom[1]);bola(o.x-X*o.r*.06,o.y-Y*o.r*.06,o.r*.66,tom[0]);
      });
      frente.forEach(o=>o.p.meiaLua||bola(o.x+d*o.r*.34,o.y+o.r*.3,o.r*.5,tom[1]));
      // a ponta vai ficando transparente; como ela já afinou, não aparece linha
      c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation="destination-in";c.fillStyle=corte;c.fillRect(0,0,cv.width,cv.height);
    }
  };
  const medir=()=>{
    const w=caixa.clientWidth,h=caixa.clientHeight;if(w===W&&h===H)return;W=w;H=h;if(!w||!h)return; // escondida
    dpr=Math.min(W<=760?1.5:2,devicePixelRatio||1);
    E=Math.max(W/2214,Math.min((H-60)/513,W<=760?.3:W<1100?.42:9));alto=Math.max(30,513-H/E+30);caixa.style.setProperty("--rw",2214*E+"px");
    const lw=Math.ceil(LARG*E),lh=Math.ceil(Math.min(H,(513-alto+45)*E));
    telas.forEach(t=>{t.width=lw*dpr;t.height=lh*dpr;t.style.width=lw+"px";t.style.height=lh+"px"});
    const c=ctx[0],y=v=>(lh-(513-v)*E)*dpr;
    tons=[0,1,2].map(i=>{const g=c.createLinearGradient(0,60,0,450);for(let j=0;j<=6;j++)g.addColorStop(j/6,`rgb(${TONS(60+65*j)[i].map(Math.round)})`);return g});
    corte=c.createLinearGradient(0,y(alto-15),0,y(alto+170));[[0,"#0000"],[.35,"#0006"],[.7,"#000d"],[1,"#000"]].forEach(p=>corte.addColorStop(...p));
    desenhar(ult)};
  caixa.medirFumaca=medir;medir();
  if(parado.matches)return;
  // a fumaça é lenta: 20 quadros por segundo bastam (15 no celular). Fora da tela ou com a aba escondida, o relógio para
  const passo=()=>{clearTimeout(relogioFum);if(!caixa.isConnected||document.hidden)return;desenhar(performance.now()/1000);relogioFum=setTimeout(passo,W<=760?66:50)};
  caixa.ligarFumaca=v=>{clearTimeout(relogioFum);if(v)passo()};
  }

montar();
new ResizeObserver(()=>{if(Math.abs(raiz.clientWidth-larg)>1)montar();else{posicionar();limiar.medirFumaca()}}).observe(document.body);
new MutationObserver(montar).observe(raiz,{attributes:true,attributeFilter:["data-theme"]});
addEventListener("load",posicionar);
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&!limiar.classList.contains("fora"))limiar.ligarFumaca?.(true)});
})();
