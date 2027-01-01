// "Boas novas" (pop-up: primeira visita, volta depois de uns dias e novidade grande) e "Novidades" (a lista do rodapé).
const {test,before,after}=require('node:test');const assert=require('node:assert');const http=require('node:http');const fs=require('node:fs');const path=require('node:path');const {chromium}=require('playwright');
const root=path.join(__dirname,'..'),TIPO={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'};let srv,base,b;
before(async()=>{srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TIPO[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});await new Promise(r=>srv.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+srv.address().port;b=await chromium.launch()});
after(async()=>{await b.close();srv.close()});
// data fixa (26/12/2026, meio-dia no Brasil): as novidades têm data, e o teste não pode mudar de resultado com o passar dos dias
const NOVAS=['app','versoes','pessoas','jogos','todos'],CONTA={criada:'2026-12-01',ultima_visita:'2026-12-25',avisos:[]};
async function abrir({logado=true,vistas=[],w=1280,h=900,url='/',robo=false,local,visita={ult:'2026-12-26'},conta=CONTA,desligadas=false,tem={},agora='2026-12-26T15:00:00Z'}={}){
  const c=await b.newContext({viewport:{width:w,height:h},reducedMotion:'reduce'}),env=[],u={id:1,apelido:'ana',cadastro_completo:true,papel:'usuario',novidades_vistas:vistas,novidades_desligadas:desligadas};
  await c.addInitScript(({robo,local,visita})=>{localStorage.setItem('ns_convidado','1');if(!localStorage.semeado){localStorage.semeado=1;if(local)localStorage.ns_novidades=JSON.stringify(local);if(visita)localStorage.ns_nov_visita=JSON.stringify(visita)}if(!robo)Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false})},{robo,local,visita});
  await c.route(x=>x.hostname!=='127.0.0.1',r=>r.abort());
  await c.route('**/api/**',r=>{const q=r.request(),p=new URL(q.url()).pathname,j=(o,s=200)=>r.fulfill({status:s,contentType:'application/json',body:JSON.stringify(o)});
    if(p==='/api/eu'&&q.method()==='PATCH'){const d=q.postDataJSON();env.push(d);if(d.novidades_vistas)u.novidades_vistas=[...new Set([...u.novidades_vistas,...d.novidades_vistas])];if('novidades_desligadas'in d)u.novidades_desligadas=d.novidades_desligadas;return j({usuario:u})}
    if(p==='/api/eu')return logado?j({usuario:u,csrf:'x'}):j({erro:'x'},401);
    if(p==='/api/novidades')return j({hoje:'2026-12-26',dias:[{dia:'2026-12-26',n:3},{dia:'2026-12-23',n:101},{dia:'2026-12-05',n:1}],memes:[{id:'a',titulo:'A',youtube_id:'x'}],tem,conta:logado?conta:null});
    if(p==='/api/novidades/memes')return j({dia:'x',itens:[{id:'taca',titulo:'Taca-le <b>Pau</b>',youtube_id:'x'}]});
    if(p==='/api/carteira')return j({moedas:40,xp:200,patente:{id:2,nome:'Banda larga',xp_minimo:150,cor:'#22aa55'},proxima_patente:{nome:'Colaborador',xp_minimo:500,faltam:300}});
    return j({erro:'x'},404)});
  const p=await c.newPage();await p.clock.install({time:new Date(agora)});p.er=[];p.on('pageerror',e=>p.er.push(e.message));p.env=env;await p.goto(base+url);return p}
const pop=p=>p.locator('#bnPop.open'),tit=p=>p.locator('#bnPop-t').innerText(),aparece=p=>pop(p).waitFor({timeout:12000}),fim=p=>p.context().close();
const naoAbre=async(p,m)=>{await p.waitForTimeout(4800);assert.equal(await pop(p).count(),0,m)};
const todas=async p=>{const L=[];while(await pop(p).count()){L.push(await tit(p));assert.ok(L.length<9);await p.locator('.bn-px').click()}return L};
const guardadas=p=>p.env.flatMap(x=>x.novidades_vistas||[]);

test('primeira visita: 6 telas sem conta, só com "Pular"; depois não volta',async()=>{
  const p=await abrir({logado:false,visita:null});await aparece(p);assert.equal(await p.locator('.bn-vo').innerText(),'Pular');assert.equal(await p.locator('[data-off],[data-todas]').count(),0);
  assert.deepEqual(await todas(p),['Bem-vindo ao Não Salvo!','Viaje no tempo','A história de cada meme','Ache qualquer meme','Quatro jogos para brincar','Com conta tem muito mais']);
  await p.reload();await naoAbre(p);assert.deepEqual(p.er,[]);await fim(p)
});
test('conta nova: 7 telas; quem já viu o passeio sem conta só vê as da conta; conta antiga não vê passeio',async()=>{
  const conta={criada:'2026-12-26',ultima_visita:null,avisos:[]};
  const a=await abrir({conta});await aparece(a);const L=await todas(a);assert.equal(L.length,7);assert.equal(L[0],'Sua conta está pronta, ana!');assert.ok(guardadas(a).includes('tour-conta'));await fim(a);
  const c=await abrir({conta,local:['tour']});await aparece(c);assert.deepEqual(await todas(c),['Sua conta está pronta, ana!','Complete o álbum','Ganhe XP e desbloqueie conquistas','Mostre o seu perfil e mande memes']);await fim(c);
  const v=await abrir({visita:null,local:NOVAS});await naoAbre(v);await fim(v)
});
test('quem entra sempre: novidades grandes juntas, uma vez, e no máximo um pop-up por dia',async()=>{
  const p=await abrir();await aparece(p);assert.deepEqual(await todas(p),['O Não Salvo virou app','Agora os memes têm versões','Quem é quem nos memes','Quatro jogos novos','Todos os memes numa página só']);assert.deepEqual(guardadas(p),NOVAS);
  await p.reload();await naoAbre(p);assert.deepEqual(p.er,[]);await fim(p);
  const h=await abrir({visita:{ult:'2026-12-26',pop:'2026-12-26'}});await naoAbre(h,'já abriu hoje');await fim(h);
  const s=await abrir({vistas:NOVAS});await naoAbre(s,'nada grande');assert.ok(await s.locator('.ft-nov.tem').count(),'a pequena só acende a bolinha');await fim(s)
});
test('categoria Tweets: a novidade abre a partir de 27/12, com os prints, e leva para a página dos tweets',async()=>{
  const p=await abrir({vistas:NOVAS,agora:'2026-12-27T15:00:00Z',visita:{ult:'2026-12-26'},w:390,h:800});await aparece(p);assert.equal(await tit(p),'Nova categoria: Tweets');assert.match(await p.locator('.bn-tx').innerText(),/cara que o Twitter tinha na época/);
  assert.ok(await p.locator('.bn-tw img').evaluateAll(l=>Promise.all(l.map(i=>i.decode().then(()=>i.naturalWidth>300))).then(x=>x.length===2&&x.every(Boolean))));assert.ok(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
  await p.locator('.bn-px').click();assert.equal(await tit(p),'Mande um tweet também');assert.match(await p.locator('.bn-fo').innerText(),/Copie o link[\s\S]*Cole na página[\s\S]*A equipe confere/);assert.deepEqual(p.er,[]);await p.locator('.bn-ir').click();await p.waitForURL('**/tweets');await fim(p)
});
test('voltou depois de dias: o que aconteceu, os memes e as mudanças, com "Ver todas" no fim',async()=>{
  const p=await abrir({conta:{criada:'2026-12-01',ultima_visita:'2026-12-06',avisos:[{tipo:'envio_aprovado',texto:'Seu <i>meme</i> foi aprovado'}]}});await aparece(p);
  assert.equal(await tit(p),'Que bom que você voltou!');assert.match(await p.locator('.bn-fo').innerText(),/<i>meme<\/i>/);assert.ok(await p.locator('[data-todas]').isHidden());
  await p.locator('.bn-px').click();assert.equal(await tit(p),'104 memes novos');const n=await p.locator('.bn-pts i').count();assert.equal(n,6);for(let i=2;i<n;i++)await p.locator('.bn-px').click();
  await p.locator('[data-todas]').click();await p.waitForSelector('#nvPop.open');assert.ok(guardadas(p).includes('volta-2026-12-06'));await fim(p);
  const v=await abrir({logado:false,visita:{ult:'2026-12-10'}});await aparece(v);const L=await todas(v);assert.equal(L[0],'104 memes novos');assert.equal(L.at(-1),'Crie sua conta e guarde tudo');assert.ok(L.length<=6);await fim(v);
  const q=await abrir({local:NOVAS,conta:{criada:'2026-12-01',ultima_visita:'2026-12-22',avisos:[]}});await naoAbre(q,'4 dias não é volta');await fim(q)
});
test('"Não mostrar novamente": vale para a conta e para quem está sem conta, com Desfazer e chave na lista',async()=>{
  const p=await abrir();await aparece(p);await p.locator('[data-off]').click();assert.ok(p.env.some(x=>x.novidades_desligadas===true));await p.locator('.bn-ok button').click();assert.equal(p.env.at(-1).novidades_desligadas,false);await fim(p);
  const d=await abrir({desligadas:true});await naoAbre(d);assert.equal(await d.locator('.ft-nov.tem').count(),0);await d.locator('.ft-nov').click();const s=d.locator('.nv-sw button');await s.waitFor();assert.equal(await s.getAttribute('aria-checked'),'false');await s.click();assert.equal(d.env.find(x=>'novidades_desligadas'in x).novidades_desligadas,false);await fim(d);
  const v=await abrir({logado:false});await aparece(v);await v.locator('[data-off]').click();await v.evaluate(()=>{const x=JSON.parse(localStorage.ns_nov_visita);delete x.pop;localStorage.ns_nov_visita=JSON.stringify(x)});await v.reload();await naoAbre(v);await fim(v);
  const m=await abrir({visita:{ult:'2026-12-26',off:1}});await m.waitForTimeout(3000);assert.ok(m.env.some(x=>x.novidades_desligadas===true),'a escolha vai para a conta');await fim(m)
});
test('nunca por cima de outra janela, da abertura, de quem digita, em outra página ou para robô',async()=>{
  const p=await abrir();await p.waitForFunction(()=>typeof abrirRanking==='function'&&SESSAO);await p.evaluate(()=>abrirRanking());await naoAbre(p);await p.keyboard.press('Escape');await aparece(p);await fim(p);
  const a=await abrir();await a.evaluate(()=>{const d=document.createElement('div');d.id='abre';document.body.appendChild(d)});await naoAbre(a);await a.evaluate(()=>document.querySelectorAll('#abre').forEach(e=>e.remove()));await aparece(a);await fim(a);
  const t=await abrir();await t.evaluate(()=>{const i=document.createElement('input');document.body.prepend(i);i.focus()});await naoAbre(t);await fim(t);
  for(const o of [{robo:true},{url:'/sobre.html'},{url:'/?ver=todos'}]){const x=await abrir(o);await naoAbre(x,JSON.stringify(o));await fim(x)}
});
test('lista do rodapé: datas, memes por dia, filtro, novidade que ainda não chegou e quem está sem conta',async()=>{
  const p=await abrir({robo:true});await p.locator('.ft-nov').click();await p.waitForSelector('.nv-i');
  assert.match(await p.locator('.nv-d').first().innerText(),/26\s+dez\s+Hoje, até agora: 3 memes novos/);assert.match(await p.locator('.nv-d').last().innerText(),/^2\s+dez/);assert.equal(await p.locator('[data-ir=redes],[data-ir=conquistas-19]').count(),0);
  await p.locator('.nv-m').first().click();await p.waitForSelector('.nv-g a');assert.equal(await p.locator('.nv-g a').first().innerText(),'Taca-le <b>Pau</b>');assert.equal(await p.locator('.nv-g a').first().getAttribute('href'),'/meme/taca');
  await p.locator('[data-g=Jogos]').click();assert.deepEqual(await p.locator('.nv-i h3').allInnerTexts(),['Quatro jogos novos']);assert.equal(await p.locator('.nv-m').count(),0);assert.deepEqual(p.er,[]);await fim(p);
  const v=await abrir({robo:true,logado:false,tem:{redes:true,conquistas:true}});await v.locator('.ft-nov').click();await v.waitForSelector('[data-ir=redes]');assert.equal(await v.locator('[data-ir=perfis]').innerText(),'Entrar');assert.match(await v.locator('.nv-i',{has:v.locator('[data-ir=perfis]')}).innerText(),/Precisa de conta/);await fim(v)
});
test('versões: Desumano e Tapa na Pantera, com imagens que existem, e o botão leva até o meme',async()=>{
  const p=await abrir({local:['app']});await aparece(p);const t=await p.locator('.bn-vs').innerText();for(const x of ['Desumano','Ema','Mano','Espumano','Tapa na Pantera','Versões deste meme','Funk'])assert.ok(t.includes(x),x);
  assert.deepEqual(await p.evaluate(()=>Promise.all([...document.querySelectorAll('.bn-vs img')].map(i=>i.decode().then(()=>i.naturalWidth>0))).then(l=>l.filter(x=>!x))),[]);
  await p.locator('[data-bn-ir]').click();await p.waitForURL('**/meme/juliette-bbb-desumano');await fim(p)
});
test('pessoas: só gente de verdade e com foto, sem personagem nem programa',async()=>{
  const p=await abrir({robo:true});await p.evaluate(async()=>{await carregarBoasNovas();const x=(id,nome,o)=>({id,nome,tipo:'pessoa',foto:'avatar-ns.png',memes:['a'],...o});Pers.itens.splice(0,Pers.itens.length,x('bob-esponja','Bob Esponja',{tipo:'personagem'}),x('domingo-legal','Domingo Legal',{tipo:'programa'}),x('sem-foto','Sem Foto',{foto:null}),...['Gretchen','Anitta','Casimiro','Dilma','Faustão','Lula'].map(n=>x(n.toLowerCase(),n)));BoasNovas.abrir({tipo:'novas',telas:['pessoas'],marcar:['x']})});
  assert.deepEqual(await p.locator('.bn-pes em').allInnerTexts(),['Anitta','Casimiro','Dilma','Faustão','Gretchen','Lula']);assert.equal(await p.locator('.bn-pes small').first().innerText(),'1 meme');await fim(p)
});
test('todo print usado existe, no claro e no escuro',()=>{
  const s=fs.readFileSync(path.join(root,'boas-novas.js'),'utf8'),K=new Set([...s.matchAll(/quadro\("(\w+)"\)|mini:"(\w+)"/g)].map(m=>m[1]||m[2]).concat('juizo','ano','zap','copa'));assert.ok(K.size>8);
  for(const k of K)for(const t of ['claro','escuro'])assert.ok(fs.existsSync(path.join(root,'novidades',`${k}-${t}.webp`)),k+t)
});
test('cabe na tela, com botões grandes, teclado e toque, no computador e no celular',async()=>{
  for(const [w,h] of [[1280,900],[1366,640],[390,760],[320,568]]){const p=await abrir({w,h});await aparece(p);
    for(const x of ['#bnPop','#nvPop']){if(x==='#nvPop'){await p.keyboard.press('Escape');await p.evaluate(()=>abrirNovidades());await p.waitForSelector('#nvPop.open .nv-i')}
      assert.deepEqual(await p.evaluate(x=>{const c=document.querySelector(x+' .bn'),r=c.getBoundingClientRect();return [r.left>=0,r.right<=innerWidth,r.top>=0,r.bottom<=innerHeight+1,c.scrollWidth<=c.clientWidth]},x),[true,true,true,true,true],`${w} ${x}`);
      assert.deepEqual(await p.evaluate(x=>[...document.querySelectorAll(x+' button')].filter(b=>b.offsetParent&&getComputedStyle(b).visibility!=='hidden').map(b=>b.className+b.getBoundingClientRect().height).filter(s=>+s.match(/[\d.]+$/)[0]<39.9),x),[],`${w} ${x}: botões`);
      if(x==='#bnPop'){await p.keyboard.press('ArrowRight');assert.equal(await tit(p),'Agora os memes têm versões');await p.keyboard.press('ArrowLeft');assert.equal(await tit(p),'O Não Salvo virou app')}}
    assert.deepEqual(p.er,[]);await fim(p)}
});
test('não abre por cima de quem está nos jogos nem de quem está clicando; espera e abre depois',async()=>{
  const p=await abrir();await p.waitForSelector('#jogos');const ir=y=>p.evaluate(y=>scrollTo({top:y?document.querySelector('#jogos').getBoundingClientRect().top+scrollY-70:0,behavior:'instant'}),y);
  await ir(1);await naoAbre(p,'está nos jogos');await ir(0);for(let i=0;i<4;i++){await p.keyboard.press('Shift');await p.waitForTimeout(1000)}assert.equal(await pop(p).count(),0,'está mexendo');
  await aparece(p);assert.deepEqual(p.er,[]);await fim(p)
});
test('app: dois celulares e o ícone, com imagens que existem; no computador explica como instalar e o texto manda para o celular',async()=>{
  const p=await abrir();await aparece(p);assert.equal(await tit(p),'O Não Salvo virou app');
  assert.deepEqual(await p.evaluate(()=>Promise.all([...document.querySelectorAll('.bn-ap img')].map(i=>i.decode().then(()=>i.naturalWidth>0)))),[true,true,true]);
  assert.match(await p.locator('[data-bn-ir]').innerText(),/Como instalar/);await p.locator('[data-bn-ir]').click();assert.match(await p.locator('#toast').innerText(),/no navegador do celular/);await fim(p);
  const v=await abrir({robo:true});await v.locator('.ft-nov').click();await v.waitForSelector('.nv-i');await v.locator('[data-g=Celular]').click();assert.deepEqual(await v.locator('.nv-i h3').allInnerTexts(),['O Não Salvo virou app','O site ficou mais leve']);await fim(v)
});

test('28/12: o gatinho novo abre sozinho e leva para as expressões; selos e as outras ficam na lista; o que ainda não chegou não aparece',async()=>{
  for(const chegou of [true,false]){
    const p=await abrir({agora:'2026-12-28T15:00:00Z',logado:true,w:390,h:800,tem:{redes:true,conquistas:true,juizo3:chegou,creditos:chegou}});
    if(chegou){await aparece(p);const L=[];while(await pop(p).count()){const t=await tit(p);L.push(t);if(/gatinho/.test(t)){assert.equal(new Set(await p.$$eval('.bn-gs span',l=>l.map(e=>e.innerHTML.replace(/g\d+_/g,'')))).size,4,'quatro expressões diferentes');await p.locator('[data-bn-ir]').click();break}await p.locator('.bn-px').click()}
      assert.ok(L.some(t=>/gatinho/.test(t)),L.join());await p.waitForSelector('#sgTab4[aria-selected="true"]');assert.ok(await p.locator('.sg-exps .sg-o').count()>=12)}
    else{await p.evaluate(()=>abrirNovidades());await p.waitForSelector('#nvPop.open .nv-i');const t=await p.locator('#nvPop').innerText();for(const x of ['Seu gatinho está de cara nova','Esconda o que você não quer ver','Comente nos vídeos também'])assert.ok(t.includes(x),x);assert.ok(!t.includes('Juízo Final a cada 3 dias')&&!t.includes('Quem fez e quem mandou'))}
    assert.deepEqual(p.er,[]);await fim(p)}
});

test('duas semanas fora: até 6 telas e a última traz tudo o que não coube; tocar em uma leva até ela',async()=>{
  for(const [w,h,logado] of [[390,700,true],[1280,800,true],[390,844,false]]){
    const visita={ult:'2026-12-14'},p=await abrir({w,h,logado,visita,agora:'2026-12-28T15:00:00Z',tem:{redes:true,conquistas:true,juizo3:true,creditos:true},conta:{criada:'2026-12-01',ultima_visita:'2026-12-14',avisos:[]}});await aparece(p);
    const esperado=await p.evaluate(()=>NOVIDADES.filter(x=>x[1]>='2026-12-14'&&x[1]<=hojeBR()&&!x[5]&&(!x[3]||novUsuario())).length),n=await p.locator('.bn-pts i').count();assert.equal(n,6);
    let telas=0;while(!(await p.locator('.bn-ms').count())){if(await p.locator('[data-bn-ir]').count()&&!/memes? novos?/.test(await tit(p)))telas++;await p.locator('.bn-px').click()}
    const L=await p.locator('.bn-ms button span').allInnerTexts();assert.equal(telas+L.length,esperado,'nada fica de fora');assert.equal(await tit(p),`E mais ${L.length} mudanças`);assert.equal(new Set(L).size,L.length);
    assert.ok(await p.evaluate(()=>{const c=document.querySelector('#bnPop .bn').getBoundingClientRect(),u=document.querySelector('.bn-ms'),x=document.querySelector('.bn-px').getBoundingClientRect();return document.documentElement.scrollWidth<=innerWidth&&u.scrollWidth<=u.clientWidth&&c.bottom<=innerHeight&&x.bottom<=innerHeight}),'cabe na tela, com o botão à vista');
    if(!logado){await p.locator('.bn-px').click();assert.equal(await tit(p),'Crie sua conta e guarde tudo')}
    else{await p.locator('.bn-ms [data-mais="todos"]').click();await p.waitForURL('**/?ver=todos');assert.ok(guardadas(p).includes('todos'))}
    assert.deepEqual(p.er,[]);await fim(p)}
});
test('31/12: o bafo tem tela própria, que abre sozinha e explica o jogo em 5 telas; no fim leva para jogar; o resto fica para outro dia',async()=>{
  const p=await abrir({agora:'2026-12-31T15:00:00Z',visita:{ult:'2026-12-31'},conta:{criada:'2026-12-01',ultima_visita:'2026-12-30',avisos:[]},w:390,h:780});const T='#btPop.open';await p.waitForSelector(T,{timeout:12000});assert.equal(await pop(p).count(),0);assert.deepEqual(guardadas(p),['bafo-como'],'só o bafo conta como visto');
  const L=[];for(let i=0;i<5;i++){L.push(await p.locator('#btPop-t').innerText());assert.ok(await p.evaluate(()=>{const b=document.querySelector('.bt-px').getBoundingClientRect();return document.documentElement.scrollWidth<=innerWidth&&b.right<=innerWidth&&b.bottom<=innerHeight}),L[i]);assert.equal(await p.locator('.bt-pts-n .on').count(),1);if(i<4)await p.locator('.bt-px').click()}
  assert.deepEqual(L.map(x=>x.replace(/\s+/g,' ')),['Chegou o bafo!','Case as repetidas','Segure e solte no dourado','Você bate, o outro bate','Virou, levou!']);await p.locator('.bt-vo').click();assert.match(await p.locator('#btPop-t').innerText(),/Você bate/);await p.locator('.bt-px').click();
  assert.deepEqual(p.er,[]);await p.locator('.bt-px').click();await p.waitForURL('**/album.html?bafo');await fim(p);
  // quem voltou depois de dias vê o bafo no meio das outras, com o botão que abre a explicação; na lista também
  const v=await abrir({agora:'2026-12-31T15:00:00Z',robo:true});await v.locator('.ft-nov').click();await v.waitForSelector('[data-ir="bafo-como"]');assert.match(await v.locator('.nv-i').first().innerText(),/chegou o bafo/i);await v.locator('[data-ir="bafo-como"]').click();await v.waitForSelector(T);await v.keyboard.press('Escape');await v.waitForSelector(T,{state:'hidden'});assert.deepEqual(v.er,[]);await fim(v)
});
