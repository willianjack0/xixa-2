// Avatar de gatinho (do protótipo original)

const SG={
 fur:[["Cinza","#9b9ba1"],["Laranja","#e8932f"],["Preto","#24242a"],["Branco","#f2eee6"],["Marrom","#8a6a45"],["Grafite","#5b5c66"],["Creme","#e6c99a"],["Azulado","#7d8ca6"],["Chocolate","#4a3226"],["Rosa (Sphynx)","#efb6c4"],["Prata","#c9ccd4"],["Caramelo","#c98a45"],["Canela","#a0623e"],["Lilás","#b9a7b8"],["Dourado","#dcae5a"]],
 pat:["Liso","Tigrado","Pintado","Smoking","Máscara","Tartaruga","Tricolor","Siamês","Peludo"],
 eye:[["Âmbar","#e6a21a"],["Verde","#5bbf3a"],["Azul","#2f8cff"],["Esmeralda","#19c29a"],["Roxo","#9a5cff"],["Mel","#c98a2a"],["Cinza","#9aa7b3"],["Heterocromia (azul e âmbar)","#2f8cff","#e6a21a"]],
 acc:[["Nenhum"],["Óculos redondo"],["Óculos escuro"],["Boné"],["Gorro"],["Fone"],["Bandana"],["Corrente"],["Monóculo"],["Viseira"],["Piercing na sobrancelha"],["Laço"],["Coroa"],["Gravata-borboleta"],["Cartola"],["Brinco de argola"],["Óculos 3D"],["Coleira com sininho"],["Chupeta"],["Óculos de coração"],["Flor na orelha"]],
 clo:[["Hoodie","#1c1c24"],["Camiseta","#ececec"],["Jaqueta jeans","#3d6aa8"],["Moletom","#cfc7b4"],["Jaqueta bomber","#4b5a3a"],["Camisa xadrez","#b3262d"],["Regata","#22222a"],["Pelado","#0000"],["Camisa canarinho","#f4d01e"],["Camisa florida","#1fa3a0"],["Terno","#2b2f3a"],["Listrada","#f4f4f4"],["Puffer","#e2542f"],["Suéter de tricô","#7a4ea8"],["Jaqueta de couro","#5a3a2a"],
  // uniformes de time (UNIFORMES, logo abaixo): ficam juntos num quadro só do editor
  ["Uniforme branco","#fbfbf8"],["Uniforme verde","#0f7a43"],["Uniforme branco com faixas vermelha e preta no peito","#fbfbf8"],["Uniforme preto com listras finas brancas","#17171b"],["Uniforme com faixas vermelhas e pretas","#c8102e"],["Uniforme com listras grená, verdes e brancas","#7b1230"],["Uniforme preto com faixa branca na diagonal","#17171b"],["Uniforme com listras largas pretas e brancas","#ffffff"],["Uniforme com listras azuis, pretas e brancas","#39a9e0"],["Uniforme vermelho","#d6101f"],["Uniforme azul","#1b3fae"],["Uniforme com listras pretas e brancas","#ffffff"],["Uniforme com listras azuis, vermelhas e brancas","#ffffff"],["Uniforme com listras vermelhas e pretas","#c8102e"],["Uniforme com faixas azuis, brancas e vermelhas","#1b4db3"],["Uniforme branco com duas faixas verdes","#fbfbf8"],["Uniforme com faixas pretas, brancas e vermelhas","#17171b"],["Uniforme com listras vermelhas e brancas","#ffffff"],["Uniforme com listras azul-claras e brancas","#ffffff"],["Uniforme branco com faixa preta na diagonal","#fbfbf8"],["Uniforme de onça-pintada","#f7b81f"],["Uniforme amarelo com faixa verde, branca e vermelha","#ffd21f"],["Uniforme com faixas amarelas, pretas e brancas","#ffd21f"],["Uniforme azul com azulejos","#1d4fc4"],["Uniforme grená","#6b1028"],["Uniforme azul-marinho","#13214d"],["Uniforme amarelo com laterais verdes","#ffd21f"],["Uniforme com listras verdes e brancas","#ffffff"]],
 bg:[["Azul",["#2a6bff","#0a2a8a"]],["Roxo",["#7a4dff","#2a1070"]],["Rosa",["#ff6bd0","#7a2aa8"]],["Verde",["#19c29a","#06503f"]],["Sol",["#ffb12a","#d9561a"]],["Noite",["#1a1f4a","#05060f"]],["Menta",["#7ef0c8","#1a8a7a"]],["Vermelho",["#ff5a6a","#7a1030"]],
  // bandeiras do orgulho, uma por letra da sigla LGBTQIAPN+ (e o "+" com a Progress Pride): listras de cima para baixo
  ["Bandeira lésbica",["#ff9a56","#a30262"],{l:["#d52d00","#ff9a56","#ffffff","#d362a4","#a30262"]}],
  ["Bandeira gay",["#26ceaa","#3d1a78"],{l:["#078d70","#26ceaa","#98e8c1","#ffffff","#7bade2","#5049cc","#3d1a78"]}],
  ["Bandeira bissexual",["#d60270","#0038a8"],{l:["#d60270","#d60270","#9b4f96","#0038a8","#0038a8"]}],
  ["Bandeira trans",["#5bcefa","#f5a9b8"],{l:["#5bcefa","#f5a9b8","#ffffff","#f5a9b8","#5bcefa"]}],
  ["Bandeira queer",["#b57edc","#4a8123"],{l:["#b57edc","#ffffff","#4a8123"]}],
  ["Bandeira intersexo",["#ffd800","#7902aa"],{t:"intersexo"}],
  ["Bandeira assexual",["#a3a3a3","#800080"],{l:["#000000","#a3a3a3","#ffffff","#800080"]}],
  ["Bandeira pansexual",["#ff218c","#21b1ff"],{l:["#ff218c","#ffd800","#21b1ff"]}],
  ["Bandeira não-binária",["#fcf434","#9c59d1"],{l:["#fcf434","#ffffff","#9c59d1","#2c2c2c"]}],
  ["Progress Pride",["#e40303","#732982"],{t:"progress"}],
  // mais cores: entram no fim porque o gato salvo guarda o número do fundo
  ["Amarelo",["#ffe95a","#d9a400"]],["Céu",["#7fdcff","#1b7fc4"]],["Prata",["#eef2f7","#8a95a5"]],["Chocolate",["#b9794a","#4a2713"]]]
};
// ícones do editor: "Nenhum" é o sinal de proibido; os outros são o próprio acessório, desenhado sem o gato
const sgIco=i=>i?GATINHO.acessorio(i):'<svg class="sg-ic" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><circle cx="16" cy="16" r="11" fill="none" stroke="#e5383b" stroke-width="3.4"/><path d="M8.5 23.5L23.5 8.5" stroke="#e5383b" stroke-width="3.4" stroke-linecap="round"/></svg>';
let sgN=0;
const SPHYNX=9; // "Rosa" vira gato Sphynx (sem pelo)
// cores derivadas do pelo (sombra e brilho) para o gatinho "Fofinho"
function mixHex(a,b,t){const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const A=p(a),B=p(b);return"#"+A.map((x,i)=>Math.round(x+(B[i]-x)*t).toString(16).padStart(2,"0")).join("")}
// selo da patente (ranking): fundo na cor da patente e letra clareada/escurecida até ler bem (contraste ≥ 4,5) nos dois temas
function lumSelo(h){return[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)).reduce((t,v,i)=>t+v*[.2126,.7152,.0722][i],0)}
function contrasteHex(a,b){const x=lumSelo(a),y=lumSelo(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function corSelo(cor){const c=/^#[0-9a-f]{6}$/i.test(cor||"")?cor:"#9aa3b2";
  const um=escuro=>{const bg=escuro?mixHex(c,"#0b1626",.68):mixHex(c,"#ffffff",.86),alvo=escuro?"#ffffff":"#000000";
    let t=.35,tx=mixHex(c,alvo,t);while(contrasteHex(tx,bg)<4.6&&t<1){t=Math.min(1,t+.05);tx=mixHex(c,alvo,t)}
    return {tx,bg,bd:escuro?mixHex(c,"#0b1626",.35):mixHex(c,"#ffffff",.55)}};
  const L=um(false),D=um(true); // as duas versões vão como variáveis: trocar o tema não precisa redesenhar a lista
  return `--sl-tx:${L.tx};--sl-bg:${L.bg};--sl-bd:${L.bd};--sd-tx:${D.tx};--sd-bg:${D.bg};--sd-bd:${D.bd}`}
const lumHex=h=>{const p=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);return .2126*p[0]+.7152*p[1]+.0722*p[2]};
// uniformes de time (sem nome, escudo nem patrocínio de ninguém: só as cores). Cada um é uma roupa de SG.clo a partir do UNI0, na mesma ordem: [cor da gola, desenho por cima da cor da camisa].
// Uniforme novo entra no fim daqui e de SG.clo. O desenho é feito no corpo do gato (y de 280 a 430); no quadro do editor ele é esticado para a camisa inteira.
const UNI0=15,UNIFORMES=(()=>{
  const n=(q,f)=>Array.from({length:q},(_,i)=>f(i)).join(""),dg=(c,d)=>`<path d="${d}" fill="${c}"/>`;
  const vs=(cs,w,x0)=>n(Math.ceil(300/w),i=>dg(cs[i%cs.length],`M${x0+i*w} 280h${w+.5}v150h-${w+.5}z`)); // listras em pé, da esquerda para a direita
  const ve=(c,w,g)=>n(Math.ceil(150/(w+g)),i=>{const x=200-w/2+i*(w+g);return dg(c,`M${x} 280h${w}v150h-${w}z`+(i?`M${400-x-w} 280h${w}v150h-${w}z`:""))}); // listras em pé, espelhadas a partir do meio
  const hs=l=>l.map(([y,h,c])=>dg(c,`M40 ${y}h320v${h}h-320z`)).join(""); // faixas retas no peito
  const hr=(cs,h)=>n(Math.ceil(140/h),i=>dg(cs[i%cs.length],`M40 ${292+i*h}Q200 ${280+i*h} 360 ${292+i*h}v${h+1}Q200 ${281+(i+1)*h} 40 ${293+(i+1)*h}z`)); // faixas deitadas no corpo todo
  const ox=i=>62+i%9*35+(Math.floor(i/9)%2?17:0)+i*7%5,oy=i=>300+Math.floor(i/9)*28;
  const ONCA=`<g stroke="#1d1712" stroke-width="5.5" fill="none" stroke-linecap="round">${n(45,i=>`<path transform="translate(${ox(i)} ${oy(i)}) rotate(${i*77%360})" d="M-9-5C-6-12 4-12 8-6M9 0C10 7 4 11-2 10M-9 8C-13 4-13 0-11-2"/>`)}<path stroke="#a86a12" stroke-width="7" d="${n(45,i=>`M${ox(i)} ${oy(i)}h0`)}"/></g>`;
  const AZUL=`<path fill="none" stroke="#7fb2ff" stroke-width="2.6" opacity=".85" d="${n(28,i=>`M${60+i%7*42} ${300+Math.floor(i/7)*36}m-20-17h40v34h-40zm20 3q12 14 0 28q-12-14 0-28m-17 14q17-9 34 0q-17 9-34 0`)}"/>`;
  return[
    ["#1a1a1e",""],
    ["#ffffff",""],
    ["#d7202c",hs([[362,17,"#d7202c"],[379,8,"#fbfbf8"],[387,17,"#17171b"]])],
    ["#ffffff",ve("#fbfbf8",7,23)],
    ["#17171b",hr(["#c8102e","#17171b"],25)],
    ["#ffffff",vs(["#7b1230","#7b1230","#7b1230","#fff","#0d6b3e","#0d6b3e","#0d6b3e","#fff"],8.5,38)],
    ["#ffffff",dg("#fff","M96 270L330 440H266L46 280z")],
    ["#17171b",ve("#17171b",25,25)],
    ["#17171b",vs(["#39a9e0","#39a9e0","#39a9e0","#fff","#17171b","#17171b","#17171b","#fff"],9.5,38)],
    ["#ffffff",""],
    ["#ffffff",""],
    ["#17171b",ve("#17171b",17,17)],
    ["#1552b5",vs(["#1552b5","#1552b5","#fff","#d6202f","#d6202f","#fff"],11,34)],
    ["#17171b",ve("#17171b",21,21)],
    ["#ffffff",hr(["#1b4db3","#fff","#d6202f","#fff"],17)],
    ["#0b6b3a",hs([[364,14,"#0b6b3a"],[388,14,"#0b6b3a"]])],
    ["#ffffff",hr(["#17171b","#fff","#d6202f"],20)],
    ["#d6101f",ve("#d6101f",20,20)],
    ["#ffffff",ve("#4cb3e8",20,20)],
    ["#17171b",dg("#17171b","M304 270L70 440H134L354 280z")],
    ["#17171b",ONCA],
    ["#0b7a3c",hs([[356,14,"#0b7a3c"],[370,8,"#fff"],[378,14,"#d6202f"]])],
    ["#17171b",hr(["#ffd21f","#17171b","#fff"],16)],
    ["#d6202f",AZUL],
    ["#ffffff",""],
    ["#ffffff",""],
    ["#0b7a3c",dg("#0b7a3c","M40 270H112L94 430H40zM288 270H360V430H306z")],
    ["#0b7a3c",vs(["#0b7a3c","#fff"],19,52)],
  ].map(([gola,d])=>({gola,d,solto:d===ONCA||d===AZUL}));
})();
// a camisa do quadro "Uniforme de time" enquanto ninguém escolheu a cor: todas as cores, para não ser de time nenhum
const UNI_NEUTRO={gola:"#2b2c3b",d:["#e5383b","#ffd21f","#1f9d4b","#2f6bff","#17171b","#ffffff"].map((c,i)=>`<path d="M${i?84+i*39:40} 270h${i?39.5:83.5}v170h-${i?39.5:83.5}z" fill="${c}"/>`).join("")};
// Gatinho "fofinho" (nov/2026): só o desenho mudou. As opções salvas (fur, pat, eye, acc, clo, bg) continuam as mesmas,
// então quem já montou o gato vê o mesmo gato, com o traço novo.
// fundo-bandeira do gatinho (viewBox 200x200). A interssexo tem o anel no meio: com o gato na frente, vira uma auréola.
function bandeiraSVG(f){
  if(f.t==="intersexo")return`<rect width="200" height="200" fill="#ffd800"/><circle cx="100" cy="92" r="74" fill="none" stroke="#7902aa" stroke-width="16"/>`;
  if(f.t==="progress"){const r=["#e40303","#ff8c00","#ffed00","#008026","#24408e","#732982"],v=["#000000","#784f17","#5bcefa","#f5a9b8","#ffffff"];
    let s=r.map((c,i)=>`<rect y="${(i*200/6).toFixed(2)}" width="200" height="${(200/6+.6).toFixed(2)}" fill="${c}"/>`).join("");
    // a seta da Progress Pride: cinco chevrons saindo da esquerda (de fora para dentro: preto, marrom, azul, rosa, branco)
    v.forEach((c,i)=>{const x=96-i*16;s+=`<path d="M0 ${-4} L${x-100+4} -4 L${x} 100 L${x-100+4} 204 L0 204Z" fill="${c}"/>`});
    return s}
  const L=f.l,h=200/L.length;return L.map((c,i)=>`<rect y="${(i*h).toFixed(2)}" width="200" height="${(h+.6).toFixed(2)}" fill="${c}"/>`).join("");
}
// Gatinho (jan/2027): contorno escuro como o das chamas e do J.C. do site, sombra e luz de borda limpa. As opções salvas (fur, pat, eye, acc, clo, bg) são as mesmas
// de antes, então quem já montou o gato vê o mesmo gato; "exp" (a expressão) é opcional e, sem ela, vale 0, "Tranquilo". Neutro de propósito: sem cílios.
// Tudo num quadro de 400x400, com os olhos em (151,205) e (249,205).
const GATINHO=(()=>{
let N=0;const K="#33151a" /* cor do contorno */,W=6.2,f1=n=>Math.round(n*10)/10;
const mix=mixHex,lum=lumHex;
const tr=(x0,y0,cx,cy,x1,y1,w,c)=>{const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=-dy/l*w,ny=dx/l*w;return`<path d="M${f1(x0)} ${f1(y0)}Q${f1(cx+nx)} ${f1(cy+ny)} ${f1(x1)} ${f1(y1)}Q${f1(cx-nx)} ${f1(cy-ny)} ${f1(x0)} ${f1(y0)}Z" fill="${c}"/>`};
const el=(x,y,a,b)=>`M${x-a} ${y}a${a} ${b} 0 1 0 ${2*a} 0a${a} ${b} 0 1 0 ${-2*a} 0Z`;
const ln=(w=W)=>` stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const L=(d,c,w,x="")=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${/linecap/.test(x)?"":' stroke-linecap="round"'} stroke-linejoin="round"${x}/>`;
const T=(...a)=>tr(...a,K),so=c=>mix(c,"#4a1f6e",.2),lu=c=>mix(c,"#ffffff",.3);
const espelha=x=>`<g transform="translate(400 0) scale(-1 1)">${x}</g>`;
const EXP=[["Tranquilo",{}],["Sorriso",{b:"aberta"}],["Gargalhada",{o:["arco","arco"],b:"grande",x:"lagrimas"}],["Piscadinha",{o:["n","arco"],b:"aberta"}],["Apaixonado",{o:["cora","cora"],b:"aberta"}],["Deslumbrado",{o:["estrela","estrela"],b:"grande"}],["Linguinha",{o:["n","arco"],b:"lingua"}],["Debochado",{o:["meia","meia"],s:[2,-9,-13,-7],b:"torta"}],["Bravo",{o:["bravo","bravo"],s:[15,-3,15,-3],b:"triste",x:"veia"}],["Triste",{s:[-9,5,-9,5],b:"triste",x:"gota"}],["Chocado",{o:["susto","susto"],s:[-9,-6,-9,-6],b:"o",x:"suor"}],["Com sono",{o:["sono","sono"],b:"o2",x:"zzz"}]];
// partes: "tudo" (padrão), "semfundo" (404), "acc" ou "clo" (só o acessório ou só a roupa, para os quadros do editor)
function svg(o,partes){
  const id="g"+(N++)+"_",sph=o.fur===9,fur=sph?"#f0b9c6":SG.fur[o.fur][1],pat=sph?0:o.pat,acc=o.acc|0,clo=o.clo|0,esc=lum(fur)<.2;let defs="",s="";
  const clip=(k,d)=>{defs+=`<clipPath id="${id}${k}"><path d="${d}"/></clipPath>`;return` clip-path="url(#${id}${k})"`};
  let np=0;
  // peça: cor, luz em cima à esquerda, sombra embaixo à direita e o contorno
  const p=(d,cor,l,q={})=>{const[x,y,a,b]=l,cp=clip("p"+np++,d),lx=x+12,ly=y+14,la=a+6,lb=b+7;
    return`<path d="${d}" fill="${cor}"/><g${cp}>${q.d||""}${q.lz===0?"":`<path d="M${lx-la} ${ly}A${la} ${lb} 0 0 1 ${lx} ${ly-lb}V-60H-60V${ly}Z" fill="${q.lz||lu(cor)}" opacity="${q.ol||.6}"/>`}<path d="M${f1(x+a*.866)} ${f1(y-b*.5)}A${a} ${b} 0 0 1 ${f1(x-a*.5)} ${f1(y+b*.866)}L-60 ${f1(y+b)}V470H470V-60H${f1(x+a*.866)}Z" fill="${q.sb||so(cor)}" opacity="${q.os||.9}"/>${q.c||""}</g><path d="${d}" fill="none"${ln(q.w)}/>`};
  // ---------- corpo e roupa
  const OM="M66 420C66 350 104 316 150 303H250C296 316 334 350 334 420Z",GO="M66 420C66 350 104 316 148 304C156 336 178 350 200 350C222 350 244 336 252 304C296 316 334 350 334 420Z",VE="M66 420C66 350 104 316 148 304L200 366L252 304C296 316 334 350 334 420Z",lc=[170,392,138,102];
  const pele=p(OM,fur,lc,{lz:0}),manga=(c=K)=>T(110,360,106,388,111,420,2.6)+T(290,360,294,388,289,420,2.6),bt=(x,y,c="#f4efe6",r=4.5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"${ln(2.6)}/>`;
  const gola=(d,c,w)=>L(d,K,w+9)+L(d,c,w)+L(d,lu(c),w*.25,` transform="translate(-1.5 -${w*.22})" opacity=".8"`),RED="M148 304C156 336 178 350 200 350C222 350 244 336 252 304";
  const lap=(d,c,l,q)=>p(d,c,l,q)+espelha(p(d,c,[l[0]+12,l[1],l[2],l[3]],q));
  const cola=(c,e="")=>[1,-1].map(q=>{const m=x=>200+q*x;return p(`M${m(36)} 294C${m(50)} 294 ${m(64)} 299 ${m(71)} 305L${m(76)} 334C${m(60)} 346 ${m(42)} 354 ${m(27)} 358L${m(3)} 346Z`,c,[m(40)-6,316,40,30],{w:5})+(e?L(`M${m(62)} 312L${m(67)} 329C${m(54)} 339 ${m(42)} 345 ${m(29)} 349`,e,2,' stroke-dasharray="6 5"'):"")}).join("");
  const flor=(x,y,c,z=1)=>`<g transform="translate(${x} ${y}) scale(${z})" fill="${c}">${[0,72,144,216,288].map(a=>`<ellipse cy="-9" rx="6.5" ry="9" transform="rotate(${a})"/>`).join("")}<circle r="5" fill="#ffd23f"/></g>`;
  const R=[
   ()=>{const l="#50536d",b="#191a26";return p(OM,"#2b2c3b",lc,{lz:l,sb:b,ol:1})+manga()+p("M122 316C104 286 134 272 200 272C266 272 296 286 278 316C268 342 238 358 200 360C162 358 132 342 122 316Z","#2b2c3b",[186,302,84,44],{lz:l,sb:b,ol:1})+`<path d="M142 304C154 332 178 342 200 342C222 342 246 332 258 304Z" fill="#12131c"/>`+[178,222].map(x=>L(`M${x} 348v38`,K,10)+L(`M${x} 348v38`,"#efeae0",5)).join("")},
   ()=>pele+p(GO,"#f3f3f1",lc,{sb:"#cfcadb",lz:"#ffffff"})+manga()+L("M144 310C152 344 176 361 200 361C224 361 248 344 256 310","#b9b3c6",2.4)+L("M74 386Q90 380 108 384M326 386Q310 380 292 384","#b9b3c6",2.4),
   ()=>pele+p(VE,"#4279bd",lc)+manga()+T(200,364,199,390,200,420,2.4)+L("M211 368V420","#f3c26b",2,' stroke-dasharray="6 5"')+cola("#5a93d8","#f3c26b")+[1,-1].map(q=>{const x=200+q*56;return`<path d="M${x} 376h${q*36}v8l${-q*18} 8l${-q*18}-8z" fill="#5488c6"${ln(3.6)}/>`+bt(x+q*18,383,"#f3c26b",3.4)}).join(""),
   ()=>pele+p(GO,"#d3cab6",lc)+T(150,318,126,360,112,420,2.4)+T(250,318,274,360,288,420,2.4)+gola(RED,"#bfb59e",13)+[[162,328,157,336],[176,340,173,349],[192,345,191,354],[208,345,209,354],[224,340,227,349],[238,328,243,336]].map(a=>L(`M${a[0]} ${a[1]}L${a[2]} ${a[3]}`,"#94896f",2.4)).join(""),
   ()=>pele+p(VE,"#5c6e45",lc)+manga()+L("M200 366V420",K,9)+L("M200 366V420","#d9d4c4",3.4,' stroke-dasharray="3 4" stroke-linecap="butt"')+`<path d="M214 384L250 374" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`+gola("M146 306C154 330 176 350 199 362C224 350 246 330 254 306","#e08a2c",13),
   ()=>{const q=clip("xa",VE);return pele+p(VE,"#c8303a",lc,{d:`<g${q}>${[84,116,148,180,212,244,276,308].map(x=>`<path d="M${x} 290V420" stroke="#5a1020" stroke-width="9" opacity=".55"/>`).join("")}${[322,350,378,406].map(y=>`<path d="M60 ${y}H340" stroke="#5a1020" stroke-width="9" opacity=".55"/>`).join("")}${[100,164,228,292].map(x=>`<path d="M${x} 290V420" stroke="#ffd9a8" stroke-width="2" opacity=".7"/>`).join("")}${[336,392].map(y=>`<path d="M60 ${y}H340" stroke="#ffd9a8" stroke-width="2" opacity=".7"/>`).join("")}</g>`})+T(200,364,199,390,200,420,2.4)+bt(208,384)+bt(208,408)+cola("#d8414a")},
   // regata: alças largas, cava funda e o ombro à mostra
   ()=>{const d="M116 313C130 346 122 374 96 392L92 430H308L304 392C278 374 270 346 284 313L250 303C248 342 224 364 200 364C176 364 152 342 150 303Z";return pele+p(d,"#f4f2ee",[180,386,96,66],{sb:"#cfcadb",lz:"#ffffff"})+L("M125 317C137 350 128 378 103 396M275 317C263 350 272 378 297 396","#2f63d8",5)+L("M146 309C146 350 174 373 200 373C226 373 254 350 254 309","#2f63d8",5)},
   ()=>pele+(sph?"":`<path d="M152 312C158 326 162 338 170 350L177 342L185 366L193 354L200 380L207 354L215 366L223 342L230 350C238 338 242 326 248 312Z" fill="${mix(fur,"#fffaf2",esc?.2:.55)}"/>`)+T(104,372,100,394,104,420,2.6)+T(296,372,300,394,296,420,2.6),
   ()=>pele+p(VE,"#fbd22a",lc,{sb:"#efa81e",lz:"#ffec88",ol:.9})+manga()+L("M72 388C84 380 96 378 109 382M328 388C316 380 304 378 291 382","#1f9d4b",7)+gola("M148 306L200 364L252 306","#1f9d4b",11),
   ()=>pele+p(VE,"#1fa3a0",lc,{c:flor(98,362,"#ffd9e6")+flor(140,398,"#ff6b8a")+flor(262,392,"#ffb347")+flor(306,366,"#ff6b8a",.9)+flor(178,384,"#fff3b0",.8)+flor(226,412,"#ffd9e6",.9)+L("M118 340q8 10 4 18M286 340q-10 6-8 18M160 412q10-4 8-14","#0d6b5a",4)})+manga()+T(200,364,199,390,200,420,2.4)+cola("#2bb8b4"),
   ()=>{const m=(q,x)=>200+q*x;return p(OM,"#343a4e",lc,{lz:"#59617e",sb:"#1f2333",ol:1})+manga()+`<path d="M152 298L200 412L248 298Z" fill="#fdfbf7"/><path d="M152 298L166 332C188 324 214 322 234 330L248 298Z" fill="#cfc9de"/>`+p("M189 324H211L207 342L219 386L200 408L181 386L193 342Z","#d5303c",[192,362,18,46],{w:4.6})+[1,-1].map(q=>`<path d="M${m(q,5)} 324L${m(q,44)} 297L${m(q,54)} 304L${m(q,26)} 346Z" fill="#fff"${ln(4.6)}/>`+p(`M${m(q,48)} 298L${m(q,76)} 310L${m(q,82)} 344L${m(q,58)} 350L${m(q,66)} 362L${m(q,4)} 424H${m(q,-2)}V410Z`,"#434a63",[m(q,52)-6,340,34,52],{lz:"#6b7394",sb:"#282d40",w:5})).join("")},
   ()=>pele+p(GO,"#f6f4ef",lc,{sb:"#cfcadb",lz:"#ffffff",d:[322,346,370,394,418].map(y=>L(`M56 ${y+10}Q200 ${y-12} 344 ${y+10}`,"#2b4a92",10,' stroke-linecap="butt"')).join("")})+manga()+gola(RED,"#2b4a92",8),
   ()=>p("M50 420C50 344 96 306 146 296H254C304 306 350 344 350 420Z","#e2542f",[176,380,136,92],{c:[330,362,394].map(y=>L(`M50 ${y+12}Q120 ${y-8} 199 ${y+4}M350 ${y+12}Q280 ${y-8} 201 ${y+4}`,"#8c2614",4)+L(`M84 ${y+14}Q130 ${y+4} 180 ${y+13}`,"#ff9a72",4,' opacity=".8"')).join("")})+L("M200 340V420",K,8)+L("M200 340V420","#ffd9a8",3,' stroke-dasharray="3 4" stroke-linecap="butt"')+p("M126 306C120 282 150 276 200 276C250 276 280 282 274 306C270 334 238 350 200 350C162 350 130 334 126 306Z","#c9431f",[184,302,72,40]),
   ()=>p(OM,"#7a4ea8",lc,{c:[104,152,248,296].map(x=>[340,364,388,412].map(y=>L(`M${x-9} ${y}l9 10 9-10`,"#a57fd0",4)).join("")).join("")+[128,272].map(x=>L(`M${x} 320V420`,"#5a3585",3)).join("")+[346,372,398].map(y=>L(`M190 ${y}q10 12 20 0M190 ${y+13}q10-12 20 0`,"#a57fd0",4)).join("")})+p("M130 306C126 284 152 280 200 280C248 280 274 284 270 306C266 330 236 344 200 344C164 344 134 330 130 306Z","#8a5cba",[186,300,70,36],{c:[146,162,178,194,210,226,242,258].map(x=>L(`M${x} 290V346`,"#5a3585",2.6)).join("")}),
   ()=>pele+p(VE,"#6b4632",lc,{sb:"#452a1e",lz:"#96694c"})+manga()+`<path d="M166 326L200 420H234V326Z" fill="#ece6da"${ln(4.6)}/>`+L("M176 348Q200 362 224 348","#b9b3c6",2.4)+[1,-1].map(q=>{const m=x=>200+q*x;return p(`M${m(40)} 296L${m(74)} 308L${m(84)} 346L${m(60)} 352L${m(66)} 366L${m(18)} 424H${m(8)}L${m(30)} 350Z`,"#7d543d",[m(50)-6,338,36,54],{w:5,sb:"#50301f",lz:"#a87a5a"})+bt(m(62),330,"#d9d2c4",3.6)+L(`M${m(58)} 384L${m(88)} 378`,"#d9d2c4",3,' stroke-dasharray="3 4" stroke-linecap="butt"')}).join("")];
  // no editor cada roupa aparece inteira, fora do gato: gola, mangas e barra
  if(partes==="clo"){
    const GL="M148 66C162 104 238 104 252 66",CT=GL+"L300 84L362 158L310 200L290 176V336C250 344 150 344 110 336V176L90 200L38 158L100 84Z",LG=GL+"L298 82C332 104 352 204 360 312L306 320L290 196V336C250 344 150 344 110 336V196L94 320L40 312C48 204 68 104 102 82Z",
      VG="M148 66L200 150L252 66",CV=VG+CT.slice(GL.length),LV=VG+LG.slice(GL.length),l=[176,190,150,150],tras=c=>`<path d="M148 66C166 52 234 52 252 66L236 112H164Z" fill="${mix(c,"#1a0a2c",.45)}"${ln()}/>`,
      cost=T(110,176,116,250,110,320,2.4)+T(290,176,284,250,290,320,2.4),pun=c=>`<path d="M40 312L94 320L91 298L43 290ZM360 312L306 320L309 298L357 290Z" fill="${c}"${ln(5)}/>`,barra=c=>`<path d="M110 312C150 320 250 320 290 312V336C250 344 150 344 110 336Z" fill="${c}"${ln(5)}/>`,
      zip=L("M200 150V338",K,9)+L("M200 150V338","#d9d4c4",3.4,' stroke-dasharray="4 5" stroke-linecap="butt"'),gl=(c,d=GL)=>L(d,K,24)+L(d,c,14),
      ab=(c,e="")=>[1,-1].map(q=>{const m=x=>200+q*x;return p(`M${m(52)} 62L${m(70)} 78L${m(64)} 126L${m(38)} 146L${m(0)} 150Z`,c,[m(40)-6,96,40,40],{w:5,lz:0})+(e?L(`M${m(60)} 84L${m(56)} 120L${m(36)} 135`,e,3,' stroke-dasharray="7 6"'):"")}).join(""),
      bot=c=>[186,226,266,306].map(y=>bt(208,y,c,5)).join(""),fx=L("M200 150V338",K,4.5);
    if(clo>=UNI0){const u=UNIFORMES[clo-UNI0]||UNI_NEUTRO,c=(SG.clo[clo]||["","#ffffff"])[1],
      // listras e faixas esticam para a camisa inteira; onça e azulejo se repetem, para não deformar
      d=u.solto?[-142,0,142].map(y=>`<g transform="translate(-40 ${y-220}) scale(1.2)">${u.d}</g>`).join(""):`<g transform="translate(-30 -549) scale(1.15 2.1)">${u.d}</g>`;
      s=tras(mix(u.gola,"#1a0a2c",.2))+p(CT,c,l,{lz:0,d})+cost+gl(u.gola);return{defs,s}}
    s=[()=>tras("#2b2c3b")+p(LG,"#3a3c50",l,{lz:"#5a5d78",sb:"#232432"})+cost+pun("#2b2c3b")+barra("#2b2c3b")+p("M146 236H254L276 306H124Z","#33354a",[190,266,70,34],{w:5,lz:0})+p("M136 84C128 40 164 28 200 28C236 28 272 40 264 84C256 122 226 136 200 138C174 136 144 122 136 84Z","#3a3c50",[186,74,66,46],{lz:"#5a5d78",sb:"#232432"})+`<path d="M160 78C166 58 234 58 240 78C234 104 218 116 200 116C182 116 166 104 160 78Z" fill="#12131c"/>`+[182,218].map(x=>L(`M${x} 134v54`,K,11)+L(`M${x} 134v54`,"#efeae0",5.5)).join(""),
      ()=>tras("#d9d6e2")+p(CT,"#f6f6f4",l,{lz:0,sb:"#cfcadb"})+cost+L("M140 76C156 118 244 118 260 76","#b9b3c6",3),
      ()=>tras("#4279bd")+p(LV,"#4a83c8",l)+cost+pun("#5a93d8")+barra("#5a93d8")+fx+L("M212 156V310","#f3c26b",3,' stroke-dasharray="7 6"')+[1,-1].map(q=>{const x=200+q*62;return`<path d="M${x-20} 180h40v22l-20 9-20-9z" fill="#5a93d8"${ln(5)}/>`+bt(x,196,"#f3c26b",4)}).join("")+ab("#5a93d8","#f3c26b"),
      ()=>tras("#bfb59e")+p(LG,"#d9d1be",l)+cost+pun("#bfb59e")+barra("#bfb59e")+gl("#bfb59e"),
      ()=>tras("#e08a2c")+p(LV,"#64784b",l)+cost+pun("#46552f")+barra("#46552f")+zip+T(232,226,246,221,268,216,3.4)+T(168,226,154,221,132,216,3.4)+gl("#46552f",VG),
      ()=>tras("#c8303a")+p(LV,"#d23640",l,{d:[70,116,162,208,254,300,340].map(x=>`<path d="M${x} 50V350" stroke="#5a1020" stroke-width="13" opacity=".5"/><path d="M${x+23} 50V350" stroke="#ffd9a8" stroke-width="2.6" opacity=".7"/>`).join("")+[110,156,202,248,294,340].map(y=>`<path d="M30 ${y}H370" stroke="#5a1020" stroke-width="13" opacity=".5"/><path d="M30 ${y-23}H370" stroke="#ffd9a8" stroke-width="2.6" opacity=".7"/>`).join("")})+cost+fx+bot("#f4efe6")+ab("#d8414a"),
      ()=>`<path d="M142 54C150 96 250 96 258 54L236 128H164Z" fill="#b9b3c6"${ln()}/>`+p("M118 50H152C154 116 176 140 200 140C224 140 246 116 248 50H282C280 108 292 142 316 160V340C260 350 140 350 84 340V160C108 142 120 108 118 50Z","#f6f6f4",l,{lz:0,sb:"#cfcadb"})+L("M157 56C160 122 180 148 200 148C220 148 240 122 243 56","#2f63d8",6)+L("M127 56C128 112 116 148 92 166M273 56C272 112 284 148 308 166","#2f63d8",6)+L("M88 322C142 331 258 331 312 322","#2f63d8",6),
      null,
      ()=>tras("#efa81e")+p(CV,"#fbd22a",l,{sb:"#efa81e",lz:"#ffec88"})+cost+L("M44 152L96 192M356 152L304 192","#1f9d4b",11)+gl("#1f9d4b",VG),
      ()=>tras("#1fa3a0")+p(CV,"#22aeaa",l,{c:[[84,140,"#ffd9e6",1.4],[150,206,"#ff6b8a",1.6],[250,212,"#ffb347",1.5],[318,140,"#ff6b8a",1.4],[142,288,"#fff3b0",1.5],[256,296,"#ffd9e6",1.6],[196,250,"#ffb347",1.2]].map(a=>flor(...a)).join("")})+cost+fx+bot("#f4efe6")+ab("#38c2be"),
      ()=>`<path d="M146 60C170 50 230 50 254 60L200 250Z" fill="#fdfbf7"${ln()}/>`+p("M150 62L200 236L250 62L298 82C332 104 352 204 360 312L306 320L290 196V340L200 330L110 340V196L94 320L40 312C48 204 68 104 102 82Z","#3d4560",l,{lz:"#646d8c",sb:"#262b3e"})+cost+p("M188 92H212L207 112L220 180L200 212L180 180L193 112Z","#d5303c",[192,150,20,50],{w:5,lz:0})+[1,-1].map(q=>{const m=x=>200+q*x;return p(`M${m(50)} 60L${m(84)} 82L${m(80)} 126L${m(56)} 130L${m(68)} 148L${m(0)} 240Z`,"#4f5874",[m(50)-6,130,40,70],{lz:0,sb:"#30364c",w:5})}).join("")+T(200,238,200,290,200,332,3)+bt(200,266,"#c8ccd8",6)+bt(200,298,"#c8ccd8",6),
      ()=>tras("#cfcadb")+p(LG,"#f6f4ef",l,{sb:"#cfcadb",lz:0,d:[118,154,190,226,262,298].map(y=>L(`M20 ${y+8}Q200 ${y-10} 380 ${y+8}`,"#2b4a92",15,' stroke-linecap="butt"')).join("")})+cost+pun("#2b4a92")+barra("#2b4a92")+gl("#2b4a92"),
      ()=>p("M146 74H254C306 78 340 110 352 180C362 236 366 280 364 312C348 326 322 326 306 316L296 214V334C250 348 150 348 104 334V214L94 316C78 326 52 326 36 312C34 280 38 236 48 180C60 110 94 78 146 74Z","#e2542f",l,{c:[140,190,240,290].map(y=>L(`M30 ${y+10}Q110 ${y-8} 199 ${y+4}M370 ${y+10}Q290 ${y-8} 201 ${y+4}`,"#8c2614",5)+L(`M122 ${y+16}Q152 ${y+7} 184 ${y+14}`,"#ff9a72",5,' opacity=".85"')).join("")})+T(104,214,106,270,104,326,3)+T(296,214,294,270,296,326,3)+zip+p("M136 84C130 46 160 40 200 40C240 40 270 46 264 84C260 118 230 126 200 126C170 126 140 118 136 84Z","#c9431f",[184,78,66,40]),
      ()=>p(LG,"#7a4ea8",l,{c:[146,254].map(x=>[132,162,192,222,252,282].map(y=>L(`M${x-13} ${y}l13 14 13-14`,"#a57fd0",6)).join("")).join("")+[150,186,222,258,294].map(y=>L(`M186 ${y}q14 18 28 0M186 ${y+18}q14-18 28 0`,"#a57fd0",6)).join("")})+cost+pun("#5a3585")+barra("#5a3585")+p("M140 82C134 44 160 38 200 38C240 38 266 44 260 82C254 114 228 122 200 122C172 122 146 114 140 82Z","#8a5cba",[186,76,60,38],{c:[152,170,188,206,224,242].map(x=>L(`M${x} 36V124`,"#5a3585",3.4)).join("")}),
      ()=>tras("#4a2f22")+`<path d="M160 90H240V332H160Z" fill="#ece6da"${ln()}/>`+[1,-1].map(q=>{const m=x=>200+q*x;return p(`M${m(52)} 66L${m(98)} 82C${m(132)} 104 ${m(152)} 204 ${m(160)} 312L${m(106)} 320L${m(90)} 196V338L${m(14)} 344L${m(30)} 160Z`,"#6b4632",[m(80)-10,190,80,140],{sb:"#452a1e",lz:0})+p(`M${m(50)} 62L${m(84)} 84L${m(88)} 134L${m(60)} 140L${m(70)} 160L${m(28)} 226L${m(30)} 150Z`,"#80563f",[m(56)-6,120,36,60],{w:5,lz:0,sb:"#50301f"})+bt(m(62),112,"#d9d2c4",4.5)+T(m(90),200,m(86),260,m(90),324,2.4)+L(`M${m(38)} 268L${m(74)} 258`,"#d9d2c4",4.4,' stroke-dasharray="4 5" stroke-linecap="butt"')}).join("")][clo];
    s=s?s():L("M200 60A130 130 0 1 1 199 60M110 282L290 98","#e5383b",30);return{defs,s}}
  if(clo<UNI0)s+=R[clo]();
  else{const u=UNIFORMES[clo-UNI0]||UNI_NEUTRO,c=(SG.clo[clo]||["","#ffffff"])[1];
    s+=pele+p(GO,c,lc,{lz:0,d:u.d,c:`<path d="M66 420C66 350 104 316 148 304L140 330C112 344 92 372 88 420z" fill="#fff" opacity=".16"/>`})+manga(lum(c)<.12?"#5b5b68":K)+gola(RED,u.gola,10)}
  s+=`<path${clip("om",OM)} d="M108 290H292C288 332 250 345 212 345C172 345 124 332 108 290Z" fill="#1a0a2c" opacity=".24"/>`;
  // acessórios de pescoço
  if(partes==="acc")s="";
  if(acc===6)s+=p("M138 288C160 312 240 312 262 288C264 326 236 370 200 388C164 370 136 326 138 288Z","#d6282f",[184,326,72,50],{d:[[154,322],[184,330],[216,326],[246,320],[170,348],[202,354],[230,344],[200,376]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#fff"/>`).join("")});
  if(acc===7){const P=[];for(let i=0;i<=10;i++){const a=Math.PI*(.02+.096*i);P.push([200+Math.cos(a)*54,282+Math.sin(a)*92,a])}if(partes==="acc")for(let i=1;i<9;i++){const a=-Math.PI*(.02+.107*i);P.unshift([200+Math.cos(a)*54,282+Math.sin(a)*34,a])}s+=`<g${partes==="acc"?"":clip("co",OM)}>`+P.map(([x,y,a],i)=>`<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a*57.3+90)})"><ellipse rx="13" ry="${i%2?5:8}" fill="none"${ln(10)}/><ellipse rx="13" ry="${i%2?5:8}" fill="none" stroke="#f3c032" stroke-width="5"/><path d="M-9-${i%2?4:6}q5-3 9-2" stroke="#fff3b8" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`).join("")+"</g>"}
  if(acc===13)s+=[1,-1].map(q=>{const m=x=>200+q*x;return p(`M${m(6)} 326C${m(26)} 304 ${m(52)} 298 ${m(60)} 304C${m(66)} 318 ${m(66)} 342 ${m(60)} 354C${m(50)} 360 ${m(26)} 350 ${m(6)} 334Z`,"#c21f3a",[m(32)-5,322,26,24])+T(m(14),330,m(28),326,m(42),320,2.6)}).join("")+p("M188 318C194 314 206 314 212 318C215 326 215 336 212 343C206 347 194 347 188 343C185 336 185 326 188 318Z","#d93650",[197,326,11,12]);
  if(acc===17&&partes==="acc")s+=L("M146 292C146 258 254 258 254 292",K,21)+L("M146 292C146 258 254 258 254 292","#8f1a20",11);if(acc===17)s+=gola("M146 292C150 334 250 334 254 292","#d6282f",12)+p(el(200,346,17,17),"#f7c531",[195,341,14,14],{sb:"#d98f1a",lz:"#fff0a0"})+L("M185 344H215",K,3.4)+`<circle cx="200" cy="352" r="3.6" fill="${K}"/>`+T(200,353,200,358,200,363,1.6);
  // ---------- cabeça
  const cE=pat===6?"#ea8a35":pat===4?"#4b3a30":pat===5?"#2f211c":pat===7?mix(fur,"#2a1a12",.6):fur,cD=pat===6?"#4a3530":pat===5?"#d9731f":cE,rosa=esc?"#c9788f":sph?"#e58aa1":"#f6a3b3";
  const or=sph?"M218 116C246 72 280 38 312 24C320 20 326 25 325 34C322 86 318 136 298 186Z":"M230 112C246 80 268 52 283 44C292 40 298 46 301 58C308 92 310 134 302 174Z",oi=sph?"M248 116C268 84 290 60 310 46C310 86 306 122 288 158Z":"M252 112C264 90 276 74 285 67C292 90 294 120 290 146Z";
  const orelha=(c,k,e)=>p(or,c,e?[292,120,46,84]:[262,122,40,84])+`<path d="${oi}" fill="${rosa}"/><path${clip("oi"+k,oi)} d="M285 50L320 40V170H272C290 126 292 96 285 50Z" fill="${mix(rosa,"#8a1f56",.28)}"/>`+(sph?"":[[250,132,262,108,266,92,5],[258,140,274,118,279,104,5],[268,146,282,132,288,118,4]].map(a=>tr(...a,mix(c,"#ffffff",esc?.35:.7))).join(""));
  const FOC="M200 226C184 218 150 226 148 252C147 276 174 292 200 292C226 292 253 276 252 252C250 226 216 218 200 226Z"; // focinho
  let h=orelha(cD,"d")+espelha(orelha(cE,"e",1));
  const cab=pat===8?"M200 96C272 96 315 140 317 196L338 204L322 219L342 236L320 243L330 262L304 266C286 291 246 303 200 303C154 303 114 291 96 266L70 262L80 243L58 236L78 219L62 204L83 196C85 140 128 96 200 96Z":"M200 96C272 96 315 140 317 196C318 216 324 228 321 246C314 282 258 303 200 303C142 303 86 282 79 246C76 228 82 216 83 196C85 140 128 96 200 96Z";
  const rk=mix(fur,esc?"#ffffff":"#3a1420",esc?.16:.42),br="#f8f3ea";let m="",foc=mix(fur,"#fffaf2",esc?.22:.62);
  if(pat===1)m+=[[200,90,201,116,200,142,9],[176,94,179,116,185,134,8],[224,94,221,116,215,134,8]].map(a=>tr(...a,rk)).join("")+[[74,196,96,196,114,204,7],[72,222,94,222,110,226,6]].map(a=>tr(...a,rk)+tr(400-a[0],a[1],400-a[2],a[3],400-a[4],a[5],a[6],rk)).join("");
  if(pat===2)m+=[[136,136,17,13],[268,142,15,12],[200,118,12,9],[102,218,13,14],[302,208,11,13],[166,112,7,6],[238,116,7,6]].map(([x,y,a,b])=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${rk}"/>`).join("");
  if(pat===3||pat===6){foc=br}
  if(pat===3)m+=`<path d="M200 92C186 130 180 170 176 236H224C220 170 214 130 200 92Z" fill="${br}"/>`;
  if(pat===4){m+=`<ellipse cx="200" cy="222" rx="96" ry="66" fill="#4b3a30" opacity=".72"/>`;foc="#6b574a"}
  if(pat===5){m+=`<path d="M84 150C110 100 160 90 178 104C176 140 150 170 120 176C98 176 84 168 84 150Z" fill="#2f211c"/><path d="M236 92C290 98 326 146 322 184C294 188 262 170 246 146C236 128 230 108 236 92Z" fill="#d9731f"/><path d="M76 226C100 206 126 218 134 238C124 270 92 268 78 254Z" fill="#d9731f"/><path d="M272 236C296 216 322 226 324 248C310 278 286 280 276 262Z" fill="#2f211c"/><path d="M192 96C208 112 208 136 200 152C188 136 184 112 192 96Z" fill="#d9731f"/>`}
  if(pat===6)m+=`<path d="M196 90C140 88 82 128 78 184C100 186 126 178 146 162C170 144 190 122 196 90Z" fill="#ea8a35"/><path d="M232 90C290 94 326 140 324 190C300 190 278 178 262 158C246 138 234 116 232 90Z" fill="#4a3530"/>`;
  if(pat===7){const c7=mix(fur,"#2a1a12",.6);defs+=`<radialGradient id="${id}s" cx=".5" cy=".55" r=".5"><stop offset=".35" stop-color="${c7}"/><stop offset="1" stop-color="${c7}" stop-opacity="0"/></radialGradient>`;m+=`<ellipse cx="200" cy="226" rx="104" ry="86" fill="url(#${id}s)"/>`;foc=mix(c7,"#ffffff",.12)}
  if(sph)m+=L("M164 126Q200 112 236 126M172 142Q200 131 228 142M184 157Q200 150 216 157","#d08aa0",4);
  else m+=`<path d="${FOC}" fill="${foc}"/>`;
  if(pat===8&&![3,4,9,12,14].includes(acc))h+=p("M162 124C160 96 168 76 182 62C185 74 188 80 192 84C194 70 203 58 217 50C215 64 217 74 221 82C225 76 231 72 240 70C234 86 238 104 240 124Z",mix(fur,"#ffffff",.12),[190,96,34,34],{ol:.4,os:.5});
  h+=p(cab,fur,[186,192,134,116],{d:m,ol:.45,os:.55});
  // ---------- rosto (sem cílios: neutro)
  const E=(EXP[o.exp]||EXP[0])[1],to=E.o||["n","n"],ex=49,ey=205,rx=29,ry=32,cs=esc?mix(fur,"#ffffff",.4):mix(fur,"#3a1420",.55),arco=d=>L(d,esc?mix(fur,"#ffffff",.78):K,7.5);
  h+=[131,269].map(x=>`<ellipse cx="${x}" cy="248" rx="19" ry="11" fill="#ff6f91" opacity="${esc?.5:.38}"/>`).join("");
  const eyes=[SG.eye[o.eye][1],SG.eye[o.eye][2]||SG.eye[o.eye][1]];
  // o focinho fica na frente: os olhos são cortados onde ele começa (o Sphynx não tem focinho claro)
  if(!sph){defs+=`<clipPath id="${id}o"><path clip-rule="evenodd" d="M-60-60H460V460H-60Z${FOC}"/></clipPath>`;h+=`<g clip-path="url(#${id}o)">`}
  [-1,1].forEach((q,i)=>{const x=200+q*ex,k="e"+i,tp=to[i],by=ey-ry-13,b=E.s?[E.s[i*2],E.s[i*2+1]]:null,su=tp==="susto",ic=mix(eyes[i],"#ffffff",.1),ie=mix(eyes[i],"#1a1040",.42);
    h+=b?L(`M${x-q*15} ${by+b[0]}Q${x+q*2} ${by-5+(b[0]+b[1])/2} ${x+q*19} ${by+b[1]}`,cs,6):L(`M${x-q*12} ${by}Q${x+q*3} ${by-6} ${x+q*16} ${by+1}`,cs,4.5,' opacity=".8"');
    if(tp==="arco"){h+=arco(`M${x-23} ${ey+10}Q${x} ${ey-24} ${x+23} ${ey+10}`);return}
    if(tp==="sono"){h+=arco(`M${x-23} ${ey+2}Q${x} ${ey+22} ${x+23} ${ey+2}`);return}
    if(tp==="cora"){h+=`<g transform="translate(${x} ${ey}) rotate(${q*6}) scale(1.1)"><path d="M0 27C-12 18-30 4-30-11C-30-24-19-29-11-27C-5-25-1-21 0-15C1-21 5-25 11-27C19-29 30-24 30-11C30 4 12 18 0 27Z" fill="#f43f63"${ln(5)}/><path d="M4 21C14 12 27 2 27-11C27-17 24-22 20-24C23-7 14 8 4 21Z" fill="#c81e4d"/><path d="M-21-11Q-20-19-12-19" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>`;return}
    if(tp==="estrela"){let d="";for(let j=0;j<10;j++){const a=-Math.PI/2+j*Math.PI/5,z=j%2?16:32;d+=(j?"L":"M")+f1(Math.cos(a)*z)+" "+f1(Math.sin(a)*z)}h+=`<g transform="translate(${x} ${ey+2}) rotate(${q*7})"><path d="${d}Z" fill="#ffd12e"${ln(10)}/><path d="${d}Z" fill="#ffd12e" stroke="#ffd12e" stroke-width="2" stroke-linejoin="round"/><path d="M0-31L9-12L30-10L14 5L19 27L2 16Q12-4 0-31Z" fill="#f0a11c"/><path d="M-9-9l4-9" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>`;return}
    const cp=clip(k,el(x,ey,rx,ry));
    h+=`<ellipse cx="${x}" cy="${ey}" rx="${rx}" ry="${ry}" fill="#fff"/><g${cp}><ellipse cx="${x-q*1.5}" cy="${ey+2}" rx="${su?16:rx-4.5}" ry="${su?18:ry-3}" fill="${ic}"/>${su?"":`<path d="M${x-40} ${ey-42}H${x+40}V${ey-7}Q${x} ${ey+3} ${x-40} ${ey-7}Z" fill="${ie}" opacity=".55"/><ellipse cx="${x-q*1.5}" cy="${ey+20}" rx="16" ry="8.5" fill="${mix(ic,"#ffffff",.55)}" opacity=".9"/>`}<ellipse cx="${x-q*1.5}" cy="${ey+1}" rx="${su?7:13.5}" ry="${su?9:19}" fill="#150a1c"/></g><ellipse cx="${x}" cy="${ey}" rx="${rx}" ry="${ry}" fill="none"${ln(3.6)}/><ellipse cx="${x-(su?5:9)}" cy="${ey-(su?6:12)}" rx="${su?4:9}" ry="${su?4.5:10}" fill="#fff"/><circle cx="${x+(su?5:10)}" cy="${ey+(su?7:14)}" r="${su?2:4}" fill="#fff"/>`;
    const palp=(a,b)=>`<g${clip(k+"p",el(x,ey,rx+1.8,ry+1.8))}><path d="M${x-q*50} ${ey-60}H${x+q*50}V${b}L${x-q*50} ${a}Z" fill="${mix(pat===6?(q<0?"#ea8a35":"#4a3530"):fur,"#4a1f6e",.14)}"/><path d="M${x-q*50} ${a}L${x+q*50} ${b}" stroke="${K}" stroke-width="5"/></g><ellipse cx="${x}" cy="${ey}" rx="${rx}" ry="${ry}" fill="none"${ln(3.6)}/>`;
    if(tp==="meia")h+=palp(ey-6,ey-6);if(tp==="bravo")h+=palp(ey+4,ey-26)});
  if(!sph)h+="</g>";
  const ny=232,b0="#8c2540",lg="#ff8fa3",kb=esc||pat===7||pat===4?"#1d0a10":K,Lb=d=>L(d,kb,4.2),W3=`M200 246V253M200 253C197 262 184 263 179 254M200 253C203 262 216 263 221 254`,G="M170 254C182 261 195 260 200 252C205 260 218 261 230 254C230 280 218 290 200 290C182 290 170 280 170 254Z";
  h+=`<path d="M189 233C192 229 208 229 211 233C212 239 205 245 200 246C195 245 188 239 189 233Z" fill="#ee7f96"${ln(2.6)}/><ellipse cx="195.5" cy="234.5" rx="4" ry="1.8" fill="#fff" opacity=".85"/>`;
  const bc=E.b||"w";
  h+={w:()=>Lb(W3),aberta:()=>`<path d="M184 259C191 262 198 260 200 253C202 260 209 262 216 259Q214 277 200 277Q186 277 184 259Z" fill="${b0}"${ln(3)}/><path d="M189 271Q200 262 211 271Q207 276 200 276Q193 276 189 271Z" fill="${lg}"/>`+Lb(W3),
   grande:()=>`<path d="${G}" fill="${b0}"/><path d="M179 280Q200 264 221 280Q213 290 200 290Q187 290 179 280Z" fill="${lg}"/><path d="M178 258l5 9 7-8zM222 258l-5 9-7-8z" fill="#fff"/>`+Lb(G+"M200 245V252"),
   lingua:()=>`<path d="M189 259C195 261 199 258 200 254C201 258 206 261 211 259V274C211 288 189 288 189 274Z" fill="${lg}"${ln(3.6)}/>`+L("M200 263V275","#e05a7a",3)+Lb(W3),
   torta:()=>Lb("M200 246V254M182 259Q206 268 226 251")+`<path d="M208 262l5 9 5-12z" fill="#fff"${ln(2.6)}/>`+Lb("M182 259Q206 268 226 251"),triste:()=>Lb("M200 246V252M181 266Q200 246 219 266"),
   o:()=>`<ellipse cx="200" cy="270" rx="12" ry="16" fill="${b0}"${ln(4)}/><ellipse cx="200" cy="278" rx="7.5" ry="5.5" fill="${lg}"/>`+Lb("M200 245V250"),o2:()=>`<ellipse cx="200" cy="263" rx="8" ry="9" fill="${b0}"${ln(4)}/>`+Lb("M200 245V250")}[bc]();
  if(!sph){const kw=esc?"#ffffff":K;[[128,250,100,242,60,244],[128,260,98,262,62,272]].forEach(a=>{h+=tr(...a,2.1,kw)+tr(400-a[0],a[1],400-a[2],a[3],400-a[4],a[5],2.1,kw)})}
  // ---------- acessórios de cabeça e rosto
  const cc0=clip("cb",cab),cai=d=>partes==="acc"?"":`<path${cc0} d="${d}" fill="#3a0f3a" opacity=".24"/>`,aro=(d,c,w,f="none")=>`<path d="${d}" fill="${f}"${ln(w+6)}/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`,haste=(c,w=6)=>L("M112 200L86 190M288 200L314 190",K,w+5)+L("M112 200L86 190M288 200L314 190",c,w),
   brilho=(x,y)=>L(`M${x} ${y}l12-14M${x+14} ${y+2}l8-9`,"#fff",5,' opacity=".75"');
  const AC={
   1:()=>haste("#4a4a58",4)+[151,249].map(x=>`<circle cx="${x}" cy="206" r="38" fill="#cfeaff" fill-opacity=".22"/>`+aro(el(x,206,38,38),"#4a4a58",4)).join("")+aro("M188 200Q200 190 212 200","#4a4a58",4)+brilho(128,196)+brilho(226,196),
   2:()=>haste("#22222c",6)+[1,-1].map(q=>{const m=x=>200+q*x;return p(`M${m(9)} 176C${m(30)} 169 ${m(72)} 169 ${m(94)} 178C${m(94)} 214 ${m(80)} 238 ${m(52)} 238C${m(26)} 238 ${m(12)} 214 ${m(9)} 176Z`,"#23232e",[m(50)-8,204,40,30],{lz:"#5c5f78",sb:"#101018",ol:.9})+brilho(m(50)-22,212)}).join("")+aro("M191 186Q200 178 209 186","#23232e",5),
   3:()=>{const k="#2d5fdc";return cai("M80 150H320V196C250 176 150 176 80 196Z")+p("M92 160C84 88 132 42 200 42C268 42 316 88 308 160C244 136 156 136 92 160Z",k,[182,126,112,88],{ol:.7})+T(200,46,152,78,138,142,2.6)+T(200,46,248,78,262,142,2.6)+[[116,112],[284,112]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.5" fill="#162b6e"/>`).join("")+`<g fill="#fff"${ln(4)}><path d="M200 94C214 94 224 108 222 118C220 127 209 125 200 125C191 125 180 127 178 118C176 108 186 94 200 94Z"/><ellipse cx="177" cy="94" rx="7" ry="9" transform="rotate(-24 177 94)"/><ellipse cx="191" cy="82" rx="7" ry="9.5" transform="rotate(-8 191 82)"/><ellipse cx="209" cy="82" rx="7" ry="9.5" transform="rotate(8 209 82)"/><ellipse cx="223" cy="94" rx="7" ry="9" transform="rotate(24 223 94)"/></g>`+p("M90 154C152 128 248 128 310 154C322 160 329 172 328 184C327 192 319 193 311 189C250 166 150 166 89 189C81 193 73 192 72 184C71 172 78 160 90 154Z","#2149b4",[188,150,132,32],{sb:"#16307e",lz:0})+L("M92 176C152 153 248 153 308 176","#86a8ff",2.6,' stroke-dasharray="6 6"')+L("M104 160C126 151 148 146 170 144","#5f88ee",5)+p(el(200,43,13,7),"#2149b4",[197,41,12,6],{w:5,lz:0})},
   4:()=>{const k="#d2452f";return cai("M80 150H320V190C250 168 150 168 80 190Z")+p("M100 152C96 84 142 48 200 48C258 48 304 84 300 152Z",k,[182,126,104,82],{ol:.55,c:[128,152,176,200,224,248,272].map(x=>L(`M${200+(x-200)*.55} 58Q${x} 90 ${x} 140`,"#8f2415",3)).join("")})+p("M94 134C150 114 250 114 306 134C314 146 314 162 306 174C250 152 150 152 94 174C86 162 86 146 94 134Z","#a83220",[186,142,116,28],{ol:.7,c:[112,130,148,166,184,202,220,238,256,274,292].map(x=>L(`M${x} 118V178`,"#741a0e",3)).join("")})+p("M200 14C209 14 214 18 217 24C226 25 230 32 228 40C232 48 227 57 218 58C212 65 198 66 190 60C180 61 173 54 175 45C170 37 175 27 184 26C187 18 193 14 200 14Z","#f6f1e8",[194,34,24,20],{sb:"#cbbfd0",lz:"#ffffff"})},
   5:()=>p("M80 208C66 108 126 54 200 54C274 54 334 108 320 208L304 206C314 122 262 76 200 76C138 76 86 122 96 206Z","#5a6174",[176,136,126,90],{lz:0})+p("M156 58C184 49 216 49 244 58C250 60 250 74 243 75C216 68 184 68 157 75C150 74 150 60 156 58Z","#6d7590",[190,66,46,12],{lz:0,c:L("M164 62Q200 54 226 58","#b9c1d6",5)})+[1,-1].map(q=>{const m=x=>200+q*x;return p(`M${m(100)} 172C${m(124)} 170 ${m(138)} 184 ${m(138)} 210C${m(138)} 236 ${m(124)} 250 ${m(100)} 248C${m(94)} 236 ${m(94)} 184 ${m(100)} 172Z`,"#3f8cff",[m(116)-5,204,20,36],{lz:"#9cc6ff",ol:.9})+p(el(m(122),210,12,25),"#30364a",[m(122)-4,205,10,20],{lz:"#717b99",ol:1,w:5})+L(`M${m(122)-4} 196q1-6 5-7`,"#fff",3,' opacity=".85"')}).join(""),
   8:()=>L("M285 214C312 250 306 300 282 344",K,8)+L("M285 214C312 250 306 300 282 344","#f3c032",3.4,' stroke-dasharray="5 4" stroke-linecap="butt"')+`<circle cx="249" cy="206" r="39" fill="#cfeaff" fill-opacity=".25"/>`+aro(el(249,206,39,39),"#f3c032",5.5)+brilho(224,196),
   9:()=>cai("M80 150H320V200C250 176 150 176 80 200Z")+p("M92 158C94 142 100 128 106 120C160 98 240 98 294 120C300 128 306 142 308 158C240 134 160 134 92 158Z","#f4f4f2",[184,134,118,30],{sb:"#cbc4d6",lz:0})+`<path d="M92 152C150 128 250 128 308 152C322 166 332 182 336 198C250 172 150 172 64 198C68 182 78 166 92 152Z" fill="#17c79c" fill-opacity=".82"${ln()}/>`+L("M100 164C150 146 220 143 268 152","#d6fff2",6,' opacity=".85"')+L("M84 182C120 170 150 166 180 164","#d6fff2",3.6,' opacity=".6"'),
   10:()=>L("M262 158Q282 162 286 182",K,10)+L("M262 158Q282 162 286 182","#cfd6e0",4.6)+[[260,157],[286,184]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#eef1f5"${ln(3.4)}/><circle cx="${x-2}" cy="${y-2}" r="2.2" fill="#fff"/>`).join(""),
   11:()=>`<g transform="translate(276 104) rotate(20) scale(.92)">`+[1,-1].map(q=>p(`M${q*4} 0C${q*22}-26 ${q*50}-36 ${q*60}-28C${q*66}-12 ${q*66} 14 ${q*60} 30C${q*48} 36 ${q*22} 24 ${q*4} 6Z`,"#ff5fa8",[q*34-6,-6,28,28])+tr(q*14,1,q*28,-6,q*42,-12,2.6,K)+tr(q*14,5,q*28,9,q*40,14,2.4,K)).join("")+p("M-13-12C-6-17 6-17 13-12C17-3 17 9 13 16C6 21-6 21-13 16C-17 9-17-3-13-12Z","#e0338c",[-4,-2,13,14])+"</g>",
   12:()=>cai("M90 120H310V152C250 132 150 132 90 152Z")+p("M130 142L119 60C118 55 123 54 126 57L163 92L195 42C198 38 202 38 205 42L237 92L274 57C277 54 282 55 281 60L270 142C226 127 174 127 130 142Z","#f7c531",[176,92,80,66],{sb:"#e39a1f",lz:"#ffe88a",ol:.95,c:`<path d="M120 124C174 108 226 108 280 124V150H120Z" fill="#e8901a" opacity=".5"/>`})+[[121,56,8],[200,38,9],[279,56,8]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd84d"${ln(5)}/><circle cx="${x-2.5}" cy="${y-3}" r="2.6" fill="#fff"/>`).join("")+[[200,90,"#e8284f",12],[157,109,"#2f8cff",7.5],[243,109,"#19b88c",7.5]].map(([x,y,g,r])=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r*1.15)}" fill="${g}"${ln(4)}/><ellipse cx="${f1(x-r*.3)}" cy="${f1(y-r*.4)}" rx="${f1(r*.3)}" ry="${f1(r*.24)}" fill="#fff" opacity=".9"/>`).join(""),
   14:()=>cai("M90 118H310V152C250 134 150 134 90 152Z")+p("M136 118L130 18C150 8 250 8 270 18L264 118Z","#2b2935",[180,62,72,72],{lz:"#5d5a72",sb:"#15131d",ol:.9})+p("M134 88C170 102 230 102 266 88L264 122C230 136 170 136 136 122Z","#c22b38",[184,104,72,22],{w:4.6})+p("M92 122C98 112 116 110 134 114C176 128 224 128 266 114C284 110 302 112 308 122C306 140 262 150 200 150C138 150 94 140 92 122Z","#2b2935",[180,122,96,20],{lz:"#5d5a72",sb:"#15131d",ol:.9}),
   15:()=>[1,-1].map(q=>{const x=200+q*(sph?110:105),y=sph?134:132;return aro(el(x,y,13,15),"#f5c842",5)+L(`M${x-9} ${y-1}q1-7 6-9`,"#fff6c8",2.4)+`<circle cx="${x-q*1}" cy="${y-15}" r="3.4" fill="${K}"/>`}).join(""),
   16:()=>haste("#f2f0ea",6)+[[-1,"#ff2d46"],[1,"#22c8ee"]].map(([q,c])=>{const a=q<0?108:206;return`<rect x="${a}" y="174" width="86" height="62" rx="9" fill="${c}" fill-opacity=".62"/><rect x="${a}" y="174" width="86" height="62" rx="9" fill="none"${ln(14)}/><rect x="${a}" y="174" width="86" height="62" rx="9" fill="none" stroke="#f7f5ef" stroke-width="7.5"/>`+brilho(a+18,206)}).join(""),
   18:()=>p("M200 240C210 226 254 224 255 250C256 274 228 290 200 288C172 290 144 274 145 250C146 224 190 226 200 240Z","#ff9cc0",[186,248,50,34],{sb:"#e0608f",lz:"#ffd3e3",ol:.9})+L("M176 256V276C176 306 224 306 224 276V256",K,15)+L("M176 256V276C176 306 224 306 224 276V256","#e2336f",8)+L("M179 280q2 12 14 16","#ff9cc0",2.6)+p(el(200,254,17,16),"#ee3d78",[195,249,14,13]),
   19:()=>haste("#d81b60",5)+[151,249].map(x=>{const d=`M${x} 246C${x-14} 234 ${x-42} 218 ${x-42} 194C${x-42} 176 ${x-28} 168 ${x-15} 171C${x-6} 173 ${x-1} 180 ${x} 187C${x+1} 180 ${x+6} 173 ${x+15} 171C${x+28} 168 ${x+42} 176 ${x+42} 194C${x+42} 218 ${x+14} 234 ${x} 246Z`;return aro(d,"#e0245e",6.5,"#ff5c9a88")+L(`M${x-29} 196q0-12 11-13`,"#fff",5,' opacity=".85"')}).join("")+aro("M191 194Q200 188 209 194","#e0245e",5),
   20:()=>{let r=cai("M262 100H340V176C300 178 268 160 262 100Z")+`<g transform="translate(284 116) rotate(-10)"><path d="M-8 14C-34 14-46 32-50 46C-28 48-8 38 0 20Z" fill="#48b862"${ln(5)}/><path d="M-6 20C-22 27-34 35-44 43C-28 45-10 37-2 22Z" fill="#2f9150"/><path d="M12 14C34 18 42 34 42 46C24 46 10 36 4 20Z" fill="#48b862"${ln(5)}/>`;for(let i=0;i<5;i++)r+=`<g transform="rotate(${i*72})"><path d="M0 2C-22-8-23-38-3-43C-1-41 1-41 3-43C23-38 22-8 0 2Z" fill="#ff8fb8"${ln(5)}/><path d="M2-2C17-12 19-32 6-40C11-26 9-14 2-2Z" fill="#e65a92"/><path d="M-9-32Q-13-24-10-16" fill="none" stroke="#ffd9e6" stroke-width="3.4" stroke-linecap="round"/></g>`;return r+`<circle r="12" fill="#ffd23f"${ln(5)}/><circle cx="-4" cy="-4" r="3" fill="#fff8d0"/></g>`}};
  if(partes==="acc"){s+=AC[acc]?AC[acc]():"";return{defs,s}}
  if(AC[acc])h+=AC[acc]();
  // ---------- efeitos da expressão
  const ag=(x,y,z,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${z})"><path d="M0-16C8-4 12 2 12 8A12 12 0 0 1-12 8C-12 2-8-4 0-16Z" fill="#6fcaff"${ln(4)}/><path d="M-6 6q0-5 4-10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`;
  if(E.x==="lagrimas")h+=ag(117,217,1,42)+ag(283,217,1,-42);if(E.x==="gota")h+=ag(141,250,1.05);if(E.x==="suor")h+=ag(306,166,1.15,8);
  if(E.x==="veia"){const v="M-17-6Q-6-6-6-17M6-17Q6-6 17-6M17 6Q6 6 6 17M-6 17Q-6 6-17 6";h+=`<g transform="translate(${[11,20].includes(acc)?112:288} 150) rotate(12)">${L(v,"#fff",13)}${L(v,"#e02a45",7)}</g>`}
  if(E.x==="zzz")h+=[[340,128,.95],[364,98,.72],[382,74,.5]].map(([x,y,z])=>`<path transform="translate(${x} ${y}) scale(${z})" d="M-13-14H13L-13 14H13" fill="none"${ln(17)}/><path transform="translate(${x} ${y}) scale(${z})" d="M-13-14H13L-13 14H13" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
  s+=h;let fundo="";if(partes!=="semfundo"){const[,[a,b],F]=SG.bg[o.bg];
    if(F)fundo=`<g transform="scale(2)">${bandeiraSVG(F)}</g><rect width="400" height="400" fill="url(#${id}v)"/>`,defs+=`<radialGradient id="${id}v" cx=".5" cy=".42" r=".75"><stop offset=".55" stop-opacity="0"/><stop offset="1" stop-opacity=".22"/></radialGradient>`;
    else fundo=`<rect width="400" height="400" fill="url(#${id}f)"/>`,defs+=`<radialGradient id="${id}f" cy=".34" r=".78"><stop stop-color="${mix(a,"#ffffff",.12)}"/><stop offset="1" stop-color="${b}"/></radialGradient>`}
  return`<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${fundo}${s}</svg>`}
// quadro de cada acessório sozinho (medido no navegador; tests/front-gatinho.test.js confere)
const ACC_BOX=["","80 86 240 240","80 84 240 240","65 -21 269 269","82 -24 236 236","56 6 288 288","132 270 137 137","122 232 156 156","162 161 189 189","58 9 284 284","247 144 53 53","204 32 144 144","107 -7 186 186","130 258 141 141","86 -34 228 228","281 108 48 48","80 85 240 240","138 254 122 122","139 203 123 123","80 88 240 240","221 56 123 123"];

const parte=(i,o,k,cx)=>{const x=svg({fur:0,pat:0,eye:0,acc:0,clo:0,bg:0,...o,[k]:i},k);return`<svg class="sg-ic" data-ok="" viewBox="${cx}" aria-hidden="true" focusable="false"><defs>${x.defs}</defs>${x.s}</svg>`};
return{svg,EXP,acessorio:i=>parte(i,{},"acc",ACC_BOX[i]),roupa:i=>parte(i,{},"clo","20 10 360 360")}})();
function catSVG(o,partes){return GATINHO.svg(o,partes)}

const rnd=n=>Math.floor(Math.random()*n);
let sgUni=false; // na aba Roupa: false = as roupas, true = as cores do uniforme de time
let sgO={fur:0,pat:1,eye:0,acc:0,clo:0,bg:0},sgTab=0;
const SG_TABS=["Pelo","Acessórios","Roupa","Fundo","Expressão"];
function sgRender(){
  document.getElementById("sgBig").innerHTML=catSVG(sgO);const br=document.getElementById("sgBreed");if(br)br.innerHTML=sgO.fur===SPHYNX?"Raça: <b>Sphynx</b> · sem pelo, orelhas grandes e muitas ruguinhas":sgO.pat===7?"Raça: <b>Siamês</b> · pontas escuras no rosto e nas orelhas":"Raça: <b>Gato padrão</b> · "+SG.fur[sgO.fur][0].toLowerCase()+(sgO.pat===8?", pelo longo":"");
  // o redesenho troca os botões: guarda onde estava o foco para devolvê-lo ao equivalente (teclado)
  const ae=document.activeElement,tabs0=document.getElementById("sgTabs"),opts0=document.getElementById("sgOpts");
  const focoAba=ae&&tabs0.contains(ae)?[...tabs0.children].indexOf(ae):-1;
  const focoOpt=ae&&opts0.contains(ae)&&ae.classList.contains("sg-o")?[...opts0.querySelectorAll(".sg-o")].indexOf(ae):-1;
  tabs0.innerHTML=SG_TABS.map((t,i)=>`<button type="button" role="tab" id="sgTab${i}" aria-selected="${i===sgTab}" aria-controls="sgOpts" tabindex="${i===sgTab?0:-1}" class="${i===sgTab?'on':''}" onclick="sgTab=${i};sgRender()">${t}</button>`).join("");
  opts0.setAttribute("aria-labelledby","sgTab"+sgTab);
  const sel=(k,i)=>sgO[k]===i?" on":"";
  const pr=(k,i)=>`aria-pressed="${sgO[k]===i}"`;
  let h="";
  if(sgTab===4) h+=`<h5>EXPRESSÃO</h5><div class="sg-row sg-grade sg-exps">${GATINHO.EXP.map((e,i)=>`<button type="button" class="sg-o sq${(sgO.exp|0)===i?" on":""}" aria-pressed="${(sgO.exp|0)===i}" onclick="sgSet('exp',${i})">${catSVG({...sgO,exp:i}).replace("<svg ",'<svg class="sg-rosto" aria-hidden="true" focusable="false" ')}${e[0]}</button>`).join("")}</div>`;
  if(sgTab===0){
    h+=`<h5>COR DO PELO</h5><div class="sg-row">${SG.fur.map((f,i)=>`<button type="button" class="sg-o${sel('fur',i)}" title="${f[0]}" aria-label="Pelo ${f[0]}" ${pr('fur',i)} onclick="sgSet('fur',${i})"><i style="background:${f[1]}"></i></button>`).join("")}</div>`;
    const sph=sgO.fur===SPHYNX;
    h+=`<h5>PADRÃO${sph?'<em>Sphynx não tem pelo, então não tem padrão</em>':''}</h5><div class="sg-row">${SG.pat.map((p,i)=>`<button type="button" class="sg-o sq${sph?'':sel('pat',i)}" ${sph?'disabled':''} aria-pressed="${!sph&&sgO.pat===i}" onclick="sgSet('pat',${i})">${p}</button>`).join("")}</div>`;
    h+=`<h5>COR DOS OLHOS</h5><div class="sg-row">${SG.eye.map((f,i)=>`<button type="button" class="sg-o${sel('eye',i)}" title="${f[0]}" aria-label="Olhos ${f[0]}" ${pr('eye',i)} onclick="sgSet('eye',${i})"><i style="background:${f[2]?`linear-gradient(90deg,${f[1]} 50%,${f[2]} 50%)`:f[1]}"></i></button>`).join("")}</div>`;
  }
  if(sgTab===1) h+=`<h5>ACESSÓRIOS (OPCIONAL)</h5><div class="sg-row sg-grade">${SG.acc.map((a,i)=>`<button type="button" class="sg-o sq${sel('acc',i)}" ${pr('acc',i)} onclick="sgSet('acc',${i})">${sgIco(i)}${a[0]}</button>`).join("")}</div>`;
  if(sgTab!==2)sgUni=false;
  if(sgTab===2&&sgUni) h+=`<div class="sg-volta"><button type="button" onclick="sgAbreUni(false)"><span aria-hidden="true">‹</span> Roupas</button><h5>UNIFORME DE TIME</h5></div><p class="sg-dica">Toque nas cores do seu time.</p><div class="sg-row sg-unis">${UNIFORMES.map((u,k)=>k+UNI0).map(i=>`<button type="button" class="sg-o sq${sel('clo',i)}" title="${SG.clo[i][0]}" aria-label="${SG.clo[i][0]}" ${pr('clo',i)} onclick="sgSet('clo',${i})"><i></i></button>`).join("")}</div>`;
  if(sgTab===2&&!sgUni) h+=`<h5>ROUPA (OPCIONAL)</h5><div class="sg-row sg-grade sg-roupas">${SG.clo.map((c,i)=>[c,i]).slice(0,UNI0).sort((a,b)=>(a[1]===7)-(b[1]===7)).map(([c,i])=>`<button type="button" class="sg-o sq${sel('clo',i)}" ${pr('clo',i)} onclick="sgSet('clo',${i})"><i style="background:${c[1]==='#0000'?'#222':c[1]};width:26px;height:26px;margin-bottom:4px"></i>${c[0]}</button>`).join("")}<button type="button" class="sg-o sq sg-uni${sgO.clo>=UNI0?" on":""}" aria-pressed="${sgO.clo>=UNI0}" aria-label="Uniforme de time, ${UNIFORMES.length} opções de cores" onclick="sgAbreUni(true)"><i></i>Uniforme de time<b class="sg-qt" aria-hidden="true">${UNIFORMES.length}</b></button></div>`;
  if(sgTab===3) h+=`<h5>FUNDO</h5><div class="sg-row sg-fundos">${SG.bg.map((b,i)=>[b,i]).filter(([b])=>!b[2]).map(([b,i])=>`<button type="button" class="sg-o${sel('bg',i)}" title="${b[0]}" aria-label="Fundo ${b[0]}" ${pr('bg',i)} onclick="sgSet('bg',${i})"><i style="background:radial-gradient(circle at 35% 30%,${b[1][0]},${b[1][1]})"></i></button>`).join("")}</div>`
    +`<h5>ORGULHO LGBTQIAPN+</h5><div class="sg-row sg-bandeiras">${SG.bg.map((b,i)=>[b,i]).filter(([b])=>b[2]).map(([b,i])=>`<span class="sg-band"><button type="button" class="sg-o${sel('bg',i)}" title="${b[0]}" aria-label="Fundo ${b[0]}" ${pr('bg',i)} onclick="sgSet('bg',${i})"><i class="sg-flag"><svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">${bandeiraSVG(b[2])}</svg></i></button><span class="sg-band-n" aria-hidden="true" onclick="this.previousElementSibling.click()">${((n)=>n.charAt(0).toUpperCase()+n.slice(1))(b[0].replace(/^Bandeira /,"")).replace(/-/g,"\u2011")}</span></span>`).join("")}</div>`;
  opts0.innerHTML=h;
  // ícones dos acessórios no mesmo tamanho: cada desenho ocupa a área dele de um jeito, então o viewBox é ajustado ao desenho
  opts0.querySelectorAll(".sg-grade svg.sg-ic:not([data-ok])").forEach(sv=>{try{const b=sv.getBBox();if(!b.width||!b.height)return;const l=Math.max(b.width,b.height)+3,cx=b.x+b.width/2,cy=b.y+b.height/2;sv.setAttribute("viewBox",`${(cx-l/2).toFixed(1)} ${(cy-l/2).toFixed(1)} ${l.toFixed(1)} ${l.toFixed(1)}`)}catch(e){}});
  // roupas: no lugar da bolinha com a cor, a própria roupa, inteira
  if(sgTab===2)opts0.querySelectorAll(".sg-o").forEach(b=>{const n=/'clo',(\d+)/.exec(b.getAttribute("onclick"));b.querySelector("i").outerHTML=GATINHO.roupa(n?+n[1]:sgO.clo>=UNI0?sgO.clo:SG.clo.length)}); // sem número = o quadro dos uniformes: mostra o escolhido ou a camisa de todas as cores
  if(focoAba>=0){const b=tabs0.children[focoAba];b&&b.focus({preventScroll:true})}
  else if(focoOpt>=0){const b=opts0.querySelectorAll(".sg-o")[focoOpt];b&&b.focus({preventScroll:true})}
}
function sgSet(k,i){sgO[k]=i;sgRender()}
// abre as cores do uniforme (ou volta para as roupas): o foco vai para a opção marcada e a rolagem para o começo da lista (ou de volta ao quadro)
function sgAbreUni(abre){
  sgUni=abre;sgRender();
  const o=document.getElementById("sgOpts"),caixa=o.closest(".sg-opts"),m=document.getElementById("sgm"),alvo=o.querySelector(abre?".sg-unis .sg-o.on":".sg-uni")||o.querySelector(".sg-volta button");
  alvo.focus({preventScroll:true});
  if(!abre){alvo.scrollIntoView({block:"center"});return}
  caixa.scrollTop=0;
  const pv=m.querySelector(".sg-pv"),fixo=getComputedStyle(pv).position==="sticky"?pv.getBoundingClientRect().height:0;
  if(m.scrollHeight>m.clientHeight)m.scrollTop+=caixa.getBoundingClientRect().top-m.getBoundingClientRect().top-fixo-8;
}
// o uniforme conta como uma roupa só no sorteio (são muitos; sem isso quase todo gato sairia de camisa de time)
const sgRoupaSorteada=()=>{const i=rnd(UNI0+1);return i<UNI0?i:UNI0+rnd(UNIFORMES.length)};
function sgShuffle(){sgO={fur:rnd(SG.fur.length),pat:rnd(SG.pat.length),eye:rnd(SG.eye.length),acc:rnd(SG.acc.length),clo:sgRoupaSorteada(),bg:rnd(SG.bg.length),exp:rnd(GATINHO.EXP.length)};sgRender()}

// =====================================================================
//  NÃO SALVO — estado compartilhado entre Acervo, Álbum e Economia
//  (protótipo: tudo fica no navegador; num site real isso vira backend)
// =====================================================================
const NS_KEY="naosalvo2_state";

// ---- Economia: o servidor é a autoridade (moedas, XP, patente, cartas, pacotes) ----
// O navegador só mostra o que a API devolve (cliente-economia.js). Nada de economia é calculado nem guardado aqui.
const RARITIES=["Comum","Relevante","Raro","Relíquia","Lendário","Mítico"];

// ---- Patentes: só para mostrar a lista e liberar telas do protótipo (a patente do usuário vem do servidor) ----
const RANKS=[
 {id:"discado",name:"Discado",xp:0,color:"#9aa3b2",can:"Navega no acervo, abre pacotes e coleciona cartas."},
 {id:"banda_larga",name:"Banda larga",xp:150,color:"#2fbf5b",can:"Pode enviar memes (vídeos e fotos) para o acervo."},
 {id:"colaborador",name:"Colaborador",xp:500,color:"#2f86ff",can:"Pode salvar o link de virais antigos que estão sem vídeo."},
 {id:"lan_house",name:"Rato de lan house",xp:1000,color:"#0ea5a4",can:"Passou da meia hora grátis e já tem máquina preferida."},
 {id:"scrap",name:"Só add com scrap",xp:1500,color:"#e0489b",can:"Não aceita qualquer um: tem que deixar recado antes."},
 {id:"moderador",name:"Moderador",xp:2500,color:"#a855f7",can:"Modera os memes e as edições da Memepédia de quem tem patente menor."},
 {id:"dono",name:"Dono de comunidade",xp:4000,color:"#f5b70a",can:"Selo dourado e voto de minerva: desempata a moderação."},
 {id:"textao",name:"Autor de textão",xp:6500,color:"#3b5bdb",can:"Não discute: escreve um textão e sai andando."},
 {id:"zap",name:"Tio do Zap",xp:10000,color:"#16a34a",can:"Bom dia, grupo! Repasse para 10 contatos."},
 {id:"verificado",name:"Verificado raiz",xp:15000,color:"#0891d1",can:"Tem o selo de quem é verificado na zoeira."},
 {id:"viral",name:"Viral nacional",xp:22000,color:"#f97316",can:"Saiu da bolha e foi parar no jornal da noite."},
 {id:"patrimonio",name:"Patrimônio da zoeira",xp:30000,color:"#b45309",can:"Tombado pelo museu: não pode mais ser removido da internet."},
 {id:"zoeira",name:"Zoeira sem limites",xp:42000,color:"#d946ef",can:"A zoeira nunca termina, e a prova é esta patente."},
 {id:"lenda",name:"Lenda da internet",xp:60000,color:"#ff3b47",can:"Selo vermelho de lenda. Respeito máximo."}
];
const rankOf=xp=>{let r=RANKS[0];RANKS.forEach(k=>{if(xp>=k.xp)r=k});return r}; // só para usuários de exemplo (fila/ranking de mentira)

// ---- Estado local (NÃO é economia): conta de protótipo, envios, links, votos, comentários, favorita ----
// Chaves antigas de economia que ficaram no localStorage são descartadas (decisão: servidor manda, sem importar).
const ECON_ANTIGA=["xp","coins","owned","completed","daily","welcome","lastVisit","streak","inv","dayOffset"];
function nsFresh(){return{acct:null,subs:[],links:{},approvedCount:0,modDone:{}}}
let NS=nsFresh();
try{const s=JSON.parse(localStorage.getItem(NS_KEY)||"null");if(s){const sujo=ECON_ANTIGA.some(k=>k in s);ECON_ANTIGA.forEach(k=>delete s[k]);NS=Object.assign(nsFresh(),s);if(sujo)localStorage.setItem(NS_KEY,JSON.stringify(NS))}}catch(e){}
function nsSave(){try{localStorage.setItem(NS_KEY,JSON.stringify(NS))}catch(e){}}
function nsToday(){return new Date().toISOString().slice(0,10)}

// ---- Carteira (vem de GET /api/carteira) ----
let ECO={convidado:false,pronto:false,moedas:0,xp:0,patente:null,proxima_patente:null,pacotes:[],cartas:null};
const economiaPronta=(acao)=>{if(ECO.pronto)return true;if(ECO.convidado){avisoLogin(acao||"usar a sua conta");return false}toast(ECO.indisponivel?"Servidor indisponível. Use “Tentar de novo” e espere carregar.":"Carregando a sua conta… tente de novo em instantes.");return false};
const nivelPatente=()=>{const i=ECO.patente?RANKS.findIndex(k=>k.id===ECO.patente.id):0;return i<0?0:i};
async function atualizarCarteira(){
  const antes=ECO.pronto&&ECO.patente?ECO.patente.id:null;
  const c=await Api.carteira();
  ECO=Object.assign(ECO,c,{pronto:true});
  if(typeof sumirJujubaSePega==="function")sumirJujubaSePega();
  if(antes&&ECO.patente&&ECO.patente.id!==antes){showRankToast(ECO.patente);patenteMudou()}
  return ECO;
}
// Revelação em curso (ex.: abrir pacote): quem está revelando liga holdWallet(true). Enquanto isso nada é
// buscado nem redesenhado (a carteira entregaria o resultado). holdWallet(false) busca a carteira, desenha
// e só então mostra o aviso de nova patente (se mudou).
let walletHold=false;
function showRankToast(r){setTimeout(()=>{toast(`Nova patente: ${r.nome}!`,4200);const t=document.getElementById("toast"),e=window.emblemaPatente?emblemaPatente(r.id):"";if(t&&e)t.insertAdjacentHTML("afterbegin",e)},600)}
// subiu de patente: o que ela libera (menu Moderação, aviso de boas-vindas) vale na hora, sem recarregar a página
async function patenteMudou(){
  try{const eu=await Api.eu();if(!eu||!eu.usuario||!SESSAO)return;Object.assign(SESSAO,{patente:eu.patente,moderacao:eu.moderacao,aviso_cargo:eu.aviso_cargo});
    aplicarGates();updateAccount();if(typeof avisoCargoAuto==="function")avisoCargoAuto()}catch(e){}
}
async function holdWallet(on){
  walletHold=!!on;if(walletHold)return;
  try{await atualizarCarteira()}catch(e){}
  renderWallet();
}
// visita do dia: 1 vez por carregamento, depois que a sessão existe; o servidor é idempotente por dia
// Se o servidor cair (5xx ou rede), avisa e oferece "Tentar de novo" em vez de deixar a tela vazia sem explicação.
// Convidado (marca ns_convidado): navega, mas álbum, moedas, pacotes e perfil exigem conta. Sem laço de redirecionamento.
function entrarComoConvidado(){
  ECO.convidado=true;ECO.pronto=false;SESSAO=null;ECO.indisponivel=false;avisoEconomiaOff(false);
  renderWallet();updateAccount();renderSub();
  if(typeof onConvidado==="function")onConvidado();
}
// aviso "Entre para <ação>" com atalho para o login (abre o diálogo de login)
function avisoLogin(acao){
  toast(`Entre para ${acao}.`,3200);
  openLogin(`Entre para ${acao}.`);
}
let economiaEmCurso=false;
// a visita (login do dia e moedas de comentário) já foi contada há menos de meia hora neste aparelho: a próxima página não pede de novo e a carteira chega antes
const VISITA="ns_visita",visitaMarca=()=>(novUsuario()||{}).id+":"+hojeBR();
function visitaDevida(){try{const v=JSON.parse(localStorage.getItem(VISITA)||"null");return!(v&&v.de===visitaMarca()&&Date.now()-v.em<18e5&&v.em<=Date.now())}catch(e){return true}}
function visitaFeita(){try{localStorage.setItem(VISITA,JSON.stringify({de:visitaMarca(),em:Date.now()}))}catch(e){}}
// sem conexão com o servidor: faixa fina embaixo, no centro (não cobre o menu nem a página) que tenta de novo sozinha, cada vez esperando um
// pouco mais (5s, 10s, 20s, 30s...). Volta na hora quando a internet do aparelho volta. Some quando o servidor responde.
let ecoRetry=0,ecoTentativa=0;
function avisoEconomiaOff(on){
  let b=document.getElementById("ecooff");
  clearTimeout(ecoRetry);
  if(!on){ecoTentativa=0;if(b){b.classList.add("sai");setTimeout(()=>b.remove(),260);document.dispatchEvent(new Event("ns:voltou"))}return} // "ns:voltou": o que falhou na página (acervo, tweets, textos, perfil) busca de novo sozinho
  const espera=[5,10,20,30][Math.min(ecoTentativa,3)];ecoTentativa++;
  if(!b){
    b=document.createElement("div");b.id="ecooff";b.className="ecooff";b.setAttribute("role","status");b.setAttribute("aria-live","polite");
    b.innerHTML='<i class="ecooff-p" aria-hidden="true"></i><span class="ecooff-t"></span><button type="button">Tentar agora</button>';
    b.querySelector("button").onclick=()=>{clearTimeout(ecoRetry);b.querySelector(".ecooff-t").textContent="Tentando…";iniciarEconomia()};
    document.body.appendChild(b);
  }
  b.querySelector(".ecooff-t").textContent=navigator.onLine===false
    ?"Você está sem internet. Tentando de novo…"
    :`Sem conexão com o servidor. Tentando de novo em ${espera}s…`;
  b.title="Moedas, álbum e pacotes ficam indisponíveis até o servidor responder.";
  ecoRetry=setTimeout(()=>{if(document.getElementById("ecooff"))iniciarEconomia()},espera*1000);
}
window.addEventListener("online",()=>{if(document.getElementById("ecooff")){clearTimeout(ecoRetry);iniciarEconomia()}});
// login diário: quando o servidor paga moeda e informa a sequência, avisa ("Login de hoje · +5 moedas · sequência de 6 dias")
function avisoLoginDiario(v){
  const lg=v&&v.login;if(!lg||!lg.pago)return;
  const g=Number(lg.moedas||0)+Number(lg.bonus_sequencia&&lg.bonus_sequencia.moedas||0),d=Number(lg.sequencia);if(!(g>0))return;
  setTimeout(()=>toast(`Login de hoje · +${g} moedas${d>1?` · sequência de ${d} dias`:""}`,4200),900);
}
async function iniciarEconomia(){
  if(economiaEmCurso)return;economiaEmCurso=true;
  try{
    try{await carregarSessao()}catch(e){
      if(e&&e.status===401){if(Api.convidado())entrarComoConvidado();return} // 401: sem marca o cliente já redirecionou
      throw e;
    }
    if(!SESSAO)throw {status:0};
    renderSub();
    // a página já começa a buscar o que é dela (trocas: ofertas, limites e álbum) enquanto a visita do dia e a carteira chegam
    if(typeof onSessaoPronta==="function")try{onSessaoPronta()}catch(e){}
    let visita=null;
    if(visitaDevida())try{visita=await Api.visita({silencioso:true});visitaFeita()}catch(e){if(e&&e.status===401)return} // a visita do dia não derruba a tela se falhar
    await atualizarCarteira();
    ECO.indisponivel=false;avisoEconomiaOff(false);
    renderWallet();avisoLoginDiario(visita);
    // cadastro_completo=false: abre o criador de gato (pode fechar; reabre no próximo carregamento até salvar)
    if(SESSAO.usuario&&SESSAO.usuario.cadastro_completo===false)openSignup();
    if(typeof onEconomiaPronta==="function")await onEconomiaPronta(visita);
  }catch(e){
    if(e&&e.status===401)return;
    ECO.indisponivel=true;renderWallet();avisoEconomiaOff(true);
  }finally{economiaEmCurso=false;retroInicio();notaPesarAuto().then(viu=>viu||novidadesAuto())}
}

// ---- nota de pesar (nota-pesar.js + .css, carregados só se houver uma): homenagem em tela cheia quando alguém da Memepédia morre ----
// Aparece em qualquer página, uma vez por nota para cada pessoa (na conta e neste navegador), e no dia dela nenhuma outra janela abre sozinha.
let NOTA_VEZ=null;
function notaPesarAuto(){
  if(NOTA_VEZ)return NOTA_VEZ;if(window!==top||!SESSAO&&!Api.convidado())return Promise.resolve(false);
  return NOTA_VEZ=(async()=>{
    const corta=new AbortController(),t=setTimeout(()=>corta.abort(),6000);let r;try{r=await fetch("/api/nota-de-pesar",{headers:{accept:"application/json"},signal:corta.signal})}finally{clearTimeout(t)}
    const d=r.ok?await r.json():null,vistas=novidadesVistas(),n=(d&&Array.isArray(d.itens)?d.itens:[]).find(x=>!vistas.has("nota-"+x.id));if(!n)return false;
    const s0=[...document.scripts].find(s=>/common\.js(\?|$)/.test(s.src)),v=s0&&(/[?&]v=([^&]+)/.exec(s0.src)||[])[1]||"1";
    await Promise.all([["link",{rel:"stylesheet",href:"/nota-pesar.css?v="+v}],["script",{src:"/nota-pesar.js?v="+v}]].map(([tag,o])=>new Promise((ok,erro)=>{const e=Object.assign(document.createElement(tag),o);e.onload=ok;e.onerror=()=>erro({});document.head.appendChild(e)})));
    // espera a tela ficar livre: sem outra janela, vídeo, jogo ou alguém digitando
    const ocupado=()=>document.hidden||!!document.querySelector(".vw,.jg-video,.jg-tela iframe,iframe.vp-yt,#pop,#abre,.env-pop")||/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||"")||[...document.querySelectorAll('[aria-modal="true"],dialog[open],.modal.open,.nsp-ov.open')].some(e=>e.getClientRects().length);
    for(let i=0;ocupado();i++){if(i>600)return true;await new Promise(ok=>setTimeout(ok,500))}
    if(novEspera>0)clearInterval(novEspera);novEspera=1e9;NOVV.pop=hojeBR();novvSave();
    marcarNovidades(["nota-"+n.id]);NotaPesar.abrir(n);return true
  })().catch(()=>{NOTA_VEZ=null;return false})}

// ---- "Boas novas" (pop-up) e "Novidades" (lista do rodapé): boas-novas.js + .css, carregados só na hora ----
// Para anunciar algo: ponha a linha aqui (a mais nova em cima) e o texto com o desenho em boas-novas.js. Vale para o pop-up e para a lista.
// [chave, dia em que saiu, grande, só para quem tem conta, só se o servidor disser que já existe (tem.<nome> de GET /api/novidades)]
// 6º valor 1 = só para admin.
// grande = abre sozinha para quem entra sempre; pequena = só a bolinha no "Novidades". Nunca reaproveite uma chave: fica guardada em quem já viu.
const NOVIDADES=[
  ["titulo-caps","2027-01-01",0,1],
  ["bafo-como","2026-12-31",1,1],
  ["nota-pesar","2026-12-30",0,1,null,1],
  ["menu-app","2027-01-01",0,1],
  ["gatinho-novo","2026-12-28",1,1],["selos","2026-12-28",0,1],["comentar-videos","2026-12-28",0,0],["creditos","2026-12-28",0,0,"creditos"],
  ["tweet-perfil","2026-12-28",0,1],["tweets-print","2026-12-28",0,1],["juizo-3","2026-12-28",0,0,"juizo3"],
  ["admin-direto","2026-12-27",1,1,null,1],
  ["tweets","2026-12-27",1,0],["tweets-enviar","2026-12-27",1,0],
  ["jogos-ordem","2026-12-28",0,0],
  ["app","2026-12-24",1,0],["busca-erros","2026-12-29",0,0],["leve","2026-12-24",0,0],
  ["conquistas-19","2026-12-24",1,1,"conquistas"],["redes","2026-12-24",0,0,"redes"],
  ["tv-cheia","2026-12-28",0,0],["versoes","2026-12-23",1,0],["pessoas","2026-12-23",1,0],
  ["jogos","2026-12-22",1,0],["todos","2026-12-22",1,0],["ceu","2026-12-22",0,0],["ja-rejeitado","2026-12-29",0,1],["recusa-motivos","2026-12-29",0,1,null,1],["envios","2026-12-22",0,1],["progresso","2026-12-22",0,1],["sininho","2026-12-22",0,1],
  ["insta-arroba","2026-12-28",0,1],
  ["apagar","2026-12-20",0,1],["perfis","2026-12-17",1,1],["envio-versoes","2026-12-29",0,1],["conquistas","2026-12-12",1,1],["trocas","2026-12-02",1,1],["moedas","2026-12-02",0,1]];
const NOV_TOUR=["bem","linha","wiki","busca","jogos0","conta"],NOV_TOUR_CONTA=["beml","linha","wiki","jogos0","album","premios","perfil"]; // primeira visita, sem e com conta
const NOV_CHAVE="ns_novidades",NOV_ESTADO="ns_nov_visita",NOV_VOLTA=5,NOV_MAX=6; // volta: dias fora; máximo de telas
const NOV_ESTREIA="2026-12-24",NOV_DESDE="2026-12-22"; // tour só para conta criada da estreia em diante; novidade mais velha que isso não abre sozinha
const hojeBR=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const diasEntre=(a,b)=>Math.round((Date.parse(b+"T00:00:00Z")-Date.parse(a+"T00:00:00Z"))/864e5);
// O que este navegador lembra: ult = último dia de visita; volta = o dia da visita antes de uma ausência longa; novo = nunca tinha entrado;
// pop = dia em que o pop-up abriu (no máximo um por dia); off = "não mostrar novamente"; offEnv = essa escolha já foi para a conta
const NOVV=(()=>{const h=hojeBR();let v=null;try{v=JSON.parse(localStorage.getItem(NOV_ESTADO)||"null")}catch(e){}
  if(!v||typeof v!=="object"||!/^\d{4}-\d\d-\d\d$/.test(v.ult||"")){let usou=false;try{usou=Object.keys(localStorage).some(k=>/^(ns|naosalvo)/.test(k)&&!["ns_convidado","ns_theme","ns_gate_ok","ns_personalidades"].includes(k))}catch(e){}
    v={ult:h,novo:usou?0:1}}
  else if(v.ult<h){if(diasEntre(v.ult,h)>=NOV_VOLTA)v.volta=v.ult;v.ult=h}
  return v})();
const novvSave=()=>{try{localStorage.setItem(NOV_ESTADO,JSON.stringify(NOVV))}catch(e){}};novvSave();
const novUsuario=()=>SESSAO&&SESSAO.usuario||null;
const novidadesVistas=()=>{let l=[];try{l=JSON.parse(localStorage.getItem(NOV_CHAVE))||[]}catch(e){}return new Set([...(Array.isArray(l)?l:[]),...((novUsuario()||{}).novidades_vistas||[])])};
const novidadesDaPessoa=tem=>NOVIDADES.filter(([,dia,,conta,pede,adm])=>dia<=hojeBR()&&(!adm||nsEhAdmin())&&(!conta||novUsuario())&&(!pede||tem&&tem[pede]));
const novidadesDesligadas=()=>{const u=novUsuario();return !!(u?u.novidades_desligadas:NOVV.off)};
function marcarNovidades(ks){const t=novidadesVistas(),u=novUsuario(),novas=ks.filter(k=>!((u&&u.novidades_vistas)||[]).includes(k)).slice(0,50);ks.forEach(k=>t.add(k));
  try{localStorage.setItem(NOV_CHAVE,JSON.stringify([...t]))}catch(e){}
  if(u&&novas.length){u.novidades_vistas=[...t];Api.perfil({novidades_vistas:novas},{silencioso:true}).catch(()=>{})}
  novidadesBolinha()}
// "Não mostrar novamente as novidades": na conta (vale em todo aparelho) ou, sem conta, neste navegador
function desligarNovidades(off){const u=novUsuario();NOVV.off=off?1:0;NOVV.offEnv=off&&u?1:0;novvSave();
  if(u){u.novidades_desligadas=off;Api.perfil({novidades_desligadas:off},{silencioso:true}).catch(()=>{NOVV.offEnv=0;novvSave()})}
  novidadesBolinha()}
// bolinha no "Novidades" do rodapé: tem coisa que a pessoa ainda não viu
function novidadesBolinha(){const b=document.querySelector(".ft-nov");if(!b)return;const v=novidadesVistas(),tem=!novidadesDesligadas()&&novidadesDaPessoa().some(([k,dia])=>dia>=NOV_DESDE&&!v.has(k));
  b.classList.toggle("tem",tem);if(tem)b.setAttribute("aria-label","Novidades (tem coisa nova)");else b.removeAttribute("aria-label")}
let NOV_PRONTO=null;
function carregarBoasNovas(){if(window.BoasNovas)return Promise.resolve(window.BoasNovas);if(NOV_PRONTO)return NOV_PRONTO;
  const s0=[...document.scripts].find(s=>/common\.js(\?|$)/.test(s.src)),v=s0&&(/[?&]v=([^&]+)/.exec(s0.src)||[])[1]||"1";
  return NOV_PRONTO=new Promise((ok,erro)=>{const falhou=()=>{NOV_PRONTO=null;erro(new Error("falhou"))},l=document.createElement("link");l.rel="stylesheet";l.href="/boas-novas.css?v="+v;l.onerror=falhou;
    l.onload=()=>{const s=document.createElement("script");s.src="/boas-novas.js?v="+v;s.onload=()=>ok(window.BoasNovas);s.onerror=falhou;document.head.appendChild(s)};document.head.appendChild(l)})}
// A tela que apresenta e explica o bafo (bafo-tela.js): Boas novas, primeira vez no bafo e "Como se joga"
let BAFO_TELA=null;
function abrirBafoTela(){return BAFO_TELA=BAFO_TELA||(async()=>{const s0=[...document.scripts].find(s=>/common\.js(\?|$)/.test(s.src)),v=s0&&(/[?&]v=([^&]+)/.exec(s0.src)||[])[1]||"1",
    poe=(tag,o)=>new Promise((ok,erro)=>{const e=Object.assign(document.createElement(tag),o);e.onload=ok;e.onerror=()=>erro(new Error("falhou"));document.head.append(e)}),css=f=>[...document.styleSheets].some(x=>(x.href||"").includes("/"+f))?0:poe("link",{rel:"stylesheet",href:`/${f}?v=${v}`});
    await Promise.all([css("album-bafo.css"),css("bafo-tela.css"),window.BafoPecas||poe("script",{src:"/bafo-pecas.js?v="+v})]);await poe("script",{src:"/bafo-tela.js?v="+v})})().catch(e=>{BAFO_TELA=null;throw e});}
function verBafoTela(){return abrirBafoTela().then(()=>{BafoTela.abrir();return true}).catch(()=>false)}
// link "Novidades" do rodapé: a lista com tudo desde 1º de dezembro
function abrirNovidades(){carregarBoasNovas().then(b=>b.lista()).catch(()=>toast("Não deu para abrir as novidades agora. Tente de novo."))}
// O que mostrar para esta pessoa agora: { tipo: tour | volta | novas, telas, marcar, dados } ou null
async function novidadesEscolher(){
  const u=novUsuario(),h=hojeBR(),v=NOVV,vistas=novidadesVistas();
  if(u&&v.off&&!v.offEnv)desligarNovidades(true); // desligou sem conta e depois entrou: a escolha vai junto
  if(novidadesDesligadas()||v.pop===h)return null;
  const abre=tem=>novidadesDaPessoa(tem).filter(([k,dia,grande])=>grande&&!vistas.has(k)&&dia>=NOV_DESDE&&diasEntre(dia,h)<=30);
  const talvez=NOVIDADES.some(([k,,grande,conta,pede])=>grande&&pede&&(!conta||u)&&!vistas.has(k)),chk=u&&u.id+":"+h;
  let d=null;if(u&&v.chk!==chk||v.novo&&!vistas.has("tour")||v.volta||talvez||abre().length){try{d=await Api.novidades({silencioso:true});if(u){v.chk=chk;novvSave()}}catch(e){}}
  const c=u&&d&&d.conta,todas=NOVIDADES.filter(x=>!x[5]||nsEhAdmin()).map(x=>x[0]);
  if(u?c&&c.criada>=NOV_ESTREIA&&!vistas.has("tour-conta"):v.novo&&!vistas.has("tour"))
    return{tipo:"tour",telas:!u?NOV_TOUR:vistas.has("tour")?NOV_TOUR_CONTA.filter(k=>!NOV_TOUR.includes(k)):NOV_TOUR_CONTA,marcar:[u?"tour-conta":"tour",...todas],dados:d};
  const ult=u?c&&c.ultima_visita:v.volta;
  if(ult&&diasEntre(ult,h)>=NOV_VOLTA&&!vistas.has("volta-"+ult)){
    const n=(d&&d.dias||[]).filter(x=>x.dia>ult).reduce((t,x)=>t+x.n,0),antes=[...(c&&c.avisos&&c.avisos.length?["fora"]:[]),...(n?["novos"]:[])],fim=u?[]:["volta"];
    const mudou=novidadesDaPessoa(d&&d.tem).filter(([k,dia])=>dia>=ult&&!vistas.has(k)).sort((a,b)=>b[2]-a[2]||(a[1]<b[1]?1:-1)).map(x=>x[0]),cabem=NOV_MAX-antes.length-fim.length,sobra=mudou.length>cabem,telas=[...antes,...mudou.slice(0,cabem-sobra),...(sobra?["mais"]:[])]; // o que não coube vai junto na tela "E mais…"
    if(telas.length)return{tipo:"volta",telas:[...telas,...fim],marcar:["volta-"+ult,...mudou],dados:{...d,desde:ult,total:n,mais:sobra?mudou.slice(cabem-1):[]}}}
  const L=abre(d&&d.tem).map(x=>x[0]).slice(0,NOV_MAX);
  return L.length?{tipo:"novas",telas:L,marcar:L,dados:d}:null}
// sozinho: só na página inicial e nunca por cima de outra janela, de um vídeo, de quem está digitando, jogando (os jogos no meio da tela) ou clicando
let novEspera=0;
function novidadesAuto(){
  novidadesBolinha();
  if(RETRO.janela)return; // no dia em que a retrospectiva abre, as Boas novas ficam para outro
  if(novEspera||navigator.webdriver||!document.body.classList.contains("home")||ALA||/modo-lista|so-envio/.test(document.documentElement.className))return;
  if(SESSAO&&SESSAO.usuario&&SESSAO.usuario.cadastro_completo===false)return;
  const noJogo=()=>{const j=document.getElementById("jogos"),b=j&&j.getBoundingClientRect();return !!b&&b.height>0&&b.top<innerHeight/2&&b.bottom>innerHeight/2};
  const ocupado=()=>document.hidden||noJogo()||!!document.querySelector(".jg-video,.jg-tela iframe,#pop,#abre")||/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||"")||
    [...document.querySelectorAll('[aria-modal="true"],dialog[open],.modal.open,.nsp-ov.open')].some(e=>e.getClientRects().length);
  novEspera=-1;novidadesEscolher().then(o=>{
    if(!o){novEspera=0;return}
    let livre=0,vezes=0;const mexeu=()=>{livre=0};["pointerdown","keydown"].forEach(k=>addEventListener(k,mexeu,true));
    const para=()=>{clearInterval(novEspera);["pointerdown","keydown"].forEach(k=>removeEventListener(k,mexeu,true))};
    novEspera=setInterval(()=>{if(++vezes>240||RETRO.janela){para();novEspera=0;return}
      livre=ocupado()?0:livre+1;if(livre<4)return; // 3 segundos seguidos sem nada na frente
      para();carregarBoasNovas().then(b=>{if(ocupado()||NOVV.pop===hojeBR()){novEspera=0;return}NOVV.pop=hojeBR();if(o.tipo!=="novas")delete NOVV.volta;novvSave();b.abrir(o)}).catch(()=>{})},750)}).catch(()=>{novEspera=0})}


// ---- retrospectiva do ano (retrospectiva.js + retro-arte.js, docs/retrospectiva.md): só para quem está logado, de 20/12/2027 em diante ----
// Até lá o site não pergunta nada ao servidor. Pronta: janela uma vez, faixa na página inicial por 15 dias (ou até ver ou fechar) e item no menu da conta.
const RETRO={abre:"2027-12-20",r:null,janela:false};let RETRO_PRONTO=null,RETRO_ARTE=null;
const retroCarrega=(arq,css)=>new Promise((ok,erro)=>{const s0=[...document.scripts].find(s=>/common\.js(\?|$)/.test(s.src)),v=s0&&(/[?&]v=([^&]+)/.exec(s0.src)||[])[1]||"1",s=document.createElement("script");s.src=`/${arq}.js?v=${v}`;s.onerror=erro;
  if(!css){s.onload=ok;document.head.append(s);return}const l=document.createElement("link");l.rel="stylesheet";l.href=`/${arq}.css?v=${v}`;l.onerror=erro;l.onload=()=>{s.onload=ok;document.head.append(s)};document.head.append(l)});
function carregarRetroArte(){return RETRO_ARTE=RETRO_ARTE||(window.Conquistas?Promise.resolve():retroCarrega("conquistas").catch(()=>{})).then(()=>retroCarrega("retro-arte")).then(()=>window.RetroArte).catch(e=>{RETRO_ARTE=null;throw e})}
function carregarRetro(){return RETRO_PRONTO=RETRO_PRONTO||carregarRetroArte().then(()=>retroCarrega("retrospectiva",true)).then(()=>window.Retrospectiva).catch(e=>{RETRO_PRONTO=null;throw e})}
const retroChave=()=>"ns_retro_"+SESSAO.usuario.id;
function retroGuardar(m){if(!RETRO.r||!SESSAO||!SESSAO.usuario)return;Object.assign(RETRO.r,m);const{ano,avisada,vista,fechada,desde}=RETRO.r;try{sessionStorage.setItem(retroChave(),JSON.stringify({dia:hojeBR(),r:{ano,avisada,vista,fechada,desde}}))}catch(e){}updateAccount()}
const retroItem=()=>RETRO.r?`<button type="button" role="menuitem" class="rm" onclick="fecharMenuConta();abrirRetro()">${icon("star")}Minha retrospectiva${RETRO.r.vista?"":" <em>nova</em>"}</button>`:"";
async function abrirRetro(previa){
  if(!SESSAO||!SESSAO.usuario)return needAccount("ver a sua retrospectiva");
  try{const [R,r]=await Promise.all([carregarRetro(),RETRO.r&&RETRO.r.dados&&!previa?RETRO.r:Api.retrospectiva(previa,{silencioso:true})]);
    if(!r.pronta)return toast(r.faltam?"Veja pelo menos 10 memes para a sua retrospectiva sair.":"A retrospectiva sai no dia 20 de dezembro de 2027.",4000);
    await R.abrir({ano:r.ano,dados:r.exemplo?R.exemplo(r.ano):r.dados,previa:!!r.previa,vista:!!r.vista})}
  catch(e){toast(e&&e.status===403?"A prévia é só para admins.":"Não consegui abrir a retrospectiva agora. Tente de novo.",3500)}}
async function retroInicio(){
  const u=SESSAO&&SESSAO.usuario;if(!u||u.cadastro_completo===false||RETRO.foi)return;RETRO.foi=true;
  const url=new URL(location.href),pede=url.searchParams.get("retrospectiva");if(pede){url.searchParams.delete("retrospectiva");history.replaceState(null,"",url.pathname+url.search+url.hash)}
  if(pede==="previa"){RETRO.janela=true;return abrirRetro(true)}
  const h=hojeBR();if(h<RETRO.abre)return pede?abrirRetro():undefined;
  const home=document.body.classList.contains("home")&&!ALA&&!/modo-lista|so-envio/.test(document.documentElement.className);
  let g=null;try{g=JSON.parse(sessionStorage.getItem(retroChave())||"null")}catch(e){}
  if(g&&g.dia===h&&g.r)RETRO.r=g.r;const nova=r=>!r.vista&&!r.fechada&&(!r.desde||Date.now()-Date.parse(r.desde)<15*864e5);
  if(home&&(!RETRO.r||!RETRO.r.avisada)&&NOVV.pop!==h)RETRO.janela=true; // segura as Boas novas até saber
  if(!RETRO.r||home&&nova(RETRO.r)){let r=null;try{r=await Api.retrospectiva(false,{silencioso:true})}catch(e){}if(!r||!r.pronta){RETRO.r=null;RETRO.janela=false;updateAccount();if(home&&r)novidadesAuto();return pede?abrirRetro():undefined}RETRO.r=r}
  retroGuardar({});if(pede)return abrirRetro();const r=RETRO.r;if(!home||!nova(r)){RETRO.janela=false;return}
  let R;try{R=await carregarRetro()}catch(e){RETRO.janela=false;return}
  R.faixa(r,()=>abrirRetro());if(r.avisada||NOVV.pop===h||navigator.webdriver&&!window.__retro){RETRO.janela=false;return}
  // a janela abre uma vez, com a tela livre (nada na frente, sem vídeo, sem jogo e sem ninguém digitando) por 2 segundos
  let livre=0,vezes=0;const T=setInterval(()=>{if(++vezes>400)return clearInterval(T);
    const jg=document.getElementById("jogos"),b=jg&&jg.getBoundingClientRect(),noJogo=!!b&&b.height>0&&b.top<innerHeight/2&&b.bottom>innerHeight/2;
    const ocupado=document.hidden||noJogo||!!document.querySelector(".jg-video,.jg-tela iframe,#pop,#abre")||/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||"")||[...document.querySelectorAll('[aria-modal="true"],dialog[open],.modal.open,.nsp-ov.open')].some(e=>e.getClientRects().length);
    livre=ocupado?0:livre+1;if(livre<4)return;clearInterval(T);if(RETRO.r.vista||RETRO.r.fechada||NOVV.pop===h)return;
    NOVV.pop=h;novvSave();R.janela(r,()=>abrirRetro());Api.retroMarca("aviso",{silencioso:true}).catch(()=>{});retroGuardar({avisada:true,desde:r.desde||new Date().toISOString()})},500)}

// ---- o site como aplicativo no celular (manifest.json, /app/, sw.js; o convite fica em app-celular.js + .css, carregados só na hora) ----
// dentro = aberto pelo ícone da tela inicial. O convite aparece sozinho só na página inicial, no celular, a partir do 3º dia de visita,
// com a tela livre; fechou, volta depois de 30 dias; fechou duas vezes, nunca mais (o item "Instalar o app" do menu continua).
const APP=(()=>{
  const mm=q=>matchMedia(q).matches,ua=navigator.userAgent,CH="ns_app";
  const toque=mm("(pointer:coarse)"),dentro=toque&&(mm("(display-mode:standalone)")||navigator.standalone===true);
  const ios=/iPhone|iPod/.test(ua),celular=toque&&(ios||/Android/.test(ua)&&/Mobile/.test(ua));
  const embutido=/FBAN|FBAV|Instagram|Discord|Line\/|MicroMessenger|TikTok|musical_ly|Snapchat|; wv\)/i.test(ua); // navegador dentro de outro app não instala
  const hoje=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  let v={};try{v=JSON.parse(localStorage.getItem(CH)||"{}")||{}}catch(e){}if(typeof v!=="object")v={};
  const salvar=()=>{try{localStorage.setItem(CH,JSON.stringify(v))}catch(e){}};
  const casca=dentro&&window.parent===window; // a janela do app: barra embaixo, menu que arrasta e gestos (o envio, que abre num quadro, fica sem)
  const a={dentro,casca,ios,evento:null,
    // dá para oferecer: celular, no navegador, ainda não instalado
    pode:()=>celular&&!dentro&&!embutido&&!v.tem,
    convida:()=>a.pode()&&(ios||!!a.evento)&&(v.dias||0)>=3&&(v.fechou||0)<2&&hoje()>=(v.ate||""),
    dispensou(sozinho){if(!sozinho)return;v.fechou=(v.fechou||0)+1;const d=new Date(Date.now()+30*864e5);v.ate=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).format(d);salvar()},
    instalou(){v.tem=1;salvar();a.evento=null;if(typeof renderSub==="function"&&SUB.length)renderSub()}};
  if(celular&&!dentro&&v.ult!==hoje()){v.ult=hoje();v.dias=Math.min(99,(v.dias||0)+1);salvar()}
  if(dentro){document.documentElement.classList.add("app-ns");if("serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js").catch(()=>{});
    // puxar para atualizar e atualizar ao voltar (app-atualizar.js)
    const s0=[...document.scripts].find(s=>/common\.js(\?|$)/.test(s.src)),s=document.createElement("script");s.src="/app-atualizar.js?v="+(s0&&(/[?&]v=([^&]+)/.exec(s0.src)||[])[1]||"1");document.head.appendChild(s);
    // menu que arrasta, voltar que fecha a janela e janela que fecha arrastando para baixo (app-toque.js); animações e páginas adiantadas (app-leve.js)
    if(casca){document.documentElement.classList.add("app-casca");for(const n of ["app-toque","app-leve"]){const t=document.createElement("script");t.src=s.src.replace("app-atualizar",n);document.head.appendChild(t)}}}
  // o Android avisa que dá para instalar: guardamos para o nosso botão, no lugar da barrinha do navegador (se avisou, não está instalado)
  addEventListener("beforeinstallprompt",e=>{if(!celular)return;e.preventDefault();a.evento=e;if(v.tem){v.tem=0;salvar();if(SUB.length)renderSub()}});
  addEventListener("appinstalled",()=>a.instalou());
  return a})();
// ---- menu do app do jeito da pessoa (app-menu.js é a tela de mudar; aqui ficam as opções e quem desenha a barra e o menu) ----
// barra = os 4 atalhos em volta do Enviar; menu = a ordem do menu do lado; fora = o que fica guardado no "Mais". Enviar meme, Personalizar e Sair são fixos.
const MENU_PAD={barra:["inicio","tl","album","perfil"],menu:["inicio","tl","cat","rand","rank","wiki","album","send","perfil","editar","gato","progresso","envios","trocas","mod"],fora:["trocas"]};
const MENU_CURTO={tl:"Linha",album:"Álbum",send:"Enviar",cat:"Categorias",rand:"Aleatório",perfil:"Perfil",editar:"Editar",gato:"Gatinho",progresso:"Progresso",envios:"Envios"};
/** A opção "k" do jeito que esta página abre (no início, Aleatório e Enviar abrem ali mesmo). */
function itemMenu(k){const daqui=SUB.find(x=>x.k===k&&k!=="inicio");if(daqui)return daqui;
  const adm=nsEhAdmin();return menuSite().find(x=>x.k===k)||{
    perfil:{k,ic:"user",label:"Ver o meu perfil",href:"/perfil.html"},editar:{k,ic:"edit",label:"Editar perfil / Selos",href:"/perfil.html#editar"},
    gato:{k,ic:"cat",label:"Editar gatinho e apelido",fn:()=>openSignup()},progresso:{k,ic:"star",label:"Seu progresso",fn:()=>openTestPanel()},
    envios:{k,ic:"upload",label:"Meus envios",fn:()=>abrirMeusEnvios()},trocas:{k,ic:"convert",label:"Trocas",href:"/trocas.html"},
    mod:{k,ic:"moderation",label:adm?"Área Admin":"Moderação",curto:adm?"Admin":"Moderação",href:adm?"/seppzone/":"/seppzone/#moderacao"}}[k]}
/** Põe em ordem o que veio guardado: opção que saiu do site some, opção nova entra no fim, e a barra fica sempre com quatro. */
function arrumarMenu(m){const P=MENU_PAD,lista=l=>[...new Set(Array.isArray(l)?l:[])].filter(k=>P.menu.includes(k)),pode=k=>k!=="mod"||nsEhModerador();
  const barra=lista(m.barra).filter(k=>k!=="send"&&pode(k)),menu=lista(m.menu);
  for(const k of P.barra)if(barra.length<4&&!barra.includes(k))barra.push(k);
  return{barra:barra.slice(0,4),menu:[...menu,...P.menu.filter(k=>!menu.includes(k))],fora:lista(m.fora).filter(k=>k!=="send")}}
/** O menu escolhido pela pessoa, ou null (padrão). Enquanto a conta não chega, vale a cópia deste aparelho: a barra não troca na frente da pessoa. */
function menuApp(){const u=SESSAO&&SESSAO.usuario,CH="ns_app_menu";let m=null;
  try{if(u){m=u.menu_app;if(m)localStorage.setItem(CH,JSON.stringify(m));else localStorage.removeItem(CH)}else if(!ECO.pronto&&!ECO.convidado)m=JSON.parse(localStorage.getItem(CH)||"null")}catch(e){if(u)m=u.menu_app}
  return m&&typeof m==="object"?arrumarMenu(m):null}
const menuGaveta=()=>APP.casca&&matchMedia("(max-width:1199px)").matches; // o menu do lado; em tela larga o menu fica deitado no topo, sem personalizar
let _appMenu=null;
function abrirMenuApp(){
  if(!APP.casca)return abrirConviteApp();if(!nsLogado())return avisoLogin("personalizar o menu");
  const s0=[...document.scripts].find(s=>/common\.js(\?|$)/.test(s.src)),v=s0&&(/[?&]v=([^&]+)/.exec(s0.src)||[])[1]||"1";
  _appMenu=_appMenu||new Promise((ok,erro)=>{const l=document.createElement("link");l.rel="stylesheet";l.href="/app-menu.css?v="+v;l.onerror=erro;
    l.onload=()=>{const s=document.createElement("script");s.src="/app-menu.js?v="+v;s.onload=()=>ok(window.AppMenu);s.onerror=erro;document.head.appendChild(s)};document.head.appendChild(l)}).catch(()=>{_appMenu=null});
  return _appMenu.then(m=>m?m.abrir():toast("Não deu para abrir agora. Tente de novo."))}
// barra fixa embaixo, só no app: o Enviar no meio e quatro atalhos (padrão: Início, Linha do tempo, Álbum e Perfil). Tocar na aba em que a pessoa já está volta ao topo.
function appBarra(){
  if(!APP.casca)return;const u=SESSAO&&SESSAO.usuario,p=location.pathname,CH="ns_app_gato";
  let g=u&&u.avatar_gato;try{if(gatoValido(g))localStorage.setItem(CH,JSON.stringify(g));else if(!u&&!ECO.pronto)g=JSON.parse(localStorage.getItem(CH)||"null")}catch(e){g=null}
  const q=new URLSearchParams(location.search).get("u"),meu=!q||!!u&&q.toLowerCase()===String(u.apelido||"").toLowerCase();
  const aba=/^\/(index\.html)?$/.test(p)?"inicio":/^\/linha-do-tempo/.test(p)?"tl":/^\/album/.test(p)?"album":/^\/memepedia/.test(p)?"wiki":/^\/trocas/.test(p)?"trocas":/^\/perfil/.test(p)&&meu?"perfil":"";
  let b=document.getElementById("app-barra");const nova=!b;if(nova){b=document.createElement("nav");b.id="app-barra";b.className="ab";b.setAttribute("aria-label","Atalhos do app")}
  const rosto=gatoValido(g)?catSVG(g):"",quais=(menuApp()||MENU_PAD).barra,chave=aba+quais+nsEhAdmin()+JSON.stringify(rosto&&g);if(b._k===chave)return;b._k=chave;
  b.innerHTML=[...quais.slice(0,2),"send",...quais.slice(2)].map(k=>{
    if(k==="send")return`<button type="button" data-ab="send" class="en" aria-label="Enviar meme"><i>${icon("upload")}</i><span>Enviar</span></button>`;
    const x=itemMenu(k),txt=x.curto||MENU_CURTO[k]||x.label,rot=k==="perfil"?"Meu perfil":txt!==x.label?x.label:"",ic=k==="perfil"&&rosto?`<b class="gt">${rosto}</b>`:icon(x.ic),at=`data-ab="${k}"${k===aba?' class="on" aria-current="page"':""}${rot?` aria-label="${rot}"`:""}`;
    return x.href&&!x.fn?`<a href="${/^\//.test(x.href)?"":"/"}${x.href}" ${at}><i>${ic}</i><span>${txt}</span></a>`:`<button type="button" ${at}><i>${ic}</i><span>${txt}</span></button>`}).join("");
  if(!nova)return;document.body.append(b);document.documentElement.classList.remove("app-espera");
  b.addEventListener("click",e=>{const t=e.target.closest("[data-ab]");if(!t)return;const k=t.dataset.ab;
    if(k==="send"){if(barrarSemPapel("enviar um meme"))return;if(typeof openSubmit==="function")openSubmit();else abrirEnviarMeme();return}
    if(["album","perfil","editar","gato","progresso","envios","trocas","mod"].includes(k)&&barrarSemPapel(k==="album"?"abrir o álbum":k==="perfil"?"ver o seu perfil":"usar essa opção")){e.preventDefault();return}
    // na lista de memes (/?ver=, /?busca=…) o Início leva para o início de verdade
    if(t.classList.contains("on")&&!(k==="inicio"&&location.search)){e.preventDefault();scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});return}
    if(t.tagName==="A")return;
    if(k==="cat"){ // as categorias abrem no menu do lado, que já sabe mostrar a lista
      const m=document.querySelector(".menu-toggle");if(m&&m.getAttribute("aria-expanded")!=="true")m.click();
      const d=document.querySelector("#sub .dd");if(d){if(d.classList.contains("mf"))document.getElementById("sub").classList.add("ma");if(d.getAttribute("aria-expanded")!=="true")d.click();d.scrollIntoView({block:"start"})}return}
    const x=itemMenu(k);x&&x.fn&&x.fn(e,t)});
}
// regra do título em CAIXA ALTA (titulo-caps.js): só baixa quando alguém vai escrever um título; sem ela, quem recusa é o servidor
let _tituloCaps=null;
function carregarTituloCaps(){if(window.TituloCaps)return Promise.resolve(window.TituloCaps);const s0=[...document.scripts].find(s=>/common\.js(\?|$)/.test(s.src));
  return _tituloCaps=_tituloCaps||new Promise(ok=>{const s=document.createElement("script");s.src="/titulo-caps.js?v="+(s0&&(/[?&]v=([^&]+)/.exec(s0.src)||[])[1]||"1");s.onload=()=>ok(window.TituloCaps);s.onerror=()=>{_tituloCaps=null;s.remove();ok(null)};document.head.appendChild(s)})}
let APP_PRONTO=null;
function abrirConviteApp(sozinho){
  if(!APP_PRONTO){const s0=[...document.scripts].find(s=>/common\.js(\?|$)/.test(s.src)),v=s0&&(/[?&]v=([^&]+)/.exec(s0.src)||[])[1]||"1";
    APP_PRONTO=new Promise((ok,erro)=>{const l=document.createElement("link");l.rel="stylesheet";l.href="/app-celular.css?v="+v;l.onerror=erro;
      l.onload=()=>{const s=document.createElement("script");s.src="/app-celular.js?v="+v;s.onload=()=>ok(window.AppCelular);s.onerror=erro;document.head.appendChild(s)};document.head.appendChild(l)}).catch(()=>{APP_PRONTO=null})}
  return APP_PRONTO.then(c=>{if(c)c.abrir(!!sozinho);else if(!sozinho)toast("Não deu para abrir agora. Tente de novo.")})}
(function convidarApp(){
  if(navigator.webdriver&&!window.__convite)return;
  let livre=0,n=0;const t=setInterval(()=>{if(++n>240)return clearInterval(t);
    if(!document.body||!document.body.classList.contains("home")||!APP.convida())return;
    // as Boas novas têm a vez: no dia em que elas abriram, o convite fica para outro
    let pop="";try{pop=(JSON.parse(localStorage.getItem("ns_nov_visita")||"{}")||{}).pop||""}catch(e){}if(document.getElementById("bnPop")||pop&&pop===new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo"}).format(new Date()))return clearInterval(t);
    const ocupado=document.hidden||document.querySelector(".jg-video,.jg-tela iframe,#pop,#abre,#ecooff")||/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||"")||
      [...document.querySelectorAll('[aria-modal="true"],dialog[open],.modal.open,.nsp-ov.open')].some(e=>e.getClientRects().length);
    livre=ocupado?0:livre+1;if(livre<8)return;clearInterval(t);abrirConviteApp(true)},1000)})();
/** Tela inteira de verdade (álbum expandido e TV): o fundo passa por baixo do recorte da câmera e, no app do Android, some a barra do sistema.
 *  deitado = trava a tela na horizontal onde o aparelho deixa (no iPhone não deixa: quem gira é o CSS). */
function telaInteira(on,deitado){
  const m=document.querySelector('meta[name="viewport"]'),d=document,h=d.documentElement;
  if(m){if(m._c===undefined)m._c=m.content;m.content=m._c+(on?", viewport-fit=cover":"")}
  if(!APP.dentro&&!(on?deitado:d.fullscreenElement))return; // fora do app, só a TV no computador
  try{if(on&&h.requestFullscreen&&!d.fullscreenElement)h.requestFullscreen({navigationUI:"hide"}).then(()=>deitado&&screen.orientation.lock("landscape")).catch(()=>{});
    else if(!on&&d.fullscreenElement){try{screen.orientation.unlock()}catch(e){}d.exitFullscreen().catch(()=>{})}}catch(e){}}

// ---- UI compartilhada ----
function toast(m,ms){let t=document.getElementById("toast");if(!t){t=document.createElement("div");t.id="toast";t.className="toast";document.body.appendChild(t)}
  t.textContent=m;t.style.display="block";clearTimeout(t._t);t._t=setTimeout(()=>t.style.display="none",ms||2400)}
// "Imagem para o Discord" (compartilhar.js + .css): só carrega quando alguém pede, com o mesmo ?v= do common.js
let SHR_PRONTO=null;
function carregarCompartilhar(){if(window.Compartilhar)return Promise.resolve(window.Compartilhar);if(SHR_PRONTO)return SHR_PRONTO;
  const s0=[...document.scripts].find(s=>/common\.js(\?|$)/.test(s.src)),v=s0&&(/[?&]v=([^&]+)/.exec(s0.src)||[])[1]||"1";
  SHR_PRONTO=new Promise((ok,erro)=>{const l=document.createElement("link");l.rel="stylesheet";l.href="/compartilhar.css?v="+v;document.head.appendChild(l);
    const s=document.createElement("script");s.src="/compartilhar.js?v="+v;s.onload=()=>ok(window.Compartilhar);s.onerror=()=>{SHR_PRONTO=null;erro(new Error("falhou"))};document.head.appendChild(s)});
  return SHR_PRONTO}
// logo do Discord (para o botão de mandar a imagem para o Discord)
const ICO_DISCORD='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M20.32 4.37A19.79 19.79 0 0 0 15.43 2.86a.07.07 0 0 0-.08.04c-.21.38-.44.86-.61 1.25a18.27 18.27 0 0 0-5.49 0 12.64 12.64 0 0 0-.62-1.25.08.08 0 0 0-.08-.04 19.74 19.74 0 0 0-4.89 1.52.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.06 19.9 19.9 0 0 0 5.99 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.3 1.23-1.99a.08.08 0 0 0-.04-.11 13.1 13.1 0 0 1-1.87-.89.08.08 0 0 1-.01-.13l.37-.29a.07.07 0 0 1 .08-.01c3.93 1.79 8.18 1.79 12.06 0a.07.07 0 0 1 .08.01l.37.29a.08.08 0 0 1-.01.13 12.3 12.3 0 0 1-1.87.89.08.08 0 0 0-.04.11c.36.7.77 1.36 1.23 1.99a.08.08 0 0 0 .08.03 19.84 19.84 0 0 0 6-3.03.08.08 0 0 0 .03-.06c.5-5.18-.84-9.67-3.55-13.66a.06.06 0 0 0-.03-.03ZM8.02 15.33c-1.18 0-2.16-1.09-2.16-2.42s.96-2.42 2.16-2.42c1.21 0 2.18 1.1 2.16 2.42 0 1.33-.96 2.42-2.16 2.42Zm7.97 0c-1.18 0-2.16-1.09-2.16-2.42s.96-2.42 2.16-2.42c1.21 0 2.18 1.1 2.16 2.42 0 1.33-.95 2.42-2.16 2.42Z"/></svg>';
const ICO_DISCORD_BALAO=ICO_DISCORD;
// miniatura leve das imagens de memes/ (WebP de 480px gerado no build em memes/p/). Grades e listas pedem a miniatura;
// se ela não existir (site rodando sem o build), o <img> volta sozinho para a imagem original (ouvinte de erro abaixo).
const MINI_ORIG={};
function miniImg(u){const m=/^\/?memes\/([^/?#]+)\.(jpe?g|png|webp)$/i.exec(String(u||""));if(!m)return u;const p="/memes/p/"+m[1]+".webp";MINI_ORIG[p]=u;return p}
document.addEventListener("error",e=>{const t=e.target;if(!t||t.tagName!=="IMG")return;const o=MINI_ORIG[t.getAttribute("src")];if(!o)return;
  e.stopImmediatePropagation();t.src=o},true);
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
const fmt=n=>Number(n).toLocaleString("pt-BR");

const compactCoins=new Intl.NumberFormat("pt-BR",{notation:"compact",maximumSignificantDigits:3});

function renderWallet(){
  if(typeof renderRankHome==="function")try{renderRankHome()}catch(e){} // página inicial: o rodapé do ranking mostra o XP de quem entrou
  if(walletHold)return;
  const el=document.getElementById("wallet");if(!el)return;
  if(ECO.convidado){
    el.innerHTML=`<span class="wl-g"><button class="wl" onclick="avisoLogin('ver as suas moedas e a sua patente')" title="Entre para guardar moedas e XP" aria-label="Convidado: entre para ver moedas e patente">
    <span class="wl-c">${icon("coin")}<b>0</b></span>
    <span class="wl-r"><em style="color:#9aa3b2">Convidado</em><i><s style="width:0%;background:#9aa3b2"></s></i><small>Entre para guardar moedas e XP</small></span></button>${infoEcoBotao()}</span>`;
    ligarInfoEco(el);updateAccount();
    if(typeof onWalletRendered==="function")onWalletRendered();
    return;
  }
  const p=ECO.patente,nx=ECO.proxima_patente;
  const nome=p?p.nome:"…",cor=escapeHtml(p?p.cor:"#9aa3b2");
  const pct=!p?0:nx?Math.max(0,Math.min(100,Math.round((ECO.xp-p.xp_minimo)/(nx.xp_minimo-p.xp_minimo)*100))):100;
  const balance=fmt(ECO.moedas);
  const progress=`${fmt(ECO.xp)} XP${nx?` · ${fmt(nx.faltam)} p/ ${escapeHtml(nx.nome)}`:""}`;
  const description=`${balance} moedas · ${nome} · ${progress}`;
  el.innerHTML=`<span class="wl-g"><button class="wl" onclick="openTestPanel()" title="${description}" aria-label="Abrir seu progresso: ${description}">
    <span class="wl-c">${icon("coin")}<b>${ECO.moedas>=10000?compactCoins.format(ECO.moedas):balance}</b></span>
    <span class="wl-r"><em style="color:${cor}">${escapeHtml(nome)}</em><i><s style="width:${pct}%;background:${cor}"></s></i><small>${progress}</small></span></button>${infoEcoBotao()}</span>`;
  ligarInfoEco(el);updateAccount();
  if(typeof onWalletRendered==="function")onWalletRendered();
}

// ---- "Entendi, não mostrar novamente" dos botões "i" (Imersão, Expandir álbum, moedas e XP) ----
// Quem clica nunca mais vê aquele "i" nem a explicação dele neste navegador (lista em localStorage "ns_info_ok").
// O <html> ganha a classe info-off-<chave> e o CSS (theme.css) some com o "i" e a dica.
const INFO_OK_CHAVE="ns_info_ok";
function infoOcultas(){try{const l=JSON.parse(localStorage.getItem(INFO_OK_CHAVE)||"[]");return Array.isArray(l)?l.filter(k=>/^[a-z0-9-]{1,30}$/.test(k)):[]}catch(e){return[]}}
infoOcultas().forEach(k=>document.documentElement.classList.add("info-off-"+k));
const infoOkBotao=k=>`<button type="button" class="info-ok" data-info-ok="${k}">Entendi, não mostrar novamente</button>`;
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-info-ok]");if(!b)return;
  e.preventDefault();e.stopPropagation(); // não fecha o menu do celular nem conta como clique no botão de baixo
  const k=b.dataset.infoOk;if(!/^[a-z0-9-]{1,30}$/.test(k))return;const l=infoOcultas();
  if(!l.includes(k)){l.push(k);try{localStorage.setItem(INFO_OK_CHAVE,JSON.stringify(l))}catch(x){}}
  document.documentElement.classList.add("info-off-"+k);
  if(typeof toast==="function")toast("Pronto: essa explicação não aparece mais.",2600)},true);

// ---- "i" das moedas e do XP (no topo, junto da carteira): como ganhar cada um ----
// Mesmo jeito do "i" da Imersão e do Expandir álbum: passar o mouse ou focar mostra; tocar abre e fecha; Esc fecha.
// Valores das regras da economia (regras_economia); se o admin mudar lá, atualizar aqui.
const INFO_ECO=()=>`<b class="wl-tt">Como ganhar moedas e XP</b>
  <div class="wl-col"><b>${icon("coin")}Moedas</b><ul>
    <li>Entrar no site: <b>5</b> por dia (+15 a cada 7 dias seguidos e +50 a cada 30)</li>
    <li>Votar em um meme: <b>1</b> (até 5 por dia)</li>
    <li>Comentar num meme (20 letras ou mais): <b>2</b> (até 3 por dia; caem 12 h depois)</li>
    <li>Meme enviado e aprovado: <b>25</b>; tweet: <b>13</b></li>
    <li>Link antigo sugerido e aprovado: <b>5</b></li>
    <li>Completar uma coleção do álbum: <b>100</b></li>
    <li>Assistir até o fim um vídeo de 2021 (Kwai) na linha do tempo: <b>5</b> cada</li></ul></div>
  <div class="wl-col"><b>${icon("star")}XP</b><ul>
    <li>Visitar o site: <b>10</b> por dia</li>
    <li>Achar a jujuba escondida: <b>15</b> por dia</li>
    <li>Abrir um pacote: <b>5</b>; figurinha nova: <b>2 a 60</b> (pela raridade)</li>
    <li>Completar uma troca: <b>5</b></li>
    <li>Completar uma coleção: <b>100</b></li>
    <li>${nsEhAdmin()?"Você é admin: meme <b>25</b>, tweet <b>15</b>":"Meme enviado e aprovado: <b>50</b>; tweet: <b>25</b>"}; link antigo aprovado: <b>10</b></li>
    <li>Moderar um meme e acertar a decisão: <b>15</b> (da patente Moderador em diante)</li></ul></div>
  <small class="wl-rod">Moedas compram pacotes de figurinhas no álbum. XP sobe a sua patente.</small>${infoOkBotao("moedas")}`;
const infoEcoBotao=()=>`<button type="button" class="wl-i" aria-label="Como ganhar moedas e XP" aria-expanded="false" aria-controls="wlTip">i</button><div class="wl-tip" id="wlTip" role="tooltip">${INFO_ECO()}</div>`;
let _infoEcoDoc=false;
function ligarInfoEco(el){const g=el.querySelector(".wl-g"),b=g&&g.querySelector(".wl-i"),t=g&&g.querySelector(".wl-tip");if(!b||!t)return;
  // a dica fica presa à tela (o topo do site corta o que passa dele): posição calculada a partir do "i"
  const encaixar=()=>{const r=b.getBoundingClientRect(),w=Math.min(380,innerWidth-20),m=10;let x=r.left+r.width/2-w/2;x=Math.max(m,Math.min(innerWidth-m-w,x));
    t.style.cssText=`top:0;left:${Math.round(x)}px;width:${w}px;--ax:${Math.round(r.left+r.width/2-x-7)}px`;
    // embaixo do "i" se couber; senão em cima (celular: o "i" fica no fim do menu); senão rola dentro da dica
    const h=t.offsetHeight,baixo=r.bottom+12,cima=r.top-12-h;t.classList.remove("cima","rola");
    if(baixo+h<=innerHeight-m)t.style.top=Math.round(baixo)+"px";
    else if(cima>=m){t.style.top=Math.round(cima)+"px";t.classList.add("cima")}
    else{t.style.top=m+"px";t.style.maxHeight=(innerHeight-2*m)+"px";t.classList.add("rola")}};
  const por=on=>{b.setAttribute("aria-expanded",String(on));g.classList.toggle("on",on);g.classList.toggle("x",!on);if(on)encaixar()};
  const solta=()=>g.classList.remove("x");
  b.addEventListener("blur",solta);g.addEventListener("mouseleave",solta);
  b.onclick=e=>{e.stopPropagation();por(b.getAttribute("aria-expanded")!=="true")};
  b.addEventListener("mouseenter",encaixar);b.addEventListener("focus",encaixar);
  if(!_infoEcoDoc){_infoEcoDoc=true;
    document.addEventListener("click",e=>{const gg=document.querySelector(".wl-g.on");if(gg&&!e.target.closest(".wl-g")){gg.classList.remove("on");gg.classList.add("x");gg.querySelector(".wl-i").setAttribute("aria-expanded","false")}});
    document.addEventListener("keydown",e=>{const gg=document.querySelector(".wl-g.on");if(e.key==="Escape"&&gg){gg.classList.remove("on");gg.classList.add("x");const bb=gg.querySelector(".wl-i");bb.setAttribute("aria-expanded","false");bb.focus()}});
    addEventListener("resize",()=>{const gg=document.querySelector(".wl-g.on");if(gg)gg.querySelector(".wl-i").dispatchEvent(new Event("mouseenter"))});
    addEventListener("scroll",()=>{const gg=document.querySelector(".wl-g.on");if(gg)gg.querySelector(".wl-i").dispatchEvent(new Event("mouseenter"))},{passive:true})}
}

// ---- Perfil e criador de gato: edita o perfil do servidor (PATCH /api/eu) ----
const temConta=()=>!!(SESSAO&&SESSAO.usuario&&SESSAO.usuario.cadastro_completo!==false);
const meuApelido=()=>(SESSAO&&SESSAO.usuario&&SESSAO.usuario.apelido)||"";
// Quem vê o quê: o papel (usuario | moderador | admin) vem do servidor em GET /api/eu. Isto só ESCONDE; cada rota confere de novo.
// Ranking, Álbum, Moderação e Enviar meme só para quem tem sessão; Moderação só para moderador/admin. Sem sessão (ou convidado) nada disso aparece.
const nsLogado=()=>!!(SESSAO&&SESSAO.usuario);
// Moderação: papel da equipe OU patente (Moderador em diante, por XP): GET /api/eu → moderacao. Por patente: só memes e Memepédia.
const nsModPorPatente=()=>!!(SESSAO&&SESSAO.moderacao&&SESSAO.moderacao.tipo==="patente");
const nsEhAdmin=()=>!!SESSAO&&SESSAO.papel==="admin"; // o que o admin envia entra no site na hora (o servidor confere)
const nsEhModerador=()=>!!SESSAO&&(SESSAO.papel==="moderador"||SESSAO.papel==="admin"||nsModPorPatente());
const SO_LOGADO=["rank","album","trocas","mod","send"];
const subVisivel=x=>x.sp||(x.k==="mod"?nsEhModerador():SO_LOGADO.includes(x.k)?nsLogado():true);
// marca <html data-papel="logado moderador"> e esconde [data-gate="logado"|"moderador"] fora disso (enquanto a sessão não chega, tudo escondido)
function aplicarGates(){
  const t=[];if(nsLogado())t.push("logado");if(nsEhModerador())t.push("moderador");
  document.documentElement.dataset.papel=t.join(" ");
  if(!document.getElementById("ns-gates")){
    const s=document.createElement("style");s.id="ns-gates";
    s.textContent='html:not([data-papel~="logado"]) [data-gate="logado"],html:not([data-papel~="moderador"]) [data-gate="moderador"]{display:none!important}';
    document.head.appendChild(s);
  }
}
// pede conta (convidado ou sem sessão) ou avisa que a área é de moderadores; devolve true se barrou
function barrarSemPapel(acao,moderacao){
  // só pede login a quem já é convidado/deslogado de fato; com a economia ainda carregando ou fora do ar, deixa o aviso de indisponível das próprias funções falar
  if(!nsLogado()){if(ECO.convidado){avisoLogin(acao);return true}return false}
  if(moderacao&&!nsEhModerador()){toast(`A moderação abre na patente Moderador (${fmt(RANKS.find(k=>k.id==="moderador").xp)} XP).`,3600);return true}
  return false;
}
// avatar_gato válido: 6 chaves inteiras dentro da faixa (nunca decidir cadastro por avatar_gato.length)
const GATO_FAIXA={fur:15,pat:9,eye:8,acc:21,clo:43,bg:22};
const gatoValido=o=>!!o&&typeof o==="object"&&Object.keys(GATO_FAIXA).every(k=>Number.isInteger(o[k])&&o[k]>=0&&o[k]<GATO_FAIXA[k]);
const APELIDO_OK=/^[A-Za-z0-9_.-]{3,20}$/;
let sgSalvando=false;
function sgErros(campo,msg){
  const u=document.getElementById("sgErrU"),g=document.getElementById("sgErr"),i=document.getElementById("sgU");
  u.textContent=campo==="apelido"?msg:"";g.textContent=campo&&campo!=="apelido"?msg:(campo?"":msg||"");
  if(i){i.setAttribute("aria-invalid",campo==="apelido"?"true":"false")}
}
let sgFoco=null;
function openSignup(){
  const u=SESSAO&&SESSAO.usuario;
  if(!u){avisoLogin("editar o perfil");return}
  const jaAberto=document.getElementById("sgm").classList.contains("open");
  if(!jaAberto)sgFoco=document.activeElement;
  sgO=gatoValido(u.avatar_gato)?{fur:u.avatar_gato.fur,pat:u.avatar_gato.pat,eye:u.avatar_gato.eye,acc:u.avatar_gato.acc,clo:u.avatar_gato.clo,bg:u.avatar_gato.bg,exp:GATINHO.EXP[u.avatar_gato.exp]?u.avatar_gato.exp:0}:{fur:0,pat:1,eye:0,acc:0,clo:0,bg:0};
  document.getElementById("sgU").value=u.apelido||"";
  document.getElementById("sgH").innerHTML=u.cadastro_completo===false?"Crie o seu <em>gatinho.</em>":"Edite o seu <em>gatinho.</em>";
  document.getElementById("sgGoT").textContent=u.cadastro_completo===false?"Salvar e continuar":"Salvar";
  document.querySelector("#sgm .sg-steps").innerHTML=u.cadastro_completo===false?`<span class="on"><b aria-hidden="true">1</b>Gatinho</span><i aria-hidden="true"></i><span><b aria-hidden="true">2</b>Perfil</span><i aria-hidden="true"></i><span><b aria-hidden="true">3</b>Selos</span>`:`<span class="on">Seu perfil e seu gatinho</span>`;
  sgUni=false;sgErros("","");document.getElementById("sgm").classList.add("open");sgRender();
  // foco no primeiro campo; em tela de toque vai para o próprio diálogo (focar o campo abriria o teclado e cobriria a prévia)
  const alvo=matchMedia("(pointer:coarse)").matches?document.querySelector("#sgm .sg-box"):document.getElementById("sgU");
  if(alvo)alvo.focus({preventScroll:true});
}
function closeSignup(){
  const m=document.getElementById("sgm");if(!m||!m.classList.contains("open"))return;
  const bx=m.querySelector(".sg-box");if(bx&&bx.classList.contains("p2")){bx.classList.remove("p2");sgFr=null;if(sgRO)sgRO.disconnect();const q2=document.getElementById("sgP2");if(q2)q2.innerHTML="";m.setAttribute("aria-labelledby","sgH");const r=sgR2;sgR2=null;m.classList.remove("open");
    if(r&&r.pacote_boas_vindas){toast("Seu pacote de boas-vindas está esperando!",4200);atualizarCarteira().then(renderWallet,()=>{})}
    if(typeof onAccountChange==="function")onAccountChange();return}
  m.classList.remove("open");
  // devolve o foco a quem abriu; se o avatar foi redesenhado (salvou), vai para o novo botão da conta
  const f=sgFoco;sgFoco=null;
  const novo=document.querySelector("#acct .sg-acct");
  // quem abriu pode ter sumido (item do menu da conta fechado, avatar redesenhado): então o foco vai para o avatar
  const visivel=e=>!!e&&e!==document.body&&e.isConnected&&e.getClientRects().length>0&&typeof e.focus==="function";
  // no celular o avatar fica dentro do menu fechado: então o foco vai para o botão que abre o menu
  const toggle=document.querySelector(".menu-toggle");
  if(visivel(f))f.focus({preventScroll:true});else if(visivel(novo))novo.focus({preventScroll:true});else if(visivel(toggle))toggle.focus({preventScroll:true});
}
async function submitSignup(){
  if(sgSalvando)return;
  const u=SESSAO&&SESSAO.usuario;if(!u)return;
  const apelido=document.getElementById("sgU").value.trim();
  if(!APELIDO_OK.test(apelido))return sgErros("apelido","Apelido: 3 a 20 caracteres (letras, números, _ . -).");
  sgErros("","");
  const corpo={avatar_gato:{fur:sgO.fur,pat:sgO.pat,eye:sgO.eye,acc:sgO.acc,clo:sgO.clo,bg:sgO.bg,exp:sgO.exp|0}};
  if(apelido!==u.apelido)corpo.apelido=apelido;
  const botao=document.getElementById("sgGo");sgSalvando=true;botao.disabled=true;
  const primeiro=u.cadastro_completo===false; // cadastro novo: depois do gato vem a escolha do visual do perfil
  let r;
  try{r=await Api.perfil(corpo,{silencioso:true})}
  catch(e){
    sgSalvando=false;botao.disabled=false;
    if(e.status===401)return;
    if(e.status===409)return sgErros("apelido","Esse apelido já está em uso. Escolha outro.");
    if(e.status===422)return sgErros(e.campo||"",e.erro||"Valor inválido.");
    if(e.status===0)return sgErros("","Sem conexão. Tente de novo.");
    if(e.status===429&&e.campo==="apelido"){
      // o PATCH é tudo ou nada: nada foi salvo. Dá para salvar só o gato voltando o apelido para o atual.
      const s=Number(e.tente_em_segundos);
      if(!(s>0))return sgErros("apelido",`Você trocou o apelido há pouco e ainda não dá para trocar de novo. Para salvar só o gato, volte o apelido para “${u.apelido}”.`);
      const t=s>=3600?Math.ceil(s/3600)+" h":Math.max(1,Math.ceil(s/60))+" min";
      return sgErros("apelido",`Você trocou o apelido há pouco: dá para trocar de novo em ${t}. Para salvar só o gato, volte o apelido para “${u.apelido}”.`);
    }
    if(e.status===429)return sgErros("","Muitas alterações seguidas. Aguarde um pouco.");
    if(e.status===503)return sgErros("","Serviço indisponível. Tente de novo em instantes.");
    return sgErros("",e.erro||"Não foi possível salvar.");
  }
  sgSalvando=false;botao.disabled=false;
  SESSAO.usuario=r.usuario;
  if(primeiro){updateAccount();sgPasso2(r);return} // passo 2: o visual do perfil (o pacote de boas-vindas é avisado ao terminar)
  updateAccount();closeSignup(); // redesenha o avatar antes: closeSignup devolve o foco ao novo botão
  if(r.pacote_boas_vindas){
    toast("Seu pacote de boas-vindas está esperando!",4200);
    try{await atualizarCarteira()}catch(e){}
    renderWallet();
  }else toast("Perfil salvo!");
  if(typeof onAccountChange==="function")onAccountChange();
  if(r.pacote_boas_vindas&&typeof bumpFab==="function")bumpFab();
}

// ---- cadastro, passo 2: o visual do perfil, com prévia na rede escolhida (só redes como eram antigamente) ----
// cada visual: nome, época, dica e as cores/letras da prévia (barra, fundo, caixa, texto, fonte e o que a rede chama de recado/figurinhas/troca)
const PERFIL_VISUAIS=[
  ["homepage","Home page","anos 90","livro de visitas",{bar:"linear-gradient(90deg,#000080,#1084d0)",bg:"#008080",box:"#ffffe0",ink:"#000",fonte:'"Comic Sans MS",cursive',tit:"Bem-vindo à minha home page!!!",rec:"Livro de visitas",fig:"Minhas figurinhas",tr:"Troco figurinhas!!!"}],
  ["icq","ICQ","1998","uh-oh! mensagens",{bar:"linear-gradient(#0a54d6,#2a7af0)",bg:"#ece9d8",box:"#fff",ink:"#0a246a",fonte:"Tahoma,sans-serif",tit:"ICQ · Informações",rec:"Mensagens recebidas",fig:"Arquivos recebidos",tr:"Arquivos para troca"}],
  ["batepapo","Bate-papo","2000","a sala de chat",{bar:"linear-gradient(90deg,#1d3c78,#2c5aa8)",bg:"#fff8d6",box:"#fff",ink:"#1d3c78",fonte:"Verdana,sans-serif",tit:"Bate-papo · Sala dos colecionadores",rec:"Conversa na sala",fig:"Fotos na sala",tr:"Sala: troca de figurinhas"}],
  ["winamp","Winamp","2002","a playlist da coleção",{bar:"linear-gradient(#5b5b70,#33334a)",bg:"#22222e",box:"#000",ink:"#3cff3c",fonte:'"Courier New",monospace',tit:"WINAMP PLAYLIST",rec:"Pedidos de música",fig:"Playlist: figurinhas",tr:"Playlist: repetidas"}],
  ["kazaa","Kazaa","2003","pasta compartilhada",{bar:"linear-gradient(#0a54d6,#3a7ae8)",bg:"#eaf1fb",box:"#fff",ink:"#0a246a",fonte:"Tahoma,sans-serif",tit:"Kazaa Media Desktop",rec:"Mensagens",fig:"Minha biblioteca",tr:"Pasta compartilhada"}],
  ["orkut","Orkut","2004","scraps e comunidades",{bar:"linear-gradient(#bfd0ea,#e8eefa)",barInk:"#c4006a",bg:"#d4dded",box:"#fff",ink:"#2f4f8f",fonte:"Verdana,sans-serif",tit:"orkut",rec:"Scraps",fig:"Fotos",tr:"Comunidade: troco figurinhas"}],
  ["fotolog","Fotolog","2004","uma foto por dia",{bar:"#262626",bg:"#f2f2f2",box:"#fff",ink:"#3e6610",fonte:"Verdana,sans-serif",tit:"fotolog",rec:"livro de visitas",fig:"flogs favoritos",tr:"troco! (repetidas)"}],
  ["flogao","Flogão","2005","a foto do dia",{bar:"linear-gradient(90deg,#ff3c8e,#ffd400)",barInk:"#1a0010",bg:"#141414",box:"#1f1f1f",ink:"#ffd400",fonte:'"Trebuchet MS",Verdana,sans-serif',tit:"flogão",rec:"livro de visitas",fig:"fotos antigas",tr:"troco!!! (flog de troca)"}],
  ["msn","MSN","2005","mensagens offline",{bar:"linear-gradient(90deg,#1a6fc2,#4caf2a)",bg:"#dfeefb",box:"#fff",ink:"#1b3a63",fonte:'"Segoe UI",Tahoma,sans-serif',tit:"Messenger · ~*~ você ~*~",rec:"Mensagens offline",fig:"Figurinhas",tr:"Compartilhando para troca"}],
  ["myspace","MySpace","2007","top 8 e música",{bar:"linear-gradient(#003399,#002277)",bg:"#e5e5e5",box:"#fff",ink:"#003366",fonte:"Verdana,sans-serif",tit:"myspace · um lugar para colecionadores",rec:"Comentários dos amigos",fig:"Top 8 figurinhas",tr:"Bulletin: troco figurinhas"}],
  ["facebook","Facebook antigo","2008","o mural azul",{bar:"#3b5998",bg:"#e9ebee",box:"#fff",ink:"#3b5998",fonte:'"Lucida Grande",Tahoma,sans-serif',tit:"facebook",rec:"Mural",fig:"Fotos",tr:"Grupo: troca de figurinhas"}],
  ["twitter","Twitter antigo","2009","o do passarinho",{bar:"linear-gradient(#33ccff,#9ae4ff)",barInk:"#0a3a52",bg:"#c0deed",box:"#fff",ink:"#0a6e9c",fonte:'"Lucida Grande",Arial,sans-serif',tit:"twitter",rec:"Menções",fig:"Figurinhas",tr:"#TrocoFigurinha"}],
  ["blog","Blog","2010","posts e marcadores",{bar:"linear-gradient(#f57d00,#c55f00)",bg:"#f4ead9",box:"#fff",ink:"#7a3b00",fonte:"Georgia,serif",tit:"O blog do colecionador",rec:"Comentários",fig:"Minha coleção",tr:"Post fixo: troco!"}],
  ["tumblr","Tumblr","2011","reblogs e notas",{bar:"#2c4762",bg:"#2c4762",box:"#fff",ink:"#2c4762",fonte:"Georgia,serif",tit:"tumblr.",rec:"Perguntas",fig:"Photoset",tr:"#troco #figurinhas"}],
  ["ask","Ask.fm","2011","perguntas e respostas",{bar:"linear-gradient(90deg,#1679a0,#d0353e)",bg:"#f2f2f2",box:"#fff",ink:"#1673a0",fonte:'"Helvetica Neue",Arial,sans-serif',tit:"ask.fm",rec:"Perguntas",fig:"Figurinhas",tr:"Pergunta fixada: troca?"}],
  ["pinterest","Pinterest","2012","pins e pastas",{bar:"#fff",barInk:"#cb2027",bg:"#f2f0f0",box:"#fff",ink:"#211922",fonte:"Georgia,serif",tit:"Pinterest",rec:"Comentários",fig:"Pins",tr:"Pasta: Pra trocar"}],
  ["instagram","Instagram antigo","2012","fotos quadradas",{bar:"linear-gradient(#517fa4,#2e5e86)",bg:"#f5f5f5",box:"#fff",ink:"#2e5e86",fonte:'"Helvetica Neue",Arial,sans-serif',tit:"Instagram",rec:"Comentários",fig:"Fotos",tr:"Destaque: troco"}],
  ["vine","Vine","2013","6 segundos em loop",{bar:"#00805d",bg:"#e1f4ed",box:"#fff",ink:"#00704f",fonte:"Georgia,serif",tit:"vine",rec:"Comentários",fig:"Vines",tr:"Troco"}],
];
// miniatura de cada rede na lista: o nome escrito no jeito dela (letra comum, sem copiar logo), em cima do fundo dela.
// [fundo, cor do texto, fonte, texto (pode ter 2 cores: "a|b" pinta o b com a cor 2), cor 2, tamanho, extra (sombra/itálico)]
const SG_MINI={
  homepage:["linear-gradient(#008080,#006060)","#ffff00",'"Comic Sans MS","Comic Sans",cursive',"Home|page","#fff",12,"bold"],
  icq:["linear-gradient(#ffffff,#e4efe0)","#2f9a2a","Tahoma,Verdana,sans-serif","ICQ","",16,"bold;letter-spacing:1px"],
  batepapo:["linear-gradient(#2c5aa8,#1d3c78)","#ffcc00","Verdana,sans-serif","bate-papo","",10.5,"bold"],
  winamp:["linear-gradient(#3a3a4c,#1a1a24)","#00e600",'Tahoma,"Courier New",monospace',"WINAMP","",11,"bold;letter-spacing:1.5px;text-shadow:0 0 4px #00e60088"],
  kazaa:["linear-gradient(#3a7ae8,#0a46b8)","#fff","Tahoma,Verdana,sans-serif","Kazaa","",14,"bold;font-style:italic"],
  orkut:["linear-gradient(#ffffff,#e4ebf7)","#e3007a",'Verdana,"Trebuchet MS",sans-serif',"orkut","",15,"bold;font-style:italic;letter-spacing:-.5px"],
  fotolog:["#111","#fff",'"Helvetica Neue",Arial,sans-serif',"foto|log","#8cc63f",14,"bold;letter-spacing:-.5px"],
  flogao:["linear-gradient(#ff8a1a,#ff6a00)","#fff",'"Trebuchet MS",Verdana,sans-serif',"flog|ão","#ffe24a",15,"bold;letter-spacing:-.5px;text-shadow:1px 1px 0 #a83f00"],
  msn:["linear-gradient(#5aa0ee,#1a6fc2)","#fff",'"Segoe UI",Tahoma,sans-serif',"msn","",16,"bold;text-shadow:0 1px 0 #0004"],
  myspace:["linear-gradient(#2a4fae,#002277)","#fff",'"Helvetica Neue",Arial,sans-serif',"myspace","",13,"bold;letter-spacing:-.5px"],
  facebook:["#3b5998","#fff",'"Lucida Grande",Tahoma,Arial,sans-serif',"facebook","",12.5,"bold;letter-spacing:-.4px"],
  twitter:["linear-gradient(#9ae4e8,#c0deed)","#33ccff",'"Arial Rounded MT Bold","Baloo 2",Arial,sans-serif',"twitter","",16,"bold;letter-spacing:-1px;text-shadow:1px 0 #fff,-1px 0 #fff,0 1px #fff,0 -1px #fff,1px 1px #fff,-1px -1px #fff,2px 2px 0 #0a6e9c55"],
  blog:["linear-gradient(#f57d00,#c55f00)","#fff",'Georgia,"Times New Roman",serif',"blog","",15,"bold"],
  tumblr:["#2c4762","#fff",'Georgia,"Times New Roman",serif',"tumblr.","",14,"bold;letter-spacing:-.5px"],
  ask:["linear-gradient(90deg,#1679a0,#d0353e)","#fff",'"Helvetica Neue",Arial,sans-serif',"ask.fm","",14,"bold;letter-spacing:-.5px"],
  pinterest:["#fff","#cb2027",'Georgia,"Times New Roman",serif',"Pinterest","",12,"bold;font-style:italic"],
  instagram:["linear-gradient(#517fa4,#2e5e86)","#fff",'Georgia,"Times New Roman",serif',"Instagram","",12,"bold;font-style:italic"],
  vine:["#00805d","#fff",'Georgia,"Times New Roman",serif',"vine","",17,"bold;font-style:italic"]
};
function sgMini(id){const m=SG_MINI[id];if(!m)return`<span class="sg-lay-m" aria-hidden="true"><i></i></span>`;
  const [bg,cor,fonte,txt,cor2,tam,extra]=m,[t1,t2]=txt.split("|");
  return `<span class="sg-lay-m sg-mini" aria-hidden="true" style="--mb:${bg};--mc:${cor};--mf:${fonte.replace(/"/g,"'")};--ms:${tam}px"><em style="font-weight:${extra}">${escapeHtml(t1)}${t2?`<u style="color:${cor2}">${escapeHtml(t2)}</u>`:""}</em></span>`}
let sgLay="orkut",sgR2=null;
const sgVis=id=>PERFIL_VISUAIS.find(v=>v[0]===id)||PERFIL_VISUAIS[5];
// prévia real: o próprio perfil (perfil.html?previa=…) num iframe reduzido, como quem visita vai ver; trocar de rede só redesenha lá dentro
let sgFr=null,sgFrPronto=false,sgRO=null;
function sgPrevia(){
  const box=document.getElementById("sgP2Pv");if(!box)return;
  const u=SESSAO&&SESSAO.usuario||{},ap=encodeURIComponent(u.apelido||"");
  if(!sgFr||!sgFr.isConnected){
    sgFrPronto=false;
    box.innerHTML=`<div class="sg-fr" id="sgFr"><iframe title="Prévia do seu perfil" tabindex="-1" src="perfil.html?u=${ap}&previa=${encodeURIComponent(sgLay)}"></iframe><p class="sg-fr-st" role="status">Montando a prévia…</p></div><p class="sg-fr-leg" id="sgFrLeg"></p>`;
    sgFr=box.querySelector("iframe");
    const ajusta=()=>{const w=document.getElementById("sgFr");if(!w||!sgFr)return;const W=w.clientWidth,H=w.clientHeight,base=W<560?390:1180,k=W/base;
      sgFr.style.width=base+"px";sgFr.style.height=Math.ceil(H/k)+"px";sgFr.style.transform=`scale(${k})`};
    if(sgRO)sgRO.disconnect();sgRO=new ResizeObserver(ajusta);sgRO.observe(document.getElementById("sgFr"));ajusta();
  }else if(sgFrPronto){try{sgFr.contentWindow.postMessage({tipo:"previa",layout:sgLay},location.origin)}catch(e){}}
  else sgFr.src=`perfil.html?u=${ap}&previa=${encodeURIComponent(sgLay)}`;
  const v=sgVis(sgLay),l=document.getElementById("sgFrLeg");if(l)l.textContent=`Assim fica o seu perfil no visual ${v[1]} (${v[2]}). As figurinhas e as trocas aparecem quando você tiver.`;
}
addEventListener("message",e=>{if(e.origin!==location.origin||!e.data||e.data.tipo!=="previa-pronta"||!sgFr||e.source!==sgFr.contentWindow)return;
  sgFrPronto=true;const w=document.getElementById("sgFr");if(w)w.classList.add("ok");
  if(e.data.layout!==sgLay)try{sgFr.contentWindow.postMessage({tipo:"previa",layout:sgLay},location.origin)}catch(x){}});
function sgPasso2(r){
  carregarSelos().catch(()=>{});sgR2=r;const u=SESSAO.usuario;sgLay=PERFIL_VISUAIS.some(v=>v[0]===u.perfil_layout)?u.perfil_layout:"orkut";
  const box=document.querySelector("#sgm .sg-box");box.classList.add("p2");
  let p2=document.getElementById("sgP2");
  if(!p2){box.insertAdjacentHTML("beforeend",`<section class="sg-p2" id="sgP2" aria-labelledby="sgP2H"></section>`);p2=document.getElementById("sgP2")}
  document.getElementById("sgm").setAttribute("aria-labelledby","sgP2H");
  p2.innerHTML=`<div class="sg-p2-tx"><div class="sg-steps"><span><b aria-hidden="true">✓</b>Gatinho</span><i aria-hidden="true"></i><span class="on"><b aria-hidden="true">2</b>Perfil</span><i aria-hidden="true"></i><span><b aria-hidden="true">3</b>Selos</span></div>
     <h2 id="sgP2H">Escolha o visual do seu <em>perfil.</em></h2>
     <p class="s">Seu perfil fica igual a uma rede social de antigamente. Suas figurinhas e as trocas aparecem do jeito dela. Dá para mudar quando quiser.</p></div>
    <div class="sg-p2-pv" id="sgP2Pv"></div>
    <fieldset class="sg-p2-ops"><legend class="sr-only">Visual do perfil</legend><div class="sg-lays" id="sgLays">${PERFIL_VISUAIS.map(([id,nome,ano,dica,c])=>`<label class="sg-lay${id===sgLay?" on":""}" style="--lbar:${c.bar};--lbg:${c.bg}"><input type="radio" name="sglay" value="${id}"${id===sgLay?" checked":""}>${sgMini(id)}<b>${escapeHtml(nome)}</b><small>${escapeHtml(ano)} · ${escapeHtml(dica)}</small></label>`).join("")}</div></fieldset>
    <div class="sg-p2-bar"><div class="sg-err" id="sgErr2" role="alert"></div><button type="button" class="sg-pular" id="sgPular">Escolher depois</button><button type="button" class="sg-go" id="sgGo2">Salvar visual →</button></div>`;
  const pinta=()=>{sgPrevia();p2.querySelectorAll(".sg-lay").forEach(l=>l.classList.toggle("on",l.querySelector("input").checked));
    // no celular as redes ficam numa faixa que desliza para o lado: a escolhida fica sempre à vista
    const on=p2.querySelector(".sg-lay.on"),fx=document.getElementById("sgLays");
    if(on&&fx&&fx.scrollWidth>fx.clientWidth+1){const a=on.offsetLeft-fx.offsetLeft,dx=a-(fx.clientWidth-on.offsetWidth)/2;fx.scrollTo({left:Math.max(0,dx),behavior:"smooth"})}};
  p2.querySelectorAll("input[name=sglay]").forEach(i=>i.onchange=()=>{sgLay=i.value;pinta()});
  document.getElementById("sgPular").onclick=()=>sgFim(false);
  document.getElementById("sgGo2").onclick=()=>sgFim(true);
  pinta();const ch=p2.querySelector("input:checked");ch&&ch.focus({preventScroll:true});box.scrollTop=0;
}
async function sgFim(salvar){
  const b=document.getElementById("sgGo2"),r=sgR2||{};
  if(salvar){b.disabled=true;
    try{const x=await Api.perfil({perfil_layout:sgLay},{silencioso:true});if(x&&x.usuario)SESSAO.usuario=x.usuario}
    catch(e){b.disabled=false;if(e.status===401)return;document.getElementById("sgErr2").textContent=e.erro||"Não foi possível salvar o visual agora.";return}
    b.disabled=false}
  const box=document.querySelector("#sgm .sg-box");box.classList.remove("p2");document.getElementById("sgm").setAttribute("aria-labelledby","sgH");
  sgFr=null;if(sgRO)sgRO.disconnect();const p2=document.getElementById("sgP2");if(p2)p2.innerHTML="";
  // passo 3: os selos que a pessoa não quer ver; depois dele, os avisos do fim do cadastro
  const S=await carregarSelos().catch(()=>null);closeSignup();
  if(S&&SESSAO&&SESSAO.usuario&&SESSAO.usuario.selos_ocultos===null)await new Promise(fim=>S.abrir({modo:"cadastro",fim}));
  if(r.pacote_boas_vindas){toast(salvar?`Visual ${sgVis(sgLay)[1]} salvo! Seu pacote de boas-vindas está esperando.`:"Seu pacote de boas-vindas está esperando!",4200);try{await atualizarCarteira()}catch(e){}renderWallet()}
  else toast(salvar?`Perfil salvo com o visual ${sgVis(sgLay)[1]}!`:"Perfil salvo!");
  if(typeof onAccountChange==="function")onAccountChange();
  if(r.pacote_boas_vindas&&typeof bumpFab==="function")bumpFab();
}

// ---- Ranking (GET /api/ranking, público): abas por métrica, sem dados de exemplo ----
const RK_METRICAS=[["xp","XP","XP"],["cartas","Figurinhas","figurinhas"]];
let rkToken=0;
function rkAvatar(it){
  const ini=escapeHtml(String(it.apelido||"?").charAt(0).toUpperCase());
  return gatoValido(it.avatar_gato)?catSVG(it.avatar_gato):ini;
}
const emblema=(quem,cls)=>window.emblemaPatente?emblemaPatente(quem,cls):""; // patentes.js
// cargo dado (admin ou moderador escolhido): escudo ao lado do nome. O balão com o nome do cargo aparece com o mouse em cima ou, no celular, ao tocar
const seloCargo=it=>{const c=it.admin?"Admin":it.moderador?"Moderador":"";return c?`<span class="cargo${it.admin?" adm":""}" role="img" aria-label="${c}" data-cargo="${c}"></span>`:""};
(()=>{let d=null,t=0;const some=()=>{clearTimeout(t);if(d){d.remove();d=null}},mostra=e=>{some();d=document.createElement("div");d.className="cargo-dica";d.setAttribute("aria-hidden","true");d.textContent=e.dataset.cargo;(e.closest("dialog[open]")||document.body).append(d);
    const b=e.getBoundingClientRect(),w=d.offsetWidth,h=d.offsetHeight,x=Math.max(6,Math.min(innerWidth-w-6,b.left+b.width/2-w/2)),y=b.top-h-8<6?b.bottom+8:b.top-h-8;d.style.transform=`translate(${x}px,${y}px)`};
  const cargo=e=>e.target.closest&&e.target.closest(".cargo");
  document.addEventListener("pointerover",e=>{const c=cargo(e);if(e.pointerType==="touch")return;c?mostra(c):some()});
  // toque: mostra o balão em vez de abrir o perfil (a linha inteira é um link)
  document.addEventListener("click",e=>{const c=cargo(e);if(!c||e.pointerType!=="touch")return;e.preventDefault();e.stopPropagation();mostra(c);t=setTimeout(some,2200)},true);
  addEventListener("scroll",some,{capture:true,passive:true})})();
function rkLinha(it,unid){
  const eu=meuApelido()&&String(it.apelido).toLowerCase()===meuApelido().toLowerCase();
  const pat=RANKS.find(k=>k.name===it.patente),cor=escapeHtml(pat?pat.color:"#9aa3b2");
  return `<div class="rkx${eu?" me":""}"><b>${escapeHtml(it.posicao)}</b><span class="av">${rkAvatar(it)}</span><span class="nm"><span class="nm-l"><a class="n" href="perfil.html?u=${encodeURIComponent(it.apelido)}">${escapeHtml(it.apelido)}${eu?" (você)":""}</a>${seloCargo(it)}</span>${it.patente?`<span class="pt selo-pat" style="${corSelo(pat?pat.color:"")}">${emblema(it.patente)}${escapeHtml(it.patente)}</span>`:""}</span><em>${fmt(it.valor)} ${unid}</em></div>`;
}
async function carregarRanking(el,metrica){
  if(!el)return;
  const m=RK_METRICAS.find(x=>x[0]===metrica)||RK_METRICAS[0],tok=++rkToken;
  const abas=`<div class="rkx-tabs" role="tablist" aria-label="Ranking por">${RK_METRICAS.map(x=>`<button type="button" role="tab" aria-selected="${x[0]===m[0]}" class="${x[0]===m[0]?"on":""}" data-rk="${x[0]}">${x[1]}</button>`).join("")}</div>`;
  const pintar=corpo=>{el.innerHTML=abas+corpo;el.querySelectorAll("[data-rk]").forEach(b=>b.onclick=()=>carregarRanking(el,b.dataset.rk));const t=el.querySelector("[data-tentar]");if(t)t.onclick=()=>carregarRanking(el,m[0])};
  pintar(`<p class="rkx-st" role="status">Carregando o ranking…</p>`);
  let r;
  try{r=await Api.ranking(m[0],50,{silencioso:true})}
  catch(e){if(tok!==rkToken)return;pintar(`<p class="rkx-st" role="alert">Não consegui carregar o ranking agora.<br><button type="button" class="rkx-bt" data-tentar>Tentar de novo</button></p>`);return}
  if(tok!==rkToken)return;
  const itens=(r&&r.itens)||[];
  if(!itens.length)return pintar(`<p class="rkx-st">Ninguém no ranking ainda. Abra um pacote e seja o primeiro!</p>`);
  pintar(`<div class="rkx-lista">${itens.map(it=>rkLinha(it,m[2])).join("")}</div>`);
}

// categorias do meme: a principal (m.c) e as extras escolhidas no painel (m.cs)
const catsDo=m=>[m.c,...(Array.isArray(m.cs)?m.cs:[])];
// "Vídeos" e "Imagens" não são categorias de verdade: dizem só o formato do meme. Nos menus eles viram o filtro
// "só vídeos / só imagens" e somem da lista de categorias. ("Fotos" é o nome antigo de "Imagens".)
const FORMATOS_CAT=["Vídeos","Imagens","Fotos"];
const ehCategoria=c=>!FORMATOS_CAT.includes(c);
const ehImagem=m=>m.tipo==="foto";
const doFormato=(m,f)=>!f||f==="todos"||(f==="imagem")===ehImagem(m);
const temCat=(m,c)=>catsDo(m).includes(c);

// ---- Ala LGBTQIAPN+: o site inteiro (menos o álbum) mostra só os memes dessa categoria, com o visual da bandeira ----
// Entra pelo menu Categorias da página inicial; vale nesta aba (sessionStorage) e por link (?ala=lgbt); sai pelo botão da faixa.
// Memes com selo de cuidado nunca entram na ala.
const ALA_CAT="LGBTQIAPN+";
const ALA_BANDEIRA=`<svg class="flag" viewBox="0 0 36 24" aria-hidden="true" focusable="false"><rect width="36" height="4" fill="#e40303"/><rect y="4" width="36" height="4" fill="#ff8c00"/><rect y="8" width="36" height="4" fill="#ffed00"/><rect y="12" width="36" height="4" fill="#008026"/><rect y="16" width="36" height="4" fill="#24408e"/><rect y="20" width="36" height="4" fill="#732982"/><polygon points="0,-8 20,12 0,32" fill="#000"/><polygon points="0,-5 17,12 0,29" fill="#784f17"/><polygon points="0,-2 14,12 0,26" fill="#5bcefa"/><polygon points="0,1 11,12 0,23" fill="#f5a9b8"/><polygon points="0,4 8,12 0,20" fill="#fff"/></svg>`;
const ALA_FORA=/\/(album|trocas)\.html$/.test(location.pathname); // o álbum de figurinhas (e as trocas de cartas) fica de fora
const ALA=(()=>{if(ALA_FORA)return false;try{const q=new URLSearchParams(location.search).get("ala");
  if(q==="lgbt")sessionStorage.setItem("ns_ala","lgbt");else if(q==="0")sessionStorage.removeItem("ns_ala");
  return sessionStorage.getItem("ns_ala")==="lgbt"}catch(e){return new URLSearchParams(location.search).get("ala")==="lgbt"}})();
const naAla=m=>temCat(m,ALA_CAT)&&!m.cuidado;
/** Lista sem as versões (funk, remix…): elas ficam dentro do meme original, no player e na página dele. Continuam na conta do acervo e na busca.
    Versão cujo original não está à mostra (oculto, ou fora da ala) aparece normalmente, senão ninguém a encontraria. */
function semVersoes(L){if(typeof MEMES==="undefined"||!L.some(m=>m.vde))return L;const ids=new Set(MEMES.map(m=>m.id));return L.filter(m=>!m.vde||!ids.has(m.vde))}
// selo nas miniaturas: +18 tem o próprio selo; os outros temas usam o "Selo de cuidado"
const ehMais18=m=>!!(m&&m.cuidado&&m.cuidado.tipo==="adulto");
const seloIc=m=>ehMais18(m)?'<i class="cdo-18b" aria-hidden="true">+18</i>':icon("care","in");
const seloNome=m=>ehMais18(m)?"Proibido para menores de 18":"Selo de cuidado";
// deixa no MEMES só os memes da ala (chamado depois do data.js e de novo quando o acervo do banco chega)
// MEMES_TODOS guarda o acervo inteiro: as cartas (perfil) e os links para memes de fora da ala ainda precisam dele
let MEMES_TODOS=null;
function filtrarAla(){if(!ALA&&!SELOS_FORA.size||ALA_FORA||typeof MEMES==="undefined")return;MEMES_TODOS=MEMES.slice();for(let i=MEMES.length-1;i>=0;i--)if(ALA&&!naAla(MEMES[i])||seloFora(MEMES[i]))MEMES.splice(i,1)}

// ---- Selos escondidos: quem não quer ver memes com um selo (racismo, +18…) deixa de ver em todo o site, como na ala: eles saem do MEMES ----
// A conta manda (usuario.selos_ocultos: null = ainda não respondeu); o localStorage é o espelho, para já abrir a página certa. No álbum nada some.
let SELOS_FORA=new Set();try{const l=JSON.parse(localStorage.getItem("ns_selos_fora")||"[]");if(Array.isArray(l))SELOS_FORA=new Set(l)}catch(e){}
const seloFora=m=>!!(m&&m.cuidado&&SELOS_FORA.has(m.cuidado.tipo));
/** O meme que esta pessoa escondeu, para quem chegou pelo link dele. */
const memeEscondido=id=>SELOS_FORA.size&&MEMES_TODOS&&MEMES_TODOS.find(m=>m.id===id&&seloFora(m))||null;
function definirSelos(l){
  if(l.length===SELOS_FORA.size&&l.every(x=>SELOS_FORA.has(x)))return;
  if(MEMES_TODOS)MEMES.splice(0,MEMES.length,...MEMES_TODOS);MEMES_TODOS=null;SELOS_FORA=new Set(l);
  try{l.length?localStorage.setItem("ns_selos_fora",JSON.stringify(l)):localStorage.removeItem("ns_selos_fora")}catch(e){}
  filtrarAla();if(typeof avisarAcervo==="function")avisarAcervo();if(typeof Tweets!=="undefined"&&Tweets.chegou)document.dispatchEvent(new Event("ns:tweets"));document.dispatchEvent(new Event("ns:selos"))}
// tweets +18: saem da lista quando a pessoa esconde o +18 (a página do tweet continua abrindo, com o aviso)
let TWEETS_TODOS=null;
document.addEventListener("ns:tweets",()=>{const L=Tweets.itens;if(TWEETS_TODOS&&TWEETS_TODOS.de===L)L.splice(0,L.length,...TWEETS_TODOS.l);TWEETS_TODOS={de:L,l:L.slice()};if(SELOS_FORA.has("adulto"))for(let i=L.length-1;i>=0;i--)if(L[i].adulto)L.splice(i,1)});
const tweetPorId=id=>(TWEETS_TODOS?TWEETS_TODOS.l:Tweets.itens).find(t=>t.id===id);
// embaixo das listas: quantos ficaram de fora, para ninguém achar que o meme sumiu do site
function notaSelos(depois,passa){let e=document.getElementById("selosNota");const n=depois&&SELOS_FORA.size&&MEMES_TODOS?MEMES_TODOS.filter(m=>seloFora(m)&&(!ALA||naAla({...m,cuidado:null}))&&passa(m)).length:0;
  if(!n){e&&e.remove();return}if(!e){e=document.createElement("p");e.id="selosNota";e.className="selos-nota"}if(depois.nextElementSibling!==e)depois.after(e);
  e.innerHTML=`${icon("eyeoff")}<span>${n===1?"1 meme escondido pelas suas escolhas":fmtN(n)+" memes escondidos pelas suas escolhas"}</span><a href="/perfil.html#selos">Mudar</a>`}
const fmtN=n=>Number(n).toLocaleString("pt-BR");
/** Página de um meme escondido: avisa e deixa ver só desta vez. */
function telaEscondido(el,m,ver){carregarSelos().then(S=>{const s=S.LISTA.find(x=>x[0]===m.cuidado.tipo);
  el.innerHTML=`<div class="se-esc"><div><i aria-hidden="true">${icon("eyeoff")}</i><small>Escondido por você</small><h1>Este meme tem o selo ${s?s[1]:"de cuidado"}</h1><p>Você escolheu não ver memes com esse selo.</p></div><div><button type="button" class="btn" data-ver>${icon("eye")}Ver só desta vez</button><a class="btn ghost" href="/perfil.html#selos">Mudar minhas escolhas</a><a class="btn ghost" href="/">Voltar ao início</a></div></div>`;
  el.querySelector("[data-ver]").onclick=ver}).catch(ver)}
let SELOS_PRONTO=null;
function carregarSelos(){if(window.Selos)return Promise.resolve(window.Selos);if(SELOS_PRONTO)return SELOS_PRONTO;const v="20261231zzzzzzemh";
  return SELOS_PRONTO=new Promise((ok,erro)=>{const falhou=()=>{SELOS_PRONTO=null;erro(new Error("falhou"))},l=document.createElement("link");l.rel="stylesheet";l.href="/selos.css?v="+v;l.onerror=falhou;
    l.onload=()=>{const s=document.createElement("script");s.src="/selos.js?v="+v;s.onload=()=>ok(window.Selos);s.onerror=falhou;document.head.appendChild(s)};document.head.appendChild(l)})}
// a conta chegou: aplica a escolha dela; quem já tem conta e nunca respondeu vê a pergunta uma vez, sem atropelar o que está fazendo
function selosDaConta(){const u=SESSAO&&SESSAO.usuario;if(!u){definirSelos([]);return}
  if(!("selos_ocultos" in u))return;definirSelos(u.selos_ocultos||[]);
  if(u.selos_ocultos!==null||u.cadastro_completo===false||window!==top||/so-envio/.test(document.documentElement.className))return;
  let n=0;const t=setInterval(()=>{const a=document.activeElement;if(++n>300||!SESSAO||!SESSAO.usuario||SESSAO.usuario.selos_ocultos!==null)return clearInterval(t);
    if(document.hidden||/^(INPUT|TEXTAREA|SELECT)$/.test(a&&a.tagName||"")||document.querySelector(".vw,.jg-video,.jg-tela iframe,#pop,#abre,.env-pop")||[...document.querySelectorAll('[aria-modal="true"],dialog[open],.modal.open,.nsp-ov.open,#sgm.open')].some(e=>e.getClientRects().length))return;
    // uma janela sozinha por dia: se as Boas novas ou a retrospectiva já abriram hoje, a pergunta fica para outro dia; e, se ela abre, elas ficam
    if(NOVV.pop===hojeBR())return clearInterval(t);if(typeof RETRO!=="undefined"&&RETRO.janela)return;
    clearInterval(t);const cala=()=>{if(novEspera>0)clearInterval(novEspera);novEspera=1e9;NOVV.pop=hojeBR();novvSave()};
    carregarSelos().then(S=>{cala();S.abrir({modo:"novidade",fim:cala})}).catch(()=>{})},1000)}
// régua de anos: na ala, só os anos que têm meme
function anosDaAla(keys,yk){if(!ALA||typeof MEMES==="undefined")return keys;const tem=new Set(MEMES.map(m=>yk(m.y)));for(let i=keys.length-1;i>=0;i--)if(!tem.has(keys[i]))keys.splice(i,1);return keys}
function entrarNaAla(){try{sessionStorage.setItem("ns_ala","lgbt")}catch(e){}location.href="index.html?ala=lgbt"}
// sai e recarrega a mesma página (se a URL só mudar no #, o navegador não recarregaria: força o reload)
function sairDaAla(){try{sessionStorage.removeItem("ns_ala")}catch(e){}const u=new URL(location.href);u.searchParams.delete("ala");
  if(u.pathname+u.search===location.pathname+location.search)location.reload();else location.href=u.pathname+u.search+u.hash}
// link próprio da categoria (/lgbt): nos apps aparece a prévia da ala (o nginx manda os robôs para /api/og/ala/lgbt)
const ALA_LINK=()=>location.origin+"/lgbt";
async function copiarLinkDaAla(){const url=ALA_LINK();
  try{await navigator.clipboard.writeText(url);toast("Link da categoria LGBTQIAPN+ copiado: "+url,3200)}catch(e){prompt("Copie o link da categoria LGBTQIAPN+:",url)}}
// link para um meme que não é da ala (ex.: verbete compartilhado): sai da ala para mostrar o meme
const foraDaAla=id=>!!(ALA&&MEMES_TODOS&&!MEMES.some(m=>m.id===id)&&MEMES_TODOS.some(m=>m.id===id));
function montarAla(){
  if(!ALA||document.querySelector(".ala-faixa"))return;
  document.body.classList.add("ala");
  if(window.Conquistas)Conquistas.evento("ala"); // conquista: entrou na ala
  const f=document.createElement("div");f.className="ala-faixa";f.setAttribute("role","region");f.setAttribute("aria-label",ALA_CAT);
  f.innerHTML=`${ALA_BANDEIRA}<div class="tx"><b>${ALA_CAT}</b><small>A cultura LGBTQIAPN+ na internet brasileira</small></div><div class="ala-bts"><button class="ala-link" type="button" title="Copiar o link da categoria LGBTQIAPN+ (com prévia no WhatsApp e no Discord)">${icon("link")}Copiar link</button><button class="ala-volta" type="button">← Voltar para todos os memes</button></div>`;
  f.querySelector(".ala-volta").onclick=sairDaAla;
  f.querySelector(".ala-link").onclick=copiarLinkDaAla;
  const alvo=document.querySelector(".wk")||document.querySelector("main");if(alvo)alvo.parentNode.insertBefore(f,alvo);
  // raios da página inicial: saem do logo como sempre, sem vão, cada um de uma cor da Progress Pride (11 cores × 5)
  const r=document.getElementById("rays"),p=r&&r.querySelector("path");
  if(p){const C=["#e40303","#ff8c00","#ffed00","#008026","#24408e","#732982","#000000","#784f17","#5bcefa","#f5a9b8","#ffffff"],N=55,R=1310,g=document.createElementNS("http://www.w3.org/2000/svg","g");
    g.setAttribute("mask","url(#rmask)");g.setAttribute("class","ala-raios");
    for(let i=0;i<N;i++){const a0=i/N*2*Math.PI-Math.PI/2,a1=(i+1)/N*2*Math.PI-Math.PI/2+.002,e=document.createElementNS("http://www.w3.org/2000/svg","path");
      e.setAttribute("d",`M0 0L${(R*Math.cos(a0)).toFixed(1)} ${(R*Math.sin(a0)).toFixed(1)}L${(R*Math.cos(a1)).toFixed(1)} ${(R*Math.sin(a1)).toFixed(1)}Z`);
      e.setAttribute("class","ar"+(i%C.length));e.setAttribute("fill",C[i%C.length]);g.appendChild(e)}
    p.style.display="none";r.appendChild(g)}
}
if(ALA){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",montarAla);else montarAla()}
// ---- Sessão do servidor (login com Discord): GET /api/eu ----
let SESSAO=null;
async function carregarSessao(){
  try{SESSAO=await Api.eu()}catch(e){SESSAO=null;updateAccount();if(e&&e.status===401)selosDaConta();throw e}
  updateAccount();selosDaConta();prefsPlayerDaConta();avisoCargoAuto();meusEnviosPeloLink();
}
// sons e alertas da época e a linha do tempo imersiva da home: a conta manda; o localStorage é o espelho que os players leem (e a escolha de quem não entrou).
// Conta sem escolha + escolha feita neste navegador antes de entrar: leva a escolha para a conta.
// imersivo: ligado por padrão, menos para quem pede economia de dados, está em rede lenta (2g/3g) ou reduz movimento; a escolha explícita (1/0) sempre vale
function imersivaPadrao(){try{const c=navigator.connection||{};if(c.saveData||/(^|-)(2g|3g)$/.test(c.effectiveType||""))return false;if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return false}catch(e){}return true}
function imersivaLigada(){try{const v=localStorage.getItem("ns_imersiva");return v===null?imersivaPadrao():v!=="0"}catch(e){return true}}
const PREF_LOCAL={sons_epoca:"ns_snd",alertas_epoca:"ns_alertas",linha_imersiva:"ns_imersiva"};
function prefsPlayerDaConta(){
  const u=SESSAO&&SESSAO.usuario;if(!u)return;const subir={};
  for(const [campo,chave] of Object.entries(PREF_LOCAL)){
    if(!(campo in u))continue;
    try{const v=u[campo];if(typeof v==="boolean"){localStorage.setItem(chave,v?"1":"0")}else{const l=localStorage.getItem(chave);if(l==="1"||l==="0")subir[campo]=l==="1"}}catch(e){}
  }
  if(typeof SND!=="undefined"&&typeof u.sons_epoca==="boolean")SND.on=u.sons_epoca;
  if(Object.keys(subir).length)salvarPrefPlayer(subir);
  try{document.dispatchEvent(new CustomEvent("ns:prefs"))}catch(e){}
}
function salvarPrefPlayer(p){
  try{for(const [campo,v] of Object.entries(p))if(PREF_LOCAL[campo])localStorage.setItem(PREF_LOCAL[campo],v?"1":"0")}catch(e){}
  const u=SESSAO&&SESSAO.usuario;if(!u||typeof Api==="undefined"||!Api.perfil)return;
  Object.assign(u,p);Api.perfil(p,{silencioso:true}).catch(()=>{});
}
const editaDireto=()=>!!(SESSAO&&SESSAO.edita_direto);
// POST com a sessão (cookie + X-CSRF), para as rotas da equipe
async function postComSessao(url,corpo){
  const r=await fetch(url,{method:"POST",credentials:"same-origin",headers:{"content-type":"application/json","X-CSRF":(SESSAO&&SESSAO.csrf)||""},body:JSON.stringify(corpo)});
  const j=await r.json().catch(()=>null);if(!r.ok)throw Object.assign({},j||{},{status:r.status});return j}
async function sairDaConta(){
  try{await fetch("/api/auth/sair",{method:"POST",credentials:"same-origin",headers:{"X-CSRF":(SESSAO&&SESSAO.csrf)||""}})}catch(e){}
  SESSAO=null;location.reload();
}
const LOGIN_MSG={negado:"Login cancelado no Discord.",erro:"Não foi possível entrar com o Discord. Tente de novo.",banido:"Esta conta não pode entrar.",nao_membro:"Para entrar, você precisa ser membro do servidor do Discord da comunidade."};
function avisoDeLogin(){
  try{
    const u=new URL(location.href),m=u.searchParams.get("login");if(!m)return;
    u.searchParams.delete("login");history.replaceState(null,"",u.pathname+(u.search||"")+u.hash);
    setTimeout(()=>toast(LOGIN_MSG[m]||LOGIN_MSG.erro,5000),400);
  }catch(e){}
}
document.addEventListener("DOMContentLoaded",()=>{iniciarEconomia();avisoDeLogin()});
// avatar da conta: o gato (avatar_gato) é o padrão; sempre o gato. Fallback: inicial do apelido.
function avatarSessaoHTML(u){
  const ini=escapeHtml(String(u.apelido||"?").charAt(0).toUpperCase());
  return gatoValido(u.avatar_gato)?catSVG(u.avatar_gato):ini;
}
function contaSessaoHTML(){
  const u=SESSAO.usuario,p=SESSAO.patente&&SESSAO.patente.nome?SESSAO.patente.nome:"";
  return `<div class="account-actions"><span class="acct-wrap"><button type="button" class="sg-acct" onclick="abrirMenuConta(event)" aria-haspopup="menu" aria-expanded="false" aria-controls="acct-menu" title="Meu perfil: ${escapeHtml(u.apelido)}${p?" · "+escapeHtml(p):""}"><span class="sg-av">${avatarSessaoHTML(u)}</span><span>${escapeHtml(u.apelido)}${p?"<b>"+escapeHtml(p)+"</b>":""}</span></button><div class="acct-menu" id="acct-menu" role="menu" hidden>
    ${retroItem()}
    <a role="menuitem" href="perfil.html">${icon("user")}Ver o meu perfil</a>
    <a role="menuitem" href="perfil.html#editar">${icon("edit")}Editar perfil / Selos</a>
    <button type="button" role="menuitem" onclick="fecharMenuConta();openSignup()">${icon("cat")}Editar gatinho e apelido</button>
    <button type="button" role="menuitem" onclick="fecharMenuConta();openTestPanel()">${icon("star")}Seu progresso</button>
    <button type="button" role="menuitem" onclick="fecharMenuConta();abrirMeusEnvios()">${icon("send")}Meus envios</button>
    ${/* um botão só, conforme a função: admin (que também modera) vê a Área Admin; moderador vê a Moderação */""}
    ${SESSAO.papel==="admin"?`<a role="menuitem" href="/seppzone/">${icon("moderation")}Área Admin</a>`:nsEhModerador()?`<a role="menuitem" href="/seppzone/#moderacao">${icon("moderation")}Moderação</a>`:""}
    ${APP.casca?`<button type="button" role="menuitem" onclick="fecharMenuConta();abrirMenuApp()">${icon("ajustes")}Personalizar menu</button>`:""}
    <button type="button" role="menuitem" class="acct-sair" onclick="sairDaConta()">${icon("logout")}Sair</button>
  </div></span></div>`;
}
// menu da conta (clicar no próprio avatar): ver/editar o perfil e editar o gato
function abrirMenuConta(ev){
  ev&&ev.stopPropagation();
  const m=document.getElementById("acct-menu"),b=document.querySelector(".sg-acct");if(!m||!b)return;
  if(m.hidden&&menuGaveta()){location.href="perfil.html";return} // menu do app: as opções já estão à mostra, o gatinho leva ao perfil
  const abrir=m.hidden;m.hidden=!abrir;b.setAttribute("aria-expanded",String(abrir));
  if(abrir){const p=m.querySelector("[role=menuitem]");p&&p.focus()}
}
function fecharMenuConta(foco){const m=document.getElementById("acct-menu"),b=document.querySelector(".sg-acct");if(!m||m.hidden)return;m.hidden=true;b&&b.setAttribute("aria-expanded","false");if(foco&&b)b.focus()}
document.addEventListener("click",e=>{if(!e.target.closest||!e.target.closest(".acct-wrap"))fecharMenuConta()});
document.addEventListener("keydown",e=>{const m=document.getElementById("acct-menu");if(!m||m.hidden)return;
  if(e.key==="Escape"){fecharMenuConta(true);return}
  if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();const it=[...m.querySelectorAll("[role=menuitem]")],i=it.indexOf(document.activeElement);it[(i+(e.key==="ArrowDown"?1:it.length-1))%it.length].focus()}});
function updateAccount(){
  appBarra();const el=document.getElementById("acct");if(!el)return;
  if(SESSAO&&SESSAO.usuario){el.innerHTML=contaSessaoHTML();if(typeof Notif!=="undefined")Notif.pintar();return}
  if(typeof Notif!=="undefined")Notif.pintar();
  el.innerHTML=`<div class="account-actions">
    <button type="button" class="account-login" onclick="openLogin()">${icon("login")}Login</button>
  </div>`;
}
function openLogin(msg){const dlg=document.getElementById("login-dialog");if(!dlg)return;const m=document.getElementById("lgMsg");if(m){m.textContent=typeof msg==="string"?msg:"";m.hidden=!(typeof msg==="string"&&msg)}const l=document.getElementById("lgDiscord");if(l)l.href="/api/auth/discord?voltar="+encodeURIComponent(location.pathname+location.search);dlg.showModal()}
function closeLogin(){const dlg=document.getElementById("login-dialog");dlg&&dlg.open&&dlg.close()}
const needAccount=(acao)=>{
  if(temConta())return false;
  if(!SESSAO&&ECO.indisponivel){toast("Servidor indisponível. Use “Tentar de novo” e espere carregar.");return true}
  if(SESSAO&&SESSAO.usuario){toast("Crie o seu gatinho primeiro 🐱");openSignup()}
  else avisoLogin(acao||"continuar");
  return true;
};

// ---- Modo teste (para demonstrar a progressão) ----
// ---- Pop-up do site (ranking e "Seu perfil"): a mesma moldura em qualquer página ----
// fecha no X, no Esc e clicando fora; o foco fica preso dentro e volta para quem abriu
const NSP={volta:null};
function nspAbrir(id,cls,html){
  let m=document.getElementById(id);
  if(!m){m=document.createElement("div");m.id=id;m.className="nsp-ov";
    m.addEventListener("click",e=>{if(e.target===m)nspFechar(id)});
    m.addEventListener("keydown",e=>{
      if(e.key==="Escape"){e.stopPropagation();nspFechar(id);return}
      if(e.key!=="Tab")return;const f=[...m.querySelectorAll('a[href],button:not([disabled]),[tabindex="0"]')].filter(x=>x.offsetParent);if(!f.length)return;
      const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}});
    document.body.appendChild(m)}
  if(!m.classList.contains("open"))NSP.volta=document.activeElement;
  m.innerHTML=`<div class="nsp-box ${cls}" role="dialog" aria-modal="true" aria-labelledby="${id}-t">${html}</div>`;
  m.classList.add("open");document.documentElement.classList.add("nsp-trava");
  m.querySelectorAll("[data-nsp-x]").forEach(b=>b.addEventListener("click",()=>nspFechar(id)));
  const x=m.querySelector("[data-nsp-x]");if(x)x.focus({preventScroll:true});
  return m;
}
function nspFechar(id){const m=document.getElementById(id);if(!m||!m.classList.contains("open"))return;m.classList.remove("open");
  if(!document.querySelector(".nsp-ov.open"))document.documentElement.classList.remove("nsp-trava");
  const v=NSP.volta;NSP.volta=null;if(v&&v.isConnected&&v.focus)try{v.focus({preventScroll:true})}catch(e){}}
const nspCab=(id,ic,tit,sub)=>`<header class="nsp-hd"><span class="nsp-ic" aria-hidden="true">${icon(ic)}</span><div class="nsp-ht"><h2 id="${id}-t">${tit}</h2>${sub?`<p>${sub}</p>`:""}</div><button type="button" class="nsp-x sg-x" data-nsp-x aria-label="Fechar">×</button></header>`;

// Ranking da galera: abre de qualquer página (menu, rodapé, início e álbum)
function abrirRanking(metrica,o){
  if(barrarSemPapel("ver o ranking"))return;
  o=o||{};
  const m=nspAbrir("rkPop","nsp-rank",nspCab("rkPop","fieis",escapeHtml(o.titulo||"Ranking dos fiéis"),escapeHtml(o.sub||"Quem mais salvou a internet brasileira. Pacote aberto, carta nova e coleção completa contam."))+
    `<div class="nsp-bd"><div id="rkBox"></div></div>`);
  carregarRanking(m.querySelector("#rkBox"),metrica==="cartas"?"cartas":"xp");
}
// nas páginas que não têm o próprio openRank (o início e o álbum têm), o mesmo nome abre o pop-up
if(typeof window.openRank!=="function")window.openRank=m=>abrirRanking(m);

// "Seu progresso" (clique na patente/moedas do topo ou no menu do gatinho): gatinho, números, barra até a próxima patente e a trilha das patentes
function openTestPanel(){
  const u=SESSAO&&SESSAO.usuario,p=ECO.patente||{nome:"…",cor:"#9aa3b2",xp_minimo:0},nx=ECO.proxima_patente,xp=ECO.xp||0;
  const cor=escapeHtml(p.cor||"#9aa3b2");
  const pct=nx?Math.max(0,Math.min(100,Math.round((xp-(p.xp_minimo||0))/Math.max(1,nx.xp_minimo-(p.xp_minimo||0))*100))):100;
  const atual=RANKS.findIndex(k=>ECO.patente&&k.id===ECO.patente.id);
  const trilha=RANKS.map((k,i)=>{const st=atual<0?"":i<atual?"feita":i===atual?"on":"falta";
    return `<li class="tp-rk ${st}" style="--rk:${escapeHtml(k.color)}"><i aria-hidden="true">${emblema(k.id)}${st==="feita"?`<u>${icon("check")}</u>`:st==="falta"?`<u>${icon("lock")}</u>`:""}</i><div><b>${escapeHtml(k.name)}${st==="on"?` <em>você está aqui</em>`:""}</b><small>${k.xp?fmt(k.xp)+" XP":"Começo"} · ${escapeHtml(k.can)}</small></div></li>`}).join("");
  const card=(ic,rot,val,extra)=>`<div class="tp-card${extra?" "+extra:""}"><span aria-hidden="true">${icon(ic)}</span><b>${val}</b><small>${rot}</small></div>`;
  const m=nspAbrir("tp","tp-box",`<div class="tp-hero" style="--rk:${cor}"><button type="button" class="nsp-x sg-x" data-nsp-x aria-label="Fechar">×</button>
     <span class="tp-av" aria-hidden="true">${u?avatarSessaoHTML(u):icon("user")}</span>
     <div class="tp-id"><small>Seu progresso</small><h2 id="tp-t">${u?escapeHtml(u.apelido):"Você"}</h2><span class="tp-pat">${escapeHtml(p.nome)}</span></div><span class="tp-emb" aria-hidden="true">${emblema(p.id)}</span></div>
   <div class="tp-bd">
   <div class="tp-prog" style="--rk:${cor}"><div class="tp-pl"><b>${fmt(xp)} XP</b><span>${nx?`faltam ${fmt(nx.faltam)} XP para <b>${escapeHtml(nx.nome)}</b>`:"Patente máxima! Respeito."}</span></div>
     <span class="tp-bar" role="progressbar" aria-label="Progresso até a próxima patente" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></span></div>
   <div class="tp-cards">${card("coin","Moedas",fmt(ECO.moedas),"moeda")}${card("star","XP",fmt(xp))}<button type="button" class="tp-card tp-env" data-tp-env><span aria-hidden="true">${icon("send")}</span><b data-tp-envn>…</b><small>Envios</small><i aria-hidden="true">ver todos →</i></button></div>
   <h3 class="tp-h">Patentes</h3><ol class="tp-trilha">${trilha}</ol>
   <div class="tp-btns">${u?`<a class="tp-bt pri" href="perfil.html">${icon("user")}Ver o meu perfil</a>`:""}<button type="button" class="tp-bt" data-tp-rk>${icon("fieis")}Ver o ranking</button></div>
   <p class="tp-note">Moedas, XP e cartas ficam no servidor, ligados à sua conta do Discord. <button type="button" class="tp-reset" data-tp-reset>Limpar dados deste navegador</button></p></div>`);
  m.querySelector("[data-tp-env]").onclick=()=>{nspFechar("tp");abrirMeusEnvios()};
  // o número vem do servidor (todos os envios da conta)
  const en=m.querySelector("[data-tp-envn]");if(!u)en.textContent="0";else carregarMeusEnvios().then(d=>{en.textContent=fmt(Object.values(d.totais).reduce((a,n)=>a+n,0))}).catch(()=>{en.textContent="–"});
  m.querySelector("[data-tp-rk]").onclick=()=>{nspFechar("tp");abrirRanking()};
  const r=m.querySelector("[data-tp-reset]");r.onclick=()=>{if(r.dataset.ok!=="1"){r.dataset.ok="1";r.textContent="Clique de novo para confirmar";return}localStorage.removeItem(NS_KEY);location.reload()};
}


// ---- "Enviar meme" em qualquer página: a janela abre ali mesmo, sem levar para o início ----
// de: id da personalidade ou do programa que já vem escolhido (página dele na Memepédia)
// vde: id do meme original, quando o que vai ser enviado é uma versão dele
function abrirEnviarMeme(de,vde){const u=SESSAO&&SESSAO.usuario;if(!u||u.cadastro_completo===false){if(u)needAccount("enviar um meme");else openLogin("Entre para enviar um meme.");return}abrirEnvioAqui(typeof de==="string"?de:"",typeof vde==="string"?vde:"")}
// o formulário de envio abre por cima da tela em que a pessoa está. Fora do início ele vem do próprio index.html, só com a janela do envio.
function abrirEnvioAqui(de,vde){
  if(typeof openSubmit==="function"&&document.getElementById("modal")){document.getElementById("modal").classList.add("sobre");openSubmit(null,de,vde);return}
  if(document.querySelector(".env-pop"))return;
  const volta=document.activeElement,d=document.createElement("div");d.className="env-pop";d.setAttribute("role","dialog");d.setAttribute("aria-label","Enviar meme");
  d.innerHTML=`<p role="status">Abrindo o envio…</p><iframe src="/index.html?envio=1#${vde?"versao/"+encodeURIComponent(vde):"send"+(de?"/"+encodeURIComponent(de):"")}" title="Enviar meme" allow="clipboard-read; clipboard-write"></iframe><button type="button" class="env-popx" aria-label="Fechar o envio">${icon("xmark")}</button>`;
  const fr=d.querySelector("iframe"),sai=()=>{removeEventListener("message",ouve);d.remove();volta&&volta.focus&&volta.focus()};
  const ouve=ev=>{if(ev.source!==fr.contentWindow||ev.origin!==location.origin||!ev.data)return;if(ev.data.ns==="envio-pronto"){d.classList.add("ok");fr.focus()}else if(ev.data.ns==="envio-fim"){sai();if(ev.data.msg)toast(ev.data.msg,3600)}};
  // com o formulário aberto, quem decide é ele (pergunta antes se já tem coisa preenchida); antes de carregar, fecha direto
  const pede=()=>{if(d.classList.contains("ok")){fr.contentWindow.postMessage({ns:"envio-sair"},location.origin);fr.focus()}else sai()};
  addEventListener("message",ouve);d.querySelector(".env-popx").onclick=pede;d.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation();pede()}});
  document.body.appendChild(d);d.querySelector(".env-popx").focus()}
// os links "Enviar meme" (menu, Memepédia, Sobre) apontam para index.html#send[/id]: o clique comum abre a janela aqui.
// Com Ctrl, o botão do meio ou sem a janela de login (página sem cabeçalho), o link segue como antes
document.addEventListener("click",e=>{if(e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest&&e.target.closest('a[href*="index.html#send"]'),m=a&&/#send(?:\/([a-z0-9-]{1,80}))?$/.exec(a.getAttribute("href"));
  if(!m||!document.getElementById("login-dialog"))return;e.preventDefault();abrirEnviarMeme(m[1]||"")});

// ---- "Meus envios": os memes que a pessoa mandou e a situação de cada um (GET /api/envios/meus) ----
// Abre pelo "Seu progresso", pelo menu do gatinho e pelas notificações de envio (link /#envios/<id>, que já vai no envio certo).
const ENV_ST={aberto:["Na fila","clock","fila"],aprovado:["Aprovado","check","ok"],ajuste:["Precisa de ajuste","edit","ajuste"],rejeitado:["Recusado","xmark","nao"],duplicado:["Já existia","xmark","nao"]};
const ENV_FILTROS=[["todos","Todos",()=>true],["fila","Na fila",s=>s==="aberto"],["ok","Aprovados",s=>s==="aprovado"],["ajuste","Para ajustar",s=>s==="ajuste"],["nao","Recusados",s=>s==="rejeitado"||s==="duplicado"]];
async function carregarMeusEnvios(){
  const r=await fetch("/api/envios/meus",{credentials:"same-origin",cache:"no-store",headers:{accept:"application/json"}});if(!r.ok)throw new Error("HTTP "+r.status);
  const d=await r.json(),itens=Array.isArray(d&&d.itens)?d.itens:[];
  return{itens,totais:d&&d.totais||itens.reduce((t,x)=>(t[x.status]=(t[x.status]||0)+1,t),{})}}
const envData=iso=>iso?new Date(iso).toLocaleDateString("pt-BR"):"";
function envCapa(x){const yt=/(?:youtu\.be\/|[?&]v=|\/(?:shorts|embed|live)\/)([\w-]{11})/.exec(x.url||"");
  const src=x.imagem?"/"+x.imagem:yt?`https://i.ytimg.com/vi/${yt[1]}/mqdefault.jpg`:"";
  return `<span class="me-capa" aria-hidden="true">${icon(x.tipo==="video"?"video":"photo")}${src?`<img src="${escapeHtml(src)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()">`:""}</span>`}
function envItem(x){
  const [rot,ic,cls]=ENV_ST[x.status]||ENV_ST.aberto,mot=String(x.motivo||"").trim();
  const dup=x.status==="duplicado"&&x.duplicado_de||null,oque=x.tipo==="tweet"?"tweet":"meme";
  // repetido: o que já está no site aparece com a capa e o link; do envio de outra pessoa, só a situação
  const razao=dup?`<div class="me-mot"><b>Por que não entrou</b>${dup.tipo==="envio"?`<p>${dup.meu?`Você já tinha enviado este mesmo ${oque}`:`Outra pessoa já havia enviado este mesmo ${oque} primeiro`}${dup.na_fila?", e ele está na fila de aprovação.":"."}</p>`
      :`<p>Este ${oque} já está no site:</p><a class="me-dup" href="/${dup.tipo==="tweet"?"tweet":"meme"}/${encodeURIComponent(dup.id)}">${envCapa({imagem:dup.imagem,url:dup.youtube_id?"https://youtu.be/"+dup.youtube_id:"",tipo:"video"})}<span><b>${escapeHtml(dup.titulo)}</b><small>${dup.ano?escapeHtml(dup.ano)+" · ":""}Ver no site</small></span></a>`}${mot?`<p class="me-extra">Mensagem da moderação: ${escapeHtml(mot)}</p>`:""}</div>`
    :x.status==="aberto"?`<p class="me-inf">${x.editado_em?"A moderação ajustou o seu envio. ":""}Esperando os votos da moderação.</p>`
    :x.status==="aprovado"?`<p class="me-inf">${x.tweet_id?"Já está no nãotwitter. Valeu!":"Já está no acervo. Valeu!"}</p>`
    :`<div class="me-mot"><b>${x.status==="ajuste"?"O que ajustar":"Por que não entrou"}</b><p>${mot?escapeHtml(mot):x.status==="duplicado"?"A moderação marcou como repetido: esse meme já está no acervo ou já tinha sido enviado.":"A moderação não escreveu o motivo."}</p></div>`;
  const bt=x.status==="aprovado"&&x.tweet_id?`<a class="tp-bt" href="/tweet/${+x.tweet_id}">${icon("eye")}Ver o tweet</a>`
    :x.status==="aprovado"&&x.meme_id?`<a class="tp-bt" href="/meme/${encodeURIComponent(x.meme_id)}">${icon("eye")}Ver no acervo</a>`
    :x.status==="ajuste"?`<button type="button" class="tp-bt" data-me-novo>${icon("send")}Enviar de novo</button>`:"";
  return `<li class="me-it me-${cls}" id="me-${escapeHtml(x.id)}" tabindex="-1">${envCapa(x)}<div class="me-tx"><span class="me-st">${icon(ic)}${rot}</span><h3>${escapeHtml(x.titulo)}</h3>
    ${x.versoes?`<small>Com ${x.versoes===1?"mais 1 versão":`mais ${x.versoes} versões`}</small>`:""}${x.versao_titulo?`<small>Versão de <b>${escapeHtml(x.versao_titulo)}</b></small>`:""}<small>${[x.ano,x.tipo==="tweet"?"Tweet":x.categoria].filter(Boolean).map(escapeHtml).join(" · ")} · enviado em ${envData(x.criado_em)}${x.decidido_em?` · decidido em ${envData(x.decidido_em)}`:""}</small>${razao}${bt}</div></li>`}
async function abrirMeusEnvios(id){
  if(!SESSAO||!SESSAO.usuario)return avisoLogin("ver os seus envios");
  const m=nspAbrir("envPop","nsp-env",nspCab("envPop","send","Meus envios","Os memes que você mandou e o que a moderação decidiu.")+`<div class="nsp-bd"><p class="me-vazio" role="status">Carregando os seus envios…</p></div>`),bd=m.querySelector(".nsp-bd");
  let d;try{d=await carregarMeusEnvios()}catch(e){if(!bd.isConnected)return;bd.innerHTML=`<div class="me-vazio" role="alert"><p>Não deu para carregar os seus envios agora.</p><button type="button" class="tp-bt" data-me-de-novo>Tentar de novo</button></div>`;bd.querySelector("button").onclick=()=>abrirMeusEnvios(id);return}
  if(!bd.isConnected)return;
  const novo=()=>{nspFechar("envPop");abrirEnviarMeme()};
  if(!d.itens.length){bd.innerHTML=`<div class="me-vazio">${icon("send")}<p><b>Você ainda não mandou nenhum meme.</b></p><p>Quando mandar, dá para acompanhar tudo por aqui.</p><button type="button" class="tp-bt pri" data-me-novo>${icon("send")}Enviar meme</button></div>`;bd.querySelector("button").onclick=novo;return}
  const soma=f=>Object.entries(d.totais).reduce((a,[s,n])=>a+(f(s)?n:0),0);
  let filtro="todos";
  const pintar=()=>{const f=ENV_FILTROS.find(x=>x[0]===filtro)[2],l=d.itens.filter(x=>f(x.status));
    bd.innerHTML=`<div class="me-fs" role="group" aria-label="Mostrar">${ENV_FILTROS.map(([k,rot,fn])=>`<button type="button" class="me-f${k===filtro?" on":""}" aria-pressed="${k===filtro}" data-f="${k}">${rot} <b>${fmt(soma(fn))}</b></button>`).join("")}</div>
      ${l.length?`<ul class="me-l">${l.map(envItem).join("")}</ul>`:`<p class="me-vazio" role="status">Nenhum envio aqui.</p>`}`;
    bd.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{filtro=b.dataset.f;pintar();const n=bd.querySelector(`[data-f="${filtro}"]`);n&&n.focus({preventScroll:true})});
    bd.querySelectorAll("[data-me-novo]").forEach(b=>b.onclick=novo)};
  pintar();
  // veio da notificação: vai direto no envio e destaca
  const li=id&&document.getElementById("me-"+id);if(li){li.classList.add("me-alvo");li.scrollIntoView({block:"center"});li.focus({preventScroll:true})}}
// link /#envios ou /#envios/12 (notificação aberta em outra aba, ou página recém-carregada)
function meusEnviosPeloLink(){const h=/^#envios(?:\/(\d{1,18}))?$/.exec(location.hash);if(!h||!SESSAO||!SESSAO.usuario)return;
  history.replaceState(null,"",location.pathname+location.search);abrirMeusEnvios(h[1])}
window.addEventListener("hashchange",meusEnviosPeloLink);

// ícone de cada categoria (chips, busca, envio de meme, linha do tempo). Categoria nova: ponha o ícone aqui e em seppzone/admin.js
// etiquetas que o meme ganha nos jogos (campeão da Copa dos Memes e sobrevivente do Juízo Final): aparecem na página dele (/meme/...)
const HALO='<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><ellipse cx="12" cy="6" rx="8.5" ry="3"/><path d="M6 17l4 4 8-9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function etiquetasHTML(m){return((m&&m.etq)||[]).map(e=>{const [t,ano]=e.split(":");return `<span class="etq etq-${t}">${t==="copa"?icon("trofeu"):HALO}${t==="copa"?"Campeão da Copa dos Memes":"Sobreviveu ao Juízo Final"} ${ano}</span>`}).join("")}
const CAT_IC={"Vídeos":"video","TV":"tv","Música":"music","Cultura":"culture","Zoeira":"zoeira","Imagens":"photo","Fotos":"photo","Esportes":"sports","LGBTQIAPN+":"orgulho","Política":"politica","Games":"games","Tweets":"tweets"};
// ---- Ícones dos menus (SVG próprios, traço único) ----
const ICONS={
  chegou:'<path d="M7 19.5h10.2a4.3 4.3 0 0 0 .6-8.56 6 6 0 0 0-11.5-1.2A4.9 4.9 0 0 0 7 19.5z"/><path d="M12 10.8v5.4M9.3 13.5h5.4"/>', // nuvem com +: acabou de chegar ao céu
 orgulho:'<path d="M5 21.5v-18"/><path d="M5 4.6c2.6-1.4 4.8-1 7 0s4.4 1.4 7.5 0v10.2c-3.1 1.4-5.3 1-7.5 0s-4.4-1.4-7 0"/><path d="M5 8c2.6-1.4 4.8-1 7 0s4.4 1.4 7.5 0M5 11.4c2.6-1.4 4.8-1 7 0s4.4 1.4 7.5 0"/>',
 games:'<path d="M7.4 7h9.2a4.9 4.9 0 0 1 4.8 3.9l1 4.9a2.6 2.6 0 0 1-4.6 2.2L15.6 15.2H8.4l-2.2 2.8a2.6 2.6 0 0 1-4.6-2.2l1-4.9A4.9 4.9 0 0 1 7.4 7Z"/><path d="M8 9v4M6 11h4M15.3 11.9h.01M17.6 10.2h.01"/>',
 tweets:'<path d="M3.500 17.500c3 .5 5.300 0 7-1.400-3.700-1.200-6-4.600-6.300-9.100 3 2.700 6.100 3.900 9.900 4 .1-3.300 2.200-5.500 5-5.500 1.500 0 2.700.6 3.500 1.700l-1.300 2.300c.2 6-4.300 10.500-10.300 10.500-3 0-5.600-.9-7.500-2.500Z"/>',
 politica:'<path d="M10.2 19.5V3.5M13.8 19.5V3.5"/><path d="M1.9 19.5a3.1 3.1 0 0 1 6.2 0"/><path d="M15.9 15.6h6.2a3.1 3.1 0 0 1-6.2 0Z"/><path d="M1.5 19.5h21"/>',
 smile:'<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1.9 2.2 5.1 2.2 7 0M9 9.5h.01M15 9.5h.01"/>',
 clip:'<path d="M21 11.5l-8.6 8.6a5 5 0 0 1-7.1-7.1l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l7.9-7.9"/>',
 phone:'<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M11 18.5h2"/>',
 download:'<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M4.5 19.5h15"/>',
 vhs:'<rect x="2.5" y="6" width="19" height="12" rx="1.6"/><circle cx="8" cy="12" r="2.2"/><circle cx="16" cy="12" r="2.2"/><path d="M10.2 12h3.6M5 15.5h14"/>',
 expand:'<path d="M9 4H4v5M4 4l6 6M15 4h5v5M20 4l-6 6M9 20H4v-5M4 20l6-6M15 20h5v-5M20 20l-6-6"/>',
 back:'<path d="M10 6l-6 6 6 6M4 12h16"/>',
 book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/><path d="M9 7.5h7M9 11h5"/>',
 care:'<path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6L12 3Z"/><path d="M12 8.5v4.5M12 16h.01"/>',
 eyeoff:'<path d="M4 4l16 16M9.9 5.2A9.7 9.7 0 0 1 12 5c5 0 8.5 4 9.5 7a11.5 11.5 0 0 1-2.7 4M6.3 6.9A12 12 0 0 0 2.5 12c1 3 4.5 7 9.5 7a9.6 9.6 0 0 0 4.7-1.2M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
 eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
 extlink:'<path d="M14 4h6v6M20 4l-9 9"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>',
 edit:'<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>',
 fire:'<path d="M12 21c-4 0-6.5-2.7-6.5-6.2 0-3.6 3-5.8 3.6-9.3 2.4 1.4 3.6 3.6 3.6 5.6 1-.6 1.7-1.7 1.9-3 2 1.6 3.9 4.1 3.9 6.9 0 3.4-2.5 6-6.5 6Z"/>',
 cursor:'<path d="M5 3.5 19 11l-6.2 1.6L10.5 19 5 3.5Z"/>',
 login:'<path d="M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5M3 12h12m-5-5 5 5-5 5"/>',
 logout:'<path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5M9 12h12m-5-5 5 5-5 5"/>',
 home:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h5v-5.5h3v5.5h5V10"/>',
 timeline:'<path d="M3 12h18"/><circle cx="6" cy="12" r="1.9" fill="currentColor"/><circle cx="12" cy="12" r="1.9" fill="currentColor"/><circle cx="18" cy="12" r="1.9" fill="currentColor"/><path d="M6 8.5V5M12 15.5V19M18 8.5V5"/>',
 categories:'<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="3.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="3.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
 random:'<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.2" fill="currentColor"/>',
 trofeu:'<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H4.5a3 3 0 0 0 3.5 4M16 6h3.5a3 3 0 0 1-3.5 4"/><path d="M12 13v4M8.5 20h7M10 17h4v3h-4z"/>',
 fieis:'<circle cx="12" cy="8" r="3.2"/><path d="M6.500 19.500c.5-3.900 2.500-5.800 5.500-5.800s5 1.900 5.500 5.800"/><path d="M6.600 12.300a2.200 2.200 0 1 1 .3-4M17.400 12.300a2.200 2.200 0 1 0-.3-4"/><path d="M2.200 18.300c.2-1.900 1-3.100 2.400-3.600M21.800 18.300c-.2-1.900-1-3.100-2.400-3.600"/>',
 grafico:'<path d="M3.500 17.500l6-6 3.700 3.700L20.500 7"/><path d="M15.300 7h5.200v5.200"/>',
 medalha:'<circle cx="12" cy="15.300" r="5.200"/><path d="M9.300 10.800 6 3.500h4.200L12 7.800l1.800-4.300H18l-3.300 7.300"/><path d="M12 13v4.400"/>',
 moderation:'<path d="M12 3 4.5 6v5.5c0 4.4 3.1 8 7.5 9.5 4.4-1.5 7.5-5.1 7.5-9.5V6L12 3Z"/><path d="m8.8 12 2.3 2.3 4.2-4.6"/>',
 album:'<path d="M5.5 3.5 7.1 5l1.7-1.5L10.4 5 12 3.5 13.6 5l1.6-1.5L16.9 5l1.6-1.5v17L16.9 19l-1.7 1.5-1.6-1.5L12 20.5 10.4 19l-1.6 1.5L7.1 19l-1.6 1.5Z"/><path d="M12.00 8.30L13.00 10.62L15.52 10.86L13.62 12.53L14.17 14.99L12.00 13.70L9.83 14.99L10.38 12.53L8.48 10.86L11.00 10.62Z" fill="currentColor" stroke-width="1"/>', // pacotinho de figurinhas
 send:'<path d="M12 16V5M7.5 9.5 12 5l4.5 4.5"/><path d="M4.5 15v3.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V15"/>',
 collections:'<path d="M12 3.5 3.5 8 12 12.5 20.5 8 12 3.5Z"/><path d="m3.5 12 8.5 4.5 8.5-4.5"/><path d="m3.5 16 8.5 4.5 8.5-4.5"/>',
 pack:'<rect x="3.5" y="8.5" width="17" height="12" rx="1.5"/><path d="M3.5 12.5h17M12 8.5v12"/><path d="M12 8.5C10 4 6.5 4.5 7 7c.3 1.4 2.7 1.5 5 1.5ZM12 8.5c2-4.5 5.5-4 5-1.5-.3 1.4-2.7 1.5-5 1.5Z"/>',
 shop:'<path d="M5 8h14l-1.2 11.2a1.5 1.5 0 0 1-1.5 1.3H7.7a1.5 1.5 0 0 1-1.5-1.3L5 8Z"/><path d="M9 10.5V7a3 3 0 0 1 6 0v3.5"/>',
 convert:'<path d="M4.5 12a7.5 7.5 0 0 1 13-5.1L19.5 9"/><path d="M19.5 4.5V9H15"/><path d="M19.5 12a7.5 7.5 0 0 1-13 5.1L4.5 15"/><path d="M4.5 19.5V15H9"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M5.3 18.7l1.5-1.5M17.2 6.8l1.5-1.5"/>',
 moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/>',
 coin:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5.5"/><path d="M12 9.5v5"/>',
 cat:'<path d="M5 9.5 4.5 3.5l4.5 3.2a9 9 0 0 1 6 0l4.5-3.2-.5 6"/><path d="M5 9.5C4 15 7.5 20 12 20s8-5 7-10.5"/><path d="M9.5 13h.01M14.5 13h.01" stroke-width="2.6"/><path d="M11 16h2l-1 1Z"/>',
 flame:'<path d="M12 21c-4 0-6.5-2.7-6.5-6.2 0-3.4 2.6-5.3 3.6-8.3.4 1.6 1.4 2.8 2.6 3.3.2-2.6 1.4-5 3.6-6.8-.4 2.9.8 4.6 2 6.3 1 1.4 1.7 3 1.7 5.1C19 18.3 16 21 12 21Z"/><path d="M12 21c-1.7 0-2.8-1.2-2.8-2.8 0-1.8 1.4-2.8 2.1-4.2.6 1 2.9 2.3 2.9 4.4 0 1.5-.9 2.6-2.2 2.6Z"/>',
 new:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
 lock:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><path d="M12 14.5v2.5"/>',
 cloud:'<path d="M7 18.5h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.6 1.3A3.4 3.4 0 0 0 7 18.5Z"/><path d="M12 16v-5M9.8 13 12 10.8l2.2 2.2"/>',
 link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
 check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
 xmark:'<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
 alert:'<path d="M12 4 2.8 19.5h18.4L12 4Z"/><path d="M12 10v4.5M12 17.2h.01"/>',
 clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
 thumbUp:'<path d="M7 10.5v9.5H4.5a1 1 0 0 1-1-1v-7.5a1 1 0 0 1 1-1H7Z"/><path d="M7 10.5 11 3.5c1.4 0 2.3 1.1 2 2.5l-.7 3.5h5.4a2 2 0 0 1 2 2.4l-1.3 6.4a2 2 0 0 1-2 1.6H7"/>',
 thumbDown:'<path d="M17 13.5V4h2.5a1 1 0 0 1 1 1v7.5a1 1 0 0 1-1 1H17Z"/><path d="M17 13.5 13 20.5c-1.4 0-2.3-1.1-2-2.5l.7-3.5H6.3a2 2 0 0 1-2-2.4l1.3-6.4a2 2 0 0 1 2-1.6H17"/>',
 bell:'<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15L6 16.5Z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
 bellOff:'<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15L6 16.5Z"/><path d="M10 20.5a2 2 0 0 0 4 0"/><path d="m3.5 3.5 17 17"/>',
 heart:'<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z"/>',
 comment:'<path d="M20.5 11.5a8.5 8 0 0 1-12.4 7.1L3.5 20l1.4-4.1a8 8 0 1 1 15.6-4.4Z"/>',
 share:'<path d="M21 3.5 10 14.5M21 3.5l-6.5 17-4.5-6-6-4.5 17-6.5Z"/>',
 bookmark:'<path d="M6.5 3.5h11v17L12 16l-5.5 4.5v-17Z"/>',
 reblog:'<path d="M4 11V8.5a2 2 0 0 1 2-2h12l-3-3M20 13v2.5a2 2 0 0 1-2 2H6l3 3"/>',
 more:'<circle cx="5.5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18.5" cy="12" r="1.3" fill="currentColor"/>',
 ajustes:'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>',
 menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
 mic:'<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
 volume:'<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4v-5Z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
 mute:'<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4v-5Z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',
 star:'<path d="M12 3.5l2.6 5.3 5.9.9-4.2 4.1 1 5.8L12 16.9l-5.3 2.7 1-5.8-4.2-4.1 5.9-.9L12 3.5Z"/>',
 upload:'<path d="M12 16V5M7.5 9.5 12 5l4.5 4.5"/><path d="M4.5 15v3.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V15"/>',
 mail:'<rect x="3.5" y="5.5" width="17" height="13" rx="1.5"/><path d="m4 6.5 8 6.5 8-6.5"/>',
 user:'<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c1.2-4 4-6 7.5-6s6.3 2 7.5 6"/>',
 arrowUp:'<path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/>',
 arrowDown:'<path d="M12 5v14M5.5 12.5 12 19l6.5-6.5"/>',
 clipboard:'<rect x="5" y="4.5" width="14" height="17" rx="2"/><path d="M9 4.5V3h6v1.5M8.5 10.5l1.5 1.5 3-3M8.5 16l1.5 1.5 3-3M15 11h1.5M15 16.5h1.5"/>',
 search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
 all:'<path d="M12 3.5l2 5 5 .4-3.8 3.3 1.2 5-4.4-2.7-4.4 2.7 1.2-5L5 8.9l5-.4 2-5Z"/>',
 video:'<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M3.5 9h17M3.5 15h17M8 5.5v3.5M8 15v3.5M16 5.5v3.5M16 15v3.5"/>',
 tv:'<rect x="3.5" y="6.5" width="17" height="12" rx="2"/><path d="M8.5 3 12 6.5 15.5 3M8 21h8"/>',
 music:'<path d="M9 18V5.5l11-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
 culture:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5Z"/>',
 zoeira:'<circle cx="12" cy="12" r="8.5"/><path d="M8 14.5a4.5 4.5 0 0 0 8 0Z"/><path d="M8.5 9.5l1.5 1M15.5 9.5l-1.5 1"/>',
 photo:'<path d="M4 8.5h3l1.5-2.5h7L17 8.5h3v11H4z"/><circle cx="12" cy="13.5" r="3.5"/>',
 sports:'<circle cx="12" cy="12" r="8.5"/><path d="m12 7.5 3.5 2.6-1.3 4.1H9.8L8.5 10.1 12 7.5Z"/><path d="M12 3.5v4M15.5 10.1l4.5-1.4M14.2 14.2l2.6 3.8M9.8 14.2l-2.6 3.8M8.5 10.1 4 8.7"/>',
};
ICONS.ranking=ICONS.medalha; // nome antigo, que o Pacote Ouro ainda usa no banco. A taça (trofeu) é só da Copa dos Memes
const icon=(k,cls)=>`<svg class="ico ${cls||""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]||""}</svg>`;

// ---- Tema claro / escuro ----
function setTheme(t){document.documentElement.dataset.theme=t;try{localStorage.setItem("ns_theme",t)}catch(e){}const b=document.getElementById("themeB");if(b){b.setAttribute("aria-checked",t==="dark");b.title=t==="dark"?"Modo escuro ativo · clique para o modo claro":"Modo claro ativo · clique para o modo escuro"}}
function toggleTheme(){const escuro=document.documentElement.dataset.theme==="light";setTheme(escuro?"dark":"light");if(escuro&&window.Conquistas)Conquistas.evento("noturno")}

// ---- Link "Pular para o conteúdo" (1º item do tab): foca o <main> sem depender de #hash (a 404 usa <base href="/">) ----
function pularParaConteudo(){
  if(document.querySelector(".skip-link"))return;
  const a=document.createElement("a");a.className="skip-link";a.href="#conteudo";a.textContent="Pular para o conteúdo";
  const mn=document.querySelector("main");if(mn){if(!mn.id)mn.id="conteudo";a.href="#"+mn.id} // o link aponta para um alvo que existe
  a.addEventListener("click",e=>{
    const m=document.querySelector("main");if(!m)return;
    e.preventDefault();if(!m.hasAttribute("tabindex"))m.setAttribute("tabindex","-1");
    m.focus({preventScroll:true});m.scrollIntoView({block:"start"});
  });
  document.body.prepend(a);
}
// ---- Cabeçalho + sub-menu compartilhados ----
// page: "inicio" | "album"; sub: [{k,ic,label,fn,cta,dd,href}]
function renderHeader(page,opt={}){
  const hd=document.createElement("header");hd.className="hd";
  hd.innerHTML=`<a class="brand" href="index.html" aria-label="Não Salvo — início"><img src="logo-word.png" alt="Não Salvo" width="380" height="73"><small>Museu da internet brasileira</small></a>
   <div class="tools">${opt.search?`<label class="srch">${icon("search","s-ic")}<input id="q" type="search" placeholder="Buscar memes, anos, categorias…" aria-label="Buscar"></label>`:""}
   <div id="wallet"></div><div id="acct"></div><button class="tsw" id="themeB" role="switch" aria-label="Modo escuro" onclick="toggleTheme()">${icon("sun","t-l")}${icon("moon","t-d")}</button></div>`;
  document.body.prepend(hd);
  // o theme.css guardava o lugar do menu: sai na hora, sem transição (com "menos movimento" ela atrasava um quadro e os raios eram medidos no lugar errado)
  {const st=document.body.style;st.setProperty("transition","none","important");document.documentElement.classList.remove("sem-menu");document.body.offsetHeight;st.removeProperty("transition")}
  pularParaConteudo();
  const tools=hd.querySelector(".tools");
  tools.insertAdjacentHTML("beforebegin",`<button type="button" class="hd-icon menu-toggle" aria-label="Menu principal" aria-expanded="false" aria-controls="header-menu">${icon("menu")}</button>
    <div class="header-menu" id="header-menu">
      <nav class="sub" id="sub" aria-label="Menu principal"></nav><div class="account-tools"></div>
    </div>`);
  hd.querySelector(".account-tools").append(hd.querySelector("#wallet"),hd.querySelector("#acct"));
  renderSub(opt.sub);appBarra();
  const menu=hd.querySelector(".menu-toggle");
  const panel=hd.querySelector(".header-menu");
  const search=hd.querySelector(".srch");
  const field=search?.querySelector("input");
  if(search){
    search.hidden=true;
    search.insertAdjacentHTML("beforebegin",`<button type="button" class="hd-icon search-toggle" aria-label="Buscar no acervo" aria-expanded="false" aria-controls="q">${icon("search")}<span class="st-tx" aria-hidden="true">Buscar…</span></button>`);
    field.setAttribute("aria-label","Buscar no acervo");
  }
  const searchButton=hd.querySelector(".search-toggle");
  // PC: a busca fica logo depois do menu (antes das moedas e do gatinho); celular e tablet: ícone na barra de cima, como antes
  if(search){const pcBusca=matchMedia("(min-width:1200px)");
    const caixa=document.createElement("div");caixa.className="busca-pc";
    const posBusca=()=>{const conta=hd.querySelector(".account-tools");if(pcBusca.matches){if(searchButton.parentElement!==caixa){caixa.append(searchButton,search);panel.insertBefore(caixa,conta)}}
      else if(searchButton.parentElement!==tools){tools.prepend(search);tools.prepend(searchButton);caixa.remove()}};
    posBusca();pcBusca.addEventListener("change",posBusca)}
  function closeMenu(){
    menu.setAttribute("aria-expanded","false");
    hd.querySelector("#pop")?.remove();
    hd.querySelector(".dd")?.setAttribute("aria-expanded","false");
  }
  function closeSearch(){
    if(!field)return;
    search.hidden=true;
    searchButton.setAttribute("aria-expanded","false");
  }
  menu.onclick=()=>{
    const opening=menu.getAttribute("aria-expanded")==="false";
    closeMenu();
    closeSearch();
    menu.setAttribute("aria-expanded",String(opening));
  };
  if(searchButton)searchButton.onclick=()=>{
    closeMenu();
    if(!search.hidden)return closeSearch();
    search.hidden=false;
    searchButton.setAttribute("aria-expanded","true");
    field.focus();
  };
  function dismissOutside(event){
    if(!panel.contains(event.target) && !menu.contains(event.target))closeMenu();
    if(!search?.contains(event.target) && !searchButton?.contains(event.target))closeSearch();
  }
  document.addEventListener("pointerdown",dismissOutside);
  document.addEventListener("focusin",dismissOutside);
  panel.addEventListener("click",event=>{
    if(event.target.closest("button,a") && !event.target.closest(".dd,.mn-mais,.pop-mais,.sg-acct,.wl-i,.wl-tip")){ // o avatar abre o menu da conta e o "i" das moedas abre a explicação: o painel fica aberto
      if(menu.getAttribute("aria-expanded")==="true")menu.focus();
      closeMenu();
    }
  },true);
  hd.addEventListener("keydown",event=>{
    if(event.key!=="Escape")return;
    if(field && !search.hidden){closeSearch();searchButton.focus()}
    else if(hd.querySelector("#pop")){
      const categories=hd.querySelector(".dd");
      hd.querySelector("#pop").remove();
      categories.setAttribute("aria-expanded","false");
      categories.focus();
    }
    else if(menu.getAttribute("aria-expanded")==="true"){closeMenu();menu.focus()}
  });
  matchMedia("(max-width: 1199px)").addEventListener("change",()=>{closeMenu();closeSearch();if(APP.casca)renderSub()});
  setTheme(document.documentElement.dataset.theme||"light");
  new ResizeObserver(()=>document.documentElement.style.setProperty("--hdh",hd.offsetHeight+"px")).observe(hd);
}
let SUB=[],subOn=null;
// menu completo do site (o mesmo do início) para as outras páginas; só o álbum tem menu próprio.
// Fora do início, Aleatório e Moderação abrem no início (index.html#...), que trata o endereço. Categorias e Ranking abrem na própria página.
const slugCat=c=>String(c).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
// pombinha do nãotwitter (tweets-dados.js e o menu Categorias)
const POMBA_TW='<svg class="tw-pb" viewBox="0 0 48 40" aria-hidden="true"><ellipse cx="33.5" cy="4.6" rx="7" ry="2.5" fill="none" stroke="#a86400" stroke-width="2.8"/><ellipse cx="33.5" cy="4.6" rx="7" ry="2.5" fill="none" stroke="#ffc62e" stroke-width="1.6"/><path d="M4 33c5 1 9-.2 12-2.6C9.500 28 6 21 5.500 12.500 11 17.500 17 19.500 24.500 19.700 24 13.500 28.500 9 34 9c3.300 0 5.600 1.400 7 3.600l5 1.200-4.200 2.700C41.500 28 32.500 36.500 20.500 36.500 14 36.500 8.500 35.500 4 33Z" fill="#fff" stroke="#0b6a99" stroke-width="2.2" stroke-linejoin="round"/><circle cx="35.5" cy="14" r="1.5" fill="#0b3f5e"/></svg>';
/** Itens do menu Categorias, os mesmos em todo o site. Depois dos três fixos, em ordem alfabética (categoria nova já entra no lugar dela). d = { videos, imagens, ala, tweets, itens: [{ nome, total }] }; ir(categoria, formato) abre a lista.
    "LGBTQIAPN+" vem logo depois de "Todos memes", com a bandeira, e leva para a ala (o site temático). "Todos memes" (por dentro, a categoria
    "Todas") guarda duas subopções de formato: só vídeos e só imagens (Vídeos e Imagens não são categorias de assunto). */
function itensCategorias(d,ir){const num=n=>n==null?"":n+"";
  const itens=[{ic:"all",label:"Todos memes",fn:()=>ir("Todas"),subRot:"Só vídeos ou só imagens",sub:[{ic:"video",label:"Vídeos",note:num(d.videos),fn:()=>ir("Todas","video")},{ic:"photo",label:"Imagens",note:num(d.imagens),fn:()=>ir("Todas","imagem")}]}];
  if(!ALA&&d.ala!==0)itens.push({cls:"pop-ala",pre:ALA_BANDEIRA,label:ALA_CAT,note:num(d.ala),fn:entrarNaAla});
  if(!ALA&&d.tweets!==0)itens.push({cls:"pop-tw",pre:POMBA_TW,label:"Tweets",note:num(d.tweets),fn:()=>{location.href="/tweets"}});
  return itens.concat(d.itens.filter(x=>x.nome!==ALA_CAT&&x.nome!=="Tweets"&&ehCategoria(x.nome)).sort((a,b)=>a.nome.localeCompare(b.nome,"pt-BR",{sensitivity:"base"})).map(x=>({ic:CAT_IC[x.nome]||"video",label:escapeHtml(x.nome),note:num(x.total),fn:()=>ir(x.nome)})))}
// fora do início: abre na hora com as categorias de sempre, e os números entram quando o servidor responde
let CATS_MENU=null,CATS_PED=null;
function abrirCategorias(b){
  const ir=(c,f)=>{const q=new URLSearchParams();if(c==="Todas")q.set("ver","todos");else q.set("categoria",slugCat(c));if(f)q.set("formato",f);location.href="/?"+q};
  const itens=()=>itensCategorias(CATS_MENU||{itens:Object.keys(CAT_IC).map(nome=>({nome}))},ir);
  openPop(b,itens());if(CATS_MENU||!document.getElementById("pop"))return;
  CATS_PED=CATS_PED||fetch("/api/categorias/menu"+(ALA?"?ala=1":""),{headers:{accept:"application/json"}}).then(r=>r.ok?r.json():Promise.reject(r.status)).then(d=>{if(d&&Array.isArray(d.itens)&&d.itens.length)CATS_MENU=d}).catch(()=>{}).finally(()=>{CATS_PED=null});
  CATS_PED.then(()=>{const p=document.getElementById("pop");if(CATS_MENU&&p&&p.classList.contains("open"))encherPop(p,itens())})}
function menuSite(extra){return[
  {k:"inicio",ic:"home",label:"Início",href:"index.html"},
  {k:"tl",ic:"timeline",label:"Linha do tempo",href:"linha-do-tempo.html"},
  {k:"cat",ic:"categories",label:"Categorias",dd:1,fn:(e,b)=>abrirCategorias(b)},
  {k:"rand",ic:"random",label:"Aleatório",href:"index.html#rand"},
  {k:"rank",ic:"fieis",label:"Ranking",fn:()=>abrirRanking()},
  {k:"wiki",ic:"book",label:"Memepédia",href:"memepedia.html"},
  {k:"album",ic:"album",label:"Álbum de figurinhas",href:"album.html"},
  ...(extra||[]),
  {sp:1},
  {k:"send",ic:"send",label:"Enviar meme",cta:1,href:"index.html#send"}
]}
function renderSub(items){if(items)SUB=items;
  // no celular, quem ainda não instalou tem o "Instalar o app" no menu
  SUB=SUB.filter(x=>x.k!=="app");if(APP.pode()){const i=SUB.findIndex(x=>x.sp);SUB.splice(i<0?SUB.length:i,0,{k:"app",ic:"phone",label:"Instalar o app",fn:()=>abrirConviteApp()})}
  aplicarGates();const n=document.getElementById("sub");if(!n)return;
  // índice original (data-i) preservado; separador só entre dois itens visíveis
  const meu=nsLogado()&&menuGaveta()&&menuApp(),L=meu?menuDaPessoa(meu):SUB;document.documentElement.classList.toggle("menu-meu",!!meu);
  const vis=L.map(x=>subVisivel(x));
  const mostrar=L.map((x,i)=>x.sp?(L.slice(0,i).some((y,j)=>!y.sp&&vis[j])&&L.slice(i+1).some((y,j)=>!y.sp&&vis[i+1+j])):vis[i]);
  const aberto=n.querySelector("#pop.open"); // a sessão chegou com o menu Categorias aberto: ele continua aberto
  n.innerHTML=L.map((x,i)=>!mostrar[i]?"":x.sp?`<span class="sp"></span>`:x.href?`<a href="${x.href}" class="${x.k===subOn?"on":""} ${x.cta?"cta":""} ${x.cls||""} ${x.f?"mf":""}"${x.k===subOn?' aria-current="page"':""}>${icon(x.ic)}${x.label}</a>`:`<button data-i="${i}" class="${x.k===subOn?"on":""} ${x.cta?"cta":""} ${x.dd?"dd":""} ${x.cls||""} ${x.f?"mf":""}"${x.k==="mais"?` aria-expanded="${n.classList.contains("ma")}"`:""}>${icon(x.ic)}${x.label}</button>`).join("");
  const dd=n.querySelector(".dd");if(dd){dd.setAttribute("aria-expanded",String(!!aberto));if(aberto)dd.after(aberto)}
  n.querySelectorAll("button[data-i]").forEach(b=>b.onclick=e=>{const x=L[+b.dataset.i];x.fn&&x.fn(e,b)});
}
/** O menu do lado na ordem da pessoa: o que é só desta página (Coleções e Loja, no álbum) vem antes; o que ela guardou fica no "Mais". */
function menuDaPessoa(m){const P=MENU_PAD.menu,inicio=document.body.classList.contains("home")&&!location.search;
  const um=k=>{const x=itemMenu(k);return k==="mod"&&!nsEhModerador()||k==="inicio"&&inicio?null:x},L=m.menu.filter(k=>!m.fora.includes(k)).map(um).filter(Boolean),F=m.menu.filter(k=>m.fora.includes(k)).map(um).filter(Boolean).map(x=>({...x,f:1}));
  const daqui=SUB.filter(x=>!x.sp&&!P.includes(x.k)&&x.k!=="site"&&x.k!=="app");
  return[...daqui,...(daqui.length?[{sp:1}]:[]),...(RETRO.r?[{k:"retro",ic:"star",label:"Minha retrospectiva",fn:()=>abrirRetro()}]:[]),...L,
    ...(F.length?[{k:"mais",ic:"more",label:"Mais",cls:"mn-mais",fn:(e,b)=>{const on=document.getElementById("sub").classList.toggle("ma");b.setAttribute("aria-expanded",on)}},...F]:[]),
    {sp:1},{k:"ajustes",ic:"ajustes",label:"Personalizar menu",fn:()=>abrirMenuApp()},{k:"sair",ic:"logout",label:"Sair",fn:()=>sairDaConta()}]}
function setSubOn(k){subOn=k;renderSub()}
function openPop(anchor,items){
  const previous=document.getElementById("pop");
  anchor.setAttribute("aria-expanded",String(!previous));
  if(previous){previous.remove();return}
  const p=document.createElement("div");p.id="pop";p.className="pop open";
  anchor.after(p);encherPop(p,items);
  p.style.left=anchor.offsetLeft+"px";
}
// item com "sub" (Todos memes: Vídeos e Imagens): no computador as opções abrem para fora ao passar o mouse; no menu do celular, embaixo,
// pela setinha. A setinha é um botão à parte: serve ao toque e ao teclado, e o nome continua abrindo a lista toda.
function encherPop(p,items){
  const semNum=b=>b.textContent.replace(/\d+$/,"")+(b.getAttribute("aria-label")||""),foco=p.contains(document.activeElement)?semNum(document.activeElement):"",estava=!!p.querySelector(".pop-fora:not([hidden])");
  const painel=matchMedia("(max-width:1199px)").matches,L=[],bt=x=>{L.push(x);return `<button data-i="${L.length-1}"${x.cls?` class="${x.cls}"`:""}>${x.pre||(x.ic?icon(x.ic):"")}${x.label}${x.note?`<small>${x.note}</small>`:""}</button>`};
  const fora=x=>`<div class="pop-fora" id="popFora" role="group" aria-label="${x.label}" hidden>${x.sub.map(bt).join("")}</div>`,com=items.find(x=>x.sub);
  p.innerHTML=`<div class="pop-l">${items.map(x=>x.sub?`<div class="pop-tm">${bt(x)}<button type="button" class="pop-mais" aria-expanded="false" aria-controls="popFora" aria-label="${x.subRot}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${painel?"m6 9 6 6 6-6":"m9 6 6 6-6 6"}"/></svg></button></div>${painel?fora(x):""}`:bt(x)).join("")}</div>${com&&!painel?fora(com):""}`;
  p.classList.toggle("pop-p",painel);
  p.querySelectorAll("button[data-i]").forEach(b=>b.onclick=()=>{p.classList.remove("open");L[+b.dataset.i].fn()});
  if(com){const f=p.querySelector(".pop-fora"),tm=p.querySelector(".pop-tm"),m=p.querySelector(".pop-mais");let t=0;
    const abre=on=>{clearTimeout(t);f.hidden=!on;tm.classList.toggle("on",on);m.setAttribute("aria-expanded",on)},some=()=>{clearTimeout(t);t=setTimeout(()=>{if(!f.contains(document.activeElement))abre(false)},260)};
    m.onclick=()=>{const on=painel?f.hidden:true;abre(on);if(on&&!painel)f.querySelector("button").focus({preventScroll:true})};
    if(!painel){for(const e of [tm,f]){e.onpointerenter=v=>{if(v.pointerType==="mouse")abre(true)};e.onpointerleave=v=>{if(v.pointerType==="mouse")some()}}
      tm.onkeydown=e=>{if(e.key==="ArrowRight"){e.preventDefault();m.onclick()}};
      f.onkeydown=e=>{if(e.key==="ArrowLeft"){e.preventDefault();tm.querySelector("button").focus();abre(false)}else if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();const B=[...f.querySelectorAll("button")];B[(B.indexOf(document.activeElement)+1)%B.length].focus()}};
      f.addEventListener("focusout",e=>{if(!f.contains(e.relatedTarget)&&!tm.contains(e.relatedTarget)&&!f.matches(":hover"))abre(false)})}
    if(estava)abre(true)}
  if(foco){const b=[...p.querySelectorAll("button")].find(x=>semNum(x)===foco);b&&b.focus({preventScroll:true})}
}

// injeta o modal de cadastro
(function inject(){
  const G='<svg viewBox="0 0 24 24" width="18" height="18"><path fill="#4285F4" d="M22.5 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2.1-1.9 3.3-4.7 3.3-8z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.5-2.7c-1 .7-2.3 1.1-3.8 1.1-2.9 0-5.4-2-6.3-4.7H2.1v2.8A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.7 14c-.2-.7-.4-1.3-.4-2s.1-1.4.4-2V7.2H2.1a11 11 0 0 0 0 9.6L5.7 14z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.1-3.1A11 11 0 0 0 2.1 7.2L5.7 10c.9-2.7 3.4-4.6 6.3-4.6z"/></svg>';
  const D='<svg viewBox="0 0 24 24" width="18" height="18"><path fill="#5865F2" d="M20.3 4.4A19.6 19.6 0 0 0 15.4 3l-.6 1.3a18 18 0 0 0-5.6 0L8.6 3a19.5 19.5 0 0 0-4.9 1.5C.6 9.1-.3 13.6.1 18.1a19.8 19.8 0 0 0 6 3l1.3-2.1a12.8 12.8 0 0 1-2-1l.5-.4a14 14 0 0 0 12.1 0l.5.4-2 1 1.3 2.1a19.7 19.7 0 0 0 6-3c.5-5.2-.9-9.7-3.5-13.7zM8 15.4c-1.2 0-2.2-1.1-2.2-2.4S6.8 10.6 8 10.6s2.2 1.1 2.2 2.4-1 2.4-2.2 2.4zm8 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4z"/></svg>';
  const d=document.createElement("div");d.innerHTML=`<div id="sgm" onclick="if(event.target===this)closeSignup()" role="dialog" aria-modal="true" aria-labelledby="sgH">
  <div class="sg-box" tabindex="-1">
    <button class="sg-x" onclick="closeSignup()" aria-label="Fechar">${icon("xmark")}</button>
    <div class="sg-form">
      <div class="sg-steps"><span class="on">Seu perfil e seu gatinho</span></div>
      <h2 id="sgH">Crie o seu <em>gatinho.</em></h2>
      <p class="s">Escolha o apelido e o visual do seu gato. Ele aparece no ranking e nos comentários.</p>
      <div class="sg-fl"><input class="t" id="sgU" placeholder=" " maxlength="20" autocomplete="username" aria-describedby="sgErrU"><label for="sgU">Apelido</label></div>
      <div class="sg-err" id="sgErrU" role="alert"></div>
    </div>
    <div class="sg-studio">
      <div class="sg-pv">
        <div class="sg-pv-h">Personalize seu gato</div>
        <div class="big" id="sgBig"></div><div class="sg-breed" id="sgBreed"></div>
        <button class="sg-shuf" onclick="sgShuffle()">${icon("random")} Embaralhar tudo</button>
      </div>
      <div class="sg-opts">
        <div class="sg-tabs" id="sgTabs" role="tablist" aria-label="Partes do gato"></div>
        <div id="sgOpts" role="tabpanel" aria-labelledby="sgTab0"></div>
      </div>
    </div>
    <div class="sg-bar">
      <div class="sg-err" id="sgErr" role="alert"></div>
      <button class="sg-go" id="sgGo" onclick="submitSignup()"><span id="sgGoT">Salvar meu gato</span> →</button>
    </div>
  </div>
</div>`;document.body.appendChild(d.firstElementChild);
  document.body.insertAdjacentHTML("beforeend",`<dialog id="login-dialog" aria-labelledby="login-heading">
    <h2 id="login-heading">Entrar no Não Salvo</h2>
    <p class="lg-msg" id="lgMsg" role="status" hidden></p>
    <p>Entre com a sua rede para salvar o álbum, o XP e as moedas.</p>
    <div class="lg-nets">
      <a class="lg-net" id="lgDiscord" href="/api/auth/discord">${D}<span>Continuar com Discord</span></a>
      <button type="button" class="lg-net" disabled aria-disabled="true">${G}<span>Google</span><small>em breve</small></button>
    </div>
    <form method="dialog" class="lg-close"><button>Fechar</button></form>
  </dialog>`);
  document.addEventListener("keydown",e=>{
    if(e.key==="Tab"){const m=document.getElementById("sgm");if(m&&m.classList.contains("open")){
      const fs=[...m.querySelectorAll('.sg-box button:not([disabled]),.sg-box input:not([disabled]):not([type=hidden])')].filter(x=>x.offsetParent!==null||getComputedStyle(x).position==="fixed");
      if(fs.length){const i=fs.indexOf(document.activeElement);
        if(e.shiftKey&&(i<=0)){e.preventDefault();fs[fs.length-1].focus()}
        else if(!e.shiftKey&&(i===fs.length-1||i<0&&document.activeElement.classList.contains("sg-box"))){e.preventDefault();fs[0].focus()}}}}
    // setas nas abas do editor (padrão WAI-ARIA de tablist): ←/→ trocam de aba, Home/End vão às pontas
    const aba=e.target&&e.target.closest&&e.target.closest("#sgTabs [role=tab]");
    if(aba&&["ArrowLeft","ArrowRight","Home","End"].includes(e.key)){
      const n=SG_TABS.length,i=[...aba.parentElement.children].indexOf(aba);
      sgTab=e.key==="Home"?0:e.key==="End"?n-1:(i+(e.key==="ArrowRight"?1:-1)+n)%n;
      e.preventDefault();sgRender();const nova=document.getElementById("sgTab"+sgTab);if(nova)nova.focus({preventScroll:true});return;
    }
    if(e.key==="Escape"){closeSignup();const t=document.getElementById("tp");t&&t.classList.remove("open");const p=document.getElementById("pop");p&&p.classList.remove("open")}});
})();


// ---- redes sociais (logos oficiais) ----
const SOC_P={"kick": "M4 3h5v6h2V6h2V3h5v5h-2v3h-2v2h2v3h2v5h-5v-3h-2v-3H9v6H4z", "twitch": "M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z", "x": "M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z", "instagram": "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077", "youtube": "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"};
const socSvg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${SOC_P[k]}"/></svg>`;
const YT_CH=[["Cid Cidoso","@CidCidoso","698 mil inscritos"],["Cortes CidCidoso [OFICIAL]","@CortesCidCidoso","68,5 mil inscritos"],["Lives CidCidoso [OFICIAL]","@LivesCidCidoso","25,6 mil inscritos"]];
function socialHTML(extra=""){
  return `<div class="soc"><span class="soc-t">Siga o Não Salvo</span>
   <a class="sb s-tw" href="https://twitch.tv/cidcidoso" target="_blank" rel="noopener" aria-label="Twitch">${socSvg("twitch")}</a>
   <a class="sb s-kick" href="https://kick.com/cidcidoso" target="_blank" rel="noopener" aria-label="Kick">${socSvg("kick")}</a>
   <a class="sb s-x" href="https://x.com/naosalvo" target="_blank" rel="noopener" aria-label="X (Twitter)">${socSvg("x")}</a>
   <a class="sb s-ig" href="https://www.instagram.com/naosalvo" target="_blank" rel="noopener" aria-label="Instagram">${socSvg("instagram")}</a>
   <span class="ytw"><button class="sb s-yt" onclick="this.parentElement.classList.toggle('open');event.stopPropagation()" aria-label="Canais no YouTube" aria-haspopup="true">${socSvg("youtube")}</button>
    <span class="ytpop" role="menu"><b>Canais no YouTube</b>${YT_CH.map(([n,h,i])=>`<a href="https://www.youtube.com/${h}" target="_blank" rel="noopener" role="menuitem"><span class="yi">${socSvg("youtube")}</span><span><em>${n}</em><small>${h} · ${i}</small></span></a>`).join("")}</span></span>${extra}
  </div>`;
}
document.addEventListener("click",e=>{if(!e.target.closest(".ytw"))document.querySelectorAll(".ytw.open").forEach(x=>x.classList.remove("open"))});

// ---- Rodapé: feedback + links + aviso legal ----
const PHONE_SVG=`<svg viewBox="0 0 160 150" aria-hidden="true"><defs><linearGradient id="phg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6b6b"/><stop offset="1" stop-color="#c81e3a"/></linearGradient></defs>
<ellipse cx="80" cy="16" rx="34" ry="9" fill="none" stroke="#ffd23f" stroke-width="6"/><ellipse cx="80" cy="16" rx="34" ry="9" fill="none" stroke="#fff6" stroke-width="2"/>
<path d="M34 92c0-14 10-26 24-28h44c14 2 24 14 24 28l8 36c1 6-3 10-9 10H35c-6 0-10-4-9-10z" fill="url(#phg)" stroke="#7a0f22" stroke-width="3"/>
<circle cx="80" cy="102" r="24" fill="#fff" stroke="#7a0f22" stroke-width="3"/>
${[0,1,2,3,4,5,6,7].map(i=>{const a=(i/8)*Math.PI*1.6-Math.PI*1.3;return`<circle cx="${80+16*Math.cos(a)}" cy="${102+16*Math.sin(a)}" r="3.6" fill="#c81e3a"/>`}).join("")}
<circle cx="80" cy="102" r="6" fill="#7a0f22"/>
<path d="M22 58c-4-18 10-30 26-30h64c16 0 30 12 26 30l-4 8c-2 4-6 5-10 3l-14-6c-4-2-5-5-4-9l2-6H52l2 6c1 4 0 7-4 9l-14 6c-4 2-8 1-10-3z" fill="url(#phg)" stroke="#7a0f22" stroke-width="3"/>
<path d="M40 34c10-4 70-4 80 0" stroke="#fff8" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
function nsPage(){const p=location.pathname;return /album\.html/.test(p)?"album":/(memepedia|linha-do-tempo)\.html/.test(p)?"outra":"index"}
function ftGo(k){
  const onIdx=nsPage()==="index";
  const fns={rank:"openRank",mod:"openMod",send:"openSubmit",rand:"randomPick"};
  if(k==="feedback")return openFeedback();
  if(k==="rank")return abrirRanking();
  if(onIdx&&fns[k]&&typeof window[fns[k]]==="function")return window[fns[k]]();
  if(k==="tl"){location.href="linha-do-tempo.html";return}
  if(onIdx&&k==="todos"&&typeof setView==="function")return setView("todos");
  if(onIdx&&k==="top")return window.scrollTo({top:0,behavior:"smooth"});
  location.href=k==="album"?"album.html":"index.html#"+k;
}
// o inferno atrás do rodapé: caverna, fogo e brasas subindo (sempre no mesmo lugar)
function infernoHTML(){
  let q=4,s="";const R=()=>(q=q*16807%2147483647)/2147483647;
  for(let i=0;i<16;i++)s+=`<b class="brasa" style="right:${(R()*38).toFixed(1)}%;bottom:${(8+R()*22).toFixed()}%;--t:${(5+R()*6).toFixed(1)}s;--d:-${(R()*11).toFixed(1)}s;--x:${((R()-.5)*60).toFixed()}px;--s:${(.5+R()*.8).toFixed(2)}"></b>`;
  return `<div class="ft-inferno" aria-hidden="true"><i class="cav"></i><i class="fogo"></i>${s}</div>`;
}
// aviso legal editado no painel (Admin → Sobre e Aviso legal); sem edição ou sem servidor, fica o texto da página
function avisoLegal(f){
  const por=t=>{const p=f.querySelector(".ft-aviso");if(!p||typeof t!=="string"||t.trim().length<10)return;
    f.querySelectorAll(".ft-aviso~.ft-aviso").forEach(x=>x.remove());const ps=t.trim().split(/\n\s*\n/);p.textContent=ps[0];
    let u=p;ps.slice(1,12).forEach(x=>{const n=document.createElement("p");n.className="ft-aviso";n.textContent=x;u.after(n);u=n})};
  const K="ns_aviso_legal";let g=null;try{g=JSON.parse(sessionStorage.getItem(K)||"null")}catch(e){}
  if(g&&Date.now()-g.em<3e5){por(g.t);return}
  fetch("/api/textos/aviso-legal",{credentials:"same-origin"}).then(r=>r.ok?r.json():null).then(d=>{if(!d)return;por(d.texto);try{sessionStorage.setItem(K,JSON.stringify({t:d.texto,em:Date.now()}))}catch(e){}}).catch(()=>{});
}
// botão de voltar ao topo: aparece depois de descer uma tela e meia (na linha do tempo, meia tela) ou, em página curta, da metade para baixo
function botaoTopo(){
  if(document.getElementById("nsTopo")||document.documentElement.classList.contains("so-envio"))return;
  const b=document.createElement("button");b.type="button";b.id="nsTopo";b.className="ns-topo";b.hidden=true;b.setAttribute("aria-label","Voltar ao topo");b.title="Voltar ao topo";
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg>';
  document.body.appendChild(b);let q=0;
  const ver=()=>{q=0;const sobra=document.documentElement.scrollHeight-innerHeight;b.hidden=sobra<240||scrollY<Math.min(innerHeight*(document.querySelector(".lt-stage")?.5:1.5),sobra*.5)};
  addEventListener("scroll",()=>{if(!q)q=requestAnimationFrame(ver)},{passive:true});q=requestAnimationFrame(ver); // na hora de desenhar: medir a altura agora montava a página duas vezes
  b.onclick=()=>{scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});const a=document.querySelector("header a,main");if(a)a.focus({preventScroll:true})};
}
function renderFooter(){
  if(document.getElementById("nsft"))return;
  const f=document.createElement("footer");f.id="nsft";f.className="nsft nsft2";
  f.innerHTML=`  <div class="ft-band">${infernoHTML()}<div class="ft-band-in">
    <div class="ft-legal">${socialHTML(`<a class="ft-arte" href="enviar-arte.html">${icon("photo")}Enviar arte de carta</a>`)}<b>Aviso legal</b>
      <p class="ft-aviso">O Não Salvo é apenas um compilado de vídeos e fotos que já estão publicados na internet. Não hospedamos nenhum vídeo: todos são exibidos direto do YouTube, pelo player oficial, e continuam pertencendo aos seus autores e canais de origem. As fotos e marcas citadas pertencem aos seus respectivos donos.</p>
      <p>É dono de algum conteúdo e quer que ele saia daqui? <button onclick="openFeedback('remocao')">Peça a remoção</button> e a gente tira.</p>
      <small>© ${new Date().getFullYear()} Não Salvo · projeto do Xet, sem fins lucrativos · <a href="sobre.html">Sobre</a> · <button type="button" class="ft-nov" onclick="abrirNovidades()">Novidades</button> · <a href="privacidade.html">Privacidade</a> · <a href="termos.html">Termos de uso</a></small></div>
    <div class="fq fq-in">
      <span class="fq-art" onclick="openFeedback()" aria-hidden="true">${PHONE_SVG}</span>
      <span class="fq-txt"><span class="fq-logo">fala<i>.</i>que<i>.</i>eu<i>.</i>te<i>.</i>escut<span class="fq-o">o</span></span>
        <span class="fq-l1">Tem ideia, bug ou crítica?</span><span class="fq-l2">Ajoelha e envia: a gente lê tudo.</span></span>
      <span class="fq-acts"><button class="fq-go" onclick="openFeedback()">${icon("send")}Mandar feedback</button></span>
    </div>
  </div></div>`;
  document.body.appendChild(f);avisoLegal(f);botaoTopo();
  // caverna e fogo (~200 KB) só carregam quando o rodapé está chegando na tela
  const inf=f.querySelector(".ft-inferno"),ver=()=>inf.classList.add("perto");
  // e, fora da tela, as brasas e o clarão param (bateria)
  if("IntersectionObserver" in window){const o=new IntersectionObserver(l=>{if(l.some(e=>e.isIntersecting)){o.disconnect();ver()}},{rootMargin:"500px"});o.observe(f);
    new IntersectionObserver(l=>inf.classList.toggle("fora",!l[l.length-1].isIntersecting)).observe(f)}else ver();
  mostrarVersao();
}
// Tarja sutil com a versão publicada: "dev · PR #63 · 1540939 · 25/11/2026 12:27" (o deployer grava /versao.json a cada merge).
// Sem o arquivo (rodando local, ou deployer antigo) ou com ele inválido, não mostra nada.
function formatarVersao(v){
  if(!v||typeof v!=="object"||!/^[0-9a-f]{7,40}$/.test(String(v.sha||"")))return "";
  const d=new Date(v.em),quando=isNaN(d)?"":d.toLocaleString("pt-BR",{timeZone:"America/Sao_Paulo",day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"});
  return [/^[a-z0-9._-]{1,30}$/i.test(String(v.ramo||""))?v.ramo:"",/^[0-9]{1,6}$/.test(String(v.pr||""))?"PR #"+v.pr:"",v.sha,quando].filter(Boolean).join(" · ");
}
function mostrarVersao(){
  fetch("/versao.json",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(v=>{
    const txt=formatarVersao(v),l=document.querySelector("#nsft .ft-legal");
    if(!txt||!l||document.getElementById("nsver"))return;
    const s=document.createElement("small");s.id="nsver";s.textContent=txt;s.title="Versão publicada neste ambiente";s.style.marginTop="4px";
    l.appendChild(s);
  }).catch(()=>{});
}
function openFeedback(tipo){
  let m=document.getElementById("fbm");
  if(!m){m=document.createElement("div");m.id="fbm";m.onclick=e=>{if(e.target===m)m.classList.remove("open")};
    m.innerHTML=`<form class="fb-box" id="fbF" name="feedback" onsubmit="return sendFeedback(event)">
      <button type="button" class="fb-x" onclick="document.getElementById('fbm').classList.remove('open')" aria-label="Fechar">${icon("xmark")}</button>
      <div class="fb-top"><span class="fb-art">${PHONE_SVG}</span><div><span class="fq-logo sm">fala<i>.</i>que<i>.</i>eu<i>.</i>te<i>.</i>escut<span class="fq-o">o</span></span><p>Ideia, bug, crítica ou pedido de remoção. A gente lê tudo.</p></div></div>
      <div class="fb-tipos">${[["ideia","Ideia"],["bug","Bug"],["elogio","Elogio"],["remocao","Remoção"]].map(([k,t])=>`<label><input type="radio" name="tipo" value="${k}"><span>${t}</span></label>`).join("")}</div>
      <input name="solicitante" id="fbSol" placeholder="Seu nome (obrigatório no pedido de remoção)" maxlength="120" autocomplete="name" hidden>
      <textarea name="msg" id="fbMsg" rows="5" maxlength="2000" placeholder="Escreve aqui, sem vergonha…" required></textarea>
      <input name="contato" id="fbC" placeholder="Seu e-mail ou nick (opcional, pra gente responder)" maxlength="120">
      <p class="fb-aviso" data-gate="logado">Você está logado: se a sua ideia for aceita, chega um aviso no sininho.</p>
      <p class="fb-hp"><input name="bot-field" tabindex="-1" autocomplete="off"></p>
      <div class="fb-err" id="fbErr"></div>
      <button class="fb-go" type="submit">${icon("send")}Ajoelha e envia</button>
    </form>`;document.body.appendChild(m)}
  const r=m.querySelector(`input[value="${tipo||"ideia"}"]`);if(r)r.checked=true;
  const ajustaRemocao=()=>{const rem=m.querySelector('input[name="tipo"]:checked');const eh=!!rem&&rem.value==="remocao";const s=m.querySelector("#fbSol"),msg=m.querySelector("#fbMsg");s.hidden=!eh;s.required=eh;msg.placeholder=eh?"Qual é o conteúdo (cole o link) e por que quer a remoção? Respondemos em até 72 horas.":"Escreve aqui, sem vergonha…"};
  m.querySelectorAll('input[name="tipo"]').forEach(i=>i.onchange=ajustaRemocao);ajustaRemocao();
  m.querySelector("#fbErr").textContent="";m.classList.add("open");
  // cursor no primeiro campo a preencher (na remoção, o nome); se a pessoa já entrou num campo, não puxa o cursor dela
  setTimeout(()=>{const a=document.activeElement;if(!m.classList.contains("open")||a&&m.contains(a)&&a.matches('textarea,input:not([type="radio"])'))return;const s=m.querySelector("#fbSol");(s.hidden?m.querySelector("#fbMsg"):s).focus()},60);
}
async function sendFeedback(e){
  e.preventDefault();const f=e.target,msg=f.msg.value.trim(),er=document.getElementById("fbErr");
  if(msg.length<5){er.textContent="Escreve um pouquinho mais.";return false}
  if((f.tipo.value||"")==="remocao"){
    const sol=(f.solicitante.value||"").trim();
    if(sol.length<2){er.textContent="Diga o seu nome para pedir a remoção.";return false}
    if(msg.length<10){er.textContent="Explique o pedido com pelo menos 10 caracteres.";return false}
    const b=f.querySelector(".fb-go");b.disabled=true;er.textContent="";
    try{
      const resp=await fetch("/api/remocoes",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({solicitante:sol,motivo:msg,contato:f.contato.value.trim()||undefined})});
      if(!resp.ok){let j=null;try{j=await resp.json()}catch(_){}throw {status:resp.status,erro:j&&j.erro,campos:j&&j.campos}}
      f.reset();document.getElementById("fbm").classList.remove("open");toast("Pedido de remoção recebido. A gente responde em até 72 horas.",4200);
    }catch(e){
      const c=e&&e.campos?Object.entries(e.campos).map(([k,v])=>k+" ("+v+")")[0]:"";
      er.textContent=e&&e.status===429?"Muitos pedidos seguidos. Tente de novo daqui a pouco.":e&&e.status===0?"Sem conexão: o pedido NÃO foi enviado. Tente de novo.":(c?"Confira o pedido, campo "+c+".":((e&&e.erro)||"Não consegui enviar o pedido. Tente de novo."));
    }
    b.disabled=false;return false;
  }
  const data={"form-name":"feedback",tipo:(f.tipo.value||"ideia"),msg,contato:f.contato.value.trim(),pagina:location.pathname+location.hash,"bot-field":f["bot-field"].value};
  const btn=f.querySelector(".fb-go");btn.disabled=true;
  let ok=false;
  try{const r=await fetch("/api/feedback",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json","X-CSRF":(typeof SESSAO!=="undefined"&&SESSAO&&SESSAO.csrf)||""},body:JSON.stringify(data)});ok=r.ok}catch(_){}
  if(!ok){try{const k="ns_feedback",a=JSON.parse(localStorage.getItem(k)||"[]");a.push({...data,ts:Date.now()});localStorage.setItem(k,JSON.stringify(a))}catch(_){}}
  btn.disabled=false;f.reset();document.getElementById("fbm").classList.remove("open");
  toast(ok?"Amém! Feedback recebido.":"Sem conexão: feedback salvo neste navegador.",3400);
  return false;
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",renderFooter);else renderFooter();

// Links <a onclick> sem href não recebem foco do teclado: viram botões acessíveis.
(function(){
  function fix(root){
    (root||document).querySelectorAll("a[onclick]:not([href])").forEach(a=>{
      if(a.dataset.kb)return;a.dataset.kb="1";a.setAttribute("role","button");a.tabIndex=0;
      a.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();a.click()}});
    });
  }
  const run=()=>{fix();new MutationObserver(()=>fix()).observe(document.body,{childList:true,subtree:true})};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);else run();
})();


// ---- visitas e cliques (Sobe.Desce de verdade) ----
// visita = abriu o meme; clique = deu play. O servidor conta 1 por meme, pessoa e dia.
// Aqui fica uma cópia local (só deste navegador) para o Sobe.Desce funcionar antes de a API estar no ar.
function registrarEvento(id,tipo){
  if(!id||!/^(visita|clique)$/.test(tipo))return;
  NS.ev=NS.ev||{};const d=nsToday(),e=NS.ev[id]||(NS.ev[id]={});const k=tipo==="visita"?"v":"c";
  const dias=e[k]||(e[k]={});if(!dias[d]){dias[d]=1;e[k+"t"]=(e[k+"t"]||0)+1;
    // guarda só os últimos 3 dias por meme
    Object.keys(dias).sort().slice(0,-3).forEach(x=>delete dias[x]);nsSave()}
  try{fetch("/api/eventos",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({id,tipo}),keepalive:true}).catch(()=>{})}catch(err){}
}


// ---- easter-egg: a jujuba escondida ----
// Todo dia uma jujuba se esconde em UMA página do site, num lugar sorteado que não cobre nada (jujuba.js, carregado só na página do dia).
// A página e a cor são iguais para todo mundo. Quem acha ganha XP uma vez por dia (o servidor decide quanto).
// Ficam de fora só o painel, a entrada, o teste e o 404, onde quem tem conta não passa.
const JUJUBA_PAGINAS={index:/^\/(index\.html)?$/,linha:/^\/linha-do-tempo\.html$/,memepedia:/^\/memepedia(\.html$|\/)/,album:/^\/album\.html$/,meme:/^\/meme(\.html$|\/)/,perfil:/^\/perfil\.html$/,trocas:/^\/trocas\.html$/,
  sobre:/^\/sobre\.html$/,arte:/^\/enviar-arte\.html$/,termos:/^\/termos\.html$/,privacidade:/^\/privacidade\.html$/,dev:/^\/desenvolvedores\.html$/};
function paginaDaJujuba(){const p=location.pathname;return Object.keys(JUJUBA_PAGINAS).find(k=>JUJUBA_PAGINAS[k].test(p))||null}
// o "dia" da jujuba é o mesmo do servidor (fuso de São Paulo): troca à meia-noite de Brasília, não à do UTC
function diaJujuba(){try{return new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date())}catch(e){return nsToday()}}
const jujubaJaPega=()=>NS.jujuba===diaJujuba()||(ECO.pronto&&ECO.jujuba_hoje===true);
// a carteira diz se a jujuba de hoje já foi achada nesta conta (em qualquer aparelho): some e não volta
function sumirJujubaSePega(){if(!jujubaJaPega())return;if(NS.jujuba!==diaJujuba()){NS.jujuba=diaJujuba();nsSave()}document.querySelectorAll(".jjb:not(.pego)").forEach(b=>b.remove())}
// a cada rodada de 12 dias ela passa por todas as páginas, em ordem embaralhada e sem repetir a página de ontem
function jujubaDeHoje(dia=diaJujuba()){
  const d=Math.floor(Date.parse(dia+"T12:00:00Z")/864e5),P=Object.keys(JUJUBA_PAGINAS),N=P.length;
  const ordem=r=>{const L=[...P];let s=(r*7919+13)%2147483647;for(let i=N-1;i;i--){s=s*16807%2147483647;const j=s%(i+1);[L[i],L[j]]=[L[j],L[i]]}return L};
  const r=Math.floor(d/N),L=ordem(r);if(L[0]===ordem(r-1)[N-1])[L[0],L[1]]=[L[1],L[0]];
  return{dia,pagina:L[d%N],cor:d%6}}
// "+15 XP" que sobe de onde a jujuba estava
function xpFlutuante(el,n){const r=el.getBoundingClientRect(),f=document.createElement("div");f.className="xpfl";f.setAttribute("aria-hidden","true");f.textContent=`+${fmt(n)} XP`;
  f.style.left=(r.left+r.width/2)+"px";f.style.top=(r.top)+"px";document.body.appendChild(f);setTimeout(()=>f.remove(),1700)}
let JUJUBA_JS=null;
function esconderJujuba(tentativa=0){
  if(jujubaJaPega()){sumirJujubaSePega();return}
  if(document.querySelector(".jjb"))return;
  // com conta: espera a carteira dizer se a jujuba já foi achada (até ~5 s) para não piscar e sumir
  if(!ECO.pronto&&!ECO.convidado&&!ECO.indisponivel&&tentativa<16){setTimeout(()=>esconderJujuba(tentativa+1),300);return}
  const j=jujubaDeHoje();if(j.pagina!==paginaDaJujuba())return;
  const s0=[...document.scripts].find(s=>/common\.js(\?|$)/.test(s.src)),v=s0&&(/[?&]v=([^&]+)/.exec(s0.src)||[])[1]||"1";
  JUJUBA_JS=JUJUBA_JS||new Promise((ok,erro)=>{const s=document.createElement("script");s.src="/jujuba.js?v="+v;s.onload=ok;s.onerror=erro;document.head.appendChild(s)});
  return JUJUBA_JS.then(()=>Jujuba.esconder(j)).catch(()=>{JUJUBA_JS=null})}
// navegador controlado por robô (testes) só esconde quando pede (window.__jujuba)
if(!navigator.webdriver||window.__jujuba)if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(esconderJujuba,400));else setTimeout(esconderJujuba,400);

// ---- Notificações (o sininho do topo) ----
// Recado no perfil, proposta de troca, troca aceita/recusada, meme aprovado/recusado e conquista nova.
// Só para quem entrou. Atualiza ao abrir a página, a cada 90 s com a aba visível e ao voltar para a aba.
const Notif=(()=>{
  let D={itens:[],nao_lidas:0},timer=null,carregado=false,aberto=false;
  const ICO={recado:"comment",troca_proposta:"reblog",troca_aceita:"reblog",troca_recusada:"reblog",bafo_chamou:"cursor",bafo_resultado:"star",bafo_recusado:"xmark",envio_aprovado:"check",envio_recusado:"xmark",envio_editado:"edit",conquista:"star",
    toque_cutucar:"cursor",toque_atencao:"alert",toque_uhoh:"bell",toque_sorrir:"smile",marca_fa:"heart",marca_seguir:"user",marca_curtir:"heart",marca_amigo:"user",marca_favorito:"bookmark",nota:"star",feedback_aceito:"check",feedback_implementado:"star",cargo:"moderation",video_caido:"alert"};
  const quando=iso=>{const s=Math.max(0,(Date.now()-new Date(iso).getTime())/1000);
    if(s<60)return"agora";if(s<3600)return`há ${Math.floor(s/60)} min`;if(s<86400)return`há ${Math.floor(s/3600)} h`;
    const d=Math.floor(s/86400);return d===1?"ontem":d<7?`há ${d} dias`:new Date(iso).toLocaleDateString("pt-BR",{day:"2-digit",month:"short"})};
  const logado=()=>!!(SESSAO&&SESSAO.usuario&&SESSAO.usuario.cadastro_completo!==false);
  const ic=k=>{try{return icon(ICONS[k]?k:"bell")}catch(e){return""}};
  function botao(){return document.getElementById("ntB")}
  function pintar(){
    const tools=document.querySelector(".hd .tools");if(!tools)return;
    let b=botao();
    if(!logado()){if(b){b.closest(".nt-wrap").remove()}parar();return}
    // logo antes do botão do tema: depois da busca (celular e tablet) e da conta (PC)
    const ant=tools.querySelector("#themeB");
    if(!b){(ant||tools).insertAdjacentHTML(ant?"beforebegin":"beforeend",`<div class="nt-wrap"><button type="button" class="hd-icon nt-b" id="ntB" aria-haspopup="dialog" aria-expanded="false" aria-controls="ntP">${icon("bell")}<span class="nt-n" id="ntN" hidden></span></button><div class="nt-p" id="ntP" role="dialog" aria-label="Notificações" hidden></div></div>`);
      b=botao();b.onclick=e=>{e.stopPropagation();aberto?fechar(true):abrir()};
      document.addEventListener("pointerdown",e=>{if(aberto&&!e.target.closest(".nt-wrap"))fechar()});
      document.addEventListener("keydown",e=>{if(aberto&&e.key==="Escape")fechar(true)});
      document.getElementById("ntP").addEventListener("click",e=>{const a=e.target.closest("a[data-nt]");if(a){marcar([a.dataset.nt]);const h=/^\/#envios(?:\/(\d+))?$/.exec(a.getAttribute("href"));if(h&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();fechar(true);abrirMeusEnvios(h[1])}
        // conquista: abre o pop-up dela na página em que a pessoa está (as antigas só têm o nome no texto)
        const c=/^\/?perfil\.html#conquista(?:s|-([a-z0-9-]{1,60}))$/.exec(a.getAttribute("href")),nm=c&&!c[1]&&/^Conquista desbloqueada: (.+)$/.exec((D.itens.find(x=>String(x.id)===a.dataset.nt)||{}).texto||"");
        if(c&&(c[1]||nm)&&window.Conquistas&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();fechar(true);Conquistas.abrirMinha(c[1],nm&&nm[1]).then(ok=>{if(!ok)location.href=a.href})}}if(e.target.closest("[data-nt-todas]"))marcar([],true)})}
    contador();if(!timer)iniciar()}
  function contador(){const b=botao();if(!b)return;const n=D.nao_lidas,el=document.getElementById("ntN");
    el.hidden=!n;el.textContent=n>9?"9+":String(n);
    b.setAttribute("aria-label",n?`Notificações: ${n} nova${n>1?"s":""}`:"Notificações");b.title=b.getAttribute("aria-label")}
  function lista(){const p=document.getElementById("ntP");if(!p)return;
    const itens=D.itens.map(x=>{const t=escapeHtml(x.texto),envio=/^envio_/.test(x.tipo)&&!/^\/#envios/.test(x.link||""),href=envio?"/#envios":x.link?escapeHtml(x.link):"";
      const corpo=`<span class="nt-i nt-${escapeHtml(x.tipo)}" aria-hidden="true">${ic(ICO[x.tipo]||"bell")}</span><span class="nt-tx"><span>${t}</span><time datetime="${escapeHtml(x.criada_em)}">${quando(x.criada_em)}</time></span>${x.lida?"":`<span class="nt-dot"><span class="sr-only">nova</span></span>`}`;
      return `<li>${href?`<a class="nt-it${x.lida?"":" nova"}" href="${href}" data-nt="${escapeHtml(x.id)}">${corpo}</a>`:`<div class="nt-it${x.lida?"":" nova"}">${corpo}</div>`}</li>`}).join("");
    p.innerHTML=`<div class="nt-h"><h2>Notificações</h2>${D.itens.some(x=>!x.lida)?`<button type="button" class="nt-todas" data-nt-todas>Marcar todas como lidas</button>`:""}</div>
      ${itens?`<ul class="nt-l">${itens}</ul>`:`<div class="nt-vazio">${icon("bell")}<p>Nada por aqui ainda.</p><small>Recados, trocas, memes aprovados e conquistas aparecem aqui.</small></div>`}`}
  async function buscar(){if(!logado())return;
    try{const r=await fetch("/api/notificacoes",{credentials:"same-origin",cache:"no-store",headers:{accept:"application/json"}});if(!r.ok)return;
      const d=await r.json();if(!d||!Array.isArray(d.itens))return;
      const novas=carregado&&d.nao_lidas>D.nao_lidas&&d.itens[0]&&!d.itens[0].lida;
      D=d;carregado=true;contador();if(aberto)lista();
      // "chamar a atenção" do MSN: a tela treme uma vez para cada aviso novo (fica marcado neste navegador)
      try{const at=d.itens.find(x=>x.tipo==="toque_atencao"&&!x.lida),vis=localStorage.getItem("ns_atencao_vista");
        if(at&&at.id!==vis){localStorage.setItem("ns_atencao_vista",at.id);tremerTela();if(typeof toast==="function")toast(at.texto,3600)}}catch(e){}
      if(novas&&!aberto&&typeof toast==="function")toast("Nova notificação: "+d.itens[0].texto,3600)}catch(e){}}
  async function marcar(ids,todas){
    const alvo=todas?D.itens:D.itens.filter(x=>ids.includes(x.id));if(!alvo.some(x=>!x.lida))return;
    alvo.forEach(x=>x.lida=true);D.nao_lidas=D.itens.filter(x=>!x.lida).length;contador();if(todas)lista();
    try{await postComSessao("/api/notificacoes/lidas",todas?{}:{ids})}catch(e){}}
  function abrir(){const p=document.getElementById("ntP"),b=botao();if(!p)return;aberto=true;lista();p.hidden=false;b.setAttribute("aria-expanded","true");
    const f=p.querySelector("a,button");f&&f.focus({preventScroll:true});buscar()}
  function fechar(foco){const p=document.getElementById("ntP"),b=botao();if(!p)return;aberto=false;p.hidden=true;b.setAttribute("aria-expanded","false");if(foco)b.focus()}
  function iniciar(){buscar();timer=setInterval(()=>{if(!document.hidden)buscar()},90000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)buscar()})}
  function parar(){clearInterval(timer);timer=null}
  return {pintar,buscar,get dados(){return D}};
})();


// tela tremendo, como o "chamar a atenção" do MSN (sem movimento para quem pediu menos animação)
function tremerTela(){const b=document.body;if(!b)return;
  try{if(typeof sndNudge==="function")sndNudge()}catch(e){}
  if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  b.classList.remove("ns-treme");void b.offsetWidth;b.classList.add("ns-treme");setTimeout(()=>b.classList.remove("ns-treme"),900)}

// ---- Aviso de cargo novo (moderador / admin): explica onde fica a Moderação ou a Área Admin ----
// Abre pela notificação "cargo" (link #cargo). Mostra só o botão do cargo da pessoa.
function abrirAvisoCargo(papelForcado){
  let papel=papelForcado||(SESSAO&&SESSAO.papel);if(papel!=="admin"&&papel!=="moderador"&&!papelForcado&&nsModPorPatente())papel="patente";
  if(!["admin","moderador","patente"].includes(papel))return;const pp=papel==="patente";
  const adm=papel==="admin",u=(SESSAO&&SESSAO.usuario)||{apelido:"Você"};
  const nome=adm?"Área Admin":"Moderação",dest=adm?"/seppzone/":"/seppzone/#moderacao";
  const pat=SESSAO&&SESSAO.patente&&SESSAO.patente.nome?SESSAO.patente.nome:"";
  // quem já era da equipe: a área só mudou de lugar (vai para o menu do gatinho)
  const mudou=!papelForcado&&!!(SESSAO&&SESSAO.aviso_cargo_mudou);
  let o=document.getElementById("cargoPop");
  if(!o){o=document.createElement("div");o.id="cargoPop";o.className="cg-ov";document.body.appendChild(o);
    o.addEventListener("click",e=>{if(e.target.closest("[data-cg-ir]")){cargoVisto();return}if(e.target===o||e.target.closest("[data-cg-x]"))fecharAvisoCargo()});
    // Tab fica dentro do pop-up
    o.addEventListener("keydown",e=>{if(e.key!=="Tab")return;const f=[...o.querySelectorAll("a[href],button")];if(!f.length)return;const a=f[0],z=f[f.length-1];
      if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}});
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&o.classList.contains("open"))fecharAvisoCargo()})}
  o.innerHTML=`<div class="cg-box ${adm?"cg-admin":"cg-mod"}" role="dialog" aria-modal="true" aria-labelledby="cgT">
    <button type="button" class="sg-x cg-x" data-cg-x aria-label="Fechar">×</button>
    <div class="cg-top"><span class="cg-sel${pp?" emb":""}" aria-hidden="true">${pp?emblema(SESSAO&&SESSAO.patente?SESSAO.patente.id:"moderador")||icon("moderation"):icon("moderation")}</span>
      <p class="cg-k">${mudou?"Mudou de lugar":pp?"Nova patente":"Novo cargo"}</p>
      <h2 id="cgT">${mudou?`A ${nome} mudou de lugar!`:pp?"Agora você ajuda a moderar!":`Agora você é ${adm?"admin":"moderador(a)"}!`}</h2>
      <p class="cg-s">${mudou?`Agora ela fica no menu do seu gatinho, no topo do site. É só seguir os dois passos abaixo.`:adm?"Você cuida do Não Salvo: moderação dos envios, feedbacks, usuários e o resto da casa ficam na Área Admin.":pp?"O seu XP abriu a Moderação: você vota nos memes enviados e nas edições da Memepédia de quem tem patente menor que a sua. Cada decisão certa em um meme vale 15 XP.":"Você ajuda a decidir o que entra no acervo: os memes enviados pela galera passam por você antes de ir para o ar."}</p></div>
    <div class="cg-como"><h3>Onde fica a ${nome}</h3>
      <ol class="cg-passos">
        <li><span class="cg-n">1</span><div><b>Clique no seu gatinho</b><small>No topo do site, à direita</small>
          <div class="cg-demo cg-acct" aria-hidden="true"><span class="sg-av">${avatarSessaoHTML(u)}</span><span>${escapeHtml(u.apelido||"")}${pat?`<b>${escapeHtml(pat)}</b>`:""}</span><i class="cg-cur"></i></div></div></li>
        <li><span class="cg-n">2</span><div><b>Escolha “${nome}”</b><small>É a penúltima opção do menu</small>
          <div class="cg-demo cg-menu" aria-hidden="true"><span>${icon("user")}Ver o meu perfil</span><span>${icon("edit")}Editar perfil / Selos</span><span>${icon("cat")}Editar gatinho e apelido</span><span>${icon("star")}Seu progresso</span><span>${icon("send")}Meus envios</span><span class="cg-alvo">${icon("moderation")}${nome}</span><span>${icon("logout")}Sair</span></div></div></li>
      </ol></div>
    <div class="cg-bts"><a class="btn cg-ir" href="${dest}" data-cg-ir>${icon("moderation")}Abrir a ${nome}</a><button type="button" class="btn ghost" data-cg-x>Entendi</button></div>
  </div>`;
  o.classList.add("open");document.body.classList.add("cg-trava");
  const f=o.querySelector(".cg-ir");f&&f.focus({preventScroll:true});
}
function fecharAvisoCargo(){const o=document.getElementById("cargoPop");if(!o||!o.classList.contains("open"))return;o.classList.remove("open");document.body.classList.remove("cg-trava");
  cargoVisto();if(location.hash==="#cargo")history.replaceState(null,"",location.pathname+location.search);
  const v=window.__cgVolta;window.__cgVolta=null;if(v&&v.isConnected)v.focus({preventScroll:true})}
// grava no servidor que o aviso foi visto (não abre de novo em nenhum aparelho) e marca como lida a notificação do cargo
let _cargoVisto=false;
function cargoVisto(){
  if(_cargoVisto||!SESSAO||!SESSAO.usuario)return;_cargoVisto=true;
  if(SESSAO.aviso_cargo){SESSAO.aviso_cargo=null;SESSAO.aviso_cargo_mudou=false;postComSessao("/api/eu/cargo-visto",{}).catch(()=>{_cargoVisto=false})}
  try{const ids=((Notif.dados&&Notif.dados.itens)||[]).filter(x=>x.tipo==="cargo"&&!x.lida).map(x=>x.id);if(ids.length)postComSessao("/api/notificacoes/lidas",{ids}).then(()=>Notif.buscar()).catch(()=>{})}catch(e){}
}
// abre sozinho: papel novo ainda não explicado (GET /api/eu → aviso_cargo) ou link da notificação (#cargo)
let _cargoAuto=false;
function avisoCargoAuto(){
  if(!SESSAO||!SESSAO.usuario||SESSAO.usuario.cadastro_completo===false)return;
  const pelaNotif=location.hash==="#cargo";
  if(!pelaNotif&&(_cargoAuto||!SESSAO.aviso_cargo))return;
  _cargoAuto=true;setTimeout(()=>{window.__cgVolta=document.activeElement;
    if(!pelaNotif){NOVV.pop=hojeBR();novvSave()} // uma janela automática por dia: as Boas novas ficam para amanhã
    abrirAvisoCargo()},pelaNotif?150:900);
}
window.addEventListener("hashchange",()=>{if(location.hash==="#cargo")avisoCargoAuto()});

// ---- Aparelho fraco: os enfeites grandes e contínuos (raios de sol da página inicial, cenário do 404) ficam parados ----
// Mede a fluidez de verdade depois que a página assentou; só conta como fraco se der ruim duas vezes seguidas. Lembra por 7 dias e depois mede de novo.
(function(){
  const raiz=document.documentElement,LEMBRA=7*864e5,RUIM=22.5; // média por quadro em ms (22,5 = uns 44 quadros por segundo)
  if(!document.querySelector(".rays-wrap,#p4")||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  try{if(Date.now()-(+localStorage.getItem("ns_leve")||0)<LEMBRA){raiz.classList.add("leve");return}}catch(e){}
  let ruins=0;
  const medir=()=>{
    if(document.hidden){document.addEventListener("visibilitychange",()=>setTimeout(medir,2500),{once:true});return}
    const q=[];let u=0;
    requestAnimationFrame(function v(t){
      if(document.hidden)return medir();
      if(u)q.push(t-u);u=t;if(q.length<60)return requestAnimationFrame(v);
      q.sort((a,b)=>a-b).length=54; // engasgo solto não conta
      if(q.reduce((a,b)=>a+b)/54<RUIM)return;
      if(++ruins<2)return setTimeout(medir,2500);
      raiz.classList.add("leve");try{localStorage.setItem("ns_leve",Date.now())}catch(e){}
    })};
  const comecar=()=>setTimeout(medir,2500);
  document.readyState==="complete"?comecar():addEventListener("load",comecar,{once:true});
})();
