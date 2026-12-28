// "O que você não quer ver?": a pessoa escolhe os selos que quer esconder. Terceiro passo do cadastro, pergunta única para quem já tem conta
// e aba "Selos" do Editar perfil. Carregado só quando precisa (common.js, carregarSelos). A escolha fica na conta (PATCH /api/eu, selos_ocultos).
window.Selos=(()=>{
  const sv=(p,c="")=>`<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const OCULTO='<path d="M4 4l16 16M9.900 5.200A9.700 9.700 0 0 1 12 5c5 0 8.500 4 9.500 7a11.500 11.500 0 0 1-2.700 4M6.300 6.900A12 12 0 0 0 2.500 12c1 3 4.500 7 9.500 7a9.600 9.600 0 0 0 4.700-1.200M9.900 9.900a3 3 0 0 0 4.200 4.200"/>';
  // os mesmos temas de api/lib/acervo-validacao.js (TEMAS_CUIDADO)
  const LISTA=[
    ["adulto","Conteúdo +18","#c8102e",'<text x="12" y="17" text-anchor="middle" font-size="14" font-weight="900" fill="currentColor" stroke="none" font-family="Inter,Arial,sans-serif" letter-spacing="-.8">+18</text>'],
    ["suicidio","Suicídio","#0a7f73",'<path d="M12 20s-8-4.800-8-10.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8 2.500C20 15.200 12 20 12 20Z"/>'],
    ["racismo","Racismo","#7a4a2b",'<circle cx="8.500" cy="12" r="5.500"/><circle cx="15.500" cy="12" r="5.500" fill="currentColor" fill-opacity=".45"/>'],
    ["lgbtfobia","LGBTQIAPN+<wbr>fobia","#b0308f",'<path d="M5 21V4M5 4.500c5-2.500 9 2.500 14 0v9c-5 2.500-9-2.500-14 0M5 9c5-2.500 9 2.500 14 0"/>'],
    ["machismo","Machismo","#7b3fc4",'<circle cx="12" cy="8.500" r="5"/><path d="M12 13.500V22M8.500 18h7"/>'],
    ["capacitismo","Capacitismo","#1f6fd1",'<circle cx="10" cy="4" r="1.600"/><path d="M10 8v6h5.500l2.500 5M10 10.500h4.500M7.500 12a5 5 0 1 0 6.500 6.500"/>'],
    ["xenofobia","Xenofobia","#1c7c4a",'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>'],
    ["intolerancia_religiosa","Intolerância religiosa","#a86a00",'<path d="M12 3c2 2.500 2.500 4 0 6.500C9.500 7 10 5.500 12 3ZM9 12h6v9H9zM6 21h12"/>'],
    ["gordofobia","Gordofobia","#d2492a",'<rect x="3.500" y="4" width="17" height="16.500" rx="4"/><path d="M8 11a4.500 4.500 0 0 1 8 0M12 11l1.500-2.500"/>'],
    ["etarismo","Etarismo","#56657a",'<path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9"/>']];
  let borda="";for(let k=0;k<16;k++){const p=(r,t)=>{const a=t/16*Math.PI*2;return`${(50+r*Math.cos(a)).toFixed(1)} ${(50+r*Math.sin(a)).toFixed(1)}`};borda+=(k?"":"M"+p(43,0))+`Q${p(55,k+.5)} ${p(43,k+1)}`}
  const medalha=(cor,ic)=>`<span class="se-m"><svg class="se-b" viewBox="0 0 100 100" aria-hidden="true"><path d="${borda}Z" fill="${cor}"/><circle cx="50" cy="50" r="35" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.500" stroke-dasharray="4 3"/></svg>${sv(ic,"se-i")}</span>`;
  const grade=l=>`<div class="se-g" role="group" aria-label="Selos para esconder">${LISTA.map(([k,n,cor,ic])=>`<button type="button" class="se-t" data-selo="${k}" aria-pressed="${l.includes(k)}">${medalha(cor,ic)}<b>${n}</b><span class="se-o">${sv(OCULTO)}</span></button>`).join("")}</div>`;
  const marcados=e=>[...e.querySelectorAll('.se-t[aria-pressed="true"]')].map(b=>b.dataset.selo);
  const ligar=(e,mudou)=>e.querySelector(".se-g").addEventListener("click",ev=>{const b=ev.target.closest(".se-t");if(!b)return;b.setAttribute("aria-pressed",b.getAttribute("aria-pressed")!=="true");mudou&&mudou(marcados(e))});
  const conta=()=>SESSAO&&SESSAO.usuario&&SESSAO.usuario.selos_ocultos||[];
  async function salvar(l){const r=await Api.perfil({selos_ocultos:l},{silencioso:true});if(r&&r.usuario)SESSAO.usuario=r.usuario;definirSelos(l)}
  const passos=(modo,fim)=>modo==="cadastro"?`<div class="sg-steps"><span><b aria-hidden="true">✓</b>Gatinho</span><i aria-hidden="true"></i><span><b aria-hidden="true">✓</b>Perfil</span><i aria-hidden="true"></i><span class="on"><b aria-hidden="true">${fim?"✓":"3"}</b>Selos</span></div>`:`<div class="sg-steps"><span class="se-novo">Novidade</span></div>`;

  /** Tela inteira. modo: "cadastro" (passo 3) ou "novidade" (quem já tem conta, uma vez só). fim() roda quando a janela fecha. */
  function abrir({modo,fim}){
    const d=document.createElement("dialog"),volta=document.activeElement;d.className="se-dlg";d.setAttribute("aria-labelledby","seH");let respondeu=false;
    d.innerHTML=`<div class="sg-box se-box"><button type="button" class="sg-x" aria-label="Fechar">${icon("xmark")}</button><div class="sg-form">${passos(modo)}
      <h2 id="seH" tabindex="-1">O que você <em>não quer ver?</em></h2><p class="s">Toque nos selos que quiser esconder.<span class="se-pc"> Os memes com eles não aparecem para você.</span></p></div>
      <div class="sg-studio"><div class="sg-opts">${grade(conta())}</div></div>
      <div class="sg-bar"><div class="sg-err" role="alert"></div><button type="button" class="sg-pular"></button><button type="button" class="sg-go"></button></div></div>`;
    const go=d.querySelector(".sg-go"),pular=d.querySelector(".sg-pular"),erro=d.querySelector(".sg-err");
    const pinta=()=>{const n=marcados(d).length;go.textContent=n?`Esconder ${n} selo${n>1?"s":""} →`:"Quero ver tudo →";pular.textContent=n?"Limpar":"Pular"};
    ligar(d,pinta);pinta();
    // fechar sem escolher = quer ver tudo, e o site não pergunta de novo
    const sair=()=>{if(!respondeu){respondeu=true;salvar(conta()).catch(()=>{})}d.close()};
    d.querySelector(".sg-x").onclick=sair;d.addEventListener("cancel",e=>{e.preventDefault();sair()});
    pular.onclick=()=>{if(!marcados(d).length)return sair();d.querySelectorAll(".se-t").forEach(b=>b.setAttribute("aria-pressed","false"));pinta();d.querySelector(".se-t").focus({preventScroll:true})};
    go.onclick=async()=>{go.disabled=pular.disabled=true;erro.textContent="";
      try{await salvar(marcados(d));respondeu=true;explica()}catch(e){go.disabled=pular.disabled=false;if(e&&e.status===401)return d.close();erro.textContent=(e&&e.erro)||"Não foi possível salvar agora. Tente de novo."}};
    // depois de salvar: uma imagem com o caminho para mudar depois
    function explica(){const u=SESSAO.usuario,g=gatoValido(u.avatar_gato)?catSVG(u.avatar_gato):escapeHtml(u.apelido.charAt(0).toUpperCase()),n=x=>`<span class="ex-n">${x}</span>`,it=(ic,t)=>`<p>${icon(ic)}${t}</p>`,pat=SESSAO.patente&&SESSAO.patente.nome||"";
      d.querySelector(".sg-form").innerHTML=`${passos(modo,true)}<h2 id="seH" tabindex="-1">Quer mudar <em>depois?</em></h2><p class="s"><span class="se-pc">Clique no seu gatinho, no topo do site,</span><span class="se-cel">Abra o menu, toque no seu gatinho</span> e escolha <b>Editar perfil / Selos</b>.</p>`;
      d.querySelector(".sg-studio").innerHTML=`<div class="ex" aria-hidden="true"><div class="ex-t"><i class="ex-l"></i><span class="ex-r se-pc"><u></u><u></u><u></u></span>${n(1)}<span class="ex-h ex-m se-cel">${sv('<path d="M4 7h16M4 12h16M4 17h16"/>')}</span><span class="ex-c ex-m se-pc"><span class="ex-g">${g}</span><b>${escapeHtml(u.apelido)}<small>${escapeHtml(pat)}</small></b></span></div>
        <div class="ex-b"><div class="ex-d"><div class="ex-a se-cel">${n(2)}<span class="ex-g ex-v">${g}</span></div>${it("user","Ver o meu perfil")}<p class="on">${icon("edit")}<span>Editar perfil / Selos</span><span class="ex-n se-pc">2</span><span class="ex-n se-cel">3</span></p>${it("cat","Editar gatinho e apelido")}${it("star","Seu progresso")}${it("send","Meus envios")}</div></div></div>`;
      d.querySelector(".sg-bar").innerHTML=`<button type="button" class="sg-go">${modo==="cadastro"?"Entrar no site →":"Entendi, voltar ao site →"}</button>`;
      d.querySelector(".sg-bar .sg-go").onclick=()=>d.close();d.scrollTop=0;d.querySelector("#seH").focus({preventScroll:true})}
    d.addEventListener("close",()=>{d.remove();if(volta&&volta.isConnected&&volta!==document.body)volta.focus({preventScroll:true});fim&&fim()});
    document.body.append(d);d.showModal();d.querySelector("#seH").focus({preventScroll:true})}

  /** Editar perfil: abas "Perfil" e "Selos" na janela que já existe. Um "Salvar" só grava as duas. */
  let ED=null;
  function abas(dlg,corpo,qual){
    if(!ED){const t=document.createElement("div"),p=document.createElement("div");t.className="se-abas";t.setAttribute("role","tablist");t.setAttribute("aria-label","Partes da edição");
      t.innerHTML=[["perfil",icon("edit")+"Perfil"],["selos",sv(OCULTO)+"Selos"]].map(([k,h])=>`<button type="button" role="tab" id="seAba-${k}" data-aba="${k}" aria-controls="${k==="perfil"?corpo.id:"seAbaP"}">${h}</button>`).join("");
      p.id="seAbaP";p.className="dlg-corpo se-aba";p.tabIndex=-1;p.setAttribute("role","tabpanel");p.setAttribute("aria-labelledby","seAba-selos");corpo.setAttribute("role","tabpanel");corpo.setAttribute("aria-labelledby","seAba-perfil");
      corpo.before(t);corpo.after(p);ED={t,p,corpo,dlg,erro:corpo.querySelector(".erro")};t.onclick=e=>{const b=e.target.closest("[data-aba]");b&&vai(b.dataset.aba)};
      t.onkeydown=e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();vai(ED.aba==="perfil"?"selos":"perfil");t.querySelector('[aria-selected="true"]').focus()}}}
    ED.corpo.append(ED.erro);ED.p.innerHTML=`<p>Toque nos selos que você não quer ver no site.</p>${grade(conta())}`;ligar(ED.p);ED.viu=false;vai(qual||"perfil")}
  function vai(k){ED.aba=k;if(k==="selos")ED.viu=true;ED.dlg.dataset.aba=k;ED.corpo.hidden=k!=="perfil";ED.p.hidden=k!=="selos";(k==="selos"?ED.p:ED.corpo).append(ED.erro);ED.t.querySelectorAll("[data-aba]").forEach(b=>{const on=b.dataset.aba===k;b.setAttribute("aria-selected",on);b.tabIndex=on?0:-1})}
  /** O que mudou na aba, para ir junto no PATCH do perfil. */
  const corpo=()=>{if(!ED)return{};const l=marcados(ED.p);return l.slice().sort().join()===conta().slice().sort().join()&&(!ED.viu||SESSAO&&SESSAO.usuario&&SESSAO.usuario.selos_ocultos)?{}:{selos_ocultos:l}};
  return{abrir,abas,corpo,LISTA}
})();
