// Só no site aberto pelo ícone da tela inicial (common.js carrega): deixa o app mais leve.
// 1) as animações que não param nunca (nuvens, brasas, brilhos) descansam quando estão fora da tela e enquanto a pessoa rola;
// 2) a próxima página começa a vir assim que o dedo encosta no link, e as da barra de baixo vêm antes, com a tela parada (sw.js guarda por instantes).
(()=>{
  // ---- animações ----
  const visto=new WeakMap(),alvos=new Map();let rolando=false,fim=0,varrer=0;
  const manda=(a,vai)=>{try{if(vai){if(a.playState==="paused")a.play()}else if(a.playState==="running")a.pause()}catch(e){}};
  const io="IntersectionObserver" in window?new IntersectionObserver(L=>{for(const x of L){visto.set(x.target,x.isIntersecting);const S=alvos.get(x.target);if(S)for(const a of S)manda(a,x.isIntersecting&&!rolando)}},{rootMargin:"120px"}):null;
  function procura(){varrer=0;if(!io||!document.getAnimations)return;
    for(const [e,S] of alvos){if(!e.isConnected){io.unobserve(e);alvos.delete(e);continue}for(const a of S)if(a.playState==="idle"||a.playState==="finished")S.delete(a);if(!S.size){io.unobserve(e);alvos.delete(e)}}
    for(const a of document.getAnimations()){const f=a.effect,e=f&&f.target;if(!e||!a.animationName||f.getTiming().iterations!==Infinity)continue; // só as do CSS, e só as sem fim
      let S=alvos.get(e);if(!S){alvos.set(e,S=new Set());io.observe(e)}S.add(a);if(visto.has(e))manda(a,visto.get(e)&&!rolando)}}
  const agenda=()=>{if(!varrer)varrer=setTimeout(procura,400)};
  document.addEventListener("animationstart",agenda,{passive:true,capture:true});agenda();
  const todas=vai=>{for(const [e,S] of alvos)if(visto.get(e))for(const a of S)manda(a,vai)};
  addEventListener("scroll",()=>{if(!rolando){rolando=true;todas(false)}clearTimeout(fim);fim=setTimeout(()=>{rolando=false;todas(true)},160)},{passive:true});

  // ---- páginas adiantadas ----
  const sw=navigator.serviceWorker,jaFoi=new Map(),VALE=45e3;
  const pagina=a=>{let u;try{u=new URL(a.href,location.href)}catch(e){return""}
    if(u.origin!==location.origin||a.target&&a.target!=="_self"||a.hasAttribute("download"))return"";
    if(!/^\/$|\.html$|^\/(tweets?|meme)(\/|$)/.test(u.pathname)||u.pathname===location.pathname&&u.search===location.search)return"";u.hash="";return u.href};
  function adianta(L){if(!sw||!sw.controller||navigator.connection&&navigator.connection.saveData)return;const t=Date.now(),vai=L.filter(u=>u&&t-(jaFoi.get(u)||0)>VALE);if(!vai.length)return;vai.forEach(u=>jaFoi.set(u,t));sw.controller.postMessage({adianta:vai})}
  document.addEventListener("touchstart",e=>{const a=e.target.closest&&e.target.closest("a[href]");if(a)adianta([pagina(a)])},{passive:true});
  const barra=()=>adianta([...document.querySelectorAll(".ab a[href]")].map(pagina));
  const depois=()=>setTimeout(()=>"requestIdleCallback" in window?requestIdleCallback(barra,{timeout:4000}):barra(),1500);
  document.readyState==="complete"?depois():addEventListener("load",depois,{once:true});
})();
