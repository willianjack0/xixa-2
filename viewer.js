// =====================================================================
//  NÃO SALVO — tela do vídeo/foto no visual da época
//  Vídeos: página no estilo do YouTube do ano do meme (canal Não Salvo; logo próprio que lembra o YouTube, não o oficial).
//  Fotos: página no estilo da rede social de fotos da época.
//  Votos (curtidas/estrelas) e visualizações vêm da API do site (/api/votos e /api/yt-stats).
// =====================================================================
const API={votos:"/api/votos",stats:"/api/yt-stats"};
const CANAL="Não Salvo",AV="avatar-ns.png";
// canal real do vídeo no YouTube (data.js: canal); avatar com a inicial do canal
// todos os canais e perfis do player são do Não Salvo (o canal original do YouTube fica guardado em m.canal)
const canal=m=>escapeHtml(CANAL);
const AVC=["#e53935","#8e24aa","#3949ab","#00897b","#f4511e","#6d4c41","#1e88e5","#43a047","#c0ca33","#fb8c00"];
function avSrc(m){return AV;if(!m||!m.canal)return AV;const n=m.canal.trim(),L=(n.match(/[A-Za-zÀ-ÿ0-9]/)||["?"])[0].toUpperCase();let h=0;for(const c of n)h=(h*31+c.charCodeAt(0))>>>0;
  return"data:image/svg+xml,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="${AVC[h%AVC.length]}"/><text x="20" y="27" font-family="Arial,sans-serif" font-size="20" font-weight="700" fill="#fff" text-anchor="middle">${L}</text></svg>`)}
const MESES=["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
async function apiGet(u){try{const r=await (window.cedo||fetch)(u,{headers:{accept:"application/json"}});if(!r.ok)return null;const t=r.headers.get("content-type")||"";return t.includes("json")?await r.json():null}catch(e){return null}}
async function apiPost(u,b){try{const r=await fetch(u,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(b)});if(!r.ok)return null;return await r.json()}catch(e){return null}}
const STATS={};
async function ytStats(ids){ids=ids.filter(i=>i&&!(i in STATS));if(ids.length){const d=await apiGet(API.stats+"?ids="+ids.join(","));ids.forEach(i=>STATS[i]=d&&d[i]?d[i]:null)}return STATS}

// ---- votos: curtir/não curtir e estrelas ----
// o voto da pessoa vem do servidor (um voto por pessoa e por meme: curtir de novo não soma, e não some ao limpar o navegador)
const VOTOS_MEUS={};
function myVote(id){return VOTOS_MEUS[id]||(VOTOS_MEUS[id]={v:0,s:0})}
const logado=()=>typeof SESSAO!=="undefined"&&!!(SESSAO&&SESSAO.usuario);
async function loadMeuVoto(id){if(!logado()||typeof Api==="undefined"||!Api.meusVotos)return null;try{const d=await Api.meusVotos([id],{silencioso:true});if(d&&d[id]){VOTOS_MEUS[id]={v:d[id].v|0,s:d[id].s|0};return VOTOS_MEUS[id]}}catch(e){}return null}
async function loadVotes(id){const d=await apiGet(API.votos+"?ids="+encodeURIComponent(id));return d&&d[id]?d[id]:null}
function localTotals(id){return{up:0,down:0,sum:0,n:0,local:true}} // enquanto os totais do servidor não chegam
async function sendVote(id,patch){
  const r=await Api.votar({id,...patch},{silencioso:true});
  // o servidor paga 1 moeda no primeiro voto do meme (até o teto do dia): avisa o ganho
  if(r&&r.moedas_ganhas>0&&typeof toast==="function"){toast(`Voto contado · +${r.moedas_ganhas} moeda${r.moedas_ganhas>1?"s":""}`,2800);if(typeof atualizarCarteira==="function")atualizarCarteira().then(()=>renderWallet()).catch(()=>{})}
  return r;
} // exige login (CSRF pelo cliente da API)

// ---- formatos de data e números por época ----
const ago=y=>{const n=Math.max(1,new Date().getFullYear()-(parseInt(y)||2020));return`há ${n} ano${n>1?"s":""}`};
// data do meme nos players: a data certa quando ela existe e é do ano do meme; sem ela (ou de outro ano), 1º de janeiro do ano do meme
const dataDoMeme=m=>{const d=m&&m.date,y=parseInt(m&&m.y);if(d&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&(!y||+d.slice(0,4)===y))return d;return y?`${y}-01-01`:(d||"")};
const dExt=m=>{const d=dataDoMeme(m);if(!d)return"data desconhecida";const x=new Date(d+"T12:00:00");return`${x.getDate()} de ${MESES[x.getMonth()]} de ${x.getFullYear()}`};
const dNum=m=>{const d=dataDoMeme(m);if(!d)return"—";return new Date(d+"T12:00:00").toLocaleDateString("pt-BR")};
const short=n=>n>=1e6?(n/1e6).toFixed(n>=1e7?0:1).replace(".",",")+" mi":n>=1e3?(n/1e3).toFixed(n>=1e4?0:1).replace(".",",")+" mil":String(n);

// ---- sons da época (gerados na hora, sem arquivos) ----
const SND={on:true,ctx:null};
try{const s=localStorage.getItem("ns_snd");if(s)SND.on=s==="1"}catch(e){}
function actx(){if(!SND.ctx){try{SND.ctx=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(SND.ctx&&SND.ctx.state==="suspended"){const p=SND.ctx.resume();if(p&&p.catch)p.catch(()=>{})}/* aparelho sem som disponível (Safari): segue mudo */return SND.ctx}
function tone(c,fs,t,d,v,type){fs.forEach(f=>{const o=c.createOscillator(),g=c.createGain();o.type=type||"sine";o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.setValueAtTime(v,t+d-.02);g.gain.linearRampToValueAtTime(0,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d+.02)})}
function sweep(c,f1,f2,t,d,v,type){const o=c.createOscillator(),g=c.createGain();o.type=type||"square";o.frequency.setValueAtTime(f1,t);o.frequency.linearRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(0,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d+.02)}
function hiss(c,t,d,v,f){const n=Math.floor(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;const s=c.createBufferSource(),bp=c.createBiquadFilter(),g=c.createGain();s.buffer=b;bp.type="bandpass";bp.frequency.value=f||1800;bp.Q.value=.7;g.gain.setValueAtTime(v,t);g.gain.linearRampToValueAtTime(0,t+d);s.connect(bp).connect(g).connect(c.destination);s.start(t)}
const DTMF={0:[941,1336],1:[697,1209],2:[697,1336],3:[697,1477],4:[770,1209],5:[770,1336],6:[770,1477],7:[852,1209],8:[852,1336],9:[852,1477]};
function sndModem(){if(!SND.on)return;const c=actx();if(!c)return;let t=c.currentTime+.05;
  tone(c,[350,440],t,.9,.05);t+=1;
  for(const d of "08004441956"){tone(c,DTMF[d],t,.08,.06);t+=.12}
  t+=.3;tone(c,[440,480],t,.9,.04);t+=1.3;
  tone(c,[2100],t,1.1,.05);t+=1.15;
  for(let i=0;i<14;i++){sweep(c,980+Math.random()*400,1180+Math.random()*1200,t,.09,.025);t+=.1}
  hiss(c,t-.6,2.2,.09,2000);for(let i=0;i<10;i++){tone(c,[1200+(i%2)*1200],t,.07,.02,"square");t+=.08}
  hiss(c,t,1.4,.07,1600)}
function sndChime(){if(!SND.on)return;const c=actx();if(!c)return;const t=c.currentTime+.02;[[740,0],[988,.11],[1319,.22]].forEach(([f,o])=>tone(c,[f],t+o,.32,.05,"triangle"))}
function sndPop(){if(!SND.on)return;const c=actx();if(!c)return;const t=c.currentTime+.02;sweep(c,520,1040,t,.09,.05,"sine");tone(c,[1040],t+.09,.08,.03)}
function sndClick(){if(!SND.on)return;const c=actx();if(!c)return;hiss(c,c.currentTime+.01,.04,.08,3000)}

// ---- configuração de cada época ----
function vEra(y){y=parseInt(y)||2020;return y<=2004?0:y<=2007?1:y<=2009?2:y<=2012?3:y<=2016?4:5}
// página da foto: a rede de fotos de cada época (Fotolog, Flogão, Orkut, Flickr, We Heart It, Tumblr, Instagram, Pinterest)
function pEra(y){y=parseInt(y)||2020;return y<=2004?"fotolog":y<=2006?"flogao":y<=2008?"orkut":y<=2010?"flickr":y<=2012?"weheartit":y<=2014?"tumblr":y<=2015?"ig15":y<=2018||y>=2021?"ig":"pinterest"}
// as redes de foto que existiam em cada ano: a foto abre numa delas sorteada a cada vez (nunca a mesma da vez anterior)
const REDES_FOTO_DO_ANO=y=>{y=parseInt(y)||2020;return y<=2004?["fotolog","flogao","orkut"]:y<=2008?["fotolog","flogao","orkut","flickr"]:y<=2010?["flogao","orkut","flickr","weheartit"]:y<=2012?["orkut","flickr","weheartit","tumblr","ig15"]:y<=2014?["flickr","weheartit","tumblr","ig15","pinterest"]:y<=2016?["tumblr","ig15","pinterest","ig"]:y<=2020?["tumblr","pinterest","ig"]:["pinterest","ig"]};
const ULT_SORTEIO={};
function sortear(L,grupo){if(L.length<2){ULT_SORTEIO[grupo]=L[0];return L[0]}const c=L.filter(x=>x!==ULT_SORTEIO[grupo]);const k=c[Math.floor(Math.random()*c.length)];ULT_SORTEIO[grupo]=k;return k}
// a rede sorteada vale enquanto a foto estiver aberta (comentários, curtir e alertas usam a mesma)
function redeFoto(m){if(!m.__rede)m.__rede=sortear(REDES_FOTO_DO_ANO(m.y),"foto");return m.__rede}
const discada=y=>(parseInt(y)||2020)<=2006, lanhouse=y=>{y=parseInt(y)||0;return y>=2004&&y<=2009};
const TOAST=y=>{y=parseInt(y)||0;return y>=2007&&y<=2009?{t:"msn",h:"Cid acabou de entrar.",s:sndChime}:y>=2010&&y<=2012?{t:"scrap",h:"Você tem 1 scrap novo: “kkkkk viu esse vídeo???”",s:sndPop}:y>=2013&&y<=2016?{t:"zap",h:"Família ❤ · 47 mensagens novas",s:sndPop}:null};

// ---- partes comuns ----
const relList=(rel,n)=>rel.slice(0,n||8);
const thumb=(r,c)=>(r.img||r.yt)?`<span class="${c||"th"}" style="background-image:url(${r.img||"https://i.ytimg.com/vi/"+r.yt+"/mqdefault.jpg"}),${vpGrad(r.t)}"></span>`:`<span class="${c||"th"}" style="background:${vpGrad(r.t)}">${r.art||""}</span>`;
function relHTML(e,rel,tit){
  const L=tit?rel:relList(rel,e===5?10:8),h=(d)=>tit?escapeHtml(tit):d;
  if(e===1)return`<div class="rel1"><h5>${h("Vídeos relacionados")}</h5>${L.map(r=>`<a class="ri" href="#" data-id="${r.id}">${thumb(r)}<span><b>${escapeHtml(r.t)}</b><small>De: <u>${canal(r)}</u></small><small>Exibições: ${fmt(r.views)}</small></span></a>`).join("")}</div>`;
  if(e===2)return`<div class="rel2"><h5>${h("Vídeos relacionados")}</h5>${L.map(r=>`<a class="ri" href="#" data-id="${r.id}">${thumb(r)}<span><b>${escapeHtml(r.t)}</b><small>${fmt(r.views)} exibições</small><small>${canal(r)}</small></span></a>`).join("")}</div>`;
  if(e===3)return`<div class="rel3"><h5>${h("Vídeos sugeridos")}</h5>${L.map(r=>`<a class="ri" href="#" data-id="${r.id}">${thumb(r)}<span><b>${escapeHtml(r.t)}</b><small>de ${canal(r)}</small><small>${fmt(r.views)} exibições</small></span></a>`).join("")}</div>`;
  if(e===4)return`<div class="rel4"><h5>${tit?escapeHtml(tit):"A seguir <em>REPRODUÇÃO AUTOMÁTICA <i></i></em>"}</h5>${L.map(r=>`<a class="ri" href="#" data-id="${r.id}">${thumb(r)}<span><b>${escapeHtml(r.t)}</b><small>${canal(r)}</small><small>${fmt(r.views)} visualizações</small></span></a>`).join("")}</div>`;
  return`<div class="rel5">${tit?`<h5>${escapeHtml(tit)}</h5>`:`<div class="chipsr"><b>Tudo</b><span>Do ${CANAL}</span><span>Relacionados</span></div>`}${L.map(r=>`<a class="ri" href="#" data-id="${r.id}">${thumb(r)}<span><b>${escapeHtml(r.t)}</b><small>${canal(r)} ${icon("check","vf")}</small><small>${short(r.views)} visualizações · ${ago(r.y)}</small></span></a>`).join("")}</div>`;
}
// botões do topo dos players: sons da época e alertas da época (os dois ficam salvos na conta)
const sndBtn=()=>`<button class="snd" data-act="snd" aria-pressed="${SND.on}" title="Sons da época: ${SND.on?"ligados":"desligados"}">${icon(SND.on?"volume":"mute")}<span>Sons da época</span></button>`;
// nat: o player já tem o sino de notificações no topo (YouTube de hoje): o próprio sino liga e desliga os alertas, só o ícone
const alrBtn=(m,nat)=>{const on=typeof alertasLigados==="function"?alertasLigados(m):true;return`<button class="snd alr${nat?" nat":""}" data-act="alr" aria-pressed="${on}" title="Alertas da época: ${on?"ligados":"desligados"}">${icon(on?"bell":"bellOff")}<span>Alertas</span></button>`};
const ctlBtns=m=>sndBtn()+alrBtn(m);
const headBar=(e,m)=>{
  const logo=`<span class="yl ylt" role="img" aria-label="NãoTube"><svg viewBox="0 0 34 30" aria-hidden="true"><path d="M11 2l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><rect x="1.5" y="8" width="31" height="20.5" rx="5" fill="currentColor"/><rect x="5" y="11.5" width="24" height="13.5" rx="3" class="tela"/><path d="M14.5 14.5v7.5l6.5-3.75z" fill="currentColor"/></svg><b>NãoTube</b></span>`,snd=ctlBtns(m),x=`<button class="vx" data-act="close" title="Fechar (Esc)">${icon("xmark")}</button>`;
  if(e===1)return`<header class="yh1"><div class="t1">${logo}<div class="lk"><a>Cadastre-se</a> | <a>Login</a> | <a>Ajuda</a>${snd}${x}</div></div><nav><a class="on">Vídeos</a><a>Categorias</a><a>Canais</a><a>Comunidade</a></nav><div class="sr"><input placeholder="" aria-label="Pesquisar vídeos"><button>Pesquisar</button><a href="#" data-act="env">Enviar vídeos</a></div></header>`;
  if(e===2)return`<header class="yh2">${logo}<div class="sr"><input aria-label="Pesquisar vídeos"><button>Pesquisar</button></div><a class="up" href="#" data-act="env">Enviar</a><div class="lk">${snd}${x}</div></header>`;
  if(e===3)return`<header class="yh3">${logo}<div class="sr"><input aria-label="Pesquisar vídeos"><button aria-label="Pesquisar">${icon("search")}</button></div><a class="up" href="#" data-act="env">Enviar</a><div class="lk">${snd}${x}</div></header>`;
  if(e===4)return`<header class="yh4"><i class="mn">${icon("menu")}</i>${logo}<div class="sr"><input placeholder="Pesquisar" aria-label="Pesquisar vídeos"><button aria-label="Pesquisar">${icon("search")}</button></div><div class="lk"><i data-act="env" role="button" tabindex="0" title="Enviar vídeo">${icon("upload")}</i>${snd}${x}</div></header>`;
  return`<header class="yh5"><i class="mn">${icon("menu")}</i>${logo}<div class="sr"><input placeholder="Pesquisar" aria-label="Pesquisar vídeos"><button aria-label="Pesquisar">${icon("search")}</button><i class="mc">${icon("mic")}</i></div><div class="lk"><i data-act="env" role="button" tabindex="0" title="Criar">${icon("upload")}</i>${sndBtn()}${alrBtn(m,true)}${x}</div></header>`;
};
// X, Instagram, TikTok e Facebook não dizem por que o vídeo não abriu: quem está vendo avisa, e a equipe confere no painel
const naoAbre=m=>!m.yt&&(m.rede||m.fb)?`<div class="vna"><button type="button" data-act="naoabre">O vídeo não abre?</button></div>`:"";
const btns=y=>`<div class="vbs"><button class="vb" data-act="year">Ver o ano ${y}</button><button class="vb mp" data-act="wiki">${icon("book","in")}Memepédia</button><button class="vb sec" data-act="close">Fechar</button></div>`;
// equipe/moderação (editaDireto): adiciona ou troca o link de qualquer meme, publicado na hora
const linkEquipe=()=>typeof editaDireto==="function"&&editaDireto();
// meme com vídeo de rede (X, Instagram, TikTok) já tem vídeo: não pede link do YouTube ao público
const linkBox=m=>xAviso(m)+linkBox0(m);
const linkBox0=m=>linkEquipe()?`<div class="lbx"><b>${m.yt||m.fb||m.rede?"Trocar o link do vídeo":"Vídeo original não encontrado."}</b> Você é da equipe: o link entra direto, sem moderação.<div class="in"><input class="ol" placeholder="https://youtube.com/watch?v=…"><button data-act="savelink">${m.yt?"Trocar link":"Publicar link"}</button></div><div class="olm"></div></div>`
  :m.yt||m.fb||m.rede?"":`<div class="lbx"><b>Vídeo original não encontrado.</b> Conhece o link no YouTube? Envie para a moderação conferir.<div class="in"><input class="ol" placeholder="https://youtube.com/watch?v=…"><button data-act="savelink">Enviar para a moderação</button></div><div class="olm"></div></div>`;
// vídeo do X recortado do post (o X não entrega mais o arquivo do vídeo desde 12/2026)
const xRecortado=m=>!!(m.rede&&m.rede.tipo==="x"&&!m.mp4&&!m.yt);
// para todo mundo: por que este vídeo aparece diferente; a resposta vem sempre fechada e só abre com o clique (o recorte se ajusta no painel, em Editar)
const xAviso=m=>xRecortado(m)?`<details class="xav"><summary>${icon("alert","in")}Por que este vídeo aparece assim?</summary>
  <p>Este vídeo é de um post do X (antigo Twitter). Desde dezembro de 2026, o X não deixa mais outros sites tocarem só o arquivo do vídeo: ele só libera o post completo. Por isso o museu mostra o post oficial do X atrás do player, com o texto e as bordas escondidos, e você vê apenas o vídeo.</p>
  <p>O play, o volume e a barra de tempo são os do próprio X. Se o vídeo não aparecer, o post pode ter sido apagado ou estar fora do ar: <a href="${escapeHtml(m.rede.url)}" target="_blank" rel="noopener">ver o post no X ↗</a></p></details>`:"";
// o recortador (recorte-x.js) só é baixado quando alguém vai usar; mesma versão (?v=) deste arquivo
let recorteXPronto=null;
function carregarRecorteX(){if(window.RecorteX)return Promise.resolve();
  return recorteXPronto=recorteXPronto||new Promise((ok,erro)=>{const eu=document.querySelector('script[src*="viewer.js"]'),q=eu&&eu.src.includes("?")?"?"+eu.src.split("?")[1]:"";
    const l=document.createElement("link");l.rel="stylesheet";l.href="/recorte-x.css"+q;document.head.append(l);
    const s=document.createElement("script");s.src="/recorte-x.js"+q;s.onload=ok;s.onerror=()=>{recorteXPronto=null;s.remove();erro(new Error("não carregou"))};document.head.append(s)})}
// comentários dos vídeos (comentarios-video.js + .css): baixados quando um vídeo abre
let cvPronto=null;
function carregarComentariosVideo(){if(window.ComentariosVideo)return Promise.resolve();
  return cvPronto=cvPronto||new Promise((ok,erro)=>{const eu=document.querySelector('script[src*="viewer.js"]'),q=eu&&eu.src.includes("?")?"?"+eu.src.split("?")[1]:"",falhou=x=>()=>{cvPronto=null;x.remove();erro(new Error("não carregou"))};
    const l=document.createElement("link");l.rel="stylesheet";l.href="/comentarios-video.css"+q;l.onerror=falhou(l);
    l.onload=()=>{const s=document.createElement("script");s.src="/comentarios-video.js"+q;s.onload=ok;s.onerror=falhou(s);document.head.append(s)};document.head.append(l)})}
// texto do meme em qualquer player: o que cabe em 3 linhas no celular (no computador, 2 linhas largas mostram o mesmo tanto; coluna estreita, 3), com "ver mais" e "ver menos" (o botão só aparece quando sobra texto: ajustarTexto).
// antes = o que vem na mesma linha, antes do texto (o nome e o título, no Nãostagram)
const descTxt=(m,antes="")=>`<span class="dsc">${antes}${escapeHtml(m.d||"")}</span><button type="button" class="dsc-b" aria-expanded="false" hidden>ver mais</button>`;
function ajustarTexto(el){el.querySelectorAll(".dsc:not(.tudo)").forEach(t=>{t.classList.toggle("larga",t.clientWidth>480);t.nextElementSibling.hidden=t.scrollHeight<=t.clientHeight+2})}
function ligarTexto(el){el.querySelectorAll(".dsc-b").forEach(b=>b.addEventListener("click",ev=>{ev.stopPropagation();const t=b.previousElementSibling,on=t.classList.toggle("tudo");
  b.textContent=on?"ver menos":"ver mais";b.setAttribute("aria-expanded",on);if(VW&&VW.fit)VW.fit();if(!on)b.scrollIntoView({block:"nearest"})}));ajustarTexto(el)}

// ---- notas: estrelas (2004–2009) ou curtidas (2010+) ----
function ratingHTML(e,tot,mine){
  if(e<=2){const avg=tot.n?tot.sum/tot.n:0,shown=mine.s||Math.round(avg);
    return`<div class="stars s${e}" data-stars>${[1,2,3,4,5].map(i=>`<button data-star="${i}" class="${i<=shown?"on":""}" title="${["Ruim","Mais ou menos","Bom","Muito bom","Excelente!"][i-1]}">${icon("star")}</button>`).join("")}<small>${tot.n?`${fmt(tot.n)} avaliaç${tot.n>1?"ões":"ão"}${tot.local?"":` · média ${avg.toFixed(1).replace(".",",")}`}`:"Seja o primeiro a avaliar"}${mine.s?" · sua nota: "+mine.s:""}</small></div>`}
  const pct=tot.up+tot.down?tot.up/(tot.up+tot.down)*100:0;
  if(e===3)return`<div class="lk3"><button data-like="1" class="${mine.v===1?"on":""}">${icon("thumbUp")}Gostei</button><button data-like="-1" class="${mine.v===-1?"on":""}">${icon("thumbDown")}</button><span class="bar"><i style="width:${pct}%"></i></span><small>${fmt(tot.up)} curtida${tot.up===1?"":"s"}, ${fmt(tot.down)} não curti${tot.down===1?"u":"ram"}</small></div>`;
  if(e===4)return`<div class="lk4"><button data-like="1" class="${mine.v===1?"on":""}">${icon("thumbUp")}<span>${fmt(tot.up)}</span></button><button data-like="-1" class="${mine.v===-1?"on":""}">${icon("thumbDown")}<span>${fmt(tot.down)}</span></button><span class="bar"><i style="width:${pct}%"></i></span></div>`;
  return`<div class="lk5"><button data-like="1" class="${mine.v===1?"on":""}">${icon("thumbUp")}<span>${short(tot.up)}</span></button><i></i><button data-like="-1" class="${mine.v===-1?"on":""}">${icon("thumbDown")}</button></div>`;
}

// ---- página do vídeo por época ----
function videoPage(m,rel){
  const e=vEra(m.y),T=escapeHtml(m.t),pl=playerHTML(m,true);
  const vw=`<span class="vwc" data-views></span>`;
  if(e===0)return`<div class="xp">
    <div class="xpw wmp"><div class="xtb"><span>${icon("video","xi")}${escapeHtml(m.id)}.wmv - Reprodutor de Mídia Perdida</span><span class="xc"><i>_</i><i>□</i><b data-act="close">✕</b></span></div>
      <div class="xmn"><span>Arquivo</span><span>Exibir</span><span>Reproduzir</span><span>Ferramentas</span><span>Ajuda</span><span class="xctl">${ctlBtns(m)}</span></div>
      <div class="xbody">${pl}</div>
      <div class="xinfo"><h2>${T}</h2><p>${descTxt(m)}</p><div class="xmeta">Recebido por e-mail em ${dNum(m)} · ${escapeHtml(m.c)} · ${vw}</div>
        <div class="xrt"><b>Gostou? Dê sua nota antes de encaminhar para 10 amigos:</b><div data-rt></div><button class="xsh" data-act="share">${icon("mail","in")}Encaminhar link</button></div>${linkBox(m)}${btns(m.y)}${naoAbre(m)}</div></div>
    <div class="xtask"><span class="xstart">iniciar</span><span class="xt on">${icon("video","xi")}Reprodutor de Mídia Perdida</span><span class="xtray">${icon("culture","xi")}Conectado a 52,0 Kbps <b data-clock></b></span></div></div>`;
  const chan=(k)=>{
    if(k===1)return`<div class="cb1"><img src="${avSrc(m)}" alt=""><div><small>De:</small> <a>${canal(m)}</a><br><small>Adicionado: ${dExt(m)}</small><br><span class="vs1">${icon("check","in")}Inscrito</span></div><p>${descTxt(m)}</p><dl><dt>Categoria:</dt><dd><a>${escapeHtml(m.c)}</a></dd><dt>Tags:</dt><dd><a>meme</a> <a>${m.y}</a> <a>viral</a> <a>naosalvo</a></dd></dl></div>`;
    if(k===2)return`<div class="cb2"><div class="r"><img src="${avSrc(m)}" alt=""><div><a>${canal(m)}</a><small>${dNum(m)}</small></div><span class="vs2">${icon("check","in")}Inscrito</span></div><p>${descTxt(m)}</p></div>`;
  };
  if(e===1)return`<div class="ytp e1">${headBar(1,m)}<div class="yc"><main><h1>${T}</h1>${pl}
    <div class="ub1"><div data-rt></div><div class="vw1">Exibições: <b>${vw}</b></div></div>
    <div class="tabs1"><a href="#" data-act="share">Compartilhar</a><a>Favoritos</a><a>Adicionar a listas</a><a>Sinalizar</a></div>${chan(1)}${linkBox(m)}${btns(m.y)}${naoAbre(m)}</main></div></div>`;
  if(e===2)return`<div class="ytp e2">${headBar(2,m)}<div class="yc"><main><h1>${T}</h1>${pl}
    <div class="ub2"><div data-rt></div><div class="vw2">${vw}</div></div>
    <div class="tabs2"><a>${icon("heart","in")}Favorito</a><a href="#" data-act="share">${icon("share","in")}Compartilhar</a><a>Listas de reprodução</a><a>Sinalizar</a></div>${chan(2)}${linkBox(m)}${btns(m.y)}${naoAbre(m)}</main></div></div>`;
  if(e===3)return`<div class="ytp e3">${headBar(3,m)}<div class="yc"><main><h1>${T}</h1>${pl}
    <div class="ub3"><div class="cr"><img src="${avSrc(m)}" alt=""><a>${canal(m)}</a><span class="vs3">${icon("check","in")}Inscrito</span></div><div class="vw3">${vw}</div></div>
    <div class="ac3"><div data-rt></div><span class="a">Adicionar a</span><span class="a" data-act="share" role="button" tabindex="0">Compartilhar</span></div>
    <div class="ds3"><b>Enviado em ${dExt(m)}</b><p>${descTxt(m)}</p><small>Categoria: <a>${escapeHtml(m.c)}</a></small></div>${linkBox(m)}${btns(m.y)}${naoAbre(m)}</main></div></div>`;
  if(e===4)return`<div class="ytp e4">${headBar(4,m)}<div class="yc"><main>${pl}<h1>${T}</h1>
    <div class="ub4"><div class="cr"><img src="${avSrc(m)}" alt=""><div><a>${canal(m)}</a></div><span class="vs4">${icon("check","in")}Inscrito</span></div><div class="vw4">${vw}</div></div>
    <div class="ac4"><span data-act="share" role="button" tabindex="0">${icon("share","in")}Compartilhar</span><span>${icon("more","in")}Mais</span><div data-rt></div></div>
    <div class="ds4"><b>Publicado em ${dExt(m)}</b><p>${descTxt(m)}</p><small>Categoria <a>${escapeHtml(m.c)}</a></small></div>${linkBox(m)}${btns(m.y)}${naoAbre(m)}</main></div></div>`;
  return`<div class="ytp e5">${headBar(5,m)}<div class="yc"><main>${pl}<h1>${T}</h1>
    <div class="ub5"><div class="cr"><img src="${avSrc(m)}" alt=""><div><a>${canal(m)} ${icon("check","vf")}</a></div><span class="vs5">${icon("bell","in")}Inscrito</span></div><div class="ac5"><div data-rt></div><span class="p" data-act="share" role="button" tabindex="0">${icon("share","in")}Compartilhar</span><span class="p">${icon("more","in")}</span></div></div>
    <div class="ds5"><b>${vw} ${ago(m.y)}</b> <span class="tg">#${escapeHtml(m.c.toLowerCase())} #meme #${m.y}</span><p>${descTxt(m)}</p></div>${linkBox(m)}${btns(m.y)}${naoAbre(m)}</main></div></div>`;
}

// ---- vídeos verticais (2020+): visual de app de vídeo curto ----
// Shorts do YouTube (vídeo em pé): mesmo que o meme seja antigo, o vídeo é vertical, então abre no visual de vídeo curto.
// Lista conferida em /shorts/<id> (200 = é Short); vídeos novos são detectados na hora pela miniatura em proporção original.
const YT_VERTICAIS=new Set(["-3eGe6azSOA", "-GwuMvoEjBc", "0IWjopqBkIQ", "0KoFxC7BhRk", "0Kt6FPWTMEQ", "0YbwuCyX1OM", "2tqljFkY-BE", "4UGBvNHcOm4", "8A0urVkQisk", "8xuiT9cDLOo", "9FskwvMUrWQ", "A9W_fSG-ELA", "J1nSi5_W_8I", "LvDxCC4_jyY", "MUSYpLp1kas", "Nu1cge6dt2E", "OATq8YrIz-c", "PaQEmE0R8PA", "RHJ1wFUzHaM", "RKdQavGLvXU", "X6oC-BKHFLA", "b6q3d75osGE", "b7pXupS6T9c", "glM4VqA2LIs", "j-WjW9XjK04", "k4-eoo-V2jQ", "mgNIqM77Llo", "oodMuQ6rq-8", "rlXUSm_Y8BU", "vJZn983p_ow", "yRa8hzfj9_0", "zU85gkaX9-E"]);
const VERT_CACHE=(()=>{try{return JSON.parse(localStorage.getItem("ns_vert")||"{}")||{}}catch(e){return{}}})();
// vertical escolhido no painel (vertFixo true/false) manda; sem escolha: Shorts conhecidos, cache da detecção e,
// para TikTok e Reels do Instagram, sempre em pé
function marcarVertical(m){if(!m||m.tipo==="foto")return m;
  if(m.vertFixo===true){m.vert=true;return m}if(m.vertFixo===false){delete m.vert;return m}
  if(m.mp4&&m.mp4.alt>m.mp4.larg){m.vert=true;return m}
  if(m.rede&&(m.rede.tipo==="tiktok"||(m.rede.tipo==="instagram"&&/\/reel\//.test(m.rede.url)))){m.vert=true;return m}
  if(m.yt&&!m.fb&&(YT_VERTICAIS.has(m.yt)||VERT_CACHE[m.yt]===1))m.vert=true;return m}
// a miniatura "oardefault" só existe para Shorts e vem em pé (1080×1920); vídeo comum dá 404
function detectarVertical(yt){return new Promise(ok=>{const i=new Image();let fim=false;const r=v=>{if(fim)return;fim=true;ok(v)};
  i.onload=()=>r(i.naturalHeight>i.naturalWidth);i.onerror=()=>r(false);setTimeout(()=>r(null),2500);i.src=`https://i.ytimg.com/vi/${yt}/oardefault.jpg`}).then(v=>{
  if(v===true){VERT_CACHE[yt]=1;try{localStorage.setItem("ns_vert",JSON.stringify(VERT_CACHE))}catch(e){}}return v})}
if(typeof filtrarAla==="function")filtrarAla(); // ala LGBTQIAPN+: só os memes dela
if(typeof MEMES!=="undefined")MEMES.forEach(marcarVertical);
// cada vídeo curto abre com a cara de um app: antes de 2020 é o Shorts (o vídeo é um Short do YouTube); depois, TikTok, Reels, Shorts ou Kwai
// cada vídeo em pé abre com a cara de um app que existia no ano dele (e que já aceitava vídeo em pé):
// até 2013 o vídeo chegava encaminhado no WhatsApp; Snapchat (2014+), musical.ly (2016–2017), Stories do Instagram (2016+),
// TikTok (2018+), Kwai (2019+), Reels (2020+) e Shorts (2021+). Quem assiste já segue o perfil (Inscrito/Seguindo).
const APPS_CURTOS={
  zap:{top:`<span class="tkt tkt-logo"><b>WhatSalvo</b><span class="tkz">Família ❤</span></span>`,seguir:"Contato não salvo",tag:"#encaminhado"},
  snap:{top:`<span class="tkt tkt-logo"><i class="tk-fant" aria-hidden="true"></i><b>Stories</b></span>`,seguir:"Amigo",tag:"#snap"},
  musically:{top:`<span class="tkt tkt-logo"><b>musicalvo.ly</b></span>`,seguir:"Seguindo",tag:"#musicalvoly"},
  stories:{top:`<span class="tkt tkt-logo"><b>Nãostagram</b><span class="tkz">Stories Não Salvos</span></span>`,seguir:"Seguindo",tag:"#storiesnaosalvos"},
  tiktok:{top:`<span class="tkt"><b>Para você</b><span>Seguindo</span></span>`,seguir:"Seguindo",tag:"#fyp"},
  reels:{top:`<span class="tkt tkt-logo"><b>Réus</b></span>`,seguir:"Seguindo",tag:"#reus"},
  shorts:{top:`<span class="tkt tkt-logo"><svg class="tk-sem" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="11.5"/><path class="pl" d="M11 8.8v10.4l8.5-5.2z"/><path d="M6 6l16 16"/></svg><b>SemShorts</b></span>`,seguir:"Inscrito",tag:"#semshorts"},
  kwai:{top:`<span class="tkt tkt-logo"><b>kwase</b></span>`,seguir:"Seguindo",tag:"#kwase"}
};
const APPS_DO_ANO=y=>y<2014?["zap"]:y<2016?["snap"]:y<2018?["snap","musically","stories"]:y<2019?["tiktok","stories"]:y<2020?["tiktok","kwai","stories"]:y<2021?["tiktok","kwai","reels"]:["tiktok","reels","shorts","kwai"];
// vídeo que veio do TikTok ou de um Reel abre com a cara do próprio app de onde ele saiu; os outros sorteiam um app da época a cada vez
function appCurto(m){if(m.rede&&m.rede.tipo==="tiktok")return"tiktok";if(m.rede&&m.rede.tipo==="instagram")return"reels";if(!m.__app)m.__app=sortear(APPS_DO_ANO(parseInt(m.y)||2021),"curto");return m.__app}
function shortPage(m){
  const T=escapeHtml(m.t),pl=playerHTML(m,true),c=canal(m),h="@"+(("naosalvo").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9_.]+/g,""));
  const ak=appCurto(m),A=APPS_CURTOS[ak];
  const x=`<button class="vx" data-act="close" title="Fechar (Esc)">${icon("xmark")}</button>`,snd=ctlBtns(m);
  return`<div class="tkp tk-${ak}"><header class="tkh">${A.top}<div class="lk">${snd}${x}</div></header>
    <div class="tkw"><div class="tkv">${pl}
      <div class="tko"><b>${escapeHtml(h)}</b><p>${T}</p><small>♫ som original · ${c}</small></div>
      <div class="tkr"><span class="tka"><img src="${avSrc(m)}" alt=""><i>+</i></span><div data-rt></div><button type="button" class="tki tkc-b" data-act="coment" aria-label="Comentários">${icon("comment")}<small></small></button><span class="tki" data-act="share" role="button" tabindex="0">${icon("share")}<small>Compartilhar</small></span></div></div>
      <div class="tkd"><div class="tkc"><img src="${avSrc(m)}" alt=""><div><b>${c}</b><small>${escapeHtml(h)} · ${dNum(m)}</small></div><span class="tkf">${A.seguir}</span></div>
        <h1>${T}</h1><p>${descTxt(m)}</p><div class="tg">#${escapeHtml(m.c.toLowerCase())} #meme #${m.y} ${A.tag}</div><div class="vwc5"><span data-views></span></div>${btns(m.y)}${naoAbre(m)}</div></div></div>`;
}

// ícone de comentar das redes de foto: leva para a caixa de comentário
const coment=()=>`<i data-act="coment" role="button" tabindex="0" title="Comentar" aria-label="Comentar">${icon("comment")}</i>`;
// compartilhar nas redes de foto (abre o mesmo menu dos vídeos): só o ícone, ou o ícone com o nome no estilo do botão de curtir da rede
const compart=txt=>txt?`<button type="button" class="plk psh" data-act="share">${icon("share")}${txt}</button>`:`<i class="psh" data-act="share" role="button" tabindex="0" title="Compartilhar" aria-label="Compartilhar">${icon("share")}</i>`;
// ---- página da foto por rede social ----
function photoPage(m,rel){
  const k=redeFoto(m),T=escapeHtml(m.t);
  const photoCredit=m=>m.credit?`<small class="pcred">Imagem: <a href="${escapeHtml(m.credit.url)}" target="_blank" rel="noopener">${escapeHtml(m.credit.by)}</a> · direitos dos autores originais</small>`:"";
  const img=m.img?`<img class="pimg" src="${escapeHtml(m.img)}" alt="${T}" referrerpolicy="no-referrer">${photoCredit(m)}`:`<div class="pimg ph" style="background:${vpGrad(m.t)}">${m.art||""}<small>foto do acervo</small></div>`;
  const x=`<button class="vx" data-act="close" title="Fechar (Esc)">${icon("xmark")}</button>`;
  if(k==="fotolog")return`<div class="pg fotolog"><header><b class="fl">nãotolog</b><span>${CANAL.toLowerCase().replace(" ","")}</span>${x}</header>
    <div class="flw"><main><div class="fr">${img}</div><h2>${T}</h2><p class="fx">${descTxt(m)}<i class="fxi">~*~ postado em ${dNum(m)} ~*~ flash no espelho não ~*~</i></p>
      <div class="gb"><h4>livro de visitas</h4><div class="pac"><div data-like-photo></div>${compart("Compartilhar este flog")}</div><div class="cmt" data-cmts></div></div>${btns(m.y)}</main></div></div>`;
  if(k==="orkut")return`<div class="pg orkut"><header><b class="ok">nãorkut</b><nav><a>Início</a><a href="#" data-act="perf">Perfil</a><a>Recados</a><a>Amigos</a><a>Comunidades</a></nav>${x}</header>
    <div class="okw"><aside class="okp"><img src="${AV}" alt=""><b>${CANAL}</b><small>masculino, enrolado, Brasil</small><a>recados</a><a>fotos</a><a>vídeos</a><a>depoimentos</a></aside>
    <main><div class="okb">Início › ${CANAL} › Álbuns › Memes ${m.y}</div><h2>${T}</h2><div class="okn"><a data-vs-ant>« anterior</a><span>foto 1 de ${relList(rel,12).length+1}</span><a data-vs-prox>próxima »</a></div><div class="okf">${img}</div><p>${descTxt(m)}</p><div class="pac"><div data-like-photo></div>${compart("Compartilhar")}</div>
      <div class="okc"><h4>comentários <span data-ncm></span></h4><div class="cmt" data-cmts></div></div>${btns(m.y)}</main></div></div>`;
  if(k==="tumblr")return`<div class="pg tumblr"><header><b class="tl">t</b><div class="sr"><input placeholder="Pesquisar no Tumblr"></div>${x}</header>
    <div class="tw"><main><div class="tpost"><img class="tav" src="${AV}" alt=""><div class="tc"><div class="tth"><b>naosalvo</b><span>Seguindo</span></div>${img}<div class="tcap"><b>${T}</b><p>${descTxt(m)}</p><small>#meme #${m.y} #brasil #naosalvo</small></div>
      <div class="tf"><span data-notes></span><div class="ti">${compart()}${coment()}<i>${icon("reblog")}</i><div data-like-photo></div></div></div><div class="cmt" data-cmts></div></div></div>${btns(m.y)}</main></div></div>`;
  const RL=(n,c)=>relList(rel,n).map(r=>`<a class="ri ${c}" href="#" data-id="${escapeHtml(r.id)}" title="${escapeHtml(r.t)}">${thumb(r,"pth")}<b>${escapeHtml(r.t)}</b></a>`).join("");
  const nv=Math.max(12,Math.round((m.saves||100)*4.2));
  if(k==="flogao")return`<div class="pg flogao"><header><b class="fgl">flog<span>não</span></b><span class="fgu">flognao.com.br/naosalvo</span><span class="fgp">PLUS</span>${x}</header>
    <div class="fgw"><main><div class="fgd">${dNum(m)} · foto do dia</div><div class="fgf">${img}</div><h2>${T}</h2><p>${descTxt(m)}</p><div class="fgv"><span>${fmt(nv)} visitas hoje</span><div class="pac"><div data-like-photo></div>${compart("Compartilhar")}</div></div>
      <div class="fgr"><h4>recados</h4><div class="cmt" data-cmts></div></div>${btns(m.y)}</main>
      <aside><img src="${AV}" alt=""><b>naosalvo</b><small>Brasil · online agora</small><h5>flogs favoritos</h5><div class="fgg">${RL(6,"fgi")}</div></aside></div></div>`;
  if(k==="flickr")return`<div class="pg flickr"><header><b class="fkl"><svg viewBox="0 0 46 28" aria-hidden="true"><circle cx="11" cy="11" r="8.5" fill="#ffb01f"/><path d="M27 3l3 4M34 1v5" stroke="#8fd3e8" stroke-width="2" stroke-linecap="round"/><circle cx="33" cy="18" r="8.5" fill="#2bb3d6"/></svg>flicou</b><nav><a href="#" data-act="perf">Você</a><a>Explorar</a><a>Grupos</a></nav><div class="sr"><input placeholder="Pesquisar fotos"></div>${x}</header>
    <div class="fks">${img}</div>
    <div class="fkw"><main><div class="fka"><img src="${AV}" alt=""><div><b>${T}</b><small>por <u>${CANAL}</u></small></div></div><p>${descTxt(m)}</p>
      <div class="fkn"><span><b>${fmt(nv)}</b> visualizações</span><div class="pac"><div data-like-photo></div>${compart("Compartilhar")}</div><span>Tirada em ${dNum(m)}</span></div>
      <div class="fkt"><h4>Tags</h4><span>meme</span><span>${m.y}</span><span>brasil</span><span>${escapeHtml((m.c||"humor").toLowerCase())}</span></div>
      <div class="fkc"><h4>Comentários <span data-ncm></span></h4><div class="cmt" data-cmts></div></div>${btns(m.y)}</main>
      <aside><h5>Mais fotos de ${CANAL}</h5><div class="fkg">${RL(9,"fki")}</div></aside></div></div>`;
  if(k==="weheartit")return`<div class="pg weheartit"><header><b class="whl">we lost <svg viewBox="0 0 30 26" role="img" aria-label="coração partido"><path d="M14 24C6 18 1 13.5 1 8a6.5 6.5 0 0 1 12-3.5l-2.5 5 4 4-3 4.5z"/><path transform="translate(2.5 1.5) rotate(7 20 12)" d="M15 24c8-6 13-10.5 13-16A6.5 6.5 0 0 0 15.5 4.500l-2.5 5 4 4-3 4.5z"/></svg> it</b><div class="sr"><input placeholder="Buscar imagens"></div><nav><a>Início</a><a>Coleções</a></nav>${x}</header>
    <div class="whw"><main><div class="whc">${img}<div class="whb"><div data-like-photo></div>${compart()}</div></div>
      <div class="whx"><div class="wha"><img src="${AV}" alt=""><div><b>naosalvo</b><small>postou em ${dNum(m)}</small></div></div><h2>${T}</h2><p>${descTxt(m)}</p>
      <div class="wht"><span>#meme</span><span>#brasil</span><span>#${m.y}</span><span>#lol</span></div>
      <div class="whm"><h4>Comentários <span data-ncm></span></h4><div class="cmt" data-cmts></div></div>${btns(m.y)}</div></main>
      <aside><h5>Mais imagens como esta</h5><div class="whg">${RL(8,"whi")}</div></aside></div></div>`;
  if(k==="pinterest")return`<div class="pg pinterest"><header><b class="pnl"><i>${icon("bookmark","in")}</i></b><nav><a class="on">Início</a><a>Explorar</a></nav><div class="sr"><input placeholder="Pesquisar"></div>${x}</header>
    <div class="pnw"><article><div class="pni">${img}</div><div class="pnx"><div class="pnt">${compart()}<span>${icon("more","in")}</span><b class="pns">Salvar</b></div>
      <h2>${T}</h2><p>${descTxt(m)}</p><div class="pna"><img src="${AV}" alt=""><div><b>${CANAL}</b><small>${fmt(nv)} seguidores</small></div><span class="pnf">Seguir</span></div>
      <div class="pnr"><div data-like-photo></div><span>Salvo na pasta <b>Memes BR ${m.y}</b></span></div>
      <div class="pnc"><h4>Comentários <span data-ncm></span></h4><div class="cmt" data-cmts></div></div>${btns(m.y)}</div></article>
      <h5>Mais ideias para você</h5><div class="png">${RL(10,"pnm")}</div></div></div>`;
  const old=k==="ig15";
  return`<div class="pg ig ${old?"ig15":"ig16"}"><header><b class="igl">Nãostagram</b><div class="sr"><input placeholder="Pesquisar"></div><div class="lk">${icon("heart","in")}<i class="pfi" data-act="perf" role="button" tabindex="0" title="${perfTxt("Entrar")}">${icon("user","in")}</i>${x}</div></header>
    <div class="igw"><article><div class="igh"><img src="${AV}" alt=""><b>naosalvo</b>${old?`<span class="igt">${ago(m.y).replace("há ","")}</span>`:`<i>${icon("more","in")}</i>`}</div>${img}
      <div class="igb"><div data-like-photo></div>${coment()}${compart()}${old?"":`<i class="bm">${icon("bookmark")}</i>`}</div>
      <div class="igc"><b data-likes></b><p>${descTxt(m,`<b>naosalvo</b> ${T} — `)}</p><div class="cmt" data-cmts></div><small>${old?"":ago(m.y).toUpperCase()}</small></div>${btns(m.y)}</article></div></div>`;
}


// texto do botão de curtir de cada rede de fotos (Instagram e Tumblr: só o coração)
function fotoCurtir(k,on,n){const t={fotolog:[on?"Flog favoritado":"Favoritar este flog",` (${fmt(n)})`],flogao:[on?"Favoritado":"Favoritar este flognão",` (${fmt(n)})`],orkut:[on?"Você curtiu":"Curtir",` · ${fmt(n)}`],
  flickr:[on?"Nos seus favoritos":"Favoritar",` · ${fmt(n)}`],weheartit:[on?"Você curtiu":"Curtir",` · ${fmt(n)}`],pinterest:[on?"Você reagiu":"Reagir",` · ${fmt(n)}`]}[k];return t?`<span>${t[0]}${t[1]}</span>`:""}
// ---- comentários da comunidade nas fotos ----
const CMT_TXT={
  fotolog:{ph:"Assine o livro de visitas…",bt:"assinar",vazio:"Ninguém assinou ainda. Seja o primeiro!",li:c=>`<b>${escapeHtml(c.autor)}</b> disse: ${escapeHtml(c.texto)} <small>${cmtData(c.em,"fotolog")}</small>`},
  orkut:{ph:"escreva um comentário…",bt:"postar comentário",vazio:"nenhum comentário ainda",li:c=>`<b>${escapeHtml(c.autor)}:</b> ${escapeHtml(c.texto)} <small>${cmtData(c.em,"orkut")}</small>`},
  tumblr:{ph:"Responder…",bt:"Responder",vazio:"Nenhuma resposta ainda.",li:c=>`<b>${escapeHtml(c.autor)}</b> ${escapeHtml(c.texto)}`},
  flogao:{ph:"Deixe seu recado…",bt:"enviar recado",vazio:"Nenhum recado ainda. Seja o primeiro!",li:c=>`<b>${escapeHtml(c.autor)}:</b> ${escapeHtml(c.texto)} <small>${cmtData(c.em,"fotolog")}</small>`},
  flickr:{ph:"Adicione um comentário",bt:"Comentar",vazio:"Ninguém comentou ainda.",li:c=>`<b>${escapeHtml(c.autor)}</b> ${escapeHtml(c.texto)} <small>${cmtData(c.em,"fotolog")}</small>`},
  weheartit:{ph:"Escreva algo bonito…",bt:"Enviar",vazio:"Nenhum comentário ainda.",li:c=>`<b>${escapeHtml(c.autor)}</b> ${escapeHtml(c.texto)}`},
  pinterest:{ph:"Adicionar um comentário",bt:"Publicar",vazio:"Nenhum comentário ainda. Comece a conversa!",li:c=>`<b>${escapeHtml(c.autor)}</b> ${escapeHtml(c.texto)}`},
  ig:{ph:"Adicione um comentário…",bt:"Publicar",vazio:"",li:c=>`<b>${escapeHtml(c.autor)}</b> ${escapeHtml(c.texto)}`}
};
function cmtData(em,k){if(!em)return"";const d=new Date(em);if(isNaN(d))return"";return k==="orkut"?`(${d.toLocaleDateString("pt-BR")} ${d.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})})`:d.toLocaleDateString("pt-BR")}
function localCmts(id){NS.cmts=NS.cmts||{};return NS.cmts[id]||(NS.cmts[id]=[])}
async function loadCmts(id){const d=await apiGet("/api/comentarios?id="+encodeURIComponent(id));return d&&Array.isArray(d.itens)?d.itens:null}
// excluir: quem escreveu, moderação ou admin (o servidor decide e manda pode_apagar). Sessão por cookie + X-CSRF.
async function apagarCmt(id){
  const r=await fetch("/api/comentarios/"+encodeURIComponent(id),{method:"DELETE",credentials:"same-origin",headers:{"X-CSRF":(typeof SESSAO!=="undefined"&&SESSAO&&SESSAO.csrf)||""}});
  const j=await r.json().catch(()=>null);if(!r.ok)throw Object.assign({},j||{},{status:r.status});return j}
// editar: só quem escreveu (o servidor manda pode_editar e confere de novo)
async function editarCmt(id,texto){
  const r=await fetch("/api/comentarios/"+encodeURIComponent(id),{method:"PATCH",credentials:"same-origin",headers:{"content-type":"application/json","X-CSRF":(typeof SESSAO!=="undefined"&&SESSAO&&SESSAO.csrf)||""},body:JSON.stringify({texto})});
  const j=await r.json().catch(()=>null);if(!r.ok)throw Object.assign({},j||{},{status:r.status});return j}
function initComments(el,m){
  const box=el.querySelector("[data-cmts]");if(!box)return;
  if(semVoto(m)){box.innerHTML=`<div class="ce cdo-off-txt">${icon("care","in")}Comentários desativados neste meme (selo de cuidado).</div>`;return}
  const k0=redeFoto(m),k=k0==="ig15"?"ig":k0,T=CMT_TXT[k];let list=localCmts(m.id).slice(),online=false;
  const render=()=>{const ncm=el.querySelector("[data-ncm]");if(ncm)ncm.textContent=list.length?`(${list.length})`:"";
    const me=meuApelido(),f0=box.querySelector(".cf [name=t]"),foco=f0&&document.activeElement===f0,txt=f0?f0.value:""; // a lista chegou do servidor: não perde o que a pessoa já escrevia
    box.innerHTML=`<div class="cl">${list.length?list.map((c,i)=>`<div class="ci"><span class="cmt-t">${T.li(c)}${c.editado?" <small>(editado)</small>":""}</span>${c.pode_editar&&c.id!=null?`<button type="button" class="cx" data-ce="${i}" aria-label="Editar o seu comentário">editar</button>`:""}${c.pode_apagar&&c.id!=null?`<button type="button" class="cx" data-cx="${i}" aria-label="Excluir o comentário de ${escapeHtml(c.autor)}">excluir</button>`:""}</div>`).join(""):T.vazio?`<div class="ce">${T.vazio}</div>`:""}</div>
      <form class="cf" autocomplete="off"><input class="ch" name="bot-field" tabindex="-1" aria-hidden="true">
       ${k==="fotolog"||k==="orkut"||k==="flogao"?`<textarea name="t" rows="2" maxlength="300" placeholder="${T.ph}"></textarea>`:`<input name="t" maxlength="300" placeholder="${T.ph}">`}
       <button type="submit">${T.bt}</button></form>
      <div class="cn">${me?`comentando como <b>${escapeHtml(me)}</b>`:`<a href="#" data-act="login">entre na sua conta</a> para comentar`}</div>`;
    const f=box.querySelector(".cf");if(txt)f.t.value=txt;if(foco)f.t.focus({preventScroll:true});
    f.onsubmit=async ev=>{ev.preventDefault();const t=f.t.value.trim();if(!t)return;
      if(!temConta()){needAccount("comentar");return}
      const btn=f.querySelector("button");btn.disabled=true;
      let r=null;
      try{
        if(typeof postComSessao==="function"){
          r=await postComSessao("/api/comentarios",{id:m.id,texto:t,"bot-field":f["bot-field"].value});
        }else{
          r=await apiPost("/api/comentarios",{id:m.id,texto:t,"bot-field":f["bot-field"].value});
        }
      }catch(e){
        if(e&&e.status===401){btn.disabled=false;needAccount("comentar");return}
        toast((e&&e.erro)||"Não foi possível enviar o comentário.",3200);
      }
      btn.disabled=false;
      const c=r&&r.texto?r:{autor:meuApelido(),texto:t,em:new Date().toISOString(),local:true};
      if(!r){localCmts(m.id).push(c);nsSave()}
      list.push(c);sndPop();f.t.value="";render();const nf=box.querySelector(".cf [name=t]");nf&&nf.focus();
      const cl=box.querySelector(".cl");cl.scrollTop=cl.scrollHeight;
      if(!r)toast("Comentário salvo neste navegador. Ele vai para todos quando o site estiver no ar.",3200);};
    const lg=box.querySelector('[data-act="login"]');if(lg)lg.onclick=e=>{e.stopPropagation();openSignup()};
    // editar: o texto vira um campo na própria lista; Esc ou "cancelar" desfaz
    box.querySelectorAll("[data-ce]").forEach(b=>b.onclick=e=>{e.stopPropagation();const c=list[+b.dataset.ce],i=b.closest(".ci");if(!c)return;
      i.classList.add("mexe");i.innerHTML=`<form class="cmt-ed"><input name="t" maxlength="300" aria-label="Editar o comentário"><button type="submit">salvar</button><button type="button">cancelar</button></form>`;
      const g=i.firstElementChild;g.t.value=c.texto;g.t.focus({preventScroll:true});g.lastElementChild.onclick=ev=>{ev.stopPropagation();render()};
      g.addEventListener("keydown",ev=>{if(ev.key==="Escape"){ev.stopPropagation();render()}});
      g.onsubmit=async ev=>{ev.preventDefault();const t=g.t.value.trim();if(!t)return;const bt=g.querySelector("[type=submit]");bt.disabled=true;
        try{const r=await editarCmt(c.id,t);c.texto=r.texto;c.editado=r.editado;render()}
        catch(er){bt.disabled=false;toast(er&&er.status===401?"Entre na sua conta para editar.":(er&&er.erro)||"Não foi possível salvar o comentário.",3200)}}});
    // 1º clique arma ("confirmar?") por 4 s; o 2º exclui. Sem confirm() do navegador, que trava a página.
    box.querySelectorAll("[data-cx]").forEach(b=>b.onclick=async e=>{e.stopPropagation();const c=list[+b.dataset.cx];if(!c)return;
      if(!b.dataset.armado){b.dataset.armado="1";b.textContent="confirmar?";b.classList.add("armado");clearTimeout(b._t);
        b._t=setTimeout(()=>{if(b.isConnected){delete b.dataset.armado;b.textContent="excluir";b.classList.remove("armado")}},4000);return}
      clearTimeout(b._t);b.disabled=true;
      try{await apagarCmt(c.id);list=list.filter(x=>x!==c);render();toast("Comentário excluído.")}
      catch(er){b.disabled=false;toast(er&&er.status===401?"Entre na sua conta para excluir.":(er&&er.erro)||"Não foi possível excluir o comentário.",3200)}});
  };
  render();
  loadCmts(m.id).then(d=>{if(d&&VW&&VW.m===m){online=true;list=d.concat(localCmts(m.id).filter(c=>c.local));render()}});
}

// ---- links sugeridos pela comunidade (moderador aprova) ----
function ytDoLink(u){u=(u||"").trim();if(!u)return"";try{const x=new URL(/^https?:\/\//i.test(u)?u:"https://"+u);const h=x.hostname.replace(/^(www|m|mobile|music)\./,"");const p=x.pathname.replace(/\/+$/,"");
  let id="";if(h==="youtu.be")id=p.slice(1);else if(h.endsWith("youtube.com")){id=x.searchParams.get("v")||"";const mm=p.match(/\/(shorts|embed|live|v)\/([\w-]{11})/);if(!id&&mm)id=mm[2]}
  id=(id||"").slice(0,11);return /^[\w-]{11}$/.test(id)?id:""}catch(e){return""}}
// minuto do link (…?t=1m30s, &t=90, #t=2m, start=45, t=1:30): segundos, ou 0 = do começo
function inicioDoLink(u){try{u=(u||"").trim();const x=new URL(/^https?:\/\//i.test(u)?u:"https://"+u);const hs=new URLSearchParams(x.hash.replace(/^#/,""));
  const t=String(x.searchParams.get("t")??x.searchParams.get("start")??hs.get("t")??"").trim().toLowerCase();if(!t)return 0;let s=0;
  if(/^\d{1,5}s?$/.test(t))s=parseInt(t,10);else if(/^(?:\d{1,2}:)?\d{1,2}:\d{2}$/.test(t))s=t.split(":").reduce((a,v)=>a*60+parseInt(v,10),0);
  else{const m=/^(?:(\d{1,2})h)?(?:(\d{1,3})m)?(?:(\d{1,5})s?)?$/.exec(t);if(m&&(m[1]||m[2]||m[3]))s=(+(m[1]||0))*3600+(+(m[2]||0))*60+(+(m[3]||0))}
  return s>0&&s<=86400?s:0}catch(e){return 0}}
function enviarLinkSugerido(m,u){
  if(!temConta()){needAccount("enviar o link");return'<div class="chk bad">Entre na sua conta para enviar o link.</div>'}
  const yt=ytDoLink(u),ini=inicioDoLink(u);if(!yt)return'<div class="chk bad">Cole um link do YouTube (youtube.com/watch?v=… ou youtu.be/…).</div>';
  const corpo=ini?{id:m.id,yt,inicio:ini}:{id:m.id,yt};
  if(linkEquipe())return postComSessao("/api/links/direto",corpo).then(()=>{LINKS_OK[m.id]={yt,ini};trocarYt(m,yt,ini);avisarAcervo();
      return'<div class="chk ok">Link publicado! Ele já vale para todo mundo (feche e abra o vídeo para ver).</div>'},
    e=>`<div class="chk bad">${escapeHtml((e&&e.erro)||"Não deu para publicar agora.")}</div>`);
  NS.linkSugs=NS.linkSugs||[];
  if(NS.linkSugs.some(x=>x.meme===m.id&&x.yt===yt))return'<div class="chk warn">Você já enviou esse link. Ele está na fila da moderação.</div>';
  const sug={id:"l"+Date.now(),meme:m.id,t:m.t,yt,by:meuApelido(),status:"pending",ts:Date.now()};
  const enviarFn=typeof postComSessao==="function"?postComSessao:apiPost;
  return enviarFn("/api/links",{...corpo,"bot-field":""}).then(r=>{sug.online=!!r;NS.linkSugs.push(sug);nsSave();
    return`<div class="chk ok">Link enviado! Um moderador vai conferir${r?"":" (salvo neste navegador até o site estar no ar)"}. Se for aprovado, o vídeo aparece aqui.</div>`}).catch(e=>{
      if(e&&e.status===401){needAccount("enviar o link");return'<div class="chk bad">Entre na sua conta para enviar o link.</div>'}
      return`<div class="chk bad">${escapeHtml((e&&e.erro)||"Não consegui enviar o link.")}</div>`;
    });
}
// links aprovados pelos moderadores entram no acervo para todo mundo
const LINKS_OK={};
// troca o vídeo de um meme: a miniatura passa a ser a do vídeo novo (a imagem antiga era captura do vídeo anterior)
// ini: segundo em que o vídeo começa (o ?t= do link); trocar o vídeo sem minuto volta a começar do início
// mesmo vídeo sem minuto no link: mantém o início que o meme já tinha (do painel)
// painel: o corte (começo e fim) marcado no painel é do vídeo que está tocando, então ele vale também sobre o link aprovado
function trocarYt(m,yt,ini,painel){if(!m)return false;if(painel&&m.fim)ini=m.ini||ini;const novoIni=Number.isInteger(ini)&&ini>0?ini:undefined;
  if(m.yt===yt){if(!novoIni||m.ini===novoIni)return false;m.ini=novoIni;return true}
  if(m.tipo!=="foto"){delete m.img;delete m.credit;delete m.srcImg}m.yt=yt;if(novoIni)m.ini=novoIni;else delete m.ini;if(!painel)delete m.fim;return true}
function aplicarLinks(){let n=0;const L=typeof MEMES!=="undefined"?MEMES:[];for(const [id,l] of Object.entries(LINKS_OK))if(trocarYt(L.find(x=>x.id===id),l.yt,l.ini,true))n++;return n}
// avisa a página que o acervo mudou: cada página refaz o que mostra (home, linha do tempo, Memepédia…)
function avisarAcervo(){if(typeof buildAll==="function"){buildAll();if(typeof renderAll==="function")renderAll()}
  try{document.dispatchEvent(new CustomEvent("ns:acervo"))}catch(e){}}

// ---- versões de um meme de imagem (remixes: Desumano → Mano, Uno, Espumano…) ----
// Cada rede mostra do jeito dela: carrossel (Instagram, Pinterest), álbum (Orkut), mosaico (Tumblr), miniaturas (Flickr, Fotolog,
// Flogão, We Heart It). Setas do teclado e arrastar funcionam em todas. Só a imagem da vez e as vizinhas são carregadas.
var VS_BUSCA=""; // o que a pessoa procurou: se for o nome de uma versão, o player já abre nela
function versaoDaBusca(m,q){const t=vSemAcento(q).trim();if(!t||!m.vs||vSemAcento(m.t).includes(t))return 0;
  const n=m.vs.map(v=>vSemAcento(v.nome));let i=n.indexOf(t);if(i<0)i=n.findIndex(x=>x.startsWith(t));if(i<0)i=n.findIndex(x=>x.includes(t));if(i<0&&!Busca.casa(t,Busca.norm(m.t).split(" "))){const v=Busca.filtrar(q,m.vs,x=>x.nome)[0];if(v)i=m.vs.indexOf(v)}return Math.max(0,i)}
function montarVersoes(el,m,q,ini){ // ini: já abrir nesta versão (página do meme)
  const im=el.querySelector("img.pimg");if(!im)return;const k=redeFoto(m),V=m.vs||[],N=V.length,um=h=>{const t=document.createElement("template");t.innerHTML=h.trim();return t.content.firstElementChild};
  const barra=um(`<div class="vs-bar"><b aria-live="polite"></b><small></small><span class="vs-bts">${N>6?`<button type="button" data-vs-todas>Ver todas (${N})</button>`:""}<button type="button" data-vs-nova>+ Mandar outra versão</button></span></div>`);
  barra.querySelector("[data-vs-nova]").onclick=()=>abrirNovaVersao(m);
  const cred=im.nextElementSibling&&im.nextElementSibling.matches(".pcred")?im.nextElementSibling:null;
  const fora=k==="flickr"?el.querySelector(".fks"):k==="orkut"?el.querySelector(".okf"):k==="flogao"?el.querySelector(".fgf"):k==="fotolog"?el.querySelector(".fr"):cred||im;
  if(N<2){barra.classList.add("so");fora.after(barra);return}
  const src=i=>escapeHtml(V[i].src),nome=i=>escapeHtml(V[i].nome),carr=["ig","ig15","pinterest"].includes(k);let at=ini>0&&ini<N?ini:versaoDaBusca(m,q);
  const mini=`<div class="vs-mini" role="group" aria-label="Versões">${V.map((v,i)=>`<button type="button" data-vs="${i}"><img src="${src(i)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span>${nome(i)}</span></button>`).join("")}</div>`;
  let caixa,trilho=null,tira=null,pontos=null,num=null;
  let mos=null;
  {
    const sb=(d,t)=>`<button type="button" class="vs-seta ${d}" aria-label="${t}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d==="e"?"M15 5l-7 7 7 7":"M9 5l7 7-7 7"}"/></svg></button>`;
    // a imagem original continua no lugar dela (invisível) e dá o tamanho do quadro: as versões passam por cima, sem mudar o player de nenhuma rede
    caixa=um(`<div class="vs-cx" role="group" aria-roledescription="carrossel" aria-label="Versões de ${escapeHtml(m.t)}"><div class="vs-tr">${V.map((v,i)=>`<div class="vs-sl"><img alt="${nome(i)}" data-src="${src(i)}" draggable="false" referrerpolicy="no-referrer"></div>`).join("")}</div>${carr||k==="flickr"?sb("e","Versão anterior")+sb("d","Próxima versão"):""}${carr?`<i class="vs-num" aria-hidden="true"></i>`:""}</div>`);
    im.before(caixa);caixa.prepend(im);im.classList.add("vs-base");im.alt="";trilho=caixa.querySelector(".vs-tr");num=caixa.querySelector(".vs-num");
  }
  let depois=fora===im?caixa:fora;const poe=n=>{depois.after(n);depois=n;return n};
  if(carr)pontos=poe(um(`<div class="vs-pts" aria-hidden="true"></div>`));
  if(k==="flickr"||k==="weheartit")tira=poe(um(mini));
  if(k==="flogao"||k==="fotolog"){const f=poe(um(`<div class="vs-mais"><h5>${k==="flogao"?"mais fotos deste flog":"+ fotos"}</h5>${mini}</div>`));tira=f.querySelector(".vs-mini")}
  if(k==="tumblr")mos=poe(um(`<div class="vs-mos"></div>`));
  poe(barra);
  const ok=el.querySelector(".okn");if(ok&&k==="orkut")[["[data-vs-ant]",-1],["[data-vs-prox]",1]].forEach(([s,d])=>{const a=ok.querySelector(s),b=um(`<button type="button">${a.innerHTML}</button>`);b.dataset.d=d;a.replaceWith(b);b.onclick=()=>vai(d,true)});
  const bn=barra.querySelector("b"),bp=barra.querySelector("small");
  // o quadro muda de altura junto com a versão: a imagem aparece inteira, do formato que ela for (em pé, quadrada ou deitada).
  // Nunca passa do tamanho que cabe na janela; aí a imagem fica inteira, com folga dos lados
  function ajustarQuadro(){
    const g=trilho.children[at].firstElementChild,W=caixa.clientWidth;
    if(!at||!carr){caixa.style.height="";return}
    if(!g.naturalWidth||!W){g.onload=ajustarQuadro;return}
    const teto=parseFloat(getComputedStyle(im).maxHeight)||Math.min(460,innerHeight*.52);
    caixa.classList.add("vs-fmt");caixa.style.height=Math.round(Math.max(120,Math.min(W*g.naturalHeight/g.naturalWidth,Math.max(teto,caixa.querySelector(".vs-base").offsetHeight))))+"px"}
  function pinta(anima){
    {trilho.classList.toggle("vs-anim",!!anima);trilho.style.transform=`translateX(${-100*at}%)`;
      [at-1,at,at+1].forEach(i=>{const g=trilho.children[i]&&trilho.children[i].firstElementChild;if(g&&!g.getAttribute("src"))g.src=g.dataset.src});
      [...trilho.children].forEach((s,i)=>s.toggleAttribute("inert",i!==at));ajustarQuadro()}
    if(mos){ // mosaico do Tumblr: a escolhida em cima, no quadro da foto, e as outras embaixo (até 9; o resto fica no "Ver todas")
      const pt=V.map((_,i)=>i).filter(i=>i!==at).slice(0,9),n=pt.length,dois=n===1?1:n%3===1?4:n%3===2?2:0;
      mos.innerHTML=pt.map((i,j)=>`<button type="button" data-vs="${i}" class="${n===1?"g":j<dois?"m":"p"}"><img src="${src(i)}" alt="" referrerpolicy="no-referrer" decoding="async"><span>${nome(i)}</span></button>`).join("")}
    if(num)num.textContent=`${at+1}/${N}`;
    if(pontos){const a=Math.max(0,Math.min(N-7,at-3)),z=Math.min(N,a+7);pontos.innerHTML=Array.from({length:z-a},(_,j)=>{const i=a+j,b=(j===0&&a>0)||(j===z-a-1&&z<N);return`<i class="${i===at?"on":""}${b?" mi":""}"></i>`}).join("")}
    if(tira)[...tira.children].forEach((b,i)=>{b.classList.toggle("on",i===at);if(i===at){b.setAttribute("aria-current","true");const v=tira.scrollWidth>tira.clientWidth;if(v)tira.scrollLeft=b.offsetLeft-tira.offsetLeft-(tira.clientWidth-b.offsetWidth)/2;else tira.scrollTop=b.offsetTop-tira.offsetTop-(tira.clientHeight-b.offsetHeight)/2}else b.removeAttribute("aria-current")});
    const e=caixa.querySelector(".vs-seta.e"),d=caixa.querySelector(".vs-seta.d");if(e)e.hidden=!at;if(d)d.hidden=at===N-1;
    if(ok&&k==="orkut"){ok.querySelector("span").textContent=`foto ${at+1} de ${N}`;const b=ok.querySelectorAll("button");b[0].disabled=!at;b[1].disabled=at===N-1}
    bn.textContent=at?V[at].nome:m.t+" (original)";const p=V[at];bp.innerHTML=p.por||p.url?`por ${p.url&&/^https?:/.test(p.url)?`<a href="${escapeHtml(p.url)}" target="_blank" rel="noopener nofollow">${escapeHtml(p.por||"fonte")}</a>`:escapeHtml(p.por)}`:"";
    if(cred)cred.hidden=at>0}
  function vai(i,passo){const n=passo?at+i:i;if(n<0||n>=N||n===at){trilho.classList.add("vs-anim");trilho.style.transform=`translateX(${-100*at}%)`;return}at=n;pinta(true)}
  el._vai=vai;
  if(barra.querySelector("[data-vs-todas]"))barra.querySelector("[data-vs-todas]").onclick=()=>todasAsVersoes(m,at,i=>vai(i));
  [mos,tira].forEach(c=>c&&c.addEventListener("click",ev=>{const b=ev.target.closest("[data-vs]");if(b){vai(+b.dataset.vs);if(mos){const g=mos.querySelector("[data-vs]");g&&g.focus({preventScroll:true})}}}));
  caixa.querySelectorAll(".vs-seta").forEach(b=>b.onclick=()=>{vai(b.classList.contains("e")?-1:1,true);if(b.hidden){const o=caixa.querySelector(".vs-seta:not([hidden])");o&&o.focus({preventScroll:true})}});
  // arrastar para o lado (dedo ou mouse); para cima e para baixo a página continua rolando
  {let x0=null,dx=0;const larg=()=>caixa.clientWidth||1;
    caixa.addEventListener("pointerdown",ev=>{if(ev.button||ev.target.closest("button"))return;x0=ev.clientX;dx=0});
    caixa.addEventListener("pointermove",ev=>{if(x0===null)return;dx=ev.clientX-x0;if(Math.abs(dx)<6)return;if(!caixa.hasPointerCapture(ev.pointerId))try{caixa.setPointerCapture(ev.pointerId)}catch(e){}
      const d=(at===0&&dx>0)||(at===N-1&&dx<0)?dx/3:dx;trilho.classList.remove("vs-anim");trilho.style.transform=`translateX(calc(${-100*at}% + ${d}px))`});
    const solta=ev=>{if(x0===null)return;x0=null;const p=ev.type==="pointerup"&&Math.abs(dx)>Math.min(60,larg()*.18)?(dx<0?1:-1):0;vai(p,true)};
    caixa.addEventListener("pointerup",solta);caixa.addEventListener("pointercancel",solta)}
  pinta()}
// ---- versões que são memes próprios (funk, remix, paródia… de um vídeo): cada uma tem a página dela e aponta para o original ----
const TIPO_VERSAO={funk:"Funk",remix:"Remix",parodia:"Paródia",dublagem:"Dublagem",cover:"Cover",montagem:"Montagem",outra:"Versão"};
let VV_MAPA=null;const VV_MAX=10;
function versoesLigadas(id){if(typeof MEMES==="undefined")return[];
  if(!VV_MAPA||Date.now()-VV_MAPA.t>1500){const f={};for(const x of MEMES)if(x.vde)(f[x.vde]=f[x.vde]||[]).push(x);for(const l of Object.values(f))l.sort((a,b)=>a.y-b.y||String(a.date||"").localeCompare(String(b.date||"")));VV_MAPA={t:Date.now(),f}}
  return VV_MAPA.f[id]||[]}
/** [original, ...versões] do meme, ou [] se ele não tem nenhuma. */
function familiaDe(m){const r=m.vde||m.id,L=versoesLigadas(r),o=typeof MEMES!=="undefined"&&MEMES.find(x=>x.id===r);return o&&L.length?[o,...L]:[]}
/** Selo da capa: quantas versões o original tem, ou de quem este é versão. */
function seloVersao(a){const i=a.vs?a.vs.length-1:0,n=i+(a.vde?0:versoesLigadas(a.id).length);
  if(a.vde){const o=MEMES.find(x=>x.id===a.vde);if(o)return`<span class="vs-selo">${TIPO_VERSAO[a.vtp]||"Versão"} · <u>${escapeHtml(o.t)}</u></span>`}
  return n?`<span class="vs-selo">${icon(a.tipo==="foto"?"photo":"video","in")}+${n} ${n===1?"versão":"versões"}</span>`:""}
// Fica sempre FORA da conta do tamanho (encaixarJanela esconde os .vv para medir): o player de nenhuma rede ou ano muda por causa dela
function montarFamilia(el,m){
  const w=el.querySelector(".vw-win"),foto=m.tipo==="foto",F=familiaDe(m),o=F[0],outras=F.length-1,capa=x=>x.img?`url('${escapeHtml(x.img)}')`:x.yt?`url(https://i.ytimg.com/vi/${x.yt}/mqdefault.jpg)`:vpGrad(x.t),tipo=x=>x===o?"Original":TIPO_VERSAO[x.vtp]||"Versão";
  if(foto&&!F.length)return;
  const mandar=foto?"":`<button type="button" class="vv-nova">+ Mandar outra versão</button>`,volta=F.length&&m.vde?`<button type="button" class="vv-de" data-id="${escapeHtml(o.id)}"><span style="background-image:${capa(o)}"></span><span><small>${m.vtp&&m.vtp!=="outra"?`Versão (${TIPO_VERSAO[m.vtp].toLowerCase()}) de`:"Versão de"}</small><b>${escapeHtml(o.t)}</b></span><i>Ver o original ›</i></button>`:"";
  // muitas versões: o original, a que está aberta e as primeiras; o resto fica na página do meme, para não baixar dezenas de capas de uma vez
  const mostra=F.length>VV_MAX+1?F.filter((x,i)=>i<VV_MAX||x.id===m.id):F;
  const lista=mostra.map(x=>`<button type="button" class="vv-i" ${x.id===m.id?'aria-current="true"':`data-id="${escapeHtml(x.id)}"`}><span class="vv-c" style="background-image:${capa(x)}"><em>${tipo(x)}</em>${x.id===m.id?`<i>${foto?"VENDO":"TOCANDO"}</i>`:""}</span><b>${escapeHtml(x.t)}</b><small>${escapeHtml(String(x.y))}</small></button>`).join("")+(mostra.length<F.length?`<a class="vv-i vv-todas" href="/meme/${encodeURIComponent(o.id)}#versoes"><span class="vv-c"><strong>+${F.length-mostra.length}</strong></span><b>Ver todas as ${outras} versões</b></a>`:"");
  const box=document.createElement("section");box.setAttribute("aria-label","Versões deste meme");
  if(m.vert&&!foto){
    // vídeo em pé: a lista fica na coluna de informações e também sobe por cima do vídeo, como os comentários do app
    box.className="vv vv-pe";box.innerHTML=volta+(F.length?`<div class="vv-h"><h5>${m.vde?"Todas as versões":"Versões deste meme"} (${outras})</h5>${mandar}</div><div class="vv-l">${lista}</div>`:mandar);const alvo=w.querySelector(".vbs");if(alvo)alvo.before(box);
    const tr=w.querySelector(".tkr"),tv=w.querySelector(".tkv");
    if(F.length&&tr&&tv){
      const b=document.createElement("button");b.type="button";b.className="tki vv-abre";b.setAttribute("aria-expanded","false");b.innerHTML=`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="8" y="3" width="13" height="13" rx="2.5"/><path d="M16 20H5a2 2 0 0 1-2-2V8"/></svg><small>${outras} ${outras===1?"versão":"versões"}</small>`;tr.append(b);tr.classList.add("vv-rail");
      const f=document.createElement("section");f.className="vv-folha";f.hidden=true;f.setAttribute("aria-label","Versões deste meme");f.innerHTML=`<header><b>Versões deste meme</b><button type="button" aria-label="Fechar as versões">×</button></header><div class="vv-l">${lista}</div>`;tv.append(f);
      const abre=v=>{f.hidden=!v;b.setAttribute("aria-expanded",String(v));(v?f.querySelector("header button"):b).focus({preventScroll:true})};
      b.onclick=ev=>{ev.stopPropagation();abre(f.hidden)};f.querySelector("header button").onclick=()=>abre(false);f.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation();abre(false)}})}
  }else{
    const e=foto?9:vEra(m.y);box.className=`vv vv-e${e}${F.length?"":" so"}`;
    box.innerHTML=volta+(F.length?`<div class="vv-h"><h5>${m.vde?"Todas as versões":"Versões deste meme"} (${outras})</h5>${mandar}</div><div class="vv-l">${lista}</div>`:mandar);
    // 2000 a 2007 no computador: as informações ficam ao lado do vídeo, então a lista vai embaixo de tudo; nas outras, logo abaixo do vídeo
    const dep=foto?w.querySelector(".vs-bar"):e===0?w.querySelector(".xpw"):e===1?w.querySelector(".yc"):w.querySelector(".vp");if(dep)dep.after(box);
    const at=box.querySelector("[aria-current]"),l=box.querySelector(".vv-l");if(at&&l)requestAnimationFrame(()=>{l.scrollLeft=at.offsetLeft-l.offsetLeft-12})}
  const n=box.querySelector(".vv-nova");if(n)n.onclick=()=>abrirEnviarMeme("",m.vde||m.id)}
// todas as versões em grade, com busca pelo nome
function todasAsVersoes(m,at,escolher){
  const p=nspAbrir("vsPop","nsp-vs",nspCab("vsPop","photo","Todas as versões",`${m.vs.length} versões de ${escapeHtml(m.t)}.`)+`<div class="nsp-bd"><input type="search" class="vs-q" placeholder="Procurar versão…" aria-label="Procurar versão"><div class="vs-gr"></div><p class="vs-0" role="status" hidden>Nenhuma versão com esse nome.</p></div>`),g=p.querySelector(".vs-gr"),q=p.querySelector(".vs-q");
  const pinta=()=>{const L=Busca.filtrar(q.value,m.vs.map((v,i)=>[v,i]),([v])=>v.nome);
    g.innerHTML=L.map(([v,i])=>`<button type="button" data-i="${i}"${i===at?' aria-current="true"':""}><img src="${escapeHtml(v.src)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span>${escapeHtml(v.nome)}</span></button>`).join("");p.querySelector(".vs-0").hidden=L.length>0};
  q.addEventListener("input",pinta);g.addEventListener("click",ev=>{const b=ev.target.closest("[data-i]");if(b){nspFechar("vsPop");escolher(+b.dataset.i)}});pinta()}
// "+ Mandar outra versão": o formulário só é baixado quando alguém toca no botão
let VS_JS=null;
function abrirNovaVersao(m){
  if(!contaPlayer()){if(typeof openLogin==="function")openLogin("Entre para mandar uma versão.");return}
  VS_JS=VS_JS||new Promise((ok,no)=>{const s=document.createElement("script");s.src="/versoes.js?v=1";s.onload=ok;s.onerror=()=>{VS_JS=null;s.remove();no()};document.head.appendChild(s)});
  VS_JS.then(()=>formNovaVersao(m)).catch(()=>toast("Não consegui abrir agora. Tente de novo.",3200))}

// ---- acervo do servidor: o banco é a fonte da verdade (edições do painel, memes novos pelo MCP, ocultos) ----
// O data.js é só o ponto de partida (abre rápido e funciona sem API); quando /api/memes responde, ele é atualizado.
const ytDaUrl=u=>{const x=String(u||"").match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([\w-]{11})/);return x?x[1]:null};
// imagem que é captura de outro vídeo (o link do meme foi trocado depois): não serve mais de miniatura
const capturaVelha=(d,yt)=>{const y=ytDaUrl(d.origem_url)||ytDaUrl(d.credito_url);return !!(y&&yt&&y!==yt)};
// crédito escrito como link ("https://www.instagram.com/fulano/"): mostra o @ (ou o nome do site) e o link vira o destino do clique
const REDE_COM_ARROBA=/(^|\.)(instagram\.com|x\.com|twitter\.com|tiktok\.com|youtube\.com|threads\.(com|net)|kwai\.com)$/,NAO_E_ARROBA=/^(p|reels?|tv|explore|stories|share|i|watch|shorts|channel|c|user|video|playlist|search|hashtag|home|intent)$/i;
function creditoDoLink(t){t=String(t||"").trim();if(!/^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(t)||!/^https?:|\//i.test(t))return null;
  let u;try{u=new URL(/^https?:/i.test(t)?t:"https://"+t)}catch(e){return null}
  const h=u.hostname.replace(/^(www|m|mobile)\./,""),p=u.pathname.split("/").filter(Boolean)[0]||"",a=/^@?([\w.-]{1,60})$/.exec(p),comArroba=/^(tiktok|youtube|threads|kwai)\./.test(h);
  return{nome:REDE_COM_ARROBA.test(h)&&a&&!NAO_E_ARROBA.test(p)&&(!comArroba||p[0]==="@")?"@"+a[1]:h,url:u.href}}
function memeDoServidor(m,s){
  const yt=s.youtube_id&&/^[\w-]{11}$/.test(s.youtube_id)?s.youtube_id:undefined;
  m.t=s.titulo;m.y=s.ano;m.c=s.categoria==="Fotos"?"Imagens":s.categoria;m.r=s.raridade;
  if(s.tipo==="foto")m.tipo="foto";else delete m.tipo;
  const data=s.data?String(s.data).slice(0,10):"";if(/^\d{4}-\d{2}-\d{2}$/.test(data))m.date=data;
  if(s.emoji)m.e=s.emoji;if(s.descricao)m.d=s.descricao;
  delete m.by;delete m.byUrl;if(s.autor){const l=creditoDoLink(s.autor);m.by=l?l.nome:s.autor;if(l)m.byUrl=l.url}
  if(s.enviado_por)m.env=String(s.enviado_por);else delete m.env; // quem mandou o meme pelo site (vira o nome do perfil na linha do tempo imersiva)
  if(m.env&&Number.isInteger(s.enviado_gato))m.envg=s.enviado_gato;else delete m.envg; // a foto de gato só dessa pessoa
  if(Number.isFinite(s.duracao))m.dur=s.duracao;
  if(s.adicionado_em)m.added=String(s.adicionado_em).slice(0,10);
  if(s.publicado_em)m.addedTs=String(s.publicado_em);else delete m.addedTs; // hora exata: ordena os "últimos adicionados" do mesmo dia
  if(yt)m.yt=yt;else delete m.yt;
  if(yt&&Number.isInteger(s.inicio)&&s.inicio>0)m.ini=s.inicio;else delete m.ini;
  if(yt&&Number.isInteger(s.fim)&&s.fim>(m.ini||0)){m.fim=s.fim;m.dur=m.fim-(m.ini||0)}else delete m.fim; // o trecho do meme: o player para no fim, e a duração mostrada é a do trecho
  // vídeo fora do YouTube: Facebook usa o player do SDK (m.fb); X, Instagram e TikTok, o embed público (m.rede)
  const rd=typeof s.video_url==="string"?s.video_url:"";
  delete m.rede;if(!yt&&rd){if(/^https:\/\/www\.facebook\.com\//.test(rd))m.fb=rd;else{const tp=/^https:\/\/x\.com\//.test(rd)?"x":/^https:\/\/www\.instagram\.com\//.test(rd)?"instagram":/^https:\/\/www\.tiktok\.com\//.test(rd)?"tiktok":null;if(tp)m.rede={tipo:tp,url:rd}}}
  if(s.vertical===true||s.vertical===false)m.vertFixo=s.vertical;else delete m.vertFixo;
  // selo de cuidado: o banco manda (painel/MCP); resposta antiga, sem o campo, mantém o do data.js
  if("cuidado_tipo" in s){if(s.cuidado_tipo&&CUIDADO[s.cuidado_tipo])m.cuidado={tipo:s.cuidado_tipo,nota:s.cuidado_nota||""};else delete m.cuidado}
  if(Array.isArray(s.categorias)&&s.categorias.length)m.cs=s.categorias.filter(c=>typeof c==="string"&&c!==s.categoria).map(c=>c==="Fotos"?"Imagens":c);else delete m.cs;
  const eq=Array.isArray(s.etiquetas)?s.etiquetas.filter(e=>/^(copa|juizo):\d{4}$/.test(e)):[];if(eq.length)m.etq=eq;else delete m.etq;
  const md=Array.isArray(s.midias)?s.midias:[];
  const im=md.find(d=>d.tipo==="imagem"&&d.caminho&&!capturaVelha(d,yt));
  if(im){m.img=im.caminho;if(im.origem_url)m.srcImg=im.origem_url;else delete m.srcImg;
    if(im.credito_por||im.credito_url){const l=creditoDoLink(im.credito_por);m.credit={by:l?l.nome:im.credito_por||"",url:im.credito_url||(l?l.url:""),...(l?{byUrl:l.url}:{})}}else delete m.credit}
  else{delete m.img;delete m.srcImg;delete m.credit}
  // versões (remixes) de um meme de imagem: as imagens dele, na ordem; a primeira é a original
  const ims=s.tipo==="foto"?md.filter(d=>d.tipo==="imagem"&&d.caminho):[];
  if(ims.length>1)m.vs=ims.map((d,i)=>{const l=i&&creditoDoLink(d.credito_por);return{src:"/"+String(d.caminho).replace(/^\/+/,""),nome:d.nome||(i?"Versão "+(i+1):s.titulo),por:l?l.nome:i&&d.credito_por||"",url:i&&d.credito_url||(l?l.url:"")}});else delete m.vs;
  // versão de outro meme (só quando a resposta traz o campo: resposta antiga não apaga)
  if(Number.isInteger(s.tweet))m.tw=s.tweet;else delete m.tw; // o meme era o print de um tweet: abre o tweet (nãotwitter)
  if("versao_de" in s){VV_MAPA=null;if(s.versao_de){m.vde=s.versao_de;m.vtp=s.versao_tipo||"outra"}else{delete m.vde;delete m.vtp}}
  const vd=md.find(d=>d.tipo==="video_arquivo"&&d.caminho);if(vd)m.vid=vd.caminho;else delete m.vid;
  // post do X: a API lê o arquivo do vídeo (video.twimg.com) e a capa; o player toca só o vídeo, sem o card do post
  const arq=typeof s.video_arquivo==="string"&&/^https:\/\/video\.twimg\.com\//.test(s.video_arquivo)?s.video_arquivo:"",
    capa=typeof s.video_capa==="string"&&/^https:\/\/pbs\.twimg\.com\//.test(s.video_capa)?s.video_capa:"";
  if(!yt&&arq&&m.rede&&m.rede.tipo==="x"){m.mp4={src:arq,capa,larg:+s.video_largura||0,alt:+s.video_altura||0};}else delete m.mp4;
  if(!m.img&&!yt&&capa&&m.rede&&m.rede.tipo==="x")m.img=capa; // vale também sem o arquivo do vídeo
  // post do X sem arquivo (o X parou de entregar em 12/2026): o player recorta o vídeo do post oficial; video_corte = ajuste do admin
  const vc=s.video_corte;if(vc&&typeof vc==="object"&&[vc.y,vc.h,vc.H].every(Number.isFinite))m.xcorte={y:vc.y,h:vc.h,H:vc.H,...(Number.isFinite(vc.x)&&Number.isFinite(vc.w)?{x:vc.x,w:vc.w}:{})};else delete m.xcorte;
  // TikTok, Instagram e X sem capa guardada: a capa vem da própria rede, pela API (as capas delas vencem em poucos dias)
  if(!m.img&&m.rede&&!yt)m.img="/api/capa?u="+encodeURIComponent(m.rede.url);
  if(m.views==null)m.views=0;if(m.saves==null)m.saves=0;
  if(!yt||m.fb)delete m.vert;marcarVertical(m);
}
// uma página do acervo. "no-cache": pergunta sempre se mudou (o servidor responde 304 quando não); sem isso o navegador misturava uma
// página nova com outra guardada de minutos antes, a conta não fechava e o acervo inteiro era jogado fora
const ACERVO_TAGS={}; // a versão (ETag) de cada parte que está na tela
async function paginaAcervo(off,modo){let r=null;const cedo=window.ACERVO_CEDO&&ACERVO_CEDO[off]; // a página já pediu, no <head>
  if(cedo){delete ACERVO_CEDO[off];r=await Promise.race([cedo,new Promise(o=>setTimeout(o,20000))])}
  // 20s sem nem começar a responder (o celular trocou de rede, por exemplo): desiste deste pedido e tenta outro. Começou a chegar, espera o quanto for
  if(!r){const corta=new AbortController(),t=setTimeout(()=>corta.abort(),20000);try{r=await fetch(`/api/memes?limite=500&offset=${off}`,{headers:{accept:"application/json"},cache:modo,signal:corta.signal})}catch(e){return null}finally{clearTimeout(t)}}
  if(r.status===404||(r.ok&&!(r.headers.get("content-type")||"").includes("json")))return{sem:true}; // site aberto sem a API (desenvolvimento)
  if(!r.ok)return null;ACERVO_TAGS[off]=r.headers.get("etag");const d=await r.json().catch(()=>null);return d&&Array.isArray(d.itens)&&Number.isFinite(d.total)?d:null}
// "pronto", "sem" (não há API) ou null (falhou ou veio pela metade: vale tentar de novo)
async function sincronizarAcervo(modo="no-cache"){
  if(typeof MEMES==="undefined")return"sem";
  // 1ª página já diz o total; as demais saem juntas (antes eram uma de cada vez, cada uma esperando a anterior)
  const TAM=500,p0=await paginaAcervo(0,modo);if(!p0)return null;if(p0.sem)return"sem";
  const total=p0.total,paginas=[p0.itens],offs=[];if(!total)return"sem"; // banco vazio: fica o data.js
  if(p0.itens.length)for(let off=TAM;off<total&&off<20000;off+=TAM)offs.push(off);
  for(const d of await Promise.all(offs.map(off=>paginaAcervo(off,modo)))){if(!d||d.sem||d.total!==total)return null;paginas.push(d.itens)}
  const itens=paginas.flat();try{localStorage.setItem("ns_ac_partes",Math.ceil(total/TAM))}catch(e){} // quantas partes pedir de cara na próxima
  if(new Set(itens.map(x=>x&&x.id)).size<total)return null; // publicaram ou tiraram um meme bem no meio da leitura
  if(window.ABERTURA)await ABERTURA.pousou; // página inicial abrindo: mexer em mais de mil memes travava a auréola
  const porId=new Map(MEMES.map(m=>[m.id,m])),vistos=new Set();
  for(const s of itens){if(!s||!s.id)continue;let m=porId.get(s.id);if(!m){m={id:s.id};MEMES.push(m);porId.set(s.id,m)}vistos.add(s.id);memeDoServidor(m,s)}
  for(let i=MEMES.length-1;i>=0;i--)if(!vistos.has(MEMES[i].id))MEMES.splice(i,1);   // oculto ou removido no painel sai do site
  if(typeof filtrarAla==="function")filtrarAla();
  return"pronto";
}
// como está o acervo: "carregando" (o data.js ainda é o ponto de partida, e o que depende da data não deve ser mostrado), "pronto", "sem" ou "falhou"
let ACERVO_ESTADO="carregando";
async function buscarAcervo(){
  for(const espera of [0,700,2000,5000]){if(espera){window.ACERVO_CEDO=null;await new Promise(r=>setTimeout(r,espera))} // os pedidos adiantados só valem na 1ª: se deram erro, a resposta de erro não serve depois
    const r=await sincronizarAcervo(espera?"reload":"no-cache").catch(()=>null);if(r)return r}
  return"falhou";
}
// enquanto vem, as listas ficam em esqueleto (.acervo-vindo, no theme.css); se falhar, aparece o data.js com o aviso de que é só uma parte
function avisoAcervo(e){const h=document.documentElement;if(e!=="carregando"&&h.classList.contains("acervo-vindo")){if(window.ESPERA_MAIS&&!window.ESPERA_MAIS.ok){ESPERA_MAIS.then(()=>{ESPERA_MAIS.ok=1;avisoAcervo(ACERVO_ESTADO);document.dispatchEvent(new Event("ns:acervo-visivel"))});return}h.classList.remove("acervo-vindo")}document.querySelectorAll(".ac-falhou").forEach(x=>x.remove());
  if(e!=="falhou")return;const c=["#cur","#stage","#grid","#wm","#mm"].map(s=>document.querySelector(s)).find(x=>x&&x.getClientRects().length);if(!c)return;
  const p=document.createElement("div");p.className="ac-falhou";p.setAttribute("role","status");p.innerHTML='<span>Não deu para carregar o acervo inteiro agora. O que aparece aqui pode estar desatualizado.</span><button type="button" class="btn ghost">Tentar de novo</button>';p.lastChild.onclick=()=>tentarAcervo();(/grid|flex/.test(getComputedStyle(c.parentNode).display)?c.parentNode:c).before(p)}
function acervoMudouEstado(e){ACERVO_ESTADO=e;avisoAcervo(e);try{document.dispatchEvent(new CustomEvent("ns:acervo-estado",{detail:e}))}catch(x){}}
// falhou de vez: tenta de novo quando a internet volta, quando a pessoa volta para a aba ou no botão "Tentar de novo"
let acervoDeNovo=null;
function tentarAcervo(){if(ACERVO_ESTADO!=="falhou"||acervoDeNovo)return acervoDeNovo;acervoMudouEstado("carregando");
  return acervoDeNovo=buscarAcervo().then(e=>{acervoDeNovo=null;acervoMudouEstado(e);if(e==="pronto"){aplicarLinks();avisarAcervo()}return e==="pronto"})}
addEventListener("online",()=>tentarAcervo());document.addEventListener("ns:voltou",()=>tentarAcervo());document.addEventListener("visibilitychange",()=>{if(!document.hidden)tentarAcervo()});
// os links aprovados saem junto com o acervo (não esperam ele terminar)
const acervoConferido=()=>{try{sessionStorage.setItem("ns_ac_em",Date.now())}catch(e){}};
// a página abriu com a lista que já estava no aparelho: pergunta ao servidor se ela mudou. Mudou, atualiza a tela; não mudou, fica como está
async function conferirAcervo(){window.ACERVO_GUARDADO=false;const offs=Object.keys(ACERVO_TAGS);if(!offs.length||offs.some(o=>!ACERVO_TAGS[o]))return;
  const T=await Promise.all(offs.map(o=>fetch(`/api/memes?limite=500&offset=${o}`,{headers:{accept:"application/json"},cache:"no-cache"}).then(async r=>{if(!r.ok)return null;await r.arrayBuffer();return r.headers.get("etag")}).catch(()=>null)));
  if(T.some(t=>!t))return;if(T.every((t,i)=>t===ACERVO_TAGS[offs[i]]))return acervoConferido();
  if(await sincronizarAcervo("no-cache").catch(()=>null)==="pronto"){acervoConferido();aplicarLinks();avisarAcervo()}}
const LINKS_PEDIDO=apiGet("/api/links/aprovados");
const ACERVO_PRONTO=buscarAcervo().then(async e=>{const ok=e==="pronto";
  const d=await LINKS_PEDIDO;
  // cada link aprovado: só o id do vídeo, ou { yt, inicio } quando o link veio com o minuto
  if(ok&&!window.ACERVO_GUARDADO)acervoConferido();else if(ok)setTimeout(conferirAcervo,1200);
  if(d&&typeof d==="object")for(const [id,v] of Object.entries(d)){const yt=typeof v==="string"?v:v&&v.yt,ini=v&&typeof v==="object"&&Number.isInteger(v.inicio)?v.inicio:0;if(/^[\w-]{11}$/.test(yt||""))LINKS_OK[id]={yt,ini}}
  const n=aplicarLinks();acervoMudouEstado(e);if(ok||n)avisarAcervo();return ok;
});

// selo de cuidado: compartilha, mas não curte, não avalia e não comenta. O +18 é só faixa etária: curte e compartilha normalmente
const semVoto=m=>!!m.cuidado&&!ehMais18(m);
// compartilhar: o endereço do meme no site (/meme/<id>), que abre a página dele e mostra título, ano e capa na prévia
// do Discord, WhatsApp etc. Desligado em memes com selo de cuidado.
async function compartilharMeme(m){
  const url=location.origin+"/meme/"+encodeURIComponent(m.id);
  if(navigator.share&&matchMedia("(pointer:coarse)").matches){try{await navigator.share({title:m.t+" · NÃO SALVO",url});return}catch(e){if(e&&e.name==="AbortError")return}}
  try{await navigator.clipboard.writeText(url);toast("Link do meme copiado: "+url,3200)}catch(e){prompt("Copie o link do meme:",url)}
}
const compartilharYT=compartilharMeme; // nome antigo (o botão "Compartilhar" do player da época)

// ---- topo dos players: perfil, enviar e busca funcionam de verdade ----
const contaPlayer=()=>typeof SESSAO!=="undefined"&&SESSAO&&SESSAO.usuario&&SESSAO.usuario.cadastro_completo!==false?SESSAO.usuario:null;
const perfTxt=d=>{const u=contaPlayer();return u?escapeHtml(u.apelido):d};
// o perfil abre numa aba nova: o meme continua tocando nesta
function abrirMeuPerfil(){const u=contaPlayer();if(!u){if(typeof openLogin==="function")openLogin("Entre para ver o seu perfil.");return}
  window.open("perfil.html?u="+encodeURIComponent(u.apelido),"_blank","noopener")}
// abrirEnviarMeme(de, vde), o botão + do player, fica em common.js: vale em qualquer página
// busca do player: no vídeo só acha vídeos; na foto, só fotos. O resultado aparece no jeito da página (a lista da época/rede)
const vSemAcento=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
function buscarNoAcervo(q,foto,atual){const t=vSemAcento(q).trim();if(!t||typeof MEMES==="undefined")return[];const R=Busca.filtrar(q,MEMES.filter(x=>x.id!==atual&&(x.tipo==="foto")===foto&&!x.cuidado),x=>[x.t+" "+(x.vs||[]).map(v=>v.nome).join(" "),(x.d||"")+" "+(x.c||"")+" "+x.y]);
  if(R.parecido)return R.slice(0,24);return R.map(x=>{const ti=vSemAcento(x.t);return{x,s:ti.startsWith(t)?3:ti.includes(t)?2:1}}).sort((a,b)=>b.s-a.s).slice(0,24).map(r=>r.x)}
function ligarBuscaPlayer(el,m){const foto=m.tipo==="foto";
  el.querySelectorAll("header .sr").forEach(sr=>{const i=sr.querySelector("input");if(!i)return;i.setAttribute("enterkeyhint","search");
    if(!i.placeholder)i.placeholder=foto?"Buscar fotos":"";
    const ir=ev=>{ev&&ev.preventDefault();mostrarBuscaPlayer(el,m,i.value)};
    i.addEventListener("keydown",ev=>{if(ev.key==="Enter")ir(ev);if(ev.key==="Escape"&&el.querySelector(".vsr")){ev.stopPropagation();fecharBuscaPlayer(el)}});
    const b=sr.querySelector("button");if(b){b.type="button";b.addEventListener("click",ir)}})}
function fecharBuscaPlayer(el){VS_BUSCA="";const r=el.querySelector(".vsr");if(r)r.remove();const pg=el.querySelector(".vsr-on");if(pg)pg.classList.remove("vsr-on");if(VW&&VW.fit)VW.fit()}
function mostrarBuscaPlayer(el,m,q){q=String(q||"").trim();const pg=el.querySelector(".vw-win>*");if(!pg)return;
  if(!q){fecharBuscaPlayer(el);return}
  VS_BUSCA=q;const foto=m.tipo==="foto",L=buscarNoAcervo(q,foto,m.id),tit=`${L.length?L.length:"Nenhum"} resultado${L.length===1?"":"s"} para “${q}”`;
  let corpo;
  if(!foto)corpo=L.length?relHTML(vEra(m.y)||1,L.map(r=>Object.assign({},r,{views:r.views||0})),tit):`<div class="rel${vEra(m.y)||1}"><h5>${escapeHtml(tit)}</h5><p class="vsr-0">Tente outra palavra. A busca daqui só acha vídeos.</p></div>`;
  else{const k=redeFoto(m);corpo=`<div class="vsr-f vsr-${k}"><h5>${escapeHtml(tit)}</h5>${L.length?`<div class="vsr-g">${L.map(r=>`<a class="ri" href="#" data-id="${escapeHtml(r.id)}" title="${escapeHtml(r.t)}">${thumb(r,"pth")}<b>${escapeHtml(r.t)}</b><small>${escapeHtml(String(r.y))}</small></a>`).join("")}</div>`:`<p class="vsr-0">Tente outra palavra. A busca daqui só acha fotos.</p>`}</div>`}
  let box=el.querySelector(".vsr");if(!box){box=document.createElement("section");box.className="vsr";box.setAttribute("aria-live","polite");const h=pg.querySelector("header");h?h.after(box):pg.prepend(box)}
  box.innerHTML=`<button type="button" class="vsr-x" data-act="srx">← Voltar ${foto?"para a foto":"para o vídeo"}</button>${corpo}`;
  pg.classList.add("vsr-on");el.firstElementChild.scrollTop=0;if(VW&&VW.fit)VW.fit()}

// ---- menu do Compartilhar: no meu perfil ou copiar o link (no jeito do player) ----
function linkDoMeme(m){return location.origin+"/meme/"+encodeURIComponent(m.id)}
function fecharMenuCompartilhar(){const d=document.querySelector(".vsh");if(d){d.remove();document.removeEventListener("pointerdown",fecharMenuForaDoMenu,true)}}
function fecharMenuForaDoMenu(e){if(!e.target.closest(".vsh,[data-act=share]"))fecharMenuCompartilhar()}
function menuCompartilhar(btn,m,el){
  if(document.querySelector(".vsh")){fecharMenuCompartilhar();return}
  const tema=m.tipo==="foto"?"vsh-"+redeFoto(m):m.vert?"vsh-tk":"vsh-e"+vEra(m.y);
  const d=document.createElement("div");d.className="vsh "+tema;d.setAttribute("role","menu");d.setAttribute("aria-label","Compartilhar");
  const u=contaPlayer(),ehFoto=m.tipo==="foto";
  d.innerHTML=`<p class="vsh-t">Compartilhar</p>
    <button type="button" role="menuitem" data-vsh="perfil">${icon("user","in")}<span><b>No meu perfil</b><small>${u?"Vira uma publicação sua":"Entre para publicar"}</small></span></button>
    <button type="button" role="menuitem" data-vsh="link">${icon("link","in")}<span><b>Copiar o link</b><small>Para mandar para os amigos</small></span></button>
    ${navigator.share&&matchMedia("(pointer:coarse)").matches?`<button type="button" role="menuitem" data-vsh="mais">${icon("share","in")}<span><b>Mais opções</b><small>WhatsApp e outros apps</small></span></button>`:""}
    <form class="vsh-pub" hidden><label><span>Legenda <small>opcional</small></span><input name="leg" maxlength="140" placeholder="${ehFoto?"Ex.: essa foto é tudo":"Ex.: assisti de novo kkkk"}" autocomplete="off"></label><div><button type="submit" class="vsh-ok">Publicar</button><button type="button" class="vsh-no" data-vsh="volta">Voltar</button></div><p class="vsh-m" role="status"></p></form>`;
  (el.querySelector(".vw-win")||el).appendChild(d);
  // perto do botão, sem sair da tela
  const r=btn.getBoundingClientRect(),w=Math.min(300,innerWidth-16);d.style.width=w+"px";
  const x=Math.max(8,Math.min(r.left,innerWidth-w-8)),abaixo=r.bottom+8,h=d.offsetHeight;
  d.style.left=x+"px";d.style.top=(abaixo+h>innerHeight-8&&r.top-h-8>8?r.top-h-8:Math.min(abaixo,innerHeight-h-8))+"px";
  document.addEventListener("pointerdown",fecharMenuForaDoMenu,true);
  d.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation();fecharMenuCompartilhar();btn.focus&&btn.focus()}});
  const f=d.querySelector(".vsh-pub"),msg=t=>{f.querySelector(".vsh-m").textContent=t};
  d.addEventListener("click",async e=>{const b=e.target.closest("[data-vsh]");if(!b)return;const k=b.dataset.vsh;
    if(k==="link"){const url=linkDoMeme(m);fecharMenuCompartilhar();try{await navigator.clipboard.writeText(url);toast("Link copiado: "+url,3200)}catch(er){prompt("Copie o link:",url)}}
    else if(k==="mais"){fecharMenuCompartilhar();try{await navigator.share({title:m.t+" · NÃO SALVO",url:linkDoMeme(m)})}catch(er){}}
    else if(k==="perfil"){if(!u){fecharMenuCompartilhar();if(typeof openLogin==="function")openLogin("Entre para publicar no seu perfil.");return}
      d.querySelectorAll("[role=menuitem]").forEach(x=>x.hidden=true);f.hidden=false;f.leg.focus()}
    else if(k==="volta"){f.hidden=true;d.querySelectorAll("[role=menuitem]").forEach(x=>x.hidden=false)}});
  f.addEventListener("submit",async e=>{e.preventDefault();const bt=f.querySelector(".vsh-ok");bt.disabled=true;msg("Publicando…");
    try{await Api.publicar({meme_id:m.id,legenda:f.leg.value.trim()||undefined},{silencioso:true});fecharMenuCompartilhar();
      toast("Publicado no seu perfil!",3200);try{document.dispatchEvent(new CustomEvent("ns:publicou"));if(window.Conquistas)Conquistas.evento("compartilhou")}catch(er){}}
    catch(er){bt.disabled=false;msg(er&&er.status===429?"Muitas publicações seguidas. Espere um pouco.":(er&&er.erro)||"Não consegui publicar agora. Tente de novo.")}});
  const p=d.querySelector("[role=menuitem]");p&&p.focus({preventScroll:true})}

// ---- abrir / fechar ----
let VW=null;
function closeViewer(){if(!VW)return;fecharMenuCompartilhar();removeEventListener("resize",VW.rs);VW.player&&VW.player.stop();clearInterval(VW.clock);clearTimeout(VW.toastT);VW.el.dispatchEvent(new Event("vw-fim"));VW.el.remove();document.body.classList.remove("vw-open");document.removeEventListener("keydown",VW.key);const cb=VW.onClose;VW=null;cb&&cb()}
function openViewer(m,opt={}){
  if(m&&m.tw){location.href="/tweet/"+m.tw;return}
  if(m&&m.id&&window.Conquistas)Conquistas.evento("meme",m.id); // "assistiu N memes" (conquistas)
  // abrir de novo o mesmo meme já aberto (ex.: virou Short) mantém o visual; abrir outra vez depois sorteia outro
  if(!(VW&&VW.m===m)){delete m.__rede;delete m.__app}
  closeViewer();marcarVertical(m);
  // vídeo que ainda não sabemos se é Short: confere pela miniatura e, se for, reabre em pé (só se o vídeo ainda não começou)
  if(m.yt&&!m.vert&&!m.fb&&m.vertFixo===undefined&&m.tipo!=="foto"&&!(m.yt in VERT_CACHE))detectarVertical(m.yt).then(v=>{if(v!==true)return;m.vert=true;
    if(VW&&VW.m===m&&!VW.el.querySelector(".vp-screen.yt,.vp-screen.playing,.vp-screen.buffering,iframe"))openViewer(m,opt)});
  const isPhoto=m.tipo==="foto",rel=(opt.related||[]).filter(r=>r.id!==m.id);
  const cls=isPhoto?"vw-photo":m.vert?"vw-short vw-e5":`vw-e${vEra(m.y)}`;
  const el=document.createElement("div");el.className="vw "+cls;el.setAttribute("role","dialog");el.setAttribute("aria-label",m.t);
  el.innerHTML=`<div class="vw-win ${cls}">${isPhoto?photoPage(m,rel):m.vert?shortPage(m):videoPage(m,rel)}</div>`;
  document.body.appendChild(el);document.body.classList.add("vw-open");el.firstElementChild.scrollTop=0;
  if(isPhoto&&m.img)montarVersoes(el,m,opt.busca||VS_BUSCA,opt.versao);VS_BUSCA="";montarFamilia(el,m);
  if(m.cuidado)montarCuidado(el,m);
  ligarBuscaPlayer(el,m);ligarTexto(el);
  if(typeof registrarEvento==="function")registrarEvento(m.id,"visita");
  el.querySelectorAll("img").forEach(i=>i.complete||i.addEventListener("load",()=>VW&&VW.fit&&VW.fit(),{once:true}));
  VW={el,m,onClose:opt.onClose,vai:el._vai};VW.fit=()=>encaixarJanela(el);VW.rs=()=>VW&&VW.fit();addEventListener("resize",VW.rs);requestAnimationFrame(VW.fit);[250,800,1600].forEach(t=>setTimeout(()=>VW&&VW.el===el&&VW.fit(),t));
  VW.key=ev=>{if(ev.key==="Escape"&&!el.querySelector(".dial")&&!document.querySelector(".env-pop,#modal.open.sobre"))closeViewer();
    // versões: setas do teclado (fora de campo de texto e sem janela por cima)
    else if(VW&&VW.vai&&(ev.key==="ArrowLeft"||ev.key==="ArrowRight")&&!ev.target.closest("input,textarea,select")&&!document.querySelector(".nsp-ov.open,.env-pop,#modal.open.sobre")){ev.preventDefault();VW.vai(ev.key==="ArrowLeft"?-1:1,true)}};document.addEventListener("keydown",VW.key);
  // ações que são <span> (visual de cada época) também funcionam pelo teclado
  el.addEventListener("keydown",ev=>{if((ev.key==="Enter"||ev.key===" ")&&ev.target.matches&&ev.target.matches("[role=button][data-act]")){ev.preventDefault();ev.target.click()}});
  el.addEventListener("click",ev=>{if(ev.target===el){closeViewer();return}const a=ev.target.closest("[data-act],[data-id],[data-like],[data-star]");if(!a)return;
    if(semVoto(m)&&(a.dataset.like||a.dataset.star)){ev.preventDefault();avisoCuidadoOff();return}
    if(a.dataset.id){ev.preventDefault();sndClick();opt.onPick&&opt.onPick(a.dataset.id);return}
    const act=a.dataset.act;if(a.tagName==="A"&&a.getAttribute("href")==="#")ev.preventDefault();
    if(act==="close")closeViewer();
    else if(act==="login"){if(typeof openLogin==="function")openLogin()}
    else if(act==="year")window.open("linha-do-tempo.html#"+encodeURIComponent(String(m.y)),"_blank","noopener");
    else if(act==="share")menuCompartilhar(a,m,el);
    else if(act==="wiki")window.open("memepedia.html#"+encodeURIComponent(m.id),"_blank","noopener");
    else if(act==="perf")abrirMeuPerfil();
    else if(act==="env")abrirEnviarMeme();
    else if(act==="coment"&&!isPhoto){if(semVoto(m))avisoCuidadoOff();else if(VW&&VW.cv)VW.cv.alternar()}
    else if(act==="coment"){const b=el.querySelector("[data-cmts]"),f=b&&b.querySelector(".cf [name=t]");if(!b)return;
      if(f&&!temConta()){needAccount("comentar");return}
      b.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});if(f)f.focus({preventScroll:true});else avisoCuidadoOff()}
    else if(act==="srx")fecharBuscaPlayer(el);
    else if(act==="naoabre"){avisarRede(m,"visitante");const d=a.parentElement;d.setAttribute("role","status");d.textContent="Obrigado! Vamos conferir."}
    else if(act==="reveal"){const c=el.querySelector(".cdo");if(c)c.classList.add("ok");sndClick()}
    else if(act==="snd"){SND.on=!SND.on;if(typeof salvarPrefPlayer==="function")salvarPrefPlayer({sons_epoca:SND.on});else try{localStorage.setItem("ns_snd",SND.on?"1":"0")}catch(e){}a.outerHTML=sndBtn();const nb=el.querySelector('[data-act="snd"]');nb&&nb.focus()}
    else if(act==="alr"){const on=!alertasLigados(m);if(typeof salvarPrefPlayer==="function")salvarPrefPlayer({alertas_epoca:on});else try{localStorage.setItem("ns_alertas",on?"1":"0")}catch(e){}
      if(!on)el.querySelectorAll(".etoast").forEach(t=>t.remove());a.outerHTML=alrBtn(m,a.classList.contains("nat"));const nb=el.querySelector('[data-act="alr"]');nb&&nb.focus()}
    else if(act==="savelink"){const u=el.querySelector(".ol").value.trim(),out=el.querySelector(".olm");const r=enviarLinkSugerido(m,u);
      if(r&&r.then){out.innerHTML='<div class="chk">Enviando…</div>';r.then(h=>{out.innerHTML=h||"";if(h&&h.includes("chk ok"))el.querySelector(".ol").value=""})}else out.innerHTML=r||""}
    else if(a.dataset.like){vote(+a.dataset.like)}
    else if(a.dataset.star){rate(+a.dataset.star)}
  });
  // notas e visualizações
  const e=isPhoto?null:vEra(m.y);let tot=localTotals(m.id);
  let paint=()=>{const mine=myVote(m.id);
    if(isPhoto){const n=tot.up;el.querySelectorAll("[data-like-photo]").forEach(b=>b.innerHTML=`<button class="plk ${mine.v===1?"on":""}" data-like="1">${icon("heart")}${fotoCurtir(redeFoto(m),mine.v===1,n)}</button>`);
      const l=el.querySelector("[data-likes]");if(l)l.textContent=`${fmt(n)} curtida${n===1?"":"s"}`;const no=el.querySelector("[data-notes]");if(no)no.textContent=`${fmt(n)} nota${n===1?"":"s"}`;return}
    const rt=el.querySelector("[data-rt]");if(rt)rt.innerHTML=m.vert?`<button class="tkl ${mine.v===1?"on":""}" data-like="1">${icon("heart")}<small>${short(tot.up)}</small></button>`:ratingHTML(e,tot,mine)};
  if(m.cuidado)el.classList.add("vw-cdo");
  if(semVoto(m)){const p0=paint;paint=()=>{p0();travarCuidado(el)};const xb=el.querySelector(".xrt>b");if(xb)xb.textContent="Avaliação desativada neste meme (selo de cuidado)."}
  paint();
  loadVotes(m.id).then(d=>{if(d&&VW&&VW.m===m){tot=d;paint()}});
  loadMeuVoto(m.id).then(d=>{if(d&&VW&&VW.m===m)paint()});
  if(isPhoto)initComments(el,m);else if(!semVoto(m))carregarComentariosVideo().then(()=>{if(VW&&VW.el===el)VW.cv=ComentariosVideo.montar(el,m)}).catch(()=>{});
  if(isPhoto)VW.toastT=setTimeout(()=>{if(VW&&VW.m===m&&typeof alertaDaEpoca==="function")alertaDaEpoca(el,m,true)},2500);
  // votar: exige conta. Otimista (pinta na hora) e volta atrás se o servidor recusar.
  async function votar(patch,aplicar){
    if(typeof needAccount==="function"&&needAccount("votar"))return;
    const mine=myVote(m.id),antesM={...mine},antesT={...tot};
    aplicar(mine);sndClick();paint();
    try{const r=await sendVote(m.id,patch);if(r&&VW&&VW.m===m){tot={up:r.up,down:r.down,sum:r.sum,n:r.n};if(r.meu)VOTOS_MEUS[m.id]={v:r.meu.v|0,s:r.meu.s|0};paint()}}
    catch(e){Object.assign(mine,antesM);tot=antesT;if(VW&&VW.m===m)paint();if(e&&e.status!==401)toast(e&&e.status===429?"Calma! Muitas ações seguidas. Tente daqui a pouco.":"Não consegui salvar o seu voto agora.",3000)}
  }
  function vote(v){const from=myVote(m.id).v,to=from===v?0:v;
    votar({v:to},mine=>{mine.v=to;if(!tot.local){if(from===1)tot.up--;if(from===-1)tot.down--;if(to===1)tot.up++;if(to===-1)tot.down++}})}
  function rate(st){const from=myVote(m.id).s||0;
    votar({s:st},mine=>{mine.s=st;if(!tot.local){if(from){tot.sum-=from;tot.n--}tot.sum+=st;tot.n++}})}
  if(!isPhoto){
    const setViews=n=>{const t=n==null?"":e===1?fmt(n):e===2?`${fmt(n)} exibições`:e===3?fmt(n):e===4?`${fmt(n)} visualizações`:e===5?`${short(n)} de visualizações`:`${fmt(n)} exibições no YouTube`;
      el.querySelectorAll("[data-views]").forEach(x=>x.textContent=t)};
    if(m.yt){setViews(null);ytStats([m.yt,...rel.slice(0,10).map(r=>r.yt)].filter(Boolean)).then(s=>{if(VW&&VW.m===m&&s[m.yt])setViews(s[m.yt].views)})}
    // imersão: discada, lan house, avisos da época
    const hooks={};
    if(discada(m.y))hooks.beforeStart=()=>dialUp(el);
    hooks.onPlay=()=>{if(!VW||VW.toasted)return;VW.toasted=1;if(typeof registrarEvento==="function")registrarEvento(m.id,"clique");VW.toastT=setTimeout(()=>{if(VW&&VW.m===m&&typeof alertaDaEpoca==="function")alertaDaEpoca(el,m,false)},4000)};
    if(opt.onEnd)hooks.onEnd=()=>opt.onEnd(m);
    VW.player=initPlayer(el.querySelector(".vp"),m,rel,id=>opt.onPick&&opt.onPick(id),hooks);
    if(lanhouse(m.y)){const b=document.createElement("div");b.className="lan";let s=29*60+59;b.innerHTML=`<b>LAN HOUSE</b><span>Máquina 07</span><span class="lt"></span><small>R$ 1,50/hora</small>`;el.querySelector(".vw-win").appendChild(b);el.querySelector(".vw-win").classList.add("tem-lan");const lt=b.querySelector(".lt");
      const tick=()=>{lt.textContent="Tempo restante "+String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");if(s>0)s--};tick();VW.clock=setInterval(tick,1000)}
    const ck=el.querySelector("[data-clock]");if(ck){const f=()=>ck.textContent=new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});f();VW.clock=setInterval(f,30000)}
  }
}

// discagem: tela de conexão + som do modem (anos de internet discada)
function dialUp(root){return new Promise(res=>{
  const d=document.createElement("div");d.className="dial";
  d.innerHTML=`<div class="dw"><div class="xtb"><span>${icon("culture","xi")}Conectando a Discador Internet Grátis</span><span class="xc"><i>✕</i></span></div><div class="db"><div class="dicon"><i></i><i></i><i></i></div><div><p class="ds">Discando...</p><div class="dp"><s></s></div><small>Linha telefônica ocupada? Avise a família que você vai usar a internet.</small></div></div><div class="dbt"><button class="sk">Pular</button><button>Cancelar</button></div></div>`;
  root.appendChild(d);sndModem();
  const steps=[["Discando 0800 444 1956...",0],["Verificando nome de usuário e senha...",3200],["Registrando seu computador na rede...",5000],["Conectado a 52,0 Kbps",6600]];
  const T=steps.map(([t,ms],i)=>setTimeout(()=>{d.querySelector(".ds").textContent=t;d.querySelector(".dp s").style.width=((i+1)/steps.length*100)+"%"},ms));
  const done=()=>{T.forEach(clearTimeout);clearTimeout(fin);if(SND.ctx){try{SND.ctx.close()}catch(e){}SND.ctx=null}d.remove();res()};
  const fin=setTimeout(done,7400);d.querySelectorAll("button").forEach(b=>b.onclick=done);
})}

// ---- janela inteira na tela: diminui a mídia até tudo caber, sem rolagem dentro da janela ----
// O vídeo (ou a foto) tem que caber inteiro na tela, com os controles, sem rolar. Antes a janela INTEIRA tinha que caber,
// então cada coisa nova embaixo do vídeo (troca de link, comentários, botões) encolhia o vídeo até ele ficar miúdo.
// Agora só o topo da janela até o fim do vídeo precisa caber; o resto (descrição, botões…) rola dentro da janela.
// Mede como se a parte das versões não existisse (.vs-mede esconde tudo dela): ela nunca muda o tamanho do player, em rede ou ano nenhum.
// Se por causa dela apareceu a barra de rolagem, a janela fica com a largura que teria sem a barra.
function encaixarJanela(el){
  const w=el.querySelector(".vw-win");if(!w)return;ajustarTexto(el);
  // texto aberto no "ver mais" também não mexe no player: mede com ele fechado e a janela só cresce para baixo
  const abertos=[...el.querySelectorAll(".dsc.tudo")];abertos.forEach(t=>t.classList.remove("tudo"));
  try{encaixarSemTexto(el,w)}finally{abertos.forEach(t=>t.classList.add("tudo"))}}
function encaixarSemTexto(el,w){
  if(!el.querySelector(".vv,.vs-bar,.cv")){encaixarMidia(el);return}
  const rolou=w.scrollTop,rolouFora=el.scrollTop; // medir esconde partes da janela: a rolagem volta para onde a pessoa estava
  ["width","max-width","flex"].forEach(k=>w.style.removeProperty(k));el.classList.add("vs-mede");
  let larg=0;try{encaixarMidia(el);larg=w.getBoundingClientRect().width}finally{el.classList.remove("vs-mede");w.scrollTop=rolou;el.scrollTop=rolouFora}
  if(Math.abs(w.getBoundingClientRect().width-larg)>.5)[["width",larg+"px"],["max-width","none"],["flex","none"]].forEach(([k,v])=>w.style.setProperty(k,v,"important"))}
function encaixarMidia(el){
  const w=el.querySelector(".vw-win");if(!w)return;
  const media=w.querySelector(".tkv")||w.querySelector(".vp-stage")||w.querySelector(".pimg");if(!media)return;
  media.style.maxWidth="";media.style.maxHeight="";
  const pad=innerWidth<=700||innerHeight<800?16:48,room=innerHeight-pad,folga=innerWidth<=700?8:24;
  const minH=innerWidth<=700?180:Math.min(300,Math.round(innerHeight*.42));
  // vídeo 4:3 (2005) no PC: as informações ficam numa coluna ao lado do vídeo (viewer.css), então basta o vídeo caber;
  // a janela inteira (com a folga de baixo para a plaquinha da lan house e os avisos da época) tem que caber na tela
  const lado=(media.closest(".vp-e1")||media.closest(".xpw.wmp"))&&matchMedia("(min-width: 901px)").matches;
  const fim=()=>{const wr=w.getBoundingClientRect(),mr=media.getBoundingClientRect();return lado?wr.height+8:mr.bottom-wr.top+folga};
  for(let i=0;i<4;i++){
    const over=fim()-room;if(over<=1)return;
    if(media.classList.contains("pimg")){const h=media.getBoundingClientRect().height;if(h<=minH)return;media.style.maxHeight=Math.max(minH,h-over)+"px";continue}
    const scr=media.querySelector(".vp-screen")||media,sr=scr.getBoundingClientRect();if(sr.height<=minH)return;
    const ar=sr.width/Math.max(1,sr.height),h=Math.max(minH,sr.height-over);
    media.style.maxWidth=Math.floor(h*ar)+"px";media.style.marginLeft="auto";media.style.marginRight="auto";
  }
}

// ---- selo de cuidado: memes com preconceito (ou que falam de suicídio) ficam borrados até a pessoa escolher ver ----
const CUIDADO={
  racismo:{nome:"racismo",lei:"Racismo é crime inafiançável e imprescritível (Constituição, art. 5º, XLII). Lei 7.716/1989, art. 20: praticar, induzir ou incitar discriminação de raça ou cor dá reclusão de 1 a 3 anos e multa, e de 2 a 5 anos se for pela internet ou por meios de comunicação. Injúria racial (art. 2º-A): reclusão de 2 a 5 anos e multa. Quando é “piada”, a pena aumenta de 1/3 até a metade (art. 20-A, Lei 14.532/2023).",
    orgs:[["Geledés – Instituto da Mulher Negra","https://www.geledes.org.br"],["Educafro","https://www.educafro.org.br"],["Denuncie: Disque 100 (Direitos Humanos)","https://www.gov.br/mdh/pt-br/ondh"]]},
  lgbtfobia:{nome:"LGBTQIAPN+fobia",lei:"Desde 2019 o STF enquadra homofobia e transfobia na Lei do Racismo (ADO 26 e MI 4.733): reclusão de 1 a 3 anos e multa, e de 2 a 5 anos se for pela internet. Ofensa direta a uma pessoa LGBTQIAPN+ pode ser injúria racial (art. 2º-A da Lei 7.716/1989).",
    orgs:[["ANTRA – Associação Nacional de Travestis e Transexuais","https://antrabrasil.org"],["Grupo Gay da Bahia","https://grupogaydabahia.com.br"],["Denuncie: Disque 100 (Direitos Humanos)","https://www.gov.br/mdh/pt-br/ondh"]]},
  machismo:{nome:"machismo",lei:"Violência psicológica contra a mulher é crime (Código Penal, art. 147-B, Lei 14.188/2021): reclusão de 6 meses a 2 anos e multa. Em março de 2026 o Senado aprovou o projeto que inclui a misoginia na Lei do Racismo (PL 896/2023, pena de 2 a 5 anos); confira se a Câmara já aprovou.",
    orgs:[["Instituto Maria da Penha","https://www.institutomariadapenha.org.br"],["Think Olga","https://thinkolga.com"],["Denuncie: Ligue 180","https://www.gov.br/mulheres/pt-br/ligue180"]]},
  capacitismo:{nome:"capacitismo",lei:"Discriminar pessoa com deficiência é crime (Lei 13.146/2015, art. 88): reclusão de 1 a 3 anos e multa, aumentada se for pela internet.",
    orgs:[["Instituto Jô Clemente","https://www.ijc.org.br"],["Denuncie: Disque 100 (Direitos Humanos)","https://www.gov.br/mdh/pt-br/ondh"]]},
  xenofobia:{nome:"xenofobia",lei:"Discriminar alguém pela procedência — de outro país ou de outra região do Brasil, como nordestinos e nortistas — é crime (Lei 7.716/1989, art. 20): reclusão de 1 a 3 anos e multa, e de 2 a 5 anos se for pela internet. Injúria por procedência nacional (art. 2º-A): reclusão de 2 a 5 anos e multa.",
    orgs:[["Missão Paz","https://www.missaonspaz.org"],["IMDH – Instituto Migrações e Direitos Humanos","https://www.migrante.org.br"],["Denuncie: Disque 100 (Direitos Humanos)","https://www.gov.br/mdh/pt-br/ondh"]]},
  intolerancia_religiosa:{nome:"intolerância religiosa",lei:"Discriminar por religião é crime (Lei 7.716/1989, art. 20): reclusão de 1 a 3 anos e multa, e de 2 a 5 anos se for pela internet. Zombar publicamente de alguém por causa da crença ou ofender um culto também é crime (Código Penal, art. 208).",
    orgs:[["KOINONIA – Presença Ecumênica e Serviço","https://www.koinonia.org.br"],["Denuncie: Disque 100 (Direitos Humanos)","https://www.gov.br/mdh/pt-br/ondh"]]},
  gordofobia:{nome:"gordofobia",lei:"Ainda não há um crime específico (o PL 1.786/2022, que inclui a gordofobia na Lei do Racismo, está na Câmara), mas ofender alguém pelo corpo pode ser injúria (Código Penal, art. 140) e dá indenização por dano moral.",
    orgs:[["Gorda na Lei","https://www.instagram.com/gordanalei"],["Denuncie: Disque 100 (Direitos Humanos)","https://www.gov.br/mdh/pt-br/ondh"]]},
  etarismo:{nome:"etarismo",lei:"Desdenhar, humilhar, menosprezar ou discriminar pessoa idosa é crime (Estatuto da Pessoa Idosa, Lei 10.741/2003, art. 96): reclusão de 6 meses a 1 ano e multa.",
    orgs:[["SBGG – Sociedade Brasileira de Geriatria e Gerontologia","https://sbgg.org.br"],["Denuncie: Disque 100 (Direitos Humanos)","https://www.gov.br/mdh/pt-br/ondh"]]},
  // suicídio não é preconceito: o texto do museu, a lei e os links mudam (o foco é acolher e indicar onde pedir ajuda)
  suicidio:{nome:"menção a suicídio",
    museu:"O Não Salvo é um museu da internet brasileira. Este registro fica aqui como memória: na época, muita gente fazia piada com suicídio sem pensar em quem estava passando por isso. Hoje sabemos que não é brincadeira.",
    apoio:"Se você está passando por um momento difícil, você não está sozinho: converse com o CVV pelo telefone 188 (ligação gratuita, 24 horas) ou pelo chat no site deles.",
    lei:"Induzir, instigar ou ajudar alguém a se suicidar ou a se automutilar é crime (Código Penal, art. 122, Lei 13.968/2019): reclusão de 6 meses a 2 anos, e a pena pode dobrar se for pela internet, por rede social ou em transmissão ao vivo.",
    rotLei:"Incentivar o suicídio é crime.",rotOrgs:"Onde buscar ajuda:",
    orgs:[["CVV – Centro de Valorização da Vida (ligue 188)","https://cvv.org.br"],["Mapa da Saúde Mental","https://mapasaudemental.com.br"]]},
  // +18 não é preconceito: é conteúdo adulto (sexo, nudez, violência forte, drogas). Só abre para quem diz ter 18 anos ou mais
  adulto:{nome:"conteúdo +18",selo:"+18",contem:"conteúdo para maiores de 18 anos",
    museu:"O Não Salvo é um museu da internet brasileira. Este registro fica aqui como memória, mas tem conteúdo adulto (sexo, nudez, violência forte, drogas ou linguagem sexual explícita) e não é indicado para menores de 18 anos.",
    rotLei:"Classificação indicativa.",
    lei:"Pelo Estatuto da Criança e do Adolescente (Lei 8.069/1990, arts. 74 a 76) e pela classificação indicativa do Ministério da Justiça, conteúdo assim não é recomendado para menores de 18 anos. Desde março de 2026, o ECA Digital (Lei 15.211/2025) diz que só declarar a idade não basta: quem oferece conteúdo assim precisa verificar a idade de verdade.",
    rotOrgs:"Para saber mais:",ver:"Tenho 18 anos ou mais, quero ver",
    orgs:[["Classificação indicativa (Ministério da Justiça)","https://www.gov.br/mj/pt-br/assuntos/seus-direitos/classificacao"],["SaferNet Brasil (internet segura)","https://new.safernet.org.br"]]}
};
function cuidadoHTML(m,curto){const c=CUIDADO[m.cuidado.tipo]||CUIDADO.racismo;
  return`<div class="cdo-selo${c.selo?" cdo-18":""}">${c.selo?`<i class="cdo-18b" aria-hidden="true">${c.selo}</i>`:icon("care","in")}<b>${c.selo?"Proibido para menores de 18":"Selo de cuidado"}</b><span>${c.contem||"contém "+c.nome}</span></div>${curto?"":`<p>${escapeHtml(m.cuidado.nota||"")}</p>
   <p>${c.museu||"O Não Salvo é um museu da internet brasileira. Este registro fica aqui como memória: na época, muita gente achava esse tipo de piada “normal”. Hoje sabemos que não é. Isso não é humor, é preconceito."}</p>
   ${c.apoio?`<p class="cdo-apoio"><b>Precisa conversar?</b> ${c.apoio}</p>`:""}
   <p class="cdo-lei"><b>${c.rotLei||"É crime."}</b> ${c.lei}</p>
   <div class="cdo-orgs"><small>${c.rotOrgs||"Quem luta contra isso:"}</small>${c.orgs.map(([n,u])=>`<a href="${u}" target="_blank" rel="noopener">${icon("extlink","in")}${n}</a>`).join("")}</div>`}`}
// memes com selo de cuidado (menos o +18): sem nota, sem curtida e sem comentário (compartilhar pode)
const CDO_OFF="Desativado: meme com selo de cuidado";
function avisoCuidadoOff(){toast("Neste meme não dá para avaliar, curtir nem comentar (selo de cuidado).",3200)}
function travarCuidado(el){
  el.querySelectorAll("[data-rt] button,[data-like-photo] button,.tkr .tki:not([data-act=share])").forEach(b=>{b.setAttribute("aria-disabled","true");b.title=CDO_OFF;b.classList.add("cdo-off")});
  el.querySelectorAll("[data-stars] small").forEach(x=>x.textContent="Avaliação desativada")}
// onde o vídeo/foto realmente está: o Não Salvo só mostra o conteúdo pelo player oficial da plataforma
// (vídeo do X que toca direto no nosso player não passa pela verificação da plataforma: aí não há o que prometer)
function plataformaDoMeme(m){if(m.yt)return"YouTube";if(m.fb)return"Facebook";if(m.mp4||m.vid)return"";if(m.rede&&m.rede.tipo==="x")return"X (Twitter)";
  if(m.rede)return({instagram:"Instagram",tiktok:"TikTok"})[m.rede.tipo]||"rede de origem";return""}
// aviso completo (tela por cima do meme): topo com ícone e título, blocos curtos, a lei recolhida e as organizações em botões
function cuidadoAvisoHTML(m){const c=CUIDADO[m.cuidado.tipo]||CUIDADO.racismo,adulto=!!c.selo,apoio=!!c.apoio,pl=plataformaDoMeme(m);
  const titulo=adulto?"Conteúdo para maiores de 18 anos":apoio?"Este meme fala de suicídio":"Este meme tem conteúdo preconceituoso";
  const sub=adulto?"Pode ter sexo, nudez, violência forte, drogas ou linguagem sexual explícita.":apoio?"Ele está escondido até você decidir ver. Se o assunto for pesado para você agora, tudo bem voltar.":"Ele está escondido até você decidir ver. Leia antes por que ele continua no museu.";
  const bloco=(ic,t,x)=>`<div class="cdn-blk"><i aria-hidden="true">${icon(ic)}</i><div><b>${t}</b><p>${x}</p></div></div>`;
  return`<div class="cdn-top"><span class="cdn-ic" aria-hidden="true">${adulto?`<i class="cdo-18b">${c.selo}</i>`:icon("care")}</span>
    <span class="cdn-k">${adulto?"Proibido para menores de 18":"Selo de cuidado · "+(c.contem||"contém "+c.nome)}</span>
    <h2 id="cdnT">${titulo}</h2><p>${sub}</p></div>
  <div class="cdn-bd">
    ${c.apoio?`<div class="cdn-apoio"><b>Precisa conversar?</b> ${c.apoio}</div>`:""}
    ${m.cuidado.nota?bloco("alert","Por que o selo",escapeHtml(m.cuidado.nota)):""}
    ${bloco("book","Por que ele está no museu",c.museu||"O Não Salvo é um museu da internet brasileira. Este registro fica aqui como memória: na época, muita gente achava esse tipo de piada “normal”. Hoje sabemos que não é. Isso não é humor, é preconceito.")}
    ${adulto&&pl?`<div class="cdn-idade"><b>${icon("lock")}Quem confere a sua idade</b><p>O Não Salvo não guarda este conteúdo: ele só mostra o que está publicado no <strong>${pl}</strong>, pelo player oficial. Clicar no botão abaixo não é verificação de idade (pelo ECA Digital, só declarar a idade não basta). A verificação é feita pela própria plataforma, que pode pedir para você entrar na conta ou confirmar a idade antes de mostrar o vídeo.</p></div>`:""}
    <details class="cdn-lei"><summary>${icon("lock")}${c.rotLei?c.rotLei.replace(/\.$/,""):"É crime: o que diz a lei"}</summary><p>${c.lei}</p></details>
    <div class="cdn-orgs"><small>${(c.rotOrgs||"Quem luta contra isso:").replace(/:$/,"")}</small><div>${c.orgs.map(([n,u])=>`<a href="${u}" target="_blank" rel="noopener">${icon("extlink")}${n}</a>`).join("")}</div></div>
  </div>`}
function montarCuidado(el,m){
  const w=el.querySelector(".vw-win");if(!w)return;
  const box=document.createElement("div");box.className="cdo";
  const c=CUIDADO[m.cuidado.tipo]||{};
  box.innerHTML=`<div class="cdo-in${c.selo?" t-18":c.apoio?" t-apoio":""}">${cuidadoAvisoHTML(m)}<div class="cdn-bts"><button class="cdo-ver" data-act="reveal">${icon("eye","in")}${c.ver||"Entendi, quero ver"}</button><button class="cdo-sair" data-act="close">Voltar</button></div></div>`;
  w.appendChild(box);
  const info=document.createElement("div");info.className="cdo-faixa";info.innerHTML=cuidadoHTML(m,true)+`<button data-act="cdoinfo">por quê?</button>`;
  const alvo=w.querySelector(".vbs");if(alvo)alvo.before(info);
  info.querySelector("button").onclick=ev=>{ev.stopPropagation();box.classList.remove("ok")};
}
