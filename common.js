// Avatar de gatinho (do protótipo original)

const SG={
 fur:[["Cinza","#9b9ba1"],["Laranja","#e8932f"],["Preto","#24242a"],["Branco","#f2eee6"],["Marrom","#8a6a45"],["Grafite","#5b5c66"],["Creme","#e6c99a"],["Azulado","#7d8ca6"],["Chocolate","#4a3226"],["Rosa (Sphynx)","#efb6c4"],["Prata","#c9ccd4"],["Caramelo","#c98a45"],["Canela","#a0623e"],["Lilás","#b9a7b8"],["Dourado","#dcae5a"]],
 pat:["Liso","Tigrado","Pintado","Smoking","Máscara","Tartaruga","Tricolor","Siamês","Peludo"],
 eye:[["Âmbar","#e6a21a"],["Verde","#5bbf3a"],["Azul","#2f8cff"],["Esmeralda","#19c29a"],["Roxo","#9a5cff"],["Mel","#c98a2a"],["Cinza","#9aa7b3"],["Heterocromia (azul e âmbar)","#2f8cff","#e6a21a"]],
 acc:[["Nenhum"],["Óculos redondo"],["Óculos escuro"],["Boné"],["Gorro"],["Fone"],["Bandana"],["Corrente"],["Monóculo"],["Viseira"],["Piercing na sobrancelha"],["Laço"],["Coroa"],["Gravata-borboleta"],["Cartola"],["Brinco de argola"],["Óculos 3D"],["Coleira com sininho"],["Chupeta"],["Óculos de coração"],["Flor na orelha"]],
 clo:[["Hoodie","#1c1c24"],["Camiseta","#ececec"],["Jaqueta jeans","#3d6aa8"],["Moletom","#cfc7b4"],["Jaqueta bomber","#4b5a3a"],["Camisa xadrez","#b3262d"],["Regata","#22222a"],["Pelado","#0000"],["Camisa canarinho","#f4d01e"],["Camisa florida","#1fa3a0"],["Terno","#2b2f3a"],["Listrada","#f4f4f4"],["Puffer","#e2542f"],["Suéter de tricô","#7a4ea8"],["Jaqueta de couro","#5a3a2a"]],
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
  ["Progress Pride",["#e40303","#732982"],{t:"progress"}]]
};
// ícones coloridos dos acessórios no editor (desenhos próprios, no lugar de emoji: mesma ordem de SG.acc)
const SG_ACC_ICO=[
 '<circle cx="16" cy="16" r="11" fill="none" stroke="#e5383b" stroke-width="3.4"/><path d="M8.5 23.5L23.5 8.5" stroke="#e5383b" stroke-width="3.4" stroke-linecap="round"/>',
 '<circle cx="9.5" cy="17" r="6" fill="#bfe3ff" fill-opacity=".55" stroke="#2a2a30" stroke-width="2.4"/><circle cx="22.5" cy="17" r="6" fill="#bfe3ff" fill-opacity=".55" stroke="#2a2a30" stroke-width="2.4"/><path d="M15.5 16q.5-2 1 0M3.5 15L1.5 13M28.5 15l2-2" stroke="#2a2a30" stroke-width="2" fill="none" stroke-linecap="round"/>',
 '<rect x="2.5" y="11" width="12" height="9" rx="3.5" fill="#15151b"/><rect x="17.5" y="11" width="12" height="9" rx="3.5" fill="#15151b"/><path d="M14.5 13.5h3" stroke="#15151b" stroke-width="2"/><path d="M5 13.5h4M20 13.5h4" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/>',
 '<path d="M5 20Q5 7 16 7Q27 7 27 20Z" fill="#2d5bd1"/><path d="M4 20h18q8 0 9 4H4z" fill="#1c3f9c"/><circle cx="16" cy="7" r="1.8" fill="#1c3f9c"/><path d="M16 8v11" stroke="#4f7ae6" stroke-width="1.2"/>',
 '<path d="M6 22Q6 8 16 8Q26 8 26 22Z" fill="#d6453a"/><rect x="4.5" y="19" width="23" height="6" rx="3" fill="#9e2e20"/><circle cx="16" cy="6.5" r="3.6" fill="#f2f2f2"/><path d="M11 11v8M16 10v9M21 11v8" stroke="#b8352b" stroke-width="1.2"/>',
 '<path d="M6 19Q5 5 16 5Q27 5 26 19" stroke="#2a2a33" stroke-width="2.8" fill="none"/><rect x="3" y="16" width="7" height="11" rx="3.5" fill="#2a2a36"/><rect x="22" y="16" width="7" height="11" rx="3.5" fill="#2a2a36"/><rect x="4.8" y="18" width="3.4" height="7" rx="1.7" fill="#3d8bff"/><rect x="23.8" y="18" width="3.4" height="7" rx="1.7" fill="#3d8bff"/>',
 '<path d="M3 8Q16 13 29 8L16 28Z" fill="#d6282f"/><circle cx="12" cy="13" r="1.4" fill="#fff"/><circle cx="20" cy="13" r="1.4" fill="#fff"/><circle cx="16" cy="19" r="1.4" fill="#fff"/><circle cx="16" cy="11" r="1.1" fill="#fff"/>',
 '<g fill="none" stroke="#e8b923" stroke-width="2.4"><ellipse cx="7" cy="9" rx="4" ry="2.6" transform="rotate(35 7 9)"/><ellipse cx="12.5" cy="15" rx="4" ry="2.6" transform="rotate(55 12.5 15)"/><ellipse cx="19.5" cy="18.5" rx="4" ry="2.6" transform="rotate(10 19.5 18.5)"/><ellipse cx="25.5" cy="23.5" rx="4" ry="2.6" transform="rotate(50 25.5 23.5)"/></g><path d="M8 10l3 3M21 19l3 3" stroke="#a8800f" stroke-width="1"/>',
 '<circle cx="13" cy="13" r="8.5" fill="#dff1ff" fill-opacity=".7" stroke="#d4a82a" stroke-width="2.6"/><path d="M10 9.5q2-2 5-1" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M20 19Q25 24 22 30" stroke="#d4a82a" stroke-width="1.6" fill="none" stroke-dasharray="2 1.6"/>',
 '<path d="M3 14Q16 8 29 14" stroke="#eeeeee" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M3 14Q16 8 29 14" stroke="#b8bec6" stroke-width="1" fill="none"/><path d="M5 15.5Q16 10 27 15.5Q26 24 16 23Q6 24 5 15.5Z" fill="#19c29a"/><path d="M8 17Q16 13 24 17" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
 '<path d="M3 16Q12 8 24 10" stroke="#6b4a2e" stroke-width="4.2" fill="none" stroke-linecap="round"/><path d="M20 7Q26 10 26 18" stroke="#aab2bd" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="20" cy="7" r="3.6" fill="#eef1f5" stroke="#6f7884" stroke-width="1.2"/><circle cx="26" cy="19" r="3.6" fill="#eef1f5" stroke="#6f7884" stroke-width="1.2"/><circle cx="19" cy="6" r="1.1" fill="#fff"/><circle cx="25" cy="18" r="1.1" fill="#fff"/>',
 '<path d="M16 16L4 8Q1 16 4 24Z" fill="#ff4fa3"/><path d="M16 16L28 8Q31 16 28 24Z" fill="#ff4fa3"/><path d="M7 11l5 5M25 11l-5 5" stroke="#c22f7a" stroke-width="1.4"/><path d="M14 18l-4 9M18 18l4 9" stroke="#e0338c" stroke-width="2.6" stroke-linecap="round"/><circle cx="16" cy="16" r="3.6" fill="#e0338c"/>',
 '<path d="M4 25L2.5 9L10 15L16 5L22 15L29.5 9L28 25Z" fill="#f4c430" stroke="#c9971a" stroke-width="1.4" stroke-linejoin="round"/><rect x="4" y="23" width="24" height="4" rx="1" fill="#e0ad1f"/><circle cx="16" cy="18" r="2.4" fill="#e0245e"/><circle cx="9.5" cy="20" r="1.8" fill="#2f8cff"/><circle cx="22.5" cy="20" r="1.8" fill="#19c29a"/>',
 '<path d="M16 16L4 9Q2 16 4 23Z" fill="#c21f3a"/><path d="M16 16L28 9Q30 16 28 23Z" fill="#c21f3a"/><path d="M7 12l4 4-4 4M25 12l-4 4 4 4" stroke="#8f1429" stroke-width="1.2" fill="none"/><rect x="12.5" y="12.5" width="7" height="7" rx="2.4" fill="#8f1429"/>',
 '<rect x="8" y="3" width="16" height="19" rx="2" fill="#17171d"/><rect x="8" y="17" width="16" height="4" fill="#c0303a"/><ellipse cx="16" cy="23.5" rx="14" ry="3.6" fill="#24242c"/><path d="M11 5v11" stroke="#ffffff30" stroke-width="2"/>',
 '<path d="M16 3.5Q20 3.5 19.5 8" stroke="#c9971a" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="16" cy="18" r="9.5" fill="none" stroke="#f0c040" stroke-width="3.6"/><path d="M8.5 14q2.5-5 7-5.5" stroke="#fff6c8" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M22 25q-2 2-5 2.4" stroke="#b8901a" stroke-width="1.4" fill="none" stroke-linecap="round"/>',
 '<rect x="2.5" y="10" width="12" height="11" rx="1.6" fill="#ff2d3d" fill-opacity=".8" stroke="#f6f6f6" stroke-width="2.2"/><rect x="17.5" y="10" width="12" height="11" rx="1.6" fill="#22d3ee" fill-opacity=".8" stroke="#f6f6f6" stroke-width="2.2"/><rect x="2.5" y="10" width="27" height="11" rx="1.6" fill="none" stroke="#9aa3ad" stroke-width=".8"/><path d="M14.5 13h3" stroke="#f6f6f6" stroke-width="2.2"/>',
 '<path d="M3 9Q16 18 29 9" stroke="#d6282f" stroke-width="4.4" fill="none" stroke-linecap="round"/><circle cx="8" cy="11.2" r="1" fill="#f2c230"/><circle cx="24" cy="11.2" r="1" fill="#f2c230"/><path d="M16 15v3" stroke="#a8800f" stroke-width="1.6"/><path d="M10.5 26Q10.5 18 16 18Q21.5 18 21.5 26Z" fill="#f2c230"/><rect x="9.5" y="25" width="13" height="2.4" rx="1.2" fill="#d9a91d"/><circle cx="16" cy="28.4" r="1.6" fill="#6b5410"/><path d="M13 21q1-1.6 2.6-1.8" stroke="#fff6c8" stroke-width="1.2" fill="none" stroke-linecap="round"/>'
,
 '<path d="M16 9.5C18.5 5.8 29 5.2 29.3 11.2C29.6 16.8 22.8 20.2 16 19.7C9.2 20.2 2.4 16.8 2.7 11.2C3 5.2 13.5 5.8 16 9.5Z" fill="#f48fb1" stroke="#d9487d" stroke-width="1"/><path d="M5 10.5C5.6 8.2 9.2 7.6 11.8 8.9" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".75"/><path d="M10.2 12.5H21.8V21Q21.8 27 16 27Q10.2 27 10.2 21Z" fill="none" stroke="#9e1450" stroke-width="3.4" stroke-linejoin="round"/><path d="M10.2 12.5H21.8V21Q21.8 27 16 27Q10.2 27 10.2 21Z" fill="none" stroke="#d81b60" stroke-width="2" stroke-linejoin="round"/><circle cx="16" cy="12.8" r="4.8" fill="#e91e63" stroke="#ad1457" stroke-width=".9"/><ellipse cx="14.4" cy="11" rx="1.9" ry="1.1" fill="#fff" opacity=".55"/>',
 '<path d="M8 24C6 22.5 1.5 19 1.5 14.5C1.5 11 4.2 9.6 6.3 10.2C7.3 10.5 7.9 11.4 8 12.6C8.1 11.4 8.7 10.5 9.7 10.2C11.8 9.6 14.5 11 14.5 14.5C14.5 19 10 22.5 8 24Z" fill="#ff5c9a" fill-opacity=".6" stroke="#d81b60" stroke-width="1.6" stroke-linejoin="round"/><path d="M24 24C22 22.5 17.5 19 17.5 14.5C17.5 11 20.2 9.6 22.3 10.2C23.3 10.5 23.9 11.4 24 12.6C24.1 11.4 24.7 10.5 25.7 10.2C27.8 9.6 30.5 11 30.5 14.5C30.5 19 26 22.5 24 24Z" fill="#ff5c9a" fill-opacity=".6" stroke="#d81b60" stroke-width="1.6" stroke-linejoin="round"/><path d="M14.5 14q1.5-1.4 3 0" fill="none" stroke="#d81b60" stroke-width="1.6"/>',
 '<path d="M13 21Q5 27 1.5 24Q6 18 13 21Z" fill="#3fae5a"/><g transform="translate(17 14)"><ellipse cx="0" cy="-6.4" rx="4.6" ry="6.4" fill="#ff8fb8" stroke="#ec5d93" stroke-width="1" transform="rotate(0)"/><ellipse cx="0" cy="-6.4" rx="4.6" ry="6.4" fill="#ff8fb8" stroke="#ec5d93" stroke-width="1" transform="rotate(72)"/><ellipse cx="0" cy="-6.4" rx="4.6" ry="6.4" fill="#ff8fb8" stroke="#ec5d93" stroke-width="1" transform="rotate(144)"/><ellipse cx="0" cy="-6.4" rx="4.6" ry="6.4" fill="#ff8fb8" stroke="#ec5d93" stroke-width="1" transform="rotate(216)"/><ellipse cx="0" cy="-6.4" rx="4.6" ry="6.4" fill="#ff8fb8" stroke="#ec5d93" stroke-width="1" transform="rotate(288)"/><circle r="4" fill="#ffd23f" stroke="#e0a800" stroke-width="1"/></g>'];
const sgIco=i=>`<svg class="sg-ic" viewBox="0 0 32 32" aria-hidden="true" focusable="false">${SG_ACC_ICO[i]||""}</svg>`;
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
// Gatinho "fofinho" (nov/2026): só o desenho mudou. As opções salvas (fur, pat, eye, acc, clo, bg) continuam as mesmas,
// então quem já montou o gato vê o mesmo gato, com o traço novo.
// fundo-bandeira do gatinho (viewBox 200x200). A interssexo tem o anel no meio: com o gato na frente, vira uma auréola.
const BG_FUNDOS=8; // os 8 primeiros fundos são degradês; daí em diante, bandeiras do orgulho
function bandeiraSVG(f){
  if(f.t==="intersexo")return`<rect width="200" height="200" fill="#ffd800"/><circle cx="100" cy="92" r="74" fill="none" stroke="#7902aa" stroke-width="16"/>`;
  if(f.t==="progress"){const r=["#e40303","#ff8c00","#ffed00","#008026","#24408e","#732982"],v=["#000000","#784f17","#5bcefa","#f5a9b8","#ffffff"];
    let s=r.map((c,i)=>`<rect y="${(i*200/6).toFixed(2)}" width="200" height="${(200/6+.6).toFixed(2)}" fill="${c}"/>`).join("");
    // a seta da Progress Pride: cinco chevrons saindo da esquerda (de fora para dentro: preto, marrom, azul, rosa, branco)
    v.forEach((c,i)=>{const x=96-i*16;s+=`<path d="M0 ${-4} L${x-100+4} -4 L${x} 100 L${x-100+4} 204 L0 204Z" fill="${c}"/>`});
    return s}
  const L=f.l,h=200/L.length;return L.map((c,i)=>`<rect y="${(i*h).toFixed(2)}" width="200" height="${(h+.6).toFixed(2)}" fill="${c}"/>`).join("");
}
function catSVG(o){
  const sph=o.fur===SPHYNX,id="g"+(sgN++);
  const fur=sph?"#efb6c4":SG.fur[o.fur][1],eyes=[SG.eye[o.eye][1],SG.eye[o.eye][2]||SG.eye[o.eye][1]],bg=SG.bg[o.bg][1],bgF=SG.bg[o.bg][2],clo=o.clo,acc=o.acc,pat=sph?0:o.pat;
  const claro=lumHex(fur)>.55;
  const ln="",lnS=""; // sem contorno (estilo Fofinho)
  const dk=claro?"rgba(80,60,40,.30)":"rgba(0,0,0,.30)";
  const furL=mixHex(fur,"#ffffff",claro?.35:.22),furD=mixHex(fur,"#000000",.18);
  const inner=sph?"#e58aa1":"#f3a7b5";
  let s=`<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs>
   <radialGradient id="${id}" cx="50%" cy="30%" r="80%"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></radialGradient>
   <radialGradient id="${id}h" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="${furL}"/><stop offset="1" stop-color="${fur}"/></radialGradient>
   <pattern id="${id}p" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 6H12M6 0V12" stroke="#00000055" stroke-width="2"/></pattern>
   <pattern id="${id}l" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="5" fill="#1f3a7a"/></pattern>
   <pattern id="${id}t" width="10" height="9" patternUnits="userSpaceOnUse"><path d="M0 2L2.5 6L5 2L7.5 6L10 2" stroke="#ffffff40" stroke-width="1.6" fill="none"/></pattern>
   <radialGradient id="${id}s" cx="50%" cy="62%" r="42%"><stop offset="0" stop-color="${mixHex(fur,"#2a1a12",.62)}"/><stop offset=".65" stop-color="${mixHex(fur,"#2a1a12",.45)}" stop-opacity=".7"/><stop offset="1" stop-color="${fur}" stop-opacity="0"/></radialGradient></defs>
   <radialGradient id="${id}v" cx="50%" cy="42%" r="75%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient>
   ${bgF?`${bandeiraSVG(bgF)}<rect width="200" height="200" fill="url(#${id}v)"/>`:`<rect width="200" height="200" fill="url(#${id})"/>`}`;
  const skin=`url(#${id}h)`;
  // corpo (ombros) + roupa
  const corpo="M34 205Q36 156 76 146L124 146Q164 156 166 205Z";
  s+=`<path d="${corpo}" fill="${fur}" ${ln}/>`;
  const cc=SG.clo[clo][1],gola="M34 205Q36 156 76 146Q100 168 124 146Q164 156 166 205Z";
  if(clo===0) s+=`<path d="${gola}" fill="${cc}" ${ln}/><path d="M64 152Q100 178 136 152" stroke="#2b2b38" stroke-width="7" fill="none"/><path d="M93 168v24M107 168v24" stroke="#ddd" stroke-width="2" stroke-linecap="round"/>`;
  else if(clo===1) s+=`<path d="${gola}" fill="${cc}" ${ln}/><path d="M80 148Q100 164 120 148" stroke="#bbb" stroke-width="3" fill="none"/>`;
  else if(clo===2) s+=`<path d="M34 205Q36 156 76 146L100 172L124 146Q164 156 166 205Z" fill="${cc}" ${ln}/><path d="M100 172V205M76 146L90 178M124 146L110 178" stroke="#25497c" stroke-width="2.5"/>`;
  else if(clo===3) s+=`<path d="${gola}" fill="${cc}" ${ln}/><path d="M76 152Q100 168 124 152" stroke="#a99f88" stroke-width="6" fill="none"/>`;
  else if(clo===4) s+=`<path d="${gola}" fill="${cc}" ${ln}/><path d="M100 162V205" stroke="#2c3a20" stroke-width="3"/><path d="M66 150Q100 168 134 150" stroke="#d98a2a" stroke-width="6" fill="none"/>`;
  else if(clo===5) s+=`<path d="${gola}" fill="${cc}" ${ln}/><path d="${gola}" fill="url(#${id}p)"/><path d="M84 150L100 168L116 150" stroke="#7a1218" stroke-width="3" fill="none"/>`;
  else if(clo===6) s+=`<path d="M72 148L78 205M128 148L122 205" stroke="${cc}" stroke-width="10"/>`;
  else if(clo===8) s+=`<path d="${gola}" fill="${cc}" ${ln}/><path d="M84 150L100 168L116 150" stroke="#1e9a4a" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="M40 196Q44 170 60 160M160 196Q156 170 140 160" stroke="#1e9a4a" stroke-width="4" fill="none"/>`;
  else if(clo===9) s+=`<path d="${gola}" fill="${cc}" ${ln}/><clipPath id="${id}g"><path d="${gola}"/></clipPath><g clip-path="url(#${id}g)">${[[58,172,"#ffd23f"],[86,190,"#ff6b8a"],[120,176,"#ffd23f"],[148,192,"#ff6b8a"],[70,200,"#fff3b0"],[136,160,"#fff3b0"]].map(([x,y,c])=>`<g fill="${c}"><circle cx="${x-5}" cy="${y}" r="5"/><circle cx="${x+5}" cy="${y}" r="5"/><circle cx="${x}" cy="${y-5}" r="5"/><circle cx="${x}" cy="${y+5}" r="5"/></g><circle cx="${x}" cy="${y}" r="3" fill="#c2410c"/>`).join("")}<path d="M50 160l10 8M150 168l-8 10M104 200l10-4" stroke="#0d6b4a" stroke-width="4" stroke-linecap="round"/></g><path d="M84 148L100 166L116 148" stroke="#137a78" stroke-width="3" fill="none"/>`;
  else if(clo===10) s+=`<path d="${gola}" fill="${cc}" ${ln}/><path d="M82 148L100 192L118 148Z" fill="#fff"/><path d="M96 156h8l2 26-6 8-6-8z" fill="#b3262d"/><path d="M76 146L100 192M124 146L100 192" stroke="#1a1d26" stroke-width="4"/><circle cx="100" cy="199" r="2.2" fill="#c8ccd6"/>`;
  else if(clo===11) s+=`<path d="${gola}" fill="${cc}" ${ln}/><path d="${gola}" fill="url(#${id}l)"/><path d="M80 148Q100 162 120 148" stroke="#1f3a7a" stroke-width="4" fill="none"/>`;
  else if(clo===12) s+=`<path d="M30 205Q32 152 74 143Q100 160 126 143Q168 152 170 205Z" fill="${cc}" ${ln}/><g stroke="#a8361b" stroke-width="2.4" fill="none"><path d="M36 176Q100 168 164 176M33 192Q100 184 167 192M48 160Q100 154 152 160"/></g><path d="M100 160V205" stroke="#5a1a0c" stroke-width="3"/><path d="M70 146Q100 162 130 146" stroke="#c4441f" stroke-width="7" fill="none"/>`;
  else if(clo===13) s+=`<path d="${gola}" fill="${cc}" ${ln}/><path d="${gola}" fill="url(#${id}t)"/><path d="M72 150Q100 170 128 150" stroke="#5c3a82" stroke-width="8" fill="none"/><path d="M76 151Q100 168 124 151" stroke="#9a72c8" stroke-width="2" fill="none" stroke-dasharray="2 3"/>`;
  else if(clo===14) s+=`<path d="${gola}" fill="${cc}" ${ln}/><path d="M86 152L100 176L114 152Z" fill="#e9e4da"/><path d="M76 146L94 176L86 205M124 146L106 176L114 205" fill="none" stroke="#3e271b" stroke-width="3" stroke-linejoin="round"/><path d="M76 146Q70 160 84 170L94 176M124 146Q130 160 116 170L106 176" fill="#6e4a36" stroke="#3e271b" stroke-width="2"/><path d="M103 178V205" stroke="#c9c2b4" stroke-width="2" stroke-dasharray="2.4 2"/><path d="M48 180Q60 168 70 168M152 180Q140 168 130 168" stroke="#7a5440" stroke-width="2.4" fill="none" opacity=".8"/><circle cx="103" cy="181" r="2" fill="#d9d2c4"/>`;
  if(acc===6) s+=`<path d="M64 140Q100 152 136 140L100 184Z" fill="#d6282f" ${lnS}/><circle cx="90" cy="152" r="2" fill="#fff"/><circle cx="108" cy="152" r="2" fill="#fff"/><circle cx="99" cy="166" r="2" fill="#fff"/>`;
  if(acc===13) s+=`<path d="M100 152L80 141Q76 152 80 163Z" fill="#c21f3a"/><path d="M100 152L120 141Q124 152 120 163Z" fill="#c21f3a"/><rect x="94" y="146" width="12" height="12" rx="4" fill="#9a1830"/>`;
  if(acc===17) s+=`<path d="M64 146Q100 160 136 146" stroke="#d6282f" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="100" cy="162" r="7.5" fill="#f2c230"/><path d="M93 161h14" stroke="#b8901a" stroke-width="1.6"/><circle cx="100" cy="165" r="1.8" fill="#6b5410"/><circle cx="97" cy="158" r="2" fill="#fff" opacity=".7"/>`;
  // orelhas
  if(sph){
    s+=`<path d="M56 86Q40 40 36 12Q70 26 104 52Z" fill="${fur}" ${ln}/><path d="M144 86Q160 40 164 12Q130 26 96 52Z" fill="${fur}" ${ln}/>
     <path d="M62 74Q50 44 48 26Q72 38 92 54Z" fill="${inner}"/><path d="M138 74Q150 44 152 26Q128 38 108 54Z" fill="${inner}"/>`;
  }else{
    const e=pat===4?"#4b3a30":pat===7?mixHex(fur,"#2a1a12",.55):pat===5?"#2a1d17":fur;
    s+=`<path d="M50 84Q44 40 56 24Q66 18 100 54Z" fill="${e}" ${ln}/><path d="M150 84Q156 40 144 24Q134 18 100 54Z" fill="${e}" ${ln}/>
     <path d="M60 70Q56 44 62 34Q70 32 88 54Z" fill="${inner}"/><path d="M140 70Q144 44 138 34Q130 32 112 54Z" fill="${inner}"/>`;
    s+=`<path d="M62 40l4 9M68 36l3 9M138 40l-4 9M132 36l-3 9" stroke="${furL}" stroke-width="2" stroke-linecap="round" opacity=".9"/>`;
  }
  // cabeça (bochechas mais largas: "mochi")
  const cab="M100 50C140 50 158 74 158 100C158 112 162 120 156 128C148 142 126 150 100 150C74 150 52 142 44 128C38 120 42 112 42 100C42 74 60 50 100 50Z";
  s+=`<path d="${cab}" fill="${skin}" ${ln}/>`;
  s+=`<clipPath id="${id}c"><path d="${cab}"/></clipPath><g clip-path="url(#${id}c)">`;
  if(pat===1) s+=`<g stroke="${dk}" stroke-width="5" stroke-linecap="round" fill="none"><path d="M100 52v14M88 54q2 8 4 13M112 54q-2 8-4 13M42 98q10-1 16 3M42 110q10 0 15 3M158 98q-10-1-16 3M158 110q-10 0-15 3"/></g>`;
  if(pat===2) s+=`<g fill="${dk}"><ellipse cx="68" cy="70" rx="9" ry="7"/><ellipse cx="134" cy="72" rx="8" ry="6"/><circle cx="52" cy="108" r="7"/><circle cx="150" cy="104" r="6"/></g>`;
  if(pat===3) s+=`<path d="M100 50Q90 76 92 98L108 98Q110 76 100 50Z" fill="#f6f2ea"/><ellipse cx="100" cy="128" rx="34" ry="24" fill="#f6f2ea"/>`;
  if(pat===4) s+=`<ellipse cx="100" cy="104" rx="40" ry="30" fill="#4b3a30" opacity=".55"/>`;
  if(pat===5) s+=`<g><path d="M44 70Q66 52 86 58Q80 80 62 86Q48 88 44 70Z" fill="#2a1d17" opacity=".85"/><path d="M118 56Q146 58 156 86Q140 92 126 80Q114 70 118 56Z" fill="#d9731f" opacity=".9"/><path d="M40 112Q52 104 64 116Q56 132 42 128Z" fill="#d9731f" opacity=".85"/><path d="M138 112Q156 106 160 122Q150 136 140 128Z" fill="#2a1d17" opacity=".85"/><path d="M96 52Q104 62 100 74Q94 64 96 52Z" fill="#d9731f" opacity=".8"/></g>`;
  if(pat===6) s+=`<path d="M100 50Q90 76 92 98L108 98Q110 76 100 50Z" fill="#f6f2ea"/><ellipse cx="100" cy="128" rx="34" ry="24" fill="#f6f2ea"/><path d="M44 66Q64 50 86 56Q82 78 64 84Q48 84 44 66Z" fill="#d9731f"/><path d="M116 56Q144 56 156 82Q138 90 126 78Q114 68 116 56Z" fill="#2a1d17"/>`;
  if(pat===7) s+=`<ellipse cx="100" cy="112" rx="46" ry="38" fill="url(#${id}s)"/>`;
  if(sph) s+=`<g stroke="#d48a9f" stroke-width="2.2" fill="none" stroke-linecap="round"><path d="M82 62Q100 55 118 62"/><path d="M86 70Q100 65 114 70"/><path d="M92 77Q100 74 108 77"/></g>`;
  s+=`</g>`;
  if(pat===8){const t=furL;s+=`<path d="M46 112L30 116L42 122L28 130L44 132L34 140L52 138Q46 128 46 112Z" fill="${fur}"/><path d="M154 112L170 116L158 122L172 130L156 132L166 140L148 138Q154 128 154 112Z" fill="${fur}"/><path d="M70 146L76 158L84 148L92 162L100 150L108 162L116 148L124 158L130 146Q100 156 70 146Z" fill="${t}"/><path d="M58 30l-4-10M64 28l2-11M142 30l4-10M136 28l-2-11" stroke="${fur}" stroke-width="3" stroke-linecap="round"/>`}
  // focinho claro
  if(!sph&&pat!==3&&pat!==6) s+=`<ellipse cx="100" cy="124" rx="22" ry="14" fill="#fff" opacity="${claro?.35:.22}"/>`;
  // bochechas rosadas
  s+=`<ellipse cx="66" cy="122" rx="10" ry="6" fill="#ff7a9a" opacity=".38"/><ellipse cx="134" cy="122" rx="10" ry="6" fill="#ff7a9a" opacity=".38"/>`;
  // olhos
  const OY=102,OX=[76,124];
  OX.forEach((x,i)=>{const eye=eyes[i];
    s+=`<ellipse cx="${x}" cy="${OY}" rx="13" ry="14" fill="#fff"/><ellipse cx="${x}" cy="${OY+1}" rx="11" ry="12.5" fill="${eye}"/>
       <ellipse cx="${x}" cy="${OY+2}" rx="6.5" ry="9" fill="#14101a"/><circle cx="${x-4}" cy="${OY-5}" r="4" fill="#fff"/><circle cx="${x+4}" cy="${OY+5.5}" r="1.8" fill="#fff" opacity=".9"/>
       <path d="M${x-13} ${OY-8}Q${x} ${OY-18} ${x+13} ${OY-8}" stroke="${furD}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".5"/>`;
  });
  // nariz e boquinha em "w"
  s+=`<path d="M94.5 116q5.5-2.5 11 0q-1.5 5-5.5 6.5q-4-1.5-5.5-6.5z" fill="#ef8ea0"/>
   <path d="M100 122.5v3M100 125.5q-4 5-9 1.5M100 125.5q4 5 9 1.5" stroke="#4a2f34" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  // bigodes
  if(!sph){const w=claro?"#7a6a5a":"#ffffff";s+=`<g stroke="${w}" stroke-opacity=".75" stroke-width="1.6" stroke-linecap="round" fill="none"><path d="M70 122Q54 118 38 120M70 127Q55 128 40 134M130 122Q146 118 162 120M130 127Q145 128 160 134"/></g>`}
  // acessórios (posições dos olhos novas)
  if(acc===1) s+=`<g fill="none" stroke="#2a2a30" stroke-width="3.2"><circle cx="76" cy="102" r="16"/><circle cx="124" cy="102" r="16"/><path d="M92 100q8-5 16 0M60 98L46 92M140 98L154 92"/></g>`;
  if(acc===2) s+=`<g fill="#0c0c12"><rect x="57" y="90" width="38" height="24" rx="10"/><rect x="105" y="90" width="38" height="24" rx="10"/></g><path d="M95 96h10M57 96L45 90M143 96L155 90" stroke="#0c0c12" stroke-width="3.2"/><path d="M64 97h12M112 97h12" stroke="#fff" stroke-opacity=".45" stroke-width="2.4" stroke-linecap="round"/>`;
  if(acc===3) s+=`<path d="M50 72Q52 26 100 26Q148 26 150 72Q100 58 50 72Z" fill="#2d5bd1" ${lnS}/><path d="M50 70Q100 56 150 70Q172 74 178 82Q122 68 50 76Z" fill="#1c3f9c" ${lnS}/><circle cx="100" cy="26" r="4.5" fill="#1c3f9c"/>`;
  if(acc===4) s+=`<path d="M48 76Q50 22 100 22Q150 22 152 76Q100 62 48 76Z" fill="#c8402f" ${lnS}/><rect x="46" y="66" width="108" height="15" rx="7.5" fill="#9e2e20" ${lnS}/><circle cx="100" cy="18" r="8" fill="#eee" ${lnS}/>`;
  // fone: arco cinza-grafite com brilho, almofada no topo e conchas arredondadas com aro azul (sem contorno preto)
  if(acc===5) s+=`<path d="M45 104Q37 26 100 26Q163 26 155 104" stroke="#4b5160" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M48 92Q44 34 100 32Q156 34 152 92" stroke="#8b93a6" stroke-width="1.6" fill="none" opacity=".8"/>
   <rect x="80" y="22" width="40" height="9" rx="4.5" fill="#646b7c"/><rect x="84" y="23.5" width="32" height="2.4" rx="1.2" fill="#a3abbd" opacity=".7"/>
   ${[[31,1],[149,-1]].map(([x])=>`<rect x="${x}" y="86" width="20" height="38" rx="10" fill="#5b6273"/><rect x="${x+2.5}" y="89" width="15" height="32" rx="7.5" fill="#3d8bff"/><rect x="${x+5}" y="92" width="10" height="26" rx="5" fill="#2f3542"/><rect x="${x+4}" y="88.5" width="4" height="12" rx="2" fill="#fff" opacity=".35"/>`).join("")}`;
  if(acc===7) s+=`<path d="M70 150Q100 180 130 150" stroke="#f0c040" stroke-width="5" fill="none" stroke-dasharray="7 3"/>`;
  if(acc===8) s+=`<circle cx="124" cy="102" r="17" fill="#ffffff14" stroke="#d4a82a" stroke-width="3"/><path d="M140 114Q148 146 136 176" stroke="#d4a82a" stroke-width="1.8" fill="none"/>`;
  if(acc===9) s+=`<path d="M48 74Q100 56 152 74" stroke="#f4f4f4" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M54 76Q100 62 146 76Q144 92 100 90Q56 92 54 76Z" fill="#19c29a" opacity=".85"/><path d="M62 80Q100 70 138 80" stroke="#fff" stroke-opacity=".5" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  if(acc===10) s+=`<path d="M130 80Q138 83 139 93" stroke="#c3cad4" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="130" cy="80" r="4" fill="#eef1f5" stroke="#7d8591" stroke-width="1.2"/><circle cx="139" cy="93" r="4" fill="#eef1f5" stroke="#7d8591" stroke-width="1.2"/><circle cx="128.8" cy="78.8" r="1.3" fill="#fff"/><circle cx="137.8" cy="91.8" r="1.3" fill="#fff"/>`;
  if(acc===11) s+=`<g transform="rotate(-18 136 54)"><path d="M136 54L112 40Q106 54 112 68Z" fill="#ff4fa3"/><path d="M136 54L160 40Q166 54 160 68Z" fill="#ff4fa3"/><path d="M118 46L128 54M154 46L144 54" stroke="#c22f7a" stroke-width="2"/><circle cx="136" cy="54" r="6.5" fill="#e0338c"/></g>`;
  if(acc===12) s+=`<path d="M66 60L62 28L82 44L100 20L118 44L138 28L134 60Q100 52 66 60Z" fill="#f4c430" stroke="#c9971a" stroke-width="2" stroke-linejoin="round"/><circle cx="100" cy="46" r="4.5" fill="#e0245e"/><circle cx="80" cy="52" r="3.2" fill="#2f8cff"/><circle cx="120" cy="52" r="3.2" fill="#19c29a"/><circle cx="62" cy="28" r="3" fill="#f4c430"/><circle cx="100" cy="20" r="3.4" fill="#f4c430"/><circle cx="138" cy="28" r="3" fill="#f4c430"/>`;
  if(acc===14) s+=`<rect x="68" y="2" width="64" height="56" rx="5" fill="#17171d"/><rect x="68" y="42" width="64" height="11" fill="#b3262d"/><ellipse cx="100" cy="60" rx="52" ry="9" fill="#24242c"/><path d="M76 8v34" stroke="#ffffff22" stroke-width="5"/>`;
  // brinco de argola: atravessa a borda de fora de cada orelha (perto da base), pendurado para baixo
  // a argola entra pela orelha (furo na parte de cima, dentro da orelha) e pendura para fora/baixo
  if(acc===15) s+=[[49.5,1],[150.5,-1]].map(([x,d])=>`<circle cx="${x+3.4*d}" cy="44.5" r="1.5" fill="#7a5a10" opacity=".45"/><circle cx="${x}" cy="51" r="6.6" fill="none" stroke="#b8860b" stroke-width="3.4"/><circle cx="${x}" cy="51" r="6.6" fill="none" stroke="#f5c842" stroke-width="2"/><path d="M${x-5*d} 50q.6-3.6 3.6-5" fill="none" stroke="#fff6c8" stroke-width="1.1" stroke-linecap="round"/>`).join("");
  if(acc===16) s+=`<rect x="56" y="88" width="40" height="27" rx="3" fill="#ff2d3d" fill-opacity=".55" stroke="#f6f6f6" stroke-width="4"/><rect x="104" y="88" width="40" height="27" rx="3" fill="#22d3ee" fill-opacity=".55" stroke="#f6f6f6" stroke-width="4"/><path d="M96 96h8M56 94L44 88M144 94L156 88" stroke="#f6f6f6" stroke-width="4"/>`;
  // óculos de coração (19): lentes rosa translúcidas em forma de coração, aro vermelho, ponte e hastes
  if(acc===19) s+=`<g stroke-linejoin="round">${[76,124].map(x=>`<path d="M${x} 115C${x-4} 112 ${x-17} 104 ${x-17} 96C${x-17} 89 ${x-11} 86 ${x-6} 87C${x-3} 88 ${x-1} 90 ${x} 93C${x+1} 90 ${x+3} 88 ${x+6} 87C${x+11} 86 ${x+17} 89 ${x+17} 96C${x+17} 104 ${x+4} 112 ${x} 115Z" fill="#ff5c9a" fill-opacity=".55" stroke="#d81b60" stroke-width="3"/><path d="M${x-12} 93q2-4 6-4" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>`).join("")}<path d="M93 95q7-4 14 0" fill="none" stroke="#d81b60" stroke-width="3" stroke-linecap="round"/><path d="M59 95L46 90M141 95L154 90" stroke="#d81b60" stroke-width="3" stroke-linecap="round"/></g>`;
  // flor na orelha (20): flor de cinco pétalas rosa com miolo amarelo e uma folhinha, na base da orelha direita
  if(acc===20) s+=`<g transform="translate(140 62) rotate(-12)"><path d="M-3 8Q-14 16 -20 12Q-14 4 -3 8Z" fill="#3fae5a"/><path d="M-3 8Q-12 10 -18 11" stroke="#2c8a45" stroke-width="1" fill="none"/>${[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-8.5" rx="6" ry="8.5" fill="#ff8fb8" stroke="#ec5d93" stroke-width="1.2" transform="rotate(${a})"/>`).join("")}<circle r="5.2" fill="#ffd23f" stroke="#e0a800" stroke-width="1.2"/><circle cx="-1.5" cy="-1.5" r="1.6" fill="#fff6b0"/></g>`;
  // chupeta (18): escudo em forma de coração rosa, argola em "D" saindo do botão (na frente do escudo) e botão grande por cima
  if(acc===18) s+=`<g stroke-linejoin="round" stroke-linecap="round">
   <path d="M100 120.5C105 113 125 112 125.5 123.5C126 134 113 140.5 100 139.5C87 140.5 74 134 74.5 123.5C75 112 95 113 100 120.5Z" fill="#f48fb1" stroke="#d9487d" stroke-width="1.6"/>
   <path d="M76.5 127C80 136 92 139.5 100 139C108 139.5 120 136 123.5 127C120 133 110 136 100 135.5C90 136 80 133 76.5 127Z" fill="#e8739a"/>
   <path d="M80 121C81 116.5 88 115.5 93 118" fill="none" stroke="#fff" stroke-width="2.2" opacity=".7"/><path d="M116.5 117.5q4 1 5.5 4.5" fill="none" stroke="#fff" stroke-width="1.8" opacity=".6"/>
   <path d="M86.5 125.5H113.5V140Q113.5 151.5 100 151.5Q86.5 151.5 86.5 140Z" fill="none" stroke="#9e1450" stroke-width="5.4"/>
   <path d="M86.5 125.5H113.5V140Q113.5 151.5 100 151.5Q86.5 151.5 86.5 140Z" fill="none" stroke="#d81b60" stroke-width="3.4"/>
   <path d="M88.8 140q.4 8 7.5 9" fill="none" stroke="#ff8ab4" stroke-width="1.2" opacity=".8"/>
   <circle cx="100" cy="126.5" r="8.6" fill="#e91e63" stroke="#ad1457" stroke-width="1.4"/>
   <ellipse cx="97" cy="123.2" rx="3.4" ry="2" fill="#fff" opacity=".55" transform="rotate(-25 97 123.2)"/>
  </g>`;
  return s+"</svg>";
}

const rnd=n=>Math.floor(Math.random()*n);
let sgO={fur:0,pat:1,eye:0,acc:0,clo:0,bg:0},sgTab=0;
const SG_TABS=["Pelo","Acessórios","Roupa","Fundo"];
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
  if(sgTab===0){
    h+=`<h5>COR DO PELO</h5><div class="sg-row">${SG.fur.map((f,i)=>`<button type="button" class="sg-o${sel('fur',i)}" title="${f[0]}" aria-label="Pelo ${f[0]}" ${pr('fur',i)} onclick="sgSet('fur',${i})"><i style="background:${f[1]}"></i></button>`).join("")}</div>`;
    const sph=sgO.fur===SPHYNX;
    h+=`<h5>PADRÃO${sph?'<em>Sphynx não tem pelo, então não tem padrão</em>':''}</h5><div class="sg-row">${SG.pat.map((p,i)=>`<button type="button" class="sg-o sq${sph?'':sel('pat',i)}" ${sph?'disabled':''} aria-pressed="${!sph&&sgO.pat===i}" onclick="sgSet('pat',${i})">${p}</button>`).join("")}</div>`;
    h+=`<h5>COR DOS OLHOS</h5><div class="sg-row">${SG.eye.map((f,i)=>`<button type="button" class="sg-o${sel('eye',i)}" title="${f[0]}" aria-label="Olhos ${f[0]}" ${pr('eye',i)} onclick="sgSet('eye',${i})"><i style="background:${f[2]?`linear-gradient(90deg,${f[1]} 50%,${f[2]} 50%)`:f[1]}"></i></button>`).join("")}</div>`;
  }
  if(sgTab===1) h+=`<h5>ACESSÓRIOS (OPCIONAL)</h5><div class="sg-row sg-grade">${SG.acc.map((a,i)=>`<button type="button" class="sg-o sq${sel('acc',i)}" ${pr('acc',i)} onclick="sgSet('acc',${i})">${sgIco(i)}${a[0]}</button>`).join("")}</div>`;
  if(sgTab===2) h+=`<h5>ROUPA (OPCIONAL)</h5><div class="sg-row sg-grade">${SG.clo.map((c,i)=>[c,i]).sort((a,b)=>(a[1]===7)-(b[1]===7)).map(([c,i])=>`<button type="button" class="sg-o sq${sel('clo',i)}" ${pr('clo',i)} onclick="sgSet('clo',${i})"><i style="background:${c[1]==='#0000'?'#222':c[1]};width:26px;height:26px;margin-bottom:4px"></i>${c[0]}</button>`).join("")}</div>`;
  if(sgTab===3) h+=`<h5>FUNDO</h5><div class="sg-row">${SG.bg.slice(0,BG_FUNDOS).map((b,i)=>`<button type="button" class="sg-o${sel('bg',i)}" title="${b[0]}" aria-label="Fundo ${b[0]}" ${pr('bg',i)} onclick="sgSet('bg',${i})"><i style="background:radial-gradient(circle at 35% 30%,${b[1][0]},${b[1][1]})"></i></button>`).join("")}</div>`
    +`<h5>ORGULHO LGBTQIAPN+</h5><div class="sg-row sg-bandeiras">${SG.bg.map((b,i)=>[b,i]).slice(BG_FUNDOS).map(([b,i])=>`<span class="sg-band"><button type="button" class="sg-o${sel('bg',i)}" title="${b[0]}" aria-label="Fundo ${b[0]}" ${pr('bg',i)} onclick="sgSet('bg',${i})"><i class="sg-flag"><svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">${bandeiraSVG(b[2])}</svg></i></button><span class="sg-band-n" aria-hidden="true" onclick="this.previousElementSibling.click()">${((n)=>n.charAt(0).toUpperCase()+n.slice(1))(b[0].replace(/^Bandeira /,"")).replace(/-/g,"\u2011")}</span></span>`).join("")}</div>`;
  opts0.innerHTML=h;
  // ícones dos acessórios no mesmo tamanho: cada desenho ocupa a área dele de um jeito, então o viewBox é ajustado ao desenho
  opts0.querySelectorAll(".sg-grade svg.sg-ic").forEach(sv=>{try{const b=sv.getBBox();if(!b.width||!b.height)return;const l=Math.max(b.width,b.height)+3,cx=b.x+b.width/2,cy=b.y+b.height/2;sv.setAttribute("viewBox",`${(cx-l/2).toFixed(1)} ${(cy-l/2).toFixed(1)} ${l.toFixed(1)} ${l.toFixed(1)}`)}catch(e){}});
  if(focoAba>=0){const b=tabs0.children[focoAba];b&&b.focus({preventScroll:true})}
  else if(focoOpt>=0){const b=opts0.querySelectorAll(".sg-o")[focoOpt];b&&b.focus({preventScroll:true})}
}
function sgSet(k,i){sgO[k]=i;sgRender()}
function sgShuffle(){sgO={fur:rnd(SG.fur.length),pat:rnd(SG.pat.length),eye:rnd(SG.eye.length),acc:rnd(SG.acc.length),clo:rnd(SG.clo.length),bg:rnd(SG.bg.length)};sgRender()}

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
  ECO.convidado=true;ECO.pronto=false;SESSAO=null;
  renderWallet();updateAccount();renderSub();
  if(typeof onConvidado==="function")onConvidado();
}
// aviso "Entre para <ação>" com atalho para o login (abre o diálogo de login)
function avisoLogin(acao){
  toast(`Entre para ${acao}.`,3200);
  openLogin(`Entre para ${acao}.`);
}
let economiaEmCurso=false;
// sem conexão com o servidor: faixa fina embaixo, no centro (não cobre o menu nem a página) que tenta de novo sozinha, cada vez esperando um
// pouco mais (5s, 10s, 20s, 30s...). Volta na hora quando a internet do aparelho volta. Some quando o servidor responde.
let ecoRetry=0,ecoTentativa=0;
function avisoEconomiaOff(on){
  let b=document.getElementById("ecooff");
  clearTimeout(ecoRetry);
  if(!on){ecoTentativa=0;if(b){b.classList.add("sai");setTimeout(()=>b.remove(),260)}return}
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
    let visita=null;
    try{visita=await Api.visita()}catch(e){if(e&&e.status===401)return} // a visita do dia não derruba a tela se falhar
    await atualizarCarteira();
    ECO.indisponivel=false;avisoEconomiaOff(false);
    renderWallet();avisoLoginDiario(visita);
    // cadastro_completo=false: abre o criador de gato (pode fechar; reabre no próximo carregamento até salvar)
    if(SESSAO.usuario&&SESSAO.usuario.cadastro_completo===false)openSignup();
    if(typeof onEconomiaPronta==="function")await onEconomiaPronta();
  }catch(e){
    if(e&&e.status===401)return;
    ECO.indisponivel=true;renderWallet();avisoEconomiaOff(true);
  }finally{economiaEmCurso=false;novidadesAuto()}
}

// ---- "Boas novas" (pop-up) e "Novidades" (lista do rodapé): boas-novas.js + .css, carregados só na hora ----
// Para anunciar algo: ponha a linha aqui (a mais nova em cima) e o texto com o desenho em boas-novas.js. Vale para o pop-up e para a lista.
// [chave, dia em que saiu, grande, só para quem tem conta, só se o servidor disser que já existe (tem.<nome> de GET /api/novidades)]
// grande = abre sozinha para quem entra sempre; pequena = só a bolinha no "Novidades". Nunca reaproveite uma chave: fica guardada em quem já viu.
const NOVIDADES=[
  ["tweets","2026-12-27",1,0],["tweets-enviar","2026-12-27",1,0],
  ["app","2026-12-24",1,0],["leve","2026-12-24",0,0],
  ["conquistas-19","2026-12-24",1,1,"conquistas"],["redes","2026-12-24",0,0,"redes"],
  ["versoes","2026-12-23",1,0],["pessoas","2026-12-23",1,0],
  ["jogos","2026-12-22",1,0],["todos","2026-12-22",1,0],["ceu","2026-12-22",0,0],["envios","2026-12-22",0,1],["progresso","2026-12-22",0,1],["sininho","2026-12-22",0,1],
  ["apagar","2026-12-20",0,1],["perfis","2026-12-17",1,1],["conquistas","2026-12-12",1,1],["trocas","2026-12-02",1,1],["moedas","2026-12-02",0,1]];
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
const novidadesDaPessoa=tem=>NOVIDADES.filter(([,dia,,conta,pede])=>dia<=hojeBR()&&(!conta||novUsuario())&&(!pede||tem&&tem[pede]));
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
  const c=u&&d&&d.conta,todas=NOVIDADES.map(x=>x[0]);
  if(u?c&&c.criada>=NOV_ESTREIA&&!vistas.has("tour-conta"):v.novo&&!vistas.has("tour"))
    return{tipo:"tour",telas:!u?NOV_TOUR:vistas.has("tour")?NOV_TOUR_CONTA.filter(k=>!NOV_TOUR.includes(k)):NOV_TOUR_CONTA,marcar:[u?"tour-conta":"tour",...todas],dados:d};
  const ult=u?c&&c.ultima_visita:v.volta;
  if(ult&&diasEntre(ult,h)>=NOV_VOLTA&&!vistas.has("volta-"+ult)){
    const n=(d&&d.dias||[]).filter(x=>x.dia>ult).reduce((t,x)=>t+x.n,0),antes=[...(c&&c.avisos&&c.avisos.length?["fora"]:[]),...(n?["novos"]:[])],fim=u?[]:["volta"];
    const mudou=novidadesDaPessoa(d&&d.tem).filter(([k,dia])=>dia>=ult&&!vistas.has(k)).sort((a,b)=>b[2]-a[2]||(a[1]<b[1]?1:-1)).map(x=>x[0]),telas=[...antes,...mudou.slice(0,NOV_MAX-antes.length-fim.length)];
    if(telas.length)return{tipo:"volta",telas:[...telas,...fim],marcar:["volta-"+ult,...mudou],dados:{...d,desde:ult,total:n}}}
  const L=abre(d&&d.tem).map(x=>x[0]).slice(0,NOV_MAX);
  return L.length?{tipo:"novas",telas:L,marcar:L,dados:d}:null}
// sozinho: só na página inicial e nunca por cima de outra janela, de um vídeo, de quem está digitando, jogando (os jogos no meio da tela) ou clicando
let novEspera=0;
function novidadesAuto(){
  novidadesBolinha();
  if(novEspera||navigator.webdriver||!document.body.classList.contains("home")||ALA||/modo-lista|so-envio/.test(document.documentElement.className))return;
  if(SESSAO&&SESSAO.usuario&&SESSAO.usuario.cadastro_completo===false)return;
  const noJogo=()=>{const j=document.getElementById("jogos"),b=j&&j.getBoundingClientRect();return !!b&&b.height>0&&b.top<innerHeight/2&&b.bottom>innerHeight/2};
  const ocupado=()=>document.hidden||noJogo()||!!document.querySelector(".jg-video,.jg-tela iframe,#pop,#abre")||/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||"")||
    [...document.querySelectorAll('[aria-modal="true"],dialog[open],.modal.open,.nsp-ov.open')].some(e=>e.getClientRects().length);
  novEspera=-1;novidadesEscolher().then(o=>{
    if(!o){novEspera=0;return}
    let livre=0,vezes=0;const mexeu=()=>{livre=0};["pointerdown","keydown"].forEach(k=>addEventListener(k,mexeu,true));
    const para=()=>{clearInterval(novEspera);["pointerdown","keydown"].forEach(k=>removeEventListener(k,mexeu,true))};
    novEspera=setInterval(()=>{if(++vezes>240){para();novEspera=0;return}
      livre=ocupado()?0:livre+1;if(livre<4)return; // 3 segundos seguidos sem nada na frente
      para();carregarBoasNovas().then(b=>{if(ocupado()){novEspera=0;return}NOVV.pop=hojeBR();if(o.tipo!=="novas")delete NOVV.volta;novvSave();b.abrir(o)}).catch(()=>{})},750)}).catch(()=>{novEspera=0})}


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
  const a={dentro,ios,evento:null,
    // dá para oferecer: celular, no navegador, ainda não instalado
    pode:()=>celular&&!dentro&&!embutido&&!v.tem,
    convida:()=>a.pode()&&(ios||!!a.evento)&&(v.dias||0)>=3&&(v.fechou||0)<2&&hoje()>=(v.ate||""),
    dispensou(sozinho){if(!sozinho)return;v.fechou=(v.fechou||0)+1;const d=new Date(Date.now()+30*864e5);v.ate=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).format(d);salvar()},
    instalou(){v.tem=1;salvar();a.evento=null;if(typeof renderSub==="function"&&SUB.length)renderSub()}};
  if(celular&&!dentro&&v.ult!==hoje()){v.ult=hoje();v.dias=Math.min(99,(v.dias||0)+1);salvar()}
  if(dentro){document.documentElement.classList.add("app-ns");if("serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js").catch(()=>{});
    // puxar para atualizar e atualizar ao voltar (app-atualizar.js)
    const s0=[...document.scripts].find(s=>/common\.js(\?|$)/.test(s.src)),s=document.createElement("script");s.src="/app-atualizar.js?v="+(s0&&(/[?&]v=([^&]+)/.exec(s0.src)||[])[1]||"1");document.head.appendChild(s)}
  // o Android avisa que dá para instalar: guardamos para o nosso botão, no lugar da barrinha do navegador (se avisou, não está instalado)
  addEventListener("beforeinstallprompt",e=>{if(!celular)return;e.preventDefault();a.evento=e;if(v.tem){v.tem=0;salvar();if(SUB.length)renderSub()}});
  addEventListener("appinstalled",()=>a.instalou());
  return a})();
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
  if(!APP.dentro)return;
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
    <li>Meme enviado e aprovado: <b>25</b></li>
    <li>Link antigo sugerido e aprovado: <b>5</b></li>
    <li>Completar uma coleção do álbum: <b>100</b></li>
    <li>Assistir até o fim um vídeo de 2021 (Kwai) na linha do tempo: <b>5</b> cada</li></ul></div>
  <div class="wl-col"><b>${icon("star")}XP</b><ul>
    <li>Visitar o site: <b>10</b> por dia</li>
    <li>Achar a jujuba escondida: <b>15</b> por dia</li>
    <li>Abrir um pacote: <b>5</b>; figurinha nova: <b>2 a 60</b> (pela raridade)</li>
    <li>Completar uma troca: <b>5</b></li>
    <li>Completar uma coleção: <b>100</b></li>
    <li>Meme enviado e aprovado: <b>50</b>; link antigo aprovado: <b>10</b></li>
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
const GATO_FAIXA={fur:15,pat:9,eye:8,acc:21,clo:15,bg:18};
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
  sgO=gatoValido(u.avatar_gato)?{fur:u.avatar_gato.fur,pat:u.avatar_gato.pat,eye:u.avatar_gato.eye,acc:u.avatar_gato.acc,clo:u.avatar_gato.clo,bg:u.avatar_gato.bg}:{fur:0,pat:1,eye:0,acc:0,clo:0,bg:0};
  document.getElementById("sgU").value=u.apelido||"";
  document.getElementById("sgH").innerHTML=u.cadastro_completo===false?"Crie o seu <em>gatinho.</em>":"Edite o seu <em>gatinho.</em>";
  document.getElementById("sgGoT").textContent=u.cadastro_completo===false?"Salvar e continuar":"Salvar";
  document.querySelector("#sgm .sg-steps").innerHTML=u.cadastro_completo===false?`<span class="on"><b aria-hidden="true">1</b>Seu gatinho</span><i aria-hidden="true"></i><span><b aria-hidden="true">2</b>Seu perfil</span>`:`<span class="on">Seu perfil e seu gatinho</span>`;
  sgErros("","");document.getElementById("sgm").classList.add("open");sgRender();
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
  const corpo={avatar_gato:{fur:sgO.fur,pat:sgO.pat,eye:sgO.eye,acc:sgO.acc,clo:sgO.clo,bg:sgO.bg}};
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
  sgR2=r;const u=SESSAO.usuario;sgLay=PERFIL_VISUAIS.some(v=>v[0]===u.perfil_layout)?u.perfil_layout:"orkut";
  const box=document.querySelector("#sgm .sg-box");box.classList.add("p2");
  let p2=document.getElementById("sgP2");
  if(!p2){box.insertAdjacentHTML("beforeend",`<section class="sg-p2" id="sgP2" aria-labelledby="sgP2H"></section>`);p2=document.getElementById("sgP2")}
  document.getElementById("sgm").setAttribute("aria-labelledby","sgP2H");
  p2.innerHTML=`<div class="sg-p2-tx"><div class="sg-steps"><span><b aria-hidden="true">✓</b>Seu gatinho</span><i aria-hidden="true"></i><span class="on"><b aria-hidden="true">2</b>Seu perfil</span></div>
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
  closeSignup();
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
function filtrarAla(){if(!ALA||typeof MEMES==="undefined")return;MEMES_TODOS=MEMES.slice();for(let i=MEMES.length-1;i>=0;i--)if(!naAla(MEMES[i]))MEMES.splice(i,1)}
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
  try{SESSAO=await Api.eu()}catch(e){SESSAO=null;updateAccount();throw e}
  updateAccount();prefsPlayerDaConta();avisoCargoAuto();meusEnviosPeloLink();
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
    <a role="menuitem" href="perfil.html">${icon("user")}Ver o meu perfil</a>
    <a role="menuitem" href="perfil.html#editar">${icon("edit")}Editar o meu perfil</a>
    <button type="button" role="menuitem" onclick="fecharMenuConta();openSignup()">${icon("cat")}Editar gatinho e apelido</button>
    <button type="button" role="menuitem" onclick="fecharMenuConta();openTestPanel()">${icon("star")}Seu progresso</button>
    <button type="button" role="menuitem" onclick="fecharMenuConta();abrirMeusEnvios()">${icon("send")}Meus envios</button>
    ${/* um botão só, conforme a função: admin (que também modera) vê a Área Admin; moderador vê a Moderação */""}
    ${SESSAO.papel==="admin"?`<a role="menuitem" href="/seppzone/">${icon("moderation")}Área Admin</a>`:nsEhModerador()?`<a role="menuitem" href="/seppzone/#moderacao">${icon("moderation")}Moderação</a>`:""}
    <button type="button" role="menuitem" class="acct-sair" onclick="sairDaConta()">${icon("logout")}Sair</button>
  </div></span></div>`;
}
// menu da conta (clicar no próprio avatar): ver/editar o perfil e editar o gato
function abrirMenuConta(ev){
  ev&&ev.stopPropagation();
  const m=document.getElementById("acct-menu"),b=document.querySelector(".sg-acct");if(!m||!b)return;
  const abrir=m.hidden;m.hidden=!abrir;b.setAttribute("aria-expanded",String(abrir));
  if(abrir){const p=m.querySelector("[role=menuitem]");p&&p.focus()}
}
function fecharMenuConta(foco){const m=document.getElementById("acct-menu"),b=document.querySelector(".sg-acct");if(!m||m.hidden)return;m.hidden=true;b&&b.setAttribute("aria-expanded","false");if(foco&&b)b.focus()}
document.addEventListener("click",e=>{if(!e.target.closest||!e.target.closest(".acct-wrap"))fecharMenuConta()});
document.addEventListener("keydown",e=>{const m=document.getElementById("acct-menu");if(!m||m.hidden)return;
  if(e.key==="Escape"){fecharMenuConta(true);return}
  if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();const it=[...m.querySelectorAll("[role=menuitem]")],i=it.indexOf(document.activeElement);it[(i+(e.key==="ArrowDown"?1:it.length-1))%it.length].focus()}});
function updateAccount(){
  const el=document.getElementById("acct");if(!el)return;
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
  const m=nspAbrir("rkPop","nsp-rank",nspCab("rkPop","ranking",escapeHtml(o.titulo||"Ranking dos fiéis"),escapeHtml(o.sub||"Quem mais salvou a internet brasileira. Pacote aberto, carta nova e coleção completa contam."))+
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
   <div class="tp-btns">${u?`<a class="tp-bt pri" href="perfil.html">${icon("user")}Ver o meu perfil</a>`:""}<button type="button" class="tp-bt" data-tp-rk>${icon("ranking")}Ver o ranking</button></div>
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
  const razao=x.status==="aberto"?`<p class="me-inf">${x.editado_em?"A moderação ajustou o seu envio. ":""}Esperando os votos da moderação.</p>`
    :x.status==="aprovado"?`<p class="me-inf">${x.tweet_id?"Já está no nãotwitter. Valeu!":"Já está no acervo. Valeu!"}</p>`
    :`<div class="me-mot"><b>${x.status==="ajuste"?"O que ajustar":"Por que não entrou"}</b><p>${mot?escapeHtml(mot):x.status==="duplicado"?"A moderação marcou como repetido: esse meme já está no acervo ou já tinha sido enviado.":"A moderação não escreveu o motivo."}</p></div>`;
  const bt=x.status==="aprovado"&&x.tweet_id?`<a class="tp-bt" href="/tweet/${+x.tweet_id}">${icon("eye")}Ver o tweet</a>`
    :x.status==="aprovado"&&x.meme_id?`<a class="tp-bt" href="/meme/${encodeURIComponent(x.meme_id)}">${icon("eye")}Ver no acervo</a>`
    :x.status==="ajuste"?`<button type="button" class="tp-bt" data-me-novo>${icon("send")}Enviar de novo</button>`:"";
  return `<li class="me-it me-${cls}" id="me-${escapeHtml(x.id)}" tabindex="-1">${envCapa(x)}<div class="me-tx"><span class="me-st">${icon(ic)}${rot}</span><h3>${escapeHtml(x.titulo)}</h3>
    ${x.versao_titulo?`<small>Versão de <b>${escapeHtml(x.versao_titulo)}</b></small>`:""}<small>${[x.ano,x.tipo==="tweet"?"Tweet":x.categoria].filter(Boolean).map(escapeHtml).join(" · ")} · enviado em ${envData(x.criado_em)}${x.decidido_em?` · decidido em ${envData(x.decidido_em)}`:""}</small>${razao}${bt}</div></li>`}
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
function etiquetasHTML(m){return((m&&m.etq)||[]).map(e=>{const [t,ano]=e.split(":");return `<span class="etq etq-${t}">${t==="copa"?icon("ranking"):HALO}${t==="copa"?"Campeão da Copa dos Memes":"Sobreviveu ao Juízo Final"} ${ano}</span>`}).join("")}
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
 ranking:'<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H4.5a3 3 0 0 0 3.5 4M16 6h3.5a3 3 0 0 1-3.5 4"/><path d="M12 13v4M8.5 20h7M10 17h4v3h-4z"/>',
 moderation:'<path d="M12 3 4.5 6v5.5c0 4.4 3.1 8 7.5 9.5 4.4-1.5 7.5-5.1 7.5-9.5V6L12 3Z"/><path d="m8.8 12 2.3 2.3 4.2-4.6"/>',
 album:'<rect x="7" y="3.5" width="12" height="16" rx="2" transform="rotate(8 13 11.5)"/><rect x="4" y="5" width="12" height="16" rx="2"/><path d="M7.5 9.5h5M7.5 13h3"/>',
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
  renderSub(opt.sub);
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
    if(event.target.closest("button,a") && !event.target.closest(".dd,.pop-mais,.sg-acct,.wl-i,.wl-tip")){ // o avatar abre o menu da conta e o "i" das moedas abre a explicação: o painel fica aberto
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
  matchMedia("(max-width: 1199px)").addEventListener("change",()=>{closeMenu();closeSearch()});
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
  {k:"rank",ic:"ranking",label:"Ranking",fn:()=>abrirRanking()},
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
  const vis=SUB.map(x=>subVisivel(x));
  const mostrar=SUB.map((x,i)=>x.sp?(SUB.slice(0,i).some((y,j)=>!y.sp&&vis[j])&&SUB.slice(i+1).some((y,j)=>!y.sp&&vis[i+1+j])):vis[i]);
  const aberto=n.querySelector("#pop.open"); // a sessão chegou com o menu Categorias aberto: ele continua aberto
  n.innerHTML=SUB.map((x,i)=>!mostrar[i]?"":x.sp?`<span class="sp"></span>`:x.href?`<a href="${x.href}" class="${x.k===subOn?"on":""} ${x.cta?"cta":""} ${x.cls||""}"${x.k===subOn?' aria-current="page"':""}>${icon(x.ic)}${x.label}</a>`:`<button data-i="${i}" class="${x.k===subOn?"on":""} ${x.cta?"cta":""} ${x.dd?"dd":""}">${icon(x.ic)}${x.label}</button>`).join("");
  const dd=n.querySelector(".dd");if(dd){dd.setAttribute("aria-expanded",String(!!aberto));if(aberto)dd.after(aberto)}
  n.querySelectorAll("button[data-i]").forEach(b=>b.onclick=e=>{const x=SUB[+b.dataset.i];x.fn&&x.fn(e,b)});
}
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
  addEventListener("scroll",()=>{if(!q)q=requestAnimationFrame(ver)},{passive:true});ver();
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
  const ICO={recado:"comment",troca_proposta:"reblog",troca_aceita:"reblog",troca_recusada:"reblog",envio_aprovado:"check",envio_recusado:"xmark",envio_editado:"edit",conquista:"star",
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
          <div class="cg-demo cg-menu" aria-hidden="true"><span>${icon("user")}Ver o meu perfil</span><span>${icon("edit")}Editar o meu perfil</span><span>${icon("cat")}Editar gatinho e apelido</span><span>${icon("star")}Seu progresso</span><span>${icon("send")}Meus envios</span><span class="cg-alvo">${icon("moderation")}${nome}</span><span>${icon("logout")}Sair</span></div></div></li>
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
  _cargoAuto=true;setTimeout(()=>{window.__cgVolta=document.activeElement;abrirAvisoCargo()},pelaNotif?150:900);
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
