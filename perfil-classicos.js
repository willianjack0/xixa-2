// ===== Perfil: as 15 redes clássicas, cada uma com a cara inteira da época =====
// Cada rede mostra as figurinhas no "jeito" dela: amigos no Orkut, arquivos no ICQ e no Kazaa, faixas no Winamp,
// tweets no Twitter, perguntas respondidas no Ask.fm, vídeos em loop no Vine... Logos não são copiados: o nome é
// escrito em letra comum e os ícones são desenhados em CSS. Os enfeites (barras, menus, relógio) são aria-hidden.
// Peças que funcionam (recados, vitrine de trocas, publicações, carta favorita, lápis do dono) vêm prontas do perfil.html.
function perfilClassicos(x){
  const {p,L,ap,desde,nRec,a,figs,cols,rec,pat,fav,mf,posts,vit,caixa,grade,ordem}=x;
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
      <aside class="hp-frame" aria-hidden="true"><b class="hp-fl">~ MENU ~</b><span>» Página inicial</span><span>» Sobre mim</span><span>» Minhas fotos <em>NOVO!</em></span><span>» Livro de visitas</span><span>» Links legais</span><span>» Trocas</span>
        <span class="hp-mail"><i></i>Me mande um e-mail!</span><span class="hp-88">FEITO NO<br>BLOCO DE NOTAS</span><span class="hp-88 b">800 x 600<br>MELHOR VISTO</span></aside>
      <div class="hp-main">
        <div class="hp-mq" aria-hidden="true"><span>*** Seja bem-vindo à minha home page!!! Assine o livro de visitas e volte sempre!!! *** Troco figurinhas!!! ***</span></div>
        <h1 class="pf-nome hp-h1"><span>Bem-vindo à home page de ${ap}!!!</span></h1>
        <p class="hp-cont">Você é o visitante nº <span class="hp-odo" aria-label="${7000+a.tenho*13+nRec}">${String(7000+a.tenho*13+nRec).padStart(7,"0").split("").map(d=>`<b>${d}</b>`).join("")}</span></p>
        <div class="hp-obra" aria-hidden="true"><b>EM CONSTRUÇÃO</b><span>desculpe a bagunça!</span></div>
        <table class="hp-tab"><caption><span class="hp-h2">Sobre mim</span></caption><tr><td class="hp-foto">${fotoPerfil(p)}<p class="hp-leg">Este sou eu!!! :)</p></td>
          <td class="hp-sobre"><p><b>Apelido:</b> ${ap}</p><p><b>Figurinhas:</b> ${a.tenho} de ${a.total}</p><p><b>Coleções completas:</b> ${a.colecoes_completas}</p><p><b>No Não Salvo desde:</b> ${esc(desde)}</p>${pat}</td></tr></table>
        <hr class="hp-hr">
        <section class="hp-sec"><h2 class="pf-h hp-h2">Livro de visitas (${nRec})</h2>${rec}</section>
        ${posts?`<hr class="hp-hr"><section class="hp-sec">${posts}</section>`:""}${vit?`<hr class="hp-hr"><section class="hp-sec">${vit}</section>`:""}
        <hr class="hp-hr">
        <section class="hp-sec"><h2 class="pf-h hp-h2">Minha galeria de fotos (${a.tenho})</h2>${lista(1).length?`<div class="hp-gal">${lista(12).map(c=>`<figure class="hp-fig">${quadro(c,"q")}<figcaption>${esc(c.nome)}</figcaption></figure>`).join("")}</div>${mais(12,"Ver todas as fotos!!!")}`:semFig()}</section>
        <div class="hp-duas"><section class="hp-sec"><h2 class="pf-h hp-h2">Minha figurinha favorita</h2>${fav}</section>${mfBox("section","hp-sec","pf-h hp-h2","Meu meme favorito!!!")}
          <section class="hp-sec"><h2 class="pf-h hp-h2">Meus links legais (coleções)</h2>${cols}</section></div>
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
        <section class="iq-win"><div class="iq-tit" aria-hidden="true"><span>Informações do usuário - ${ap}</span><i><b>×</b></i></div>
          <div class="iq-abas" aria-hidden="true"><span class="on">Principal</span><span>Mais</span><span>Sobre</span><span>Interesses</span></div>
          <div class="iq-info"><dl class="iq-campos"><div><dt>Apelido</dt><dd>${ap}</dd></div><div><dt>UIN</dt><dd>${uin}</dd></div><div><dt>Figurinhas</dt><dd>${a.tenho} de ${a.total}</dd></div><div><dt>Coleções completas</dt><dd>${a.colecoes_completas}</dd></div><div><dt>Membro desde</dt><dd>${esc(desde)}</dd></div><div class="iq-pat"><dt>Patente</dt><dd>${pat}</dd></div></dl>
            <div class="iq-fav"><h2 class="pf-h">Foto</h2>${fav}</div>${mfBox("div","iq-fav","pf-h","Vídeo favorito")}</div></section>
        <section class="iq-win iq-msg"><div class="iq-tit" aria-hidden="true"><span>Mensagem para ${ap}</span><i><b>×</b></i></div><div class="iq-corpo"><h2 class="pf-h">${esc(L.recados)} (${nRec})</h2>${rec}</div></section>
        ${vit?`<section class="iq-win"><div class="iq-tit" aria-hidden="true"><span>Transferência de arquivos - troca</span><i><b>×</b></i></div><div class="iq-corpo">${vit}</div></section>`:""}
        ${posts?`<section class="iq-win"><div class="iq-tit" aria-hidden="true"><span>Arquivos enviados</span><i><b>×</b></i></div><div class="iq-corpo">${posts}</div></section>`:""}
        <section class="iq-win"><div class="iq-tit" aria-hidden="true"><span>Arquivos recebidos</span><i><b>×</b></i></div><div class="iq-corpo"><h2 class="pf-h">Arquivos recebidos: figurinhas (${a.tenho})</h2>
          ${lista(1).length?`<ul class="iq-arqs">${lista(10).map(c=>`<li>${mini(c)}<span class="iq-nm"><b>${esc(c.nome)}.jpg</b><small>${esc(colN(c.colecao_id))} · ${esc(c.raridade)}</small></span><span class="iq-bar" aria-hidden="true"><i></i></span><em>${kb(c)} KB</em></li>`).join("")}</ul>${mais(10,"Mostrar todos os arquivos")}`:semFig("Nenhum arquivo recebido ainda.")}</div></section>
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
  const mnJan=(t,corpo,cls)=>`<section class="mn-win ${cls||""}"><div class="mn-tit" aria-hidden="true"><span>${t}</span><i><b></b><b></b><b></b></i></div>${corpo}</section>`;
  T.msn=()=>`<div class="mn-desk">
    ${mnJan("Não Salvo Messenger",`<div class="mn-menu" aria-hidden="true"><span>Arquivo</span><span>Contatos</span><span>Ações</span><span>Ferramentas</span><span>Ajuda</span></div>
      <div class="mn-eu"><div class="mn-dp">${fotoPerfil(p)}</div><div><h1 class="pf-nome">~*~ ${ap} ~*~</h1><span class="mn-st">(Online)</span><p class="mn-pm">${fv?`♫ ouvindo: ${favNome}`:"(sem mensagem pessoal)"}</p></div></div>
      <div class="mn-busca" aria-hidden="true">Localizar um contato ou número...</div>
      <h2 class="mn-gr">Coleções (${a.colecoes_completas}/${a.colecoes.length})</h2>
      <ul class="mn-cts">${a.colecoes.map(k=>`<li class="${stCol(k)}"><i aria-hidden="true"></i><span><b>${esc(k.nome)}</b><small>${k.completa?"completa!":k.tenho?`${k.tenho}/${k.total} figurinhas`:"(Offline)"}</small></span></li>`).join("")}</ul>
      <div class="mn-pat">${pat}</div>
      <div class="mn-ad" aria-hidden="true"><b>Dica:</b> mande um “chamar a atenção” e a janela de ${ap} vai tremer. (Aqui não, que isso é um museu.)</div>`,"mn-lista")}
    <div class="mn-dir">
      ${mnJan(`${ap} - Conversa`,`<div class="mn-tool" aria-hidden="true">${["Convidar","Enviar arquivos","Vídeo","Voz","Atividades","Jogos"].map((t,i)=>`<span><i class="mn-ti mn-t${i}"></i>${t}</span>`).join("")}</div>
        <div class="mn-corpo"><div class="mn-papo"><p class="mn-para" aria-hidden="true">Para: <b>${ap}</b> &lt;${ap.toLowerCase()}@naosalvo&gt;</p><h2 class="pf-h">${esc(L.recados)} (${nRec})</h2>${rec}<div class="mn-emo" aria-hidden="true"><span>☺</span><span>;)</span><span>(Y)</span><span>♫</span><span>(K)</span><b>Chamar a atenção</b></div></div>
        <div class="mn-dps" aria-hidden="true"><div class="mn-dp">${gato(p.avatar_gato,p.apelido)}</div><div class="mn-dp mn-dp2"><span>você</span></div></div></div>`,"mn-conv")}
      ${vit?mnJan("Compartilhando para troca",`<div class="mn-pasta">${vit}</div>`):""}
      ${posts?mnJan("Compartilhados",`<div class="mn-pasta">${posts}</div>`):""}
      ${mnJan(`Pasta compartilhada com ${ap}`,`<div class="mn-pasta"><h2 class="pf-h">Figurinhas (${a.tenho})</h2>${figs}</div>`)}
      ${mnJan("Carta favorita",`<div class="mn-pasta mn-favw">${fav}</div>`)}${mf?mnJan("Meme favorito",`<div class="mn-pasta mn-favw pf-mfb">${mf}</div>`):""}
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
     <nav class="abas" aria-label="Seções do perfil"><a href="#fb-mural" aria-current="location" data-ir="fb-mural">Mural</a><a href="#fb-info" data-ir="fb-info">Informações</a><a href="#fb-fotos" data-ir="fb-fotos">Fotos</a></nav>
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
   <div class="bp-ban" aria-hidden="true"><b>ATENÇÃO:</b> não passe seus dados pessoais na sala. Nem a senha do Kazaa.</div>
   <div class="pf-g bp-g"><div class="pf-c"><div class="bp-sala"><div class="bp-eu">${fotoPerfil(p)}<div><h1 class="pf-nome">${ap}</h1><p class="bp-ent">no Não Salvo desde ${esc(desde)}</p>${pat}</div></div>
       <div class="bp-conv"><h2 class="sr-only">${esc(L.recados)} (${nRec})</h2><p class="bp-sis"><span class="bp-h" aria-hidden="true">${hora(0)}</span> <b>${ap}</b> entra na sala...</p>
        ${lista(6).map((c,i)=>`<div class="bp-ln"><span class="bp-h" aria-hidden="true">${hora(i+1)}</span> <b class="bp-nick">${ap}</b> mostra a foto para <b>Todos</b>: <i>${esc(c.nome)}</i>${mini(c)}</div>`).join("")}${lista(1).length?mais(6,"Mostrar todas as fotos"):ordem.length?figsGuardadas():""}
        ${rec}</div></div>
     ${caixa("bp-sala",vit)}${caixa("bp-sala",posts)}</div>
    <div class="pf-c"><div class="bp-lado"><h2 class="pf-h">Na sala (${a.colecoes.length+1})</h2><ul class="bp-quem"><li class="eu">${ap}</li>${a.colecoes.map(k=>`<li class="${k.tenho?"":"aus"}">${esc(k.nome.replace(/\s+/g,""))}<small>${k.tenho}/${k.total}</small></li>`).join("")}</ul></div>
     <div class="bp-lado"><h2 class="pf-h">Foto do perfil de ${ap}</h2>${fav}</div>${mfBox("div","bp-lado","pf-h",`Meme favorito de ${ap}`)}
</div></div>`;

  // ---------------- WINAMP (2002): visor com espectro, equalizador = coleções, playlist = figurinhas ----------------
  const totDur=()=>{let s=0;ordem.forEach(c=>{const z=95+hs(c.id)%190;s+=z});const h=Math.floor(s/3600),m=Math.floor(s%3600/60),ss=s%60;return `${h?h+":":""}${String(m).padStart(h?2:1,"0")}:${String(ss).padStart(2,"0")}`};
  T.winamp=()=>`<div class="pf-g wa-g"><div class="pf-c">
     <section class="wa-win wa-main"><div class="wa-t" aria-hidden="true"><span>WINAMP</span></div>
       <div class="wa-lcd"><div class="wa-vis">${fotoPerfil(p)}</div>
        <div class="wa-esq" aria-hidden="true"><span class="wa-play">▶</span><span class="wa-tempo">0:42</span><div class="wa-spec">${Array.from({length:14},(_,i)=>`<i style="--h:${20+((hs(p.apelido)>>i)%70)}%;--d:${(i%5)*.13}s"></i>`).join("")}</div></div>
        <div class="wa-inf"><div class="wa-mq"><h1 class="pf-nome"><span>1. ${ap} - ${fv?favNome:"Coleção completa"} (${a.tenho}/${a.total}) ***</span></h1></div>
         <div class="wa-kb" aria-hidden="true"><b>128</b> kbps <b>44</b> kHz <span>mono</span> <span class="on">estéreo</span></div></div></div>
       <div class="wa-seek" aria-hidden="true"><i></i></div>
       <div class="wa-bt" aria-hidden="true"><b>⏮</b><b>▶</b><b>❚❚</b><b>■</b><b>⏭</b><b>⏏</b><span class="wa-sw">SHUFFLE</span><span class="wa-sw on">REPEAT</span></div>
       <div class="wa-pat">${pat}<small>no Não Salvo desde ${esc(desde)}</small></div></section>
     <section class="wa-win wa-eq"><div class="wa-t" aria-hidden="true"><span>WINAMP EQUALIZER</span></div><h2 class="pf-h">Coleções</h2>
       <div class="wa-sl">${a.colecoes.map(k=>`<div class="wa-s"><span class="wa-tr" aria-hidden="true"><i style="height:${Math.max(6,pctCol(k))}%"></i></span><span class="wa-si" aria-hidden="true">${esc(colIc(k.id))}</span><span class="sr-only">${esc(k.nome)}: ${k.tenho} de ${k.total}</span></div>`).join("")}</div>${cols}</section>
     <section class="wa-win wa-fav"><div class="wa-t" aria-hidden="true"><span>CAPA DO ÁLBUM</span></div><h2 class="pf-h">Faixa favorita</h2>${fav}</section>${mf?`<section class="wa-win wa-fav pf-mfb"><div class="wa-t" aria-hidden="true"><span>VÍDEO</span></div><h2 class="pf-h">Clipe favorito</h2>${mf}</section>`:""}</div>
    <div class="pf-c"><section class="wa-win wa-pl"><div class="wa-t" aria-hidden="true"><span>WINAMP PLAYLIST EDITOR</span></div><h2 class="pf-h">Playlist: figurinhas (${a.tenho})</h2>
       ${lista(1).length?`<ol class="wa-lista">${lista(16).map((c,i)=>`<li class="${i===0?"on":""}">${mini(c)}<span class="n">${i+1}.</span><span class="t">${esc(c.nome)} - ${esc(colN(c.colecao_id))}</span><span class="d">${dur(c)}</span></li>`).join("")}</ol>${mais(16,"Mostrar a playlist inteira")}`:semFig("Playlist vazia.")}
       <div class="wa-plrod" aria-hidden="true"><b>ADD</b><b>REM</b><b>SEL</b><b>MISC</b><span>${ordem.length?`0:42/${totDur()}`:"0:00/0:00"}</span><b>LIST</b></div></section>
     ${vit?`<section class="wa-win wa-pl2"><div class="wa-t" aria-hidden="true"><span>REPETIDAS.M3U</span></div>${vit}</section>`:""}${posts?`<section class="wa-win wa-pl2"><div class="wa-t" aria-hidden="true"><span>FAIXAS ADICIONADAS</span></div>${posts}</section>`:""}</div>
    <div class="pf-c"><section class="wa-win wa-br"><div class="wa-t" aria-hidden="true"><span>WINAMP MINIBROWSER</span></div><h2 class="pf-h">${esc(L.recados)} (${nRec})</h2>${rec}</section></div></div>`;

  // ---------------- KAZAA (2003): biblioteca em tabela, pastas por coleção, tráfego, teatro ----------------
  T.kazaa=()=>`<div class="kz-win"><div class="kz-tit" aria-hidden="true"><span>Kazaa Media Desktop · ${ap}</span><i><b>_</b><b>□</b><b>×</b></i></div>
    <div class="kz-menu" aria-hidden="true"><span>Arquivo</span><span>Exibir</span><span>Ferramentas</span><span>Ajuda</span></div>
    <nav class="kz-abas" aria-hidden="true"><span>Página inicial</span><span>Pesquisar</span><span class="on">Minha Kazaa</span><span>Tráfego</span><span>Teatro</span></nav>
    <div class="kz-ban" aria-hidden="true"><b>GANHE PACOTES DE FIGURINHAS!</b><span>Clique aqui!!! (não clique)</span></div>
    <div class="kz-corpo"><aside class="kz-arv"><div class="kz-eu">${fotoPerfil(p)}<h1 class="pf-nome">${ap}</h1><div class="pf-cap">Usuário desde ${esc(desde)}</div><div class="kz-nv">Nível de participação: <b>${a.colecoes_completas>2?"Supernó":a.tenho>50?"Alto":"Médio"}</b></div>${pat}</div>
       <h2 class="pf-h">Minha biblioteca</h2><ul class="kz-tree"><li class="on"><span class="kz-pa" aria-hidden="true"></span>Figurinhas (${a.tenho})<ul>${a.colecoes.map(k=>`<li><span class="kz-pa" aria-hidden="true"></span>${esc(k.nome)} (${k.tenho})</li>`).join("")}</ul></li>${vitL().length?`<li><span class="kz-pa" aria-hidden="true"></span>Repetidas para troca (${vitL().reduce((n,c)=>n+c.sobra,0)})</li>`:""}</ul></aside>
     <div class="kz-main"><h2 class="pf-h">Figurinhas (${a.tenho})</h2>${ordem.length?`<div class="kz-tw"><table class="kz-tab"><thead><tr><th scope="col">Título</th><th scope="col">Coleção</th><th scope="col">Raridade</th><th scope="col" class="kz-op">Tamanho</th><th scope="col" class="kz-op">Status</th></tr></thead>
        <tbody>${lista(14).map((c,i)=>`<tr class="${i%2?"":"z"}"><td><span class="kz-ti">${mini(c)}<span>${esc(c.nome)}.jpg</span></span></td><td>${esc(colN(c.colecao_id))}</td><td><span class="kz-es" aria-label="${esc(c.raridade)}" title="${esc(c.raridade)}">${estrelas(c.raridade)}</span></td><td class="kz-op">${kb(c)} KB</td><td class="kz-op">Compartilhado</td></tr>`).join("")}</tbody></table></div>${mais(14,"Mostrar todos os arquivos")}`:semFig("Biblioteca vazia.")}
       ${caixa("kz-box",vit)}${caixa("kz-box",posts)}</div>
     <aside class="kz-lado"><div class="kz-box"><h2 class="pf-h">Teatro: arquivo em destaque</h2>${fav}</div>${mfBox("div","kz-box","pf-h","Vídeo favorito")}<div class="kz-box"><h2 class="pf-h">${esc(L.recados)} (${nRec})</h2>${rec}</div></aside></div>
    <div class="kz-st" aria-hidden="true"><span>Conectado</span><span>${fmt(3120000+hs(p.apelido)%90000)} usuários online</span><span>compartilhando ${vitL().reduce((n,c)=>n+c.sobra,0)} arquivo(s)</span><span>${a.tenho} na biblioteca</span></div></div>`;


  // =====================================================================================================
  // Versões refeitas, fiéis à página de perfil de cada rede (lote 1: Twitter, Orkut, Facebook, MySpace)
  // =====================================================================================================
  const corte=rec.indexOf("</form>"),recForm=corte>=0?rec.slice(0,corte+7):"",recLista=corte>=0?rec.slice(corte+7):rec;
  const PAL=k=>(colecao(k.id)||{}).c||"#888";

  // ---------------- TWITTER (2009): céu azul, logo em letras redondas, coluna de atualizações e a barra azul ao lado ----------------
  T.twitter=()=>{const f=lista(12),top=f[0],resto=f.slice(1);
    const tw=c=>`<li class="tw2-tw"><span class="tw2-tx"><b class="tw2-u">${ap}</b> consegui a figurinha <b>${esc(c.nome)}</b> (${esc(c.raridade)}) no álbum! <span class="tw2-h">#naosalvo</span></span>${quadro(c,"q tw2-pic")}<span class="tw2-meta" aria-hidden="true">via álbum do Não Salvo</span></li>`;
    return `<div class="tw2-pg"><div class="tw2-topo" aria-hidden="true"><b class="tw2-logo">twitter</b><nav><span>Início</span><span>Perfil</span><span>Encontrar pessoas</span><span>Configurações</span><span>Ajuda</span><span>Sair</span></nav></div>
    <div class="tw2-cx"><div class="tw2-main">
      <div class="tw2-cab">${fotoPerfil(p)}<div class="tw2-nm"><h1 class="pf-nome">${ap}</h1>${eu?"":`<span class="tw2-seg" aria-hidden="true">Seguir</span>`}</div></div>
      ${!top&&ordem.length?`<div class="tw2-atual">${figsGuardadas()}</div>`:top?`<div class="tw2-atual"><p>consegui a figurinha <b>${esc(top.nome)}</b> (${esc(top.raridade)}) no álbum! <span class="tw2-h">#naosalvo</span></p><span class="tw2-meta" aria-hidden="true">via álbum do Não Salvo</span></div>`:`<div class="tw2-atual vazio"><p>${eu?"Você ainda não tem figurinhas. Abra um pacote no <a href=\"album.html\">álbum</a>!":`${ap} ainda não atualizou.`}</p></div>`}
      ${recForm?`<div class="tw2-q">${recForm}</div>`:""}
      <div class="tw2-abas" aria-hidden="true"><span class="on">Atualizações</span><span>Favoritos</span></div>
      ${resto.length?`<h2 class="sr-only">Figurinhas de ${ap} (${a.tenho})</h2><ol class="tw2-tl">${resto.map(tw).join("")}</ol>`:""}${f.length?mais(12,"mais"):""}
      ${posts?`<div class="tw2-sec">${posts}</div>`:""}${vit?`<div class="tw2-sec tw2-vit">${vit}</div>`:""}
      <div class="tw2-sec"><h2 class="pf-h">Menções a @${ap} (${nRec})</h2>${recLista}</div>
     </div>
     <aside class="tw2-side"><dl class="tw2-bio"><div><dt>Nome</dt><dd>${ap}</dd></div><div><dt>Local</dt><dd>Brasil</dd></div><div><dt>Bio</dt><dd>Colecionando figurinhas da internet brasileira desde ${esc(desde)}.</dd></div></dl>
      <div class="tw2-nums"><span><b>${a.colecoes_completas}</b>coleções</span><span><b>${a.tenho}</b>figurinhas</span><span><b>${fmt(P.xp)}</b>XP</span></div>
      <div class="tw2-pat">${pat}</div>
      <h2 class="tw2-sh">Favorito</h2><div class="tw2-fav">${fav}</div>${mf?`<h2 class="tw2-sh">Meme favorito</h2><div class="tw2-fav pf-mfb">${mf}</div>`:""}
      <h2 class="tw2-sh">Seguindo</h2><div class="tw2-segs">${a.colecoes.map(k=>`<span class="tw2-sg" style="--cc:${esc(PAL(k))}" title="${esc(k.nome)}: ${k.tenho}/${k.total}"><i aria-hidden="true">${esc(colIc(k.id))}</i><span class="sr-only">${esc(k.nome)} ${k.tenho}/${k.total}</span></span>`).join("")}</div>
      <div class="tw2-tt" aria-hidden="true"><h2 class="tw2-sh">Trending Topics</h2><span>#naosalvo</span><span>#TrocoFigurinha</span><span>${esc(colN(ordem[0]?ordem[0].colecao_id:"orkut"))}</span><span>#${esc(nick||"colecionador")}</span></div>
      <p class="tw2-rss" aria-hidden="true">Feed RSS das atualizações de ${ap}</p></aside></div></div>`};

  // ---------------- ORKUT (2007): barra branca, coluna da foto, "social", amigos e comunidades em 3x3 ----------------
  T.orkut=()=>{const f=lista(9),cnt=(i,t,n2)=>`<span><i class="ok2-i ${i}" aria-hidden="true"></i>${t} <b>${n2}</b></span>`;
    const icon3=(cls,n2)=>Array.from({length:3},(_,i)=>`<i class="${cls}${i<n2?"":" off"}"></i>`).join("");
    const nv=Math.min(3,1+Math.floor(a.tenho/15));
    return `<div class="ok2-pg"><div class="ok2-top"><b class="ok2-logo" aria-hidden="true">orkut</b><nav aria-hidden="true"><span>Início</span><span>Perfil</span><span>Página de recados</span><span>Amigos</span><span>Comunidades</span></nav><span class="ok2-conta" aria-hidden="true">${ap.toLowerCase()}@naosalvo · Minha conta · Sair</span></div>
     <div class="ok2-busca" aria-hidden="true"><span class="ok2-in">pesquisa do orkut</span><span class="ok2-bt">pesquisar</span></div>
     <div class="ok2-g"><aside class="ok2-esq"><div class="ok2-foto">${fotoPerfil(p)}</div><p class="ok2-nm">${ap}</p><p class="ok2-sub">Brasil</p>
        <ul class="ok2-menu" aria-hidden="true"><li><i class="ok2-i i-perf"></i>perfil</li><li><i class="ok2-i i-rec"></i>recados (${nRec})</li><li><i class="ok2-i i-fot"></i>fotos (${a.tenho})</li><li><i class="ok2-i i-vid"></i>vídeos (0)</li><li><i class="ok2-i i-dep"></i>depoimentos (0)</li><li><i class="ok2-i i-com"></i>comunidades (${a.colecoes.length})</li></ul></aside>
      <div class="ok2-meio"><section class="ok2-box ok2-perfil"><h1 class="ok2-h1">${ap}</h1><p class="ok2-sorte"><b>Sorte de hoje:</b> ${esc(sorte(p.apelido))}</p>
         <div class="ok2-cnt" aria-hidden="true">${cnt("i-rec","recados",nRec)}${cnt("i-fot","fotos",a.tenho)}${cnt("i-vid","vídeos",0)}${cnt("i-fa","fãs",a.colecoes_completas*7+nRec)}</div>
         <div class="ok2-karma" aria-hidden="true"><span>confiável ${icon3("ok2-sm",nv)}</span><span>legal ${icon3("ok2-cb",nv)}</span><span>sexy ${icon3("ok2-co",1)}</span></div>
         <div class="ok2-abas" aria-hidden="true"><span class="on">social</span><span>profissional</span><span>pessoal</span></div>
         <table class="ok2-tab"><tr><th scope="row">relacionamento:</th><td>colecionando figurinhas</td></tr><tr><th scope="row">patente:</th><td>${pat}</td></tr><tr><th scope="row">figurinhas:</th><td>${a.tenho} de ${a.total}</td></tr><tr><th scope="row">coleções completas:</th><td>${a.colecoes_completas}</td></tr><tr><th scope="row">no orkut desde:</th><td>${esc(desde)}</td></tr><tr><th scope="row">quem sou eu:</th><td>colecionador da internet brasileira. troco figurinha, só chamar no scrap :)</td></tr></table></section>
        <section class="ok2-box"><h2 class="ok2-h">recados (${nRec})</h2>${rec}</section>
        ${posts?`<section class="ok2-box">${posts}</section>`:""}${vit?`<section class="ok2-box ok2-vit">${vit}</section>`:""}</div>
      <aside class="ok2-dir"><section class="ok2-box"><h2 class="ok2-h">amigos <span>(${a.tenho})</span></h2>${f.length?`<div class="ok2-3">${f.map(c=>`<div class="ok2-am">${quadro(c,"q")}<span>${esc(c.nome)}</span></div>`).join("")}</div>${mais(9,"ver todos")}`:semFig("nenhum amigo ainda")}</section>
        <section class="ok2-box"><h2 class="ok2-h">comunidades <span>(${a.colecoes.length})</span></h2><div class="ok2-3">${a.colecoes.slice(0,9).map(k=>`<div class="ok2-cm"><span class="ok2-ci" style="--cc:${esc(PAL(k))}" aria-hidden="true">${esc(colIc(k.id))}</span><span>${esc(k.nome)} (${k.tenho})</span></div>`).join("")}</div></section>
        <section class="ok2-box ok2-fav"><h2 class="ok2-h">fã da carta</h2>${fav}</section>${mfBox("section","ok2-box ok2-fav","ok2-h","meme favorito")}</aside></div></div>`};

  // ---------------- FACEBOOK (2008): barra azul, foto grande, abas, publicador, mural e anúncios ----------------
  T.facebook=()=>{const f=lista(12),am=a.colecoes.slice(0,6);
    return `<div class="fb2-pg"><div class="pf-top fb2-top"><b class="fb2-logo" aria-hidden="true">facebook</b><nav aria-hidden="true"><span>Início</span><span>Perfil</span><span>Amigos</span><span>Caixa de entrada</span></nav><span class="fb2-conta" aria-hidden="true">${ap} · Configurações · Sair</span></div>
     <div class="fb2-g"><aside class="fb2-esq"><div class="fb2-foto">${fotoPerfil(p)}</div>
        <ul class="fb2-lk" aria-hidden="true"><li>Ver fotos de ${ap} (${a.tenho})</li><li>Enviar mensagem</li><li>Cutucar ${ap}</li></ul>
        <section class="fb2-box" id="fb-info"><h2 class="fb2-h">Informações</h2><dl class="fb2-inf"><div><dt>Patente:</dt><dd>${P.patente?esc(P.patente.nome):"-"}</dd></div><div><dt>Membro desde:</dt><dd>${esc(desde)}</dd></div><div><dt>Figurinhas:</dt><dd>${a.tenho} de ${a.total}</dd></div><div><dt>Coleções:</dt><dd>${a.colecoes_completas} completa${a.colecoes_completas===1?"":"s"}</dd></div></dl>${pat}</section>
        <section class="fb2-box"><h2 class="fb2-h">Amigos <small>${a.colecoes.length} amigos</small></h2><div class="fb2-am">${am.map(k=>`<div><span class="fb2-ai" style="--cc:${esc(PAL(k))}" aria-hidden="true">${esc(colIc(k.id))}</span><span>${esc(k.nome)}</span></div>`).join("")}</div></section></aside>
      <div class="fb2-meio"><h1 class="pf-nome fb2-nome">${ap}</h1><p class="fb2-st"><b>${ap}</b> está completando o álbum. <span>${a.tenho} de ${a.total} figurinhas</span></p>
        <nav class="abas" aria-label="Seções do perfil"><a href="#fb-mural" aria-current="location" data-ir="fb-mural">Mural</a><a href="#fb-info" data-ir="fb-info">Informações</a><a href="#fb-fotos" data-ir="fb-fotos">Fotos</a></nav>
        <section class="fb2-mural" id="fb-mural"><h2 class="sr-only">Mural (${nRec})</h2>${recForm?`<div class="fb2-pub"><b class="fb2-pubt" aria-hidden="true">Escreva algo…</b>${recForm}</div>`:""}
          ${recLista}${posts?`<div class="fb2-sto">${posts}</div>`:""}${vit?`<div class="fb2-sto">${vit}</div>`:""}</section>
        <section class="fb2-box fb2-fotos" id="fb-fotos"><h2 class="fb2-h">Fotos de ${ap} <small>${a.tenho} fotos</small></h2>${f.length?`<div class="fb2-alb">${f.map(c=>`<figure>${quadro(c,"q")}<figcaption>${esc(c.nome)}</figcaption></figure>`).join("")}</div>${mais(12,"Ver todas as fotos")}`:semFig("Nenhuma foto ainda.")}</section></div>
      <aside class="fb2-dir"><section class="fb2-box"><h2 class="fb2-h">Curtiu</h2>${fav}</section>${mfBox("section","fb2-box","fb2-h","Meme favorito")}
        <div class="fb2-ad" aria-hidden="true"><h2 class="fb2-h">Patrocinado</h2><div class="fb2-adi"><i></i><b>Complete seu álbum!</b><p>Pacotes novos todo dia no Não Salvo.</p><span>Curtir</span></div></div></aside></div></div>`};

  // ---------------- MYSPACE (2007): barra azul, nome e foto, caixa de contato, interesses, blurbs, Top 8 e comentários ----------------
  T.myspace=()=>{const t8=MOSTRAR_TODAS?ordem.slice(0,8):dest;
    const tabela=(tit,linhas)=>`<table class="my2-tb"><caption>${tit}</caption>${linhas.map(([k,v])=>`<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join("")}</table>`;
    return `<div class="my2-pg"><div class="my2-top" aria-hidden="true"><b class="my2-logo">myspace<i>.com</i></b><span class="my2-slog">um lugar para colecionadores</span><span class="my2-in">Pesquisar</span><span class="my2-ajuda">Ajuda · Sair</span></div>
     <nav class="my2-nav" aria-hidden="true"><span>Início</span><span>Navegar</span><span>Procurar</span><span>Convidar</span><span>Mensagens</span><span>Blog</span><span>Favoritos</span><span>Fórum</span><span>Grupos</span><span>Música</span><span>Vídeos</span></nav>
     <div class="my2-player" aria-hidden="true"><b class="my2-pl">▶</b><span><b>${ap}</b> — ${fv?favNome:"sem música no perfil"}</span><span class="my2-bar"><i></i></span><span>0:42 / 3:15</span></div>
     <div class="my2-g"><div class="my2-esq">
       <section class="my2-eu"><h1 class="pf-nome">${ap}</h1><div class="my2-ft">${fotoPerfil(p)}<div><p>"colecionando a internet"</p><p>Brasil</p><p class="my2-on"><i aria-hidden="true"></i>Online agora!</p></div></div><p class="my2-ver">Ver minhas: <span>Fotos</span> | <span>Vídeos</span></p></section>
       <section class="my2-box my2-cont" aria-hidden="true"><h2>Contato com ${ap}</h2><div>${["Enviar mensagem","Encaminhar a um amigo","Adicionar aos amigos","Adicionar aos favoritos","Mensagem instantânea","Bloquear usuário","Adicionar ao grupo","Classificar usuário"].map(t=>`<span>${t}</span>`).join("")}</div></section>
       <section class="my2-url"><b>URL do MySpace:</b><span>myspace.com/${esc(nick.toLowerCase())}</span></section>
       ${tabela(`Interesses de ${ap}`,[["Geral","figurinhas, memes, internet brasileira"],["Coleções",a.colecoes.slice(0,6).map(k=>esc(k.nome)).join(", ")],["Figurinhas",`${a.tenho} de ${a.total}`],["Patente",pat]])}
       ${tabela(`Detalhes de ${ap}`,[["Status","colecionando"],["Aqui para","Trocar figurinhas"],["Cidade natal","Brasil"],["No MySpace desde",esc(desde)]])}
       <section class="my2-box my2-fav"><h2>Figurinha favorita</h2>${fav}</section>${mfBox("section","my2-box my2-fav","","Meme favorito")}</div>
      <div class="my2-dir">
       <section class="my2-ext"><b>${ap}</b> está no seu Espaço Estendido</section>
       <section class="my2-bl"><h2 class="my2-or">Blurbs de ${ap}</h2><h3>Sobre mim:</h3><p>Colecionando figurinhas da internet brasileira. ${a.colecoes_completas} coleç${a.colecoes_completas===1?"ão completa":"ões completas"} e contando. Se quiser trocar, deixa um comentário!</p><h3>Quem eu gostaria de conhecer:</h3><p>Quem tem a figurinha que falta no meu álbum.</p></section>
       <section class="my2-am"><h2 class="my2-or">Rede de amigos de ${ap}</h2><p class="my2-n"><b>${ap}</b> tem <b class="my2-red">${a.tenho}</b> figurinhas.</p>
         ${t8.length?`<div class="my2-8">${t8.map(c=>`<div class="my2-a"><span>${esc(c.nome)}</span>${quadro(c,"q")}</div>`).join("")}</div>`:semFig("Ainda sem figurinhas no Top 8.")}${MOSTRAR_TODAS&&ordem.length>8?`<div class="my2-8">${ordem.slice(8).map(c=>`<div class="my2-a"><span>${esc(c.nome)}</span>${quadro(c,"q")}</div>`).join("")}</div>`:""}${t8.length?mais(8,"Ver todos os amigos"):""}</section>
       ${vit?`<section class="my2-am my2-vit">${vit}</section>`:""}${posts?`<section class="my2-am">${posts}</section>`:""}
       <section class="my2-cm"><h2 class="my2-or">Comentários dos amigos de ${ap}</h2><p class="my2-n">Mostrando ${nRec} de ${nRec} comentários</p>${rec}</section></div></div></div>`};


  // ===================== lote 2: Fotolog, Flogão, Blog, Tumblr, Pinterest, Instagram, Vine, Ask.fm =====================
  const mesAno=hoje.toLocaleDateString("pt-BR",{month:"long",year:"numeric"});
  const calend=(cls)=>{const y=hoje.getFullYear(),m=hoje.getMonth(),d1=new Date(y,m,1).getDay(),nd=new Date(y,m+1,0).getDate(),h=hs(p.apelido);
    let c="";for(let i=0;i<d1;i++)c+="<i></i>";for(let d=1;d<=nd;d++)c+=`<i class="${d===hoje.getDate()?"hj":(d<hoje.getDate()&&(h>>(d%20))%3===0)?"ft":""}">${d}</i>`;
    return `<div class="${cls}" aria-hidden="true"><b>${esc(mesAno)}</b><div>${["D","S","T","Q","Q","S","S"].map(z=>`<span>${z}</span>`).join("")}${c}</div></div>`};

  // ---------------- FOTOLOG (2005): uma foto por dia, livro de visitas e a coluna do flog ----------------
  T.fotolog=()=>{const f=lista(12);
    return `<div class="fo2-pg"><div class="fo2-top" aria-hidden="true"><b class="fo2-logo">foto<i>log</i></b><nav><span>início</span><span>explorar</span><span>grupos</span><span>ajuda</span></nav><span class="fo2-gold">★ Gold Camera</span></div>
     <div class="fo2-g"><div class="fo2-main"><div class="fo2-cab"><h1 class="pf-nome">${ap}</h1><span>fotolog.net/${esc(nick.toLowerCase())}</span></div>
       <article class="fo2-post"><p class="fo2-data">${esc(hoje.toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long",year:"numeric"}))}</p>
        <div class="fo2-foto">${fav}</div>
        <h2 class="fo2-tit">${fv?favNome:"minha figurinha favorita"}</h2><p class="fo2-txt">${fv?`a figurinha favorita de ${ap}!! ${esc(fv.raridade)} ~ comentem :D`:"escolhe uma figurinha favorita pra ser a foto do dia!"}</p>
        <div class="fo2-nav" aria-hidden="true"><span>« anterior</span><span>${a.tenho} fotos</span><span>próxima »</span></div></article>
       <section class="fo2-livro"><h2 class="pf-h">livro de visitas <span>(${nRec} de 20 assinaturas hoje)</span></h2>${rec}</section>
       ${vit?`<section class="fo2-box">${vit}</section>`:""}${posts?`<section class="fo2-box">${posts}</section>`:""}</div>
      <aside class="fo2-lado"><section class="fo2-sb fo2-eu">${fotoPerfil(p)}<p><b>${ap}</b><br>membro desde ${esc(desde)}</p>${pat}</section>
       <section class="fo2-sb">${calend("fo2-cal")}</section>${mfBox("section","fo2-sb","fo2-sh","vídeo favorito")}
       <section class="fo2-sb"><h2 class="fo2-sh">fotos anteriores (${a.tenho})</h2>${f.length?`<div class="fo2-th">${f.map(c=>quadro(c,"q")).join("")}</div>${mais(12,"ver todas")}`:semFig("nenhuma foto ainda")}</section>
       <section class="fo2-sb"><h2 class="fo2-sh">flogs favoritos (coleções)</h2>${cols}</section></aside></div></div>`};

  // ---------------- FLOGÃO (2006): o fotolog brasileiro, laranja, com visitas do dia e PLUS ----------------
  T.flogao=()=>{const f=lista(12);
    return `<div class="fg2-pg"><div class="fg2-top" aria-hidden="true"><b class="fg2-logo">flog<i>ão</i></b><span class="fg2-url">flogao.com.br/${esc(nick.toLowerCase())}</span><span class="fg2-plus">PLUS</span><nav><span>Início</span><span>Meu flog</span><span>Favoritos</span><span>Sair</span></nav></div>
     <div class="fg2-g"><div class="fg2-main"><div class="fg2-cab">${gato(p.avatar_gato,p.apelido,"pf-mini")}<div><h1 class="pf-nome">${ap}</h1><span>Brasil · ${a.tenho} fotos · online agora</span></div><span class="fg2-fav" aria-hidden="true">+ favoritos</span></div>
       <article class="fg2-post"><p class="fg2-data">${esc(hoje.toLocaleDateString("pt-BR"))} · foto do dia</p><div class="fg2-foto">${fav}</div>
        <h2 class="fg2-tit">${fv?favNome:"sem foto do dia"}</h2><p class="fg2-txt">${fv?`<b>${favNome}</b> ~ a foto do dia!!! deixem recado :D`:"escolhe uma figurinha favorita pra virar a foto do dia!"}</p>
        <p class="fg2-vis" aria-hidden="true"><span>${x.visitas} visitas hoje</span><span>${nRec} recados</span></p></article>
       <section class="fg2-livro"><h2 class="pf-h">livro de recados (${nRec})</h2>${rec}</section>
       ${vit?`<section class="fg2-box">${vit}</section>`:""}${posts?`<section class="fg2-box">${posts}</section>`:""}</div>
      <aside class="fg2-lado"><section class="fg2-sb fg2-eu">${fotoPerfil(p)}<p><b>${ap}</b> · no flogão desde ${esc(desde)}</p>${pat}</section>${mfBox("section","fg2-sb","fg2-sh","vídeo favorito")}
       <section class="fg2-sb"><h2 class="fg2-sh">fotos antigas (${a.tenho})</h2>${f.length?`<div class="fg2-th">${f.map(c=>quadro(c,"q")).join("")}</div>${mais(12,"ver todas")}`:semFig("nenhuma foto ainda")}</section>
       <section class="fg2-sb"><h2 class="fg2-sh">flogs amigos (coleções)</h2>${cols}</section></aside></div></div>`};

  // ---------------- BLOG (2009, modelo "Minima"): barra do Blogger, título, posts por data e a coluna da direita ----------------
  T.blog=()=>{const f=lista(6);
    const post=(dt,tit,corpo,rod)=>`<article class="bg2-post"><h3 class="bg2-dt">${dt}</h3><h2 class="bg2-tit">${tit}</h2><div class="bg2-cp">${corpo}</div><p class="bg2-rod" aria-hidden="true">${rod}</p></article>`;
    const dia=d=>esc(d.toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long",year:"numeric"}));
    return `<div class="bg2-pg"><div class="bg2-nb" aria-hidden="true"><b>B</b><span class="bg2-in">Pesquisar blog</span><span>Sinalizar blog</span><span>Próximo blog »</span><span class="bg2-r">Criar um blog · Fazer login</span></div>
     <div class="bg2-out"><header class="bg2-cab"><h1 class="pf-nome">O blog d${/a$/i.test(p.apelido)?"a":"o"} ${ap}</h1><p>figurinhas, memes e outras coisas da internet · desde ${esc(desde)}</p></header>
      <div class="bg2-g"><div class="bg2-main">
        ${post(dia(hoje),"Minha figurinha favorita",`${fav}<p>${fv?`Essa é a <b>${favNome}</b>, da coleção ${esc(colN(fv.colecao_id))}. ${esc(fv.raridade)}!`:"Ainda não escolhi a minha favorita. Em breve!"}</p>`,`Postado por ${ap} · Marcadores: favorita, figurinhas`)}
        ${vit?post(dia(hoje),"Post fixo: troco figurinhas!",vit,`Postado por ${ap} · Marcadores: trocas`):""}
        ${posts?post(dia(hoje),"Compartilhados",posts,`Postado por ${ap}`):""}
        ${post(dia(new Date(Date.now()-864e5)),`Minha coleção (${a.tenho} figurinhas)`,f.length?`<div class="bg2-fts">${f.map(c=>`<figure>${quadro(c,"q")}<figcaption>${esc(c.nome)}</figcaption></figure>`).join("")}</div>${mais(6,"Ver todas as figurinhas")}`:semFig(),`Postado por ${ap} · ${nRec} comentário${nRec===1?"":"s"} · Marcadores: álbum, coleção`)}
        <section class="bg2-com"><h2 class="pf-h">${nRec} comentário${nRec===1?"":"s"}:</h2>${rec}</section></div>
       <aside class="bg2-lado"><section><h2 class="bg2-sh">Quem sou eu</h2><div class="bg2-eu">${fotoPerfil(p)}<p><b class="bg2-lk">${ap}</b><br>Colecionador de memes nas horas vagas.</p></div>${pat}</section>${mfBox("section","","bg2-sh","Meu meme favorito")}
        <section><h2 class="bg2-sh">Seguidores (${a.colecoes.length})</h2><div class="bg2-seg">${a.colecoes.map(k=>`<span style="--cc:${esc(PAL(k))}" title="${esc(k.nome)}" aria-hidden="true">${esc(colIc(k.id))}</span>`).join("")}</div></section>
        <section><h2 class="bg2-sh">Marcadores</h2><ul class="bg2-mk">${a.colecoes.map(k=>`<li><span class="bg2-lk">${esc(k.nome)}</span> (${k.tenho})</li>`).join("")}</ul></section>
        <section aria-hidden="true"><h2 class="bg2-sh">Arquivo do blog</h2><p class="bg2-arq">▼ ${hoje.getFullYear()} (${a.tenho+3})<br>&nbsp;&nbsp;▼ ${esc(hoje.toLocaleDateString("pt-BR",{month:"long"}))} (${Math.min(9,a.tenho)})<br>► ${hoje.getFullYear()-1} (12)</p></section></aside></div></div></div>`};

  // ---------------- TUMBLR (2011): painel azul-marinho, posts com avatar quadrado ao lado, notas e reblog ----------------
  T.tumblr=()=>{const f=lista(9),av=gato(p.avatar_gato,p.apelido,"tb2-av");
    const card=(corpo,tags,notas)=>`<article class="tb2-p">${av}<div class="tb2-c"><p class="tb2-u">${ap}</p>${corpo}${tags?`<p class="tb2-tg" aria-hidden="true">${tags}</p>`:""}<div class="tb2-f" aria-hidden="true"><span>${notas}</span><span class="tb2-ic"><i class="r"></i><i class="h"></i></span></div></div></article>`;
    return `<div class="tb2-pg"><div class="tb2-top" aria-hidden="true"><b class="tb2-logo">tumblr.</b><span class="tb2-in">Pesquisar posts</span><nav><span class="on">Painel</span><span>Mensagens</span><span>Preferências</span><span>Sair</span></nav></div>
     <div class="tb2-g"><div class="tb2-main">
       ${card(f.length?`<div class="tb2-ps">${f.map(c=>quadro(c,"q")).join("")}</div>${mais(9,"Ver todas")}<p class="tb2-tx">minha coleção até agora: ${a.tenho} de ${a.total} figurinhas</p>`:semFig("photoset vazio"),"#figurinhas #naosalvo #internet brasileira",`${fmt(a.tenho*17+nRec)} notas`)}
       ${vit?card(vit,"#troco #figurinhas #repetidas","reblog se tiver repetida"):""}${posts?card(posts,"#compartilhado","notas"):""}
       ${card(`<h2 class="pf-h">Perguntas (${nRec})</h2>${rec}`,"","respondendo tudo")}</div>
      <aside class="tb2-lado"><section class="tb2-blog"><div class="tb2-capa" aria-hidden="true"></div>${fotoPerfil(p)}<h1 class="pf-nome">${ap}</h1><p>reblogando a internet brasileira desde ${esc(desde)}</p>${pat}</section>
       <section class="tb2-sb"><h2 class="tb2-sh">Radar</h2>${fav}</section>${mfBox("section","tb2-sb","tb2-sh","Meme favorito")}
       <section class="tb2-sb"><h2 class="tb2-sh">Seguindo (coleções)</h2><ul class="tb2-seg">${a.colecoes.map(k=>`<li><span style="--cc:${esc(PAL(k))}" aria-hidden="true">${esc(colIc(k.id))}</span>${esc(k.nome)}<small>${k.tenho}/${k.total}</small></li>`).join("")}</ul></section></aside></div></div>`};

  // ---------------- PINTEREST (2012): logo no meio, cabeçalho do perfil, pastas com capa e pins em colunas ----------------
  T.pinterest=()=>{const f=lista(15);
    return `<div class="pi2-pg"><div class="pi2-top" aria-hidden="true"><span class="pi2-in">Buscar</span><b class="pi2-logo">Pinterest</b><span class="pi2-mn">Adicionar + · Sobre · ${ap}</span></div>
     <header class="pi2-cab">${fotoPerfil(p)}<div><h1 class="pf-nome">${ap}</h1><p class="pi2-bio">Colecionando a internet brasileira desde ${esc(desde)}.</p><p class="pi2-loc" aria-hidden="true">Brasil</p>${pat}</div></header>
     <div class="pi2-bar"><span><b>${a.colecoes.length}</b> Pastas</span><span><b>${a.tenho}</b> Pins</span><span><b>${fmt(P.xp)}</b> XP</span><span class="pi2-sep"></span><span><b>${nRec}</b> Comentários</span></div>
     <div class="pi2-pastas">${a.colecoes.map(k=>{const cs=(MOSTRAR_TODAS?ordem:dest).filter(c=>c.colecao_id===k.id).slice(0,5);return `<div class="pi2-pa"><h2>${esc(k.nome)}</h2><div class="pi2-capa">${cs.length?`<div class="g">${quadro(cs[0],"q")}</div><div class="m">${cs.slice(1,5).map(c=>quadro(c,"q")).join("")}</div>`:`<div class="g vz" style="--cc:${esc(PAL(k))}" aria-hidden="true">${esc(colIc(k.id))}</div>`}</div><p>${k.tenho} pins</p></div>`}).join("")}</div>
     <div class="pi2-g"><div class="pi2-main"><h2 class="pi2-h">Pins (${a.tenho})</h2>${f.length?`<div class="pi2-pins">${f.map((c,i)=>`<div class="pi2-pin">${quadro(c,"q h"+(i%3))}<p>${esc(c.nome)}</p><small>${esc(colN(c.colecao_id))} · ${esc(c.raridade)}</small></div>`).join("")}</div>${mais(15,"Ver todos os pins")}`:semFig("Ainda sem pins.")}${posts?`<div class="pi2-box">${posts}</div>`:""}</div>
      <aside class="pi2-lado">${vit?`<div class="pi2-box">${vit}</div>`:""}<div class="pi2-box"><h2 class="pf-h">Pin favorito</h2>${fav}</div>${mfBox("div","pi2-box","pf-h","Meme favorito")}<div class="pi2-box"><h2 class="pf-h">Comentários (${nRec})</h2>${rec}</div></aside></div></div>`};

  // ---------------- INSTAGRAM (2012, no iPhone): barra azul, números em caixinhas, grade 3x3 e barra de abas ----------------
  T.instagram=()=>{const f=lista(12);
    return `<div class="ig2-pg"><div class="ig2-fone"><div class="ig2-sb" aria-hidden="true"><span>Operadora</span><b>9:41</b><span>100%</span></div><div class="ig2-bar"><b>${ap}</b></div>
     <div class="ig2-cab">${fotoPerfil(p)}<div class="ig2-r"><div class="ig2-num"><span><b>${PUBS().length+a.tenho}</b>fotos</span><span><b>${a.colecoes_completas}/${a.colecoes.length}</b>coleções</span><span><b>${esc(short(P.xp))}</b>XP</span></div><span class="ig2-ed" aria-hidden="true">${eu?"Editar seu perfil":"Seguir"}</span></div></div>
     <div class="ig2-bio"><h1 class="pf-nome">${ap}</h1><p>Colecionando a internet brasileira desde ${esc(desde)}. <span class="ig2-tag">#naosalvo</span></p>${detalheHTML(p,a,nRec)}${pat}</div>
     <div class="ig2-abas" aria-hidden="true"><span class="on"><i class="g"></i></span><span><i class="l"></i></span><span><i class="m"></i></span><span><i class="t"></i></span></div>
     ${PUBS().length||eu?`<h2 class="ig2-h">Fotos</h2>${grade("ig2-gr","Compartilhe uma figurinha no <a href=\"album.html\">álbum</a> e ela aparece aqui como uma foto no seu feed.")}`:""}
     <h2 class="ig2-h">Figurinhas (${a.tenho})</h2>${f.length?`<div class="ig2-gr">${f.map(c=>quadro(c,"q")).join("")}</div>${mais(12,"Carregar mais")}`:semFig()}
     <div class="ig2-tab" aria-hidden="true"><i class="h"></i><i class="e"></i><b></b><i class="c"></i><i class="p on"></i></div></div>
     <aside class="ig2-lado">${vit?`<div class="ig2-box">${vit}</div>`:""}<div class="ig2-box"><h2 class="pf-h">Carta favorita</h2>${fav}</div>${mfBox("div","ig2-box","pf-h","Meme favorito")}<div class="ig2-box"><h2 class="pf-h">Comentários (${nRec})</h2>${rec}</div></aside></div>`};

  // ---------------- VINE (2014): barra verde, avatar redondo, loops e a grade de vídeos de 6 segundos ----------------
  T.vine=()=>{const f=lista(9);
    return `<div class="vn2-pg"><div class="vn2-top" aria-hidden="true"><b class="vn2-logo">vine</b><span>Em alta</span><span>Explorar</span><span>Canais</span><span class="vn2-in">Buscar</span></div>
     <header class="vn2-cab">${fotoPerfil(p)}<div class="vn2-tx"><h1 class="pf-nome">${ap}</h1><p class="vn2-bio">Colecionando a internet brasileira desde ${esc(desde)}.</p><p class="vn2-loc" aria-hidden="true">Brasil</p>${detalheHTML(p,a,nRec)}${pat}</div>
      <div class="vn2-num"><span><b>${esc(short(a.tenho*1370+nRec*91))}</b>loops</span><span><b>${a.tenho}</b>figurinhas</span><span><b>${a.colecoes_completas}/${a.colecoes.length}</b>coleções</span></div></header>
     ${destaquesHTML()}
     <div class="vn2-abas" aria-hidden="true"><span class="on">Posts</span><span>Curtidas</span></div>
     <div class="vn2-g"><div class="vn2-main"><h2 class="vn2-h">Figurinhas (${a.tenho})</h2>${f.length?`<div class="vn2-gr">${f.map(c=>`<div class="vn2-v">${quadro(c,"q")}<span class="vn2-lp" aria-hidden="true"><i></i>${esc(short(200+hs(c.id)%9000))}</span><span class="vn2-pr" aria-hidden="true"><i></i></span></div>`).join("")}</div>${mais(9,"Ver todos")}`:semFig()}${posts}${vit}</div>
      <aside class="vn2-lado"><div class="vn2-box"><h2 class="pf-h">Carta favorita</h2>${fav}</div>${mfBox("div","vn2-box","pf-h","Meme favorito")}<div class="vn2-box"><h2 class="pf-h">${esc(L.recados)} (${nRec})</h2>${rec}</div></aside></div></div>`};

  // ---------------- ASK.FM (2012): fundo personalizado, caixa "pergunte-me algo" e as respostas com curtidas ----------------
  const PERG2=["Qual a figurinha mais rara que você tem?","Mostra uma figurinha que você ama!","Qual foi a última que saiu no pacote?","Troca essa comigo?","De qual coleção é essa?","Qual figurinha você nunca trocaria?","Quem é essa na figurinha?","Qual a sua coleção preferida?"];
  T.ask=()=>{const f=lista(6);
    return `<div class="ak2-pg"><div class="ak2-top" aria-hidden="true"><b class="ak2-logo">ask.fm</b><span class="ak2-in">Buscar pessoas</span><nav><span>Início</span><span>Perguntas</span><span>Amigos</span><span>Sair</span></nav></div>
     <div class="ak2-g"><aside class="ak2-lado"><section class="ak2-eu">${fotoPerfil(p)}<h1 class="pf-nome">${ap}</h1><p class="ak2-ar">@${esc(nick.toLowerCase())}</p><p class="ak2-bio">Colecionando figurinhas da internet brasileira desde ${esc(desde)}.</p>${pat}
        <div class="ak2-num"><span><b>${ordem.length+nRec}</b>Respostas</span><span><b>${fmt(a.tenho*9+nRec*3)}</b>Curtidas</span><span><b>${a.tenho}</b>Figurinhas</span></div></section>
       <section class="ak2-sb"><h2 class="pf-h">Carta favorita</h2>${fav}</section>${mfBox("section","ak2-sb","pf-h","Meme favorito")}<section class="ak2-sb"><h2 class="pf-h">Interesses (coleções)</h2>${cols}</section></aside>
      <div class="ak2-main"><section class="ak2-ask"><h2 class="ak2-h">Pergunte-me algo</h2>${recForm||`<p class="ak2-dono">Aqui quem visita deixa uma pergunta pra você.</p>`}</section>
       ${recLista.includes("pf-rc")?`<section class="ak2-box"><h2 class="pf-h">Perguntas novas (${nRec})</h2>${recLista}</section>`:""}
       ${f.length?`<h2 class="ak2-h2">Respostas</h2>${f.map((c,i)=>`<article class="ak2-r"><p class="ak2-q">${esc(PERG2[(hs(p.apelido)+i)%PERG2.length])}</p><div class="ak2-a">${quadro(c,"q")}<p><b>${esc(c.nome)}</b>, da coleção ${esc(colN(c.colecao_id))}. ${esc(c.raridade)}!</p></div><p class="ak2-ft" aria-hidden="true"><span>respondida por ${ap}</span><span class="ak2-cor">♥ ${3+hs(c.id)%40}</span></p></article>`).join("")}${mais(6,"Ver mais respostas")}`:semFig("Nenhuma resposta ainda.")}
       ${posts?`<section class="ak2-box">${posts}</section>`:""}${vit?`<section class="ak2-box">${vit}</section>`:""}</div></div></div>`};

  return T;
}
