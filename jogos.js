// Jogos da página inicial, um por slide: Juízo Final, Que ano foi isso?, Zapeando e Copa dos Memes.
// Carregado pelo index.html só quando a parte dos jogos está chegando na tela. Usa ALL, byId, player.js e common.js.
(function(){
"use strict";
const sec=document.getElementById("jogos");if(!sec||sec.firstChild)return;
const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
  PW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 4v8M7 7a7 7 0 1 0 10 0"/></svg>',
  MU='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM17 9l4 6M21 9l-4 6"/></svg>',
  // cenário do Juízo Final: raios e nuvens do topo do site no céu; caverna e o fogo do rodapé no inferno
  NUVEM=(c)=>`<svg class="jg-nv ${c}" viewBox="0 0 200 90"><path fill="url(#jgNv)" d="M38 84a26 26 0 0 1-4-52 34 34 0 0 1 60-16 30 30 0 0 1 48 14 27 27 0 0 1 22 54z"/></svg>`,
  CENARIO=`<div class="jg-cena" aria-hidden="true"><svg width="0" height="0" style="position:absolute"><defs><linearGradient id="jgNv" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#d8eefb"/></linearGradient></defs></svg><i class="jg-azul-ceu"></i><i class="jg-raios"></i>${NUVEM("n1")}${NUVEM("n2")}${NUVEM("n3")}<div class="jg-nuvens">${window.NuvensCeu?NuvensCeu():""}</div><i class="jg-caverna"></i><i class="jg-chamas"></i></div>`,
  FOGO='<svg class="jg-fogo" viewBox="0 0 24 28" aria-hidden="true"><path d="M12 1c2 5 8 8 8 16a8 8 0 0 1-16 0c0-4 2-6 4-9 0 3 1 4 2 5 2-3 3-7 2-12z" fill="#ff9d2e"/><path d="M12 13c1 3 4 4 4 8a4 4 0 0 1-8 0c0-3 3-4 4-8z" fill="#ffe27a"/></svg>',
  VIDA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z" fill="currentColor"/></svg>';
const E=escapeHtml,reduz=()=>matchMedia("(prefers-reduced-motion:reduce)").matches,logado=()=>!!(typeof SESSAO!=="undefined"&&SESSAO&&SESSAO.usuario);
const hojeBR=()=>new Date(Date.now()-108e5).toISOString().slice(0,10); // o dia vira à meia-noite de Brasília
const memo={ler(k,p){try{const v=JSON.parse(localStorage.getItem(k));return v==null?p:v}catch(e){return p}},por(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const temVideo=a=>!!(a&&(a.yt||a.fb||a.rede||a.mp4)),capa=a=>a.img?miniImg(a.img):a.yt?`https://i.ytimg.com/vi/${a.yt}/hqdefault.jpg`:"";
const meme=x=>byId(x.id)||{id:x.id,t:x.titulo||"Meme"};
// foto inteira por cima dela mesma borrada (nada cortado); "cheia" só nas miniaturas
const foto=(a,cheia)=>{const u=E(capa(a));return u?`<div class="jg-img${cheia?"":" solta"}">${cheia?"":`<img src="${u}" alt="" aria-hidden="true" loading="lazy" decoding="async" width="320" height="180">`}<img src="${u}" alt="" loading="lazy" decoding="async" width="320" height="180">`:`<div class="jg-img">`};
const falta=quando=>{const m=Math.max(1,Math.round((new Date(quando)-Date.now())/6e4));return m<60?`${m} min`:m<2880?`${Math.round(m/60)} h`:`${Math.round(m/1440)} dias`};
async function pegar(u){const r=await fetch(u,{credentials:"same-origin"});if(!r.ok)throw Object.assign(new Error("http"),{status:r.status});return r.json()}
const erroMsg=e=>toast(e&&e.erro||"Não deu certo agora. Tente de novo.");
const semRede=(el,f)=>{el.innerHTML=`<div class="jg-carga"><p>Não deu para carregar este jogo agora.</p><button type="button" class="jg-azul">Tentar de novo</button></div>`;el.querySelector("button").onclick=f};

// ---------- um vídeo por vez, no player de cada época ----------
let tocando=null;
function pararVideo(){if(!tocando)return;const t=tocando;tocando=null;try{t.api.stop()}catch(e){}t.el.remove();t.fim&&t.fim()}
function tocarEm(caixa,a,fim){pararVideo();TV.pausar();const el=document.createElement("div");el.className="jg-video";el.innerHTML=playerHTML(a,true);caixa.append(el);
  const api=initPlayer(el.firstElementChild,a,[],null,{});tocando={api,el,fim};const pl=el.querySelector(".vp-big");pl&&pl.click()}

// ---------- Juízo Final ----------
const Juizo={el:null,d:null,
  async abrir(){try{this.d=await pegar("/api/jogos/juizo");this.pintar()}catch(e){semRede(this.el,()=>this.abrir())}},
  pintar(foco){pararVideo();const d=this.d,L=d.memes.filter(x=>byId(x.id)),i=L.findIndex(x=>x.voto==null),x=L[i],a=x&&meme(x),u=d.ultimo;
    // o cenário fica (senão as chamas recomeçariam a cada voto); só o jogo é refeito
    if(!this.el.querySelector(".jg-cena"))this.el.innerHTML=CENARIO+`<div class="jg-jz"></div>`;
    this.el.lastElementChild.innerHTML=`<div class="jg-cab"><h2>Juízo Final</h2><p>Esse meme merece ser salvo? Você decide.</p>${d.fecha_em?`<small>10 memes por semana · veredicto em ${falta(d.fecha_em)}</small>`:""}</div>
    ${u?`<div class="jg-ontem">No último Juízo você acertou ${u.acertos} de ${u.votos} ${u.votos===1?"veredicto":"veredictos"}${u.xp?`<span class="jg-xp">+${u.xp} XP</span>`:""}</div>`:""}
    <div class="jg-arena"><div class="jg-lado"><span class="jg-halo"></span><button type="button" class="jg-bt jg-ceu" data-v="1"${x?"":" disabled hidden"}>SALVO</button></div>
    ${x?`<div class="jg-carta" aria-live="polite">${foto(a)}${temVideo(a)?`<button type="button" class="jg-play" aria-label="Assistir: ${E(a.t)}"><span>${PLAY}</span></button>`:""}</div><b>${E(a.t)}</b><small>${E(String(x.ano||a.y||""))} · meme ${i+1} de ${L.length} da semana</small></div>`
      :`<div class="jg-fimj" tabindex="-1"><b>${L.length?"Você já julgou os memes da semana!":"Nenhum meme para julgar agora"}</b><p>O veredicto sai em ${falta(d.fecha_em)}, e aí chegam outros 10 memes. Quem for salvo ganha a etiqueta de sobrevivente.${logado()?` Cada voto igual ao da maioria vale ${d.xp_por_acerto} XP.`:""}</p>${logado()?"":`<p>Com uma conta, cada voto igual ao da maioria vale ${d.xp_por_acerto} XP.</p><button type="button" class="jg-azul" data-login>Entrar</button>`}</div>`}
    <div class="jg-lado">${FOGO}<button type="button" class="jg-bt jg-inf" data-v="0"${x?"":" disabled hidden"}>NÃO SALVO</button></div></div>
    ${d.julgados.length?`<div class="jg-ult"><strong>Últimos julgados</strong><div>${d.julgados.map(j=>{const m=meme(j);return `<button type="button" class="jg-u" data-abre="${E(j.id)}">${foto(m,1)}</div><span><b>${E(m.t)}</b><span class="jg-bar" title="Salvo ${j.pct_salvo}% · Não salvo ${100-j.pct_salvo}%">${j.pct_salvo?`<i style="width:${j.pct_salvo}%">${j.pct_salvo>=20?j.pct_salvo+"%":""}</i>`:""}<u>${j.pct_salvo<=80?100-j.pct_salvo+"%":""}</u></span></span></button>`}).join("")}</div></div>`:""}`;
    const c=this.el.querySelector(".jg-carta"),pl=c&&c.querySelector(".jg-play");
    if(pl)pl.onclick=()=>{c.classList.add("tocando");tocarEm(c.querySelector(".jg-img"),a,()=>c.classList.remove("tocando"))};
    this.el.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>x&&this.votar(x,b.dataset.v==="1"));
    this.el.querySelectorAll("[data-abre]").forEach(b=>b.onclick=()=>byId(b.dataset.abre)&&openM(b.dataset.abre));
    const l=this.el.querySelector("[data-login]");if(l)l.onclick=()=>openLogin("Entre para ganhar XP no Juízo Final.");
    if(foco!=null){const f=this.el.querySelector(x?`[data-v="${foco}"]`:".jg-fimj");f&&f.focus({preventScroll:true})}},
  async votar(x,salvo){const bs=[...this.el.querySelectorAll("[data-v]")];if(bs[0].disabled)return;pararVideo();
    bs.forEach(b=>{b.disabled=true;b.classList.add((b.dataset.v==="1")===salvo?"sim":"nao")});
    try{const r=await postComSessao("/api/jogos/juizo/voto",{meme_id:x.id,salvo});x.voto=r.voto;
      this.el.querySelector(".jg-carta").classList.add(salvo?"sobe":"desce");setTimeout(()=>this.pintar(salvo?1:0),reduz()?0:380)}
    catch(e){if(e.status===409)return this.abrir();bs.forEach(b=>{b.disabled=false;b.classList.remove("sim","nao")});erroMsg(e)}},
  sair(){pararVideo()}};

// ---------- Que ano foi isso? ----------
const PONTOS=[150,100,80,50];
const Ano={el:null,vidas:3,pontos:0,acertos:0,vistos:new Set(),a:null,chute:0,fase:"joga",
  abrir(){this.ate=new Date().getFullYear();const L=this.lista();this.de=Math.min(2000,...L.map(a=>+a.y));if(!L.length)return semRede(this.el,()=>this.abrir());this.novo()},
  // nada com o ano (ou a edição do BBB) no título, senão entrega a resposta
  lista(){return ALL.filter(a=>!a.cuidado&&capa(a)&&+a.y>1900&&+a.y<=new Date().getFullYear()&&!/\b(19|20)\d\d\b|\bBBB\s?\d/i.test(a.t))},
  novo(){this.vidas=3;this.pontos=0;this.acertos=0;this.proximo()},
  proximo(){let L=this.lista().filter(a=>!this.vistos.has(a.id));if(!L.length){this.vistos.clear();L=this.lista()}
    this.a=L[Math.floor(Math.random()*L.length)];this.vistos.add(this.a.id);this.chute=Math.round((this.de+this.ate)/2);this.fase="joga";this.pintar()},
  px(y){return ((4+(y-this.de)/(this.ate-this.de)*92)).toFixed(2)+"%"},
  flip(y){return [...String(y)].map(c=>`<i>${c}</i>`).join("")},
  pintar(foco){const a=this.a,r=this.fase==="resposta",e=Math.abs(this.chute-a.y),g=PONTOS[e]||0;let tr="",nu="";
    for(let y=this.de;y<=this.ate;y++){const x=this.px(y),c=y%5===0;tr+=`<line x1="${x}" x2="${x}" y1="9%" y2="${c?"32%":"22%"}" stroke="#4a2c0d" stroke-width="${c?3:1.500}"/>`;if(y%5===0)nu+=`<u style="left:${x}">${innerWidth<760&&y%10?"":y}</u>`}
    const txt=!r?"":e===0?`Na mosca! +${g} pontos`:g?`${e===1?"Quase! Errou por 1 ano":`Passou raspando: errou por ${e} anos`}! +${g} pontos`:`Errou feio: ${e} anos de diferença. Perdeu uma vida`;
    this.el.className="jg-s jg-ano";
    this.el.innerHTML=`<div class="jg-pol">${foto(a)}</div><b>${E(a.t)}</b>${r?`<div class="jg-carimbo">${a.y}</div>`:""}</div>
    <div class="jg-dir"><h2>Que ano foi isso?</h2><div class="jg-placar"><span class="jg-vidas" role="img" aria-label="${this.vidas} ${this.vidas===1?"vida":"vidas"}">${[0,1,2].map(i=>VIDA.replace("<svg",`<svg class="${i<this.vidas?"":"foi"}"`)).join("")}</span><span>${this.pontos.toLocaleString("pt-BR")} pontos</span></div>
    <p>${r?`Você chutou ${this.chute}`:"Gire até o ano em que esse meme bombou"}</p><div class="jg-flip" aria-hidden="true">${this.flip(r?a.y:this.chute)}</div>
    <div class="jg-regua" role="slider" tabindex="0" aria-label="Ano" aria-valuemin="${this.de}" aria-valuemax="${this.ate}" aria-valuenow="${this.chute}"${r?' aria-disabled="true"':""}><svg aria-hidden="true">${tr}</svg>${nu}<span class="jg-ag" style="left:${this.px(this.chute)}"></span>${r&&e?`<span class="jg-ag certo" style="left:${this.px(a.y)}"></span>`:""}</div>
    ${r?`<p class="jg-res" role="status">${txt}</p>`:""}<button type="button" class="jg-ouro">${!r?"É esse!":this.vidas?"Próximo meme":"Ver resultado"}</button></div>`;
    const b=this.el.querySelector(".jg-ouro"),rg=this.el.querySelector(".jg-regua");
    b.onclick=()=>{if(!r)this.responder();else if(this.vidas){this.proximo();this.el.querySelector(".jg-regua").focus({preventScroll:true})}else this.acabar()};if(foco)b.focus({preventScroll:true});
    if(r)return;
    const por=y=>{y=Math.max(this.de,Math.min(this.ate,y));if(y===this.chute)return;this.chute=y;rg.setAttribute("aria-valuenow",y);rg.querySelector(".jg-ag").style.left=this.px(y);this.el.querySelector(".jg-flip").innerHTML=this.flip(y)};
    const mover=ev=>{const c=rg.getBoundingClientRect();por(Math.round(this.de+((ev.clientX-c.left)/c.width-.04)/.92*(this.ate-this.de)))};
    rg.onpointerdown=ev=>{try{rg.setPointerCapture(ev.pointerId)}catch(x){}mover(ev);rg.onpointermove=mover};rg.onpointerup=rg.onpointercancel=()=>{rg.onpointermove=null};
    rg.onkeydown=ev=>{const p={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:5,PageDown:-5}[ev.key];if(p){ev.preventDefault();por(this.chute+p)}else if(ev.key==="Home"||ev.key==="End"){ev.preventDefault();por(ev.key==="Home"?this.de:this.ate)}else if(ev.key==="Enter"){ev.preventDefault();this.responder()}}},
  responder(){const g=PONTOS[Math.abs(this.chute-this.a.y)]||0;if(g){this.pontos+=g;this.acertos++}else this.vidas--;this.fase="resposta";this.pintar(true)},
  // quem não tem conta: o placar fica só neste navegador
  guardarAqui(p){const hoje=hojeBR(),d=memo.ler("ns_ano_jogo",{recorde:0,dias:[]}),antes=d.recorde||0,x=d.dias.find(k=>k.dia===hoje);if(x)x.pontos=Math.max(x.pontos,p);else d.dias.unshift({dia:hoje,pontos:p});d.dias=d.dias.slice(0,7);d.recorde=Math.max(antes,p);memo.por("ns_ano_jogo",d);return{...d,hoje,recorde_anterior:antes,novo_recorde:p>antes}},
  async acabar(){let r=null;const p=this.pontos;this.el.querySelector(".jg-ouro").disabled=true;
    if(logado())try{r=await postComSessao("/api/jogos/ano",{pontos:p,acertos:this.acertos})}catch(e){erroMsg(e)}
    const conta=!!r;r=r||this.guardarAqui(p);const ontem=new Date(Date.parse(r.hoje+"T12:00:00Z")-864e5).toISOString().slice(0,10),MES=["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
    const nome=d=>d===r.hoje?"Hoje":d===ontem?"Ontem":`${+d.slice(8)} de ${MES[d.slice(5,7)-1]}`,n=v=>v.toLocaleString("pt-BR"),rec=r.dias.find(d=>d.pontos===r.recorde);
    this.el.className="jg-s jg-ano fim";
    this.el.innerHTML=`<div class="jg-dir"><h2 tabindex="-1">Fim da partida!</h2><div class="jg-total">${n(p)}</div>${r.novo_recorde?`<span class="jg-rec">Novo recorde!${r.recorde_anterior?` Antes era ${n(r.recorde_anterior)}`:""}</span>`:`<span class="jg-rec">Seu recorde: ${n(r.recorde)}</span>`}<p>${this.acertos?`Você chegou perto do ano de ${this.acertos} ${this.acertos===1?"meme":"memes"}.`:"Dessa vez não deu. A próxima é sua!"}</p><button type="button" class="jg-ouro">Jogar de novo</button></div>
    <div class="jg-dias"><h3>Seus pontos por dia</h3><ul>${r.dias.map(d=>`<li class="${d===rec&&d.pontos?"rec":""}"><span>${nome(d.dia)}${d===rec&&d.pontos?"<small>recorde</small>":""}</span><b>${n(d.pontos)}</b></li>`).join("")}</ul>${conta?"":"<p>Seu recorde está guardado só neste aparelho. Entre na sua conta para guardar os próximos nela.</p>"}</div>`;
    this.el.querySelector(".jg-ouro").onclick=()=>this.novo();this.el.querySelector("h2").focus({preventScroll:true})},
  sair(){}};

// ---------- Zapeando ----------
const CURTO={"LGBTQIAPN+":"LGBT+"};
const TV={el:null,ligada:false,pausada:false,vol:60,mudo:false,cat:"Todos",vistos:new Set(),n:0,ifr:null,erros:0,
  videos(c){return ALL.filter(a=>a.yt&&!a.cuidado&&(c==="Todos"||temCat(a,c)))},
  abrir(){const v=memo.ler("ns_tv_vol",60);this.vol=v>=0&&v<=100?v:60;
    const cats=[...new Set(ALL.flatMap(catsDo))].filter(c=>ehCategoria(c)&&this.videos(c).length>2).sort((a,b)=>this.videos(b).length-this.videos(a).length).slice(0,7);
    this.el.innerHTML=`<h2 class="jg-tit">Zapeando</h2><div class="jg-cx"><svg class="jg-ant" viewBox="0 0 210 70" fill="none" stroke="#d9d9d9" stroke-width="4" stroke-linecap="round" aria-hidden="true"><path d="M96 66 30 6M114 66 180 6"/><circle cx="30" cy="6" r="4" fill="#fff"/><circle cx="180" cy="6" r="4" fill="#fff"/><path d="M80 68h50" stroke="#2b1a10" stroke-width="14"/></svg>
    <div class="jg-mold"><div class="jg-tela"><div class="jg-chuva"></div><div class="jg-vidro"></div><span class="jg-osd nm" aria-live="polite"></span><span class="jg-osd ch"></span><span class="jg-osd vol some"></span><button type="button" class="jg-liga"><i>${PW}</i>Ligar a TV</button></div></div>
    <div class="jg-pnl"><div>CANAL<button type="button" class="jg-kn" data-kn="canal" aria-label="Mudar de canal"></button></div><div>VOLUME<button type="button" class="jg-kn" data-kn="vol" role="slider" aria-label="Volume da TV" aria-valuemin="0" aria-valuemax="100"></button></div><div class="jg-gr" aria-hidden="true"></div><span class="jg-mk" aria-hidden="true">NãoSalvo</span></div></div>
    <div class="jg-rc" role="group" aria-label="Controle remoto"><div class="jg-tpo"><button type="button" class="jg-pw" data-r="liga" aria-label="Ligar a TV">${PW}</button><span class="jg-led"></span></div>
    <div class="jg-cs">${[...cats,"Todos"].map(c=>`<button type="button" data-c="${E(c)}" aria-pressed="false">${E(CURTO[c]||c)}</button>`).join("")}</div>
    <div class="jg-rk"><div class="jg-par"><button type="button" data-r="v+" aria-label="Aumentar o volume">+</button><small>VOL</small><button type="button" data-r="v-" aria-label="Diminuir o volume">−</button></div><button type="button" class="jg-mu" data-r="mudo" aria-label="Tirar o som" aria-pressed="false">${MU}</button><div class="jg-par"><button type="button" data-r="c+" aria-label="Próximo canal">▲</button><small>CANAL</small><button type="button" data-r="c-" aria-label="Canal anterior">▼</button></div></div><div class="jg-marca" aria-hidden="true">ZAPEANDO</div></div>`;
    const $=s=>this.el.querySelector(s);this.$=$;$(".jg-liga").onclick=()=>this.liga();
    this.el.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{this.cat=b.dataset.c;if(this.ligada)this.canal(1);else this.liga()});
    this.el.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{const k=b.dataset.r;if(k==="liga")return this.ligada?this.desliga():this.liga();if(!this.ligada)return;
      if(k==="v+"||k==="v-")this.volume(this.vol+(k==="v+"?10:-10));else if(k==="mudo"){this.mudo=!this.mudo;this.som()}else this.canal(k==="c+"?1:-1)});
    // botões da TV: metade direita avança, esquerda volta; também giram arrastando e pelas setas do teclado
    this.el.querySelectorAll("[data-kn]").forEach(b=>{const vol=b.dataset.kn==="vol",dar=s=>{if(!this.ligada)return;vol?this.volume(this.vol+s*10):this.canal(s)};let y0=0,x0=0,andou=0;
      b.onpointerdown=e=>{x0=e.clientX;y0=e.clientY;andou=0;try{b.setPointerCapture(e.pointerId)}catch(x){}b.onpointermove=m=>{const p=Math.trunc(((m.clientX-x0)+(y0-m.clientY))/(vol?14:40));if(p!==andou){const s=p>andou?1:-1;andou=p;dar(s)}}};
      b.onpointerup=b.onpointercancel=()=>{b.onpointermove=null};
      b.onclick=e=>{if(andou){andou=0;return}const c=b.getBoundingClientRect();dar(e.detail&&e.clientX<c.left+c.width/2?-1:1)};
      b.onkeydown=e=>{const s={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[e.key];if(s){e.preventDefault();dar(s)}}});
    addEventListener("message",e=>this.ouvir(e));this.pinta()},
  envia(func,args=[]){try{this.ifr&&this.ifr.contentWindow.postMessage(JSON.stringify({event:"command",func,args}),"*")}catch(e){}},
  liga(){if(this.ligada)return;pararVideo();this.ligada=true;this.pausada=false;this.erros=0;this.pinta();this.canal(1);const b=this.$(".jg-pw");b.focus({preventScroll:true})},
  desliga(){this.ligada=false;this.ouviu=false;clearTimeout(this.tm);clearInterval(this.oi);if(this.ifr){this.ifr.remove();this.ifr=null}this.$(".jg-som")?.remove();this.$(".jg-chuva").classList.remove("on");this.pinta()},
  // canal +: um vídeo novo da categoria (sem repetir até acabar); canal −: volta para o anterior
  hist:[],pos:-1,
  canal(s){const L=this.videos(this.cat);if(!L.length)return;let a;
    if(s<0&&this.pos>0)a=byId(this.hist[--this.pos]);
    else if(s>0&&this.pos<this.hist.length-1&&L.some(x=>x.id===this.hist[this.pos+1]))a=byId(this.hist[++this.pos]);
    else{let N=L.filter(x=>!this.vistos.has(x.id));if(!N.length){L.forEach(x=>this.vistos.delete(x.id));N=L}a=N[Math.floor(Math.random()*N.length)];this.hist=this.hist.slice(0,this.pos+1).concat(a.id);this.pos=this.hist.length-1}
    if(!a)return;this.vistos.add(a.id);this.a=a;this.n=(this.n+(s<0?98:0))%99+1;if(s<0)this.n=Math.max(1,this.n);this.giro=(this.giro||0)+s*30;this.pausada=false;
    this.$(".jg-chuva").classList.add("on");this.passar(a);this.pinta()},
  passar(a){clearTimeout(this.tm);this.toca=false;
    if(this.ifr&&this.ouviu){this.envia("loadVideoById",[{videoId:a.yt,startSeconds:a.ini||0}]);this.som(true)}
    else{if(this.ifr)this.ifr.remove();clearInterval(this.oi);const f=this.ifr=document.createElement("iframe"),o=/^https?:/.test(location.origin)?"&origin="+encodeURIComponent(location.origin):"";this.ouviu=false;
      f.src=`https://www.youtube-nocookie.com/embed/${a.yt}?enablejsapi=1&autoplay=1${a.ini?"&start="+a.ini:""}&controls=0&disablekb=1&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&fs=0&cc_load_policy=0&hl=pt-BR${o}`;
      f.allow="autoplay; encrypted-media";f.title="TV: vídeos de memes";f.tabIndex=-1;f.referrerPolicy="strict-origin-when-cross-origin";this.$(".jg-tela").prepend(f);
      f.onload=()=>{let n=0;clearInterval(this.oi);this.oi=setInterval(()=>{if(this.ouviu||++n>30)return clearInterval(this.oi);try{f.contentWindow.postMessage(JSON.stringify({event:"listening",id:"tv",channel:"widget"}),"*")}catch(e){}},250)}}
    // o navegador segurou o som: começa mudo e oferece ligar o som com um toque
    this.tm=setTimeout(()=>{if(!this.ligada||this.toca||this.pausada)return;if(!this.ouviu)return this.falhou();this.envia("mute");this.envia("playVideo");this.pedirSom()},4500)},
  pedirSom(){if(this.$(".jg-som"))return;const b=document.createElement("button");b.type="button";b.className="jg-som";b.textContent="Ligar o som";b.onclick=()=>{b.remove();this.mudo=false;this.som();this.envia("playVideo")};this.$(".jg-tela").append(b)},
  falhou(){if(++this.erros>5){this.desliga();toast("A TV está sem sinal agora. Tente de novo daqui a pouco.");return}this.canal(1)},
  ouvir(e){if(!this.ifr||e.source!==this.ifr.contentWindow)return;let d;try{d=typeof e.data==="string"?JSON.parse(e.data):e.data}catch(x){return}if(!d||!d.event)return;
    if(!this.ouviu){this.ouviu=true;clearInterval(this.oi);this.envia("addEventListener",["onStateChange"]);this.envia("addEventListener",["onError"]);this.som(true)}
    if(d.event==="onError"){avisarBloqueio(this.a,d.info);return this.falhou()}
    const st=d.info&&typeof d.info.playerState==="number"?d.info.playerState:d.event==="onStateChange"?d.info:undefined;if(st===this.st&&st!==1)return;this.st=st===undefined?this.st:st;
    if(st===1){this.toca=true;this.erros=0;this.$(".jg-chuva").classList.remove("on");if(this.pausada||!visivel(2))this.pausar()}
    else if(st===0&&this.toca){this.toca=false;this.canal(1)}},
  volume(v){this.vol=Math.max(0,Math.min(100,v));this.mudo=false;memo.por("ns_tv_vol",this.vol);this.som()},
  som(quieto){this.envia("setVolume",[this.vol]);this.envia(this.mudo||!this.vol?"mute":"unMute");if(!quieto){this.$(".jg-som")?.remove();const o=this.$(".jg-osd.vol");o.classList.remove("some");clearTimeout(this.to);this.to=setTimeout(()=>o.classList.add("some"),2200)}this.pinta()},
  pinta(){const $=this.$,on=this.ligada,n=Math.round(this.vol/10);this.el.classList.toggle("on",on);$(".jg-liga").hidden=on;$(".jg-liga").style.display=on?"none":"";
    $(".jg-osd.nm").innerHTML=on&&this.a?`${E(this.a.t)}<br>${E(String(this.a.y||""))}`:"";$(".jg-osd.ch").textContent=on?"CH "+String(this.n).padStart(2,"0"):"";$(".jg-osd.vol").textContent=this.mudo?"MUDO":"VOL "+"|".repeat(n)+"·".repeat(10-n);
    this.el.querySelectorAll("[data-c]").forEach(b=>{const s=on&&b.dataset.c===this.cat;b.classList.toggle("on",s);b.setAttribute("aria-pressed",s)});
    const m=$(".jg-mu");m.setAttribute("aria-pressed",this.mudo);$(".jg-pw").setAttribute("aria-label",on?"Desligar a TV":"Ligar a TV");
    $('[data-kn="canal"]').style.setProperty("--g",(this.giro||0)+"deg");const k=$('[data-kn="vol"]');k.style.setProperty("--g",(this.vol*2.6-130)+"deg");k.setAttribute("aria-valuenow",this.vol)},
  pausar(){if(!this.ligada)return;this.pausada=true;this.envia("pauseVideo")},
  entrar(){if(this.ligada&&this.pausada){this.pausada=false;this.envia("playVideo")}},
  sair(){this.pausar()}};

// ---------- Copa dos Memes ----------
const Copa={el:null,d:null,sel:null,
  async abrir(){try{this.d=await pegar("/api/jogos/copa");this.sel=null;this.pintar()}catch(e){semRede(this.el,()=>this.abrir())}},
  linha(j,l){const x=j[l],m=meme(x),v=j.vencedor===x.id,p=j.vencedor?(l==="a"?j.pct_a:100-j.pct_a)+"%":j.meu===x.id?"seu voto":"";return `<span class="jg-t${j.vencedor?v?" v":" p":""}">${foto(m,1)}</div><span>${E(m.t)}</span><em>${p}</em></span>`},
  q(j,i){const c=`${this.linha(j,"a")}${this.linha(j,"b")}${j.acertou?`<span class="jg-voce">Você acertou +${j.fase===3?this.d.xp.campeao:this.d.xp.fase} XP</span>`:""}`;
    return j.vencedor?`<div class="jg-q">${c}</div>`:`<button type="button" class="jg-q${i===this.sel?" sel":""}" data-j="${i}" aria-label="Abrir o jogo ${j.ordem}">${c}</button>`},
  pintar(){pararVideo();const d=this.d;
    if(!d.copa){this.el.innerHTML=`<div class="jg-carga"><h2>Copa dos Memes</h2><p>A próxima copa começa em breve.</p></div>`;return}
    const J=d.jogos,ab=J.map((j,i)=>i).filter(i=>!J[i].vencedor);if(this.sel==null||!ab.includes(this.sel))this.sel=ab.find(i=>!J[i].meu)??ab[0];
    // lados da chave: nas quartas, os quatro jogos; depois, os resultados da fase anterior e, na semifinal, os dois jogos abertos
    const lado=d.fase===1?J.map((j,i)=>i):d.fase===2?J.map((j,i)=>i).filter(i=>J[i].fase===1):J.map((j,i)=>i).filter(i=>J[i].fase===2),meio=Math.ceil(lado.length/2);
    const j=J[this.sel],nome=d.fase===3?"Quem leva a taça?":d.fase===2?"Quem passa pra final?":"Quem passa pra semifinal?",pos=ab.indexOf(this.sel)+1,xp=d.fase===3?d.xp.campeao:d.xp.fase;
    const ganho=J.filter(x=>x.acertou&&x.fase===d.fase-1).length*d.xp.fase;
    const lt=l=>{const x=j[l],m=meme(x),meu=j.meu===x.id;return `<div class="jg-m">${foto(m)}${temVideo(m)?`<button type="button" class="jg-play" data-p="${l}" aria-label="Assistir: ${E(m.t)}"><span>${PLAY}</span></button>`:""}</div><b>${E(m.t)}</b>${this.bt(j,l,meu?"Seu voto":j.meu?"—":"Votar")}</div>`};
    this.el.innerHTML=`<header><div><h2>Copa dos Memes</h2><p>Oito memes, duas semanas. Seu voto decide quem levanta a taça.</p></div><div class="jg-chips">${ganho?`<span class="jg-xp">Você acertou +${ganho} XP</span>`:""}${d.campeao?`<span>Último campeão: ${E(d.campeao.titulo)}</span>`:""}<span>${{quartas:"Quartas de final",semifinal:"Semifinal",final:"Final"}[d.fase_nome]} · acaba em ${falta(d.fecha_em)}</span></div></header>
    <div class="jg-chave"><div class="jg-col">${lado.slice(0,meio).map(i=>this.q(J[i],i)).join("")}</div>
    <div class="jg-jogo"><b>${nome}${ab.length>1?` <span>(${pos} de ${ab.length})</span>`:""}</b><div class="jg-palco"><div class="jg-vs">${lt("a")}<span>X</span>${lt("b")}</div></div>
    <p class="jg-aviso">${j.meu?`Voto dado! Se ele ${d.fase===3?"for campeão":"passar"}, você ganha ${xp} XP. O resultado sai quando a fase acabar.`:`Acertar quem ${d.fase===3?"é o campeão":"passa"} vale ${xp} XP.${logado()?"":" Precisa entrar para votar."}`}</p>${d.fase===2?`<div class="jg-dois">${ab.map((i,k)=>`<button type="button" class="jg-votar${i===this.sel?"":" nao"}" data-j="${i}">${k+1}ª semifinal${J[i].meu?" ✓":""}</button>`).join("")}</div>`:""}</div>
    <div class="jg-col">${lado.slice(meio).map(i=>this.q(J[i],i)).join("")}</div></div>`;
    this.el.querySelectorAll("[data-j]").forEach(b=>b.onclick=()=>{this.sel=+b.dataset.j;this.pintar()});
    this.el.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>this.ver(j,b.dataset.p));this.ligar(j)},
  bt(j,l,txt){const meu=j.meu===j[l].id;return `<button type="button" class="jg-votar${meu?" meu":j.meu?" nao":""}" data-voto="${l}"${j.meu?" disabled":""}>${txt}</button>`},
  ligar(j){this.el.querySelectorAll("[data-voto]").forEach(b=>b.onclick=()=>this.votar(j,b.dataset.voto))},
  // vídeo grande no lugar do par, com o voto embaixo
  ver(j,l){const palco=this.el.querySelector(".jg-palco"),c=t=>t.length>26?t.slice(0,24).trim()+"…":t;palco.innerHTML=`<div class="jg-gde"><button type="button" class="jg-x" aria-label="Fechar o vídeo">✕</button></div><div class="jg-dois">${["a","b"].map(k=>this.bt(j,k,`Votar em ${E(c(meme(j[k]).t))}`)).join("")}</div>`;
    this.ligar(j);const x=palco.querySelector(".jg-x");x.onclick=()=>this.pintar();x.focus({preventScroll:true});tocarEm(palco.querySelector(".jg-gde"),meme(j[l]))},
  async votar(j,l){if(!logado())return openLogin("Entre para votar na Copa dos Memes.");this.el.querySelectorAll("[data-voto]").forEach(b=>b.disabled=true);
    try{const r=await postComSessao("/api/jogos/copa/voto",{fase:j.fase,ordem:j.ordem,meme_id:j[l].id});j.meu=r.meu;toast("Voto dado!");const prox=this.d.jogos.findIndex(x=>!x.vencedor&&!x.meu);if(prox>=0)this.sel=prox;this.pintar()}
    catch(e){if(e.status===409)return this.abrir();if(e.status===401)openLogin("Entre para votar na Copa dos Memes.");else erroMsg(e);this.pintar()}},
  sair(){if(tocando)this.pintar()}};

// ---------- menu dos jogos ----------
const S=[["juizo","Juízo Final",Juizo,"jg-juizo"],["ano","Que ano foi isso?",Ano,"jg-ano"],["zap","Zapeando",TV,"jg-tv"],["copa","Copa dos Memes",Copa,"jg-copa"]];
sec.innerHTML=`<div class="jg-abas" role="tablist" aria-label="Escolha o jogo">${S.map((s,i)=>`<button type="button" role="tab" id="jgt-${s[0]}" aria-controls="jgs-${s[0]}" data-i="${i}">${s[1]}</button>`).join("")}</div>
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
sec.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>ir(+b.dataset.i));
sec.querySelector(".jg-abas").addEventListener("keydown",e=>{const s={ArrowRight:1,ArrowLeft:-1}[e.key];if(s){e.preventDefault();ir(at+s);sec.querySelectorAll("[role=tab]")[at].focus()}});
// saiu da tela, trocou de aba ou abriu um meme: tudo que toca para
const calar=()=>{if(at>=0)S[at][2].sair()},voltar=()=>{if(at>=0&&visivel(at)&&abertos.has(at))mostrar()};
new IntersectionObserver(x=>{const v=x[x.length-1].isIntersecting;if(v===naTela)return;naTela=v;v?voltar():calar()},{rootMargin:"-90px 0px -90px 0px"}).observe(tr);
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
