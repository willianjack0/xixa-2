// Comentários nos players de vídeo: escondidos de cara, abrem no clique, com número de verdade, e quem escreveu edita e exclui.
const {test,before,after}=require('node:test');const assert=require('node:assert');const http=require('node:http');const fs=require('node:fs');const path=require('node:path');const {chromium}=require('playwright');
const root=path.join(__dirname,'..'),TIPO={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'};let srv,base,b;
before(async()=>{srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TIPO[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});await new Promise(k=>srv.listen(0,'127.0.0.1',k));base='http://127.0.0.1:'+srv.address().port;b=await chromium.launch()});
after(async()=>{await b.close();srv.close()});
const PLAYERS=[['e0',2003],['e1',2006],['e2',2009],['e3',2012],['e4',2015],['e5',2022],['zap',2012],['snap',2014],['musically',2017],['stories',2018],['tiktok',2021],['reels',2021],['shorts',2022],['kwai',2020]];
const PAT={id:'banda_larga',nome:'Banda larga',xp_minimo:150,cor:'#2fbf5b'},GATO={fur:2,pat:1,eye:1,acc:0,clo:1,bg:2};
async function abrir({w=1280,h=860,logado=true,itens,tema='light',url='/',papel='usuario'}={}){
  const c=await b.newContext({viewport:{width:w,height:h},reducedMotion:'reduce'}),env=[];let id=50,L=itens||[{id:11,autor:'duda',texto:'já vi <b>mil</b> vezes',em:'2026-12-20T10:00:00Z',gato:GATO,editado:false,pode_apagar:false,pode_editar:false},{id:12,autor:'ana',texto:'comentário meu',em:'2026-12-25T10:00:00Z',gato:null,editado:false,pode_apagar:true,pode_editar:true}];
  await c.addInitScript(t=>{localStorage.setItem('ns_convidado','1');localStorage.setItem('ns_snd','0');localStorage.setItem('ns_theme',t)},tema);await c.route(x=>x.hostname!=='127.0.0.1',r=>r.abort());
  await c.route('**/api/**',r=>{const q=r.request(),u=new URL(q.url()),p=u.pathname,j=(o,s=200)=>r.fulfill({status:s,contentType:'application/json',body:JSON.stringify(o)}),mt=q.method();
    if(p==='/api/eu')return logado?j({usuario:{id:1,apelido:'ana',cadastro_completo:true,papel,avatar_gato:{fur:1,pat:0,eye:2,acc:3,clo:0,bg:4}},papel,csrf:'tok',moedas:1,xp:200,patente:PAT}):j({erro:'x'},401);
    if(p==='/api/carteira')return j({moedas:1,xp:200,patente:PAT,pacotes:[],cartas:{}});
    if(p==='/api/comentarios/totais')return j({totais:{a:2}});
    if(p==='/api/comentarios'&&mt==='GET')return j({total:L.length,itens:L});
    if(p==='/api/comentarios'){const d=q.postDataJSON();env.push(['POST',d,q.headers()['x-csrf']]);const x={id:++id,autor:'ana',texto:d.texto,em:new Date().toISOString(),editado:false,gato:null,pode_apagar:true,pode_editar:true};L=[...L,x];return j(x,201)}
    const m=/^\/api\/comentarios\/(\d+)$/.exec(p);if(m){env.push([mt,+m[1],q.headers()['x-csrf'],mt==='PATCH'?q.postDataJSON().texto:'']);if(mt==='DELETE')L=L.filter(x=>x.id!==+m[1]);return j(mt==='PATCH'?{ok:true,texto:q.postDataJSON().texto,editado:true}:{ok:true})}
    return j({itens:[],items:[],total:0})});
  const p=await c.newPage();p.er=[];p.env=env;p.on('pageerror',e=>p.er.push(e.message));await p.goto(base+url);if(logado)await p.waitForFunction(()=>typeof SESSAO!=='undefined'&&SESSAO&&SESSAO.usuario);await p.waitForFunction(()=>typeof openViewer==='function');return p}
const video=(p,k,y,o={})=>p.evaluate(([k,y,o])=>{const pe=!/^e\d$/.test(k);if(pe)window.appCurto=()=>k;openViewer({id:'x-'+k,t:'Meme de teste',y,date:y+'-03-10',tipo:'video',yt:'aaaaaaaaaaa',img:'/memes/cachorro-dancando.jpg',c:'Humor',d:'Texto.',e:'',vertFixo:pe,vert:pe,...o},{related:[]})},[k,y,o]);
const lado=p=>p.evaluate(()=>{VW.fit();const r=document.querySelector('.vw .vp-screen');return[r.offsetWidth,r.offsetHeight]});
const A='.cv [data-cv=abrir]:not(.cv-x)',I='.cv-f [name=t]';

for(const [w,h,tema] of [[1280,860,'light'],[390,844,'dark']])test(`os 14 players, ${w} de largura: fechado de cara; abre, comenta, edita e exclui; o vídeo não muda de tamanho e nada vaza`,{timeout:110000},async()=>{
  const p=await abrir({w,h,tema});
  for(const [k,y] of PLAYERS){const pe=!/^e\d$/.test(k),cel=w<700;
    await video(p,k,y);await p.waitForSelector('.cv');await p.waitForFunction(()=>/2/.test(document.querySelector('.cv [data-cv=abrir]').closest('.cv').textContent));
    assert.equal(await p.locator('.cv-i,'+I).count(),0,k+': fechado');if(pe)assert.equal(await p.locator('.tkr [data-act=coment] small').innerText(),'2',k+': número real');
    const antes=await lado(p);if(pe&&cel)await p.locator('.tkr [data-act=coment]').click();else await p.locator(A).first().click();
    await p.waitForSelector('.cv-i');assert.equal(await p.locator('.cv-i').count(),2);assert.equal(await p.locator('.cv-i b b,.cv-t b').count(),0,'texto não vira HTML');
    assert.deepEqual(await lado(p),antes,k+': o vídeo não muda');
    if(!pe){const r=await p.evaluate(async()=>{const W=document.querySelector('.vw-win'),E=document.querySelector('.vw');document.querySelector('.cv').scrollIntoView({block:'end'});const a=[W.scrollTop,E.scrollTop];VW.fit();return[a,[W.scrollTop,E.scrollTop]]});assert.deepEqual(r[1],r[0],k+': a rolagem não volta')}
    const vaza=await p.evaluate(()=>{const W=document.querySelector('.vw-win').getBoundingClientRect();return[...document.querySelectorAll('.cv *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&!e.closest('svg,.cv-pote')&&!e.matches('.cv-pote')&&(r.right>W.right+1||r.left<W.left-1)}).map(e=>e.className||e.tagName)});assert.deepEqual(vaza,[],k);
    await p.locator(I).fill('novo do '+k);await p.locator('.cv-f [type=submit]').click();await p.waitForFunction(()=>document.querySelectorAll('.cv-i').length===3);assert.equal(await p.locator(I).inputValue(),'');
    const meu=p.locator('.cv-i',{hasText:'novo do '+k}),botao=async q=>{if(await meu.locator('.cv-mb').count())await meu.locator('.cv-mb').click();await p.locator(`.cv-i:has-text("novo do ${k}") [data-cv=${q}]`).click()};
    assert.equal(await p.locator('.cv-i',{hasText:'mil'}).locator('.cv-mb,.cv-ops').count(),0,'o dos outros não tem botão');
    await botao('editar');await p.locator('.cv-ed textarea').fill('novo do '+k+' corrigido');await p.locator('.cv-ed .ok').click();await p.waitForFunction(()=>/corrigido/.test((document.querySelector('.cv-l')||{}).textContent)&&!document.querySelector('.cv-ed'));assert.match(await meu.innerText(),/\(editado\)/,k);
    await botao('excluir');await p.locator('.cv-ex [data-cv=cancelar]').click();assert.equal(await p.locator('.cv-i').count(),3);await botao('excluir');await p.locator('.cv-ex .no').click();await p.waitForFunction(()=>document.querySelectorAll('.cv-i').length===2);
    if(pe&&cel){await p.locator('.cv-x').click()}else await p.locator('.cv [data-cv=abrir]').first().click();assert.equal(await p.locator('.cv-i').count(),0,k+': fecha');
    const e=p.env.splice(0);assert.deepEqual(e.map(x=>x[0]),['POST','PATCH','DELETE']);assert.ok(e.every(x=>x[2]==='tok'));
    await p.locator('.toast').evaluateAll(l=>l.forEach(t=>t.style.display='none'));await p.evaluate(()=>closeViewer());await p.evaluate(()=>0)}
  assert.deepEqual(p.er,[]);await p.context().close()
});
test('sem conta: vê os comentários e o convite para entrar; sem nenhum comentário, o convite para ser o primeiro',async()=>{
  const p=await abrir({logado:false,itens:[{id:1,autor:'duda',texto:'oi',em:'2026-12-20T10:00:00Z',gato:null,editado:true,pode_apagar:false,pode_editar:false}]});await video(p,'e5',2022);await p.locator(A).click();await p.waitForSelector('.cv-i');
  assert.match(await p.locator('.cv-i').innerText(),/\(editado\)/);assert.equal(await p.locator(I).count(),0);await p.locator('.cv-entrar').click();await p.waitForFunction(()=>[...document.querySelectorAll('dialog[open],.modal.open,.open')].length>0);await p.context().close();
  const v=await abrir({itens:[]});await video(v,'e3',2012);await v.waitForSelector('.cv');assert.match(await v.locator('.cv').innerText(),/Seja o primeiro a comentar/);await video(v,'tiktok',2021);await v.waitForSelector('.cv-ver');assert.equal(await v.locator('.tkr [data-act=coment] small').innerText(),'0');await v.context().close()
});
test('moderação exclui o dos outros, mas não edita; selo de cuidado não tem comentários; Esc fecha só os comentários',async()=>{
  const p=await abrir({w:390,h:844,papel:'moderador',itens:[{id:1,autor:'duda',texto:'oi',em:'2026-12-20T10:00:00Z',gato:null,editado:false,pode_apagar:true,pode_editar:false}]});await video(p,'tiktok',2021);await p.waitForSelector('.cv-ver');await p.locator('.tkr [data-act=coment]').click();
  await p.locator('.cv-mb').click();assert.deepEqual(await p.locator('.cv-mu button').allInnerTexts(),['Excluir']);await p.keyboard.press('Escape');assert.equal(await p.locator('.cv-mu').count(),0);await p.keyboard.press('Escape');assert.equal(await p.locator('.cv-folha').count(),0);assert.ok(await p.locator('.vw').count(),'o vídeo continua aberto');
  await video(p,'tiktok',2021,{cuidado:{tipo:'racismo',nota:'x'}});await p.waitForTimeout(600);assert.equal(await p.locator('.cv').count(),0);assert.deepEqual(p.er,[]);await p.context().close()
});
test('nas fotos também dá para editar o próprio comentário',async()=>{
  const p=await abrir();await p.evaluate(()=>openViewer({id:'f1',t:'Foto',y:2007,tipo:'foto',img:'/memes/dollynho.jpg',c:'TV',d:'',e:''},{related:[]}));await p.waitForSelector('[data-ce]');assert.equal(await p.locator('[data-ce]').count(),1);
  await p.locator('[data-ce]').click();await p.locator('.cmt-ed input').fill('corrigi');await p.locator('.cmt-ed [type=submit]').click();await p.waitForFunction(()=>/corrigi/.test(document.querySelector('.cl').textContent)&&/\(editado\)/.test(document.querySelector('.cl').textContent));assert.deepEqual(p.env[0],['PATCH',12,'tok','corrigi']);assert.deepEqual(p.er,[]);await p.context().close()
});
