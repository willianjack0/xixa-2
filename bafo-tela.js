// "Chegou o bafo": a tela que apresenta e explica o jogo, com o jogo acontecendo do lado. Abre pelas Boas novas, na primeira vez que a pessoa
// entra no bafo e pelo "Como se joga" do painel. Carregada só na hora (abrirBafoTela, no common.js); os desenhos vêm do bafo-pecas.js.
window.BafoTela=(()=>{
const {inteiro,som,pata,VERSO,ESTOURO,arco}=window.BafoPecas,RT=(a,b)=>a+Math.random()*(b-a),ease=u=>1-(1-u)**3,reduz=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const eu=()=>(typeof SESSAO!=="undefined"&&SESSAO&&SESSAO.usuario)||null,MEU=()=>(eu()||{}).avatar_gato||{fur:11,bg:1},BIA={fur:3,eye:1,acc:11,clo:5,bg:1},gato=g=>`<span class="bo-g">${catSVG(inteiro(g))}</span>`;
// figurinhas de verdade do álbum, só para o exemplo: [desenho, número, raridade, cor do fundo]
const FIG=[["🥙",2,"Lendário","#6d3b14"],["📰",66,"Raro","#1d3f7a"],["🔥",17,"Comum","#7a1f2b"],["🤣",26,"Lendário","#51308a"],["🤪",8,"Raro","#0f6a68"],["🧪",11,"Comum","#24457a"]];
const fig=([e,n,r,c])=>`<span class="bt-fig" style="--rc:var(--${r});--fu:${c}"><i>${e}</i><b>${n}</b><u>${r}</u></span>`;
let vez=0,M=null,i=0,T=null; // vez: muda a cada tela, e tudo o que estava andando para
const viva=v=>v===vez&&!!M&&M.classList.contains("open"),dorme=(ms,v=vez)=>new Promise(o=>setTimeout(()=>o(viva(v)),reduz()?0:ms));

// ---------- o monte: as mesmas batidas do jogo, sem regra nem servidor ----------
function monte(pal,{figs,g,lado=1,longe}){const m=document.createElement("div");m.className="bo-mesa"+(longe?" longe":"");m.dataset.l=lado>0?"eu":"ele";
  m.innerHTML=`<div class="bo-tremor"><div class="bo-plano"><svg class="bo-giz" viewBox="-100 -100 200 200"><circle class="s" r="92"/><circle class="g" r="92"/><path class="zs"/><path class="z1"/><path class="z2"/><path class="z3"/><circle class="c" r="92" pathLength="100" stroke-dasharray="0 200" transform="rotate(-90)"/></svg>${figs.map(()=>'<i class="bo-som"></i>').join("")}<i class="bo-psom"></i>${figs.map(f=>`<div class="bo-f">${VERSO}${fig(f)}</div>`).join("")}</div></div><div class="bo-po"></div><div class="bo-pata">${pata(g)}</div><div class="bo-paf">${ESTOURO}<b></b></div>`;
  pal.append(m);const q=x=>m.querySelector(x),s=pal.s,som=[...m.querySelectorAll(".bo-som")],t={m,s,lado,pata:q(".bo-pata"),psom:q(".bo-psom"),paf:q(".bo-paf"),po:q(".bo-po"),tremor:q(".bo-tremor"),c:q(".c"),
    f:[...m.querySelectorAll(".bo-f")].map((e,k)=>({e,s:som[k],i:k,p:{x:0,y:-s*8,z:200,base:3+k*2.4,rz:RT(-90,90),a:0}}))};t.f.forEach(por);levanta(t,0);return t}
function por(f){const p=f.p,h=Math.max(0,p.z-p.base);f.e.style.transform=`translate3d(${p.x}px,${p.y}px,${p.z}px) rotateZ(${p.rz}deg) rotateX(${p.rx||0}deg) rotateY(${p.a}deg)`;f.s.style.transform=`translate(${p.x+h*.18+2}px,${p.y+h*.24+4}px) rotate(${p.rz}deg) scale(${1+h*.001})`;f.s.style.opacity=Math.max(.1,.5-h*.0019)}
function anima(L,t,fn){const v=vez,o=L.map(k=>({...k.p})),z=performance.now();if(reduz())t=1;return new Promise(ok=>{const q=a=>{if(!viva(v))return ok(false);const u=Math.max(0,Math.min(1,(a-z)/t));L.forEach((k,j)=>{fn(k,u,o[j]);por(k)});u<1?requestAnimationFrame(q):ok(true)};requestAnimationFrame(q)})}
const pose=(t,x,y,g,z)=>`translate(${x*t.lado}px,${y*t.lado}px) rotate(${g+(t.lado<0?180:0)}deg) scale(${z})`;
function levanta(t,h){const s=t.s,l=t.lado;t.pata.style.transform=pose(t,s*(1.12-.3*h),s*(1.08-.5*h),-26+20*h,1+.4*h);t.psom.style.transform=`translate(${l*s*(1.2-.15*h)}px,${s*(l<0?-.9:1.3-.15*h)}px) scale(${1+.35*h})`;t.psom.style.opacity=.7-.35*h}
// junta tudo no meio, de costas (cai do alto na primeira vez)
const junta=(t,ms=480,L=t.f)=>{L.forEach((f,k)=>f.al={x:RT(-.05,.05)*t.s,y:RT(-.05,.05)*t.s,rz:RT(-10,10),z:3+k*2.4});return anima(L,ms,(f,u,o)=>{const e=ease(u);for(const c of["x","y","rz"])f.p[c]=o[c]+(f.al[c]-o[c])*e;f.p.a=o.a*(1-e);f.p.rx=0;f.p.base=f.al.z;f.p.z=o.z+(f.al.z-o.z)*e+(o.y<-t.s*3?0:26*Math.sin(Math.PI*u))})};
const sobePata=(t,ms=420)=>anima([],0,()=>{}).then(()=>new Promise(ok=>{const v=vez,z=performance.now(),q=a=>{if(!viva(v))return ok(false);const u=Math.min(1,(a-z)/(reduz()?1:ms));levanta(t,ease(u));u<1?requestAnimationFrame(q):ok(true)};requestAnimationFrame(q)}));
/** Bate: n figurinhas viram (0 a 3), nv manda na força. Devolve as que viraram. */
async function bate(t,n,nv,grito){const v=vez,s=t.s,p=t.pata,L=t.f.filter(f=>!f.fora),V=[...L].reverse().slice(0,n),baixo=pose(t,0,0,-14,.96);
  await p.animate([{transform:p.style.transform},{transform:baixo}],{duration:reduz()?1:95,easing:"cubic-bezier(.6,0,.9,.5)"}).finished.catch(()=>{});if(!viva(v))return null;p.style.transform=baixo;t.psom.style.transform="scale(.9)";
  if(grito){t.paf.querySelector("b").textContent=grito;t.paf.animate([{opacity:0,transform:"scale(.3) rotate(-16deg)"},{opacity:1,transform:"scale(1.12) rotate(-5deg)",offset:.14},{opacity:1,transform:"scale(1) rotate(-6deg)",offset:.22},{opacity:1,transform:"scale(1) rotate(-6deg)",offset:.82},{opacity:0,transform:"scale(1.05) rotate(-4deg)"}],{duration:1500,easing:"ease-out"})}
  const F=[.45,.62,.85,1.1][nv];if(!reduz()){const k=F*8;t.tremor.animate([[0,k],[-k*.7,-k*.5],[k*.5,k*.3],[0,0]].map(([x,y])=>({transform:`translate(${x}px,${y}px)`})),{duration:300});const N=10+nv*5;t.po.innerHTML="<i></i>".repeat(N);[...t.po.children].forEach((e,j)=>{const a=j/N*6.283,r=s*RT(1,1.5)*(.7+nv*.16),z=RT(.5,1.3);e.animate([{transform:`translate(${Math.cos(a)*s*.5}px,${Math.sin(a)*s*.5}px) scale(${z*.4})`,opacity:.7},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r}px) scale(${z})`,opacity:0}],{duration:RT(380,640),easing:"cubic-bezier(.1,.7,.4,1)",fill:"forwards"})})}
  const a0=RT(0,6.28);L.forEach((f,j)=>{const vi=V.includes(f),an=a0+j*2.4,r=s*(.35+.8*F*Math.sqrt((j+1)/L.length));f.vai={x:Math.cos(an)*r,y:Math.sin(an)*r,rz:f.p.rz+RT(-50,50)*F,g:vi?180:nv&&Math.random()<.4?360:0,h:(vi?RT(1.5,2.1):RT(.5,1.2))*s*F}});
  const pulo=anima(L,780,(f,u,o)=>{const k=f.vai,e=ease(u),q=f.p;q.x=o.x+(k.x-o.x)*e;q.y=o.y+(k.y-o.y)*e;q.rz=o.rz+(k.rz-o.rz)*e;q.a=k.g*(u<1?u*u*(3-2*u):1);q.rx=24*Math.sin(Math.PI*u)*(f.i%2?1:-1);q.base=2+f.i*1.1;q.z=q.base+o.z*(1-u)+4*k.h*u*(1-u)});
  if(!await dorme(170,v))return null;const de=p.style.transform;levanta(t,0);if(!reduz())p.animate([{transform:de},{transform:p.style.transform}],{duration:380,easing:"cubic-bezier(.3,.7,.3,1)"});await pulo;if(!viva(v))return null;L.forEach(f=>{f.p.a=V.includes(f)?180:0;f.p.rx=0;por(f)});return V}
// as viradas saem voando para (x, y), que é onde fica a pilha de quem virou
const leva=(t,V,x,y)=>{V.forEach(f=>f.fora=true);return anima(V,520,(f,u,o)=>{const e=ease(u);f.p.x=o.x+(x-o.x)*e;f.p.y=o.y+(y-o.y)*e;f.p.rz=o.rz*(1-e);f.p.z=o.z+90*Math.sin(Math.PI*u)}).then(k=>{V.forEach(f=>f.e.style.opacity=f.s.style.opacity=0);return k})};
const zona=(t,meio,larg)=>{const h=larg/2,z=(c,k)=>t.m.querySelector(c).setAttribute("d",arco(meio-h*k,meio+h*k));z(".zs",1);z(".z1",1);z(".z2",.66);z(".z3",.33)};

// ---------- as cinco cenas: ficam se repetindo enquanto a tela está aberta (sem animação, param no resultado) ----------
const nomes=(a,b)=>`<div class="bt-nm ele">${gato(BIA)}<span>${b}</span></div><div class="bt-nm eu">${gato(MEU())}<span>${a}</span></div>`;
async function cenaCapa(p,v){const t=monte(p,{figs:FIG,g:MEU()});await junta(t,700);for(let k=0;viva(v);k++){t.lado=k%2?-1:1;t.pata.innerHTML=pata(k%2?BIA:MEU());levanta(t,0);await sobePata(t,460);if(!await dorme(90,v))return;if(!await bate(t,3,3,"Bafo!"))return;if(reduz()||!await dorme(1500,v))return;await junta(t)}}
async function cenaCasar(p,v){p.insertAdjacentHTML("beforeend",nomes("Você","Bia"));const s=p.s,t=monte(p,{figs:FIG,g:MEU()});t.m.classList.add("bt-so");
  for(;viva(v);){t.f.forEach((f,k)=>{const cima=k>=3,c=k%3;f.p={x:(c-1)*s*1.22,y:cima?-s*4.5:s*4.5,z:4,base:4,rz:RT(-20,20),a:180};por(f)});
    for(let c=0;c<3;c++)for(const k of[c,c+3]){const f=t.f[k],y=(k>=3?-1:1)*s*.74;anima([f],420,(g,u,o)=>{const e=ease(u);g.p.y=o.y+(y-o.y)*e;g.p.rz=o.rz*(1-e)+(k%2?2:-2)*e;g.p.z=4+50*Math.sin(Math.PI*u)});if(!await dorme(k<3?210:330,v))return}
    if(!await dorme(500,v))return;t.m.classList.add("par");if(!await dorme(1500,v)||reduz())return;t.m.classList.remove("par");await junta(t,620);if(!await dorme(1100,v))return}}
// a única que a pessoa joga: segura no botão (ou no chão) e solta no dourado. Até ela tentar, a pata mostra sozinha
async function cenaBater(p,v){const t=T=monte(p,{figs:FIG,g:MEU()});t.m.classList.add("bt-anel");p.insertAdjacentHTML("beforeend",'<p class="bt-dz" role="status"></p>');const dz=p.querySelector(".bt-dz"),LARG=13,VOLTA=1500;t.auto=true;t.fase="abre";
  const arruma=async()=>{t.f.forEach(f=>{f.fora=false;f.e.style.opacity=1});await junta(t,t.ja?420:700);t.ja=true;t.meio=RT(54,80);zona(t,t.meio,LARG);t.m.classList.add("zona");t.fase="pronto"};
  t.solta=async()=>{if(t.fase!=="bate")return;t.fase="cai";t.m.classList.remove("bt-gira");const d=Math.abs(t.pc-t.meio)/(LARG/2),nv=d<=.33?3:d<=.66?2:d<=1?1:0;if(!t.auto)som("bate",nv);const ok=bate(t,nv,nv,["Errou!","Na beirada","Boa!","Na mosca!"][nv]);dz.innerHTML=[t.pc<t.meio?"Cedo demais. <b>Espere o dourado.</b>":"Passou do dourado. <b>Tente de novo.</b>","Pegou na beirada: virou <b>1</b>.","Quase no meio: virou <b>2</b>.","Bem no meio: virou <b>3</b>!"][nv];
    if(!await ok)return;t.c.setAttribute("stroke-dasharray","0 200");t.m.classList.remove("zona");if(!t.auto&&nv)som("virou",nv);if(reduz()&&t.auto){t.fase="fim";return arruma()}if(!await dorme(1000,v))return;await arruma()};
  t.segura=auto=>{if(t.fase!=="pronto")return;if(!auto&&t.auto){t.auto=false;dz.textContent=""}t.fase="bate";t.pc=0;t.m.classList.add("bt-gira");const z=performance.now(),alvo=auto==null?null:t.meio+auto*LARG/2;if(!t.auto)som("levanta");const q=a=>{if(!viva(v)||t.fase!=="bate")return;const u=Math.max(0,(a-z)/VOLTA);t.pc=Math.min(100,u*100);t.c.setAttribute("stroke-dasharray",t.pc+" 200");levanta(t,ease(Math.min(1,u*1.35)));if(alvo!=null&&!t.auto){t.fase="pronto";return}if(alvo!=null&&t.pc>=alvo){t.pc=alvo;return t.solta()}if(u>=1)return t.solta();requestAnimationFrame(q)};requestAnimationFrame(q)};
  t.para=()=>{if(t.fase==="bate"&&!t.auto){t.fase="pronto";t.m.classList.remove("bt-gira");t.c.setAttribute("stroke-dasharray","0 200");levanta(t,0)}};
  await arruma();if(reduz()){t.auto=false;return}const D=[.5,.05,-1.9];for(let k=0;viva(v)&&t.auto;k++){if(!await dorme(900,v)||!t.auto)return;while(viva(v)&&t.auto&&t.fase!=="pronto")await dorme(120,v);if(t.auto)t.segura(D[k%3])}}
async function cenaVez(p,v){p.insertAdjacentHTML("beforeend",nomes("Você","Bia"));const E=p.querySelector(".bt-nm.eu"),O=p.querySelector(".bt-nm.ele");
  for(;viva(v);){p.querySelectorAll(".bo-mesa").forEach(e=>e.remove());const a=monte(p,{figs:FIG,g:MEU()}),b=monte(p,{figs:FIG,g:BIA,lado:-1,longe:true}),x=p.clientWidth/2,y=p.clientHeight/2;await Promise.all([junta(a,650),junta(b,650)]);
    for(const [t,o,n,e,f,g] of[[a,b,2,E,O,"Boa!"],[b,a,1,O,E,"Na beirada"],[a,b,3,E,O,"Na mosca!"],[b,a,2,O,E,"Boa!"]]){if(!viva(v))return;e.classList.add("vez");f.classList.remove("vez");t.m.classList.remove("longe");o.m.classList.add("longe");if(!await dorme(420,v))return;await sobePata(t,420);const V=await bate(t,n,n,g);if(!V||!await dorme(600,v))return;if(reduz())return;await leva(t,V,t.lado>0?x*.72:-x*.72,t.lado>0?y*.72:-y*.72);const N=e.querySelector("em")||e.appendChild(document.createElement("em"));N.textContent=(+N.textContent||0)+n;await junta(t,320,t.f.filter(z=>!z.fora))}
    if(!await dorme(1300,v))return;[E,O].forEach(e=>{const n=e.querySelector("em");n&&n.remove()})}}
async function cenaPlacar(p,v){p.insertAdjacentHTML("beforeend",`<div class="bt-pl"><div class="bt-ld g">${gato(MEU())}<b>Você</b><strong>0</strong></div><div class="bt-gr">${ESTOURO}<b>Você<br>ganhou!</b></div><div class="bt-ld">${gato(BIA)}<b>Bia</b><strong>0</strong></div></div><div class="bt-lv">${FIG.slice(3).map(f=>`<span>${fig(f)}</span>`).join("")}</div>`);
  const [a,b]=p.querySelectorAll("strong"),pl=p.querySelector(".bt-pl"),L=[...p.querySelectorAll(".bt-lv>span")],conta=(e,n)=>new Promise(o=>{let k=reduz()?n:0;const f=()=>{if(!viva(v))return o(false);e.textContent=k;if(k++>=n)return o(true);setTimeout(f,70)};f()});
  for(;viva(v);){pl.classList.remove("fim");L.forEach(e=>e.className="");a.textContent=b.textContent=0;if(!await dorme(350,v))return;if(!await conta(b,9)||!await dorme(250,v)||!await conta(a,16))return;pl.classList.add("fim");for(const e of L){if(!await dorme(260,v))return;e.className="vem"}if(!await dorme(3400,v)||reduz())return}}

// ---------- os textos ----------
const PT=[["Comum",1],["Relevante",2],["Raro",3],["Relíquia",5],["Lendário",8]];
const TELAS=[
 {k:"Jogo novo no álbum",t:"Chegou o bafo!",p:"Lembra de bater figurinha no recreio? Agora dá para fazer isso aqui, valendo as suas repetidas de verdade.",cena:cenaCapa,bt:"Como se joga"},
 {k:"Primeiro",t:"Case as repetidas",p:"Escolha 1, 3 ou 5 repetidas e chame alguém pelo apelido, ou deixe a mesa aberta. Quem topar casa <b>as mesmas raridades</b>.",n:"A primeira cópia nunca sai do seu álbum.",cena:cenaCasar},
 {k:"Depois",t:"Segure e solte no dourado",p:"Enquanto você segura, o giz dá a volta. Soltou no dourado, a figurinha vira. Bem no meio, é na mosca: viram <b>até 3</b>!",n:"Quanto mais rara a figurinha do monte, menor o dourado.",cena:cenaBater,teste:true},
 {k:"Um de cada vez",t:"Você bate, o outro bate",p:"Não precisa estar online junto. Quem chama joga primeiro e as batidas ficam <b>gravadas</b>. Quem encara bate, vê a do outro, bate de novo...",n:"Os pontos só aparecem no fim.",cena:cenaVez},
 {k:"No fim",t:"Virou, levou!",p:"Quem fizer mais pontos leva as figurinhas do outro <b>que virou</b>. O resto volta para o dono.",pts:true,n:"São até 3 bafos por dia. As Míticas ficam de fora.",cena:cenaPlacar,bt:"Jogar bafo"}];

function pinta(){const t=TELAS[i],v=++vez,p=M.querySelector(".bt-palco"),x=M.querySelector(".bt-tx"),ult=i===TELAS.length-1;T=null;p.innerHTML="";p.s=Math.max(44,Math.min(p.clientWidth*.205,p.clientHeight*.235,132));M.style.setProperty("--s",p.s+"px");p.dataset.i=i;
  x.innerHTML=`<span class="bt-k">${t.k}</span><h2 id="btPop-t">${t.t}</h2><p>${t.p}</p>${t.pts?`<div class="bt-pts">${PT.map(([r,n])=>`<span style="--rc:var(--${r})"><b>${n}</b>${r}</span>`).join("")}</div>`:""}${t.n?`<small>${t.n}</small>`:""}${t.teste?'<button type="button" class="bt-teste">Segure para testar</button>':""}`;
  M.querySelectorAll(".bt-pts-n i").forEach((e,k)=>e.classList.toggle("on",k===i));M.querySelector(".bt-pts-n").setAttribute("aria-label",`Tela ${i+1} de ${TELAS.length}`);
  const vo=M.querySelector(".bt-vo"),px=M.querySelector(".bt-px");vo.textContent=i?"Voltar":"Agora não";px.textContent=t.bt||"Próximo";vo.onclick=()=>i?(i--,pinta()):fechar();px.onclick=()=>ult?jogar():(i++,pinta());
  const b=x.querySelector(".bt-teste");if(b){const desce=e=>{if(e.button)return;e.preventDefault();if(T&&T.fase==="bate"&&!T.auto)return T.solta();T&&(T.t0=performance.now(),T.segura())},sobe=()=>{if(T&&T.fase==="bate"&&!T.auto&&performance.now()-T.t0>180)T.solta()};
    for(const e of[b,p]){e.onpointerdown=desce;e.onpointerup=sobe;e.onpointercancel=()=>T&&T.para();e.oncontextmenu=z=>z.preventDefault()}b.onkeydown=e=>{if(e.key!==" "&&e.key!=="Enter")return;e.preventDefault();if(!e.repeat)desce(e)};b.onkeyup=e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();sobe()}}}else p.onpointerdown=p.onpointerup=p.onpointercancel=null;
  t.cena(p,v)}
const fechar=()=>{vez++;nspFechar("btPop")};
function jogar(){fechar();if(window.mesaBafo&&typeof abrirMesa==="function"){if(document.getElementById("mesa").hidden)abrirMesa();return mesaBafo.abrir()}if(!eu())return openLogin("Entre para jogar bafo.");location.href="/album.html?bafo"}

function abrir(){i=0;marcarNovidades(["bafo-como"]);
  M=nspAbrir("btPop","bt",`<div class="bt-palco" aria-hidden="true"></div><div class="bt-la"><div class="bt-tx" aria-live="polite"></div><div class="bt-pe"><button type="button" class="bt-vo"></button><span class="bt-pts-n" role="img">${TELAS.map(()=>"<i></i>").join("")}</span><button type="button" class="bt-px"></button></div></div><button type="button" class="bt-x" data-nsp-x aria-label="Fechar">✕</button>`);
  const cx=M.querySelector(".bt");cx.tabIndex=-1;cx.focus({preventScroll:true}); // abre sozinha: nenhum botão começa com o anel de foco
  pinta();M.onkeyup=e=>{const d=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;if(d&&TELAS[i+d]){i+=d;pinta()}};
  // passar o dedo no desenho também troca de tela (menos na que é para segurar)
  const p=M.querySelector(".bt-palco");let x0=null;p.addEventListener("touchstart",e=>{x0=TELAS[i].teste?null:e.touches[0].clientX},{passive:true});p.addEventListener("touchend",e=>{if(x0==null)return;const d=x0-e.changedTouches[0].clientX,n=i+Math.sign(d);if(Math.abs(d)>50&&TELAS[n]){i=n;pinta()}},{passive:true})}
let larg=0;addEventListener("resize",()=>{if(!M||!M.classList.contains("open"))return;clearTimeout(larg);larg=setTimeout(()=>pinta(),180)});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&T)T.para()});
return{abrir,get i(){return i},get T(){return T}}})();
