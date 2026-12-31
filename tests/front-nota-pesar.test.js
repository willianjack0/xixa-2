// Nota de pesar: a homenagem em tela cheia (uma vez por pessoa, em qualquer página) e o cadastro dela no painel. API mockada.
const {test,before,after}=require('node:test');const assert=require('node:assert');const http=require('node:http');const fs=require('node:fs');const path=require('node:path');const {chromium}=require('playwright');
const root=path.join(__dirname,'..'),TIPO={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'};let srv,base,b;
before(async()=>{srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TIPO[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});await new Promise(r=>srv.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+srv.address().port;b=await chromium.launch()});
after(async()=>{await b.close();srv.close()});
const M=(i,o={})=>({id:'m'+i,titulo:'Programa | Meme '+i,ano:2010+i,youtube_id:null,imagem:'avatar-ns.png',...o});
const NOTA={id:9,personalidade_id:'cida',nome:'Cida da Buzina',tratamento:'ela',faleceu_em:'2026-12-28',foto:'avatar-ns.png',foto_ajuste:null,causa:null,info:null,mensagem:null,memes:[M(1),M(2)],total:6};
async function abrir(url,{notas=[NOTA],logado=true,vistas=[],w=390,h=800,papel='usuario',nota=null,memes=[1,2,3,4,5].map(i=>M(i)),pessoa={}}={}){
  const c=await b.newContext({viewport:{width:w,height:h},reducedMotion:'reduce'}),env=[],u={id:1,apelido:'ana',cadastro_completo:true,papel,novidades_vistas:vistas,novidades_desligadas:true,selos_ocultos:[]};let no=nota;
  await c.addInitScript(()=>localStorage.setItem('ns_convidado','1'));await c.route(x=>x.hostname!=='127.0.0.1',r=>r.abort());
  await c.route('**/api/**',r=>{const q=r.request(),p=new URL(q.url()).pathname,m=q.method(),j=(o,s=200)=>r.fulfill({status:s,contentType:'application/json',body:JSON.stringify(o)});let d=null;try{d=q.postDataJSON()}catch(e){}if(m!=='GET')env.push({m,p,d});
    if(p==='/api/nota-de-pesar')return notas?j({itens:notas}):j({erro:'x'},500);
    if(p==='/api/eu'){if(m==='PATCH'&&d.novidades_vistas)u.novidades_vistas=[...u.novidades_vistas,...d.novidades_vistas];return logado?j({usuario:u,papel,csrf:'x'}):j({erro:'x'},401)}
    if(p==='/api/carteira')return j({moedas:40,xp:200,patente:{id:2,nome:'Banda larga',xp_minimo:150,cor:'#22aa55'}});
    if(p==='/api/personalidades')return j({itens:[],verbetes:{}});if(p==='/api/mod/personalidades/textos')return j({itens:[]});
    const x={id:'cida',nome:'Cida da Buzina',tipo:'pessoa',termos:['cida'],excluir:[],redes:[],foto:'avatar-ns.png',faleceu_em:null,memes:5,nota:null,recente:false,...pessoa};
    if(p==='/api/admin/personalidades')return j({itens:[x]});if(p==='/api/admin/personalidades/cida'&&m==='PATCH')return j({ok:true,personalidade:{...x,...d,recente:d.faleceu_em>'2026-12-01'}});
    if(p==='/api/admin/personalidades/cida/nota'){if(m==='GET')return j({nota:no,recente:true,foto:'avatar-ns.png',faleceu_em:'2026-12-28',memes});if(m==='DELETE'){no=null;return j({ok:true})}
      if(!d.tratamento)return j({erro:'campos inválidos',campos:{tratamento:'escolha como tratar a pessoa'}},422);no={...d,id:1,no_ar:true,termina_em:'2027-01-06T12:00:00Z'};return j({ok:true,nota:no})}
    return j({erro:'x'},404)});
  const p=await c.newPage();p.er=[];p.on('pageerror',e=>p.er.push(e.message));p.env=env;await p.goto(base+url);return p}
const tela=p=>p.locator('dialog.npz[open]'),fim=p=>p.context().close(),quieto=async(p,m)=>{await p.waitForTimeout(2500);assert.equal(await tela(p).count(),0,m)};

test('aparece em qualquer página, no celular e no computador, com o texto da pessoa; fechou, não volta',async()=>{
  for(const [url,w,h] of [['/',390,800],['/linha-do-tempo.html',1366,768],['/sobre.html',320,600]]){
    const p=await abrir(url,{w,h});await tela(p).waitFor({timeout:15000});const t=await p.locator('.np').innerText();
    assert.match(t,/Cida da Buzina\s+Faleceu em 28 de dezembro de 2026\s+É com muita tristeza que nos despedimos da Cida da Buzina\./);assert.match(t,/gostavam dela\./);assert.match(t,/toda a alegria que ela nos proporcionou\. Veja os memes abaixo para lembrar desses momentos\./);assert.doesNotMatch(t,/Causa da morte|undefined|null/);
    assert.deepEqual(await p.locator('.np-fo b').allInnerTexts(),['Programa: Meme 1','Programa: Meme 2']);assert.equal(await p.locator('.np-bt a').innerText(),'Ver os 6 memes dela');assert.equal(await p.locator('.np-bt a').getAttribute('href'),'/memepedia.html#cida');
    assert.ok(await p.evaluate(()=>document.fonts.check('600 italic 20px "NS Cormorant"')&&document.querySelector('.np').scrollWidth<=innerWidth&&document.querySelector('dialog.npz').scrollTop===0),url+': fonte, largura e começo da página');
    assert.ok(p.env.some(x=>x.d&&x.d.novidades_vistas&&x.d.novidades_vistas.includes('nota-9')),'fica guardado na conta');await p.keyboard.press('Escape');assert.equal(await tela(p).count(),0);await p.waitForFunction(()=>!document.documentElement.classList.contains('nsp-trava'),null,{timeout:3000});
    await p.reload();await quieto(p,'já viu');assert.deepEqual(p.er,[]);await fim(p)}
});
test('quem já viu em outro aparelho não vê de novo; sem conta também vê; com duas notas, uma por vez',async()=>{
  const v=await abrir('/',{vistas:['nota-9']});await quieto(v);await fim(v);
  const s=await abrir('/',{logado:false,notas:[NOTA,{...NOTA,id:8,nome:'Zé do Bumbo',tratamento:'ele'}]});await tela(s).waitFor({timeout:15000});await s.locator('.np-x').click();await s.reload();await tela(s).waitFor({timeout:15000});assert.match(await s.locator('.np').innerText(),/despedimos do Zé do Bumbo[\s\S]*que ele nos proporcionou[\s\S]*memes dele/);await s.locator('.np-bt button').click();await s.reload();await quieto(s);await fim(s)
});
test('sem nota ou com o servidor fora: nada muda e nada quebra',async()=>{for(const notas of [[],null]){const p=await abrir('/',{notas});await quieto(p);assert.equal(await p.locator('link[href*="nota-pesar"]').count(),0,'nem baixa a tela');assert.deepEqual(p.er,[]);await fim(p)}});
test('não abre por cima de quem está digitando',async()=>{
  const p=await abrir('/',{});await p.evaluate(()=>{const i=document.createElement('input');i.id='dig';document.body.prepend(i);i.focus()});if(!await tela(p).count()){await p.waitForTimeout(1500);assert.equal(await tela(p).count(),0);await p.evaluate(()=>document.getElementById('dig').blur());await tela(p).waitFor({timeout:5000})}await fim(p)
});
test('textos: sem pronome, um meme, nenhum meme, sem foto e com o que a equipe escreveu (sem virar HTML)',async()=>{
  const p=await abrir('/',{notas:[]});await p.addScriptTag({url:'/nota-pesar.js'});await p.addStyleTag({url:'/nota-pesar.css'});const ver=o=>p.evaluate(n=>{NotaPesar.abrir(n);const d=document.querySelector('dialog.npz');return{t:d.innerText,vela:!!d.querySelector('.np-ar svg'),b:!!d.querySelector('.np-tx b b, .np-tx img')}},{...NOTA,...o});
  let r=await ver({tratamento:'nome',memes:[M(1)],total:1});assert.match(r.t,/despedimos de Cida da Buzina\.[\s\S]*todos os fãs\.[\s\S]*alegria que nos proporcionou\. Veja o meme abaixo para lembrar desse momento\.[\s\S]*Ver a página/);assert.doesNotMatch(r.t,/dela|dele|\bela\b|\bele\b/);
  r=await ver({memes:[],foto:null,causa:'<b>Infarto</b>',info:'Velório às 9h',mensagem:'Texto <img src=x> nosso'});assert.match(r.t,/Texto <img src=x> nosso\s+Causa da morte: <b>Infarto<\/b>\s+Velório às 9h/);assert.doesNotMatch(r.t,/Veja o/);assert.equal(r.vela,true);assert.equal(r.b,false);assert.equal(await p.locator('.np-fo').count(),0);
  await p.setViewportSize({width:1366,height:768});await ver({mensagem:'Um texto bem longo da equipe. '.repeat(26),causa:'x',info:'y'});await p.waitForFunction(()=>{const f=document.querySelector('.np-tx').lastElementChild.getBoundingClientRect().bottom;return f>460&&f<=document.querySelector('.np-n1').getBoundingClientRect().top},null,{timeout:1500}); // texto longo: as nuvens descem junto
  await p.setViewportSize({width:390,height:800});await p.waitForFunction(()=>document.querySelector('dialog.npz').style.getPropertyValue('--d')==='0px',null,{timeout:4000});await fim(p)
});
test('painel: salvar uma data recente abre a nota; prévia não fecha o formulário; publica o que foi escolhido',async()=>{
  const p=await abrir('/seppzone/#personalidades',{papel:'admin',notas:[]});await p.getByRole('button',{name:'Cadastro'}).click();await p.locator('dialog input[type=date]').fill('2026-12-28');await p.locator('dialog footer .pri').click();
  const d=p.locator('dialog:has(h2:text-is("Nota de pesar: Cida da Buzina"))');await d.waitFor();assert.equal(await d.locator('.nt-seg input:checked').count(),0,'ninguém escolhe o pronome sozinho');
  await d.locator('footer .pri').click();await d.getByText('escolha como tratar a pessoa').waitFor();assert.equal(await d.locator('.nt-seg').getAttribute('aria-invalid'),'true');
  await d.locator('.nt-seg label',{hasText:'Ela'}).click();assert.match(await d.locator('textarea').nth(1).getAttribute('placeholder'),/despedimos da Cida/);assert.match(await d.locator('.nt-pouca').innerText(),/Foto pequena/);
  const mm=d.locator('.nt-m input');for(const i of [2,0,1,3])await mm.nth(i).check();assert.ok(await mm.nth(4).isDisabled(),'no máximo 4');await mm.nth(3).uncheck();
  await d.locator('.ec-mold').focus();await p.keyboard.press('+');await d.getByRole('button',{name:'Ver como vai ficar'}).click();await tela(p).waitFor();assert.match(await tela(p).innerText(),/Prévia: só você está vendo/);assert.deepEqual(await p.locator('.np-fo b').allInnerTexts(),['Programa: Meme 3','Programa: Meme 1','Programa: Meme 2']);
  await p.locator('.np-fo a').first().click();assert.match(p.url(),/seppzone/,'na prévia, os links não saem da tela');await p.locator('.np-x').click();assert.ok(await d.isVisible());
  await d.locator('.nt-ck input').check();await d.locator('footer .pri').click();await d.waitFor({state:'detached'});const e=p.env.filter(x=>/\/nota$/.test(x.p)).at(-1).d;
  assert.deepEqual({...e,foto_ajuste:!!e.foto_ajuste&&e.foto_ajuste.z>1},{tratamento:'ela',foto:null,foto_ajuste:true,causa:null,info:null,mensagem:null,memes:['m3','m1','m2'],dias:7,noticia:null,confirmado:true});assert.deepEqual(p.er,[]);await fim(p)
});
test('painel: data antiga não abre nada; nota no ar pode ser corrigida ou tirada',async()=>{
  const a=await abrir('/seppzone/#personalidades',{papel:'admin',notas:[]});await a.getByRole('button',{name:'Cadastro'}).click();await a.locator('dialog input[type=date]').fill('2009-03-17');await a.locator('dialog footer .pri').click();await a.waitForTimeout(700);assert.equal(await a.locator('dialog[open]').count(),0);assert.equal(await a.getByRole('button',{name:'Nota de pesar'}).count(),0);await fim(a);
  const p=await abrir('/seppzone/#personalidades',{papel:'admin',notas:[],w:1280,pessoa:{nota:'2027-01-06T12:00:00Z',faleceu_em:'2026-12-28'},nota:{id:1,no_ar:true,tratamento:'ela',foto:null,foto_ajuste:null,causa:'Infarto',info:null,mensagem:null,memes:['m2'],dias:15,noticia:null,termina_em:'2027-01-06T12:00:00Z'}});
  assert.match(await p.locator('.ps-item').innerText(),/nota de pesar no ar/);await p.getByRole('button',{name:'Nota de pesar'}).click();const d=p.locator('dialog:has(h2:has-text("Nota de pesar:"))');await d.waitFor();assert.match(await d.innerText(),/No ar até 06\/01/);assert.equal(await d.locator('.nt-seg input:checked').getAttribute('value'),'ela');assert.equal(await d.locator('select').inputValue(),'15');assert.equal(await d.locator('.nt-m input:checked').count(),1);
  await d.getByRole('button',{name:'Tirar do ar'}).click();await p.locator('dialog[role=alertdialog] button.bad').click();await p.waitForFunction(()=>!document.querySelector('dialog[open]'));assert.ok(p.env.some(x=>x.m==='DELETE'&&/\/nota$/.test(x.p)));assert.deepEqual(p.er,[]);await fim(p)
});
