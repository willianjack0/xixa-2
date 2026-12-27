// ===== Perfil: as 15 redes clássicas, cada uma com a cara inteira da época =====
// Cada rede mostra as figurinhas no "jeito" dela: amigos no Orkut, arquivos no ICQ e no Kazaa, faixas no Winamp,
// tweets no Twitter, perguntas respondidas no Ask.fm, vídeos em loop no Vine... Logos não são copiados: o nome é
// escrito em letra comum e os ícones são desenhados em CSS. Os enfeites (barras, menus, relógio) são aria-hidden.
// Peças que funcionam (recados, vitrine de trocas, publicações, carta favorita, lápis do dono) vêm prontas do perfil.html.
function perfilClassicos(x){
  const {p,L,ap,desde,nRec,a,figs,cols,rec,pat,fav,mf,posts,vit,caixa,grade,ordem}=x;
  // interações (notas do Orkut, cutucar, chamar a atenção, seguir...) e visitas reais: vêm do perfil.html
  const fotosP=x.fotosP||"",inter=x.inter||"",V=x.V||{total:0,hoje:0},I=x.I||{marcas:{},toques:{},notas:{}};
  // menus dos perfis: cada item leva à parte do perfil (data-ir → id="pfs-...")
  const S=k=>` id="pfs-${k}" data-parte="${k}"`;
  const ir=(k,t,cls)=>`<button type="button" class="pf-ir${cls?" "+cls:""}" data-ir="pfs-${k}">${t}</button>`;
  // meme favorito: uma caixa com o mesmo jeito das caixas daquela rede (some para quem visita, se não houver)
  const mfBox=(tag,cls,hcls,tit)=>mf?`<${tag} class="${cls} pf-mfb"><h2${hcls?` class="${hcls}"`:""}>${tit}</h2>${mf}</${tag}>`:"";
  const eu=p.eh_meu,fv=P.carta_favorita;
  // de cara só as até 5 escolhidas; "mostrar todas" abre o resto (figsDestaque/figsBotoes/figsGuardadas vêm do perfil.html)
  const dest=figsDestaque();
  const lista=n=>MOSTRAR_TODAS?ordem:dest.slice(0,n);
  const mais=(n,t)=>figsBotoes(t);
  const semFig=t=>ordem.length?figsGuardadas():`<p class="pf-vazio">${eu?"Você ainda não tem figurinhas. Abra um pacote no <a href=\"album.html\">álbum</a>!":esc(t||"Ainda sem figurinhas.")}</p>`;
  const hs=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
  const colN=id=>{const c=colecao(id);return c?c.n:id};
  const colIc=id=>{const c=colecao(id);return c?c.ic:"📒"};
  const NIV={Comum:1,Relevante:2,Raro:3,"Relíquia":4,"Lendário":5,"Mítico":6};
  const estrelas=r=>"★".repeat(NIV[r]||1)+"☆".repeat(6-(NIV[r]||1));
  const dur=c=>{const s=95+hs(c.id)%190;return `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`};
  const kb=c=>24+hs(c.id)%170;
  const mini=c=>quadro(c,"q qm");
  const favNome=fv?esc(fv.nome):"";
  const nick=String(p.apelido).replace(/[^A-Za-z0-9_]/g,"");
  const hoje=new Date();
  const pctCol=k=>k.total?Math.round(k.tenho/k.total*100):0;
  const stCol=k=>k.completa?"on":k.tenho?"aus":"off";
  const T={};

  // ---------------- HOME PAGE (1998): navegador da época, página de estrelinhas, contador, livro de visitas ----------------
  T.homepage=()=>`<div class="hp-nav">
    <div class="hp-tit" aria-hidden="true"><span>Navegador - [Home Page de ${ap}]</span><i><b>_</b><b>□</b><b>×</b></i></div>
    <div class="hp-menu" aria-hidden="true"><span>Arquivo</span><span>Editar</span><span>Exibir</span><span>Ir</span><span>Favoritos</span><span>Opções</span><span>Janela</span><span>Ajuda</span></div>
    <div class="hp-tool" aria-hidden="true">${["Voltar","Avançar","Início","Recarregar","Imagens","Imprimir","Localizar","Parar"].map((t,i)=>`<span><i class="hp-ic hp-i${i}"></i>${t}</span>`).join("")}<b class="hp-globo"></b></div>
    <div class="hp-loc" aria-hidden="true"><span>Endereço:</span><code>http://www.paginas.naosalvo.com.br/~${ap.toLowerCase()}/index.htm</code></div>
    <div class="hp-pg">
      <nav class="hp-frame" aria-label="Menu da home page"><b class="hp-fl" aria-hidden="true">~ MENU ~</b>${ir("inicio","» Página inicial")}${ir("sobre","» Sobre mim")}${ir("fav","» Meus favoritos")}${ir("figurinhas","» Minhas figurinhas")}${pubsDe("figurinha").length?ir("fotos","» Minhas fotos <em>NOVO!</em>"):""}${pubsDe("meme").length?ir("posts","» Novidades!!!"):""}${ir("links","» Links legais")}${vit||posts?ir("trocas","» Trocas"):""}${ir("recados","» Livro de visitas")}
        <span class="hp-mail" aria-hidden="true"><i></i>Me mande um e-mail!</span><span class="hp-88" aria-hidden="true">FEITO NO<br>BLOCO DE NOTAS</span><span class="hp-88 b" aria-hidden="true">800 x 600<br>MELHOR VISTO</span></nav>
      <div class="hp-main">
        <div class="hp-mq" aria-hidden="true"><span>*** Seja bem-vindo à minha home page!!! Assine o livro de visitas e volte sempre!!! *** Troco figurinhas!!! ***</span></div>
        <h1 class="pf-nome hp-h1"${S("inicio")}><span>Bem-vindo à home page de ${ap}!!!</span></h1>
        <p class="hp-cont">Você é o visitante nº <span class="hp-odo" aria-label="${V.total}">${String(V.total).padStart(7,"0").split("").map(d=>`<b>${d}</b>`).join("")}</span></p>
        <div class="hp-obra" aria-hidden="true"><b>EM CONSTRUÇÃO</b><span>desculpe a bagunça!</span></div>
        <table class="hp-tab"${S("sobre")}><caption><span class="hp-h2">Sobre mim</span></caption><tr><td class="hp-foto">${fotoPerfil(p)}<p class="hp-leg">Este sou eu!!! :)</p></td>
          <td class="hp-sobre"><p><b>Apelido:</b> ${ap}</p><p><b>Figurinhas:</b> ${a.tenho} de ${a.total}</p><p><b>Coleções completas:</b> ${a.colecoes_completas}</p><p><b>No Não Salvo desde:</b> ${esc(desde)}</p>${pat}</td></tr></table>
        ${inter}
        <div${S("fav")}><hr class="hp-hr"><div class="hp-duas"><section class="hp-sec"><h2 class="pf-h hp-h2">Minha figurinha favorita</h2>${fav}</section>${mfBox("section","hp-sec","pf-h hp-h2","Meu meme favorito!!!")}</div></div>
        <section class="hp-sec"${S("figurinhas")}><hr class="hp-hr"><h2 class="pf-h hp-h2">Minhas figurinhas (${a.tenho})</h2>${lista(1).length?`<div class="hp-gal">${lista(12).map(c=>`<figure class="hp-fig">${quadro(c,"q")}<figcaption>${esc(c.nome)}</figcaption></figure>`).join("")}</div>${mais(12,"Ver todas as fotos!!!")}`:semFig()}</section>
        <section class="hp-sec"${S("links")}><hr class="hp-hr"><h2 class="pf-h hp-h2">Meus links legais (coleções)</h2>${cols}</section>
        ${vit?`<div${S("trocas")}><hr class="hp-hr"><section class="hp-sec">${vit}</section></div>`:""}${posts?`<div${S("posts")}><hr class="hp-hr"><section class="hp-sec">${posts}</section></div>`:""}${fotosP?`<div${S("fotos")}><hr class="hp-hr"><section class="hp-sec">${fotosP}</section></div>`:""}
        <section class="hp-sec"${S("recados")}><hr class="hp-hr"><h2 class="pf-h hp-h2">Livro de visitas (${nRec})</h2>${rec}</section>
        <div class="hp-ring" aria-hidden="true"><span>« anterior</span><b>WebRing dos Colecionadores</b><span>próximo »</span><span>aleatório</span></div>
      </div>
    </div>
    <div class="hp-status" aria-hidden="true"><span>Documento: Concluído</span><span>100%</span></div>
  </div>`;

  // ---------------- ICQ (1999): área de trabalho, lista de contatos com florzinhas, informações e arquivos recebidos ----------------
  const uin=String(10000000+a.tenho*991+hs(p.apelido)%900000);
  const flor=s=>`<i class="iq-flor ${s}" aria-hidden="true"></i>`;
  T.icq=()=>`<div class="iq-desk">
    <div class="iq-wins">
      <section class="iq-win iq-lista"><div class="iq-tit" aria-hidden="true"><span>${flor("on")} ${uin}</span><i><b>_</b><b>×</b></i></div>
        <div class="iq-me">${fotoPerfil(p)}<div><h1 class="pf-nome">${ap}</h1><div class="iq-uin">UIN ${uin}</div><span class="iq-st">${flor("on")}Disponível</span></div></div>
        <h2 class="iq-gr">Online (${a.colecoes.filter(k=>k.tenho).length})</h2>
        <ul class="iq-cts">${a.colecoes.filter(k=>k.tenho).map(k=>`<li>${flor(k.completa?"on":"aus")}<span>${esc(k.nome)}</span><small>${k.tenho}/${k.total}</small></li>`).join("")||`<li class="iq-nada">ninguém online</li>`}</ul>
        ${a.colecoes.some(k=>!k.tenho)?`<h2 class="iq-gr">Offline (${a.colecoes.filter(k=>!k.tenho).length})</h2><ul class="iq-cts off">${a.colecoes.filter(k=>!k.tenho).map(k=>`<li>${flor("off")}<span>${esc(k.nome)}</span><small>0/${k.total}</small></li>`).join("")}</ul>`:""}
        <div class="iq-bts" aria-hidden="true"><span class="iq-main">${flor("on")}ICQ</span><span>Serviços</span><span>Disponível</span></div>
      </section>
      <div class="iq-col">
        <section class="iq-win"${S("inicio")}><div class="iq-tit" aria-hidden="true"><span>Informações do usuário - ${ap}</span><i><b>×</b></i></div>
          <nav class="iq-abas" aria-label="Partes do perfil">${ir("inicio","Principal","on")}${ir("figurinhas","Arquivos")}${vit||posts?ir("trocas","Trocas"):""}${ir("recados","Mensagens")}</nav>
          <div class="iq-info"><dl class="iq-campos"><div><dt>Apelido</dt><dd>${ap}</dd></div><div><dt>UIN</dt><dd>${uin}</dd></div><div><dt>Figurinhas</dt><dd>${a.tenho} de ${a.total}</dd></div><div><dt>Coleções completas</dt><dd>${a.colecoes_completas}</dd></div><div><dt>Membro desde</dt><dd>${esc(desde)}</dd></div><div class="iq-pat"><dt>Patente</dt><dd>${pat}</dd></div></dl>
            ${inter}<div class="iq-favs"${S("fav")}><div class="iq-fav"><h2 class="pf-h">Foto</h2>${fav}</div>${mfBox("div","iq-fav","pf-h","Vídeo favorito")}</div></div></section>
        <section class="iq-win"${S("figurinhas")}><div class="iq-tit" aria-hidden="true"><span>Arquivos recebidos</span><i><b>×</b></i></div><div class="iq-corpo"><h2 class="pf-h">Arquivos recebidos: figurinhas (${a.tenho})</h2>
          ${lista(1).length?`<ul class="iq-arqs">${lista(10).map(c=>`<li>${mini(c)}<span class="iq-nm"><b>${esc(c.nome)}.jpg</b><small>${esc(colN(c.colecao_id))} · ${esc(c.raridade)}</small></span><span class="iq-bar" aria-hidden="true"><i></i></span><em>${kb(c)} KB</em></li>`).join("")}</ul>${mais(10,"Mostrar todos os arquivos")}`:semFig("Nenhum arquivo recebido ainda.")}</div></section>
        ${vit?`<div${S("trocas")}>${vit?`<section class="iq-win"><div class="iq-tit" aria-hidden="true"><span>Transferência de arquivos - troca</span><i><b>×</b></i></div><div class="iq-corpo">${vit}</div></section>`:""}</div>`:""}${posts?`<div${S("posts")}>${posts?`<section class="iq-win"><div class="iq-tit" aria-hidden="true"><span>Arquivos enviados</span><i><b>×</b></i></div><div class="iq-corpo">${posts}</div></section>`:""}</div>`:""}${fotosP?`<div${S("fotos")}>${fotosP?`<section class="iq-win"><div class="iq-tit" aria-hidden="true"><span>Arquivos enviados</span><i><b>×</b></i></div><div class="iq-corpo">${fotosP}</div></section>`:""}</div>`:""}
        <section class="iq-win iq-msg"${S("recados")}><div class="iq-tit" aria-hidden="true"><span>Mensagem para ${ap}</span><i><b>×</b></i></div><div class="iq-corpo"><h2 class="pf-h">${esc(L.recados)} (${nRec})</h2>${rec}</div></section>
      </div>
    </div>
    <div class="iq-task" aria-hidden="true"><span class="iq-start">Iniciar</span><span class="iq-tb">${flor("on")}ICQ - ${ap}</span><span class="iq-tray">${flor("on")}21:42</span></div>
  </div>`;

  // ---------------- ORKUT (2006): perfil em 3 colunas, amigos = figurinhas, comunidades = coleções ----------------
  T.orkut=()=>`<div class="ok-top"><b class="ok-logo" aria-hidden="true">orkut</b><nav aria-hidden="true"><span>Início</span><span>Perfil</span><span>Scraps</span><span>Amigos</span><span>Comunidades</span></nav><span class="ok-busca" aria-hidden="true">pesquisa do orkut</span><span class="ok-sair" aria-hidden="true">${ap.toLowerCase()}@naosalvo · Sair</span></div>
   <div class="pf-g ok-g"><div class="pf-c ok-esq"><div class="ok-card ok-eu">${fotoPerfil(p)}<div class="pf-nome">${ap}</div><div class="pf-cap">Brasil</div>
       <ul class="ok-menu" aria-hidden="true"><li><i class="ok-i ok-i1"></i>perfil</li><li><i class="ok-i ok-i2"></i>scraps (${nRec})</li><li><i class="ok-i ok-i3"></i>fotos (${a.tenho})</li><li><i class="ok-i ok-i4"></i>depoimentos (0)</li><li><i class="ok-i ok-i5"></i>comunidades (${a.colecoes.length})</li></ul></div></div>
    <div class="pf-c ok-meio"><div class="ok-card"><h1 class="ok-ola">${ap}</h1><p class="ok-sorte"><b>Sorte do dia:</b> ${esc(sorte(p.apelido))}</p>
       <div class="ok-stats" aria-hidden="true"><span><i class="ok-i ok-i2"></i>scraps <b>${nRec}</b></span><span><i class="ok-i ok-i3"></i>fotos <b>${a.tenho}</b></span><span><i class="ok-i ok-i6"></i>fãs <b>${a.colecoes_completas*7+nRec}</b></span></div>
       <div class="ok-qual" aria-hidden="true"><span><b>confiável</b><i class="ok-c"></i><i class="ok-c"></i><i class="ok-c"></i></span><span><b>legal</b><i class="ok-l"></i><i class="ok-l"></i><i class="ok-l"></i></span><span><b>sexy</b><i class="ok-s"></i><i class="ok-s off"></i><i class="ok-s off"></i></span></div>
       <h2 class="ok-sub">social</h2><table class="ok-tab"><tr><th scope="row">relacionamento:</th><td>colecionando figurinhas</td></tr><tr><th scope="row">patente:</th><td>${pat}</td></tr><tr><th scope="row">figurinhas:</th><td>${a.tenho} de ${a.total}</td></tr><tr><th scope="row">coleções completas:</th><td>${a.colecoes_completas}</td></tr><tr><th scope="row">quem sou eu:</th><td>colecionador da internet brasileira desde ${esc(desde)}</td></tr></table></div>
     <div class="ok-card"><h2 class="pf-h">${esc(L.recados)} de ${ap} (${nRec})</h2>${rec}</div>${caixa("ok-card",posts)}${caixa("ok-card",vit)}</div>
    <div class="pf-c ok-dir"><div class="ok-card"><h2 class="pf-h">amigos (${a.tenho})</h2>${lista(1).length?`<div class="ok-amgs">${lista(9).map(c=>`<div class="ok-amg">${quadro(c,"q")}<span>${esc(c.nome)}</span></div>`).join("")}</div>${mais(9,"ver todos")}`:semFig("nenhum amigo ainda")}</div>
     <div class="ok-card"><h2 class="pf-h">comunidades (${a.colecoes.length})</h2><div class="ok-coms">${a.colecoes.slice(0,9).map(k=>{const c=colecao(k.id);return `<div class="ok-com"><span class="ok-ci" style="--cc:${esc(c?c.c:"#c4006a")}" aria-hidden="true">${esc(c?c.ic:"📒")}</span><span>${esc(k.nome)} (${k.tenho})</span></div>`}).join("")}</div></div>
     <div class="ok-card"><h2 class="pf-h">carta favorita</h2>${fav}</div></div></div>`;

  // ---------------- FOTOLOG (2004): foto do dia, livro de visitas, calendário e fotos antigas ----------------
  const cal=()=>{const y=hoje.getFullYear(),m=hoje.getMonth(),d1=new Date(y,m,1).getDay(),n=new Date(y,m+1,0).getDate(),h=hs(p.apelido);
    let c="";for(let i=0;i<d1;i++)c+="<i></i>";for(let d=1;d<=n;d++)c+=`<i class="${d===hoje.getDate()?"hj":(d<hoje.getDate()&&(h>>d)%3===0)?"ft":""}">${d}</i>`;
    return `<div class="fl-cal" aria-hidden="true"><b>${hoje.toLocaleDateString("pt-BR",{month:"long",year:"numeric"})}</b><div class="fl-sem">${["D","S","T","Q","Q","S","S"].map(z=>`<span>${z}</span>`).join("")}${c}</div></div>`};
  T.fotolog=()=>`<div class="fl-top"><b class="fl-logo" aria-hidden="true">fotolog</b><nav aria-hidden="true"><span>início</span><span>explorar</span><span>grupos</span><span>membros</span></nav><span class="fl-gold" aria-hidden="true">★ Gold Camera</span></div>
   <div class="fl-cab"><h1 class="pf-nome">${ap}</h1><span>${esc(visitasTxt())}</span></div>
   <div class="pf-g fl-g"><div class="pf-c"><div class="fl-post"><div class="fl-moldura">${fav}</div>
       <h2 class="fl-tit">${fv?favNome:"minha figurinha favorita"}</h2><p class="fl-txt">${fv?`a figurinha favorita de ${ap}. ${esc(fv.raridade)}! comentem :D`:"ainda sem foto do dia... escolhe uma figurinha favorita!"}</p><p class="fl-data">${esc(hoje.toLocaleDateString("pt-BR"))}</p>
       <div class="fl-nav" aria-hidden="true"><span>« foto anterior</span><span>próxima foto »</span></div>
       <div class="fl-livro"><h2 class="pf-h">${esc(L.recados)} · ${nRec} ${nRec===1?"pessoa assinou":"pessoas assinaram"}</h2>${rec}</div></div>
     ${caixa("fl-post",vit)}${caixa("fl-post",posts)}</div>
    <div class="pf-c"><div class="fl-side fl-eu">${fotoPerfil(p)}<p class="fl-bio">${ap} · no Não Salvo desde ${esc(desde)}</p>${pat}</div>
     <div class="fl-side">${cal()}</div>
     <div class="fl-side"><h2 class="pf-h">fotos antigas (${a.tenho})</h2>${lista(1).length?`<div class="fl-tira">${lista(12).map(c=>quadro(c,"q")).join("")}</div>${mais(12,"ver todas")}`:semFig("nenhuma foto ainda")}</div>
     <div class="fl-side"><h2 class="pf-h">flogs amigos (coleções)</h2>${cols}</div></div></div>`;
  function visitasTxt(){return `${x.visitas} visitas hoje · desde ${desde}`}

  // ---------------- MSN (2005): área de trabalho, lista de contatos, janela de conversa e pasta compartilhada ----------------
  // botões da janela (minimizar, maximizar, fechar) e ícones da barra da conversa, desenhados aqui no jeitão do Messenger
  const MN_BJ=`<i><b><svg viewBox="0 0 12 12"><path d="M2.5 9.5h7" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg></b><b><svg viewBox="0 0 12 12"><rect x="2.3" y="2.3" width="7.4" height="7.4" rx=".6" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M2.3 3.6h7.4" stroke="#fff" stroke-width="1.6"/></svg></b><b><svg viewBox="0 0 12 12"><path d="M3 3l6 6M9 3l-6 6" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg></b></i>`;
  const G=(id,a,b)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const MN_TOOL=[
    ["Convidar",`<svg viewBox="0 0 28 28"><defs>${G("mnv1","#8fe36a","#2f9a1a")}${G("mnv2","#7fc0ff","#1f63c9")}</defs><circle cx="17" cy="8" r="4.2" fill="url(#mnv2)" stroke="#164a96" stroke-width=".8"/><path d="M10.5 22c0-5 3-8 6.5-8s6.5 3 6.5 8z" fill="url(#mnv2)" stroke="#164a96" stroke-width=".8"/><circle cx="10" cy="10" r="4.2" fill="url(#mnv1)" stroke="#23700f" stroke-width=".8"/><path d="M3.5 24c0-5 3-8 6.5-8s6.5 3 6.5 8z" fill="url(#mnv1)" stroke="#23700f" stroke-width=".8"/><circle cx="22" cy="21" r="5" fill="#fff" stroke="#2f9a1a" stroke-width="1"/><path d="M22 18.2v5.6M19.2 21h5.6" stroke="#2f9a1a" stroke-width="1.8" stroke-linecap="round"/></svg>`],
    ["Enviar",`<svg viewBox="0 0 28 28"><defs>${G("mna1","#ffe48a","#e0a414")}</defs><path d="M3 8.5c0-1 .7-1.7 1.7-1.7h6l2 2.2h10.6c1 0 1.7.7 1.7 1.7V21c0 1-.7 1.7-1.7 1.7H4.7C3.7 22.7 3 22 3 21z" fill="url(#mna1)" stroke="#a87500" stroke-width=".9"/><path d="M8 6h10.5l3 3v6H8z" fill="#fff" stroke="#8aa0bf" stroke-width=".8"/><path d="M15 25.5V15.5M11.5 19l3.5-3.5 3.5 3.5" fill="none" stroke="#1f7a12" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,"arquivos"],
    ["Vídeo",`<svg viewBox="0 0 28 28"><defs>${G("mnw1","#f4f6f9","#aab2bf")}</defs><circle cx="14" cy="12" r="8.5" fill="url(#mnw1)" stroke="#6b7588" stroke-width=".9"/><circle cx="14" cy="12" r="4.6" fill="#1b2433"/><circle cx="14" cy="12" r="2.2" fill="#3a6ad1"/><circle cx="12.6" cy="10.6" r="1" fill="#fff"/><path d="M8 25h12l-2-4.5h-8z" fill="url(#mnw1)" stroke="#6b7588" stroke-width=".9"/></svg>`],
    ["Voz",`<svg viewBox="0 0 28 28"><defs>${G("mnz1","#8fe36a","#2f9a1a")}</defs><rect x="10" y="3" width="8" height="14" rx="4" fill="url(#mnz1)" stroke="#23700f" stroke-width=".9"/><path d="M6.5 13.5a7.5 7.5 0 0 0 15 0" fill="none" stroke="#4a5568" stroke-width="1.8" stroke-linecap="round"/><path d="M14 21v3.5M10 25h8" stroke="#4a5568" stroke-width="1.8" stroke-linecap="round"/></svg>`],
    ["Atividades",`<svg viewBox="0 0 28 28"><defs>${G("mnt1","#ffd34d","#f08a00")}</defs><path d="M14 2.5l3.2 6.6 7.3 1-5.3 5.1 1.3 7.2L14 19l-6.5 3.4 1.3-7.2L3.5 10.1l7.3-1z" fill="url(#mnt1)" stroke="#b86200" stroke-width=".9" stroke-linejoin="round"/><circle cx="22.5" cy="22.5" r="3" fill="#e0408a"/><circle cx="5.5" cy="23" r="2.2" fill="#3a8ee6"/></svg>`],
    ["Jogos",`<svg viewBox="0 0 28 28"><defs>${G("mnj1","#c9a0f0","#6a35c2")}</defs><path d="M8.5 8.5h11c3.3 0 5.3 3.5 6 8.4.5 3.4-2.6 5-4.6 2.8l-2.3-2.6h-9.2L7.1 19.7c-2 2.2-5.1.6-4.6-2.8.7-4.9 2.7-8.4 6-8.4z" fill="url(#mnj1)" stroke="#4b2290" stroke-width=".9"/><path d="M9 11.2v4.4M6.8 13.4h4.4" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/><circle cx="19" cy="12" r="1.3" fill="#ffd34d"/><circle cx="21.5" cy="14.6" r="1.3" fill="#8fe36a"/></svg>`]
  ];
  // controles do Winamp (e o play do MySpace) desenhados em SVG: os caracteres ⏮ ▶ ⏭ ⏏ viram emoji no celular
  const WA_IC=(d)=>`<svg class="wa-ic" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="${d}" fill="currentColor"/></svg>`;
  const WA={ant:WA_IC("M2 3h2v10H2zM14 3v10L8.5 8zM8.5 3v10L3 8z"),play:WA_IC("M4 2.5v11L13.5 8z"),pausa:WA_IC("M3.5 3h3.2v10H3.5zM9.3 3h3.2v10H9.3z"),
    parar:WA_IC("M3.5 3.5h9v9h-9z"),prox:WA_IC("M12 3h2v10h-2zM2 3v10l5.5-5zM7.5 3v10L13 8z"),ejetar:WA_IC("M8 2.5l5.5 6.3h-11zM2.5 10.5h11v2.8h-11z")};
  const mnJan=(t,corpo,cls)=>`<section class="mn-win ${cls||""}"><div class="mn-tit" aria-hidden="true"><span>${t}</span>${MN_BJ}</div>${corpo}</section>`;
  T.msn=()=>`<div class="mn-desk">
    ${mnJan("Não Salvo Messenger",`<nav class="mn-menu" aria-label="Partes do perfil">${ir("fav","Favoritos")}${ir("contatos","Contatos")}${ir("figurinhas","Arquivos")}${vit||posts?ir("trocas","Trocas"):""}${ir("recados","Conversa")}</nav>
      <div class="mn-eu"><div class="mn-dp">${fotoPerfil(p)}</div><div><h1 class="pf-nome">~*~ ${ap} ~*~</h1><span class="mn-st">(Online)</span><p class="mn-pm">${fv?`♫ ouvindo: ${favNome}`:"(sem mensagem pessoal)"}</p></div></div>
      <div class="mn-busca" aria-hidden="true">Localizar um contato ou número...</div>
      <div class="mn-pat">${pat}</div>${inter}
      <h2 class="mn-gr"${S("contatos")}>Coleções (${a.colecoes_completas}/${a.colecoes.length})</h2>
      <ul class="mn-cts">${a.colecoes.map(k=>`<li class="${stCol(k)}"><i aria-hidden="true"></i><span><b>${esc(k.nome)}</b><small>${k.completa?"completa!":k.tenho?`${k.tenho}/${k.total} figurinhas`:"(Offline)"}</small></span></li>`).join("")}</ul>
      <div class="mn-ad" aria-hidden="true"><b>Dica:</b> mande um “chamar a atenção” e a janela de ${ap} vai tremer na próxima vez que entrar no site.</div>`,"mn-lista")}
    <div class="mn-dir">
      <div class="mn-favs"${S("fav")}>${mnJan("Carta favorita",`<div class="mn-pasta mn-favw">${fav}</div>`)}${mf?mnJan("Meme favorito",`<div class="mn-pasta mn-favw pf-mfb">${mf}</div>`):""}</div>
      <div${S("figurinhas")}>${mnJan(`Pasta compartilhada com ${ap}`,`<div class="mn-pasta"><h2 class="pf-h">Figurinhas (${a.tenho})</h2>${figs}</div>`)}</div>
      ${vit?`<div${S("trocas")}>${vit?mnJan("Compartilhando para troca",`<div class="mn-pasta">${vit}</div>`):""}</div>`:""}${posts?`<div${S("posts")}>${posts?mnJan("Compartilhados",`<div class="mn-pasta">${posts}</div>`):""}</div>`:""}${fotosP?`<div${S("fotos")}>${fotosP?mnJan("Compartilhados",`<div class="mn-pasta">${fotosP}</div>`):""}</div>`:""}
      <div${S("recados")}>${mnJan(`${ap} - Conversa`,`<div class="mn-tool" aria-hidden="true">${MN_TOOL.map(([t,svg,x])=>`<span><i class="mn-ti">${svg}</i><em>${t}${x?`<s> ${x}</s>`:""}</em></span>`).join("")}</div>
        <div class="mn-corpo"><div class="mn-papo"><p class="mn-para" aria-hidden="true">Para: <b>${ap}</b> &lt;${ap.toLowerCase()}@naosalvo&gt;</p><h2 class="pf-h">${esc(L.recados)} (${nRec})</h2>${rec}<div class="mn-emo"><span aria-hidden="true">☺</span><span aria-hidden="true">;)</span><span aria-hidden="true">(Y)</span><span aria-hidden="true">♫</span><span aria-hidden="true">(K)</span>${eu?`<b aria-hidden="true">Chamar a atenção</b>`:`<button type="button" class="mn-atencao" data-toque="atencao">Chamar a atenção</button>`}</div></div>
        <div class="mn-dps" aria-hidden="true"><div class="mn-dp">${gato(p.avatar_gato,p.apelido)}</div><div class="mn-dp mn-dp2"><span class="mn-voce" data-voce></span><span>você</span></div></div></div>`,"mn-conv")}</div>
    </div>
    <div class="mn-toast" aria-hidden="true">${gato(p.avatar_gato,p.apelido,"pf-mini")}<span><b>${ap}</b> acabou de entrar.</span></div>
  </div>`;

  // ---------------- TWITTER (2009): céu com nuvens, "O que você está fazendo?", figurinhas viram tweets ----------------
  T.twitter=()=>`<div class="tw-topo" aria-hidden="true"><b class="tw-logo">twitter</b><nav><span>Início</span><span>Perfil</span><span>Encontrar pessoas</span><span>Configurações</span><span>Ajuda</span><span>Sair</span></nav></div>
   <div class="pf-g tw-g"><div class="pf-c main"><div class="tcab">${fotoPerfil(p)}<h1 class="pf-nome">${ap}</h1></div>
     ${eu?"":`<div class="tw-men">${rec.split("</form>")[0]}${rec.includes("</form>")?"</form>":""}</div>`}
     <div class="tw-abas" aria-hidden="true"><span class="on">Atualizações</span><span>Favoritos</span></div>
     ${lista(1).length?`<ol class="tw-tl">${lista(8).map(c=>`<li class="tw-tw">${mini(c)}<p><b class="tw-u">${ap}</b> consegui a figurinha <b>${esc(c.nome)}</b> (${esc(c.raridade)}) no álbum! <span class="tw-h">#naosalvo</span> <span class="tw-meta">via álbum do Não Salvo</span></p></li>`).join("")}</ol>${mais(8,"mais")}`:semFig("Nenhuma atualização ainda.")}
     ${posts}${vit}<div class="pf-box tw-mencoes"><h2 class="pf-h">${esc(L.recados)} (${nRec})</h2>${eu?rec:rec.slice(rec.indexOf("</form>")+7)}</div></div>
    <div class="pf-c lado"><div class="tw-bio"><p><b>Nome</b> ${ap}</p><p><b>Local</b> Brasil</p><p><b>Bio</b> Colecionando figurinhas da internet brasileira desde ${esc(desde)}.</p></div>
     <div class="nums"><span><b>${a.colecoes_completas}</b><span>coleções</span></span><span><b>${a.tenho}</b><span>figurinhas</span></span><span><b>${fmt(P.xp)}</b><span>XP</span></span></div>
     <div class="pf-box">${pat}</div><div class="pf-box"><h2 class="pf-h">Favorito</h2>${fav}</div>
     <div class="pf-box"><h2 class="pf-h">Seguindo (coleções)</h2><div class="tw-seg">${a.colecoes.map(k=>`<span title="${esc(k.nome)} ${k.tenho}/${k.total}" style="--cc:${esc((colecao(k.id)||{}).c||"#888")}">${esc(colIc(k.id))}<em class="sr-only">${esc(k.nome)} ${k.tenho}/${k.total}</em></span>`).join("")}</div></div>
     <div class="pf-box tw-tt" aria-hidden="true"><h2 class="pf-h">Trending Topics</h2><span>#naosalvo</span><span>#TrocoFigurinha</span><span>#${esc(nick||"colecionador")}NoTwitter</span><span>Lendas do Orkut</span></div></div></div>`;

  // ---------------- FACEBOOK (2008): barra azul, foto grande, mural, amigos e fotos ----------------
  T.facebook=()=>`<div class="pf-top fb-top"><b class="fb-logo" aria-hidden="true">facebook</b><nav aria-hidden="true"><span>Início</span><span>Perfil</span><span>Amigos</span><span>Caixa de entrada</span></nav><span class="fb-conta" aria-hidden="true">${ap} · Configurações · Sair</span></div>
   <div class="pf-g fb-g"><div class="pf-c fb-esq">${fotoPerfil(p)}<div class="fb-acoes" aria-hidden="true"><span>Enviar mensagem para ${ap}</span><span>Cutucar ${ap}</span></div>
     <div class="caixa info" id="fb-info"><h2 class="pf-h">Informações</h2><p><b>Patente:</b> ${P.patente?esc(P.patente.nome):"-"}</p><p><b>Membro desde:</b> ${esc(desde)}</p><p><b>Figurinhas:</b> ${a.tenho} de ${a.total}</p></div>
     <div class="caixa"><h2 class="pf-h">Amigos (coleções)</h2><div class="fb-amgs">${a.colecoes.slice(0,9).map(k=>{const c=colecao(k.id);return `<div class="fb-amg"><span class="fb-ai" style="--cc:${esc(c?c.c:"#3b5998")}" aria-hidden="true">${esc(c?c.ic:"📒")}</span><span>${esc(k.nome)}</span></div>`}).join("")}</div></div></div>
    <div class="pf-c fb-meio"><h1 class="pf-nome">${ap}</h1><p class="fb-status"><b>${ap}</b> está completando o álbum. <span>${a.tenho} de ${a.total} figurinhas</span></p>
     <nav class="abas" aria-label="Seções do perfil"><a href="#fb-mural" aria-current="location" data-ir="fb-mural">Mural</a><a href="#fb-info" data-ir="fb-info">Informações</a><a href="#fb-fotos" data-ir="fb-fotos">Figurinhas</a></nav>
     <div class="caixa" id="fb-mural"><h2 class="pf-h">${esc(L.recados)} (${nRec})</h2>${rec}</div>${caixa("caixa",posts)}${caixa("caixa",vit)}
     <div class="caixa" id="fb-fotos"><h2 class="pf-h">Fotos de ${ap} (${a.tenho})</h2>${lista(1).length?`<div class="fb-fotos">${lista(12).map(c=>`<figure>${quadro(c,"q")}<figcaption>${esc(c.nome)}</figcaption></figure>`).join("")}</div>${mais(12,"Ver todas as fotos")}`:semFig("Nenhuma foto ainda.")}</div></div>
    <div class="pf-c fb-dir"><div class="caixa"><h2 class="pf-h">Patente</h2>${pat}</div><div class="caixa"><h2 class="pf-h">Curtiu (carta favorita)</h2>${fav}</div>
     <div class="caixa fb-ad" aria-hidden="true"><h2 class="pf-h">Anúncio</h2><b>Complete seu álbum!</b><p>Pacotes novos todo dia no Não Salvo. Abra o seu e descubra quem vem.</p></div></div></div>`;

  // ---------------- ASK.FM (2012): caixa "pergunte", figurinhas respondidas como perguntas, curtidas ----------------
  const PERG=["Qual a figurinha mais rara que você tem?","Mostra uma figurinha que você ama!","Qual foi a última que saiu no pacote?","Troca essa comigo?","De qual coleção é essa?","Qual figurinha você nunca trocaria?","Quem é essa na figurinha?","Qual a sua coleção preferida?"];
  T.ask=()=>`<div class="ak-top"><b class="ak-logo" aria-hidden="true">ask.fm</b><span class="ak-lema" aria-hidden="true">Pergunte qualquer coisa para ${ap}</span></div>
   <div class="ak-capa" aria-hidden="true"></div>
   <div class="ak-cab">${fotoPerfil(p)}<div class="ak-tx"><h1 class="pf-nome">${ap}</h1><div class="ak-ar">@${ap.toLowerCase()} · desde ${esc(desde)}</div>${pat}</div>
     <div class="ak-nums"><span><b>${ordem.length+nRec}</b>respostas</span><span><b>${fmt(a.tenho*9+nRec*3)}</b>curtidas</span><span><b>${a.tenho}</b>figurinhas</span></div></div>
   <div class="pf-g ak-g"><div class="pf-c"><div class="ak-caixa ak-perg"><h2 class="pf-h">${esc(L.recados)} (${nRec})</h2>${rec}</div>
     ${lista(1).length?`<h2 class="ak-h">Respostas</h2><div class="ak-resps">${lista(6).map((c,i)=>`<article class="ak-resp"><p class="ak-q">${esc(PERG[(hs(p.apelido)+i)%PERG.length])}</p><div class="ak-a">${quadro(c,"q")}<p><b>${esc(c.nome)}</b>, da coleção ${esc(colN(c.colecao_id))}. ${esc(c.raridade)}!</p></div><p class="ak-rod" aria-hidden="true"><span class="ak-cor">♥ ${3+hs(c.id)%40}</span><span>${ap}</span></p></article>`).join("")}</div>${mais(6,"Ver mais respostas")}`:semFig("Nenhuma resposta ainda.")}
     ${caixa("ak-caixa",posts)}${caixa("ak-caixa",vit)}</div>
    <div class="pf-c"><div class="ak-caixa"><h2 class="pf-h">Carta favorita</h2>${fav}</div><div class="ak-caixa"><h2 class="pf-h">Interesses (coleções)</h2>${cols}</div></div></div>`;

  // ---------------- VINE (2013): figurinhas como vídeos de 6 segundos em loop ----------------
  T.vine=()=>`<div class="vn-top" aria-hidden="true"><b class="vn-logo">vine</b><span>Em alta</span><span>Explorar</span><span>Canais</span></div>
   <div class="vn-cab">${fotoPerfil(p)}<div class="tx"><h1 class="pf-nome">${ap}</h1><div class="arroba">@${ap.toLowerCase()}</div><div class="bio">Colecionando a internet brasileira desde ${esc(desde)}.</div>${detalheHTML(p,a,nRec)}${pat}</div>
     <div class="vn-nums"><span><b>${esc(short(a.tenho*1370+nRec*91))}</b>loops</span><span><b>${a.tenho}</b>figurinhas</span><span><b>${a.colecoes_completas}/${a.colecoes.length}</b>coleções</span></div></div>
   ${destaquesHTML()}
   <div class="vn-abas" aria-hidden="true"><span class="on">Posts</span><span>Curtidas</span></div>
   <div class="pf-g vn-g"><div class="pf-c">${lista(1).length?`<h2 class="pf-h">Figurinhas (${a.tenho})</h2><div class="vn-grade">${lista(9).map(c=>`<div class="vn-vid">${quadro(c,"q")}<span class="vn-lp" aria-hidden="true">↻ ${esc(short(200+hs(c.id)%9000))}</span><span class="vn-bar" aria-hidden="true"><i></i></span></div>`).join("")}</div>${mais(9,"Ver todos")}`:`<h2 class="pf-h">Figurinhas</h2>${semFig()}`}${posts}${vit}</div>
    <div class="pf-c"><div class="pf-box fav"><h2 class="pf-h">Carta favorita</h2>${fav}</div><div class="pf-box rcx"><h2 class="pf-h">${esc(L.recados)} (${nRec})</h2>${rec}</div></div></div>`;

  // ---------------- INSTAGRAM (2012): barra azul, números em caixinhas, grade de fotos com filtro e barra de abas ----------------
  const FILTROS=["Amaro","Valencia","Nashville","X-Pro II","Lo-fi","Earlybird","Sutro","Toaster","Hudson","Walden","Kelvin","Inkwell"];
  T.instagram=()=>`<div class="ig-bar"><span>${ap}</span></div>
   <div class="pf-g ig-g"><div class="pf-c ig-tela"><div class="ig-cab">${fotoPerfil(p)}<div class="ig-num"><span><b>${PUBS().length+a.tenho}</b>fotos</span><span><b>${a.colecoes_completas}/${a.colecoes.length}</b>coleções</span><span><b>${esc(short(P.xp))}</b>XP</span></div></div>
     <div class="ig-bio"><h1 class="pf-nome">${ap}</h1><div class="bio">Colecionando a internet brasileira desde ${esc(desde)}. <span class="tag">#naosalvo</span></div>${detalheHTML(p,a,nRec)}${pat}</div>
     <div class="ig-abas" aria-hidden="true"><span class="on">▦</span><span>☰</span><span>⌖</span><span>♥</span></div>
     ${PUBS().length||eu?`<h2 class="pf-h">Fotos</h2>${grade("ig-grade","Compartilhe uma figurinha no <a href=\"album.html\">álbum</a> e ela aparece aqui como uma foto no seu feed.")}`:""}
     <h2 class="pf-h">Figurinhas (${a.tenho})</h2>${lista(1).length?`<div class="ig-fotos">${lista(12).map(c=>`<div class="ig-f f${hs(c.id)%4}">${quadro(c,"q")}<span class="ig-fil" aria-hidden="true">${FILTROS[hs(c.id)%FILTROS.length]}</span></div>`).join("")}</div>${mais(12,"Carregar mais")}`:semFig()}
     <div class="ig-tab" aria-hidden="true"><span>⌂</span><span>✦</span><b>◉</b><span>♥</span><span class="on">☺</span></div></div>
    <div class="pf-c">${vit}<div class="pf-box fav"><h2 class="pf-h">Carta favorita</h2>${fav}</div><div class="pf-box rcx"><h2 class="pf-h">${esc(L.recados)} (${nRec})</h2>${rec}</div></div></div>`;

  // ---------------- BATE-PAPO (2000): a sala é o perfil, figurinhas são fotos mostradas para Todos ----------------
  const hora=i=>`(21:${String(2+i*3).padStart(2,"0")})`;
  T.batepapo=()=>`<div class="bp-top"><span><b class="bp-logo" aria-hidden="true">bate-papo</b> Sala: Colecionadores de ${ap} · ${nRec+12} pessoas</span><b class="bp-sair" aria-hidden="true">SAIR DA SALA</b></div>
   <nav class="bp-salas" aria-label="Salas do perfil"><b aria-hidden="true">Salas:</b>${ir("inicio","Sala principal")}</nav>
   <div class="bp-ban" aria-hidden="true"><b>ATENÇÃO:</b> não passe seus dados pessoais na sala. Nem a senha do Kazaa.</div>
   <div class="pf-g bp-g"><div class="pf-c"><div class="bp-sala"${S("inicio")}><div class="bp-eu">${fotoPerfil(p)}<div><h1 class="pf-nome">${ap}</h1><p class="bp-ent">no Não Salvo desde ${esc(desde)}</p>${pat}</div></div>${inter}</div>
     <div class="bp-duas"${S("fav")}><div class="bp-lado"><h2 class="pf-h">Foto do perfil de ${ap}</h2>${fav}</div>${mfBox("div","bp-lado","pf-h",`Meme favorito de ${ap}`)}</div>
     <div class="bp-sala"${S("figurinhas")}><div class="bp-conv"><h2 class="sr-only">${esc(L.recados)} (${nRec})</h2><p class="bp-sis"><span class="bp-h" aria-hidden="true">${hora(0)}</span> <b>${ap}</b> entra na sala...</p>
        ${lista(6).map((c,i)=>`<div class="bp-ln"><span class="bp-h" aria-hidden="true">${hora(i+1)}</span> <b class="bp-nick">${ap}</b> mostra a foto para <b>Todos</b>: <i>${esc(c.nome)}</i>${mini(c)}</div>`).join("")}${lista(1).length?mais(6,"Mostrar todas as fotos"):ordem.length?figsGuardadas():""}
        <div${S("recados")}>${rec}</div></div></div>
     ${vit?`<div${S("trocas")}>${caixa("bp-sala",vit)}</div>`:""}${posts?`<div${S("posts")}>${caixa("bp-sala",posts)}</div>`:""}${fotosP?`<div${S("fotos")}>${caixa("bp-sala",fotosP)}</div>`:""}</div>
    <div class="pf-c"><div class="bp-lado"><h2 class="pf-h">Na sala (${a.colecoes.length+1})</h2><ul class="bp-quem"><li class="eu">${ap}</li>${a.colecoes.map(k=>`<li class="${k.tenho?"":"aus"}">${esc(k.nome.replace(/\s+/g,""))}<small>${k.tenho}/${k.total}</small></li>`).join("")}</ul></div>
</div></div>`;

  // ---------------- WINAMP (2002): visor com espectro, equalizador = coleções, playlist = figurinhas ----------------
  const totDur=()=>{let s=0;ordem.forEach(c=>{const z=95+hs(c.id)%190;s+=z});const h=Math.floor(s/3600),m=Math.floor(s%3600/60),ss=s%60;return `${h?h+":":""}${String(m).padStart(h?2:1,"0")}:${String(ss).padStart(2,"0")}`};
  T.winamp=()=>`<div class="pf-g wa-g"><div class="pf-c">
     <section class="wa-win wa-main"><div class="wa-t" aria-hidden="true"><span>WINAMP</span></div>
       <div class="wa-lcd"><div class="wa-vis">${fotoPerfil(p)}</div>
        <div class="wa-esq" aria-hidden="true"><span class="wa-play">${WA.play}</span><span class="wa-tempo">0:42</span><div class="wa-spec">${Array.from({length:14},(_,i)=>`<i style="--h:${20+((hs(p.apelido)>>i)%70)}%;--d:${(i%5)*.13}s"></i>`).join("")}</div></div>
        <div class="wa-inf"><div class="wa-mq"><h1 class="pf-nome"><span>1. ${ap} - ${fv?favNome:"Coleção completa"} (${a.tenho}/${a.total}) ***</span></h1></div>
         <div class="wa-kb" aria-hidden="true"><b>128</b> kbps <b>44</b> kHz <span>mono</span> <span class="on">estéreo</span></div></div></div>
       <div class="wa-seek" aria-hidden="true"><i></i></div>
       <nav class="wa-bt" aria-label="Partes do perfil"><b aria-hidden="true">${WA.ant}</b>${ir("fav",WA.play+'<span class="sr-only">Favoritos</span>',"wa-b")}<b aria-hidden="true">${WA.pausa}</b><b aria-hidden="true">${WA.parar}</b>${ir("figurinhas",WA.prox+'<span class="sr-only">Figurinhas</span>',"wa-b")}${ir("recados",WA.ejetar+'<span class="sr-only">Recados</span>',"wa-b")}<span class="wa-sws" aria-hidden="true"><span class="wa-sw">SHUFFLE</span><span class="wa-sw on">REPEAT</span></span></nav>
       <div class="wa-pat">${pat}<small>no Não Salvo desde ${esc(desde)}</small></div>${inter}</section>
     <div${S("fav")}><section class="wa-win wa-fav"><div class="wa-t" aria-hidden="true"><span>CAPA DO ÁLBUM</span></div><h2 class="pf-h">Faixa favorita</h2>${fav}</section>${mf?`<section class="wa-win wa-fav pf-mfb"><div class="wa-t" aria-hidden="true"><span>VÍDEO</span></div><h2 class="pf-h">Clipe favorito</h2>${mf}</section>`:""}</div>
     <section class="wa-win wa-eq"${S("colecoes")}><div class="wa-t" aria-hidden="true"><span>WINAMP EQUALIZER</span></div><h2 class="pf-h">Coleções</h2>
       <div class="wa-sl">${a.colecoes.map(k=>`<div class="wa-s"><span class="wa-tr" aria-hidden="true"><i style="height:${Math.max(6,pctCol(k))}%"></i></span><span class="wa-si" aria-hidden="true"></span><span class="sr-only">${esc(k.nome)}: ${k.tenho} de ${k.total}</span></div>`).join("")}</div>${cols}</section></div>
    <div class="pf-c"><section class="wa-win wa-pl"${S("figurinhas")}><div class="wa-t" aria-hidden="true"><span>WINAMP PLAYLIST EDITOR</span></div><h2 class="pf-h">Playlist: figurinhas (${a.tenho})</h2>
       ${lista(1).length?`<ol class="wa-lista">${lista(16).map((c,i)=>`<li class="${i===0?"on":""}">${mini(c)}<span class="n">${i+1}.</span><span class="t">${esc(c.nome)} - ${esc(colN(c.colecao_id))}</span><span class="d">${dur(c)}</span></li>`).join("")}</ol>${mais(16,"Mostrar a playlist inteira")}`:semFig("Playlist vazia.")}
       <div class="wa-plrod" aria-hidden="true"><b>ADD</b><b>REM</b><b>SEL</b><b>MISC</b><span>${ordem.length?`0:42/${totDur()}`:"0:00/0:00"}</span><b>LIST</b></div></section>
     ${vit?`<div${S("trocas")}>${vit?`<section class="wa-win wa-pl2"><div class="wa-t" aria-hidden="true"><span>REPETIDAS.M3U</span></div>${vit}</section>`:""}</div>`:""}${posts?`<div${S("posts")}>${posts?`<section class="wa-win wa-pl2"><div class="wa-t" aria-hidden="true"><span>FAIXAS ADICIONADAS</span></div>${posts}</section>`:""}</div>`:""}${fotosP?`<div${S("fotos")}>${fotosP?`<section class="wa-win wa-pl2"><div class="wa-t" aria-hidden="true"><span>FAIXAS ADICIONADAS</span></div>${fotosP}</section>`:""}</div>`:""}</div>
    <div class="pf-c"><section class="wa-win wa-br"${S("recados")}><div class="wa-t" aria-hidden="true"><span>WINAMP MINIBROWSER</span></div><h2 class="pf-h">${esc(L.recados)} (${nRec})</h2>${rec}</section></div></div>`;

  // ---------------- KAZAA (2003): biblioteca em tabela, pastas por coleção, tráfego, teatro ----------------
  T.kazaa=()=>`<div class="kz-win"><div class="kz-tit" aria-hidden="true"><span>Kazaa Media Desktop · ${ap}</span><i><b>_</b><b>□</b><b>×</b></i></div>
    <div class="kz-menu" aria-hidden="true"><span>Arquivo</span><span>Exibir</span><span>Ferramentas</span><span>Ajuda</span></div>
    <nav class="kz-abas" aria-label="Partes do perfil">${ir("inicio","Página inicial")}${ir("fav","Teatro")}${ir("figurinhas","Minha Kazaa","on")}${vit||posts?ir("trocas","Tráfego"):""}${ir("recados","Mensagens")}</nav>
    <div class="kz-ban" aria-hidden="true"><b>GANHE PACOTES DE FIGURINHAS!</b><span>Clique aqui!!! (não clique)</span></div>
    <div class="kz-corpo"><aside class="kz-arv"><div class="kz-eu"${S("inicio")}>${fotoPerfil(p)}<h1 class="pf-nome">${ap}</h1><div class="pf-cap">Usuário desde ${esc(desde)}</div><div class="kz-nv">Nível de participação: <b>${a.colecoes_completas>2?"Supernó":a.tenho>50?"Alto":"Médio"}</b></div>${pat}${inter}</div>
       <h2 class="pf-h">Minha biblioteca</h2><ul class="kz-tree"><li class="on"><span class="kz-pa" aria-hidden="true"></span>Figurinhas (${a.tenho})<ul>${a.colecoes.map(k=>`<li><span class="kz-pa" aria-hidden="true"></span>${esc(k.nome)} (${k.tenho})</li>`).join("")}</ul></li>${vitL().length?`<li><span class="kz-pa" aria-hidden="true"></span>Repetidas para troca (${vitL().reduce((n,c)=>n+c.sobra,0)})</li>`:""}</ul></aside>
     <div class="kz-main"><div class="kz-duas"${S("fav")}><div class="kz-box"><h2 class="pf-h">Teatro: arquivo em destaque</h2>${fav}</div>${mfBox("div","kz-box","pf-h","Vídeo favorito")}</div>
       <h2 class="pf-h"${S("figurinhas")}>Figurinhas (${a.tenho})</h2>${ordem.length?`<div class="kz-tw"><table class="kz-tab"><thead><tr><th scope="col">Título</th><th scope="col">Coleção</th><th scope="col">Raridade</th><th scope="col" class="kz-op">Tamanho</th><th scope="col" class="kz-op">Status</th></tr></thead>
        <tbody>${lista(14).map((c,i)=>`<tr class="${i%2?"":"z"}"><td><span class="kz-ti">${mini(c)}<span>${esc(c.nome)}.jpg</span></span></td><td>${esc(colN(c.colecao_id))}</td><td><span class="kz-es" aria-label="${esc(c.raridade)}" title="${esc(c.raridade)}">${estrelas(c.raridade)}</span></td><td class="kz-op">${kb(c)} KB</td><td class="kz-op">Compartilhado</td></tr>`).join("")}</tbody></table></div>${mais(14,"Mostrar todos os arquivos")}`:semFig("Biblioteca vazia.")}
       ${vit?`<div${S("trocas")}>${caixa("kz-box",vit)}</div>`:""}${posts?`<div${S("posts")}>${caixa("kz-box",posts)}</div>`:""}${fotosP?`<div${S("fotos")}>${caixa("kz-box",fotosP)}</div>`:""}</div>
     <aside class="kz-lado"><div class="kz-box"${S("recados")}><h2 class="pf-h">${esc(L.recados)} (${nRec})</h2>${rec}</div></aside></div>
    <div class="kz-st" aria-hidden="true"><span>Conectado</span><span>${fmt(3120000+hs(p.apelido)%90000)} usuários online</span><span>compartilhando ${vitL().reduce((n,c)=>n+c.sobra,0)} arquivo(s)</span><span>${a.tenho} na biblioteca</span></div></div>`;


  // =====================================================================================================
  // Versões refeitas, fiéis à página de perfil de cada rede (lote 1: Twitter, Orkut, Facebook, MySpace)
  // =====================================================================================================
  const corte=rec.indexOf("</form>"),recForm=corte>=0?rec.slice(0,corte+7):"",recLista=corte>=0?rec.slice(corte+7):rec;
  const PAL=k=>(colecao(k.id)||{}).c||"#888";

  // ---------------- TWITTER (2009): céu azul, logo em letras redondas, coluna de atualizações e a barra azul ao lado ----------------
  T.twitter=()=>{const f=lista(12),top=f[0],resto=f.slice(1);
    // página de perfil como era: foto grande e @ no alto, a última atualização em letra grande, a lista com linhas tracejadas
    // e a lateral azul-clara (dados da pessoa, números, menu, favoritos, patente, assuntos do momento e coleções).
    const tw=c=>`<li class="tw3-tw"><span class="tw2-tx">consegui a figurinha <b>${esc(c.nome)}</b> (${esc(c.raridade)}) no álbum! <span class="tw2-h">#naosalvo</span></span><div class="tw3-cartinha">${quadro(c,"q tw2-pic")}<span>${esc(c.nome)} · ${esc(c.raridade)}</span></div><span class="tw2-meta" aria-hidden="true">via álbum do Não Salvo</span></li>`;
    const u1=top||ordem[0],ultima=u1?`consegui a figurinha <b>${esc(u1.nome)}</b> (${esc(u1.raridade)}) no álbum! <span class="tw2-h">#naosalvo</span>`:"";
    const seg=(I.marcas&&I.marcas.seguir)||0;
    const minis=ordem.slice(0,12);
    return `<div class="tw2-pg tw3"><div class="tw2-topo"><b class="tw2-logo" aria-hidden="true">twitter</b><nav aria-label="Partes do perfil">${ir("inicio","Início")}${ir("fav","Perfil")}${ir("colecoes","Encontrar pessoas")}<span aria-hidden="true">Configurações</span><span aria-hidden="true">Ajuda</span><span aria-hidden="true">Sair</span></nav></div>
    <div class="tw3-cx">
     <aside class="tw3-s1">
      <dl class="tw3-bio"><div><dt>Nome</dt><dd>${ap}</dd></div>${P.patente?`<div><dt>Patente</dt><dd>${esc(P.patente.nome)}</dd></div>`:""}${p.membro_desde&&!isNaN(new Date(p.membro_desde))?`<div><dt>Desde</dt><dd>${new Date(p.membro_desde).toLocaleDateString("pt-BR",{month:"long",year:"numeric"})}</dd></div>`:""}</dl>
      <dl class="tw3-tres"><div><dd>${fmt(a.colecoes.length)}</dd><dt>${a.colecoes.length===1?"coleção":"coleções"}</dt></div><div><dd>${fmt(seg)}</dd><dt>${seg===1?"seguidor":"seguidores"}</dt></div><div><dd>${fmt(a.tenho)}</dd><dt>${a.tenho===1?"figurinha":"figurinhas"}</dt></div></dl>
      <nav class="tw3-menu" aria-label="Menu do perfil">${ir("inicio","Início")}${ir("recados",`Menções<b>${nRec}</b>`)}${ir("fav","Favoritos")}${posts?ir("posts","Compartilhados"):""}${fotosP?ir("fotos","Fotos"):""}${vit?ir("trocas","Trocas"):""}${ir("colecoes","Coleções")}</nav>
     </aside>
     <div class="tw3-main">
      <header class="tw3-cab"${S("inicio")}><div class="tw3-eu">${fotoPerfil(p)}<h1 class="pf-nome">${ap}</h1></div>${inter?`<div class="tw3-inter">${inter}</div>`:""}
       <div class="tw3-ult">${ultima?`<p>${ultima}</p><span class="tw2-meta" aria-hidden="true">última atualização, via álbum do Não Salvo</span>`:`<p class="vazio">${eu?"Abra um pacote no <a href=\"album.html\">álbum</a> e a sua primeira figurinha aparece aqui.":"Nada por aqui ainda."}</p>`}</div></header>
      ${recForm?`<div class="tw3-cmp"><div class="tw2-q">${recForm}</div></div>`:""}
      <nav class="tw2-abas" aria-label="Abas do perfil">${ir("figurinhas","Atualizações","on")}${ir("recados",`Menções (${nRec})`)}${posts?ir("posts","Compartilhados"):""}${fotosP?ir("fotos","Fotos"):""}${vit?ir("trocas","Trocas"):""}</nav>
      <div${S("figurinhas")}>${f.length?`<h2 class="sr-only">Figurinhas de ${ap} (${a.tenho})</h2><ol class="tw2-tl tw3-tl">${f.map(tw).join("")}</ol>${mais(12,"mais")}`:`<div class="tw3-vazio">${semFig(`${ap} ainda não atualizou.`)}</div>`}</div>
      ${vit?`<div${S("trocas")}><div class="tw2-sec tw2-vit"><h2 class="pf-h">#TrocoFigurinha</h2>${vit}</div></div>`:""}${posts?`<div${S("posts")}><div class="tw2-sec">${posts}</div></div>`:""}${fotosP?`<div${S("fotos")}><div class="tw2-sec">${fotosP}</div></div>`:""}
      <div class="tw2-sec"${S("recados")}><h2 class="pf-h">Menções a @${ap} (${nRec})</h2>${recLista}</div>
     </div>
     <aside class="tw3-s2">
      <div class="tw3-busca" aria-hidden="true"><span>Pesquisar</span><i></i></div>
      <div${S("fav")}><h2 class="tw2-sh">Favoritos</h2><div class="tw3-favs${mf?" dois":""}"><div class="tw2-fav">${fav}<small>figurinha favorita</small></div>${mf?`<div class="tw2-fav pf-mfb">${mf}<small>meme favorito</small></div>`:""}</div></div>
      <h2 class="tw2-sh">Patente</h2><div class="tw2-pat">${pat}</div>
      <div class="tw2-tt" aria-hidden="true"><h2 class="tw2-sh">Assuntos do momento</h2><p><span>#naosalvo</span>, <span>#TrocoFigurinha</span>, <span>${esc(colN(ordem[0]?ordem[0].colecao_id:"orkut"))}</span>${u1?`, <span>${esc(u1.nome)}</span>`:""}, <span>#${esc(nick||"colecionador")}</span></p></div>
      <div${S("colecoes")}><h2 class="tw2-sh">Coleções</h2><ul class="tw3-cols">${a.colecoes.map(k=>`<li style="--cc:${esc(PAL(k))}"><span>${esc(k.nome)}</span><b>${k.tenho}/${k.total}</b><i aria-hidden="true"><i style="width:${pctCol(k)}%"></i></i></li>`).join("")}</ul></div>
      ${minis.length?`<h2 class="tw2-sh">Figurinhas (${fmt(a.tenho)})</h2><div class="tw3-minis" aria-hidden="true">${minis.map(c=>quadro(c,"q qm")).join("")}</div>`:""}
      <p class="tw2-rss" aria-hidden="true">Feed RSS das atualizações de ${ap}</p>
     </aside>
    </div></div>`};

  // ---------------- ORKUT (2007): barra branca, coluna da foto, "social", amigos e comunidades em 3x3 ----------------
  T.orkut=()=>{const f=lista(9),cnt=(i,t,n2)=>`<span><i class="ok2-i ${i}" aria-hidden="true"></i>${t} <b>${n2}</b></span>`;
    const icon3=(cls,n2)=>Array.from({length:3},(_,i)=>`<i class="${cls}${i<n2?"":" off"}"></i>`).join("");
    const nv=Math.min(3,1+Math.floor(a.tenho/15));
    return `<div class="ok2-pg"><div class="ok2-top"><b class="ok2-logo" aria-hidden="true">orkut</b><nav aria-label="Partes do perfil">${ir("inicio","Início")}${ir("inicio","Perfil")}${ir("recados","Página de recados")}${ir("figurinhas","Amigos")}${ir("colecoes","Comunidades")}</nav><span class="ok2-conta" aria-hidden="true">${ap.toLowerCase()}@naosalvo · Minha conta · Sair</span></div>
     <div class="ok2-busca" aria-hidden="true"><span class="ok2-in">pesquisa do orkut</span><span class="ok2-bt">pesquisar</span></div>
     <div class="ok2-g"><aside class="ok2-esq"><div class="ok2-foto">${fotoPerfil(p)}</div><p class="ok2-nm">${ap}</p><p class="ok2-sub">Brasil</p>
        <nav aria-label="Menu do perfil"><ul class="ok2-menu"><li>${ir("inicio",'<i class="ok2-i i-perf" aria-hidden="true"></i>perfil')}</li><li>${ir("recados",`<i class="ok2-i i-rec" aria-hidden="true"></i>recados (${nRec})`)}</li><li>${ir("fotos",`<i class="ok2-i i-fot" aria-hidden="true"></i>fotos (${pubsDe("figurinha").length})`)}</li><li>${ir("posts",`<i class="ok2-i i-vid" aria-hidden="true"></i>vídeos (${pubsDe("meme").length})`)}</li><li>${ir("colecoes",`<i class="ok2-i i-com" aria-hidden="true"></i>comunidades (${a.colecoes.length})`)}</li></ul></nav></aside>
      <div class="ok2-meio"><section class="ok2-box ok2-perfil"${S("inicio")}><h1 class="ok2-h1">${ap}</h1><p class="ok2-sorte"><b>Sorte de hoje:</b> ${esc(sorte(p.apelido))}</p>
         <div class="ok2-cnt">${cnt("i-rec","recados",nRec)}${cnt("i-fot","fotos",pubsDe("figurinha").length)}${cnt("i-vid","vídeos",pubsDe("meme").length)}${cnt("i-fa","fãs",I.marcas.fa||0)}</div>
         ${inter}
         <div class="ok2-abas" aria-hidden="true"><span class="on">social</span><span>profissional</span><span>pessoal</span></div>
         <table class="ok2-tab"><tr><th scope="row">relacionamento:</th><td>colecionando figurinhas</td></tr><tr><th scope="row">patente:</th><td>${pat}</td></tr><tr><th scope="row">figurinhas:</th><td>${a.tenho} de ${a.total}</td></tr><tr><th scope="row">coleções completas:</th><td>${a.colecoes_completas}</td></tr><tr><th scope="row">no orkut desde:</th><td>${esc(desde)}</td></tr><tr><th scope="row">quem sou eu:</th><td>colecionador da internet brasileira. troco figurinha, só chamar no scrap :)</td></tr></table></section>
        <div class="ok2-duas"${S("fav")}><section class="ok2-box ok2-fav"><h2 class="ok2-h">fã da carta</h2>${fav}</section>${mfBox("section","ok2-box ok2-fav","ok2-h","meme favorito")}</div>
        ${vit?`<div${S("trocas")}>${vit?`<section class="ok2-box ok2-vit">${vit}</section>`:""}</div>`:""}${posts?`<div${S("posts")}>${posts?`<section class="ok2-box">${posts}</section>`:""}</div>`:""}${fotosP?`<div${S("fotos")}>${fotosP?`<section class="ok2-box">${fotosP}</section>`:""}</div>`:""}
        <section class="ok2-box"${S("recados")}><h2 class="ok2-h">recados (${nRec})</h2>${rec}</section></div>
      <aside class="ok2-dir"><section class="ok2-box"${S("figurinhas")}><h2 class="ok2-h">amigos <span>(${a.tenho})</span></h2>${f.length?`<div class="ok2-3">${f.map(c=>`<div class="ok2-am">${quadro(c,"q")}<span>${esc(c.nome)}</span></div>`).join("")}</div>${mais(9,"ver todos")}`:semFig("nenhum amigo ainda")}</section>
        <section class="ok2-box"${S("colecoes")}><h2 class="ok2-h">comunidades <span>(${a.colecoes.length})</span></h2><div class="ok2-3">${a.colecoes.slice(0,9).map(k=>`<div class="ok2-cm"><span class="ok2-ci" style="--cc:${esc(PAL(k))}" aria-hidden="true">${esc(colIc(k.id))}</span><span>${esc(k.nome)} (${k.tenho})</span></div>`).join("")}</div></section></aside></div></div>`};

  // ---------------- FACEBOOK (2008): barra azul, foto grande, abas, publicador, mural e anúncios ----------------
  T.facebook=()=>{const f=lista(12),am=a.colecoes.slice(0,6);
    return `<div class="fb2-pg"><div class="pf-top fb2-top"><b class="fb2-logo" aria-hidden="true">facebook</b><nav aria-label="Partes do perfil">${ir("inicio","Início")}<button type="button" class="pf-ir" data-ir="fb-info">Perfil</button>${ir("colecoes","Amigos")}<button type="button" class="pf-ir" data-ir="fb-mural">Caixa de entrada</button></nav><span class="fb2-conta" aria-hidden="true">${ap} · Configurações · Sair</span></div>
     <div class="fb2-g"><aside class="fb2-esq"><div class="fb2-foto">${fotoPerfil(p)}</div>
        <nav class="fb2-lk" aria-label="Atalhos do perfil"><button type="button" class="pf-ir" data-ir="fb-fotos">Ver figurinhas de ${ap} (${a.tenho})</button>${pubsDe("figurinha").length?ir("fotos",`Ver fotos de ${ap} (${pubsDe("figurinha").length})`):""}<button type="button" class="pf-ir" data-ir="fb-mural">${eu?"Ver o mural":"Enviar mensagem"}</button></nav>${inter}
        <section class="fb2-box" id="fb-info"><h2 class="fb2-h">Informações</h2><dl class="fb2-inf"><div><dt>Patente:</dt><dd>${P.patente?esc(P.patente.nome):"-"}</dd></div><div><dt>Membro desde:</dt><dd>${esc(desde)}</dd></div><div><dt>Figurinhas:</dt><dd>${a.tenho} de ${a.total}</dd></div><div><dt>Coleções:</dt><dd>${a.colecoes_completas} completa${a.colecoes_completas===1?"":"s"}</dd></div></dl>${pat}</section>
        <section class="fb2-box"${S("colecoes")}><h2 class="fb2-h">Amigos <small>${a.colecoes.length} amigos</small></h2><div class="fb2-am">${am.map(k=>`<div><span class="fb2-ai" style="--cc:${esc(PAL(k))}" aria-hidden="true">${esc(colIc(k.id))}</span><span>${esc(k.nome)}</span></div>`).join("")}</div></section></aside>
      <div class="fb2-meio"><h1 class="pf-nome fb2-nome"${S("inicio")}>${ap}</h1><p class="fb2-st"><b>${ap}</b> está completando o álbum. <span>${a.tenho} de ${a.total} figurinhas</span></p>
        <nav class="abas" aria-label="Seções do perfil"><a href="#fb-mural" aria-current="location" data-ir="fb-mural">Mural</a><a href="#fb-info" data-ir="fb-info">Informações</a><a href="#pfs-fav" data-ir="pfs-fav">Curtiu</a><a href="#fb-fotos" data-ir="fb-fotos">Figurinhas</a></nav>
        <div class="fb2-duas"${S("fav")}><section class="fb2-box"><h2 class="fb2-h">Curtiu</h2>${fav}</section>${mfBox("section","fb2-box","fb2-h","Meme favorito")}</div>
        <section class="fb2-box fb2-fotos" id="fb-fotos" data-parte="figurinhas"><h2 class="fb2-h">Figurinhas de ${ap} <small>${a.tenho} figurinhas</small></h2>${f.length?`<div class="fb2-alb">${f.map(c=>`<figure>${quadro(c,"q")}<figcaption>${esc(c.nome)}</figcaption></figure>`).join("")}</div>${mais(12,"Ver todas as fotos")}`:semFig("Nenhuma foto ainda.")}</section>
        ${vit?`<div${S("trocas")}>${vit?`<div class="fb2-sto">${vit}</div>`:""}</div>`:""}${posts?`<div${S("posts")}>${posts?`<div class="fb2-sto">${posts}</div>`:""}</div>`:""}${fotosP?`<div${S("fotos")}>${fotosP?`<div class="fb2-sto">${fotosP}</div>`:""}</div>`:""}
        <section class="fb2-mural" id="fb-mural" data-parte="recados"><h2 class="fb2-h">Mural (${nRec})</h2>${recForm?`<div class="fb2-pub"><b class="fb2-pubt" aria-hidden="true">Escreva algo…</b>${recForm}</div>`:""}
          ${recLista}</section></div>
      <aside class="fb2-dir">
        <div class="fb2-ad" aria-hidden="true"><h2 class="fb2-h">Patrocinado</h2><div class="fb2-adi"><i></i><b>Complete seu álbum!</b><p>Pacotes novos todo dia no Não Salvo.</p><span>Curtir</span></div></div></aside></div></div>`};

  // ---------------- MYSPACE (2007): barra azul, nome e foto, caixa de contato, interesses, blurbs, Top 8 e comentários ----------------
  T.myspace=()=>{const t8=MOSTRAR_TODAS?ordem.slice(0,8):dest;
    const tabela=(tit,linhas)=>`<table class="my2-tb"><caption>${tit}</caption>${linhas.map(([k,v])=>`<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join("")}</table>`;
    return `<div class="my2-pg"><div class="my2-top" aria-hidden="true"><b class="my2-logo">myspace<i>.com</i></b><span class="my2-slog">um lugar para colecionadores</span><span class="my2-in">Pesquisar</span><span class="my2-ajuda">Ajuda · Sair</span></div>
     <nav class="my2-nav" aria-label="Partes do perfil">${ir("inicio","Início")}<span aria-hidden="true">Navegar</span><span aria-hidden="true">Procurar</span><span aria-hidden="true">Convidar</span>${ir("recados","Mensagens")}${ir("sobre","Blog")}${ir("fav","Favoritos")}<span aria-hidden="true">Fórum</span>${ir("colecoes","Grupos")}${ir("figurinhas","Música")}${ir("posts","Vídeos")}</nav>
     <div class="my2-player" aria-hidden="true"><b class="my2-pl">${WA.play}</b><span><b>${ap}</b> — ${fv?favNome:"sem música no perfil"}</span><span class="my2-bar"><i></i></span><span>0:42 / 3:15</span></div>
     <div class="my2-g"><div class="my2-esq">
       <section class="my2-eu"${S("inicio")}><h1 class="pf-nome">${ap}</h1><div class="my2-ft">${fotoPerfil(p)}<div><p>"colecionando a internet"</p><p>Brasil</p><p class="my2-on"><i aria-hidden="true"></i>Online agora!</p></div></div><p class="my2-ver">Ver minhas: ${ir("fotos","Fotos")} | ${ir("posts","Vídeos")} | ${ir("figurinhas","Figurinhas")}</p></section>
       <section class="my2-box my2-cont"><h2>Contato com ${ap}</h2><div>${ir("recados","Enviar mensagem")}</div>${inter}</section>
       <div${S("fav")}><section class="my2-box my2-fav"><h2>Figurinha favorita</h2>${fav}</section>${mfBox("section","my2-box my2-fav","","Meme favorito")}</div>
       <section class="my2-url"><b>URL do MySpace:</b><span>myspace.com/${esc(nick.toLowerCase())}</span></section>
       <div${S("colecoes")}></div>${tabela(`Interesses de ${ap}`,[["Geral","figurinhas, memes, internet brasileira"],["Coleções",a.colecoes.slice(0,6).map(k=>esc(k.nome)).join(", ")],["Figurinhas",`${a.tenho} de ${a.total}`],["Patente",pat]])}
       ${tabela(`Detalhes de ${ap}`,[["Status","colecionando"],["Aqui para","Trocar figurinhas"],["Cidade natal","Brasil"],["No MySpace desde",esc(desde)]])}
</div>
      <div class="my2-dir">
       <section class="my2-ext"><b>${ap}</b> está no seu Espaço Estendido</section>
       <section class="my2-bl"${S("sobre")}><h2 class="my2-or">Blurbs de ${ap}</h2><h3>Sobre mim:</h3><p>Colecionando figurinhas da internet brasileira. ${a.colecoes_completas} coleç${a.colecoes_completas===1?"ão completa":"ões completas"} e contando. Se quiser trocar, deixa um comentário!</p><h3>Quem eu gostaria de conhecer:</h3><p>Quem tem a figurinha que falta no meu álbum.</p></section>
       <section class="my2-am"${S("figurinhas")}><h2 class="my2-or">Rede de amigos de ${ap}</h2><p class="my2-n"><b>${ap}</b> tem <b class="my2-red">${a.tenho}</b> figurinhas.</p>
         ${t8.length?`<div class="my2-8">${t8.map(c=>`<div class="my2-a"><span>${esc(c.nome)}</span>${quadro(c,"q")}</div>`).join("")}</div>`:semFig("Ainda sem figurinhas no Top 8.")}${MOSTRAR_TODAS&&ordem.length>8?`<div class="my2-8">${ordem.slice(8).map(c=>`<div class="my2-a"><span>${esc(c.nome)}</span>${quadro(c,"q")}</div>`).join("")}</div>`:""}${t8.length?mais(8,"Ver todos os amigos"):""}</section>
       ${vit?`<div${S("trocas")}>${vit?`<section class="my2-am my2-vit">${vit}</section>`:""}</div>`:""}${posts?`<div${S("posts")}>${posts?`<section class="my2-am">${posts}</section>`:""}</div>`:""}${fotosP?`<div${S("fotos")}>${fotosP?`<section class="my2-am">${fotosP}</section>`:""}</div>`:""}
       <section class="my2-cm"${S("recados")}><h2 class="my2-or">Comentários dos amigos de ${ap}</h2><p class="my2-n">Mostrando ${nRec} de ${nRec} comentários</p>${rec}</section></div></div></div>`};


  // ===================== lote 2: Fotolog, Flogão, Blog, Tumblr, Pinterest, Instagram, Vine, Ask.fm =====================
  const mesAno=hoje.toLocaleDateString("pt-BR",{month:"long",year:"numeric"});
  const calend=(cls)=>{const y=hoje.getFullYear(),m=hoje.getMonth(),d1=new Date(y,m,1).getDay(),nd=new Date(y,m+1,0).getDate(),h=hs(p.apelido);
    let c="";for(let i=0;i<d1;i++)c+="<i></i>";for(let d=1;d<=nd;d++)c+=`<i class="${d===hoje.getDate()?"hj":(d<hoje.getDate()&&(h>>(d%20))%3===0)?"ft":""}">${d}</i>`;
    return `<div class="${cls}" aria-hidden="true"><b>${esc(mesAno)}</b><div>${["D","S","T","Q","Q","S","S"].map(z=>`<span>${z}</span>`).join("")}${c}</div></div>`};

  // ---------------- FOTOLOG (2005): uma foto por dia, livro de visitas e a coluna do flog ----------------
  T.fotolog=()=>{const f=lista(12);
    return `<div class="fo2-pg"><div class="fo2-top"><b class="fo2-logo" aria-hidden="true">foto<i>log</i></b><nav aria-label="Partes do perfil">${ir("inicio","início")}${ir("figurinhas","álbum")}${ir("colecoes","grupos")}${ir("recados","livro de visitas")}</nav><span class="fo2-gold" aria-hidden="true">★ Gold Camera</span></div>
     <div class="fo2-g"><div class="fo2-main"><div class="fo2-cab"${S("inicio")}><h1 class="pf-nome">${ap}</h1><span>fotolog.net/${esc(nick.toLowerCase())} · ${V.hoje} visita${V.hoje===1?"":"s"} hoje</span></div>${inter}
       <article class="fo2-post"${S("fav")}><p class="fo2-data">${esc(hoje.toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long",year:"numeric"}))}</p>
        <div class="fo2-foto">${fav}</div>
        <h2 class="fo2-tit">${fv?favNome:"minha figurinha favorita"}</h2><p class="fo2-txt">${fv?`a figurinha favorita de ${ap}!! ${esc(fv.raridade)} ~ comentem :D`:"escolhe uma figurinha favorita pra ser a foto do dia!"}</p>
        <div class="fo2-nav" aria-hidden="true"><span>« anterior</span><span>${a.tenho} fotos</span><span>próxima »</span></div></article>
       ${mfBox("section","fo2-box","fo2-sh","vídeo favorito")}
       <section class="fo2-box"${S("figurinhas")}><h2 class="fo2-sh">álbum de figurinhas (${a.tenho})</h2>${f.length?`<div class="fo2-th">${f.map(c=>quadro(c,"q")).join("")}</div>${mais(12,"ver todas")}`:semFig("nenhuma foto ainda")}</section>
       ${vit?`<div${S("trocas")}>${vit?`<section class="fo2-box">${vit}</section>`:""}</div>`:""}${posts?`<div${S("posts")}>${posts?`<section class="fo2-box">${posts}</section>`:""}</div>`:""}${fotosP?`<div${S("fotos")}>${fotosP?`<section class="fo2-box">${fotosP}</section>`:""}</div>`:""}
       <section class="fo2-livro"${S("recados")}><h2 class="pf-h">livro de visitas <span>(${nRec} assinatura${nRec===1?"":"s"})</span></h2>${rec}</section></div>
      <aside class="fo2-lado"><section class="fo2-sb fo2-eu">${fotoPerfil(p)}<p><b>${ap}</b><br>membro desde ${esc(desde)}</p>${pat}</section>
       <section class="fo2-sb">${calend("fo2-cal")}</section>
       <section class="fo2-sb"${S("colecoes")}><h2 class="fo2-sh">flogs favoritos (coleções)</h2>${cols}</section></aside></div></div>`};

  // ---------------- FLOGÃO (2006): o fotolog brasileiro, laranja, com visitas do dia e PLUS ----------------
  T.flogao=()=>{const f=lista(12);
    return `<div class="fg2-pg"><div class="fg2-top"><b class="fg2-logo" aria-hidden="true">flog<i>ão</i></b><span class="fg2-url" aria-hidden="true">flogao.com.br/${esc(nick.toLowerCase())}</span><span class="fg2-plus" aria-hidden="true">PLUS</span><nav aria-label="Partes do perfil">${ir("inicio","Início")}${ir("figurinhas","Meu álbum")}${ir("fav","Favoritos")}${ir("recados","Recados")}</nav></div>
     <div class="fg2-g"><div class="fg2-main"><div class="fg2-cab"${S("inicio")}>${gato(p.avatar_gato,p.apelido,"pf-mini")}<div><h1 class="pf-nome">${ap}</h1><span>Brasil · ${a.tenho} fotos · online agora</span></div></div>${inter}
       <article class="fg2-post"${S("fav")}><p class="fg2-data">${esc(hoje.toLocaleDateString("pt-BR"))} · foto do dia</p><div class="fg2-foto">${fav}</div>
        <h2 class="fg2-tit">${fv?favNome:"sem foto do dia"}</h2><p class="fg2-txt">${fv?`<b>${favNome}</b> ~ a foto do dia!!! deixem recado :D`:"escolhe uma figurinha favorita pra virar a foto do dia!"}</p>
        <p class="fg2-vis"><span>${V.hoje} visita${V.hoje===1?"":"s"} hoje</span><span>${nRec} recado${nRec===1?"":"s"}</span></p></article>
       ${mfBox("section","fg2-box","fg2-sh","vídeo favorito")}
       <section class="fg2-box"${S("figurinhas")}><h2 class="fg2-sh">álbum de figurinhas (${a.tenho})</h2>${f.length?`<div class="fg2-th">${f.map(c=>quadro(c,"q")).join("")}</div>${mais(12,"ver todas")}`:semFig("nenhuma foto ainda")}</section>
       ${vit?`<div${S("trocas")}>${vit?`<section class="fg2-box">${vit}</section>`:""}</div>`:""}${posts?`<div${S("posts")}>${posts?`<section class="fg2-box">${posts}</section>`:""}</div>`:""}${fotosP?`<div${S("fotos")}>${fotosP?`<section class="fg2-box">${fotosP}</section>`:""}</div>`:""}
       <section class="fg2-livro"${S("recados")}><h2 class="pf-h">livro de recados (${nRec})</h2>${rec}</section></div>
      <aside class="fg2-lado"><section class="fg2-sb fg2-eu">${fotoPerfil(p)}<p><b>${ap}</b> · no flogão desde ${esc(desde)}</p>${pat}</section>
       <section class="fg2-sb"${S("colecoes")}><h2 class="fg2-sh">flogs amigos (coleções)</h2>${cols}</section></aside></div></div>`};

  // ---------------- BLOG (2009, modelo "Minima"): barra do Blogger, título, posts por data e a coluna da direita ----------------
  T.blog=()=>{const f=lista(6);
    const post=(dt,tit,corpo,rod)=>`<article class="bg2-post"><h3 class="bg2-dt">${dt}</h3><h2 class="bg2-tit">${tit}</h2><div class="bg2-cp">${corpo}</div><p class="bg2-rod" aria-hidden="true">${rod}</p></article>`;
    const dia=d=>esc(d.toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long",year:"numeric"}));
    return `<div class="bg2-pg"><div class="bg2-nb"><b aria-hidden="true">B</b><span class="bg2-in" aria-hidden="true">Pesquisar blog</span><nav aria-label="Partes do blog">${ir("inicio","Quem sou eu")}${ir("fav","Favoritos")}${ir("figurinhas","Coleção")}${ir("recados","Comentários")}</nav><span class="bg2-r" aria-hidden="true">Criar um blog · Fazer login</span></div>
     <div class="bg2-out"><header class="bg2-cab"><h1 class="pf-nome">O blog d${/a$/i.test(p.apelido)?"a":"o"} ${ap}</h1><p>figurinhas, memes e outras coisas da internet · desde ${esc(desde)}</p></header>
      <div class="bg2-g"><div class="bg2-main"><div${S("fav")}>
        ${post(dia(hoje),"Minha figurinha favorita",`${fav}<p>${fv?`Essa é a <b>${favNome}</b>, da coleção ${esc(colN(fv.colecao_id))}. ${esc(fv.raridade)}!`:"Ainda não escolhi a minha favorita. Em breve!"}</p>`,`Postado por ${ap} · Marcadores: favorita, figurinhas`)}
        ${mf?post(dia(hoje),"Meu meme favorito",`<div class="pf-mfb">${mf}</div>`,`Postado por ${ap} · Marcadores: memes`):""}</div>
        <div${S("figurinhas")}>${post(dia(new Date(Date.now()-864e5)),`Minha coleção (${a.tenho} figurinhas)`,f.length?`<div class="bg2-fts">${f.map(c=>`<figure>${quadro(c,"q")}<figcaption>${esc(c.nome)}</figcaption></figure>`).join("")}</div>${mais(6,"Ver todas as figurinhas")}`:semFig(),`Postado por ${ap} · ${nRec} comentário${nRec===1?"":"s"} · Marcadores: álbum, coleção`)}</div>
        ${vit?`<div${S("trocas")}>${vit?post(dia(hoje),"Post fixo: troco figurinhas!",vit,`Postado por ${ap} · Marcadores: trocas`):""}</div>`:""}${posts?`<div${S("posts")}>${posts?post(dia(hoje),"Compartilhados",posts,`Postado por ${ap}`):""}</div>`:""}${fotosP?`<div${S("fotos")}>${fotosP?post(dia(hoje),"Compartilhados",fotosP,`Postado por ${ap}`):""}</div>`:""}
        <section class="bg2-com"${S("recados")}><h2 class="pf-h">${nRec} comentário${nRec===1?"":"s"}:</h2>${rec}</section></div>
       <aside class="bg2-lado"><section class="bg2-quem"${S("inicio")}><h2 class="bg2-sh">Quem sou eu</h2><div class="bg2-eu">${fotoPerfil(p)}<p><b class="bg2-lk">${ap}</b><br>Colecionador de memes nas horas vagas.</p></div>${pat}${inter}</section>
        <section${S("colecoes")}><h2 class="bg2-sh">Seguidores (${a.colecoes.length})</h2><div class="bg2-seg">${a.colecoes.map(k=>`<span style="--cc:${esc(PAL(k))}" title="${esc(k.nome)}" aria-hidden="true">${esc(colIc(k.id))}</span>`).join("")}</div></section>
        <section><h2 class="bg2-sh">Marcadores</h2><ul class="bg2-mk">${a.colecoes.map(k=>`<li><span class="bg2-lk">${esc(k.nome)}</span> (${k.tenho})</li>`).join("")}</ul></section>
        <section aria-hidden="true"><h2 class="bg2-sh">Arquivo do blog</h2><p class="bg2-arq">▼ ${hoje.getFullYear()} (${a.tenho+3})<br>&nbsp;&nbsp;▼ ${esc(hoje.toLocaleDateString("pt-BR",{month:"long"}))} (${Math.min(9,a.tenho)})<br>► ${hoje.getFullYear()-1} (12)</p></section></aside></div></div></div>`};

  // ---------------- TUMBLR (2011): painel azul-marinho, posts com avatar quadrado ao lado, notas e reblog ----------------
  T.tumblr=()=>{const f=lista(9),av=gato(p.avatar_gato,p.apelido,"tb2-av");
    const card=(corpo,tags,notas)=>`<article class="tb2-p">${av}<div class="tb2-c"><p class="tb2-u">${ap}</p>${corpo}${tags?`<p class="tb2-tg" aria-hidden="true">${tags}</p>`:""}<div class="tb2-f" aria-hidden="true"><span>${notas}</span><span class="tb2-ic"><i class="r"></i><i class="h"></i></span></div></div></article>`;
    return `<div class="tb2-pg"><div class="tb2-top"><b class="tb2-logo" aria-hidden="true">tumblr.</b><span class="tb2-in" aria-hidden="true">Pesquisar posts</span><nav aria-label="Partes do perfil">${ir("inicio","Painel","on")}${ir("fav","Radar")}${ir("figurinhas","Arquivo")}${ir("recados","Mensagens")}</nav></div>
     <div class="tb2-g"><div class="tb2-main">
       <div${S("fav")}>${card(`<h2 class="pf-h">Radar</h2>${fav}`,"#favorita","♥")}${mf?card(`<h2 class="pf-h">Meme favorito</h2><div class="pf-mfb">${mf}</div>`,"#meme","♥"):""}</div>
       <div${S("figurinhas")}>${card(f.length?`<div class="tb2-ps">${f.map(c=>quadro(c,"q")).join("")}</div>${mais(9,"Ver todas")}<p class="tb2-tx">minha coleção até agora: ${a.tenho} de ${a.total} figurinhas</p>`:semFig("photoset vazio"),"#figurinhas #naosalvo #internet brasileira",`${fmt(a.tenho*17+nRec)} notas`)}</div>
       ${vit?`<div${S("trocas")}>${vit?card(vit,"#troco #figurinhas #repetidas","reblog se tiver repetida"):""}</div>`:""}${posts?`<div${S("posts")}>${posts?card(posts,"#compartilhado","notas"):""}</div>`:""}${fotosP?`<div${S("fotos")}>${fotosP?card(fotosP,"#compartilhado","notas"):""}</div>`:""}
       <div${S("recados")}>${card(`<h2 class="pf-h">Perguntas (${nRec})</h2>${rec}`,"","respondendo tudo")}</div></div>
      <aside class="tb2-lado"><section class="tb2-blog"${S("inicio")}><div class="tb2-capa" aria-hidden="true"></div>${fotoPerfil(p)}<h1 class="pf-nome">${ap}</h1><p>reblogando a internet brasileira desde ${esc(desde)}</p>${pat}${inter}</section>
       <section class="tb2-sb"${S("colecoes")}><h2 class="tb2-sh">Seguindo (coleções)</h2><ul class="tb2-seg">${a.colecoes.map(k=>`<li><span style="--cc:${esc(PAL(k))}" aria-hidden="true">${esc(colIc(k.id))}</span>${esc(k.nome)}<small>${k.tenho}/${k.total}</small></li>`).join("")}</ul></section></aside></div></div>`};

  // ---------------- PINTEREST (2012): logo no meio, cabeçalho do perfil, pastas com capa e pins em colunas ----------------
  T.pinterest=()=>{const f=lista(15);
    return `<div class="pi2-pg"><div class="pi2-top" aria-hidden="true"><span class="pi2-in">Buscar</span><b class="pi2-logo">Pinterest</b><span class="pi2-mn">Adicionar + · Sobre · ${ap}</span></div>
     <header class="pi2-cab"${S("inicio")}>${fotoPerfil(p)}<div><h1 class="pf-nome">${ap}</h1><p class="pi2-bio">Colecionando a internet brasileira desde ${esc(desde)}.</p><p class="pi2-loc" aria-hidden="true">Brasil</p>${pat}${inter}</div></header>
     <nav class="pi2-bar" aria-label="Partes do perfil">${ir("colecoes",`<b>${a.colecoes.length}</b> Pastas`)}${ir("figurinhas",`<b>${a.tenho}</b> Pins`)}${ir("fav","<b>♥</b> Favoritos")}<span class="pi2-sep"></span>${ir("recados",`<b>${nRec}</b> Comentários`)}</nav>
     <div class="pi2-favs"${S("fav")}><div class="pi2-box"><h2 class="pf-h">Pin favorito</h2>${fav}</div>${mfBox("div","pi2-box","pf-h","Meme favorito")}</div>
     <div class="pi2-pastas"${S("colecoes")}>${a.colecoes.map(k=>{const cs=(MOSTRAR_TODAS?ordem:dest).filter(c=>c.colecao_id===k.id).slice(0,5);return `<div class="pi2-pa"><h2>${esc(k.nome)}</h2><div class="pi2-capa">${cs.length?`<div class="g">${quadro(cs[0],"q")}</div><div class="m">${cs.slice(1,5).map(c=>quadro(c,"q")).join("")}</div>`:`<div class="g vz" style="--cc:${esc(PAL(k))}" aria-hidden="true">${esc(colIc(k.id))}</div>`}</div><p>${k.tenho} pins</p></div>`}).join("")}</div>
     <div class="pi2-g"><div class="pi2-main"${S("figurinhas")}><h2 class="pi2-h">Pins (${a.tenho})</h2>${f.length?`<div class="pi2-pins">${f.map((c,i)=>`<div class="pi2-pin">${quadro(c,"q h"+(i%3))}<p>${esc(c.nome)}</p><small>${esc(colN(c.colecao_id))} · ${esc(c.raridade)}</small></div>`).join("")}</div>${mais(15,"Ver todos os pins")}`:semFig("Ainda sem pins.")}</div>
      <aside class="pi2-lado">${vit?`<div${S("trocas")}>${vit?`<div class="pi2-box">${vit}</div>`:""}</div>`:""}${posts?`<div${S("posts")}>${posts?`<div class="pi2-box">${posts}</div>`:""}</div>`:""}${fotosP?`<div${S("fotos")}>${fotosP?`<div class="pi2-box">${fotosP}</div>`:""}</div>`:""}<div class="pi2-box"${S("recados")}><h2 class="pf-h">Comentários (${nRec})</h2>${rec}</div></aside></div></div>`};

  // ---------------- INSTAGRAM (2012, no iPhone): barra azul, números em caixinhas, grade 3x3 e barra de abas ----------------
  T.instagram=()=>{const f=lista(12);
    return `<div class="ig2-pg"><div class="ig2-fone"><div class="ig2-sb" aria-hidden="true"><span>Operadora</span><b>9:41</b><span>100%</span></div><div class="ig2-bar"><b>${ap}</b></div>
     <div class="ig2-cab"${S("inicio")}>${fotoPerfil(p)}<div class="ig2-r"><div class="ig2-num">${ir("fotos",`<b>${pubsDe("figurinha").length}</b>fotos`)}${ir("figurinhas",`<b>${a.tenho}</b>figurinhas`)}${ir("colecoes",`<b>${a.colecoes_completas}/${a.colecoes.length}</b>coleções`)}<span><b>${esc(short(I.marcas.seguir||0))}</b>seguidores</span></div>${inter}</div></div>
     <div class="ig2-bio"><h1 class="pf-nome">${ap}</h1><p>Colecionando a internet brasileira desde ${esc(desde)}. <span class="ig2-tag">#naosalvo</span></p>${detalheHTML(p,a,nRec)}${pat}</div>
     <div class="ig2-favs"${S("fav")}><div class="ig2-box"><h2 class="pf-h">Carta favorita</h2>${fav}</div>${mfBox("div","ig2-box","pf-h","Meme favorito")}</div>
     <nav class="ig2-abas" aria-label="Partes do perfil">${ir("fotos",'<i class="g" aria-hidden="true"></i><span class="sr-only">Fotos</span>',"on")}${ir("figurinhas",'<i class="l" aria-hidden="true"></i><span class="sr-only">Figurinhas</span>')}${ir("colecoes",'<i class="m" aria-hidden="true"></i><span class="sr-only">Coleções</span>')}${ir("recados",'<i class="t" aria-hidden="true"></i><span class="sr-only">Comentários</span>')}${pubsDe("meme").length?ir("posts",'<i class="v" aria-hidden="true"></i><span class="sr-only">Vídeos</span>'):""}${vit?ir("trocas",'<i class="r" aria-hidden="true"></i><span class="sr-only">Destaque: troco</span>'):""}</nav>
     ${pubsDe("figurinha").length||eu?`<div${S("fotos")}><h2 class="ig2-h">Fotos</h2>${grade("ig2-gr","Compartilhe uma figurinha no <a href=\"album.html\">álbum</a> e ela aparece aqui como uma foto no seu feed.")}</div>`:""}
     ${posts?`<div${S("posts")}>${posts}</div>`:""}
     <div${S("figurinhas")}><h2 class="ig2-h">Figurinhas (${a.tenho})</h2>${f.length?`<div class="ig2-gr">${f.map(c=>quadro(c,"q")).join("")}</div>${mais(12,"Carregar mais")}`:semFig()}</div>
     <div class="ig2-tab" aria-hidden="true"><i class="h"></i><i class="e"></i><b></b><i class="c"></i><i class="p on"></i></div></div>
     <aside class="ig2-lado">${vit?`<div class="ig2-box"${S("trocas")}>${vit}</div>`:""}<div class="ig2-box"${S("colecoes")}><h2 class="pf-h">Coleções</h2>${cols}</div><div class="ig2-box"${S("recados")}><h2 class="pf-h">Comentários (${nRec})</h2>${rec}</div></aside></div>`};

  // ---------------- VINE (2014): barra verde, avatar redondo, loops e a grade de vídeos de 6 segundos ----------------
  T.vine=()=>{const f=lista(9);
    return `<div class="vn2-pg"><div class="vn2-top"><b class="vn2-logo" aria-hidden="true">vine</b><nav aria-label="Partes do perfil">${ir("posts","Posts")}${ir("figurinhas","Figurinhas")}${ir("fav","Favoritos")}${ir("recados","Comentários")}</nav><span class="vn2-in" aria-hidden="true">Buscar</span></div>
     <header class="vn2-cab"${S("inicio")}>${fotoPerfil(p)}<div class="vn2-tx"><h1 class="pf-nome">${ap}</h1><p class="vn2-bio">Colecionando a internet brasileira desde ${esc(desde)}.</p><p class="vn2-loc" aria-hidden="true">Brasil</p>${detalheHTML(p,a,nRec)}${pat}</div>
      <div class="vn2-num"><span><b>${esc(short(a.tenho*1370+nRec*91))}</b>loops</span><span><b>${a.tenho}</b>figurinhas</span><span><b>${a.colecoes_completas}/${a.colecoes.length}</b>coleções</span></div>${inter}</header>
     <div class="vn2-favs"${S("fav")}><div class="vn2-box"><h2 class="pf-h">Carta favorita</h2>${fav}</div>${mfBox("div","vn2-box","pf-h","Meme favorito")}</div>
     ${destaquesHTML()}
     <nav class="vn2-abas" aria-label="Abas do perfil">${ir("posts","Posts","on")}${ir("fav","Curtidas")}</nav>
     <div class="vn2-g"><div class="vn2-main"><div${S("figurinhas")}><h2 class="vn2-h">Figurinhas (${a.tenho})</h2>${f.length?`<div class="vn2-gr">${f.map(c=>`<div class="vn2-v">${quadro(c,"q")}<span class="vn2-lp" aria-hidden="true"><i></i>${esc(short(200+hs(c.id)%9000))}</span><span class="vn2-pr" aria-hidden="true"><i></i></span></div>`).join("")}</div>${mais(9,"Ver todos")}`:semFig()}</div>${vit?`<div${S("trocas")}>${vit}</div>`:""}${posts?`<div${S("posts")}>${posts}</div>`:""}${fotosP?`<div${S("fotos")}>${fotosP}</div>`:""}</div>
      <aside class="vn2-lado"><div class="vn2-box"${S("recados")}><h2 class="pf-h">${esc(L.recados)} (${nRec})</h2>${rec}</div></aside></div></div>`};

  // ---------------- ASK.FM (2012): fundo personalizado, caixa "pergunte-me algo" e as respostas com curtidas ----------------
  const PERG2=["Qual a figurinha mais rara que você tem?","Mostra uma figurinha que você ama!","Qual foi a última que saiu no pacote?","Troca essa comigo?","De qual coleção é essa?","Qual figurinha você nunca trocaria?","Quem é essa na figurinha?","Qual a sua coleção preferida?"];
  T.ask=()=>{const f=lista(6);
    return `<div class="ak2-pg"><div class="ak2-top"><b class="ak2-logo" aria-hidden="true">ask.fm</b><span class="ak2-in" aria-hidden="true">Buscar pessoas</span><nav aria-label="Partes do perfil">${ir("inicio","Início")}${ir("figurinhas","Respostas")}${ir("recados","Perguntas")}${ir("colecoes","Interesses")}</nav></div>
     <div class="ak2-g"><aside class="ak2-lado"><section class="ak2-eu"${S("inicio")}>${fotoPerfil(p)}<h1 class="pf-nome">${ap}</h1><p class="ak2-ar">@${esc(nick.toLowerCase())}</p><p class="ak2-bio">Colecionando figurinhas da internet brasileira desde ${esc(desde)}.</p>${pat}
        <div class="ak2-num">${ir("figurinhas",`<b>${ordem.length}</b>Respostas`)}<span><b>${fmt(I.marcas.curtir||0)}</b>Curtidas</span>${ir("recados",`<b>${nRec}</b>Perguntas`)}</div>${inter}</section>
       <div${S("fav")}><section class="ak2-sb"><h2 class="pf-h">Carta favorita</h2>${fav}</section>${mfBox("section","ak2-sb","pf-h","Meme favorito")}</div><section class="ak2-sb"${S("colecoes")}><h2 class="pf-h">Interesses (coleções)</h2>${cols}</section></aside>
      <div class="ak2-main"><div${S("figurinhas")}>
       ${f.length?`<h2 class="ak2-h2">Respostas</h2>${f.map((c,i)=>`<article class="ak2-r"><p class="ak2-q">${esc(PERG2[(hs(p.apelido)+i)%PERG2.length])}</p><div class="ak2-a">${quadro(c,"q")}<p><b>${esc(c.nome)}</b>, da coleção ${esc(colN(c.colecao_id))}. ${esc(c.raridade)}!</p></div><p class="ak2-ft" aria-hidden="true"><span>respondida por ${ap}</span><span class="ak2-cor">♥ ${3+hs(c.id)%40}</span></p></article>`).join("")}${mais(6,"Ver mais respostas")}`:semFig("Nenhuma resposta ainda.")}</div>
       ${vit?`<div${S("trocas")}>${vit?`<section class="ak2-box">${vit}</section>`:""}</div>`:""}${posts?`<div${S("posts")}>${posts?`<section class="ak2-box">${posts}</section>`:""}</div>`:""}${fotosP?`<div${S("fotos")}>${fotosP?`<section class="ak2-box">${fotosP}</section>`:""}</div>`:""}
       <div${S("recados")}><section class="ak2-ask"><h2 class="ak2-h">Pergunte-me algo</h2>${recForm||`<p class="ak2-dono">Aqui quem visita deixa uma pergunta pra você.</p>`}</section>
       ${recLista.includes("pf-rc")?`<section class="ak2-box"><h2 class="pf-h">Perguntas (${nRec})</h2>${recLista}</section>`:""}</div></div></div></div>`};

  return T;
}

// ===== Menus dos perfis no celular: todos os itens numa linha só; se não couberem, em 2 (ou 3) linhas equilibradas =====
// Colunas iguais em todas as linhas (grade), espalhadas na largura toda: tudo alinhado, sem linha com 1 item sobrando.
// Os enfeites que não são clicáveis (Navegar, Ajuda, Sair...) saem no celular pelo CSS.
(function(){
  if(typeof window==="undefined"||!window.matchMedia)return;
  const SEL="#pf :is(.tw3-menu,.mn-menu,.my2-nav,.tw2-topo nav,.ok2-top nav,.fb2-top nav,.fo2-top nav,.fg2-top nav,.tb2-top nav,.ak2-top nav,.vn2-top nav,.bg2-nb nav,.bp-salas,.tw2-abas,.kz-abas,.iq-abas,.vn2-abas,.ok2-abas)";
  const CEL=matchMedia("(max-width:640px)");
  function alinhar(){
    document.querySelectorAll(SEL).forEach(nav=>{
      nav.classList.remove("pf-mlin");nav.style.removeProperty("--pf-mcols");
      if(!CEL.matches)return;
      const itens=[...nav.children].filter(e=>getComputedStyle(e).display!=="none");const n=itens.length;if(n<2)return;
      nav.classList.add("pf-mlin");nav.classList.remove("pf-mjunto");
      const cabe=c=>{nav.style.setProperty("--pf-mcols",c);return nav.scrollWidth<=nav.clientWidth+1};
      // menos linhas possível; a última linha nunca fica com 1 item só (aperta o espaçamento antes de aceitar isso)
      const boa=c=>c>=n||n%c!==1;
      // para cada número de linhas: primeiro no espaçamento normal, depois mais junto (uma linha junta vale mais que duas)
      for(let r=1;r<=4;r++){const c=Math.ceil(n/r);if((r>1&&Math.ceil(n/c)<r)||!boa(c))continue;
        nav.classList.remove("pf-mjunto");if(cabe(c))return;nav.classList.add("pf-mjunto");if(cabe(c))return}
      for(let r=1;r<=4;r++)if(cabe(Math.ceil(n/r)))return;
    });
  }
  let t=0;const agenda=()=>{cancelAnimationFrame(t);t=requestAnimationFrame(alinhar)};
  const ligar=()=>{const pf=document.getElementById("pf");if(!pf)return;new MutationObserver(agenda).observe(pf,{childList:true,subtree:true});agenda()};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",ligar);else ligar();
  addEventListener("resize",agenda);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(agenda);
  window.alinharMenusPerfil=alinhar;
})();
