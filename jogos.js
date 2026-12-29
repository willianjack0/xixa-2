// Jogos da página inicial, um por slide: Juízo Final, Que ano foi isso?, Copa dos Memes e Zapeando.
// Carregado pelo index.html só quando a parte dos jogos está chegando na tela. Usa ALL, byId, player.js e common.js.
(function(){
"use strict";
const sec=document.getElementById("jogos");if(!sec||sec.firstChild)return;
const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
  PW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 4v8M7 7a7 7 0 1 0 10 0"/></svg>',
  MU='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM17 9l4 6M21 9l-4 6"/></svg>',
  // cenário do Juízo Final: raios e nuvens do topo do site no céu; caverna e o fogo do rodapé no inferno
  // céu em camadas (tema/juizo-*.webp): nuvens de longe, raios, nuvens soltas, mais raios e as nuvens da frente
  CENARIO=`<div class="jg-cena" aria-hidden="true"><div class="jg-azul-ceu"><div class="jg-pl"><i class="longe"></i></div><i class="jg-raios"></i><div class="jg-pl alto"><i class="n3"></i><i class="n1"></i><i class="n2"></i></div><i class="jg-raios b"></i><div class="jg-pl"><i class="perto"></i><i class="frente"></i></div></div><i class="jg-caverna"></i><i class="jg-chamas"></i></div>`,
  // vidas do "Que ano foi isso?": ampulhetas (a areia some quando a vida acaba)
  VIDA='<svg viewBox="0 0 24 32" fill="none" aria-hidden="true"><path d="M5 3h14M5 29h14" stroke-width="3.5" stroke-linecap="round"/><path class="vd" d="M7 4.5c0 6 4 8 4 11.5s-4 5.5-4 11.5h10c0-6-4-8-4-11.5s4-5.5 4-11.5z" stroke-width="1.6"/><path class="ar" d="M9 9h6c-.8 2.5-2.3 3.8-3 5.5-.7-1.7-2.2-3-3-5.5zM8.2 26.7c.3-3 2.3-4.5 3.8-5.7 1.5 1.2 3.5 2.7 3.8 5.7z"/></svg>';
const E=escapeHtml,reduz=()=>matchMedia("(prefers-reduced-motion:reduce)").matches,logado=()=>!!(typeof SESSAO!=="undefined"&&SESSAO&&SESSAO.usuario);
const hojeBR=()=>new Date(Date.now()-108e5).toISOString().slice(0,10); // o dia vira à meia-noite de Brasília
const memo={ler(k,p){try{const v=JSON.parse(localStorage.getItem(k));return v==null?p:v}catch(e){return p}},por(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const temVideo=a=>!!(a&&(a.yt||a.fb||a.rede||a.mp4)),capa=a=>a.img?miniImg(a.img):a.yt?`https://i.ytimg.com/vi/${a.yt}/hqdefault.jpg`:"";
const meme=x=>byId(x.id)||{id:x.id,t:x.titulo||"Meme"};
// foto inteira por cima dela mesma borrada (nada cortado); "cheia" só nas miniaturas
const foto=(a,cheia)=>{const u=E(capa(a));return u?`<div class="jg-img${cheia?"":" solta"}">${cheia?"":`<img src="${u}" alt="" aria-hidden="true" loading="lazy" decoding="async" width="320" height="180">`}<img src="${u}" alt="" loading="lazy" decoding="async" width="320" height="180">`:`<div class="jg-img">`};
const falta=quando=>{const m=Math.max(1,Math.round((new Date(quando)-Date.now())/6e4));return m<60?`${m} min`:m<2880?`${Math.round(m/60)} h`:`${Math.round(m/1440)} dias`};
const conquista=()=>{if(window.Conquistas)Conquistas.agendar(1500)}; // jogar pode dar conquista
// ---------- sons (sintetizados com o módulo dos pacotes, sem arquivos): só tocam depois de um toque da pessoa e respeitam o botão de som ----------
const som=(()=>{const K=window.SOM&&SOM.kit;if(!K)return()=>{};const {nota}=K,
  // volume de cada som (medidos para ficarem parecidos ao ouvido; os curtinhos precisam de mais força)
  F={aba:4,toque:4,naosalvo:1.2,sino:1.4,catraca:7,quase:1.9,raspou:2,errou:2.6,proximo:6,liga:2.4,canal:3,volume:5,desliga:2.2,apito:2.4};let g=1;
  const tom=o=>K.tom({...o,v:(o.v||.3)*g}),sopro=o=>K.sopro({...o,v:(o.v||.3)*g}),brilho=(t,q,b,v)=>K.brilho(t,q,b,v*g),acorde=(a,t,d,p,v)=>K.acorde(a,t,d,p,v*g),n=(x,t,d,v,tipo="triangle",o)=>tom({f:nota(x),t,d,v,tipo,...o});
  const L={
    aba(){sopro({d:.05,v:.1,tipo:"highpass",f:3000});n(79,0,.08,.1)},
    toque(){n(76,0,.07,.12);sopro({d:.03,v:.06,tipo:"highpass",f:4000})},
    // Juízo Final, no tempo da animação. Salvo: coro, harpa subindo com o card, asas e sininhos na chegada
    salvo(){[48,55,60,64,67,72,76].forEach((x,i)=>[-8,0,8].forEach(det=>n(x,.02+i*.03,2.6,i<2?.03:.022,i<2?"triangle":"sine",{ataque:1,det})));[79,83,86].forEach((x,i)=>n(x,.7+i*.05,2.1,.012,"sine",{ataque:.85}));
      [60,64,67,71,72,76,79,83,84,88,91,95,96].forEach((x,i)=>{n(x,.42+i*.098,.95,.085);n(x+12,.42+i*.098,.32,.022,"sine")});[.5,.95,1.4].forEach((t,i)=>sopro({t,d:.32,v:.13-i*.025,f:520,f2:240,q:.8,ataque:.1}));
      [84,88,91,96,100].forEach((x,i)=>n(x,1.74+i*.035,1.9-i*.2,.075,"sine"));for(let i=0;i<14;i++)n([96,98,100,103,105,108][i*5%6],1.76+Math.random()*.8,.35,.018,"sine")},
    // Queimado: o fogo pega, o corpo das chamas, os estalos e o sopro final, quando vira cinza
    naosalvo(){sopro({t:.04,d:.2,v:.4,tipo:"highpass",f:2600,f2:5200,ataque:.03});sopro({t:.1,d:.8,v:.75,tipo:"lowpass",f:260,f2:1500,ataque:.22});tom({f:70,f2:38,t:.1,d:.68,v:.36,ataque:.08});
      sopro({t:.15,d:2,v:.55,tipo:"lowpass",f:520,f2:240,q:.5,ataque:.4});sopro({t:.15,d:1.85,v:.14,f:1500,f2:900,q:.6,ataque:.3});for(let i=0;i<13;i++)sopro({t:.3+i*.125+Math.random()*.05,d:.16,v:.1+Math.random()*.18,tipo:"lowpass",f:500+Math.random()*500,f2:220,ataque:.03});
      for(let i=0;i<64;i++){const t=.16+i*.029+Math.random()*.05,g=Math.random()<.22;sopro({t,d:g?.03+Math.random()*.03:.007+Math.random()*.012,v:(g?.7:.34)*(.5+Math.random()*.6),tipo:g?"bandpass":"highpass",f:g?900+Math.random()*1300:2200+Math.random()*3800,q:g?1.6:.8,ataque:.001})}
      sopro({t:1.72,d:.8,v:.3,f:2600,f2:420,q:.7,ataque:.05});tom({f:95,f2:34,t:1.7,d:.42,v:.32,ataque:.02})},
    sino(){[[62,.22],[74,.12],[77.8,.07],[81,.06],[86,.05]].forEach(([x,v],i)=>{n(x,0,2.4-i*.3,v,"sine");n(x,.75,2-i*.25,v*.7,"sine")})},
    // Que ano foi isso?: catraca da régua, carimbo e o resultado
    catraca(p){sopro({d:.025,v:.16,tipo:"bandpass",f:1800+p*2200,q:3});tom({f:300+p*500,d:.025,tipo:"square",v:.04})},
    mosca(){batida();[72,76,79,84].forEach((x,i)=>n(x,.12+i*.08,i===3?.8:.14,.09,"square"));acorde([60,67,72,76],.36,.9,"triangle",.07);brilho(.4,8,88,.045)},
    quase(){batida();[72,76,79].forEach((x,i)=>n(x,.12+i*.09,i===2?.5:.16,.18))},
    raspou(){batida();n(69,.12,.16,.17);n(72,.24,.35,.17)},
    errou(){batida();[[58,.12],[56,.3],[51,.48]].forEach(([x,t],i)=>n(x,t,i===2?.55:.17,.09,"sawtooth",i===2?{f2:nota(46)}:{}));},
    proximo(){sopro({d:.22,v:.16,f:900,f2:3400,q:.9})},
    fim(){[67,64,60,55].forEach((x,i)=>n(x,i*.17,i===3?.9:.2,.17));acorde([43,55,59],.52,1,"triangle",.05)},
    recorde(){[[72,0],[72,.11],[72,.22],[77,.33],[81,.55],[84,.77]].forEach(([x,t],i)=>n(x,t,i===5?1:.16,.08,"square"));acorde([53,60,65,69,72],.78,1.5,"triangle",.07);brilho(.8,12,89,.045)},
    // Zapeando: TV de tubo
    liga(){tom({f:150,f2:60,d:.12,v:.45});sopro({d:.03,v:.3,tipo:"highpass",f:2500});tom({f:400,f2:7000,t:.05,d:.5,v:.02,ataque:.2});sopro({t:.08,d:.6,v:.14,tipo:"highpass",f:1500,q:.4})},
    desliga(){tom({f:2400,f2:60,d:.35,v:.12});sopro({d:.18,v:.16,tipo:"lowpass",f:3000,f2:200});tom({f:110,f2:50,t:.02,d:.12,v:.35})},
    canal(){sopro({d:.03,v:.25,tipo:"highpass",f:2000});tom({f:210,f2:120,d:.05,tipo:"square",v:.08});sopro({t:.04,d:.32,v:.14,tipo:"highpass",f:1200,q:.4})},
    volume(p){tom({f:420+p*7,d:.05,tipo:"triangle",v:.14})},
    // Copa: apito do juiz e a torcida
    apito(){for(const [t,d] of [[0,.13],[.2,.42]]){for(let i=0;i<d/.03;i++)tom({f:i%2?2950:2700,t:t+i*.03,d:.04,tipo:"square",v:.035,ataque:.003});sopro({t,d,v:.05,f:2800,q:6})}
      sopro({t:.35,d:1.5,v:.2,f:700,f2:1200,q:.6,ataque:.5});sopro({t:.45,d:1.3,v:.1,f:1700,f2:2300,q:.8,ataque:.45});[60,64,67].forEach((x,i)=>n(x,.5+i*.05,.9,.04,"sawtooth",{ataque:.3}))}
  };
  function batida(){tom({f:170,f2:55,d:.13,v:.5});sopro({d:.06,v:.35,tipo:"lowpass",f:1800,f2:400})} // carimbo no papel
  return (k,x)=>{try{if(SOM.ligado()){g=F[k]||1;L[k](x)}}catch(e){}}})();
async function pegar(u){const r=await fetch(u,{credentials:"same-origin"});if(!r.ok)throw Object.assign(new Error("http"),{status:r.status});return r.json()}
const erroMsg=e=>toast(e&&e.erro||"Não deu certo agora. Tente de novo.");
const semRede=(el,f)=>{el.innerHTML=`<div class="jg-carga"><p>Não deu para carregar este jogo agora.</p><button type="button" class="jg-azul">Tentar de novo</button></div>`;el.querySelector("button").onclick=f};

// ---------- um vídeo por vez, no player de cada época ----------
let tocando=null;
function pararVideo(){if(!tocando)return;const t=tocando;tocando=null;try{t.api.stop()}catch(e){}t.el.remove();t.fim&&t.fim()}
function tocarEm(caixa,a,fim){pararVideo();TV.pausar();const el=document.createElement("div");el.className="jg-video";el.innerHTML=playerHTML(a,true);caixa.append(el);
  const api=initPlayer(el.firstElementChild,a,[],null,{});tocando={api,el,fim};const pl=el.querySelector(".vp-big");pl&&pl.click()}

// ---------- Juízo Final ----------
// ícone de asa: três camadas de penas em leque, das compridas (atrás) para as curtas
const ASA=(()=>{const pena=(L,w,a,c)=>`<path transform="rotate(${a})" d="M0 0C${L*.3|0} ${-w*.9|0} ${L*.8|0} ${-w} ${L} -2C${L*.86|0} ${w*.9|0} ${L*.3|0} ${w} 0 ${w*.35|0}Z" fill="${c}"/>`;let g="";
  for(let i=0;i<9;i++)g+=pena(248-i*13,20,-58+i*13.5,"#dcebfa");for(let i=0;i<7;i++)g+=pena(168-i*9,18,-60+i*15,"#f1f8ff");for(let i=0;i<6;i++)g+=pena(98-i*5,16,-62+i*18,"#fff");
  return l=>`<svg class="jg-asa ${l}" viewBox="0 0 260 260"><g transform="${l==="d"?"":"translate(260 0) scale(-1 1) "}translate(14 150)" stroke="#9fc4e4" stroke-width="1.3">${g}</g></svg>`})();
/* A partida do meme: salvo, ganha asas e sobe por um facho de luz; não salvo, pega fogo pela borda e vira cinza no caminho do inferno.
   É um desenho por cima (não recebe toque), então o próximo meme já pode aparecer embaixo. Devolve quem cancela. */
const DUR=2.5;
function partir(cena,carta,salvo){
  const W=cena.clientWidth,H=cena.clientHeight,c0=cena.getBoundingClientRect(),r=carta.getBoundingClientRect(),cw=carta.offsetWidth,ch=carta.offsetHeight,x0=r.left-c0.left+r.width/2,y0=r.top-c0.top+r.height/2,cel=W<700,dpr=Math.min(2,devicePixelRatio||1);
  const cl=x=>Math.max(0,Math.min(1,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,R=Math.random,P=[];
  const tela=cl=>{const e=document.createElement("canvas");e.className=cl;e.width=W;e.height=H;e.setAttribute("aria-hidden","true");return e},tras=tela("jg-luz"),voo=document.createElement("div"),frente=tela("");voo.className="jg-voo";voo.setAttribute("aria-hidden","true");
  const T=tras.getContext("2d"),F=frente.getContext("2d");cena.querySelector(".jg-jz").before(tras);cena.append(voo);
  const luz=(c,x,y,raio,cor,a)=>{const g=c.createRadialGradient(x,y,0,x,y,raio);g.addColorStop(0,`rgba(${cor},${a})`);g.addColorStop(1,`rgba(${cor},0)`);c.fillStyle=g;c.fillRect(x-raio,y-raio,2*raio,2*raio)};
  const brilho=(x,y,raio,a)=>{F.globalAlpha=a;F.fillStyle="#fffbe0";F.beginPath();for(let i=0;i<8;i++){const q=i%2?raio*.18:raio,k=i*Math.PI/4;F.lineTo(x+q*Math.cos(k),y+q*Math.sin(k))}F.fill();F.globalAlpha=1};
  let quadro;
  if(salvo){
    const ceu=cena.querySelector(".jg-azul-ceu"),st=getComputedStyle(ceu),noite=document.documentElement.dataset.theme==="dark",ax=cel?W*(noite?.8:.4):W*.27,ay=cel?20:40;
    const v=document.createElement("div");v.className="jg-anjo";v.style.cssText=`left:${x0-cw/2}px;top:${y0-ch/2}px;width:${cw}px;height:${ch}px`;const cp=carta.cloneNode(true);cp.removeAttribute("aria-live");cp.querySelectorAll("button").forEach(b=>b.tabIndex=-1);
    v.innerHTML=ASA("e")+ASA("d");v.append(cp);v.insertAdjacentHTML("beforeend",'<i class="jg-aur"></i>');voo.append(v,frente);const [ae,ad]=v.querySelectorAll(".jg-asa"),au=v.querySelector(".jg-aur");let chegou=false;
    quadro=(t,passos)=>{const ab=sm(t/.45),s=sm((t-.45)/1.45),e=s*s*.55+s*.45,x=mix(x0,ax,Math.pow(e,1.5))+Math.sin(t*3)*10*(1-s)*ab,y=mix(y0,ay,e)+Math.sin(ab*Math.PI)*8,k=mix(1,.16,Math.pow(e,1.25)),b=s>0?Math.sin(t*13):0;
      v.style.transform=`translate(${x-x0}px,${y-y0}px) rotate(${-9*Math.sin(s*Math.PI)}deg) scale(${k})`;v.style.opacity=1-sm((t-1.75)/.18);
      const sc=ab*(1+.08*Math.sin(ab*Math.PI)),sx=1-.16*Math.max(0,-b),g=mix(60,0,ab)+b*17;ae.style.transform=`scale(${sc}) rotate(${g}deg) scaleX(${sx})`;ad.style.transform=`scale(${sc}) rotate(${-g}deg) scaleX(${sx})`;au.style.opacity=ab;au.style.transform=`translateY(${mix(-60,0,ab)}px)`;
      const la=ab*(1-sm((t-1.95)/.45)),dx=x-ax,dy=Math.max(60,y-ay),L=Math.hypot(dx,dy)+260*k+90;T.save();T.globalCompositeOperation="lighter";T.translate(ax,ay-40);T.rotate(Math.atan2(dy,dx));
      const gr=T.createLinearGradient(0,0,L*1.15,0);gr.addColorStop(0,`rgba(255,246,196,${.85*la})`);gr.addColorStop(.7,`rgba(255,232,150,${.36*la})`);gr.addColorStop(1,"rgba(255,232,150,0)");T.fillStyle=gr;
      for(const [m,a] of [[.62,.45],[.42,.55],[.22,.6]]){T.globalAlpha=a;T.beginPath();T.moveTo(0,-10);T.lineTo(L*1.15,-L*m);T.lineTo(L*1.15,L*m);T.lineTo(0,10);T.fill()}T.restore();luz(T,x,y,330*k+60,"255,240,180",.5*la);
      for(let p=0;p<passos;p++){if(s>0&&s<.97){for(let i=0;i<2;i++)P.push({t:"b",x:x+(R()-.5)*420*k,y:y+(R()-.3)*300*k,vx:(R()-.5)*30,vy:20+R()*50,l:0,m:.6+R()*.7,r:3+R()*8});if(R()<.34)P.push({t:"p",x:x+(R()<.5?-1:1)*(200+R()*120)*k,y:y+30*k,vx:(R()-.5)*50,vy:35+R()*30,l:0,m:2.2,r:(11+R()*9)*Math.max(.55,k),a:R()*6,w:R()*6})}}
      if(t>1.76&&!chegou){chegou=true;for(let i=0;i<34;i++){const a=R()*6.28,q=60+R()*260;P.push({t:"b",x:ax,y:ay+20,vx:Math.cos(a)*q,vy:Math.sin(a)*q+50,l:0,m:.5+R()*.6,r:4+R()*10})}}
      const fz=t>1.74?Math.exp(-(t-1.74)*4.5)*sm((t-1.72)/.06)*(1-sm((t-2.2)/.3)):0;if(fz>.01){F.globalCompositeOperation="lighter";luz(F,ax,ay+15,cel?260:420,"255,244,200",fz);luz(F,ax,ay+15,150,"255,255,255",fz);F.globalCompositeOperation="source-over";brilho(ax,ay+15,230*fz,fz)}};
  }else{voo.append(frente);
    // a carta vira um desenho só (a foto pode ser de outro site: dá para desenhar, não dá para ler os pontos)
    const C=document.createElement("canvas");C.width=cw*dpr;C.height=ch*dpr;const c=C.getContext("2d"),cs=getComputedStyle(carta);c.scale(dpr,dpr);
    const caixa=(x,y,w,h,q)=>{c.beginPath();c.moveTo(x+q,y);c.arcTo(x+w,y,x+w,y+h,q);c.arcTo(x+w,y+h,x,y+h,q);c.arcTo(x,y+h,x,y,q);c.arcTo(x,y,x+w,y,q);c.closePath()};
    c.fillStyle=cs.backgroundColor;caixa(0,0,cw,ch,20);c.fill();const im=carta.querySelector(".jg-img"),ft=im.querySelector("img:last-of-type"),ix=im.offsetLeft,iy=im.offsetTop,iw=im.offsetWidth,ih=im.offsetHeight;
    c.save();caixa(ix,iy,iw,ih,12);c.clip();c.fillStyle="#0b1626";c.fillRect(ix,iy,iw,ih);
    if(ft&&ft.complete&&ft.naturalWidth){const nw=ft.naturalWidth,nh=ft.naturalHeight,g=Math.max(iw/nw,ih/nh),p=Math.min(iw/nw,ih/nh),mini=document.createElement("canvas");mini.width=12;mini.height=8;mini.getContext("2d").drawImage(ft,0,0,12,8);
      c.globalAlpha=.6;c.imageSmoothingQuality="high";c.drawImage(mini,ix+(iw-nw*g)/2,iy+(ih-nh*g)/2,nw*g,nh*g);c.globalAlpha=1;c.drawImage(ft,ix+(iw-nw*p)/2,iy+(ih-nh*p)/2,nw*p,nh*p)}c.restore();
    const b=carta.querySelector("b"),pq=carta.querySelector("small"),es=e=>{const k=getComputedStyle(e);c.font=`${k.fontWeight} ${k.fontSize} ${k.fontFamily}`;c.fillStyle=k.color;c.textBaseline="top"};es(b);
    {const lin=[""];for(const p of b.textContent.split(" ")){const u=lin[lin.length-1],n=(u?u+" ":"")+p;if(c.measureText(n).width<=b.offsetWidth||!u)lin[lin.length-1]=n;else lin.push(p)}if(lin.length>2){lin.length=2;lin[1]+="…"}lin.forEach((l,i)=>c.fillText(l,b.offsetLeft,b.offsetTop+1+i*parseFloat(getComputedStyle(b).lineHeight)))}
    es(pq);c.fillText(pq.textContent,pq.offsetLeft,pq.offsetTop+2);
    // o que queima primeiro: ruído em três tamanhos, começando pelo canto de baixo, do lado do inferno
    const nw=120,nh=Math.round(120*ch/cw),N=new Float32Array(nw*nh),G=[7,15,31].map(k=>({k,g:Array.from({length:(k+2)*(k+2)},R)}));let mn=9,mx=-9;
    for(let y=0;y<nh;y++)for(let x=0;x<nw;x++){let q=0,p=.55;for(const {k,g} of G){const u=x/nw*k,w=y/nh*k,a=u|0,d=w|0,fx=sm(u-a),fy=sm(w-d),z=k+2;q+=p*mix(mix(g[d*z+a],g[d*z+a+1],fx),mix(g[d*z+z+a],g[d*z+z+a+1],fx),fy);p*=.55}q=q*.5+Math.hypot(1-x/nw,1-y/nh)/1.414*.75;N[y*nw+x]=q;mn=Math.min(mn,q);mx=Math.max(mx,q)}
    for(let i=0;i<N.length;i++)N[i]=(N[i]-mn)/(mx-mn);
    const peq=()=>{const e=document.createElement("canvas");e.width=nw;e.height=nh;return e},Mk=peq(),Bd=peq(),mc=Mk.getContext("2d"),bc=Bd.getContext("2d"),Q=document.createElement("canvas");Q.width=C.width;Q.height=C.height;const qc=Q.getContext("2d");
    const ax=cel?W*.72:W*.79,ay=cel?Math.min(H*.74,y0+ch*.75):H*.7;frente.width=W*dpr;frente.height=H*dpr;F.scale(dpr,dpr);
    quadro=(t,passos)=>{const s=sm((t-.15)/1.5),x=mix(x0,ax,s),y=mix(y0,ay,s*s*.75+s*.25)-Math.sin(s*Math.PI)*46,k=mix(1,.8,s),rot=(mix(0,17,s)+(t<.3?Math.sin(t*70)*2*(1-t/.3):0))*Math.PI/180,q=cl((t-.1)/1.85)*1.12-.04;
      const M=mc.createImageData(nw,nh),E=bc.createImageData(nw,nh),B=[];
      for(let i=0;i<N.length;i++){const d=N[i]-q,o=i*4;M.data[o+3]=d>0?255:d>-.02?255*(1+d/.02):0;if(d>-.02&&d<.2){const [r0,g0,b0,a]=d<.016?[255,238,150,1]:d<.04?[255,140,25,1]:d<.062?[190,45,8,.95]:d<.1?[28,12,8,.93]:[45,20,8,.75*(1-(d-.1)/.1)];E.data[o]=r0;E.data[o+1]=g0;E.data[o+2]=b0;E.data[o+3]=a*255;if(d>0&&d<.03)B.push(i)}}
      mc.putImageData(M,0,0);bc.putImageData(E,0,0);qc.globalCompositeOperation="copy";qc.drawImage(C,0,0);qc.globalCompositeOperation="source-atop";qc.drawImage(Bd,0,0,Q.width,Q.height);qc.globalCompositeOperation="destination-in";qc.drawImage(Mk,0,0,Q.width,Q.height);
      F.save();F.translate(x,y);F.rotate(rot);F.scale(k,k);F.drawImage(Q,-cw/2,-ch/2,cw,ch);F.restore();
      const co=Math.cos(rot),si=Math.sin(rot),w=cw*k,h=ch*k;for(let p=0;p<passos;p++)if(B.length)for(let i=0;i<Math.min(21,B.length/8+3);i++){const j=B[R()*B.length|0],a=(j%nw/nw-.5)*w,d=((j/nw|0)/nh-.5)*h,px=x+a*co-d*si,py=y+a*si+d*co;
        P.push({t:"f",x:px,y:py,vx:(R()-.5)*34-20*(1-s),vy:-90-R()*150,l:0,m:.3+R()*.34,r:13+R()*20});if(R()<.16)P.push({t:"e",x:px,y:py,vx:(R()-.5)*160,vy:-120-R()*200,l:0,m:.7+R()*.8,r:1.5+R()*2.3})}
      luz(T,x,y,430,"255,110,20",.5*sm(t/.4)*(1-sm((t-1.9)/.5)))};
  }
  // partículas: b brilho, p pena, f chama, e brasa. Andam em passos fixos, para a animação ser a mesma em qualquer aparelho
  const andar=dt=>{for(let i=P.length;i--;){const p=P[i];p.l+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.l>=p.m)P.splice(i,1)}};
  const pintarP=()=>{for(const p of P){const u=p.l/p.m;if(p.t==="p"){F.globalCompositeOperation="source-over";F.save();F.translate(p.x+Math.sin(p.l*3+p.w)*16,p.y);F.rotate(p.a+Math.sin(p.l*3+p.w)*.7);F.globalAlpha=Math.min(1,(1-u)*2);F.fillStyle="#fff";F.strokeStyle="#a9cbe8";F.beginPath();F.moveTo(-p.r,0);F.quadraticCurveTo(0,-p.r*.62,p.r,0);F.quadraticCurveTo(0,p.r*.5,-p.r,0);F.fill();F.stroke();F.beginPath();F.moveTo(-p.r*1.35,0);F.lineTo(p.r*.8,0);F.stroke();F.restore();continue}
    F.globalCompositeOperation="lighter";if(p.t==="b"){brilho(p.x,p.y,p.r*Math.sin(u*Math.PI),1);luz(F,p.x,p.y,p.r*1.6,"255,226,120",.5*(1-u))}else if(p.t==="f")luz(F,p.x,p.y,p.r*(1.15-u*.8),u<.25?"255,214,110":u<.55?"255,130,24":"205,40,8",.5*(1-u));else luz(F,p.x,p.y,p.r*2.6,"255,150,40",1-u)}F.globalCompositeOperation="source-over"};
  let id=0,t0=0,ant=0,resto=0;const fim=()=>{cancelAnimationFrame(id);tras.remove();voo.remove()};
  const roda=ag=>{if(!t0)t0=ant=ag;const t=(ag-t0)/1000;if(t>DUR||!voo.isConnected)return fim();resto=Math.min(.1,resto+(ag-ant)/1000);ant=ag;let n=0;while(resto>=1/30){resto-=1/30;andar(1/30);n++}
    T.clearRect(0,0,W,H);F.clearRect(0,0,W,H);quadro(t,n);pintarP();id=requestAnimationFrame(roda)};id=requestAnimationFrame(roda);return fim}
const Juizo={el:null,d:null,voos:[],
  async abrir(){try{this.d=await pegar("/api/jogos/juizo");this.pintar()}catch(e){semRede(this.el,()=>this.abrir())}},
  pintar(foco){pararVideo();const d=this.d,L=d.memes.filter(x=>byId(x.id)),i=L.findIndex(x=>x.voto==null),x=L[i],a=x&&meme(x),u=d.ultimo;
    // o cenário fica (senão as chamas recomeçariam a cada voto); só o jogo é refeito
    if(!this.el.querySelector(".jg-cena"))this.el.innerHTML=CENARIO+`<div class="jg-jz"></div>`;
    this.el.querySelector(".jg-jz").innerHTML=`<div class="jg-cab"><h2>Juízo Final</h2><p>${x?"Esse meme merece ser salvo?":"10 memes novos a cada 3 dias"}</p><div class="jg-and">${L.length?`<span class="jg-tr" aria-hidden="true">${L.map((m,k)=>`<i class="${m.voto===true?"s":m.voto===false?"n":k===i?"a":""}"></i>`).join("")}</span>`:""}<span>${x?`Meme ${i+1} de ${L.length}`:`${L.length} memes por semana`}${d.fecha_em?` · veredicto em ${falta(d.fecha_em)}`:""}</span></div></div>
    ${u?`<div class="jg-ontem">No último Juízo você acertou ${u.acertos} de ${u.votos} ${u.votos===1?"veredicto":"veredictos"}${u.xp?`<span class="jg-xp">+${u.xp} XP</span>`:""}</div>`:""}
    <div class="jg-arena"><div class="jg-lado"${x?"":" hidden"}><button type="button" class="jg-bt jg-ceu" data-v="1"${x?"":" disabled"}>SALVO</button></div>
    ${x?`<div class="jg-carta" aria-live="polite">${foto(a)}${temVideo(a)?`<button type="button" class="jg-play" aria-label="Assistir: ${E(a.t)}"><span>${PLAY}</span></button>`:""}</div><b>${E(a.t)}</b><small>${E(String(x.ano||a.y||""))}</small></div>`
      :`<div class="jg-fimj" tabindex="-1"><b>${L.length?"Você já julgou os memes desta vez!":"Nenhum meme para julgar agora"}</b><p>O veredicto sai em ${falta(d.fecha_em)}, e aí chegam outros 10 memes. Quem for salvo ganha a etiqueta de sobrevivente.${logado()?` Cada voto igual ao da maioria vale ${d.xp_por_acerto} XP.`:""}</p>${logado()?"":`<p>Com uma conta, cada voto igual ao da maioria vale ${d.xp_por_acerto} XP.</p><button type="button" class="jg-azul" data-login>Entrar</button>`}</div>`}
    <div class="jg-lado"${x?"":" hidden"}><button type="button" class="jg-bt jg-inf" data-v="0"${x?"":" disabled"}>NÃO SALVO</button></div></div>
    ${d.julgados.length?`<div class="jg-ult"><strong>Últimos julgados</strong><div>${d.julgados.map(j=>{const m=meme(j);return `<button type="button" class="jg-u" data-abre="${E(j.id)}">${foto(m,1)}</div><span><b>${E(m.t)}</b><span class="jg-bar" title="Salvo ${j.pct_salvo}% · Não salvo ${100-j.pct_salvo}%">${j.pct_salvo?`<i style="width:${j.pct_salvo}%">${j.pct_salvo>=20?j.pct_salvo+"%":""}</i>`:""}<u>${j.pct_salvo<=80?100-j.pct_salvo+"%":""}</u></span></span></button>`}).join("")}</div></div>`:""}`;
    const c=this.el.querySelector(".jg-carta"),pl=c&&c.querySelector(".jg-play");
    if(pl)pl.onclick=()=>{c.classList.add("tocando");tocarEm(c.querySelector(".jg-img"),a,()=>c.classList.remove("tocando"))};
    this.el.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>x&&this.votar(x,b.dataset.v==="1"));
    this.el.querySelectorAll("[data-abre]").forEach(b=>b.onclick=()=>byId(b.dataset.abre)&&openM(b.dataset.abre));
    const l=this.el.querySelector("[data-login]");if(l)l.onclick=()=>openLogin("Entre para ganhar XP no Juízo Final.");
    if(foco!=null){const f=this.el.querySelector(x?`[data-v="${foco}"]`:".jg-fimj");f&&f.focus({preventScroll:true})}},
  async votar(x,salvo){const bs=[...this.el.querySelectorAll("[data-v]")];if(bs[0].disabled)return;pararVideo();
    bs.forEach(b=>{b.disabled=true;b.classList.add((b.dataset.v==="1")===salvo?"sim":"nao")});som(salvo?"salvo":"naosalvo");
    // o voto vai enquanto o meme sobe ou queima; o próximo entra quando ele já saiu do meio
    const c=this.el.querySelector(".jg-carta"),t0=performance.now();let fim=null;if(!reduz())try{fim=partir(this.el,c,salvo);c.style.visibility="hidden";this.voos.push(fim)}catch(e){}
    try{const r=await postComSessao("/api/jogos/juizo/voto",{meme_id:x.id,salvo});x.voto=r.voto;conquista();
      if(!this.d.memes.some(m=>byId(m.id)&&m.voto==null))setTimeout(()=>som("sino"),fim?2100:1100);
      setTimeout(()=>{this.pintar(salvo?1:0);if(fim)this.el.querySelector(".jg-arena").classList.add("entra")},fim?Math.max(0,1150-(performance.now()-t0)):0)}
    catch(e){if(fim)fim();c.style.visibility="";if(e.status===409)return this.abrir();bs.forEach(b=>{b.disabled=false;b.classList.remove("sim","nao")});erroMsg(e)}},
  sair(){pararVideo();this.voos.splice(0).forEach(f=>f())}};

// ---------- sorteio do Que ano foi isso? e do Zapeando ----------
// Versões de outro meme (a.vde) não entram: só o original.
// Nenhum meme volta (nem em outro dia, neste navegador) enquanto houver algum que ainda não passou; quando acabam, recomeça.
// Uma vez em cada três, o sorteio é só entre os que entraram no site nos últimos 7 dias, se ainda houver algum desses por passar.
const sortearSemRepetir=(L,ja,chave,menos)=>{let N=L.filter(a=>!ja.has(a.id));if(!N.length){L.forEach(a=>ja.delete(a.id));memo.por(chave,[...ja]);N=L.filter(a=>a!==menos);if(!N.length)N=L}
  const novos=N.filter(a=>Date.parse(a.addedTs||"")>Date.now()-7*864e5);if(novos.length&&Math.random()<1/3)N=novos;return N[Math.floor(Math.random()*N.length)]};
const jaPassou=(ja,id,chave)=>{ja.add(id);memo.por(chave,[...ja])};
const lerPassados=chave=>{const v=memo.ler(chave,[]);return new Set(Array.isArray(v)?v:[])};
// ---------- Que ano foi isso? ----------
const PONTOS=[150,100,80,50];
// engrenagens do fundo
const ENG=(()=>{const e=(x,y,r,n)=>`<g transform="translate(${x} ${y})" stroke="currentColor" fill="none"><circle r="${r*.8}" stroke-width="${r*.24}"/><circle r="${r*.25}" stroke-width="${r*.1}"/><circle r="${r*.98}" stroke-width="${r*.2}" stroke-dasharray="${(r*.98*Math.PI/n).toFixed(2)}"/><path d="${[0,60,120].map(a=>{const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180),p=k=>(r*k*c).toFixed(1)+" "+(r*k*s).toFixed(1);return `M${p(-.7)}L${p(-.25)}M${p(.25)}L${p(.7)}`}).join("")}" stroke-width="${r*.09}"/></g>`;
  return `<svg class="jg-eng" viewBox="0 0 1224 684" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${e(1130,90,150,18)}${e(940,640,120,16)}${e(1190,470,90,12)}${e(20,650,130,16)}${e(20,30,90,12)}</svg>`})();
const Ano={el:null,vidas:3,pontos:0,acertos:0,vistos:new Set(),a:null,chute:0,fase:"joga",
  // uma partida por dia: quem já terminou vê o resultado e volta amanhã; quem saiu no meio continua de onde parou
  async abrir(){this.ate=new Date().getFullYear();const L=this.lista();this.de=Math.min(2000,...L.map(a=>+a.y));if(!L.length)return semRede(this.el,()=>this.abrir());
    let r=null;if(logado()){try{r=await pegar("/api/jogos/ano")}catch(e){return semRede(this.el,()=>this.abrir())}}else{const d=memo.ler("ns_ano_jogo",null);r=d&&d.dias?{...d,hoje:hojeBR()}:null}
    this.dia=hojeBR();this.acabou=false;const h=r&&r.dias.find(d=>d.dia===r.hoje);if(h)return this.resultado(h.pontos,r,logado());
    const g=memo.ler("ns_ano_hoje",null),a=g&&g.dia===this.dia&&g.quem===this.quem()&&byId(g.a);if(!a)return this.novo();
    Object.assign(this,{vidas:g.vidas,pontos:g.pontos,acertos:g.acertos,chute:g.chute,fase:g.fase,a,vistos:new Set(g.vistos)});
    if(g.fase==="joga"&&!L.includes(a))return this.proximo(); // o meme saiu do jogo no meio da partida: troca, sem perder vida nem pontos
    this.pintar()},
  quem(){return logado()?String(SESSAO.usuario.apelido||"eu"):""},
  guardar(){memo.por("ns_ano_hoje",{dia:this.dia,quem:this.quem(),vidas:this.vidas,pontos:this.pontos,acertos:this.acertos,chute:this.chute,fase:this.fase,a:this.a.id,vistos:[...this.vistos]})},
  // a aba ficou aberta e o dia virou, ou a pessoa entrou na conta: começa o jogo de hoje
  entrar(){if(this.dia&&this.dia!==hojeBR())this.abrir()},
  // nada com o ano (ou a edição do BBB) no título, senão entrega a resposta
  // vídeo só entra se dá para assistir antes do chute: post do Instagram, do TikTok ou do X sem o arquivo, ou vídeo ainda sem link, fica fora (nem a capa vem sempre)
  lista(){return ALL.filter(a=>(a.tipo==="foto"||this.podeVer(a))&&!a.cuidado&&!a.tw&&!a.vde&&capa(a)&&+a.y>1900&&+a.y<=new Date().getFullYear()&&!/\b(19|20)\d\d\b|\bBBB\s?\d/i.test(a.t))},
  novo(){this.vistos=new Set();this.vidas=3;this.pontos=0;this.acertos=0;this.proximo()},
  proximo(){const ja=lerPassados("ns_ano_ja");this.vistos.forEach(id=>ja.add(id));this.a=sortearSemRepetir(this.lista(),ja,"ns_ano_ja",this.a);
    if(this.vistos.has(this.a.id))this.vistos.clear();this.vistos.add(this.a.id);jaPassou(ja,this.a.id,"ns_ano_ja");this.chute=Math.round((this.de+this.ate)/2);this.fase="joga";this.guardar();this.pintar()},
  // relógio: as horas são os anos, em volta do mostrador; a estrela marca o meio-dia, entre o último ano e o primeiro
  ang(y){return (y-this.de+1)*360/(this.ate-this.de+2)},
  pos(y,r){const a=(this.ang(y)-90)*Math.PI/180;return [50+r*Math.cos(a),50+r*Math.sin(a)]},
  arco(a,b){const p=y=>this.pos(y,34.8).map(n=>n.toFixed(2)).join(" "),d=this.ang(b)-this.ang(a);return a===b?`M${p(a)}h.01`:`M${p(a)}A34.8 34.8 0 ${Math.abs(d)>180?1:0} ${d>0?1:0} ${p(b)}`},
  // some com os números que o ponteiro cobriria pela metade
  cobrir(...pinos){const raio=innerWidth<760?8.8:7.4;this.el.querySelectorAll(".jg-face text").forEach(t=>{const [x,y]=this.pos(+t.dataset.y,40.3);t.classList.toggle("fora",pinos.some(p=>{const [a,b]=this.pos(p,40.3);return Math.hypot(a-x,b-y)<raio}))})},
  mostrador(){const N=this.ate-this.de+2,cel=innerWidth<760,ln=(y,r,l,c)=>{const [a,b]=this.pos(y,r),[d,e]=this.pos(y,l);return `<path class="${c}" d="M${a.toFixed(2)} ${b.toFixed(2)}L${d.toFixed(2)} ${e.toFixed(2)}"/>`};let t="";
    for(let y=this.de;y<=this.ate;y++){const g=y%5===0,[a,b]=this.pos(y,40.3);t+=ln(y,45.6,g?43.7:44.5,g?"g":"");if(g||!cel&&N<=44)t+=`<text data-y="${y}" class="${g?"g":""}" x="${a.toFixed(2)}" y="${b.toFixed(2)}">${String(y).slice(2)}</text>`}
    return `<svg class="jg-face" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="jgLt" x2="1" y2="1"><stop stop-color="#ffe7a6"/><stop offset=".3" stop-color="#c98f35"/><stop offset=".5" stop-color="#ffedb8"/><stop offset=".72" stop-color="#a8701f"/><stop offset="1" stop-color="#f3cd7c"/></linearGradient><radialGradient id="jgMf"><stop offset=".6" stop-color="#fffaf0"/><stop offset="1" stop-color="#f3e0b4"/></radialGradient></defs>
    <circle cx="50" cy="50" r="49.7" fill="url(#jgLt)" stroke="#6b430f" stroke-width=".25"/><circle cx="50" cy="50" r="46.6" fill="url(#jgMf)" stroke="#7a4d14" stroke-width=".3"/><circle cx="50" cy="50" r="34.8" class="jg-trk"/><path class="jg-arc" d=""/><path class="jg-dif" d=""/>${t}<path d="M50 7.3l.73 1.53 1.66.21-1.23 1.15.32 1.66-1.48-.82-1.48.82.32-1.66-1.23-1.15 1.66-.21z" fill="#e8962a"/></svg>`},
  // enquanto a pessoa ainda vai chutar, o vídeo não pode entregar o ano: player sempre o de hoje (os do site imitam a época do meme)
  // e só arquivo, YouTube ou Facebook (o post das outras redes mostra a data). Depois da resposta vale qualquer um, na época certa.
  podeVer(a,r){return r?temVideo(a):!!(a.yt||a.fb||a.mp4)},
  ver(a,r){const p=this.el.querySelector(".jg-pol"),im=p.querySelector(".jg-img");p.classList.add("tocando");tocarEm(im,r?a:{...a,y:new Date().getFullYear()},()=>{p.classList.remove("tocando");const x=p.querySelector(".jg-x");x&&x.remove()});im.insertAdjacentHTML("beforeend",'<button type="button" class="jg-x" aria-label="Fechar o vídeo">✕</button>');p.querySelector(".jg-x").onclick=pararVideo;
    if(!r&&a.yt){const s=document.createElement("span");s.className="jg-seg";s.textContent="Sem espiar o título!";s.setAttribute("aria-hidden","true");im.querySelector(".jg-video").append(s)}},
  pintar(foco){pararVideo();const a=this.a,r=this.fase==="resposta",e=Math.abs(this.chute-a.y),g=PONTOS[e]||0;
    const txt=!r?"":e===0?"Na mosca!":e===1?"Quase! Errou por 1 ano":g?`Passou raspando: ${e} anos`:`Errou feio: ${e} anos de diferença`,pin=(y,c)=>{const [x,z]=this.pos(y,40.3);return `<span class="jg-pin ${c}" style="left:${x}%;top:${z}%">${String(y).slice(2)}</span>`};
    this.el.className="jg-s jg-ano";
    this.el.innerHTML=ENG+`<div class="jg-dial">${this.mostrador()}<div class="jg-regua" role="slider" tabindex="0" aria-label="Ano do meme" aria-valuemin="${this.de}" aria-valuemax="${this.ate}" aria-valuenow="${this.chute}"${r?' aria-disabled="true"':""}>${pin(this.chute,"")}${r&&e?pin(+a.y,"certo"):""}</div>
    <div class="jg-miolo"><div class="jg-pol">${foto(a)}${this.podeVer(a,r)?`<button type="button" class="jg-ass" aria-label="Assistir: ${E(a.t)}">${PLAY}<span>Assistir</span></button>`:""}</div></div>
    <div class="jg-num${r?" certo":""}">${r?"":'<button type="button" class="jg-pm" data-pm="-1" aria-label="Um ano antes">−</button>'}<b class="${r?"jg-carimbo":""}">${r?a.y:this.chute}</b>${r?"":'<button type="button" class="jg-pm" data-pm="1" aria-label="Um ano depois">+</button>'}</div></div></div>
    <div class="jg-dir"><h2>Que ano foi isso?</h2><div class="jg-placar"><span class="jg-vidas" role="img" aria-label="${this.vidas} ${this.vidas===1?"vida":"vidas"}">${[0,1,2].map(i=>VIDA.replace("<svg",`<svg class="${i<this.vidas?"":"foi"}"`)).join("")}</span><span><b>${this.pontos.toLocaleString("pt-BR")}</b> pontos</span></div>
    <div class="jg-ttm">${E(a.t)}</div>${r?`<div class="jg-res" role="status"><b>${txt}</b><span>Você marcou ${this.chute}, foi em ${a.y}. ${g?`+${g} pontos`:"Perdeu uma vida"}</span></div>`:'<p class="jg-aj">Gire o ponteiro até o ano em que esse meme bombou, ou acerte no − e no +.</p>'}<button type="button" class="jg-ouro">${!r?"É esse!":this.vidas?"Próximo meme":"Ver resultado"}</button></div>`;
    const $=q=>this.el.querySelector(q),b=$(".jg-ouro"),rg=$(".jg-regua"),pl=$(".jg-ass"),arc=$(".jg-arc"),pi=$(".jg-pin");if(pl)pl.onclick=()=>this.ver(a,r);arc.setAttribute("d",this.arco(this.de,this.chute));this.cobrir(this.chute,...(r?[+a.y]:[]));if(r&&e)$(".jg-dif").setAttribute("d",this.arco(this.chute,+a.y));
    b.onclick=()=>{if(!r)this.responder();else if(this.vidas){som("proximo");this.proximo();$(".jg-regua").focus({preventScroll:true})}else this.acabar()};if(foco)b.focus({preventScroll:true});
    if(r)return;
    const por=y=>{y=Math.max(this.de,Math.min(this.ate,y));if(y===this.chute)return;this.chute=y;const ag=performance.now();if(ag-(this.tq||0)>32){this.tq=ag;som("catraca",(y-this.de)/(this.ate-this.de))}
      rg.setAttribute("aria-valuenow",y);const [x,z]=this.pos(y,40.3);pi.style.left=x+"%";pi.style.top=z+"%";pi.textContent=String(y).slice(2);arc.setAttribute("d",this.arco(this.de,y));this.cobrir(y);$(".jg-num b").textContent=y};
    // do ponto tocado para o ano; arrastando, não pula do último ano para o primeiro ao passar pela estrela
    const mover=(ev,solto)=>{const c=rg.getBoundingClientRect();let g=Math.atan2(ev.clientX-c.left-c.width/2,c.top+c.height/2-ev.clientY)*180/Math.PI;if(g<0)g+=360;const N=this.ate-this.de+2,n=g*N/360,y=n<.5||n>N-.5?(this.chute-this.de>N/2?this.ate:this.de):this.de+Math.round(n)-1;if(solto||Math.abs(y-this.chute)<N*.6)por(y)};
    // no dedo, só o ponteiro arrasta (o resto do relógio deixa a página rolar); um toque em qualquer ano leva o ponteiro até lá
    rg.onpointerdown=ev=>{if(ev.pointerType!=="mouse"&&ev.target!==pi)return;try{rg.setPointerCapture(ev.pointerId)}catch(x){}if(ev.pointerType==="mouse")mover(ev,true);rg.onpointermove=m=>mover(m)};rg.onpointerup=rg.onpointercancel=()=>{rg.onpointermove=null};rg.onclick=ev=>{if(ev.pointerType!=="mouse"&&ev.target!==pi&&ev.detail)mover(ev,true)};
    this.el.querySelectorAll("[data-pm]").forEach(k=>k.onclick=()=>por(this.chute+ +k.dataset.pm));
    rg.onkeydown=ev=>{const p={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:5,PageDown:-5}[ev.key];if(p){ev.preventDefault();por(this.chute+p)}else if(ev.key==="Home"||ev.key==="End"){ev.preventDefault();por(ev.key==="Home"?this.de:this.ate)}else if(ev.key==="Enter"){ev.preventDefault();this.responder()}}},
  responder(){const e=Math.abs(this.chute-this.a.y),g=PONTOS[e]||0;som(!g?"errou":["mosca","quase"][e]||"raspou");if(g){this.pontos+=g;this.acertos++}else this.vidas--;this.fase="resposta";this.guardar();this.pintar(true)},
  // quem não tem conta: o placar fica só neste navegador
  guardarAqui(p){const hoje=hojeBR(),d=memo.ler("ns_ano_jogo",{recorde:0,dias:[]}),antes=d.recorde||0,x=d.dias.find(k=>k.dia===hoje);if(x)x.pontos=Math.max(x.pontos,p);else d.dias.unshift({dia:hoje,pontos:p});d.dias=d.dias.slice(0,7);d.recorde=Math.max(antes,p);memo.por("ns_ano_jogo",d);return{...d,hoje,recorde_anterior:antes,novo_recorde:p>antes}},
  async acabar(){let r=null;const p=this.pontos;this.el.querySelector(".jg-ouro").disabled=true;
    if(logado())try{r=await postComSessao("/api/jogos/ano",{pontos:p,acertos:this.acertos});conquista()}catch(e){erroMsg(e)}
    const conta=!!r;r=r||this.guardarAqui(p);som(r.novo_recorde&&p?"recorde":"fim");this.resultado(p,r,conta,true)},
  resultado(p,r,conta,agora){this.acabou=true;const ontem=new Date(Date.parse(r.hoje+"T12:00:00Z")-864e5).toISOString().slice(0,10),MES=["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"],vira=new Date(Date.parse(r.hoje+"T03:00:00Z")+864e5);
    const nome=d=>d===r.hoje?"Hoje":d===ontem?"Ontem":`${+d.slice(8)} de ${MES[d.slice(5,7)-1]}`,n=v=>v.toLocaleString("pt-BR"),rec=r.dias.find(d=>d.pontos===r.recorde);
    const topo=Math.max(1,...r.dias.map(d=>d.pontos));this.el.className="jg-s jg-ano fim";
    this.el.innerHTML=ENG+`<div class="jg-dial">${this.mostrador()}<div class="jg-fimc"><small>${agora?"Fim da partida":"Você já jogou hoje"}</small><strong>${n(p)}</strong><em>pontos</em>${r.novo_recorde&&p?`<span class="jg-rec">Novo recorde!</span>${r.recorde_anterior?`<small>Antes era ${n(r.recorde_anterior)}</small>`:""}`:`<span class="jg-rec nao">Seu recorde: ${n(r.recorde)}</span>`}</div></div>
    <div class="jg-dir jg-dias"><h2 tabindex="-1">Seus pontos por dia</h2>${!agora?"":`<p class="jg-aj">${this.acertos?`Você chegou perto do ano de ${this.acertos} ${this.acertos===1?"meme":"memes"}.`:"Dessa vez não deu. Amanhã tem mais!"}</p>`}<ul>${r.dias.map(d=>`<li class="${d===rec&&d.pontos?"rec":""}"><span>${nome(d.dia)}${d===rec&&d.pontos?"<small>recorde</small>":""}</span><i><u style="width:${d.pontos/topo*100}%"></u></i><b>${n(d.pontos)}</b></li>`).join("")}</ul>${conta?"":'<p class="jg-aj">Seu recorde está guardado só neste aparelho. Entre na sua conta para guardar os próximos nela.</p>'}<p class="jg-amanha">Uma partida por dia. A próxima abre em <b>${falta(vira)}</b>.</p></div>`;
    this.el.querySelector(".jg-arc").setAttribute("d",this.arco(this.de,this.de+Math.round((this.ate-this.de)*Math.min(1,p/Math.max(1,r.recorde)))));
    if(agora)this.el.querySelector("h2").focus({preventScroll:true})},
  sair(){pararVideo()}};

// ---------- Zapeando ----------
// No app instalado, com a TV ligada e tocando, o celular não apaga nem bloqueia a tela sozinho. Desligou, pausou ou saiu da TV: volta ao normal.
// O sistema solta a tela quando a pessoa troca de app ou bloqueia o celular; ao voltar, pedimos de novo. Pode recusar (bateria fraca): fica como sempre foi.
const Tela={quer:false,trava:null,pede:false,n:0, // n: recusas seguidas (logo ao voltar para o app, o iPhone pode negar a primeira)
  por(on){this.quer=!!on&&APP.dentro&&"wakeLock" in navigator;if(!this.quer)return this.solta();this.pega()},
  solta(){const t=this.trava;this.trava=null;if(t)t.release().catch(()=>{})},
  async pega(){if(this.trava||this.pede||document.hidden)return;this.pede=true;
    try{const t=await navigator.wakeLock.request("screen");this.trava=t;t.addEventListener("release",()=>{if(this.trava===t)this.trava=null});if(!this.quer)this.solta();this.n=0}catch(e){if(this.quer&&++this.n<4)setTimeout(()=>this.quer&&this.pega(),1500)}this.pede=false}};
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&Tela.quer){Tela.n=0;Tela.pega()}});
const CURTO={"LGBTQIAPN+":"LGBT+"};
const TV_CHEIA=APP.dentro||matchMedia("(hover:hover) and (pointer:fine) and (min-width:900px)").matches; // tela cheia: no app e no computador
// desenho da TV de tubo prateada (corpo e antena); a tela, a moldura e os botões ficam por cima, em jogos.css
const TV_CORPO='<svg class="jg-corpo" viewBox="0 0 760 560" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="tvPr" x2="0" y2="1"><stop stop-color="#f4f6f8"/><stop offset=".06" stop-color="#d3d7dc"/><stop offset=".5" stop-color="#b4b9c0"/><stop offset=".86" stop-color="#a2a8b0"/><stop offset="1" stop-color="#7c838c"/></linearGradient><linearGradient id="tvLd"><stop stop-color="#fff" stop-opacity=".75"/><stop offset=".035" stop-color="#fff" stop-opacity="0"/><stop offset=".95" stop-color="#2b3038" stop-opacity="0"/><stop offset="1" stop-color="#2b3038" stop-opacity=".5"/></linearGradient><linearGradient id="tvCs" x2="0" y2="1"><stop stop-color="#7d848d"/><stop offset="1" stop-color="#3a4048"/></linearGradient></defs><path d="M64 22Q380 -34 696 22Z" fill="url(#tvCs)"/><path d="M36 16Q380 -4 724 16Q746 17 747 38Q767 280 745 524Q744 546 722 548Q380 563 38 548Q16 546 15 524Q-7 280 13 38Q14 17 36 16Z" fill="url(#tvPr)"/><path d="M36 16Q380 -4 724 16Q746 17 747 38Q767 280 745 524Q744 546 722 548Q380 563 38 548Q16 546 15 524Q-7 280 13 38Q14 17 36 16Z" fill="url(#tvLd)" stroke="#fff" stroke-opacity=".75" stroke-width="1.5"/><path d="M44 20Q30 280 46 546M716 20Q730 280 714 546" fill="none" stroke="#59606a" stroke-opacity=".55" stroke-width="2"/><path d="M46.5 20Q32.5 280 48.5 546M718.5 20Q732.5 280 716.5 546" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.5"/></svg>',
  TV_ANTENA='<svg class="jg-ant" viewBox="0 0 210 78" aria-hidden="true"><defs><linearGradient id="tvCr" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".35" stop-color="#aeb9c4"/><stop offset=".55" stop-color="#5d6873"/><stop offset="1" stop-color="#dfe6ec"/></linearGradient><linearGradient id="tvBs" x2="0" y2="1"><stop stop-color="#5b4a3e"/><stop offset=".25" stop-color="#2a1e17"/><stop offset="1" stop-color="#0d0806"/></linearGradient><radialGradient id="tvBo" cx=".35" cy=".3"><stop stop-color="#fff"/><stop offset="1" stop-color="#7a8690"/></radialGradient></defs><g transform="translate(96 62) rotate(-138.5)"><rect y="-3.6" width="36" height="7.2" rx="2" fill="url(#tvCr)"/><rect x="35" y="-2.7" width="30" height="5.4" rx="1.5" fill="url(#tvCr)"/><rect x="64" y="-1.8" width="22" height="3.6" rx="1" fill="url(#tvCr)"/><circle cx="88" r="4.8" fill="url(#tvBo)"/><path d="M33 -4.2h3.5v8.4h-3.5zM63 -3.4h3v6.8h-3z" fill="#d79f3c"/></g><g transform="translate(114 62) rotate(-41.5)"><rect y="-3.6" width="36" height="7.2" rx="2" fill="url(#tvCr)"/><rect x="35" y="-2.7" width="30" height="5.4" rx="1.5" fill="url(#tvCr)"/><rect x="64" y="-1.8" width="22" height="3.6" rx="1" fill="url(#tvCr)"/><circle cx="88" r="4.8" fill="url(#tvBo)"/><path d="M33 -4.2h3.5v8.4h-3.5zM63 -3.4h3v6.8h-3z" fill="#d79f3c"/></g><path d="M66 78c2-16 18-24 39-24s37 8 39 24z" fill="url(#tvBs)"/><path d="M78 64c8-6 16-7 27-7" stroke="#fff" stroke-opacity=".4" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>';
const TV={el:null,ligada:false,pausada:false,vol:60,mudo:false,cat:"Todos",vistos:lerPassados("ns_tv_ja"),n:0,f:null,r:null,erros:0,errosR:0,
  videos(c){return ALL.filter(a=>a.yt&&!a.cuidado&&!a.vde&&(c==="Todos"||temCat(a,c)))},
  abrir(){const v=memo.ler("ns_tv_vol",60);this.vol=v>=0&&v<=100?v:60;
    const cats=[...new Set(ALL.flatMap(catsDo))].filter(c=>ehCategoria(c)&&this.videos(c).length>2).sort((a,b)=>this.videos(b).length-this.videos(a).length).slice(0,7);
    const bt=(k,n,x)=>`<button type="button" data-tv="${k}" aria-label="${n}">${x}</button>`;
    this.el.innerHTML=`<div class="jg-sala" aria-hidden="true"><i></i><i></i><i></i><i></i></div><h2 class="jg-tit">Zapeando</h2>${TV_CHEIA?`<button type="button" class="jg-exp" aria-label="Abrir a TV em tela cheia" title="Tela cheia"><i>${icon("expand")}</i></button>`:""}<div class="jg-cx">${TV_ANTENA}<i class="jg-la" aria-hidden="true"></i>${TV_CORPO}
    <div class="jg-mold"><div class="jg-tela"><div class="jg-chuva"></div><div class="jg-vidro"></div><span class="jg-osd nm" aria-live="polite"></span><span class="jg-osd ch"></span><span class="jg-osd vol some"></span><span class="jg-osd cod some" role="status"></span><button type="button" class="jg-liga"><i>${PW}</i>Ligar a TV</button></div></div>
    <div class="jg-frente"><span class="jg-mk" aria-hidden="true">NãoSalvo</span><div class="jg-pnl" role="group" aria-label="Botões da TV">${bt("v-","Diminuir o volume da TV","▼")}<small aria-hidden="true">VOL</small>${bt("v+","Aumentar o volume da TV","▲")}${bt("c-","Canal anterior da TV","▼")}<small aria-hidden="true">CANAL</small>${bt("c+","Próximo canal da TV","▲")}<i class="jg-lz" aria-hidden="true"></i>${bt("liga","Ligar a TV",PW)}</div></div></div>
    <div class="jg-rc" role="group" aria-label="Controle remoto"><div class="jg-tpo"><button type="button" class="jg-pw" data-r="liga" aria-label="Ligar a TV">${PW}</button><span class="jg-led"></span>${TV_CHEIA?`<button type="button" class="jg-sai" aria-label="Sair da tela cheia" title="Sair da tela cheia (Esc)">${icon("xmark")}</button>`:""}</div>
    <div class="jg-cs">${[...cats,"Todos"].map(c=>`<button type="button" data-c="${E(c)}" aria-pressed="false">${E(CURTO[c]||c)}</button>`).join("")}</div>
    <div class="jg-rk"><div class="jg-par"><button type="button" data-r="v+" aria-label="Aumentar o volume">+</button><small>VOL</small><button type="button" data-r="v-" aria-label="Diminuir o volume">−</button></div><button type="button" class="jg-mu" data-r="mudo" aria-label="Tirar o som" aria-pressed="false">${MU}</button><div class="jg-par"><button type="button" data-r="c+" aria-label="Próximo canal">▲</button><small>CANAL</small><button type="button" data-r="c-" aria-label="Canal anterior">▼</button></div></div><div class="jg-marca" aria-hidden="true">ZAPEANDO</div></div>`;
    const $=s=>this.el.querySelector(s);this.$=$;$(".jg-liga").onclick=()=>this.liga();
    this.el.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{if(this.cat!==b.dataset.c){this.cat=b.dataset.c;this.hist=[];this.pos=-1}if(this.ligada)this.canal(1);else this.liga()});
    // os botões da própria TV fazem o mesmo que os do controle (o código secreto é só no controle)
    this.el.querySelectorAll("[data-r],[data-tv]").forEach(b=>b.onclick=()=>{const k=b.dataset.r||b.dataset.tv;if(b.dataset.r)this.secreto(k);if(k==="liga")return this.ligada?this.desliga():this.liga();if(!this.ligada)return;
      if(k==="v+"||k==="v-")this.volume(this.vol+(k==="v+"?10:-10));else if(k==="mudo"){this.mudo=!this.mudo;som("toque");this.som()}else this.canal(k==="c+"?1:-1)});
    if(TV_CHEIA){$(".jg-exp").onclick=()=>this.cheia(true);$(".jg-sai").onclick=()=>this.cheia(false);
      addEventListener("keydown",e=>{if(e.key==="Escape"&&this.grande)this.cheia(false)});
      let foi=false;document.addEventListener("fullscreenchange",()=>{if(document.fullscreenElement){foi=true;
        // até o Chrome 153, a tela cheia que entra depois do popover põe a página por cima da TV: abre o popover de novo para ele voltar ao topo
        const e=this.el;if(this.grande&&e.hasAttribute("popover")){try{e.hidePopover();e.showPopover()}catch(x){}const b=this.$(".jg-sai");if(b)b.focus({preventScroll:true})}}else if(foi){foi=false;this.cheia(false)}})} // voltar do Android
    addEventListener("message",e=>this.ouvir(e));this.pinta()},
  // tela cheia (no app e no computador): a sala inteira, TV e controle, deitada. O popover põe a TV por cima de tudo sem tirá-la do
  // lugar: mudar de lugar recarregaria o vídeo. Um espaço vazio guarda a vaga dela, senão a fila de jogos andava. Se o celular estiver em pé e a tela não girar sozinha, o CSS desenha a sala deitada.
  cheia(on){const e=this.el;if(!!this.grande===on)return;this.grande=on;
    if(on){const v=this.vago=document.createElement("div");v.style.cssText=`flex:0 0 100%;height:${e.offsetHeight}px`;e.after(v);this.volta=[scrollY,innerWidth];telaInteira(true,true);e.classList.add("cheia");document.documentElement.classList.add("tv-cheia");
      if(e.showPopover){e.setAttribute("popover","manual");try{e.showPopover()}catch(x){e.removeAttribute("popover")}}}
    else{e.removeAttribute("popover");e.classList.remove("cheia");document.documentElement.classList.remove("tv-cheia");this.vago.remove();telaInteira(false);const [y,l]=this.volta;setTimeout(()=>l===innerWidth?scrollTo({top:y,behavior:"instant"}):e.scrollIntoView({block:"center",behavior:"instant"}),60)}
    const b=this.$(on?".jg-sai":".jg-exp");if(b)b.focus({preventScroll:true})},
  // código secreto no controle (o mesmo do teclado: ↑ ↑ ↓ ↓ ← → ← → B A), com a TV ligada ou desligada: canal ▲ ▲ ▼ ▼, volume − + − +, mudo duas vezes
  secreto(k){if(!this.cod&&window.Conquistas&&Conquistas.codigo)this.cod=Conquistas.codigo(["c+","c+","c-","c-","v-","v+","v-","v+","mudo","mudo"],()=>{
    const o=this.$(".jg-osd.cod");o.innerHTML=`PLAYSTATION!${logado()?"":"<small>Entre na sua conta para guardar a conquista</small>"}`;o.classList.remove("some");clearTimeout(this.tp);this.tp=setTimeout(()=>{o.classList.add("some");o.textContent=""},4000)});
    if(this.cod)this.cod(k)},
  // dois quadros do YouTube: f é o que aparece; r é a reserva, com o próximo canal já carregado, mudo e pausado. Trocar de canal só inverte os dois.
  envia(func,args=[],q=this.f){try{q&&q.el.contentWindow.postMessage(JSON.stringify({event:"command",func,args}),"*")}catch(e){}},
  quadro(a,res){const el=document.createElement("iframe"),o=/^https?:/.test(location.origin)?"&origin="+encodeURIComponent(location.origin):"",q={el,a,ouviu:false,pronto:false};
    el.src=`https://www.youtube-nocookie.com/embed/${a.yt}?enablejsapi=1&autoplay=1${res?"&mute=1":""}${a.ini?"&start="+a.ini:""}${a.fim>(a.ini||0)?"&end="+a.fim:""}&controls=0&disablekb=1&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&fs=0&cc_load_policy=0&hl=pt-BR${o}`;
    el.allow="autoplay; encrypted-media";el.title="TV: vídeos de memes";el.tabIndex=-1;el.referrerPolicy="strict-origin-when-cross-origin";el.classList.toggle("res",!!res);this.$(".jg-tela").prepend(el);
    el.onload=()=>{let n=0;clearInterval(q.oi);q.oi=setInterval(()=>{if(q.ouviu||++n>30)return clearInterval(q.oi);try{el.contentWindow.postMessage(JSON.stringify({event:"listening",id:"tv",channel:"widget"}),"*")}catch(e){}},250)};return q},
  tirar(q){if(q){clearInterval(q.oi);q.el.remove()}},
  // um vídeo que ainda não passou neste navegador (quando acabam, recomeça)
  sortear(L){return sortearSemRepetir(L,this.vistos,"ns_tv_ja",this.a)},
  reservado(L){const a=this.r&&this.r.a;return a&&L.includes(a)&&!this.vistos.has(a.id)?a:null},
  // com o canal no ar, carrega o próximo (menos em internet lenta ou economia de dados)
  preparar(){const c=navigator.connection,L=this.videos(this.cat);if(!this.ligada||c&&(c.saveData||/2g/.test(c.effectiveType||""))||L.length<2||this.reservado(L))return;
    if(this.r&&!this.r.ouviu){this.tirar(this.r);this.r=null}const a=this.sortear(L);if(!a||a===this.a)return;
    if(!this.r){this.r=this.quadro(a,true);return}
    Object.assign(this.r,{a,pronto:false,ct:null});this.envia("mute",[],this.r);this.envia("loadVideoById",[{videoId:a.yt,startSeconds:a.ini||0,...(a.fim>(a.ini||0)?{endSeconds:a.fim}:{})}],this.r)},
  // conquistas: ligou a TV, passou por todas as categorias do controle (guarda neste navegador) e 30 min no ar sem desligar
  premios(){if(!window.Conquistas)return;Conquistas.evento("tv");const L=[...this.el.querySelectorAll("[data-c]")].map(b=>b.dataset.c),v=new Set([].concat(memo.ler("ns_tv_cats",[])));v.add(this.cat);memo.por("ns_tv_cats",[...v]);if(L.length>1&&L.every(c=>v.has(c)))Conquistas.evento("tvtodas");
    if(!this.rel)this.rel=setInterval(()=>{if(this.toca&&!this.pausada&&!document.hidden&&(this.seg+=5)>=1800&&window.Conquistas)Conquistas.evento("tv30")},5000)},
  liga(){if(this.ligada)return;pararVideo();this.ligada=true;this.seg=0;this.pausada=false;this.erros=0;this.pinta();som("liga");this.canal(1,true);const b=this.$(".jg-pw");b.focus({preventScroll:true})},
  desliga(){if(this.ligada)som("desliga");this.ligada=false;clearInterval(this.rel);this.rel=0;clearTimeout(this.tm);clearTimeout(this.tc);this.tirar(this.f);this.tirar(this.r);this.f=this.r=null;this.$(".jg-som")?.remove();this.$(".jg-chuva").classList.remove("on");this.pinta()},
  // canal +: um vídeo novo da categoria (sem repetir até acabar); canal −: volta para o anterior e, quando não há mais para trás,
  // também traz um novo (que entra no começo da lista, senão ficaria alternando com o primeiro). Cada categoria começa a lista do zero
  hist:[],pos:-1,
  canal(s,quieto){const L=this.videos(this.cat);if(!L.length)return;let a;
    if(s<0&&this.pos>0)a=byId(this.hist[--this.pos]);
    else if(s>0&&this.pos<this.hist.length-1&&L.some(x=>x.id===this.hist[this.pos+1]))a=byId(this.hist[++this.pos]);
    else if(s<0){a=this.reservado(L)||this.sortear(L);this.hist.unshift(a.id);this.pos=0}
    else{a=this.reservado(L)||this.sortear(L);this.hist=this.hist.slice(0,this.pos+1).concat(a.id);this.pos=this.hist.length-1}
    if(!a)return;if(!quieto)som("canal");jaPassou(this.vistos,a.id,"ns_tv_ja");this.a=a;this.n=(this.n+(s<0?97:0))%99+1;this.pausada=false;
    this.$(".jg-chuva").classList.add("on");this.passar(a);this.pinta();this.premios()},
  passar(a){clearTimeout(this.tm);clearTimeout(this.tc);this.toca=false;this.t0=performance.now();const r=this.r,v=this.f;
    if(r&&r.a===a&&r.ouviu){this.f=r;this.r=v;r.el.classList.remove("res");if(v){v.el.classList.add("res");v.a=null;v.pronto=false;this.envia("mute",[],v);this.envia("pauseVideo",[],v)}this.som(true);this.envia("playVideo")}
    else if(v&&v.ouviu){v.a=a;v.ct=null;this.envia("loadVideoById",[{videoId:a.yt,startSeconds:a.ini||0,...(a.fim>(a.ini||0)?{endSeconds:a.fim}:{})}]);this.som(true)}
    else{this.tirar(v);this.f=this.quadro(a)}
    // o navegador segurou o som: começa mudo e oferece ligar o som com um toque
    this.tm=setTimeout(()=>{if(!this.ligada||this.toca||this.pausada)return;if(!this.f||!this.f.ouviu)return this.falhou();this.envia("mute");this.envia("playVideo");this.pedirSom()},4500)},
  pedirSom(){if(this.$(".jg-som"))return;const b=document.createElement("button");b.type="button";b.className="jg-som";b.textContent="Ligar o som";b.onclick=()=>{b.remove();this.mudo=false;this.som();this.envia("playVideo")};this.$(".jg-tela").append(b)},
  falhou(){if(++this.erros>5){this.desliga();toast("A TV está sem sinal agora. Tente de novo daqui a pouco.");return}this.canal(1,true)},
  ouvir(e){const q=[this.f,this.r].find(x=>x&&e.source===x.el.contentWindow);if(!q)return;let d;try{d=typeof e.data==="string"?JSON.parse(e.data):e.data}catch(x){return}if(!d||!d.event)return;const res=q===this.r;
    if(!q.ouviu){q.ouviu=true;clearInterval(q.oi);this.envia("addEventListener",["onStateChange"],q);this.envia("addEventListener",["onError"],q);if(res)this.envia("mute",[],q);else this.som(true)}
    if(d.event==="onError"){if(q.a)avisarBloqueio(q.a,d.info);if(!res)return this.falhou();if(q.a)jaPassou(this.vistos,q.a.id,"ns_tv_ja");q.a=null;if(++this.errosR<4)this.preparar();return}
    const ct=d.info&&d.info.currentTime,anda=typeof ct==="number"&&typeof q.ct==="number"&&ct>q.ct;if(typeof ct==="number")q.ct=ct;
    let st=d.info&&typeof d.info.playerState==="number"?d.info.playerState:d.event==="onStateChange"?d.info:undefined;
    if(st===undefined&&anda&&!res&&!this.toca)st=1; // já está andando e o aviso de "tocando" não veio
    if(st===q.st&&st!==1)return;if(st!==undefined)q.st=st;
    if(res){if(st===1){q.pronto=true;this.errosR=0;this.envia("pauseVideo",[],q)}return} // reserva: carregou o começo, fica pausada esperando a vez
    if(st===1){this.erros=0;if(!this.toca){this.toca=true;clearTimeout(this.tc);this.tc=setTimeout(()=>{this.$(".jg-chuva").classList.remove("on");this.chiar()},Math.max(0,220-(performance.now()-this.t0)));this.preparar()}
      if(this.pausada||!visivel(S.findIndex(s=>s[2]===TV)))this.pausar()}
    else if(st===0&&this.toca){this.toca=false;this.canal(1,true)}},
  // o chiado acompanha a tela chiando: liga e para junto com ela, no volume da TV, e respeita o mudo e o botão de efeitos
  chiar(){const v=this.ligada&&!this.pausada&&!this.mudo&&this.$(".jg-chuva").classList.contains("on")&&window.SOM&&SOM.kit&&SOM.ligado()?this.vol/100*.4:0;
    try{if(!v){if(this.chi){this.chi.fim();this.chi=null}}else if(this.chi)this.chi.vol(v);else this.chi=SOM.kit.chiado(v)}catch(e){this.chi=null}},
  volume(v){this.vol=Math.max(0,Math.min(100,v));this.mudo=false;memo.por("ns_tv_vol",this.vol);som("volume",this.vol);this.som()},
  som(quieto){this.envia("setVolume",[this.vol]);this.envia(this.mudo||!this.vol?"mute":"unMute");if(!quieto){this.$(".jg-som")?.remove();const o=this.$(".jg-osd.vol");o.classList.remove("some");clearTimeout(this.to);this.to=setTimeout(()=>o.classList.add("some"),2200)}this.pinta()},
  pinta(){const $=this.$,on=this.ligada,n=Math.round(this.vol/10);this.el.classList.toggle("on",on);$(".jg-liga").hidden=on;$(".jg-liga").style.display=on?"none":"";
    $(".jg-osd.nm").innerHTML=on&&this.a?`${E(this.a.t)}<br>${E(String(this.a.y||""))}`:"";$(".jg-osd.ch").textContent=on?"CH "+String(this.n).padStart(2,"0"):"";$(".jg-osd.vol").textContent=this.mudo?"MUDO":"VOL "+"|".repeat(n)+"·".repeat(10-n);
    this.el.querySelectorAll("[data-c]").forEach(b=>{const s=on&&b.dataset.c===this.cat;b.classList.toggle("on",s);b.setAttribute("aria-pressed",s)});
    const m=$(".jg-mu");m.setAttribute("aria-pressed",this.mudo);for(const b of [$(".jg-pw"),$('[data-tv="liga"]')])b.setAttribute("aria-label",on?"Desligar a TV":"Ligar a TV");
    this.chiar();Tela.por(on&&!this.pausada)},
  pausar(){if(!this.ligada)return;this.pausada=true;this.envia("pauseVideo");this.chiar();Tela.por(false)},
  entrar(){if(this.ligada&&this.pausada){this.pausada=false;this.envia("playVideo");this.chiar();Tela.por(true)}},
  sair(){this.pausar()}};

// ---------- Copa dos Memes ----------
// a chave inteira fica à mostra; só a rodada da semana recebe votos. Cada fase que passa encolhe e a da vez ganha espaço.
const TACA='<svg class="cp-taca" viewBox="0 0 100 120" aria-hidden="true"><defs><linearGradient id="cpOu" x2="1"><stop stop-color="#fff0b0"/><stop offset=".35" stop-color="#ffc93d"/><stop offset=".7" stop-color="#e38c12"/><stop offset="1" stop-color="#ffd86b"/></linearGradient></defs><path d="M24 16C4 14 4 50 32 54M76 16c20-2 20 34-8 38" fill="none" stroke="url(#cpOu)" stroke-width="7" stroke-linecap="round"/><path d="M22 6h56c0 34-6 60-22 66v14H44V72C28 66 22 40 22 6z" fill="url(#cpOu)"/><path d="M32 12c1 22 4 38 11 46" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="4" stroke-linecap="round"/><path d="M50 22l4.7 9.5 10.5 1.5-7.6 7.4 1.8 10.4L50 45.9l-9.4 4.9 1.8-10.4-7.6-7.4 10.5-1.5z" fill="#fff" fill-opacity=".92"/><path d="M34 86h32l4 12H30z" fill="url(#cpOu)"/><rect x="22" y="98" width="56" height="17" rx="4" fill="#5a3208"/><rect x="34" y="103" width="32" height="7" rx="2" fill="#ffd86b"/></svg>',CP_CK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l5 5 9-10.5"/></svg>';
const CP_FASES=[["Oitavas","das oitavas","as quartas"],["Quartas","das quartas","a semifinal"],["Semi","da semifinal","a final"],["Final","da final",""]];
const Copa={el:null,d:null,aberto:null,lado:null,
  async abrir(){try{this.d=await pegar("/api/jogos/copa");this.aberto=null;this.lado=null;this.pintar()}catch(e){semRede(this.el,()=>this.abrir())}},
  n(){return this.d.fases||3},nome(f){return CP_FASES[4-this.n()+f-1]},
  jogo(f,o){return this.d.jogos.find(j=>j.fase===f&&j.ordem===o)},
  // um meme na chave (ou o lugar dele, enquanto não se sabe quem passa)
  time(j,l){if(!j)return '<span class="cp-t vaga"><i>?</i></span>';const m=meme(j[l]),fim=!!j.vencedor,v=j.vencedor===j[l].id,meu=j.meu===j[l].id,p=l==="a"?j.pct_a:100-j.pct_a;
    return `<span class="cp-t${fim?v?" passou":" caiu":""}${meu?" meu":""}" title="${E(m.t)}">${foto(m,1)}</div><span class="cp-n">${E(m.t)}</span>${fim?`<em>${p}%</em>`:`<u>${CP_CK}</u>`}</span>`},
  partida(f,o){const j=this.jogo(f,o);if(!j)return `<div class="cp-j vazio" aria-label="${this.nome(f)[0]}, jogo ${o}: ainda não definido">${this.time()}${this.time()}</div>`;const a=meme(j.a).t,b=meme(j.b).t,ab=!j.vencedor;
    return `<button type="button" class="cp-j${ab?" vale":""}${j.meu?" votado":""}" data-f="${f}" data-o="${o}" aria-label="${E(`${a} contra ${b}. ${ab?j.meu?"Você já votou. Ver os dois":"Comparar e votar":`Passou ${meme({id:j.vencedor,titulo:j.vencedor===j.a.id?j.a.titulo:j.b.titulo}).t}`}`)}">${this.time(j,"a")}${this.time(j,"b")}${j.acertou?`<span class="cp-xp">+${f===this.n()?this.d.xp.campeao:this.d.xp.fase} XP</span>`:""}</button>`},
  pintar(foco){pararVideo();const d=this.d;
    if(!d.copa){this.el.innerHTML=`<div class="jg-carga"><h2>Copa dos Memes</h2><p>A próxima copa começa em breve.</p></div>`;return}
    const n=this.n(),at=d.jogos.filter(j=>j.fase===d.fase),falto=at.findIndex(j=>!j.meu),ganho=d.jogos.filter(x=>x.acertou&&x.fase===d.fase-1).length*d.xp.fase;
    if(!this.lado)this.lado=d.fase===n?"c":(falto<0?0:falto)<at.length/2?"a":"b";
    const col=(f,lado)=>{const q=2**(n-f)/2,de=lado==="a"?0:q;return `<div class="cp-col ${f<d.fase?"foi":f===d.fase?"vez":"vem"}" style="--q:${q}">${Array.from({length:q},(_,i)=>`<div class="cp-v">${this.partida(f,de+i+1)}</div>`).join("")}</div>`};
    const F=Array.from({length:n-1},(_,i)=>i+1);
    this.el.innerHTML=`<div class="cp-topo"><h2>Copa dos Memes</h2><ol class="cp-fases">${Array.from({length:n},(_,i)=>`<li class="${i+1<d.fase?"ok":i+1===d.fase?"on":""}"${i+1===d.fase?' aria-current="step"':""}>${this.nome(i+1)[0]}</li>`).join("")}</ol></div>
    <div class="cp-lados" role="group" aria-label="Parte da chave">${[["a","Lado A"],["b","Lado B"],["c","Final"]].map(([k,t])=>`<button type="button" data-l="${k}" aria-pressed="${k===this.lado}">${t}</button>`).join("")}</div>
    <div class="cp-chave" data-lado="${this.lado}" data-vez="${n-d.fase}"><div class="cp-lado a">${F.map(f=>col(f,"a")).join("")}</div><div class="cp-meio${d.fase===n?" vez":""}">${TACA}${this.partida(n,1)}</div><div class="cp-lado b">${F.map(f=>col(f,"b")).reverse().join("")}</div></div>
    <div class="cp-pe">${ganho?`<span class="jg-xp">Você acertou +${ganho} XP</span>`:""}<p>${falto<0?"Você já votou nesta rodada.":`Toque em um confronto ${this.nome(d.fase)[1]} para comparar os dois e votar. ${d.fase===n?`Acertar o campeão vale <b>${d.xp.campeao} XP</b>.`:`Cada acerto vale <b>${d.xp.fase} XP</b>.`}`} Uma rodada por semana: esta acaba em <b>${falta(d.fecha_em)}</b>.${d.campeao?` Último campeão: <b>${E(d.campeao.titulo)}</b>.`:""}</p></div>`;
    this.el.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{som("toque");this.lado=b.dataset.l;this.el.querySelector(".cp-chave").dataset.lado=this.lado;this.el.querySelectorAll("[data-l]").forEach(x=>x.setAttribute("aria-pressed",x===b))});
    this.el.querySelectorAll(".cp-j[data-f]").forEach(b=>b.onclick=()=>{som("toque");this.comparar(+b.dataset.f,+b.dataset.o)});
    if(foco){const b=this.el.querySelector(`.cp-j[data-f="${foco[0]}"][data-o="${foco[1]}"]`);b&&b.focus({preventScroll:true})}},
  // os dois memes grandes, um ao lado do outro (no celular, um em cima do outro): assistir, comparar e votar
  comparar(f,o,quieto){pararVideo();const d=this.d,J=d.jogos.filter(j=>j.fase===f),i=J.findIndex(j=>j.ordem===o),j=J[i],n=this.n(),ab=!j.vencedor,nm=this.nome(f);this.aberto=[f,o];
    const lt=l=>{const m=meme(j[l]),meu=j.meu===j[l].id,v=j.vencedor===j[l].id,p=l==="a"?j.pct_a:100-j.pct_a;return `<div class="cp-m${meu?" meu":""}${ab?"":v?" passou":" caiu"}">${foto(m)}${temVideo(m)?`<button type="button" class="jg-ass" data-p="${l}" aria-label="Assistir: ${E(m.t)}">${PLAY}<span>Assistir</span></button>`:""}</div><div class="cp-r"><b>${E(m.t)}</b><small>${E([m.y,m.c].filter(Boolean).join(" · "))}</small>${ab?`<button type="button" class="cp-votar" data-voto="${l}"${j.meu?" disabled":""}>${meu?`${CP_CK}Seu voto`:j.meu?"Votou no outro":"Votar neste"}</button>`:`<span class="cp-res"><strong>${p}%</strong> ${v?f===n?"campeão":"passou":"ficou pelo caminho"}${meu?" · seu voto":""}</span>`}</div></div>`};
    let q=this.el.querySelector(".cp-duelo");if(!q){q=document.createElement("div");q.className="cp-duelo";q.setAttribute("role","dialog");q.setAttribute("aria-modal","true");q.setAttribute("aria-labelledby","cpTit");this.el.append(q);[...this.el.children].forEach(e=>e!==q&&(e.inert=true))}
    q.innerHTML=`<header><div><b id="cpTit">${ab?f===n?"Quem leva a taça?":`Quem passa para ${nm[2]}?`:"Rodada encerrada"}</b><span>${J.length>1?`Confronto ${i+1} de ${J.length} ${nm[1]}`:"Final"}${ab?` · acaba em ${falta(d.fecha_em)}`:""}</span></div><button type="button" class="cp-x" aria-label="Voltar para a chave">✕</button></header>
    <div class="cp-par">${lt("a")}<span class="cp-vs" aria-hidden="true">X</span>${lt("b")}</div>
    <footer${J.length>1?"":" hidden"}><button type="button" data-ir="-1"${i?"":" disabled"}>‹ Anterior</button><i aria-hidden="true">${J.map((x,k)=>`<u class="${x.meu||x.vencedor?"k":""}${k===i?" a":""}"></u>`).join("")}</i><button type="button" data-ir="1"${i<J.length-1?"":" disabled"}>Próximo ›</button></footer>`;
    q.querySelector(".cp-x").onclick=()=>this.fechar();q.onkeydown=e=>{if(e.key==="Escape"){e.stopPropagation();this.fechar()}};
    q.querySelectorAll("[data-ir]").forEach(b=>b.onclick=()=>{som("toque");const x=J[i+ +b.dataset.ir];x&&this.comparar(f,x.ordem)});
    q.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{const im=b.closest(".jg-img");tocarEm(im,meme(j[b.dataset.p]))});
    q.querySelectorAll("[data-voto]").forEach(b=>b.onclick=()=>this.votar(j,b.dataset.voto));
    if(!quieto)(q.querySelector("[data-voto]:not([disabled])")||q.querySelector(".cp-x")).focus({preventScroll:true})},
  fechar(){const a=this.aberto;clearTimeout(this.tm);this.aberto=null;const [f,o]=a||[1,1];if(f<this.n())this.lado=o<=2**(this.n()-f)/2?"a":"b";else this.lado="c";this.pintar(a)},
  async votar(j,l){if(!logado())return openLogin("Entre para votar na Copa dos Memes.");pararVideo();this.el.querySelectorAll("[data-voto]").forEach(b=>b.disabled=true);
    try{const r=await postComSessao("/api/jogos/copa/voto",{fase:j.fase,ordem:j.ordem,meme_id:j[l].id});j.meu=r.meu;conquista();som("apito");const era=this.aberto&&this.aberto.join();if(era!==[j.fase,j.ordem].join())return;this.comparar(j.fase,j.ordem);
      // mostra o voto por um instante e segue para o próximo confronto sem voto; se era o último, volta para a chave
      const J=this.d.jogos.filter(x=>x.fase===j.fase),i=J.indexOf(j),prox=[...J.slice(i+1),...J.slice(0,i)].find(x=>!x.meu);clearTimeout(this.tm);
      this.tm=setTimeout(()=>{if(!this.aberto||this.aberto.join()!==era)return;if(prox)this.comparar(prox.fase,prox.ordem);else{this.fechar();toast(J.length>1?"Você votou em toda a rodada. O resultado sai quando a semana acabar.":"Voto dado! O campeão sai quando a semana acabar.")}},1100)}
    catch(e){if(e.status===409)return this.abrir();if(e.status===401)openLogin("Entre para votar na Copa dos Memes.");else erroMsg(e);if(this.aberto)this.comparar(...this.aberto)}},
  sair(){clearTimeout(this.tm);pararVideo()}};

// ---------- menu dos jogos ----------
// ícones em linha, na cor do texto da aba: balança, relógio que volta, TV de antena e taça
const ICONES={
  juizo:'<path d="M12 3.5v17M8 20.5h8M4.5 6.5 12 5l7.5 1.5M4.5 6.5l-2.7 7h5.4zM19.5 6.5l-2.7 7h5.4z"/><path d="M1.8 13.5a2.7 2.7 0 0 0 5.4 0M16.8 13.5a2.7 2.7 0 0 0 5.4 0"/>',
  ano:'<path d="M3.5 12a8.5 8.5 0 1 0 2.7-6.2L3.5 8.3"/><path d="M3.5 3.8v4.5H8"/><path d="M12 7.5V12l3.2 2"/>',
  zap:'<rect x="2.8" y="7.5" width="18.4" height="13" rx="2.8"/><path d="M7.5 2.8 12 7.5l4.5-4.7M15.8 7.5v13M18.5 11.5v.01M18.5 14.8v.01"/>',
  copa:'<path d="M7 3.5h10v5.5a5 5 0 0 1-10 0zM7 5H3.8v1.8A3.7 3.7 0 0 0 7.3 10.5M17 5h3.2v1.8a3.7 3.7 0 0 1-3.5 3.7M12 14v3.5M8 20.5h8M9.5 20.5c0-1.8 1-3 2.5-3s2.5 1.2 2.5 3"/>'},
  icone=k=>`<svg class="jg-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[k]}</svg>`;
const S=[["juizo","Juízo Final",Juizo,"jg-juizo"],["ano","Que ano foi isso?",Ano,"jg-ano"],["copa","Copa dos Memes",Copa,"jg-copa"],["zap","Zapeando",TV,"jg-tv"]];
sec.innerHTML=`<div class="jg-menu"><div class="jg-abas" role="tablist" aria-label="Escolha o jogo">${S.map((s,i)=>`<button type="button" role="tab" id="jgt-${s[0]}" aria-controls="jgs-${s[0]}" data-i="${i}">${icone(s[0])}<span>${s[1]}</span></button>`).join("")}</div><button type="button" class="jg-sm" data-som></button></div>
<div class="jg-caixa"><div class="jg-trilho">${S.map(s=>`<div class="jg-s ${s[3]}" role="tabpanel" id="jgs-${s[0]}" aria-labelledby="jgt-${s[0]}"><div class="jg-carga">Carregando…</div></div>`).join("")}</div></div>`;
const caixa=sec.querySelector(".jg-caixa"),tr=sec.querySelector(".jg-trilho"),paineis=[...tr.children];S.forEach((s,i)=>s[2].el=paineis[i]);
let at=-1,naTela=false,vez=0;const abertos=new Set();
const visivel=i=>i===at&&naTela&&!document.hidden;
// "Carregando…": a auréola da abertura do site por cima do jogo, até os dados e as fotos dele chegarem (no máximo 6 s).
// Navegador controlado por robô (testes) abre direto, como na abertura.
const espera=ms=>new Promise(r=>setTimeout(r,ms));
const fotosDe=p=>Promise.all([...p.querySelectorAll("img")].filter(m=>!m.complete&&m.getClientRects().length).map(m=>new Promise(r=>{m.addEventListener("load",r);m.addEventListener("error",r)})));
const tirarAureola=()=>{vez++;caixa.querySelectorAll(".jg-abre").forEach(e=>e.remove())};
function carregar(i){tirarAureola();const id=vez,p=paineis[i],com=!navigator.webdriver&&window.AUREOLA;let a;
  if(com){a=document.createElement("div");a.className="jg-abre";a.innerHTML=AUREOLA+'<p role="status">Carregando…</p>';caixa.append(a);p.inert=true;a.getAnimations({subtree:true}).forEach(x=>{x.playbackRate=1.5})}
  const pronto=Promise.resolve(S[i][2].abrir());if(!com)return;
  Promise.all([espera(reduz()?0:1350),Promise.race([pronto.then(()=>fotosDe(p)),espera(6000)])]).catch(()=>{}).then(()=>{if(id!==vez)return;p.inert=false;a.classList.add("sai");setTimeout(()=>a.remove(),360)})}
// cada jogo só busca e monta o que é dele na primeira vez que aparece: ao rolar até ele ou ao abrir a aba
function mostrar(){const j=S[at][2];if(!abertos.has(at)){abertos.add(at);carregar(at)}else if(j.entrar)j.entrar()}
function ativar(i,quieto){if(i===at)return;tirarAureola();if(at>=0)S[at][2].sair();at=i;
  sec.querySelectorAll("[role=tab]").forEach((b,k)=>{b.setAttribute("aria-selected",k===i);b.tabIndex=k===i?0:-1;if(k===i){const p=b.parentNode;p.scrollTo({left:b.offsetLeft-p.offsetLeft-(p.clientWidth-b.offsetWidth)/2,behavior:reduz()?"auto":"smooth"})}});
  paineis.forEach((p,k)=>{p.inert=k!==i});
  if(!quieto)mostrar()}
function ir(i,seco,quieto){i=(i+S.length)%S.length;tr.scrollTo({left:i*tr.clientWidth,behavior:seco||reduz()?"instant":"smooth"});ativar(i,quieto)}
let lg=0;new ResizeObserver(()=>{if(tr.clientWidth===lg)return;lg=tr.clientWidth;if(at>=0)tr.scrollTo({left:at*lg,behavior:"instant"})}).observe(tr);
sec.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{if(+b.dataset.i!==at)som("aba");ir(+b.dataset.i)});
// liga e desliga os efeitos (a mesma escolha dos sons dos pacotes, guardada no navegador); o volume da TV é à parte
const bSom=sec.querySelector("[data-som]"),pintaSom=()=>{const on=!!window.SOM&&SOM.ligado(),t=on?"Desligar os efeitos sonoros":"Ligar os efeitos sonoros";bSom.innerHTML=icon(on?"volume":"mute");bSom.setAttribute("aria-label",t);bSom.title=t;bSom.classList.toggle("off",!on)};
if(window.SOM&&SOM.kit){pintaSom();bSom.onclick=()=>{SOM.alternar();pintaSom();som("toque");if(TV.ligada)TV.chiar()}}else bSom.remove();
sec.querySelector(".jg-abas").addEventListener("keydown",e=>{const s={ArrowRight:1,ArrowLeft:-1}[e.key];if(s){e.preventDefault();ir(at+s);sec.querySelectorAll("[role=tab]")[at].focus()}});
// saiu da tela, trocou de aba ou abriu um meme: tudo que toca para
const calar=()=>{if(at>=0)S[at][2].sair()},voltar=()=>{if(at>=0&&visivel(at)&&abertos.has(at))mostrar()};
new IntersectionObserver(x=>{const v=x[x.length-1].isIntersecting||!!TV.grande;if(v===naTela)return;naTela=v;v?voltar():calar()},{rootMargin:"-90px 0px -90px 0px"}).observe(tr);
document.addEventListener("visibilitychange",()=>document.hidden?calar():voltar());
if(typeof openViewer==="function"){const orig=openViewer;window.openViewer=function(){calar();return orig.apply(this,arguments)}}
// abre num jogo diferente a cada dia; depois disso, só o menu de cima troca de jogo
ir(Math.floor(Date.parse(hojeBR()+"T12:00:00Z")/864e5)%S.length,true,true);
// a rolagem chegou no jogo (um terço dele na tela): agora sim carrega
new IntersectionObserver((x,o)=>{if(x[x.length-1].intersectionRatio>=.3){o.disconnect();if(!abertos.has(at))mostrar()}},{threshold:.3}).observe(tr);
// o acervo do servidor chegou depois: refaz o que depende dele, sem atrapalhar partida ou vídeo em andamento
// (e a sessão também pode chegar depois: troca o "entre para…" pelo texto de quem tem conta)
for(const ev of ["ns:acervo","ns:prefs"])document.addEventListener(ev,()=>{for(const g of [Juizo,Copa])if(g.d&&!tocando&&!g.el.querySelector(".sim"))g.pintar()});
window.Jogos={ir,Juizo,Ano,TV,Copa,get ativo(){return S[at][0]}};
})();
