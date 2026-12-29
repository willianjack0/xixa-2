// Motor da busca que aceita erro de digitação, usado em todas as buscas do site e do painel (window.Busca).
// O servidor tem a mesma conta em api/lib/busca-tolerante.js (o teste busca-tolerante.test.js confere se as duas dão igual).
//  · sem acento, maiúscula ou pontuação: "taca le pau" acha "Taca-le Pau"; também sem espaço ("tacalepau")
//  · as palavras valem em qualquer ordem
//  · 1 letra errada, faltando ou trocada em palavras de 4 letras ou mais; 2 nas de 8 ou mais. Número tem de ser igual
//  · o que foi escrito certo ganha: os parecidos só aparecem quando não há nenhum resultado exato
const Busca=(()=>{
  const norm=t=>String(t==null?"":t).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
  // distância de edição (troca de duas letras vizinhas conta 1); desiste cedo acima de "max"
  function dist(a,b,max){if(Math.abs(a.length-b.length)>max)return max+1;const m=a.length,n=b.length;let p2=null,p=Array.from({length:n+1},(_,j)=>j);
    for(let i=1;i<=m;i++){const c=[i];let lo=i;for(let j=1;j<=n;j++){let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));
      if(p2&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,p2[j-2]+1);c.push(v);if(v<lo)lo=v}
      if(lo>max)return max+1;p2=p;p=c}return p[n]}
  const tolera=w=>/^\d+$/.test(w)?0:w.length>=8?2:w.length>=4?1:0;
  // quanto a palavra digitada casa com uma lista de palavras: 3 igual, 2 começo, 1 parecida (erro de digitação), 0 nada
  function casa(tok,ws){let best=0;const tl=tolera(tok);
    for(const w of ws){if(w===tok)return 3;if(tok.length>=2&&w.startsWith(tok))best=Math.max(best,2);
      else if(tl&&best<1){const d=Math.min(dist(tok,w,tl),w.length>tok.length?dist(tok,w.slice(0,tok.length),tl):9);if(d<=tl)best=1}}
    return best}
  // nível do item: 3 exato, 2 parecido no texto principal, 1 parecido no resto, 0 não é
  function nota(toks,junto,principal,resto){
    const a=norm(principal),b=norm(resto),tudo=a+" "+b;
    if(toks.every(t=>tudo.includes(t))||junto.length>=5&&a.replace(/ /g,"").includes(junto))return{n:3,s:0};
    const aw=a.split(" "),bw=b?b.split(" "):[];let n=2,s=0;
    for(const t of toks){const x=a.includes(t)?2:casa(t,aw);if(x){s+=x*3;continue}const y=b.includes(t)?2:casa(t,bw);if(!y)return{n:0,s:0};s+=y;n=1}
    return{n,s}}
  /**
   * Itens da lista que combinam com a busca. texto(item) devolve o texto, ou [principal, resto] (nome × descrição).
   * Exatos: na ordem da lista. Sem nenhum exato: os parecidos, do mais para o menos, e o resultado leva .parecido = true.
   */
  function filtrar(q,lista,texto){
    const qn=norm(q);if(!qn)return String(q||"").trim()?[]:[...lista];const toks=qn.split(" "),junto=qn.replace(/ /g,"");let melhor=1;const r=[];
    for(const it of lista){const t=texto(it),x=Array.isArray(t)?nota(toks,junto,t[0],t[1]):nota(toks,junto,t,"");if(x.n<melhor)continue;if(x.n>melhor){melhor=x.n;r.length=0}r.push({it,s:x.s})}
    if(melhor<3)r.sort((p,o)=>o.s-p.s);const out=r.map(x=>x.it);out.parecido=melhor<3&&out.length>0;return out}
  return{norm,dist,tolera,casa,filtrar}
})();
if(typeof window!=="undefined")window.Busca=Busca;
