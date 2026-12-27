// nãotwitter em qualquer página: a lista de tweets do servidor (GET /api/tweets) e os pedaços de tela que se repetem
// (pombinha, foto do perfil, cartão pequeno). Usado na página dos tweets, na linha do tempo, na busca, no Hoje na história, no meme e na Memepédia.
const Tweets=(()=>{
  let itens=[],pedido=null,chegou=false;
  const POMBA='<svg class="tw-pb" viewBox="0 0 48 40" aria-hidden="true"><ellipse cx="33.5" cy="4.6" rx="7" ry="2.5" fill="none" stroke="#a86400" stroke-width="2.8"/><ellipse cx="33.5" cy="4.6" rx="7" ry="2.5" fill="none" stroke="#ffc62e" stroke-width="1.6"/><path d="M4 33c5 1 9-.2 12-2.6C9.500 28 6 21 5.500 12.500 11 17.500 17 19.500 24.500 19.700 24 13.500 28.500 9 34 9c3.300 0 5.600 1.400 7 3.600l5 1.200-4.200 2.700C41.500 28 32.500 36.500 20.500 36.500 14 36.500 8.500 35.500 4 33Z" fill="#fff" stroke="#0b6a99" stroke-width="2.2" stroke-linejoin="round"/><circle cx="35.5" cy="14" r="1.5" fill="#0b3f5e"/></svg>';
  const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const dobra=x=>String(x||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  function carregar(denovo){
    if(pedido&&!denovo)return pedido;
    return pedido=fetch("/api/tweets",{headers:{accept:"application/json"},cache:denovo?"no-store":"default"}).then(r=>r.ok?r.json():Promise.reject(r.status))
      .then(d=>{if(!d||!Array.isArray(d.itens))throw 0;itens=d.itens;chegou=true;document.dispatchEvent(new Event("ns:tweets"));return itens}).catch(()=>{pedido=null;return itens})}
  const link=t=>"/tweet/"+t.id;
  const dia=(iso,curto)=>new Date(iso+"T12:00:00Z").toLocaleDateString("pt-BR",{day:"numeric",month:curto?"short":"long",year:"numeric",timeZone:"UTC"});
  // print sem data: só o mês, ou "por volta de" o ano
  const quando=t=>t.precisao==="ano"?"por volta de "+t.data.slice(0,4):t.precisao==="mes"?new Date(t.data+"T12:00:00Z").toLocaleDateString("pt-BR",{month:"long",year:"numeric",timeZone:"UTC"}):dia(t.data);
  const foto=(t,cls)=>`<span class="tw-av${cls?" "+cls:""}" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="4.4"/><path d="M3 24c.6-6 4.2-8.500 9-8.500s8.400 2.500 9 8.500z"/></svg>${t.foto?`<img src="/${esc(t.foto)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`:""}</span>`;
  // @, # e links viram cor de link, sem clique: um link curto de 2010 pode levar hoje a qualquer lugar
  const texto=t=>esc(t.texto).replace(/(^|[\s(“"])([@#][\p{L}\p{N}_]+)/gu,'$1<span class="tw-l">$2</span>').replace(/https?:\/\/[^\s<]+/g,'<span class="tw-u">$&</span>').replace(/\n/g,"<br>");
  const resumo=(t,n=90)=>{if(t.adulto)return"Conteúdo +18";const s=String(t.texto||"").replace(/\s+/g," ").trim()||"Tweet com imagem";return s.length>n?s.slice(0,n-1).trimEnd()+"…":s};
  // na linha do tempo o tweet é um cartão igual ao dos vídeos e imagens. Sem imagem própria, a capa é o texto dele, desenhado aqui.
  // Um balão de fala no céu do site, com o nome de quem escreveu embaixo.
  // O desenho de fora não tem medida fixa: preenche qualquer moldura (16:9, quadrada, em pé) sem cortar o texto.
  const CAPAS={};let regua=null;
  function capa(t){
    if(CAPAS[t.id])return CAPAS[t.id];
    regua=regua||document.createElement("canvas").getContext("2d");
    const s=(String(t.texto||"").replace(/https?:\/\/\S+/g,"").replace(/\s+/g," ").trim()||"Tweet com imagem"),W=248,H=80;let L=[],f=27;
    for(;;f-=2){regua.font=`700 ${f}px Arial,sans-serif`;L=[];let l="",partiu=false;
      for(let w of s.split(" ")){while(regua.measureText(w).width>W&&w.length>1){partiu=true;let n=w.length-1;while(n>1&&regua.measureText(w.slice(0,n)).width>W)n--;if(l){L.push(l);l=""}L.push(w.slice(0,n));w=w.slice(n)}
        const x=l?l+" "+w:w;if(regua.measureText(x).width>W){L.push(l);l=w}else l=x}
      if(l)L.push(l);if((L.length*f*1.22<=H&&!partiu)||f<=15)break}
    const max=Math.floor(H/(f*1.22));if(L.length>max){L=L.slice(0,max);L[max-1]=L[max-1].replace(/.{0,2}$/u,"")+"…"}
    const y0=90-(L.length-1)*f*.61+f*.35;
    const B="M34 38h252a14 14 0 0 1 14 14v72a14 14 0 0 1-14 14H78l-20 19v-19H34a14 14 0 0 1-14-14V52a14 14 0 0 1 14-14z";
    let nome=String(t.nome||"@"+t.usuario);if(nome.length>24)nome=[...nome].slice(0,23).join("").trimEnd()+"…";
    const svg=`<svg xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#6fcbee"/><stop offset="1" stop-color="#c4ecfa"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><svg width="100%" height="100%" viewBox="0 0 320 180"><g fill="#fff" opacity=".55"><circle cx="286" cy="172" r="20"/><circle cx="258" cy="178" r="15"/><circle cx="312" cy="168" r="17"/></g><path d="${B}" transform="translate(0 4)" fill="#0b5a85" opacity=".22"/><path d="${B}" fill="#fff"/><path transform="translate(262 22) scale(.6)" fill="#1382b5" d="M0 26C0 11 8 2 22 0l2 6C16 9 13 13 13 18h11v22H0zM32 26C32 11 40 2 54 0l2 6c-8 3-11 7-11 12h11v22H32z"/><g font-family="Arial,sans-serif" font-weight="700"><g font-size="${f}" fill="#123a50" text-anchor="middle">${L.map((l,i)=>`<text x="160" y="${(y0+i*f*1.22).toFixed(1)}">${esc(l)}</text>`).join("")}</g><text x="88" y="163" font-size="14" fill="#0b4a6e">${esc(nome)}</text></g></svg></svg>`;
    return CAPAS[t.id]="data:image/svg+xml,"+encodeURIComponent(svg).replace(/'/g,"%27")}
  /** O tweet no formato dos memes da linha do tempo; "tw" faz o clique abrir a página do tweet. */
  // "lido": o texto que já está escrito na capa, para o leitor de tela e a busca (não se repete embaixo)
  const comoMeme=t=>({id:"tweet-"+t.id,tw:t.id,tipo:"foto",c:"Tweets",cs:t.categorias||[],views:0,t:"Tweet de "+t.nome,...(t.imagem||t.adulto?{d:resumo(t,160)}:{d:"",lido:resumo(t,280)}),y:+t.data.slice(0,4),date:t.precisao==="ano"?null:t.precisao==="mes"?t.data.slice(0,7)+"-01":t.data,
    img:t.adulto?null:t.imagem?"/"+t.imagem:capa(t),cuidado:t.adulto?{tipo:"adulto"}:null});
  // cartão pequeno, na cor da página em que está
  const cartao=t=>`<a class="tw-card" href="${link(t)}"><span class="tw-q">${foto(t)}<span><b>${esc(t.nome)}</b><small>@${esc(t.usuario)}</small></span>${POMBA}</span><span class="tw-t">${t.adulto?"Conteúdo +18. Toque para saber mais antes de ver.":texto(t)}</span><small class="tw-d">${quando(t)}${t.nao_oficial?" · perfil não oficial":""}${t.apagado?" · apagado":""}</small></a>`;
  /** Busca: todas as palavras no texto, no nome, no @ ou no nome da pessoa ligada (sem acento). */
  function buscar(q){const ps=dobra(q).split(/[^a-z0-9_]+/).filter(Boolean);if(!ps.length)return[];
    return itens.filter(t=>{const p=t.pessoa&&typeof Pers!=="undefined"?Pers.achar(t.pessoa):null,s=dobra([t.adulto?"":t.texto,t.citado&&!t.adulto?t.citado.texto+" "+t.citado.usuario:"",t.nome,t.usuario,p&&p.nome,t.data.slice(0,4)].join(" "));return ps.every(w=>s.includes(w))})}
  /** Os tweets de uma categoria do site (Esportes, Música…), no formato dos memes, sem os que já são um meme cadastrado. */
  const daCategoria=(c,memes)=>itens.filter(t=>(c==="Tweets"||(t.categorias||[]).includes(c))&&!memes.some(m=>m.tw===t.id)).map(comoMeme);
  return{carregar,comoMeme,daCategoria,POMBA,link,dia,quando,foto,texto,resumo,cartao,buscar,esc,dobra,daPessoa:id=>itens.filter(t=>t.pessoa===id),doMeme:id=>itens.filter(t=>t.memes.some(m=>m.id===id)),get itens(){return itens},get chegou(){return chegou}}
})();
