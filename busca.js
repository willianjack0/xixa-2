// Busca da página inicial: enquanto a pessoa digita, aparecem sugestões organizadas (sem rolar nem mexer na página):
//  · Linha do tempo: digitou um ano (ou o começo dele) → leva para aquele ano na linha do tempo completa
//  · Pessoas: digitou o nome de alguém dos memes → clica e vê a pessoa com todos os memes dela
//  · Categorias e Memes: os mais parecidos primeiro, com a parte digitada em destaque
// Só o Enter (ou "Ver todos os resultados") leva para a lista completa embaixo.
// Roda depois do script da página inicial (usa ALL, KEYS, yKey, pickCat, openM, renderGrid, art, grad...).

// Pessoas (e grupos/personagens) dos memes. "a" = jeitos de escrever o nome (sem acento, minúsculo); "x" = nomes
// parecidos que NÃO são a pessoa; o 5º item (1) = nome que também é palavra comum ou de outra pessoa (latino,
// ratinho, lacraia, Ronaldo…): só vale no TÍTULO do meme, nunca na descrição. Só aparece quem tem meme no acervo.
const PESSOAS=[
 ["Gretchen",["gretchen"]],["Silvio Santos",["silvio santos"],["silvio santos do ceara"]],["Silvio Santos do Ceará",["silvio santos do ceara"]],
 ["Faustão",["faustao","fausto silva"]],["Xuxa",["xuxa"]],["Gugu",["gugu"]],["Hebe Camargo",["hebe"]],["Jô Soares",["jo soares","programa do jo"]],
 ["Galvão Bueno",["galvao bueno","galvao"]],["Datena",["datena"]],["Ratinho",["ratinho"],null,"pessoa",1],["Marcelo Rezende",["marcelo rezende"]],
 ["Boris Casoy",["boris casoy"]],["Chico Pinheiro",["chico pinheiro"]],["Sandra Annenberg",["sandra annenberg"]],["Lasier Martins",["lasier martins","lasier"]],
 ["Clodovil",["clodovil"]],["Vera Verão",["vera verao"]],["João Kleber",["joao kleber"]],["Gilberto Barros",["gilberto barros"]],["Rodrigo Faro",["rodrigo faro"]],
 ["Marcos Mion",["marcos mion"]],["Repórter Vesgo",["vesgo"]],["Alborghetti",["alborghetti"]],["Ana Maria Braga",["ana maria braga"]],
 ["Luciana Gimenez",["luciana gimenez"]],["Sabrina Sato",["sabrina sato"]],["Narcisa",["narcisa"],null,"pessoa",1],["Márcia Sensitiva",["marcia sensitiva"]],
 ["Inês Brasil",["ines brasil"]],["Luisa Marilac",["luisa marilac"]],["Kleber Bambam",["bambam"]],["Lumena",["lumena"],null,"pessoa",1],["Gil do Vigor",["gil do vigor"]],
 ["Fred Nicácio",["fred nicacio"]],["Solange",["solange"],null,"pessoa",1],["Zina",["zina"],null,"pessoa",1],["Yudi",["yudi"],null,"pessoa",1],["Toguro",["toguro"],null,"pessoa",1],["Charlinho",["charlinho"],null,"pessoa",1],
 ["Tiririca",["tiririca"]],["Dilma Rousseff",["dilma"]],["Lula",["lula"]],["Jair Bolsonaro",["bolsonaro"]],["Cabo Daciolo",["daciolo"]],["Eymael",["eymael"]],
 ["Pablo Marçal",["pablo marcal"]],["Sargento Fahur",["fahur"]],["Padre Marcelo Rossi",["padre marcelo"]],["Lady Kate",["lady kate"]],
 ["Tati Quebra Barraco",["tati quebra barraco"]],["MC Serginho",["mc serginho"]],["Lacraia",["lacraia"],null,"pessoa",1],["MC Brinquedo",["mc brinquedo"]],
 ["Latino",["latino"],null,"pessoa",1],["Wanessa Camargo",["wanessa camargo"]],["Joelma",["joelma"],null,"pessoa",1],["Mallu Magalhães",["mallu magalhaes"]],
 ["Clarice Falcão",["clarice falcao"]],["Caetano Veloso",["caetano"]],["Gil Brother Away",["gil brother"]],["Cleiton Rasta",["cleiton rasta"]],
 ["Serjão Berranteiro",["serjao berranteiro"]],["Felipe Smith",["felipe smith"]],["Nissim Ourfali",["nissim ourfali","nissim"]],
 ["Fabio do Pé de Fava",["fabio do pe de fava"]],["Galo Cego",["galo cego"]],["Jailson Mendes",["jailson mendes","jailson"]],
 ["Paulinho Gogó",["paulinho gogo"]],["Nego Bam",["nego bam"]],["Luva de Pedreiro",["luva de pedreiro"]],["Bruna Marquezine",["bruna marquezine"]],
 ["Fernanda Torres",["fernanda torres"]],["Erick Jacquin",["jacquin"]],["Daniel Zukerman",["zukerman"]],
 ["Neymar",["neymar"]],["Ronaldo",["ronaldo"],["sorrizo ronaldo","zina: ronaldo"],"pessoa",1],["Zagallo",["zagallo"]],["Craque Neto",["craque neto"]],["Tite",["tite"],null,"pessoa",1],["Richarlison",["richarlison"]],
 ["Bruno Henrique",["bruno henrique"]],["Carlitos Tevez",["tevez"]],["Vanderlei Luxemburgo",["luxemburgo"]],
 ["Hermes e Renato",["hermes e renato"],null,"g"],["Mamonas Assassinas",["mamonas"],null,"g"],["É o Tchan",["e o tchan"],null,"g"],
 ["Bonde do Tigrão",["bonde do tigrao"],null,"g"],["Rouge",["rouge"],null,"g",1],["Banda Uó",["banda uo"],null,"g"],["Bonde da Stronda",["bonde da stronda"],null,"g"],
 ["Os Avassaladores",["avassaladores"],null,"g"],["Bonde das Maravilhas",["bonde das maravilhas"],null,"g"],
 ["Professor Girafales",["girafales"],null,"p"],["Caco Antibes",["caco antibes"],null,"p"],["Carminha",["carminha"],null,"p"],
 ["Nazaré Tedesco",["nazare tedesco","nazare confusa"],null,"p"],["Joseph Climber",["joseph climber"],null,"p"],["Dollynho",["dollynho"],null,"p"],["Fofão",["fofao"],null,"p"]
].map(([n,a,x,t,st])=>({n,a,x:x||[],t:t||"pessoa",st:!!st}));
const TIPO_PESSOA={pessoa:"Pessoa",g:"Grupo",p:"Personagem",programa:"Programa"};
// personalidades e programas com página na Memepédia (cadastro do painel): entram no lugar dos nomes repetidos da lista acima
let BZ_CAD=null;
function pessoasDaBusca(){
  const c=typeof Pers==="undefined"?[]:Pers.itens;if(BZ_CAD&&BZ_CAD.c===c)return BZ_CAD.L;
  const nomes=new Set(c.flatMap(p=>[foldB(p.nome),...(p.termos||[])]));
  const L=c.map(p=>({n:p.nome,a:p.termos||[],x:[],t:p.tipo==="personagem"?"p":p.tipo,cad:p})).concat(PESSOAS.filter(p=>![foldB(p.n),...p.a].some(a=>nomes.has(a))));
  BZ_CAD={c,L};BZ_PES=new Map();return L}

const foldB=x=>String(x||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
const escRe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
const palavra=s=>new RegExp("(^|[^a-z0-9])"+escRe(s)+"($|[^a-z0-9])");
let BZ_BASE=null,BZ_PES=new Map(),BZ_TXT=new Map();
// ---------- motor de busca tolerante (sugestões e lista completa usam o mesmo) ----------
// · sem acento, maiúscula ou pontuação: "taca le pau" acha "Taca-le Pau"
// · as palavras valem em qualquer ordem: "marcos carrinho"
// · aceita erro de digitação: 1 letra errada/faltando/trocada em palavras de 4+ letras, 2 em palavras de 8+ ("faustao" → "Faustão", "naza confsa")
// · o título pesa mais que a descrição; ano e categoria também contam ("gretchen 2009", "tv 2012")
const normB=x=>foldB(x).replace(/[^a-z0-9]+/g," ").trim();
const BZ_IDX=new Map();
function bzIdx(a){let x=BZ_IDX.get(a);const k0=a.t+"|"+(a.vs?a.vs.map(v=>v.nome).join():"");if(x&&x.t0===k0)return x;
  const t=normB(a.t),o=normB([a.d,a.by,a.canal,...(a.vs||[]).map(v=>v.nome)].filter(Boolean).join(" "));
  x={t0:k0,t,tw:t.split(" ").filter(Boolean),ow:[...new Set(o.split(" ").filter(w=>w.length>1))],c:normB((typeof catsDo==="function"?catsDo(a):[a.c]).join(" ")),y:String(a.y||"")};BZ_IDX.set(a,x);return x}
// distância de edição (troca de duas letras vizinhas conta 1); desiste cedo acima de "max"
function distB(a,b,max){if(Math.abs(a.length-b.length)>max)return max+1;const m=a.length,n=b.length;let p2=null,p=Array.from({length:n+1},(_,j)=>j);
  for(let i=1;i<=m;i++){const c=[i];let lo=i;for(let j=1;j<=n;j++){let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));
    if(p2&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,p2[j-2]+1);c.push(v);if(v<lo)lo=v}
    if(lo>max)return max+1;p2=p;p=c}return p[n]}
const tolera=w=>w.length>=8?2:w.length>=4?1:0;
// quanto a palavra digitada casa com uma lista de palavras: 3 igual, 2 começo, 1 parecida (erro de digitação), 0 nada
function casaB(tok,ws){let best=0;const tl=tolera(tok);
  for(const w of ws){if(w===tok)return 3;if(tok.length>=2&&w.startsWith(tok))best=Math.max(best,2);
    else if(tl&&best<1){const d=Math.min(distB(tok,w,tl),w.length>tok.length?distB(tok,w.slice(0,tok.length),tl):9);if(d<=tl)best=1}}
  return best}
/** [{a, s, parecido}] do mais relevante para o menos. parecido = só achou por erro de digitação. */
function buscarMemes(q,lista){
  const qn=normB(q);if(!qn)return [];const toks=qn.split(" ");const L=lista||ALL,out=[];
  for(const a of L){const x=bzIdx(a);let s=0,parecido=false,ok=true;
    if(x.t.startsWith(qn))s+=120;else if((" "+x.t).includes(" "+qn))s+=90;else if(x.t.includes(qn))s+=60;
    for(const tk of toks){
      if(/^\d{4}$/.test(tk)&&x.y===tk){s+=25;continue}
      const ct=casaB(tk,x.tw),cv=ct===1?casaB(tk,x.ow):0; // título só parecido, mas o nome de uma versão (ou a descrição) tem a palavra certa: vale a certa
      if(ct&&cv<2){s+=ct*12;if(ct===1)parecido=true;continue}
      if(x.c&&casaB(tk,x.c.split(" "))>=2){s+=30;continue}
      const co=casaB(tk,x.ow);if(co){s+=co*4;if(co===1)parecido=true;continue}
      ok=false;break}
    if(!ok||!s)continue;
    out.push({a,s:s+(a.views||0)/1e6,parecido:parecido&&s<90})}
  // achou do jeito que foi escrito: os "parecidos" (erro de digitação) só atrapalham
  const certos=out.filter(x=>!x.parecido);
  return (certos.length?certos:out).sort((p,q2)=>q2.s-p.s)}

// o acervo mudou (banco chegou, envio aprovado): refaz os índices
function bzIndice(){if(BZ_BASE===ALL)return;BZ_BASE=ALL;BZ_PES=new Map();BZ_TXT=new Map();for(const m of ALL)BZ_TXT.set(m,{t:foldB(m.t),d:foldB(m.d)})}
function memesDaPessoa(p){
  bzIndice();if(BZ_PES.has(p.n))return BZ_PES.get(p.n);
  if(p.cad){const ids=new Set(p.cad.memes),l=ALL.filter(m=>ids.has(m.id)).sort((a,b)=>a.y-b.y);BZ_PES.set(p.n,l);return l}
  const sim=p.a.map(palavra);
  // nomes parecidos que não são a pessoa (ex.: Silvio Santos ≠ Silvio Santos do Ceará) saem do texto antes de procurar
  const out=ALL.filter(m=>{const t=BZ_TXT.get(m);if(!t)return false;let s=p.st?t.t:t.t+" · "+t.d;for(const x of p.x)s=s.split(x).join(" ");return sim.some(r=>r.test(s))}).sort((a,b)=>a.y-b.y);
  BZ_PES.set(p.n,out);return out;
}
const corPessoa=n=>{let h=0;for(const c of n)h=(h*31+c.charCodeAt(0))%360;return`hsl(${h} 55% 42%)`};
const avPessoa=p=>p.cad?Pers.avatar(p.cad,"bz-foto"):`<span class="bz-av" style="--c:${corPessoa(p.n)}" aria-hidden="true">${icon("user")}</span>`; // só o bonequinho, na cor da pessoa
// destaca a parte digitada (sem acento/maiúscula importar)
function marcar(txt,qf){const t=String(txt),f=foldB(t);if(f.length!==t.length)return escapeHtml(t);
  // cada palavra digitada é destacada onde aparece (de preferência no começo de uma palavra)
  const R=[];for(const w of String(qf||"").split(/[^a-z0-9]+/).filter(w=>w.length>=2)){let i=-1;const re=new RegExp("(^|[^a-z0-9])"+escRe(w));const m=re.exec(f);if(m)i=m.index+m[1].length;else i=f.indexOf(w);if(i>=0)R.push([i,i+w.length])}
  R.sort((a,b)=>a[0]-b[0]);let h="",p=0;for(const [a,b] of R){if(a<p)continue;h+=escapeHtml(t.slice(p,a))+"<mark>"+escapeHtml(t.slice(a,b))+"</mark>";p=b}
  return h+escapeHtml(t.slice(p))}
const miniArte=a=>a.cuidado?(ehMais18(a)?'<i class="cdo-18b" aria-hidden="true">+18</i>':icon("care")):(a.img||a.yt)?`<img src="${escapeHtml(a.img?miniImg(a.img):"https://i.ytimg.com/vi/"+a.yt+"/default.jpg")}" alt="" loading="lazy" onerror="this.remove()">`:icon(CAT_IC[a.c]||"video");

// monta as sugestões para o texto digitado
function sugerir(q){
  bzIndice();const qf=foldB(q).trim().replace(/\s+/g," ");if(!qf)return null;
  const G={anos:[],pessoas:[],programas:[],cats:[],memes:[],total:0};
  // ano (ou começo dele): 2014, 201, 1998 → só os anos que têm meme
  const qa=qf.replace(/^anos?\s+/,"");
  if(/^\d{2,4}$/.test(qa)){
    const alvo=qa.length===4?[yKey(qa)]:KEYS.filter(k=>k.replace(/–.*/,"").startsWith(qa)||(qa.startsWith("199")&&k.startsWith("1995")));
    for(const k of [...new Set(alvo)]){if(!KEYS.includes(k))continue;const n=ALL.filter(a=>yKey(a.y)===k).length;if(n)G.anos.push({k,n})}
    G.anos=G.anos.slice(0,3);
  }
  if(/^(anos?\s+)?(90|2000|2010|2020)$/.test(qf)&&typeof DECADAS!=="undefined"){const d=qf.match(/(90|2000|2010|2020)$/)[1];const ks=KEYS.filter(k=>decada(k)===d);if(ks.length&&!G.anos.length)G.anos.push({k:ks[0],n:ALL.filter(a=>decada(yKey(a.y))===d).length,dec:d})}
  // pessoas: o nome começa com o que foi digitado (ou alguma palavra do nome)
  if(qf.length>=2){
    const ok=p=>{const n=foldB(p.n);return n.startsWith(qf)||n.includes(" "+qf)||p.a.some(a=>a.startsWith(qf)||a.includes(" "+qf))};
    const R=pessoasDaBusca().filter(ok).map(p=>({p,L:memesDaPessoa(p)})).filter(x=>x.L.length).sort((a,b)=>b.L.length-a.L.length);
    G.pessoas=R.filter(x=>x.p.t!=="programa").slice(0,4);G.programas=R.filter(x=>x.p.t==="programa").slice(0,3);
  }
  // categorias
  const cats=[...new Set(ALL.flatMap(catsDo))].filter(c=>ehCategoria(c)&&!(ALA&&c===ALA_CAT));
  G.cats=cats.filter(c=>foldB(c).startsWith(qf)).slice(0,2).map(c=>({c,n:ALL.filter(a=>temCat(a,c)).length}));
  // formato: "vídeo", "imagem", "foto", "print"… → todos os vídeos ou todas as imagens
  if(qf.length>=3){const nI=ALL.filter(ehImagem).length;
    if(["videos","video"].some(w=>w.startsWith(qf)))G.cats.unshift({f:"video",c:"Vídeos",n:ALL.length-nI});
    else if(["imagens","imagem","fotos","foto","prints","print"].some(w=>w.startsWith(qf)))G.cats.unshift({f:"imagem",c:"Imagens",n:nI});}
  // memes: o motor tolerante (título > descrição, palavras em qualquer ordem, aceita erro de digitação)
  const R=buscarMemes(q);G.total=R.length;G.memes=R.slice(0,6).map(x=>x.a);G.parecido=R.length>0&&R.slice(0,6).every(x=>x.parecido);
  // tweets: texto, @, nome do perfil ou a pessoa ligada
  const T=typeof Tweets==="undefined"||ALA||qf.length<2?[]:Tweets.buscar(q);G.tweets=T.slice(0,2);G.totalTw=T.length;if(T.length)G.memes=G.memes.slice(0,4);
  return G;
}

const twDe=p=>{const n=p.cad&&typeof Tweets!=="undefined"&&!ALA?Tweets.daPessoa(p.cad.id).length:0;return n?` · ${n} tweet${n===1?"":"s"}`:""};
let BZ_OPC=[],BZ_ATIVO=-1,BZ_NADA=0;
const caixaBusca=()=>document.getElementById("qSug");
function fecharSugestoes(){const c=caixaBusca(),q=document.getElementById("q");if(c){c.hidden=true;c.innerHTML=""}BZ_OPC=[];BZ_ATIVO=-1;if(q){q.setAttribute("aria-expanded","false");q.removeAttribute("aria-activedescendant")}}
function pintarSugestoes(q){
  const c=caixaBusca(),inp=document.getElementById("q");if(!c||!inp)return;
  const G=sugerir(q);if(!G){fecharSugestoes();return}
  const qf=foldB(q).trim();BZ_OPC=[];BZ_ATIVO=-1;
  const op=(html,fn,cls="")=>{const i=BZ_OPC.length;BZ_OPC.push(fn);return`<div class="bz-o ${cls}" role="option" id="bz-o${i}" data-o="${i}" aria-selected="false">${html}</div>`};
  const grupo=(rot,itens)=>itens?`<div class="bz-g" role="group" aria-label="${rot}"><div class="bz-h" aria-hidden="true">${rot}</div>${itens}</div>`:"";
  let h="";
  h+=grupo("Linha do tempo",G.anos.map(x=>op(`<span class="bz-ic">${icon("timeline")}</span><span class="bz-tx"><b>${x.dec?"Anos "+x.dec:escapeHtml(yLab(x.k))}</b><small>Ver na linha do tempo · ${x.n} meme${x.n===1?"":"s"}</small></span><span class="bz-go" aria-hidden="true">→</span>`,()=>{location.href="linha-do-tempo.html#"+encodeURIComponent(x.k)})).join(""));
  const linhaPes=x=>op(`${avPessoa(x.p)}<span class="bz-tx"><b>${marcar(x.p.n,qf)}</b><small>${TIPO_PESSOA[x.p.t]} · ${x.L.length} meme${x.L.length===1?"":"s"}${twDe(x.p)}</small></span><span class="bz-go" aria-hidden="true">→</span>`,()=>mostrarPessoa(x.p),"bz-pes");
  h+=grupo("Pessoas",G.pessoas.map(linhaPes).join(""))+grupo(G.programas.length>1?"Programas":"Programa",G.programas.map(linhaPes).join(""));
  h+=grupo("Categorias",G.cats.map(x=>op(`<span class="bz-ic">${icon(x.f==="imagem"?"photo":CAT_IC[x.c]||"video")}</span><span class="bz-tx"><b>${x.f?(x.f==="video"?"Todos os vídeos":"Todas as imagens"):marcar(x.c,qf)}</b><small>${x.f?"Formato":"Categoria"} · ${x.n} meme${x.n===1?"":"s"}</small></span>`,()=>x.f?pickCat("Todas",x.f):pickCat(x.c))).join(""));
  h+=grupo(G.parecido?"Memes parecidos":"Memes",G.memes.map(a=>op(`<span class="bz-th" style="background:${grad(a.t)}">${miniArte(a)}</span><span class="bz-tx"><b>${marcar(a.t,qf)}</b><small>${escapeHtml(a.y)} · ${escapeHtml(a.c)}</small></span>`,()=>openM(a.id))).join(""));
  const nTw=G.tweets.length;if(nTw)h+=grupo("Tweets",G.tweets.map(t=>op(`<span class="bz-th bz-tw">${Tweets.POMBA}</span><span class="bz-tx"><b>${marcar(Tweets.resumo(t,60),qf)}</b><small>Tweet de ${marcar("@"+t.usuario,qf)} · ${t.data.slice(0,4)}</small></span>`,()=>{location.href=Tweets.link(t)})).join("")
    +(G.totalTw>nTw?op(`<span class="bz-tx"><b>Ver os ${G.totalTw} tweets</b></span><span class="bz-go" aria-hidden="true">→</span>`,()=>{location.href="/tweets?q="+encodeURIComponent(q.trim())},"bz-tudo"):""));
  if(G.total>G.memes.length)h+=op(`<span class="bz-tx"><b>Ver todos os ${G.total} resultados para “${escapeHtml(q.trim())}”</b></span><span class="bz-go" aria-hidden="true">→</span>`,()=>verTodosBusca(q),"bz-tudo");
  if(!BZ_OPC.length)h=`<p class="bz-vazio">Nada encontrado para “${escapeHtml(q.trim())}”.<br>Tente um ano (ex.: 2010), o nome de alguém (ex.: Gretchen) ou parte do nome do meme.</p>`;
  // conquista secreta: parou de digitar numa busca que não acha nada
  clearTimeout(BZ_NADA);if(!BZ_OPC.length&&qf.length>2)BZ_NADA=setTimeout(()=>{if(inp.value===q&&window.Conquistas)Conquistas.evento("buscavazia")},1500);
  c.innerHTML=h;c.hidden=false;inp.setAttribute("aria-expanded","true");
  c.querySelectorAll("[data-o]").forEach(el=>{
    el.addEventListener("pointerdown",e=>e.preventDefault()); // não tira o foco do campo
    el.addEventListener("click",()=>escolher(+el.dataset.o));
    el.addEventListener("pointermove",()=>ativar(+el.dataset.o,false));
  });
}
function ativar(i,rolar=true){
  const c=caixaBusca(),inp=document.getElementById("q");if(!c)return;BZ_ATIVO=i;
  c.querySelectorAll("[data-o]").forEach(el=>{const on=+el.dataset.o===i;el.classList.toggle("on",on);el.setAttribute("aria-selected",String(on))});
  const el=c.querySelector(`[data-o="${i}"]`);if(el){inp.setAttribute("aria-activedescendant",el.id);if(rolar)el.scrollIntoView({block:"nearest"})}
}
function escolher(i){const fn=BZ_OPC[i];if(!fn)return;fecharBuscaToda();fn()}
// fecha as sugestões e o campo de busca do topo (no celular ele cobre a página)
function fecharBuscaToda(){fecharSugestoes();const t=document.querySelector(".search-toggle");const s=document.querySelector(".hd .srch");if(s&&t&&!s.hidden){s.hidden=true;t.setAttribute("aria-expanded","false")}}
function verTodosBusca(q){q=q.trim();abrirLista({busca:q},()=>{PESSOA=null;DEC_F="";query=q;cat="Todas";formato="todos";view="todos"})}
let PESSOA=null;
function mostrarPessoa(p){abrirLista({pessoa:p.n},()=>{PESSOA=p;query="";const i=$("q");if(i)i.value="";cat="Todas";formato="todos";view="pessoa"})}
// cabeçalho da pessoa em cima da lista (chamado pelo renderGrid)
function cabecalhoPessoa(L){
  const anos=L.map(a=>+a.y).filter(Boolean),de=Math.min(...anos),ate=Math.max(...anos);
  return `<div class="bz-pcard">${avPessoa(PESSOA)}<div><b>${escapeHtml(PESSOA.n)}</b><small>${TIPO_PESSOA[PESSOA.t]} · ${L.length} meme${L.length===1?"":"s"} no acervo${anos.length?` · ${de===ate?de:de+" a "+ate}`:""}</small></div><span class="bz-acts">${PESSOA.cad?`<a class="bz-x bz-memep" href="memepedia.html#${encodeURIComponent(PESSOA.cad.id)}">${icon("book")}Ver na Memepédia</a>`:""}<button type="button" class="bz-x" onclick="setView('todos')">${icon("xmark")}Ver todos os memes</button></span></div>`;
}

if(typeof Pers!=="undefined")Pers.carregar();
(function ligarBusca(){
  const inp=document.getElementById("q");if(!inp)return;
  const srch=inp.closest(".srch");
  inp.setAttribute("role","combobox");inp.setAttribute("aria-autocomplete","list");inp.setAttribute("aria-expanded","false");inp.setAttribute("aria-controls","qSug");
  inp.setAttribute("placeholder","Busque um meme, ano ou pessoa…");inp.setAttribute("autocomplete","off");
  srch.insertAdjacentHTML("beforeend",`<div class="bz" id="qSug" role="listbox" aria-label="Sugestões da busca" hidden></div>`);
  let t=0;
  inp.addEventListener("input",()=>{clearTimeout(t);BZ_ATIVO=-1;BZ_OPC=[];t=setTimeout(()=>pintarSugestoes(inp.value),110)});
  inp.addEventListener("focus",()=>{if(inp.value.trim())pintarSugestoes(inp.value)});
  inp.addEventListener("keydown",e=>{
    const n=BZ_OPC.length;
    if(e.key==="ArrowDown"&&n){e.preventDefault();ativar((BZ_ATIVO+1)%n)}
    else if(e.key==="ArrowUp"&&n){e.preventDefault();ativar(BZ_ATIVO<=0?n-1:BZ_ATIVO-1)}
    else if(e.key==="Enter"){e.preventDefault();if(BZ_ATIVO>=0)escolher(BZ_ATIVO);else if(inp.value.trim()){fecharBuscaToda();verTodosBusca(inp.value)}}
    else if(e.key==="Escape"&&!caixaBusca().hidden){e.preventDefault();e.stopPropagation();fecharSugestoes()}
  });
  inp.addEventListener("blur",()=>setTimeout(()=>{if(document.activeElement!==inp)fecharSugestoes()},120));
  // o campo de busca é type=search: o "x" do navegador limpa o texto
  inp.addEventListener("search",()=>{if(!inp.value)fecharSugestoes()});
})();
