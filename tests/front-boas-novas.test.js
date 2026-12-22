// Pop-up "Boas novas!": abre sozinho uma vez, nunca por cima de outra janela, mostra só o que a pessoa ainda não viu e leva até lá.
const {test,before,after}=require('node:test');const assert=require('node:assert');const http=require('node:http');const fs=require('node:fs');const path=require('node:path');const {chromium}=require('playwright');
const root=path.join(__dirname,'..'),TIPO={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'};let srv,base,b;
before(async()=>{srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TIPO[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});await new Promise(r=>srv.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+srv.address().port;b=await chromium.launch()});
after(async()=>{await b.close();srv.close()});
async function abrir({logado=true,vistas=[],w=1280,h=900,url='/',robo=false,local}={}){
  const c=await b.newContext({viewport:{width:w,height:h},reducedMotion:'reduce'}),env=[];
  await c.addInitScript(({robo,local})=>{localStorage.setItem('ns_convidado','1');if(local&&!localStorage.ns_novidades)localStorage.setItem('ns_novidades',JSON.stringify(local));if(!robo)Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false})},{robo,local});
  await c.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
  await c.route('**/api/**',r=>{const q=r.request(),p=new URL(q.url()).pathname,j=(o,s=200)=>r.fulfill({status:s,contentType:'application/json',body:JSON.stringify(o)});const usuario={id:1,apelido:'ana',cadastro_completo:true,papel:'usuario',novidades_vistas:vistas};
    if(p==='/api/eu'&&q.method()==='PATCH'){env.push(q.postDataJSON());return j({usuario})}if(p==='/api/eu')return logado?j({usuario,csrf:'x'}):j({erro:'x'},401);
    if(p==='/api/carteira')return j({moedas:40,xp:200,patente:{id:2,nome:'Banda larga',xp_minimo:150,cor:'#22aa55'},proxima_patente:{nome:'Colaborador',xp_minimo:500,faltam:300}});
    return j({erro:'x'},404)});
  const p=await c.newPage();p.er=[];p.on('pageerror',e=>p.er.push(e.message));p.env=env;await p.goto(base+url);return p}
const pop=p=>p.locator('#bnPop.open'),tit=p=>p.locator('#bnPop-t').innerText();
test('abre sozinho com as quatro telas, guarda na conta e não volta',async()=>{
  const p=await abrir();await pop(p).waitFor({timeout:12000});const L=[];for(let i=0;i<4;i++){L.push(await tit(p));await p.locator('.bn-px').click()}
  assert.deepEqual(L,['Acompanhe seus envios','Veja o seu progresso','O sininho te avisa','Quatro jogos novos']);assert.equal(await pop(p).count(),0);assert.deepEqual(p.env,[{novidades_vistas:['envios','progresso','sininho','jogos']}]);
  await p.reload();await p.waitForTimeout(5000);assert.equal(await pop(p).count(),0);assert.deepEqual(p.er,[]);await p.context().close()
});
test('conta que já viu parte só vê o resto; visitante só vê os jogos; robô e outras páginas não recebem',async()=>{
  const a=await abrir({vistas:['envios','progresso','sininho']});await pop(a).waitFor({timeout:12000});assert.equal(await tit(a),'Quatro jogos novos');assert.equal(await a.locator('.bn-px').innerText(),'Entendi!');await a.context().close();
  const v=await abrir({logado:false});await pop(v).waitFor({timeout:12000});assert.equal(await tit(v),'Quatro jogos novos');assert.equal(v.env.length,0);await v.context().close();
  for(const o of [{robo:true},{url:'/sobre.html'},{url:'/?ver=todos'},{vistas:['envios','progresso','sininho','jogos']}]){const p=await abrir(o);await p.waitForTimeout(4500);assert.equal(await pop(p).count(),0,JSON.stringify(o));await p.context().close()}
});
test('espera a pessoa fechar o que está aberto antes de aparecer',async()=>{
  const p=await abrir();await p.waitForFunction(()=>typeof abrirRanking==='function'&&SESSAO);await p.evaluate(()=>abrirRanking());await p.waitForTimeout(4500);assert.equal(await pop(p).count(),0);await p.keyboard.press('Escape');await pop(p).waitFor({timeout:12000});await p.context().close()
});
test('rodapé reabre; "Onde fica" muda no celular e leva até lá; cabe na tela, com teclado e toque',async()=>{
  for(const [w,h,passos] of [[1280,900,['Seu gatinho','Meus envios']],[390,760,['Menu','Seu gatinho','Meus envios']],[320,568,['Menu','Seu gatinho','Meus envios']]]){const p=await abrir({w,h,robo:true});await p.waitForFunction(()=>SESSAO&&document.querySelector('.ft-nov'));await p.locator('.ft-nov').click();await pop(p).waitFor();
    assert.deepEqual((await p.locator('.bn-k').allInnerTexts()).map(x=>x.trim()),passos);assert.ok(await p.evaluate(()=>{const c=document.querySelector('.bn').getBoundingClientRect();return c.left>=0&&c.right<=innerWidth&&c.top>=0&&c.bottom<=innerHeight+1}),`${w}: cabe`);
    assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('.bn button')].filter(b=>b.offsetParent&&getComputedStyle(b).visibility!=='hidden').map(b=>b.getBoundingClientRect().height).filter(x=>x<44)),[]);
    await p.keyboard.press('ArrowRight');assert.equal(await tit(p),'Veja o seu progresso');await p.keyboard.press('ArrowLeft');await p.locator('[data-bn-ir]').click();await p.waitForSelector('#envPop.open');assert.equal(await pop(p).count(),0);assert.deepEqual(p.er,[]);await p.context().close()}
});
test('não abre por baixo da abertura animada (auréola)',async()=>{
  const p=await abrir();await p.evaluate(()=>{const d=document.createElement('div');d.id='abre';document.body.appendChild(d)});await p.waitForTimeout(5000);assert.equal(await pop(p).count(),0);
  await p.evaluate(()=>document.querySelectorAll('#abre').forEach(e=>e.remove()));await pop(p).waitFor({timeout:12000});await p.context().close()
});
