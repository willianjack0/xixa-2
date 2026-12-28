// Retrospectiva do ano: a janela e a faixa da página inicial, as telas animadas com som e o compartilhar (só no perfil e no Discord).
// Carregado só quando a pessoa tem uma pronta (carregarRetro, no common.js); as artes são do retro-arte.js. Tudo explicado em docs/retrospectiva.md.
(function(){
"use strict";
const esc=escapeHtml,fmt=n=>Number(n||0).toLocaleString("pt-BR"),parado=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const A=()=>window.RetroArte,eu=()=>SESSAO&&SESSAO.usuario||{},gatoHTML=()=>catSVG(typeof gatoValido==="function"&&gatoValido(eu().avatar_gato)?eu().avatar_gato:{fur:0,pat:1,eye:0,acc:0,clo:0,bg:0});
const pessoa=d=>({...d,apelido:eu().apelido||"Você",gato:eu().avatar_gato});
const X='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const SOM_ON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500h3.500L12 5.500v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.500a7.5 7.5 0 0 1 0 11"/></svg>';
const SOM_OFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500h3.500L12 5.500v13l-4.5-4H4z" fill="currentColor"/><path d="m16 9.5 5 5M21 9.500l-5 5"/></svg>';

// ---------- sons: um arquivo por tela e um por visual, só depois de um toque ----------
const Som=(()=>{let cx=null,ger=null,tocando=null,ligado=true;const B={};try{ligado=localStorage.getItem("ns_retro_som")!=="0"}catch(e){}
  const abre=()=>{if(!cx){const K=window.AudioContext||window.webkitAudioContext;if(!K)return null;try{cx=new K();ger=cx.createGain();ger.gain.value=.9;ger.connect(cx.destination)}catch(e){cx=null}}if(cx&&cx.state!=="running")cx.resume().catch(()=>{});return cx};
  const busca=n=>B[n]=B[n]||(abre()?fetch(`/sons/retro/${n}.mp3`).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>new Promise((ok,no)=>cx.decodeAudioData(b,ok,no))).catch(()=>{delete B[n];return null}):Promise.resolve(null));
  const solta=(t,s)=>{if(!t||!cx)return;try{t.g.gain.setTargetAtTime(0,cx.currentTime,s);t.f.stop(cx.currentTime+s*6)}catch(e){}};
  return{get ligado(){return ligado},acorda(){if(ligado)abre()},busca:n=>{if(ligado)busca(n)},
    // n = arquivo; por = cala o que estava tocando antes
    toca(n,por=true){if(!ligado||!abre())return;const vez=Som.vez=por?(Som.vez||0)+1:Som.vez,t0=performance.now();busca(n).then(b=>{const atraso=(performance.now()-t0)/1000;if(!b||!ligado||!cx||cx.state!=="running"||por&&vez!==Som.vez||atraso>1.2)return;
      if(por)solta(tocando,.09);const f=cx.createBufferSource(),g=cx.createGain();f.buffer=b;f.connect(g);g.connect(ger);f.start(0,Math.min(atraso,b.duration-.05));if(por)tocando={f,g}})},
    cala(){Som.vez=(Som.vez||0)+1;solta(tocando,.06);tocando=null},
    fecha(){Som.cala();const c=cx;cx=null;for(const k in B)delete B[k];if(c)setTimeout(()=>c.close().catch(()=>{}),500)},
    troca(){ligado=!ligado;try{localStorage.setItem("ns_retro_som",ligado?"1":"0")}catch(e){}if(ligado)abre();else Som.cala();return ligado}}})();

// ---------- contas da animação ----------
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,p)=>a+(b-a)*p;
const oC=p=>1-Math.pow(1-p,3),oE=p=>p>=1?1:1-Math.pow(2,-10*p),io=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2,bk=(p,s=1.70158)=>1+(s+1)*Math.pow(p-1,3)+s*Math.pow(p-1,2);
const mola=(p,f=2.2,d=5)=>p<=0?0:p>=1?1:1-Math.exp(-d*p)*Math.cos(f*Math.PI*3*p)*(1-p*.2); // chega, passa um pouco e assenta
const at=(t,a,d,e=oC)=>e(cl((t-a)/d));
const S=(e,o)=>{if(!e)return;let f="";if("x"in o||"y"in o)f+=`translate(${(o.x||0).toFixed(2)}px,${(o.y||0).toFixed(2)}px) `;if("r"in o)f+=`rotate(${o.r.toFixed(3)}deg) `;if("ry"in o)f+=`rotateY(${o.ry.toFixed(2)}deg) `;if("s"in o)f+=`scale(${o.s.toFixed(4)}) `;if("sy"in o)f+=`scaleY(${o.sy.toFixed(4)}) `;if(f)e.style.transform=f;if("o"in o)e.style.opacity=o.o;if("clip"in o)e.style.clipPath=o.clip};
const PASS=.95,FIM=99,DUR={s1:4.2,s2:4.4,s3:5.2,s4:5.2,s5:5.4,s6:5.4,s7:2.5};
const sp=t=>String(t).split(" ").map(w=>`<span class="w"><span>${esc(w)}</span></span>`).join(" ");
const chaoHTML=(id,h,esq)=>{const c=esq?"escuro":"claro",cor=esq?"#0b1520":"#e5f4fc",b=Math.round(h*.62);return `<div class="chx" id="${id}" style="height:${h}px"><i style="bottom:-34px;height:${h}px;background:url(/tema/nuvem-meio-${c}.webp) -40px 0/1500px auto no-repeat"></i><i style="bottom:-50px;height:${b}px;background:linear-gradient(${cor},${cor}) 0 100%/100% 50px no-repeat,url(/tema/nuvem-frente-${c}.webp) -330px 0/1500px auto no-repeat"></i></div><div class="base" style="background:${cor}"></div>`};
const imgDe=x=>x&&x.foto?(/^https?:/.test(x.foto)?x.foto:"/"+x.foto.replace(/^\//,"")):x&&x.yt?`https://i.ytimg.com/vi/${encodeURIComponent(x.yt)}/hqdefault.jpg`:"";
function foto(x){const u=imgDe(x),j=x&&x.ajuste,n=j?[j.x,j.y,j.z].map(Number):[],aj=n.length&&n.every(Number.isFinite)?` style="object-fit:contain;background:#fff;transform:translate(${n[0]}%,${n[1]}%) scale(${n[2]})"`:"";return `<span class="fo">${u?`<img src="${esc(u)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()"${aj}>`:""}</span>`}

// ---------- as telas (palco de 390×844, em escala) ----------
function telasHTML(d){
  const n=d.apelido,top=d.quem[0],resto=d.quem.slice(1,4),[tn,tf]=A().TIPOS[d.tipo]||A().TIPOS.museu,mais=d.frente==null?0:Math.floor(d.frente/10);
  const J=A().janela(d.anos,d.ano_fav),L=A().acoes(d),emb=(d.emblemas||[]).map(e=>window.Conquistas?Conquistas.emblema(e,{tam:82}):"").filter(Boolean);
  const pos=[["left:110px;top:152px;width:170px;height:128px",4],["left:-18px;top:112px",0],["left:246px;top:96px",1],["left:-24px;top:240px",2],["left:252px;top:232px",3]];
  const T={
  s1:`<div class="bg"></div><div class="raio" style="top:250px;--r:#ffffff66"></div><div class="nv m" id="n1a" style="top:84px;height:200px;background:url(/tema/nuvem-soltas-claro.webp) 0 0/1500px auto no-repeat"></div><div class="nv m n1b" id="n1b"></div><div class="fg m f0" id="f0"></div><div class="fg m" id="f1" style="bottom:calc(-8px - var(--sb))"></div><canvas class="pt" id="pt1"></canvas><div class="gt m" id="g1" style="left:106px;top:156px;width:178px;height:178px">${gatoHTML()}</div><div class="au m" id="a1" style="left:144px;top:112px;width:104px;height:30px"></div><h2 class="cc sp" id="h1" data-max="130" style="top:372px;font-size:58px;color:#0b2a3a;text-shadow:0 2px 0 #ffffff8c">${sp(`${n}, chegou o seu juízo final`)}</h2><p class="cc" id="p1" style="top:510px;padding:0 16px;color:#3a1606;font-weight:700">Entre o céu e o inferno, vamos ver tudo o que você fez no museu em ${d.ano}.</p><div class="bt" id="b1" style="top:612px">Quero saber</div>`,
  s2:`<div class="bg"></div><div class="raio" style="top:220px;--r:#ff6a2a16"></div><div class="fg m" id="f2" style="bottom:calc(-150px - var(--sb))"></div>${pos.slice(0,d.capas.length).map(([st,k],i)=>`<div class="ft m" id="k${k}" style="${st}">${foto(d.capas[i])}</div>`).reverse().join("")}<p class="cc" id="p2" style="top:436px">Este ano você viu</p><div class="n cc" id="n2" style="top:478px">0</div><h2 class="cc sp" id="h2" style="top:612px">${sp(d.memes===1?"meme diferente":"memes diferentes")}</h2><div class="bar cc" id="bx2" style="top:676px"><i id="i2"></i></div><p class="cc" id="q2" style="top:704px"><b>${d.pct}% do museu inteiro.</b>${mais?` Você viu mais do que ${mais} em cada 10 pessoas.`:""}</p>`,
  s3:`<div class="bg"></div><canvas class="pt" id="pt3"></canvas>${chaoHTML("c3",190,1)}<p class="cc" id="p3" style="top:104px">Se deixar, você ainda mora em</p><div class="an" id="an" style="top:140px"><div class="dg" id="dg" aria-hidden="true">${[...String(d.ano_fav)].map((x,i)=>`<div><div>${Array.from({length:(i+1)*10+ +x+1},(_,k)=>`<i>${k%10}</i>`).join("")}</div></div>`).join("")}</div><b id="m3">${fmt(d.anos[d.ano_fav])} ${d.anos[d.ano_fav]===1?"meme visto":"memes vistos"}</b></div><div class="gr" id="gr">${J.map(([a,q])=>`<span><b>${q?fmt(q):""}</b><i></i><em>’${String(a).slice(2)}</em></span>`).join("")}</div><h2 class="cc sp" id="h3" data-max="106" style="top:592px;font-size:33px">${sp(A().epoca(d.ano_fav))}</h2>`,
  s4:top?`<div class="bg"></div><img class="m" id="lua" src="/tema/lua.webp" alt="" style="left:-5px;top:104px;width:400px">${chaoHTML("c4",150,1)}<h2 class="cc sp" id="h4" data-max="84" style="top:92px;font-size:40px">${sp(d.quem_tipo==="memes"?"O que não saiu da sua tela":"Quem não saiu da sua tela")}</h2><div class="pes" id="pes"><div>${foto(top)}</div></div><svg id="rg" style="left:75px;top:184px" width="240" height="240" viewBox="0 0 240 240"><circle cx="120" cy="120" r="111" fill="none" stroke="#ffd166" stroke-width="6" stroke-linecap="round" transform="rotate(-90 120 120)"/></svg><h2 class="cc" id="nz" data-max="54" style="top:434px;font-size:46px">${String(top.nome).split(" ").map(w=>`<span class="pa">${[...w].map(c=>`<span>${esc(c)}</span>`).join("")}</span>`).join(" ")}</h2><p class="cc" id="z4" style="top:496px;font-weight:700"></p>${resto.map((q,i)=>`<div class="pl m" id="l${i}" style="top:${538+i*79}px">${foto(q)}<span>${esc(q.nome)}</span><u>${fmt(q.n)}</u></div>`).join("")}`:"",
  s5:`<div class="bg"></div><div class="raio" style="top:330px;--r:#fff3"></div>${chaoHTML("c5",200)}<h2 class="cc sp" id="h5" data-max="92" style="top:86px;font-size:44px">${sp("Suas boas ações pelo museu")}</h2><div class="pp" id="pp">${L.map(([q,t],i)=>`<div class="ln" style="top:${56+i*63}px"><b>${fmt(q)}</b><span>${t}</span>${i<4?"<i></i>":""}</div>`).join("")}</div>${emb.map((e,i)=>`<div class="em m" id="e${i}" style="left:${154+(i-(emb.length-1)/2)*82}px">${e}</div>`).join("")}${d.conquistas?`<p class="cc" id="q5" style="top:744px;font-weight:700;color:#3a1604">e ${fmt(d.conquistas)} ${d.conquistas===1?"conquista nova":"conquistas novas"}</p>`:""}`,
  s6:`<div class="bg"></div><div class="raio" style="top:330px;--r:#ffffff38"></div>${chaoHTML("c6",210)}<h2 class="cc sp" id="h6" data-max="82" style="top:98px;font-size:38px;text-shadow:0 2px 10px #06446f99">${sp("J.C. olhou a sua ficha e decretou:")}</h2><div class="m" id="glo"></div><div class="gt m" id="g6" style="left:120px;top:262px;width:150px;height:150px">${gatoHTML()}</div><div class="au m" id="a6" style="left:151px;top:222px;width:88px;height:26px"></div><div class="tp" id="tp"><div class="vs" id="vs" aria-hidden="true"><b>?</b></div><div class="fr" id="fr"><small>Você é</small><h2 data-max="104">${esc(tn)}</h2><p>${esc(tf)}</p>${d.tipo_pct!=null?`<span class="sel" id="sel">Só ${d.tipo_pct<1?1:Math.round(d.tipo_pct)}% das pessoas são assim</span>`:""}</div></div><canvas class="pt" id="pt6"></canvas>`,
  s7:`<div class="bg"></div><div class="raio" style="top:360px;--r:#ffffff5c"></div><div class="nv m" id="c7" style="top:20px;height:200px;background:url(/tema/nuvem-soltas-claro.webp) 0 0/1640px auto no-repeat"></div>${chaoHTML("e7",250)}`};
  return ["s1","s2","s3","s4","s5","s6","s7"].filter(k=>T[k]).map(k=>[k,T[k]])}
const LER=(d,k)=>{const q=d.quem[0]||{},[tn,tf]=A().TIPOS[d.tipo]||A().TIPOS.museu;return{s1:`${d.apelido}, chegou o seu juízo final. Entre o céu e o inferno, vamos ver tudo o que você fez no museu em ${d.ano}.`,s2:`Este ano você viu ${fmt(d.memes)} memes diferentes, ${d.pct}% do museu inteiro.`,s3:`Se deixar, você ainda mora em ${d.ano_fav}. ${A().epoca(d.ano_fav)}.`,s4:`${d.quem_tipo==="memes"?"O que":"Quem"} não saiu da sua tela: ${d.quem.map(x=>`${x.nome}, ${x.n}`).join("; ")}.`,s5:`Suas boas ações pelo museu: ${A().acoes(d).map(([n,t])=>`${fmt(n)} ${t}`).join("; ")}.`,s6:`J.C. olhou a sua ficha e decretou: você é ${tn}. ${tf}`,s7:"A sua arte está pronta. Escolha o que compartilhar."}[k]};

let aberto=null;
/** o = { ano, dados, previa }. */
function abrir(o){
  if(aberto)return aberto;
  const d=pessoa({quem:[],capas:[],anos:{},emblemas:[],...o.dados}),T=telasHTML(d),L=T.map(t=>t[0]),N=L.length,quieta=parado(),j=document.createElement("dialog"),antes=document.activeElement;
  j.className="rt";j.setAttribute("aria-label",`Retrospectiva de ${d.ano}`);
  j.innerHTML=`<button type="button" class="rt-seta rt-ant" aria-label="Tela anterior"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button>
  <div class="rt-jan" tabindex="-1"><div class="rt-palco">${T.map(([k,h])=>`<section id="${k}" class="${k}" aria-hidden="true">${h}</section>`).join("")}
    <div class="pas" aria-hidden="true"><div class="claro"><i></i><i></i><i></i></div><div class="escuro"><i></i><i></i><i></i></div></div><div class="pfg" aria-hidden="true"><i></i><b></b><i></i><b></b></div></div>
    <div class="rt-toque" aria-hidden="true"></div>
    <div class="rt-fim" hidden><h2 class="rt-t">A sua arte está pronta</h2>
      <div class="rt-abas" role="radiogroup" aria-label="O que compartilhar">${A().TELAS.filter(([k])=>k!=="quem"||d.quem.length).map(([k,n])=>`<button type="button" role="radio" aria-checked="${k==="resumo"}" data-tela="${k}">${n}</button>`).join("")}</div>
      <div class="rt-arte"><canvas aria-label="Prévia da arte" role="img"></canvas></div>
      <div class="rt-vis" role="radiogroup" aria-label="Visual do resumo">${A().VISUAIS.map(([k,n])=>`<button type="button" role="radio" aria-checked="${k==="padrao"}" data-visual="${k}"><canvas width="1" height="1" aria-hidden="true"></canvas>${n}</button>`).join("")}</div>
      <div class="rt-comp"><button type="button" class="rt-b" data-acao="perfil">${icon("user")}No meu perfil</button><button type="button" class="rt-b dc" data-acao="discord">${ICO_DISCORD}No Discord</button></div></div>
    <div class="rt-topo"><div class="rt-pg" aria-hidden="true">${"<i><b></b></i>".repeat(N)}</div><img class="rt-lg" src="/logo-word.png" alt="Não Salvo"><button type="button" class="rt-ic" data-som></button><button type="button" class="rt-ic" data-x aria-label="Fechar">${X}</button></div>
    <p class="rt-dica" aria-hidden="true">Toque para continuar</p><p class="sr-only" role="status" aria-live="polite" data-ler></p></div>
  <button type="button" class="rt-seta rt-prox" aria-label="Próxima tela"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>`;
  document.body.append(j);const $=i=>j.querySelector("#"+i),um=s=>j.querySelector(s),palco=um(".rt-palco"),jan=um(".rt-jan"),fim=um(".rt-fim");
  j.showModal();document.documentElement.classList.add("rt-aberta");
  // ---- medidas: na tela do celular o fundo vai até as bordas; em tela larga vira um celular no meio
  let M={},luz=1;
  function medir(){const w=innerWidth,h=innerHeight,q=w/h>.72;j.classList.toggle("quadro",q);const cs=getComputedStyle(jan),seg=parseFloat(cs.paddingTop)||0;let s,W,H;
    if(q){s=Math.min((h-32)/844,1.15);W=390*s;H=844*s}else{W=w;H=h;s=Math.min(W/390,(H-seg)/844)}
    const st=q?0:(seg+(H-seg-844*s)/2)/s,sx=(W/s-390)/2,sb=H/s-844-st;M={s,st,sx,sb,H:H/s,W,px:H};luz=Math.min(2,devicePixelRatio||1);
    jan.style.width=W+"px";jan.style.height=H+"px";palco.style.cssText=`left:${(W-390*s)/2}px;top:${st*s}px;transform:scale(${s});--sx:${sx}px;--st:${st}px;--sb:${sb}px`;
    j.querySelectorAll("canvas.pt").forEach(c=>{c.width=Math.round(W*Math.min(luz,1.5));c.height=Math.round(H*Math.min(luz,1.5))});if(cur!=null)pinta()}
  // textos que variam (apelido, nomes): diminuem até caber
  function caber(){j.querySelectorAll("section").forEach(s=>{const v=s.style.display;s.style.display="";s.querySelectorAll("h2[data-max]").forEach(h=>{let f=parseFloat(getComputedStyle(h).fontSize);const mx=+h.dataset.max;while(f>17&&(h.scrollHeight>mx+6||h.scrollWidth>h.clientWidth+1)){f-=1;h.style.fontSize=f+"px"}});s.style.display=v})}
  // ---- partículas (brasas, estrelas e confete) num canvas só por tela
  const R=(s=>()=>(s=s*16807%2147483647)/2147483647)(77),BR=Array.from({length:26},()=>({x:R()*430-20,v:70+R()*120,f:R()*900,a:8+R()*22,s:.5+R()*1.1})),ST=Array.from({length:46},()=>({x:R()*430-20,y:R()*620-10,f:R()*7,s:.4+R()*.8}));
  const CF=Array.from({length:46},()=>({c:["#ffd166","#fff","#ff8a3c","#0a6a9a","#ff5c7a"][R()*5|0],a:-Math.PI*(.12+R()*.76),v:330+R()*430,r:(R()*900-450)*Math.PI/180,w:R()*6}));
  const tela=(id,f)=>{const c=$(id),x=c.getContext("2d"),k=M.s*Math.min(luz,1.5);x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.setTransform(k,0,0,k,M.sx*k,M.st*k);f(x);x.globalAlpha=1};
  // ---- movimento de cada tela; t = segundos desde que ela chegou
  const pal=(id,t,a,passo=.07)=>$(id).querySelectorAll(".w>span").forEach((w,i)=>{const p=at(t,a+i*passo,.7,oE);w.style.transform=p>=1?"none":`translateY(${((1-p)*112).toFixed(2)}%) rotate(${((1-p)*5).toFixed(2)}deg)`});
  const chao=(id,t,v)=>{if(quieta)return;const[a,b]=$(id).children,q=t%160;const z=q<80?q:160-q;a.style.transform=`translateX(${-z*v*.4}px)`;b.style.transform=`translateX(${-z*v*.8}px)`};
  const sobe=(id,t,a,dd=.6,y=22)=>{const p=at(t,a,dd);S($(id),{y:(1-p)*y,o:p})};
  const conta=(t,a,dd,n)=>fmt(Math.round(n*at(t,a,dd,oE)));
  const dig=[...String(d.ano_fav)].map(Number),J=A().janela(d.anos,d.ano_fav),mxA=Math.max(1,...J.map(x=>x[1])),iFav=J.findIndex(x=>x[0]===d.ano_fav),AC=A().acoes(d);
  const FF=[[-8,-1],[7,1],[5,-1],[-6,1],[-2,0]],vai=t=>quieta?0:t;
  const C={
  s1(t){const z=vai(t),dr=z%120<60?z%120:120-z%120;S($("n1a"),{x:-dr*8});S($("n1b"),{x:-dr*5});S($("f0"),{x:Math.sin(z*1.7)*26,y:(1-at(t,0,1,oE))*220,s:1+Math.sin(z*3.1)*.03});S($("f1"),{x:Math.sin(z*2.3+1)*-22,y:(1-at(t,.1,1.1,oE))*280,sy:1+Math.sin(z*4.3)*.045});
    if(!quieta)tela("pt1",x=>{x.fillStyle="#ffb74d";for(const b of BR){const y=844+M.sb-((b.f+t*b.v)%900),o=cl((y-380)/260)*.95*at(t,.3,.8);if(o<=0)continue;x.globalAlpha=o*.3;x.beginPath();x.arc(b.x+Math.sin(t*2+b.f)*b.a,y,6*b.s,0,7);x.fill();x.globalAlpha=o;x.beginPath();x.arc(b.x+Math.sin(t*2+b.f)*b.a,y,2.5*b.s,0,7);x.fill()}});
    const q=mola(cl((t-.35)/1.1),1.6,5.5);S($("g1"),{y:(1-q)*-420,o:t<.35?0:1});const h=cl((t-1.05)/1.5),bal=Math.exp(-3.2*h)*Math.sin(h*17)*26;S($("a1"),{y:(1-oC(cl((t-1.05)/.4)))*-260,r:h>=1?0:bal,o:t<1.05?0:1});
    pal("h1",t,1.3,.08);sobe("p1",t,2);S($("b1"),{s:Math.max(0,at(t,2.4,.6,bk))*(1+(t>3&&!quieta?.025*Math.sin((t-3)*4):0)),o:cl((t-2.4)*5)})},
  s2(t){const z=vai(t);S($("f2"),{x:Math.sin(z*2.1)*20,sy:1+Math.sin(z*4)*.05});FF.forEach(([r,q],i)=>{const e=$("k"+i);if(!e)return;const p=at(t,.25+i*.13,.85,oE);S(e,{x:(1-p)*q*160,y:(1-p)*760+Math.sin(z*1.1+i)*3,r:mix(r+q*50+20,r,p),s:mix(1.25,1,p)})});
    sobe("p2",t,1);const n=$("n2"),tx=conta(t,1.15,1.5,d.memes);if(n.textContent!==tx)n.textContent=tx;S(n,{s:mix(.72,1,at(t,1.15,.7,bk))*(1+.05*Math.exp(-Math.pow((t-2.55)*7,2))),o:at(t,1.1,.25)});
    pal("h2",t,1.75);S($("bx2"),{o:at(t,2.1,.4),s:mix(.9,1,at(t,2.1,.5))});$("i2").style.width=Math.max(at(t,2.25,1.1)*d.pct,t>2.25?4:0)+"%";sobe("q2",t,2.7)},
  s3(t){if(!quieta||!C.est){C.est=1;tela("pt3",x=>{x.fillStyle="#fff";for(const s of ST){x.globalAlpha=.35+.6*Math.abs(Math.sin(vai(t)*1.3+s.f));x.beginPath();x.arc(s.x,s.y,1.5*s.s,0,7);x.fill()}})}chao("c3",t,9);sobe("p3",t,.35);
    const p=at(t,.55,.8,oE);S($("an"),{r:-2,sy:mix(.08,1,p),o:cl((t-.55)*8)});
    [...$("dg").children].forEach((c,i)=>{const n=(i+1)*10+dig[i],q=at(t,.85,1.15+i*.28,x=>1-Math.pow(1-x,4));c.firstChild.style.transform=`translateY(${-80*n*q}px)`});
    S($("m3"),{o:at(t,2.6,.4)});[...$("gr").children].forEach((s,i)=>{const f=i===iFav,h=J[i][1]?Math.max(4,J[i][1]/mxA*142*Math.max(0,at(t,1.5+i*.09,.75,x=>bk(x,1.3)))):2,on=f?at(t,2.85,.35):0,[b,bar,e]=s.children;bar.style.height=(f?h*(1+.07*Math.sin(on*Math.PI)):h)+"px";b.style.bottom=h+30+"px";b.style.opacity=at(t,1.9+i*.09,.3);e.style.opacity=at(t,1.4+i*.09,.3);
      if(f){bar.style.background=`rgb(${mix(79,255,on)},${mix(195,209,on)},${mix(244,102,on)})`;b.style.color=e.style.color=on>.5?"#ffd166":"#fff";b.style.transform=`scale(${1+.35*on})`}else s.style.opacity=mix(1,.72,at(t,2.85,.4))});pal("h3",t,3.05,.06)},
  s4(t){S($("lua"),{y:(1-at(t,0,1.6,oE))*300,o:.5});chao("c4",t,10);pal("h4",t,.4);[2,1,0].forEach((k,i)=>{const p=at(t,.95+i*.22,.75,oE);S($("l"+k),{x:(1-p)*(i%2?-440:440)})});
    const p=at(t,2,.75,oE);S($("pes"),{clip:p>=1?"none":`circle(${p*52}% at 50% 50%)`});$("pes").firstChild.style.transform=`scale(${mix(1.5,1.03,at(t,2,1.6))})`;const c=$("rg").firstElementChild;c.style.strokeDasharray=698;c.style.strokeDashoffset=698*(1-at(t,2.1,1.1,io));c.style.opacity=t>2.1?1:0;
    const N=$("nz").querySelectorAll(".pa>span"),ps=Math.min(.035,.6/N.length);N.forEach((l,i)=>{const q=at(t,2.55+i*ps,.55,bk);l.style.transform=q>=1&&t>5?"none":`translateY(${(1-q)*34}px) scale(${mix(.5,1,q)})`;l.style.opacity=cl((t-2.55-i*ps)*7)});
    const q=d.quem[0].n;$("z4").textContent=conta(t,3,.8,q)+(d.quem_tipo==="memes"?q===1?" vez":" vezes":q===1?" meme visto":" memes vistos");sobe("z4",t,2.95,.4,10)},
  s5(t){chao("c5",t,12);pal("h5",t,.35);const p=at(t,.7,1,oE);S($("pp"),{clip:p>=1?"none":`inset(${(1-p)*48}% 0 ${(1-p)*48}% 0)`,s:mix(.94,1,p)});
    [...$("pp").children].forEach((l,i)=>{const a=1.25+i*.3,tx=conta(t,a,.75,AC[i][0]);if(l.children[0].textContent!==tx)l.children[0].textContent=tx;const q=at(t,a,.5);l.style.opacity=q;l.style.transform=`translateX(${(1-q)*-22}px)`;if(l.children[2])l.children[2].style.width=at(t,a+.1,.6)*100+"%"});
    [0,1,2].forEach(i=>{const e=$("e"+i);if(!e)return;const a=3+i*.17,q=mola(cl((t-a)/.9),1.7,5.5);S(e,{s:Math.max(0,q),r:(1-q)*-70,o:t<a?0:1})});if($("q5"))sobe("q5",t,3.6)},
  s6(t){const z=vai(t);chao("c6",t,14);pal("h6",t,.35,.06);S($("g6"),{s:Math.max(0,at(t,.6,.7,bk))});const q=at(t,1.2,1.1,io),pou=Math.exp(-Math.pow((t-2.35)*7,2));S($("a6"),{y:mix(-330,0,q)+Math.sin(z*2)*2*q,x:Math.sin(q*Math.PI*2)*34*(1-q),r:Math.sin(q*Math.PI*2)*12*(1-q),s:1+.16*pou});S($("glo"),{o:pou*.6+.35*at(t,2.3,.5),s:mix(.6,1.1,at(t,2.2,.5))+pou*.35});
    const e=at(t,1.5,.7,oE),v=at(t,2.75,.85,io);S($("vs"),{y:(1-e)*460,ry:v*180});S($("fr"),{y:(1-e)*460,ry:v*180-180});$("vs").style.visibility=v>.5?"hidden":"";$("fr").style.visibility=v<.5?"hidden":"";const tr=t>2.45&&t<2.75?Math.sin(t*90)*3:0;$("tp").style.transform=`translateX(${tr}px) scale(${1+.05*Math.sin(v*Math.PI)})`;
    if($("sel")){const b=cl((t-3.75)/.32);S($("sel"),{s:mix(2.4,1,oC(b)),r:mix(-14,0,oC(b)),o:cl((t-3.75)*9)})}
    const w=t-3.15;if(!quieta&&(w>=0&&w<=3.2||C.cf)){C.cf=w>=0&&w<=3.2;tela("pt6",x=>{if(!C.cf)return;for(const c of CF){const X=195+Math.cos(c.a)*c.v*(1-Math.exp(-1.7*w))/1.3+Math.sin(w*5+c.w)*10,Y=560+Math.sin(c.a)*c.v*(1-Math.exp(-1.9*w))/1.1+143*w*w;x.save();x.translate(X,Y);x.rotate(c.r*w);x.scale(Math.cos(w*8+c.w),1);x.globalAlpha=cl(3-w);x.fillStyle=c.c;x.fillRect(-4.5,-7.5,9,15);x.restore()}})}},
  s7(t){const z=vai(t);S($("c7"),{x:-(z%120<60?z%120:120-z%120)*7});chao("e7",t,11)}};
  // ---- relógio: cur = tela no ar; tr = passagem {de, para, p, volta}
  let cur=null,t=0,tr=null,ult=0,quadro=0,avisada=false;const pas=um(".pas"),pfg=um(".pfg"),SE=Object.fromEntries(L.map(k=>[k,$(k)])),bars=[...j.querySelectorAll(".rt-pg b")],dica=um(".rt-dica");
  const lugar=(k,y)=>{const s=SE[k];if(y==null){if(s.style.display!=="none")s.style.display="none";if(k==="s7")fim.hidden=true;return}s.style.display="";S(s,{y});if(k==="s7"){fim.hidden=false;fim.style.transform=y?`translateY(${y*M.s}px)`:""}};
  function pinta(){
    pas.style.display=pfg.style.display="none";
    if(!tr){L.forEach((k,i)=>lugar(k,i===cur?0:null));C[L[cur]](t)}
    else{const b=Math.max(tr.de,tr.para),e=io(tr.volta?1-tr.p:tr.p),dir=b===1?1:-1; // para o inferno a câmera desce; depois, só sobe
      L.forEach((k,i)=>lugar(k,i===b?(1-e)*M.H*dir:i===b-1?-e*M.H*dir:null));
      C[L[tr.de]](t);C[L[tr.para]](Math.max(0,tr.p*PASS-PASS/2+.12));
      const cp=tr.volta?1-tr.p:tr.p;if(b===1){pfg.style.display="";S(pfg,{y:M.H*(1-e)-M.st-455-60*Math.sin(e*Math.PI)+120*(1-e)});pfg.querySelectorAll("i").forEach((c,n)=>{c.style.transform=`translateX(${Math.sin(cp*9+n*2)*30}px)`})}
      else{pas.style.display="";S(pas,{y:e*M.H-M.st-250,x:-cp*70});const esq=L[b]==="s3"||L[b]==="s4";[...pas.children].forEach((c,n)=>{c.style.display=(n===1)===esq?"":"none";if((n===1)===esq)[...c.children].forEach((l,m)=>{l.style.transform=`translate(${(m-1)*-60*cp}px,${(m-1)*-36*(cp-.5)}px)`})})}}
    const pr=tr?tr.para:cur;bars.forEach((b,i)=>{const w=i<pr?1:i>pr||tr?0:cl(t/DUR[L[i]]);b.style.transform=`scaleX(${w})`})}
  function passo(agora){quadro=0;if(!j.isConnected)return;const dt=Math.min(.05,(agora-ult)/1000);ult=agora;
    t+=dt;if(tr){tr.p+=dt/PASS;if(tr.p>=1){cur=tr.para;t=PASS/2+.12;tr=null;chegou()}}
    pinta();if(!tr&&!avisada&&t>DUR[L[cur]]&&cur>0&&cur<N-1){avisada=true;dica.classList.add("on")}
    if(!(quieta&&!tr)&&!(L[cur]==="s7"&&!tr&&t>3&&M.leve))quadro=requestAnimationFrame(passo)}
  const anda=()=>{if(!quadro){ult=performance.now();quadro=requestAnimationFrame(passo)}};
  function chegou(){const k=L[cur];um("[data-ler]").textContent=LER(d,k);jan.dataset.tela=k;um(".rt-ant").disabled=cur===0;um(".rt-prox").disabled=cur===N-1;um(".rt-toque").hidden=cur===N-1;if(k==="s7"){compartilhar();if(!o.previa&&!o.vista){o.vista=true;Api.retroMarca("vista",{silencioso:true}).catch(()=>{});try{document.dispatchEvent(new CustomEvent("ns:retro-vista"))}catch(e){}}}}
  function ir(n){if(tr||n<0||n>=N||n===cur)return;dica.classList.remove("on");avisada=false;Som.toca("tela"+L[n].slice(1));jan.dataset.tela=L[n];C.est=0;
    if(quieta){cur=n;t=FIM;pinta();chegou();return}tr={de:cur,para:n,p:0,volta:n<cur};anda()}
  const mais=()=>ir(cur+1),menos=()=>ir(cur-1);
  // ---- fim: escolher o que compartilhar, o visual do resumo e onde
  let esc0={tela:"resumo",visual:"padrao"},pronta=null,montou=false,vezA=0;
  async function arte(){const n=++vezA,cv=um(".rt-arte canvas"),b=document.createElement("canvas");const{tela:tl,visual}=esc0;pronta=null;fim.classList.toggle("so-padrao",tl!=="resumo");um(".rt-arte").setAttribute("aria-busy","true");
    await A().desenhar(b,d,tl,visual,3);if(n!==vezA||!j.isConnected)return;cv.width=b.width;cv.height=b.height;cv.getContext("2d").drawImage(b,0,0);cv.style.aspectRatio=b.width+"/"+b.height;um(".rt-arte").removeAttribute("aria-busy");cv.setAttribute("aria-label",`Prévia: ${A().TELAS.find(x=>x[0]===tl)[1]}`);
    if(!quieta&&cv.animate)cv.animate([{transform:"scale(.94)",opacity:.35},{transform:"none",opacity:1}],{duration:380,easing:"cubic-bezier(.2,.9,.3,1.2)"});
    pronta=new Promise(ok=>{try{b.toBlob(ok,"image/png")}catch(e){ok(null)}})}
  async function compartilhar(){if(montou)return;montou=true;await arte();for(const b of fim.querySelectorAll("[data-visual]")){if(!j.isConnected)return;try{await A().desenhar(b.querySelector("canvas"),d,"resumo",b.dataset.visual,.5)}catch(e){}await new Promise(k=>setTimeout(k,16))}M.leve=1}
  const marca=(b,sel)=>{b.parentNode.querySelectorAll("[role=radio]").forEach(x=>x.setAttribute("aria-checked",String(x===b)));const c=b.parentNode;c.scrollTo({left:b.offsetLeft-(c.clientWidth-b.offsetWidth)/2,behavior:quieta?"auto":"smooth"})};
  const textoDe=()=>({resumo:A().texto(d),vistos:`Vi ${fmt(d.memes)} memes diferentes no Não Salvo em ${d.ano}!`,ano:`Em ${d.ano} eu ainda moro em ${d.ano_fav}.`,quem:d.quem[0]?`${d.quem[0].nome} não saiu da minha tela em ${d.ano}!`:"",acoes:`As minhas boas ações no Não Salvo em ${d.ano}.`,tipo:`J.C. decretou: eu sou ${(A().TIPOS[d.tipo]||["?"])[0]}!`,todas:`A minha retrospectiva de ${d.ano} inteira no Não Salvo!`})[esc0.tela];
  const aviso=m=>{let a=um(".rt-aviso");if(!a){a=document.createElement("p");a.className="rt-aviso";a.setAttribute("role","status");jan.append(a)}a.textContent=m;a.classList.add("on");clearTimeout(a._t);a._t=setTimeout(()=>a.classList.remove("on"),3200)};
  fim.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;
    if(b.dataset.tela){if(esc0.tela===b.dataset.tela)return;esc0.tela=b.dataset.tela;if(esc0.tela!=="resumo")esc0.v=esc0.v||esc0.visual;esc0.visual=esc0.tela==="resumo"?esc0.v||esc0.visual:"padrao";if(esc0.tela==="resumo")esc0.v=null;marca(b);Som.toca("toque");return arte()}
    if(b.dataset.visual){if(esc0.visual===b.dataset.visual)return;esc0.visual=b.dataset.visual;marca(b);Som.toca(esc0.visual);return arte()}
    if(b.dataset.acao==="perfil"){if(o.previa)return aviso("Isto é uma prévia: no dia 20/12 dá para publicar.");b.disabled=true;
      try{await Api.retroPublicar({ano:d.ano,tela:esc0.tela,visual:esc0.visual},{silencioso:true});Som.toca("publicou");aviso("Pronto! Está no seu perfil.");try{document.dispatchEvent(new CustomEvent("ns:publicou"))}catch(x){}}catch(x){aviso(x&&x.erro||"Não consegui publicar agora. Tente de novo.")}b.disabled=false;return}
    if(b.dataset.acao==="discord"){b.disabled=true;try{while(!pronta)await new Promise(k=>setTimeout(k,60));const [bl,K]=await Promise.all([pronta,carregarCompartilhar()]);if(!bl)throw 0;K.discord(bl,textoDe(),{dlg:j,nome:`naosalvo-retrospectiva-${d.ano}-${esc0.tela}`,enviou:()=>Som.toca("publicou")})}catch(x){aviso("Não consegui abrir agora. Tente de novo.")}b.disabled=false}});
  // setas do teclado dentro das listas de escolha
  fim.addEventListener("keydown",e=>{const r=e.target.closest("[role=radio]");if(!r||!/^Arrow/.test(e.key))return;e.preventDefault();e.stopPropagation();const L=[...r.parentNode.children],n=L[(L.indexOf(r)+(/Right|Down/.test(e.key)?1:L.length-1))%L.length];n.focus();n.click()});
  // ---- toques e teclado
  um(".rt-toque").addEventListener("click",e=>{Som.acorda();const r=jan.getBoundingClientRect();(e.clientX-r.left)/r.width<.28&&cur>0?menos():mais()});
  um(".rt-ant").onclick=menos;um(".rt-prox").onclick=()=>{Som.acorda();mais()};
  const bs=um("[data-som]"),pintaSom=()=>{bs.innerHTML=Som.ligado?SOM_ON:SOM_OFF;bs.setAttribute("aria-label",Som.ligado?"Desligar o som":"Ligar o som");bs.setAttribute("aria-pressed",String(Som.ligado))};pintaSom();bs.onclick=()=>{Som.troca();pintaSom()};
  um("[data-x]").onclick=()=>j.close();
  j.addEventListener("keydown",e=>{if(e.target.closest(".rt-topo button")&&(e.key===" "||e.key==="Enter"))return;if(e.key==="ArrowRight"||(e.key===" "||e.key==="Enter")&&!e.target.closest("button")){e.preventDefault();Som.acorda();mais()}else if(e.key==="ArrowLeft"){e.preventDefault();menos()}});
  jan.addEventListener("scroll",()=>{jan.scrollTop=jan.scrollLeft=0}); // navegador sem overflow:clip
  const some=()=>{if(document.hidden)Som.cala()};document.addEventListener("visibilitychange",some);addEventListener("resize",medir);
  const p=new Promise(ok=>j.addEventListener("close",()=>{if(quadro)cancelAnimationFrame(quadro);Som.fecha();removeEventListener("resize",medir);document.removeEventListener("visibilitychange",some);document.documentElement.classList.remove("rt-aberta");j.remove();aberto=null;if(antes&&antes.isConnected&&antes.focus)antes.focus({preventScroll:true});ok()}));
  aberto=p;Som.acorda();L.forEach(k=>Som.busca("tela"+k.slice(1)));
  medir();caber();document.fonts&&document.fonts.ready.then(()=>{if(j.isConnected)caber()});cur=0;t=quieta?FIM:0;chegou();pinta();(j.classList.contains("quadro")&&innerWidth>680?um(".rt-prox"):jan).focus({preventScroll:true});Som.toca("tela1");if(!quieta)anda();
  j.rt={ir,poe:(n,s)=>{if(quadro)cancelAnimationFrame(quadro);quadro=0;tr=null;cur=n;t=s;pinta();chegou()},passagem:(n,q)=>{if(quadro)cancelAnimationFrame(quadro);quadro=0;t=FIM;tr={de:n-1,para:n,p:q};pinta()},get estado(){return{cur,t,tr,telas:L}}}; // usado nos testes
  return p}

// ---------- página inicial: a janela (uma vez) e a faixa (até ver, fechar ou passar 15 dias) ----------
const GT=()=>`<div class="gt">${gatoHTML()}</div>`;
function janela(o,ver){
  const j=document.createElement("dialog"),n=eu().apelido||"";j.className="rp-d";j.setAttribute("aria-labelledby","rpT");
  j.innerHTML=`<div class="rp"><div class="ra"></div><div class="n1"></div><div class="n2"></div><div class="fo"></div><button type="button" class="rp-x" data-x aria-label="Fechar">${X}</button><div class="leq" aria-hidden="true"><div class="a"><canvas></canvas></div><div class="b"><canvas></canvas></div><div class="c">${GT()}Você é<b>?</b></div></div><div class="rp-tx"><h2 id="rpT">${n?esc(n)+", a":"A"} sua retrospectiva está pronta!</h2><p>Veja tudo o que você fez no museu em ${o.ano}: o que mais assistiu, o seu ano favorito e que tipo de memeiro você é.</p><button type="button" class="rp-bt" data-ver>Ver a minha retrospectiva</button><button type="button" class="rp-no" data-x>Agora não</button></div></div>`;
  document.body.append(j);j.showModal();const d=pessoa(o.dados);["inferno","ceu"].forEach((v,i)=>A().desenhar(j.querySelectorAll("canvas")[i],d,"resumo",v,.6).catch(()=>{}));
  j.addEventListener("click",e=>{if(e.target.closest("[data-ver]")){Som.acorda();j.close();ver()}else if(e.target===j||e.target.closest("[data-x]"))j.close()});j.addEventListener("close",()=>j.remove());j.querySelector("[data-ver]").focus({preventScroll:true})}
function faixa(o,ver){const m=document.querySelector("main");if(!m||document.querySelector(".rf"))return;const f=document.createElement("section");f.className="rf";f.setAttribute("aria-label","Retrospectiva");
  f.innerHTML=`<div class="fo2"></div>${GT()}<div><h2>A sua retrospectiva está pronta!</h2><p>O seu ${o.ano} no museu em menos de 1 minuto. Descubra que tipo de memeiro você é.</p></div><button type="button" class="rp-bt" data-ver>Ver agora</button><button type="button" class="fx" data-x aria-label="Fechar o aviso">${X}</button>`;
  m.prepend(f);if(typeof placeRays==="function")placeRays();f.addEventListener("click",e=>{if(e.target.closest("[data-ver]")){Som.acorda();ver()}else if(e.target.closest("[data-x]")){f.remove();if(typeof placeRays==="function")placeRays();Api.retroMarca("fechada",{silencioso:true}).catch(()=>{});retroGuardar({fechada:true})}})}
document.addEventListener("ns:retro-vista",()=>{const f=document.querySelector(".rf");f&&f.remove();retroGuardar({vista:true});if(typeof placeRays==="function")placeRays()});

// ---------- exemplo para o admin ver antes de ter os próprios números ----------
const exemplo=ano=>({ano,memes:247,vezes:390,pct:36,frente:91,ano_fav:2012,anos:{2006:4,2007:11,2008:16,2009:19,2010:27,2011:33,2012:42,2013:24,2014:15,2021:3},quem:[{nome:"Nazaré Tedesco",foto:"memes/nazare-tedesco-pensando.webp",n:9},{nome:"Canarinho Pistola",foto:"memes/canarinho-pistola.webp",n:7},{nome:"Vira-lata Caramelo",foto:"memes/vira-lata-caramelo.jpg",n:6},{nome:"Dollynho",foto:"memes/dollynho.jpg",n:5}],quem_tipo:"pessoas",
  capas:["tapa-na-pantera.webp","ja-acabou-jessica.jpg","havaianas-de-pau.jpg","vira-lata-caramelo.jpg","canarinho-pistola.webp"].map(f=>({foto:"memes/"+f})),envios:9,votos:184,comentarios:31,figurinhas:126,jogos:12,verbetes:3,sequencia:38,conquistas:14,emblemas:[{id:"envios-50",raridade:"mitica"},{id:"copa-campeoes-3",raridade:"lendaria"},{id:"konami",raridade:"epica"}],tipo:"museu",tipo_pct:4.2});
window.Retrospectiva={abrir,janela,faixa,exemplo};
})();
