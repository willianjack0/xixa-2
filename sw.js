// Só para quem abre o site pelo ícone (common.js registra). Não guarda página, imagem nem script: tudo vem sempre do servidor, então
// ninguém fica com versão velha. Única função: sem internet, mostrar um aviso nosso em vez da tela de erro do navegador.
const AVISO=`<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sem internet · Não Salvo</title>
<style>body{margin:0;min-height:100vh;display:grid;place-content:center;justify-items:center;gap:14px;padding:24px;text-align:center;background:#eaf6fd;color:#0b2f45;font:16px/1.5 system-ui,sans-serif}h1{margin:0;font-size:26px}p{margin:0;max-width:32ch}button{min-height:48px;padding:0 26px;border:0;border-radius:99px;background:#0b6f9f;color:#fff;font:700 16px system-ui,sans-serif}@media(prefers-color-scheme:dark){body{background:#060d18;color:#e6f4fd}}</style>
<h1>Você está sem internet</h1><p>O museu precisa dela para mostrar os memes. Confira a conexão e tente de novo.</p><button onclick="location.reload()">Tentar de novo</button></html>`;
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(Promise.all([self.clients.claim(),self.registration.navigationPreload?.enable()])));
self.addEventListener("fetch",e=>{
  if(e.request.mode!=="navigate"||e.request.method!=="GET"||new URL(e.request.url).pathname.startsWith("/api/"))return;
  // o navegador já começa a baixar a página enquanto este arquivo acorda (preloadResponse): sem isso, no iPhone, cada troca de página esperava por ele
  e.respondWith(Promise.resolve(e.preloadResponse).then(r=>r||fetch(e.request)).catch(()=>new Response(AVISO,{status:503,headers:{"content-type":"text/html; charset=utf-8"}})));
});
