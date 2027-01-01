// =====================================================================
//  Player "da época": o vídeo abre com a cara do player do ano do meme
//  (inspirado no visual de cada era — sem logos de terceiros)
// =====================================================================
const ERAS=[
 {id:0,to:2004,name:"Player de mídia",note:"Antes do YouTube: o viral chegava por e-mail, Kazaa ou CD gravado."},
 {id:1,to:2007,name:"Player 2005–2007",note:"Barra cinza, estrelinhas de avaliação e 240p raiz."},
 {id:2,to:2009,name:"Player 2008–2009",note:"Barra preta brilhante, botão HQ e vídeos relacionados no fim."},
 {id:3,to:2012,name:"Player 2010–2012",note:"Barra de curtidas verde e vermelha e botão de inscrição amarelo."},
 {id:4,to:2016,name:"Player 2013–2016",note:"Visual flat, controles por cima do vídeo e engrenagem de qualidade."},
 {id:5,to:9999,name:"Player atual",note:"Modo escuro, cantos arredondados e barra de progresso vermelha."}
];
// ícones desenhados (SVG): o caractere ▶ vira emoji colorido no celular, então nada de texto nos botões
const VPI={
 play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
 pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg>',
 replay:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V2L7.5 6 12 10V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z" fill="currentColor"/></svg>',
 vol:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15 9a4 4 0 0 1 0 6M17.5 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
 volLow:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15 9a4 4 0 0 1 0 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
 mute:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9.5l5 5m0-5l-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
 gear:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zm8.4 4.6l1.6 1.2-1.6 2.8-1.9-.6a7.6 7.6 0 0 1-1.7 1l-.4 2h-3.2l-.4-2a7.6 7.6 0 0 1-1.7-1l-1.9.6-1.6-2.8 1.6-1.2a7 7 0 0 1 0-2.2L3.6 9.7l1.6-2.8 1.9.6a7.6 7.6 0 0 1 1.7-1l.4-2h3.2l.4 2a7.6 7.6 0 0 1 1.7 1l1.9-.6 1.6 2.8-1.6 1.2a7 7 0 0 1 0 2.2z" fill="currentColor" fill-rule="evenodd"/></svg>',
 fs:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
};
const eraOf=y=>ERAS.find(e=>(parseInt(y)||2020)<=e.to);
const mmss=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0");
const VP_GRADS=["#1d3a8a,#0b0f2a","#5b1d8a,#14061f","#8a3a1d,#2a0f06","#1d8a6e,#06241d","#8a1d4a,#240614","#1d6e8a,#06202a","#7a8a1d,#1f2406"];
const vpGrad=s=>"linear-gradient(135deg,"+VP_GRADS[[...s].reduce((a,c)=>a+c.charCodeAt(0),0)%VP_GRADS.length]+")";

// ícone desenhado no texto dos players de época (o player também roda isolado nos testes, sem o common.js)
const pic=k=>typeof icon==="function"?icon(k,"fi"):"";
function playerHTML(m,bare){
  const e=eraOf(m.y),slug=m.id||"video",views=fmt(m.views||1000),likes=Math.round((m.saves||100)*4.2),dis=Math.round(likes*.06);
  const q=["","240p","HQ","360p","720p","1080p"][e.id]||"";
  const yearsAgo=Math.max(1,new Date().getFullYear()-(parseInt(m.y)||2020));
  // avatar do canal nos players antigos: o gatinho do site (antes era emoji)
  const AV4=typeof catSVG==="function"?catSVG({fur:1,pat:1,eye:0,acc:0,clo:1,bg:0}):"";
  let under="";
  if(e.id===0) under=`<div class="u0">Arquivo: ${slug}.wmv · 3,2 MB · recebido por e-mail (FW: FW: FW: olha isso kkkk)</div>`;
  if(e.id===1) under=`<div class="u1"><h4>${escapeHtml(m.t)}</h4><div><span class="st">★★★★★</span> <small>(${fmt(Math.round(likes/9))} avaliações)</small></div><div class="ul">Exibições: <b>${views}</b> · <a>Adicionar aos favoritos</a> · <a>Compartilhar</a> · <a>Sinalizar</a></div></div>`;
  if(e.id===2) under=`<div class="u2"><h4>${escapeHtml(m.t)}</h4><div class="u2r"><span class="st">★★★★½</span><span>${views} exibições</span><span class="hq">Assistir em alta qualidade</span></div></div>`;
  if(e.id===3) under=`<div class="u3"><h4>${escapeHtml(m.t)}</h4><div class="u3r"><span class="ch">acervo_naosalvo</span><button class="sub3 on">✓ Inscrito</button><b class="vw">${views}</b></div><div class="u3l"><span>${pic("thumbUp")}Gostei</span><span>${pic("thumbDown")}</span><i><s style="width:94%"></s></i><small>${fmt(likes)} curtidas, ${fmt(dis)} não curtiram</small></div></div>`;
  if(e.id===4) under=`<div class="u4"><h4>${escapeHtml(m.t)}</h4><div class="u4r"><span class="av4">${AV4}</span><span class="ch">acervo_naosalvo</span><button class="sub4 on">Inscrito <em>${fmt(Math.round(likes*3))}</em></button><b class="vw">${views} visualizações</b></div><div class="u4l"><span>${pic("thumbUp")}${fmt(likes)}</span><span>${pic("thumbDown")}${fmt(dis)}</span><i><s style="width:94%"></s></i></div></div>`;
  if(e.id===5) under=`<div class="u5"><h4>${escapeHtml(m.t)}</h4><div class="u5r"><span class="av4">${AV4}</span><span class="ch">acervo_naosalvo<small>${fmt(Math.round(likes*3))} inscritos</small></span><button class="sub5">Inscrito</button><span class="pill">${pic("thumbUp")}${fmt(likes)} │ ${pic("thumbDown")}</span><span class="pill">${pic("share")}Compartilhar</span></div><div class="u5d"><b>${views} visualizações · há ${yearsAgo} anos</b></div></div>`;
  if(bare)under="";
  const tem=!!(m.yt||m.fb||m.rede||m.mp4);
  return `<div class="vp vp-e${e.id}${bare?" bare":""}${tem?"":" vp-noyt"}${m.vert?" vp-vert":""}">
   ${e.id===0&&!bare?`<div class="vp-title"><span><i class="vp-ti">${VPI.play}</i>Reproduzindo: ${slug}.wmv</span><span>_ □ ×</span></div>`:""}
   <div class="vp-stage">
    <div class="vp-screen" style="background:${vpGrad(m.t)}">${m.img?`<img class="vp-thumb" src="${escapeHtml(m.img)}" alt="" onerror="this.remove()">`:m.yt?`<img class="vp-thumb" src="https://i.ytimg.com/vi/${m.yt}/hqdefault.jpg" alt="" onerror="this.remove()">`:""}${m.yt||m.img||m.fb||m.rede?"":`<span class="vp-emo">${m.e}</span>`}<div class="vp-noise"></div>
      ${tem?`<button class="vp-big" data-a="play" aria-label="Assistir">${VPI.play}</button>`:`<div class="vp-off"><b>Vídeo original fora do ar</b><small>Conhece o link no YouTube? Mande pelo campo abaixo do vídeo.</small></div>`}<div class="vp-buf"><span></span>${e.id<=1?"Carregando… (conexão discada?)":"Carregando…"}</div><div class="vp-end"></div></div>
    <div class="vp-bar">${tem?`<button class="vp-pp" data-a="play" aria-label="Assistir">${VPI.play}</button>`:""}<div class="vp-track"><i class="vp-load"></i><i class="vp-prog"></i><b class="vp-knob"></b></div>
      <span class="vp-time">${tem?"0:00 / --:--":"--:--"}</span>${q?`<span class="vp-q">${q}</span>`:""}${tem?`<span class="vp-vol"><button class="vp-ic vp-mute" title="Som" aria-label="Tirar o som">${VPI.vol}</button><input class="vp-vs" type="range" min="0" max="100" step="5" value="100" aria-label="Volume" title="Volume"></span>`:""}${e.id>=4?`<span class="vp-ic" aria-hidden="true">${VPI.gear}</span>`:''}${m.yt?`<button class="vp-ic vp-fs" title="Tela cheia" aria-label="Tela cheia">${VPI.fs}</button>`:""}</div>
   </div>${under}
   ${bare?"":`<div class="vp-era">${pic("vhs")}${e.name} · ${e.note}${m.yt?` · <a class="vp-ytl" href="${ytLink(m)}" target="_blank" rel="noopener">Assistir no YouTube ↗</a>`:m.fb?` · <a class="vp-ytl vp-fbl" href="${escapeHtml(m.fb)}" target="_blank" rel="noopener">Assistir no Facebook ↗</a>`:m.rede?` · <a class="vp-ytl" href="${escapeHtml(m.rede.url)}" target="_blank" rel="noopener">Ver no ${REDE_NOME[m.rede.tipo]} ↗</a>`:" · vídeo original ainda não encontrado"}</div>`}</div>`;
}

// link do YouTube no minuto certo (o meme pode começar no meio do vídeo)
const ytLink=m=>`https://www.youtube.com/watch?v=${m.yt}${m.ini?"&t="+m.ini+"s":""}`;
// vídeos do X (Twitter), Instagram e TikTok: tocam pelo player público de cada rede (sem precisar de conta lá)
const REDE_NOME={x:"X (Twitter)",instagram:"Instagram",tiktok:"TikTok"};
// iPhone, iPad e Safari: vídeo dentro de outro site só começa sozinho sem som; o som só liga com um toque no próprio vídeo
const SAFARI=()=>{const u=navigator.userAgent;return/iPhone|iPad|iPod/.test(u)||/Macintosh/.test(u)&&(navigator.maxTouchPoints>1||/Safari/.test(u)&&!/Chrom|Firefox|Edg|OPR/.test(u))};
function redeEmbed(r){
  let x;
  if(r.tipo==="x"&&(x=/\/status\/(\d+)/.exec(r.url)))return`https://platform.twitter.com/embed/Tweet.html?id=${x[1]}&dnt=true&hideThread=true&hideCard=false&lang=pt&theme=dark`;
  if(r.tipo==="instagram"&&(x=/instagram\.com\/(p|reel|tv)\/([\w-]+)/.exec(r.url)))return`https://www.instagram.com/${x[1]}/${x[2]}/embed/`;
  if(r.tipo==="tiktok"&&(x=/\/video\/(\d+)/.exec(r.url)))return`https://www.tiktok.com/player/v1/${x[1]}?autoplay=1&loop=1&music_info=0&description=0&rel=0&native_context_menu=0&closed_caption=0${SAFARI()?"&muted=1":""}`;
  return null;
}
// recorte de cada rede, em px do player dela num tamanho fixo: w×h é o iframe; vw×vh a área do vídeo, que começa em y.
// Instagram (400 de largura): cabeçalho de 54px, vídeo num quadro 4:5 (400×500) com o Reel 9:16 centrado; abaixo, curtidas e comentários.
// TikTok: o vídeo fica centrado ("contain") com fundo borrado; com o iframe bem mais alto que o vídeo, o nome do autor (no alto),
// a coluna de curtidas e os controles (embaixo) caem no fundo borrado, fora do recorte. Tocar no vídeo pausa e continua.
const REDE_CORTE={instagram:{w:400,h:708,y:54,vw:281,vh:500},tiktok:{w:360,h:1240,y:300,vw:360,vh:640}};
// X (post oficial em 550px de largura): o vídeo ocupa x 18…517 (499px). Medido em 12/2026: o rodapé abaixo do vídeo
// (data, visualizações, responder, "ler respostas") tem 127px; vídeo vertical fica num quadro de 499×499.
const X_CORTE={w:550,x:18,vw:499,rodape:127,auto:281};
/** Altura do post a partir da mensagem do X ({"twttr.embed":{method:"twttr.private.resize",params:[{height}]}}); 0 se não for. */
function alturaPostX(dado){let d=dado;try{if(typeof d==="string")d=JSON.parse(d)}catch(e){return 0}
  const e=d&&d["twttr.embed"];if(!e||e.method!=="twttr.private.resize"||!Array.isArray(e.params))return 0;
  const h=Number(e.params[0]&&e.params[0].height);return h>=100&&h<=5000?Math.round(h):0}
/** Área do vídeo no post de altura H: ajuste salvo (ancorado no fim do post, para aguentar diferença de fonte) ou o padrão 16:9. */
function corteX(aj,H){
  if(aj&&Number.isFinite(aj.y)&&Number.isFinite(aj.h)&&Number.isFinite(aj.H)){const y=Math.max(0,Math.min(H-aj.h,aj.y+(H-aj.H))),lado=Number.isFinite(aj.x)&&Number.isFinite(aj.w);return{y,vh:aj.h,x:lado?aj.x:X_CORTE.x,vw:lado?aj.w:X_CORTE.vw}}
  const vh=X_CORTE.auto;return{y:Math.max(0,H-X_CORTE.rodape-vh),vh,x:X_CORTE.x,vw:X_CORTE.vw}}
// por que o YouTube não deixa tocar aqui (códigos do onError do player embutido)
function motivoYT(c){c=Number(c);
  if(c===100)return"Este vídeo foi removido ou ficou privado no YouTube.";
  if(c===2)return"O link deste vídeo do YouTube está quebrado.";
  return"Este vídeo não pode ser reproduzido fora do YouTube.";
}

// avisa o painel que o YouTube recusou este vídeo (uma vez por meme nesta aba): a equipe troca o link por outro que toque
const AVISADOS=new Set();
function avisarBloqueio(m,c){c=Number(c);if(![2,5,100,101,150].includes(c)||!m.id||AVISADOS.has(m.id)||!/^https?:/.test(location.origin))return;AVISADOS.add(m.id);
  mandarAviso({meme_id:m.id,codigo:c})}
const mandarAviso=c=>{try{fetch("/api/videos-bloqueados",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(c),keepalive:true}).catch(()=>{})}catch(x){}};
// X, Instagram, TikTok e Facebook: motivo = arquivo | player | nao_abriu | visitante (a pessoa tocou em "O vídeo não abre?")
function avisarRede(m,motivo){if(!m.id||m.yt||!(m.rede||m.fb)||AVISADOS.has(m.id)||!/^https?:/.test(location.origin))return;AVISADOS.add(m.id);mandarAviso({meme_id:m.id,motivo})}

// SDK do Facebook: carregado só quando alguém dá play num vídeo que só existe lá (uma vez por página)
let FBSDK=null;
function carregarFB(){
  if(FBSDK)return FBSDK;
  FBSDK=new Promise((ok,erro)=>{
    if(window.FB&&window.FB.XFBML)return ok(window.FB);
    const prev=window.fbAsyncInit;
    window.fbAsyncInit=()=>{try{window.FB.init({xfbml:false,version:"v21.0"})}catch(x){}ok(window.FB);prev&&prev()};
    const sc=document.createElement("script");sc.src="https://connect.facebook.net/pt_BR/sdk.js";sc.async=true;sc.defer=true;sc.crossOrigin="anonymous";
    sc.onerror=()=>{FBSDK=null;erro(new Error("sdk"))};document.head.appendChild(sc);
  });
  return FBSDK;
}

// reprodução: vídeo real do YouTube dentro do visual da época (quando o meme tem link).
// Sem link não há o que tocar: o player fica parado com o aviso "fora do ar".
function initPlayer(root,m,related,onPick,hooks){
  if(!m.yt&&!m.fb&&!m.rede)return {stop:()=>{}};
  hooks=hooks||{};
  const e=eraOf(m.y),$q=s=>root.querySelector(s);
  const prog=$q(".vp-prog"),knob=$q(".vp-knob"),time=$q(".vp-time"),scr=$q(".vp-screen"),pp=$q(".vp-pp"),load=$q(".vp-load");
  let t=0,dur=0,playing=false,started=false,muted=false,arrastando=false;
  // volume (0–100) lembrado entre vídeos; 0 = mudo
  let vol=100;try{const v=parseInt(localStorage.getItem("ns_vol"),10);if(v>=0&&v<=100)vol=v}catch(x){}
  muted=vol===0;
  // meme com fim marcado (m.fim): só o trecho dele existe no player. A barra e o tempo contam do começo ao fim do trecho, e ali ele para
  const clip=!!m.yt&&m.fim>(m.ini||0),de=clip?m.ini||0:0,ate=()=>clip?(dur>de?Math.min(dur,m.fim):m.fim):dur;let indo=false,fechou=false,tFim=0;
  const draw=()=>{const D=ate()-de,x=clip?Math.max(0,Math.min(D,t-de)):t,p=D?x/D*100:0;prog.style.width=p+"%";knob.style.left=p+"%";if(D>0&&!m.dur&&!clip&&dur){m.dur=Math.round(D);document.dispatchEvent(new CustomEvent("ns-duracao",{detail:{id:m.id}}))}time.textContent=mmss(x)+" / "+(D?mmss(D):"--:--")};
  const setPlaying=v=>{playing=v;scr.classList.toggle("playing",v);const k=v?"pause":(scr.classList.contains("ended")?"replay":"play");pp.innerHTML=VPI[k];pp.setAttribute("aria-label",v?"Pausar":k==="replay"?"Assistir de novo":"Assistir")};
  function endScreen(){setPlaying(false);scr.classList.add("ended");if(hooks.onEnd&&!scr.classList.contains("ytfail"))try{hooks.onEnd()}catch(e){}pp.innerHTML=VPI.replay;pp.setAttribute("aria-label","Assistir de novo");
    const rel=(related||[]).slice(0,4);
    $q(".vp-end").innerHTML=(rel.length&&e.id>=2?`<div class="vp-rel-t">${e.id>=5?"A seguir":"Vídeos relacionados"}</div><div class="vp-rel">${rel.map(r=>{const th=r.img?escapeHtml(r.img):r.yt?`https://i.ytimg.com/vi/${r.yt}/mqdefault.jpg`:"";return`<button data-id="${r.id}"><span style="background:${vpGrad(r.t)}">${th?`<img src="${th}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.replaceWith(document.createTextNode('${String(r.e||"").replace(/[\\'"<>&]/g,"")}'))">`:r.e}</span>${escapeHtml(r.t)}</button>`}).join("")}</div>`:"")+`<button class="vp-again" data-a="play">${VPI.replay}Assistir novamente</button>`;
    $q(".vp-end").querySelectorAll("[data-id]").forEach(b=>b.onclick=ev=>{ev.stopPropagation();onPick&&onPick(b.dataset.id)});
    $q(".vp-end [data-a]").onclick=ev=>{ev.stopPropagation();scr.classList.remove("ended");api.seek(m.ini||0);api.play()};
  }
  let api;
  if(m.yt){
    // ---- YouTube real, controlado pela barra da época (postMessage, sem script externo) ----
    let ifr=null,ready=false,timer=0,poke=0,capOff=0;
    const send=(func,args=[])=>{try{ifr&&ifr.contentWindow.postMessage(JSON.stringify({event:"command",func,args}),"*")}catch(x){}};
    const fail=msg=>{clearInterval(poke);scr.classList.remove("buffering");scr.classList.add("ytfail");
      $q(".vp-end").innerHTML=`<div class="vp-fail">${msg}</div><a class="vp-again" href="${ytLink(m)}" target="_blank" rel="noopener">${VPI.play}Assistir no YouTube ↗</a><small class="vp-fail-d">Conhece outro link deste vídeo que toca? Mande pelo campo abaixo do player.</small>`;scr.classList.add("ended")};
    const onMsg=ev=>{if(!ifr||ev.source!==ifr.contentWindow)return;let d;try{d=typeof ev.data==="string"?JSON.parse(ev.data):ev.data}catch(x){return}
      if(!d||!d.event)return;
      if(!ready){ready=true;clearTimeout(timer);clearInterval(poke);scr.classList.remove("buffering");send("addEventListener",["onStateChange"]);send("unloadModule",["captions"]);send("unloadModule",["cc"]);send("setVolume",[vol||50]);if(muted)send("mute")}
      if(d.event==="onError"){avisarBloqueio(m,d.info);
        // 101/150 (dono desligou a incorporação ou restrição de idade): o próprio YouTube já mostra o aviso dele no vídeo,
        // então nada nosso por cima; o aviso e o link dele ficam visíveis e clicáveis
        if([101,150].includes(Number(d.info))){clearInterval(poke);clearTimeout(timer);scr.classList.remove("buffering");scr.classList.add("ytbloq");setPlaying(false);return}
        return fail(motivoYT(d.info))}
      const info=d.info||{};
      if(typeof info.duration==="number"&&info.duration>0)dur=info.duration;
      if(typeof info.currentTime==="number"&&!arrastando)t=info.currentTime;
      if(typeof info.videoLoadedFraction==="number")load.style.width=(clip&&dur?Math.max(0,Math.min(1,(info.videoLoadedFraction*dur-de)/(ate()-de))):info.videoLoadedFraction)*100+"%";
      if(indo&&t<ate()-.3)indo=false; // voltou para o trecho: os tempos antigos, de antes do pulo, já passaram
      const acabou=clip&&!indo&&!arrastando&&t>=ate()-.05;
      const st=typeof info.playerState==="number"?info.playerState:(d.event==="onStateChange"?d.info:undefined);
      if(st===1&&!acabou&&!fechou){scr.classList.remove("ended","buffering");setPlaying(true);if(!capOff){capOff=1;send("unloadModule",["captions"]);send("setOption",["captions","track",{}])}hooks.onPlay&&hooks.onPlay()}
      else if(st===2)setPlaying(false);
      else if(st===3)scr.classList.add("buffering");
      else if(st===0){if(!scr.classList.contains("ended"))endScreen()}
      // o YouTube avisa o tempo de pouco em pouco: perto do fim, um relógio para no segundo certo
      clearTimeout(tFim);
      if(clip&&acabou)parar();else if(clip&&playing&&!indo&&!arrastando&&ate()-t<1.5)tFim=setTimeout(parar,Math.max(0,(ate()-t)*1000));
      draw();
    };
    const parar=()=>{clearTimeout(tFim);if(!playing)return;fechou=true;send("pauseVideo");t=ate();endScreen();draw()};
    addEventListener("message",onMsg);
    const start=()=>{started=true;scr.classList.add("buffering","yt");
      ifr=document.createElement("iframe");
      const origin=/^https?:/.test(location.origin)?"&origin="+encodeURIComponent(location.origin):"";
      ifr.src=`https://www.youtube-nocookie.com/embed/${m.yt}?enablejsapi=1&autoplay=1${m.ini?"&start="+m.ini:""}&controls=0&disablekb=1&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&fs=0&cc_load_policy=0&hl=pt-BR${origin}`;
      ifr.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";ifr.title=m.t;ifr.className="vp-yt";
      scr.prepend(ifr);
      ifr.addEventListener("load",()=>{let n=0;poke=setInterval(()=>{if(ready||++n>20)return clearInterval(poke);try{ifr.contentWindow.postMessage(JSON.stringify({event:"listening",id:m.yt,channel:"widget"}),"*")}catch(x){}},250)});
      timer=setTimeout(()=>{if(!ready)fail("Não deu para carregar o vídeo aqui.")},(e.id<=1?9000:7000));
    };
    api={play:()=>{if(!started){if(hooks.beforeStart&&!hooks._ok){started=true;hooks.beforeStart().then(()=>{hooks._ok=1;started=false;api.play()});return}return start()}send("playVideo")},pause:()=>send("pauseVideo"),seek:s=>{t=s;indo=clip;fechou=false;clearTimeout(tFim);draw();send("seekTo",[s,true])},
      mute:v=>send(v?"mute":"unMute"),
      volume:v=>send("setVolume",[v]),
      stop:()=>{clearTimeout(tFim);removeEventListener("message",onMsg);clearTimeout(timer);clearInterval(poke);send("pauseVideo");if(ifr){ifr.remove();ifr=null}}};
  }
  else if(m.mp4){
    // ---- vídeo de post do X tocando direto no player da época: só o vídeo, com os controles da época ----
    // O arquivo fica num quadro próprio, do mesmo site, que não manda "Referer": o servidor de vídeos do X recusa
    // quando o pedido diz que vem de outro site. O quadro é montado ao abrir (mostra a capa e já está pronto quando a
    // pessoa toca no play: no celular o play precisa sair do toque, sem esperar nada carregar).
    let ifr=null,v=null,timer=0;
    const esc=x=>String(x).replace(/[&"<>]/g,c=>({"&":"&amp;",'"':"&quot;","<":"&lt;",">":"&gt;"})[c]);
    const fail=msg=>{clearTimeout(timer);scr.classList.remove("buffering");scr.classList.add("ytfail","ended");setPlaying(false);
      $q(".vp-end").innerHTML=`<div class="vp-fail">${msg}</div>${m.rede?`<a class="vp-again" href="${escapeHtml(m.rede.url)}" target="_blank" rel="noopener">${VPI.play}Ver no X ↗</a>`:""}`};
    ifr=document.createElement("iframe");ifr.className="vp-yt vp-mp4";ifr.title=m.t;ifr.setAttribute("allow","autoplay; fullscreen; picture-in-picture");ifr.tabIndex=-1;
    ifr.srcdoc=`<!DOCTYPE html><html><head><meta name="referrer" content="no-referrer"><style>html,body{margin:0;height:100%;background:#000;overflow:hidden}video{width:100%;height:100%;object-fit:contain;display:block}</style></head><body><video playsinline webkit-playsinline preload="metadata"${m.mp4.capa?` poster="${esc(m.mp4.capa)}"`:""} src="${esc(m.mp4.src)}"></video></body></html>`;
    ifr.addEventListener("load",()=>{v=ifr.contentDocument&&ifr.contentDocument.querySelector("video");if(!v)return;
      v.volume=(vol||50)/100;v.muted=muted;
      v.addEventListener("playing",()=>{clearTimeout(timer);scr.classList.remove("ended","buffering");setPlaying(true);hooks.onPlay&&hooks.onPlay()});
      v.addEventListener("pause",()=>{if(!v.ended)setPlaying(false)});
      v.addEventListener("waiting",()=>{if(started)scr.classList.add("buffering")});
      v.addEventListener("canplay",()=>scr.classList.remove("buffering"));
      v.addEventListener("durationchange",()=>{dur=v.duration||0;draw()});
      v.addEventListener("timeupdate",()=>{t=v.currentTime||0;if(v.duration)dur=v.duration;draw()});
      v.addEventListener("progress",()=>{try{if(v.buffered.length&&v.duration)load.style.width=(v.buffered.end(v.buffered.length-1)/v.duration*100)+"%"}catch(x){}});
      v.addEventListener("ended",()=>endScreen());
      v.addEventListener("error",()=>{if(started){avisarRede(m,"arquivo");fail("O vídeo deste post não abre mais aqui.")}});
      if(m.ini)try{v.currentTime=m.ini}catch(x){}
      if(started)tocar();
    },{once:true});
    scr.prepend(ifr);
    const tocar=()=>{if(!v)return;const p=v.play();if(p&&p.catch)p.catch(()=>{scr.classList.remove("buffering");setPlaying(false)})};
    const start=()=>{started=true;scr.classList.add("yt","buffering");tocar();
      timer=setTimeout(()=>{if(!playing&&scr.classList.contains("buffering")){avisarRede(m,"nao_abriu");fail("Não deu para carregar o vídeo do X aqui.")}},15000)};
    api={play:()=>{if(!started){if(hooks.beforeStart&&!hooks._ok){started=true;hooks.beforeStart().then(()=>{hooks._ok=1;started=false;api.play()});return}return start()}tocar()},
      pause:()=>{v&&v.pause()},seek:s=>{t=s;draw();if(v)try{v.currentTime=s}catch(x){}},
      mute:x=>{if(v)v.muted=x},volume:x=>{if(v){v.volume=x/100;if(x>0)v.muted=false}},
      stop:()=>{clearTimeout(timer);if(v){try{v.pause();v.removeAttribute("src");v.load()}catch(x){}}v=null;if(ifr){ifr.remove();ifr=null}}};
  }
  else if(m.rede){
    // ---- X, Instagram e TikTok: o player da rede dentro da tela da época (os controles são os da própria rede) ----
    let ifr=null,timer=0,corte=null,ro=null,encaixar=()=>{},xSair=()=>{},tkOk=false,tkSeek=0,tkAndou=false,tkMudo=m.rede.tipo==="tiktok"&&SAFARI(),tkPede=0,tkVigia=0,tkT=0,tkBaixa=false;
    const tk=(type,value)=>{if(m.rede.tipo==="tiktok"&&ifr)try{ifr.contentWindow.postMessage({type,value,"x-tiktok-player":true},"*")}catch(x){}};
    const fail=msg=>{scr.classList.remove("buffering");scr.classList.add("ytfail","ended");
      $q(".vp-end").innerHTML=`<div class="vp-fail">${msg}</div><a class="vp-again" href="${escapeHtml(m.rede.url)}" target="_blank" rel="noopener">${VPI.play}Ver no ${REDE_NOME[m.rede.tipo]} ↗</a>`};
    const start=()=>{started=true;const src=redeEmbed(m.rede);if(!src)return fail("Não deu para abrir este vídeo aqui.");
      scr.classList.add("buffering","yt","rdv","rd-"+m.rede.tipo);
      root.classList.add("vp-semtempo"); // o tempo e a barra são do player da rede (não dá para ler daqui): some a barra parada da época
      ifr=document.createElement("iframe");ifr.src=src;ifr.className="vp-yt vp-rede";ifr.title=m.t;
      ifr.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";ifr.setAttribute("allowfullscreen","");ifr.referrerPolicy="strict-origin-when-cross-origin";
      ifr.addEventListener("load",()=>{clearTimeout(timer);scr.classList.remove("buffering");setPlaying(true);hooks.onPlay&&hooks.onPlay()});
      // Instagram e TikTok: o player da rede fica num tamanho fixo e a tela só mostra o vídeo (cabeçalho, curtidas e rodapé ficam de fora do recorte)
      const c=REDE_CORTE[m.rede.tipo];
      if(m.rede.tipo==="x"){
        // X sem o arquivo do vídeo: o post oficial num quadro de 550px, e a tela mostra só a área do vídeo (o resto fica
        // escondido atrás do player). A altura do post chega pela mensagem de "resize" do próprio X; o topo do vídeo
        // vem do ajuste do admin (m.xcorte, ancorado no fim do post) ou, sem ajuste, de um vídeo 16:9 logo acima do rodapé.
        corte=document.createElement("div");corte.className="vp-yt vp-rcorte vp-xcorte";ifr.style.cssText=`width:${X_CORTE.w}px;height:1600px`;corte.append(ifr);scr.prepend(corte);
        let g=null;
        encaixar=()=>{if(!g)return;const W=scr.clientWidth,H=scr.clientHeight;if(!W||!H)return;const k=Math.min(H/g.vh,W/g.vw);
          ifr.style.transform=`translate(${W/2-(g.x+g.vw/2)*k}px,${H/2-(g.y+g.vh/2)*k}px) scale(${k})`};
        const onX=ev=>{if(!ifr||ev.source!==ifr.contentWindow)return;const H=alturaPostX(ev.data);if(!H)return;
          g=corteX(m.xcorte,H);ifr.style.height=(H+40)+"px";
          // só a área do vídeo aparece: o resto do post (bordas, texto, rodapé) fica cortado, com fundo preto em volta
          ifr.style.clipPath=`inset(${g.y}px ${X_CORTE.w-g.x-g.vw}px ${H+40-g.y-g.vh}px ${g.x}px)`;encaixar();corte.classList.add("ok");clearTimeout(timer);scr.classList.remove("buffering")};
        addEventListener("message",onX);
        try{ro=new ResizeObserver(encaixar);ro.observe(scr)}catch(x){}
        // sem a altura em 8 s: mostra o post inteiro (como antes), para o vídeo não ficar escondido
        setTimeout(()=>{if(!g&&corte&&ifr){corte.classList.add("ok","inteiro");ifr.style.cssText=""}},8000);
        xSair=()=>removeEventListener("message",onX);
      }
      else if(c){corte=document.createElement("div");corte.className="vp-yt vp-rcorte";ifr.style.cssText=`width:${c.w}px;height:${c.h}px`;corte.append(ifr);scr.prepend(corte);
        encaixar=()=>{const W=scr.clientWidth,H=scr.clientHeight;if(!W||!H)return;const k=Math.min(H/c.vh,W/c.vw);
          ifr.style.transform=`translate(${(W-c.w*k)/2}px,${(H-c.vh*k)/2-c.y*k}px) scale(${k})`};
        encaixar();try{ro=new ResizeObserver(encaixar);ro.observe(scr)}catch(x){}}
      else scr.prepend(ifr);
      // TikTok: se não começou, pede um toque no vídeo (o aviso não segura o toque: ele chega no player) e, sem resposta, oferece o link
      const dica=x=>{let d=$q(".vp-dica");if(!x){d&&d.remove();return}if(!d){d=document.createElement("div");d.className="vp-dica";d.setAttribute("role","status");scr.append(d)}d.textContent=x};
      const ligaSom=()=>{if(!tkMudo||!tkPede)return;tkPede=0;dica("");const t0=t;tkMudo=false;tk("unMute");tk("play");
        // o navegador barrou o som pedido de fora: deixa pausado e já com som, porque o play dado no próprio vídeo ele sempre aceita
        clearTimeout(tkVigia);tkVigia=setTimeout(()=>{if(ifr&&t<=t0+.3&&!arrastando){tkAndou=false;tkT=t;tk("pause");dica("Toque mais uma vez para tocar com som")}},2000)};
      const pedeSom=()=>{if(tkMudo&&!muted&&!tkPede){tkPede=1;dica("Toque no vídeo para ligar o som")}};
      // TikTok: o player oficial avisa o tempo e aceita comandos, então a nossa barra avança e volta o vídeo
      if(m.rede.tipo==="tiktok"){
        const onTk=ev=>{if(!ifr||ev.source!==ifr.contentWindow)return;let d=ev.data;try{if(typeof d==="string")d=JSON.parse(d)}catch(x){return}
          if(!d||!d["x-tiktok-player"])return;const v=d.value;
          // o próprio TikTok diz que não abriu (apagado, privado ou bloqueado fora do app)
          if(/error/i.test(d.type)&&!t){
            // 3002: só o começo automático foi barrado; um toque resolve
            if(Number(v&&(v.code??v.errorCode)||v)===3002||/autoplay/i.test(JSON.stringify(v||""))){dica("Toque no vídeo para começar");return}
            avisarRede(m,"player");clearTimeout(timer);return fail("O TikTok não deixou abrir este vídeo aqui.")}
          if(d.type==="onPlayerReady"){tkOk=true;tk(muted||tkMudo?"mute":"unMute");if(tkMudo)tk("play")}
          else if(d.type==="onCurrentTime"&&v){tkOk=true;const n=Number(v.currentTime),D=Number(v.duration);
            if(D>0){dur=D;root.classList.remove("vp-semtempo");root.classList.add("vp-comtempo")}
            if(Number.isFinite(n)&&!arrastando&&Date.now()-tkSeek>400){t=n;draw()}
            if(n>tkT&&!tkAndou){tkAndou=true;clearTimeout(tkVigia);dica("");if(scr.classList.contains("ytfail")){scr.classList.remove("ytfail","ended");setPlaying(true)}pedeSom()}}
          else if(d.type==="onStateChange"){tkOk=true;tkBaixa=v===3;if(v===1){clearTimeout(timer);scr.classList.remove("buffering","ended");setPlaying(true)}else if(v===2){if(tkPede)ligaSom();else setPlaying(false)}}}; // pausou sem ninguém pedir: foi o toque no vídeo
        addEventListener("message",onTk);
        // toque que o player não avisou: o foco foi para dentro dele
        const foco=()=>setTimeout(()=>{if(ifr&&document.activeElement===ifr)ligaSom()},350);addEventListener("blur",foco);
        // Android e os outros: começa com som; se em 5 s não andou nem está baixando, recomeça sem som, que nenhum navegador barra
        ifr.addEventListener("load",()=>{if(tkAndou||!ifr)return;clearTimeout(tkVigia);tkVigia=setTimeout(()=>{if(tkAndou||!ifr||scr.classList.contains("ended"))return;
          if(!tkMudo){tkMudo=true;if(tkBaixa){tk("mute");tk("play")}else{ifr.src=src+"&muted=1";return}}
          dica("Toque no vídeo para começar");
          tkVigia=setTimeout(()=>{if(!tkAndou&&ifr){dica("");fail("O vídeo do TikTok não começou aqui.")}},15000)},5000)});
        xSair=()=>{clearTimeout(tkVigia);removeEventListener("message",onTk);removeEventListener("blur",foco);dica("")};
      }
      timer=setTimeout(()=>{if(scr.classList.contains("buffering")){avisarRede(m,"nao_abriu");fail(`Não deu para carregar o vídeo do ${REDE_NOME[m.rede.tipo]} aqui.`)}},12000);
    };
    api={play:()=>{if(!started){if(hooks.beforeStart&&!hooks._ok){started=true;hooks.beforeStart().then(()=>{hooks._ok=1;started=false;api.play()});return}return start()}if(tkOk)tk("play")},
      pause:()=>{if(tkOk){if(tkPede){tkPede=0;const d=$q(".vp-dica");d&&d.remove()}tk("pause");setPlaying(false)}},seek:s=>{if(!tkOk)return;tkSeek=Date.now();t=s;draw();tk("seekTo",s)},mute:v=>{if(!v&&tkMudo){tkPede=1;let d=$q(".vp-dica");if(!d){d=document.createElement("div");d.className="vp-dica";scr.append(d)}d.textContent="Toque no vídeo para ligar o som";return}if(v&&tkPede){tkPede=0;const d=$q(".vp-dica");d&&d.remove()}tk(v?"mute":"unMute")},volume:()=>{},
      stop:()=>{clearTimeout(timer);xSair();if(ro){ro.disconnect();ro=null}if(ifr){ifr.src="about:blank";ifr.remove();ifr=null}if(corte){corte.remove();corte=null}}};
  }
  else if(m.fb){
    // ---- vídeo que só existe no Facebook: toca dentro do mesmo player da época, controlado pelo SDK do Facebook ----
    // O vídeo já é montado parado ao abrir, para a tela mostrar a capa do próprio Facebook (um quadro do vídeo) no lugar do emoji.
    let fp=null,ready=false,timer=0,tick=0,wrap=null,subs=[],pegou=0,fbOuvinte=null,quer=false,pausouEm=0;
    const fail=msg=>{clearTimeout(timer);clearInterval(tick);scr.classList.remove("buffering");scr.classList.add("ytfail");
      $q(".vp-end").innerHTML=`<div class="vp-fail">${msg}</div><a class="vp-again" href="${escapeHtml(m.fb)}" target="_blank" rel="noopener">${VPI.play}Assistir no Facebook ↗</a>`;scr.classList.add("ended")};
    const tocar=()=>{try{fp.play()}catch(x){}
      // navegador barrou o play com som: libera o toque direto no vídeo (e deixa liberado: no celular o play pela barra pode ser barrado de novo)
      setTimeout(()=>{if(!pegou&&wrap)scr.classList.add("fbtoque")},2500)};
    // montar(false): capa parada ao abrir; montar(true): no play troca por um com autoplay (no celular o parado pedia dois toques
    // e dois players do Facebook juntos se atrapalhavam)
    const montar=auto=>{
      if(wrap)wrap.remove();ready=false;
      wrap=document.createElement("div");wrap.className="vp-yt vp-fbw";const meu=wrap;
      const id="fbv-"+Math.random().toString(36).slice(2),
        larg=Math.max(360,Math.round(Math.min(scr.clientWidth,scr.clientHeight*4/3))||480); // abaixo de ~350 px o Facebook troca o layout (vira cartão com texto); depois é escalado
      wrap.innerHTML=`<div class="fb-video" id="${id}" data-href="${escapeHtml(m.fb)}" data-width="${larg}" data-autoplay="${auto}" data-allowfullscreen="false" data-show-text="false" data-show-captions="false"></div>`;
      scr.prepend(wrap);
      carregarFB().then(FB=>{
        // o Facebook às vezes avisa "pronto" duas vezes (no celular a primeira instância nem responde): fica sempre a última
        const h=msg=>{if(!msg||msg.type!=="video"||msg.id!==id||wrap!==meu)return;
          meu.classList.add("ok");
          subs.forEach(x=>{try{x.release()}catch(y){}});subs=[];clearInterval(tick);
          const novo=!ready;fp=msg.instance;ready=true;scr.classList.add("fbok");encaixar();
          const ev=(k,f)=>{try{subs.push(fp.subscribe(k,f))}catch(x){}};
          ev("startedPlaying",()=>{pegou=1;clearTimeout(timer);scr.classList.add("yt","fbv");scr.classList.remove("ended","buffering");setPlaying(true);hooks.onPlay&&hooks.onPlay()});
          ev("paused",()=>setPlaying(false));
          ev("finishedPlaying",()=>endScreen());
          ev("startedBuffering",()=>scr.classList.add("buffering"));
          ev("finishedBuffering",()=>scr.classList.remove("buffering"));
          ev("error",()=>{avisarRede(m,"player");fail("Este vídeo não pode ser reproduzido fora do Facebook.")});
          try{if(muted)fp.mute();else{fp.unmute();fp.setVolume(vol/100)}}catch(x){}
          tick=setInterval(()=>{try{const d=fp.getDuration();if(d>0)dur=d;const n=fp.getCurrentPosition()||0;
            // o celular nem sempre avisa "começou": se o tempo andou, está tocando
            if(n>t+.2&&!playing&&quer&&Date.now()-pausouEm>2000){pegou=1;clearTimeout(timer);scr.classList.remove("buffering");setPlaying(true)}t=n;if(dur)load.style.width="100%";draw();encaixar()}catch(x){}},250);
          if(novo&&quer){clearTimeout(timer);scr.classList.remove("buffering");tocar()}
        };
        const antes=fbOuvinte;antes&&antes();fbOuvinte=()=>{try{FB.Event.unsubscribe("xfbml.ready",h)}catch(x){}};
        FB.Event.subscribe("xfbml.ready",h);FB.XFBML.parse(wrap);
      }).catch(()=>{if(quer)fail("Não deu para carregar o vídeo do Facebook aqui.")});
    };
    // o Facebook não respeita a largura pedida (a janela ainda está se ajustando): o vídeo é escalado para caber na tela,
    // centralizado, e o botão de play dele fica embaixo do nosso
    const encaixar=()=>{const f=wrap&&wrap.querySelector(".fb-video"),fr=f&&f.querySelector("iframe");if(!fr)return;
      const W=fr.offsetWidth,H=fr.offsetHeight,w=scr.clientWidth,h=scr.clientHeight;if(!W||!H||!w||!h)return;
      // só a parte do vídeo (topo, 4:3) entra na tela: no celular o Facebook põe um cartão de texto embaixo, que fica cortado
      const V=Math.min(H,W*3/4),k=Math.min(w/W,h/V);f.style.transformOrigin="0 0";f.style.transform=`translate(${(w-W*k)/2}px,${(h-V*k)/2}px) scale(${k})`};
    let ro=null;try{ro=new ResizeObserver(()=>encaixar());ro.observe(scr)}catch(x){}
    montar(false);
    const start=()=>{started=true;quer=true;scr.classList.add("yt","fbv","buffering");
      subs.forEach(x=>{try{x.release()}catch(y){}});subs=[];clearInterval(tick);fp=null;
      montar(true);
      timer=setTimeout(()=>{if(!ready)fail("Não deu para carregar o vídeo do Facebook aqui.")},(e.id<=1?14000:12000));
    };
    api={play:()=>{if(!started){if(hooks.beforeStart&&!hooks._ok){started=true;hooks.beforeStart().then(()=>{hooks._ok=1;started=false;api.play()});return}return start()}try{fp&&fp.play()}catch(x){}},
      // o evento "pausou" nem sempre chega: a barra já mostra pausado (se o vídeo continuar, o tempo andando volta o estado)
      pause:()=>{try{fp&&fp.pause()}catch(x){}pausouEm=Date.now();setPlaying(false)},seek:s=>{t=s;draw();try{fp&&fp.seek(s)}catch(x){}},
      mute:v=>{try{fp&&(v?fp.mute():fp.unmute())}catch(x){}},
      volume:v=>{try{fp&&fp.setVolume(v/100)}catch(x){}},
      stop:()=>{clearTimeout(timer);clearInterval(tick);ro&&ro.disconnect();fbOuvinte&&fbOuvinte();subs.forEach(x=>{try{x.release()}catch(y){}});subs=[];try{fp&&fp.pause()}catch(x){}scr.querySelectorAll(".vp-fbw").forEach(w=>w.remove());wrap=null;fp=null}};
  }
  const toggle=()=>{if(scr.classList.contains("ended")&&!scr.classList.contains("ytfail")){scr.classList.remove("ended");api.seek(m.ini||0);api.play();return}playing?api.pause():api.play()};
  root.querySelectorAll(".vp-big,.vp-pp").forEach(b=>b.onclick=ev=>{ev.stopPropagation();toggle()});
  scr.onclick=()=>{if(scr.classList.contains("ended"))return;toggle()};
  // barra do tempo: clicar ou arrastar (mouse e dedo); setas do teclado andam 5 segundos
  const trk=$q(".vp-track"),irPara=(s,toca)=>{scr.classList.remove("ended");api.seek(Math.max(de,Math.min(ate()-(clip?.5:0),s)));if(toca&&!playing)api.play()};
  const noPonto=ev=>{const r=trk.getBoundingClientRect();return de+Math.max(0,Math.min(1,(ev.clientX-r.left)/r.width))*(ate()-de)};
  trk.onclick=ev=>{ev.stopPropagation();if(dur&&!trk._arr)irPara(noPonto(ev),true);trk._arr=false};
  trk.onpointerdown=ev=>{if(!dur)return;trk._arr=false;const x0=ev.clientX;try{trk.setPointerCapture(ev.pointerId)}catch(x){}
    trk.onpointermove=e2=>{if(!arrastando&&Math.abs(e2.clientX-x0)<4)return;arrastando=true;t=noPonto(e2);draw()};
    trk.onpointerup=trk.onpointercancel=e2=>{trk.onpointermove=trk.onpointerup=trk.onpointercancel=null;if(!arrastando)return;arrastando=false;trk._arr=e2.type==="pointerup";if(trk._arr)irPara(noPonto(e2),true);setTimeout(()=>{trk._arr=false},50)}};
  // som: o botão liga/desliga; a barrinha ajusta o volume (do jeito do player de cada época)
  const mb=$q(".vp-mute"),vs=$q(".vp-vs");
  const pintarVol=()=>{const v=muted?0:vol;if(mb){mb.innerHTML=v===0?VPI.mute:v<50?VPI.volLow:VPI.vol;mb.setAttribute("aria-label",muted?"Ligar o som":"Tirar o som")}
    if(vs){vs.value=String(v);vs.style.setProperty("--p",v+"%");vs.setAttribute("aria-valuetext",v===0?"sem som":v+"%")}};
  const guardar=()=>{try{localStorage.setItem("ns_vol",String(muted?0:vol))}catch(x){}};
  if(mb)mb.onclick=ev=>{ev.stopPropagation();muted=!muted;if(!muted&&vol===0)vol=50;if(!muted)api.volume(vol);api.mute(muted);pintarVol();guardar()};
  if(vs){["click","pointerdown","mousedown","touchstart"].forEach(k=>vs.addEventListener(k,ev=>ev.stopPropagation(),{passive:true}));
    vs.addEventListener("keydown",ev=>ev.stopPropagation());
    vs.oninput=()=>{const v=Math.max(0,Math.min(100,parseInt(vs.value,10)||0));if(v===0){muted=true;api.mute(true)}else{vol=v;api.volume(v);if(muted){muted=false;api.mute(false)}}pintarVol();guardar()}}
  pintarVol();
  const fb=$q(".vp-fs");if(fb)fb.onclick=ev=>{ev.stopPropagation();const st=$q(".vp-stage");try{document.fullscreenElement?document.exitFullscreen():st.requestFullscreen()}catch(x){}};
  draw();
  return {stop:()=>api.stop()};
}

const PLAYER_CSS=`
.vp{font-family:Arial,Helvetica,sans-serif;--h:auto}
.vp-stage{position:relative}
.vp-screen{position:relative;aspect-ratio:16/9;display:grid;place-items:center;overflow:hidden;cursor:pointer;background:#000}
.vp-emo{font-size:clamp(60px,12vw,110px);filter:drop-shadow(0 6px 16px #000a);transition:filter .3s}
.vp-noyt .vp-screen{cursor:default}.vp-noyt .vp-track{opacity:.4;cursor:default}
.vp-noise{position:absolute;inset:0;pointer-events:none;opacity:0}
.vp-off{position:absolute;z-index:4;left:50%;top:50%;transform:translate(-50%,-50%);max-width:82%;text-align:center;background:#000c;color:#fff;padding:12px 16px;border-radius:10px;font:13px Arial,sans-serif;display:flex;flex-direction:column;gap:4px}.vp-off small{opacity:.8;font-size:12px}
.vp-big{position:absolute;display:grid;place-items:center;width:68px;height:48px;border-radius:12px;background:#212121cc;color:#fff;border:0;cursor:pointer;padding:0;transition:background .15s}
.vp-big svg{width:30px;height:30px;display:block}
.vp-pp svg,.vp-ic svg{width:18px;height:18px;display:block}
.vp-again svg{width:15px;height:15px;vertical-align:-3px;margin-right:4px}
.vp-ti svg{width:12px;height:12px;display:inline-block;vertical-align:-1px;margin-right:5px}.vp-ti{font-style:normal}
.vp-screen.playing .vp-big,.vp-screen.buffering .vp-big,.vp-screen.ended .vp-big{display:none}
.vp-buf{position:absolute;display:none;flex-direction:column;align-items:center;gap:10px;color:#fff;font-size:12px;text-shadow:0 1px 3px #000}
.vp-buf span{width:34px;height:34px;border:4px solid #fff4;border-top-color:#fff;border-radius:50%;animation:vps .8s linear infinite}
@keyframes vps{to{transform:rotate(360deg)}}
.vp-screen.buffering .vp-buf{display:flex}
.vp-end{position:absolute;inset:0;background:#000d;display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:14px}
.vp-screen.ended .vp-end{display:flex}
.vp-semtempo .vp-time,.vp-semtempo .vp-prog,.vp-semtempo .vp-knob,.vp-semtempo .vp-load{visibility:hidden}
.vp-screen.rdv .vp-rede{position:absolute;inset:0;width:100%;height:100%;border:0;background:#000;z-index:3;pointer-events:auto}
.vp-screen.rdv .vp-rcorte{position:absolute;inset:0;overflow:hidden;background:#000;z-index:3;pointer-events:auto}
.vp-rcorte .vp-rede{inset:auto;left:0;top:0;transform-origin:0 0;max-width:none}
.vp-dica{position:absolute;z-index:5;left:50%;top:16%;translate:-50% 0;width:max-content;max-width:calc(100% - 32px);padding:10px 16px;border-radius:99px;background:#000c;color:#fff;font:600 14.5px/1.3 Inter,sans-serif;text-align:center;pointer-events:none}
.vp-xcorte{opacity:0;transition:opacity .25s}.vp-xcorte.ok{opacity:1}
.vp-xcorte.inteiro{overflow:auto}.vp-xcorte.inteiro .vp-rede{position:absolute;inset:0;width:100%;height:100%}
/* TikTok: a barra do tempo fica sempre à mostra e com área de toque maior */

.vp-comtempo .vp-track{height:5px!important;touch-action:none}.vp-comtempo .vp-track::before{content:"";position:absolute;inset:-12px 0}
.vp-screen.rdv~.vp-bar,.vp-stage:has(.rdv) .vp-bar{opacity:.55;pointer-events:none}
.vp-comtempo .vp-stage .vp-bar{opacity:1!important;pointer-events:auto!important}
.vp-fail-d{display:block;margin-top:8px;color:#ddd;font-size:12px;max-width:42ch;text-align:center}
.vp-rel-t{color:#ddd;font-size:12px;align-self:flex-start}
.vp-rel{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;width:100%}
.vp-rel button{background:none;border:0;color:#ddd;font-size:12px;text-align:left;cursor:pointer;line-height:1.2}
.vp-rel button span{display:grid;place-items:center;aspect-ratio:16/9;font-size:28px;margin-bottom:4px;border:1px solid #fff2;overflow:hidden}.vp-rel button span img{width:100%;height:100%;object-fit:cover;display:block}
.vp-rel button:hover{color:#fff}
.vp-again{background:#fff2;border:1px solid #fff5;color:#fff;border-radius:4px;padding:6px 12px;cursor:pointer;font-size:12px}
.vp-bar{display:flex;align-items:center;gap:10px;padding:0 10px;height:32px;font-size:12px;color:#fff;user-select:none}
.vp-pp{background:none;border:0;color:inherit;cursor:pointer;width:22px;height:22px;padding:0;display:grid;place-items:center}
.vp-track{flex:1;height:6px;position:relative;background:#555;cursor:pointer}
.vp-track i{position:absolute;left:0;top:0;bottom:0;width:0}
.vp-load{background:#999;transition:width 1.5s}
.vp-prog{background:#c00}
.vp-knob{position:absolute;top:50%;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:#eee;left:0}
.vp-ic{opacity:.85}.vp-q{font-weight:700}
.vp-era{font-family:Inter,sans-serif;font-size:12px;color:#8590ad;padding:8px 2px 0}
.vp-ytl{color:#e62117!important;font-weight:700;text-decoration:none!important}
.vp-thumb{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.9}
.vp-screen.playing .vp-thumb,.vp-screen.yt .vp-thumb,.vp-screen.yt .vp-emo{display:none}.vp-mp4{visibility:hidden}.vp-screen.yt .vp-mp4{visibility:visible}
.vp-yt{position:absolute;inset:0;width:100%;height:100%;border:0;z-index:1;pointer-events:none}
.vp-screen.ytbloq .vp-yt{z-index:6;pointer-events:auto}.vp-screen.ytbloq .vp-big,.vp-screen.ytbloq .vp-buf{display:none}
.vp-screen .vp-noise{z-index:2}.vp-screen .vp-big,.vp-screen .vp-buf,.vp-screen .vp-end{z-index:3}
.vp-fbw{display:block;background:#000;overflow:hidden}
.vp-fbw .fb-video>span,.vp-fbw iframe{display:block}
.vp-fbw{opacity:0;transition:opacity .3s}.vp-fbw .fb-video{position:absolute;left:0;top:0}.vp-fbw.ok{opacity:1}
.vp-screen.fbv .vp-big{display:none}.vp-screen.fbtoque .vp-fbw{pointer-events:auto}
.vp-e0 .vp-yt{filter:saturate(.7) contrast(1.15) blur(.6px)}.vp-e1 .vp-yt{filter:saturate(.85) blur(.35px)}
.vp-fail{color:#fff;font:600 13px Inter,sans-serif;text-align:center;max-width:80%}
a.vp-again{text-decoration:none}
.vp-ic{background:none;border:0;color:inherit;cursor:pointer;font-size:inherit;padding:0}
.vp-stage:fullscreen{background:#000;display:flex;flex-direction:column;justify-content:center}.vp-stage:fullscreen .vp-screen{aspect-ratio:auto;flex:1}
.vp h4{font-weight:700}
.vp a{color:#03c;cursor:pointer;text-decoration:underline}
/* era 0: player de mídia pré-YouTube */
.vp-e0{background:linear-gradient(#e9eef7,#c4cfe2);border:2px solid #7a8bb0;border-radius:8px;padding:0 6px 8px}
.vp-e0 .vp-title{display:flex;justify-content:space-between;background:linear-gradient(#2a5bd7,#0d2f8f);color:#fff;font:bold 12px Tahoma,Arial;padding:5px 8px;margin:0 -6px 6px;border-radius:6px 6px 0 0}
.vp-e0 .vp-stage{max-width:520px;margin:0 auto}
.vp-e0 .vp-screen{aspect-ratio:4/3;border:2px inset #889}
.vp-e0 .vp-emo{filter:blur(2.2px) saturate(.6) contrast(1.3)}
.vp-e0 .vp-noise{opacity:.35;background:repeating-linear-gradient(0deg,#000 0 1px,transparent 1px 3px)}
.vp-e0 .vp-bar{background:linear-gradient(#f4f6fb,#b9c4da);color:#123;border-radius:0 0 6px 6px;margin-top:6px}
.vp-e0 .vp-track{background:#7a8bb0;height:5px;border-radius:3px}.vp-e0 .vp-prog{background:#1fa83a}.vp-e0 .vp-knob{background:#2a5bd7;border-radius:3px;width:10px;height:14px;margin:-7px 0 0 -5px}
.vp-e0 .vp-big{background:radial-gradient(circle at 50% 30%,#6f9bff,#2a5bd7 55%,#123b9e);border-radius:50%;width:62px;height:62px;box-shadow:0 2px 6px #0008,inset 0 1px #fff8}
.u0{font:12px Tahoma,Arial;color:#334;padding:6px 2px 0}
/* era 1: 2005–2007 */
.vp-e1{background:#fff;color:#000;padding:10px;border:1px solid #ccc}
.vp-e1 .vp-screen{aspect-ratio:4/3;max-width:440px;margin:0 auto}
.vp-e1 .vp-stage{max-width:440px;margin:0 auto}
.vp-e1 .vp-emo{filter:blur(1.6px) saturate(.75)}
.vp-e1 .vp-noise{opacity:.18;background:repeating-linear-gradient(90deg,#000 0 2px,transparent 2px 4px)}
.vp-e1 .vp-bar{background:linear-gradient(#f2f2f2,#c8c8c8);color:#333;border:1px solid #999;border-top:0;height:26px}
.vp-e1 .vp-track{height:8px;background:#e6e6e6;border:1px solid #999}.vp-e1 .vp-prog{background:#8a8a8a}.vp-e1 .vp-load{background:#d0d0d0}.vp-e1 .vp-knob{background:#fff;border:1px solid #777;border-radius:2px;width:9px;height:14px;margin:-7px 0 0 -4px}
.vp-e1 .vp-big{background:linear-gradient(#fdfdfd,#cfcfcf);color:#555;border:1px solid #888;border-radius:50%;width:58px;height:58px;box-shadow:0 2px 6px #0007}.vp-e1 .vp-big svg{width:30px;height:30px;margin-left:3px}
.u1{max-width:440px;margin:8px auto 0;font-size:12px}.u1 h4{font-size:15px;margin-bottom:3px}.u1 .st{color:#f90;font-size:15px}.u1 small{color:#666}.ul{color:#333;margin-top:4px}
/* era 2: 2008–2009 */
.vp-e2{background:#f1f1f1;color:#222;padding:10px;border:1px solid #ccc}
.vp-e2 .vp-emo{filter:blur(.9px)}
.vp-e2 .vp-bar{background:linear-gradient(#4a4a4a,#111);border-top:1px solid #666}
.vp-e2 .vp-track{height:7px;background:#333;border-radius:2px}.vp-e2 .vp-load{background:#666}.vp-e2 .vp-prog{background:linear-gradient(#f33,#a00)}.vp-e2 .vp-knob{background:linear-gradient(#fff,#bbb);width:13px;height:13px}
.vp-e2 .vp-big{background:linear-gradient(#5a5a5acc,#0d0d0dcc);border:1px solid #ffffff40;border-radius:10px;width:64px;height:46px;box-shadow:inset 0 1px #ffffff55}
.vp-e2 .vp-q{background:#c00;padding:1px 4px;border-radius:2px;font-size:12px}
.u2{margin-top:8px}.u2 h4{font-size:16px}.u2r{display:flex;gap:14px;font-size:12px;color:#555;margin-top:4px;flex-wrap:wrap}.u2 .st{color:#f90}.u2 .hq{color:#03c;text-decoration:underline}
/* era 3: 2010–2012 */
.vp-e3{background:#fff;color:#222;padding:10px;border:1px solid #ddd}
.vp-e3 .vp-big{background:linear-gradient(#3a3a3ae6,#111e6);border-radius:8px;width:66px;height:46px}.vp-e3 .vp-screen:hover .vp-big{background:linear-gradient(#4a4a4af0,#000f)}
.vp-e3 .vp-bar{background:linear-gradient(#2b2b2b,#141414)}
.vp-e3 .vp-track{height:5px;background:#3a3a3a}.vp-e3 .vp-load{background:#777}.vp-e3 .vp-prog{background:#cc181e}.vp-e3 .vp-knob{background:#eee;width:12px;height:12px;box-shadow:0 0 3px #000}
.u3{margin-top:8px}.u3 h4{font-size:18px;font-weight:400}.u3r{display:flex;align-items:center;gap:10px;margin:6px 0;font-size:12px}.u3 .ch{font-weight:700}
.sub3{background:linear-gradient(#fff,#e4e4e4);border:1px solid #b5b5b5;border-radius:3px;font:bold 12px Arial;padding:4px 10px;color:#333}
.u3 .vw{margin-left:auto;font-size:18px;color:#222}
.u3l{display:flex;align-items:center;gap:10px;font-size:12px;color:#555;flex-wrap:wrap}.u3l span{border:1px solid #ccc;border-radius:3px;padding:3px 8px;background:#f8f8f8}
.u3l i{width:140px;height:4px;background:#c00;display:block}.u3l s{display:block;height:100%;background:#390}
/* era 4: 2013–2016 */
.vp-e4{background:#fff;color:#222;padding:0 0 10px;font-family:Roboto,Arial,sans-serif}
.vp-e4 .vp-bar{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(transparent,#000c);height:38px;opacity:0;transition:.2s}
.vp-e4 .vp-stage:hover .vp-bar,.vp-e4 .vp-screen:not(.playing)+.vp-bar{opacity:1}
.vp-e4 .vp-track{position:absolute;left:10px;right:10px;top:2px;height:3px;background:#fff4}.vp-e4 .vp-load{background:#fff6}.vp-e4 .vp-prog{background:#e52d27}.vp-e4 .vp-knob{background:#e52d27;width:12px;height:12px}
.vp-e4 .vp-bar{padding-top:10px}.vp-e4 .vp-time{margin-right:auto}
.vp-e4 .vp-big{background:#1f1f1fe6;border-radius:12px}.vp-e4 .vp-screen:hover .vp-big,.vp-e4 .vp-big:focus-visible{background:#111}
.u4{padding:10px 12px 0}.u4 h4{font-size:18px;font-weight:400}.u4r{display:flex;align-items:center;gap:10px;margin:8px 0;font-size:13px}.av4{width:30px;height:30px;border-radius:50%;background:#eee;display:grid;place-items:center}.av4{overflow:hidden}.av4 svg{display:block;width:100%;height:100%}
.sub4{background:#f1f1f1;color:#606060;border:0;border-radius:2px;padding:6px 10px;font:500 12px Roboto,Arial}.sub4 em{font-style:normal;background:#fff;color:#666;padding:2px 6px;margin-left:6px;border-radius:2px}
.u4 .vw{margin-left:auto;font-size:16px;font-weight:400;color:#666}
.u4l{display:flex;gap:14px;align-items:center;font-size:12px;color:#666;justify-content:flex-end}.u4l i{width:150px;height:2px;background:#ccc;display:block}.u4l s{display:block;height:100%;background:#167ac6}
/* era 5: atual */
.vp-e5{background:#0f0f0f;color:#f1f1f1;font-family:Roboto,Arial,sans-serif;padding-bottom:10px}
.vp-e5 .vp-screen{border-radius:12px}
.vp-e5 .vp-bar{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(transparent,#000d);height:42px;border-radius:0 0 12px 12px;padding-top:12px;opacity:0;transition:.2s}
.vp-e5 .vp-stage:hover .vp-bar,.vp-e5 .vp-screen:not(.playing)+.vp-bar{opacity:1}
.vp-e5 .vp-track{position:absolute;left:12px;right:12px;top:4px;height:3px;background:#fff3;border-radius:2px}.vp-e5 .vp-load{background:#fff5}.vp-e5 .vp-prog{background:#f00}.vp-e5 .vp-knob{background:#f00;width:13px;height:13px}
.vp-e5 .vp-time{margin-right:auto}
.vp-e5 .vp-big{background:#212121cc;border-radius:14px}.vp-e5 .vp-screen:hover .vp-big,.vp-e5 .vp-big:focus-visible{background:#0f0f0f}
.u5{padding:12px 4px 0}.u5 h4{font-size:19px}.u5r{display:flex;align-items:center;gap:10px;margin:10px 0;font-size:13px;flex-wrap:wrap}.u5 .ch{font-weight:600;display:flex;flex-direction:column}.u5 .ch small{color:#aaa;font-weight:400;font-size:12px}.u5 .av4{background:#333}
.sub5{background:#f1f1f1;color:#0f0f0f;border:0;border-radius:99px;padding:8px 14px;font:600 13px Roboto,Arial}
.u5 .pill{background:#272727;border-radius:99px;padding:7px 12px;font-size:12px}.u5r .pill:first-of-type{margin-left:auto}
.u5d{background:#272727;border-radius:10px;padding:10px 12px;font-size:12px}
.vp-vert .vp-big{background:none;width:76px;height:76px}.vp-vert .vp-big svg{width:66px;height:66px;opacity:.9;filter:drop-shadow(0 2px 8px #000a)}.vp-vert .vp-screen:hover .vp-big{background:none}
/* volume: botão + barrinha (aparece ao passar o mouse, como no YouTube de 2008 em diante; sempre visível nos players antigos) */
.vp-vol{display:inline-flex;align-items:center;gap:6px}
.vp-vs{-webkit-appearance:none;appearance:none;width:0;opacity:0;height:16px;margin:0;padding:0;background:transparent;cursor:pointer;transition:width .18s,opacity .18s;--vt:#ffffff40;--vf:#fff;--vk:#fff}
.vp-vol:hover .vp-vs,.vp-vol:focus-within .vp-vs{width:64px;opacity:1}
.vp-vs::-webkit-slider-runnable-track{height:3px;border-radius:2px;background:linear-gradient(90deg,var(--vf) var(--p,100%),var(--vt) var(--p,100%))}
.vp-vs::-moz-range-track{height:3px;border-radius:2px;background:var(--vt)}
.vp-vs::-moz-range-progress{height:3px;border-radius:2px;background:var(--vf)}
.vp-vs::-webkit-slider-thumb{-webkit-appearance:none;width:12px;height:12px;margin-top:-4.5px;border-radius:50%;background:var(--vk);border:0;box-shadow:0 0 2px #0008}
.vp-vs::-moz-range-thumb{width:12px;height:12px;border-radius:50%;background:var(--vk);border:0;box-shadow:0 0 2px #0008}
.vp-vs:focus-visible{outline:2px solid #ffbf00;outline-offset:2px}
/* até 2004 (player de mídia): barra azul sempre visível */
.vp-e0 .vp-vs{width:58px;opacity:1;--vt:#7a8bb0;--vf:#1fa83a;--vk:#2a5bd7}
.vp-e0 .vp-vs::-webkit-slider-thumb{border-radius:3px;width:8px;height:13px;margin-top:-5px}.vp-e0 .vp-vs::-moz-range-thumb{border-radius:3px;width:8px;height:13px}
/* 2005–2007: barrinha cinza sempre visível */
.vp-e1 .vp-vs{--vt:#e6e6e6;--vf:#8a8a8a;--vk:#fff}
.vp-e1 .vp-vs::-webkit-slider-runnable-track{height:6px;border:1px solid #999;border-radius:0}.vp-e1 .vp-vs::-moz-range-track{height:6px;border:1px solid #999;border-radius:0}
.vp-e1 .vp-vs::-webkit-slider-thumb{border-radius:2px;width:8px;height:13px;margin-top:-4.5px;border:1px solid #777}.vp-e1 .vp-vs::-moz-range-thumb{border-radius:2px;width:8px;height:13px;border:1px solid #777}
/* 2008–2009: preto brilhante com miolo vermelho */
.vp-e2 .vp-vs{--vt:#333;--vf:#d22;--vk:#ddd}
/* 2010 em diante: branco, como o YouTube */
.vp-e3 .vp-vs,.vp-e4 .vp-vs,.vp-e5 .vp-vs{--vt:#ffffff40;--vf:#fff;--vk:#fff}
.vp-e0 .vp-vol .vp-vs{width:44px;opacity:1}
/* 2005–2007: o player era estreito, então a barrinha abre numa caixinha cinza em cima do alto-falante (sem espremer a barra) */
.vp-e1 .vp-vol{position:relative}
.vp-e1 .vp-vol::before{content:"";position:absolute;left:-30px;right:-30px;bottom:100%;height:12px}
.vp-e1 .vp-vol .vp-vs{position:absolute;left:50%;bottom:calc(100% + 8px);width:84px;height:26px;margin-left:-42px;padding:0 8px;box-sizing:border-box;background:linear-gradient(#f7f7f7,#cfcfcf);border:1px solid #999;border-radius:3px;box-shadow:0 2px 6px #0004;opacity:0;pointer-events:none;z-index:6}
.vp-e1 .vp-vol:hover .vp-vs,.vp-e1 .vp-vol:focus-within .vp-vs{width:84px;opacity:1;pointer-events:auto}
.vp-time{white-space:nowrap}
@media(max-width:600px){.vp-vol{display:inline-flex}.vp-vol .vp-mute{display:grid}.vp-vs{display:none}.vp-e0 .vp-vs,.vp-e1 .vp-vs{display:none}}
/* 2013 em diante a barra fica por cima do vídeo: precisa ficar acima do iframe do YouTube (z-index 1), senão some ao tocar.
   Em tela de toque (sem "passar o mouse") ela fica sempre visível */
.vp-e4 .vp-bar,.vp-e5 .vp-bar{z-index:4}
@media(hover:none){.vp-e4 .vp-bar,.vp-e5 .vp-bar{opacity:1}}
@media(max-width:600px){.vp-rel{grid-template-columns:repeat(2,1fr)}.vp-ic{display:none}}`;
(function(){const s=document.createElement("style");s.textContent=PLAYER_CSS;document.head.appendChild(s)})();
