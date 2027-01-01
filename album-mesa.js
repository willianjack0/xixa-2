// Álbum expandido imersivo: o fundo (mesa ou chão), o bolinho de pacotes já abertos (arrasta para fora para limpar),
// o bolinho de repetidas, e abrir pacote ali mesmo: as figurinhas novas vão para a bandeja e cada uma é colada
// tocando na vaga dela. O servidor já guardou tudo ao abrir; "colar" é só a vaga ficar vazia até o toque.
(function(){
  const M=$("mesa");if(!M)return;
  const LS="ns_mesa";
  const cfg=(()=>{try{return JSON.parse(localStorage.getItem(LS))||{}}catch(e){return{}}})();
  const salvar=()=>{try{localStorage.setItem(LS,JSON.stringify(cfg))}catch(e){}};
  const reduz=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fino=()=>matchMedia("(hover:hover) and (pointer:fine)").matches;
  const cel=()=>matchMedia("(max-width:760px) and (orientation:portrait)").matches;

  // ---------- fundos ----------
  const FUNDOS=[["mesa","Mesa",[["madeira","Madeira clara"],["escura","Madeira escura"],["formica","Fórmica da escola"]]],
    ["chao","Chão",[["vermelhao","Vermelhão da vó"],["caquinho","Caquinho"],["taco","Taco da sala"],["granilite","Granilite da escola"],["grama","Grama"],["carpete","Carpete"]]]];
  const TODOS=FUNDOS.flatMap(([,,l])=>l.map(x=>x[0]));
  // texturas desenhadas uma vez (SVG que se repete sem emenda); sorteio fixo para ficar igual sempre
  let semente=7;const rnd=()=>{semente=(semente*16807)%2147483647;return semente/2147483647};
  const svgUrl=(w,h,body)=>`url(data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>${body}</svg>`).replace(/'/g,"%27").replace(/\(/g,"%28").replace(/\)/g,"%29")})`;
  const TX={};
  function textura(k){if(TX[k])return TX[k];semente=7;let g="";
    if(k==="caquinho"){const N=7,T=420,c=T/N,P=[];for(let i=0;i<N;i++){P[i]=[];for(let j=0;j<N;j++)P[i][j]=[i*c+(rnd()-.5)*c*.55,j*c+(rnd()-.5)*c*.55]}
      const pt=(i,j)=>{const b=P[(i+N)%N][(j+N)%N];return[b[0]+Math.floor(i/N)*T,b[1]+Math.floor(j/N)*T]};
      const cor=()=>{const r=rnd();return r<.83?["#b8423a","#a93a33","#c24d43","#9e352e","#b44a3f","#ad3f37"][rnd()*6|0]:r<.89?"#d9a441":r<.94?"#3b3b3b":"#efe7da"};
      const q=l=>l.map(p=>p.map(v=>v.toFixed(1)).join(",")).join(" ");
      for(let i=-1;i<=N;i++)for(let j=-1;j<=N;j++){const a=pt(i,j),b=pt(i+1,j),d=pt(i+1,j+1),e=pt(i,j+1);
        for(const t of rnd()<.3?(rnd()<.5?[[a,b,d],[a,d,e]]:[[a,b,e],[b,d,e]]):[[a,b,d,e]])g+=`<polygon points='${q(t)}' fill='${cor()}' stroke='#e6ddcc' stroke-width='6' stroke-linejoin='round'/><polygon points='${q(t)}' fill='#fff' opacity='${(rnd()*.09).toFixed(2)}'/>`}
      return TX[k]=svgUrl(T,T,`<rect width='${T}' height='${T}' fill='#e6ddcc'/>${g}`)}
    if(k==="granilite"){const T=360;for(let i=0;i<900;i++){const x=rnd()*T,y=rnd()*T,r=.6+rnd()*2.4;g+=`<ellipse cx='${x.toFixed(1)}' cy='${y.toFixed(1)}' rx='${r.toFixed(1)}' ry='${(r*(.5+rnd()*.6)).toFixed(1)}' transform='rotate(${rnd()*180|0} ${x.toFixed(1)} ${y.toFixed(1)})' fill='${["#2b2b2b","#f4f1ea","#8c8579","#c9b99a","#5e5a54"][rnd()*5|0]}'/>`}
      return TX[k]=svgUrl(T,T,`<rect width='${T}' height='${T}' fill='#b9b3a8'/>${g}<path d='M0 1H${T}M1 0V${T}' stroke='#8a7a52' stroke-width='3'/>`)}
    if(k==="grama"){const T=300;for(let i=0;i<1500;i++){const x=rnd()*T,y=rnd()*T,h=6+rnd()*12,a=(rnd()-.5)*.8,c=["#3f8a2e","#4f9e36","#2f7424","#5fae42","#376f22","#6bb94b"][rnd()*6|0],w=(1+rnd()*1.4).toFixed(1);
        for(const dx of[0,-T,T])g+=`<path d='M${(x+dx).toFixed(1)} ${y.toFixed(1)}q${(a*h/2).toFixed(1)} ${(-h/2).toFixed(1)} ${(a*h).toFixed(1)} ${(-h).toFixed(1)}' stroke='${c}' stroke-width='${w}' fill='none' stroke-linecap='round'/>`}
      return TX[k]=svgUrl(T,T,`<rect width='${T}' height='${T}' fill='#3b7d2a'/>${g}`)}
    return ""}
  const VINH="radial-gradient(130% 90% at 50% 45%,#0000 50%,#00000070)";
  const fundoCSS=k=>k==="caquinho"?`radial-gradient(130% 90% at 50% 45%,#00000018 40%,#00000088),linear-gradient(#2a0d0a40,#2a0d0a40),${textura(k)} 0 0/420px 420px`
    :k==="granilite"?`${VINH},linear-gradient(#ffffff14,#0000),${textura(k)} 0 0/360px 360px`:k==="grama"?`radial-gradient(130% 90% at 50% 45%,#0000 45%,#00000080),${textura(k)} 0 0/300px 300px`:"";
  const PREV={madeira:"linear-gradient(90deg,#b98552,#a97442 30%,#c08b57 60%,#a56f3d)",escura:"linear-gradient(90deg,#4a2a17,#3c210e 40%,#52301a 70%,#2e1709)",formica:"radial-gradient(#ffffff40 1px,#0000 1.5px) 0 0/7px 7px,#6f9c7d",
    vermelhao:"radial-gradient(60% 50% at 30% 30%,#ffffff30,#0000 70%),linear-gradient(135deg,#b3302a,#9a221d)",taco:"linear-gradient(90deg,#9a5f2e 0 25%,#8a5226 25% 50%,#a5683a 50% 75%,#8f5729 75%) 0 0/80px 20px,#8a5226",carpete:"radial-gradient(#ffffff20 1px,#0000 1.5px) 0 0/4px 4px,#8a2d3c"};
  const prev=k=>PREV[k]||`${textura(k)} 0 0/150px 150px`;
  let aba=null;
  function setFundo(k){if(!TODOS.includes(k))k="madeira";TODOS.forEach(f=>M.classList.remove("f-"+f));M.classList.add("f-"+k);M.style.background=fundoCSS(k);cfg.fundo=k;salvar();pintaPainel()}
  function pintaPainel(){const p=$("mesaFundos");if(!p)return;const k=cfg.fundo||"madeira";if(!aba)aba=FUNDOS.find(([,,l])=>l.some(x=>x[0]===k))[0];
    p.innerHTML=`<div class="mf-abas" role="tablist">${FUNDOS.map(([id,n])=>`<button type="button" role="tab" aria-selected="${id===aba}" class="${id===aba?"on":""}" onclick="mesaAba('${id}')">${n}</button>`).join("")}</div>
     <div class="mf-ops">${FUNDOS.find(f=>f[0]===aba)[2].map(([id,n])=>`<button type="button" class="mf-op${id===k?" on":""}" aria-pressed="${id===k}" data-f="${id}" onclick="mesaFundo('${id}')"><i style="background:${prev(id)}"></i>${n}</button>`).join("")}</div>
     <p>Os pacotes que você abre ficam jogados aqui. Arraste para fora da tela para limpar.</p>`}
  window.mesaAba=a=>{aba=a;pintaPainel()};
  window.mesaFundo=k=>setFundo(k);
  function painel(abrir){const p=$("mesaFundos"),b=$("btFundo"),on=abrir==null?p.hidden:abrir;p.hidden=!on;b.setAttribute("aria-expanded",on);if(on)pintaPainel()}

  // ---------- peças na mesa ----------
  document.querySelector(".mesa-top").insertAdjacentHTML("afterbegin",`<button class="mbt mf-bt" id="btFundo" type="button" aria-label="Fundo da mesa" aria-expanded="false" aria-controls="mesaFundos" onclick="mesaPainel()">${icon("categories")}<b>Fundo</b></button>`);
  M.insertAdjacentHTML("afterbegin",`<div class="mz-pilha" id="mesaPilha" aria-hidden="true"></div>`);
  M.insertAdjacentHTML("beforeend",`<div class="mz-fundos" id="mesaFundos" hidden></div>
   <button class="mz-rep" id="mesaRep" type="button" hidden onclick="mesaRepetidas()"></button>
   <button class="mz-monte" id="mesaMonte" type="button" hidden onclick="mesaAbrirPacote()"></button>
   <div class="mz-band" id="mesaBand" hidden></div>
   <p class="mz-aviso" id="mesaAviso" aria-live="polite" hidden></p>`);
  window.mesaPainel=()=>painel();

  // bolinho de pacotes já abertos: um por pacote aberto (até 20), uns por cima dos outros; o que foi arrastado para fora não volta
  const MAXP=20;
  const uid=()=>ECO&&ECO.usuario&&ECO.usuario.id||0;
  const limpos=()=>(cfg.limpos&&cfg.limpos[uid()])||0;
  const arteBolo=()=>artDe("classico","Pacote Clássico");
  function pintaPilha(novo){const el=$("mesaPilha");if(!el)return;
    const tot=Math.max(0,(ECO.pacotes_abertos||0)-limpos()),n=Math.min(MAXP,tot);semente=11;
    const pos=Array.from({length:MAXP},()=>[(rnd()-.5),(rnd()-.5),(rnd()-.5)*90]);
    const a=arteBolo();
    el.innerHTML=pos.slice(0,n).map(([x,y,r],k)=>`<div class="mz-jog${novo&&k===n-1?" cai":""}" style="--x:${x.toFixed(3)};--y:${y.toFixed(3)};--r:${r.toFixed(1)}deg;--k:${k}">${packArt(a,null,true)}</div>`).join("");
    el.querySelectorAll(".mz-jog").forEach(arrasta)}
  function arrasta(el){let p=null;
    el.addEventListener("pointerdown",e=>{if(e.button)return;e.preventDefault();
      // vai para o topo do bolinho ANTES de capturar o ponteiro (mexer no DOM depois solta a captura)
      if(el.nextElementSibling)el.parentNode.appendChild(el);el.setPointerCapture(e.pointerId);const b=el.getBoundingClientRect();
      p={dx:e.clientX-(b.left+b.width/2),dy:e.clientY-(b.top+b.height/2),x:e.clientX,y:e.clientY,t:performance.now(),vx:0,vy:0};el.classList.add("pega")});
    el.addEventListener("pointermove",e=>{if(!p)return;const t=performance.now(),dt=Math.max(16,t-p.t);p.vx=(e.clientX-p.x)/dt;p.vy=(e.clientY-p.y)/dt;p.x=e.clientX;p.y=e.clientY;p.t=t;
      el.style.left=(e.clientX-p.dx)+"px";el.style.top=(e.clientY-p.dy)+"px";el.style.setProperty("--g",(p.vx*12).toFixed(1)+"deg")});
    const solta=e=>{if(!p)return;el.classList.remove("pega");const W=innerWidth,H=innerHeight,x=e.clientX,y=e.clientY,borda=Math.min(70,W*.12);
      if(Math.hypot(p.vx,p.vy)>1.1||x<borda||x>W-borda||y<borda||y>H-borda){const dx=x-W/2,dy=y-H/2,d=Math.hypot(dx,dy)||1;
        el.classList.add("sai");el.style.transform=`translate(${dx/d*W}px,${dy/d*H}px) rotate(${dx>0?220:-220}deg)`;setTimeout(()=>el.remove(),600);
        cfg.limpos=cfg.limpos||{};cfg.limpos[uid()]=limpos()+1;salvar();SOM.joga(dx>0?1:-1)}
      p=null};
    el.addEventListener("pointerup",solta);el.addEventListener("pointercancel",solta)}

  // bolinho de repetidas (preso com elástico): as cópias extras do álbum; tocar leva para as trocas e para o bafo
  let RECADO=null; // {gato, t}: alguém chamou para o bafo
  function pintaRep(pula){const b=$("mesaRep");if(!b)return;
    const reps=CARDS.filter(c=>owned(c)>1).sort((x,y)=>RARITIES.indexOf(y.r)-RARITIES.indexOf(x.r)),n=reps.reduce((s,c)=>s+owned(c)-1,0);
    b.hidden=!n||ECO.convidado;if(!n)return;
    b.setAttribute("aria-label",`${n} repetida${n>1?"s":""}: escolher uma para trocar ou jogar bafo`);
    b.innerHTML=`<span class="mz-rp-pilha" aria-hidden="true">${reps.slice(0,3).map(c=>figDe(c)).join("")}<i class="mz-elas"></i><span class="mz-n">${n}</span></span>${RECADO?`<span class="mz-chama"><i>${RECADO.gato}</i>${escapeHtml(RECADO.t)}</span>`:'<span class="mz-rp-tx">Trocar ou bafo ›</span>'}`;
    if(pula&&!reduz()){b.classList.remove("pula");void b.offsetWidth;b.classList.add("pula")}}

  // monte de pacotes fechados: o mesmo pacote do botão de pacotes
  function pintaMonte(){const b=$("mesaMonte");if(!b)return;const n=ECO.convidado?0:invCount();b.hidden=!n||!economiaPronta();if(b.hidden)return;
    const p0=ECO.pacotes[0],a=artDe(p0.tipo,p0.nome);
    b.setAttribute("aria-label",`Abrir pacote aqui na mesa (${n} ${n>1?"pacotes":"pacote"})`);
    b.innerHTML=`<span class="mz-mt-pilha" aria-hidden="true">${n>1?packArt(a,p0.colecao_id,true):""}${packArt(a,p0.colecao_id,true)}<span class="mz-n">${n}</span></span><span class="mz-mt-tx">Abrir pacote</span>`}

  // figurinha solta (a mesma do álbum, com a borda e o brilho da raridade)
  function figDe(c){const q=QTD[c.id];QTD[c.id]=Math.max(1,q||0);const d=document.createElement("div");d.innerHTML=slotHTML(c,false);if(q)QTD[c.id]=q;else delete QTD[c.id];const f=d.querySelector(".fig");return f?f.outerHTML:""}

  // ---------- abrir pacote na mesa ----------
  const PEND=new Set();          // novas que ainda não foram coladas (a vaga fica vazia)
  let BAND=[],mao=null,abrindoAqui=false,sessao=0; // sessao: muda ao fechar a mesa (a animação de um pacote aberto antes não volta depois)
  window.mesaPendente=id=>PEND.has(id);
  window.mesaAbrirPacote=async function(){
    if(abrindoAqui||abrindo||packOpen||!invCount())return;
    if(ECO.convidado)return avisoLogin("abrir pacotes");
    const p0=ECO.pacotes[0];abrindoAqui=true;holdWallet(true);
    let r;try{r=await Api.abrir({tipo:p0.tipo,colecao_id:p0.colecao_id||null})}
    catch(e){abrindoAqui=false;walletHold=false;
      if(e.status===0)toast("Sem conexão. Tente de novo.");
      else if(e.status===404||e.status===409){toast(e.erro||"Pacote não encontrado no seu estoque");try{await atualizarCarteira()}catch(_){}renderAll();mesaAbriu()}
      else if(![401,402,429,503].includes(e.status))toast(e.erro||"Não foi possível abrir o pacote");
      renderWallet();return}
    const a=artDe(r.tipo,r.nome),nivel=SOM.nivel(a.guar),s0=sessao,viva=()=>s0===sessao&&!M.hidden;
    const got=(r.cartas||[]).map(x=>({c:byId[x.id],nova:!!x.nova})).filter(g=>g.c);
    if(viva())got.forEach(g=>{if(g.nova)PEND.add(g.c.id)});
    // o pacote vem para o meio da mesa, balança, rasga e as figurinhas pulam para a bandeja
    const st=document.createElement("div");st.className="mz-abre";st.setAttribute("aria-hidden","true");st.innerHTML=packArt(a,r.colecao_id||null);document.body.appendChild(st);
    const t=reduz()?[0,0,0,200,300]:[0,150,650,900,1300];
    SOM.entra(nivel);setTimeout(()=>SOM.balanca(),t[1]);setTimeout(()=>SOM.balanca(),t[2]);
    setTimeout(()=>{st.classList.add("rasga");SOM.rasga(nivel)},t[3]);
    setTimeout(()=>{st.classList.add("some");if(!viva())return;SOM.sobem(got.length);BAND=BAND.concat(got);pintaBand(true)},t[4]);
    setTimeout(()=>st.remove(),t[4]+700);
    // carteira e álbum de verdade (o servidor já guardou tudo); a vaga das novas continua vazia até colar
    await Promise.all([holdWallet(false),carregarAlbum().catch(()=>{})]);abrindoAqui=false;
    got.forEach(g=>{if(!QTD[g.c.id])QTD[g.c.id]=1}); // se o álbum não recarregou, ao menos as que vieram aparecem
    renderAll();if(viva()){abertura();pintaMonte();setTimeout(()=>{if(viva())pintaPilha(true)},t[4])}
    const done=(r.colecoes_completas||[]).map(id=>COLLECTIONS.find(k=>k.id===id)).filter(Boolean);
    if(done.length)setTimeout(()=>toast(`${done.map(c=>c.n).join(", ")} completa!${r.moedas_ganhas?` +${fmt(r.moedas_ganhas)} moedas`:""}`,4200),t[4]+400);
  };

  // bandeja: as figurinhas que saíram do pacote; repetida vai para o bolinho de trocas
  function pintaBand(chega){const b=$("mesaBand");if(!b)return;
    b.hidden=!BAND.length;M.classList.toggle("com-band",!!BAND.length);if(!BAND.length){b.innerHTML="";return}
    const nNovas=BAND.filter(g=>g.nova).length;
    b.innerHTML=`<p class="mz-bd-t">${nNovas?"Toque numa figurinha e depois na vaga dela":"Repetidas: toque para guardar"}</p><div class="mz-bd-l">${BAND.map((g,k)=>`<button type="button" class="mz-nova${g.nova?"":" rep"}${chega&&!reduz()?" chega":""}${mao&&mao.k===k?" usada":""}" style="--d:${k*90}ms" data-k="${k}" onclick="mesaPegar(${k})" aria-label="Figurinha nº ${g.c.num}, ${escapeHtml(g.c.name)}, ${g.c.r}${g.nova?"":" (repetida)"}">${figDe(g.c)}${g.nova?"":'<em class="mz-rp">repetida</em>'}<span>nº ${g.c.num}</span></button>`).join("")}</div>
     ${nNovas>1?`<button type="button" class="mz-todas" onclick="mesaColarTodas()">Colar todas</button>`:""}`}
  const aviso=t=>{const a=$("mesaAviso");if(!a)return;a.hidden=!t;a.textContent=t||""};
  const vagaNoLivro=id=>[...document.querySelectorAll(`#livro .lado .vaga[data-id="${CSS.escape(id)}"]`)][0];
  function marcaAlvo(){document.querySelectorAll("#livro .vaga.alvo").forEach(v=>v.classList.remove("alvo"));if(!mao)return;
    const v=vagaNoLivro(mao.g.c.id);if(v)v.classList.add("alvo");
    const gi=PAGS.findIndex(P=>P.l.includes(mao.g.c)),vis=uma()?[esq]:[esq,esq+1];
    aviso(v?`Toque na vaga nº ${mao.g.c.num} para colar`:`A nº ${mao.g.c.num} fica na página ${gi+1}: vire a página ${gi>Math.max(...vis)?"→":"←"}`)}
  new MutationObserver(()=>{if(mao&&!mao.voando)marcaAlvo()}).observe($("livro"),{childList:true,subtree:true});
  // bandeja rolou (celular): a figurinha erguida acompanha o lugar dela
  $("mesaBand").addEventListener("scroll",()=>{if(mao&&!mao.segue&&!mao.voando){const btn=document.querySelector(`#mesaBand .mz-nova[data-k="${mao.k}"]`);if(btn){const b=btn.getBoundingClientRect();mao.el.style.left=(b.left+b.width/2)+"px";mao.el.style.top=(b.top+b.height/2)+"px"}}},true);
  function moveMao(e){if(mao&&!mao.voando&&mao.segue){mao.el.style.left=e.clientX+"px";mao.el.style.top=e.clientY+"px"}}
  addEventListener("pointermove",moveMao,{passive:true});
  window.mesaPegar=function(k){const g=BAND[k];if(!g||(mao&&mao.voando))return;
    if(mao){const igual=mao.k===k;soltar();if(igual)return}
    const btn=document.querySelector(`#mesaBand .mz-nova[data-k="${k}"]`),b=btn.getBoundingClientRect();
    if(!g.nova){ // repetida: voa direto para o bolinho de trocas
      SOM.repetida();setTimeout(()=>SOM.elastico(),380);aviso(`A nº ${g.c.num} é repetida: foi para o bolinho de trocas`);
      BAND.splice(k,1);pintaBand();setTimeout(()=>{if(!mao)aviso("")},2600);
      if(reduz())return pintaRep(true);
      const fl=document.createElement("div");fl.className="mz-mao voa";fl.setAttribute("aria-hidden","true");fl.innerHTML=figDe(g.c);fl.style.left=(b.left+b.width/2)+"px";fl.style.top=(b.top+b.height/2)+"px";document.body.appendChild(fl);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{const rp=$("mesaRep"),r=(rp&&!rp.hidden?rp.querySelector(".mz-rp-pilha"):$("btFechar")).getBoundingClientRect();
        fl.style.left=(r.left+r.width/2)+"px";fl.style.top=(r.top+r.height/2)+"px";fl.style.transform="translate(-50%,-50%) rotate(8deg) scale(.7)";fl.style.opacity=".4"}));
      setTimeout(()=>{fl.remove();pintaRep(true)},480);return}
    SOM.pega();const el=document.createElement("div");el.className="mz-mao";el.setAttribute("aria-hidden","true");el.innerHTML=figDe(g.c);document.body.appendChild(el);
    const segue=fino();
    // mouse: a figurinha segue o ponteiro; toque: ela fica erguida (brilhando) no lugar dela na bandeja até tocar na vaga
    el.style.left=(b.left+b.width/2)+"px";el.style.top=(b.top+b.height/2)+"px";if(!segue)el.classList.add("erguida");
    mao={g,k,el,segue};btn.classList.add("usada");marcaAlvo();
    const v=vagaNoLivro(g.c.id);if(v&&!segue)v.focus({preventScroll:true})};
  function soltar(){if(!mao||mao.voando)return false;mao.el.remove();const btn=document.querySelector(`#mesaBand .mz-nova[data-k="${mao.k}"]`);if(btn)btn.classList.remove("usada");mao=null;marcaAlvo();aviso("");return true}
  window.mesaSoltar=soltar;
  // tocar numa vaga com a figurinha na mão: a certa cola (voa e gruda com brilho); a errada balança
  window.mesaTocouVaga=function(id){if(!mao)return false;if(mao.voando)return true;
    const v=vagaNoLivro(id);if(!v)return true;
    if(id!==mao.g.c.id){v.classList.remove("erro");void v.offsetWidth;v.classList.add("erro");SOM.erro();return true}
    colar(v);return true};
  function colar(v){const m=mao,r=v.getBoundingClientRect(),ri=RARITIES.indexOf(m.g.c.r);m.voando=true;
    const fim=()=>{PEND.delete(m.g.c.id);abertura();m.el.remove();const i=BAND.indexOf(m.g);if(i>=0)BAND.splice(i,1);mao=null;pintaBand();aviso("");SOM.cola(ri);
      const nv=vagaNoLivro(m.g.c.id),f=nv&&nv.querySelector(".fig");if(f&&!reduz())f.classList.add("colou");festa(r,ri);if(nv)nv.focus({preventScroll:true})};
    if(reduz())return fim();
    m.el.classList.add("voa");m.el.style.left=(r.left+r.width/2)+"px";m.el.style.top=(r.top+r.height/2)+"px";m.el.style.transform=`translate(-50%,-50%) rotate(0) scale(${(r.width/m.el.firstElementChild.getBoundingClientRect().width||1).toFixed(3)})`;
    setTimeout(fim,460)}
  window.mesaColarTodas=function(){if(mao)soltar();const novas=BAND.filter(g=>g.nova);if(!novas.length)return;
    const ri=Math.max(...novas.map(g=>RARITIES.indexOf(g.c.r)));novas.forEach(g=>PEND.delete(g.c.id));BAND=BAND.filter(g=>!g.nova);abertura();pintaBand();SOM.cola(ri);
    if(!reduz())novas.forEach(g=>{const v=vagaNoLivro(g.c.id),f=v&&v.querySelector(".fig");if(f){f.classList.add("colou");festa(v.getBoundingClientRect(),RARITIES.indexOf(g.c.r))}})};
  // brilho de colar: mais estrelas (e uma onda de luz) quanto mais rara
  const CORES=[["#fff","#e9edf2"],["#fff","#7be39a"],["#fff","#8fc0ff"],["#fff","#c9a2ff","#ff9ee8"],["#fff3b0","#ffd23f","#fff"],["#ff4a4a","#ffb347","#ffe66b","#ff6bd5","#9b7bff","#4fd6ff","#fff"]];
  function festa(r,ri){if(reduz())return;const cx=r.left+r.width/2,cy=r.top+r.height/2;
    if(ri>=3){const o=document.createElement("i");o.className="mz-onda r"+ri;o.style.cssText=`left:${cx}px;top:${cy}px;--rc:var(--${RARITIES[ri]})`;document.body.appendChild(o);setTimeout(()=>o.remove(),1100)}
    const C=CORES[ri]||CORES[0];for(let i=0;i<[6,10,10,16,24,36][ri];i++){const s=document.createElement("i");s.className="mz-br"+(ri>=4&&i%3===0?" est":"");const a=Math.random()*6.28,d=(40+Math.random()*80)*(ri>=4?1.5:1);
      s.style.cssText=`left:${cx}px;top:${cy}px;--x:${(Math.cos(a)*d).toFixed(1)}px;--y:${(Math.sin(a)*d).toFixed(1)}px;background:${C[i%C.length]}`;document.body.appendChild(s);setTimeout(()=>s.remove(),900)}}

  // ---------- painel em cima da mesa: detalhe da figurinha, repetidas e troca (nada sai do álbum expandido) ----------
  // Fecha tocando fora, no ✕ ou com Esc; o foco fica preso no painel e volta para a vaga tocada.
  M.insertAdjacentHTML("beforeend",`<div class="mz-det" id="mesaDet" hidden><div class="mz-det-fundo" onclick="mesaDetFechar()"></div>
   <section class="mz-det-cx" role="dialog" aria-modal="true" aria-labelledby="mzDetT"><button type="button" class="mz-det-x" onclick="mesaDetFechar()" aria-label="Fechar e voltar ao álbum">✕</button><div class="mz-det-c" id="mesaDetC"></div></section></div>`);
  const T=window.Trocas,D=$("mesaDet"),DC=$("mesaDetC");
  let VIS=null,volta=null; // VIS: {v:"det",id} | {v:"rep"} | {v:"troca",id,...}
  const esc=s=>escapeHtml(String(s==null?"":s));
  const aberto=()=>!D.hidden;
  function abrir(v,foco){if(!aberto()){volta=document.activeElement;D.hidden=false;M.classList.add("com-det");if(mao)soltar();painel(false)}
    VIS=v;pinta();const f=foco&&DC.querySelector(foco)||D.querySelector(".mz-det-x");f&&f.focus({preventScroll:true});DC.scrollTop=0}
  window.mesaDetFechar=function(semFoco){if(!aberto())return;D.hidden=true;M.classList.remove("com-det");VIS=null;DC.innerHTML="";
    if(!semFoco&&volta&&volta.isConnected)volta.focus({preventScroll:true});else if(!semFoco)$("btFechar").focus();volta=null};
  window.mesaDetalhe=function(id){if(!byId[id])return;sel=id;SOM.pega&&SOM.pega();abrir({v:"det",id})};
  window.mesaRepetidas=function(){if(ECO.convidado)return avisoLogin("trocar figurinhas");abrir({v:"rep"})};
  window.mesaTroca=function(id,de){if(ECO.convidado)return avisoLogin("trocar figurinhas");
    abrir({v:"troca",id,de:de||"det",quero:"",para:"mural",apelido:"",erro:"",feito:null,enviando:false,mural:null},".mz-tr-volta");carregaMural()};
  // o álbum foi redesenhado (favorita, carteira…): o painel acompanha
  window.mesaDetRepinta=function(){if(aberto()&&VIS&&VIS.v==="det")pinta()};
  // teclado com o painel aberto: Esc fecha (ou volta um passo), Tab não sai do painel, setas não viram a página
  window.mesaDetTecla=function(e){if(!aberto())return false;
    if(e.key==="Escape"){e.preventDefault();if(VIS.v==="troca"&&!VIS.feito)voltar();else mesaDetFechar();return true}
    if(e.key==="Tab"){const f=[...D.querySelectorAll("button:not([disabled]),a[href],input:not([disabled]),select,textarea")].filter(b=>b.offsetParent);if(f.length){const i=f.indexOf(document.activeElement);
      if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}return true}
    return ["ArrowLeft","ArrowRight"].includes(e.key)&&!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement&&document.activeElement.tagName)};
  function voltar(){if(VIS.de==="rep")abrir({v:"rep"});else abrir({v:"det",id:VIS.id})}
  window.mesaVoltar=voltar;

  function pinta(){if(!VIS)return;
    D.querySelector(".mz-det-cx").className="mz-det-cx v-"+VIS.v;
    if(VIS.v==="det"){DC.innerHTML=`<div class="det mz-det-in">${detHTML(byId[VIS.id],{mesa:true})}</div>`;return}
    if(VIS.v==="rep")return pintaRep2();
    if(VIS.v==="bafo")return mesaBafo.painel(DC);
    pintaTroca()}

  // as repetidas servem para duas coisas: a troca combinada ou o bafo (album-bafo.js)
  const abas=v=>`<h2 class="mz-tr-t" id="mzDetT">Suas repetidas</h2>${window.mesaBafo?`<div class="bo-abas" role="tablist" aria-label="O que fazer com as repetidas">${[["rep","convert","Trocar"],["bafo","","Bafo"]].map(([k,ic,t])=>`<button type="button" role="tab" data-aba="${k}" aria-selected="${k===v}">${ic?icon(ic):BATE}<span>${t}</span></button>`).join("")}</div>`:""}`;
  const BATE='<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.2" y="10.2" width="9.600" height="11.600" rx="1.600" transform="rotate(-12 8 16)"/><path d="M13.500 20.600l6.300-1.700a1.600 1.600 0 0 0 1.100-2l-1.900-6.900a1.600 1.600 0 0 0-2-1.100l-3.300.9M12 2.500v3M6.200 4.200l1.400 2.300M17.800 4.200l-1.400 2.300"/></svg>';
  const ligaAbas=()=>DC.querySelectorAll("[data-aba]").forEach(b=>b.onclick=()=>{if(b.dataset.aba!==VIS.v)b.dataset.aba==="bafo"?mesaBafo.abrir():abrir({v:"rep"});const n=DC.querySelector(`[data-aba="${b.dataset.aba}"]`);if(n)n.focus({preventScroll:true})});
  // lista das repetidas: escolher qual trocar
  function pintaRep2(){
    const trava=c=>c.r==="Mítico"||disponivel(c)<1?1:0; // as que dá para trocar vêm primeiro
    const reps=CARDS.filter(c=>owned(c)>1).sort((x,y)=>trava(x)-trava(y)||RARITIES.indexOf(y.r)-RARITIES.indexOf(x.r)||x.ci-y.ci||x.i-y.i);
    DC.innerHTML=abas("rep")+`<p class="mz-tr-sub">Toque numa para trocar por outra da mesma raridade que você ainda não tem.</p>
     ${reps.length?`<div class="tr-grade mz-rep-grade">${reps.map(c=>{const d=disponivel(c),m=c.r==="Mítico"?"Mítico não troca":d<1?"Em oferta ou bafo":"";
       return `<button type="button" class="tr-opt mz-rep-op${m?" off":""}" ${m?"aria-disabled=\"true\"":""} onclick="${m?"":`mesaTroca('${c.id}','rep')`}" aria-label="${esc(c.name)}, ${esc(c.r)}, ${owned(c)} cópias${m?": "+m:""}">${T.mini(c.id,{dim:!!m,qt:"×"+owned(c)})}${m?`<small>${esc(m)}</small>`:`<small>${d} pra trocar</small>`}</button>`}).join("")}</div>`
     :`<p class="mz-tr-vazio">Você não tem figurinha repetida agora. Abra pacotes: as repetidas caem aqui.</p>`}`;ligaAbas()}

  // ofertas do mural: quem já oferece o que me falta em troca da minha repetida (aceitar na hora)
  async function carregaMural(){const v=VIS;try{const r=await Api.trocas("mural",{silencioso:true});if(VIS!==v)return;v.mural=((r&&r.itens)||[]).filter(o=>(o.status||"aberta")==="aberta")}catch(e){if(VIS===v)v.mural=[]}if(VIS===v)pintaTroca()}
  const casaNoMural=(dar,quero)=>(VIS.mural||[]).find(o=>T.info(o.oferecida).id===quero&&(o.qualquer?(o.servem||[]).includes(dar):T.info(o.pedida).id===dar)&&o.pode_aceitar!==false);
  const noMural=id=>(VIS.mural||[]).some(o=>T.info(o.oferecida).id===id);

  function pintaTroca(){const v=VIS,dar=byId[v.id];if(!dar)return mesaDetFechar();
    if(v.feito){DC.innerHTML=`<h2 class="mz-tr-t" id="mzDetT">${v.feito.aceita?"Troca feita!":"Oferta publicada!"}</h2>
      <div class="tr-conf tr-novo mz-tr-fim">${T.mini(v.feito.aceita?v.quero:v.id)}</div>
      <p class="mz-tr-sub">${v.feito.aceita?`<b>${esc(byId[v.quero].name)}</b> já está no seu álbum. Procure a vaga nº ${esc(byId[v.quero].num)}.${v.feito.moedas?` +${v.feito.moedas} moedas`:""}`
        :`Sua <b>${esc(dar.name)}</b> fica reservada por 48 h ${v.para==="pessoa"?`para <b>${esc(v.apelido)}</b>`:"no mural"}. Se ninguém aceitar, ela volta sozinha.`}</p>
      <div class="mz-tr-rod"><button type="button" class="tr-bt" onclick="mesaRepetidas()">Trocar outra</button><button type="button" class="tr-bt pri" onclick="mesaDetFechar()">Voltar ao álbum</button></div>`;
      const b=DC.querySelector(".tr-bt.pri");b&&b.focus();return}
    const cand=CARDS.filter(x=>x.r===dar.r&&x.id!==dar.id&&!owned(x)).map(x=>({c:x,ja:!!casaNoMural(dar.id,x.id),mural:noMural(x.id)}))
      .sort((a,b)=>(b.ja-a.ja)||(b.mural-a.mural)||a.c.ci-b.c.ci||a.c.i-b.c.i);
    const todas=v.quero==="*",q=todas?{id:"*"}:v.quero&&byId[v.quero],ja=q&&casaNoMural(dar.id,q.id),okPara=v.para==="mural"||APELIDO_OK.test(v.apelido);
    const motivo=dar.r==="Mítico"?T.textoMotivo(null,"raridade_bloqueada"):disponivel(dar)<1?(owned(dar)<2?T.textoMotivo(null,"carta_unica"):T.textoMotivo(null,"carta_reservada")):"";
    DC.innerHTML=`<div class="mz-tr-cab"><button type="button" class="tr-bt mz-tr-volta" onclick="mesaVoltar()">‹ Voltar</button><h2 class="mz-tr-t" id="mzDetT">Trocar ${esc(dar.name)}</h2></div>
     <div class="mz-tr-par"><div><span class="rot">Você dá</span>${T.mini(dar.id,{qt:"×"+owned(dar)})}</div><span class="seta" aria-hidden="true">⇄</span>
       <div><span class="rot">Você quer</span>${todas?T.miniQualquer(dar.r):q?T.mini(q.id):`<span class="tc mt-vago" aria-hidden="true"><b>?</b><small>Escolha</small></span>`}</div></div>
     ${motivo?`<p class="mz-tr-vazio">${esc(motivo)}</p>`:`
     <fieldset class="mz-tr-esc"><legend>Escolha a figurinha ${esc(dar.r)} que você quer <small>${cand.length} que faltam pra você${v.mural===null?" · procurando ofertas no mural…":""}</small></legend>
      ${cand.length?`<div class="tr-grade mz-tr-grade" role="radiogroup" aria-label="Figurinha que você quer"><label class="tr-opt${todas?" on":""}"><input type="radio" name="mzq" value="*"${todas?" checked":""}${v.enviando?" disabled":""}>${T.miniQualquer(dar.r)}<small class="mz-ja">Mais fácil de trocar</small></label>${cand.map(k=>`<label class="tr-opt${k.c.id===v.quero?" on":""}"><input type="radio" name="mzq" value="${esc(k.c.id)}"${k.c.id===v.quero?" checked":""}${v.enviando?" disabled":""}>${T.mini(k.c.id)}${k.ja?`<small class="mz-ja">★ Já oferecem</small>`:k.mural?`<small>No mural</small>`:""}</label>`).join("")}</div>`
        :`<p class="mz-tr-vazio">Você já tem todas as ${esc(dar.r)}. Não há o que pedir em troca.</p>`}</fieldset>
     ${ja?`<div class="mt-agora mz-tr-agora"><span><b>${esc(ja.proponente||"Alguém")}</b> já oferece essa troca no mural.</span><button type="button" class="tr-bt pri" onclick="mesaAceitar('${esc(ja.id)}')"${v.enviando?" disabled":""}>Aceitar agora</button></div>`:""}
     ${q&&!ja?`<fieldset class="mt-para mz-tr-para"><legend>Para quem</legend><div class="mt-seg" role="radiogroup" aria-label="Para quem">
        <label class="${v.para==="mural"?"on":""}"><input type="radio" name="mzpara" value="mural"${v.para==="mural"?" checked":""}><b>Mural</b><small>qualquer pessoa aceita</small></label>
        <label class="${v.para==="pessoa"?"on":""}"><input type="radio" name="mzpara" value="pessoa"${v.para==="pessoa"?" checked":""}><b>Uma pessoa</b><small>só ela vê</small></label></div>
        ${v.para==="pessoa"?`<label class="sr-only" for="mzAp">Apelido de quem vai receber</label><input type="text" id="mzAp" maxlength="20" autocomplete="off" placeholder="Apelido da pessoa" value="${esc(v.apelido)}">`:""}</fieldset>`:""}
     <p class="tr-erro" role="alert">${esc(v.erro)}</p>
     ${q&&!ja?`<div class="mz-tr-rod"><p class="mz-tr-nota">A sua carta fica reservada por 48 h. Criar oferta não conta como troca do dia.</p><button type="button" class="tr-bt pri" id="mzPub"${okPara&&!v.enviando?"":" disabled"} onclick="mesaPublicar()">${v.enviando?"Publicando…":"Publicar oferta"}</button></div>`:""}`}`;
    DC.querySelectorAll("input[name=mzq]").forEach(r=>r.onchange=()=>{v.quero=r.value;v.erro="";pintaTroca();const n=DC.querySelector(`input[name=mzq][value="${CSS.escape(r.value)}"]`);n&&n.focus({preventScroll:true})});
    DC.querySelectorAll("input[name=mzpara]").forEach(r=>r.onchange=()=>{v.para=r.value;pintaTroca();const a=$("mzAp");if(a)a.focus()});
    const ap=$("mzAp");if(ap)ap.oninput=()=>{v.apelido=ap.value.trim();const b=$("mzPub");if(b)b.disabled=!APELIDO_OK.test(v.apelido)||v.enviando};
  }
  async function depoisDaTroca(){try{await Promise.all([carregarAlbum(),holdWallet(false)])}catch(e){}renderAll();if(!M.hidden){abertura();pintaRep()}}
  window.mesaPublicar=async function(){const v=VIS;if(!v||v.v!=="troca"||!v.quero||v.enviando)return;v.enviando=true;v.erro="";pintaTroca();
    try{await Api.trocaCriar({carta_oferecida:v.id,...(v.quero==="*"?{qualquer:true}:{carta_pedida:v.quero}),destinatario:v.para==="pessoa"?v.apelido:null},{silencioso:true});v.feito={aceita:false};SOM.cola&&SOM.cola(RARITIES.indexOf(byId[v.id].r))}
    catch(e){if(e&&e.status===401)return;v.erro=T.textoMotivo(e)}
    v.enviando=false;if(VIS===v)pintaTroca();if(v.feito)depoisDaTroca()};
  window.mesaAceitar=async function(oid){const v=VIS;if(!v||v.enviando)return;v.enviando=true;v.erro="";pintaTroca();
    try{const r=await Api.trocaAceitar(oid,{silencioso:true},((v.mural||[]).find(o=>String(o.id)===String(oid))||{}).qualquer?v.id:null);v.feito={aceita:true,moedas:r&&typeof r.moedas_ganhas==="number"?r.moedas_ganhas:0};const ri=RARITIES.indexOf(byId[v.quero].r);SOM.cola&&SOM.cola(ri)}
    catch(e){if(e&&e.status===401)return;v.erro=T.textoMotivo(e);if(e&&T.OFERTA_SUMIU[e.codigo])carregaMural()}
    v.enviando=false;if(VIS===v)pintaTroca();if(v.feito)depoisDaTroca()};

  // ---------- ganchos do álbum ----------
  window.mesaAbriu=function(){setFundo(cfg.fundo||"madeira");painel(false);pintaPilha();pintaRep();pintaMonte();pintaBand();if(window.mesaBafo&&!ECO.convidado)mesaBafo.atualiza()};
  // a carteira chegou com a mesa já aberta (o Bafo abre antes dela): a pilha de pacotes acompanha
  window.mesaCarteira=function(){if(!M.hidden)pintaPilha()};
  // peças que o bafo usa (album-bafo.js). "ganhou": as figurinhas do bafo caem na bandeja, e as novas esperam para ser coladas, como as do pacote
  window.MesaPeca={fig:figDe,abrir,abas,ligaAbas,fechar:mesaDetFechar,visivel:v=>aberto()&&VIS&&VIS.v===v,aviso(r){RECADO=r;if(!M.hidden)pintaRep()},
    recarrega:()=>carregarAlbum().then(()=>{renderAll();if(!M.hidden)pintaRep()},()=>{}),
    // novas: ids que ainda não estavam no álbum (o inventário pode já ter vindo com elas)
    async ganhou(L,novas){const got=L.filter(Boolean).map(c=>({c,nova:novas?novas.has(c.id):!owned(c)}));got.forEach(g=>{if(g.nova)PEND.add(g.c.id)});await carregarAlbum().catch(()=>{});atualizarCarteira().then(renderWallet,()=>{});got.forEach(g=>{if(!QTD[g.c.id])QTD[g.c.id]=1});renderAll();if(M.hidden)return PEND.clear();abertura();pintaRep();SOM.sobem&&SOM.sobem(got.length);BAND=BAND.concat(got);pintaBand(true)}};
  window.mesaFechou=function(){if(window.mesaBafo)mesaBafo.fechou();sessao++;soltar();painel(false);mesaDetFechar(true);document.querySelectorAll(".mz-mao,.mz-abre,.mz-onda,.mz-br").forEach(e=>e.remove());
    // o que ficou na bandeja já está no álbum (o servidor guardou ao abrir): fecha colando tudo
    PEND.clear();BAND=[];pintaBand();aviso("")};
  addEventListener("resize",()=>{if(M.hidden)return;pintaPilha();
    if(mao&&!mao.segue&&!mao.voando){const btn=document.querySelector(`#mesaBand .mz-nova[data-k="${mao.k}"]`);if(btn){const b=btn.getBoundingClientRect();mao.el.style.left=(b.left+b.width/2)+"px";mao.el.style.top=(b.top+b.height/2)+"px"}}});
  // fechar o painel de fundo clicando fora
  M.addEventListener("click",e=>{const p=$("mesaFundos");if(p&&!p.hidden&&e.target.isConnected&&!e.target.closest("#mesaFundos,#btFundo"))painel(false)});
  // a carteira mudou (comprou pacote, etc.): o monte acompanha
  const _ow=window.onWalletRendered;window.onWalletRendered=function(){if(_ow)_ow.apply(this,arguments);if(!M.hidden){pintaMonte();pintaRep()}};

  // botão "i" do Expandir: passa o mouse (ou foca) e a explicação aparece; no celular, toca para abrir e fechar
  window.expInfo=function(){const b=$("btExpI"),on=b.getAttribute("aria-expanded")!=="true";b.setAttribute("aria-expanded",on);b.parentNode.classList.toggle("on",on);if(on)encaixarDica()};
  // a dica abre alinhada à direita do botão; no celular isso a jogava para fora da página (texto cortado).
  // Mede e empurra para dentro da folha do álbum e da tela, mantendo a setinha apontando para o "i".
  function encaixarDica(){const t=$("expInfo");if(!t)return;t.style.setProperty("--dx","0px");
    const r=t.getBoundingClientRect(),cx=t.closest(".pg")||document.body,c=cx.getBoundingClientRect(),m=10;
    const esq=Math.max(m,c.left+m),dir=Math.min(innerWidth-m,c.right-m);let dx=0;
    if(r.left<esq)dx=esq-r.left;else if(r.right>dir)dx=dir-r.right;
    t.style.setProperty("--dx",Math.round(dx)+"px")}
  addEventListener("resize",()=>{const b=$("btExpI");if(b&&b.getAttribute("aria-expanded")==="true")encaixarDica()});
  document.addEventListener("click",e=>{const b=$("btExpI");if(b&&b.getAttribute("aria-expanded")==="true"&&!e.target.closest(".exp-g")){b.setAttribute("aria-expanded","false");b.parentNode.classList.remove("on")}});
  document.addEventListener("keydown",e=>{const b=$("btExpI");if(e.key==="Escape"&&b&&b.getAttribute("aria-expanded")==="true"){b.setAttribute("aria-expanded","false");b.parentNode.classList.remove("on")}});
})();
