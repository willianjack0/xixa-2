// Personalidades e programas ("memes ambulantes"): a lista do servidor (GET /api/personalidades) e o campo de escolha usado no
// "Enviar meme" e no painel. A última lista fica guardada no navegador só para a página abrir certa enquanto a nova chega.
const Pers=(()=>{
  let D={itens:[],verbetes:{}},pedido=null,chegou=false,falhou=false;
  const GUARDA="ns_personalidades",TIPO={pessoa:"Pessoa",personagem:"Personagem",programa:"Programa"};
  try{const g=JSON.parse(localStorage.getItem(GUARDA)||"null");if(g&&Array.isArray(g.itens)&&g.verbetes)D=g}catch(e){}
  const dobra=x=>String(x||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
  const esc=x=>String(x??"").replace(/[&<>"'`]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;","`":"&#96;"}[c]));
  // de novo=true busca outra vez (o painel mudou o cadastro)
  function carregar(denovo){
    if(pedido&&!denovo)return pedido;
    return pedido=fetch("/api/personalidades",{headers:{accept:"application/json"},cache:denovo?"no-store":"default"}).then(r=>r.ok?r.json():null).then(d=>{
      falhou=!(d&&Array.isArray(d.itens)&&d.verbetes);if(!falhou){D=d;try{localStorage.setItem(GUARDA,JSON.stringify(d))}catch(e){}}
      chegou=true;return D}).catch(()=>{chegou=falhou=true;pedido=null;return D})}
  // o servidor tinha caído e voltou: busca de novo e avisa a página ("ns:pers")
  document.addEventListener("ns:voltou",()=>{if(falhou)carregar(true).then(()=>{if(!falhou)document.dispatchEvent(new Event("ns:pers"))})});
  const achar=id=>D.itens.find(p=>p.id===id)||null;
  const ehPrograma=p=>!!p&&p.tipo==="programa";
  const casa=(p,q)=>{const n=dobra(p.nome);return n.startsWith(q)||n.includes(" "+q)||(p.termos||[]).some(t=>t.startsWith(q)||t.includes(" "+q))};
  // páginas que combinam com o que foi digitado; sem nenhuma, as parecidas (erro de digitação)
  const filtrar=(l,txt)=>{const q=dobra(txt);if(!q)return[...l];const c=l.filter(p=>casa(p,q));return c.length?c:Busca.filtrar(txt,l,p=>[p.nome,(p.termos||[]).join(" ")])};
  const cor=n=>{let h=0;for(const c of n)h=(h*31+c.charCodeAt(0))%360;return`hsl(${h} 55% 38%)`};
  const DES={pessoa:'<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c1.2-4 4-6 7.5-6s6.3 2 7.5 6"/>',programa:'<rect x="3.5" y="6.5" width="17" height="12" rx="2"/><path d="m8.5 2.5 3.5 4 3.5-4M8 21.5h8"/>'};
  // encaixe escolhido no painel: x e y em % da moldura, z = tamanho (1 = a imagem inteira cabendo). Sem ajuste, o CSS encaixa sozinho
  const encaixe=a=>{const n=a?[a.x,a.y,a.z].map(Number):[];return n.length&&n.every(Number.isFinite)?`object-fit:contain;transform:translate(${n[0]}%,${n[1]}%) scale(${n[2]})`:""};
  // foto da pessoa (redonda) ou logo do programa; sem imagem, o bonequinho ou a TV na cor do nome
  const avatar=(p,cls)=>`<span class="ps-av${ehPrograma(p)?" prog":""}${p.foto?" tem":""}${cls?" "+cls:""}" style="--c:${cor(p.nome)}" aria-hidden="true">${p.foto?`${ehPrograma(p)?`<img class="ps-bl" src="/${esc(p.foto)}" alt="" loading="lazy" decoding="async">`:""}<img src="/${esc(p.foto)}" alt="" loading="lazy" decoding="async"${encaixe(p.foto_ajuste)?` style="${encaixe(p.foto_ajuste)}"`:""}>`
    :`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${DES[ehPrograma(p)?"programa":"pessoa"]}</svg>`}</span>`;
  // logo já no formato da moldura (perto de 16:9) e sem encaixe escolhido: preenche tudo e dispensa o fundo borrado
  const largo=(w,h)=>w/h>1.68&&w/h<1.92;
  document.addEventListener("load",e=>{const i=e.target;if(i.tagName==="IMG"&&!i.style.transform&&i.parentNode.matches(".ps-av.prog")&&largo(i.naturalWidth,i.naturalHeight)&&!i.parentNode.querySelector("img[style]"))i.parentNode.classList.add("cheia")},true);
  let seq=0;
  /**
   * Campo de escolha: campo(caixa,{programa:true|false, valor:[ids], novo:"nome", rotulo, dica, aoMudar}) → { ler(), novo() }.
   * programa:true lista só programas e deixa escrever um que ainda não existe; false lista pessoas e personagens.
   */
  function campo(caixa,o){
    const k="ps"+(++seq),max=6;let ids=(o.valor||[]).filter(i=>{const p=achar(i);return p&&ehPrograma(p)===!!o.programa}),novo=o.programa&&o.novo||"",ativo=-1;
    caixa.classList.add("ps-campo");
    caixa.innerHTML=`<label for="${k}">${esc(o.rotulo)}</label><div class="ps-esc"></div><div class="ps-cx"><input id="${k}" type="text" role="combobox" autocomplete="off" maxlength="60" aria-autocomplete="list" aria-expanded="false" aria-controls="${k}l" aria-describedby="${k}d" placeholder="${o.programa?"Procure ou escreva o programa":"Procure pelo nome"}"><ul id="${k}l" class="ps-lista" role="listbox" aria-label="${esc(o.rotulo)}" hidden></ul></div><p class="env-hint dica" id="${k}d">${esc(o.dica||"")}</p><p class="env-err erro" role="status"></p>`;
    const inp=caixa.querySelector("input"),ul=caixa.querySelector("ul"),esco=caixa.querySelector(".ps-esc"),err=caixa.querySelector(".env-err");
    const fecha=()=>{ul.hidden=true;ativo=-1;inp.setAttribute("aria-expanded","false");inp.removeAttribute("aria-activedescendant")};
    const mudou=()=>{pintar();o.aoMudar&&o.aoMudar()};
    function pintar(){
      const ch=(n,x,p)=>`<span class="ps-ch">${p?avatar(p):""}<span>${esc(n)}${p?"":" (novo)"}</span><button type="button" data-x="${esc(x)}" aria-label="Tirar ${esc(n)}">×</button></span>`;
      esco.innerHTML=ids.map(i=>achar(i)).filter(Boolean).map(p=>ch(p.nome,p.id,p)).join("")+(novo?ch(novo,"*",null):"");esco.hidden=!esco.innerHTML;
      esco.querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>{if(b.dataset.x==="*")novo="";else ids=ids.filter(i=>i!==b.dataset.x);err.textContent="";mudou();inp.focus()})}
    function opcoes(){const q=dobra(inp.value),L=filtrar(D.itens.filter(p=>ehPrograma(p)===!!o.programa&&!ids.includes(p.id)),inp.value);
      if(!q&&!o.programa)L.sort((a,b)=>b.memes.length-a.memes.length);
      const r=L.slice(0,o.programa&&!q?80:30).map(p=>({p}));
      if(o.programa&&q.length>=2&&!D.itens.some(p=>dobra(p.nome)===q))r.push({n:inp.value.trim().replace(/\s+/g," ")});return r}
    let ops=[];
    function abre(){ops=opcoes();ativo=-1;
      ul.innerHTML=ops.length?ops.map((x,i)=>`<li role="option" id="${k}o${i}" aria-selected="false" data-i="${i}">${x.p?`${avatar(x.p)}<span>${esc(x.p.nome)}</span>`:`<b class="ps-mais" aria-hidden="true">+</b><span>Adicionar “${esc(x.n)}”</span>`}</li>`).join(""):`<li class="ps-nada">${o.programa?"Escreva o nome do programa.":"Ninguém com esse nome na lista."}</li>`;
      ul.hidden=false;ul.scrollTop=0;inp.setAttribute("aria-expanded","true")}
    function marca(i){ativo=i;ul.querySelectorAll("[data-i]").forEach((e,j)=>e.setAttribute("aria-selected",String(j===i)));const e=ul.querySelector(`[data-i="${i}"]`);if(e){inp.setAttribute("aria-activedescendant",e.id);e.scrollIntoView({block:"nearest"})}}
    function escolhe(i){const x=ops[i];if(!x)return;
      if(x.p&&ids.length>=max){err.textContent=`No máximo ${max}.`;return}
      if(x.p)ids.push(x.p.id);else novo=x.n;err.textContent="";inp.value="";fecha();mudou()}
    inp.addEventListener("focus",abre);inp.addEventListener("click",()=>{if(ul.hidden)abre()});inp.addEventListener("input",abre);inp.addEventListener("blur",()=>setTimeout(fecha,150));
    ul.addEventListener("mousedown",e=>e.preventDefault());ul.addEventListener("click",e=>{const l=e.target.closest("[data-i]");if(l)escolhe(+l.dataset.i)});
    inp.addEventListener("keydown",e=>{
      if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();if(ul.hidden)abre();if(ops.length)marca((ativo+(e.key==="ArrowDown"?1:ativo<0?0:-1)+ops.length)%ops.length)}
      else if(e.key==="Enter"){if(!ul.hidden||inp.value.trim()){e.preventDefault();e.stopPropagation();escolhe(ativo>=0?ativo:inp.value.trim()?0:-1)}}
      else if(e.key==="Escape"&&!ul.hidden){e.preventDefault();e.stopPropagation();fecha()}});
    pintar();
    return{ler:()=>ids.slice(),novo:()=>novo,atualizar:pintar,erro:t=>{err.textContent=t||""},entrada:inp}}
  return{carregar,achar,avatar,encaixe,largo,cor,campo,casa,filtrar,dobra,ehPrograma,TIPO,get itens(){return D.itens},get verbetes(){return D.verbetes},get chegou(){return chegou},
    // página em que o verbete do meme foi parar (ou null: ele tem verbete próprio)
    doMeme:id=>Object.hasOwn(D.verbetes,id)?achar(D.verbetes[id]):null}
})();
