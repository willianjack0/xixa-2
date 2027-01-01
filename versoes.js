// "Mandar outra versão" de um meme de imagem (remix). Baixado só quando alguém toca no botão do player (viewer.js, abrirNovaVersao).
// Pede só a imagem e o nome da versão: ano, categoria e selo de cuidado vêm do original. Cada versão vira um envio na fila da moderação.
(()=>{
  const MAX=5,MAX_NOME=40;
  // qualquer formato que o navegador abre vira WebP aqui (até 2400 px), como no "Enviar meme"
  async function paraWebp(f){
    if(f.size>40*1048576)throw new Error("Imagem grande demais (máx. 40 MB).");
    let bmp;try{bmp=await createImageBitmap(f)}catch(e){
      bmp=await new Promise((ok,no)=>{const i=new Image(),u=URL.createObjectURL(f);i.onload=()=>{URL.revokeObjectURL(u);ok(i)};i.onerror=()=>{URL.revokeObjectURL(u);no(new Error("Não consegui abrir essa imagem. Tente outro arquivo."))};i.src=u})}
    const W=bmp.width||bmp.naturalWidth,H=bmp.height||bmp.naturalHeight,k=Math.min(1,2400/Math.max(W,H)),c=document.createElement("canvas");
    c.width=Math.max(1,Math.round(W*k));c.height=Math.max(1,Math.round(H*k));c.getContext("2d").drawImage(bmp,0,0,c.width,c.height);
    let b=await new Promise(ok=>c.toBlob(ok,"image/webp",.9));if(!b||b.type!=="image/webp")b=await new Promise(ok=>c.toBlob(ok,"image/jpeg",.9));
    if(!b)throw new Error("Não consegui preparar a imagem.");return b}
  window.formNovaVersao=m=>{
    if(nivelPatente()<1&&!nsEhAdmin()){nspAbrir("vfPop","nsp-vf",nspCab("vfPop","lock","Mandar outra versão","Enviar é a partir da patente Banda larga.")+`<div class="nsp-bd"><p>Você precisa de <b>${fmt(RANKS[1].xp)} XP</b> (tem ${fmt(ECO.xp||0)}). Ganhe XP visitando todo dia, abrindo pacotes e completando o álbum.</p></div>`);return}
    const V=m.vs||[{src:/^(https?:|\/)/.test(m.img)?m.img:"/"+m.img,nome:m.t}],itens=[];let ocupado=0,seq=0;
    const p=nspAbrir("vfPop","nsp-vf",nspCab("vfPop","photo","Mandar outra versão",(nsEhAdmin()?"Você é admin: ela entra no site na hora.":"A moderação revisa antes de entrar.")+" A sua versão aparece junto com as outras deste meme.")+`<div class="nsp-bd"><form class="vf" novalidate>
      <div class="vf-o"><img src="${escapeHtml(V[0].src)}" alt="" referrerpolicy="no-referrer"><div><small>Versão de</small><b>${escapeHtml(m.t)}</b><small>${escapeHtml(String(m.y))}${V.length>1?` · ${V.length-1} ${V.length===2?"versão":"versões"} no site`:""}</small></div></div>
      ${V.length>1?`<p class="vf-d">Confira se a sua já não está aqui:</p><div class="vf-ja" tabindex="0" role="group" aria-label="Versões que já estão no site">${V.map(v=>`<figure><img src="${escapeHtml(v.src)}" alt="" loading="lazy" referrerpolicy="no-referrer">${escapeHtml(v.nome)}</figure>`).join("")}</div>`:""}
      <ul class="vf-l"></ul><button type="button" class="vf-add"></button><input type="file" accept="image/*" multiple hidden><p class="vf-e" role="status" data-e="g"></p>
      <div class="vf-2"><div><label for="vfP">Quem fez (opcional)</label><input id="vfP" maxlength="120" autocomplete="off" placeholder="ex.: @perfil"></div><div><label for="vfU">Link de onde veio (opcional)</label><input id="vfU" type="url" inputmode="url" maxlength="500" autocomplete="off" placeholder="https://…" aria-describedby="vfUe"><p class="vf-e" id="vfUe"></p></div></div>
      <div class="vf-b"><button type="submit" class="tp-bt pri">${nsEhAdmin()?"Publicar no site":"Enviar para a moderação"}</button><button type="button" class="tp-bt" data-canc>Cancelar</button></div></form></div>`);
    const f=p.querySelector("form"),ul=f.querySelector(".vf-l"),add=f.querySelector(".vf-add"),arq=f.querySelector("input[type=file]"),ger=f.querySelector('[data-e="g"]'),env=f.querySelector("[type=submit]");
    const pinta=()=>{add.hidden=itens.length>=MAX;add.innerHTML=ocupado?"Enviando a imagem…":`${itens.length?"Adicionar mais imagens":"Escolher a imagem da versão"}<small>Até ${MAX} por vez. Do celular ou do computador.</small>`;add.disabled=env.disabled=ocupado>0};
    async function subir(L){
      ger.textContent="";const livres=MAX-itens.length;if(L.length>livres)ger.textContent=`Só cabem ${MAX} por vez: peguei as primeiras.`;
      for(const a of L.slice(0,livres)){
        if(!/^image\//.test(a.type||"")&&!/\.(heic|heif|avif|jxl|bmp|tiff?)$/i.test(a.name||"")){ger.textContent="Esse arquivo não é uma imagem.";continue}
        ocupado++;pinta();
        try{const d=await Api.enviarImagem(await paraWebp(a),{silencioso:true});if(f.isConnected)nova(d)}catch(e){ger.textContent=(e&&(e.erro||e.message))||"Não consegui enviar a imagem. Tente de novo."}
        ocupado--;pinta()}}
    function nova(d){
      const k="vf"+(++seq),li=document.createElement("li"),it={d,li};itens.push(it);
      li.innerHTML=`<img src="/${escapeHtml(d.caminho)}" alt="A sua versão"><div><label for="${k}">Nome da versão <i aria-hidden="true">*</i></label><input id="${k}" maxlength="${MAX_NOME}" autocomplete="off" aria-required="true" aria-describedby="${k}e" placeholder="Curto, só o trocadilho"><p class="vf-e" id="${k}e"></p></div><button type="button" class="vf-x" aria-label="Tirar esta imagem">×</button>`;
      it.inp=li.querySelector("input");it.er=li.querySelector(".vf-e");it.inp.addEventListener("input",()=>erro(it,""));carregarTituloCaps().then(T=>{if(T&&it.inp.isConnected)it.caps=T.ligar(it.inp,{oque:"nome"})});
      li.querySelector(".vf-x").onclick=()=>{itens.splice(itens.indexOf(it),1);li.remove();pinta();add.focus()};
      ul.append(li);it.inp.focus()}
    const erro=(it,t)=>{it.er.textContent=t;if(t)it.inp.setAttribute("aria-invalid","true");else it.inp.removeAttribute("aria-invalid")};
    add.onclick=()=>arq.click();arq.onchange=()=>{const L=[...arq.files];arq.value="";subir(L)};
    ["dragenter","dragover"].forEach(e=>add.addEventListener(e,x=>{x.preventDefault();add.classList.add("on")}));["dragleave","drop"].forEach(e=>add.addEventListener(e,x=>{x.preventDefault();add.classList.remove("on")}));
    add.addEventListener("drop",x=>{if(!ocupado&&x.dataTransfer)subir([...x.dataTransfer.files])});
    f.querySelector("[data-canc]").onclick=()=>nspFechar("vfPop");
    f.addEventListener("submit",async ev=>{ev.preventDefault();if(ocupado)return;ger.textContent="";
      if(!itens.length){ger.textContent="Escolha a imagem da sua versão.";add.focus();return}
      const u=f.querySelector("#vfU"),ue=f.querySelector("#vfUe");ue.textContent="";u.removeAttribute("aria-invalid");
      let ruim=null;for(const it of itens){const n=it.inp.value.trim();erro(it,n.length<2?"Escreva o nome da versão (2 letras ou mais).":"");if(n.length<2||it.caps&&it.caps.ruim())ruim=ruim||it.inp}
      if(u.value.trim()&&!/^https?:\/\/\S+\.\S+$/i.test(u.value.trim())){ue.textContent="Cole o link completo (começa com https://).";u.setAttribute("aria-invalid","true");ruim=ruim||u}
      if(ruim){ruim.focus();return}
      env.disabled=true;
      try{
        const r=await postComSessao("/api/envios/versoes",{meme_id:m.id,credito_por:f.querySelector("#vfP").value.trim(),credito_url:u.value.trim(),versoes:itens.map(it=>({imagem:it.d.caminho,largura:it.d.largura,altura:it.d.altura,nome:it.inp.value.trim()}))});
        nspFechar("vfPop");const pub=r&&r.publicado;if(pub)atualizarCarteira().catch(()=>{});
        toast(pub?`${itens.length>1?"Versões publicadas":"Versão publicada"} no site! Você ganhou ${fmt(pub.xp)} XP e ${fmt(pub.moedas)} moedas.`:itens.length>1?"Versões enviadas! Agora é com a moderação.":"Versão enviada! Agora é com a moderação.",3800);
      }catch(e){env.disabled=false;const c=(e&&e.campos)||{};
        for(const [k,t] of Object.entries(c)){const x=/^versoes\.(\d+)\./.exec(k);if(x&&itens[x[1]])erro(itens[x[1]],t)}
        ger.textContent=c.credito_url?"Link inválido: "+c.credito_url:(e&&e.erro&&e.erro!=="campos inválidos"&&e.erro)||(Object.keys(c).length?"Corrija os campos marcados.":"Não consegui enviar. Tente de novo.")}});
    pinta();add.focus({preventScroll:true})};
})();
