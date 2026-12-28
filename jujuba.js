// Jujuba escondida (easter-egg): onde ela fica e o que acontece quando alguém acha. O common.js só carrega este arquivo na página sorteada do dia.
// O lugar é sorteado na página inteira, no computador e no celular, e só vale se não encostar em texto, imagem, vídeo, botão, link ou campo.
// O sorteio usa o dia e o endereço da página: durante o dia ela fica no mesmo lugar para quem volta com a mesma tela.
(function(){
"use strict";
// uma cor por dia, na ordem: morango, laranja, abacaxi, limão, anis e uva (claro, cor, escuro, luz de dentro)
const CORES=[["#ff8fb0","#f0245f","#a80a3c","#ff7fa0"],["#ffc477","#ff8412","#c24e00","#ffb452"],["#fff09a","#ffcd1f","#d18a00","#ffec85"],["#b6f58a","#3fbf3a","#137a22","#a4f07a"],["#a5e6ff","#1fa4e8","#07609c","#86dcff"],["#cfa0ff","#8a3fe0","#4c1597","#bd8cff"]];
const FORMA="M32 9C24 9 19.500 15 16 25C13 33.500 9 40 9 46.500C9 53.500 18.500 56.500 32 56.500C45.500 56.500 55 53.500 55 46.500C55 40 51 33.500 48 25C44.500 15 40 9 32 9Z",ACUCAR='<path d="M35.4 52.4L35.0 51.9L35.1 51.0L35.9 51.3L36.0 52.0ZM23.0 46.0L24.8 46.1L24.5 47.9L23.0 47.5ZM49.6 36.2L48.8 35.9L49.3 35.2L50.0 35.6ZM38.2 34.4L39.9 33.8L40.2 35.6L38.4 36.3ZM45.3 43.1L44.6 42.1L45.6 41.4L46.4 41.9L46.4 42.9ZM21.0 22.0L20.9 21.4L21.5 20.9L22.0 21.6L21.7 22.4ZM38.7 22.2L39.4 22.3L39.3 23.1L38.5 22.9ZM26.8 50.8L26.3 49.9L27.3 49.1L28.1 49.9L27.9 51.0ZM23.8 38.8L24.2 37.3L25.6 38.1L24.9 39.3ZM29.3 19.5L28.0 20.0L27.1 19.3L27.6 18.3L28.6 18.4ZM23.1 51.6L21.8 52.6L20.6 51.8L21.7 50.4ZM40.0 36.8L41.4 36.7L41.5 38.0L40.3 38.1ZM33.5 33.1L34.6 34.0L34.2 35.5L32.5 35.5L32.6 34.0ZM51.9 43.7L50.1 43.7L50.3 41.9L51.8 42.1ZM31.2 38.9L30.5 38.2L31.1 37.4L31.9 37.7L32.1 38.6ZM25.2 14.6L26.3 15.1L26.3 16.5L24.8 16.8L24.3 15.5ZM32.4 14.1L34.0 13.9L34.3 15.6L32.3 16.0ZM45.0 41.2L46.0 41.0L46.5 41.9L45.8 42.5L44.8 42.3ZM40.8 47.3L40.2 47.0L40.5 46.4L41.2 46.7ZM37.2 37.3L37.5 36.6L38.2 37.0L37.9 37.7ZM11.7 51.2L11.7 50.2L12.5 50.1L12.8 51.0Z" fill="#fff" opacity=".95"/><path d="M46.7 29.3L47.5 29.4L47.6 30.3L46.6 30.2ZM22.5 26.7L22.9 28.3L21.4 28.6L20.9 27.1ZM33.8 34.0L34.7 32.4L36.2 33.6L35.3 35.0ZM27.5 52.7L26.7 51.7L27.7 50.7L28.7 51.5L28.7 52.7ZM30.7 12.9L31.5 13.2L31.5 13.9L30.9 14.3L30.3 13.7ZM12.0 43.8L12.2 42.7L13.2 43.0L13.6 43.9L12.7 44.6ZM28.2 24.1L27.7 24.5L27.3 23.9L27.6 23.4L28.1 23.6ZM37.2 49.7L37.4 49.0L38.2 49.1L37.9 49.9ZM27.9 52.7L28.1 53.6L27.1 54.2L26.7 53.3L26.9 52.2ZM22.9 23.7L22.0 23.3L22.2 22.4L23.1 22.7ZM37.1 51.9L37.5 53.1L36.3 53.9L35.6 52.3ZM39.6 36.1L39.4 37.1L38.2 37.3L37.7 36.1L38.8 35.6ZM46.6 26.6L46.7 27.7L45.6 28.0L45.4 26.7ZM40.2 51.6L41.1 52.0L41.2 53.1L40.1 53.3L39.2 52.4ZM28.4 49.0L29.0 48.6L29.6 48.9L29.5 49.5L28.8 49.7ZM28.8 50.2L28.7 51.0L27.9 51.0L27.3 50.3L28.2 49.7ZM40.4 51.2L38.9 51.0L38.8 49.5L40.0 49.3L40.7 50.0ZM39.4 20.8L39.2 19.9L40.1 19.4L40.5 20.5ZM29.2 15.5L31.1 16.1L30.4 17.8L28.7 17.4ZM34.0 16.2L33.5 15.0L34.8 14.0L35.9 15.1L35.2 16.2ZM23.6 14.5L23.2 13.4L24.3 12.8L24.6 14.0ZM35.3 18.2L34.5 18.2L34.7 17.3L35.5 17.5ZM21.4 47.2L22.3 47.7L22.1 48.8L20.9 48.8L20.7 47.8Z" fill="#fff" opacity=".62"/><path d="M32.6 9.4L33.6 9.6L33.3 10.6L32.2 10.4ZM35.7 52.1L35.7 51.1L36.6 51.1L36.9 52.1ZM43.0 51.0L42.3 51.0L42.1 50.3L42.8 49.9L43.2 50.5ZM25.7 15.4L26.3 15.1L26.7 15.6L26.4 16.1L25.9 16.0ZM32.2 54.1L30.7 53.3L31.0 51.7L32.7 51.4L32.9 52.9ZM32.3 31.5L31.2 30.2L32.4 29.1L33.3 30.3ZM40.2 30.3L39.8 31.2L38.9 30.7L39.4 29.8ZM29.3 31.8L28.4 32.2L28.1 31.2L29.1 30.8ZM26.4 17.2L27.4 17.0L27.6 18.0L26.6 18.2ZM25.6 37.4L24.9 36.9L25.4 36.2L26.3 36.7ZM29.1 31.4L29.0 32.2L28.0 32.8L27.5 31.7L28.2 30.9ZM43.0 39.6L41.9 39.3L41.9 38.2L42.9 37.8L43.8 38.6ZM35.6 11.8L35.9 10.9L36.8 11.0L36.6 12.1ZM29.6 27.0L28.6 26.7L28.8 25.9L29.8 25.9ZM22.8 24.2L23.8 24.5L23.9 25.6L22.6 25.5ZM23.1 23.7L22.2 24.3L21.2 23.5L22.4 22.6ZM53.2 40.7L51.6 41.6L50.7 40.3L52.0 39.5ZM37.6 16.6L38.4 16.9L38.3 17.6L37.4 17.7ZM48.1 42.8L47.0 43.3L46.3 42.2L47.1 41.2L48.3 41.6Z" fill="#fff" opacity=".34"/><path d="M26.9 9.5L28.3 9.2L28.5 10.4L27.2 11.0ZM35.9 9.2L37.1 9.3L37.1 10.7L35.8 11.1L35.3 10.0ZM22.4 13.7L22.3 12.3L23.5 12.0L24.5 12.8L23.7 13.8ZM39.0 12.1L40.9 11.8L41.3 13.7L39.5 13.8ZM20.2 15.9L20.6 15.0L21.7 15.2L21.9 16.4L20.7 17.0ZM42.7 15.0L44.2 15.2L43.9 16.8L42.5 16.3ZM19.0 17.7L20.4 18.3L19.8 20.0L18.1 19.8L17.8 18.2ZM44.2 19.0L44.6 17.9L45.7 18.4L45.2 19.3ZM17.2 20.7L18.9 21.1L18.1 22.9L16.4 22.1ZM46.9 22.6L45.6 22.4L45.2 21.3L46.2 20.7L47.4 21.2ZM16.3 23.4L17.0 24.3L16.8 25.4L15.7 25.2L15.3 24.1ZM13.8 27.5L14.6 26.2L16.0 26.7L16.4 28.1L14.9 28.6ZM48.4 28.8L48.2 27.0L49.8 26.0L50.5 28.1ZM14.3 29.8L14.1 30.9L13.0 30.8L13.1 29.5ZM48.8 29.6L50.2 29.1L51.1 30.3L50.1 31.2L49.2 30.8ZM12.2 34.2L12.1 33.0L12.9 32.1L14.0 32.8L13.4 33.9ZM13.0 35.7L12.5 37.0L11.2 37.0L10.6 35.7L11.8 34.9ZM53.2 36.7L51.4 37.4L51.3 35.6L52.8 35.1ZM52.1 39.5L52.4 38.1L53.7 38.1L54.3 39.2L53.3 40.0ZM10.6 43.1L9.3 42.5L9.2 41.3L10.3 40.8L11.4 41.8ZM53.8 42.5L53.8 41.4L54.9 41.2L55.1 42.6ZM7.9 44.3L9.6 43.9L10.3 45.1L8.8 46.2ZM56.5 44.6L55.5 45.7L54.0 45.8L54.2 44.3L55.3 43.4ZM53.5 48.7L53.3 47.4L54.2 46.6L55.2 47.4L55.1 48.9ZM52.9 51.7L51.7 50.7L52.7 49.6L53.9 50.5ZM15.6 53.8L16.3 52.3L18.0 53.1L16.9 54.4ZM46.3 52.9L47.7 52.2L48.5 53.4L48.0 54.8L46.6 54.3ZM17.6 55.0L17.6 55.9L16.9 56.1L16.1 55.7L16.7 54.8ZM19.5 55.4L20.2 55.3L20.5 55.8L20.2 56.4L19.4 56.3ZM23.6 55.9L23.1 56.5L22.4 56.2L22.4 55.4L23.4 55.0ZM26.8 56.0L26.5 56.9L25.4 57.1L25.3 56.1L26.0 55.5ZM28.9 55.0L30.1 56.1L29.1 57.2L28.1 56.2ZM32.7 56.2L32.5 57.4L31.3 57.1L31.6 56.0ZM35.7 56.0L35.2 57.0L34.1 56.5L34.8 55.5ZM37.6 57.1L37.2 56.2L37.8 55.3L38.8 55.9L38.8 57.0ZM41.3 56.7L40.5 56.5L40.4 55.7L41.1 55.5L41.7 56.0ZM43.8 55.0L44.5 55.4L44.5 56.2L43.7 56.6L43.2 55.7ZM47.4 55.9L46.5 56.1L46.6 55.2L47.4 55.1Z" fill="#fff" opacity=".85"/>';
function desenho(i){const c=CORES[(i%6+6)%6];
  return `<svg viewBox="4 5 56 56" aria-hidden="true"><defs><linearGradient id="jjA" x1=".25" y1="0" x2=".75" y2="1"><stop stop-color="${c[0]}"/><stop offset=".5" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient><radialGradient id="jjB" cx=".68" cy=".82" r=".5"><stop stop-color="${c[3]}" stop-opacity=".95"/><stop offset="1" stop-color="${c[3]}" stop-opacity="0"/></radialGradient><radialGradient id="jjC" cx=".34" cy=".26" r=".3"><stop stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>${["A","B","C"].map(k=>`<path d="${FORMA}" fill="url(#jj${k})"/>`).join("")}${ACUCAR}</svg>`}

// ---- o que ela não pode cobrir ----
const ENFEITE=".ceu,.meio,.limiar,.ceu-lista,.rays-wrap,.ft-inferno,.jjb,script,style,template,noscript",MIDIA=/^(IMG|PICTURE|VIDEO|AUDIO|IFRAME|CANVAS|SVG|OBJECT|EMBED|A|BUTTON|INPUT|SELECT|TEXTAREA|LABEL|SUMMARY|HR|PROGRESS|METER)$/i;
function ocupados(){
  const L=[],W=document.documentElement.clientWidth,X=scrollX,Y=scrollY,g=document.createRange();
  const por=(r,c,f)=>{const a=Math.max(r.left,c[0])-f,b=Math.max(r.top,c[1])-f,d=Math.min(r.right,c[2])+f,e=Math.min(r.bottom,c[3])+f;if(r.width&&r.height&&d-a>2*f&&e-b>2*f)L.push([a+X,b+Y,d+X,e+Y])};
  (function anda(el,c){
    for(const n of el.childNodes){
      if(n.nodeType===3){if(n.data.trim()){g.selectNodeContents(n);for(const r of g.getClientRects())por(r,c,5)}continue}
      if(n.nodeType!==1||n.matches(ENFEITE))continue;
      const s=getComputedStyle(n);if(s.display==="none"||s.position==="fixed")continue;
      const visto=s.visibility!=="hidden";
      if(visto&&(MIDIA.test(n.tagName)||s.cursor==="pointer"||n.hasAttribute("onclick")||n.hasAttribute("tabindex")||n.isContentEditable)){for(const r of n.getClientRects())por(r,c,4)} // desce nos filhos: o "N memes" do ano sai para fora do botão
      const r=n.getBoundingClientRect();
      // desenho de fundo também conta (papiro, selo…), menos o que cobre a página toda
      if(visto&&s.backgroundImage.includes("url(")&&!(r.width>W*.9&&r.height>innerHeight*.6))por(r,c,2);
      let k=c;if(s.overflowX!=="visible"||s.overflowY!=="visible")k=[Math.max(c[0],r.left),Math.max(c[1],r.top),Math.min(c[2],r.right),Math.min(c[3],r.bottom)];
      anda(n,k)}
  })(document.body,[-1e6,-1e6,1e6,1e6]);
  return L}
const livre=(L,x,y,a)=>!L.some(o=>x<o[2]&&x+a>o[0]&&y<o[3]&&y+a>o[1]);

// ---- sorteio ----
const sorteador=t=>{let h=2166136261;for(const c of t)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
// devolve {x,y,a}: a = lado da área de toque (44 px; em página apertada diminui, mas nunca passa por cima de nada)
// quase sempre fica no miolo da página (o rodapé é igual em todas e tem muito espaço vazio); nunca no canto do botão de voltar ao topo
function lugar(semente,L=ocupados()){
  const W=document.documentElement.clientWidth,H=document.documentElement.scrollHeight,hd=document.querySelector(".hd"),ft=document.querySelector(".ft-band"),topo=(hd?hd.offsetHeight:0)+12,R=sorteador(semente);
  const fim=ft&&R()>.15?ft.getBoundingClientRect().top+scrollY:H;
  for(const [a,n,ate] of [[44,500,fim],[36,500,fim],[28,1000,fim],[44,500,H],[28,1000,H]])for(let i=0;i<n;i++){const x=Math.round(6+R()*(W-a-12)),y=Math.round(topo+R()*(ate-a-topo-10));if(y>=topo&&!(x+a>W-84&&y+a>H-84)&&livre(L,x,y,a))return{x,y,a}}
  return null}
let b=null,semente="",alt=0,larg=0,aqui=null;
function por(){const p=aqui=lugar(semente);alt=document.documentElement.scrollHeight;larg=document.documentElement.clientWidth;b.hidden=!p;if(!p)return;
  b.style.setProperty("--a",p.a+"px");b.style.left=b.style.top="0px";const r=b.getBoundingClientRect();b.style.left=p.x-r.left-scrollX+"px";b.style.top=p.y-r.top-scrollY+"px"}
// a página mudou (abriu uma seção, chegou conteúdo, girou o celular): se algo encostou nela, sorteia de novo
function conferir(){if(!b||!b.isConnected||b.classList.contains("pego"))return;
  const mudou=document.documentElement.scrollHeight!==alt||document.documentElement.clientWidth!==larg,y=aqui?aqui.y-scrollY:0;
  if(!mudou&&(!aqui||y<-innerHeight||y>innerHeight*2))return;
  alt=document.documentElement.scrollHeight;larg=document.documentElement.clientWidth;
  if(!aqui||aqui.x+aqui.a>larg||aqui.y+aqui.a>alt||!livre(ocupados(),aqui.x,aqui.y,aqui.a))por()}
let relogio=0;const depois=()=>{if(!relogio)relogio=setTimeout(()=>{relogio=0;(window.requestIdleCallback||setTimeout)(conferir)},1500)};

async function achou(){
  if(b.classList.contains("pego"))return;const eu=b;NS.jujuba=diaJujuba();NS.jujubas=(NS.jujubas||0)+1;nsSave();
  eu.classList.add("pego");setTimeout(()=>eu.remove(),700);
  const frase=NS.jujubas===1?"🍬 Você achou a jujuba escondida!":`🍬 Jujuba nº ${NS.jujubas} encontrada!`;
  // XP: só com conta (o servidor dá uma vez por dia e diz quanto)
  if(!(typeof SESSAO!=="undefined"&&SESSAO&&SESSAO.usuario)){toast(`${frase} Entre na sua conta para ganhar XP com ela.`,4600);return}
  try{const r=await Api.jujuba({silencioso:true});
    ECO.jujuba_hoje=true;
    if(r&&r.xp_ganho>0){
      if(r.carteira&&Number.isFinite(r.carteira.xp)){ECO.xp=r.carteira.xp;if(Number.isFinite(r.carteira.moedas))ECO.moedas=r.carteira.moedas;renderWallet()}
      xpFlutuante(eu,r.xp_ganho);
      toast(`${frase} Você ganhou +${fmt(r.xp_ganho)} XP. Amanhã ela se esconde em outro lugar do site.`,5000);
    }else toast(`${frase} O XP da jujuba de hoje você já ganhou. Amanhã tem outra!`,4600);
  }catch(e){toast(`${frase} Não consegui dar o XP agora; tente de novo mais tarde.`,4600);NS.jujuba=null;NS.jujubas=Math.max(0,(NS.jujubas||1)-1);nsSave()}
}
// espera a página parar de crescer (memes e fotos chegando) e a abertura sair
const calma=async()=>{let h=0,n=0;for(let i=0;i<24&&n<3;i++){await new Promise(r=>setTimeout(r,400));const x=document.documentElement.scrollHeight;n=x===h&&!document.documentElement.classList.contains("abrindo")?n+1:0;h=x}};
async function esconder(j){
  semente=j.dia+"|"+location.pathname;await calma();if(jujubaJaPega()||document.querySelector(".jjb"))return;
  b=document.createElement("button");b.className="jjb";b.type="button";b.title="?";b.setAttribute("aria-label","Uma jujuba?");b.innerHTML=desenho(j.cor);
  b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();achou()};document.body.appendChild(b);por();
  if(!vigia){vigia=true;new ResizeObserver(depois).observe(document.body);new MutationObserver(depois).observe(document.body,{childList:true,subtree:true});addEventListener("resize",depois)}}
let vigia=false;
window.Jujuba={esconder,desenho,ocupados,lugar,livre};
})();
