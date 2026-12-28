// Linha do tempo completa: modo "Imersivo" (chave no topo da página, a mesma da home).
// Ligado, cada ano vira a rede social da época: o ICQ manda mensagem, o Orkut deixa scrap, o MSN chama a atenção,
// o Facebook tem cutucada e FarmVille, o YouTube pede para ativar o sininho...
// Os comentários, nicks e números são "de cenário": frases genéricas escritas por nós, nunca de pessoas reais.
// Tudo o que é enfeite (botões falsos, comentários) vai com aria-hidden: o leitor de tela lê só o meme.
(function(){
  const hs=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
  // escolhe n itens do banco, sempre os mesmos para o mesmo meme
  const pega=(arr,m,j,n)=>{const out=[],h=hs(m.id)+j*7;for(let i=0;out.length<Math.min(n,arr.length);i++){const x=arr[(h+i)%arr.length];if(!out.includes(x))out.push(x)}return out};
  const um=(arr,m,j)=>arr[(hs(m.id)+j)%arr.length];
  const T=(txt,m,H)=>H.esc(txt.replace("{t}",m.t));
  const ab=(m,H)=>`<button class="lt-ab" data-id="${H.esc(m.id)}">${H.esc(m.t)}${m.lido?`<span class="lt-lido">: ${H.esc(m.lido)}</span>`:""}</button>`;
  const ds=(m,H)=>m.d?`<p class="ii-dsc">${H.esc(m.d)}</p>`:"";
  const num=(m,a,b)=>a+hs(m.id)%b;
  const vid=m=>m.tipo!=="foto";
  // quantos comentários o meme tem de verdade: um pedido só para a página inteira; os cartões já desenhados são preenchidos quando ele chega
  let NC=null,ncPed=null;
  const nc=(m,H)=>{ncPed=ncPed||fetch("/api/comentarios/totais",{headers:{accept:"application/json"}}).then(r=>r.ok?r.json():null).then(d=>{NC=d&&d.totais||{};document.querySelectorAll("[data-nc]").forEach(e=>{e.textContent=H.short(NC[e.dataset.nc]||0)})}).catch(()=>{});
    return`<b data-nc="${H.esc(m.id)}" style="font:inherit">${NC?H.short(NC[m.id]||0):""}</b>`};
  const art=(e,m,html,extra="")=>`<article class="lt-it ii ii-${e}${extra}">${html}</article>`;
  const mesmos=(c,n)=>c.todos.slice(0,n);
  // números reais: curtidas = votos "curti" do site; visualizações = visitas registradas (1 por pessoa e dia); visitantes = soma das visitas
  const REAL={},SITE={v:null};
  const LK=m=>{const r=REAL[m.id];return r?r.up:0};
  const VW=m=>{const r=REAL[m.id];return r?r.v:0};

  // ---------- comentários de cenário (nicks inventados) ----------
  const C={
    "95":[["Webmaster_Ze","Adorei sua página!!! Já coloquei no meu webring"],["Kaká","Muito legal!!! Visita a minha também"],["Surfista_SC","Melhor home page da internet, passei aqui"],["Ana_Paula","A música de fundo é muito linda"],["Marcos","Primeira vez aqui, assinando o livro de visitas"]],
    uol:["kkkkkkkk","alguém de Campinas??","que isso kkkk","quem tc de floripa?","to rindo d+","rsrsrsrs","alguém tem o link?","manda no meu e-mail!!","passou ontem no SBT","eu vi isso no Domingo Legal","kkkkkk muito bom","alguém afim de tc?","cadê o resto do vídeo?","isso é montagem né","demorou 20 min pra carregar kkk","hahahaha","meu irmão adora isso","to baixando no kazaa"],
    icq:[],
    ork:[["Carol","vc já viu esse? to rindo até agora kkkkkk"],["Dudu","manda pra todo mundo da comunidade kkkk"],["~Ju~","aiii q mto bom, add nos favoritos"],["Rafa","passando pra deixar um scrap, olha isso!!!"],["Tati","jah viu {t}? kkkkkk"],["Léo","isso aqui é muito bom kkkkk"]],
    flog:[["~*mAh*~","aiii q liindu, passa no meu flog!! bjuss"],["dudu_skt","kkkkkkk melhor coisa, add nos favoritos"],["ka_emo","1º a comentar!!! visita o meu tb"],["Jéh","morri kkkkk passa lá no meu"],["gabi_xD","flog lindo, add!! bjoks"]],
    msn:["olha isso KKKKKKKKKK :D","vc tem q ver isso :O","manda pra galera do colégio ;)","to chorando de rir :D","jah viu??? (H)"],
    msnEu:["ahuahuahuahuahua :D","KKKKKKKKKK mto bom (L)","nossa que isso kkkk :O","vou mandar pro meu primo :P","to passando mal kkkk :D"],
    flogao:[["~*Lari*~","q fofooo, passa no meu flogão tb"],["Vini_sk8","show d+, add aki nos favoritos"],["Bah_xD","1º!!! bjooks"],["Duda","kkkkkk mto bom"],["Mih","ontem fiquei sem recado, hj consegui!"],["Teteh","flog lindo, volta sempre"]],
    mysp:[["Dani","valeu pelo add!!! :D"],["Bruno","seu perfil tá mto massa (H)"],["Ka","comenta no meu q eu comento no seu ;)"],["Rê","amei a música do perfil (L)"],["Gui","kkkkkk morri com esse :P"],["Jessy","me coloca no seu top 8 :("]],
    blog:[["Anônimo","Muito bom! Achei seu blog pelo Google."],["Marcelo","Postei no meu blog também, com link pra cá."],["Carla","Primeira vez aqui, já virei seguidora!"],["Anônimo","Melhor blog de humor da internet kkkk"],["Thiago","Posta mais vezes, por favor!"]],
    tumb:["memes","brasil","lol","humor","reblog se você lembra","internet brasileira","não salvo","vídeos"],
    pin:["Memes BR","Reações","Pra mandar no grupo","Humor","Clássicos da internet","Figurinhas"],
    msnNick:["BLOG NOVO","to off","só alegria","vem pro msn","fds chegando"],
    fb:[["Ana Clara","kkkkkkkkk"],["Pedro Henrique","marquei vc aqui embaixo"],["Juliana Souza","não aguento kkkk"],["Lucas Oliveira","compartilhei"],["Fernanda Lima","eu vi ao vivo isso!"],["Rafael Costa","clássico"]],
    fbAt:["curtiu","comentou em","compartilhou"],
    ask:["vc conhece {t}??","qual seu meme favorito?","já mostrou {t} pra sua mãe?","o que vc acha de {t}?","conta um vídeo que vc assistiu mil vezes","se vc fosse um meme, qual seria?"],
    ig:[["ana.clara","kkkkkkkk"],["pedrinho_02","marca quem é assim kkkk"],["ju.souza","clássico demais"],["lucas.oli","melhor conta"],["fer_lima","eu vendo isso de novo"]],
    yt:[["Lucas Gamer","quem veio pelo grupo da família deixa o like"],["Ana Clara","2026 e ainda assistindo kkkkk"],["Pedro Henrique","quem tá vendo em 2026?"],["Julia S.","eu sei de cor e mesmo assim rio"],["Marcos Vinícius","o algoritmo me trouxe de volta"],["Bia","só eu que assisto isso todo dia?"]],
    tw19:["ninguém:\nabsolutamente ninguém:\neu às 3 da manhã vendo {t}:","o twitter não está pronto pra essa conversa: {t}","me desculpem mas {t} ainda me quebra","patrimônio da internet brasileira: {t}","eu explicando {t} pra quem não é daqui:","bom dia só pra quem lembra de {t}"],
    live:[["ju_silva","alguém mais assistindo de pijama?"],["marcos.r","BOA NOITE DE PIRACICABA"],["dona_cida","manda um salve pra minha mãe"],["pedro_ap","quem tá vendo de casa dá um oi"],["lu.ferraz","fica em casa gente"],["bia_22","o som cortou aqui"],["tio_beto","que saudade de um barzinho"],["carol.m","alguém sabe que horas acaba?"],["rafa.10","mais uma, mais uma!"],["ana_b","assistindo com a família toda"]],
    tt:["som original · Não Salvo","áudio viral · Não Salvo","remix · Não Salvo"],
    thr:["primeiro fio aqui: {t}","alguém mais veio do outro app? {t}","testando o Threads com {t}","fio de memes, começando por {t}"],
    bsky:["chegando no céu azul com {t}","o X saiu do ar e eu trouxe {t}","primeira postagem aqui: {t}","alguém mais fugiu pra cá? {t}"],
    koo:["Kooando: {t}","alguém mais entrou no Koo por causa do nome? {t}","meu primeiro Koo: {t}","Koo do dia: {t}"]
  };
  const cms=(e,m,j,n,H,cls="ii-cms")=>`<div class="${cls}" aria-hidden="true">${pega(C[e],m,j,n).map(([q,t])=>`<p><b>${H.esc(q)}</b> ${T(t,m,H)}</p>`).join("")}</div>`;
  // canal e duração do vídeo do YouTube (/api/yt-info): o ICQ e o Winamp mostram o tempo do vídeo
  const YT={};
  const dur=m=>{const x=m.yt&&YT[m.yt];return (x&&x.duracao)||m.dur||null};
  const mmss=s=>s>=3600?`${Math.floor(s/3600)}:${String(Math.floor(s%3600/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`:`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
  // quem mandou o meme (envio aprovado) aparece como dono do perfil na rede da época; sem envio (posto direto no acervo), é o Não Salvo. Quem publicou o original aparece nos créditos da página do meme
  const dono=(m,padrao)=>m&&m.env?escapeHtml(m.env):padrao;
  const arr=(m,padrao)=>m&&m.env?"@"+escapeHtml(m.env):padrao; // com arroba
  const av=m=>m&&m.env?`<i class="ii-av ii-gato" aria-hidden="true"${fotoUsu(m)}></i>`:'<i class="ii-av" aria-hidden="true"></i>';
  const hora=(m,j)=>`${String(8+(hs(m.id)+j)%15).padStart(2,"0")}:${String((hs(m.id)>>>3)%60).padStart(2,"0")}`;


  // emoticons do MSN: desenhos nossos (carinhas redondas), no lugar dos códigos :) :D ;) :P (H) :O :( (L)
  const ROSTO='<circle cx="10" cy="10" r="8.6" fill="#ffd23a" stroke="#b97a00" stroke-width="1.2"/>';
  const OLHOS='<ellipse cx="7.2" cy="8" rx="1.1" ry="1.5" fill="#3a2400"/><ellipse cx="12.8" cy="8" rx="1.1" ry="1.5" fill="#3a2400"/>';
  const EMO={
    ":)":ROSTO+OLHOS+'<path d="M6.2 11.6q3.8 3.6 7.6 0" fill="none" stroke="#3a2400" stroke-width="1.4" stroke-linecap="round"/>',
    ":D":ROSTO+'<path d="M5.8 8.4q1.4-2 2.8 0M11.4 8.4q1.4-2 2.8 0" fill="none" stroke="#3a2400" stroke-width="1.3" stroke-linecap="round"/><path d="M5.4 10.8h9.2q-.6 5-4.6 5t-4.6-5z" fill="#7a2400"/><path d="M6.4 11.2h7.2l-.4 1.3H6.8z" fill="#fff"/>',
    ";)":ROSTO+'<ellipse cx="7.2" cy="8" rx="1.1" ry="1.5" fill="#3a2400"/><path d="M11.4 8.3h3" stroke="#3a2400" stroke-width="1.4" stroke-linecap="round"/><path d="M6.4 11.8q3.6 3 7.2-.4" fill="none" stroke="#3a2400" stroke-width="1.4" stroke-linecap="round"/>',
    ":P":ROSTO+OLHOS+'<path d="M6.4 12h7.2" stroke="#3a2400" stroke-width="1.4" stroke-linecap="round"/><path d="M8.6 12h3.4v1.8a1.7 1.7 0 0 1-3.4 0z" fill="#ff5f87" stroke="#b8325a" stroke-width=".8"/>',
    "(H)":ROSTO+'<path d="M3.6 7h12.8v1.2l-1 .2-.6 2.2q-.4 1.2-1.8 1.2h-1q-1.4 0-1.8-1.6L9.8 9h.4l-.4 1.2Q9.4 11.8 8 11.8H7q-1.4 0-1.8-1.2l-.6-2.2-1-.2z" fill="#1a1a2e"/><path d="M7 13.6q3 1.8 6-.2" fill="none" stroke="#3a2400" stroke-width="1.4" stroke-linecap="round"/>',
    ":O":ROSTO+OLHOS+'<ellipse cx="10" cy="13.2" rx="2" ry="2.4" fill="#7a2400"/>',
    ":(":ROSTO+OLHOS+'<path d="M6.6 14.4q3.4-3 6.8 0" fill="none" stroke="#3a2400" stroke-width="1.4" stroke-linecap="round"/>',
    "(L)":'<path d="M10 17.4 3.2 10.6a4 4 0 0 1 5.7-5.7L10 6l1.1-1.1a4 4 0 0 1 5.7 5.7z" fill="#e8344e" stroke="#9e1830" stroke-width="1.1"/><path d="M5.6 8.2a2 2 0 0 1 2-2" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.1" stroke-linecap="round"/>'
  };
  const emo=k=>`<svg class="ii-emo" viewBox="0 0 20 20" width="19" height="19" aria-hidden="true">${EMO[k]}</svg>`;
  const emoTxt=(t,H)=>H.esc(t).replace(/:\)|:D|;\)|:P|\(H\)|:O|:\(|\(L\)/g,k=>emo(k));
  const fotoDe=m=>m.img||(m.yt?`https://i.ytimg.com/vi/${m.yt}/mqdefault.jpg`:"");
  const SEMANA=["domingo","segunda-feira","terça-feira","quarta-feira","quinta-feira","sexta-feira","sábado"];
  const diaSem=m=>{const d=m.date?new Date(m.date+"T12:00:00"):null;return d&&!isNaN(d)&&d.getDate()!==1?SEMANA[d.getDay()]+", ":""}; // dia 1 = só o mês conhecido
  // Snapchat: o que você já abriu fica "visto" (neste navegador), como no app
  const SNAP_K="ns_snap_vistos";
  const snapVistos=()=>{try{const v=JSON.parse(localStorage.getItem(SNAP_K)||"[]");return new Set(Array.isArray(v)?v:[])}catch(e){return new Set()}};
  // lista de contatos (ICQ e MSN): os memes do ano são os contatos, e abrem o meme
  const contatos=(c,cls,tit)=>{const H=c.H,g={};c.L.forEach(m=>{const d=m.date?new Date(m.date+"T12:00:00"):null;const k=d&&!isNaN(d)?["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"][d.getMonth()]:String(m.y);(g[k]=g[k]||[]).push(m)});
    return`<div class="ii-ct ${cls}"><div class="ii-ctt" aria-hidden="true">${tit}</div>${Object.entries(g).map(([k,its])=>`<div class="ii-ctg">${H.esc(k)} (${its.length})</div>${its.map(m=>`<button class="ii-cti" data-ver="${H.esc(m.id)}"><i class="ii-st" aria-hidden="true"></i>${H.esc(m.t)}</button>`).join("")}`).join("")}<div class="ii-ctg ii-off" aria-hidden="true">Offline (12)</div></div>`};

  // post de rede de texto (Twitter 2019, Koo, Threads, Bluesky)
  const post=(e,m,j,c,o)=>{const H=c.H,lk=LK(m);
    return art(e,m,`${av(m)}<div class="ii-pb"><div class="ii-nm" aria-hidden="true"><b>${dono(m,"Não Salvo")}</b> <span>${m.env?(e==="thr"?"":"@")+dono(m)+(e==="bsky"?".bsky.social":""):o.arroba} · ${num(m,1,23)}h</span></div>
      ${o.pill&&j%5===0?`<span class="ii-pill" aria-hidden="true">${o.pill}</span>`:""}<p class="ii-txt" aria-hidden="true">${T(um(C[e],m,j),m,H).replace(/\n/g,"<br>")}</p>
      <div class="ii-card">${H.th(m)}<div class="ii-cx"><h3>${ab(m,H)}</h3>${ds(m,H)}</div></div>
      <div class="ii-acs" aria-hidden="true"><span>${H.icon("comment")}${nc(m,H)}</span><span class="rt">${H.icon("reblog")}${H.short(Math.round(lk/2))}</span><span class="lk">${H.icon("heart")}${H.short(lk)}</span><span>${H.icon("share")}</span></div></div>`)};

  const LTI={
    // anos que só existem no imersivo (desligado, continuam como estão)
    anos:{"2004":"flog","2005":"flogao","2008":"mysp","2010":"blog","2011":"tumb","2018":"yt","2019":"pin","2020":"live","2023":"thr"},
    rodape:{yt:m=>`${VW(m)} visualizações`,tw19:()=>"",live:()=>"",thr:()=>"",flogao:()=>"",mysp:()=>"",blog:()=>"",tumb:()=>"",pin:()=>""},
    esq:{ork:1},
    topo:{},lado:{},fim:{},item:{},apos:{},
    // cabeçalho do ano com o assunto da rede do layout (o texto padrão do ano pode falar de outra rede)
    cab:{flog:{lema:"Uma foto por dia",txt:"No Fotolog cada um postava uma foto por dia e torcia para o livro de visitas encher antes de lotar."},
      flogao:{lema:"O fotolog brasileiro",txt:"No Flogão dava para postar mais fotos, contar as visitas do dia e disputar quem assinava primeiro o flog dos amigos."},
      mysp:{lema:"Top 8 e música no perfil",txt:"No MySpace o perfil tinha fundo personalizado, música tocando sozinha e a eterna treta de quem entrava no seu Top 8."},
      blog:{lema:"Todo mundo tinha um blog",txt:"Blogs de humor juntavam os memes da semana em posts com marcadores e comentários de anônimos. E ainda teve vuvuzela e Galvão."},
      tumb:{lema:"Reblogar é viver",txt:"No Tumblr as imagens com frase e os GIFs rodavam de reblog em reblog, com hashtags enormes e milhares de notas."},
      pin:{lema:"Salvar na pasta",txt:"No Pinterest os memes viravam pins em pastas como reações e memes BR, prontos para mandar no grupo."},
      yt:{lema:"A era dos youtubers",txt:"Vlog, react e desafio de canal: \u201cdeixa o like e ativa o sininho\u201d virou bordão e qualquer vídeo caseiro podia virar meme."}},
    precisaYt:{icq:1,wamp:1},
    // canal e duração dos vídeos do ano: um pedido por ano (até 50 vídeos), redesenha quando chega
    carregarYt(L,pronto){const ids=[...new Set(L.map(m=>m.yt).filter(y=>y&&!(y in YT)))].slice(0,50);if(!ids.length||typeof apiGet!=="function")return;
      ids.forEach(y=>YT[y]=null);apiGet("/api/yt-info?ids="+ids.join(",")).then(d=>{if(!d||typeof d!=="object")return;let n=0;for(const y of ids)if(d[y]){YT[y]=d[y];n++}if(n)pronto()})},
    yt:YT,lk:LK,vw:VW,
    // curtidas e visitas reais dos memes do ano (até 60 por pedido); redesenha quando chega
    carregarReais(L,pronto){const ids=[...new Set(L.map(m=>m.id))].filter(i=>!(i in REAL));if(!ids.length||typeof apiGet!=="function")return;
      ids.forEach(i=>REAL[i]=null);const lotes=[];for(let i=0;i<ids.length;i+=60)lotes.push(ids.slice(i,i+60));
      Promise.all(lotes.map(l=>{const q=l.map(encodeURIComponent).join(",");return Promise.all([apiGet("/api/votos?ids="+q),apiGet("/api/eventos/totais?ids="+q)]).then(([v,e])=>{let n=0;
        for(const i of l){const a=v&&v[i],b=e&&e[i];if(a||b){REAL[i]={up:a?a.up|0:0,v:b?b.visita|0:0};n++}}return n})})).then(ns=>{if(ns.some(Boolean))pronto()}).catch(()=>{})},
    // visitantes da home page dos anos 90: total de visitas registradas no site
    visitantes(){return SITE.v},
    carregarVisitantes(pronto){if(SITE.v!==null||SITE.p||typeof apiGet!=="function")return;SITE.p=1;
      apiGet("/api/eventos/totais?site=1").then(d=>{if(d&&d._site&&typeof d._site.visita==="number"){SITE.v=d._site.visita;pronto()}}).catch(()=>{})}
  };

  // ===== anos 90: home page pessoal =====
  LTI.contador=()=>{const v=SITE.v;return v===null?"···.···.···":String(v+1).padStart(9,"0").replace(/\B(?=(\d{3})+(?!\d))/g,".")};
  // visitante nº 1.000.000 (e 2.000.000, 3.000.000…): janela dos anos 90 com o prêmio. O servidor decide quem ganhou, uma vez por milhão.
  let MILHAO=0;
  LTI.conferirMilhao=()=>{if(MILHAO||typeof Api==="undefined"||!Api.visitanteMilhao||typeof SESSAO==="undefined"||!SESSAO||!SESSAO.usuario)return;MILHAO=1;
    Api.visitanteMilhao({silencioso:true}).then(r=>{if(r&&r.novo&&r.milhao)LTI.janelaMilhao(r)}).catch(()=>{MILHAO=0})};
  LTI.janelaMilhao=r=>{const n=Number(r.milhao).toLocaleString("pt-BR"),d=document.createElement("dialog");d.className="v1m";d.setAttribute("aria-labelledby","v1mT");
    d.innerHTML=`<div class="v1m-t"><span>Aviso importante!!! - Netscape Navigator</span><button type="button" aria-label="Fechar">X</button></div>
      <div class="v1m-c"><div class="v1m-faixa" aria-hidden="true"></div><h2 id="v1mT">PARABÉNS!!!</h2><p>Você é o visitante nº</p>
      <div class="v1m-n" role="img" aria-label="${n}">${[...n].map(c=>`<i${c==="."?' class="p"':""}>${c}</i>`).join("")}</div>
      <p>E isto <u>não é</u> pegadinha: você ganhou!</p><div class="v1m-g"><b>+${r.xp_ganho} XP</b><b>+${r.moedas_ganhas} moedas</b></div>
      <button type="button" class="v1m-ok" autofocus>Clique aqui!!!</button><p class="v1m-r">Já está na sua conta. Volte sempre à minha home page.</p></div>`;
    d.querySelectorAll("button").forEach(b=>b.onclick=()=>d.close());d.addEventListener("close",()=>d.remove());document.body.appendChild(d);d.showModal();
    if(r.carteira&&typeof ECO!=="undefined"){ECO.moedas=r.carteira.moedas;ECO.xp=r.carteira.xp;if(typeof renderWallet==="function")renderWallet()}};
  LTI.topo["95"]=()=>`<div class="ii-90top" aria-hidden="true"><div class="ii-mq"><span>Bem-vindo à minha home page!!! Melhor visualizado em 800x600 com o Netscape</span></div><div class="ii-90c">Você é o visitante nº <b>${LTI.contador()}</b></div><div class="ii-obra">Página em construção</div></div>`;
  LTI.item["95"]=(m,j,c)=>{const H=c.H,[q,t]=um(C["95"],m,j);return art("95",m,`<h3><span class="ii-novo" aria-hidden="true">NOVO!</span>${ab(m,H)}</h3>${H.th(m)}${ds(m,H)}<div class="ii-90d">${H.esc(H.data(m))}</div><div class="ii-gb" aria-hidden="true"><b>Livro de visitas:</b> “${T(t,m,H)}” assinado por <u>${H.esc(q)}</u></div>`)};

  // ===== 2000: bate-papo =====
  const NICKS_UOL=["Gatinha_RJ","Moreno_SP","Garota_Linda","Surfista_23","Carioca_Zl","Princesa_15","Gato_Mineiro","Timidinha","Coroa_Enxuto","Japa_SP"];
  // 2 falas por meme: quem fala sai da lista de quem está na sala, cada um com uma fala diferente (o mesmo meme sempre com as mesmas)
  const falasUol=(m,j)=>{const h=hs(m.id+"|"+j),a=h%NICKS_UOL.length,b=(a+1+(h>>>4)%(NICKS_UOL.length-1))%NICKS_UOL.length,f=h>>>9;
    return [[NICKS_UOL[a],C.uol[f%C.uol.length]],[NICKS_UOL[b],C.uol[(f+1+(h>>>3)%(C.uol.length-1))%C.uol.length]]]};
  LTI.lado.uol=()=>`<div class="ii-sala" aria-hidden="true"><b>Pessoas na sala (49)</b>${["NãoSalvo",...NICKS_UOL].map(n=>`<span>${n}</span>`).join("")}</div>`;
  LTI.item.uol=(m,j,c)=>{const H=c.H;return art("uol",m,`<div class="ii-fl"><span class="ii-hr" aria-hidden="true">(${hora(m,j)})</span> <b class="ii-ns">${dono(m,"NãoSalvo")}</b> <span aria-hidden="true">fala para</span> <b aria-hidden="true">Todos</b>:</div><h3>${ab(m,H)}</h3>${ds(m,H)}${H.th(m)}
    <div class="ii-rs" aria-hidden="true">${falasUol(m,j).map(([q,t],i)=>`<p>(${hora(m,j+i+1)}) <b>${q}</b> fala para <b>${dono(m,"NãoSalvo")}</b>: ${H.esc(t)}</p>`).join("")}</div>`)};
  LTI.fim.uol=()=>`<div class="ii-falar" aria-hidden="true"><span>Falar para: <b>Todos ▾</b></span><span class="ii-in">Digite sua mensagem…</span><span class="ii-bt">ENVIAR</span></div>`;

  // ===== 2001: ICQ =====
  LTI.lado.icq=c=>contatos(c,"ii-icqct",`<i class="ii-flor"></i>ICQ · #31415926`);
  LTI.item.icq=(m,j,c)=>{const H=c.H,ext=vid(m)?"avi":"jpg";return art("icq",m,`<div class="ii-tb" aria-hidden="true"><i class="ii-flor"></i>Mensagem de ${dono(m,"NãoSalvo")} (#31415926)<span class="ii-uh">uh-oh!</span></div>
    <div class="ii-cp"><div class="ii-de">Recebida em ${H.esc(H.data(m))}, ${hora(m,j)}</div><div class="ii-txt"><h3>${ab(m,H)}</h3>${ds(m,H)}</div>
     <div class="ii-arq">${H.th(m)}<div aria-hidden="true">Arquivo recebido: <b>${H.esc(m.id)}.${ext}</b> (${num(m,1,9)},${num(m,0,10)} MB)<br>${dur(m)?`<span class="ii-mut">Tempo do vídeo: ${mmss(dur(m))}</span>`:""}</div></div>
     <div class="ii-bts" aria-hidden="true"><span>Responder</span><span>Aceitar</span><span>Fechar</span></div></div>`)};

  // ===== 2002: Winamp =====
  LTI.topo.wamp=c=>{const m=c.L[0];return`<div class="ii-wa" aria-hidden="true"><div class="ii-wat">WINAMP</div><div class="ii-lcd"><div><div class="ii-tm">${m&&dur(m)?mmss(dur(m)):"0:00"}</div><div class="ii-esp">${"<i></i>".repeat(14)}</div></div><div class="ii-scr"><span>${m?`1. ${c.H.esc(m.t)}${dur(m)?` (${mmss(dur(m))})`:""} *** `.repeat(2):"musica_nova.mp3"}</span></div><div class="ii-kb">128 kbps · 44 kHz · estéreo</div></div><div class="ii-wb"><b>⏮</b><b>▶</b><b>▮▮</b><b>■</b><b>⏭</b></div></div><div class="ii-plt" aria-hidden="true">WINAMP PLAYLIST EDITOR</div>`};
  LTI.item.wamp=(m,j,c)=>{const H=c.H;return art("wamp",m,`<span class="ii-n" aria-hidden="true">${j+1}.</span>${H.th(m)}<div class="ii-pt"><h3>${ab(m,H)}</h3>${ds(m,H)}</div><span class="ii-dur" aria-hidden="true">${dur(m)?mmss(dur(m)):""}</span>`)};
  // tempo total: a soma dos vídeos do ano (os que ainda não têm duração ficam de fora, com "+")
  LTI.fim.wamp=c=>{const ds=c.L.map(dur),soma=ds.reduce((a,x)=>a+(x||0),0),falta=ds.some(x=>!x);
    return`<div class="ii-pf" aria-hidden="true"><span>+ ADD</span><span>- REM</span><span>SEL</span><span>MISC</span>${soma?`<span class="ii-tot">tempo total: ${mmss(soma)}${falta?"+":""}</span>`:""}</div>`};

  // ===== 2003: Kazaa =====
  LTI.topo.xp=c=>`<div class="ii-kz" aria-hidden="true">Procurar: <span class="ii-in">memes ${c.H.esc(c.lab)}</span><span class="ii-bt">Procurar agora</span><span class="ii-mut">${c.L.length} resultados · 238 usuários</span></div><div class="ii-kzh" aria-hidden="true"><span>Nome do arquivo</span><span>Tamanho</span><span>Usuários</span><span>Status</span></div>`;
  LTI.item.xp=(m,j,c)=>{const H=c.H,p=j===0?100:Math.max(8,100-num(m,0,90));return art("xp",m,`${H.th(m)}<div class="ii-kn"><span class="ii-arqn" aria-hidden="true">${H.esc(m.id)}.${vid(m)?"mpg":"jpg"}</span><h3>${ab(m,H)}</h3>${ds(m,H)}</div><span class="ii-kt" aria-hidden="true">${num(m,1,9)},${num(m,0,10)} MB</span><span class="ii-ku" aria-hidden="true">${"★".repeat(1+hs(m.id)%4)} ${num(m,2,140)}</span><span class="ii-kb2" aria-hidden="true"><i><em style="width:${p}%"></em></i><small>${p}%</small></span>`)};
  LTI.fim.xp=c=>c.L[0]?`<div class="ii-fake" aria-hidden="true"><span>${c.H.esc(c.L[0].id)}_VERSAO_COMPLETA.mpg.exe</span><span>48 KB</span><span>★ 2</span><span>vírus?</span></div>`:"";

  // ===== 2004 e 2006: Orkut =====
  LTI.topo.ork=c=>`<div class="ii-okt" aria-hidden="true"><b>orkut</b><span>Início</span><span>Scraps</span><span>Amigos</span><span>Comunidades</span></div><div class="ii-okh">Página de recados de Não Salvo (${c.L.length})</div>`;
  LTI.lado.ork=()=>`<div class="ii-okp" aria-hidden="true"><i class="ii-okav"></i><b>Não Salvo</b><span>masculino, Brasil</span><dl><dt>fãs</dt><dd><i class="ok2-fa"></i><i class="ok2-fa"></i><i class="ok2-fa"></i></dd><dt>confiável</dt><dd><i class="ok2-sm"></i><i class="ok2-sm"></i><i class="ok2-sm"></i></dd><dt>legal</dt><dd><i class="ok2-cb"></i><i class="ok2-cb"></i><i class="ok2-cb"></i></dd><dt>sexy</dt><dd><i class="ok2-co"></i><i class="ok2-co off"></i><i class="ok2-co off"></i></dd></dl><b>Comunidades (4)</b><span>Eu odeio acordar cedo</span><span>Eu nunca terminei uma borracha</span><span>Eu odeio segunda-feira</span><span>Memes que ninguém salvou</span></div>`;
  LTI.item.ork=(m,j,c)=>{const H=c.H,t=um(C.ork,m,j)[1];
    return art("ork",m,`${av(m)}<div><div class="ii-de" aria-hidden="true"><b>${dono(m,"Não Salvo")}</b> ${H.esc(H.data(m))}</div><p class="ii-fala" aria-hidden="true">${T(t,m,H)}</p><h3>${ab(m,H)}</h3>${H.th(m)}${ds(m,H)}<div class="ii-ft" aria-hidden="true">responder · excluir · ★ fã do recado</div></div>`)};

  // ===== 2005: Fotolog =====
  LTI.topo.flog=()=>`<div class="ii-flh" aria-hidden="true"><b>fotolog.net/naosalvo</b><span>membro grátis · 1 foto por dia</span></div>`;
  LTI.item.flog=(m,j,c)=>{const H=c.H,n=num(m,4,30);return art("flog",m,`${H.th(m)}<h3>${ab(m,H)}</h3><div class="ii-pd">postado em ${H.esc(H.data(m))} · <span aria-hidden="true">${n} comentários</span></div>${ds(m,H)}
    <div class="ii-gb" aria-hidden="true">${pega(C.flog,m,j,3).map(([q,t])=>`<p><b>${q}:</b> ${H.esc(t)}</p>`).join("")}${j%3===2?`<div class="ii-cheio">Livro de visitas cheio por hoje · volte amanhã ou vire Gold Camera</div>`:""}</div>`)};

  // ===== 2007 e 2008: MSN =====
  LTI.lado.msn=c=>contatos(c,"ii-msnct",`<i class="ii-boneco"></i>Contatos`);
  LTI.item.msn=(m,j,c)=>{const H=c.H,atn=j%4===0;return art("msn",m,`<div class="ii-tb" aria-hidden="true"><i class="ii-boneco"></i><div><b>~*~ ${dono(m,"NãoSalvo")} ~*~ •°o.O ${um(C.msnNick,m,j)} O.o°•</b><span>${H.icon("music")}Ouvindo: ${H.esc(m.t)}</span></div></div>
    <div class="ii-cp">${atn?`<div class="ii-atn" aria-hidden="true">${dono(m,"NãoSalvo")} enviou-lhe um pedido de atenção!</div>`:""}<div class="ii-diz" aria-hidden="true"><b>~*~ ${dono(m,"NãoSalvo")} ~*~</b> diz:</div><p class="ii-fala" aria-hidden="true">${emoTxt(um(C.msn,m,j),H)}</p><h3 class="ii-fala">${ab(m,H)}</h3>${H.th(m)}${ds(m,H)}
     <div class="ii-diz" aria-hidden="true"><b>você</b> diz:</div><p class="ii-fala ii-eu" aria-hidden="true">${emoTxt(um(C.msnEu,m,j+1),H)}</p></div><div class="ii-dig" aria-hidden="true">${dono(m,"NãoSalvo")} está digitando uma mensagem…</div>`,atn?" ii-atnw":"")};

  // ===== 2009 e 2010: Twitter do passarinho (os itens já são tweets; ganha a caixa "O que você está fazendo?") =====
  LTI.topo.tw=()=>`<div class="ii-twq" aria-hidden="true"><div><b>O que você está fazendo?</b><span class="ii-cnt">140</span></div><span class="ii-in"></span><p><span>Última: vendo os memes de 2009</span><span class="ii-bt">atualizar</span></p></div><div class="ii-twa" aria-hidden="true"><span class="on">Início</span><span>@naosalvo</span><span>Favoritos</span></div>`;
  // o tweet: @ e texto na mesma linha, a imagem embaixo (como abria o TwitPic) e a data em itálico, "via web"
  LTI.item.tw=(m,j,c)=>{const H=c.H,n=LK(m);return art("tw",m,`${av(m)}<div><h3><b>${dono(m,"naosalvo")}</b> ${ab(m,H)}</h3>${m.d?` ${ds(m,H)}`:""} <span class="ii-twh">#${H.esc(String(m.c||"").replace(/[^\p{L}\p{N}]/gu,""))}</span>${H.th(m)}<div class="ii-twm">${H.esc(H.data(m))}, via web<span aria-hidden="true">${H.icon("back")}Responder</span><span aria-hidden="true">${H.icon("reblog")}Retweetar</span><span aria-hidden="true">${H.icon("star")}${n?H.fmt(n)+(n===1?" favorito":" favoritos"):"Favoritar"}</span></div></div>`)};
  LTI.lado.tw=c=>{const H=c.H;return`<div class="ii-twl" aria-hidden="true"><i class="ii-av"></i><b>naosalvo</b></div><div class="ii-twn" aria-hidden="true"><div><b>${H.fmt(c.todos.reduce((n,m)=>n+VW(m),0))}</b><small>visitas</small></div><div><b>${H.fmt(c.todos.reduce((n,m)=>n+LK(m),0))}</b><small>curtidas</small></div><div><b>${H.fmt(c.todos.length)}</b><small>tweets</small></div></div><div class="ii-twv" aria-hidden="true"><span class="on">Início</span><span>@naosalvo</span><span>Mensagens diretas<i>0</i></span><span>Favoritos</span></div><div class="ii-twt"><h4>Trending Topics</h4>${mesmos(c,10).map(m=>`<button type="button" data-ver="${H.esc(m.id)}">${H.esc(m.t)}</button>`).join("")}</div><p class="ii-twf" aria-hidden="true">Feed RSS</p>`};

  // ===== 2011 e 2012: Facebook =====
  LTI.lado.fb=c=>{const H=c.H,L=mesmos(c,6);return`<div class="ii-tk"><b aria-hidden="true">Atividade</b>${L.map((m,i)=>`<p><span aria-hidden="true">${H.esc(C.fb[i%C.fb.length][0])} ${C.fbAt[i%3]} </span><button class="ii-lk" data-ver="${H.esc(m.id)}">${H.esc(m.t)}</button></p>`).join("")}</div><div class="ii-chat" aria-hidden="true">Bate-papo (12)</div>`};
  LTI.item.fb=(m,j,c)=>{const H=c.H,lk=LK(m),cut=c.k==="2012";return art("fb",m,`<div class="ii-who">${av(m)}<div><b aria-hidden="true">${dono(m,"Não Salvo")}</b><span aria-hidden="true"> compartilhou ${vid(m)?"um vídeo":"uma foto"}.</span><br><span class="ii-mut">${H.esc(H.data(m))}</span></div></div>
    <h3>${ab(m,H)}</h3>${ds(m,H)}${H.th(m)}<div class="ii-ac" aria-hidden="true">${cut?"Cutucar":"Curtir"} · Comentar · Compartilhar</div>
    <div class="ii-cur" aria-hidden="true">${H.icon("thumbUp")}Você e outras ${H.fmt(lk)} pessoas curtiram isso.</div>${cms("fb",m,j,2,H)}<div class="ii-esc" aria-hidden="true"><span>Escreva um comentário…</span></div>`)};
  LTI.apos.fb=()=>"";
  const farm=(m,j)=>j%4===3?`<div class="ii-farm" aria-hidden="true"><i class="ii-gato"${fotoGato(um(C.fb,m,j)[0])}></i><div><b>${um(C.fb,m,j)[0]}</b> precisa da sua ajuda na fazenda!<br><span class="ii-lkf">Enviar regador</span> · <span>Ignorar todos os pedidos do FarmVille</span></div></div>`:"";
  {const base=LTI.item.fb;LTI.item.fb=(m,j,c)=>base(m,j,c)+farm(m,j)}

  // ===== 2013: Ask.fm =====
  LTI.topo.ask=c=>{const H=c.H;return`<div class="ii-askp" aria-hidden="true"><i class="ii-av"></i><div><b>@naosalvo</b><span>${c.L.length*37+1302} respostas · ${H.fmt(c.L.reduce((t,m)=>t+LK(m),0))} curtidas</span></div></div><div class="ii-askq" aria-hidden="true"><span class="ii-in">Faça uma pergunta para @naosalvo…</span><span class="ii-chk">${H.icon("check")}Perguntar anonimamente</span><span class="ii-bt">Perguntar</span></div>`};
  LTI.item.ask=(m,j,c)=>{const H=c.H;return art("ask",m,`<p class="ii-q" aria-hidden="true">${T(um(C.ask,m,j),m,H)}</p><div class="ii-anon" aria-hidden="true">Pergunta anônima · respondida há ${num(m,1,9)} horas</div><h3>${ab(m,H)}</h3>${H.th(m)}${ds(m,H)}<div class="ii-ft" aria-hidden="true">${H.icon("heart")}${H.short(LK(m))} curtidas · Responder · Compartilhar</div>`)};

  // ===== 2014: WhatsApp (os vídeos já são as mensagens no grupo da família) =====
  LTI.topo.zap=()=>`<div class="ii-zh" aria-hidden="true"><i class="ii-av ii-gato" style="background-image:url('/gatos/familia.webp?v=2')"></i><div><b>Família</b><span>Tia chata, Primo caloteiro, Vó do bom dia, Tio do pavê, Mãe coruja, você</span></div></div>`;
  LTI.fim.zap=()=>`<div class="ii-zin" aria-hidden="true"><span class="ii-in">Digite uma mensagem</span><span class="ii-mic">${icon("mic")}</span></div>`;

  // ===== 2015: Vine =====
  LTI.item.vine=(m,j,c)=>{const H=c.H;return art("vine",m,`${H.th(m)}<span class="ii-loop" aria-hidden="true">↻ 6s</span><h3>${ab(m,H)}</h3><div class="ii-ft" aria-hidden="true"><span>${arr(m,"@naosalvo")}</span><b>↻ ${H.short(VW(m))} loops</b></div>`)};

  // ===== 2016: Snapchat =====
  LTI.topo.snap=()=>`<div class="ii-snh" aria-hidden="true"><b>Bate-papo</b><span>Toque para ver · os snaps somem depois de vistos</span></div>`;
  LTI.item.snap=(m,j,c)=>{const H=c.H,visto=snapVistos().has(m.id);return art("snap",m,`<i class="ii-sq${vid(m)?"":" foto"}${visto?" visto":""}" aria-hidden="true"></i><div class="ii-sn"><h3>${ab(m,H)}</h3><span class="ii-mut" aria-hidden="true">${snapTxt(m,visto)}</span></div>${H.th(m)}`,visto?" visto":"")};
  const snapTxt=(m,visto)=>visto?`Visto · ${vid(m)?"vídeo":"foto"} aberto`:`Toque para ver · ${vid(m)?"vídeo":"foto"} novo`;
  // abriu o meme no ano do Snapchat: marca como visto e troca o quadradinho na hora
  LTI.snapVer=(id,raiz)=>{const v=snapVistos();if(!v.has(id)){v.add(id);try{localStorage.setItem(SNAP_K,JSON.stringify([...v].slice(-300)))}catch(e){}}
    const b=raiz&&[...raiz.querySelectorAll(".ii-snap .lt-ab")].find(x=>x.dataset.id===id),a=b&&b.closest(".ii-snap");if(!a)return;
    a.classList.add("visto");const q=a.querySelector(".ii-sq");q&&q.classList.add("visto");const t=a.querySelector(".ii-sn .ii-mut");if(t)t.textContent=snapTxt({tipo:q&&q.classList.contains("foto")?"foto":""},true)};

  // ===== 2017: Instagram =====
  LTI.topo.ig=c=>{const H=c.H;return`<div class="ii-sts">${mesmos(c,12).map(m=>`<button class="ii-st" data-ver="${H.esc(m.id)}" title="${H.esc(m.t)}"><i style="background-image:url('${H.esc(m.img||(m.yt?`https://i.ytimg.com/vi/${m.yt}/mqdefault.jpg`:""))}')"></i><span>${H.esc(m.t)}</span></button>`).join("")}</div>`};
  LTI.item.ig=(m,j,c)=>{const H=c.H,lk=LK(m);return art("ig",m,`<div class="ii-igh" aria-hidden="true">${av(m)}<b>${dono(m,"naosalvo")}</b><span>Brasil</span></div>${H.th(m)}
    <div class="ii-iga" aria-hidden="true">${H.icon("heart")}${H.icon("comment")}${H.icon("send")}<span></span>${H.icon("bookmark")}</div><div class="ii-igl" aria-hidden="true">${H.fmt(lk)} curtidas</div>
    <h3><b class="ii-igu" aria-hidden="true">${dono(m,"naosalvo")}</b> ${ab(m,H)}</h3>${ds(m,H)}<div class="ii-igv" aria-hidden="true">Ver todos os ${num(m,12,300)} comentários</div>${cms("ig",m,j,2,H)}<div class="ii-igd">${H.esc(H.data(m))}</div>`)};

  // ===== 2018: YouTube (a era dos youtubers) =====
  // o logo é o desenhado do player do site (TV com antena), não o do YouTube
  LTI.topo.yt=c=>`<div class="ii-ytb" aria-hidden="true"><b class="ii-ytl"><svg viewBox="0 0 34 30" aria-hidden="true"><path d="M11 2l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><rect x="1.5" y="8" width="31" height="20.5" rx="5" fill="currentColor"/><rect x="5" y="11.5" width="24" height="13.5" rx="3" fill="#fff"/><path d="M14.5 14.5v7.5l6.5-3.75z" fill="currentColor"/></svg>YouTube</b><span class="ii-in">memes ${c.H.esc(c.lab)}</span></div>`;
  LTI.lado.yt=c=>{const H=c.H;return`<div class="ii-ytn"><b aria-hidden="true">A seguir</b>${c.L.slice(-5).map(m=>`<button class="ii-ytr" data-ver="${H.esc(m.id)}">${H.th(m)}<span><b>${H.esc(m.t)}</b><small>${dono(m,"Não Salvo")} · ${H.short(VW(m))} visualizações</small></span></button>`).join("")}</div>`};
  LTI.item.yt=(m,j,c)=>{const H=c.H;return art("yt",m,`${H.th(m)}<div class="ii-ytx"><h3>${ab(m,H)}</h3><div class="ii-ytv"><span>${H.fmt(VW(m))} visualizações</span><span>${H.esc(H.data(m))}</span><span aria-hidden="true">${H.icon("thumbUp")}${H.short(LK(m))}</span></div>
    <div class="ii-ytc" aria-hidden="true">${av(m)}<div><b>${dono(m,"Não Salvo")}</b><small>1,2 mi de inscritos</small></div><span class="ii-insc">INSCRITO</span><span class="ii-sino">${H.icon("bell")}</span></div>${ds(m,H)}</div>`)};

  // ===== 2019: Twitter BR (tema escuro) =====
  LTI.topo.tw19=()=>`<div class="ii-pgh" aria-hidden="true">Página inicial</div><div class="ii-wq" aria-hidden="true"><i class="ii-av"></i><span>O que está acontecendo?</span><span class="ii-bt">Tweetar</span></div>`;
  LTI.item.tw19=(m,j,c)=>post("tw19",m,j,c,{arroba:"@naosalvo"});
  LTI.lado.tw19=c=>{const H=c.H;return`<div class="ii-trd"><b aria-hidden="true">O que está acontecendo</b>${mesmos(c,6).map((m,i)=>`<button class="ii-trb" data-ver="${H.esc(m.id)}"><small aria-hidden="true">${i+1} · Assunto do momento no Brasil</small><span>${H.esc(m.t)}</span><small aria-hidden="true">${H.short(LK(m))} Tweets</small></button>`).join("")}</div>`};
  // ===== 2022: Koo · 2023: Threads · 2024: Bluesky =====
  LTI.item.koo=(m,j,c)=>post("koo",m,j,c,{arroba:"@naosalvo",pill:"Koo em português"});
  LTI.topo.thr=()=>`<div class="ii-thn" aria-hidden="true">Não Salvo é novo no Threads</div>`;
  LTI.item.thr=(m,j,c)=>post("thr",m,j,c,{arroba:"naosalvo"});
  LTI.topo.bsky=()=>`<div class="ii-bst" aria-hidden="true"><b>Descobrir</b><span>Seguindo</span><span>Vídeos</span></div>`;
  LTI.item.bsky=(m,j,c)=>post("bsky",m,j,c,{arroba:"@naosalvo.bsky.social",pill:"chegou do X"});

  // ===== 2020: a era das lives =====
  LTI.item.live=(m,j,c)=>{const H=c.H,ch=pega(C.live,m,j,7);return art("live",m,`<div class="ii-lv">${H.th(m)}<span class="ii-ao" aria-hidden="true"><b>AO VIVO</b><span>${H.icon("eye")}${H.short(VW(m))} assistindo</span></span></div>
    <div class="ii-lch" aria-hidden="true"><b>Chat ao vivo</b><div class="ii-lr">${[...ch,...ch].map(([q,t])=>`<p><b>${q}</b> ${H.esc(t)}</p>`).join("")}</div></div><div class="ii-lx"><h3>${ab(m,H)}</h3>${ds(m,H)}</div>`)};

  // ===== 2021: Kwai e 2025/2026: vídeo curto (TikTok) =====
  const curto=(e,m,j,c,extra)=>{const H=c.H,lk=LK(m);return art(e,m,`${H.th(m)}<div class="ii-rail" aria-hidden="true">${av(m)}<span>${H.icon("heart")}${H.short(LK(m))}</span><span>${H.icon("comment")}${nc(m,H)}</span><span>${H.icon("share")}${H.short(Math.round(lk/2))}</span></div>
    <div class="ii-cap"><b aria-hidden="true">${arr(m,"@naosalvo")}</b><h3>${ab(m,H)}</h3>${ds(m,H)}<span class="ii-som" aria-hidden="true">${H.icon("music")}${extra}</span></div>`)};
  // moedas: as da conta de quem está vendo (convidado não tem)
  LTI.topo.kwai=()=>{const eco=typeof ECO!=="undefined"&&ECO.pronto&&!ECO.convidado?ECO:null;
    return`<div class="ii-kwt" aria-hidden="true"><span>Seguindo</span><b>Descobrir</b><span>Perto</span>${eco?`<span class="ii-coin">${icon("coin")}${fmt(eco.moedas)} moeda${eco.moedas===1?"":"s"}</span>`:""}</div>`};
  LTI.item.kwai=(m,j,c)=>curto("kwai",m,j,c,"+5 moedas por assistir");
  LTI.topo.tt=()=>`<div class="ii-ttt" aria-hidden="true"><span>Seguindo</span><b>Para você</b></div>`;
  LTI.item.tt=(m,j,c)=>curto("tt",m,j,c,um(C.tt,m,j));


  // ===== 2005: Flogão (o fotolog brasileiro) =====
  LTI.topo.flogao=c=>`<div class="ii-fgh" aria-hidden="true"><b class="ii-fgl">flog<span>ão</span></b><span class="ii-fgu">flogao.com.br/naosalvo</span><span class="ii-fgp">PLUS</span></div>
    <div class="ii-fgi" aria-hidden="true"><i class="ii-av"></i><div><b>naosalvo</b><span>Brasil · ${c.todos.length} fotos em ${c.H.esc(c.lab)} · online agora</span></div><span class="ii-bt">+ favoritos</span></div>`;
  LTI.item.flogao=(m,j,c)=>{const H=c.H;return art("flogao",m,`<div class="ii-fgd" aria-hidden="true">${H.esc(H.data(m))} · ${hora(m,j)}</div>${H.th(m)}<h3>${ab(m,H)}</h3>${ds(m,H)}
    <div class="ii-fgv" aria-hidden="true"><span>${num(m,20,400)} visitas hoje</span><span>${num(m,3,40)} recados</span></div>
    <div class="ii-gb" aria-hidden="true">${pega(C.flogao,m,j,2).map(([q,t])=>`<p><b>${q}:</b> ${H.esc(t)}</p>`).join("")}${j%4===3?`<div class="ii-cheio">Livro de recados lotado por hoje · com o PLUS são 50 recados por dia</div>`:""}</div>`)};

  // ===== 2008: MySpace (perfil personalizado, música e Top 8) =====
  LTI.topo.mysp=c=>{const H=c.H,m=c.L[0];return`<div class="ii-msh" aria-hidden="true"><b class="ii-msl">my<span>space</span></b><span class="ii-in">Pesquisar pessoas</span><span class="ii-msn2">Início · Navegar · Música · Blog · Convidar</span></div>
    <div class="ii-msp" aria-hidden="true"><i class="ii-av"></i><div class="ii-msq"><b>Não Salvo</b><span>"memes desde sempre"</span><span>Masculino · Brasil</span><span class="ii-on">${H.icon("user")}Online agora!</span></div>
     <div class="ii-msm"><small>Música do perfil</small><b>${m?H.esc(m.t):"Não Salvo"}</b><div class="ii-msb"><i class="pl"></i><span><i></i></span><small>0:12</small></div></div></div>`};
  LTI.lado.mysp=c=>{const H=c.H;return`<div class="ii-mt8"><b aria-hidden="true">Top 8 de Não Salvo</b><div>${mesmos(c,8).map(m=>`<button class="ii-mt8i" data-ver="${H.esc(m.id)}"><i style="background-image:url('${H.esc(fotoDe(m))}')"></i><span>${H.esc(m.t)}</span></button>`).join("")}</div></div>`};
  LTI.item.mysp=(m,j,c)=>{const H=c.H;return art("mysp",m,`<div class="ii-msbh" aria-hidden="true">Blog de ${dono(m,"Não Salvo")} · ${H.esc(H.data(m))}</div><h3>${ab(m,H)}</h3>${H.th(m)}${ds(m,H)}
    <div class="ii-msc" aria-hidden="true"><b>Comentários de amigos (${num(m,2,60)})</b>${pega(C.mysp,m,j,2).map(([q,t])=>`<div class="ii-msci"><i${fotoGato(q)}></i><p><b>${q}</b>${emoTxt(t,H)}</p></div>`).join("")}</div>`)};

  // seguidores do blog: fotos de gatos de verdade (domínio público / CC0, créditos em gatos/creditos.json), umas normais e outras engraçadas
  const GATOS_SEG=["rajado","voando","azul","nao-curti","poltrona","aspirador","desconfiado","bocejo","laranja","notebook","grito","de-boa"];
  // cenário (quem comenta, pede ajuda na fazenda...): um gato de verdade, sempre o mesmo para o mesmo nome. Nunca é a foto de um usuário
  const fotoGato=quem=>` style="background-image:url('/gatos/${GATOS_SEG[hs(String(quem))%GATOS_SEG.length]}.webp')"`;
  // usuários do site: cada um tem a sua foto, que não se repete (o número vem do servidor: usuarios.foto_gato). Só acrescente no fim: a ordem é de quem já tem
  const GATOS_USU=["retrato","olhos-verdes","preto","cara-de-tedio","siames","tigrado-janela","laranja-claro","olhos-grandes","filhote-tigrado","no-escuro","abissinio","branco-malhado","filhote-siames","cinza-curioso","olhos-azuis","peludo-cinza","tigrado-marrom","olhos-de-ceu","cinza-na-grama","savannah","nariz-rosa","persa-preto","sem-pelo","de-olho-na-rua","em-pe","bocejao","espiando","prateado","por-do-sol","olhos-de-gelo","juba-loira","grandao","espantado","olhando-para-cima","ragdoll","creme","ruivo","mal-humorado","laranja-e-branco","de-ponta-cabeca","siames-bebe","cabeca-torta","no-tronco","preto-e-branco","domingo","deitadao","bravo","dourado","pirata","de-chipre","na-janela","sonolento","manga","orelhinha"];
  // passou do fim da lista: as mesmas fotos espelhadas, até entrarem fotos novas
  const fotoUsu=m=>{const n=(m.envg||1+hs(m.env)%GATOS_USU.length)-1,N=GATOS_USU.length;return` style="background-image:url('/gatos/${GATOS_USU[n%N]}.webp')${Math.floor(n/N)%2?";transform:scaleX(-1)":""}"`};
  // ===== 2010: blogs (o modelo clássico de blog, com marcadores e arquivo) =====
  LTI.topo.blog=()=>`<div class="ii-bgn" aria-hidden="true"><span class="ii-bgb">${icon("edit")}</span><span class="ii-in">Pesquisar blog</span><span>Próximo blog »</span><span class="ii-r">Criar um blog · Entrar</span></div>
    <div class="ii-bgt" aria-hidden="true"><b>Não Salvo</b><span>memes, vídeos e afins · atualizado quase todo dia</span></div>`;
  LTI.lado.blog=c=>{const H=c.H,g={};c.L.forEach(m=>{const d=m.date?new Date(m.date+"T12:00:00"):null;const k=d&&!isNaN(d)?["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"][d.getMonth()]:"sem data";(g[k]=g[k]||[]).push(m)});
    return`<div class="ii-bgs"><div aria-hidden="true"><b>Seguidores (${c.todos.length*23+112})</b><div class="ii-bgsg">${GATOS_SEG.map(g=>`<i style="background-image:url('/gatos/${g}.webp')"></i>`).join("")}</div></div>
      <div><b aria-hidden="true">Arquivo do blog</b><p aria-hidden="true">▼ ${H.esc(c.lab)} (${c.L.length})</p>${Object.entries(g).map(([k,its])=>`<p class="ii-bgm" aria-hidden="true">► ${H.esc(k)} (${its.length})</p>${its.slice(0,4).map(m=>`<button class="ii-lk" data-ver="${H.esc(m.id)}">${H.esc(m.t)}</button>`).join("")}`).join("")}</div>
      <div aria-hidden="true"><b>Quem sou eu</b><p>Não Salvo · guardando a internet brasileira antes que ela suma.</p></div></div>`};
  LTI.item.blog=(m,j,c)=>{const H=c.H,n=num(m,1,40);return art("blog",m,`<div class="ii-bgd" aria-hidden="true">${H.esc(diaSem(m))}${H.esc(H.data(m))}</div><h3>${ab(m,H)}</h3>${H.th(m)}${ds(m,H)}
    <div class="ii-bgf" aria-hidden="true">Postado por ${dono(m,"Não Salvo")} às ${hora(m,j)} · <u>${n} comentários</u> · Marcadores: <u>${H.esc((m.c||"memes").toLowerCase())}</u></div>
    ${j%3===0?`<div class="ii-bgc" aria-hidden="true">${pega(C.blog,m,j,2).map(([q,t])=>`<p><b>${q}</b> disse… ${H.esc(t)}</p>`).join("")}</div>`:""}`)};

  // ===== 2011: Tumblr (painel com reblog, notas e tags) =====
  // (os tipos de post coloridos do painel viraram os filtros do ano: ver .th-tumb .lt-chips no CSS)
  LTI.lado.tumb=c=>{const H=c.H,m=c.L[0];return`<div class="ii-tbr"><b aria-hidden="true">Radar</b>${m?`<button class="ii-tbri" data-ver="${H.esc(m.id)}"><i style="background-image:url('${H.esc(fotoDe(m))}')"></i><span>${H.esc(m.t)}</span></button>`:""}<b aria-hidden="true">Blogs recomendados</b><div aria-hidden="true">${["memesbr","gifsdobrasil","internetnostalgia","reblogsdaquarta"].map(n=>`<p><i></i>${n}<span>Seguir</span></p>`).join("")}</div></div>`};
  LTI.item.tumb=(m,j,c)=>{const H=c.H,nt=LK(m);return art("tumb",m,`<i class="ii-tba${m.env?" ii-gato":""}" aria-hidden="true"${m.env?fotoUsu(m):""}></i><div class="ii-tbp"><div class="ii-tbn" aria-hidden="true"><b>${dono(m,"naosalvo")}</b>${j%3===1?`<span>${H.icon("reblog")} reblogou de memesbr</span>`:""}</div>${H.th(m)}
    <div class="ii-tbx"><h3>${ab(m,H)}</h3>${ds(m,H)}<div class="ii-tbt" aria-hidden="true">${pega(C.tumb,m,j,4).map(t=>`#${H.esc(t)}`).join(" ")}</div></div>
    <div class="ii-tbf" aria-hidden="true"><span>${H.fmt(nt)} notas</span><span>${H.icon("share")}${H.icon("comment")}${H.icon("reblog")}${H.icon("heart")}</span></div></div>`)};

  // ===== 2019: Pinterest (pins em colunas, botão Salvar) =====
  const PROP=["3/4","1/1","4/5","2/3","16/10"];
  LTI.topo.pin=c=>`<div class="ii-pnh" aria-hidden="true"><span class="ii-pnb">Início</span><span>Explorar</span><span class="ii-in">${c.H.icon("search")}Pesquisar memes ${c.H.esc(c.lab)}</span></div>
    <div class="ii-pnch" aria-hidden="true">${["memes brasileiros","reação","humor","pra mandar no grupo","clássicos"].map((t,i)=>`<span${i?"":' class="on"'}>${t}</span>`).join("")}</div>`;
  LTI.item.pin=(m,j,c)=>{const H=c.H;return art("pin",m,`<div class="ii-pnc" style="--ar:${PROP[hs(m.id)%PROP.length]}">${H.th(m)}<span class="ii-pns" aria-hidden="true">Salvar</span><span class="ii-pnp" aria-hidden="true">${H.esc(um(C.pin,m,j))}</span></div>
    <h3>${ab(m,H)}</h3><div class="ii-pnu" aria-hidden="true">${av(m)}<span>${dono(m,"Não Salvo")}</span><small>${H.short(LK(m))} salvos</small></div>`)};

  window.LTI=LTI;
})();
