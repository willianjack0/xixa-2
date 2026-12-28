// Admin que clica em "Enviar meme" publica na hora; quem não é admin continua indo para a moderação. E a tela do "Boas novas" só do admin.
const {test,before,after}=require('node:test');const assert=require('node:assert');const http=require('node:http');const fs=require('node:fs');const path=require('node:path');const {chromium}=require('playwright');
const root=path.join(__dirname,'..'),TIPO={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png'};let srv,base,b;
before(async()=>{srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TIPO[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});await new Promise(k=>srv.listen(0,'127.0.0.1',k));base='http://127.0.0.1:'+srv.address().port;b=await chromium.launch()});
after(async()=>{await b.close();srv.close()});
async function abrir(papel,{w=1280,h=900,url='/',novas=false,tema}={}){
  const c=await b.newContext({viewport:{width:w,height:h},reducedMotion:'reduce'}),env=[],u={id:1,apelido:'ana',cadastro_completo:true,papel,novidades_vistas:[],novidades_desligadas:false};
  await c.addInitScript(({novas,tema})=>{localStorage.setItem('ns_convidado','1');if(tema)localStorage.setItem('ns_theme',tema);localStorage.ns_nov_visita=JSON.stringify({ult:'2026-12-27'});if(novas)Object.defineProperty(navigator,'webdriver',{get:()=>false})},{novas,tema});
  await c.route(x=>x.hostname!=='127.0.0.1',r=>r.abort());
  await c.route('**/api/**',r=>{const q=r.request(),p=new URL(q.url()).pathname,j=(o,s=200)=>r.fulfill({status:s,contentType:'application/json',body:JSON.stringify(o)});
    if(p==='/api/eu')return j({usuario:u,papel,csrf:'x',moedas:40,xp:200,patente:{id:'banda_larga',nome:'Banda larga',xp_minimo:150,cor:'#22aa55'}});
    if(p==='/api/novidades')return j({hoje:'2026-12-27',dias:[],memes:[],tem:{},conta:{criada:'2026-12-01',ultima_visita:'2026-12-26',avisos:[]}});
    if(p==='/api/carteira')return j({moedas:40,xp:200,patente:{id:'banda_larga',nome:'Banda larga',xp_minimo:150,cor:'#22aa55'},proxima_patente:{nome:'Colaborador',xp_minimo:500,faltam:300}});
    if(p==='/api/perfil-do-post')return j({perfil:/IGACHOU/.test(q.url())?'@quem.postou':null});
    if(p==='/api/envios/conferir')return j({nivel:'ok',semelhantes:[],maior_pct:0,na_fila:false});
    if(p==='/api/envios'&&q.method()==='POST'){env.push(q.postDataJSON());return j({ok:true,envio:{id:9,status:papel==='admin'?'aprovado':'aberto'},...(papel==='admin'?{publicado:{meme_id:'meme-novo',xp:25,moedas:25}}:{})},201)}
    return j({erro:'x'},404)});
  const p=await c.newPage();await p.clock.install({time:new Date('2026-12-27T15:00:00Z')});p.er=[];p.on('pageerror',e=>p.er.push(e.message));p.env=env;await p.goto(base+url);return p}
const preencher=async f=>{await f.locator('#sU').fill('https://youtu.be/aaaaaaaaaaZ');await f.locator('#sN').fill('Meme bem inédito do teste');await f.locator('#sY').selectOption('2012');await f.locator('#sGo').click()};

test('admin na página inicial: publica na hora, com XP, moedas e o link do meme',async()=>{
  const p=await abrir('admin');await p.waitForFunction(()=>typeof SESSAO!=='undefined'&&SESSAO&&SESSAO.usuario);await p.evaluate(()=>abrirEnviarMeme());await p.waitForSelector('#envF');
  assert.match(await p.locator('.env-intro').innerText(),/Você é admin: o meme entra no site na hora[\s\S]*25 XP e 25 moedas/);assert.equal(await p.locator('#sGo').innerText(),'PUBLICAR NO SITE');
  await preencher(p);await p.waitForSelector('.env-no-ar');assert.equal(p.env.length,1);assert.match(await p.locator('.env-no-ar').innerText(),/Meme publicado![\s\S]*25 XP e 25 moedas/);
  assert.equal(await p.locator('.env-no-ar a').getAttribute('href'),'/meme/meme-novo');await p.locator('[data-outro]').click();await p.waitForSelector('#envF');assert.deepEqual(p.er,[]);await p.context().close()
});
test('admin na Memepédia: o mesmo, na janela que abre por cima da página',async()=>{
  const p=await abrir('admin',{url:'/memepedia.html'});await p.waitForFunction(()=>typeof SESSAO!=='undefined'&&SESSAO&&SESSAO.usuario);await p.evaluate(()=>abrirEnviarMeme());
  const f=p.frameLocator('.env-pop iframe');await f.locator('#envF').waitFor({timeout:15000});await preencher(f);await f.locator('.env-no-ar').waitFor();assert.equal(await f.locator('.env-no-ar a').getAttribute('target'),'_top');
  await f.locator('[data-fecha]').click();await p.waitForFunction(()=>!document.querySelector('.env-pop'));assert.deepEqual(p.er,[]);await p.context().close()
});
test('moderador e usuário: tudo como antes, vai para a moderação',async()=>{
  for(const papel of ['moderador','usuario']){const p=await abrir(papel);await p.waitForFunction(()=>typeof SESSAO!=='undefined'&&SESSAO&&SESSAO.usuario);await p.evaluate(()=>abrirEnviarMeme());await p.waitForSelector('#envF');
    assert.doesNotMatch(await p.locator('.env-intro').innerText(),/admin/);assert.equal(await p.locator('#sGo').innerText(),'ENVIAR PARA MODERAÇÃO');await preencher(p);await p.waitForFunction(()=>/fila da moderação/.test((document.getElementById('toast')||{}).textContent||''));assert.equal(await p.locator('.env-no-ar').count(),0);await p.context().close()}
});
test('Boas novas: a tela do admin é a primeira e diz os valores; os outros não veem, nem na lista',async()=>{
  const p=await abrir('admin',{novas:true,w:390,h:800});await p.locator('#bnPop.open').waitFor({timeout:15000});assert.equal(await p.locator('#bnPop-t').innerText(),'Admin agora publica na hora');
  assert.match((await p.locator('.bn-ad').innerText()).replace(/\s+/g,' '),/Meme 25 XP 25 moedas Tweet 15 XP 13 moedas/);assert.ok(await p.evaluate(()=>{const c=document.querySelector('.bn-ceu').getBoundingClientRect(),a=document.querySelector('.bn-ad').getBoundingClientRect();return a.left>=c.left&&a.right<=c.right&&a.bottom<=c.bottom}),'cabe no céu');
  assert.deepEqual(p.er,[]);await p.context().close();
  for(const papel of ['moderador','usuario']){const o=await abrir(papel,{novas:true});await o.locator('#bnPop.open').waitFor({timeout:15000});assert.notEqual(await o.locator('#bnPop-t').innerText(),'Admin agora publica na hora');await o.evaluate(()=>{nspFechar('bnPop');abrirNovidades()});await o.waitForSelector('#nvPop.open .nv-i');assert.doesNotMatch(await o.locator('.nv-l').innerText(),/Admin agora/);await o.context().close()}
});

test('Instagram: o @ de quem publicou se preenche sozinho; se não achar, a pessoa escreve; em outra rede o campo some',async()=>{
  for(const w of [1280,390]){const p=await abrir('usuario',{w});await p.waitForFunction(()=>typeof SESSAO!=='undefined'&&SESSAO&&SESSAO.usuario);await p.evaluate(()=>abrirEnviarMeme());await p.waitForSelector('#envF');assert.equal(await p.locator('#sIg').isVisible(),false);
    await p.locator('#sU').fill('https://www.instagram.com/reel/IGACHOU/?igsh=x');await p.waitForFunction(()=>document.querySelector('#sIp').value==='@quem.postou');assert.match(await p.locator('#sIph').innerText(),/Achamos quem publicou/);
    if(process.env.FOTO)await p.locator('#envV').screenshot({path:process.env.FOTO+w+'.png'});
    await p.locator('#sU').fill('https://www.instagram.com/reel/IGFECHADO/');await p.waitForFunction(()=>/não disse/.test(document.querySelector('#sIph').textContent));assert.equal(await p.locator('#sIp').inputValue(),'','o @ do outro post não fica');
    if(process.env.FOTO)await p.locator('#envV').screenshot({path:process.env.FOTO+w+'-nao.png'});
    await p.locator('#sIp').fill('@dono');await p.locator('#sN').fill('Meme bem inédito do teste');await p.locator('#sY').selectOption('2012');await p.locator('#sGo').click();await p.waitForFunction(()=>!document.querySelector('.modal.open'));assert.equal(p.env[0].credito_por,'@dono');
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.evaluate(()=>abrirEnviarMeme());await p.locator('#sU').fill('https://youtu.be/aaaaaaaaaaZ');assert.equal(await p.locator('#sIg').isVisible(),false);assert.deepEqual(p.er,[]);await p.context().close()}
});
