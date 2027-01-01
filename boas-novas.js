// "Boas novas" (pop-up, uma tela por vez) e "Novidades" (a lista do rodapé, que só cresce). Quem decide quando abrir, o que mostrar e a data
// de cada novidade é o common.js (NOVIDADES); aqui ficam os textos, os desenhos e o caminho até cada coisa.
// Os prints ficam em /novidades/<nome>-claro.webp e -escuro.webp: mudou o visual de uma parte do site, troque o print dela.
(function(){
"use strict";
const I=n=>icon(n),E=escapeHtml,CHECK=icon("check");
const compacto=()=>{const b=document.querySelector("header .menu-toggle");return !!(b&&b.offsetParent)}; // menu recolhido (celular e tela estreita)
const escuro=()=>document.documentElement.dataset.theme==="dark",print=k=>`/novidades/${k}-${escuro()?"escuro":"claro"}.webp`;
const gato=()=>{const g=SESSAO&&SESSAO.usuario&&SESSAO.usuario.avatar_gato;return catSVG(gatoValido(g)?g:{fur:1,pat:0,eye:2,acc:3,clo:0,bg:4})};
const gatoCom=exp=>{const g=SESSAO&&SESSAO.usuario&&SESSAO.usuario.avatar_gato;return catSVG({...(gatoValido(g)?g:{fur:1,pat:0,eye:2,acc:3,clo:0,bg:4}),exp})}; // o gatinho da pessoa com outra expressão
const nome=()=>SESSAO&&SESSAO.usuario&&SESSAO.usuario.apelido||"";
const menu=x=>(compacto()?"Menu › ":"No menu: ")+x,vaiPara=u=>()=>{location.href=u};
const rolar=(sel,url)=>()=>{const e=document.querySelector(sel);if(e&&e.offsetParent!==null)e.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth",block:"start"});else location.href=url};
const quadro=k=>`<div class="bn-qd"><img src="${print(k)}" alt=""></div>`;
const aviso=(cor,ic,t,s)=>`<div class="bn-av"><i style="--c:${cor}">${ic}</i><div>${t}${s?`<small>${s}</small>`:""}</div></div>`;
const capa=m=>{const u=m.imagem?miniImg(/^(https?:|\/)/.test(m.imagem)?m.imagem:"/"+m.imagem):m.youtube_id?`https://i.ytimg.com/vi/${encodeURIComponent(m.youtube_id)}/mqdefault.jpg`:"";return u?`<img src="${E(u)}" alt="" loading="lazy" decoding="async">`:`<span class="bn-sem">${I("video")}</span>`};
const jogos=()=>`<div class="bn-4">${["juizo","ano","zap","copa"].map(k=>`<span><img src="${print(k)}" alt=""></span>`).join("")}</div>`;
const conta=()=>`<div class="bn-li">${[["#c2255c","album","Álbum"],["#0b72b0","send","Enviar memes"],["#7b2fd1","star","XP e patentes"],["#a85d00","medalha","Conquistas"],["#1a7f4b","comment","Comentar e votar"],["#c2410c","user","Seu perfil"]].map(([c,i,t])=>aviso(c,I(i),t)).join("")}</div>`;
const emblemas=l=>()=>`<div class="bn-3">${l.map(([id,r,n])=>`<span>${window.Conquistas?Conquistas.emblema({id,raridade:r},{tam:138}):""}${n}</span>`).join("")}</div>`;
// só gente de verdade e com foto, na ordem da Memepédia: personagem e programa não entram
const gente=()=>typeof Pers==="undefined"?[]:Pers.itens.filter(p=>p.tipo==="pessoa"&&p.foto).sort((a,b)=>a.nome.localeCompare(b.nome,"pt"));
const pessoas=()=>{const l=gente().slice(0,24);return l.length<6?`<div class="bn-3 so">${I("user")}</div>`:`<div class="bn-qd bn-pes"><b>Pessoas que são memes ambulantes</b><div>${l.map(p=>{const n=(p.memes||[]).length;return `<span>${Pers.avatar(p)}<em>${E(p.nome)}</em>${n?`<small>${n} ${n===1?"meme":"memes"}</small>`:""}</span>`}).join("")}</div></div>`};
// à esquerda, um meme de imagem com as versões dele; à direita, o vídeo e o lugar onde as versões aparecem
const vs=(n,t)=>`<figure><img src="/novidades/versao-${n}.webp" alt=""><figcaption>${t}</figcaption></figure>`;
const versoes=()=>`<div class="bn-vs"><div class="bn-v1"><b>Desumano</b><div>${vs("original","Original")}${vs("ema","Ema")}${vs("mano","Mano")}${vs("espumano","Espumano")}</div><u>+ Mandar outra versão</u></div>
  <div class="bn-v2"><b>Tapa na Pantera</b><span><img src="/memes/tapa-na-pantera.webp" alt=""><i></i></span><b>Versões deste meme</b><div><figure><img src="/memes/tapa-na-pantera.webp" alt=""><figcaption>Original</figcaption></figure>${vs("funk","Funk").replace("<figure>",'<figure class="on">')}</div></div></div>`;
// o site como app: a TV e o álbum em tela cheia, cada um num celular deitado, e o ícone que fica na tela inicial
const fone=(k,c)=>`<span class="${c}"><img src="${print(k)}" alt=""></span>`;
const celulares=()=>`<div class="bn-ap">${fone("app-album","f1")}${fone("app-tv","f2")}<b><img src="/novidades/app-icone.webp" alt="">Não Salvo</b></div>`;
// a lista dos tweets atrás e, na frente, o tweet clicado, aberto com a cara da época
const tweets=()=>`<div class="bn-tw"><span class="t1"><img src="${print("tweets")}" alt=""></span><span class="t2"><img src="${print("tweet-aberto")}" alt=""></span><svg viewBox="0 0 24 24"><path d="M4 2l15 11.500-6.600.800 3.900 7-2.900 1.500-3.800-7.100L4 20z"/></svg></div>`;
const noApp=()=>typeof APP!=="undefined"&&APP.dentro,podeApp=()=>typeof APP!=="undefined"&&APP.pode();
const instalar=()=>noApp()?vaiPara("/album.html")():podeApp()?abrirConviteApp():toast("Abra o Não Salvo no navegador do celular e toque em Menu › Instalar o app.",6000);
const buscar=()=>{const b=document.querySelector('header [aria-label="Buscar no acervo"]');if(b){scrollTo(0,0);b.click()}else location.href="/"};
const conquistas=vaiPara("/perfil.html#conquistas"),jogar=rolar("#jogos","/#jogos"),sininho=()=>{const b=document.querySelector("header .nt-b");if(b){scrollTo(0,0);setTimeout(()=>b.click(),60)}};
const COR_AVISO={envio_aprovado:["#1a7f4b","check"],envio_recusado:["#b3261e","xmark"],recado:["#0b72b0","comment"],conquista:["#a85d00","star"]};
// t = título, p = texto, cena(dados), ic + bt = botão, cam = caminho escrito embaixo, vai = para onde leva
// na lista: g = grupo do filtro, r = resumo, mini = print ou desenho pequeno, lt = título da lista (se for outro)
const TELAS={
  // ---- primeira visita ----
  bem:{t:"Bem-vindo ao Não Salvo!",p:d=>`O museu dos memes brasileiros${total(d)}, dos anos 90 até hoje. Vem ver o que tem aqui.`,cena:()=>quadro("topo"),ic:"home",bt:"Começar pelo início",cam:()=>"Página inicial",vai:()=>scrollTo(0,0)},
  beml:{t:()=>`Sua conta está pronta${nome()?", "+E(nome()):""}!`,p:"Agora você coleciona, joga, ganha prêmios e manda memes. Vem conhecer o museu.",cena:()=>`<div class="bn-gt">${gato()}</div>`,ic:"edit",bt:"Editar meu gatinho",cam:()=>"Seu gatinho, no alto da tela",vai:()=>openSignup()},
  linha:{t:"Viaje no tempo",p:"Escolha um ano e veja os memes daquela época, com a cara que a internet tinha.",cena:()=>quadro("linha"),ic:"timeline",bt:"Abrir a linha do tempo",cam:()=>menu("Linha do tempo"),vai:vaiPara("/linha-do-tempo.html")},
  wiki:{t:"A história de cada meme",p:"Na Memepédia você descobre de onde ele veio, por que viralizou e onde as pessoas estão hoje.",cena:()=>quadro("verbete"),ic:"book",bt:"Abrir a Memepédia",cam:()=>menu("Memepédia"),vai:vaiPara("/memepedia.html")},
  busca:{t:"Ache qualquer meme",p:"Procure pelo nome, pelo ano ou por uma pessoa. Sem ideia? O dado sorteia um para você.",cena:()=>quadro("busca"),ic:"search",bt:"Procurar um meme",cam:()=>"A lupa, no alto da tela",vai:buscar},
  jogos0:{t:"Quatro jogos para brincar",p:"Julgue memes, adivinhe o ano, vote na Copa dos Memes e ligue a TV. Tem rodada nova toda semana.",cena:jogos,ic:"home",bt:"Ir para os jogos",cam:()=>"Página inicial, depois da linha do tempo",vai:jogar},
  conta:{t:"Com conta tem muito mais",p:"É grátis e rápido: você entra com o Discord. Olha o que abre para você.",cena:conta,ic:"login",bt:"Entrar com o Discord",vai:()=>openLogin(),fim:"Agora não"},
  album:{t:"Complete o álbum",p:"Abra pacotes, junte as figurinhas dos memes e troque as repetidas com outras pessoas.",cena:()=>quadro("album"),ic:"album",bt:"Abrir o álbum",cam:()=>menu("Álbum de figurinhas"),vai:vaiPara("/album.html")},
  premios:{t:"Ganhe XP e desbloqueie conquistas",p:"Visitar, jogar e colecionar dá XP e moedas. São dezenas de conquistas, e algumas são secretas.",cena:emblemas([["envios-50","mitica","Vira-Lata Caramelo"],["envios-25","lendaria","Carreta Furacão"],["konami","epica","PlayStation!"]]),ic:"star",bt:"Ver minhas conquistas",cam:()=>"No seu perfil",vai:conquistas},
  perfil:{t:"Mostre o seu perfil e mande memes",p:"Escolha o visual de uma rede antiga. E, com 150 XP, você já pode enviar memes para o museu.",cena:()=>quadro("perfil"),ic:"user",bt:"Ver meu perfil",cam:()=>"Seu gatinho › Ver o meu perfil",vai:vaiPara("/perfil.html")},
  // ---- quem voltou depois de uns dias ----
  fora:{t:"Que bom que você voltou!",p:"Olha o que aconteceu com você enquanto esteve fora.",cena:d=>`<div class="bn-fo">${d.conta.avisos.map(a=>{const [c,i]=COR_AVISO[a.tipo]||["#7b2fd1","bell"];return aviso(c,I(i),E(String(a.texto).slice(0,90)))}).join("")}</div>`,ic:"bell",bt:"Abrir o sininho",cam:()=>"No alto da tela",vai:sininho},
  novos:{t:d=>`${fmt(d.total)} ${d.total===1?"meme novo":"memes novos"}`,p:"Foi isso que entrou no museu desde a sua última visita.",
    cena:d=>`${(d.memes||[]).map((m,i)=>`<span class="bn-m m${i}">${capa(m)}</span>`).join("")}<div class="bn-pp">${d.total===1?"Chegou":"Chegaram"}<b>${fmt(d.total)}</b>${d.total===1?"meme":"memes"}</div>`,ic:"home",bt:"Ver os recém-chegados",cam:()=>"Página inicial › Recém-chegados ao céu",vai:rolar(".pn-ceu","/")},
  // tudo o que mudou e não coube nas outras telas: uma lista curta, cada linha leva até a novidade
  mais:{t:d=>`E mais ${d.mais.length} mudanças`,p:"Toque em uma para ver onde ela fica.",lista:d=>`<ul class="bn-ms" tabindex="0" aria-label="Outras mudanças">${d.mais.filter(k=>TELAS[k]).map(k=>`<li><button type="button" data-mais="${k}"><i>${I(TELAS[k].ic)}</i><span>${val(TELAS[k].t,d)}</span><u aria-hidden="true">›</u></button></li>`).join("")}</ul>`},
  volta:{t:"Crie sua conta e guarde tudo",p:"Com ela você joga valendo XP, coleciona figurinhas e ainda ganha um pacote ao entrar.",cena:conta,ic:"login",bt:"Entrar com o Discord",vai:()=>openLogin(),fim:"Agora não"},
  // ---- novidades (as chaves são as do common.js) ----
  "gatinho-novo":{g:"Conta",t:"Seu gatinho está de cara nova",p:"Ele foi todo redesenhado e agora tem 12 expressões: feliz, bravo, apaixonado e muito mais. Também chegaram fundos novos.",r:"Desenho novo, 12 expressões para escolher e mais cores de fundo.",
    cena:()=>`<div class="bn-gs">${[1,8,4,5].map(e=>`<span>${gatoCom(e)}</span>`).join("")}</div>`,mini:()=>`<span class="nv-gt">${gatoCom(1)}</span>`,ic:"edit",bt:"Escolher a expressão",cam:()=>"Seu gatinho › Editar gatinho e apelido",vai:()=>{openSignup();sgTab=4;sgRender()}},
  selos:{g:"Memes",t:"Esconda o que você não quer ver",p:"Escolha os selos, como +18, racismo ou suicídio, e os memes com eles somem para você. Dá para mudar quando quiser.",r:"Escolha os selos (+18, racismo, suicídio e outros) e os memes com eles somem para você.",
    cena:()=>`<div class="bn-fo">${aviso("#c4122f","<b>+18</b>","Conteúdo +18","Escondido para você")}${aviso("#0f7f6c",I("care"),"Suicídio","Escondido para você")}${aviso("#0b72b0",I("eyeoff"),"Mudou de ideia?","É só desmarcar no seu perfil")}</div>`,mini:()=>I("eyeoff"),ic:"eyeoff",bt:"Escolher os selos",cam:()=>"Seu gatinho › Editar perfil / Selos",vai:vaiPara("/perfil.html#selos")},
  "comentar-videos":{g:"Memes",t:"Comente nos vídeos também",p:"Os comentários agora aparecem em cada vídeo, com a cara da rede da época. E dá para editar o que você escreveu.",
    cena:()=>quadro("todos"),mini:()=>I("comment"),ic:"comment",bt:"Escolher um meme",cam:()=>"Abra um vídeo › Comentários",vai:vaiPara("/?ver=todos")},
  creditos:{g:"Memes",t:"Quem fez e quem mandou",p:"A página de cada meme mostra quem publicou o original e em qual rede. E, na linha do tempo, aparece quem mandou o meme para o museu.",r:"A página do meme credita quem publicou o original, e a linha do tempo mostra quem mandou para o museu.",
    cena:()=>quadro("linha"),mini:()=>I("user"),ic:"timeline",bt:"Abrir a linha do tempo",cam:()=>"Na página de cada meme",vai:vaiPara("/linha-do-tempo.html")},
  "tweet-perfil":{g:"Conta",t:"Compartilhe tweets no seu perfil",p:"Gostou de um tweet? Toque em Retweetar e ele vai para o seu perfil.",cena:tweets,mini:()=>I("reblog"),ic:"tweets",bt:"Ver os tweets",cam:()=>"No tweet › Retweetar",vai:vaiPara("/tweets")},
  "tweets-print":{g:"Memes",t:"O print do tweet se lê sozinho",p:"Mandou a imagem de um tweet? O nome, o @, a data e o texto são preenchidos para você. É só conferir.",cena:tweets,mini:()=>I("photo"),ic:"photo",bt:"Mandar um print",cam:()=>menu("Categorias › Tweets"),vai:vaiPara("/tweets")},
  "jogos-ordem":{g:"Jogos",t:"Zapeando agora é o último jogo",p:"No menu dos jogos, a Copa dos Memes veio para o terceiro lugar e o Zapeando foi para o fim da fila.",cena:jogos,mini:"zap",ic:"home",bt:"Ir para os jogos",cam:()=>"Página inicial, depois da linha do tempo",vai:jogar},
  "juizo-3":{g:"Jogos",t:"Juízo Final a cada 3 dias",p:"O veredicto sai mais rápido: agora são 10 memes novos para julgar a cada 3 dias, e não mais uma vez por semana.",cena:jogos,mini:"juizo",ic:"home",bt:"Ir para os jogos",cam:()=>"Página inicial, depois da linha do tempo",vai:jogar},
  "admin-direto":{g:"Memes",t:"Admin agora publica na hora",p:"Clicou em “Enviar meme”, em qualquer página? Ele entra direto no site, sem fila. E você ganha XP e moedas a cada meme e a cada tweet.",r:"O “Enviar meme” do admin entra direto no site. Cada meme vale 25 XP e 25 moedas; cada tweet, 15 XP e 13 moedas.",
    cena:()=>`<div class="bn-ad"><b>O que você ganha por publicação</b><div>${[["send","Meme",25,25],["tweets","Tweet",15,13]].map(([i,n,x,m])=>`<section><h3>${I(i)}${n}</h3><p><i>${I("star")}</i><b>${x}</b> XP</p><p><i class="m">${I("coin")}</i><b>${m}</b> moedas</p></section>`).join("")}</div><small>Vale uma vez por meme ou tweet.</small></div>`,
    mini:()=>I("send"),ic:"send",bt:"Enviar um meme",cam:()=>menu("Enviar meme"),vai:()=>abrirEnviarMeme()},
  tweets:{g:"Memes",t:"Nova categoria: Tweets",p:"Os tweets que marcaram a internet brasileira agora têm um lugar só deles. Clique em um e ele abre com a cara que o Twitter tinha na época.",r:"Os tweets que marcaram a internet brasileira. Clique em um e ele abre com a cara do Twitter da época.",
    cena:tweets,mini:"tweet-aberto",ic:"tweets",bt:"Ver os tweets",cam:()=>menu("Categorias › Tweets"),vai:vaiPara("/tweets")},
  "tweets-enviar":{g:"Memes",t:"Mande um tweet também",p:"Conhece um que marcou a internet? Com 150 XP você já pode mandar. Se o tweet foi apagado e você só tem o print, mande a imagem.",r:"Cole o link do tweet no alto da página dos Tweets e a equipe confere. Só tem o print? Também vale.",
    cena:()=>`<div class="bn-fo">${aviso("#0b72b0",I("link"),"1. Copie o link do tweet","No X, em Compartilhar › Copiar link")}${aviso("#7b2fd1",I("tweets"),"2. Cole na página dos Tweets","O texto, o autor e a data vêm sozinhos")}${aviso("#1a7f4b",CHECK,"3. A equipe confere","Se for aprovado, ele entra e o sininho avisa")}</div>`,
    mini:()=>I("send"),ic:"send",bt:"Mandar um tweet",cam:()=>menu("Categorias › Tweets"),vai:vaiPara("/tweets")},
  "titulo-caps":{g:"Memes",t:"Título sem CAIXA ALTA",p:"Escreveu o título com o capslock ligado? O site avisa, e um toque em “Corrigir título” arruma tudo. Nomes de gente e de lugares continuam com letra maiúscula.",cena:()=>`<div class="bn-fo">${aviso("#b3261e",I("alert"),"LUIZA QUE ESTÁ NO CANADÁ","Em caixa alta não entra")}${aviso("#1a7f4b",CHECK,"Luiza que está no Canadá","Corrigido com um toque")}</div>`,mini:()=>I("edit"),ic:"send",bt:"Enviar um meme",cam:()=>"Enviar meme",vai:()=>abrirEnviarMeme()},
  "menu-app":{g:"Celular",t:"Deixe o menu do app do seu jeito",p:"Escolha os atalhos da barra de baixo e a ordem do menu do lado. O que você não usa fica guardado no “Mais”.",cena:()=>`<div class="bn-fo">${aviso("#0b72b0",I("ajustes"),"Barra de baixo","Troque os quatro atalhos")}${aviso("#1a7f4b",I("menu"),"Menu do lado","Arraste para mudar a ordem")}</div>`,mini:()=>I("ajustes"),ic:"ajustes",bt:"Personalizar",cam:()=>"No app: menu › Personalizar menu",vai:()=>abrirMenuApp()},
  app:{g:"Celular",t:"O Não Salvo virou app",p:"É o melhor jeito de usar o museu no celular: a TV do Zapeando e o álbum abrem em tela cheia, sem a barra do navegador.",r:"O melhor jeito de usar no celular: Zapeando e álbum em tela cheia, sem a barra do navegador.",
    cena:celulares,mini:()=>`<img class="nv-ap" src="/novidades/app-icone.webp" alt="" loading="lazy">`,ic:"phone",bt:()=>noApp()?"Abrir o álbum":podeApp()?"Instalar o app":"Como instalar",cam:()=>noApp()?"Você já está no app":"No celular: Menu › Instalar o app",vai:instalar},
  "busca-erros":{g:"Memes",t:"Errou uma letra? A busca acha",p:"Agora vale em todo lugar: linha do tempo, Memepédia, tweets, versões e perfil. Se não houver nada escrito assim, aparecem os parecidos.",cena:()=>quadro("busca"),mini:"busca",ic:"search",bt:"Abrir a Memepédia",cam:()=>menu("Memepédia"),vai:vaiPara("/memepedia.html")},
  leve:{g:"Celular",t:"O site ficou mais leve",p:"A página do álbum vira sem travar, e celular mais simples desliga sozinho os efeitos pesados.",cena:()=>quadro("album"),mini:"album",ic:"album",bt:"Abrir o álbum",cam:()=>menu("Álbum de figurinhas"),vai:vaiPara("/album.html")},
  "conquistas-19":{g:"Conta",t:"19 conquistas novas",p:"Tem para quem liga a TV, joga e comenta. Algumas você já pode ter ganhado!",r:"Para quem liga a TV, joga, comenta e explora.",cena:emblemas([["tv-canais","rara","Banheira do Gugu"],["copa-campeoes-3","lendaria","Aí Sim, Fomos Surpreendidos"],["ano-dias-7","epica","O Miserável É um Gênio"]]),mini:()=>window.Conquistas?Conquistas.emblema({id:"copa-campeoes-3",raridade:"lendaria"},{tam:74}):I("star"),ic:"star",bt:"Ver as conquistas",cam:()=>"No seu perfil",vai:conquistas},
  redes:{g:"Memepédia",t:"Redes sociais das personalidades",p:"A página de cada pessoa agora mostra os perfis oficiais dela.",cena:pessoas,mini:()=>I("link"),ic:"book",bt:"Conhecer as pessoas",cam:()=>"Memepédia › Pessoas",vai:vaiPara("/memepedia.html#pessoas")},
  pessoas:{g:"Memepédia",t:"Quem é quem nos memes",p:"Cada pessoa ganhou página própria, com todos os memes dela num lugar só.",cena:pessoas,mini:()=>{const l=gente().slice(0,3);return l.length?`<span class="nv-ps">${l.map(p=>Pers.avatar(p)).join("")}</span>`:I("user")},ic:"book",bt:"Conhecer as pessoas",cam:()=>"Memepédia › Pessoas",vai:vaiPara("/memepedia.html#pessoas")},
  versoes:{g:"Memes",t:"Agora os memes têm versões",p:"As versões do mesmo meme agora ficam juntas: o Desumano virou Ema e Mano, e o Tapa na Pantera virou funk. Conhece outra? Mande!",r:"As versões do mesmo meme agora ficam juntas, como o Desumano e o funk do Tapa na Pantera.",
    cena:versoes,mini:()=>`<img src="/novidades/versao-mano.webp" alt="" loading="lazy">`,ic:"photo",bt:"Ver as versões do Desumano",cam:()=>"Abra um meme › Mandar outra versão",vai:vaiPara("/meme/juliette-bbb-desumano")},
  "tv-cheia":{g:"Jogos",t:"Zapeando em tela cheia no computador",p:"A TV de memes agora ocupa o monitor inteiro, com o controle do lado. Aperte Esc para voltar.",cena:()=>quadro("zap"),mini:"zap",ic:"expand",bt:"Ir para o Zapeando",cam:()=>"No canto da TV, o botão de tela cheia",vai:jogar},
  jogos:{g:"Jogos",t:"Quatro jogos novos",p:"Julgue memes, adivinhe o ano, ligue a TV e vote na Copa dos Memes. Dá até para ganhar XP!",r:"Juízo Final, Que ano foi isso?, Zapeando e Copa dos Memes.",cena:jogos,mini:"juizo",ic:"home",bt:"Ir para os jogos",cam:()=>"Página inicial, depois da linha do tempo",vai:jogar},
  todos:{g:"Memes",t:"Todos os memes numa página só",p:"Agora dá para ver o acervo inteiro de uma vez e filtrar por década e categoria.",cena:()=>quadro("todos"),mini:"todos",ic:"categories",bt:"Ver todos os memes",cam:()=>menu("Categorias"),vai:vaiPara("/?ver=todos")},
  ceu:{g:"Memes",t:"Céu novo na página inicial",p:"Nuvens desenhadas de dia, estrelas à noite e fogo lá embaixo, no rodapé.",cena:()=>quadro("topo"),mini:"topo",ic:"home",bt:"Ver o céu",cam:()=>"Página inicial",vai:()=>{if(document.body.classList.contains("home"))scrollTo(0,0);else location.href="/"}},
  envios:{g:"Conta",t:"Acompanhe seus envios",p:"Mandou um meme? Agora você vê se ele está na fila, se entrou no museu ou por que não entrou.",
    cena:()=>`<div class="bn-fo">${aviso("#1a7f4b",CHECK,"Taca-le Pau","Já está no museu")}${aviso("#a85d00",I("clock"),"Vira-lata Caramelo","A equipe está vendo")}${aviso("#b3261e",I("xmark"),"Meme repetido","Já existe no museu")}</div>`,mini:()=>I("send"),ic:"send",bt:"Ver meus envios",cam:()=>"Seu gatinho › Meus envios",vai:()=>abrirMeusEnvios()},
  progresso:{g:"Conta",t:"Veja o seu progresso",p:"Suas moedas, seu XP e quanto falta para o próximo cargo. Agora também no celular.",cena:()=>quadro("perfil"),mini:()=>I("coin"),ic:"coin",bt:"Ver meu progresso",cam:()=>"Suas moedas, no alto da tela",vai:()=>openTestPanel()},
  "ja-rejeitado":{g:"Memes",t:"O site avisa se o meme já foi rejeitado",p:"Cole o link ou escolha a imagem no “Enviar meme”. Se já tentaram mandar e não entrou, você vê o motivo na hora.",cena:()=>`<div class="bn-fo">${aviso("#b3261e",I("alert"),"Esse meme já foi enviado e não entrou","Motivo: Não é brasileiro.")}</div>`,mini:()=>I("alert"),ic:"send",bt:"Enviar um meme",cam:()=>"Enviar meme",vai:()=>abrirEnviarMeme()},
  "nota-pesar":{g:"Memepédia",t:"Nota de pesar para quem partiu",p:"Morreu alguém da Memepédia? Coloque a data do falecimento no cadastro da pessoa e o painel já abre a nota. Ela aparece uma vez para cada visitante.",r:"Coloque a data do falecimento no cadastro da pessoa e o painel já abre a nota.",cena:()=>`<div class="bn-fo">${aviso("#5b2f78",I("edit"),"1. Coloque a data","No cadastro da pessoa")}${aviso("#a8487f",I("photo"),"2. Escolha a foto e os memes","E como tratar: ela ou ele")}${aviso("#a85d00",I("eye"),"3. Veja como vai ficar","Depois é só publicar")}</div>`,mini:()=>I("book"),ic:"book",bt:"Abrir o cadastro",cam:()=>"Área Admin › Personalidades e programas",vai:vaiPara("/seppzone/#personalidades")},
  "recusa-motivos":{g:"Memes",t:"Motivos prontos para rejeitar",p:"Na moderação, escolha o motivo da lista e pronto. O “i” explica cada um, e quem mandar o mesmo meme de novo é avisado.",cena:()=>`<div class="bn-fo">${aviso("#b3261e",I("alert"),"Por que rejeitar?","Não é brasileiro")}${aviso("#b3261e",I("alert"),"Por que rejeitar?","Autopromoção")}</div>`,mini:()=>I("alert"),ic:"check",bt:"Abrir a moderação",cam:()=>"Área Admin › Moderação",vai:vaiPara("/seppzone/#moderacao")},
  sininho:{g:"Conta",t:"O sininho te avisa",p:"Meme aprovado, recado no perfil ou cargo novo: tudo chega no sininho.",cena:()=>`<div class="bn-fo">${aviso("#1a7f4b",CHECK,"Seu meme foi aprovado!","Toque para ver no museu")}${aviso("#0b72b0",I("comment"),"Recado novo no seu perfil","Toque para ler")}</div>`,mini:()=>I("bell"),ic:"bell",bt:"Abrir o sininho",cam:()=>"No alto da tela",vai:sininho},
  "insta-arroba":{g:"Memes",t:"Memes do Instagram com crédito",p:"Cole o link do Instagram e o site descobre sozinho o @ de quem publicou. Ele aparece nos créditos, na página do meme.",cena:()=>quadro("topo"),mini:()=>I("send"),ic:"send",bt:"Enviar um meme",cam:()=>"Enviar meme, com o link do Instagram",vai:()=>abrirEnviarMeme()},
  apagar:{g:"Conta",t:"Apague o que você escreveu",p:"Mudou de ideia? Dá para excluir os seus comentários e recados.",cena:()=>quadro("perfil"),mini:()=>I("comment"),ic:"user",bt:"Ver meu perfil",cam:()=>"No comentário ou no recado",vai:vaiPara("/perfil.html")},
  "envio-versoes":{g:"Memes",t:"Mande o meme com todas as versões",p:"No “Enviar meme”, escolha a imagem e coloque junto as outras versões dela, até 20 de uma vez. Cada uma com o seu nome.",cena:()=>quadro("topo"),mini:()=>I("photo"),ic:"send",bt:"Enviar um meme",cam:()=>"Enviar meme › Imagem › Outras versões",vai:()=>abrirEnviarMeme()},
  perfis:{g:"Conta",t:"Perfis com cara de rede antiga",p:"Escolha o visual, veja quem passou por lá e deixe recado para os amigos.",cena:()=>quadro("perfil"),mini:"perfil",ic:"user",bt:"Ver meu perfil",cam:()=>"Seu gatinho › Ver o meu perfil",vai:vaiPara("/perfil.html")},
  conquistas:{g:"Conta",t:"Conquistas no perfil",p:"Cada uma tem nome de meme, da comum à mítica. Algumas são secretas.",cena:emblemas([["envios-50","mitica","Vira-Lata Caramelo"],["envios-25","lendaria","Carreta Furacão"],["konami","epica","PlayStation!"]]),mini:()=>window.Conquistas?Conquistas.emblema({id:"envios-50",raridade:"mitica"},{tam:74}):I("star"),ic:"star",bt:"Ver minhas conquistas",cam:()=>"No seu perfil",vai:conquistas},
  "bafo-como":{g:"Álbum",t:"Bateu, virou, levou: chegou o bafo",p:"Case suas repetidas, bata no monte e desafie alguém. Quem fizer mais pontos leva as figurinhas do outro que virou. Cada um joga na sua hora!",r:"Case suas repetidas, desafie alguém e leve as figurinhas que virar.",cena:()=>`<div class="bn-qd"><img src="/novidades/bafo.webp" alt=""></div>`,mini:()=>`<img src="/novidades/bafo.webp" alt="" loading="lazy">`,ic:"album",bt:"Ver como se joga",cam:()=>"Álbum › Trocas › Bafo",vai:()=>verBafoTela().then(ok=>ok||(location.href="/album.html?bafo")),propria:()=>verBafoTela()},
  trocas:{g:"Álbum",t:"Troque suas repetidas",p:"Ofereça a figurinha que sobra e receba a que falta, com qualquer pessoa do museu.",cena:()=>quadro("album"),mini:"album",ic:"reblog",bt:"Abrir as trocas",cam:()=>"Álbum › Trocas",vai:vaiPara("/trocas.html")},
  moedas:{g:"Conta",t:"Moedas por participar",p:"Entrar todo dia, votar e comentar agora dá moedas para comprar pacotes.",cena:()=>quadro("album"),mini:()=>I("coin"),ic:"coin",bt:"Ver minhas moedas",cam:()=>"Suas moedas, no alto da tela",vai:()=>openTestPanel()}
};
const total=d=>{const m=typeof MEMES!=="undefined"?MEMES:[],n=m.length+(typeof Tweets!=="undefined"?Tweets.daCategoria("Tweets",m).length:0);return n>=100?`: mais de ${fmt(Math.floor(n/100)*100)}`:""};
const val=(x,d)=>typeof x==="function"?x(d):x||"";
const ceu=x=>`<div class="bn-ceu" aria-hidden="true"><div class="bn-rs"></div><div class="bn-n a"></div><div class="bn-n b"></div>${x}<div class="bn-n c"></div><div class="bn-nf"></div></div>`;
const X=`<button type="button" class="bn-x" data-nsp-x aria-label="Fechar">✕</button>`;

/** O pop-up: o = { tipo: "tour" | "volta" | "novas", telas: [...], marcar: [...], dados } (novidadesEscolher, no common.js). */
function abrir(o){
  const L=o.telas.filter(k=>TELAS[k]),d=o.dados||{},tour=o.tipo==="tour";if(!L.length)return;let i=0;
  // novidade com tela própria (a que explica o bafo) abre sozinha, inteira; as outras que a pessoa não viu ficam para outro dia
  const pr=o.tipo==="novas"&&!o.sem&&L.find(k=>TELAS[k].propria);if(pr){TELAS[pr].propria().then(ok=>ok||abrir({...o,sem:1}));return}
  marcarNovidades(o.marcar||L);
  if(L.some(k=>k==="pessoas"||k==="redes")&&typeof Pers!=="undefined"&&!gente().length)Pers.carregar().then(()=>{if(m.classList.contains("open")&&/^(pessoas|redes)$/.test(L[i]))pintar()});
  const m=nspAbrir("bnPop","bn",`${X}<div class="bn-tela" aria-live="polite"></div>
    <div class="bn-pe"><button type="button" class="bn-vo"></button><div class="bn-pts" aria-hidden="true">${L.map(()=>"<i></i>").join("")}</div><button type="button" class="bn-px"></button></div>
    ${tour?"":`<div class="bn-mais"><button type="button" class="bn-lk" data-todas>Ver todas as novidades</button><button type="button" class="bn-lk" data-off>Não mostrar novamente as novidades</button></div>`}`);
  const $=s=>m.querySelector(s),tela=$(".bn-tela"),px=$(".bn-px"),vo=$(".bn-vo");
  const pintar=()=>{const k=L[i],t=TELAS[k],ult=i===L.length-1,cam=val(t.cam);
    tela.classList.toggle("com-lista",!!t.lista);
    if(t.lista){tela.innerHTML=`${ceu("")}<div class="bn-tx"><span class="bn-selo">Boas novas</span><h2 id="bnPop-t">${val(t.t,d)}</h2><p>${val(t.p,d)}</p>${t.lista(d)}</div>`;tela.querySelectorAll("[data-mais]").forEach(b=>b.onclick=()=>{nspFechar("bnPop");TELAS[b.dataset.mais].vai()})}
    else tela.innerHTML=`${ceu(t.cena(d))}<div class="bn-tx"><span class="bn-selo">${tour?"Conheça o museu":"Boas novas"}</span><h2 id="bnPop-t">${val(t.t,d)}</h2><p>${val(t.p,d)}</p><button type="button" class="bn-ir" data-bn-ir>${I(t.ic)}${val(t.bt)}</button><small class="bn-cam">${cam}</small></div>`;
    m.querySelectorAll(".bn-pts i").forEach((e,j)=>e.classList.toggle("on",j===i));$(".bn-pts").hidden=L.length<2;
    px.textContent=ult?t.fim||"Entendi!":"Próxima";vo.textContent=i?"Voltar":"Pular";vo.style.visibility=!i&&L.length<2?"hidden":"";
    if(!tour)$("[data-todas]").hidden=!ult;
    if(!t.lista)$("[data-bn-ir]").onclick=()=>{nspFechar("bnPop");t.vai()}};
  const mover=s=>{if(i+s<0||i+s>=L.length)return nspFechar("bnPop");i+=s;pintar()};
  px.onclick=()=>mover(1);vo.onclick=()=>mover(-1);
  if(!tour){$("[data-todas]").onclick=()=>{nspFechar("bnPop");lista()};$("[data-off]").onclick=()=>{nspFechar("bnPop");desligarNovidades(true);combinado()}}
  const cx=$(".bn");cx.onkeydown=e=>{if(e.key==="ArrowRight"&&i<L.length-1)mover(1);else if(e.key==="ArrowLeft"&&i)mover(-1)};
  let x0=null,y0=0;cx.addEventListener("touchstart",e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
  cx.addEventListener("touchend",e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4&&(dx>0?i>0:i<L.length-1))mover(dx<0?1:-1)},{passive:true});
  pintar();cx.tabIndex=-1;cx.focus({preventScroll:true})}

// aviso depois do "Não mostrar novamente", com volta para quem clicou sem querer
function combinado(){document.querySelector(".bn-ok")?.remove();const e=document.createElement("div");e.className="bn-ok";e.setAttribute("role","status");
  e.innerHTML=`<span>Combinado! As novidades não abrem mais sozinhas. Elas ficam no rodapé, em “Novidades”.</span><button type="button">Desfazer</button>`;
  const t=setTimeout(()=>e.remove(),9000);e.querySelector("button").onclick=()=>{clearTimeout(t);e.remove();desligarNovidades(false);toast("Pronto, as novidades voltam a aparecer.")};document.body.appendChild(e)}

const MES=["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"],MESG=["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
const GRUPOS=["Todas","Jogos","Memes","Memepédia","Álbum","Conta","Celular"];
/** A lista do rodapé: tudo desde 1º de dezembro de 2026, do mais novo para o mais antigo, com os memes que entraram em cada dia. */
async function lista(){
  let g="Todas",d=null;const vistas=novidadesVistas(),temConta=!!(SESSAO&&SESSAO.usuario);
  const m=nspAbrir("nvPop","bn nv",`${X}${ceu("")}<div class="nv-h"><h2 id="nvPop-t">Novidades</h2><p>Tudo o que mudou no museu, do mais novo para o mais antigo.</p></div>
    <div class="nv-f" role="group" aria-label="Filtrar as novidades">${GRUPOS.map(x=>`<button type="button" data-g="${x}" aria-pressed="${x===g}">${x}</button>`).join("")}</div><div class="nv-l" tabindex="0" role="region" aria-label="Lista de novidades"><p class="nv-car">Carregando…</p></div>
    <div class="nv-sw"><span id="nvSw">Abrir as novidades grandes sozinhas</span><button type="button" role="switch" aria-labelledby="nvSw" aria-checked="${!novidadesDesligadas()}"><i></i></button></div>`);
  const cx=m.querySelector(".nv-l"),sw=m.querySelector(".nv-sw button");
  sw.onclick=()=>{const on=sw.getAttribute("aria-checked")!=="true";sw.setAttribute("aria-checked",on);desligarNovidades(!on)};
  const pintar=()=>{
    const N=NOVIDADES.filter(([k,dia,,,pede,adm])=>TELAS[k]&&dia<=hojeBR()&&(!adm||nsEhAdmin())&&(!pede||d&&d.tem&&d.tem[pede])&&(g==="Todas"||TELAS[k].g===g)),memes=Object.fromEntries((g==="Todas"||g==="Memes")&&d?d.dias.map(x=>[x.dia,x.n]):[]);
    const dias=[...new Set([...N.map(x=>x[1]),...Object.keys(memes)])].sort().reverse(),h=hojeBR();
    cx.innerHTML=dias.map(dia=>{const [,mm,dd]=dia.split("-").map(Number),n=memes[dia],l=N.filter(x=>x[1]===dia);
      return `<section class="nv-d" aria-label="${dd} de ${MESG[mm-1]}"><div class="nv-dt${l.length?"":" so"}" aria-hidden="true"><b>${dd}</b> ${MES[mm-1]}</div><div>${n?`<button type="button" class="nv-m" data-dia="${dia}" aria-expanded="false">${I("new")}<span>${dia===h?`Hoje, até agora: ${fmt(n)}`:fmt(n)} ${n===1?"meme novo":"memes novos"}</span><u aria-hidden="true">▾</u></button><div class="nv-g" hidden></div>`:""}${l.map(([k,,,conta])=>{const t=TELAS[k],mi=t.mini;
        return `<div class="nv-i"><span class="nv-im${typeof mi==="string"?"":" des"}" aria-hidden="true">${typeof mi==="string"?`<img src="${print(mi)}" alt="" loading="lazy">`:mi()}</span><div>${vistas.has(k)||conta&&!temConta?"":'<em class="nova">Nova</em>'}${conta&&!temConta?'<em>Precisa de conta</em>':""}<h3>${val(t.t,d)}</h3><p>${t.r||val(t.p,d)}</p></div><button type="button" data-ir="${k}" aria-label="${E(t.bt)}">${conta&&!temConta?"Entrar":"Ver"}</button></div>`}).join("")}</div></section>`}).join("")||`<p class="nv-car">Nada por aqui ainda.</p>`};
  m.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>{g=b.dataset.g;m.querySelectorAll("[data-g]").forEach(x=>x.setAttribute("aria-pressed",x===b));pintar();cx.scrollTop=0});
  cx.onclick=async e=>{const ir=e.target.closest("[data-ir]"),b=e.target.closest("[data-dia]");
    if(ir){const k=ir.dataset.ir,conta=NOVIDADES.find(x=>x[0]===k)[3];nspFechar("nvPop");return conta&&!temConta?openLogin():TELAS[k].vai()}
    if(!b)return;const cg=b.nextElementSibling,abre=cg.hidden;cg.hidden=!abre;b.setAttribute("aria-expanded",abre);if(!abre||cg.dataset.ok)return;
    cg.textContent="Carregando…";try{const r=await Api.novidadesMemes(b.dataset.dia,{silencioso:true});cg.dataset.ok=1;cg.innerHTML=r.itens.map(x=>`<a href="/meme/${encodeURIComponent(x.id)}">${capa(x)}<span>${E(x.titulo)}</span></a>`).join("")}catch(er){cg.textContent="Não deu para carregar. Feche e abra de novo."}};
  try{d=await Api.novidades({silencioso:true})}catch(e){}
  if(typeof Pers!=="undefined"&&!gente().length)try{await Pers.carregar()}catch(e){}
  pintar();marcarNovidades(novidadesDaPessoa(d&&d.tem).map(x=>x[0]))}
window.BoasNovas={abrir,lista,TELAS};
})();
