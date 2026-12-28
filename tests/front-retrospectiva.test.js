// Retrospectiva do ano no site: só para quem está logado, de 20/12/2027 em diante; janela, faixa, menu, telas, artes e compartilhar só no perfil e no Discord.
const {test,before,after}=require('node:test');const assert=require('node:assert');const http=require('node:http');const fs=require('node:fs');const path=require('node:path');const {chromium}=require('playwright');
const root=path.join(__dirname,'..'),TIPO={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg'};let srv,base,b;
before(async()=>{srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(/^\/tweet/.test(u)&&!/\./.test(u))u='/tweets.html';if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TIPO[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});await new Promise(k=>srv.listen(0,'127.0.0.1',k));base='http://127.0.0.1:'+srv.address().port;b=await chromium.launch()});
after(async()=>{await b.close();srv.close()});
const DADOS={ano:2027,memes:247,vezes:390,pct:36,frente:91,ano_fav:2012,anos:{2011:33,2012:42,2013:24},quem:[{nome:'Nazaré Tedesco',foto:'memes/nazare-tedesco-pensando.webp',n:9},{nome:'Dollynho',foto:'memes/dollynho.jpg',n:5}],quem_tipo:'pessoas',capas:[{foto:'memes/tapa-na-pantera.webp'}],envios:9,votos:184,comentarios:31,figurinhas:126,jogos:12,verbetes:3,sequencia:38,conquistas:14,emblemas:[{id:'konami',raridade:'epica'}],tipo:'museu',tipo_pct:4.2};
async function abrir({logado=true,agora='2027-12-21T15:00:00Z',url='/',w=390,h=720,r={},papel='usuario',discord,publicacoes,menos=true}={}){
  const c=await b.newContext({viewport:{width:w,height:h},reducedMotion:menos?'reduce':'no-preference'}),ped=[];await c.addInitScript(()=>{localStorage.setItem('ns_convidado','1');window.__retro=1});
  await c.route(x=>x.hostname!=='127.0.0.1',q=>q.abort());
  await c.route('**/api/**',q=>{const e=q.request(),u=new URL(e.url()),p=u.pathname,j=(o,s=200)=>q.fulfill({status:s,contentType:'application/json',body:JSON.stringify(o)});if(p.startsWith('/api/retrospectiva'))ped.push(e.method()+' '+p.slice(18)+u.search+(e.postData()?' '+e.postData():''));
    const eu={id:1,apelido:'Ana',cadastro_completo:true,papel,linha_imersiva:false};if(p==='/api/eu')return logado?j({usuario:eu,papel,csrf:'x'}):j({erro:'x'},401);
    if(p==='/api/carteira')return j({moedas:40,xp:200,patente:{id:2,nome:'Banda larga',xp_minimo:150,cor:'#22aa55'}});
    if(p==='/api/retrospectiva')return u.searchParams.has('previa')?papel==='admin'?j({pronta:true,previa:true,ano:2027,exemplo:true}):j({erro:'x'},403):j({pronta:true,ano:2027,dados:DADOS,avisada:false,vista:false,fechada:false,desde:null,...r});
    if(p.startsWith('/api/retrospectiva/'))return j({ok:true},201);if(p==='/api/discord/canais'&&discord)return j({ativo:true,membro:true,servidor:{id:'1',nome:'Não Salvo'},canais:[{id:'9',nome:'memes',categoria:'Geral'}]});if(p==='/api/discord/compartilhar'){ped.push('discord '+(e.postDataBuffer()||'').length+' '+u.searchParams.get('texto'));return j({servidor:{nome:'x'},canal:{nome:'memes'},caminho:'/1/9/1'})}
    if(p==='/api/tweets')return j({itens:[1,2,3,4,5,6].map(i=>({id:i,usuario:'ana',nome:'Ana',texto:'tweet '+i+' '.repeat(3)+'bla '.repeat(30),data:'2010-01-0'+i,precisao:'dia',memes:[],categorias:[],adulto:i===2}))});
    return j({erro:'x'},404)});
  const p=await c.newPage();p.er=[];p.ped=ped;p.on('pageerror',e=>p.er.push(e.message));await p.clock.setFixedTime(new Date(agora));await p.goto(base+url);return p}
const fim=async p=>{assert.deepEqual(p.er,[]);await p.context().close()},rt=p=>p.locator('dialog.rt');

test('sem conta ou antes de 20/12/2027: nada aparece e nada é perguntado ao servidor',async()=>{
  for(const o of [{logado:false},{agora:'2027-12-20T02:30:00Z'},{agora:'2027-01-05T15:00:00Z'}]){const p=await abrir(o);await p.waitForFunction(()=>typeof retroInicio==='function');await p.waitForTimeout(3500);
    assert.deepEqual(p.ped,[],JSON.stringify(o));assert.equal(await p.locator('.rp-d,.rf,.rm,dialog.rt').count(),0);if(o.logado===false){await p.evaluate(()=>abrirRetro());await p.waitForTimeout(300);assert.deepEqual(p.ped,[]);assert.equal(await rt(p).count(),0)}await fim(p)}
});
test('no dia: janela uma vez, faixa e item no menu; depois de ver, a faixa sai e o menu fica sem "nova"; Boas novas não abre junto',async()=>{
  const p=await abrir();await p.locator('.rp-d').waitFor({timeout:20000});assert.match(await p.locator('#rpT').innerText(),/^Ana, a sua retrospectiva está pronta!$/);
  const B=await p.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect(),l=r('.leq'),t=r('.rp-tx');return[l.bottom<=t.top+1,r('.rp').width<=innerWidth]});assert.deepEqual(B,[true,true],'desenho em cima, texto embaixo');
  assert.ok(p.ped.some(x=>/marca .*aviso/.test(x)));await p.locator('.rp-no').click();await p.locator('.rp-d').waitFor({state:'detached'});assert.equal(await p.locator('.rf').count(),1);assert.match(await p.locator('.rm').textContent(),/Minha retrospectiva.*nova/);
  assert.equal(await p.evaluate(()=>[RETRO.janela,NOVV.pop===hojeBR()].join()),'true,true');await p.locator('.rf [data-ver]').click();await rt(p).waitFor();for(let i=0;i<6;i++)await p.keyboard.press('ArrowRight');
  await p.locator('.rt-fim').waitFor();assert.ok(p.ped.some(x=>/marca .*vista/.test(x)));await p.keyboard.press('Escape');await rt(p).waitFor({state:'detached'});assert.equal(await p.locator('.rf').count(),0);assert.ok(!/nova/.test(await p.locator('.rm').textContent()));
  await p.reload();await p.locator('.rm').waitFor({state:'attached'});await p.waitForTimeout(3000);assert.equal(await p.locator('.rp-d,.rf').count(),0);await fim(p)
});
test('faixa: some ao fechar e depois de 15 dias; menu de quem já viu continua',async()=>{
  const p=await abrir({r:{avisada:true,desde:'2027-12-20T15:00:00Z'}});await p.locator('.rf').waitFor();await p.locator('.rf .fx').click();assert.equal(await p.locator('.rf').count(),0);assert.ok(p.ped.some(x=>/fechada/.test(x)));assert.equal(await p.locator('.rm').count(),1);await fim(p);
  const v=await abrir({agora:'2028-01-06T15:00:00Z',r:{avisada:true,desde:'2027-12-20T15:00:00Z'}});await v.locator('.rm').waitFor({state:'attached'});await v.waitForTimeout(800);assert.equal(await v.locator('.rf').count(),0);await fim(v)
});
test('as 7 telas, com movimento: toque avança e volta, J.C. decreta, nada de "São Pedro"',async()=>{
  const p=await abrir({url:'/?retrospectiva=1',menos:false,h:844});await rt(p).waitFor();assert.ok(!/retrospectiva=/.test(p.url()));const t=()=>p.evaluate(()=>document.querySelector('.rt-jan').dataset.tela);
  assert.match(await rt(p).locator('#h1').textContent(),/Ana, chegou o seu juízo final/);await p.mouse.click(300,500);await p.waitForFunction(()=>{const e=document.querySelector('.rt').rt.estado;return e.cur===1&&!e.tr});assert.equal(await t(),'s2');
  await p.waitForFunction(()=>document.querySelector('#n2').textContent==='247');await p.mouse.click(40,500);await p.waitForFunction(()=>{const e=document.querySelector('.rt').rt.estado;return e.cur===0&&!e.tr});
  const x=await rt(p).textContent();assert.match(x,/J\.C\. olhou a sua ficha e decretou:/);assert.ok(!/São Pedro/.test(x));assert.match(x,/Museu Ambulante/);assert.match(x,/Só 4% das pessoas são assim/);await fim(p)
});
test('compartilhar: só perfil e Discord; toda tela sai no padrão e o visual escolhido vale só no resumo',async()=>{
  const p=await abrir({url:'/?retrospectiva=1',discord:true});await rt(p).waitFor();for(let i=0;i<6;i++)await p.keyboard.press('ArrowRight');const f=p.locator('.rt-fim');await f.waitFor();
  assert.deepEqual((await f.locator('[data-acao]').allInnerTexts()).map(s=>s.trim()),['No meu perfil','No Discord']);assert.equal(await f.locator('[data-visual]').count(),12);assert.equal(await f.locator('[data-tela]').count(),7);
  const pub=async()=>{const n=p.ped.length;await f.locator('[data-acao=perfil]').click();await p.waitForFunction(()=>document.querySelector('.rt-aviso.on'));return JSON.parse(p.ped.slice(n).find(x=>/publicar/.test(x)).split(' ').slice(2).join(' '))};
  await f.locator('[data-visual=orkut]').click();assert.deepEqual(await pub(),{ano:2027,tela:'resumo',visual:'orkut'});await f.locator('[data-tela=vistos]').click();assert.equal(await f.locator('.rt-vis').isVisible(),false);assert.deepEqual(await pub(),{ano:2027,tela:'vistos',visual:'padrao'});
  await f.locator('[data-tela=resumo]').click();assert.deepEqual(await pub(),{ano:2027,tela:'resumo',visual:'orkut'});await f.locator('[data-tela=todas]').click();await f.locator('[data-acao=discord]').click();await p.locator('.dcs-c').click();await p.locator('.dcs-ok').click();await p.waitForFunction(()=>/Enviado em/.test(document.querySelector('.dcs')?.textContent||''));
  const d=p.ped.find(x=>/^discord/.test(x));assert.ok(+d.split(' ')[1]>1e5&&+d.split(' ')[1]<8e6,d.slice(0,60));assert.match(d,/A minha retrospectiva de 2027 inteira/);await fim(p)
});
test('prévia: só admin, com os números de exemplo, e não publica',async()=>{
  const p=await abrir({agora:'2027-11-20T15:00:00Z',papel:'admin',url:'/?retrospectiva=previa'});await rt(p).waitFor({timeout:15000});for(let i=0;i<6;i++)await p.keyboard.press('ArrowRight');await p.locator('[data-acao=perfil]').click();assert.match(await p.locator('.rt-aviso').innerText(),/prévia/);assert.ok(!p.ped.some(x=>/publicar|marca/.test(x)));await fim(p);
  const n=await abrir({agora:'2027-11-20T15:00:00Z',url:'/?retrospectiva=previa'});await n.waitForTimeout(2500);assert.equal(await rt(n).count(),0);await fim(n)
});
test('contagem: de 01/01/2027 em diante, só logado; meme e verbete a cada abertura; tweet lido na lista, menos o coberto (+18)',async()=>{
  const conta=p=>p.ped.filter(x=>/conta/.test(x)).map(x=>JSON.parse(x.slice(x.indexOf('{'))));
  for(const [o,n] of [[{agora:'2026-12-31T15:00:00Z'},0],[{agora:'2027-01-02T15:00:00Z',logado:false},0],[{agora:'2027-01-02T15:00:00Z'},3]]){const p=await abrir(o);await p.waitForFunction(()=>window.Conquistas);await p.evaluate(()=>{Conquistas.evento('meme','jeremias');Conquistas.evento('meme','jeremias');Conquistas.evento('verbete','jeremias')});await p.waitForTimeout(2500);assert.equal(conta(p).length,n,JSON.stringify(o));await fim(p)}
  const t=await abrir({agora:'2027-01-02T15:00:00Z',url:'/tweets',w:1280,h:900});await t.locator('#ntL li[data-t]').first().waitFor();await t.waitForTimeout(3200);const L=conta(t).filter(x=>x.tipo==='tweet').map(x=>x.ref);assert.ok(L.length>=1,'leu algum');assert.ok(!L.includes('2'));assert.equal(new Set(L).size,L.length);await t.context().close()
});
