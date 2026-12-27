// Print claro de tweet no modo escuro: o fundo e as letras trocam de cor, e as fotos (retratos, imagens, selos) ficam como são.
// Tudo no navegador, para servir também aos prints novos. Na dúvida devolve false e a página só baixa um pouco o brilho, para nunca
// mostrar um rosto com as cores trocadas. Print que já é escuro devolve null e fica como está.
const PrintEscuro=(()=>{
  const FUNDO=[16,28,43],LADO=480;
  const caixa=(m,w,h)=>{const s=new Int32Array((w+1)*(h+1));for(let y=0;y<h;y++){let l=0;for(let x=0;x<w;x++){l+=m[y*w+x];s[(y+1)*(w+1)+x+1]=s[y*(w+1)+x+1]+l}}
    return(x0,y0,x1,y1)=>{x0=Math.max(0,x0);y0=Math.max(0,y0);x1=Math.min(w,x1);y1=Math.min(h,y1);return x1<=x0||y1<=y0?0:s[y1*(w+1)+x1]-s[y0*(w+1)+x1]-s[y1*(w+1)+x0]+s[y0*(w+1)+x0]}};
  // janela k×k quase cheia → a janela inteira conta (abertura): some o que é fino, como letra e linha
  function cheias(m,w,h,k,q){const S=caixa(m,w,h),c=new Uint8Array(w*h),o=new Uint8Array(w*h),min=k*k*q;for(let y=0;y+k<=h;y++)for(let x=0;x+k<=w;x++)if(S(x,y,x+k,y+k)>=min)c[y*w+x]=1;
    const C=caixa(c,w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(m[y*w+x]&&C(x-k+1,y-k+1,x+1,y+1)>0)o[y*w+x]=1;return o}
  function manchas(m,w,h){const v=new Uint8Array(w*h),L=[],p=new Int32Array(w*h);for(let i=0;i<w*h;i++){if(!m[i]||v[i])continue;let n=0,t=0;p[t++]=i;v[i]=1;const b={x0:w,y0:h,x1:0,y1:0,n:0,px:null};
      while(n<t){const j=p[n++],x=j%w,y=(j-x)/w;if(x<b.x0)b.x0=x;if(x>=b.x1)b.x1=x+1;if(y<b.y0)b.y0=y;if(y>=b.y1)b.y1=y+1;
        for(const [q,ok] of [[j-1,x>0],[j+1,x<w-1],[j-w,y>0],[j+w,y<h-1]])if(ok&&m[q]&&!v[q]){v[q]=1;p[t++]=q}}
      b.n=t;b.px=p.slice(0,t);L.push(b)}return L}
  /** Onde estão as fotos de um print claro: lista de {x0,y0,x1,y1,redonda} em frações da imagem, null se já é escuro, ou false se não dá para converter com segurança. */
  function fotos(d,w,h){
    const N=w*h,hist=new Int32Array(256);for(let i=0;i<N;i++)hist[Math.min(d[i*4],d[i*4+1],d[i*4+2])]++;
    let claro=0;for(let v=232;v<256;v++)claro+=hist[v];if(claro<N*.38){let esc=0;for(let v=0;v<70;v++)esc+=hist[v];return esc>N*.5?null:false}
    const puro=new Uint8Array(N),tinta=new Uint8Array(N),leve=new Uint8Array(N),cor=new Uint8Array(N);
    for(let i=0;i<N;i++){const r=d[i*4],g=d[i*4+1],b=d[i*4+2],mi=Math.min(r,g,b),ma=Math.max(r,g,b),s=ma-mi;if(mi<233)tinta[i]=1;if(mi<246)leve[i]=1;if(mi<252)puro[i]=1;
      // cor de foto (pele, madeira, roupa…); o azul dos links e do selo não conta
      if(s>26&&ma>45&&!(b===ma&&g>=r)&&!(r>195&&b>g&&g<110))cor[i]=1}
    const nucleo=cheias(tinta,w,h,25,.95),pele=cheias(cor,w,h,13,.86);for(let i=0;i<N;i++)if(pele[i])nucleo[i]=1;
    const corpo=cheias(leve,w,h,7,.97);for(let i=0;i<N;i++)if(nucleo[i])corpo[i]=1;
    let R=[];for(const m of manchas(corpo,w,h)){let n=0,preto=0;for(const j of m.px){if(nucleo[j])n++;if(Math.max(d[j*4],d[j*4+1],d[j*4+2])<60)preto++}
      const W=m.x1-m.x0,H=m.y1-m.y0;if(n<60||W<13||H<13)continue;
      if(W>H*1.9&&H<44&&preto>m.n*.5)continue; // botão preto ("Seguir"): pode inverter
      R.push({x0:m.x0,y0:m.y0,x1:m.x1,y1:m.y1})}
    for(let mudou=true;mudou;){mudou=false;fora:for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i],b=R[j];if(a.x0-5<b.x1&&b.x0-5<a.x1&&a.y0-5<b.y1&&b.y0-5<a.y1){R[i]={x0:Math.min(a.x0,b.x0),y0:Math.min(a.y0,b.y0),x1:Math.max(a.x1,b.x1),y1:Math.max(a.y1,b.y1)};R.splice(j,1);mudou=true;break fora}}}
    // retrato: apara a sujeira do contorno e olha os cantos. No redondo o canto fica vazio; no quadrado (Twitter até 2017), mesmo com
    // a ponta arredondada, já tem foto logo ali dentro
    const T=caixa(tinta,w,h);for(const r of R){let W=r.x1-r.x0,H=r.y1-r.y0;r.ret=W<w*.24&&W/H>.55&&W/H<1.7&&W>=24;if(!r.ret)continue;
      while(W>20&&T(r.x0,r.y0,r.x0+1,r.y1)<H*.16){r.x0++;W--}while(W>20&&T(r.x1-1,r.y0,r.x1,r.y1)<H*.16){r.x1--;W--}while(H>20&&T(r.x0,r.y0,r.x1,r.y0+1)<W*.16){r.y0++;H--}while(H>20&&T(r.x0,r.y1-1,r.x1,r.y1)<W*.16){r.y1--;H--}
      const k=Math.max(2,Math.round(Math.min(W,H)*.06)),m=Math.round(Math.min(W,H)*.055);
      r.redonda=[[r.x0+m,r.y0+m],[r.x1-m-k,r.y0+m],[r.x0+m,r.y1-m-k],[r.x1-m-k,r.y1-m-k]].filter(([x,y])=>T(x,y,x+k,y+k)>k*k*.6).length<2}
    for(const r of R)if(r.redonda){const l=Math.max(r.x1-r.x0,r.y1-r.y0)-2.4,cx=(r.x0+r.x1)/2,cy=(r.y0+r.y1)/2;Object.assign(r,{x0:cx-l/2,x1:cx+l/2,y0:cy-l/2,y1:cy+l/2})}
    // quadrados na mesma coluna têm a mesma largura: a foto de fundo branco, que perde a beirada, segue a do vizinho
    const Q=R.filter(r=>r.ret&&!r.redonda);for(const r of Q){const v=Q.filter(o=>Math.abs(o.x0+o.x1-r.x0-r.x1)<(r.x1-r.x0)*.4&&Math.abs((o.x1-o.x0)/(r.x1-r.x0)-1)<.25);r.nx=[Math.min(...v.map(o=>o.x0)),Math.max(...v.map(o=>o.x1))]}
    for(const r of Q){r.x0=r.nx[0]+1.3;r.x1=r.nx[1]-1.3;r.y0+=1.3;r.y1-=1.3}
    // sobrou cor de foto fora das áreas achadas: melhor não arriscar
    let sobra=0;const resto=cheias(cor,w,h,11,.8);for(let i=0;i<N;i++)if(resto[i]){const x=i%w,y=(i-x)/w;if(!R.some(r=>x>=r.x0-3&&x<=r.x1+3&&y>=r.y0-3&&y<=r.y1+3))sobra++}
    if(sobra>N*.002)return false;
    // foto grande de fundo branco: não dá para saber onde ela termina
    const P=caixa(puro,w,h);for(const r of R)if(!r.ret&&r.x1-r.x0>w*.24){const W=r.x1-r.x0,H=r.y1-r.y0;if(P(r.x0,r.y0,r.x1,r.y0+3)+P(r.x0,r.y1-3,r.x1,r.y1)+P(r.x0,r.y0,r.x0+3,r.y1)+P(r.x1-3,r.y0,r.x1,r.y1)<(W+H)*6*.6)return false}
    return R.map(r=>({x0:r.x0/w,y0:r.y0/h,x1:r.x1/w,y1:r.y1/h,redonda:!!r.redonda,ret:r.ret}))}
  /** Print antigo com a fileira de fotinhos de quem curtiu: apaga a fileira (são pessoas que não têm nada a ver com o tweet).
      Só vale para 5 ou mais quadradinhos iguais, lado a lado, entre dois riscos de ponta a ponta. Muda o canvas e devolve true se apagou. */
  function semCurtidores(c){const w=LADO,h=Math.max(1,Math.round(c.height*LADO/c.width)),p=tela(w,h),px=p.getContext("2d",{willReadFrequently:true});px.imageSmoothingQuality="high";px.drawImage(c,0,0,w,h);
    const d=px.getImageData(0,0,w,h).data,t=new Uint8Array(w*h);for(let i=0;i<w*h;i++)if(Math.min(d[i*4],d[i*4+1],d[i*4+2])<205)t[i]=1;
    const L=manchas(cheias(t,w,h,9,.86),w,h).filter(m=>{const W=m.x1-m.x0,H=m.y1-m.y0;return W>=13&&H>=13&&W<=32&&H<=32&&W/H>.75&&W/H<1.34});
    for(const a of L){const G=L.filter(b=>Math.abs(b.y0-a.y0)<=3&&Math.abs(b.y1-a.y1)<=3).sort((x,y)=>x.x0-y.x0),l=Math.max(...G.map(m=>m.x1-m.x0));
      if(G.length<5||G[G.length-1].x1-G[0].x0>G.length*l*2.2)continue;
      const y0=Math.min(...G.map(m=>m.y0)),y1=Math.max(...G.map(m=>m.y1)),risco=(de,ate)=>{for(let y=Math.max(0,de);y<Math.min(h,ate);y++){let n=0;for(let x=0;x<w;x++)if(Math.min(d[(y*w+x)*4],d[(y*w+x)*4+1],d[(y*w+x)*4+2])<247)n++;if(n>w*.6)return y}return-1};
      if(risco(y0-l*1.3|0,y0-1)<0||risco(y1+1,y1+l*1.3|0)<0)continue;
      const k=c.width/w,g=c.getContext("2d"),x0=Math.max(0,G[0].x0-3),f=((y0-3)*w+x0)*4;g.fillStyle=`rgb(${d[f]},${d[f+1]},${d[f+2]})`;g.fillRect(x0*k,(y0-3)*k,c.width-x0*k,(y1-y0+6)*k);return true}
    return false}
  // inverte só a claridade (o azul continua azul) e assenta o branco no fundo do cartão
  function inverter(d){for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2],ma=Math.max(r,g,b),mi=Math.min(r,g,b);const k=255-ma-mi;if(ma+mi>494)d[i]=d[i+1]=d[i+2]=0;else{d[i]=r+k;d[i+1]=g+k;d[i+2]=b+k}
      for(let c=0;c<3;c++)d[i+c]=FUNDO[c]+d[i+c]*(1-FUNDO[c]/255)*.96}}
  function tela(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return c}
  /** Recebe um <img> já carregado (do próprio site) e devolve um canvas escuro, null (já é escuro) ou false (na dúvida). */
  function converter(img){const W=img.naturalWidth,H=img.naturalHeight;if(!W||!H||W*H>12e6)return false;
    const w=LADO,h=Math.max(1,Math.round(H*LADO/W)),p=tela(w,h),px=p.getContext("2d",{willReadFrequently:true});px.imageSmoothingQuality="high";px.drawImage(img,0,0,w,h);
    const R=fotos(px.getImageData(0,0,w,h).data,w,h);if(!R)return R;
    const c=tela(W,H),x=c.getContext("2d");x.drawImage(img,0,0);const D=x.getImageData(0,0,W,H);inverter(D.data);x.putImageData(D,0,0);
    for(const r of R){const a=r.x0*W,b=r.y0*H,l=(r.x1-r.x0)*W,t=(r.y1-r.y0)*H;x.save();x.beginPath();if(r.redonda)x.ellipse(a+l/2,b+t/2,l/2,t/2,0,0,7);else if(x.roundRect)x.roundRect(a,b,l,t,Math.min(l,t)*(r.ret?.14:.04));else x.rect(a,b,l,t);x.clip();x.drawImage(img,0,0);x.restore()}
    return c}
  /** Deixa o <img> no tom da página, agora e quando a pessoa trocar o modo. O endereço original continua no link em volta. */
  const VIVOS=new Set();
  async function um(img){const escuro=document.documentElement.dataset.theme==="dark",g=img._pe||(img._pe={claro:img.getAttribute("src")});
    if(!escuro){if(g.feito&&img.getAttribute("src")!==g.claro)img.src=g.claro;img.classList.remove("pe-suave");return}
    if(!g.feito)g.feito=(async()=>{try{const o=new Image();o.src=g.claro;await o.decode();const c=converter(o);if(!c)return c;return URL.createObjectURL(await new Promise((ok,nao)=>c.toBlob(b=>b?ok(b):nao(),"image/webp",.92)))}catch(e){return false}})();
    const r=await g.feito;if(document.documentElement.dataset.theme!=="dark")return;if(r)img.src=r;else if(r===false)img.classList.add("pe-suave")}
  function cuidar(L){for(const i of VIVOS)if(!i.isConnected){VIVOS.delete(i);const f=i._pe&&i._pe.feito;f&&f.then(u=>u&&URL.revokeObjectURL(u))}for(const i of L){VIVOS.add(i);um(i)}}
  if(typeof MutationObserver!=="undefined"&&typeof document!=="undefined")new MutationObserver(()=>VIVOS.forEach(um)).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
  return{converter,fotos,cuidar,semCurtidores}
})();
