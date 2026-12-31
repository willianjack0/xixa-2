// Nota de pesar: a homenagem em tela cheia para alguém da Memepédia que morreu. O common.js decide quando abrir (uma vez por pessoa);
// o painel usa este mesmo arquivo no "Ver como vai ficar". O que a equipe não escreveu vira o texto padrão daqui, já com o tratamento certo.
window.NotaPesar=(()=>{
  const E=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const TRATA={ela:{de:"da",dele:"dela",pr:"ela "},ele:{de:"do",dele:"dele",pr:"ele "},nome:{de:"de",dele:"",pr:""}},trata=t=>TRATA[t]||TRATA.nome;
  const padrao=(nome,t)=>{const x=trata(t);return `É com muita tristeza que nos despedimos ${x.de} ${nome}. O Não Salvo deixa um abraço apertado para a família, os amigos e todos ${x.dele?`que gostavam ${x.dele}`:"os fãs"}.`};
  const lembrar=(nome,t,n)=>{const x=trata(t);return `Vamos lembrar ${x.de} ${nome} com muito carinho, ainda mais por toda a alegria que ${x.pr}nos proporcionou.${n>1?" Veja os memes abaixo para lembrar desses momentos.":n?" Veja o meme abaixo para lembrar desse momento.":""}`};
  const botao=(t,total)=>{const d=trata(t).dele;return total>1?`Ver os ${total} memes${d?" "+d:""}`:`Ver a página${d?" "+d:""}`};
  // x e y em % da moldura, z = tamanho (1 = a imagem inteira cabendo): o mesmo ajuste das fotos da Memepédia
  const encaixe=a=>{const n=a?[a.x,a.y,a.z].map(Number):[];return n.length&&n.every(Number.isFinite)?`object-fit:contain;transform:translate(${n[0]}%,${n[1]}%) scale(${n[2]})`:""};
  const VELA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c2 2.4 3 4 3 5.5a3 3 0 0 1-6 0C9 6 10 4.4 12 2z" fill="#f5a623"/><path d="M8.5 12.5h7V21h-7zM6 22h12M12 10.5v2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.500v13l11-6.500z" fill="currentColor"/></svg>';
  const cam=c=>/^(https?:|\/|data:|blob:)/.test(c)?c:"/"+c;
  const capa=m=>m.imagem?cam(typeof miniImg==="function"?miniImg(m.imagem):m.imagem):m.youtube_id?`https://i.ytimg.com/vi/${encodeURIComponent(m.youtube_id)}/mqdefault.jpg`:"";
  const estrelas=(n,s,livre)=>{const r=()=>(s=(s*16807)%2147483647)/2147483647;let h="";for(let i=0;i<n;i++){const x=r()*100,y=(livre?Math.pow(r(),1.4):r())*100,t=(1+r()*2.4).toFixed(1),o=(.25+r()*.65).toFixed(2);if(!(livre&&x>32&&x<68&&y<34))h+=`<i style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;width:${t}px;height:${t}px;opacity:${o}"></i>`}return h};
  const dia=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||"")?new Date(d+"T12:00:00Z").toLocaleDateString("pt-BR",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}):"";
  const nuvem=n=>`<b class="np-nv np-n${n}"><i></i></b>`;
  function html(n){
    const nome=E(n.nome),ms=(n.memes||[]).slice(0,4),total=n.total||0,d=dia(n.faleceu_em);
    return `<article class="np" tabindex="-1" autofocus><div class="np-ceu" aria-hidden="true"><div class="np-es">${estrelas(60,77,true)}</div><i class="np-sol"></i>${nuvem(1)}</div>
      <div class="np-al" aria-hidden="true"><p class="np-ov np-s">nota de pesar</p><div class="np-ar"><div>${n.foto?`<img src="${E(cam(n.foto))}" alt="" style="${encaixe(n.foto_ajuste)}">`:VELA}</div></div></div>
      <div class="np-fr" aria-hidden="true">${nuvem(2)}${nuvem(3)}</div>
      <div class="np-tx${String(n.nome).length>13?" longo":""}"><p class="np-ov np-s" aria-hidden="true">nota de pesar</p><h1 class="np-s" id="npNome">${nome}</h1>${d?`<p class="np-dt">Faleceu em <time datetime="${E(n.faleceu_em)}">${d}</time></p>`:""}
        <p class="np-ms">${E(n.mensagem||padrao(n.nome,n.tratamento))}</p>${n.causa?`<p class="np-ex"><b>Causa da morte:</b> ${E(n.causa)}</p>`:""}${n.info?`<p class="np-ex">${E(n.info)}</p>`:""}</div>
      <div class="np-no"><div class="np-es" aria-hidden="true">${estrelas(90,31)}</div><p class="np-le np-s">${E(lembrar(n.nome,n.tratamento,ms.length))}</p>
        ${ms.length?`<div class="np-fo np-q${ms.length}">${ms.map(m=>{const c=capa(m);return `<a href="/meme/${encodeURIComponent(m.id)}"><span>${c?`<img src="${E(c)}" alt="" decoding="async">`:PLAY}</span><b class="np-s">${E(String(m.titulo).replace(/\s*\|\s*/g,": "))}</b><small>${E(m.ano)}</small></a>`}).join("")}</div>`:""}
        <div class="np-bt">${total?`<a href="/memepedia.html#${encodeURIComponent(n.personalidade_id)}">${botao(n.tratamento,total)}</a>`:""}<button type="button" data-np-x>Fechar</button></div></div></article>`}
  /** Abre a nota. previa: aviso no alto e nenhum link sai da tela. Devolve o <dialog>. */
  function abrir(n,{previa}={}){
    document.querySelector("dialog.npz")?.remove();
    const d=document.createElement("dialog"),h=document.documentElement;d.className="npz";d.setAttribute("aria-label","Nota de pesar: "+n.nome);
    d.innerHTML=html(n)+(previa?'<p class="np-pv" role="status">Prévia: só você está vendo</p>':"")+'<button type="button" class="np-x" data-np-x aria-label="Fechar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>';
    const trava=!h.classList.contains("nsp-trava");let saindo=false;
    const fechar=()=>{if(saindo)return;saindo=true;const fim=()=>d.close();if(matchMedia("(prefers-reduced-motion:reduce)").matches)fim();else{d.classList.add("sai");setTimeout(fim,240)}};
    d.addEventListener("click",e=>{if(e.target.closest("[data-np-x]"))fechar();else if(previa&&e.target.closest("a"))e.preventDefault()});
    d.addEventListener("cancel",e=>{e.preventDefault();e.stopPropagation();fechar()});
    d.addEventListener("close",()=>{if(trava)h.classList.remove("nsp-trava");d.remove()});
    // foto que não abriu vira a vela; capa que não abriu, o sinal de vídeo
    d.addEventListener("error",e=>{const i=e.target;if(i.tagName!=="IMG")return;const o=typeof MINI_ORIG!=="undefined"&&MINI_ORIG[i.getAttribute("src")];if(o&&!i.dataset.o){i.dataset.o=1;i.src=cam(o);return}
      i.outerHTML=i.closest(".np-ar")?VELA:PLAY},true);
    document.body.appendChild(d);if(trava)h.classList.add("nsp-trava");d.showModal();d.firstChild.focus({preventScroll:true});d.scrollTop=0;
    // tela larga: a cena desce o tanto que o texto passar (refaz quando a letra chega e quando a largura muda)
    const np=d.firstChild;let larg=0;const desce=()=>{const t=np.querySelector(".np-tx");larg=np.clientWidth;d.style.setProperty("--d",(larg<900?0:Math.max(0,Math.ceil(t.lastElementChild.getBoundingClientRect().bottom-t.getBoundingClientRect().top-436)))+"px")};
    desce();document.fonts?.ready.then(desce);const ro=new ResizeObserver(()=>{if(np.clientWidth!==larg)requestAnimationFrame(desce)});ro.observe(np);d.addEventListener("close",()=>ro.disconnect());return d}
  return{abrir,padrao,lembrar,encaixe}})();
