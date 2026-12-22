// Pop-up "Boas novas!": uma tela por novidade, com um desenho do que é e o caminho até lá ("Onde fica").
// Quem decide quando abrir e quais telas mostrar é o common.js (NOVIDADES). Aqui fica o conteúdo de cada tela.
(function(){
"use strict";
const I=n=>icon(n),E=escapeHtml,CHECK=icon("check");
const compacto=()=>{const b=document.querySelector("header .menu-toggle");return !!(b&&b.offsetParent)}; // menu recolhido (celular e tela estreita)
const gato=()=>{const g=SESSAO&&SESSAO.usuario&&SESSAO.usuario.avatar_gato;return catSVG(gatoValido(g)?g:{fur:1,pat:0,eye:2,acc:3,clo:0,bg:4})};
const passo=(html,cls="")=>`<span class="bn-k ${cls}">${html}</span>`,ir=(html)=>`<button type="button" class="bn-k bn-fim" data-bn-ir>${html}</button>`;
const menu=()=>compacto()?[passo(I("menu")+"Menu")]:[];
const aviso=(cor,ic,t,s,selo,k)=>`<div class="bn-av ${k||""}"><i class="${cor}">${ic}</i><div>${t}<small>${s}</small></div>${selo?`<em class="${cor}">${selo}</em>`:""}</div>`;
const TELAS={
  envios:{t:"Acompanhe seus envios",p:"Mandou um meme? Agora você vê se ele está na fila, se entrou no museu ou por que não entrou.",
    cena:()=>aviso("ok",CHECK,"Taca-le Pau","Já está no museu","Aprovado","a1")+aviso("fila",I("clock"),"Vira-lata Caramelo","A equipe está vendo","Na fila","a2")+aviso("nao",I("xmark"),"Meme repetido","Já existe no museu","Recusado","a3"),
    onde:()=>[...menu(),passo(`<span class="bn-g">${gato()}</span>Seu gatinho`,"bn-gt"),ir(I("send")+"Meus envios")],vai:()=>abrirMeusEnvios()},
  progresso:{t:"Veja o seu progresso",p:"Suas moedas, seu XP e quanto falta para o próximo cargo. Agora também no celular.",
    cena:()=>{const p=ECO.patente,x=ECO.proxima_patente,pct=!p?60:x?Math.max(4,Math.min(100,Math.round((ECO.xp-p.xp_minimo)/(x.xp_minimo-p.xp_minimo)*100))):100;
      return `<div class="bn-pg"><div><span class="bn-g">${gato()}</span><span class="bn-pt"><b>${E(p?p.nome:"Seu cargo")}</b><small>${fmt(ECO.xp||0)} XP</small></span><span class="bn-mo">${I("coin")}${fmt(ECO.moedas||0)}</span></div><span class="bn-br"><i style="--w:${pct}%"></i></span><small>${x?`Faltam ${fmt(x.faltam)} XP para <strong>${E(x.nome)}</strong>`:"Você está no cargo mais alto!"}</small></div>`},
    onde:()=>[...menu(),ir(I("coin")+"Suas moedas"),...(compacto()?[]:["no alto da tela"])],vai:()=>openTestPanel()},
  sininho:{t:"O sininho te avisa",p:"Meme aprovado, recado no perfil ou cargo novo: tudo chega no sininho.",
    cena:()=>`<div class="bn-sn">${I("bell")}<u>1</u></div>${aviso("ok",CHECK,"Seu meme foi aprovado!","Toque para ver no museu","","a4")}`,
    onde:()=>[ir(I("bell")+"Sininho"),"no alto da tela"],vai:()=>{const b=document.querySelector("header .nt-b");if(b){scrollTo(0,0);setTimeout(()=>b.click(),60)}}},
  jogos:{t:"Quatro jogos novos",p:"Julgue memes, adivinhe o ano, ligue a TV e vote na Copa dos Memes. Dá até para ganhar XP!",
    cena:()=>`<div class="bn-jg"><div class="j1"><span><u>SALVO</u><u>NÃO SALVO</u></span><b>Juízo Final</b></div><div class="j2"><span>${[..."2014"].map(n=>`<i>${n}</i>`).join("")}</span><b>Que ano foi isso?</b></div><div class="j3"><img src="${E(miniImg("memes/taca-le-pau-nesse-carrinho-marco-veio.jpg"))}" alt=""><b>Zapeando</b></div><div class="j4"><span>${I("ranking")}</span><b>Copa dos Memes</b></div></div>`,
    onde:()=>[passo(I("home")+"Página inicial"),ir("Depois da linha do tempo")],vai:()=>{const j=document.getElementById("jogos");if(j&&j.offsetParent!==null)j.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});else location.href="/#jogos"}}
};
const bolas=(c,l)=>`<svg class="bn-nu ${c}" viewBox="0 0 600 74" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${l.map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.86}"/>`).join("")}<rect y="56" width="600" height="20"/></svg>`;
const NUVENS=bolas("tras",[[20,56,50],[120,66,48],[240,54,50],[360,68,50],[470,54,52],[585,62,48]])+bolas("",[[10,62,46],[86,54,42],[160,66,40],[236,58,44],[318,66,42],[396,54,46],[476,66,42],[556,56,48]]);
function abrir(chaves){
  const L=chaves.filter(k=>TELAS[k]);if(!L.length)return;let i=0;
  marcarNovidades(L);
  const m=nspAbrir("bnPop","bn",`<button type="button" class="bn-x" data-nsp-x aria-label="Fechar">✕</button><span class="bn-selo">${I("new")}Boas novas!</span><div class="bn-tela" aria-live="polite"></div>
    <div class="bn-pe"><button type="button" class="bn-vo">Voltar</button><div class="bn-pts" aria-hidden="true">${L.map(()=>"<i></i>").join("")}</div><button type="button" class="bn-px"></button></div>`);
  const $=s=>m.querySelector(s),tela=$(".bn-tela"),px=$(".bn-px"),vo=$(".bn-vo");
  const pintar=()=>{const k=L[i],d=TELAS[k];
    tela.innerHTML=`<div class="bn-cena ${k}" aria-hidden="true"><div class="bn-rs"></div><div class="bn-o">${d.cena()}</div>${NUVENS}</div><div class="bn-tx"><h2 id="bnPop-t">${d.t}</h2><p>${d.p}</p><div class="bn-onde"><small>Onde fica</small>${d.onde().map((x,j)=>`<span class="bn-st">${j&&x[0]==="<"?'<u aria-hidden="true">›</u>':""}${x}</span>`).join("")}</div></div>`;
    m.querySelectorAll(".bn-pts i").forEach((e,j)=>e.classList.toggle("on",j===i));vo.style.visibility=i?"":"hidden";$(".bn-pts").hidden=L.length<2;px.textContent=i<L.length-1?"Próxima":"Entendi!";
    $("[data-bn-ir]").onclick=()=>{nspFechar("bnPop");d.vai()}};
  const mover=s=>{if(i+s<0)return;if(i+s>=L.length)return nspFechar("bnPop");i+=s;pintar()};
  px.onclick=()=>mover(1);vo.onclick=()=>{mover(-1);if(!i)px.focus({preventScroll:true})};
  const cx=$(".bn");cx.onkeydown=e=>{if(e.key==="ArrowRight"&&i<L.length-1)mover(1);else if(e.key==="ArrowLeft")mover(-1)};
  let x0=null,y0=0;cx.addEventListener("touchstart",e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
  cx.addEventListener("touchend",e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4&&(dx>0||i<L.length-1))mover(dx<0?1:-1)},{passive:true});
  pintar();px.focus({preventScroll:true})}
window.BoasNovas={abrir,TELAS};
})();
