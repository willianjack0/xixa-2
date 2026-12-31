// "Erros do site" do painel (dez/2026): resposta cortada no meio da conexão e o aviso "ResizeObserver loop" do navegador.
const {test,before,after}=require('node:test');const assert=require('node:assert');const http=require('node:http');const fs=require('node:fs');const path=require('node:path');const {chromium}=require('playwright');
const root=path.join(__dirname,'..'),TIPO={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'};let srv,base,b;
before(async()=>{srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TIPO[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});await new Promise(r=>srv.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+srv.address().port;b=await chromium.launch()});
after(async()=>{await b.close();srv.close()});
// sem "reduzir movimento": com ele ligado, o Chromium não entrega o aviso do ResizeObserver e o teste passaria à toa
async function abrir(url,{w=1366,h=768}={}){
  const c=await b.newContext({viewport:{width:w,height:h},reducedMotion:'no-preference'}),erros=[],pedidos=[];await c.addInitScript(()=>{localStorage.setItem('ns_convidado','1');window.avisosRO=0;addEventListener('error',e=>{if(/^ResizeObserver loop/.test(e.message))window.avisosRO++})});await c.route(x=>x.hostname!=='127.0.0.1',r=>r.abort());
  await c.route('**/api/**',r=>{const q=r.request(),p=new URL(q.url()).pathname,j=(o,s=200)=>r.fulfill({status:s,contentType:'application/json',body:JSON.stringify(o)});pedidos.push(p);
    if(p==='/api/erros'){erros.push(JSON.parse(q.postData()));return j({ok:true},201)}
    if(p==='/api/eu')return j({usuario:{id:1,apelido:'ana',cadastro_completo:true,papel:'usuario',novidades_vistas:[],novidades_desligadas:true,selos_ocultos:[]},csrf:'x'});
    if(p==='/api/carteira')return j({moedas:40,xp:200,patente:{id:2,nome:'Banda larga',xp_minimo:150,cor:'#22aa55'}});
    if(p==='/api/conquistas')return r.fulfill({status:200,contentType:'application/json',body:'{"itens":[{"id":"a"'}); // a conexão caiu no meio
    return j({erro:'x'},404)});
  const p=await c.newPage();p.erros=erros;p.pedidos=pedidos;await p.goto(base+url);return p}
const fim=p=>p.context().close();

test('resposta cortada no meio: vale como falta de conexão, e a página segue sem erro',async()=>{
  const p=await abrir('/sobre.html');await p.waitForFunction(()=>typeof SESSAO!=='undefined'&&SESSAO&&window.Conquistas);
  assert.deepStrictEqual(await p.evaluate(()=>Api.conquistas({silencioso:true}).then(r=>['veio',r],e=>['falhou',e.status])),['falhou',0]);
  for(let i=0;i<50&&p.pedidos.filter(x=>x==='/api/conquistas').length<2;i++)await p.waitForTimeout(200); // a página também pergunta sozinha
  assert.ok(p.pedidos.filter(x=>x==='/api/conquistas').length>=2);await p.waitForTimeout(400);assert.deepStrictEqual(p.erros.map(x=>x.mensagem),[]);await fim(p)
});
const provoca=()=>{const d=document.createElement('div');d.style.cssText='position:fixed;left:-99px;width:10px;height:10px';document.body.append(d);let n=0;globalThis.guarda=new ResizeObserver(()=>{if(n++<3)d.style.width=d.offsetWidth+5+'px'});guarda.observe(d)};
test('aviso do ResizeObserver vindo de extensão não vira erro; erro de verdade continua registrado',async()=>{
  const p=await abrir('/sobre.html');await p.waitForTimeout(800);await p.evaluate(provoca);await p.waitForFunction(()=>window.avisosRO>0,null,{timeout:5000});await p.waitForTimeout(300);assert.deepStrictEqual(p.erros,[]);
  await p.evaluate(()=>setTimeout(()=>{throw new Error('quebrou de verdade')}));for(let i=0;i<20&&!p.erros.length;i++)await p.waitForTimeout(100);assert.match(p.erros[0].mensagem,/quebrou de verdade/);await fim(p)
});
test('as nossas páginas não provocam esse aviso, nem mudando o tamanho da janela',async()=>{
  for(const url of['/','/sobre.html']){const p=await abrir(url);await p.waitForTimeout(1800);for(const w of[1350,1210,1190,1000,760,600,390,1366]){await p.setViewportSize({width:w,height:700});await p.waitForTimeout(110)}
    assert.strictEqual(await p.evaluate(()=>window.avisosRO),0,url);await p.evaluate(provoca);await p.waitForFunction(()=>window.avisosRO>0,null,{timeout:5000});await fim(p)} // a contagem funciona nesta página
});
