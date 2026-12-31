// nãotwitter (/tweets e /tweet/<id>): a lista com o visual do Twitter de 2009, a página de cada tweet com o visual do ano dele
// e o formulário: quem tem Banda larga manda para a equipe, admin publica direto e corrige.
renderHeader("tweets",{sub:menuSite()});
renderWallet();
// conquista "Só tuitada Violenta!"
if(window.Conquistas)Conquistas.evento("tweets");
const NT=document.getElementById("nt"),{esc,texto:txt,foto,quando,POMBA}=Tweets;
const POR_VEZ=20,F={ano:"",q:"",perfil:"",apagados:false,n:POR_VEZ};let VIU18=new Set(),FORM=null;
const idDaPagina=()=>{const p=/^\/tweet\/(\d{1,15})\/?$/.exec(location.pathname);return +(p?p[1]:new URLSearchParams(location.search).get("id"))||0};
const ehAdm=()=>!!SESSAO&&SESSAO.papel==="admin"&&!!SESSAO.usuario;
const achar=id=>tweetPorId(id);
const LISTA="/tweets";
const topo=()=>`<div class="nt-topo"><a class="nt-lg" href="${LISTA}">${POMBA}<b>nãotwitter</b></a><nav aria-label="nãotwitter"><a href="${LISTA}" data-ir>Início</a><button type="button" data-sorte>Aleatório</button><button type="button" data-ap aria-pressed="${F.apagados}">Apagados</button></nav></div>`;
const coberto=t=>t.adulto&&!VIU18.has(t.id);
const aviso18=t=>`<div class="nt-18"><i class="cdo-18b" aria-hidden="true">+18</i><p><b>Proibido para menores de 18.</b> Este tweet tem conteúdo adulto.</p><button type="button" data-18="${t.id}">Tenho 18 anos ou mais: ver o tweet</button></div>`;
const imagem=t=>t.imagem?`<a class="nt-im" href="/${esc(t.imagem)}" target="_blank" rel="noopener"><img src="/${esc(t.imagem)}" alt="Imagem do tweet"${t.imagem_largura&&t.imagem_altura?` width="${t.imagem_largura}" height="${t.imagem_altura}"`:""} loading="lazy" decoding="async"></a>`:"";
const carimbo=(t,lista)=>(t.apagado&&!lista?`<em class="nt-car">Apagado, mas não esquecido</em>`:"")+(t.nao_oficial?`<p class="nt-nof">Perfil não oficial: não é a pessoa de verdade.</p>`:"");
// resposta ou discussão: o print inteiro no lugar do texto (o texto vira a descrição da imagem)
const conversa=t=>`<a class="nt-im nt-conv" href="/${esc(t.print)}" target="_blank" rel="noopener"><img data-pe src="/${esc(t.print)}" alt="Print da conversa. ${esc(t.texto)}" loading="lazy" decoding="async"></a>`;
// contexto (opcional): igual ao "Ver resumo" e ao "Ver conversa" do Twitter de 2012, um link que abre a explicação dentro do próprio tweet.
// No texto, linha em branco separa parágrafos e [nome](https://…) vira link
const ABERTOS=new Set();
const LINK_CTX=/\[([^\]\n]{1,120})\]\((https:\/\/[^\s()<>"]+)\)/g;
const textoCtx=s=>s.split(/\n{2,}/).map(p=>`<p>${esc(p).replace(LINK_CTX,'<a href="$2" target="_blank" rel="noopener nofollow">$1</a>').replace(/\n/g,"<br>")}</p>`).join("");
const botaoCtx=t=>t.contexto&&!coberto(t)?`<button type="button" class="nt-cxb" data-ctx="${t.id}" aria-expanded="${ABERTOS.has(t.id)}" aria-controls="ntCx${t.id}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2h12v9H8l-3.500 3v-3H2z"/><path class="r" d="M4.500 5h7M4.500 8h5"/></svg><span>${ABERTOS.has(t.id)?"Ocultar contexto":"Ver contexto"}</span></button>`:"";
const caixaCtx=t=>t.contexto&&!coberto(t)?`<div class="nt-ctx" id="ntCx${t.id}" role="region" aria-label="Contexto do tweet"${ABERTOS.has(t.id)?"":" hidden"}><div><h2>Contexto</h2>${textoCtx(t.contexto)}</div></div>`:"";
function abrirCtx(b){const id=+b.dataset.ctx,on=!ABERTOS.has(id);ABERTOS[on?"add":"delete"](id);b.setAttribute("aria-expanded",on);b.lastElementChild.textContent=on?"Ocultar contexto":"Ver contexto";document.getElementById("ntCx"+id).hidden=!on}
const citado=t=>t.citado?`<blockquote class="nt-cit"><p><b>${esc(t.citado.nome)}</b> <span>@${esc(t.citado.usuario)}</span></p><p>${txt(t.citado)}</p></blockquote>`:"";
const falta=t=>t.tem_imagem&&!t.imagem&&!t.so_print&&t.url&&!t.apagado?`<p class="nt-falta"><span role="status">Buscando o vídeo ou a imagem no X…</span></p>`:"";
// vídeo ou imagem que está no X e não aqui: o tweet oficial incorporado (de graça, sem chave). Ele vem sozinho e, quando chega,
// fica no lugar da nossa versão (que já tem o mesmo texto); se o X não responder, a nossa continua ali. Na lista, só carrega ao chegar perto da tela
const TW_X="https://platform.twitter.com";
function doX(t,chegou,falhou){const id=(/status\/(\d+)/.exec(t.url)||[])[1],d=document.createElement("div");d.className="nt-emb";
  d.innerHTML=`<iframe src="${TW_X}/embed/Tweet.html?dnt=true&lang=pt&id=${id}&theme=${document.documentElement.dataset.theme==="dark"?"dark":"light"}" title="Tweet original de @${esc(t.usuario)}, com o vídeo ou a imagem" allow="fullscreen; encrypted-media" allowfullscreen></iframe>`;
  const f=d.firstChild;addEventListener("message",function ouve(e){if(d.dataset.foi&&!f.isConnected)return removeEventListener("message",ouve);if(e.origin!==TW_X||e.source!==f.contentWindow)return;
    let m=e.data;try{if(typeof m==="string")m=JSON.parse(m)}catch(x){return}const w=m&&m["twttr.embed"],k=w&&String(w.method).replace("twttr.private.",""),h=k==="resize"&&w.params&&w.params[0]&&+w.params[0].height;
    // "results": achou (vem mesmo com o quadro fora da vista); "resize": a altura certa, só depois que ele aparece; "no_results": apagado no X
    if(h>80&&h<3000)f.style.height=Math.ceil(h)+"px";if((k==="results"||h>80)&&!d.dataset.foi){d.dataset.foi=1;chegou&&chegou()}else if(k==="no_results")falhou&&falhou()});
  return d}
function doXNoLugar(t,a){const p=a&&a.querySelector(".nt-falta");if(!p)return;
  const nao=()=>{clearTimeout(to);d.remove();p.innerHTML=`<a href="${esc(t.url)}" target="_blank" rel="noopener nofollow">Ver o vídeo ou a imagem no X ↗</a>`};
  const d=doX(t,()=>{clearTimeout(to);a.classList.add("do-x");p.remove()},nao),to=setTimeout(nao,12000);if(a.matches("li"))p.after(d);else a.append(d)}
const PERTO="IntersectionObserver"in window?new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){PERTO.unobserve(e.target);const t=achar(+e.target.dataset.x);t&&doXNoLugar(t,e.target)}},{rootMargin:"500px 0px"}):null;
const doXNaLista=()=>NT.querySelectorAll("li[data-x]").forEach(l=>{if(l._x)return;l._x=1;if(PERTO)PERTO.observe(l);else doXNoLugar(achar(+l.dataset.x),l)});

// trocou claro/escuro com a página aberta: o quadro do X recarrega no tom novo
new MutationObserver(()=>{const tom=document.documentElement.dataset.theme==="dark"?"dark":"light";NT.querySelectorAll(".nt-emb iframe").forEach(f=>{const u=f.src.replace(/theme=\w+/,"theme="+tom);if(u!==f.src)f.src=u})}).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
// prints claros acompanham o modo escuro (print-escuro.js), onde quer que apareçam na página
const verPrints=()=>PrintEscuro.cuidar([...NT.querySelectorAll("img[data-pe]")].filter(i=>!i._pe));
new MutationObserver(()=>{verPrints();doXNaLista()}).observe(NT,{childList:true,subtree:true});

// ---------- lista ----------
let PARECIDO=false; // a busca só achou por erro de digitação
function filtrados(){let L=F.q?Tweets.buscar(F.q):Tweets.itens;PARECIDO=!!L.parecido;
  if(F.ano)L=L.filter(t=>t.data.startsWith(F.ano));if(F.apagados)L=L.filter(t=>t.apagado);
  if(F.perfil)L=L.filter(t=>t.usuario.toLowerCase()===F.perfil);
  const s=NOVOS?-1:1;return[...L].sort((a,b)=>s*(a.data<b.data?-1:a.data>b.data?1:a.id-b.id))}
// ordem da lista: começa nos mais antigos; o botão troca, e a escolha fica guardada no aparelho
let NOVOS=false;try{NOVOS=localStorage.getItem("ns_tweets_ordem")==="novos"}catch(e){}
const ordemHTML=()=>`<button type="button" class="nt-ord" data-ordem aria-label="Ordem: ${NOVOS?"mais novos":"mais antigos"} primeiro. Trocar para ${NOVOS?"mais antigos":"mais novos"} primeiro" title="Trocar a ordem">${TR('<path d="M7 4v16M3.500 16.500 7 20l3.500-3.500M17 20V4M13.500 7.500 17 4l3.500 3.500"/>')}${NOVOS?"Mais novos":"Mais antigos"}</button>`;
const linha=t=>`<li data-t="${t.id}"${!coberto(t)&&falta(t)?` data-x="${t.id}"`:""}>${foto(t)}<div><p><a class="u" href="${Tweets.link(t)}">${esc(t.usuario)}</a> <span class="nt-fala">${coberto(t)||t.so_print?"":txt(t)}</span></p>${coberto(t)?aviso18(t):t.so_print?conversa(t):citado(t)+imagem(t)+falta(t)}${carimbo(t,true)}
  <small><a href="${Tweets.link(t)}">${quando(t)}</a>${t.apagado?` <em class="nt-car" title="Apagado, mas não esquecido">Apagado</em>`:""}</small><span class="nt-ac">${botaoCtx(t)}${coberto(t)?"":botaoFav(t)}${botaoRt(t)}${t.url&&!t.apagado?`<a href="${esc(t.url)}" target="_blank" rel="noopener nofollow">↗ Original</a>`:""}</span>${caixaCtx(t)}</div></li>`;
// anos: botões na lateral (computador) ou faixa que desliza em cima da lista (celular). O ano escolhido fica à vista
const TELA_ANOS=matchMedia("(max-width:760px)");
function anosHTML(){const N=new Map();for(const t of Tweets.itens){const a=t.data.slice(0,4);N.set(a,(N.get(a)||0)+1)}if(!N.size)return"";
  const b=(a,r,n)=>`<button type="button" data-ano="${a}" aria-pressed="${a===F.ano}" title="${n} tweet${n===1?"":"s"}">${r}</button>`;
  return `<div class="nt-anos" role="group" aria-label="Escolha o ano">${b("","Todos",Tweets.itens.length)}${[...N.keys()].sort().map(a=>b(a,a,N.get(a))).join("")}</div>`}
function pintarAnos(){const e=document.getElementById("ntA");if(!e)return;for(const b of e.querySelectorAll("[data-ano]"))b.setAttribute("aria-pressed",b.dataset.ano===F.ano);centrarAno(true)}
function centrarAno(suave){const e=TELA_ANOS.matches&&document.querySelector("#ntA .nt-anos"),b=e&&e.querySelector('[aria-pressed="true"]');
  if(b)e.scrollTo({left:b.offsetLeft-(e.clientWidth-b.offsetWidth)/2,behavior:suave&&!matchMedia("(prefers-reduced-motion:reduce)").matches?"smooth":"auto"})}
TELA_ANOS.addEventListener("change",()=>{const l=document.getElementById("ntA");if(l&&!FORM)porAnos()});
function porAnos(){const v=document.getElementById("ntA");if(v)v.remove();const h=anosHTML();if(!h)return;
  if(TELA_ANOS.matches)document.getElementById("ntL").insertAdjacentHTML("beforebegin",`<div id="ntA">${h}</div>`);
  else NT.querySelector('.nt-lado label[for="ntQ"]').insertAdjacentHTML("beforebegin",`<div id="ntA"><h2>Escolha o ano</h2>${h}</div>`);centrarAno()}
function corpoLista(){const L=filtrados(),v=L.slice(0,F.n);
  const filtro=[F.perfil&&"@"+F.perfil,F.apagados&&"apagados",F.q&&`“${F.q}”`].filter(Boolean).concat(F.ano&&(F.perfil||F.apagados||F.q)?F.ano:[]).join(" · ");
  return `${filtro?`<div class="nt-cab"><p class="nt-fil">${PARECIDO&&L.length?"Nada escrito assim. ":""}${L.length} tweet${L.length===1?"":"s"}${PARECIDO&&L.length?(L.length===1?" parecido":" parecidos"):""}: ${esc(filtro)} <button type="button" data-limpar>ver todos</button></p>${L.length>1?ordemHTML():""}</div>`:L.length?`<div class="nt-cab"><h2>${F.ano?"Tweets de "+F.ano:"Todos os tweets"}</h2><span>${L.length} tweet${L.length===1?"":"s"}</span>${L.length>1?ordemHTML():""}</div>`:""}
    ${v.length?`<ol>${v.map(linha).join("")}</ol>${L.length>v.length?`<button type="button" class="nt-bt nt-mais" data-mais>mais</button>`:""}`:`<p class="nt-nada">${Tweets.itens.length?"Nenhum tweet aqui.":Tweets.chegou?"Ainda não tem nenhum tweet. Mande o primeiro!":"Não deu para carregar os tweets agora. Recarregue a página."}</p>`}`}
function lateral(){const I=Tweets.itens,P=new Map();for(const t of I){const k=t.usuario.toLowerCase(),x=P.get(k)||{u:t.usuario,n:0};x.n++;P.set(k,x)}
  const top=[...P.values()].sort((a,b)=>b.n-a.n||a.u.localeCompare(b.u)).slice(0,6),n=I.filter(t=>t.apagado).length;
  return `<aside class="nt-lado"><div class="nt-eu"><img src="/avatar-ns.png" alt="" width="48" height="48"><div><b>naosalvo</b>museu dos tweets</div></div>
    <dl class="nt-num"><div><dd>${I.length}</dd><dt>tweet${I.length===1?"":"s"}</dt></div><div><dd>${P.size}</dd><dt>${P.size===1?"perfil":"perfis"}</dt></div><div><dd>${n}</dd><dt>apagado${n===1?"":"s"}</dt></div></dl>
    <label for="ntQ">Pesquisar</label><input id="ntQ" type="search" placeholder="palavra ou @perfil" autocomplete="off" value="${esc(F.q)}">
    ${top.length?`<h2>Quem mais aparece</h2><ul>${top.map(x=>`<li><button type="button" data-perfil="${esc(x.u.toLowerCase())}">@${esc(x.u)}</button> ${x.n}</li>`).join("")}</ul>`:""}</aside>`}
function pintarLista(){
  document.title="nãotwitter: os tweets que marcaram a internet · NÃO SALVO";
  NT.innerHTML=topo()+`<div class="nt-cx"><section class="nt-meio" aria-labelledby="ntT"><h1 id="ntT">O que estava acontecendo?</h1><div id="ntForm">${caixaHTML()}</div><div id="ntL">${corpoLista()}</div></section>${lateral()}</div>`;
  porAnos();  ligarCaixa();lerVotosDaLista();const q=document.getElementById("ntQ");let to=0;q.oninput=()=>{clearTimeout(to);to=setTimeout(()=>{F.q=q.value.trim();F.n=POR_VEZ;repintar()},150)}}
function repintar(){const l=document.getElementById("ntL");if(l){l.innerHTML=corpoLista();pintarAnos();lerVotosDaLista()}}

// ---------- página do tweet, com o visual do ano dele ----------
// até maio de 2012: texto em cima e perfil embaixo, sem @; depois, o @ e os botões, com a estrela até outubro de 2015 e o coração em seguida
// a data leva ao tweet original, como no Twitter
const dataLink=t=>t.url&&!t.apagado?`<a href="${esc(t.url)}" target="_blank" rel="noopener nofollow" title="Abrir o tweet original no X">${quando(t)} ↗</a>`:quando(t);
const eraDe=t=>t.data<"2012-06-01"?"antigo":t.data<"2015-11-01"?"estrela":"coracao";
const TR=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC={resp:TR('<path d="M10 8V4L3 11l7 7v-4c5 0 8 1.500 11 5-.5-6-4-11-11-11z"/>'),rt:TR('<path d="M4 9l3-3 3 3M7 6v9a2 2 0 0 0 2 2h5M20 15l-3 3-3-3M17 18V9a2 2 0 0 0-2-2h-5"/>'),
  estrela:TR('<path d="m12 3.500 2.600 5.500 6 .8-4.400 4.200 1.100 6L12 17.100 6.700 20l1.100-6L3.400 9.800l6-.8z"/>'),coracao:TR('<path d="M12 20s-7.500-4.600-7.500-10A4.200 4.200 0 0 1 12 7.300 4.200 4.200 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z"/>')};
// Curtir (estrela ou coração) é o voto do site, com a conta da pessoa: id "tweet-<id>" em /api/votos. Retweetar abre o compartilhar.
// Responder só existe no tweet original. Até maio de 2012 os três eram links pequenos, escritos, no pé do tweet.
const VOTO={};
const votoDe=t=>VOTO[t.id]||(VOTO[t.id]={up:0,down:0,eu:0,veio:false});
function acoes(t){const era=eraDe(t),v=votoDe(t),antigo=era==="antigo",on=v.eu===1,fav=era==="coracao"?["Curtir","Curtiu"]:["Favoritar","Favorito"],n=v.up>0?`<span class="n">${fmt(v.up)}</span>`:"";
  const resp=t.url&&!t.apagado?`<a href="${esc(t.url)}" target="_blank" rel="noopener nofollow" aria-label="Responder no X" title="Responder no X">${IC.resp}${antigo?"<span>Responder</span>":""}</a>`:"";
  const rt=`<button type="button" data-comp="${t.id}" aria-haspopup="menu" aria-label="Retweetar: compartilhar este tweet" title="Retweetar">${IC.rt}${antigo?"<span>Retweetar</span>":""}</button>`;
  const cur=`<button type="button" class="fav" data-fav="${t.id}" aria-pressed="${on}" aria-label="${fav[0]}${v.up?`, ${v.up} ${v.up===1?"pessoa":"pessoas"}`:""}" title="${on?"Desfazer":fav[0]}">${IC[era==="coracao"?"coracao":"estrela"]}${antigo?`<span>${fav[on?1:0]}</span>`:""}${n}</button>`;
  return `<div class="bts">${antigo?cur+rt+resp:resp+rt+cur}</div>`}
// os mesmos botões na lista, sempre com a palavra ao lado
const botaoFav=t=>{const c=eraDe(t)==="coracao",v=votoDe(t),on=v.eu===1,p=c?["Curtir","Curtiu"]:["Favoritar","Favorito"];
  return `<button type="button" class="fav${c?" cor":""}" data-fav="${t.id}" aria-pressed="${on}" aria-label="${p[0]}${v.up?`, ${v.up} ${v.up===1?"pessoa":"pessoas"}`:""}" title="${on?"Desfazer":p[0]}">${IC[c?"coracao":"estrela"]}<span>${p[on?1:0]}</span>${v.up>0?`<span class="n">${fmt(v.up)}</span>`:""}</button>`};
const botaoRt=t=>`<button type="button" data-comp="${t.id}" aria-haspopup="menu" aria-label="Retweetar: compartilhar este tweet">${IC.rt}<span>Retweetar</span></button>`;
function pintarNaLista(t){const b=NT.querySelector(`#ntL [data-fav="${t.id}"]`);if(!b)return;const f=b===document.activeElement;b.outerHTML=botaoFav(t);if(f)NT.querySelector(`#ntL [data-fav="${t.id}"]`).focus({preventScroll:true})}
// curtidas dos tweets que estão na lista: um pedido só para todos (o servidor aceita até 60 por vez)
async function lerVotosDaLista(){const L=[...NT.querySelectorAll("#ntL [data-fav]")].map(b=>achar(+b.dataset.fav)).filter(t=>t&&!votoDe(t).veio);
  for(let i=0;i<L.length;i+=60)lerVotos(L.slice(i,i+60))}
function pintarAcoes(t){if(!idDaPagina())return pintarNaLista(t);const b=NT.querySelector(".nt-um .bts");if(!b||idDaPagina()!==t.id)return;const f=b.contains(document.activeElement)&&document.activeElement.matches(".fav");b.outerHTML=acoes(t);if(f)NT.querySelector(".nt-um .fav").focus({preventScroll:true})}
async function lerVotos(L){const K=L.map(t=>"tweet-"+t.id),S=L.map(t=>{const v=votoDe(t);v.veio=true;return v.seq|0});
  const [a,b]=await Promise.all([fetch("/api/votos?ids="+K.join(",")).then(r=>r.ok?r.json():null).catch(()=>null),SESSAO&&SESSAO.usuario?Api.meusVotos(K,{silencioso:true}).catch(()=>null):null]);
  L.forEach((t,i)=>{const v=votoDe(t),k=K[i];if((v.seq|0)!==S[i])return; // votou enquanto carregava: vale a resposta do voto
    if(!a)v.veio=false;const antes=v.up+"/"+v.eu;if(a&&a[k]){v.up=a[k].up|0;v.down=a[k].down|0}if(b&&b[k])v.eu=b[k].v|0;if(antes!==v.up+"/"+v.eu)pintarAcoes(t)})}
async function favoritar(t){if(needAccount("curtir o tweet"))return;const v=votoDe(t),antes={up:v.up,eu:v.eu};if(v.indo)return;v.indo=true;v.seq=(v.seq|0)+1;
  v.eu=antes.eu===1?0:1;v.up=Math.max(0,v.up+(v.eu?1:-1));pintarAcoes(t);
  try{const r=await Api.votar({id:"tweet-"+t.id,v:v.eu},{silencioso:true});v.up=r.up|0;if(r.meu)v.eu=r.meu.v|0;
    if(r.moedas_ganhas>0){toast(`Voto contado · +${r.moedas_ganhas} moeda${r.moedas_ganhas>1?"s":""}`,2800);atualizarCarteira().then(()=>renderWallet()).catch(()=>{})}}
  catch(e){Object.assign(v,antes);if(!e||e.status!==401)toast(e&&e.status===429?"Calma! Muitas ações seguidas. Tente daqui a pouco.":"Não consegui salvar a sua curtida agora.",3000)}
  v.indo=false;pintarAcoes(t)}
function cartaoGrande(t){const era=eraDe(t),cob=coberto(t),corpo=cob?aviso18(t):t.so_print?conversa(t):`<p class="gt">${txt(t)}</p>${citado(t)}${imagem(t)}${falta(t)}`,bts=cob?"":acoes(t),ctx=t.contexto&&!cob?`<div class="nt-cxl">${botaoCtx(t)}</div>${caixaCtx(t)}`:"";
  if(era==="antigo")return `<article class="nt-tw antigo">${corpo}<small>${dataLink(t)}</small>${carimbo(t)}${ctx}${bts}<div class="qm">${foto(t,"g")}<div><b>${esc(t.usuario)}</b><span>${esc(t.nome)}</span></div></div></article>`;
  return `<article class="nt-tw novo ${era}${t.data>="2017-06-15"?" redonda":""}"><div class="qm">${foto(t,"g")}<div><b>${esc(t.nome)}</b><span>@${esc(t.usuario)}</span></div></div>${corpo}<small>${dataLink(t)}</small>${carimbo(t)}${ctx}${bts}</article>`}
function pintarTweet(t){
  const I=Tweets.itens,i=I.indexOf(t),novo=I[i-1],velho=I[i+1],p=t.pessoa&&Pers.achar(t.pessoa);
  document.title=(t.adulto?"Tweet":`“${Tweets.resumo(t,60)}”`)+` de @${t.usuario} · NÃO SALVO`;
  document.querySelector('link[rel="canonical"]').href="https://naosalvo.fishlab.com.br"+Tweets.link(t);
  NT.innerHTML=topo()+`<div class="nt-um"><h1 class="sr-only">Tweet de ${esc(t.nome)}</h1>${cartaoGrande(t)}
    ${t.print&&!t.so_print&&!coberto(t)?`<details class="nt-print"><summary>Ver o print</summary><img data-pe src="/${esc(t.print)}" alt="Print do tweet" loading="lazy"></details>`:""}
    ${(t.categorias||[]).length?`<p class="nt-faixa nt-emcat"><span>Também em:</span>${t.categorias.map(c=>`<a href="/?categoria=${Tweets.dobra(c).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}">${icon(CAT_IC[c]||"star","in")}${esc(c)}</a>`).join("")}</p>`:""}<nav class="nt-faixa" aria-label="Sobre este tweet">${velho?`<a href="${Tweets.link(velho)}">‹ tweet anterior</a>`:""}<a href="${LISTA}">Todos os tweets</a>${novo?`<a href="${Tweets.link(novo)}">próximo tweet ›</a>`:""}
      <span class="nt-sep"></span><button type="button" data-comp="${t.id}">Compartilhar</button>${t.url&&!t.apagado?`<a href="${esc(t.url)}" target="_blank" rel="noopener nofollow">Ver no X</a>`:""}${p?`<a href="/memepedia.html#${esc(p.id)}">${esc(p.nome)} na Memepédia</a>`:""}${t.memes.map(m=>`<a href="/meme/${encodeURIComponent(m.id)}">Meme: ${esc(m.titulo)}</a>`).join("")}<button type="button" data-rem="${t.id}">Pedir remoção</button>
      ${ehAdm()?`<button type="button" data-editar="${t.id}">Corrigir</button><button type="button" data-esconder="${t.id}">Esconder</button>`:""}</nav><div id="ntForm"></div></div>`}
function pintarVazio(){document.title="Tweet não encontrado · NÃO SALVO";NT.innerHTML=topo()+`<div class="nt-um"><article class="nt-tw antigo"><h1 class="gt">Esse tweet não está aqui.</h1><small>Ele pode ter saído do museu, ou o endereço está errado.</small></article><nav class="nt-faixa"><a href="${LISTA}">Todos os tweets</a></nav></div>`}
function pintar(){const id=idDaPagina();if(!id)return pintarLista();const t=achar(id);if(t){pintarTweet(t);if(!coberto(t)){doXNoLugar(t,NT.querySelector(".nt-tw"));lerVotos([t])}}else if(Tweets.chegou)pintarVazio();
  else NT.innerHTML=topo()+`<p class="nt-nada">Não deu para carregar o tweet agora. Recarregue a página.</p>`}

// retweetar / compartilhar: no próprio perfil (com legenda, se quiser), copiar o link, WhatsApp, X e, no celular, a lista de apps do aparelho
let fecharComp=null;
function compartilhar(t,bt){if(fecharComp){const era=fecharComp.bt;fecharComp();if(era===bt)return}
  const url=location.origin+Tweets.link(t),tx=t.adulto?`Tweet de @${t.usuario}`:`“${Tweets.resumo(t,140)}” @${t.usuario}`,q=encodeURIComponent;
  const d=document.createElement("div");d.className="nt-comp";d.setAttribute("role","menu");d.setAttribute("aria-label","Compartilhar o tweet");
  const eu=typeof SESSAO!=="undefined"&&SESSAO&&SESSAO.usuario&&SESSAO.usuario.cadastro_completo!==false?SESSAO.usuario:null;
  d.innerHTML=`<p>Retweetar</p><button type="button" role="menuitem" data-c="perfil" class="nt-cp">${eu&&gatoValido(eu.avatar_gato)?`<span class="nt-gt" aria-hidden="true">${catSVG(eu.avatar_gato)}</span>`:icon("user","in")}<span><b>No meu perfil</b><small>${eu?"Vira uma publicação sua":"Entre para publicar"}</small></span></button>
    <form class="nt-cf" hidden><label for="ntLeg">Quer dizer algo? <small>opcional</small></label><input id="ntLeg" name="leg" maxlength="140" placeholder="Ex.: esse é clássico" autocomplete="off"><div><button type="submit" class="nt-bt">Publicar</button><button type="button" data-volta>Voltar</button></div><p class="nt-err" role="alert"></p></form><p class="nt-cs">Mandar para alguém</p><button type="button" role="menuitem" data-c="link">${icon("link","in")}Copiar o link</button><a role="menuitem" href="https://wa.me/?text=${q(tx+"\n"+url)}" target="_blank" rel="noopener">${icon("comment","in")}WhatsApp</a><a role="menuitem" href="https://x.com/intent/tweet?text=${q(tx)}&url=${q(url)}" target="_blank" rel="noopener">${IC.rt}Postar no X</a>${navigator.share?`<button type="button" role="menuitem" data-c="mais">${icon("share","in")}Mais opções</button>`:""}`;
  document.body.append(d);const r=bt.getBoundingClientRect(),abaixo=r.bottom+6;d.style.left=Math.max(8,Math.min(r.left,document.documentElement.clientWidth-d.offsetWidth-8))+"px";d.style.top=Math.max(8,abaixo+d.offsetHeight>innerHeight-8?r.top-d.offsetHeight-6:abaixo)+"px";
  const f=d.querySelector(".nt-cf"),L=[...d.querySelectorAll("[role=menuitem]")],fora=e=>{if(!d.contains(e.target)&&!bt.contains(e.target))fecharComp&&fecharComp()},rolou=()=>f.hidden&&fecharComp&&fecharComp();
  fecharComp=()=>{d.remove();document.removeEventListener("pointerdown",fora,true);removeEventListener("scroll",rolou);removeEventListener("resize",rolou);bt.removeAttribute("aria-expanded");fecharComp=null};fecharComp.bt=bt;
  document.addEventListener("pointerdown",fora,true);addEventListener("scroll",rolou,{passive:true});addEventListener("resize",rolou);bt.setAttribute("aria-expanded","true");
  d.onkeydown=e=>{const i=L.indexOf(document.activeElement);if(e.key==="Escape"){e.stopPropagation();fecharComp();bt.focus({preventScroll:true})}else if(!f.hidden)return;else if(e.key==="Tab")fecharComp();else if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();L[(i+(e.key==="ArrowDown"?1:L.length-1))%L.length].focus()}};
  const campo=ab=>{f.hidden=!ab;d.classList.toggle("so-form",ab);(ab?f.leg:L[0]).focus({preventScroll:true});
    d.style.left=Math.max(8,Math.min(parseFloat(d.style.left),document.documentElement.clientWidth-d.offsetWidth-8))+"px";
    d.style.top=Math.max(8,Math.min(parseFloat(d.style.top),innerHeight-d.offsetHeight-8,ab&&matchMedia("(pointer:coarse)").matches?84:Infinity))+"px"}; // no toque sobe, para o teclado não cobrir
  f.onsubmit=async e=>{e.preventDefault();const bt=f.querySelector("[type=submit]"),er=f.querySelector(".nt-err");bt.disabled=true;er.textContent="";
    try{await Api.publicar({tweet_id:t.id,legenda:f.leg.value.trim()||undefined},{silencioso:true});if(window.Conquistas)Conquistas.evento("compartilhou");
      if(!d.isConnected)return;f.innerHTML=`<p class="nt-ok" role="status">Publicado no seu perfil!</p><a class="nt-bt" href="/perfil.html?u=${encodeURIComponent(eu.apelido)}#publicacoes">Ver como ficou</a>`;f.querySelector("a").focus({preventScroll:true})}
    catch(x){bt.disabled=false;er.textContent=x&&x.status===429?"Muitas publicações seguidas. Espere um pouco.":(x&&x.erro)||"Não deu para publicar agora. Tente de novo."}};
  d.onclick=async e=>{if(e.target.closest("[data-volta]"))return campo(false);const b=e.target.closest("[role=menuitem]");if(!b)return;
    if(b.dataset.c==="perfil"&&eu)return campo(true);fecharComp();
    if(b.dataset.c==="perfil"){if(typeof openLogin==="function")openLogin("Entre para retweetar no seu perfil.");return}
    if(b.dataset.c==="link"){try{await navigator.clipboard.writeText(url);toast("Link do tweet copiado: "+url,3200)}catch(x){prompt("Copie o link do tweet:",url)}}
    else if(b.dataset.c==="mais"){try{await navigator.share({title:`Tweet de @${t.usuario} · NÃO SALVO`,url})}catch(x){}}};
  L[0].focus({preventScroll:true})}
NT.addEventListener("click",async e=>{const b=e.target.closest("button,[data-ir]");
  // na lista, clicar em qualquer parte do tweet abre a página dele (menos nos botões, links e no contexto; e não ao selecionar texto)
  if(!b){const l=e.target.closest("li[data-t]");if(l&&!e.target.closest("a,.nt-ctx,.nt-18,.nt-emb")&&!String(getSelection())){const u=Tweets.link(achar(+l.dataset.t));if(e.ctrlKey||e.metaKey)open(u,"_blank","noopener");else location.href=u}return}
  const d=b.dataset;
  const lista=()=>{F.n=POR_VEZ;if(idDaPagina()){location.href=LISTA;return}pintarLista()};
  if("ir" in d&&!idDaPagina()){e.preventDefault();Object.assign(F,{ano:"",q:"",perfil:"",apagados:false});lista()}
  else if("sorte" in d){const L=Tweets.itens.filter(t=>t.id!==idDaPagina());if(L.length)location.href=Tweets.link(L[Math.floor(Math.random()*L.length)])}
  else if("ap" in d){if(idDaPagina()){location.href=LISTA+"?apagados=1";return}F.apagados=!F.apagados;lista()}
  else if("ano" in d){F.ano=d.ano;F.n=POR_VEZ;repintar();const n=NT.querySelector(`[data-ano="${d.ano}"]`);n&&n.focus({preventScroll:true})}
  else if("ordem" in d){NOVOS=!NOVOS;try{localStorage.setItem("ns_tweets_ordem",NOVOS?"novos":"antigos")}catch(e){}F.n=POR_VEZ;repintar();const n=NT.querySelector("[data-ordem]");n&&n.focus({preventScroll:true})}
  else if("perfil" in d){F.perfil=d.perfil;F.n=POR_VEZ;repintar();document.getElementById("ntL").scrollIntoView({block:"nearest"})}
  else if("limpar" in d){Object.assign(F,{q:"",perfil:"",ano:"",apagados:false});lista()}
  else if("mais" in d){const n=F.n;F.n+=POR_VEZ;repintar();const a=NT.querySelectorAll("#ntL ol>li")[n];a&&a.querySelector("a").focus({preventScroll:true})}
  else if(d["18"]){VIU18.add(+d["18"]);if(idDaPagina())pintar();else repintar()}
  else if(d.ctx)abrirCtx(b);
  else if(d.comp)compartilhar(achar(+d.comp),b);
  else if(d.fav)favoritar(achar(+d.fav));
  else if(d.rem){openFeedback("remocao");const m=document.getElementById("fbMsg");if(m&&!m.value)m.value=`Tweet: ${location.origin}/tweet/${d.rem}\nMotivo: `}
  else if(d.editar)abrirForm({editar:achar(+d.editar)});
  else if(d.esconder){if(b.dataset.certo){b.disabled=true;try{await Api.tweetCorrigir(+d.esconder,{status:"oculto"});toast("Tweet escondido.");await Tweets.carregar(true);location.href=LISTA}catch(x){b.disabled=false;toast((x&&x.erro)||"Não deu para esconder agora.")}}
    else{b.dataset.certo=1;b.textContent="Esconder mesmo?";setTimeout(()=>{if(b.isConnected){delete b.dataset.certo;b.textContent="Esconder"}},4000)}}});

// ---------- formulário ----------
const caixaHTML=()=>`<form class="nt-caixa" id="ntCx"><label class="sr-only" for="ntU">Link do tweet</label><textarea id="ntU" rows="2" maxlength="500" placeholder="Cole aqui o link de um tweet que marcou a internet…"></textarea>
  <div class="nt-env"><span>Só tem o print? <button type="button" id="ntPr">Mande a imagem</button></span><button class="nt-bt" type="submit">enviar</button></div><p class="nt-err" id="ntUe" role="alert"></p></form>`;
function podeEnviar(){
  if(needAccount("enviar um tweet"))return false;if(ehAdm())return true;
  if(typeof economiaPronta==="function"&&!economiaPronta("enviar um tweet"))return false;
  if(nivelPatente()<1&&!nsEhAdmin()){document.getElementById("ntUe").textContent=`Enviar tweets é a partir da patente ${RANKS[1].name}: você precisa de ${fmt(RANKS[1].xp)} XP e tem ${fmt(ECO.xp)}.`;return false}
  return true}
const LINK_X=/^(?:https?:\/\/)?(?:www\.|mobile\.|m\.)?(?:x|twitter)\.com\/(?:#!\/)?(\w{1,15})\/status(?:es)?\/(\d{1,25})/i;
function ligarCaixa(){const f=document.getElementById("ntCx"),u=document.getElementById("ntU"),er=document.getElementById("ntUe");if(!f)return;
  const vai=()=>{const v=u.value.trim(),m=LINK_X.exec(v);er.textContent="";if(!m){er.textContent="Cole o link de um tweet, como x.com/perfil/status/123.";return}
    if(podeEnviar())abrirForm({link:`https://x.com/${m[1]}/status/${m[2]}`})};
  f.onsubmit=e=>{e.preventDefault();vai()};u.addEventListener("paste",()=>setTimeout(()=>{if(LINK_X.test(u.value.trim()))vai()},0));
  u.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();vai()}});
  document.getElementById("ntPr").onclick=()=>{er.textContent="";if(podeEnviar())abrirForm({print:true})}}

// imagem escolhida, colada ou arrastada: vira WebP aqui (a foto do perfil, quadrada e pequena) e vai para o servidor
async function preparar(f,quadrada,print){
  if(!/^image\//.test(f.type||"")&&!/\.(heic|heif|avif)$/i.test(f.name||""))throw{erro:"Esse arquivo não é uma imagem."};
  if(f.size>40*1048576)throw{erro:"Imagem grande demais (máx. 40 MB)."};
  const i=new Image(),u=URL.createObjectURL(f);try{await new Promise((ok,no)=>{i.onload=ok;i.onerror=()=>no({erro:"Não consegui abrir essa imagem. Tente outro arquivo."});i.src=u})}finally{URL.revokeObjectURL(u)}
  const W=i.naturalWidth,H=i.naturalHeight,c=document.createElement("canvas"),g=c.getContext("2d");
  if(quadrada){const l=Math.min(W,H),s=c.width=c.height=Math.min(200,l);g.drawImage(i,(W-l)/2,(H-l)/2,l,l,0,0,s,s)}
  else{const k=Math.min(1,2000/Math.max(W,H));c.width=Math.max(1,Math.round(W*k));c.height=Math.max(1,Math.round(H*k));g.drawImage(i,0,0,c.width,c.height);if(print)PrintEscuro.semCurtidores(c)}
  for(const t of["image/webp","image/jpeg"]){const b=await new Promise(ok=>c.toBlob(ok,t,.92));if(b&&b.type===t)return b}
  throw{erro:"Não consegui preparar a imagem."}}
/** Campo de imagem: { caminho, largura, altura } em d[k]. Aceita arquivo, arrastar e colar. */
function campoImagem(cx,k,d,o){
  const id="ntI"+k;let vez=0,minha=false; // minha: a pessoa escolheu a imagem (o recorte automático do print não mexe nela)
  const pinta=(msg,erro)=>{const v=d[k];cx.innerHTML=`<label for="${id}">${o.rotulo}</label><div class="nt-dz${o.grande?" gr":""}" tabindex="-1">${v&&v.caminho?`<img src="/${esc(v.caminho)}" alt="${o.rotulo}">`:k==="foto"?foto({},"g"):TR('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.500" cy="9.500" r="1.600"/><path d="m4 18 5-5 3 3 4-5 4 5"/>')}
      <span>${o.dica}</span><span class="nt-dzb"><label class="nt-bt" for="${id}">${v&&v.caminho?"Trocar":o.botao}</label>${v&&v.caminho&&!o.obrigatorio?`<button type="button" class="nt-tira">Tirar</button>`:""}</span><input type="file" id="${id}" accept="image/*" class="sr-only"></div><p class="nt-err${erro?"":" ok"}" id="ntE-${o.campo||k}" role="status">${esc(msg||"")}</p>`;
    const z=cx.querySelector(".nt-dz");cx.querySelector("input").onchange=e=>{const f=e.target.files[0];f&&manda(f)};const x=cx.querySelector(".nt-tira");if(x)x.onclick=()=>{d[k]=null;minha=false;pinta();o.mudou&&o.mudou()};
    z.ondragover=e=>{e.preventDefault();z.classList.add("on")};z.ondragleave=()=>z.classList.remove("on");z.ondrop=e=>{e.preventDefault();z.classList.remove("on");const f=e.dataTransfer.files[0];f&&manda(f)}};
  async function manda(f,auto){const eu=++vez;minha=!auto;if(o.ler)o.ler(f);pinta("Preparando a imagem…");d.indo=(d.indo||0)+1;
    try{const r=await Api.enviarImagem(await preparar(f,k==="foto",k==="print"),{silencioso:true});if(eu!==vez)return;d[k]={caminho:r.caminho,largura:r.largura,altura:r.altura};pinta(auto?"✂ Recortamos a imagem do print. Confira se ficou certa.":"Imagem pronta ✔");o.mudou&&o.mudou()}
    catch(e){if(eu===vez)pinta((e&&e.erro)||"Não consegui enviar a imagem. Tente de novo.",true)}finally{d.indo--}}
  cx.colar=f=>manda(f);cx.recorte=f=>{if(minha)return;if(f)return manda(f,true);vez++;d[k]=null;pinta()};pinta()}
document.addEventListener("paste",e=>{if(!FORM)return;const f=[...(e.clipboardData&&e.clipboardData.files||[])].find(x=>/^image\//.test(x.type));if(!f)return;
  e.preventDefault();const z=document.activeElement&&document.activeElement.closest("[data-img]")||FORM.raiz.querySelector(FORM.modo==="print"&&!FORM.d.print?'[data-img="print"]':'[data-img="imagem"]')||FORM.raiz.querySelector('[data-img="foto"]');z&&z.colar&&z.colar(f)});

const TRANCA='<svg class="nt-tr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
// o mesmo tweet já foi mandado e não entrou: o motivo e se ainda dá para enviar
const recusaTxt=(r,pode)=>{const m=String(r.motivo||"").trim();return `<p>${r.parecida?"Um tweet com o mesmo texto já foi enviado e não entrou.":r.meu?"Você já mandou este tweet, e ele não entrou.":"Este tweet já foi enviado e não entrou."} ${m?`Motivo: <b>${esc(m)}${/[.!?…]$/.test(m)?"":"."}</b>`:"A moderação não escreveu o motivo."}</p><p>${pode?"Se agora for diferente, pode enviar. A moderação vai avaliar de novo.":"Por isso não dá para enviar de novo. Se você acha que foi um engano, fale com a equipe."}</p>`};
/** o = { link } | { print: true } | { editar: tweet } */
async function abrirForm(o){
  const raiz=document.getElementById("ntForm"),ed=o.editar||null,modo=ed?ed.modo:o.print?"print":"link",adm=ehAdm();
  const cab=`<h2 id="ntFt" tabindex="-1">${ed?"Corrigir tweet":modo==="print"?"Novo tweet, pelo print":"Novo tweet"}</h2>`;
  const eu=FORM={raiz,modo,d:{foto:null,imagem:null,print:null,memes:[],categorias:[]}},d=eu.d;let x=null;
  await Pers.carregar();if(FORM!==eu)return;
  if(ed){let L=[];try{const r=await fetch("/api/admin/tweets",{credentials:"same-origin"});L=r.ok?(await r.json()).itens:[]}catch(e){}if(FORM!==eu)return;const t=L.find(y=>y.id===ed.id);if(!t){FORM=null;return toast("Não deu para abrir a correção agora.")}
    x={ed:true,trava:t.conferido,nome:t.nome,usuario:t.usuario,texto:t.texto,data:t.data};Object.assign(d,{foto:t.foto_propria&&{caminho:t.foto_propria},imagem:t.imagem&&{caminho:t.imagem,largura:t.imagem_largura,altura:t.imagem_altura},print:t.print&&{caminho:t.print},memes:t.memes,categorias:t.categorias||[],pessoa:t.pessoa,apagado:t.apagado,adulto:t.adulto,precisao:t.precisao,so_print:t.so_print,citado:t.citado,contexto:t.contexto,nao_oficial:t.nao_oficial,tem_imagem:t.tem_imagem,lugar:t.lugar_de})}
  else if(o.link){
    raiz.innerHTML=`<div class="nt-fz"><p class="nt-av ind" role="status"><i class="nt-gira"></i>Buscando os dados do tweet…</p></div>`;
    try{x=await Api.tweetConsultar(o.link,{silencioso:true})}catch(e){if(FORM!==eu)return;if(e&&(e.status===429||e.status===403||e.status===401)){fechar();const er=document.getElementById("ntUe");if(er)er.textContent=e.erro;return}x={achou:false,motivo:"fora_do_ar",usuario:LINK_X.exec(o.link)[1]}}
    if(FORM!==eu)return;
    if(x.ja){FORM=null;raiz.innerHTML=`<div class="nt-fz nt-fim">${POMBA}<h2 tabindex="-1">Esse a gente já tem!</h2><p><a href="/tweet/${x.ja}">Ver o tweet no museu</a> · <button type="button" data-ir>Mandar outro</button></p></div>`;raiz.querySelector("h2").focus();return}
    if(x.na_fila){FORM=null;raiz.innerHTML=`<div class="nt-fz nt-fim">${POMBA}<h2 tabindex="-1">Esse já está com a moderação!</h2><p>Alguém mandou este tweet antes, e ele espera a aprovação. <button type="button" data-ir>Mandar outro</button></p></div>`;raiz.querySelector("h2").focus();return}
    if(x.recusado&&x.recusado.trava&&!adm){FORM=null;raiz.innerHTML=`<div class="nt-fz nt-fim">${POMBA}<h2 tabindex="-1">Esse tweet já foi rejeitado</h2>${recusaTxt(x.recusado,false)}<p><button type="button" data-ir>Mandar outro</button></p></div>`;raiz.querySelector("h2").focus();return}
    if(x.perfil){if(x.perfil.foto)d.foto={caminho:x.perfil.foto};d.pessoa=x.perfil.personalidade_id}
    if(x.citado)d.citado=x.citado}
  const achou=!!(x&&x.achou),fixo=achou||(x&&x.ed&&x.trava),comImagem=modo==="print"||!achou||x.tem_imagem;
  // campo travado (veio do X). O nome e o texto, a equipe pode corrigir
  const campo=(k,rot,v,h,corrige)=>{const tr=fixo||(k==="usuario"&&!!(x&&x.usuario)&&!ed);return `<div class="nt-c"><label for="ntF-${k}">${rot}</label><div class="nt-in${tr?" tr":""}">${h(tr?" readonly":"",esc(v||""))}${tr?TRANCA:""}</div>${tr&&corrige&&adm?`<button type="button" class="nt-corr" data-corr="${k}">Corrigir</button>`:""}<p class="nt-err" id="ntE-${k}"></p></div>`};
  const inp=(k,at="")=>(ro,v)=>`<input id="ntF-${k}" name="${k}" value="${v}" autocomplete="off"${ro} aria-describedby="ntE-${k}"${at}>`;
  raiz.innerHTML=`<form class="nt-fz" id="ntF" novalidate aria-labelledby="ntFt">${cab}
    ${o.link?`<p class="nt-lk">${esc(o.link.replace("https://",""))}</p>`:""}
    ${achou?`<p class="nt-av ok" role="status">✓ Dados do tweet encontrados.${x.tem_imagem?" Ele tem vídeo ou imagem: o site mostra sozinho, direto do X.":""}</p>`:o.link?`<p class="nt-av al" role="status">${x.motivo==="nao_existe"?"Não achamos este tweet. Ele pode ter sido apagado, ou o perfil é fechado.":"O X não respondeu agora."} Preencha à mão.</p>`:""}
    ${modo==="print"?`<div data-img="print"></div><p class="nt-av" id="ntLeu" role="status" hidden></p>`:""}
    <div id="ntAntes" role="status"></div>
    <div class="nt-2">${campo("nome","Nome no perfil",x&&x.nome,inp("nome",' maxlength="80"'),true)}${campo("usuario","@ do perfil",x&&x.usuario,inp("usuario",' maxlength="16" autocapitalize="none" spellcheck="false"'))}</div>
    ${campo("texto","Texto do tweet",x&&x.texto,(ro,v)=>`<textarea id="ntF-texto" name="texto" rows="3" maxlength="4000"${ro} placeholder="Do jeitinho que foi escrito" aria-describedby="ntE-texto">${v}</textarea>`,true)}
    ${achou&&!x.data?`<div class="nt-c"><label for="ntF-data">Data</label><div class="nt-in"><input id="ntF-data" name="data" type="date" min="2006-03-21"></div><p class="nt-err" id="ntE-data"></p></div>`:campo("data","Data",x&&x.data,inp("data",' type="date" min="2006-03-21"'))}
    <details class="nt-citf"${d.citado||x&&x.citado_faltou?" open":""}><summary>${x&&x.citado?"Este tweet comenta outro: já achamos qual":"Este tweet comenta outro? Escreva o tweet citado"}</summary>${x&&x.citado_faltou?`<p class="nt-av al" role="status">Ele comenta um tweet de @${esc(x.citado_faltou)}, mas o X não deixa outros sites mostrarem. Se você souber, escreva abaixo o que ele dizia.</p>`:""}<div class="nt-2">${[["qnome","Nome",80,"nome"],["qusuario","@",16,"usuario"]].map(([k,r,m,c])=>`<div class="nt-c"><label for="ntF-${k}">${r}</label><input id="ntF-${k}" name="${k}" maxlength="${m}" autocomplete="off" value="${esc(d.citado?d.citado[c]:"")}"></div>`).join("")}</div><div class="nt-c"><label for="ntF-qtexto">Texto do tweet citado</label><textarea id="ntF-qtexto" name="qtexto" rows="2" maxlength="4000">${esc(d.citado?d.citado.texto:"")}</textarea></div><p class="nt-err" id="ntE-citado"></p></details>
    <details class="nt-citf nt-ctxf"${d.contexto?" open":""}><summary>Precisa de contexto? Conte a história por trás (opcional)</summary><div class="nt-c"><label for="ntF-contexto">Contexto</label><textarea id="ntF-contexto" name="contexto" rows="5" maxlength="1500" aria-describedby="ntCxD ntE-contexto" placeholder="O que a pessoa precisa saber para entender o tweet">${esc(d.contexto||"")}</textarea><p class="nt-lk" id="ntCxD">Aparece no botão “Ver contexto”. Para pôr um link: [nome](https://endereço).</p><p id="ntCxR"></p><p class="nt-err" id="ntE-contexto"></p></div></details>
    ${modo==="print"&&!fixo?`<div class="nt-c"><label for="ntFp">O print mostra a data?</label><select id="ntFp" name="precisao">${[["dia","Sim, o dia certo"],["mes","Só sei o mês e o ano"],["ano","Só sei mais ou menos o ano"]].map(([v,n])=>`<option value="${v}"${(d.precisao||"dia")===v?" selected":""}>${n}</option>`).join("")}</select></div><label class="nt-ck"><input type="checkbox" name="so_print"${d.so_print?" checked":""}><span>É uma resposta ou discussão: mostrar o print inteiro no lugar do texto</span></label>`:""}
    <div data-img="foto"></div>${comImagem?`<div data-img="imagem"></div>`:""}
    <div id="ntPe"></div><p class="nt-err" id="ntE-personalidade_id"></p><div id="ntMe" class="nt-c"></div><div id="ntCa" class="nt-c"></div>
    ${achou?"":`<label class="nt-ck"><input type="checkbox" name="apagado"${d.apagado||(x&&x.motivo==="nao_existe")?" checked":""}><span>O tweet foi apagado (mostra o carimbo “Apagado, mas não esquecido”)</span></label>`}
    <label class="nt-ck"><input type="checkbox" name="adulto" data-cf18${d.adulto?" checked":""}><span>Tem conteúdo +18: nudez, sexo, drogas ou violência forte. Palavrão não conta (fica coberto até a pessoa escolher ver)</span></label>
    <label class="nt-ck"><input type="checkbox" name="nao_oficial"${d.nao_oficial?" checked":""}><span>É um perfil falso ou de humor com o nome de um famoso</span></label>
    <p class="nt-err" id="ntPe0"></p><p class="nt-err" id="ntE-geral" role="alert"></p><div class="nt-env"><button type="button" class="nt-canc">cancelar</button><div class="nt-2b">${adm&&!ed?`<button class="nt-dir" type="submit" data-direto="1">publicar agora, sem aprovação</button>`:""}<button class="nt-bt" type="submit" data-direto="">${ed?"salvar":"enviar para aprovação"}</button></div></div></form>`;
  // já temos, está na fila ou foi rejeitado? No link vem da consulta; no print, confere quando a imagem sobe e quando o @, o texto ou a data mudam
  let ANTES=x&&(x.antes||x.recusado&&{recusado:x.recusado})||null,tC=0,vC=0;
  // o que já está no museu ninguém manda de novo; o que está na fila ou foi rejeitado, a equipe ainda pode
  const travado=()=>!!ANTES&&(ANTES.ja?!ANTES.parecido:!adm&&(ANTES.recusado?ANTES.recusado.trava:!ANTES.parecido));
  function mostraAntes(){const e=document.getElementById("ntAntes");if(!e)return;const a=ANTES;e.innerHTML=!a?"":`<div class="nt-av al nt-antes"><div>${a.ja?`<p><b>${a.parecido?"Parece que esse a gente já tem, com o mesmo texto.":"Esse a gente já tem!"}</b> ${(w=>w&&!w.adulto?`<span class="nt-qual">@${esc(w.usuario)} · ${quando(w)}<br>${esc(Tweets.resumo(w,140))}</span>`:"")(Tweets.itens.find(w=>w.id===+a.ja))}<a href="/tweet/${+a.ja}" target="_blank" rel="noopener">Ver o tweet no museu</a></p>`:a.na_fila?`<p><b>${a.parecido?"Um tweet com o mesmo texto já está com a moderação.":"Esse já está com a moderação!"}</b> Ele espera a aprovação.</p>`:recusaTxt(a.recusado,!travado())}${a.parecido&&!a.recusado?"<p>Se for outro tweet, pode enviar.</p>":""}</div></div>`;
    const tr=travado();e.closest("form").querySelectorAll(".nt-env [type=submit]").forEach(b=>b.disabled=tr);
    // perto do botão: por que ele está travado. O aviso completo fica em cima
    document.getElementById("ntPe0").textContent=tr?a.ja?"Esse tweet já está no museu. Veja o aviso no começo do formulário.":"Esse tweet não pode ser enviado. Veja o aviso no começo do formulário.":"";
    if(a&&!mostraAntes.viu){mostraAntes.viu=true;const r=e.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight)e.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})}if(!a)mostraAntes.viu=false}
  function confere(){if(ed||achou)return;clearTimeout(tC);tC=setTimeout(async()=>{const E=f.elements,eu=++vC,c={usuario:E.usuario.value.trim(),texto:E.texto.value.trim(),data:E.data.value||undefined,url:o.link||undefined,print:d.print&&d.print.caminho||undefined};let r=null;
    if(c.print||c.usuario&&c.texto)try{r=await Api.tweetConferir(c,{silencioso:true})}catch(e){}if(eu!==vC||!f.isConnected)return;ANTES=r&&(r.ja||r.na_fila||r.recusado)?r:null;mostraAntes()},600)}
  const f=document.getElementById("ntF"),IMG={print:{mudou:()=>confere(),rotulo:"Print do tweet",dica:"<b>Cole o print aqui</b> ou arraste. No celular, escolha da galeria.",botao:"Escolher print",grande:true,obrigatorio:true},foto:{rotulo:"Foto do perfil no Twitter",dica:"Fica guardada para os próximos tweets deste @.",botao:"Escolher foto",mudou:()=>pedeFoto()},imagem:{rotulo:"Imagem do tweet"+(achou?" (opcional)":" (se tiver)"),dica:achou?"Com ela aqui, o tweet fica com o visual da época e continua no site mesmo se for apagado do X.":"Cole, arraste ou escolha.",botao:"Escolher imagem"}};
  f.querySelectorAll("[data-img]").forEach(c=>campoImagem(c,c.dataset.img,d,IMG[c.dataset.img]));
  const pe=Pers.campo(document.getElementById("ntPe"),{programa:false,valor:d.pessoa?[d.pessoa]:[],rotulo:"Quem escreveu (página na Memepédia, se tiver)",dica:"O tweet aparece na página dessa pessoa.",aoMudar:()=>{const c=pe&&pe.ler();if(c&&c.length>1)pe.erro("Só uma pessoa escreveu o tweet: tire a outra.");else pe&&pe.erro("")}});
  campoMemes(document.getElementById("ntMe"),d,adm);campoCategorias(document.getElementById("ntCa"),d);
  // sem foto deste @ em nenhum tweet: pede a foto de perfil (dá para seguir sem ela, se a pessoa não tiver). A da Memepédia não entra aqui
  const cxF=f.querySelector('[data-img="foto"]'),pedido=document.createElement("p");pedido.className="nt-av al";pedido.id="ntPedeFoto";let semFoto=false;
  const jaTemos=()=>{const u=f.elements.usuario.value.trim().replace(/^@/,"").toLowerCase();return !!u&&Tweets.itens.some(t=>t.foto&&t.usuario.toLowerCase()===u)},faltaFoto=()=>!d.foto&&!jaTemos();
  function pedeFoto(){if(d.foto){pedido.remove();return}const tem=jaTemos();pedido.className="nt-av "+(tem?"ok":"al");pedido.textContent=tem?"✓ Já temos a foto deste perfil: ela entra sozinha.":"Ainda não temos a foto deste perfil. Coloque a foto que ele usa no Twitter.";if(!pedido.isConnected)cxF.before(pedido)}
  mostraAntes();["usuario","texto","data"].forEach(k=>f.elements[k].addEventListener("input",confere));
  pedeFoto();f.elements.usuario.addEventListener("input",pedeFoto);
  f.querySelectorAll("[data-corr]").forEach(b=>b.onclick=()=>{const i=f.elements[b.dataset.corr];i.readOnly=false;i.closest(".nt-in").classList.remove("tr");i.closest(".nt-in").querySelector(".nt-tr").remove();i.dataset.corrigido=1;b.remove();i.focus()});
  // o print é lido no próprio aparelho e preenche o que estiver em branco (ou o que a leitura anterior colocou); o que a pessoa escreveu fica
  const AUTO={};let lendo=0,LIDO=null;
  const poe=(k,v)=>{const i=f.elements[k];if(!i||i.readOnly||i.value.trim()&&i.value!==AUTO[k])return;if(!v&&!AUTO[k])return;i.value=v||"";AUTO[k]=i.value;i.dispatchEvent(new Event("input",{bubbles:true}))};
  const avisaLeitura=(cls,h)=>{const e=document.getElementById("ntLeu");if(e){e.hidden=false;e.className="nt-av "+cls;e.innerHTML=/^<i/.test(h)?h:`<span>${h}</span>`}};
  async function lerPrint(arq,quer){const eu=++lendo,ok=()=>eu===lendo&&f.isConnected,c=navigator.connection;
    try{if(!window.LerPrint)await new Promise((sim,nao)=>{const s=document.createElement("script");s.src="/ler-print.js?v=20261231zzzzzzemo";s.onload=sim;s.onerror=nao;document.head.append(s)})}catch(e){return ok()&&avisaLeitura("al","Não deu para ler este print. Preencha os campos à mão.")}
    if(!ok()||!LerPrint.da())return;
    if(!quer&&c&&(c.saveData||/2g/.test(c.effectiveType||""))){avisaLeitura("ind",'O site pode ler o print e preencher os campos. Baixa uns 3 MB na primeira vez. <button type="button">Ler o print</button>');document.querySelector("#ntLeu button").onclick=()=>lerPrint(arq,true);return}
    avisaLeitura("ind",'<i class="nt-gira"></i>Lendo o print…');const t=setTimeout(()=>ok()&&avisaLeitura("ind",'<i class="nt-gira"></i>Lendo o print… Na primeira vez demora um pouco mais. Se quiser, já pode ir preenchendo.'),5000);let r=null;
    try{r=await Promise.race([LerPrint.ler(arq,[...new Set(Tweets.itens.map(t=>t.usuario))]),new Promise((_,no)=>setTimeout(()=>no(Error("demorou")),60000))])}catch(e){}clearTimeout(t);if(!ok())return;
    if(!r)return avisaLeitura("al","Não deu para ler este print. Preencha os campos à mão.");
    LIDO=r;const sp=f.elements.so_print;if(sp&&!sp.dataset.mexeu)sp.checked=!!r.conversa;poe("nome",r.nome);poe("usuario",r.usuario);poe("data",r.data);poe("texto",sp&&sp.checked&&r.conversa||r.texto);
    f.querySelector('[data-img="imagem"]').recorte(r.imagem);
    const falta=[["nome","o nome"],["usuario","o @"],["texto","o texto"],["data","a data"]].filter(([k])=>!f.elements[k].value.trim()).map(x=>x[1]);
    avisaLeitura("ok","✓ Lemos o print e preenchemos os campos. <b>Confira antes de enviar</b>: emojis não são lidos, e acentos podem sair errados."+(falta.length?` Falta ${falta.length>1?falta.slice(0,-1).join(", ")+" e "+falta[falta.length-1]:falta[0]}.`:"")+(r.conversa&&sp&&sp.checked?" Parece uma conversa: o print vai aparecer inteiro.":""))}
  if(!ed)IMG.print.ler=x=>lerPrint(x);
  if(f.elements.so_print)f.elements.so_print.addEventListener("change",e=>{e.target.dataset.mexeu=1;if(LIDO&&LIDO.conversa)poe("texto",e.target.checked?LIDO.conversa:LIDO.texto)});
  // outro tweet do mesmo @ já tem contexto: oferece o mesmo
  const cxT=f.elements.contexto,cxR=document.getElementById("ntCxR"),reusa=()=>{const u=f.elements.usuario.value.trim().replace(/^@/,"").toLowerCase(),o=u&&!cxT.value.trim()&&Tweets.itens.find(t=>t.contexto&&t.usuario.toLowerCase()===u);
    cxR.innerHTML=o?`<button type="button" class="nt-corr">Usar o mesmo contexto dos outros tweets de @${esc(o.usuario)}</button>`:"";if(o)cxR.firstChild.onclick=()=>{cxT.value=o.contexto;cxT.focus();reusa()}};
  cxT.addEventListener("input",reusa);f.elements.usuario.addEventListener("input",reusa);reusa();
  f.querySelector(".nt-canc").onclick=fechar;
  document.getElementById("ntFt").focus({preventScroll:true});raiz.scrollIntoView({block:"nearest"});
  function fechar(){FORM=null;if(idDaPagina())raiz.innerHTML="";else{raiz.innerHTML=caixaHTML();ligarCaixa()}}
  let direto=false; // admin: "publicar agora" pula a fila. O botão de "enviar sem foto" repete a escolha anterior
  f.onsubmit=async ev=>{ev.preventDefault();if(ev.submitter&&"direto"in ev.submitter.dataset)direto=!!ev.submitter.dataset.direto;f.querySelectorAll('.nt-err[id^="ntE-"]').forEach(e=>{if(!e.classList.contains("ok"))e.textContent=""});
    const erro=(k,m)=>{const e=document.getElementById("ntE-"+k)||document.getElementById("ntE-geral");e.classList.remove("ok");e.textContent=m;return e},E=f.elements;
    if(d.indo)return erro("geral","Espere a imagem terminar de enviar.");
    const pess=pe.ler();if(pess.length>1)return pe.erro("Só uma pessoa escreveu o tweet: tire a outra.");
    if(!ed&&!semFoto&&faltaFoto()){semFoto=true;pedeFoto();pedido.innerHTML='<span>Falta a foto do perfil. Coloque a foto que ele usa no Twitter. <button type="submit">Não tenho, enviar sem foto</button></span>';pedido.setAttribute("role","alert");pedido.scrollIntoView({block:"center"});cxF.querySelector("input").focus({preventScroll:true});return}
    const livre=k=>!E[k].readOnly&&(!achou||E[k].dataset.corrigido||k==="data");
    const c={modo,citado:{nome:E.qnome.value,usuario:E.qusuario.value,texto:E.qtexto.value},contexto:E.contexto.value,adulto:E.adulto.checked,nao_oficial:E.nao_oficial.checked,...(E.precisao?{precisao:E.precisao.value,so_print:E.so_print.checked}:{}),apagado:!!(E.apagado&&E.apagado.checked),foto:d.foto?d.foto.caminho:null,imagem:d.imagem?d.imagem.caminho:null,imagem_largura:d.imagem&&d.imagem.largura||null,imagem_altura:d.imagem&&d.imagem.altura||null,personalidade_id:pess[0]||null,memes:d.memes.map(m=>m.id),categorias:d.categorias};
    if(o.link)c.url=o.link;if(modo==="print")c.print=d.print&&d.print.caminho;if(adm)c.lugar_de=d.lugar||null;
    for(const k of["nome","usuario","texto","data"])if(livre(k)||!fixo)c[k]=E[k].value.trim();
    if(adm&&!ed&&!direto&&(d.lugar||[...f.querySelectorAll("[data-corrigido]")].length))return erro("geral","Você corrigiu um campo do X ou trocou um meme pelo tweet: isso só vale no “publicar agora”.");
    const b=f.querySelector(direto?'[data-direto="1"]':'.nt-bt[type=submit]'),rot=b.textContent;b.disabled=true;b.textContent="enviando…";
    try{
      if(ed){await Api.tweetCorrigir(ed.id,c,{silencioso:true});toast("Tweet corrigido.");FORM=null;await Tweets.carregar(true);return pintar()}
      if(adm&&direto){const r=await Api.tweetPublicar(c,{silencioso:true});FORM=null;location.href="/tweet/"+r.id;return}
      await Api.tweetEnviar(c,{silencioso:true});FORM=null;
      raiz.innerHTML=`<div class="nt-fz nt-fim">${POMBA}<h2 tabindex="-1">Tweet enviado! Agora é só aguardar.</h2><p>Ele ainda não aparece no site: primeiro a moderação confere e aprova. Quando isso acontecer, você recebe um aviso no sininho.</p><p><button type="button" id="ntMeus">Ver meus envios</button> · <button type="button" data-ir>Mandar outro</button></p></div>`;
      document.getElementById("ntMeus").onclick=()=>abrirMeusEnvios();raiz.querySelector("h2").focus()}
    catch(e){b.disabled=false;b.textContent=rot;if(e&&e.recusado){ANTES={recusado:e.recusado};mostraAntes()}const cs=e&&e.campos?Object.entries(e.campos):[];if(!cs.length)return erro("geral",(e&&e.erro)||"Não deu para enviar agora. Tente de novo.");
      let p=null;for(const [k,m] of cs){const x=erro(k,m[0].toUpperCase()+m.slice(1)+".");p=p||x}p.scrollIntoView({block:"center"});const i=E[cs[0][0]];i&&i.focus&&i.focus({preventScroll:true})}}}

// categorias: "Tweets" vai sempre; as outras são as do site, menos as que só dizem o formato
let CATS=null;
async function campoCategorias(cx,d){
  cx.innerHTML=`<fieldset class="nt-cats"><legend>Categorias</legend><p class="nt-lk">Todo tweet já entra em Tweets. Se combinar com outra, marque também: ele aparece nas duas.</p><div></div></fieldset><p class="nt-err" id="ntE-categorias" role="status"></p>`;
  const cb=(c,on,fixo)=>`<label><input type="checkbox" value="${esc(c)}"${on?" checked":""}${fixo?" disabled":""}><span>${icon(CAT_IC[c]||"star","in")}${esc(c)}</span></label>`,z=cx.querySelector("div");
  const pinta=()=>{z.innerHTML=cb("Tweets",true,true)+[...new Set([...(CATS||[]),...d.categorias])].map(c=>cb(c,d.categorias.includes(c))).join("")};pinta();
  z.onchange=e=>{const i=e.target,er=cx.querySelector(".nt-err");if(i.checked&&d.categorias.length>=6){i.checked=false;er.textContent="No máximo 6, além de Tweets.";return}er.textContent="";d.categorias=i.checked?d.categorias.concat(i.value):d.categorias.filter(c=>c!==i.value)};
  if(!CATS){try{const r=await fetch("/api/categorias");CATS=(await r.json()).itens.map(c=>c.nome).filter(c=>ehCategoria(c)&&c!=="Tweets")}catch(e){return}if(cx.isConnected)pinta()}}

// memes ligados: procura no acervo do site
function campoMemes(cx,d,adm){let seq=0,t=0;
  cx.innerHTML=`<label for="ntMq">Memes ligados a ele (se tiver)</label><div class="nt-chs"></div><div class="nt-in"><input id="ntMq" type="search" autocomplete="off" placeholder="Buscar meme…"></div><ul class="nt-res" hidden></ul><p class="nt-err" id="ntE-memes" role="status"></p>`;
  const q=cx.querySelector("input"),ul=cx.querySelector("ul"),ch=cx.querySelector(".nt-chs"),er=cx.querySelector(".nt-err");
  const pinta=()=>{if(d.lugar&&!d.memes.some(m=>m.id===d.lugar))d.lugar=null;
    ch.innerHTML=d.memes.map(m=>`<span class="nt-ch">${esc(m.titulo)}<button type="button" data-x="${esc(m.id)}" aria-label="Tirar ${esc(m.titulo)}">×</button></span>${adm?`<label class="nt-ck"><input type="checkbox" data-l="${esc(m.id)}"${d.lugar===m.id?" checked":""}><span>Esse meme é o print deste tweet: abrir o tweet no lugar da imagem</span></label>`:""}`).join("");
    ch.querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>{d.memes=d.memes.filter(m=>m.id!==b.dataset.x);pinta();q.focus()});
    ch.querySelectorAll("[data-l]").forEach(c=>c.onchange=()=>{d.lugar=c.checked?c.dataset.l:null;pinta()})};
  q.oninput=()=>{clearTimeout(t);const v=q.value.trim(),eu=++seq;if(v.length<2){ul.hidden=true;return}
    t=setTimeout(async()=>{let L=[];try{const r=await fetch("/api/memes?limite=6&q="+encodeURIComponent(v));const j=await r.json();L=(j.itens||j.memes||[]).filter(m=>!d.memes.some(y=>y.id===m.id))}catch(e){}if(eu!==seq)return;
      ul.innerHTML=L.length?L.map(m=>`<li><button type="button" data-m="${esc(m.id)}">${esc(m.titulo)} <small>${esc(m.ano)}</small></button></li>`).join(""):"<li>Nenhum meme com esse nome.</li>";ul.hidden=false;
      ul.querySelectorAll("[data-m]").forEach((b,i)=>b.onclick=()=>{if(d.memes.length>=6){er.textContent="No máximo 6.";return}d.memes=d.memes.concat({id:L[i].id,titulo:L[i].titulo});q.value="";ul.hidden=true;er.textContent="";pinta();q.focus()})},250)};
  q.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();const b=ul.querySelector("[data-m]");if(!ul.hidden&&b)b.click()}else if(e.key==="Escape"&&!ul.hidden){e.stopPropagation();ul.hidden=true}};
  pinta()}

(async()=>{const u=new URLSearchParams(location.search);F.apagados=u.has("apagados");F.q=(u.get("q")||"").slice(0,80);F.perfil=/^\w{1,15}$/.test(u.get("perfil")||"")?u.get("perfil").toLowerCase():"";
  await Promise.all([Tweets.carregar(),Pers.carregar()]);
  // tweet que acabou de entrar: a lista guardada no navegador ainda não tem ele; busca de novo antes de dizer que não existe
  if(idDaPagina()&&!achar(idDaPagina()))await Tweets.carregar(true);pintar();
  // veio do "Enviar meme" com um link de tweet
  const env=u.get("enviar"),cx=document.getElementById("ntU");if(env&&cx&&LINK_X.test(env)){cx.value=env;cx.focus()}})();
// a sessão chega depois da página: os botões de admin aparecem
document.addEventListener("ns:voltou",()=>{if(!Tweets.chegou)Tweets.carregar(true).then(()=>{if(!FORM)pintar()})}); // o servidor tinha caído e voltou
document.addEventListener("ns:selos",()=>{if(!FORM&&Tweets.chegou)pintar()}); // escondeu ou voltou a mostrar o +18
function onAccountChange(){if(FORM||!Tweets.chegou)return;if(idDaPagina())return pintar();for(const k in VOTO){VOTO[k].veio=false;VOTO[k].eu=0}lerVotosDaLista()}
