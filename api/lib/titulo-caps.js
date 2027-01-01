// Título em CAIXA ALTA não entra no site. Aqui ficam a regra (é caixa alta?), a correção (tudo minúsculo, menos começo de frase,
// nomes próprios, lugares, marcas e siglas) e o aviso com o botão "Corrigir título". O site e a API usam o mesmo arquivo:
// api/lib/titulo-caps.js é cópia idêntica (tests/titulo-caps.test.js confere). Nome que faltar: é só pôr na lista certa, nos dois.
(function(){
const P=s=>s.split(" "),F=s=>s.split("|");
const dobra=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const SIGLAS=new Set(P("MC DJ TV BBB SBT MTV GTA EUA CEO ONU FIFA CBF UFC PT SP RJ MG BH RS SC PR BA PE CE DF GO MT MS PB RN USP ENEM MSN ICQ NBA NFL FBI CIA PS1 PS2 PS3 PS4 PS5 XP LOL WTF VMA COVID LGBT LGBTQIA LGBTQIAPN PM PF CPF RG CNH SUS INSS NASA USB DVD CD VHS PC HD GNT CNN BBC HBO ESPN AACD STF TSE OAB IBGE SPFC SAMU BOPE PSDB PSOL PDT MDB CSGO NPC VIP DNA RPG PVC SOS FGTS IPTU IPVA DETRAN UFRJ UTI TCC EAD IA WCG MPB CPI"));
// o que nunca é nome sozinho, mesmo que sem acento pareça um (PARA × Pará)
const COMUNS=new Set(P("para ira e a o as os de da do das dos em na no nas nos por pra pro que se ou com um uma ao aos ele ela eu voce nos la ca ja so mas mais meu minha seu sua oma mali"));
const LUGARES=P("brasil argentina uruguai paraguai bolívia chile peru equador colômbia venezuela guiana suriname panamá cuba haiti jamaica méxico canadá guatemala honduras nicarágua portugal espanha frança itália alemanha inglaterra escócia irlanda holanda bélgica suíça áustria polônia rússia ucrânia grécia turquia suécia noruega dinamarca finlândia islândia hungria romênia croácia sérvia bulgária israel palestina egito marrocos argélia tunísia nigéria angola moçambique senegal camarões quênia etiópia china japão coreia índia paquistão afeganistão irã iraque síria líbano jordânia dubai tailândia vietnã indonésia filipinas singapura austrália europa áfrica ásia oceania américa amazônia nordeste "+
  "acre alagoas amapá amazonas bahia ceará goiás maranhão pará paraíba paraná pernambuco piauí rondônia roraima sergipe tocantins brasília salvador fortaleza recife olinda manaus belém natal maceió aracaju teresina goiânia cuiabá curitiba florianópolis vitória niterói campinas guarulhos osasco sorocaba jundiaí piracicaba bauru londrina maringá joinville blumenau chapecó criciúma caxias pelotas uberlândia uberaba betim varginha taubaté diadema itaquera copacabana ipanema leblon paris londres roma madri lisboa barcelona berlim moscou tóquio pequim miami orlando hollywood texas califórnia").concat(
  F("são paulo|rio de janeiro|minas gerais|espírito santo|santa catarina|rio grande do sul|rio grande do norte|mato grosso do sul|mato grosso|distrito federal|belo horizonte|porto alegre|porto velho|porto seguro|boa vista|rio branco|campo grande|joão pessoa|são luís|são bernardo|são caetano|são gonçalo|são josé dos campos|ribeirão preto|santo andré|juiz de fora|feira de santana|foz do iguaçu|nova iguaçu|duque de caxias|praia grande|estados unidos|reino unido|arábia saudita|áfrica do sul|nova zelândia|nova york|nova iorque|los angeles|las vegas|porto rico|república dominicana|costa rica|el salvador|cabo verde|coreia do sul|coreia do norte|emirados árabes|buenos aires|guiné-bissau|país de gales|república tcheca|sri lanka|complexo do alemão|avenida paulista"));
// primeiros nomes comuns no Brasil e famosos da internet (os que também são palavra comum, como rosa e linda, ficam de fora)
const PESSOAS=P("abel ademir adilson adriana adriano agatha ágatha alan alberto alessandra alessandro alex alexandra alexandre alice aline alisson amanda amélia ana anderson andré andréa andreia andressa ângela angélica anita anitta antônia antônio ariana ariel arlindo arnaldo arthur artur augusto aurora ayrton bárbara beatriz benedito benício bento bernardo beth betina beto bia bianca breno bruna bruno caio camila camilla carina carla carlinhos carlos carmem carol carolina caroline cássia cássio cátia cauã cecília célia celso césar chico cíntia claudia cláudia cláudio clodovil cleber cléber cleide cristiana cristiane cristiano cristina daiane dani daniel daniela daniele danilo davi débora denise diego dilma diogo dirceu djalma douglas edilson edson eduarda eduardo elaine eliana eliane elisa elza emanuel emily enzo érica erick érico estela esther eva fabiana fabiano fábio fabrício fátima felipe fernanda fernando filipe flávia flávio francisca francisco gabriel gabriela geisy geovana geraldo gilberto gilmar giovana giovanna gisele giulia glauber gleici gleisi graciele gretchen guilherme gustavo heitor helena hélio henrique hugo igor inês ingrid irene isaac isabel isabela isabella isadora ítalo ivete ivo izabel jair jaqueline jeferson jefferson jéssica joana joão joaquim joelma joice jonas jonathan jorge josé joseane josué joyce juliana juliano júlia júlio juliette júnior karen karina karla karol kátia kauã kelly kevin larissa laura leandro leila leonardo letícia lívia lorena lourdes luan luana lucas lúcia luciana luciano lúcio luísa luís luiz luiza luzia magali maicon maiara maísa manoel manuel manuela mara marcela marcelo márcia márcio marco marcos margarida maria mariana marília marina mário marisa maristela marlene marta mateus matheus maurício mauro maxwell mayara mayra melissa michel michele michelle miguel milena milton mirela mônica murilo nádia narcisa natália nathalia nathan nelson neymar nicolas nicole nilton nívea odete olívia orlando oscar osvaldo otávio pablo paloma pâmela patrícia paula paulinho paulo pedrinho pedro pietra priscila rafael rafaela raimunda raimundo raíssa ramon raquel raul rebeca regina reginaldo reinaldo renan renata renato ricardo rita roberta roberto robson rodrigo rogério romário ronaldinho ronaldo rosana rosângela roseli rubens ruth sabrina samanta samuel sandra sarah sebastião sérgio severino sheila sidney sílvia silvio sílvio simone sofia sônia sophia stefany suelen suzana taís tatiana tatiane telma teresa thaís thalita theo thiago tiago tiririca uelinton ursula valdir valéria valter vanessa vânia vera verônica vicente vinicius vinícius virgínia vitor vítor vivian viviane wagner wallace walter wanessa washington wellington wesley william wilson yasmin yuri zé zeca zélia zico zilda").concat(
  P("silva santos oliveira souza sousa lima pereira ferreira almeida gomes martins barbosa ribeiro alves cardoso nunes moreira mendes freitas araújo azevedo bezerra bonner bolsonaro lula temer haddad datena faustão gugu xuxa pelé galvão huck hebe jô inri cazuza legião ludmilla pabllo vittar iza kéfera whindersson felca casimiro cazé luva-de-pedreiro naruto goku pikachu pokémon mário batman superman homem-aranha chaves seu-madruga kiko quico chiquinha jesus deus maomé buda nossa-senhora satanás beyoncé rihanna madonna shakira messi cristiano mbappé maradona obama trump biden putin einstein fernandes gonçalves alvinho belinha bettina boulos porchat edu ney antonieta peppa drácula rafinha tati luccas mari cesar theo léo cleitinho juninho marquinhos serginho zezé luanzinho pikachu proerd galoucura nutella makita pampulha malhação"),
  F("bin laden|michael jackson|silvio santos|ayrton senna|galvão bueno|cid moreira|fátima bernardes|ana maria braga|palmirinha|luciano huck|gil do vigor|inês brasil|nissim ourfali|nossa senhora|papai noel|seu madruga|dona florinda|dona clotilde|homem aranha|luva de pedreiro|caneta azul|sérgio mallandro|lady gaga|justin bieber|britney spears|katy perry|taylor swift|lady di|donald trump|narcisa tamborindeguy|narcisa tamborindéguy|dercy gonçalves|ines brasil|rebeca andrade|mara maravilha|carreta furacão|vira-lata caramelo|wesley safadão|jesus cristo|glória maria|glória pires|rosa weber|clara nunes|gal costa|preta gil|carolina dieckmann|peppa pig|mega da virada|seleção brasileira|ice cube|frank sinatra|caetano veloso|mickey mouse|lagoa da pampulha|esquadrão da moda|big mac"));
const MARCAS=F("YouTube|TikTok|WhatsApp|Facebook|Instagram|Orkut|Twitter|Google|Netflix|Spotify|iPhone|iPad|PlayStation|Xbox|Nintendo|Minecraft|Roblox|FIFA|Nokia|Samsung|Motorola|McDonald's|Coca-Cola|Guaraná|Uber|iFood|Habib's|Casas Bahia|Havan|Lojas Americanas|Magazine Luiza|Mercado Livre|Shopee|Amazon|Microsoft|Windows|Photoshop|Disney|Marvel|Pixar|Star Wars|Harry Potter|Shrek|Rede Globo|Globo|Globoplay|RedeTV|Jovem Pan|Record|Band|Multishow|Jornal Nacional|Big Brother Brasil|Big Brother|Masterchef|MasterChef|Domingão do Faustão|Domingo Legal|Programa do Ratinho|Casos de Família|Sessão da Tarde|Video Show|Tela Quente|Zorra Total|Casseta & Planeta|Porta dos Fundos|Pânico na TV|Tropa de Elite|Cidade de Deus|Avenida Brasil|Kwai|Twitch|Discord|Telegram|Tinder|Kombi|Fusca|Havaianas|Flamengo|Corinthians|Palmeiras|Vasco|Grêmio|Botafogo|Fluminense|Cruzeiro|Copa do Mundo|Libertadores|Champions League|Carnaval|Rock in Rio|Dia dos Pais|Dia das Mães|Não Salvo|Oscar|Grammy|Titanic|Chapolin|Pokémon|Dragon Ball|Free Fire|League of Legends|Counter-Strike|São João|São Jorge|Santo Antônio");
// palavra comum que vira sobrenome quando vem logo depois de um primeiro nome: "Gal Costa", "Carlos Rocha"
const SOBRENOMES=new Set(P("costa rocha dias rosa pinto leite cruz ramos campos prado reis neves pires braga teixeira carvalho castro correia correa duarte fonseca franco garcia guimaraes lopes machado maia melo mello miranda monteiro moraes morais moura nascimento nogueira pacheco paiva peixoto pinheiro porto queiroz rezende ribeiro rodrigues sales sampaio santana santiago siqueira soares tavares torres vargas vasconcelos vaz vieira xavier senna guedes brown neto filho junior frota maravilha bombom black belo serra paz luz gentil passos prior becker rock"));
const MINUSCULAS=new Set(P("a o as os e é de da do das dos di du em na no nas nos num numa um uma com por pra pro pras pros para que se ou à ao aos às"));
const primeira=w=>w.replace(/\p{L}/u,c=>c.toLocaleUpperCase("pt-BR")),nome=s=>s.split(/([\s-]+)/).map((w,i)=>i&&MINUSCULAS.has(w)?w:primeira(w)).join("");
const TOK=/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu,toks=s=>s.match(TOK)||[];

// frases (1 ou mais palavras) → como se escreve cada uma. Chave: as palavras sem acento, minúsculas, juntas por espaço
const MAPA=new Map();let MAIOR=1;
function guarda(M,txt){const p=toks(txt);if(!p.length)return;const k=p.map(dobra).join(" ");if(p.length===1&&(COMUNS.has(k)||k.length<2)){const b=txt.toLocaleLowerCase("pt-BR");if(b!==k&&k.length>2)M.set("="+b,p);return} // só vale escrito com o acento
  M.set(k,p);MAIOR=Math.max(MAIOR,p.length)}
for(const n of [...LUGARES,...PESSOAS])guarda(MAPA,nome(n.replace(/-(?=de-|pedreiro|madruga|senhora)/g," ")));
for(const n of MARCAS)guarda(MAPA,n);
const PRIMEIROS=new Set(PESSOAS.map(dobra));

const maius=w=>/\p{Lu}/u.test(w)&&!/\p{Ll}/u.test(w),letras=w=>(w.match(/\p{L}/gu)||[]).length;
/** O título está em CAIXA ALTA? Quase tudo em maiúscula (6 letras ou mais e 80%), ou três palavras seguidas gritando no meio do título. Sigla não conta. */
function em(t){const W=toks(String(t??"")).filter(w=>!SIGLAS.has(w.toUpperCase())&&letras(w));let L=0,M=0,seg=0,tam=0;
  for(const w of W){const n=letras(w);L+=n;M+=(w.match(/\p{Lu}/gu)||[]).length;if(maius(w)){seg++;tam+=n;if(seg>2&&tam>9)return true}else seg=tam=0}
  return L>5&&M/L>=.8}
/** Devolve o título sem a CAIXA ALTA. "nomes": mais nomes próprios (as páginas da Memepédia). Palavra que já misturava maiúscula e minúscula fica igual. */
function corrigir(t,nomes){t=String(t??"");if(!em(t))return t;
  const X=new Map();let maior=MAIOR;for(const n of nomes||[]){const p=toks(String(n));if(p.length>1||letras(String(n))>3){guarda(X,maius(String(n).replace(/[^\p{L}]/gu,""))||!/\p{Lu}/u.test(n)?nome(String(n).toLocaleLowerCase("pt-BR")):String(n))}}maior=Math.max(maior,MAIOR);
  const T=[...t.matchAll(TOK)].map(m=>({w:m[0],i:m.index,k:dobra(m[0])})),S=T.map(()=>null);
  const sep=j=>t.slice(j?T[j-1].i+T[j-1].w.length:0,T[j].i),ini=j=>!j||/[.!?:…|]|\s[-–—•/]|[-–—•/]\s/.test(sep(j));
  // nomes: a frase mais comprida ganha ("Rio de Janeiro" antes de "Rio")
  for(let j=0;j<T.length;j++)for(let n=Math.min(maior,T.length-j);n>0;n--){if(n>1&&T.slice(j+1,j+n).some((_,q)=>!/^[\s-]+$|^ & $/.test(sep(j+1+q))))continue;
    const k=T.slice(j,j+n).map(x=>x.k).join(" "),e=n===1?"="+T[j].w.toLocaleLowerCase("pt-BR"):"",p=X.get(k)||MAPA.get(k)||MAPA.get(e);if(!p)continue;
    // sem acento digitado, o nome vale; com acento diferente é outra palavra ("é" não é "e")
    for(let q=0;q<n;q++)S[j+q]=dobra(p[q])===T[j+q].k?[...T[j+q].w.toLocaleLowerCase("pt-BR")].map((c,z)=>{const r=[...p[q]][z];return r&&/\p{Lu}/u.test(r)?c.toLocaleUpperCase("pt-BR"):c}).join(""):p[q];
    j+=n-1;break}
  // "Pessoa: fala", "Artista - música" e "Programa | título" (o jeito do site): o que vem antes do sinal, se é curto, é nome
  let cab=0;for(let j=1;j<Math.min(T.length,7)&&!cab;j++)if(/^\s*:\s|^\s+[-–—|]\s/.test(sep(j)))cab=j;else if(/[.!?…,]/.test(sep(j)))break;
  if(cab&&T.slice(0,cab).filter(x=>!MINUSCULAS.has(x.k)).length>3)cab=0;
  let r="",fim=0;
  T.forEach((x,j)=>{let o;const b=x.w.toLocaleLowerCase("pt-BR"),antes=j&&T[j-1];
    if(!maius(x.w))o=x.w;
    else if(SIGLAS.has(x.w)||j&&x.w.length>1&&/^X{0,3}(IX|IV|V?I{0,3})$/.test(x.w)&&!(x.w==="VI"&&/^(eu|ja|nao|nunca|so|que|quando|te|o|a)$/.test(antes.k)))o=x.w;
    else if(S[j])o=ini(j)?primeira(S[j]):S[j];
    else if(antes&&SOBRENOMES.has(x.k)&&PRIMEIROS.has(antes.k)&&/^\s+$/.test(sep(j))||antes&&/^(mc|dj)$/.test(antes.k)&&!MINUSCULAS.has(b)||j<cab&&!MINUSCULAS.has(b))o=primeira(b);
    else o=ini(j)?primeira(b):b;
    if(/^i(Phone|Pad|Food)/.test(S[j]||""))o=S[j];
    r+=t.slice(fim,x.i)+o;fim=x.i+x.w.length});
  return r+t.slice(fim)}

// ---- na tela: aviso embaixo do campo, com o botão ----
const RECUSA="O site não aceita título em CAIXA ALTA.";
const daMemepedia=()=>typeof Pers==="undefined"?[]:Pers.itens.flatMap(p=>[...(p.termos||[]),p.nome]); // o nome vem por último: a grafia dele vale mais que a do apelido
/** Liga o aviso num campo. Devolve { ruim() }: true se ainda está em CAIXA ALTA (e mostra o aviso). o = { oque:"o título", nomes } */
function ligar(inp,o){o=o||{};const oque=o.oque||"título",cx=document.createElement("div");cx.className="tc-av";cx.hidden=true;inp.after(cx);let t=0,meu=false;
  const marca=v=>{if(v){inp.setAttribute("aria-invalid","true");meu=true}else if(meu){inp.removeAttribute("aria-invalid");meu=false}};
  function ver(){clearTimeout(t);const ruim=em(inp.value);
    if(!ruim){if(cx.dataset.v==="ruim"){cx.hidden=true;cx.dataset.v="";marca(false)}return false}
    const novo=corrigir(inp.value,daMemepedia());marca(true);
    if(cx.dataset.v!=="ruim"){cx.dataset.v="ruim";cx.className="tc-av";cx.setAttribute("role","alert");cx.innerHTML='<p><b></b><span class="tc-p">Vai ficar: <i></i></span></p><button type="button"></button>';
      cx.querySelector("b").textContent=oque==="título"?RECUSA:`O site não aceita ${oque} em CAIXA ALTA.`;const b=cx.querySelector("button");b.textContent="Corrigir "+oque;
      b.onclick=()=>{inp.value=corrigir(inp.value,daMemepedia());cx.dataset.v="ok";cx.className="tc-av ok";cx.setAttribute("role","status");cx.textContent="Corrigido! Confira se os nomes próprios ficaram com letra maiúscula.";marca(false);inp.dispatchEvent(new Event("input",{bubbles:true}));inp.focus()}}
    cx.querySelector("i").textContent=novo;cx.hidden=false;return true}
  inp.addEventListener("input",()=>{clearTimeout(t);if(cx.dataset.v==="ruim"&&!em(inp.value))return ver();t=setTimeout(ver,500)});inp.addEventListener("blur",ver);if(inp.value)ver();
  return{ruim:ver}}
globalThis.TituloCaps={em,corrigir,ligar,RECUSA};
})();
