// Conquistas no site: o emblema, a celebração de "conquista desbloqueada", a vitrine do perfil e a lista completa.
// Quem decide o que foi ganho é o servidor (api/conquistas). Aqui:
// - depois de ações que podem dar conquista (visita do dia, pacote, troca, recado, publicação, jujuba, salvar perfil),
//   e das marcas de exploração (meme assistido, verbete lido, ano da linha do tempo, perfil visitado, 404, código secreto),
//   pergunta ao servidor. As que ainda não foram vistas entram numa fila, da menos rara para a mais rara.
// - comum e rara: aviso que desce no topo (sem parar a navegação). Épica, lendária e mítica: cena em tela cheia,
//   cada vez mais caprichada. A cena espera pacote, vídeo ou diálogo aberto fechar.
// - som pelo módulo dos pacotes (sons-pacote.js, respeita o 🔊 desligado); "reduzir movimento" tira as animações.
(function(){
  "use strict";
  const RAR=["comum","rara","epica","lendaria","mitica"];
  const NOME_RAR={comum:"Comum",rara:"Rara",epica:"Épica",lendaria:"Lendária",mitica:"Mítica"};
  const GRUPO={album:"Álbum e pacotes",envios:"Memes aprovados",trocas:"Trocas",comunidade:"Perfil e comunidade",exploracao:"Exploração",frequencia:"Frequência",jogos:"Jogos",patentes:"Patentes e moderação",pixelmeme:"Pixel Meme (em breve)",secretas:"Secretas",especial:"O topo do museu"};
  const ORDEM_GRUPO=["especial","envios","album","trocas","comunidade","exploracao","frequencia","jogos","patentes","pixelmeme","secretas"];
  // moldura (3 tons), miolo (2 tons) e brilho de cada raridade
  const COR={
    comum:{f:["#f4f7fb","#aeb9c7","#5d6878"],m:["#5f708a","#27303f"],g:"#9fb0c8"},
    rara:{f:["#eaf6ff","#59b0ff","#1756b8"],m:["#2f86ff","#0a2766"],g:"#4aa3ff"},
    epica:{f:["#f6ecff","#b77bff","#5b1fb8"],m:["#8a4dff","#22074f"],g:"#b07cff"},
    lendaria:{f:["#fff6c2","#f0b429","#8a5300"],m:["#ff9f1c","#5a1a00"],g:"#ffc83d"},
    mitica:{f:["#ffd1f0","#8fe9ff","#b58cff"],m:["#3b1580","#05010f"],g:"#ff7ae6"}
  };
  const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const reduz=()=>{try{return matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){return false}};
  const som=(k,a)=>{try{if(window.SOM&&SOM[k])SOM[k](a)}catch(e){}};
  const dataBR=d=>{try{return new Date(d).toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit",year:"numeric"})}catch(e){return ""}};
  const logado=()=>typeof nsLogado==="function"&&nsLogado();
  const rarOk=r=>RAR.includes(r)?r:"comum";
  const plural=(p,n)=>n===1?p:p==="comum"?"comuns":p+"s";
  let uid=0;

  // ---------- o emblema (SVG próprio): hexágono lapidado com o ícone da conquista; quanto mais rara, mais adornos e mais vida ----------
  const estrela=(cx,cy,R,r)=>{let d="";for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r:R;d+=(i?"L":"M")+(cx+q*Math.cos(a)).toFixed(1)+" "+(cy+q*Math.sin(a)).toFixed(1)}return d+"Z"};
  // ---------- ícones próprios de cada conquista (traço desenhado para o site, caixa 48×48) ----------
  // p = traço, f = preenchido (usa a cor do grupo: branco no ícone, escuro na sombra)
  const p=d=>`<path d="${d}"/>`,f=d=>`<path d="${d}" fill="currentColor" stroke="none"/>`;
  const c=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}"/>`,cf=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;
  const est=(x,y,R,r)=>f(estrela(x,y,R,r));
  const brilho4=(x,y,R)=>f(`M${x} ${y-R}Q${x} ${y} ${x+R} ${y}Q${x} ${y} ${x} ${y+R}Q${x} ${y} ${x-R} ${y}Q${x} ${y} ${x} ${y-R}Z`);
  const G={
    pacote:p("M12 13L16 9L20 13L24 9L28 13L32 9L36 13V39H12Z")+est(24,27,7.5,3.2),
    fogo:p("M24 6C30 14 36 18 36 28A12 12 0 0 1 12 28C12 22 16 19 18 15C19 20 21 22 23 22C22 16 22 11 24 6Z")+f("M24 26C27 29 29 31 29 34A5 5 0 0 1 19 34C19 31 22 29 24 26Z"),
    caca:p("M10 14H34V38H10Z")+p("M34 20H38V30")+c(38,17,2.4)+p("M14 20H30V30H14Z")+p("M19.3 20V30M24.7 20V30")+f("M12 34H32V36H12Z"),
    tenda:p("M8 38L24 9L40 38Z")+p("M24 9V5L30 7L24 9")+p("M24 9L18 38M24 9L30 38")+f("M21 38Q24 30 27 38Z"),
    halter:p("M14 24H34")+f("M9 15H15V33H9Z")+f("M33 15H39V33H33Z")+f("M5 19H9V29H5Z")+f("M39 19H43V29H39Z"),
    chapeu:p("M6 30C14 36 34 36 42 30")+p("M14 30C14 22 16 14 20 14C22 14 23 16 24 16C25 16 26 14 28 14C32 14 34 22 34 30")+f("M15 26H33V29H15Z"),
    cartas:p("M9 15L25 11L30 35L14 39Z")+p("M21 12L36 9L41 33L31 35")+est(20,26,4.5,2),
    garrafa:p("M21 6H27V14C31 16 32 19 32 23V41H16V23C16 19 17 16 21 14Z")+f("M16 26H32V34H16Z")+p("M30 4L34 1M33 7L38 6M18 3L15 0"),
    urso:c(24,27,12)+c(13,15,4.5)+c(35,15,4.5)+cf(19.5,24,1.8)+cf(28.5,24,1.8)+p("M20 31Q24 34 28 31")+cf(24,28.5,2.2),
    alvo:c(22,26,15)+c(22,26,9)+cf(22,26,3.4)+p("M22 26L40 8")+p("M34 8H40V14"),
    taca:p("M14 8H34V18A10 10 0 0 1 14 18Z")+p("M14 11H8V14A6 6 0 0 0 14 20M34 11H40V14A6 6 0 0 1 34 20")+p("M24 28V35")+f("M16 35H32V41H16Z"),
    estrelao:est(24,25,15,6.4)+p("M24 3V6M43 18L40 19M37 41L35 38M11 41L13 38M5 18L8 19"),
    brilhos:brilho4(19,27,13)+brilho4(35,13,7)+brilho4(36,36,5),
    chifre:p("M24 5L31 41H17Z")+p("M19.6 30L29.3 27M21.2 22.4L27.7 20M22.6 15L26.2 13.6")+brilho4(39,12,5)+brilho4(9,20,4),
    saco:p("M18 13C14 18 9 23 9 31C9 38 15 41 24 41C33 41 39 38 39 31C39 23 34 18 30 13Z")+p("M18 13L15 7H33L30 13")+p("M27 23C25 21 20 22 21 25C22 28 27 27 27 31C27 34 22 35 20 33M24 20V36"),
    moedas:p("M10 37A11 3.5 0 0 0 32 37V33")+p("M10 37V33A11 3.5 0 0 0 32 33")+p("M10 33V29A11 3.5 0 0 0 32 29V33M10 29V25A11 3.5 0 0 1 32 25V29M10 25A11 3.5 0 0 0 32 25")+c(34,16,8)+p("M34 12V20"),
    sofa:p("M8 22V35H40V22")+p("M12 22V18A4 4 0 0 1 16 14H32A4 4 0 0 1 36 18V22")+p("M8 22A3 3 0 0 1 14 22V29H34V22A3 3 0 0 1 40 22")+p("M11 35V39M37 35V39"),
    troca:p("M8 17H36L30 11")+p("M40 31H12L18 37"),
    caixa:p("M8 17L24 10L40 17V33L24 40L8 33Z")+p("M8 17L24 24L40 17M24 24V40")+p("M16 13.5L32 20.5V26"),
    oculos:p("M5 18H43")+f("M8 18H21L20 25A5 5 0 0 1 15 29H13A5 5 0 0 1 8 24Z")+f("M27 18H40V24A5 5 0 0 1 35 29H33A5 5 0 0 1 28 25Z")+p("M21 20Q24 18 27 20"),
    bola:c(24,24,16)+f("M24 17L30.7 21.9L28.1 29.7H19.9L17.3 21.9Z")+p("M24 17V8M30.7 21.9L38 18.6M28.1 29.7L33 37M19.9 29.7L15 37M17.3 21.9L10 18.6"),
    camera:p("M6 16H15L18 11H30L33 16H42V38H6Z")+c(24,26,7.5)+cf(24,26,3)+cf(36,20.5,1.6),
    fotos:p("M14 13H40V35H14Z")+p("M9 18V40H35")+p("M14 31L22 23L29 30L33 26L40 33")+cf(33,19,2.4),
    labios:p("M5 24C11 16 18 15 24 19C30 15 37 16 43 24C37 34 11 34 5 24Z")+p("M5 24C17 27 31 27 43 24")+f("M7.5 25C16 33 32 33 40.5 25C31 27.5 17 27.5 7.5 25Z"),
    tesoura:c(13,35,5.5)+c(35,35,5.5)+p("M17 31L35 7M31 31L13 7")+cf(24,19.5,1.8),
    olho:p("M4 24C10 13 38 13 44 24C38 35 10 35 4 24Z")+c(24,24,7.5)+cf(24,24,3.2)+cf(27,21,1.3),
    porta:p("M12 41V7H34V41")+p("M7 41H41")+p("M12 7L28 11V41")+cf(24,26,1.8),
    megafone:p("M8 20H14L34 10V38L14 28H8Z")+p("M14 20V28")+p("M16 29L19 39H24L22 31")+p("M38 19Q41 24 38 29"),
    cadeira:p("M14 6V41M34 6V41")+p("M14 9H34M14 15H34")+p("M14 25H34")+p("M14 25L11 30M34 25L37 30"),
    balao:p("M8 11H40V31H22L14 38V31H8Z")+cf(17,21,2)+cf(24,21,2)+cf(31,21,2),
    baloes:p("M5 9H29V25H15L9 30V25H5Z")+p("M33 18H43V33H39V38L33 33H19V29"),
    estrela:est(24,25,16,7)+f(estrela(24,25,6,2.6)),
    coracao:p("M24 40C14 32 6 26 6 17A9 9 0 0 1 24 13A9 9 0 0 1 42 17C42 26 34 32 24 40Z")+est(24,23,7,3),
    tv:p("M6 14H42V37H6Z")+p("M18 6L24 14L30 6")+f("M20 20L30 25.5L20 31Z")+p("M14 41H34"),
    caneta:p("M30 6L42 18L18 42H6V30Z")+p("M25 11L37 23")+p("M6 42L14 34")+f("M6 42L6 36L12 42Z"),
    livro:p("M24 13C19 9 12 9 6 10V37C12 36 19 36 24 40C29 36 36 36 42 37V10C36 9 29 9 24 13Z")+p("M24 13V40")+p("M11 17H19M11 23H19M29 17H37M29 23H37"),
    capelo:f("M24 9L45 18L24 27L3 18Z")+p("M12 22V32C16 37 32 37 36 32V22")+p("M41 20V31")+cf(41,33,2.2),
    vhs:p("M5 12H43V36H5Z")+p("M13 17H35V29H13Z")+c(19,23,3.4)+c(29,23,3.4)+p("M19 23H29")+f("M9 32H17V34H9Z")+f("M31 32H39V34H31Z"),
    coroa:f("M7 36L5 14L16 23L24 8L32 23L43 14L41 36Z")+p("M7 40H41")+cf(5,13,2.6)+cf(24,7,2.6)+cf(43,13,2.6),
    pipoca:p("M12 20L16 42H32L36 20Z")+p("M20 20L22 42M28 20L26 42")+f("M12 21A5 5 0 0 1 14 12A5 5 0 0 1 22 8A5 5 0 0 1 30 9A5 5 0 0 1 36 15A5 5 0 0 1 36 21Z"),
    carrinho:p("M4 8H10L15 30H37L41 14H12")+cf(18,37,3.2)+cf(34,37,3.2)+p("M24 4V10M20 7L24 10L28 7"),
    bandeira:p("M10 43V5")+p("M10 7H40V29H10")+f("M10 7H17.5V12.5H10ZM25 7H32.5V12.5H25ZM17.5 12.5H25V18H17.5ZM32.5 12.5H40V18H32.5ZM10 18H17.5V23.5H10ZM25 18H32.5V23.5H25ZM17.5 23.5H25V29H17.5ZM32.5 23.5H40V29H32.5Z"),
    livros:p("M7 41V9H15V41")+p("M15 41V14H23V41")+p("M24 15L31 13L39 40L32 42Z")+p("M5 41H43")+p("M7 15H15M15 20H23"),
    coruja:p("M10 12L15 17C20 14 28 14 33 17L38 12V31C38 38 32 42 24 42C16 42 10 38 10 31Z")+c(18,24,5)+c(30,24,5)+cf(18,24,2)+cf(30,24,2)+f("M22 29L24 33L26 29Z"),
    lampada:p("M17 30C13 27 11 23 11 19A13 13 0 0 1 37 19C37 23 35 27 31 30V34H17Z")+p("M18 38H30M20 42H28")+p("M21 30V22L24 25L27 22V30")+p("M3 19H6M42 19H45M8 6L10 8M40 6L38 8"),
    mapa:p("M5 12L16 8L32 13L43 9V37L32 41L16 36L5 40Z")+p("M16 8V36M32 13V41")+f("M24 7C20 7 18 10 18 13C18 18 24 24 24 24C24 24 30 18 30 13C30 10 28 7 24 7Z"),
    pegadas:f("M9 27C8 33 10 39 14 39C18 39 20 34 19 28C18 23 10 22 9 27Z")+cf(9.5,21.5,1.9)+cf(13.5,19.5,2.1)+cf(17.8,21,1.9)+f("M29 13C28 19 30 25 34 25C38 25 40 20 39 14C38 9 30 8 29 13Z")+cf(29.5,7.5,1.9)+cf(33.5,5.5,2.1)+cf(37.8,7,1.9),
    relogio:c(24,25,16)+p("M24 15V25L31 30")+p("M24 5V9M17 4H31")+cf(24,25,2),
    dado:p("M9 9H39V39H9Z")+cf(16,16,2.8)+cf(32,16,2.8)+cf(24,24,2.8)+cf(16,32,2.8)+cf(32,32,2.8),
    pergaminho:p("M14 10H38A4 4 0 0 1 38 18H34V38A4 4 0 0 1 30 42H10A4 4 0 0 1 10 34H14V10")+p("M14 10A4 4 0 0 0 14 18H34")+p("M19 23H29M19 29H29M10 34H30A4 4 0 0 0 30 42"),
    caneca:p("M8 16H32V34A6 6 0 0 1 26 40H14A6 6 0 0 1 8 34Z")+p("M32 20H36A5 5 0 0 1 36 30H32")+p("M14 4Q11 8 14 11M20 4Q17 8 20 11M26 4Q23 8 26 11"),
    calendario:p("M6 11H42V41H6Z")+f("M6 11H42V19H6Z")+p("M15 6V14M33 6V14")+f("M27 26H35V34H27Z"),
    sol:c(24,24,8.5)+p("M24 4V9M24 39V44M4 24H9M39 24H44M10 10L13.5 13.5M34.5 34.5L38 38M10 38L13.5 34.5M34.5 13.5L38 10"),
    raio:f("M27 3L9 27H22L19 45L39 19H26Z"),
    ampulheta:p("M11 5H37M11 43H37")+p("M14 5C14 16 22 19 22 24C22 29 14 32 14 43M34 5C34 16 26 19 26 24C26 29 34 32 34 43")+f("M18 41C19 35 24 33 24 33C24 33 29 35 30 41Z")+f("M19 13H29C28 17 24 20 24 20C24 20 20 17 19 13Z"),
    bola_cristal:c(24,21,15)+p("M11 38H37L33 44H15Z")+p("M16 16A9 9 0 0 1 23 10")+brilho4(29,24,5)+brilho4(19,27,3),
    guitarra:p("M30 18L41 7")+p("M38 4L44 10")+p("M30 18C27 15 22 16 21 20C17 18 11 20 9 25C6 32 12 41 19 40C24 39 27 34 26 30C30 29 33 24 30 18Z")+cf(21,30,2.8)+p("M14 33L17 36"),
    chinelo:p("M17 4C25 4 30 9 30 18C30 28 26 34 26 39C26 43 22 45 18 44C14 43 12 40 12 36C12 30 8 24 8 16C8 8 12 4 17 4Z")+p("M12 16L19 22L28 15")+cf(19,22,2.2),
    lua:f("M29 6A17 17 0 1 0 41 33A14 14 0 0 1 29 6Z")+est(36,12,5,2)+brilho4(42,22,3),
    bala:p("M15 24A9 7.5 0 1 0 33 24A9 7.5 0 1 0 15 24Z")+f("M15.5 24L6 15L8.5 24L6 33Z")+f("M32.5 24L42 15L39.5 24L42 33Z")+p("M20 18L25 30M26 17.5L30.5 27"),
    morango:p("M24 15C14 14 8 19 9 26C10 35 19 42 24 43C29 42 38 35 39 26C40 19 34 14 24 15Z")+f("M24 15L17 9L22 10L24 5L26 10L31 9Z")+cf(18,24,1.4)+cf(24,22,1.4)+cf(30,24,1.4)+cf(21,30,1.4)+cf(27,30,1.4)+cf(24,36,1.4),
    controle:p("M14 15H34C40 15 44 22 44 30C44 36 40 38 37 36L32 31H16L11 36C8 38 4 36 4 30C4 22 8 15 14 15Z")+p("M14 20V28M10 24H18")+cf(31,22,2.2)+cf(36,26,2.2),
    ovo:p("M24 5C33 5 39 20 39 29C39 37 32 43 24 43C16 43 9 37 9 29C9 20 15 5 24 5Z")+p("M10 26L16 22L20 27L25 21L30 27L34 22L38 26")+est(24,35,4.5,2),
    pata:f("M24 25C18 25 13 32 13 37C13 41 17 42 20 41C22 40 26 40 28 41C31 42 35 41 35 37C35 32 30 25 24 25Z")+cf(11,20,3.8)+cf(19,12,4.2)+cf(29,12,4.2)+cf(37,20,3.8),
    diamante:p("M14 8H34L43 19L24 42L5 19Z")+p("M5 19H43")+p("M14 8L19 19L24 42L29 19L34 8")+p("M19 19L24 8L29 19"),
    cadeado:p("M11 22H37V42H11Z")+p("M16 22V16A8 8 0 0 1 32 16V22")+cf(24,30,3.4)+f("M22.5 31H25.5L26.5 37H21.5Z"),
    interroga:p("M16 16A8 8 0 1 1 28 22.5C25.5 24 24 25.5 24 29V31")+cf(24,38.5,3),
    // jogos da página inicial, patentes e todos os anos juntos (dez/2026)
    microfone:p("M18 6H30V24A6 6 0 0 1 18 24Z")+p("M11 21A13 13 0 0 0 37 21M24 34V42M16 42H32")+p("M18 12H24M18 18H24"),
    balao_ar:p("M24 5A13 13 0 0 1 37 18C37 26 30 29 28 34H20C18 29 11 26 11 18A13 13 0 0 1 24 5Z")+p("M24 5C18 11 18 26 22 34M24 5C30 11 30 26 26 34")+f("M19 37H29V43H19Z"),
    disco:c(24,24,18)+c(24,24,6)+cf(24,24,2)+p("M24 11A13 13 0 0 1 37 24M24 37A13 13 0 0 1 11 24"),
    tridente:p("M24 44V6M10 9V18A14 11 0 0 0 38 18V9")+f("M24 2L28 9H20Z")+f("M10 4L14 11H6Z")+f("M38 4L42 11H34Z")+p("M19 36H29"),
    et:p("M24 6C34 6 40 13 40 21C40 32 30 42 24 42C18 42 8 32 8 21C8 13 14 6 24 6Z")+f("M13 20C19 20 22 24 22 29C16 29 13 25 13 20Z")+f("M35 20C29 20 26 24 26 29C32 29 35 25 35 20Z")+p("M21 36H27"),
    passaro:p("M8 27C8 16 17 10 26 10C33 10 37 15 37 20L44 23L36 27C35 36 28 40 21 40C13 40 8 35 8 27Z")+p("M25 19L32 22")+cf(30,22.5,2)+p("M13 27C17 34 25 33 27 27")+p("M20 10L17 4M25 10L25 3"),
    fichas:c(16,17,10)+c(32,17,10)+c(24,31,10)+cf(16,17,3)+cf(32,17,3)+cf(24,31,3),
    aureola:p("M9 11A15 4.5 0 1 0 39 11A15 4.5 0 1 0 9 11Z")+c(24,31,12)+p("M18 29Q20 27 22 29M26 29Q28 27 30 29M19 35Q24 39 29 35"),
    luva:p("M13 40V28C8 25 7 11 17 9C27 5 38 9 38 19C38 25 36 28 33 29V40Z")+p("M13 34H33")+p("M17 20C17 26 24 27 27 23")+p("M22 9V15M28 9V15"),
    gol:p("M5 40V10H43V40")+p("M13 10V28M21 10V28M29 10V28M37 10V28M5 17H43M5 24H43")+cf(24,36,6),
    balanca:p("M24 6V40M15 42H33M9 13H39")+f("M3 27L9 13L15 27A6 5 0 0 1 3 27Z")+p("M33 27L39 13L45 27A6 5 0 0 1 33 27Z"),
    cambalhota:cf(34,12,4.5)+p("M29 18C21 15 13 21 14 30C15 37 23 39 28 35")+p("M27 20L33 28L41 26M28 35L36 41M20 36L12 42")+p("M8 22A17 17 0 0 1 20 7L16 4M20 7L16 11"),
    tesouro:p("M6 22A9 11 0 0 1 15 11H33A9 11 0 0 1 42 22V40H6Z")+p("M6 24H42M14 11.500V40M34 11.500V40")+f("M20 20H28V31H20Z"),
    fones:p("M8 30V24A16 16 0 0 1 40 24V30")+f("M5 27H14V41H9A4 4 0 0 1 5 37Z")+f("M34 27H43V37A4 4 0 0 1 39 41H34Z")+p("M21 34V25L28 23V32")+cf(19.5,34,2.2)+cf(26.5,32,2.2),
    escudo:p("M24 5C29 9 35 10 41 10V23C41 33 33 40 24 44C15 40 7 33 7 23V10C13 10 19 9 24 5Z")+p("M16 24L22 30L33 18"),
    fogao:p("M8 6H40V42H8Z")+p("M8 17H40")+cf(15,11.5,2.2)+cf(24,11.5,2.2)+cf(33,11.5,2.2)+p("M14 23H34V36H14Z")+f("M24 24C28 28 28 30 28 31A4 3.5 0 0 1 20 31C20 30 21 27 24 24Z"),
    globo:c(24,24,18)+p("M6 24H42M24 6C15 14 15 34 24 42M24 6C33 14 33 34 24 42M9.5 14H38.500M9.5 34H38.5"),
    carro:p("M4 32V25L10 22L15 12H33L38 22L44 25V32Z")+p("M10 22H38M24 12V22")+cf(13,34,5)+cf(35,34,5)+f("M39 24H44V28H39Z"),
    carimbo:p("M18 6H30L28 14V22H20V14Z")+f("M11 22H37V31H11Z")+p("M8 36H40M8 42H40"),
    mao:p("M14 27V13A3 3 0 0 1 20 13V9A3 3 0 0 1 26 9V11A3 3 0 0 1 32 11V16A3 3 0 0 1 38 16V30C38 39 32 44 25 44C18 44 15 40 11 34L6 26C8 22 12 23 14 27Z")+p("M20 13V23M26 11V23M32 16V24"),
    jornal:p("M6 9H36V41H10A4 4 0 0 1 6 37Z")+p("M36 17H42V37A4 4 0 0 1 38 41")+f("M11 14H31V20H11Z")+f("M11 25H20V35H11Z")+p("M24 26H31M24 31H31M24 35H31"),
    chuteira:p("M5 12L14 9L22 21L38 27C43 29 44 32 43 36H7C5 28 4 20 5 12Z")+p("M17 20L22 16M21 24L26 19M26 26L30 22")+f("M9 36H13V42H9Z")+f("M20 36H24V42H20Z")+f("M34 36H38V42H34Z"),
    projetil:f("M24 4C30 10 32 16 32 22H16C16 16 18 10 24 4Z")+p("M16 22H32V38H16Z")+f("M14 38H34V43H14Z")+p("M7 14L4 11M7 24H3M41 14L44 11M41 24H45"),
    caminhao:p("M3 13H28V34H3Z")+p("M28 20H37L44 27V34H28Z")+cf(12,36,4.5)+cf(35,36,4.5)+est(15.5,23,6,2.6)+f("M34 23H37L40 27H34Z"),
    cachorro:p("M13 14C17 10 31 10 35 14L38 28C38 37 31 42 24 42C17 42 10 37 10 28Z")+f("M13 13L4 19L8 31L12 26Z")+f("M35 13L44 19L40 31L36 26Z")+cf(19,23,2)+cf(29,23,2)+f("M20 29H28L24 33Z")+p("M24 33V36M19 36Q24 40 29 36"),
    piramide:p("M24 6L45 40H3Z")+p("M24 6L31 40")+p("M12.5 25H28.500M7.5 33H30")+cf(39,10,3.5)+p("M39 3V4.500M46 10H44.500M44 5L43 6"),
    danca:cf(27,8,4.5)+p("M26 14L22 27L31 33L28 44M22 27L14 34L8 41M25 17L36 20L42 12M25 17L15 20L9 13")+p("M38 34L42 32M39 40L44 41"),
    despertador:c(24,27,14)+p("M24 18V27L30 30")+f("M5 15A8 8 0 0 1 16 7Z")+f("M43 15A8 8 0 0 0 32 7Z")+p("M14 38L10 43M34 38L38 43"),
    rebobina:f("M23 12V36L6 24Z")+f("M42 12V36L25 24Z")+p("M4 12V36"),
    alianca:c(18,29,12)+c(31,29,12)+f("M13 9L18 15L23 9L20.5 5H15.500Z"),
    loja:p("M7 20V42H41V20")+p("M5 20L9 7H39L43 20A5 5 0 0 1 33.5 20A5 5 0 0 1 24 20A5 5 0 0 1 14.5 20A5 5 0 0 1 5 20Z")+f("M19 29H29V42H19Z")+p("M12 27H14M34 27H36"),
    // Pixel Meme (em breve): quadradinhos, tela, lupa, mira, gráfico, alvo de pixels e pódio
    pixel:f("M8 8H18V18H8ZM30 8H40V18H30ZM19 19H29V29H19ZM8 30H18V40H8ZM30 30H40V40H30Z")+p("M8 8H40V40H8Z"),
    fliper:p("M14 42V10L18 5H30L34 10V42Z")+p("M17 11H31V24H17Z")+f("M20 14H23V17H20ZM25 18H28V21H25Z")+cf(20,31,2.4)+p("M27 29V33")+p("M10 42H38"),
    chapeu_burro:p("M24 4L37 38H11Z")+p("M7 38H41V43H7Z")+f("M20.5 22H27.5L29 26.5H19Z")+p("M13 22L7 18M35 22L41 18"),
    lupa_pixel:c(20,20,13)+p("M30 30L42 42")+f("M13 13H18V18H13ZM18 18H23V23H18ZM23 13H27V18H23ZM13 23H18V27H13Z"),
    grafico:p("M6 42H42M6 42V6")+f("M11 32H17V42H11ZM20 25H26V42H20ZM29 16H35V42H29Z")+p("M11 24L21 15L28 19L41 6")+p("M35 6H41V12"),
    mira:c(24,24,15)+p("M24 3V13M24 35V45M3 24H13M35 24H45")+f("M21 21H27V27H21Z"),
    arco_iris:p("M5 36A19 19 0 0 1 43 36")+p("M11 36A13 13 0 0 1 37 36")+p("M17 36A7 7 0 0 1 31 36")+f("M3 37H11V41H3ZM37 37H45V41H37Z"),
    placa:p("M24 44V6")+f("M24 9H39L43 14L39 19H24Z")+f("M24 22H9L5 27L9 32H24Z")+p("M17 44H31"),
    aviao:p("M43 6L4 21L19 27L25 43L43 6Z")+p("M19 27L43 6")+f("M19 27L22 36L25 31Z"),
    podio:f("M18 20H30V42H18Z")+p("M5 29H18V42H5ZM30 33H43V42H30Z")+est(24,10,6.5,2.8)+p("M3 42H45"),
    // lote de dez/2026
    etiqueta:p("M6 8H24L43 27L27 43L6 24Z")+c(14,16,2.8)+p("M30 21C26 18 21 21 24 25C27 28 31 26 32 30C32 34 27 35 24 32M27 18L25 20M29 36L30 33"),
    apontando:f("M4 13H19A2.6 2.6 0 0 1 19 18.200H14V25H8A4 4 0 0 1 4 21Z")+f("M44 27H29A2.6 2.6 0 0 0 29 32.200H34V39H40A4 4 0 0 0 44 35Z")+p("M25 9L28 6M27 15H31M23 39L20 42M21 33H17"),
    ratoeira:p("M8 40V26L30 10L40 24L18 40Z")+p("M30 10V40M30 40H44")+p("M36 40V32")+cf(36,29,3),
    serra:c(20,26,13)+cf(20,26,3.4)+p("M20 9V13M20 39V43M3 26H7M8 14L11 17M8 38L11 35M32 38L29 35")+f("M22 8H40A4 4 0 0 1 44 12V20H36L30 15H22Z"),
    porta_nada:p("M12 5H36V43H12Z")+p("M20 19A4.5 4.5 0 1 1 26 23C24.5 24 24 25 24 27")+cf(24,32,1.9)+p("M6 43H42"),
    gato:p("M10 10L17 15H31L38 10V26A14 13 0 0 1 10 26Z")+cf(18.5,23,2)+cf(29.5,23,2)+f("M22 28H26L24 30.500Z")+p("M4 42H44M3 27L9 28M45 27L39 28"),
    carta_lida:p("M5 18L24 6L43 18V41H5Z")+p("M5 18L24 31L43 18")+p("M14 14V12H34V14M19 18H29"),
    claquete:p("M6 20H42V41H6Z")+f("M6 9L40 5L41.5 12L7 17Z")+p("M6 20L7 15")+f("M20 25L30 30.500L20 36Z"),
    cedula:p("M3 13H45V35H3Z")+c(24,24,6.5)+f("M7 17H12V20H7ZM36 28H41V31H36Z")+p("M22 21H26L24 23.500A2 2 0 1 1 22 27"),
    tomada:p("M14 20H34V27A10 10 0 0 1 14 27Z")+p("M19 20V9M29 20V9M24 37V44")+f("M25 22L20 29H23.500L22.5 34L28 27H24.500Z"),
    pergunta:p("M6 8H42V34H26L16 43V34H6Z")+p("M19.5 17A4.5 4.5 0 1 1 26 21C24.5 22 24 22.5 24 24.5")+cf(24,29,1.9),
    promessa:p("M17 25V9A3 3 0 0 1 23 9V22M23 20L27 8A3 3 0 0 1 33 10L29 25")+p("M17 25C11 24 10 30 14 34L20 42H33C37 37 38 30 35 25C31 22 25 23 23 27")+p("M39 6L42 3M41 13H45"),
    bebe:c(24,25,16)+cf(18,24,2.1)+cf(30,24,2.1)+p("M19 31Q24 36 29 31")+p("M24 9C20 5 27 2 28 6")+p("M8 25C3 24 3 31 9 30M40 25C45 24 45 31 39 30"),
    velocimetro:p("M8 38A19 19 0 1 1 40 38Z")+p("M24 27L14 20")+cf(24,27,3)+p("M24 11V15M38 24H34M10 24H11M33 15L31 17"),
    dois_botoes:p("M4 28H44V42H4Z")+f("M8 28A6 6 0 0 1 20 28Z")+f("M28 28A6 6 0 0 1 40 28Z")+p("M14 15V6M11 9L14 6L17 9M34 15V6M31 9L34 6L37 9"),
    raio_x:p("M7 5H41V43H7Z")+f("M16 13A3.5 3.5 0 0 1 20 11A3.5 3.5 0 0 1 21 16L31 28A3.5 3.5 0 0 1 34 33A3.5 3.5 0 0 1 29 35A3.5 3.5 0 0 1 27 31L17 19A3.5 3.5 0 0 1 16 13Z")+p("M30 13H36M30 18H36M12 36H18"),
    pombinha:p("M5 40C13 41 18 40 22 36C14 34 9 27 8 17C15 23 23 25 31 25C31 17 36 12 42 13L45 17L42 21C42 33 32 42 20 42")+cf(36,19,1.5)+p("M26 7A9 3.2 0 1 0 44 7A9 3.2 0 1 0 26 7Z"),
    remoto:p("M16 4H32V44H16Z")+cf(24,11,3)+f("M20 18H23V21H20ZM25 18H28V21H25ZM20 24H23V27H20ZM25 24H28V27H25ZM20 30H28V33H20Z")+p("M8 8A10 10 0 0 0 8 18M40 8A10 10 0 0 1 40 18"),
    banheira:p("M4 24H44V29A10 10 0 0 1 34 39H14A10 10 0 0 1 4 29Z")+p("M9 24V11A5 5 0 0 1 18 10M12 39L10 44M36 39L38 44")+cf(24,18,3)+cf(31,14,2.4)+cf(35,20,2),
    olheiras:c(16,20,8.5)+c(32,20,8.5)+f("M7.5 20A8.5 8.5 0 0 1 24.5 20ZM23.5 20A8.5 8.5 0 0 1 40.5 20Z")+p("M10 33Q16 36 22 33M26 33Q32 36 38 33M20 42H28"),
    placar:p("M4 10H44V36H4Z")+p("M24 14V32M10 16H18L13 30M33 18L36 15V30")+p("M12 36V43M36 36V43"),
    borboleta:p("M24 14V38")+f("M22 22C18 8 5 7 6 16C7 24 15 26 22 25Z")+f("M26 22C30 8 43 7 42 16C41 24 33 26 26 25Z")+p("M22 28C14 27 9 32 13 38C17 41 22 36 22 31M26 28C34 27 39 32 35 38C31 41 26 36 26 31M24 14L20 7M24 14L28 7"),
    cerebro:p("M23 9C18 5 11 8 12 14C6 15 5 23 9 26C6 32 11 38 16 37C18 42 23 41 23 37ZM25 9C30 5 37 8 36 14C42 15 43 23 39 26C42 32 37 38 32 37C30 42 25 41 25 37Z")+p("M12 14C14 18 18 17 18 21M36 14C34 18 30 17 30 21M9 26C13 25 16 27 16 31M39 26C35 25 32 27 32 31"),
    confete:p("M6 42L15 19L29 33Z")+p("M19 14C20 9 17 7 20 4M34 29C39 28 41 31 44 28M26 22L34 14")+cf(29,8,2.2)+cf(40,18,2.2)+est(38,8,4.5,1.9)+p("M12 27L21 36"),
    multidao:cf(24,14,6)+cf(9.5,18,4.5)+cf(38.5,18,4.5)+f("M12 41V34A9 9 0 0 1 21 25H27A9 9 0 0 1 36 34V41Z")+p("M4 38V32A6 6 0 0 1 9 26M44 38V32A6 6 0 0 0 39 26"),
    poltronas:p("M4 20V38H20V20A4 4 0 0 0 14 20V28H10V20A3 3 0 0 0 4 20ZM28 20V38H44V20A3 3 0 0 0 38 20V28H34V20A3 3 0 0 0 28 20Z")+p("M7 38V42M17 38V42M31 38V42M41 38V42")+p("M12 5H36V13H26L24 16L22 13H12Z"),
    aspas:f("M6 12H20V26C20 33 16 37 9 38V33C12 32 14 30 14 27H6Z")+f("M28 12H42V26C42 33 38 37 31 38V33C34 32 36 30 36 27H28Z"),
    ladeira:p("M5 6V42H44")+p("M10 20L17 12L24 25L30 18L41 34")+p("M41 26V34H33"),
    paleta:p("M24 6C12 6 5 14 5 24C5 34 13 42 23 42C28 42 27 37 25 34C23 30 26 28 30 28H36C41 28 43 25 43 21C42 12 34 6 24 6Z")+cf(14,22,2.8)+cf(20,14,2.8)+cf(30,13,2.8)+cf(37,20,2.8),
    carteira:p("M5 14H40V41H8A3 3 0 0 1 5 38Z")+p("M5 14C5 10 7 9 10 9H35V14")+p("M28 23H44V32H28A4.5 4.5 0 0 1 28 23Z")+cf(30.5,27.5,1.9),
    cartao:p("M4 11H44V37H4Z")+f("M4 16H44V22H4Z")+p("M9 30H20M34 30H39"),
    polemica:p("M4 7H30V26H18L10 33V26H4Z")+f("M19 9L12 18H17L15 24L23 15H18Z")+p("M35 17H44V35H39V42L31 35H22"),
    polegar_baixo:f("M4 7H12V28H4Z")+p("M15 8H34C38 8 39 12 37 14C40 15 40 19 38 20C40 22 39 26 36 26C38 28 36 31 33 31H26C28 36 28 42 24 43C21 43 22 37 15 28Z"),
    quarenta_dois:p("M15 10L5 28H20M16 20V38")+p("M27 16A7.5 7.5 0 1 1 40 21L27 38H43"),
    lupa_vazia:c(20,20,14)+p("M30.5 30.500L43 43")+p("M15 15L25 25M25 15L15 25"),
    tartaruga:p("M8 31A15 15 0 0 1 36 31Z")+p("M15 31L18 22H26L29 31M18 22L15 19M26 22L29 19")+p("M36 31C38 22 45 22 45 27C45 31 41 33 36 34H8L4 31")+f("M11 34H17V40H11ZM27 34H33V40H27Z")
  };
  // cada conquista com o seu desenho (as que vierem depois sem desenho usam a estrela)
  const ICO_ID={"primeiro-pacote":"pacote","pacotes-25":"ratoeira","pacotes-100":"caca","pacotes-250":"tenda","figurinhas-50":"halter","figurinhas-150":"chapeu",
    "figurinhas-250":"serra","figurinhas-400":"garrafa",favorita:"urso","colecao-1":"alvo","colecao-4":"taca","colecoes-todas":"estrelao",lendaria:"brilhos",mitica:"chifre",
    "moedas-1000":"saco","moedas-5000":"moedas",mesa:"gato","troca-1":"troca","trocas-10":"caixa","trocas-50":"etiqueta","trocas-100":"apontando",publicou:"camera",
    "publicou-10":"labios",visual:"tesoura","perfis-10":"olho","perfis-50":"porta","recados-10":"megafone","recados-50":"carta_lida","comentarios-10":"balao",
    "comentarios-50":"baloes","votos-20":"estrela","votos-100":"coracao","link-aprovado":"tv","links-5":"tomada","memepedia-1":"livro","memepedia-25":"capelo",
    "envio-aprovado":"vhs","envios-3":"cedula","envios-10":"projetil","envios-25":"caminhao","envios-50":"cachorro","envios-100":"piramide","envios-mes-3":"danca","envios-meses-3":"despertador","envios-decadas-3":"rebobina","envios-meses-12":"alianca","envios-5":"coroa","memes-25":"pipoca","memes-100":"carrinho","memes-300":"claquete","verbetes-10":"livros","verbetes-50":"coruja",
    "verbetes-200":"lampada","linha-completa":"mapa","anos-10":"pegadas",decadas:"relogio","aleatorio-20":"dado",sobre:"pergaminho","sequencia-3":"caneca",
    "sequencia-7":"calendario","dias-50":"sol","sequencia-30":"promessa","dias-100":"ampulheta","sequencia-100":"velocimetro","dias-365":"guitarra",
    "pagina-404":"porta_nada","pixel-1":"raio_x","pixel-partidas-10":"fliper","pixel-zerou":"chapeu_burro","pixel-sem-zoom":"lupa_pixel","pixel-acertos-100":"grafico","pixel-perfeita":"mira","pixel-top10":"podio","ala-lgbt":"arco_iris","categorias-5":"dois_botoes",compartilhou:"aviao",madrugada:"lua","jujubas-10":"bala","jujuba-1":"morango",konami:"controle","todas-raridades":"ovo",noturno:"pata","todos-anos":"microfone","memes-anos-15":"bebe","memes-anos-todos":"disco","todos-anos-fim":"loja",
    "juizo-1":"tridente","ano-1":"pergunta","copa-1":"passaro","jogos-todos":"fichas","juizo-completo":"aureola","ano-10":"luva","copa-fases":"gol","juizo-30":"balanca","copa-campeao":"cambalhota","ano-25":"tesouro",
    "patente-colaborador":"fones","patente-moderador":"escudo","patente-zap":"fogao","patente-viral":"globo","patente-lenda":"carro","mod-1":"carimbo","mod-25":"mao","mod-100":"jornal",
    "tv-1":"remoto","tweets-1":"pombinha","tv-canais":"banheira","tv-30":"olheiras","juizo-7":"placar","ano-zero":"borboleta","ano-dias-7":"cerebro","copa-campeoes-3":"confete","pessoas-10":"multidao","pessoas-50":"poltronas","verbetes-decadas":"ladeira","fontes-5":"aspas","arte-aprovada":"paleta","gastou-1000":"carteira","deu-rara":"cartao","comentou-memes-25":"polemica","notas-baixas-10":"polegar_baixo","memes-42":"quarenta_dois","busca-vazia":"lupa_vazia","parado-10":"tartaruga",platina:"diamante"};
  const icone=(x,bloq)=>G[bloq?(x.secreta?"interroga":"cadeado"):(ICO_ID[x.id]||"estrela")];
  // ícone solto (lista, abas, avisos): o mesmo traço dos emblemas, na cor do texto ao lado
  const ico=(nome,tam,cls)=>`<svg class="cq-ico-s${cls?" "+cls:""}" viewBox="0 0 48 48" width="${tam||16}" height="${tam||16}" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${G[nome]||G.estrela}</svg>`;

  const HEX="M60 5 L108 32 Q110 33 110 35 L110 85 Q110 87 108 88 L60 115 L12 88 Q10 87 10 85 L10 35 Q10 33 12 32 Z";
  const HEXI="M60 17 L98 38 L98 82 L60 103 L22 82 L22 38 Z";
  // facetas da moldura (luz vindo de cima à esquerda)
  const VO=[[60,5],[110,33],[110,87],[60,115],[10,87],[10,33]],VI=[[60,17],[98,38],[98,82],[60,103],[22,82],[22,38]];
  const LUZ=[["#fff",.22],["#000",.08],["#000",.24],["#000",.14],["#fff",.06],["#fff",.34]];
  const FACETAS=VO.map((v,i)=>{const j=(i+1)%6;return `<path d="M${v} L${VO[j]} L${VI[j]} L${VI[i]} Z" fill="${LUZ[i][0]}" opacity="${LUZ[i][1]}"/>`}).join("");
  function emblema(x,o){o=o||{};const tam=o.tam||72,bloq=!!o.bloqueada,r=rarOk(x.raridade),C=COR[r],k="cq"+(++uid);
    const nv=RAR.indexOf(r),holo=r==="mitica",vivo=!bloq;
    // mítica: a moldura holográfica gira as cores sem parar
    const anima=holo&&vivo&&!reduz()?`<animateTransform attributeName="gradientTransform" type="rotate" from="0 .5 .5" to="360 .5 .5" dur="5s" repeatCount="indefinite"/>`:"";
    const frame=holo?`<linearGradient id="${k}f" x1="0" y1="0" x2="1" y2="1">ANIMA<stop offset="0" stop-color="#ff7ae6"/><stop offset=".25" stop-color="#ffe27a"/><stop offset=".5" stop-color="#7affc8"/><stop offset=".75" stop-color="#7ab8ff"/><stop offset="1" stop-color="#c07aff"/></linearGradient>`.replace("ANIMA",anima)
      :`<linearGradient id="${k}f" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${C.f[0]}"/><stop offset=".5" stop-color="${C.f[1]}"/><stop offset="1" stop-color="${C.f[2]}"/></linearGradient>`;
    // adornos por raridade (atrás do hexágono)
    let atras="",frente="";
    if(vivo&&nv>=3){ // lendária e mítica: raios girando atrás de tudo
      let d="";for(let i=0;i<16;i++){const a=i*Math.PI/8,w=.07,R=78;d+=`M60 60L${(60+R*Math.cos(a-w)).toFixed(1)} ${(60+R*Math.sin(a-w)).toFixed(1)}L${(60+R*Math.cos(a+w)).toFixed(1)} ${(60+R*Math.sin(a+w)).toFixed(1)}Z`}
      atras+=`<g class="cq-e-raios"><path d="${d}" fill="url(#${k}r)"/></g>`}
    if(nv>=2){ // asas laterais em camadas
      const a=r==="epica"?C.f[1]:r==="lendaria"?"#f0b429":`url(#${k}f)`,b2=r==="epica"?C.f[2]:r==="lendaria"?"#b07800":`url(#${k}f)`;
      atras+=`<path d="M12 44 L-8 34 L-1 48 L-12 52 L0 60 L-9 68 L12 76 Z" fill="${b2}" opacity=".85"/><path d="M108 44 L128 34 L121 48 L132 52 L120 60 L129 68 L108 76 Z" fill="${b2}" opacity=".85"/>`
        +`<path d="M12 48 L-2 42 L4 53 L-4 57 L5 62 L-2 69 L12 72 Z" fill="${a}"/><path d="M108 48 L122 42 L116 53 L124 57 L115 62 L122 69 L108 72 Z" fill="${a}"/>`}
    if(nv>=3){ // louros embaixo
      const l=r==="lendaria"?"#e0a800":"#9fffe0",l2=r==="lendaria"?"#fff0a0":"#e0fff6";
      for(let i=0;i<5;i++){const y=108-i*9,dx=18+i*6;atras+=`<ellipse cx="${60-dx}" cy="${y}" rx="7.4" ry="3.4" fill="${l}" transform="rotate(${-35+i*8} ${60-dx} ${y})"/><ellipse cx="${60+dx}" cy="${y}" rx="7.4" ry="3.4" fill="${l}" transform="rotate(${35-i*8} ${60+dx} ${y})"/><ellipse cx="${60-dx-1}" cy="${y-1}" rx="3.4" ry="1.2" fill="${l2}" opacity=".7" transform="rotate(${-35+i*8} ${60-dx} ${y})"/><ellipse cx="${60+dx+1}" cy="${y-1}" rx="3.4" ry="1.2" fill="${l2}" opacity=".7" transform="rotate(${35-i*8} ${60+dx} ${y})"/>`}}
    if(holo)frente+=`<path d="M40 5 L46 -11 L53 0 L60 -15 L67 0 L74 -11 L80 5 Z" fill="url(#${k}f)" stroke="#fff" stroke-opacity=".8" stroke-width="1.2" stroke-linejoin="round"/><circle cx="60" cy="-11" r="2.8" fill="#fff"/><circle cx="46" cy="-7" r="1.6" fill="#fff"/><circle cx="74" cy="-7" r="1.6" fill="#fff"/>`;
    if(nv>=1&&nv<=3)frente+=`<path d="${estrela(60,112,8.5,3.6)}" fill="${r==="lendaria"?"#fff3a8":"#fff"}" stroke="${C.f[2]}" stroke-width="1.2" stroke-linejoin="round"/>`;
    // pedrinhas nas pontas laterais (épica para cima)
    if(nv>=2)frente+=[[10,60],[110,60]].map(([px,py])=>`<path d="M${px} ${py-5} L${px+4} ${py} L${px} ${py+5} L${px-4} ${py} Z" fill="${holo?"#fff":C.f[0]}" stroke="${holo?"#c07aff":C.f[2]}" stroke-width="1"/>`).join("");
    // brilhinhos que piscam em volta (épica para cima)
    const cint=vivo&&nv>=2?`<g class="cq-e-cint">${[[4,14,7],[116,22,6],[104,112,5],[14,104,4.5]].slice(0,nv).map(([sx,sy,R])=>`<path d="M${sx} ${sy-R}Q${sx} ${sy} ${sx+R} ${sy}Q${sx} ${sy} ${sx} ${sy+R}Q${sx} ${sy} ${sx-R} ${sy}Q${sx} ${sy} ${sx} ${sy-R}Z" fill="#fff"/>`).join("")}</g>`:"";
    // partículas em órbita (mítica)
    const orb=vivo&&holo?`<g class="cq-e-orb"><circle cx="60" cy="-6" r="2.6" fill="#fff"/><circle cx="126" cy="60" r="1.8" fill="#ffe27a"/><circle cx="60" cy="126" r="2.2" fill="#7affc8"/><circle cx="-6" cy="60" r="1.6" fill="#7ab8ff"/></g>`:"";
    const estrelas=holo?Array.from({length:11},(_,i)=>`<circle cx="${26+((i*37)%68)}" cy="${30+((i*23)%60)}" r="${i%3?0.9:1.5}" fill="#fff" opacity="${.45+(i%3)*.2}"/>`).join(""):"";
    const g=icone(x,bloq),cor=bloq?"#e9edf3":nv>=3&&!holo?"#fffaf0":"#fff";
    return `<svg class="cq-emb cq-${r}${bloq?" cq-bloq":""}" viewBox="-14 -18 148 150" width="${tam}" height="${Math.round(tam*150/148)}" aria-hidden="true" focusable="false">
      <defs>${frame}<linearGradient id="${k}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.m[0]}"/><stop offset="1" stop-color="${C.m[1]}"/></linearGradient>
        <radialGradient id="${k}l" cx=".5" cy=".18" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
        <radialGradient id="${k}r" cx="60" cy="60" r="78" gradientUnits="userSpaceOnUse"><stop offset=".3" stop-color="${C.g}" stop-opacity=".75"/><stop offset="1" stop-color="${C.g}" stop-opacity="0"/></radialGradient>
        <clipPath id="${k}c"><path d="${HEXI}"/></clipPath><clipPath id="${k}h"><path d="${HEX}"/></clipPath></defs>
      <g class="cq-adorno">${atras}</g>
      <path d="${HEX}" fill="url(#${k}f)"/>
      <g clip-path="url(#${k}h)">${FACETAS}</g>
      <path d="${HEX}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.5"/>
      <path d="${HEXI}" fill="url(#${k}m)"/>
      <g clip-path="url(#${k}c)">${estrelas}<path d="${HEXI}" fill="url(#${k}l)"/><path d="M98 82 L60 103 L22 82 L22 70 Q60 92 98 70 Z" fill="#000" opacity=".16"/>
        <rect class="cq-brilho" x="-60" y="0" width="26" height="130" fill="#fff" opacity=".35" transform="skewX(-20)"/></g>
      <path d="${HEXI}" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="2.4" transform="translate(0 1)"/>
      <path d="${HEXI}" fill="none" stroke="${holo?"#fff":C.f[0]}" stroke-opacity=".6" stroke-width="1.2"/>
      <g class="cq-ico" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round">
        <g transform="translate(31 33.4) scale(1.21)" color="#000" opacity=".38">${g}</g>
        <g transform="translate(31 31) scale(1.21)" color="${cor}">${g}</g></g>
      ${frente}${cint}${orb}</svg>`}

  // ---------- marcas de exploração (meme assistido, verbete lido, ano, perfil, 404, segredo) ----------
  const MARCADAS=new Set(),ESPERA=[];
  try{(JSON.parse(sessionStorage.getItem("ns_cq_marcas")||"[]")).forEach(x=>MARCADAS.add(x))}catch(e){}
  function guardar(){try{sessionStorage.setItem("ns_cq_marcas",JSON.stringify([...MARCADAS].slice(-600)))}catch(e){}}
  // retrospectiva: conta cada abertura (não só a primeira), a partir de 01/01/2027 e só de quem está logado
  const RETRO_CONTA=[];
  function retroConta(tipo,ref){if(typeof hojeBR!=="function"||hojeBR()<"2027-01-01"||!window.Api||!Api.retroConta)return;
    if(!logado()){if(RETRO_CONTA.length<60)RETRO_CONTA.push([tipo,ref]);return}Promise.resolve(Api.retroConta(tipo,ref,{silencioso:true})).catch(()=>{})}
  setInterval(()=>{if(RETRO_CONTA.length&&logado())RETRO_CONTA.splice(0).forEach(x=>retroConta(...x))},1500);
  // tweets lidos (nãotwitter): a página do tweet, ou 2 segundos com ele quase inteiro na tela, na lista
  (function tweetsLidos(){const nt=document.getElementById("nt");if(!nt||!("IntersectionObserver"in window))return;const LIDOS=new Set(),T=new Map();
    const leu=id=>{if(LIDOS.has(id))return;LIDOS.add(id);retroConta("tweet",id)},m=/^\/tweet\/(\d{1,15})\/?$/.exec(location.pathname);
    const olho=new IntersectionObserver(es=>es.forEach(e=>{const li=e.target,id=li.dataset.t,ve=e.isIntersecting&&(e.intersectionRatio>=.6||e.intersectionRect.height>innerHeight*.5);clearTimeout(T.get(id));if(ve&&!LIDOS.has(id))T.set(id,setTimeout(()=>{if(li.isConnected&&!document.hidden&&!li.querySelector(".nt-18"))leu(id)},2000))}),{threshold:[0,.3,.6,1]});
    const ver=()=>{if(m&&nt.querySelector(".nt-um .qm")&&!nt.querySelector(".nt-18"))leu(m[1]);nt.querySelectorAll("li[data-t]:not([data-olho])").forEach(li=>{li.dataset.olho=1;olho.observe(li)})};
    new MutationObserver(ver).observe(nt,{childList:true,subtree:true});ver()})();
  async function evento(tipo,ref){if((tipo==="meme"||tipo==="verbete")&&ref!=null)retroConta(tipo,String(ref));return marca(tipo,ref)}
  async function marca(tipo,ref){ref=ref==null?tipo:String(ref);const ch=tipo+":"+ref;if(MARCADAS.has(ch))return;
    if(!window.Api||!Api.conquistaEvento)return;
    if(!logado()){if(ESPERA.length<50&&!ESPERA.includes(ch))ESPERA.push(ch);return}
    MARCADAS.add(ch);guardar();
    try{const r=await Api.conquistaEvento(tipo,ref,{silencioso:true});if(r&&r.nova)agendar(1500)}catch(e){if(!(e&&e.status===429))MARCADAS.delete(ch)}}
  // a sessão chega depois: solta as marcas que estavam esperando
  setInterval(()=>{if(ESPERA.length&&logado())ESPERA.splice(0).forEach(ch=>{const i=ch.indexOf(":");marca(ch.slice(0,i),ch.slice(i+1))})},1500);
  // secreta: 10 minutos com a página aberta na frente, sem mexer em nada (qualquer toque, tecla, rolagem ou mouse recomeça a conta)
  let quieto=Date.now(),avisou=false;["pointermove","pointerdown","keydown","wheel","scroll","touchstart","visibilitychange"].forEach(e=>document.addEventListener(e,()=>{quieto=Date.now()},{passive:true,capture:true}));
  setInterval(()=>{if(avisou||document.hidden||!logado()||Date.now()-quieto<6e5)return;avisou=true;evento("parado")},5000);
  // código secreto dos videogames: ↑ ↑ ↓ ↓ ← → ← → B A no teclado. O controle do Zapeando (jogos.js) tem o dele, para valer também no celular.
  // Guarda só os últimos passos: apertar uma vez a mais no começo não estraga o código
  function codigo(passos,aoAcertar){let u=[];const alvo=passos.join();return k=>{u.push(k);u=u.slice(-passos.length);if(u.join()!==alvo)return false;u=[];evento("konami","konami");som("conquistaPassa");if(aoAcertar)aoAcertar();return true}}
  const tecla=codigo(["arrowup","arrowup","arrowdown","arrowdown","arrowleft","arrowright","arrowleft","arrowright","b","a"]);
  document.addEventListener("keydown",e=>{const t=e.target;if(t&&(t.isContentEditable||/^(input|textarea|select)$/i.test(t.tagName)))return;tecla(String(e.key||"").toLowerCase())});

  // ---------- fila de celebração ----------
  const FILA=[],VISTAS=new Set();let tocando=false,tAg=0,ULTIMO=null;
  const ocupado=()=>!!document.querySelector("#modal.open,dialog[open]:not(.cq-dlg):not(.cq-zoom),.mbox.pa-on,.vw-open");
  async function verificar(){
    if(!window.Api||!Api.conquistas||!logado())return null;
    let r;try{r=await Api.conquistas({silencioso:true})}catch(e){return null}
    ULTIMO=r;
    const novas=(r.nao_vistas||[]).map(id=>r.itens.find(x=>x.id===id)).filter(x=>x&&!FILA.some(f=>f.id===x.id)&&!VISTAS.has(x.id));
    if(novas.length){FILA.push(...novas);FILA.sort((a,b)=>RAR.indexOf(a.raridade)-RAR.indexOf(b.raridade));tocar()}
    return r}
  function agendar(ms){clearTimeout(tAg);tAg=setTimeout(verificar,ms==null?1200:ms)}
  function marcar(id){VISTAS.add(id);try{Api.conquistasVistas([id],{silencioso:true}).catch(()=>{})}catch(e){}}
  const grande=x=>RAR.indexOf(x.raridade)>=2;
  function tocar(){if(tocando||!FILA.length)return;const x=FILA[0];
    // no meio de um bafo (ou na tela que explica o bafo) o aviso taparia o monte: espera acabar
    if(document.hidden||(window.mesaBafo&&mesaBafo.J)||document.querySelector("#btPop.open")||(grande(x)&&ocupado())){setTimeout(tocar,700);return}
    tocando=true;FILA.shift();(grande(x)?cena:aviso)(x)}
  function proxima(){tocando=false;if(FILA.length)setTimeout(tocar,250)}

  // comum e rara: aviso que desce no topo
  function aviso(x){const r=rarOk(x.raridade);marcar(x.id);
    let host=document.getElementById("cqAvisos");if(!host){host=document.createElement("div");host.id="cqAvisos";host.className="cq-avisos";host.setAttribute("aria-live","polite");document.body.appendChild(host)}
    const a=document.createElement("a");a.className="cq-aviso cq-av-"+r;a.href="perfil.html#conquista-"+encodeURIComponent(x.id);
    a.innerHTML=`<span class="cq-av-e">${emblema(x,{tam:58})}</span><span class="cq-av-t"><small>Conquista desbloqueada · ${esc(NOME_RAR[r])}</small><b>${esc(x.nome)}</b><span>${esc(x.desc)}</span></span>`;
    a.addEventListener("click",e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();clearTimeout(t);sai();abrirMinha(x.id).then(ok=>{if(!ok)location.href=a.href})});
    host.appendChild(a);requestAnimationFrame(()=>a.classList.add("on"));som("conquista",r);
    const dur=r==="rara"?5600:4600;
    const sai=()=>{a.classList.add("sai");setTimeout(()=>a.remove(),reduz()?0:420)};
    let t=setTimeout(sai,dur);a.addEventListener("mouseenter",()=>clearTimeout(t));a.addEventListener("mouseleave",()=>{t=setTimeout(sai,1800)});
    setTimeout(proxima,reduz()?600:1300)}

  function particulas(host,r){if(reduz())return;
    const cores={epica:["#b77bff","#e3c8ff","#ffffff","#7ab8ff"],lendaria:["#ffd23f","#fff3b0","#ff9f1c","#ffffff"],mitica:["#ff7ae6","#ffe27a","#7affc8","#7ab8ff","#c07aff","#ffffff"]}[r];
    const n={epica:40,lendaria:70,mitica:110}[r];
    for(let i=0;i<n;i++){const c=document.createElement("i");const sobe=r==="lendaria"&&i%2;
      c.className=sobe?"cq-brasa":"cq-conf";
      c.style.cssText=`left:${Math.random()*100}%;background:${cores[i%cores.length]};--r:${Math.random()*720-360}deg;--x:${Math.random()*160-80}px;animation-delay:${.35+Math.random()*1.1}s;animation-duration:${2.4+Math.random()*1.8}s;width:${sobe?4:6+Math.random()*6}px;height:${sobe?4:8+Math.random()*8}px`;
      host.appendChild(c)}}

  // épica, lendária e mítica: cena em tela cheia
  function cena(x){const r=rarOk(x.raridade),ant=document.activeElement,resto=FILA.filter(grande).length;
    const ov=document.createElement("div");ov.className="cq-ov cq-ov-"+r;ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-labelledby","cqT");ov.setAttribute("aria-describedby","cqD");
    const rot={epica:"Conquista épica desbloqueada!",lendaria:"Conquista lendária desbloqueada!",mitica:"Conquista mítica desbloqueada!"}[r];
    ov.innerHTML=`<div class="cq-fundo" aria-hidden="true"></div><div class="cq-raios" aria-hidden="true"></div><div class="cq-onda" aria-hidden="true"></div><div class="cq-flash" aria-hidden="true"></div>
      <div class="cq-cena"><div class="cq-palco">${r==="mitica"?`<span class="cq-orb" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`:""}${emblema(x,{tam:180})}</div>
        <div class="cq-tx"><p class="cq-rot">${x.secreta?"Segredo descoberto! · ":""}${esc(rot)}</p>
          <h2 id="cqT" class="cq-nome">${esc(x.nome)}</h2><p id="cqD" class="cq-desc">${esc(x.desc)}</p>
          <p class="cq-meta"><span class="cq-pill cq-pill-${r}">${esc(NOME_RAR[r])}</span><span>${esc(GRUPO[x.grupo]||"")}</span>${typeof x.pct==="number"&&x.pct>0&&x.pct<100?`<span>${String(x.pct).replace(".",",")}% dos colecionadores têm</span>`:""}</p>
          <div class="cq-bts"><button type="button" class="cq-bt pri" data-a="ok">${resto?`Próxima (${resto})`:"Continuar"}</button>
            <a class="cq-bt" href="perfil.html#conquistas" data-a="perfil">Ver minhas conquistas</a>${resto?`<button type="button" class="cq-bt gh" data-a="todas">Pular todas</button>`:""}</div>
          ${x.meme?`<a class="cq-meme" href="memepedia.html#${encodeURIComponent(x.meme)}">De onde vem esse nome? Ver na Memepédia</a>`:""}</div></div>`;
    document.body.appendChild(ov);document.documentElement.classList.add("cq-trava");
    particulas(ov,r);marcar(x.id);som("conquista",r);
    requestAnimationFrame(()=>ov.classList.add("on"));
    const bt=ov.querySelector('[data-a="ok"]');setTimeout(()=>bt.focus({preventScroll:true}),reduz()?0:900);
    function fechar(todas){document.removeEventListener("keydown",tecla,true);ov.classList.add("sai");
      if(todas)FILA.splice(0).forEach(f=>marcar(f.id));
      setTimeout(()=>{ov.remove();document.documentElement.classList.remove("cq-trava");if(!FILA.length&&ant&&ant.focus&&ant.isConnected)try{ant.focus({preventScroll:true})}catch(e){}proxima()},reduz()?0:300)}
    function tecla(e){if(e.key==="Escape"){e.preventDefault();fechar(true)}else if(e.key==="Tab"){const f=[...ov.querySelectorAll("button,a")];const i=f.indexOf(document.activeElement);
      if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}}
    document.addEventListener("keydown",tecla,true);
    ov.addEventListener("click",e=>{const a=e.target.closest("[data-a]");if(!a)return;
      if(a.dataset.a==="ok")fechar(false);else if(a.dataset.a==="todas")fechar(true);
      else if(a.dataset.a==="perfil"&&/perfil\.html/.test(location.pathname)&&window.abrirMinhasConquistas){e.preventDefault();fechar(true);setTimeout(()=>abrirMinhasConquistas(),320)}});
  }

  // ---------- anel de progresso ----------
  function anel(ganhas,total,tam){const p=total?ganhas/total:0,R=42,L=2*Math.PI*R,k="cqa"+(++uid);
    return `<svg class="cq-anel" viewBox="0 0 100 100" width="${tam}" height="${tam}" role="img" aria-label="${ganhas} de ${total} conquistas">
      <defs><linearGradient id="${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd23f"/><stop offset=".5" stop-color="#ff7ae6"/><stop offset="1" stop-color="#4aa3ff"/></linearGradient></defs>
      <circle cx="50" cy="50" r="${R}" fill="none" stroke="currentColor" stroke-opacity=".14" stroke-width="9"/>
      <circle cx="50" cy="50" r="${R}" fill="none" stroke="url(#${k})" stroke-width="9" stroke-linecap="round" stroke-dasharray="${(L*p).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 50 50)"/>
      ${tam<80 /* anel pequeno: só o troféu no meio; o número fica no contador do título, legível */
        ?`<g transform="translate(23 23) scale(1.12)" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${G.taca}</g>`
        :`<text x="50" y="50" text-anchor="middle" font-size="27" font-weight="800" font-family="Baloo 2,Inter,sans-serif" fill="currentColor">${ganhas}</text>
      <text x="50" y="69" text-anchor="middle" font-size="${Math.ceil(12.5*100/tam)}" font-weight="600" font-family="Inter,sans-serif" fill="currentColor">de ${total}</text>`}</svg>`}

  // ---------- vitrine do perfil (embaixo da patente, em todos os visuais) ----------
  // cada visual do perfil fala do seu jeito: título, contador e "ver todas" no idioma da rede (o estilo fica no CSS)
  const VOZ={
    homepage:{t:"★ Minhas Conquistas ★",v:"Clique aqui!"},icq:{t:"Conquistas",v:"Ver todas"},orkut:{t:"conquistas",v:"ver todas"},
    fotolog:{t:"conquistas",v:"ver todas »"},msn:{t:"Conquistas",v:"Ver todas"},twitter:{t:"Conquistas",v:"ver todas"},
    facebook:{t:"Conquistas",v:"Ver todas"},ask:{t:"Conquistas",v:"Ver todas"},vine:{t:"Conquistas",v:"Ver todas"},
    instagram:{t:"Conquistas",v:"Ver todas"},batepapo:{t:"Conquistas",v:"ver todas"},winamp:{t:"CONQUISTAS.M3U",v:"▶ PLAY"},
    kazaa:{t:"Conquistas",v:"Abrir pasta"},flogao:{t:"conquistas",v:"ver todas"},myspace:{t:"Conquistas",v:"[ver todas]"},
    blog:{t:"Minhas conquistas",v:"Ver todas »"},tumblr:{t:"conquistas",v:"ver todas"},pinterest:{t:"Pasta: Conquistas",v:"Ver pasta"}};
  function vitrineHTML(cq,eu,o){o=o||{};if(!cq||!cq.itens)return "";
    const por=new Map(cq.itens.map(x=>[x.id,x])),dest=(cq.destaque||[]).map(id=>por.get(id)).filter(Boolean);
    const cont={};cq.itens.forEach(x=>{if(x.ganha_em)cont[x.raridade]=(cont[x.raridade]||0)+1});
    const voz=VOZ[o.layout]||{t:"Conquistas",v:"Ver todas ›"};
    // a caixa toda abre a lista; cada emblema abre o detalhe ampliado da conquista
    return `<div class="cq-vit"><div class="cq-vit-bt" data-cq-todas>
      <button type="button" class="cq-vit-topo" data-cq-todas><b class="cq-vit-tit">${esc(voz.t)}</b><span class="cq-vit-n">${cq.ganhas}/${cq.total}</span><span class="cq-vit-ver">${esc(voz.v)}</span></button>
      <span class="cq-vit-corpo"><span class="cq-vit-anel">${anel(cq.ganhas,cq.total,52)}</span>
        ${cq.ganhas?`<span class="cq-vit-m">${dest.map(x=>`<button type="button" class="cq-vit-i" data-cq-ver="${esc(x.id)}" title="${esc(x.nome)} (${esc(NOME_RAR[rarOk(x.raridade)])})" aria-label="Ver a conquista ${esc(x.nome)}">${emblema(x,{tam:44})}</button>`).join("")}</span>`
          :`<span class="cq-vit-v">${eu?"Abra pacotes, explore o museu e participe para desbloquear a primeira!":"Ainda sem conquistas."}</span>`}</span>
      ${cq.ganhas?`<span class="cq-vit-r">${RAR.slice().reverse().filter(r=>cont[r]).map(r=>`<span><i class="cq-dot cq-dot-${r}"></i>${cont[r]} ${esc(plural(NOME_RAR[r].toLowerCase(),cont[r]))}</span>`).join("")}</span>`:""}</div></div>`}

  // ---------- detalhe: a conquista "cresce" do lugar onde foi tocada até o meio da tela ----------
  // de quem são as conquistas na tela: o perfil aberto (perfil.html define Conquistas.dono) ou quem está logado
  function donoConquistas(){const d=window.Conquistas&&Conquistas.dono;if(d&&d.apelido)return d;
    const u=typeof SESSAO!=="undefined"&&SESSAO&&SESSAO.usuario;return u?{apelido:u.apelido,gato:u.avatar_gato,eu:true}:{apelido:"",gato:null,eu:true}}
  // "Imagem para o Discord" só para quem ganhou: no perfil de outra pessoa a conquista abre normal, sem compartilhar
  // efeitos do detalhe: quanto mais rara, mais coisa acontece (brilhos, brasas, aurora, partículas em órbita)
  const FX_N={comum:0,rara:6,epica:12,lendaria:18,mitica:26};
  function efeitos(r){const n=FX_N[r]||0;let h="";
    for(let i=0;i<n;i++){const a=(i*137.5)%360,dist=38+((i*29)%48),tam=r==="mitica"?3+(i%4)*1.6:2.5+(i%3)*1.5;
      h+=`<i style="--a:${a.toFixed(1)}deg;--d:${dist}%;--t:${tam.toFixed(1)}px;--atraso:${((i*.37)%3).toFixed(2)}s;--dur:${(2.6+(i%5)*.55).toFixed(2)}s"></i>`}
    return `<span class="cq-zoom-fx" aria-hidden="true">${r==="lendaria"||r==="mitica"?'<span class="cq-zoom-aura"></span>':""}${r==="mitica"?'<span class="cq-zoom-aurora"></span>':""}<span class="cq-zoom-pts">${h}</span></span>`}
  function detalhe(x,origem,dono){if(!x)return;const de=()=>dono||donoConquistas();const r=rarOk(x.raridade),g=!!x.ganha_em,pg=x.progresso;
    document.querySelector("dialog.cq-zoom")?.remove();
    const d=document.createElement("dialog");d.className="cq-zoom cq-zoom-"+r+(g?"":" bloq");d.setAttribute("aria-labelledby","cqZT");
    d.innerHTML=`<div class="cq-zoom-in">${g?efeitos(r):""}<button type="button" class="cq-x" data-x aria-label="Fechar">✕</button>
      <div class="cq-zoom-palco">${g&&RAR.indexOf(r)>=2?'<span class="cq-zoom-luz cq-zoom-luz2" aria-hidden="true"></span>':""}<span class="cq-zoom-luz" aria-hidden="true"></span><span class="cq-zoom-e">${emblema(x,{tam:200,bloqueada:!g})}</span></div>
      <p class="cq-zoom-r"><span class="cq-pill cq-pill-${r}">${esc(NOME_RAR[r])}</span><span>${esc(GRUPO[x.grupo]||"")}</span></p>
      <h2 id="cqZT">${esc(x.nome)}</h2><p class="cq-zoom-d">${esc(x.desc)}</p>
      ${!g&&pg?`<div class="cq-zoom-pg"><span class="cq-barra" role="progressbar" aria-label="Progresso" aria-valuenow="${pg.atual}" aria-valuemin="0" aria-valuemax="${pg.meta}"><i style="width:${Math.max(2,Math.round(pg.atual/pg.meta*100))}%"></i></span><small>${pg.atual.toLocaleString("pt-BR")} de ${pg.meta.toLocaleString("pt-BR")}</small></div>`:""}
      <p class="cq-zoom-q">${g?`✓ Desbloqueada em ${esc(dataBR(x.ganha_em))}`:x.em_breve?`${ico("cadeado",15)} Em breve: chega com o jogo Pixel Meme, na Memepédia`:`${ico("cadeado",15)} Ainda bloqueada`}${!x.em_breve&&typeof x.pct==="number"?(x.pct>0?` · ${String(x.pct).replace(".",",")}% dos colecionadores têm`:" · ninguém tem ainda"):""}</p>
      ${g&&de().eu?`<div class="cq-shr">${logado()&&window.Api&&Api.publicar?`<button type="button" class="shrbtn" data-pub><span class="ci">${typeof icon==="function"?icon("share"):ico("camera",18)}</span><span class="tx">Compartilhar no seu perfil<small>Vira um post no seu perfil</small></span><span class="chev" aria-hidden="true">›</span></button>`:""}
        ${typeof carregarCompartilhar==="function"?`<button type="button" class="shrbtn shr-discord" data-shr><span class="ci">${typeof ICO_DISCORD==="string"?ICO_DISCORD:""}</span><span class="tx">Compartilhar no Discord<small>Imagem ou GIF da conquista</small></span><span class="chev" aria-hidden="true">›</span></button>`:""}</div>`:""}
      ${x.meme?`<a class="cq-bt" href="memepedia.html#${encodeURIComponent(x.meme)}">De onde vem o nome? Ver na Memepédia</a>`:""}</div>`;
    document.body.appendChild(d);d.showModal();som("conquistaPassa");
    // FLIP: o emblema sai do tamanho e da posição de onde foi tocado
    const alvo=d.querySelector(".cq-zoom-e"),caixa=d.querySelector(".cq-zoom-in");
    if(origem&&origem.getBoundingClientRect&&!reduz()){const a=origem.getBoundingClientRect(),b=alvo.getBoundingClientRect();
      if(a.width&&b.width){const sx=a.width/b.width,dx=(a.left+a.width/2)-(b.left+b.width/2),dy=(a.top+a.height/2)-(b.top+b.height/2);
        alvo.style.transform=`translate(${dx}px,${dy}px) scale(${sx})`;caixa.classList.add("entrando");
        requestAnimationFrame(()=>requestAnimationFrame(()=>{alvo.classList.add("voa");alvo.style.transform="";caixa.classList.remove("entrando")}))}}
    const fechar=()=>{if(!d.open)return;d.classList.add("sai");setTimeout(()=>d.close(),reduz()?0:180)};
    d.addEventListener("click",e=>{if(e.target===d||e.target.closest("[data-x]"))fechar();
      // compartilhar no perfil: o mesmo caminho do álbum (aviso de como vai aparecer, legenda opcional, publicar)
      if(e.target.closest("[data-pub]")){const caixa=d.querySelector(".cq-shr"),u=typeof SESSAO!=="undefined"&&SESSAO&&SESSAO.usuario;
        caixa.innerHTML=`<div class="cq-pubf"><h3>Compartilhar no seu perfil</h3><p>A conquista <b>${esc(x.nome)}</b> vai aparecer nas publicações do seu perfil, para quem visitar.</p>
          <label for="cqPubL">Legenda (opcional)</label><textarea id="cqPubL" maxlength="140" rows="3" placeholder="Escreva algo sobre essa conquista…"></textarea><small id="cqPubN" aria-live="polite">140 caracteres restantes</small>
          <div class="cq-pubf-bt"><button type="button" class="cq-bt pri" data-pubok>Publicar no meu perfil</button><button type="button" class="cq-bt" data-pubx>Cancelar</button></div><p class="cq-pub-msg" role="status" aria-live="polite"></p></div>`;
        const t=caixa.querySelector("textarea");t.oninput=()=>{caixa.querySelector("#cqPubN").textContent=`${140-[...t.value].length} caracteres restantes`};t.focus();
        caixa.querySelector("[data-pubx]").onclick=()=>{d.close();detalhe(x,origem,dono)};
        caixa.querySelector("[data-pubok]").onclick=async ev=>{const b=ev.currentTarget,m=caixa.querySelector(".cq-pub-msg");b.disabled=true;m.textContent="Publicando…";
          try{await Api.publicar({conquista_id:x.id,legenda:t.value.trim()||null},{silencioso:true});som("conquistaPassa");
            try{document.dispatchEvent(new CustomEvent("ns:publicou",{detail:{tipo:"conquista",id:x.id}}))}catch(er){}
            m.textContent="Publicado no seu perfil!";if(typeof toast==="function")toast("Publicado no seu perfil!");
            caixa.querySelector(".cq-pubf-bt").innerHTML=`${u&&!/perfil\.html/.test(location.pathname)?`<a class="cq-bt pri" href="perfil.html?u=${encodeURIComponent(u.apelido)}">Ver no meu perfil</a>`:""}<button type="button" class="cq-bt" data-x>Fechar</button>`}
          catch(er){b.disabled=false;m.textContent=(er&&er.erro)||"Não consegui publicar agora."}};return}
      const sb=e.target.closest("[data-shr]");if(sb){const q=de();if(!q.eu)return;sb.disabled=true;
        carregarCompartilhar().then(C=>{d.close();C.conquista(x,{apelido:q.apelido,gato:q.gato,eu:q.eu,origem})}).catch(()=>{sb.disabled=false;if(typeof toast==="function")toast("Não consegui abrir agora. Tente de novo.")})}});
    d.addEventListener("cancel",e=>{e.preventDefault();fechar()});
    d.addEventListener("close",()=>{setTimeout(()=>d.remove(),30);if(origem&&origem.isConnected&&origem.focus)try{origem.focus({preventScroll:true})}catch(e){}});
    d.querySelector("[data-x]").focus({preventScroll:true})}

  // clique no aviso ou no sininho: abre a conquista de quem está logado aqui mesmo, sem passar pelo perfil.
  // devolve false se não achar (aí quem chamou segue o link)
  async function abrirMinha(id,nome){
    const acha=r=>r&&r.itens&&r.itens.find(x=>x.ganha_em&&(id?x.id===id:x.nome===nome));
    let r=ULTIMO,x=acha(r);
    if(!x){if(!window.Api||!Api.conquistas||!logado())return false;
      try{r=await Api.conquistas({silencioso:true})}catch(e){return false}ULTIMO=r;x=acha(r)}
    if(!x)return false;
    // já está vendo: não comemora de novo depois
    const i=FILA.findIndex(f=>f.id===x.id);if(i>=0)FILA.splice(i,1);
    if((r.nao_vistas||[]).includes(x.id)&&!VISTAS.has(x.id))marcar(x.id);
    const u=SESSAO.usuario;detalhe(x,null,{apelido:u.apelido,gato:u.avatar_gato,eu:true});return true}

  // ---------- lista completa (diálogo) ----------
  // ícone de cada grupo e "moldura" de cada rede na lista completa (texto da barra de janela/site; sem logos)
  const IC_GRUPO_N={especial:"coroa",envios:"vhs",album:"cartas",trocas:"troca",comunidade:"balao",exploracao:"mapa",frequencia:"calendario",jogos:"tridente",patentes:"escudo",pixelmeme:"pixel",secretas:"interroga"};
  const icGrupo=(gk,tam)=>ico(IC_GRUPO_N[gk]||"estrela",tam||18);
  const JANELA={homepage:a=>`conquistas.htm - Netscape Navigator`,icq:a=>`Conquistas de ${a} · Online`,msn:a=>`Conquistas — ${a} (Online)`,winamp:()=>`CONQUISTAS.M3U · PLAYLIST EDITOR`,
    kazaa:()=>`Meus arquivos compartilhados › Conquistas`,batepapo:a=>`Sala: Conquistas de ${a}`,orkut:a=>`Início › ${a} › conquistas`,fotolog:a=>`${a} › conquistas`,
    twitter:a=>`@${a} › Conquistas`,facebook:a=>`${a} › Conquistas`,ask:a=>`@${a} › Conquistas`,vine:a=>`${a} › Conquistas`,instagram:a=>`${a} · conquistas`,
    flogao:a=>`flog de ${a} › conquistas`,myspace:a=>`${a}'s Conquistas`,blog:a=>`Blog de ${a} › Conquistas`,tumblr:a=>`${a} › conquistas`,pinterest:a=>`${a} › Pasta: Conquistas`};
  function abrirLista(cq,o){o=o||{};if(!cq||!cq.itens)return;
    const eu=!!o.eu,max=3;let dest=(cq.destaque_escolhido?cq.destaque:[]).slice(0,max),filtro="todas";
    const revelados=new Set(); // secretas que a pessoa pediu para revelar o nome (uma por uma)
    // lista ou grade: a escolha fica guardada neste navegador
    let modo="lista";try{modo=localStorage.getItem("ns_cq_modo")==="grade"?"grade":"lista"}catch(e){}
    const lay=(o.layout||"").replace(/[^a-z]/g,""),apel=esc(o.apelido||"você");
    let d=document.querySelector("dialog.cq-dlg");if(d)d.remove();
    d=document.createElement("dialog");d.className="cq-dlg"+(lay?" cq-lay-"+lay:"");d.setAttribute("aria-labelledby","cqLT");
    const pct=cq.total?Math.round(cq.ganhas/cq.total*100):0;
    const cont={},tot={};cq.itens.forEach(x=>{if(x.em_breve)return;const r=rarOk(x.raridade);tot[r]=(tot[r]||0)+1;if(x.ganha_em)cont[r]=(cont[r]||0)+1});
    const pctPg=x=>x.progresso&&x.progresso.meta?Math.min(1,x.progresso.atual/x.progresso.meta):0;
    let n=0;
    const card=x=>{const g=!!x.ganha_em,r=rarOk(x.raridade),pg=x.progresso,pode=!g&&x.secreta&&x.spoiler,sp=pode&&revelados.has(x.id),id0=x.id;
      if(sp)x=Object.assign({},x,{nome:x.spoiler.nome});
      return `<li class="cq-card cq-c-${r}${g?" ganha":" bloq"}${x.em_breve?" breve":""}" data-g="${esc(x.grupo)}" style="--i:${Math.min(n++,18)}">
        <span class="cq-card-fita" aria-hidden="true">${esc(NOME_RAR[r])}</span>
        <button type="button" class="cq-card-e" data-cq-ver="${esc(x.id)}" aria-label="Ampliar ${esc(x.nome)}">${emblema(x,{tam:64,bloqueada:!g})}</button>
        <span class="cq-card-t"><span class="cq-card-r">${esc(NOME_RAR[r])}${sp?` · <span class="cq-card-sp">revelada</span>`:""}</span><b>${esc(x.nome)}</b><span class="cq-card-d">${esc(x.desc)}</span>
          ${!g&&pg?`<span class="cq-barra" role="progressbar" aria-label="Progresso" aria-valuenow="${pg.atual}" aria-valuemin="0" aria-valuemax="${pg.meta}"><i style="width:${Math.max(2,Math.round(pg.atual/pg.meta*100))}%"></i></span><small>${pg.atual.toLocaleString("pt-BR")} de ${pg.meta.toLocaleString("pt-BR")}</small>`:""}
          ${pode?`<button type="button" class="cq-revela" data-revelar="${esc(id0)}" aria-pressed="${sp}">${ico("olho",16)}<span>${sp?"Esconder o nome":"Revelar o nome"}</span></button>`:""}
          <small class="cq-card-q">${g?`✓ Desbloqueada em ${esc(dataBR(x.ganha_em))}`:x.em_breve?`${ico("cadeado",13)} Em breve: chega com o jogo Pixel Meme`:`${ico("cadeado",13)} Bloqueada`}${!x.em_breve&&typeof x.pct==="number"?(x.pct>0?` · ${String(x.pct).replace(".",",")}% têm`:" · ninguém tem ainda"):""}</small>
          ${g&&x.meme?`<a class="cq-card-m" href="memepedia.html#${encodeURIComponent(x.meme)}">Ver o meme na Memepédia</a>`:""}</span>
        ${eu&&g?`<button type="button" class="cq-est" data-est="${esc(x.id)}" aria-pressed="${dest.includes(x.id)}" title="Mostrar na vitrine do perfil">${dest.includes(x.id)?"★":"☆"}<span class="cq-sr">Destacar no perfil</span></button>`:""}</li>`};
    const ordenar=l=>l.slice().sort((a,b)=>(!!b.ganha_em-!!a.ganha_em)||RAR.indexOf(b.raridade)-RAR.indexOf(a.raridade));
    // "quase lá": as bloqueadas com mais progresso (só o dono vê progresso)
    const quase=cq.itens.filter(x=>!x.ganha_em&&pctPg(x)>0&&x.id!=="platina").sort((a,b)=>pctPg(b)-pctPg(a)).slice(0,3);
    const quaseHTML=()=>filtro!=="todas"||!quase.length?"":`<section class="cq-quase" aria-label="Quase lá"><h3>${ico("fogo",18)} Quase lá</h3><ul>${quase.map(x=>{const p=Math.round(pctPg(x)*100);
      return `<li class="cq-c-${rarOk(x.raridade)}"><span class="cq-quase-e">${emblema(x,{tam:40,bloqueada:true})}</span><span class="cq-quase-t"><b>${esc(x.nome)}</b><span class="cq-quase-d">${esc(x.desc)}</span><span class="cq-barra" role="progressbar" aria-label="Progresso de ${esc(x.nome)}" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(3,p)}%"></i></span><small>${p}% · ${x.progresso.atual.toLocaleString("pt-BR")} de ${x.progresso.meta.toLocaleString("pt-BR")}</small></span></li>`}).join("")}</ul></section>`;
    const grupos=()=>{n=0;return quaseHTML()+ORDEM_GRUPO.filter(gk=>filtro==="todas"||filtro===gk).map(gk=>{const l=cq.itens.filter(x=>x.grupo===gk);if(!l.length)return "";const t=l.filter(x=>x.ganha_em).length;
      return `<section class="cq-gr"><h3><span class="cq-gr-ic" aria-hidden="true">${icGrupo(gk,20)}</span><span class="cq-gr-n">${esc(GRUPO[gk])}</span><small>${t} de ${l.length}</small><span class="cq-gr-b" aria-hidden="true"><i style="width:${Math.round(t/l.length*100)}%"></i></span></h3><ul>${ordenar(l).map(card).join("")}</ul></section>`}).join("")};
    const abas=["todas",...ORDEM_GRUPO.filter(gk=>cq.itens.some(x=>x.grupo===gk))];
    // vitrine em destaque no cabeçalho: as escolhidas ou, sem escolha, as mais raras
    const vit=(dest.length?dest.map(id=>cq.itens.find(x=>x.id===id)).filter(Boolean):ordenar(cq.itens.filter(x=>x.ganha_em))).slice(0,3);
    // barra por raridade: cada fatia é do tamanho do total daquela raridade; o preenchido é o que já tem
    const rbar=`<span class="cq-rbar" aria-hidden="true">${RAR.slice().reverse().filter(r=>tot[r]).map(r=>`<span class="cq-rbar-s cq-c-${r}" style="flex:${tot[r]}"><i style="width:${Math.round((cont[r]||0)/tot[r]*100)}%"></i></span>`).join("")}</span>`;
    const jan=JANELA[lay]?JANELA[lay](apel):"";
    d.innerHTML=`<div class="cq-dlg-in">
      ${jan?`<div class="cq-jan"><span class="cq-jan-t">${jan}</span><span class="cq-jan-bts" aria-hidden="true"><i>_</i><i>□</i></span><button type="button" class="cq-jan-x" data-x aria-label="Fechar">✕</button></div>`:""}
      <header class="cq-dlg-h">
        <div class="cq-dlg-anel">${anel(cq.ganhas,cq.total,96)}</div>
        <div class="cq-dlg-tit"><h2 id="cqLT">${eu?"Minhas conquistas":`Conquistas de ${apel}`}</h2>
          <p><b>${pct}%</b> do museu completo${eu?` · <span id="cqDestN">${dest.length} de ${max} na vitrine</span>`:""}</p>
          ${rbar}
          <p class="cq-dlg-rar">${RAR.slice().reverse().map(r=>`<span class="cq-chip cq-chip-${r}"><i class="cq-dot cq-dot-${r}"></i>${cont[r]||0}/${tot[r]||0} ${esc(NOME_RAR[r])}</span>`).join("")}</p></div>
        ${vit.length?`<div class="cq-dlg-vit" role="group" aria-label="Em destaque"><span class="cq-dlg-vit-t">Em destaque</span><span class="cq-dlg-vit-m">${vit.map(x=>`<span title="${esc(x.nome)}">${emblema(x,{tam:58})}</span>`).join("")}</span></div>`:""}
        <button type="button" class="cq-x" data-x aria-label="Fechar">✕</button></header>
      <nav class="cq-abas" role="tablist" aria-label="Filtrar conquistas">${abas.map(a=>`<button type="button" role="tab" aria-selected="${a===filtro}" data-aba="${a}">${a==="todas"?`${ico("brilhos",16)} Todas`:`${icGrupo(a,16)} ${esc(GRUPO[a])}`}</button>`).join("")}</nav>
      <div class="cq-ferr"><div class="cq-modo" role="group" aria-label="Ver as conquistas em">
          <button type="button" data-modo="lista" aria-pressed="${modo==="lista"}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.3" fill="currentColor"/><circle cx="4.5" cy="12" r="1.3" fill="currentColor"/><circle cx="4.5" cy="18" r="1.3" fill="currentColor"/></svg>Lista</button>
          <button type="button" data-modo="grade" aria-pressed="${modo==="grade"}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg>Grade</button></div></div>
      ${eu?`<p class="cq-dica">Toque na ☆ para escolher até ${max} conquistas para a vitrine. Sem escolha, aparecem as mais raras.</p>`:""}
      <div class="cq-grs cq-${modo}">${grupos()}</div>
      ${eu?`<footer><span class="cq-msg" role="status" aria-live="polite"></span><button type="button" class="cq-bt pri" data-salvar>Salvar vitrine</button></footer>`:""}</div>`;
    document.body.appendChild(d);
    const msg=d.querySelector(".cq-msg"),nEl=d.querySelector("#cqDestN"),grs=d.querySelector(".cq-grs");
    d.addEventListener("click",async e=>{
      if(e.target===d||e.target.closest("[data-x]")){d.close();return}
      const zv=e.target.closest("[data-cq-ver]");if(zv){let it=cq.itens.find(x=>x.id===zv.dataset.cqVer);
        if(it&&revelados.has(it.id)&&!it.ganha_em&&it.spoiler)it=Object.assign({},it,{nome:it.spoiler.nome});detalhe(it,zv);return}
      const ab=e.target.closest("[data-aba]");
      if(ab){filtro=ab.dataset.aba;d.querySelectorAll("[data-aba]").forEach(b=>b.setAttribute("aria-selected",String(b===ab)));
        grs.innerHTML=grupos();grs.scrollTop=0;return}
      const mb=e.target.closest("[data-modo]");
      if(mb){modo=mb.dataset.modo;try{localStorage.setItem("ns_cq_modo",modo)}catch(er){}
        d.querySelectorAll("[data-modo]").forEach(b=>b.setAttribute("aria-pressed",String(b===mb)));grs.classList.toggle("cq-lista",modo==="lista");grs.classList.toggle("cq-grade",modo==="grade");return}
      const rv=e.target.closest("[data-revelar]");
      if(rv){const id=rv.dataset.revelar;if(revelados.has(id))revelados.delete(id);else revelados.add(id);const y=grs.scrollTop;grs.innerHTML=grupos();grs.scrollTop=y;
        const nb=grs.querySelector(`[data-revelar="${CSS.escape(id)}"]`);nb&&nb.focus({preventScroll:true});return}
      const b=e.target.closest("[data-est]");
      if(b){const id=b.dataset.est,on=dest.includes(id);
        if(!on&&dest.length>=max){msg.textContent=`Você já escolheu ${max}. Tire uma estrela antes.`;return}
        dest=on?dest.filter(x=>x!==id):dest.concat(id);b.setAttribute("aria-pressed",String(!on));b.firstChild.textContent=on?"☆":"★";
        if(nEl)nEl.textContent=`${dest.length} de ${max} na vitrine`;msg.textContent="";som("vitrine",dest.length);return}
      const s=e.target.closest("[data-salvar]");
      if(s){s.disabled=true;msg.textContent="Salvando…";
        try{await Api.conquistasDestaque(dest,{silencioso:true});msg.textContent="Vitrine salva!";som("conquistaPassa");if(o.aoSalvar)o.aoSalvar(dest);setTimeout(()=>d.open&&d.close(),500)}
        catch(err){msg.textContent=(err&&err.erro)||"Não deu para salvar agora.";s.disabled=false}}});
    d.addEventListener("close",()=>setTimeout(()=>d.remove(),50));
    d.showModal();const f=[...d.querySelectorAll("[data-x]")].find(b=>b.offsetParent);f&&f.focus({preventScroll:true})}

  // ---------- pergunta ao servidor depois das ações que podem dar conquista ----------
  function ligarApi(){if(!window.Api||Api.__conquistas)return;Api.__conquistas=true;
    ["visita","abrir","trocaAceitar","recadar","publicar","jujuba","perfil"].forEach(k=>{const f=Api[k];if(typeof f!=="function")return;
      Api[k]=function(){return f.apply(this,arguments).then(r=>{agendar(k==="visita"?1600:900);return r})}})}
  ligarApi();
  // a visita do dia pode ter saído antes deste arquivo carregar: confere uma vez quando a sessão estiver pronta
  (()=>{let n=0;const t=setInterval(()=>{if(logado()){clearInterval(t);agendar(1800)}else if(++n>40)clearInterval(t)},500)})();

  window.Conquistas={emblema,evento,codigo,verificar,agendar,vitrineHTML,abrirLista,detalhe,abrirMinha,ultimo:()=>ULTIMO};
})();
