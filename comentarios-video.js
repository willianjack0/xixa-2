// Comentários nos players de vídeo: um jeito para cada época (deitados, e0 a e5) e para cada app (vídeos em pé).
// Começam escondidos: a lista e o campo só aparecem quando a pessoa abre. Baixado pelo viewer.js quando um vídeo abre (montarComentariosVideo).
// O tamanho do vídeo não muda por causa deles: o encaixarJanela mede com o .cv escondido (.vs-mede).
(function(){
"use strict";
const E=escapeHtml,MAX=300,AZUL=["#ff6fae","#e79a2b","#4cc3ff","#5fd38a","#b79bff","#ff8a6b"],ESCURA=["#a3007c","#006b2e","#0a3fb5","#8a3b00","#5b1d8a","#8e1b1b"];
const cor=(n,L)=>L[[...n].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7)%L.length];
const LAP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4 20l1-4L16.500 4.500l3 3L8 19z"/></svg>';
const LIX='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13"/></svg>';
const AVIAO='<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M3 20.500 21.500 12 3 3.500 3 10l12 2-12 2z"/></svg>';
const gato=(g,nome)=>`<span class="cv-g" aria-hidden="true">${gatoValido(g)?catSVG(g):`<b>${E((nome||"?").trim().charAt(0).toUpperCase())}</b>`}</span>`;
const meuGato=()=>{const u=SESSAO&&SESSAO.usuario||{};return gato(u.avatar_gato,u.apelido)};
const dia=em=>{const d=new Date(em);return isNaN(d)?"":d.toLocaleDateString("pt-BR")};
function ha(em){const s=Math.max(0,(Date.now()-new Date(em))/1e3);if(isNaN(s))return"";const p=(n,a,b)=>`há ${n} ${n===1?a:b}`;
  return s<60?"agora mesmo":s<3600?p(Math.floor(s/60),"minuto","minutos"):s<86400?p(Math.floor(s/3600),"hora","horas"):s<2592e3?p(Math.floor(s/86400),"dia","dias"):s<31536e3?p(Math.floor(s/2592e3),"mês","meses"):p(Math.floor(s/31536e3),"ano","anos")}
const sfx=c=>c.editado?" (editado)":"",data=c=>ha(c.em)+sfx(c);

// ---- botões do comentário (editar: só de quem escreveu; excluir: também moderação) ----
const links=c=>c.pode_editar||c.pode_apagar?`<span class="cv-ops">${c.pode_editar?'<button type="button" data-cv="editar">Editar</button>':""}${c.pode_apagar?'<button type="button" data-cv="excluir">Excluir</button>':""}</span>`:"";
const menu=(c,pontos,ex="Excluir")=>c.pode_editar||c.pode_apagar?`<span class="cv-mm"><button type="button" class="cv-mb" data-cv="menu" aria-haspopup="true" aria-expanded="${!!c._menu}" aria-label="Opções do comentário de ${E(c.autor)}">${pontos}</button>${c._menu?`<span class="cv-mu" role="menu">${c.pode_editar?`<button type="button" role="menuitem" data-cv="editar">${LAP}Editar</button>`:""}${c.pode_apagar?`<button type="button" role="menuitem" class="xx" data-cv="excluir">${LIX}${ex}</button>`:""}</span>`:""}</span>`:"";
const texto=(c,cls="")=>c._ed?`<form class="cv-ed" data-form="editar"><textarea maxlength="${MAX}" rows="2" aria-label="Editar o comentário">${E(c._txt??c.texto)}</textarea><div><button type="button" data-cv="cancelar">Cancelar</button><button type="submit" class="ok">Salvar</button></div></form>`
  :`<p class="cv-t${cls}">${E(c.texto)}</p>${c._ex?`<div class="cv-ed cv-ex" role="group" aria-label="Excluir o comentário"><b>Excluir este comentário?</b><div><button type="button" data-cv="cancelar">Cancelar</button><button type="button" class="no" data-cv="confirma">Excluir</button></div></div>`:""}`;
const ops=(c,f)=>c._ed||c._ex?"":f(c);

// ---- campo de comentar ----
const campo=(ph,area)=>area?`<textarea name="t" rows="2" maxlength="${MAX}" placeholder="${ph}" aria-label="${ph}"></textarea>`:`<input name="t" maxlength="${MAX}" placeholder="${ph}" aria-label="${ph}" autocomplete="off" enterkeyhint="send">`;
const pote='<input class="cv-pote" name="bot-field" tabindex="-1" autocomplete="off" aria-hidden="true">';
const entrar=(q="comentar")=>`<button type="button" class="cv-entrar" data-cv="entrar">Entre na sua conta para ${q}</button>`;
const plural=(n,um,muitos)=>n===1?`1 ${um}`:`${fmt(n)} ${muitos}`;

// ---- vídeos deitados: fechado(n), aberto(n) → cabeçalho, e como cada comentário é desenhado. novos = os mais novos em cima (campo no alto) ----
const JAN=(t,b)=>`<div class="xtb"><span>${icon("comment","xi")}${t}</span>${b}</div>`;
const EPOCA={
  e0:{fe:n=>JAN(n?`Conversa (${fmt(n)})`:"Conversa",`<button type="button" class="cv-xp" data-cv="abrir">${n?"Abrir conversa":"Comentar"}</button>`),
    ab:(n,l,f)=>JAN(`Conversa (${fmt(n)})`,'<button type="button" class="cv-xp" data-cv="abrir">Ocultar</button>')+`<div class="ms"><div class="cv-l">${l}</div>${f}</div>`,
    vazio:"Ninguém comentou ainda.",form:()=>`${campo("Escreva um comentário…",1)}<button type="submit">Enviar</button><small>Comentando como <b>${E(meuApelido())}</b></small>`,
    li:c=>`<b>${E(c.autor)} diz:</b> <small>(${dia(c.em)})${sfx(c)}</small><div style="color:${cor(c.autor,ESCURA)}">${texto(c)}</div>${ops(c,links)}`},
  e1:{novos:1,fe:n=>`<h5>Comentários e respostas (${fmt(n)})<button type="button" class="cv-a" data-cv="abrir">${n?"mostrar comentários":"comentar"}</button></h5>`,
    ab:(n,l,f)=>`<h5>Comentários e respostas (${fmt(n)})<button type="button" class="cv-a" data-cv="abrir">ocultar</button></h5>${f}<div class="cv-l">${l}</div>`,
    vazio:"Este vídeo ainda não tem comentários.",form:()=>`${campo("Escreva um comentário de texto",1)}<button type="submit">Postar comentário</button>`,
    li:c=>`<div class="hh"><b>${E(c.autor)}</b> <small>(${data(c)})</small>${ops(c,links)}</div>${texto(c)}`},
  e2:{fe:n=>`<h5 class="cx2"><button type="button" data-cv="abrir"><i aria-hidden="true">▶</i>Comentários de texto (${fmt(n)})<span>${n?"mostrar":"comentar"}</span></button></h5>`,
    ab:(n,l,f)=>`<h5><button type="button" data-cv="abrir"><i aria-hidden="true">▼</i>Comentários de texto (${fmt(n)})<span>ocultar</span></button></h5><div class="cv-l">${l}</div>${f}`,
    vazio:"Este vídeo ainda não tem comentários.",form:()=>`<b>Comente este vídeo</b>${campo("Escreva aqui",1)}<button type="submit">Postar comentário</button>`,
    li:c=>`<b class="nm">${E(c.autor)}</b> <small>${data(c)}</small>${texto(c)}${ops(c,links)}`},
  e3:{novos:1,fe:n=>`<button type="button" class="cv-bt" data-cv="abrir">${n?`Mostrar ${n===1?"1 comentário":`os ${fmt(n)} comentários`}`:"Seja o primeiro a comentar"} <i aria-hidden="true">▾</i></button>`,
    ab:(n,l,f)=>`${f}<h5>Todos os comentários (${fmt(n)})<button type="button" class="cv-bt oc" data-cv="abrir">Ocultar</button></h5><div class="cv-l">${l}</div>`,
    vazio:"Ninguém comentou ainda.",form:()=>`${meuGato()}${campo("Comente este vídeo…")}<button type="submit">Postar</button>`,
    li:c=>`${gato(c.gato,c.autor)}<div>${texto(c)}<small><b class="nm">${E(c.autor)}</b> ${data(c)}</small>${ops(c,links)}</div>`},
  e4:{novos:1,fe:n=>`<button type="button" class="cv-bt" data-cv="abrir">${n?`MOSTRAR COMENTÁRIOS <span>• ${fmt(n)}</span>`:"COMENTAR"} <i aria-hidden="true">▾</i></button>`,
    ab:(n,l,f)=>`<h5>COMENTÁRIOS <span>• ${fmt(n)}</span><button type="button" class="cv-bt oc" data-cv="abrir">OCULTAR <i aria-hidden="true">▴</i></button></h5>${f}<div class="cv-l">${l}</div>`,
    vazio:"Seja o primeiro a comentar.",form:()=>`${meuGato()}${campo("Comentário público…")}<button type="submit">Comentar</button>`,
    li:c=>`${gato(c.gato,c.autor)}<div><b class="nm">${E(c.autor)}</b> <small>${data(c)}</small>${texto(c)}</div>${ops(c,x=>menu(x,"⋮"))}`},
  e5:{novos:1,fe:n=>`<button type="button" class="cv-bt" data-cv="abrir"><b>Comentários</b><span>${fmt(n)}</span><em>${n?"Ver e comentar":"Seja o primeiro"}</em><i aria-hidden="true">⌄</i></button>`,
    ab:(n,l,f)=>`<h5>${plural(n,"comentário","comentários")}<button type="button" class="cv-bt oc" data-cv="abrir">Ocultar</button></h5>${f}<div class="cv-l">${l}</div>`,
    vazio:"Seja o primeiro a comentar.",form:()=>`${meuGato()}${campo("Adicione um comentário…")}<button type="submit">Comentar</button>`,
    li:c=>`${gato(c.gato,c.autor)}<div><b>@${E(c.autor)}</b> <small>${data(c)}</small>${texto(c)}</div>${ops(c,x=>menu(x,"⋮"))}`}
};
// ---- vídeos em pé: t = título, li = cada comentário, ph e bt = campo e botão ----
const linha=(arroba,pontos="⋯")=>c=>`${gato(c.gato,c.autor)}<div><b>${arroba}${E(c.autor)}</b><small>${data(c)}</small>${texto(c)}</div>${ops(c,x=>menu(x,pontos))}`;
const APP={
  zap:{t:()=>"Família ❤",s:n=>plural(n,"mensagem","mensagens"),ph:"Mensagem",bt:AVIAO,sem:1,vazio:"Ninguém mandou mensagem ainda.",
    li:c=>`${c.pode_editar?"":`<b style="color:${cor(c.autor,AZUL)}">${E(c.autor)}</b>`}${texto(c)}<small>${data(c)}</small>${ops(c,x=>menu(x,"⌄","Apagar"))}`},
  snap:{t:()=>"Chat",s:n=>fmt(n),ph:"Enviar um chat",bt:"Enviar",sem:1,vazio:"Ninguém mandou um chat ainda.",
    li:c=>`<div class="sn" style="--c:${c.pode_editar?"#ff5a6a":cor(c.autor,AZUL)}"><b>${c.pode_editar?"EU":E(c.autor.toUpperCase())}</b><small>${data(c)}</small>${texto(c)}</div>${ops(c,x=>menu(x,"⋯"))}`},
  musically:{t:n=>plural(n,"comentário","comentários"),ph:"Diga algo legal",bt:"Enviar",li:linha("@")},
  stories:{t:()=>"Respostas ao story",s:n=>fmt(n),ph:"Responder a naosalvo…",bt:"Enviar",vazio:"Ninguém respondeu ainda.",
    li:c=>`${c.pode_editar?"":gato(c.gato,c.autor)}<div><small>${c.pode_editar?"":E(c.autor)+" · "}${data(c)}</small>${texto(c)}</div>${ops(c,x=>menu(x,"⋯"))}`},
  tiktok:{t:n=>plural(n,"comentário","comentários"),ph:"Adicionar comentário…",bt:"Publicar",li:linha("")},
  reels:{t:()=>"Comentários",ph:"Adicione um comentário…",bt:"Publicar",li:linha("")},
  shorts:{t:()=>"Comentários",s:n=>fmt(n),ph:"Adicione um comentário…",bt:AVIAO,li:linha("@","⋮")},
  kwai:{t:n=>`Comentários (${fmt(n)})`,ph:"Comente aqui, vai!",bt:"Enviar",li:linha("")}
};

/** Monta no player aberto (el = a janela, m = o meme). Devolve { alternar } para o balãozinho dos vídeos em pé. */
function montar(el,m){
  const w=el.querySelector(".vw-win"),em_pe=!!m.vert,ap=em_pe?appCurto(m):"",D=em_pe?APP[ap]:EPOCA["e"+vEra(m.y)],k=em_pe?"app":"e"+vEra(m.y);
  const cel=()=>matchMedia("(max-width:700px)").matches;
  let L=[],total=0,aberto=false,erro=false,rasc="",enviando=false;
  const cx=document.createElement("section");cx.className=`cv cv-${k}${ap?" cv-"+ap:""}`;cx.setAttribute("aria-label","Comentários");
  let janela=null; // vídeo em pé: a folha (celular) ou o painel (computador)
  if(em_pe)w.querySelector(".vbs").after(cx);
  else if(k==="e0")w.querySelector(".xpw").after(cx);
  else if(k==="e1")w.querySelector(".yc").after(cx);
  else w.querySelector(".yc main").append(cx);
  const bolha=w.querySelector(".tkr [data-act=coment]");
  const alvo=()=>em_pe&&janela?janela:cx;
  const lista=()=>erro?'<p class="cv-0">Não deu para carregar os comentários. <button type="button" class="cv-a" data-cv="recarregar">Tentar de novo</button></p>'
    :L.length?(D.novos?[...L].reverse():L).map(c=>`<div class="cv-i${c.pode_editar?" eu":""}${c._ed||c._ex?" mexe":""}" data-c="${c.id}">${D.li(c)}</div>`).join(""):`<p class="cv-0">${D.vazio||"Seja o primeiro a comentar."}</p>`;
  const form=()=>`<form class="cv-f" data-form="novo" autocomplete="off">${pote}${temConta()?em_pe?`${D.sem?"":meuGato()}${campo(D.ph)}<button type="submit"${D.bt===AVIAO?' aria-label="Enviar"':""}>${D.bt}</button>`:D.form():entrar()}</form>`;
  function pintar(foco){
    const a=alvo(),l0=a.querySelector(".cv-l"),topo=l0?l0.scrollTop:0,c0=a.querySelector('.cv-f [name=t]'),tinha=c0&&document.activeElement===c0;if(c0)rasc=c0.value;
    if(bolha){bolha.querySelector("small").textContent=short(total);bolha.setAttribute("aria-expanded",String(aberto));bolha.setAttribute("aria-label",`Comentários: ${fmt(total)}`)}
    if(em_pe){
      cx.innerHTML=aberto?"":`<button type="button" class="cv-ver" data-cv="abrir">${icon("comment","in")}${total?`Ver ${total===1?"o comentário":`os ${fmt(total)} comentários`}`:"Seja o primeiro a comentar"}</button>`;
      if(!aberto){if(janela){janela.remove();janela=null}}
      else{if(!janela){janela=document.createElement("section");janela.setAttribute("aria-label","Comentários");ligar(janela);const f=cel();janela.className=`cv cv-app cv-${ap} ${f?"cv-folha":"cv-lado"}`;if(f)w.querySelector(".tkv").append(janela);else cx.after(janela)}
        janela.innerHTML=`<header><b>${D.t(total)}</b>${D.s?`<span>${D.s(total)}</span>`:""}<button type="button" class="cv-x" data-cv="abrir" aria-label="Fechar os comentários">×</button></header><div class="cv-l" tabindex="0" role="region" aria-label="Lista de comentários">${lista()}</div>${form()}`;medir()}
    }else{cx.classList.toggle("fe",!aberto);cx.innerHTML=aberto?D.ab(total,lista(),form()):D.fe(total);const b=cx.querySelector("[data-cv=abrir]");if(b)b.setAttribute("aria-expanded",String(aberto))}
    const n=alvo(),t=n.querySelector(".cv-f [name=t]"),l=n.querySelector(".cv-l");if(t&&rasc)t.value=rasc;if(l)l.scrollTop=topo;
    if(tinha&&t)t.focus({preventScroll:true});if(foco){const f=n.querySelector(foco);f&&f.focus({preventScroll:true})}
    if(VW&&VW.el===el&&VW.fit)VW.fit()}
  // computador: o painel vai do fim dos botões até o fim do vídeo; sem espaço, fica com um tamanho mínimo e a janela rola
  function medir(){if(!janela||!janela.classList.contains("cv-lado"))return;const v=w.querySelector(".tkv").getBoundingClientRect();janela.style.height=Math.max(270,Math.round(v.bottom-janela.getBoundingClientRect().top))+"px"}
  const carregar=async()=>{const d=await apiGet("/api/comentarios?id="+encodeURIComponent(m.id));if(!el.isConnected)return;erro=!(d&&Array.isArray(d.itens));if(!erro){L=d.itens;total=Number.isInteger(d.total)?d.total:L.length}pintar();if(aberto)fim()};
  const fim=()=>{const l=alvo().querySelector(".cv-l");if(l)l.scrollTop=D.novos?0:l.scrollHeight};
  function alternar(){aberto=!aberto;const f=w.querySelector(".vv-folha");if(aberto&&f)f.hidden=true;L.forEach(limpa);pintar();if(aberto)fim();
    const s=em_pe?aberto?".cv-x":null:"[data-cv=abrir]";if(s)alvo().querySelector(s)?.focus({preventScroll:true});else if(em_pe)(bolha&&cel()?bolha:cx.querySelector(".cv-ver"))?.focus({preventScroll:true});
    if(aberto&&!(em_pe&&cel()))alvo().scrollIntoView({block:"nearest",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})}
  const limpa=c=>{delete c._ed;delete c._ex;delete c._menu;delete c._txt};
  const doItem=e=>{const i=e.closest("[data-c]");return i&&L.find(c=>String(c.id)===i.dataset.c)};
  const falhou=(e,msg)=>{if(e&&e.status===401){needAccount("comentar");return}toast((e&&e.erro)||msg,3200)};
  async function pedir(metodo,c,corpo){const r=await fetch("/api/comentarios/"+encodeURIComponent(c.id),{method:metodo,credentials:"same-origin",headers:{...(corpo?{"content-type":"application/json"}:{}),"X-CSRF":SESSAO&&SESSAO.csrf||""},body:corpo?JSON.stringify(corpo):undefined}).catch(()=>null);
    const j=r&&await r.json().catch(()=>null);if(!r||!r.ok)throw Object.assign({},j||{},{status:r?r.status:0});return j}
  function ligar(a){
    a.addEventListener("click",async ev=>{const b=ev.target.closest("[data-cv]");
      if(!b){const x=L.find(c=>c._menu);if(x){delete x._menu;pintar()}return}
      ev.stopPropagation();const q=b.dataset.cv,c=doItem(b);
      if(q==="abrir")alternar();else if(q==="recarregar")carregar();else if(q==="entrar")needAccount("comentar");
      else if(!c)return;
      else if(q==="menu"){const v=!c._menu;L.forEach(limpa);if(v)c._menu=1;pintar(`[data-c="${c.id}"] ${v?".cv-mu button":".cv-mb"}`);
        const u=alvo().querySelector(".cv-mu"),l=alvo().querySelector(".cv-l");if(u&&em_pe&&u.getBoundingClientRect().bottom>l.getBoundingClientRect().bottom-4)u.classList.add("sobe")}
      else if(q==="editar"){L.forEach(limpa);c._ed=1;pintar();const t=alvo().querySelector(".cv-ed textarea");if(t){t.focus({preventScroll:true});t.setSelectionRange(t.value.length,t.value.length);t.closest("[data-c]").scrollIntoView({block:"nearest"})}}
      else if(q==="excluir"){L.forEach(limpa);c._ex=1;pintar(".cv-ex button");alvo().querySelector(".cv-ex")?.scrollIntoView({block:"nearest"})}
      else if(q==="cancelar"){limpa(c);pintar(`[data-c="${c.id}"] :is(.cv-mb,.cv-ops button)`)}
      else if(q==="confirma"){b.disabled=true;try{await pedir("DELETE",c);L=L.filter(x=>x!==c);total=Math.max(0,total-1);pintar(em_pe?".cv-x":"[data-cv=abrir]");toast("Comentário excluído.")}catch(e){if(e.status===404){L=L.filter(x=>x!==c);total=Math.max(0,total-1);pintar();return}b.disabled=false;falhou(e,"Não foi possível excluir o comentário.")}}});
    a.addEventListener("submit",async ev=>{ev.preventDefault();ev.stopPropagation();const f=ev.target,bt=f.querySelector("[type=submit]");
      if(f.dataset.form==="editar"){const c=doItem(f),t=f.querySelector("textarea").value.trim();if(!t||!c)return;bt.disabled=true;
        try{const r=await pedir("PATCH",c,{texto:t});limpa(c);c.texto=r.texto;c.editado=r.editado;pintar(`[data-c="${c.id}"] :is(.cv-mb,.cv-ops button)`)}catch(e){bt.disabled=false;falhou(e,"Não foi possível salvar o comentário.")}return}
      const i=f.t,t=i?i.value.trim():"";if(!t||enviando)return;if(!temConta()){needAccount("comentar");return}
      enviando=true;bt.disabled=true;
      try{const r=await postComSessao("/api/comentarios",{id:m.id,texto:t,"bot-field":f["bot-field"].value});if(!r||!r.id)throw {};
        L.push({gato:null,pode_editar:true,pode_apagar:true,...r});total++;i.value="";rasc="";sndPop();pintar(".cv-f [name=t]");fim()}
      catch(e){bt.disabled=false;falhou(e,"Não foi possível enviar o comentário. Tente de novo.")}finally{enviando=false}});
    // o que está sendo editado não se perde se a lista for redesenhada; Esc fecha primeiro o que está aberto aqui dentro
    a.addEventListener("input",ev=>{const c=ev.target.closest(".cv-ed")&&doItem(ev.target);if(c)c._txt=ev.target.value});
    a.addEventListener("keydown",ev=>{if(ev.key!=="Escape")return;const c=L.find(x=>x._menu||x._ed||x._ex);if(c){ev.stopPropagation();limpa(c);pintar(`[data-c="${c.id}"] :is(.cv-mb,.cv-ops button)`)}else if(aberto){ev.stopPropagation();alternar()}})}
  ligar(cx);pintar();carregar();
  const rs=()=>{if(!el.isConnected){removeEventListener("resize",rs);return}if(janela&&janela.classList.contains("cv-folha")!==cel()){janela.remove();janela=null;pintar()}else medir()};addEventListener("resize",rs);
  el.addEventListener("vw-fim",()=>removeEventListener("resize",rs),{once:true}); // o meme fechou: sem isto, cada meme aberto ficava preso na memória
  return{alternar}}
window.ComentariosVideo={montar};
})();
