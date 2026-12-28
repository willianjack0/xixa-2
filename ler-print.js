// Lê o print de um tweet no aparelho da pessoa (nada da leitura sai dele) e devolve nome, @, texto e data para preencher o formulário.
// O leitor (Tesseract, pasta leitor-print/, uns 3 MB) só é baixado quando alguém coloca um print. Quem envia sempre confere antes de mandar.
window.LerPrint=(()=>{
  const PASTA="/leitor-print/",MES={jan:1,fev:2,feb:2,mar:3,abr:4,apr:4,mai:5,may:5,jun:6,jul:7,ago:8,aug:8,set:9,sep:9,out:10,oct:10,nov:11,dez:12,dec:12};
  let motor=null;
  const script=()=>motor=motor||new Promise((ok,no)=>{const s=document.createElement("script");s.src=PASTA+"tesseract.min.js";s.onload=()=>ok(window.Tesseract);s.onerror=()=>{motor=null;s.remove();no(Error("leitor"))};document.head.append(s)});
  const da=()=>typeof WebAssembly==="object"&&WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11])); // SIMD: celulares de 2021 para cá
  const abrir=async blob=>{const i=new Image(),u=URL.createObjectURL(blob);try{i.src=u;await i.decode()}finally{URL.revokeObjectURL(u)}return i};
  /** O print maior, em cinza e com fundo claro: é como o leitor enxerga melhor. */
  function preparar(i){
    const W=i.naturalWidth,H=i.naturalHeight,k=Math.min(4,Math.max(1,1800/W),Math.sqrt(6e6/(W*H))),c=document.createElement("canvas"),g=c.getContext("2d",{willReadFrequently:true});c.width=Math.round(W*k);c.height=Math.round(H*k);
    g.imageSmoothingQuality="high";g.drawImage(i,0,0,c.width,c.height);const d=g.getImageData(0,0,c.width,c.height),a=d.data;let s=0;
    for(let j=0;j<a.length;j+=4){const v=a[j]*.299+a[j+1]*.587+a[j+2]*.114;a[j]=a[j+1]=a[j+2]=v;s+=v}
    if(s/(a.length/4)<110)for(let j=0;j<a.length;j+=4)a[j]=a[j+1]=a[j+2]=255-a[j];g.putImageData(d,0,0);return c}

  // ---------- achar a imagem do tweet ----------
  /** a: pixels RGBA (W x H). cab: o retângulo do nome e do @, de onde sai a cor do fundo. esq: onde começa a coluna do texto.
      Devolve { x, y, w, h } só quando há um bloco cheio, retangular, alinhado ao texto e abaixo do @; na dúvida, null. */
  function acharImagem(a,W,H,cab,esq){
    const n={};let mx=0,fundo=0;for(let y=Math.max(0,cab.y0|0);y<Math.min(H,cab.y1);y++)for(let x=Math.max(0,cab.x0|0);x<Math.min(W,cab.x1);x++){const j=(y*W+x)*4,k=(a[j]>>3)<<10|(a[j+1]>>3)<<5|a[j+2]>>3;if((n[k]=(n[k]||0)+1)>mx){mx=n[k];fundo=j}}
    const R=a[fundo],G=a[fundo+1],B=a[fundo+2],cheio=(x,y)=>{const j=(y*W+x)*4;return Math.max(Math.abs(a[j]-R),Math.abs(a[j+1]-G),Math.abs(a[j+2]-B))>18};
    // em quadradinhos: cheio = quase nada da cor do fundo. Letras não enchem um quadradinho, foto enche
    const C=Math.max(4,Math.round(W/130)),cw=Math.floor(W/C),ch=Math.floor(H/C),m=new Uint8Array(cw*ch),y0=Math.ceil(cab.y1/C);
    for(let y=y0;y<ch;y++)for(let x=0;x<cw;x++){let s=0;for(let v=0;v<C;v++)for(let u=0;u<C;u++)s+=cheio(x*C+u,y*C+v);m[y*cw+x]=s>C*C*.6?1:0}
    // junta os vizinhos (pulando um quadradinho: as fotos lado a lado têm um vão)
    const visto=new Uint8Array(cw*ch);let melhor=null;
    for(let i=0;i<m.length;i++){if(!m[i]||visto[i])continue;const f=[i];visto[i]=1;let q=0,x0=cw,x1=0,t=ch,b=0;
      while(f.length){const p=f.pop(),x=p%cw,y=p/cw|0;q++;x0=Math.min(x0,x);x1=Math.max(x1,x);t=Math.min(t,y);b=Math.max(b,y);
        for(let v=-2;v<3;v++)for(let u=-2;u<3;u++){const X=x+u,Y=y+v,k=Y*cw+X;if(X>=0&&X<cw&&Y>=0&&Y<ch&&m[k]&&!visto[k]){visto[k]=1;f.push(k)}}}
      const w=x1-x0+1,h=b-t+1;if(q>w*h*.6&&(!melhor||w*h>melhor.w*melhor.h))melhor={x:x0,y:t,w,h}}
    if(!melhor)return null;
    // acerta a borda no pixel: anda até a linha em que a imagem começa de verdade
    let x0=Math.max(0,(melhor.x-1)*C),y1=Math.min(H,(melhor.y+melhor.h+1)*C),x1=Math.min(W,(melhor.x+melhor.w+1)*C),t=Math.max(Math.ceil(cab.y1),(melhor.y-1)*C);
    const lin=y=>{let s=0;for(let x=x0;x<x1;x++)s+=cheio(x,y);return s/(x1-x0)},col=x=>{let s=0;for(let y=t;y<y1;y++)s+=cheio(x,y);return s/(y1-t)},F=.45;
    while(t<y1&&lin(t)<F)t++;while(y1>t&&lin(y1-1)<F)y1--;while(x0<x1&&col(x0)<F)x0++;while(x1>x0&&col(x1-1)<F)x1--;
    // meme com legenda em fundo branco: a bordinha fina do Twitter continua dos dois lados até onde a imagem acaba
    const lado=(x,y)=>{for(let u=-2;u<3;u++)if(x+u>=0&&x+u<W&&cheio(x+u,y))return true;return false},estica=(y,d)=>{const de=y;y+=d;while(y>cab.y1&&y<H&&lado(x0,y)&&lado(x1-1,y))y+=d;if(Math.abs(y-de)<4)return de;for(let n=0;n<W*.07&&y>cab.y1&&y<H;n++,y+=d)if(lin(y)>.6)return y;return de};
    t=estica(t,-1);y1=estica(y1-1,1)+1;
    const w=x1-x0,h=y1-t;if(w<W*.3||h<W*.13||w/h>5||h/w>3.5||x0>esq+W*.05)return null;
    return{x:x0,y:t,w,h}}

  // ---------- entender as linhas ----------
  const letras=t=>(t.match(/\p{L}/gu)||[]).length,plano=u=>u.toLowerCase().replace(/[_\W]/g,""),DEPOIS=/^(?:follow(?:ing)?|segui(?:r|ndo)|subscribe|inscreva-se|\W*|.{1,2})$/i;
  // o @ quase sempre vira outra coisa: "(D", "(O", "(QO", "O", "GO", "QO", "W"…
  function arroba(w){let m=/^[^\p{L}\p{N}(@©]*(?:@|©|\([^\p{L}\p{N}]*(?:[OQDGW0©@](?:[OQGW0]|i(?=j))?(?=[A-Za-z_])|o(?=[a-z])))([A-Za-z0-9_.…]{2,40})$/u.exec(w)||/^[^\p{L}\p{N}(@©]*(?:[OQG0][QOGW0](?=[A-Za-z])|[OQGW0](?=[A-Za-z]))([A-Za-z0-9_.…]{2,40})$/u.exec(w);
    return m?{u:m[1].replace(/[.…]+$/,"").slice(0,15),cortado:/[.…]$/.test(m[1])}:null}
  const distancia=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p[b.length]};
  /** O @ que o site já conhece vale mais que o lido ("Ana_x" sem o "_", uma letra trocada). */
  function conhecido(u,cortado,L){const a=plano(u);if(a.length<3)return null;
    const c=cortado?L.filter(x=>plano(x).startsWith(a)):L.filter(x=>plano(x)===a);if(c.length)return c[0];if(cortado||a.length<6)return null;
    const p=L.filter(x=>Math.abs(x.length-a.length)<3&&distancia(plano(x),a)<=(a.length>9?2:1));return p.length===1?p[0]:null}
  function data(t,semAno){const hoje=new Date(),ano=y=>+y<100?2000+ +y:+y;let m,d=null;
    if(m=/\b(\d{1,2})[\/.](\d{1,2})[\/.](20\d\d|\d\d)\b/.exec(t))d=[ano(m[3]),+m[2],+m[1]];
    else if((m=/\b(\d{1,2})\s*(?:de\s*)?([a-zç]{3})[a-zç]*\.?,?\s*(?:de\s*)?(20\d\d|\d\d)\b/i.exec(t))&&MES[m[2].toLowerCase()])d=[ano(m[3]),MES[m[2].toLowerCase()],+m[1]];
    else if((m=/\b([a-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(20\d\d|\d\d)\b/i.exec(t))&&MES[m[1].toLowerCase()])d=[ano(m[3]),MES[m[1].toLowerCase()],+m[2]];
    if(!d)return null;const x=new Date(Date.UTC(d[0],d[1]-1,d[2]));if(x.getUTCMonth()!==d[1]-1||x<Date.UTC(2006,2,21)||x>+hoje+864e5)return null;return x.toISOString().slice(0,10)}
  const QUANDO=/(?:^|\s)(?:\d{1,3}\s?(?:s|m|min|h|d)\b|\d{1,2}\s?(?:de\s)?(?:jan|fev|feb|mar|abr|apr|mai|may|jun|jul|ago|aug|set|sep|out|oct|nov|dez|dec)|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s\d|\d{1,2}\/\d{1,2}\/)/i;
  const FIM=/\b(?:retweets?|curti\w*|likes?|responder|repl(?:y|ies)|follow|seguir|twitter (?:for|web)|retweeted by|visualiza\w*|views|tweet (?:sua|your)|respostas|postar sua|post your|share|coment[aá]rios|favorit\w+)\b/i,RESPOSTA=/^\W*(?:em resposta a|replying to|respondendo a|in reply to)\b/i;
  // nome do perfil: tira a sujeira da foto (antes) e do selo ou dos botões (depois)
  function nome(P,W){const num=w=>/^\p{L}+\d+$/u.test(w.t)&&w.c>80,bom=w=>letras(w.t)>1||num(w)||/^\p{L}\p{L}?\.?$/u.test(w.t)&&w.c>80;let i=0;while(i<P.length&&(letras(P[i].t)<2||letras(P[i].t)<3&&P[i].c<75))i++;let j=i;
    for(;j<P.length;j++){if(!bom(P[j])||j>i&&P[j].x0-P[j-1].x1>W*.09)break}
    while(j>i+1&&letras(P[j-1].t)<2&&!num(P[j-1]))j--;const L=P.slice(i,j);return L.length?{t:L.map(w=>w.t).join(" ").replace(/[|<>»«]+/g,"").trim(),x0:L[0].x0}:null}
  /** linhas: [{ t, c, p: [{ t, c, x0, x1, y0, y1 }] }] de cima para baixo. conhecidos: os @ que o site já tem. */
  function entender(linhas,W,conhecidos=[]){
    const L=linhas.map(l=>({...l,p:l.p.filter(w=>w.t.trim())})).filter(l=>l.p.length),cab=[];
    const acha=(w,c=99)=>{const a=arroba(w)||c<50&&/^D(?=[a-z])/.test(w)&&{u:w.slice(1,16)};if(!a)return null;const k=conhecido(a.u,a.cortado,conhecidos);return{u:k||(a.cortado?"":a.u),certo:!!k}};
    L.forEach((l,i)=>{
      // tudo na mesma linha: Nome @perfil · 3h
      for(let j=l.p.length-1;j>0;j--){const a=acha(l.p[j].t);if(!a||l.p[j+1]&&letras(l.p[j+1].t)&&!QUANDO.test(l.p.slice(j+1).map(w=>w.t).join(" ")))continue;const resto=l.p.slice(j+1).map(w=>w.t).join(" "),n=nome(l.p.slice(0,j),W);
        if(n&&!RESPOSTA.test(l.t)&&(QUANDO.test(resto)||data(resto))){cab.push({i,fim:i,nome:n,u:a.u,data:data(resto),solto:false});return}}
      // o @ sozinho, embaixo do nome: o tweet aberto
      if(!i||RESPOSTA.test(l.t))return;let j=l.p.findIndex(w=>acha(w.t,w.c)&&letras(w.t)>3);if(j<0&&!cab.length&&!/^t[A-Z]/.test(l.p[0].t)&&l.p.length<3&&/^[a-z0-9_]{4,15}$/i.test(l.p[0].t)&&l.p[0].c>60&&l.p.slice(1).every(w=>DEPOIS.test(w.t)))j=0;
      if(j<0||j>2||l.p.slice(0,j).some(w=>letras(w.t)>2))return;const w=l.p[j],r=l.p.slice(j+1).filter(x=>!DEPOIS.test(x.t)),a=acha(w.t,w.c)||{u:conhecido(w.t,false,conhecidos)||w.t};
      if(r.length>1||r.length&&!/^[a-z0-9_]+$/i.test(r[0].t))return;const ant=L[i-1],n=nome(ant.p,W);if(!n||cab.some(c=>c.i===i-1&&!c.solto)||ant.p.length>9)return;
      let u=a.u;if(r.length&&!a.certo){u=(u+"_"+r[0].t).slice(0,15);u=conhecido(u,false,conhecidos)||u}
      // "marlasouza" embaixo de "Maria Souza": o leitor troca i por l, e o nome tira a dúvida
      if(!a.certo){const f=t=>t.toLowerCase().replace(/[il1]+/g,"i"),N=n.t.normalize("NFD").replace(/[^A-Za-z0-9]/g,"");if(N.length<16&&f(N)===f(u))u=N.toLowerCase()===u.toLowerCase()?u:N.toLowerCase()}
      cab.push({i:i-1,fim:i,nome:n,u,data:null,solto:true})});
    if(!cab.length)return null;
    for(const c of cab){const P=L.slice(c.i,c.fim+1).flatMap(l=>l.p),q=(f,k)=>f(...P.map(w=>w[k]));c.cab={x0:q(Math.min,"x0"),x1:q(Math.max,"x1"),y0:q(Math.min,"y0"),y1:q(Math.max,"y1")};c.cab.esq=c.nome.x0}
    const nomes=[...new Set([...conhecidos,...cab.map(c=>c.u).filter(Boolean)])];
    // menções e hashtags no meio do texto: "(OFulano", "OFulano" → "@Fulano"; "tAlgo" → "#Algo"
    const mencao=t=>{if(/^t[A-Z][a-z]/.test(t))return"#"+t.slice(1);const m=/^(\W*?)(\(?[OQDGW0©][\wÀ-ÿ]+)([.,!?;:)]*)$/.exec(t);if(!m)return t;const a=arroba(m[2]);if(!a)return t;const k=nomes.find(x=>plano(x)===plano(a.u));return k||m[2][0]==="("||/^O[A-Z][a-z]/.test(m[2])?"@"+(k||a.u)+m[3]:t};
    const tweets=cab.map((c,n)=>{const ate=n+1<cab.length?cab[n+1].i:L.length;let d=c.data,corpo=[],parou=false;const abaixo=L.slice(c.fim+1,ate);
      const claras=abaixo.filter(l=>l.p.length>1&&l.p[0].c>85&&letras(l.p[0].t)>2).map(l=>l.p[0].x0),margem=claras.filter(x=>c.solto||x>c.nome.x0-W*.1),esq=c.solto?margem.length?Math.min(...margem):0:Math.min(c.nome.x0,...margem);
      for(const l of abaixo){const x=data(l.p.map(w=>w.t).join(" "));if(c.solto&&x&&l.p.length<14&&/\d[:h]\d\d|twitter|·|\+|-/i.test(l.t)){d=d||x;parou=true}if(parou||RESPOSTA.test(l.t)&&!corpo.length)continue;
        let P=l.p.filter(w=>w.x1>esq+W*.012);while(P.length&&P[0].x0<esq-W*.03&&letras(P[0].t)<4)P=P.slice(1);
        while(P.length&&!/[\p{L}\p{N}]/u.test(P[0].t)&&P[0].c<85&&!/^["“‘'(#@]/.test(P[0].t))P=P.slice(1);while(P.length&&!/[\p{L}\p{N}]/u.test(P[P.length-1].t)&&P[P.length-1].c<70&&!/^[!?.…"”)]+$/.test(P[P.length-1].t))P=P.slice(0,-1);
        if(!P.length)continue;const t=P.map(w=>w.t).join(" "),c1=P.reduce((s,w)=>s+w.c*w.t.length,0)/P.reduce((s,w)=>s+w.t.length,0),pal=P.filter(w=>letras(w.t)>2).length;
        const numeros=!pal&&/\d/.test(t)&&P.length>1&&P.length<12,botoes=FIM.test(t)&&(/\d/.test(t)||P.length<9)&&(c1<80||/retweet|curti|twitter|follow|seguir|repl/i.test(t));
        if(numeros||botoes||c1<45||c1<62&&!P.some(w=>w.c>80&&letras(w.t)>2)){if(corpo.length)parou=true;continue}
        corpo.push({t:P.map(w=>mencao(w.t)).join(" "),x1:P[P.length-1].x1,y0:Math.min(...P.map(w=>w.y0)),y1:Math.max(...P.map(w=>w.y1)),um:P[0].x1-P[0].x0})}
      // quebra de linha de verdade: a primeira palavra da linha de baixo ainda caberia na de cima
      const dir=Math.max(0,...corpo.map(l=>l.x1)),alt=corpo.map(l=>l.y1-l.y0).sort((a,b)=>a-b)[corpo.length>>1]||0;let t="";
      corpo.forEach((l,k)=>{if(!k){t=l.t;return}const a=corpo[k-1],vao=l.y0-a.y1;t+=(vao>alt*1.15?"\n\n":a.x1+l.um+alt*1.2<dir?"\n":" ")+l.t});
      return{nome:c.nome.t.slice(0,80),usuario:c.u,texto:t.replace(/ +\n/g,"\n").slice(0,4000),data:d,solto:c.solto,cab:c.cab}}).filter(t=>t.texto||t.solto);
    if(!tweets.length)return null;const principal=tweets.filter(t=>t.solto).pop()||tweets[tweets.length-1],conversa=tweets.filter(t=>t.texto).length>1;
    return{cab:principal.cab,nome:principal.nome,usuario:principal.usuario,texto:principal.texto,data:principal.data,conversa:conversa?tweets.filter(t=>t.texto).map(t=>`${t.usuario?"@"+t.usuario:t.nome}: ${t.texto.replace(/\s*\n\s*/g," ")}`).join("\n"):""}}

  function recorte(i,Wl,e){
    const W=Math.min(800,i.naturalWidth),H=Math.round(i.naturalHeight*W/i.naturalWidth),c=document.createElement("canvas"),g=c.getContext("2d",{willReadFrequently:true});c.width=W;c.height=H;g.drawImage(i,0,0,W,H);
    const k=W/Wl,b=e.cab,r=acharImagem(g.getImageData(0,0,W,H).data,W,H,{x0:b.x0*k,x1:b.x1*k,y0:b.y0*k-4,y1:b.y1*k+4},b.esq*k);if(!r)return null;const z=i.naturalWidth/W;
    return{y0:r.y/k,y1:(r.y+r.h)/k,corta(){const o=document.createElement("canvas"),d=z>1?Math.ceil(z):0;o.width=Math.round(r.w*z)-2*d;o.height=Math.round(r.h*z)-2*d;o.getContext("2d").drawImage(i,-Math.round(r.x*z)-d,-Math.round(r.y*z)-d);return new Promise(ok=>o.toBlob(ok,"image/png"))}}}

  async function ler(blob,conhecidos){
    if(!da())return null;const T=await script(),i=await abrir(blob),c=preparar(i),w=await T.createWorker("por",1,{workerPath:PASTA+"worker.min.js",corePath:PASTA+"tesseract-core-simd-lstm.wasm.js",langPath:PASTA.slice(0,-1),workerBlobURL:false,errorHandler(){}});
    try{await w.setParameters({tessedit_pageseg_mode:"6"});const r=await w.recognize(c,{},{blocks:true,text:false});
      const L=(r.data.blocks||[]).flatMap(b=>b.paragraphs.flatMap(p=>p.lines.map(l=>({t:l.text.trim(),c:l.confidence,p:l.words.map(x=>({t:x.text,c:x.confidence,x0:x.bbox.x0,x1:x.bbox.x1,y0:x.bbox.y0,y1:x.bbox.y1}))})))),e=entender(L,c.width,conhecidos);if(!e)return null;
      const g=recorte(i,c.width,e);if(!g)return e;
      // o que está escrito dentro da imagem não é texto do tweet
      const s=entender(L.filter(l=>{const y=l.p.reduce((s,p)=>s+p.y0+p.y1,0)/l.p.length/2;return y<g.y0||y>g.y1}),c.width,conhecidos)||e;
      if(!s.conversa)s.imagem=await g.corta();return s}
    finally{c.width=c.height=0;w.terminate()}}
  return{ler,entender,acharImagem,da};
})();
