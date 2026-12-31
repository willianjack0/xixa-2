// Regras do bafo: o mesmo arquivo roda na tela e no servidor, então o resultado é sempre conferido.
// Partida = monte + semente + onde a pessoa soltou em cada batida (0 a 100% da volta). Com isso dá para refazer a jogada inteira.
(function(g){
const RAR=["Comum","Relevante","Raro","Relíquia","Lendário","Mítico"],
  PONTOS=[1,2,3,5,8,12],
  // a figurinha mais rara que ainda está no monte manda na dificuldade: dourado menor (% da volta) e giz mais rápido (ms por volta). Virou, afrouxa.
  ZONA=[10,9.2,8.4,7.6,6.8,6],VOLTA=[1350,1280,1210,1140,1070,1000],MOSCA=3;
const ri=k=>Math.max(0,RAR.indexOf(k.r)),maior=resto=>resto.reduce((m,k)=>Math.max(m,ri(k)),0);
const sorte=(seed,n)=>{let x=(Math.abs(seed)+n*7919+1)%2147483647||1;for(let i=0;i<3;i++)x=(x*48271)%2147483647;return x/2147483647};
// o que vale na batida n: o meio do dourado, o tamanho dele e o tempo da volta
const alvo=(resto,seed,n)=>{const m=maior(resto);return{meio:56+sorte(seed,n)*26,zona:ZONA[m],volta:VOLTA[m],raro:m}};
// 3 = na mosca, 2 = perto, 1 = na beirada do dourado, 0 = fora
const nivel=(pc,a)=>{const d=Math.abs(pc-a.meio)/(a.zona/2);return d<=.33?3:d<=.66?2:d<=1?1:0};
// quem vira: as de cima primeiro; Lendário só com batida boa e Mítico só na mosca. Na mosca, a mais rara vai na frente.
const viram=(resto,nv)=>{const pode=resto.map((k,i)=>({k,i})).filter(({k})=>nv&&(ri(k)<4||ri(k)===4&&nv>1||nv===3));
  return pode.sort((a,b)=>(nv===3?ri(b.k)-ri(a.k):0)||b.i-a.i).slice(0,nv).map(x=>x.k)};
const pontos=(viradas,niveis)=>viradas.reduce((s,k)=>s+PONTOS[ri(k)],0)+niveis.filter(n=>n===3).length*MOSCA;
// batida que não aconteceu (100: deu a volta inteira, ou a pessoa saiu no meio) é o pior erro possível: quem abandona nunca ganha no desempate
function jogar(monte,seed,jogada){let resto=[...monte];const viradas=[],niveis=[];let erro=0;
  jogada.forEach((pc,n)=>{const a=alvo(resto,seed,n),nv=nivel(pc,a),v=viram(resto,nv);erro+=pc>=100?100:Math.abs(pc-a.meio);niveis.push(nv);viradas.push(...v);resto=resto.filter(k=>!v.includes(k))});
  return{viradas,niveis,erro:+erro.toFixed(2),pontos:pontos(viradas,niveis)}}
// o monte intercala as figurinhas dos dois; a ordem é fixa pela semente e é a mesma para os dois lados: quem chamou vem sempre na frente,
// então quem encara passa segundo=true (senão a posição que eu vi virar seria a figurinha do outro na tela dele)
function monte(eu,ele,seed,segundo){const A=eu.map((k,i)=>({...k,dono:"eu",vaga:"eu"+i})),B=ele.map((k,i)=>({...k,dono:"ele",vaga:"ele"+i})),L=segundo?[...B,...A]:[...A,...B];
  return L.map((k,i)=>[sorte(seed,100+i),k]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])}
// 1 = a venceu, -1 = b venceu, 0 = empate. Mais pontos ganha; empatou nos pontos, quem bateu mais perto do meio; igual até nisso (ou ninguém virou nada), cada um fica com as suas
const venceu=(a,b)=>a.pontos!==b.pontos?(a.pontos>b.pontos?1:-1):!a.viradas.length&&!b.viradas.length||a.erro===b.erro?0:a.erro<b.erro?1:-1;
g.BafoRegras={RAR,PONTOS,ZONA,VOLTA,MOSCA,ri,maior,alvo,nivel,viram,pontos,jogar,monte,venceu};
})(typeof globalThis!=="undefined"?globalThis:window);
