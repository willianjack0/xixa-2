// Só para quem abre o site pelo ícone (common.js registra). Não guarda página, imagem nem script no aparelho: tudo vem sempre do servidor, então
// ninguém fica com versão velha. Duas funções: sem internet, mostrar um aviso nosso em vez da tela de erro do navegador; e entregar na hora a
// página que o app-leve.js pediu adiantado (o dedo encostou no link). Ela fica só na memória, por no máximo 1 minuto, e serve uma vez.
const ADIANTADAS=new Map(),VALE=60e3;
self.addEventListener("message",e=>{const L=e.data&&e.data.adianta;if(!Array.isArray(L))return;const t=Date.now();for(const [u,x] of ADIANTADAS)if(t-x.t>VALE)ADIANTADAS.delete(u);
  e.waitUntil(Promise.all(L.slice(0,8).map(u=>{let ok=false;try{ok=new URL(u).origin===self.location.origin&&!new URL(u).pathname.startsWith("/api/")}catch(x){}if(!ok||ADIANTADAS.has(u))return;
    // redirecionada ou com erro não serve: a navegação de verdade resolve
    const r=fetch(u,{credentials:"same-origin",headers:{accept:"text/html"}}).then(r=>r.ok&&!r.redirected&&(r.headers.get("content-type")||"").includes("text/html")?r:null).catch(()=>null);ADIANTADAS.set(u,{t,r});return r})))});
const AVISO=`<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sem internet · Não Salvo</title>
<style>body{margin:0;min-height:100vh;display:grid;place-content:center;justify-items:center;gap:14px;padding:24px;text-align:center;background:#eaf6fd;color:#0b2f45;font:16px/1.5 system-ui,sans-serif}h1{margin:0;font-size:26px}p{margin:0;max-width:32ch}button{min-height:48px;padding:0 26px;border:0;border-radius:99px;background:#0b6f9f;color:#fff;font:700 16px system-ui,sans-serif}@media(prefers-color-scheme:dark){body{background:#060d18;color:#e6f4fd}}</style>
<h1>Você está sem internet</h1><p>O museu precisa dela para mostrar os memes. Confira a conexão e tente de novo.</p><button onclick="location.reload()">Tentar de novo</button></html>`;
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(Promise.all([self.clients.claim(),self.registration.navigationPreload?.enable()])));
self.addEventListener("fetch",e=>{
  if(e.request.mode!=="navigate"||e.request.method!=="GET"||new URL(e.request.url).pathname.startsWith("/api/"))return;
  const g=ADIANTADAS.get(e.request.url.split("#")[0]);ADIANTADAS.delete(e.request.url.split("#")[0]);const pronta=g&&Date.now()-g.t<VALE&&!/^(reload|no-store|no-cache)$/.test(e.request.cache)?g.r:null,cedo=Promise.resolve(e.preloadResponse);if(pronta)e.waitUntil(cedo.catch(()=>{}));
  // o navegador já começa a baixar a página enquanto este arquivo acorda (preloadResponse): sem isso, no iPhone, cada troca de página esperava por ele
  e.respondWith(Promise.resolve(pronta).then(r=>r||cedo).then(r=>r||fetch(e.request)).catch(()=>new Response(AVISO,{status:503,headers:{"content-type":"text/html; charset=utf-8"}})));
});
