// Compartilhar como imagem (feito para o Discord): conquista, figurinha ou o próprio perfil viram uma arte PNG.
// A pessoa escolhe o formato (Cartão, Quadrado, Faixa), o fundo e o que aparece (apelido, gatinho, data, % de
// colecionadores, legenda própria). O perfil usa as cores e a letra da rede que a pessoa escolheu no perfil.
// Depois: copiar a imagem (cola no Discord com Ctrl+V), baixar o PNG, mandar pelo compartilhar do celular ou copiar
// um texto com o link. Tudo é desenhado num <canvas> no próprio navegador (nada vai para o servidor). Carregado sob demanda.
(function(){
  "use strict";
  if(window.Compartilhar)return;
  const PREF_K="ns_share_pref";
  const LAYOUTS={cartao:{n:"Cartão",w:1200,h:630,d:"Chat do Discord"},quadrado:{n:"Quadrado",w:1080,h:1080,d:"Post e avatar"},faixa:{n:"Faixa",w:1500,h:500,d:"Banner largo"}};
  const FUNDOS={rede:"Do meu perfil",raridade:"Raridade",ceu:"Céu do site",noite:"Noite",retro:"Retrô"};
  const COR_CQ={comum:"#9fb0c8",rara:"#4aa3ff",epica:"#b07cff",lendaria:"#ffc83d",mitica:"#ff7ae6"};
  const NOME_CQ={comum:"Comum",rara:"Rara",epica:"Épica",lendaria:"Lendária",mitica:"Mítica"};
  // cara de cada rede do perfil (as mesmas cores e letras do perfil; o nome da rede é escrito em letra comum, sem logo)
  const REDE={
    homepage:{n:"Minha Home Page",bg:["#008080","#004d4d"],barra:"#c0c0c0",bt:"#000",marca:"#000080",txt:"#ffffff",sub:"#ffff66",card:"#000000",borda:"#ffff00",acc:"#00ffff",f:'"Times New Roman", Times, serif',r:0},
    icq:{n:"ICQ",bg:["#139a9a","#006b6b"],barra:"#3a8ee6",bt:"#fff",marca:"#fff",txt:"#0b2010",sub:"#2f4f2f",card:"#f0f0f0",borda:"#7f9db9",acc:"#2f9a2a",f:"Tahoma, Verdana, sans-serif",r:4},
    orkut:{n:"orkut",bg:["#e5ecf4","#c9d7ea"],barra:"#ffffff",bt:"#3b5998",marca:"#e3007a",txt:"#222222",sub:"#3b5998",card:"#ffffff",borda:"#bfd0ea",acc:"#e3007a",f:"Verdana, Tahoma, sans-serif",r:8},
    fotolog:{n:"fotolog",bg:["#e9e9e9","#cfcfcf"],barra:"#222222",bt:"#fff",marca:"#ffffff",txt:"#222222",sub:"#555555",card:"#ffffff",borda:"#cccccc",acc:"#ff6600",f:"Verdana, Tahoma, sans-serif",r:0},
    msn:{n:"Messenger",bg:["#5a9be8","#c9e4fb"],barra:"#1d5fbf",bt:"#fff",marca:"#ffffff",txt:"#10233f",sub:"#2c4a7a",card:"#ffffff",borda:"#7a96b8",acc:"#2f9a2a",f:'"Segoe UI", Tahoma, sans-serif',r:6},
    twitter:{n:"twitter",bg:["#9ae4e8","#c0f0f2"],barra:"#ffffff",bt:"#0084b4",marca:"#33ccff",txt:"#333333",sub:"#0084b4",card:"#ffffff",borda:"#c0deed",acc:"#0084b4",f:'"Lucida Grande", Arial, sans-serif',r:6},
    facebook:{n:"facebook",bg:["#ffffff","#e9ebee"],barra:"#3b5998",bt:"#fff",marca:"#ffffff",txt:"#333333",sub:"#3b5998",card:"#f7f7f7",borda:"#d8dfea",acc:"#3b5998",f:'"Lucida Grande", Tahoma, sans-serif',r:3},
    ask:{n:"ask.fm",bg:["#6fd0f5","#3aa3d6"],barra:"#277caa",bt:"#fff",marca:"#ffffff",txt:"#222222",sub:"#277caa",card:"#ffffff",borda:"#cfe0ea",acc:"#277caa",f:'"Helvetica Neue", Arial, sans-serif',r:14},
    vine:{n:"vine",bg:["#f0f0f0","#dcdcdc"],barra:"#008564",bt:"#fff",marca:"#ffffff",txt:"#333333",sub:"#006b4e",card:"#ffffff",borda:"#e2e2e2",acc:"#008564",f:'"Helvetica Neue", Helvetica, Arial, sans-serif',r:12},
    instagram:{n:"Instagram",bg:["#e4e4e4","#d2d2d2"],barra:"#ffffff",bt:"#262626",marca:"#262626",txt:"#262626",sub:"#555555",card:"#ffffff",borda:"#dbdbdb",acc:"#0078c7",f:'"Helvetica Neue", Helvetica, Arial, sans-serif',r:10},
    batepapo:{n:"Bate-papo",bg:["#eef2f8","#d6deec"],barra:"#1b2a44",bt:"#ffcc00",marca:"#ffcc00",txt:"#1b2a44",sub:"#3b4660",card:"#fffbe6",borda:"#f0c060",acc:"#1b2a44",f:"Verdana, Tahoma, sans-serif",r:4},
    winamp:{n:"WINAMP",bg:["#14141c","#23232f"],barra:"#2b2b3a",bt:"#e6e6ee",marca:"#d4a017",txt:"#e6e6ee",sub:"#00e600",card:"#000000",borda:"#4a4a5a",acc:"#00e600",f:"Tahoma, Arial, sans-serif",r:2},
    kazaa:{n:"Kazaa",bg:["#5a8fd8","#69b14a"],barra:"#0a246a",bt:"#fff",marca:"#ffffff",txt:"#000000",sub:"#0a246a",card:"#ece9d8",borda:"#0a246a",acc:"#0a246a",f:"Tahoma, Verdana, sans-serif",r:3},
    flogao:{n:"flogão",bg:["#fff3e6","#ffd9b3"],barra:"#b34a00",bt:"#fff",marca:"#ffffff",txt:"#222222",sub:"#a34800",card:"#ffffff",borda:"#ffb27a",acc:"#c45100",f:"Verdana, Tahoma, sans-serif",r:3},
    myspace:{n:"myspace",bg:["#e5e5e5","#cfcfcf"],barra:"#5078a0",bt:"#fff",marca:"#ffffff",txt:"#000000",sub:"#003399",card:"#ffffff",borda:"#6698cb",acc:"#003399",f:"Verdana, Arial, sans-serif",r:0},
    blog:{n:"Meu blog",bg:["#ffffff","#f3efe6"],barra:"#b55c00",bt:"#fff",marca:"#ffffff",txt:"#333333",sub:"#666666",card:"#fdfcf9",borda:"#d3cbbb",acc:"#b55c00",f:'Georgia, "Times New Roman", serif',r:2},
    tumblr:{n:"tumblr",bg:["#2c4762","#36465d"],barra:"#1c3044",bt:"#fff",marca:"#ffffff",txt:"#ffffff",sub:"#c3d0dd",card:"#ffffff",borda:"#1c3044",acc:"#529ecc",f:'"Helvetica Neue", Helvetica, Arial, sans-serif',r:8},
    pinterest:{n:"Pinterest",bg:["#f2f0f0","#e2dede"],barra:"#ffffff",bt:"#cb2027",marca:"#cb2027",txt:"#333333",sub:"#666666",card:"#ffffff",borda:"#e2dede",acc:"#cb2027",f:'"Helvetica Neue", Helvetica, Arial, sans-serif',r:12}
  };
  const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const PREF0={layout:"cartao",fundo:"raridade",apelido:true,gato:true,data:true,pct:true};
  const pref=()=>{try{return Object.assign({},PREF0,JSON.parse(localStorage.getItem(PREF_K)||"{}"))}catch(e){return Object.assign({},PREF0)}};
  const salvarPref=p=>{try{const {legenda,...r}=p;localStorage.setItem(PREF_K,JSON.stringify(r))}catch(e){}};
  const hex2rgb=h=>{h=String(h).trim().replace("#","");if(h.length===3)h=h.split("").map(c=>c+c).join("");const n=parseInt(h.slice(0,6),16);return [n>>16&255,n>>8&255,n&255]};
  const mix=(a,b,t)=>{const x=hex2rgb(a),y=hex2rgb(b);return "#"+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,"0")).join("")};
  const lum=h=>{const [r,g,b]=hex2rgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b};
  const contra=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  const legivel=(fg,bg)=>contra(fg,bg)>=4.5?fg:(lum(bg)>.4?"#111111":"#ffffff");
  const svgImg=(svg)=>new Promise(ok=>{if(!svg)return ok(null);const s=svg.replace(/^<svg(?![^>]*xmlns=)/,'<svg xmlns="http://www.w3.org/2000/svg"');const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s)});
  const urlImg=(u)=>new Promise(ok=>{if(!u)return ok(null);const i=new Image();i.crossOrigin="anonymous";i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=u});
  async function imgSegura(u){ // imagem que pode ir para o canvas sem travar a exportação (mesmo site ou com CORS)
    if(!u)return null;let i=await urlImg(u);
    if(!i&&/\/memes\/p\//.test(u)&&typeof MINI_ORIG!=="undefined"&&MINI_ORIG[u])i=await urlImg(MINI_ORIG[u]); // sem o build: a original
    if(!i)return null;
    try{const c=document.createElement("canvas");c.width=c.height=2;const x=c.getContext("2d");x.drawImage(i,0,0,2,2);x.getImageData(0,0,1,1);return i}catch(e){return null}}
  const fontes=async()=>{try{await Promise.all(['800 40px "Baloo 2"','700 20px Inter','500 20px Inter','800 20px Inter'].map(f=>document.fonts.load(f)));}catch(e){}};
  function quebrar(ctx,txt,max,linhas){const ps=String(txt||"").split(/\s+/).filter(Boolean),out=[];let l="";
    for(const p of ps){const t=l?l+" "+p:p;if(ctx.measureText(t).width<=max)l=t;else{if(l)out.push(l);l=p;if(out.length===linhas)break}}
    if(out.length<linhas&&l)out.push(l);
    for(let i=0;i<out.length;i++)if(ctx.measureText(out[i]).width>max){let u=out[i];while(u&&ctx.measureText(u+"…").width>max)u=u.slice(0,-1);out[i]=u+"…"}
    if(out.length===linhas&&ps.join(" ")!==out.join(" ")){let u=out[linhas-1];while(u&&ctx.measureText(u+"…").width>max)u=u.slice(0,-1);out[linhas-1]=u.replace(/[\s,.;:]+$/,"")+"…"}
    return out}
  function rr(ctx,x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
  function capa(ctx,im,x,y,w,h){const s=Math.max(w/im.width,h/im.height),iw=im.width*s,ih=im.height*s;ctx.drawImage(im,x+(w-iw)/2,y+(h-ih)/2,iw,ih)}

  // ---------- fundo ----------
  function fundo(ctx,W,H,f,cor,arq,rede){
    if(f==="retro"){ctx.fillStyle="#008080";ctx.fillRect(0,0,W,H);
      const m=Math.round(Math.min(W,H)*.045);ctx.fillStyle="#c0c0c0";ctx.fillRect(m,m,W-2*m,H-2*m);
      ctx.fillStyle="#fff";ctx.fillRect(m,m,W-2*m,3);ctx.fillRect(m,m,3,H-2*m);ctx.fillStyle="#404040";ctx.fillRect(m,H-m-3,W-2*m,3);ctx.fillRect(W-m-3,m,3,H-2*m);
      const g=ctx.createLinearGradient(m,0,W-m,0);g.addColorStop(0,"#000080");g.addColorStop(1,"#1084d0");ctx.fillStyle=g;ctx.fillRect(m+6,m+6,W-2*m-12,Math.round(H*.06)+10);
      ctx.fillStyle="#fff";ctx.font=`700 ${Math.round(H*.035)+6}px Tahoma, Verdana, sans-serif`;ctx.textBaseline="middle";ctx.fillText(arq||"conquista.exe",m+18,m+11+Math.round(H*.03));
      ["_","□","×"].forEach((t,i)=>{const b=Math.round(H*.05),x=W-m-14-(3-i)*(b+4),y=m+10;ctx.fillStyle="#c0c0c0";ctx.fillRect(x,y,b,b);ctx.fillStyle="#000";ctx.textAlign="center";ctx.fillText(t,x+b/2,y+b/2);ctx.textAlign="left"});
      ctx.textBaseline="alphabetic";return {txt:"#000",sub:"#202020",fx:m+20,fy:m+Math.round(H*.06)+28,claro:true}}
    let a,b;
    if(f==="ceu"){a="#0a6a9a";b="#25aae3"}else if(f==="noite"){a="#0b1020";b="#1d2550"}
    else if(f==="rede"&&rede){a=rede.bg[0];b=rede.bg[1]}else{a=mix(cor,"#05060c",.72);b=mix(cor,"#05060c",.38)}
    const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,a);g.addColorStop(1,b);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    const claro=lum(mix(a,b,.5))>.45;
    if(f!=="rede"){ // raios a partir do destaque
      ctx.save();ctx.translate(W*.28,H*.5);ctx.fillStyle=f==="noite"?"#ffffff08":"#ffffff10";
      for(let i=0;i<24;i++){ctx.rotate(Math.PI/12);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.max(W,H)*1.4,-Math.max(W,H)*.09);ctx.lineTo(Math.max(W,H)*1.4,Math.max(W,H)*.09);ctx.fill()}
      ctx.restore()}
    if(f==="noite"){for(let i=0;i<90;i++){const x=(i*397)%W,y=(i*211)%H,r=i%7===0?2.2:1.1;ctx.fillStyle=`rgba(255,255,255,${.25+(i%5)*.12})`;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}}
    const txt=f==="rede"&&rede?legivel(rede.txt,mix(a,b,.5)):claro?"#111":"#fff";
    return {txt,sub:f==="rede"&&rede?legivel(rede.sub,mix(a,b,.5)):claro?"#333":"#ffffffdd",fx:0,fy:0,claro}}

  // ---------- figurinha desenhada (moldura da raridade, arte, nome) ----------
  async function carta(ctx,x,y,w,h,c){
    const rc=c.corRar||"#9fb0c8";
    ctx.save();ctx.shadowColor=rc+"aa";ctx.shadowBlur=w*.12;rr(ctx,x,y,w,h,w*.07);
    const gb=ctx.createLinearGradient(x,y,x+w,y+h);gb.addColorStop(0,mix(rc,"#fff",.35));gb.addColorStop(.5,rc);gb.addColorStop(1,mix(rc,"#000",.35));ctx.fillStyle=gb;ctx.fill();ctx.restore();
    const p=w*.05,ax=x+p,ay=y+p+h*.07,aw=w-2*p,ah=h*.62;
    ctx.fillStyle="#fff";rr(ctx,x+p*.6,y+p*.6,w-p*1.2,h-p*1.2,w*.05);ctx.fill();
    const bg=c.bg||["#334","#112"];const ga=ctx.createLinearGradient(ax,ay,ax+aw,ay+ah);ga.addColorStop(0,bg[0]);ga.addColorStop(1,bg[1]);
    ctx.save();rr(ctx,ax,ay,aw,ah,w*.03);ctx.clip();ctx.fillStyle=ga;ctx.fillRect(ax,ay,aw,ah);
    const im=await imgSegura(c.img);
    if(im)capa(ctx,im,ax,ay,aw,ah);
    else{ctx.fillStyle="#ffffffcc";ctx.font=`800 ${Math.round(ah*.42)}px "Baloo 2", Inter, sans-serif`;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(String(+c.num||"?"),ax+aw/2,ay+ah/2);ctx.textAlign="left";ctx.textBaseline="alphabetic"}
    ctx.restore();
    ctx.fillStyle="#111";ctx.font=`800 ${Math.round(h*.045)}px Inter, sans-serif`;ctx.fillText("Nº "+c.num,ax,y+p+h*.05);
    ctx.textAlign="right";ctx.fillStyle=mix(rc,"#000",.45);ctx.fillText(String(c.raridade||"").toUpperCase(),ax+aw,y+p+h*.05);ctx.textAlign="left";
    ctx.fillStyle="#111";ctx.font=`800 ${Math.round(h*.06)}px "Baloo 2", Inter, sans-serif`;
    quebrar(ctx,c.nome,aw,2).forEach((l,i)=>ctx.fillText(l,ax,ay+ah+h*.09+i*h*.065));
    ctx.fillStyle="#555";ctx.font=`600 ${Math.round(h*.035)}px Inter, sans-serif`;ctx.fillText(quebrar(ctx,c.colecao||"",aw,1)[0]||"",ax,y+h-p*1.6)}

  // ---------- conquista e figurinha ----------
  // os textos são medidos antes de desenhar: o bloco fica centralizado na área livre e encolhe se não couber
  function blocos(ctx,d,o,tw,S,F,cor,retro){
    const ehCarta=d.tipo==="figurinha",B=[];
    const kick=ehCarta?`FIGURINHA Nº ${d.num} · ${String(d.raridade||"").toUpperCase()}`:`CONQUISTA DESBLOQUEADA · ${String(d.raridade||"").toUpperCase()}`;
    const corK=retro?"#000080":F.claro?mix(cor,"#000",.55):mix(cor,"#fff",o.fundo==="raridade"?.55:.6);
    const add=(font,color,txt,max,lh,gap)=>{ctx.font=font;const L=quebrar(ctx,txt,tw,max);if(L.length)B.push({font,color,L,lh,gap})};
    add(`800 ${Math.round(S*.04)}px Inter, sans-serif`,corK,kick,1,S*.05,0);
    add(`800 ${Math.round(S*.1)}px "Baloo 2", Inter, sans-serif`,F.txt,d.titulo,2,S*.098,S*.012);
    if(d.desc)add(`500 ${Math.round(S*.044)}px Inter, sans-serif`,F.sub,d.desc,2,S*.058,S*.016);
    if(o.legenda&&o.legenda.trim())add(`italic 600 ${Math.round(S*.046)}px Inter, sans-serif`,F.txt,"“"+o.legenda.trim()+"”",2,S*.06,S*.022);
    const meta=[o.data&&d.data,o.pct&&d.pct].filter(Boolean);
    meta.forEach((m,i)=>add(`700 ${Math.round(S*.036)}px Inter, sans-serif`,F.sub,m,1,S*.048,i?0:S*.026));
    const h=B.reduce((t,b)=>t+b.gap+b.L.length*b.lh,0);return {B,h}}
  function escrever(ctx,B,x,y,cent){ctx.textAlign=cent?"center":"left";ctx.textBaseline="alphabetic";
    for(const b of B){y+=b.gap;ctx.font=b.font;ctx.fillStyle=b.color;for(const l of b.L){y+=b.lh;ctx.fillText(l,x,y-b.lh*.22)}}ctx.textAlign="left"}
  async function rodape(ctx,W,H,d,o,F,fr,pad,retro){
    const fx=retro?F.fx:0,rodY=H-fx-pad-(retro?6:0);let rx=fx+pad;
    if(o.gato&&d.gato){const g=await svgImg(d.gato);if(g){const sz=Math.round(fr*2.2);ctx.save();ctx.beginPath();ctx.arc(rx+sz/2,rodY-sz/2+fr*.3,sz/2,0,7);ctx.clip();ctx.drawImage(g,rx,rodY-sz+fr*.3,sz,sz);ctx.restore();rx+=sz+fr*.5}}
    if(o.apelido&&d.apelido){ctx.fillStyle=F.txt;ctx.font=`800 ${fr}px Inter, sans-serif`;ctx.fillText(d.apelido,rx,rodY)}
    const marca="naosalvo.fishlab.com.br";ctx.font=`800 ${fr}px Inter, sans-serif`;const mw=ctx.measureText(marca).width;
    const logo=await imgSegura("/avatar-ns.png");const ls=Math.round(fr*1.6),mx=W-fx-pad-mw;
    if(logo)ctx.drawImage(logo,mx-ls-fr*.4,rodY-ls+fr*.3,ls,ls);
    ctx.fillStyle=retro||F.claro?"#111":"#ffffffe6";ctx.fillText(marca,mx,rodY)}
  async function desenharItem(cv,d,o){
    const L=LAYOUTS[o.layout]||LAYOUTS.cartao,W=L.w,H=L.h;cv.width=W;cv.height=H;const ctx=cv.getContext("2d");await fontes();
    const fd=o.fundo==="rede"?"raridade":o.fundo;
    const cor=d.cor||"#4aa3ff",F=fundo(ctx,W,H,fd,cor,d.tipo==="figurinha"?"figurinha.exe":"conquista.exe"),retro=fd==="retro",ehCarta=d.tipo==="figurinha";
    const S=o.layout==="quadrado"?W*.86:o.layout==="faixa"?H*1.3:H;
    const pad=Math.round(Math.min(W,H)*.06),fr=Math.round(S*.038),rodH=Math.round(S*.1);
    const topo=(retro?F.fy:0)+pad*.6,base=H-(retro?F.fx:0)-pad-rodH;
    let hx,hy,hs,tx,tw,cent=false,T;
    if(o.layout==="quadrado"){tw=W*.8;tx=W/2;cent=true;
      let k=1;for(;;){T=blocos(ctx,d,o,tw,S*k,F,cor,retro);hs=Math.min(H*.42,base-topo-T.h-pad*.6);if(hs>=H*.26||k<.7)break;k-=.06}
      hs=Math.max(hs,H*.22);const tot=hs+pad*.6+T.h,y0=topo+(base-topo-tot)/2;hx=(W-hs)/2;hy=y0;T.y=y0+hs+pad*.6}
    else{const fx=retro?F.fx:0;hs=Math.min(base-topo,o.layout==="faixa"?H*.74:H*.64);hx=fx+pad*(o.layout==="faixa"?.9:1.1);hy=topo+(base-topo-hs)/2;
      tx=hx+hs+pad*(o.layout==="faixa"?1:1.1);tw=W-tx-pad-fx;
      let k=1;for(;;){T=blocos(ctx,d,o,tw,S*k,F,cor,retro);if(T.h<=base-topo||k<.6)break;k-=.06}
      T.y=topo+(base-topo-T.h)/2}
    if(!retro){const r=ctx.createRadialGradient(hx+hs/2,hy+hs/2,hs*.1,hx+hs/2,hy+hs/2,hs*.75);r.addColorStop(0,cor+"77");r.addColorStop(1,cor+"00");ctx.fillStyle=r;ctx.fillRect(hx-hs,hy-hs,hs*3,hs*3)}
    if(ehCarta){const cw=hs*.74;await carta(ctx,hx+(hs-cw)/2,hy,cw,hs,d)}
    else{const im=await svgImg(d.emblema||"");if(im){ctx.save();if(!retro){ctx.shadowColor=cor;ctx.shadowBlur=hs*.12}const ew=hs*148/150;ctx.drawImage(im,hx+(hs-ew)/2,hy,ew,hs);ctx.restore()}}
    escrever(ctx,T.B,tx,T.y,cent);
    await rodape(ctx,W,H,d,o,F,fr,pad,retro);
    return cv}

  // ---------- perfil: um "print" do perfil na rede que a pessoa escolheu ----------
  // CROMO: o que faz cada rede parecer ela mesma — barra do topo (com menus e busca) ou janela do programa, a faixa
  // típica logo abaixo (sorte do dia, "ouvindo", visor do player, letreiro...), o cabeçalho das caixas, os nomes
  // que a rede dava às coisas e um enfeite no fundo. Tudo em letra comum e formas simples: nenhum logo é copiado.
  const CROMO={
    homepage:{top:"janela",jan:d=>`Navegador - [Home Page de ${d.apelido}]`,janBg:["#000080","#1084d0"],menu:["Arquivo","Editar","Exibir","Ir","Favoritos","Ajuda"],end:d=>`http://www.minhapagina.com.br/~${d.apelido}`,
      head:{bg:"#000080",fg:"#ffff66"},tit:{emb:"Meus prêmios!!!",meme:"Meu meme favorito!!!"},faixa:{bg:"#000000",fg:"#00ff00",mono:true,t:d=>`*** Bem-vindo à home page de ${d.apelido}! Assine o livro de visitas! ***`},deco:"estrelas",contador:true},
    icq:{top:"janela",jan:d=>`${d.apelido} · Informações do usuário`,janBg:["#0a246a","#3a6ea5"],head:{bg:"#3a8ee6",fg:"#ffffff"},tit:{emb:"Prêmios",meme:"Vídeo favorito"},
      faixa:{bg:"#ffffe1",fg:"#1a3a1a",bola:"#2f9a2a",t:d=>`Disponível · ${d.apelido} está online`},deco:"xadrez"},
    orkut:{nav:["Início","Perfil","Scraps","Amigos","Comunidades"],busca:"pesquisa do orkut",head:{bg:"#d4dded",fg:"#2d4a85",cx:"low"},tit:{stats:["figurinhas","conquistas","coleções"],emb:"conquistas em destaque",meme:"meme favorito"},
      faixa:{bg:"#ffffff",fg:"#2d4a85",t:()=>"sorte do dia: hoje é um ótimo dia para abrir um pacote de figurinhas."}},
    fotolog:{nav:["início","explorar","grupos","membros"],head:{bg:"#222222",fg:"#ffffff",cx:"low"},tit:{emb:"destaques",meme:"vídeo favorito"},
      faixa:{bg:"#ff6600",fg:"#000000",t:d=>`★ Gold Camera · o fotolog de ${d.apelido}`}},
    msn:{top:"janela",jan:()=>"Messenger",janBg:["#1d5fbf","#5a9be8"],head:{bg:"#dbe9fb",fg:"#1d3f75"},tit:{emb:"Conquistas",meme:"Meme favorito"},
      faixa:{bg:"#ffffff",fg:"#2c4a7a",bola:"#2f9a2a",t:d=>d.meme?`${d.apelido} (Online) · ${d.meme.tipo==="foto"?"vendo":"♪ ouvindo"}: ${d.meme.titulo}`:`${d.apelido} (Online)`},deco:"bolhas"},
    twitter:{nav:["Início","Perfil","Encontrar pessoas","Ajuda"],head:{bg:"#ddf3f5",fg:"#005f86",cx:"low"},tit:{emb:"conquistas",meme:"meme favorito"},
      faixa:{bg:"#ffffff",fg:"#333333",t:()=>"O que você está fazendo? Colecionando memes no Não Salvo."},deco:"nuvens"},
    facebook:{nav:["Início","Perfil","Amigos","Caixa de entrada"],busca:"Pesquisar",head:{bg:"#d8dfea",fg:"#3b5998"},tit:{emb:"Conquistas",meme:"Curtiu"},
      faixa:{bg:"#edeff4",fg:"#333333",t:d=>`${d.apelido} está colecionando memes.`}},
    ask:{nav:["Perguntas","Respostas","Amigos"],head:{bg:"#277caa",fg:"#ffffff"},tit:{emb:"Conquistas",meme:"Meme favorito"},
      faixa:{bg:"#ffffff",fg:"#1f6a92",t:d=>`Pergunte qualquer coisa para ${d.apelido}`},deco:"bolhas"},
    vine:{nav:["Em alta","Explorar","Canais"],head:{bg:"#008564",fg:"#ffffff"},tit:{emb:"Conquistas",meme:"Meme favorito em loop"},
      faixa:{bg:"#e6f4f0",fg:"#00573f",t:()=>"6 segundos de nostalgia, repetindo para sempre"},deco:"listras"},
    instagram:{busca:"Pesquisar",head:{bg:"#fafafa",fg:"#262626"},tit:{emb:"Destaques",meme:"Meme favorito"},
      faixa:{bg:"#ffffff",fg:"#262626",t:d=>`♥ curtido por colecionadores · @${d.apelido}`}},
    batepapo:{nav:["Sala: Colecionadores"],botao:"SAIR DA SALA",head:{bg:"#f0c060",fg:"#1b2a44"},tit:{emb:"Conquistas",meme:"Meme favorito"},
      faixa:{bg:"#fffbe6",fg:"#1b2a44",t:d=>`${d.apelido} fala para TODOS: alguém quer trocar figurinha?`}},
    winamp:{top:"janela",jan:()=>"WINAMP",janBg:["#3a3a4a","#23232f"],listras:true,head:{bg:"#1f1f2b",fg:"#00e600",cx:"up"},tit:{stats:["faixas","conquistas","playlists"],emb:"Conquistas",meme:"Tocando agora"},
      faixa:{bg:"#000000",fg:"#00e600",mono:true,eq:true,t:d=>`1. ${d.apelido} - ${d.meme?d.meme.titulo:"Não Salvo"} (3:14)`},deco:"grade"},
    kazaa:{top:"janela",jan:d=>`Kazaa Media Desktop · ${d.apelido}`,janBg:["#0a246a","#3a6ea5"],menu:["Pesquisa","Biblioteca","Teatro","Tráfego"],head:{bg:"#0a246a",fg:"#ffffff"},
      tit:{stats:["arquivos","conquistas","pastas"],emb:"Downloads concluídos",meme:"Teatro: vídeo favorito"},faixa:{bg:"#ece9d8",fg:"#000000",t:d=>`Compartilhando ${d.figurinhas} figurinhas · conexão discada 56 kbps`}},
    flogao:{nav:["início","fotos","amigos"],head:{bg:"#ffb27a",fg:"#5a2600",cx:"low"},tit:{emb:"conquistas",meme:"vídeo favorito"},
      faixa:{bg:"#fff3e6",fg:"#8a3d00",t:()=>"deixe seu comentário!! ;)"},deco:"pontos"},
    myspace:{nav:["Início","Navegar","Pesquisar","Convidar","Música","Blog"],busca:"Pesquisar",head:{bg:"#ffcc99",fg:"#7a3300"},tit:{emb:"Top 3 conquistas",meme:"Meme favorito"},
      faixa:{bg:"#ffffff",fg:"#003399",t:d=>`${d.apelido} está na sua Rede Estendida`}},
    blog:{nome:d=>`O blog de ${d.apelido}`,nav:["Início","Arquivo","Perfil"],head:{bg:"#fdfcf9",fg:"#8a4600",cx:"up",linha:"#b55c00"},tit:{emb:"Conquistas",meme:"Meu meme favorito"},
      faixa:{bg:"#f3efe6",fg:"#5a4a30",t:()=>"Colecionador de memes nas horas vagas."}},
    tumblr:{nav:["Painel","Explorar","Caixa de entrada"],busca:"Pesquisar",head:{bg:"#36465d",fg:"#ffffff"},tit:{emb:"Radar",meme:"Meme favorito"},
      faixa:{bg:"#1c3044",fg:"#c3d0dd",t:()=>"reblogado de naosalvo"},deco:"pontos"},
    pinterest:{nav:["Início","Seguindo"],busca:"Pesquisar",head:{bg:"#ffffff",fg:"#333333"},tit:{emb:"Conquistas",meme:"Pin favorito"},
      faixa:{bg:"#f2f0f0",fg:"#8c1a20",t:d=>`Fixado na pasta: Memes que ${d.apelido} ama`}}
  };
  // imagem borrada que cobre a área (sem ctx.filter, que nem todo navegador tem): encolhe muito e amplia de novo
  function desfocado(ctx,im,x,y,w,h){
    const a=document.createElement("canvas"),k=20/Math.max(w,h);a.width=Math.max(2,Math.round(w*k));a.height=Math.max(2,Math.round(h*k));
    capa(a.getContext("2d"),im,0,0,a.width,a.height);
    const b=document.createElement("canvas");b.width=a.width*4;b.height=a.height*4;const bx=b.getContext("2d");bx.imageSmoothingQuality="high";bx.drawImage(a,0,0,b.width,b.height);
    ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";ctx.drawImage(b,x-w*.04,y-h*.04,w*1.08,h*1.08);ctx.restore()}
  function estrela(ctx,x,y,r){ctx.beginPath();ctx.moveTo(x,y-r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.quadraticCurveTo(x,y,x,y+r);ctx.quadraticCurveTo(x,y,x-r,y);ctx.quadraticCurveTo(x,y,x,y-r);ctx.fill()}
  function enfeite(ctx,W,H,S,k){ // padrão sutil sobre o fundo da página (fica atrás das caixas)
    ctx.save();
    if(k==="estrelas"){for(let i=0;i<70;i++){const x=(i*389)%W,y=(i*233)%H,r=S*(i%5===0?.018:.008);ctx.fillStyle=i%3?"#ffff6655":"#ffffff66";estrela(ctx,x,y,r)}}
    else if(k==="nuvens"){ctx.fillStyle="#ffffff73";for(let i=0;i<9;i++){const x=(i*421)%W,y=(i*157)%H+S*.05,r=S*(.035+(i%3)*.012);[[0,0,1],[r*.9,-r*.35,.8],[r*1.7,0,.75],[r*.8,r*.25,.9]].forEach(([a,b,s])=>{ctx.beginPath();ctx.arc(x+a,y+b,r*s,0,7);ctx.fill()})}}
    else if(k==="bolhas"){for(let i=0;i<26;i++){const x=(i*331)%W,y=(i*197)%H,r=S*(.02+(i%4)*.018);ctx.strokeStyle="#ffffff40";ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke()}}
    else if(k==="grade"){ctx.fillStyle="#ffffff08";for(let y=0;y<H;y+=4)ctx.fillRect(0,y,W,1)}
    else if(k==="pontos"){ctx.fillStyle="#ffffff1f";const g=S*.04;for(let y=g/2;y<H;y+=g)for(let x=g/2;x<W;x+=g){ctx.beginPath();ctx.arc(x,y,S*.003,0,7);ctx.fill()}}
    else if(k==="listras"){ctx.fillStyle="#00000008";const g=S*.05;ctx.translate(0,0);for(let x=-H;x<W;x+=g*2){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+g,0);ctx.lineTo(x+g+H,H);ctx.lineTo(x+H,H);ctx.fill()}}
    else if(k==="xadrez"){ctx.fillStyle="#ffffff0d";const g=S*.06;for(let y=0;y<H;y+=g)for(let x=((y/g)%2)*g;x<W;x+=g*2)ctx.fillRect(x,y,g,g)}
    ctx.restore()}
  // topo da rede: barra com nome + menus + busca, ou a janela do programa (barra de título, menu e endereço)
  function topoRede(ctx,W,S,R,C,d,pad){
    const bh=Math.round(S*.075);let y=0;ctx.textBaseline="middle";
    if(C.top==="janela"){
      const g=ctx.createLinearGradient(0,0,W,0);g.addColorStop(0,C.janBg[0]);g.addColorStop(1,C.janBg[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,bh);
      if(C.listras){ctx.fillStyle="#d4a01766";for(let i=0;i<4;i++)ctx.fillRect(W*.3,bh*(.28+i*.14),W*.4,bh*.05)}
      ctx.fillStyle="#ffffff";ctx.font=`700 ${Math.round(bh*.4)}px ${C.listras?"Tahoma, Arial, sans-serif":"Tahoma, Verdana, sans-serif"}`;
      const tt=C.jan(d);ctx.fillText(quebrar(ctx,tt,W*(C.listras?.25:.7),1)[0]||"",pad*.6,bh/2);
      const b=Math.round(bh*.62);["_","□","×"].forEach((t,i)=>{const x=W-pad*.5-(3-i)*(b+5),yy=(bh-b)/2;ctx.fillStyle="#c0c0c0";ctx.fillRect(x,yy,b,b);ctx.fillStyle="#ffffff";ctx.fillRect(x,yy,b,2);ctx.fillRect(x,yy,2,b);ctx.fillStyle="#404040";ctx.fillRect(x,yy+b-2,b,2);ctx.fillRect(x+b-2,yy,2,b);
        ctx.fillStyle="#000000";ctx.textAlign="center";ctx.font=`700 ${Math.round(b*.6)}px Tahoma, sans-serif`;ctx.fillText(t,x+b/2,yy+b/2+1);ctx.textAlign="left"});
      y=bh;
      if(C.menu){const mh=Math.round(S*.05);ctx.fillStyle="#ece9d8";ctx.fillRect(0,y,W,mh);ctx.fillStyle="#00000022";ctx.fillRect(0,y+mh-1,W,1);ctx.fillStyle="#000000";ctx.font=`500 ${Math.round(mh*.48)}px Tahoma, Verdana, sans-serif`;
        let x=pad*.6;for(const m of C.menu){ctx.fillText(m,x,y+mh/2);x+=ctx.measureText(m).width+S*.035}
        if(C.end){const ex=Math.max(x+S*.02,W*.42),ew=W-ex-pad*.6,eh=mh*.72;ctx.fillStyle="#ffffff";ctx.fillRect(ex,y+(mh-eh)/2,ew,eh);ctx.strokeStyle="#7f9db9";ctx.lineWidth=1.5;ctx.strokeRect(ex,y+(mh-eh)/2,ew,eh);
          ctx.fillStyle="#000000";ctx.font=`400 ${Math.round(mh*.44)}px "Courier New", monospace`;ctx.fillText(quebrar(ctx,C.end(d),ew-S*.02,1)[0]||"",ex+S*.01,y+mh/2)}
        y+=mh}}
    else{
      ctx.fillStyle=R.barra;ctx.fillRect(0,0,W,bh);ctx.fillStyle="#0000001f";ctx.fillRect(0,bh-2,W,2);
      const nome=C.nome?C.nome(d):R.n;ctx.fillStyle=legivel(R.marca,R.barra);ctx.font=`800 ${Math.round(bh*.52)}px ${R.f}`;ctx.fillText(nome,pad*.6,bh/2);
      let x=pad*.6+ctx.measureText(nome).width+S*.045;
      let fim=W-pad*.6;
      if(C.busca||C.botao){ctx.font=`600 ${Math.round(bh*.3)}px ${R.f}`;const t=C.busca||C.botao,bw=Math.max(ctx.measureText(t).width+S*.06,C.busca?W*.18:0),bh2=bh*.56,bx=W-pad*.6-bw,by=(bh-bh2)/2;
        rr(ctx,bx,by,bw,bh2,C.busca?Math.min(bh2/2,R.r*2+3):3);ctx.fillStyle=C.busca?"#ffffff":"#c0392b";ctx.fill();ctx.strokeStyle=C.busca?"#00000033":"#00000055";ctx.lineWidth=1.5;ctx.stroke();
        ctx.fillStyle=C.busca?"#666666":"#ffffff";ctx.fillText(t,bx+S*.02,bh/2);fim=bx-S*.03}
      ctx.font=`700 ${Math.round(bh*.3)}px ${R.f}`;ctx.fillStyle=legivel(R.bt,R.barra);
      for(const n of C.nav||[]){const w=ctx.measureText(n).width;if(x+w>fim)break;ctx.fillText(n,x,bh/2);x+=w+S*.03}
      y=bh}
    // faixa típica logo abaixo do topo
    const f=C.faixa;if(f){const fh=Math.round(S*.05);ctx.fillStyle=f.bg;ctx.fillRect(0,y,W,fh);ctx.fillStyle="#00000014";ctx.fillRect(0,y+fh-1,W,1);
      let x=pad*.6,tw=W-pad*1.2;
      if(f.bola){ctx.fillStyle=f.bola;ctx.beginPath();ctx.arc(x+fh*.2,y+fh/2,fh*.2,0,7);ctx.fill();x+=fh*.55;tw-=fh*.55}
      if(f.eq){const n=16,bw=S*.009,eqw=n*(bw+3);for(let i=0;i<n;i++){const v=.25+((i*37)%10)/13,hh=fh*.72*v;ctx.fillStyle=v>.8?"#ffd400":"#00e600";ctx.fillRect(W-pad*.6-eqw+i*(bw+3),y+fh*.86-hh,bw,hh)}tw-=eqw+S*.03}
      ctx.fillStyle=legivel(f.fg,f.bg);ctx.font=`${f.mono?"700":"600"} ${Math.round(fh*.46)}px ${f.mono?'"Courier New", Courier, monospace':R.f}`;ctx.fillText(quebrar(ctx,f.t(d),tw,1)[0]||"",x,y+fh/2);y+=fh}
    ctx.textBaseline="alphabetic";return y}
  // proporção do meme: foto pela própria imagem; vídeo vertical em 9:16; capa do YouTube (4:3 com tarjas) vira 16:9
  function propMeme(m,im){
    const r=im?im.width/im.height:16/9;
    if(m.vert)return r<1?r:9/16;
    if(m.tipo!=="foto"&&/ytimg\.com|youtube\.com/.test(m.capa||""))return 16/9;
    return Math.max(.5,Math.min(2.4,r))}
  async function desenharPerfil(cv,d,o){
    const L=LAYOUTS[o.layout]||LAYOUTS.cartao,W=L.w,H=L.h;cv.width=W;cv.height=H;const ctx=cv.getContext("2d");await fontes();
    const R=REDE[d.rede]||REDE.orkut,C=CROMO[d.rede]||CROMO.orkut,fd=o.fundo==="raridade"?"rede":o.fundo,retro=fd==="retro",rede=fd==="rede";
    const F=fundo(ctx,W,H,fd,R.acc,"perfil.exe",R),S=o.layout==="quadrado"?W*.86:o.layout==="faixa"?H*1.3:H;
    const pad=Math.round(Math.min(W,H)*.05),fx=retro?F.fx:0;
    let y0=(retro?F.fy:0)+pad*.4;
    if(rede){if(C.deco)enfeite(ctx,W,H,S,C.deco);y0=topoRede(ctx,W,S,R,C,d,pad)+pad*.55}
    const card=rede?R.card:F.claro?"#ffffffcc":"#00000055",borda=rede?R.borda:F.claro?"#00000022":"#ffffff33";
    const tc=legivel(rede?R.txt:F.txt,rede?R.card:(F.claro?"#ffffff":"#202436")),sc=legivel(rede?R.sub:F.sub,rede?R.card:(F.claro?"#ffffff":"#202436"));
    const rad=rede?R.r*(S/630):Math.round(S*.03),fonte=rede?R.f:"Inter, sans-serif";
    const T=Object.assign({stats:["figurinhas","conquistas","coleções"],emb:"Conquistas em destaque",meme:"Meme favorito"},rede?C.tit:{});
    const painel=(x,y,w,h)=>{ctx.save();ctx.shadowColor="#0003";ctx.shadowBlur=S*.02;rr(ctx,x,y,w,h,rad);ctx.fillStyle=card;ctx.fill();ctx.restore();rr(ctx,x,y,w,h,rad);ctx.strokeStyle=borda;ctx.lineWidth=2;ctx.stroke()};
    // caixa com título: na rede, o cabeçalho tem o jeito dela (faixa colorida); fora dela, um rótulo discreto. Devolve onde o conteúdo começa
    function caixa(x,y,w,h,tit){painel(x,y,w,h);ctx.textBaseline="middle";
      if(rede&&C.head){const hh=Math.round(S*.052),hd=C.head;ctx.save();rr(ctx,x,y,w,h,rad);ctx.clip();ctx.fillStyle=hd.bg;ctx.fillRect(x,y,w,hh);
        if(hd.linha){ctx.fillStyle=hd.linha;ctx.fillRect(x+S*.02,y+hh-3,w-S*.04,3)}else{ctx.fillStyle="#0000001a";ctx.fillRect(x,y+hh-1,w,1)}ctx.restore();
        const t=hd.cx==="up"?tit.toUpperCase():hd.cx==="low"?tit.toLowerCase():tit;ctx.fillStyle=legivel(hd.fg,hd.bg);ctx.font=`700 ${Math.round(hh*.46)}px ${fonte}`;
        ctx.fillText(quebrar(ctx,t,w-S*.04,1)[0]||"",x+S*.02,y+hh/2);ctx.textBaseline="alphabetic";return y+hh}
      ctx.fillStyle=sc;ctx.font=`800 ${Math.round(S*.026)}px Inter, sans-serif`;ctx.fillText(quebrar(ctx,tit.toUpperCase(),w-S*.05,1)[0]||"",x+S*.025,y+S*.035);ctx.textBaseline="alphabetic";return y+S*.06}
    const rodH=Math.round(S*.09),baseY=H-fx-pad-rodH;
    const gato=o.gato?await svgImg(d.gato):null;
    const stats=[[d.figurinhas,T.stats[0]],[d.conquistas,T.stats[1]],[d.colecoes??"0",T.stats[2]]];
    const emb=[];for(const e of (d.emblemas||[]).slice(0,3)){const i=await svgImg(e);if(i)emb.push(i)}
    const meme=d.meme?await imgSegura(d.meme.capa):null;
    const pt=F.txt,ps=F.sub; // texto direto sobre o fundo da página (fora dos quadros)
    async function blocoNome(x,y,w,cent){ // apelido, patente e "desde"
      ctx.textAlign=cent?"center":"left";const cx=cent?x+w/2:x;
      ctx.fillStyle=pt;ctx.font=`800 ${Math.round(S*.085)}px "Baloo 2", ${fonte}`;const nm=quebrar(ctx,o.apelido?d.apelido:"Colecionador",w,1)[0]||"";ctx.fillText(nm,cx,y+S*.075);
      let yy=y+S*.075;
      if(d.patente){ctx.font=`800 ${Math.round(S*.032)}px Inter, sans-serif`;const t=d.patente,pw=ctx.measureText(t).width+S*.05,ph=S*.05,px=cent?cx-pw/2:x;yy+=S*.03;
        rr(ctx,px,yy,pw,ph,ph/2);ctx.fillStyle=d.corPatente||R.acc;ctx.fill();ctx.fillStyle=legivel("#ffffff",d.corPatente||R.acc);ctx.textAlign="center";ctx.fillText(t,px+pw/2,yy+ph*.7);ctx.textAlign=cent?"center":"left";
        // à esquerda: o "desde" vai na mesma linha da patente (sobra espaço para os números embaixo)
        if(!cent&&o.data&&d.desde){ctx.fillStyle=ps;ctx.font=`600 ${Math.round(S*.03)}px ${fonte}`;const l=ctx.measureText(d.desde).width<=w-pw-S*.03?d.desde:"";if(l){ctx.fillText(l,px+pw+S*.025,yy+ph*.7);yy+=ph;ctx.textAlign="left";return yy}}
        yy+=ph}
      if(o.data&&d.desde){ctx.fillStyle=ps;ctx.font=`600 ${Math.round(S*.03)}px ${fonte}`;yy+=S*.05;ctx.fillText(d.desde,cx,yy)}
      if(o.legenda&&o.legenda.trim()){ctx.fillStyle=pt;ctx.font=`italic 600 ${Math.round(S*.034)}px ${fonte}`;for(const l of quebrar(ctx,"“"+o.legenda.trim()+"”",w,2)){yy+=S*.048;ctx.fillText(l,cx,yy)}}
      ctx.textAlign="left";return yy}
    function blocoStats(x,y,w,h){const n=stats.length,g=S*.015,bw=(w-g*(n-1))/n;
      stats.forEach(([v,r],i)=>{const bx=x+i*(bw+g);painel(bx,y,bw,h);ctx.textAlign="center";ctx.fillStyle=tc;ctx.font=`800 ${Math.round(Math.min(h*.36,String(v).length>8?h*.22:h*.36))}px "Baloo 2", ${fonte}`;
        ctx.fillText(quebrar(ctx,String(v),bw*.9,1)[0]||"",bx+bw/2,y+h*.52);ctx.fillStyle=sc;ctx.font=`700 ${Math.round(h*.19)}px ${fonte}`;ctx.fillText(quebrar(ctx,r,bw*.92,1)[0]||"",bx+bw/2,y+h*.82);ctx.textAlign="left"})}
    function blocoEmblemas(x,y,w,h){const iy=caixa(x,y,w,h,T.emb),ih=y+h-iy;
      if(!emb.length){ctx.fillStyle=sc;ctx.font=`600 ${Math.round(S*.03)}px ${fonte}`;ctx.textAlign="center";ctx.fillText("Ainda sem conquistas",x+w/2,iy+ih/2+S*.01);ctx.textAlign="left";return}
      // emblemas centralizados na área (sem sobrar faixa vazia embaixo)
      // emblemas centralizados, na grade (linha, coluna ou 2+1) que deixa cada um maior
      const n=emb.length;let best=null;for(let c=1;c<=n;c++){const r=Math.ceil(n/c),es=Math.min((w-S*.03)/(c+.3*(c+1)),(ih-S*.02)/(r+.25*(r+1)));if(!best||es>best.es)best={c,r,es}}
      const {c,r,es}=best,gy=(ih-es*r)/(r+1);
      emb.forEach((im,i)=>{const ri=Math.floor(i/c),nl=Math.min(c,n-ri*c),gx=(w-es*nl)/(nl+1),ci=i-ri*c;ctx.drawImage(im,x+gx+ci*(es+gx),iy+gy+ri*(es+gy),es*148/150,es)})}
    // meme favorito: a caixa inteira é a mídia. Atrás, a própria capa borrada (nunca sobra branco); na frente, a capa
    // inteira na proporção certa (16:9, 4:3, vertical ou foto), selo de vídeo/foto, botão de play e o título
    function blocoMeme(x,y,w,h){const iy=caixa(x,y,w,h,T.meme),p2=Math.max(3,S*.012);
      const mx=x+p2,my=iy+p2,mw=w-2*p2,mh=y+h-p2-my,mr=Math.max(2,rad*.7),m=d.meme,video=m.tipo!=="foto",ar=propMeme(m,meme);
      ctx.save();rr(ctx,mx,my,mw,mh,mr);ctx.clip();
      if(meme){desfocado(ctx,meme,mx,my,mw,mh);ctx.fillStyle="#0000009e";ctx.fillRect(mx,my,mw,mh)}
      else{const g=ctx.createLinearGradient(mx,my,mx+mw,my+mh);g.addColorStop(0,mix(R.acc,"#05060c",.45));g.addColorStop(1,mix(R.acc,"#05060c",.8));ctx.fillStyle=g;ctx.fillRect(mx,my,mw,mh)}
      const g2=Math.max(6,S*.016),ft=Math.round(S*.03),lh=ft*1.22,sel=Math.round(S*.022);
      ctx.font=`800 ${ft}px ${fonte}`;
      // três arranjos, escolhidos pelo que sobra: capa ao lado do título, capa em cima do título, ou capa cheia com o título por cima
      let rx,ry,rw,rh,modo,tx,tw,tyTop;
      const hFit=mh-2*g2,wAtH=hFit*ar;
      if(mh*ar<=mw*.6&&mw-mh*Math.max(ar,.75)-2*g2>=S*.16){modo="lado";rh=mh;rw=mh*Math.max(ar,.75);rx=mx;ry=my;tx=rx+rw+g2*1.4;tw=mx+mw-g2-tx}
      else{const wF=mw-2*g2,hAtW=wF/ar,L2=quebrar(ctx,m.titulo,wF,2).length,tz=L2*lh+sel*2.2+g2;
        if(hAtW+tz<=mh-g2){modo="cima";rw=wF;rh=hAtW;rx=mx+g2;const sobra=mh-hAtW-tz-g2;ry=my+g2+sobra*.35;tx=rx;tw=wF;tyTop=ry+rh+g2*.9}
        else{const s=Math.min((mw)/ar,mh)/(mh),cheio=Math.abs(ar-mw/mh)/(mw/mh)<.22;
          if(cheio){rx=mx;ry=my;rw=mw;rh=mh}else{rh=Math.min(mh,mw/ar);rw=rh*ar;rx=mx+(mw-rw)/2;ry=my+(mh-rh)/2}
          modo="sobre";tx=mx+g2;tw=mw-2*g2}}
      // a capa
      ctx.save();if(modo==="cima"||modo==="sobre"&&rw<mw){ctx.shadowColor="#000000aa";ctx.shadowBlur=S*.02}
      rr(ctx,rx,ry,rw,rh,modo==="lado"||modo==="sobre"&&rw>=mw?0:mr*.8);ctx.fillStyle="#111111";ctx.fill();ctx.restore();
      ctx.save();rr(ctx,rx,ry,rw,rh,modo==="lado"||modo==="sobre"&&rw>=mw?0:mr*.8);ctx.clip();
      if(meme)capa(ctx,meme,rx,ry,rw,rh);
      else{ctx.fillStyle="#ffffff26";ctx.fillRect(rx,ry,rw,rh);
        if(!video){const s=Math.min(rw,rh)*.32,cx=rx+rw/2,cy=ry+rh/2;ctx.strokeStyle="#ffffffaa";ctx.lineWidth=Math.max(2,s*.08);ctx.strokeRect(cx-s/2,cy-s*.38,s,s*.76);ctx.beginPath();ctx.moveTo(cx-s*.4,cy+s*.3);ctx.lineTo(cx-s*.1,cy);ctx.lineTo(cx+s*.12,cy+s*.2);ctx.lineTo(cx+s*.4,cy-s*.08);ctx.stroke()}}
      ctx.restore();
      if(video){const pr=Math.max(S*.03,Math.min(rw,rh)*.13),cx=rx+rw/2,cy=modo==="sobre"?ry+rh*.42:ry+rh/2;ctx.save();ctx.shadowColor="#0008";ctx.shadowBlur=S*.015;ctx.fillStyle="#000000b3";ctx.beginPath();ctx.arc(cx,cy,pr,0,7);ctx.fill();ctx.restore();
        ctx.strokeStyle="#ffffffd9";ctx.lineWidth=Math.max(2,pr*.08);ctx.beginPath();ctx.arc(cx,cy,pr,0,7);ctx.stroke();
        ctx.fillStyle="#ffffff";ctx.beginPath();ctx.moveTo(cx-pr*.32,cy-pr*.45);ctx.lineTo(cx+pr*.5,cy);ctx.lineTo(cx-pr*.32,cy+pr*.45);ctx.closePath();ctx.fill()}
      // título (sempre branco sobre o fundo escurecido)
      const selo=(video?(m.vert?"VÍDEO VERTICAL":"VÍDEO"):"IMAGEM")+(m.ano?" · "+m.ano:"");
      const barH=S*.007+S*.02*1.4+g2*.9,desenhaTxt=(x0,yTop,w0,maxL,barra)=>{ctx.font=`800 ${sel}px Inter, sans-serif`;const sw=ctx.measureText(selo).width+sel*1.2,sh=sel*1.7;
        rr(ctx,x0,yTop,sw,sh,sh/2);ctx.fillStyle=rede?R.acc:"#ffffff";ctx.fill();ctx.fillStyle=legivel(rede?"#ffffff":"#111111",rede?R.acc:"#ffffff");ctx.textBaseline="middle";ctx.fillText(selo,x0+sel*.6,yTop+sh/2+1);ctx.textBaseline="alphabetic";
        ctx.font=`800 ${ft}px ${fonte}`;ctx.fillStyle="#ffffff";ctx.save();ctx.shadowColor="#000c";ctx.shadowBlur=S*.008;
        const Ls=quebrar(ctx,m.titulo,w0,maxL);Ls.forEach((l,i)=>ctx.fillText(l,x0,yTop+sh+g2*.5+lh*(i+1)-lh*.22));ctx.restore();
        let hT=sh+g2*.5+Ls.length*lh;
        if(video&&barra){const by=yTop+hT+g2*.9,bw=Math.min(w0,S*.5),fs=Math.round(S*.02);ctx.fillStyle="#ffffff4d";rr(ctx,x0,by,bw,S*.007,S*.004);ctx.fill();ctx.fillStyle=rede?legivel(R.acc,"#000000"):"#ffffff";rr(ctx,x0,by,bw*.37,S*.007,S*.004);ctx.fill();
          ctx.beginPath();ctx.arc(x0+bw*.37,by+S*.0035,S*.009,0,7);ctx.fill();ctx.font=`700 ${fs}px Inter, sans-serif`;ctx.fillStyle="#ffffffd9";ctx.fillText("1:12",x0,by+S*.007+fs*1.3);ctx.textAlign="right";ctx.fillText("3:14",x0+bw,by+S*.007+fs*1.3);ctx.textAlign="left";hT+=g2*.9+S*.007+fs*1.4}
        return hT};
      if(modo==="lado"){ctx.font=`800 ${ft}px ${fonte}`;const mL=Math.max(1,Math.min(4,Math.floor((mh-2*g2-sel*2.2)/lh))),n=quebrar(ctx,m.titulo,tw,mL).length,bh2=sel*1.7+g2*.5+n*lh,cabe=video&&bh2+barH<=mh-2*g2;desenhaTxt(tx,my+(mh-bh2-(cabe?barH:0))/2,tw,mL,cabe)}
      else if(modo==="cima")desenhaTxt(tx,tyTop,tw,2);
      else{ctx.font=`800 ${ft}px ${fonte}`;const n=quebrar(ctx,m.titulo,tw,2).length,bh2=sel*1.7+g2*.5+n*lh,gy=my+mh-bh2-g2*2.2;
        const gr=ctx.createLinearGradient(0,gy,0,my+mh);gr.addColorStop(0,"#00000000");gr.addColorStop(.45,"#000000b3");gr.addColorStop(1,"#000000e6");ctx.fillStyle=gr;ctx.fillRect(mx,gy,mw,my+mh-gy);
        desenhaTxt(tx,my+mh-bh2-g2,tw,2)}
      ctx.restore()}
    const larg=W-2*pad-2*fx,gap=S*.02;
    if(o.layout==="quadrado"){ // gatinho ao lado do nome; o meme ganha a largura toda e as conquistas viram uma faixa embaixo
      const av=S*.25,ax=pad+fx;
      if(gato){ctx.save();rr(ctx,ax,y0,av,av,rad);ctx.clip();ctx.drawImage(gato,ax,y0,av,av);ctx.restore();rr(ctx,ax,y0,av,av,rad);ctx.strokeStyle=borda;ctx.lineWidth=4;ctx.stroke()}
      const x1=ax+(gato?av+pad*.7:0),w1=W-x1-pad-fx,yn=await blocoNome(x1,y0+av*.08,w1,false);
      let yy=Math.max(y0+(gato?av:0),yn)+gap*1.3;const sh=S*.12;blocoStats(pad+fx,yy,larg,sh);yy+=sh+gap;
      const resto=baseY-yy;
      if(d.meme&&resto>S*.36){const he=Math.min(S*.19,resto*.4);blocoMeme(pad+fx,yy,larg,resto-he-gap);blocoEmblemas(pad+fx,baseY-he,larg,he)}
      else if(d.meme&&resto>S*.18){const we=larg*.4;blocoEmblemas(pad+fx,yy,we,resto);blocoMeme(pad+fx+we+gap,yy,larg-we-gap,resto)}
      else if(resto>S*.12)blocoEmblemas(pad+fx,yy,larg,resto)}
    else if(o.layout==="faixa"){
      const av=Math.min(baseY-y0,W*.2),ax=pad+fx;
      if(gato){ctx.save();rr(ctx,ax,y0,av,av,rad);ctx.clip();ctx.drawImage(gato,ax,y0,av,av);ctx.restore();rr(ctx,ax,y0,av,av,rad);ctx.strokeStyle=borda;ctx.lineWidth=4;ctx.stroke()}
      const x1=ax+(gato?av+pad*.8:0),w1=W*.3;await blocoNome(x1,y0-S*.01,w1,false);
      const sh=S*.15;blocoStats(x1,baseY-sh,w1,sh);
      const x2=x1+w1+pad*.8,w2=W-x2-pad-fx,h2=baseY-y0;
      if(d.meme){const wm=Math.min(w2*.62,Math.max(w2*.5,h2*16/9*.75));blocoEmblemas(x2,y0,w2-wm-gap,h2);blocoMeme(x2+w2-wm,y0,wm,h2)}else blocoEmblemas(x2,y0,w2,h2)}
    else{
      const av=S*(rede?.32:.36),ax=pad+fx;
      if(gato){ctx.save();rr(ctx,ax,y0,av,av,rad);ctx.clip();ctx.drawImage(gato,ax,y0,av,av);ctx.restore();rr(ctx,ax,y0,av,av,rad);ctx.strokeStyle=borda;ctx.lineWidth=4;ctx.stroke()}
      const x1=ax+(gato?av+pad*.8:0),w1=W-x1-pad-fx;await blocoNome(x1,y0-S*.01,w1*.62,false);
      const sh=S*.13;blocoStats(x1,y0+av-sh,w1,sh);
      const y2=y0+av+gap*1.2,h2=baseY-y2;
      if(h2>S*.16){if(d.meme){const we=larg*.42;blocoEmblemas(ax,y2,we,h2);blocoMeme(ax+we+gap,y2,larg-we-gap,h2)}else blocoEmblemas(ax,y2,larg,h2)}}
    // rodapé: só a marca do site (o apelido e o gatinho já estão no perfil); na home page, o contador de visitas
    const fr=Math.round(S*.034);
    if(rede&&C.contador){const cy=H-pad-fr*.9,dig="001337",dw=fr*.95;ctx.font=`700 ${Math.round(fr*.8)}px Tahoma, sans-serif`;ctx.fillStyle=legivel("#ffff66",mix(R.bg[0],R.bg[1],.9));
      const rot="Você é o visitante nº";ctx.fillText(rot,pad,cy+fr*.1);let x=pad+ctx.measureText(rot).width+fr*.4;
      ctx.fillStyle="#000000";ctx.fillRect(x-3,cy-fr*.95,dig.length*dw+6,fr*1.3);ctx.font=`700 ${Math.round(fr*.95)}px "Courier New", monospace`;ctx.fillStyle="#ff3b3b";
      [...dig].forEach((c,i)=>ctx.fillText(c,x+i*dw+dw*.12,cy+fr*.12))}
    await rodape(ctx,W,H,{apelido:""},{apelido:false,gato:false},F.claro||rede&&lum(mix(R.bg[0],R.bg[1],.5))>.45?Object.assign({},F,{claro:true,txt:"#111"}):F,fr,pad,retro);
    return cv}
  const desenhar=(cv,d,o)=>d.tipo==="perfil"?desenharPerfil(cv,d,o):desenharItem(cv,d,o);

  // ---------- diálogo ----------
  // miniaturas desenhadas em CSS para escolher o formato e o fundo (sem texto em imagem)
  const ICO={apelido:'<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0"/>',gato:'<path d="M5 20V9l3-5 3 4h2l3-4 3 5v11zM9 14h.01M15 14h.01M10.5 17h3"/>',
    data:'<path d="M4 6h16v15H4zM4 10h16M8 3v5M16 3v5"/>',pct:'<path d="M5 19 19 5M7 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/>'};
  const svgIco=k=>`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;
  function amostra(k,d){const R=REDE[d.rede]||null;
    if(k==="rede"&&R)return `linear-gradient(135deg,${R.bg[0]},${R.bg[1]})`;
    if(k==="raridade")return `linear-gradient(135deg,${mix(d.cor||"#4aa3ff","#05060c",.72)},${mix(d.cor||"#4aa3ff","#05060c",.3)})`;
    if(k==="ceu")return "repeating-conic-gradient(from 0deg at 25% 50%,#ffffff1c 0 8deg,transparent 8deg 16deg),linear-gradient(135deg,#0a6a9a,#25aae3)";
    if(k==="noite")return "radial-gradient(circle at 30% 30%,#fff 0 1px,transparent 2px),radial-gradient(circle at 70% 60%,#fff 0 1px,transparent 2px),linear-gradient(135deg,#0b1020,#1d2550)";
    return "linear-gradient(#000080 0 30%,#c0c0c0 30% 100%)"}
  let dlg=null;
  function abrir(d){
    dlg?.remove();const o=Object.assign(pref(),{legenda:""});
    const fundos=Object.keys(FUNDOS).filter(k=>d.tipo==="perfil"?k!=="raridade":k!=="rede");
    if(!fundos.includes(o.fundo))o.fundo=fundos[0];
    const temOp={apelido:!!d.apelido,gato:!!d.gato,data:!!d.data||!!d.desde,pct:!!d.pct};
    const rotOp={apelido:d.tipo==="perfil"?"Apelido":"Meu apelido",gato:"Meu gatinho",data:d.tipo==="figurinha"?"Quantas eu tenho":d.tipo==="perfil"?"Desde quando":"A data",pct:"% de colecionadores"};
    dlg=document.createElement("dialog");dlg.className="shr-dlg";dlg.setAttribute("aria-labelledby","shrT");
    const agora=new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});
    dlg.innerHTML=`<form method="dialog" class="shr-in">
      <header class="shr-cab"><div><p class="shr-k">${d.tipo==="perfil"?"Compartilhar o meu perfil":"Compartilhar como imagem"}</p><h2 id="shrT">${esc(d.titulo)}</h2></div><button type="button" class="shr-x" data-x aria-label="Fechar"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></header>
      <div class="shr-corpo">
        <div class="shr-prev">
          <div class="shr-chat" aria-hidden="true"><span class="shr-chat-av">${d.gatoHTML||""}</span><div class="shr-chat-c"><p class="shr-chat-h"><b>${esc(d.apelido||"Você")}</b><small>hoje às ${esc(agora)}</small></p>
            <p class="shr-chat-t">${esc(d.texto||"")}</p><canvas class="shr-cv"></canvas></div></div>
          <p class="shr-dica">${matchMedia("(pointer:coarse)").matches?"No celular: toque em <b>Compartilhar…</b> e escolha o Discord, ou baixe o PNG e envie pelo app.":"Prévia de como fica no chat. Copie e cole no Discord com <kbd>Ctrl</kbd>+<kbd>V</kbd> (no Mac, <kbd>⌘</kbd>+<kbd>V</kbd>)."}</p>
        </div>
        <div class="shr-op">
          <fieldset class="shr-sec"><legend>Formato</legend><div class="shr-lays">${Object.entries(LAYOUTS).map(([k,v])=>`<label class="shr-lay"><input type="radio" name="layout" value="${k}"${k===o.layout?" checked":""}><span class="shr-lay-c"><i class="shr-mini shr-mini-${k}" aria-hidden="true"><b></b><em></em><em></em><em></em></i><span class="shr-lay-t"><b>${v.n}</b><small>${v.d}</small></span></span></label>`).join("")}</div></fieldset>
          <fieldset class="shr-sec"><legend>Fundo</legend><div class="shr-fds">${fundos.map(k=>`<label class="shr-fd"><input type="radio" name="fundo" value="${k}"${k===o.fundo?" checked":""}><span class="shr-fd-c"><i class="shr-sw${k==="retro"?" shr-sw-retro":""}" style="background:${amostra(k,d)}" aria-hidden="true"></i><small>${FUNDOS[k]}</small></span></label>`).join("")}</div></fieldset>
          <fieldset class="shr-sec"><legend>O que aparece</legend><div class="shr-sws">${Object.keys(temOp).filter(k=>temOp[k]).map(k=>`<label class="shr-swl"><span class="shr-swl-ic">${svgIco(k)}</span><span class="shr-swl-t">${rotOp[k]}</span><input type="checkbox" role="switch" name="${k}"${o[k]?" checked":""}><i class="shr-sw-k" aria-hidden="true"></i></label>`).join("")}</div></fieldset>
          <label class="shr-sec shr-leg"><span class="shr-leg-t">Legenda <small>opcional</small></span><span class="shr-leg-c"><input type="text" name="legenda" maxlength="80" placeholder="${d.tipo==="perfil"?"Ex.: vem trocar figurinha comigo!":"Ex.: finalmente!!!"}" autocomplete="off"><small class="shr-leg-n" aria-live="polite">80</small></span></label>
        </div>
      </div>
      <p class="shr-msg" role="status" aria-live="polite"></p>
      <footer class="shr-acts">
        <button type="button" class="shr-b pri" data-acao="copiar">Copiar imagem</button>
        <button type="button" class="shr-b" data-acao="baixar">Baixar PNG</button>
        <button type="button" class="shr-b" data-acao="nativo" hidden>Compartilhar…</button>
        <button type="button" class="shr-b" data-acao="texto">Copiar texto com link</button>
      </footer></form>`;
    document.body.appendChild(dlg);dlg.showModal();
    const cv=dlg.querySelector("canvas"),msg=t=>{dlg.querySelector(".shr-msg").textContent=t};
    let fila=0;const redesenhar=async()=>{const n=++fila;const tmp=document.createElement("canvas");await desenhar(tmp,d,o);if(n!==fila)return;cv.width=tmp.width;cv.height=tmp.height;cv.getContext("2d").drawImage(tmp,0,0);cv.style.aspectRatio=tmp.width+"/"+tmp.height;cv.dataset.layout=o.layout};
    redesenhar();
    dlg.querySelector("form").addEventListener("input",e=>{const t=e.target;if(!t.name)return;o[t.name]=t.type==="checkbox"?t.checked:t.value;
      if(t.name==="legenda")dlg.querySelector(".shr-leg-n").textContent=String(80-[...t.value].length);else salvarPref(o);
      clearTimeout(dlg._t);dlg._t=setTimeout(redesenhar,t.name==="legenda"?180:0)});
    const blob=()=>new Promise(ok=>cv.toBlob(b=>ok(b),"image/png"));
    const nomeArq=()=>"naosalvo-"+d.tipo+"-"+String(d.id||"arte").replace(/[^a-z0-9-]+/gi,"-").toLowerCase()+".png";
    const nativo=dlg.querySelector('[data-acao="nativo"]');
    try{if(navigator.canShare&&navigator.canShare({files:[new File([new Blob(["x"],{type:"image/png"})],"a.png",{type:"image/png"})]})&&matchMedia("(pointer:coarse)").matches)nativo.hidden=false}catch(e){}
    dlg.querySelector(".shr-acts").addEventListener("click",async e=>{const b=e.target.closest("[data-acao]");if(!b)return;const a=b.dataset.acao;
      if(a==="copiar"){
        try{if(!window.ClipboardItem||!navigator.clipboard||!navigator.clipboard.write)throw 0;
          await navigator.clipboard.write([new ClipboardItem({"image/png":blob()})]);msg("Imagem copiada! Agora é só colar no Discord (Ctrl+V).");b.textContent="Copiada!";setTimeout(()=>b.textContent="Copiar imagem",2500)}
        catch(er){msg("Este navegador não deixa copiar imagem. Use \"Baixar PNG\" e arraste para o Discord.")}}
      if(a==="baixar"){const bl=await blob();if(!bl)return msg("Não consegui gerar a imagem.");const u=URL.createObjectURL(bl);const l=document.createElement("a");l.href=u;l.download=nomeArq();document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);msg("PNG baixado. Arraste o arquivo para o Discord.")}
      if(a==="nativo"){try{const bl=await blob();await navigator.share({files:[new File([bl],nomeArq(),{type:"image/png"})],text:d.texto||""})}catch(er){if(er&&er.name!=="AbortError")msg("Não deu para abrir o compartilhar. Use \"Baixar PNG\".")}}
      if(a==="texto"){const t=(d.texto||d.titulo)+(d.link?"\n"+d.link:"");try{await navigator.clipboard.writeText(t);msg("Texto copiado: "+t.replace(/\n/g," "))}catch(er){msg(t)}}
    });
    const fechar=()=>{if(dlg&&dlg.open)dlg.close()};
    dlg.addEventListener("click",e=>{if(e.target===dlg||e.target.closest("[data-x]"))fechar()});
    dlg.addEventListener("close",()=>{const x=dlg;setTimeout(()=>x&&x.remove(),30);if(d.origem&&d.origem.isConnected)try{d.origem.focus({preventScroll:true})}catch(e){}});
    dlg.querySelector('[data-acao="copiar"]').focus({preventScroll:true});
    return dlg}

  // dados prontos para cada tipo (quem chama só passa o que tem)
  const dataBR=v=>{try{return new Date(v).toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit",year:"numeric"})}catch(e){return ""}};
  const gatoDe=g=>{try{return g&&typeof catSVG==="function"&&typeof gatoValido==="function"&&gatoValido(g)?catSVG(g):null}catch(e){return null}};
  const origemSite=()=>location.origin;
  const linkPerfil=ap=>ap?origemSite()+"/api/og/perfil/"+encodeURIComponent(ap):origemSite();
  function conquista(x,o){o=o||{};const r=COR_CQ[x.raridade]?x.raridade:"comum",g=gatoDe(o.gato);
    return abrir({tipo:"conquista",id:x.id,titulo:x.nome,desc:x.desc,raridade:NOME_CQ[r],cor:COR_CQ[r],emblema:window.Conquistas?Conquistas.emblema(x,{tam:600}):"",
      data:x.ganha_em?"Desbloqueada em "+dataBR(x.ganha_em):"",pct:typeof x.pct==="number"&&x.pct>0?String(x.pct).replace(".",",")+"% dos colecionadores têm":"",
      apelido:o.apelido||"",gato:g,gatoHTML:g||"",origem:o.origem,
      texto:`${o.eu===false&&o.apelido?o.apelido+" desbloqueou":"Desbloqueei"} a conquista "${x.nome}" (${NOME_CQ[r]}) no Não Salvo!`,link:linkPerfil(o.apelido)})}
  function figurinha(c,o){o=o||{};const g=gatoDe(o.gato);
    return abrir({tipo:"figurinha",id:c.id,titulo:c.nome,desc:[c.colecao,c.ano].filter(Boolean).join(" · "),raridade:c.raridade,num:c.num,nome:c.nome,colecao:c.colecao,
      cor:c.corRar||"#4aa3ff",corRar:c.corRar,bg:c.bg,img:c.img,data:c.copias>1?`Tenho ${c.copias} cópias`:c.copias===1?"Tenho esta figurinha":"",pct:"",
      apelido:o.apelido||"",gato:g,gatoHTML:g||"",origem:o.origem,
      texto:`Consegui a figurinha Nº ${c.num} "${c.nome}" (${c.raridade}) no álbum do Não Salvo!`,link:linkPerfil(o.apelido)})}
  // p = { apelido, gato, rede, patente, corPatente, figurinhas: "12/120", conquistas: "5/64", desde, emblemas: [svg], meme: {titulo, capa} }
  function perfil(p,o){o=o||{};const g=gatoDe(p.gato);
    return abrir({tipo:"perfil",id:p.apelido,titulo:p.apelido,apelido:p.apelido,gato:g,gatoHTML:g||"",rede:p.rede,patente:p.patente,corPatente:p.corPatente,
      figurinhas:p.figurinhas,conquistas:p.conquistas,colecoes:p.colecoes,desde:p.desde?"No Não Salvo desde "+p.desde:"",emblemas:p.emblemas||[],meme:p.meme||null,cor:(REDE[p.rede]||REDE.orkut).acc,
      origem:o.origem,texto:`Vem ver o meu perfil no Não Salvo! ${p.figurinhas} figurinhas e ${p.conquistas} conquistas.`,link:linkPerfil(p.apelido)})}
  window.Compartilhar={conquista,figurinha,perfil,desenhar,LAYOUTS,FUNDOS,REDE};
})();
