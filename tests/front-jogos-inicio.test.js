// Jogos da página inicial (no lugar dos "Registros de <ano>") e a página própria das categorias.
const {test,before,after}=require('node:test');const assert=require('node:assert');const http=require('node:http');const fs=require('node:fs');const path=require('node:path');const {chromium}=require('playwright');
const root=path.join(__dirname,'..'),PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64');
const TIPO={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'};let srv,base,b;
// YouTube de mentira: responde ao "listening", conta os comandos e toca o que mandarem
const YT=`<script>window.C=[];const P=s=>parent.postMessage(JSON.stringify(s),"*");addEventListener("message",e=>{const d=JSON.parse(e.data);if(d.event==="listening"){P({event:"initialDelivery",info:{playerState:-1}});setTimeout(()=>P({event:"onStateChange",info:1}),60)}else{C.push(d.func+":"+JSON.stringify(d.args));if(/playVideo|loadVideoById/.test(d.func))setTimeout(()=>P({event:"onStateChange",info:1}),60);if(d.func==="pauseVideo")P({event:"onStateChange",info:2})}});window.fim=()=>P({event:"onStateChange",info:0})</script>`;
before(async()=>{srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TIPO[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});await new Promise(r=>srv.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+srv.address().port;b=await chromium.launch()});
after(async()=>{await b.close();srv.close()});
const U={id:1,apelido:'ana',nome:'Ana',xp:10,moedas:5,cadastro_completo:true,papel:'usuario'};
async function abrir(url,{logado=true,w=1280,h=1000,fase=1}={}){
  const c=await b.newContext({viewport:{width:w,height:h},reducedMotion:'reduce'});const env=[],s={fase,juizoFeito:{}};
  await c.addInitScript(()=>{localStorage.setItem('ns_convidado','1')});const p=await c.newPage();p.er=[];p.on('pageerror',e=>p.er.push(e.message));p.env=env;p.s=s;
  await c.route('**/*',async rt=>{const q=rt.request(),v=new URL(q.url());
    if(v.hostname.includes('youtube-nocookie'))return rt.fulfill({contentType:'text/html',body:YT});if(v.hostname!=='127.0.0.1')return rt.fulfill({contentType:'image/png',body:PNG});if(!v.pathname.startsWith('/api/'))return rt.continue();
    const j=(x,st=200)=>rt.fulfill({status:st,contentType:'application/json',body:JSON.stringify(x)});let d={};try{d=q.postDataJSON()||{}}catch(e){}if(q.method()==='POST'&&v.pathname.startsWith('/api/jogos'))env.push([v.pathname,d]);
    if(v.pathname==='/api/eu')return logado?j({usuario:U,csrf:'x'}):j({erro:'x'},401);
    const M=await p.evaluate(()=>MEMES.filter(m=>!m.cuidado&&(m.img||m.yt)).slice(0,10).map(m=>({id:m.id,titulo:m.t,ano:String(m.y)}))).catch(()=>[]);
    if(v.pathname==='/api/jogos/juizo')return j({inicio:'2026-12-22',fecha_em:new Date(Date.now()+72e5).toISOString(),xp_por_acerto:5,memes:M.map(m=>({...m,voto:s.juizoFeito[m.id]??null})),ultimo:logado?{inicio:'2026-12-14',votos:10,acertos:7,xp:35}:null,julgados:M.slice(0,2).map(m=>({...m,pct_salvo:97}))});
    if(v.pathname==='/api/jogos/juizo/voto'){s.juizoFeito[d.meme_id]=d.salvo;return j({ok:true,voto:d.salvo})}
    if(v.pathname==='/api/jogos/copa'){const g=(f,o,a,b,x={})=>({fase:f,ordem:o,a:M[a],b:M[b],meu:null,...x}),q4=[0,1,2,3].map(i=>g(1,i+1,i*2,i*2+1,s.fase>1?{vencedor:M[i*2].id,pct_a:72,meu:M[i*2].id,acertou:i<2}:{}));
      return j({copa:3,fase:s.fase,fase_nome:[,'quartas','semifinal','final'][s.fase],fecha_em:new Date(Date.now()+72e5).toISOString(),xp:{fase:10,campeao:25},campeao:null,jogos:q4.concat(s.fase>1?[g(2,1,0,2,s.fase>2?{vencedor:M[0].id,pct_a:60}:{}),g(2,2,4,6,s.fase>2?{vencedor:M[4].id,pct_a:60}:{})]:[],s.fase>2?[g(3,1,0,4)]:[])})}
    if(v.pathname==='/api/jogos/copa/voto')return j({ok:true,meu:d.meme_id});
    if(v.pathname==='/api/jogos/ano'&&q.method()==='POST')return j({hoje:'2026-12-22',recorde:Math.max(1210,d.pontos),partidas:3,recorde_anterior:1210,novo_recorde:d.pontos>1210,dias:[{dia:'2026-12-22',pontos:d.pontos,partidas:1},{dia:'2026-12-21',pontos:1210,partidas:2}]});
    return j({erro:'x'},404)});
  await p.goto(base+url);return p}
async function jogo(o,i){const p=await abrir('/',o);await p.locator('#jogos').scrollIntoViewIfNeeded();await p.waitForFunction(()=>window.Jogos&&Jogos.ativo);await p.evaluate(()=>document.querySelector('#jogos').scrollIntoView());await p.waitForTimeout(250);await p.evaluate(i=>Jogos.ir(i,true),i);await p.waitForTimeout(350);return p}

test('início: os quatro jogos no lugar dos registros do ano; abas e setas trocam, um ativo por vez, sem passar da tela',async()=>{
  for(const w of [1280,820,390]){const p=await jogo({w},0);assert.equal(await p.locator('#browse').isVisible(),false);
    assert.deepEqual(await p.locator('.jg-abas button').allTextContents(),['Juízo Final','Que ano foi isso?','Zapeando','Copa dos Memes']);
    for(const [i,k] of ['juizo','ano','zap','copa'].entries()){await p.locator('.jg-abas button').nth(i).click();await p.waitForTimeout(250);assert.equal(await p.evaluate(()=>Jogos.ativo),k);assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('.jg-s')].map(x=>x.inert).filter(x=>!x).length),1);
      assert.deepEqual(await p.evaluate(()=>{const c=document.querySelector('.jg-trilho').getBoundingClientRect(),s=document.querySelector('.jg-s:not([inert])');return [...s.querySelectorAll('button,h2,.jg-img')].filter(e=>e.offsetParent&&!e.closest('.jg-carta')).map(e=>[e.className,e.getBoundingClientRect()]).filter(([,r])=>r.left<c.left-1||r.right>c.right+1||r.bottom>c.bottom+1).map(x=>x[0])}),[],`${w} ${k}: nada cortado`)}
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.equal(await p.locator('.jg-seta,.jg-pontos').count(),0,'só o menu de cima troca');await p.waitForTimeout(700);assert.equal(await p.evaluate(()=>Jogos.ativo),'copa','não troca sozinho');
    assert.deepEqual(p.er,[]);await p.context().close()}
});
test('Juízo Final: votar passa para o próximo, vídeo toca dentro da carta e no fim avisa quando sai o veredicto',async()=>{
  const p=await jogo({},0);const t=await p.locator('.jg-juizo').innerText();assert.match(t,/No último Juízo você acertou 7 de 10 veredictos/);assert.match(t,/\+35 XP/);assert.match(t,/meme 1 de 10/);assert.doesNotMatch(t,/vai pro/i);
  if(await p.locator('.jg-carta .jg-play').count()){await p.locator('.jg-carta .jg-play').click();await p.waitForSelector('.jg-carta .jg-video iframe')}
  await p.locator('[data-v="1"]').click();await p.waitForFunction(()=>/meme 2 de 10/.test(document.querySelector('.jg-juizo').textContent));assert.equal(p.env[0][1].salvo,true);assert.equal(await p.locator('.jg-video').count(),0,'o vídeo para ao votar');
  for(let i=2;i<=10;i++){await p.locator('[data-v="0"]').click();await p.waitForFunction(n=>n>10?document.querySelector('.jg-fimj'):new RegExp(`meme ${n} de 10`).test(document.querySelector('.jg-juizo').textContent),i+1)}
  assert.match(await p.locator('.jg-fimj').innerText(),/O veredicto sai em 2 h/);assert.deepEqual(p.er,[]);await p.context().close();
  const v=await jogo({logado:false},0);await v.locator('[data-v="1"]').click();await v.waitForFunction(()=>/meme 2 de 10/.test(document.querySelector('.jg-juizo').textContent));await v.context().close()
});
test('Que ano foi isso?: régua por arrastar e teclado, 3 vidas, e o fim mostra só o recorde e os dias da própria pessoa',async()=>{
  const p=await jogo({},1);const rg=p.locator('.jg-regua');await rg.focus();const a=+await rg.getAttribute('aria-valuenow');await p.keyboard.press('ArrowRight');assert.equal(+await rg.getAttribute('aria-valuenow'),a+1);
  const c=await rg.boundingBox();await p.mouse.move(c.x+c.width/2,c.y+30);await p.mouse.down();await p.mouse.move(c.x+c.width-2,c.y+30,{steps:4});await p.mouse.up();assert.equal(+await rg.getAttribute('aria-valuenow'),new Date().getFullYear());
  await p.evaluate(()=>{Jogos.Ano.chute=Jogos.Ano.a.y;Jogos.Ano.responder()});assert.match(await p.locator('.jg-res').innerText(),/Na mosca! \+150 pontos/);await p.locator('.jg-ouro').click();
  for(let i=0;i<3;i++){await p.evaluate(()=>{const A=Jogos.Ano;A.chute=A.a.y>2005?A.de:A.ate;A.responder()});assert.match(await p.locator('.jg-res').innerText(),/Perdeu uma vida/);await p.locator('.jg-ouro').click()}
  await p.waitForSelector('.jg-dias');const t=await p.locator('.jg-ano').innerText();assert.match(t,/Fim da partida!/);assert.match(t,/Seu recorde: 1\.210/);assert.match(t,/Ontem/);assert.doesNotMatch(t,/ranking|posição/i);assert.deepEqual(p.env.at(-1),['/api/jogos/ano',{pontos:150,acertos:1}]);
  await p.locator('.jg-ouro').click();assert.match(await p.locator('.jg-placar').innerText(),/0 pontos/);assert.deepEqual(p.er,[]);await p.context().close();
  // sem conta: o recorde fica no navegador
  const v=await jogo({logado:false},1);await v.evaluate(()=>{Jogos.Ano.pontos=300;Jogos.Ano.acertos=3;return Jogos.Ano.acabar()});assert.match(await v.locator('.jg-ano').innerText(),/Novo recorde![\s\S]*só neste aparelho/);assert.equal(v.env.length,0);assert.equal(await v.evaluate(()=>JSON.parse(localStorage.getItem('ns_ano_jogo')).recorde),300);await v.context().close()
});
test('Zapeando: começa desligada, só vídeos, botões e controle funcionam, emenda no próximo e para ao trocar de slide',async()=>{
  const p=await jogo({},2);assert.equal(await p.locator('.jg-tela iframe').count(),0,'nada toca antes de ligar');await p.locator('.jg-liga').click();await p.waitForFunction(()=>Jogos.TV.toca);
  const yt=async()=>(await p.locator('.jg-tela iframe:not(.res)').elementHandle()).contentFrame(),cmd=async()=>(await yt()).evaluate(()=>C),id=()=>p.evaluate(()=>Jogos.TV.a.id);assert.ok(await p.evaluate(()=>!!Jogos.TV.a.yt));let a=await id();
  const kn=async(k,lado)=>{const c=await p.locator(`[data-kn=${k}]`).boundingBox();await p.mouse.click(c.x+c.width*(lado>0?.8:.2),c.y+c.height/2)};
  await kn('canal',1);assert.notEqual(await id(),a);for(let i=0;i<20&&!/loadVideoById|playVideo/.test((await cmd()).join());i++)await p.waitForTimeout(50);assert.match((await cmd()).join(),/loadVideoById|playVideo/);await kn('canal',-1);assert.equal(await id(),a,'voltar volta para o canal anterior');
  await kn('vol',1);assert.equal(await p.evaluate(()=>Jogos.TV.vol),70);await p.locator('[data-r="v-"]').click();await p.waitForFunction(()=>/VOL \|{6}·{4}$/.test(document.querySelector('.jg-osd.vol').textContent));assert.match((await cmd()).join(),/setVolume:\[70\]/);await p.locator('[data-r=mudo]').click();assert.equal(await p.locator('.jg-osd.vol').textContent(),'MUDO');
  await p.locator('.jg-cs button').first().click();assert.ok(await p.evaluate(()=>Jogos.TV.a.yt&&temCat(Jogos.TV.a,Jogos.TV.cat)));await p.waitForFunction(()=>Jogos.TV.toca);a=await id();await (await yt()).evaluate(()=>fim());await p.waitForFunction(x=>Jogos.TV.a.id!==x,a);
  await p.evaluate(()=>Jogos.ir(3,true));await p.waitForTimeout(200);assert.match((await cmd()).at(-1),/pauseVideo/);await p.evaluate(()=>Jogos.ir(2,true));await p.waitForTimeout(200);assert.match((await cmd()).at(-1),/playVideo/);
  await p.locator('.jg-pw').click();assert.equal(await p.locator('.jg-tela iframe').count(),0);assert.deepEqual(p.er,[]);await p.context().close();
  // celular: sem os botões da TV, e o controle menor que a TV
  const m=await jogo({w:390,h:1200},2);assert.equal(await m.locator('.jg-pnl').isVisible(),false);const cx=await m.locator('.jg-cx').boundingBox(),rc=await m.locator('.jg-rc').boundingBox();assert.ok(rc.height<cx.height*.7&&rc.width<cx.width,`controle ${rc.height} TV ${cx.height}`);await m.context().close()
});
test('Copa: vota, avança para o próximo jogo, mostra o acerto da fase passada, vídeo grande fecha no X; visitante é chamado a entrar',async()=>{
  const p=await jogo({},3);assert.match(await p.locator('.jg-copa').innerText(),/Quartas de final/);assert.doesNotMatch(await p.locator('.jg-copa').innerText(),/\d%/,'sem parcial');
  await p.locator('[data-voto=a]').click();await p.waitForFunction(()=>/2 de 4/.test(document.querySelector('.jg-jogo').textContent));assert.deepEqual([p.env[0][1].fase,p.env[0][1].ordem],[1,1]);assert.match(await p.locator('.jg-q').first().innerText(),/seu voto/);
  await p.locator('.jg-q').first().click();assert.match(await p.locator('.jg-aviso').innerText(),/Voto dado/);assert.equal(await p.locator('[data-voto=a]').isDisabled(),true);
  const n=await p.evaluate(()=>{const i=Jogos.Copa.d.jogos.findIndex(j=>byId(j.a.id).yt);if(i>=0){Jogos.Copa.sel=i;Jogos.Copa.pintar()}return i});if(n>=0){await p.locator('[data-p=a]').click();await p.waitForSelector('.jg-gde iframe');assert.equal(await p.locator('.jg-dois [data-voto]').count(),2);await p.locator('.jg-x').click();assert.equal(await p.locator('.jg-gde').count(),0)}
  assert.deepEqual(p.er,[]);await p.context().close();
  const s=await jogo({fase:2},3),t=await s.locator('.jg-copa').innerText();assert.match(t,/Você acertou \+20 XP/);assert.match(t,/72%/);assert.match(t,/Quem passa pra final\?/);await s.context().close();
  const f=await jogo({fase:3,logado:false},3);assert.match(await f.locator('.jg-copa').innerText(),/Quem leva a taça\?[\s\S]*25 XP/);await f.locator('[data-voto=a]').click();assert.equal(await f.locator('#login-dialog').evaluate(d=>d.open),true);assert.equal(f.env.length,0);await f.context().close()
});

test('página da categoria: abre pelo menu, tem endereço próprio, filtros e o voltar do navegador',async()=>{
  const p=await abrir('/');await p.waitForFunction(()=>typeof pickCat==='function');await p.evaluate(()=>pickCat('Zoeira'));await p.waitForURL(/\?categoria=zoeira$/);await p.waitForSelector('#grid .mc, #grid > *');
  assert.equal(await p.locator('#jogos').isVisible(),false);assert.equal(await p.locator('.facts').isVisible(),false);assert.equal(await p.locator('#listaTopo h1').innerText(),'Zoeira');assert.match(await p.locator('#listaTopo p').innerText(),/^[\d.]+ memes guardados, de \d{4} a \d{4}$/);assert.match(await p.title(),/^Zoeira · NÃO SALVO/);
  await p.evaluate(()=>pickCat('Esportes'));assert.match(p.url(),/categoria=esportes$/);assert.equal(await p.locator('#listaTopo h1').innerText(),'Esportes');await p.goBack();await p.waitForFunction(()=>document.querySelector('#listaTopo h1').textContent==='Zoeira');
  await p.goto(base+'/?categoria=zoeira&formato=video');await p.waitForFunction(()=>formato==='video'&&cat==='Zoeira');assert.deepEqual(p.er,[]);
  await p.goto(base+'/?ver=todos');assert.equal(await p.locator('#listaTopo h1').innerText(),'Todos os memes');await p.goto(base+'/?busca=neymar');assert.match(await p.locator('#listaTopo h1').innerText(),/neymar/);await p.goto(base+'/?categoria=nao-existe');assert.equal(await p.locator('#listaTopo h1').innerText(),'Todos os memes');await p.context().close();
  const m=await abrir('/?categoria=zoeira',{w:390,h:800});assert.ok(await m.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await m.context().close()
});
test('linha do tempo completa: o botão "Ver memes de todos os anos" leva à página com todos os memes do site',async()=>{
  for(const w of [1280,390]){const p=await abrir('/linha-do-tempo.html#2016',{w});const bt=p.locator('.lt-todos');assert.equal((await bt.innerText()).trim(),'Ver memes de todos os anos');assert.ok((await bt.boundingBox()).height>=44);assert.equal(await bt.locator('svg').count(),1);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await Promise.all([p.waitForURL(/\?ver=todos$/),bt.click()]);await p.waitForSelector('#grid .card');assert.ok(await p.evaluate(()=>document.querySelectorAll('#grid .card').length===ALL.length&&ALL.length>50));assert.deepEqual(p.er,[]);await p.context().close()}
});
test('etiquetas dos jogos: só na página do meme (link próprio); nem no cartão nem no meme aberto',async()=>{
  for(const w of [1280,390]){const p=await abrir('/meme.html?id=dorgas-mano',{w});await p.waitForSelector('.mm-card');assert.equal(await p.locator('.etq').count(),0);await p.evaluate(()=>{MEMES.find(m=>m.id==='dorgas-mano').etq=['copa:2026','juizo:2026'];pintar()});
    assert.deepEqual(await p.locator('.mm-etq .etq').allInnerTexts(),['Campeão da Copa dos Memes 2026','Sobreviveu ao Juízo Final 2026']);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(p.er,[]);await p.context().close()}
  const p=await abrir('/?ver=todos');await p.waitForSelector('#grid .card');await p.evaluate(()=>{const a=ALL.find(a=>a.yt);a.etq=['copa:2026'];renderGrid();openM(a.id)});await p.waitForSelector('.vw-win');assert.equal(await p.locator('.etq').count(),0);await p.context().close()
});
// a pessoa (e não o robô dos testes) vê a auréola com "Carregando…" por cima do jogo
async function pessoa(o={}){const p=await abrir('/sobre.html',o);await p.context().addInitScript(()=>{Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false});sessionStorage.setItem('ns_abertura','1');localStorage.setItem('ns_novidades','["envios","progresso","sininho","jogos"]')});
  p.req=[];p.on('request',r=>{const u=new URL(r.url()).pathname;if(/^\/api\/jogos/.test(u))p.req.push(u)});await p.goto(base+'/');await p.waitForFunction(()=>window.AUREOLA);return p}
const rolar=(p,d)=>p.evaluate(d=>scrollTo({top:document.querySelector('#jogos').getBoundingClientRect().top+scrollY+(d?-innerHeight-d:-70),behavior:'instant'}),d);
test('um jogo por vez: nada carrega antes de a rolagem chegar; cada aba carrega o seu, uma vez só, com a auréola e "Carregando…"',async()=>{
  for(const w of [1280,390]){const p=await pessoa({w,h:800});await rolar(p,300);await p.waitForFunction(()=>window.Jogos);await p.waitForTimeout(500);
    assert.deepEqual(p.req,[]);assert.equal(await p.locator('.jg-abre').count(),0);assert.equal(await p.locator('.jg-s .jg-carga').count(),4,'nenhum jogo montado');
    await p.evaluate(()=>Jogos.ir(0,true,true));await rolar(p);await p.waitForSelector('.jg-abre .logo');assert.equal(await p.locator('.jg-abre p').innerText(),'Carregando…');
    assert.ok(await p.evaluate(()=>{const a=document.querySelector('.jg-abre'),l=a.querySelector('.logo').getBoundingClientRect(),t=a.querySelector('p').getBoundingClientRect();return t.top>=l.bottom-1}),'texto abaixo do logo');
    await p.waitForSelector('.jg-abre',{state:'detached'});assert.deepEqual(p.req,['/api/jogos/juizo']);assert.equal(await p.locator('.jg-s .jg-carga').count(),3);
    await p.locator('.jg-abas button').nth(3).click();await p.waitForSelector('.jg-abre');await p.waitForSelector('.jg-abre',{state:'detached'});assert.deepEqual(p.req,['/api/jogos/juizo','/api/jogos/copa']);assert.equal(await p.locator('.jg-s .jg-carga').count(),2);
    await p.locator('.jg-abas button').nth(0).click();await p.waitForTimeout(200);assert.equal(await p.locator('.jg-abre').count(),0,'voltar não carrega de novo');assert.equal(p.req.length,2);
    // trocar no meio do carregamento: some a auréola do jogo que ficou para trás e o novo aceita clique
    await p.locator('.jg-abas button').nth(1).click();await p.locator('.jg-abas button').nth(2).click();assert.equal(await p.locator('.jg-abre').count(),1);await p.waitForSelector('.jg-abre',{state:'detached'});
    assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('.jg-s')].map(x=>x.inert)),[true,true,false,true]);await p.locator('.jg-liga').click();await p.waitForSelector('.jg-tela iframe');
    assert.deepEqual(p.er,[]);await p.context().close()}
});
test('efeitos sonoros: cada jogada tem som, nada toca antes de um toque e o botão desliga (e fica desligado ao voltar)',async()=>{
  const p=await jogo({},0);const espiar=q=>q.evaluate(()=>{window.TS=0;for(const k of ['tom','sopro']){const f=SOM.kit[k];SOM.kit[k]=o=>{TS++;f(o)}}});await espiar(p);
  const soou=async(f,q=p)=>{await q.evaluate(()=>{TS=0});await f();await q.waitForTimeout(150);return q.evaluate(()=>TS)};
  assert.equal(await soou(()=>p.waitForTimeout(300)),0,'calado até alguém tocar');
  assert.ok(await soou(()=>p.locator('[data-v="1"]').click())>0,'salvo');await p.waitForTimeout(500);assert.ok(await soou(()=>p.locator('[data-v="0"]').click())>0,'não salvo');
  assert.ok(await soou(()=>p.locator('.jg-abas button').nth(1).click())>0,'trocar de jogo');await p.waitForSelector('.jg-regua');
  assert.ok(await soou(()=>p.locator('.jg-regua').press('ArrowRight'))>0,'régua');assert.ok(await soou(()=>p.locator('.jg-ouro').click())>0,'resposta');
  await p.locator('.jg-abas button').nth(2).click();await p.waitForSelector('.jg-liga');assert.ok(await soou(()=>p.locator('.jg-liga').click())>0,'ligar a TV');assert.ok(await soou(()=>p.locator('[data-r="c+"]').click())>0,'canal');
  await p.locator('.jg-abas button').nth(3).click();await p.waitForSelector('[data-voto]:not([disabled])');assert.ok(await soou(()=>p.locator('[data-voto]:not([disabled])').first().click())>0,'voto da Copa');
  const b=p.locator('[data-som]');assert.equal(await b.getAttribute('aria-label'),'Desligar os efeitos sonoros');await b.click();assert.equal(await b.getAttribute('aria-label'),'Ligar os efeitos sonoros');
  assert.equal(await soou(async()=>{await p.locator('.jg-abas button').nth(1).click();await p.locator('.jg-abas button').nth(0).click()}),0,'desligado: silêncio');
  await p.reload();await p.locator('#jogos').scrollIntoViewIfNeeded();await p.waitForSelector('[data-som]');assert.equal(await p.locator('[data-som]').getAttribute('aria-label'),'Ligar os efeitos sonoros');
  assert.deepEqual(p.er,[]);await p.context().close()
});
test('Que ano foi isso?: dá para ver o vídeo dentro da foto sem entregar o ano; responder e trocar de jogo param o vídeo',async()=>{
  for(const w of [1280,390]){const p=await jogo({w},1);
    await p.evaluate(()=>{const A=Jogos.Ano;A.a=A.lista().find(a=>a.yt&&+a.y<2009);A.fase='joga';A.pintar()});
    await p.locator('.jg-pol .jg-play').click();await p.waitForSelector('.jg-pol .jg-video iframe');
    assert.ok(await p.locator('.jg-pol .vp.vp-e5').count()===1,'player de hoje, não o da época');assert.equal(await p.locator('.jg-seg').count(),1);
    assert.ok(!(await p.locator('.jg-ano').innerText()).includes(await p.evaluate(()=>'Era '+Jogos.Ano.a.y)));
    await p.locator('.jg-regua').press('ArrowRight');assert.equal(await p.locator('.jg-pol .jg-video').count(),1,'mexer na régua não para o vídeo');
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await p.locator('.jg-ouro').click();assert.equal(await p.locator('.jg-video').count(),0);assert.equal(await p.locator('.jg-carimbo').count(),1);
    await p.locator('.jg-pol .jg-play').click();await p.waitForSelector('.jg-pol .jg-video iframe');assert.equal(await p.locator('.jg-seg').count(),0,'já respondeu: sem faixa');assert.equal(await p.locator('.jg-pol .vp.vp-e5').count(),0,'player da época');
    await p.locator('.jg-abas button').nth(0).click();await p.waitForTimeout(200);assert.equal(await p.locator('.jg-video').count(),0,'trocou de jogo');
    // post de rede social mostra a data: só depois da resposta; foto não tem botão
    await p.locator('.jg-abas button').nth(1).click();const t=await p.evaluate(()=>{const A=Jogos.Ano,b={...A.a,yt:null,fb:null,mp4:null};return [A.podeVer({...b,rede:{tipo:'x',url:'x'}},false),A.podeVer({...b,rede:{tipo:'x',url:'x'}},true),A.podeVer({...b,rede:null},true)]});assert.deepEqual(t,[false,true,false]);
    assert.deepEqual(p.er,[]);await p.context().close()}
});
test('início: "Ver memes de todos os anos" é botão com ícone e segue a década quando a Imersão está ligada',async()=>{
  const lum=([r,g,b])=>[r,g,b].map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4}).reduce((t,v,i)=>t+v*[.2126,.7152,.0722][i],0),rgb=s=>s.match(/\d+/g).slice(0,3).map(Number);
  for(const w of [1280,390]){const p=await abrir('/',{w,logado:false});await p.waitForSelector('#tl .y.on');await p.evaluate(()=>{if(!imersiva())alternarImersiva()});const bt=p.locator(w>760?'#tl .sec-title>.tl-todos':'#tl .vt-bottom'),vistos=new Set();
    assert.equal((await bt.innerText()).trim(),'Ver memes de todos os anos');assert.equal(await p.locator('#tl .tl-todos:visible').count(),1,'só um por tela');
    for(const y of ['19','2005','2014','2022',null]){await p.evaluate(y=>{if(y)go(KEYS.find(k=>String(k).startsWith(y)));else alternarImersiva()},y);await p.waitForTimeout(500);
      const e=await bt.evaluate(b=>{const c=getComputedStyle(b),r=b.getBoundingClientRect(),i=getComputedStyle(b.querySelector('svg'));return {f:c.fontFamily,bg:c.backgroundColor,im:c.backgroundImage,cor:c.color,ic:i.color,h:r.height}});
      vistos.add(e.f+e.bg+e.im+e.cor);assert.ok(e.h>=44);const fundo=e.im==='none'?rgb(e.bg):rgb(e.im);for(const x of [e.cor,e.ic]){const a=lum(rgb(x)),b=lum(fundo);assert.ok((Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5,`${w} ${y}: ${x} em ${fundo}`)}
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
    assert.equal(vistos.size,5,'um visual por década e o normal');assert.deepEqual(p.er,[]);await p.context().close()}
});
test('Zapeando: no computador a TV é mais alta e tem Bombril na antena; no celular não muda, e nada encosta no título',async()=>{
  for(const [w,alt,bom] of [[1280,436,true],[900,300,true],[390,null,false]]){const p=await jogo({w},2);
    const r=await p.evaluate(()=>{const c=s=>{const x=document.querySelector(s).getBoundingClientRect();return {l:x.left,t:x.top,r:x.right,b:x.bottom,h:x.height}};return {tela:c('.jg-tela'),la:c('.jg-la'),ant:c('.jg-ant'),tit:c('.jg-tit'),cx:c('.jg-cx'),caixa:c('.jg-caixa'),lado:document.documentElement.scrollWidth<=innerWidth}});
    if(alt)assert.equal(Math.round(r.tela.h),alt);assert.equal(r.la.h>0,bom,'Bombril '+w);assert.ok(r.lado);
    if(bom){assert.ok(r.la.t>=r.caixa.t&&r.la.b<=r.cx.t+10,'inteiro entre o topo e a TV');assert.ok(r.cx.t>r.tit.b,'TV abaixo do título');assert.ok(r.ant.l>r.tit.r||r.ant.t>r.tit.b,'antena longe do título')}
    assert.deepEqual(p.er,[]);await p.context().close()}
});
test('Zapeando: o chiado toca só enquanto a tela chia e respeita volume, mudo, botão de efeitos, sair da tela e desligar',async()=>{
  const p=await jogo({},2);await p.evaluate(()=>{window.CH={vivos:0,max:0,v:0};SOM.kit.chiado=v=>{CH.vivos++;CH.max=Math.max(CH.max,CH.vivos);CH.v=v;return {vol(x){CH.v=x},fim(){CH.vivos--}}}});
  const n=()=>p.evaluate(()=>CH.vivos),chia=on=>p.evaluate(on=>{const T=Jogos.TV;T.$('.jg-chuva').classList.toggle('on',on);T.chiar()},on);
  assert.equal(await n(),0);await p.evaluate(()=>document.querySelector('.jg-liga').click());assert.equal(await n(),1,'ligou: chia até o vídeo chegar');
  await p.waitForFunction(()=>Jogos.TV.toca);await p.waitForFunction(()=>CH.vivos===0,null,{timeout:3000});
  await chia(true);assert.equal(await n(),1);const v=await p.evaluate(()=>CH.v);await p.locator('[data-r="v-"]').click();assert.ok(await p.evaluate(()=>CH.v)<v,'segue o volume da TV');
  await p.locator('[data-r="mudo"]').click();assert.equal(await n(),0,'mudo');await p.locator('[data-r="mudo"]').click();assert.equal(await n(),1);
  await p.locator('[data-som]').click();assert.equal(await n(),0,'efeitos desligados');await p.locator('[data-som]').click();assert.equal(await n(),1);
  await p.locator('.jg-abas button').nth(0).click();assert.equal(await n(),0,'trocou de jogo');await p.locator('.jg-abas button').nth(2).click();await p.waitForTimeout(300);await chia(true);assert.equal(await n(),1);
  await p.locator('[data-r="liga"]').click();assert.equal(await n(),0,'desligou');assert.equal(await p.evaluate(()=>CH.max),1,'nunca dois juntos');assert.deepEqual(p.er,[]);await p.context().close()
});
test('Zapeando: o próximo canal já fica carregado e entra na hora; troca de categoria descarta a reserva',async()=>{
  const p=await jogo({},2);
  // YouTube com demora de verdade: 900 ms para carregar um vídeo, 40 ms para voltar de uma pausa
  await p.route(/youtube-nocookie/,rt=>rt.fulfill({contentType:'text/html',body:`<script>window.C=[];let t;const P=s=>parent.postMessage(JSON.stringify(s),"*"),S=(n,ms)=>{clearTimeout(t);t=setTimeout(()=>P({event:"onStateChange",info:n}),ms)};let ok=0;addEventListener("message",e=>{const d=JSON.parse(e.data);if(d.event==="listening"){if(ok++)return;P({event:"initialDelivery",info:{playerState:-1}});S(1,900)}else{C.push(d.func);if(d.func==="loadVideoById")S(1,900);if(d.func==="playVideo")S(1,40);if(d.func==="pauseVideo")S(2,5)}})</script>`}));
  const troca=()=>p.evaluate(async()=>{const T=Jogos.TV,a=T.a,t=performance.now();document.querySelector('[data-r="c+"]').click();while(!T.toca)await new Promise(r=>setTimeout(r,5));return {ms:performance.now()-t,mudou:T.a!==a}});
  await p.locator('.jg-liga').click();await p.waitForFunction(()=>Jogos.TV.toca);
  for(let i=0;i<4;i++){await p.waitForFunction(()=>Jogos.TV.r&&Jogos.TV.r.pronto);assert.equal(await p.evaluate(()=>getComputedStyle(document.querySelector('.jg-tela iframe.res')).opacity),'0');const x=await troca();assert.ok(x.mudou);assert.ok(x.ms<350,`troca ${i}: ${Math.round(x.ms)} ms`);assert.equal(await p.locator('.jg-tela iframe').count(),2,'sempre os mesmos dois quadros')}
  const cmd=async s=>(await (await p.locator('.jg-tela iframe'+s).elementHandle()).contentFrame()).evaluate(()=>C.join());
  await p.waitForFunction(()=>Jogos.TV.r.pronto);assert.match(await cmd('.res'),/mute.*pauseVideo$/,'a reserva fica muda e pausada');
  await p.locator('.jg-cs button').first().click();assert.ok(await p.evaluate(()=>temCat(Jogos.TV.a,Jogos.TV.cat)));await p.waitForFunction(()=>Jogos.TV.r.pronto&&temCat(Jogos.TV.r.a,Jogos.TV.cat));
  assert.equal(await p.evaluate(()=>new Set(Jogos.TV.hist).size===Jogos.TV.hist.length),true,'não repete');
  await p.locator('[data-r="liga"]').click();assert.equal(await p.locator('.jg-tela iframe').count(),0);assert.deepEqual(p.er,[]);await p.context().close()
});
