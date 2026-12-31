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
    if(v.pathname==='/api/jogos/copa'){const J=[];let vivos=[...Array(16).keys()];const N=await p.evaluate(()=>MEMES.filter(m=>!m.cuidado&&(m.img||m.yt)).slice(0,16).map(m=>({id:m.id,titulo:m.t})));
      for(let f=1;f<=s.fase;f++){const prox=[];for(let i=0;i<vivos.length;i+=2){const a=N[vivos[i]],b=N[vivos[i+1]],fim=f<s.fase;J.push({fase:f,ordem:i/2+1,a,b,meu:fim&&logado?(i<4?a.id:b.id):null,...(fim?{vencedor:a.id,pct_a:72,acertou:logado?i<4:null}:{})});prox.push(vivos[i])}vivos=prox}
      return j({copa:3,fases:4,fase:s.fase,fase_nome:[,'oitavas','quartas','semifinal','final'][s.fase],fecha_em:new Date(Date.now()+72e5).toISOString(),xp:{fase:10,campeao:25},campeao:null,jogos:J})}
    if(v.pathname==='/api/jogos/copa/voto')return j({ok:true,meu:d.meme_id});
    if(v.pathname==='/api/jogos/ano'){if(!logado)return j({erro:'x'},401);const dia=n=>new Date(Date.now()-108e5-n*864e5).toISOString().slice(0,10);if(q.method()==='POST')s.ano=d.pontos;return j({hoje:dia(0),recorde:Math.max(1210,s.ano||0),partidas:3,recorde_anterior:1210,novo_recorde:(s.ano||0)>1210,dias:[...(s.ano!=null?[{dia:dia(0),pontos:s.ano,partidas:1}]:[]),{dia:dia(1),pontos:1210,partidas:1}]})}
    return j({erro:'x'},404)});
  await p.goto(base+url);return p}
async function jogo(o,i){const p=await abrir('/',o);await p.locator('#jogos').scrollIntoViewIfNeeded();await p.waitForFunction(()=>window.Jogos&&Jogos.ativo);await p.evaluate(()=>document.querySelector('#jogos').scrollIntoView());await p.waitForTimeout(250);await p.evaluate(i=>Jogos.ir(i,true),i);await p.waitForTimeout(350);return p}

test('início: os quatro jogos no lugar dos registros do ano; abas e setas trocam, um ativo por vez, sem passar da tela',async()=>{
  for(const w of [1280,820,390]){const p=await jogo({w},0);assert.equal(await p.locator('#browse').isVisible(),false);
    assert.deepEqual(await p.locator('.jg-abas button').allTextContents(),['Juízo Final','Que ano foi isso?','Copa dos Memes','Zapeando']);
    for(const [i,k] of ['juizo','ano','copa','zap'].entries()){await p.locator('.jg-abas button').nth(i).click();await p.waitForTimeout(250);assert.equal(await p.evaluate(()=>Jogos.ativo),k);assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('.jg-s')].map(x=>x.inert).filter(x=>!x).length),1);
      assert.deepEqual(await p.evaluate(()=>{const c=document.querySelector('.jg-trilho').getBoundingClientRect(),s=document.querySelector('.jg-s:not([inert])');return [...s.querySelectorAll('button,h2,.jg-img')].filter(e=>e.offsetParent&&!e.closest('.jg-carta')&&getComputedStyle(e).visibility!=='hidden').map(e=>[e.className,e.getBoundingClientRect()]).filter(([,r])=>r.left<c.left-1||r.right>c.right+1||r.bottom>c.bottom+1).map(x=>x[0])}),[],`${w} ${k}: nada cortado`)}
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.equal(await p.locator('.jg-seta,.jg-pontos').count(),0,'só o menu de cima troca');await p.waitForTimeout(700);assert.equal(await p.evaluate(()=>Jogos.ativo),'zap','não troca sozinho');
    assert.deepEqual(p.er,[]);await p.context().close()}
});
test('Juízo Final: votar passa para o próximo, vídeo toca dentro da carta e no fim avisa quando sai o veredicto',async()=>{
  const p=await jogo({},0);const t=await p.locator('.jg-juizo').innerText();assert.match(t,/No último Juízo você acertou 7 de 10 veredictos/);assert.match(t,/\+35 XP/);assert.match(t,/Meme 1 de 10/);assert.doesNotMatch(t,/vai pro/i);
  if(await p.locator('.jg-carta .jg-play').count()){await p.locator('.jg-carta .jg-play').click();await p.waitForSelector('.jg-carta .jg-video iframe')}
  await p.locator('[data-v="1"]').click();await p.waitForFunction(()=>/Meme 2 de 10/.test(document.querySelector('.jg-juizo').textContent));assert.equal(p.env[0][1].salvo,true);assert.equal(await p.locator('.jg-video').count(),0,'o vídeo para ao votar');
  for(let i=2;i<=10;i++){await p.locator('[data-v="0"]').click();await p.waitForFunction(n=>n>10?document.querySelector('.jg-fimj'):new RegExp(`Meme ${n} de 10`).test(document.querySelector('.jg-juizo').textContent),i+1)}
  assert.match(await p.locator('.jg-fimj').innerText(),/O veredicto sai em 2 h/);assert.deepEqual(p.er,[]);await p.context().close();
  const v=await jogo({logado:false},0);await v.locator('[data-v="1"]').click();await v.waitForFunction(()=>/Meme 2 de 10/.test(document.querySelector('.jg-juizo').textContent));await v.context().close()
});
test('Que ano foi isso?: relógio por arrastar, tocar, − e + e teclado; 3 vidas; o fim mostra só o recorde e os dias da própria pessoa',async()=>{
  const p=await jogo({},1);const rg=p.locator('.jg-regua'),v=async()=>+await rg.getAttribute('aria-valuenow'),ate=new Date().getFullYear(),de=await p.evaluate(()=>Jogos.Ano.de);assert.ok(de<2000,'os anos antes de 2000 também entram: '+de);assert.equal(+await rg.getAttribute('aria-valuemin'),de);
  await rg.focus();const a=await v();await p.keyboard.press('ArrowRight');assert.equal(await v(),a+1);await p.locator('[data-pm="-1"]').click();assert.equal(await v(),a);assert.equal(await p.locator('.jg-num b').textContent(),String(a));
  const onde=y=>p.evaluate(y=>{const r=document.querySelector('.jg-regua').getBoundingClientRect(),[x,z]=Jogos.Ano.pos(y,40.3);return [r.x+r.width*x/100,r.y+r.height*z/100]},y);
  for(const y of [de,1995,ate]){await p.mouse.click(...await onde(y));assert.equal(await v(),y,'clicar no ano leva o ponteiro')}
  await p.mouse.move(...await onde(ate));await p.mouse.down();await p.mouse.move(...await onde(ate-3),{steps:4});assert.equal(await v(),ate-3);await p.mouse.move(...await onde(ate),{steps:4});await p.mouse.move(...await onde(de+1),{steps:3});assert.equal(await v(),ate,'arrastando não pula do último ano para o primeiro');await p.mouse.up();
  await p.evaluate(()=>{Jogos.Ano.chute=+Jogos.Ano.a.y;Jogos.Ano.responder()});assert.match(await p.locator('.jg-res').innerText(),/Na mosca![\s\S]*\+150 pontos/);await p.locator('.jg-ouro').click();
  for(let i=0;i<3;i++){await p.evaluate(()=>{const A=Jogos.Ano;A.chute=A.a.y>2005?A.de:A.ate;A.responder()});assert.match(await p.locator('.jg-res').innerText(),/Perdeu uma vida/);assert.equal(await p.locator('.jg-pin.certo').count(),1);await p.locator('.jg-ouro').click()}
  await p.waitForSelector('.jg-dias');const t=await p.locator('.jg-ano').innerText();assert.match(t,/Fim da partida/);assert.match(t,/Seu recorde: 1\.210/);assert.match(t,/Ontem/);assert.doesNotMatch(t,/ranking|posição/i);assert.deepEqual(p.env.at(-1),['/api/jogos/ano',{pontos:150,acertos:1}]);assert.deepEqual(p.er,[]);await p.context().close()
});
test('Que ano foi isso?: uma partida por dia; recarregar no meio continua de onde parou e, depois do fim, só amanhã',async()=>{
  for(const logado of [true,false]){const p=await jogo({logado},1);
    await p.evaluate(()=>{const A=Jogos.Ano;A.chute=+A.a.y;A.responder()});await p.locator('.jg-ouro').click();await p.evaluate(()=>{const A=Jogos.Ano;A.chute=A.a.y>2005?A.de:A.ate;A.responder()});const era=await p.evaluate(()=>[Jogos.Ano.a.id,Jogos.Ano.pontos,Jogos.Ano.vidas]);
    const volta=async()=>{await p.reload();await p.locator('#jogos').scrollIntoViewIfNeeded();await p.waitForFunction(()=>window.Jogos&&Jogos.ativo);await p.evaluate(()=>Jogos.ir(1,true));await p.waitForSelector('.jg-ano .jg-dial')};
    await volta();assert.deepEqual(await p.evaluate(()=>[Jogos.Ano.a.id,Jogos.Ano.pontos,Jogos.Ano.vidas]),era,'continua de onde parou');assert.match(await p.locator('.jg-res').innerText(),/Perdeu uma vida/);
    await p.evaluate(()=>Jogos.Ano.acabar());await p.waitForSelector('.jg-dias');assert.match(await p.locator('.jg-amanha').innerText(),/Uma partida por dia\. A próxima abre em \d+ (h|min|dias)/);assert.equal(await p.locator('.jg-ano .jg-ouro').count(),0,'sem jogar de novo');
    await volta();assert.match(await p.locator('.jg-ano').innerText(),/Você já jogou hoje[\s\S]*150/);assert.equal(await p.locator('.jg-regua').count(),0);
    if(!logado){assert.match(await p.locator('.jg-ano').innerText(),/só neste aparelho/);assert.equal(p.env.length,0);
      // no dia seguinte abre de novo, e o de ontem fica no placar
      await p.evaluate(()=>{const k='ns_ano_jogo',d=JSON.parse(localStorage.getItem(k));d.dias[0].dia=new Date(Date.now()-108e5-864e5).toISOString().slice(0,10);localStorage.setItem(k,JSON.stringify(d))});await volta();assert.equal(await p.locator('.jg-regua').count(),1);assert.equal(await p.evaluate(()=>Jogos.Ano.pontos),150,'a partida guardada é a do dia')}
    assert.deepEqual(p.er,[]);await p.context().close()}
});
test('Zapeando: começa desligada, só vídeos, botões e controle funcionam, emenda no próximo e para ao trocar de slide',async()=>{
  const p=await jogo({},3);assert.equal(await p.locator('.jg-tela iframe').count(),0,'nada toca antes de ligar');await p.locator('.jg-liga').click();await p.waitForFunction(()=>Jogos.TV.toca);
  const yt=async()=>(await p.locator('.jg-tela iframe:not(.res)').elementHandle()).contentFrame(),cmd=async()=>(await yt()).evaluate(()=>C),id=()=>p.evaluate(()=>Jogos.TV.a.id);assert.ok(await p.evaluate(()=>!!Jogos.TV.a.yt));let a=await id();
  const kn=(k,lado)=>p.locator(`[data-tv="${k==='vol'?'v':'c'}${lado>0?'+':'-'}"]`).click(); // botões da própria TV
  await kn('canal',1);assert.notEqual(await id(),a);for(let i=0;i<20&&!/loadVideoById|playVideo/.test((await cmd()).join());i++)await p.waitForTimeout(50);assert.match((await cmd()).join(),/loadVideoById|playVideo/);await kn('canal',-1);assert.equal(await id(),a,'voltar volta para o canal anterior');
  await kn('vol',1);assert.equal(await p.evaluate(()=>Jogos.TV.vol),70);await p.locator('[data-r="v-"]').click();await p.waitForFunction(()=>/VOL \|{6}·{4}$/.test(document.querySelector('.jg-osd.vol').textContent));assert.match((await cmd()).join(),/setVolume:\[70\]/);await p.locator('[data-r=mudo]').click();assert.equal(await p.locator('.jg-osd.vol').textContent(),'MUDO');
  await p.locator('.jg-cs button').first().click();assert.ok(await p.evaluate(()=>Jogos.TV.a.yt&&temCat(Jogos.TV.a,Jogos.TV.cat)));await p.waitForFunction(()=>Jogos.TV.toca);a=await id();await (await yt()).evaluate(()=>fim());await p.waitForFunction(x=>Jogos.TV.a.id!==x,a);
  await p.evaluate(()=>Jogos.ir(2,true));await p.waitForTimeout(200);assert.match((await cmd()).at(-1),/pauseVideo/);await p.evaluate(()=>Jogos.ir(3,true));await p.waitForTimeout(200);assert.match((await cmd()).at(-1),/playVideo/);
  await p.locator('.jg-pw').click();assert.equal(await p.locator('.jg-tela iframe').count(),0);assert.deepEqual(p.er,[]);await p.context().close();
  // celular: sem os botões da TV, e o controle menor que a TV
  const m=await jogo({w:390,h:1200},3);assert.equal(await m.locator('.jg-pnl').isVisible(),false);const cx=await m.locator('.jg-cx').boundingBox(),rc=await m.locator('.jg-rc').boundingBox();assert.ok(rc.height<cx.height*.7&&rc.width<cx.width,`controle ${rc.height} TV ${cx.height}`);await m.context().close()
});
test('Zapeando: o botão de voltar canal não fica preso no primeiro vídeo, nem leva vídeo de uma categoria para outra',async()=>{
  for(const w of [390,1280]){const p=await jogo({w},3);await p.locator('.jg-liga').click();await p.waitForFunction(()=>Jogos.TV.toca);const id=()=>p.evaluate(()=>Jogos.TV.a.id),ch=()=>p.evaluate(()=>Jogos.TV.n);
    for(const cat of [null,0,1]){if(cat!=null){await p.locator('.jg-cs button').nth(cat).click();await p.waitForTimeout(60)}
      const n=await p.evaluate(()=>Math.min(6,Jogos.TV.videos(Jogos.TV.cat).length)),V=[await id()];let c=await ch();
      for(let i=1;i<n;i++){await p.locator('[data-r="c-"]').click();await p.waitForTimeout(60);V.push(await id());const d=await ch();assert.equal(d,c===1?99:c-1,'o número do canal diminui');c=d}
      assert.equal(new Set(V).size,V.length,'só para trás, sem repetir: '+V);assert.ok(await p.evaluate(V=>V.every(i=>Jogos.TV.cat==='Todos'||temCat(byId(i),Jogos.TV.cat)),V),'todos da categoria escolhida');
      if(n>2){await p.locator('[data-r="c+"]').click();await p.waitForTimeout(60);assert.equal(await id(),V[V.length-2],'▲ depois de ▼ volta pelo mesmo caminho');await p.locator('[data-r="c-"]').click();await p.waitForTimeout(60);assert.equal(await id(),V[V.length-1])}}
    assert.deepEqual(p.er,[]);await p.context().close()}
});
test('Copa: a chave inteira aparece, só a rodada da semana aceita voto, e comparar abre os dois memes grandes',async()=>{
  const p=await jogo({},2);assert.deepEqual(await p.locator('.cp-fases li').allTextContents(),['Oitavas','Quartas','Semi','Final']);assert.equal(await p.locator('.cp-fases [aria-current=step]').textContent(),'Oitavas');
  assert.equal(await p.locator('.cp-j.vale').count(),8);assert.equal(await p.locator('.cp-j.vazio').count(),7,'quartas, semifinal e final já têm lugar');assert.equal(await p.locator('button.cp-j').count(),8,'fase futura não abre');assert.doesNotMatch(await p.locator('.jg-copa').innerText(),/\d%/,'sem parcial');
  await p.locator('.cp-j.vale').first().click();assert.match(await p.locator('.cp-duelo header').innerText(),/Quem passa para as quartas\?[\s\S]*Confronto 1 de 8 das oitavas/);assert.equal(await p.locator('.cp-m').count(),2);assert.ok(await p.evaluate(()=>document.querySelector('.cp-chave').inert),'a chave fica parada atrás');
  await p.locator('[data-voto=a]').click();await p.waitForSelector('.cp-m.meu');assert.match(await p.locator('.cp-m.meu').innerText(),/Seu voto/);assert.deepEqual([p.env[0][1].fase,p.env[0][1].ordem],[1,1]);await p.waitForFunction(()=>/Confronto 2 de 8/.test(document.querySelector('.cp-duelo').textContent));
  await p.locator('[data-ir="-1"]').click();assert.ok(await p.locator('[data-voto=a]').isDisabled(),'voto dado não muda');await p.keyboard.press('Escape');assert.equal(await p.locator('.cp-duelo').count(),0);assert.equal(await p.locator('.cp-j.votado').count(),1);assert.ok(await p.evaluate(()=>document.activeElement.matches('.cp-j[data-o="1"]')),'o foco volta para o confronto');
  const n=await p.evaluate(()=>{const j=Jogos.Copa.d.jogos.find(j=>byId(j.a.id).yt);if(j)Jogos.Copa.comparar(j.fase,j.ordem);return !!j});if(n){await p.locator('[data-p=a]').click();await p.waitForSelector('.cp-m .jg-video iframe');await p.locator('.cp-x').click();assert.equal(await p.locator('.jg-video').count(),0)}
  for(let o=2;o<=8;o++)await p.evaluate(async o=>{const C=Jogos.Copa;C.comparar(1,o);await C.votar(C.jogo(1,o),'b')},o);await p.waitForFunction(()=>!document.querySelector('.cp-duelo'));assert.match(await p.locator('.cp-pe').innerText(),/Você já votou nesta rodada/);
  assert.deepEqual(p.er,[]);await p.context().close();
  // na semana seguinte: a fase que passou mostra o resultado e não aceita voto
  const s=await jogo({fase:2},2);assert.match(await s.locator('.jg-copa').innerText(),/Você acertou \+20 XP/);assert.equal(await s.locator('.cp-j.vale').count(),4);assert.equal(await s.locator('.foi .passou').count(),8);assert.match(await s.locator('.foi').first().innerText(),/72%/);
  await s.locator('.foi .cp-j').first().click();assert.match(await s.locator('.cp-duelo').innerText(),/Rodada encerrada[\s\S]*72% passou/);assert.equal(await s.locator('[data-voto]').count(),0);await s.context().close();
  const f=await jogo({fase:4,logado:false},2);assert.equal(await f.locator('.cp-j.vale').count(),1);await f.locator('.cp-j.vale').click();assert.match(await f.locator('.cp-duelo').innerText(),/Quem leva a taça\?/);await f.locator('[data-voto=a]').click();assert.equal(await f.locator('#login-dialog').evaluate(d=>d.open),true);assert.equal(f.env.length,0);await f.context().close()
});
test('Copa no celular: lado A, lado B e final; abre no lado em que falta votar e nada passa da tela, em todas as fases',async()=>{
  for(const w of [820,390,340])for(let fase=1;fase<=4;fase++){const p=await jogo({w,fase},2);assert.equal(await p.locator('.cp-chave').getAttribute('data-lado'),fase===4?'c':'a');
    for(const l of ['a','b','c']){await p.locator(`[data-l=${l}]`).click();assert.deepEqual(await p.evaluate(()=>{const c=document.querySelector('.jg-copa').getBoundingClientRect(),v=[...document.querySelectorAll('.cp-t')].filter(e=>e.offsetParent);return [v.length>0,v.filter(e=>{const r=e.getBoundingClientRect();return r.left<c.left||r.right>c.right+1||r.width<30}).length,document.documentElement.scrollWidth<=innerWidth]}),[true,0,true],`${w} fase ${fase} lado ${l}`)}
    await p.context().close()}
});
test('tablet e notebook pequeno: menu em uma linha, botões do Juízo largos e a chave da Copa sem nada espremido, em todas as fases',async()=>{
  for(const w of [768,820,1000,1090,1180,1280]){const p=await jogo({w},0);
    const r=await p.evaluate(()=>({menu:[...document.querySelectorAll('.jg-abas button span')].map(e=>e.getClientRects().length),fora:[...document.querySelectorAll('.jg-abas button')].filter(b=>b.scrollWidth>b.clientWidth+1).length,bts:[...document.querySelectorAll('.jg-bt')].map(b=>{const g=document.createRange();g.selectNodeContents(b);const c=b.getBoundingClientRect(),t=document.querySelector('.jg-carta').getBoundingClientRect();return c.height<100&&g.getClientRects().length===1&&(c.right<=t.left+6||c.left>=t.right-6)})}));
    assert.deepEqual(r,{menu:[1,1,1,1],fora:0,bts:[true,true]},w+'px');await p.context().close()}
  for(const w of [1090,1180,1280])for(let fase=1;fase<=4;fase++){const p=await jogo({w,fase},2);
    assert.deepEqual(await p.evaluate(()=>{const c=document.querySelector('.jg-copa').getBoundingClientRect(),V=[...document.querySelectorAll('.cp-t')].filter(e=>e.offsetParent).map(e=>e.getBoundingClientRect()),L=[...document.querySelectorAll('.cp-lado')].map(e=>e.getBoundingClientRect()),m=document.querySelector('.cp-meio .cp-j').getBoundingClientRect();return [V.length,V.filter(r=>r.width<64||r.left<c.left+10||r.right>c.right-10).length,m.left>=L[0].right&&m.right<=L[1].left]}),[30,0,true],`${w}px, fase ${fase}`);await p.context().close()}
  const p=await jogo({},2);await p.evaluate(()=>{const j=Jogos.Copa.jogo(1,1);byId(j.a.id).t='Um';byId(j.b.id).t='Um título bem comprido que com certeza ocupa duas linhas inteiras no cartão da comparação';Jogos.Copa.comparar(1,1)});
  const h=await p.evaluate(()=>[...document.querySelectorAll('.cp-m>.jg-img')].map(e=>Math.round(e.getBoundingClientRect().height)));assert.equal(h[0],h[1],'as duas fotos têm a mesma altura');await p.context().close()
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
    await Promise.all([p.waitForURL(/\?ver=todos$/),bt.click()]);await p.waitForSelector('#grid .card');await p.keyboard.press('Control+f'); assert.ok(await p.evaluate(()=>document.querySelectorAll('#grid .card').length===ALL.length&&ALL.length>50)) /* entra aos poucos; Ctrl+F traz o resto */;assert.deepEqual(p.er,[]);await p.context().close()}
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
    assert.ok(await p.evaluate(()=>{const a=document.querySelector('.jg-abre'),l=a.querySelector('.nuv').getBoundingClientRect(),t=a.querySelector('p').getBoundingClientRect();return t.top>=l.bottom-1}),'texto abaixo da nuvem do logo');
    await p.waitForSelector('.jg-abre',{state:'detached'});assert.deepEqual(p.req,['/api/jogos/juizo']);assert.equal(await p.locator('.jg-s .jg-carga').count(),3);
    await p.locator('.jg-abas button').nth(2).click();await p.waitForSelector('.jg-abre');await p.waitForSelector('.jg-abre',{state:'detached'});assert.deepEqual(p.req,['/api/jogos/juizo','/api/jogos/copa']);assert.equal(await p.locator('.jg-s .jg-carga').count(),2);
    await p.locator('.jg-abas button').nth(0).click();await p.waitForTimeout(200);assert.equal(await p.locator('.jg-abre').count(),0,'voltar não carrega de novo');assert.equal(p.req.length,2);
    // trocar no meio do carregamento: some a auréola do jogo que ficou para trás e o novo aceita clique
    await p.locator('.jg-abas button').nth(1).click();await p.locator('.jg-abas button').nth(3).click();assert.equal(await p.locator('.jg-abre').count(),1);await p.waitForSelector('.jg-abre',{state:'detached'});
    assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('.jg-s')].map(x=>x.inert)),[true,true,true,false]);await p.locator('.jg-liga').click();await p.waitForSelector('.jg-tela iframe');
    assert.deepEqual(p.er,[]);await p.context().close()}
});
test('efeitos sonoros: cada jogada tem som, nada toca antes de um toque e o botão desliga (e fica desligado ao voltar)',async()=>{
  const p=await jogo({},0);const espiar=q=>q.evaluate(()=>{window.TS=0;for(const k of ['tom','sopro']){const f=SOM.kit[k];SOM.kit[k]=o=>{TS++;f(o)}}});await espiar(p);
  const soou=async(f,q=p)=>{await q.evaluate(()=>{TS=0});await f();await q.waitForTimeout(150);return q.evaluate(()=>TS)};
  assert.equal(await soou(()=>p.waitForTimeout(300)),0,'calado até alguém tocar');
  assert.ok(await soou(()=>p.locator('[data-v="1"]').click())>0,'salvo');await p.waitForTimeout(500);assert.ok(await soou(()=>p.locator('[data-v="0"]').click())>30,'não salvo: fogo e estalos');
  assert.ok(await soou(()=>p.locator('.jg-abas button').nth(1).click())>0,'trocar de jogo');await p.waitForSelector('.jg-regua');
  assert.ok(await soou(()=>p.locator('.jg-regua').press('ArrowRight'))>0,'régua');assert.ok(await soou(()=>p.locator('.jg-ouro').click())>0,'resposta');
  await p.locator('.jg-abas button').nth(3).click();await p.waitForSelector('.jg-liga');assert.ok(await soou(()=>p.locator('.jg-liga').click())>0,'ligar a TV');assert.ok(await soou(()=>p.locator('[data-r="c+"]').click())>0,'canal');
  await p.locator('.jg-abas button').nth(2).click();await p.waitForSelector('.cp-j.vale');await p.locator('.cp-j.vale').first().click();await p.waitForTimeout(200);assert.ok(await soou(()=>p.locator('[data-voto]:not([disabled])').first().click())>0,'voto da Copa');
  const b=p.locator('[data-som]');assert.equal(await b.getAttribute('aria-label'),'Desligar os efeitos sonoros');await b.click();assert.equal(await b.getAttribute('aria-label'),'Ligar os efeitos sonoros');
  assert.equal(await soou(async()=>{await p.locator('.jg-abas button').nth(1).click();await p.locator('.jg-abas button').nth(0).click()}),0,'desligado: silêncio');
  await p.reload();await p.locator('#jogos').scrollIntoViewIfNeeded();await p.waitForSelector('[data-som]');assert.equal(await p.locator('[data-som]').getAttribute('aria-label'),'Ligar os efeitos sonoros');
  assert.deepEqual(p.er,[]);await p.context().close()
});
test('Que ano foi isso?: dá para ver o vídeo dentro da foto sem entregar o ano; responder e trocar de jogo param o vídeo',async()=>{
  for(const w of [1280,390]){const p=await jogo({w},1);
    await p.evaluate(()=>{const A=Jogos.Ano;A.a=A.lista().find(a=>a.yt&&+a.y<2009);A.fase='joga';A.pintar()});
    await p.locator('.jg-pol .jg-ass').click();await p.waitForSelector('.jg-pol .jg-video iframe');
    assert.ok(await p.locator('.jg-pol .vp.vp-e5').count()===1,'player de hoje, não o da época');assert.equal(await p.locator('.jg-seg').count(),1);
    assert.ok(!(await p.locator('.jg-ano').innerText()).includes(await p.evaluate(()=>'Era '+Jogos.Ano.a.y)));
    await p.locator('.jg-regua').press('ArrowRight');assert.equal(await p.locator('.jg-pol .jg-video').count(),1,'mexer no relógio não para o vídeo');
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await p.locator('.jg-ouro').click();assert.equal(await p.locator('.jg-video').count(),0);assert.equal(await p.locator('.jg-carimbo').count(),1);
    await p.locator('.jg-pol .jg-ass').click();await p.waitForSelector('.jg-pol .jg-video iframe');assert.equal(await p.locator('.jg-seg').count(),0,'já respondeu: sem faixa');assert.equal(await p.locator('.jg-pol .vp.vp-e5').count(),0,'player da época');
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
test('Zapeando: TV prateada de tela abaulada; Bombril só no computador; o vídeo preenche a tela cortando pouco e nada encosta no título',async()=>{
  for(const [w,bom] of [[1280,true],[1090,true],[900,true],[768,true],[390,false],[320,false]]){const p=await jogo({w},3);await p.locator('.jg-liga').click();await p.waitForFunction(()=>Jogos.TV.toca);
    const r=await p.evaluate(()=>{const c=s=>{const x=document.querySelector(s).getBoundingClientRect();return {l:x.left,t:x.top,r:x.right,b:x.bottom,w:x.width,h:x.height}};const t=getComputedStyle(document.querySelector('.jg-tela')).clipPath,P=[...t.matchAll(/([\d.-]+)% ([\d.-]+)%/g)].map(m=>[+m[1],+m[2]]);
      return {tela:c('.jg-tela'),fr:c('.jg-tela iframe'),la:c('.jg-la'),ant:c('.jg-ant'),tit:c('.jg-tit'),cx:c('.jg-cx'),pnl:c('.jg-pnl'),frente:c('.jg-frente'),caixa:c('.jg-caixa'),rc:c('.jg-rc'),lado:document.documentElement.scrollWidth<=innerWidth,topo:P.filter(p=>Math.abs(p[0]-50)<8).map(p=>p[1]).sort((a,b)=>a-b)[0],canto:P.filter(p=>p[0]<12).map(p=>p[1]).sort((a,b)=>a-b)[0],n:P.length}});
    assert.ok(r.n>50&&r.canto-r.topo>1.5,`${w}: o meio da borda de cima fica acima dos cantos (${r.topo} e ${r.canto})`);
    assert.ok(r.fr.w>=r.tela.w-1&&r.fr.h>=r.tela.h-1,`${w}: sem faixa preta`);assert.ok(Math.abs(r.fr.w/r.fr.h-16/9)<.02,`${w}: sem esticar`);assert.ok((r.fr.w-r.tela.w)/r.fr.w<.2,`${w}: corta pouco`);
    assert.equal(r.la.h>0,bom,'Bombril '+w);assert.equal(r.pnl.h>0,bom,'botões da TV '+w);assert.ok(r.lado);assert.ok(r.cx.t>r.tit.b-(bom?0:1),'TV abaixo do título');
    if(bom){assert.ok(r.la.t>=r.caixa.t&&r.la.b<=r.cx.t+10,'Bombril inteiro entre o topo e a TV');assert.ok(r.ant.l>r.tit.r||r.ant.t>r.tit.b,w+': antena longe do título');assert.ok(r.pnl.l>=r.frente.l&&r.pnl.r<=r.frente.r,w+': botões cabem na frente da TV');assert.ok(r.cx.r<r.rc.l,'controle ao lado')}else assert.ok(r.ant.t>=r.tit.b-2,w+': antena abaixo do título');
    assert.doesNotMatch(await p.locator('.jg-tv').innerText(),/zapcolor/i);assert.deepEqual(p.er,[]);await p.context().close()}
});
test('Zapeando: o chiado toca só enquanto a tela chia e respeita volume, mudo, botão de efeitos, sair da tela e desligar',async()=>{
  const p=await jogo({},3);await p.evaluate(()=>{window.CH={vivos:0,max:0,v:0};SOM.kit.chiado=v=>{CH.vivos++;CH.max=Math.max(CH.max,CH.vivos);CH.v=v;return {vol(x){CH.v=x},fim(){CH.vivos--}}}});
  const n=()=>p.evaluate(()=>CH.vivos),chia=on=>p.evaluate(on=>{const T=Jogos.TV;T.$('.jg-chuva').classList.toggle('on',on);T.chiar()},on);
  assert.equal(await n(),0);await p.evaluate(()=>document.querySelector('.jg-liga').click());assert.equal(await n(),1,'ligou: chia até o vídeo chegar');
  await p.waitForFunction(()=>Jogos.TV.toca);await p.waitForFunction(()=>CH.vivos===0,null,{timeout:3000});
  await chia(true);assert.equal(await n(),1);const v=await p.evaluate(()=>CH.v);await p.locator('[data-r="v-"]').click();assert.ok(await p.evaluate(()=>CH.v)<v,'segue o volume da TV');
  await p.locator('[data-r="mudo"]').click();assert.equal(await n(),0,'mudo');await p.locator('[data-r="mudo"]').click();assert.equal(await n(),1);
  await p.locator('[data-som]').click();assert.equal(await n(),0,'efeitos desligados');await p.locator('[data-som]').click();assert.equal(await n(),1);
  await p.locator('.jg-abas button').nth(0).click();assert.equal(await n(),0,'trocou de jogo');await p.locator('.jg-abas button').nth(3).click();await p.waitForTimeout(300);await chia(true);assert.equal(await n(),1);
  await p.locator('[data-r="liga"]').click();assert.equal(await n(),0,'desligou');assert.equal(await p.evaluate(()=>CH.max),1,'nunca dois juntos');assert.deepEqual(p.er,[]);await p.context().close()
});
test('Zapeando: o próximo canal já fica carregado e entra na hora; troca de categoria descarta a reserva',async()=>{
  const p=await jogo({},3);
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
test('Juízo Final: depois de julgar tudo somem os botões; caverna em vetor e fogo em alta',async()=>{
  const p=await jogo({},0);const n=()=>p.evaluate(()=>[...document.querySelectorAll('.jg-bt')].filter(e=>e.getClientRects().length).length);assert.equal(await n(),2);assert.equal(await p.locator('.jg-halo,.jg-fogo').count(),0);
  await p.evaluate(()=>{const J=Jogos.Juizo;J.d.memes.forEach(x=>x.voto=true);J.pintar()});assert.equal(await n(),0);assert.match(await p.locator('.jg-fimj').innerText(),/já julgou/);
  const im=await p.evaluate(()=>[getComputedStyle(document.querySelector('.jg-caverna')).backgroundImage,getComputedStyle(document.querySelector('.jg-chamas')).backgroundImage]);assert.match(im[0],/caverna\.svg/);assert.match(im[1],/fogo-hd-parado\.webp/,'movimento reduzido: fogo parado');
  // céu em camadas: todas desenhadas e, com menos movimento, paradas
  const ceu=await p.evaluate(()=>[...document.querySelectorAll('.jg-pl i')].map(e=>[getComputedStyle(e).backgroundImage.replace(/.*tema\/|\.webp.*/g,''),getComputedStyle(e).animationName]));
  assert.deepEqual(ceu.map(x=>x[0]),['juizo-longe','juizo-n3','juizo-n1','juizo-n2','juizo-meio','juizo-frente']);assert.ok(ceu.every(x=>x[1]==='none'));
  for(const f of ['caverna.svg','juizo-longe.webp','juizo-n1.webp','juizo-n2.webp','juizo-n3.webp','juizo-meio.webp','juizo-frente.webp','fogo-hd.webp','fogo-hd-cel.webp','fogo-hd-parado.webp'])assert.ok(fs.existsSync(path.join(root,'tema',f)),f);
  assert.deepEqual(p.er,[]);await p.context().close()
});
test('menu dos jogos usa a mesma letra do menu do site',async()=>{
  const p=await jogo({},0);const [a,b]=await p.evaluate(()=>['.sub a','.jg-abas button'].map(s=>{const c=getComputedStyle(document.querySelector(s));return [c.fontFamily,c.fontWeight]}));assert.deepEqual(b,a);assert.match(b[0],/^Inter/);
  // um ícone por jogo, na cor do texto da aba (a escolhida e as outras)
  assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('.jg-abas button')].map(b=>{const i=b.querySelectorAll('svg.jg-ic');return i.length===1&&i[0].getAttribute('aria-hidden')==='true'&&i[0].getBoundingClientRect().width===22&&getComputedStyle(i[0]).stroke===getComputedStyle(b).color})),[true,true,true,true]);await p.context().close()
});

test('menu dos jogos no celular: baixo (44px), os quatro à vista sem arrastar, e só o jogo aberto mostra o nome',async()=>{
  const nomes=['Juízo Final','Que ano foi isso?','Copa dos Memes','Zapeando'];
  for(const w of [390,360,320]){const p=await jogo({w},0);
    for(let i=0;i<4;i++){await p.locator('.jg-abas button').nth(i).click();await p.waitForTimeout(400);
      const r=await p.evaluate(()=>{const m=document.querySelector('.jg-abas'),a=m.getBoundingClientRect(),B=[...m.querySelectorAll('button')];return {h:a.height,som:document.querySelector('.jg-sm').getBoundingClientRect().height,rola:m.scrollWidth>m.clientWidth,
        dentro:B.every(b=>{const c=b.getBoundingClientRect();return c.left>=a.left&&c.right<=a.right&&c.width>=30}),cabe:B.every(b=>[...b.children].filter(e=>e.getBoundingClientRect().width>1).every(e=>{const c=b.getBoundingClientRect(),x=e.getBoundingClientRect();return x.left>=c.left-.5&&x.right<=c.right+.5})),
        toque:B.every(b=>{const c=b.getBoundingClientRect(),x=c.left+c.width/2;return [a.top+1,a.bottom-1].every(y=>document.elementFromPoint(x,y).closest('button')===b)}),nome:B.filter(b=>b.querySelector('span').getBoundingClientRect().width>1).map(b=>b.textContent)}});
      assert.deepEqual(r,{h:44,som:44,rola:false,dentro:true,cabe:true,toque:true,nome:[nomes[i]]},`${w}px, jogo ${i}`)}
    for(const n of nomes)assert.equal(await p.getByRole('tab',{name:n}).count(),1,'o leitor de tela lê o nome dos quatro');
    await p.context().close()}
});

// claro e escuro: todas as telas de todos os jogos, medindo cada texto contra o que está de fato atrás dele
const TELAS=[
  ['juizo',0,async()=>{}],['juizo-fim',0,p=>p.evaluate(()=>{const J=Jogos.Juizo;J.d.memes.forEach(x=>x.voto=true);J.pintar()})],['juizo-convidado',0,async()=>{},{logado:false}],
  ['ano',1,async()=>{}],['ano-acertou',1,p=>p.evaluate(()=>{Jogos.Ano.chute=+Jogos.Ano.a.y;Jogos.Ano.responder()})],['ano-errou',1,p=>p.evaluate(()=>{const A=Jogos.Ano;A.chute=A.a.y>2010?A.de:A.ate;A.responder()})],
  ['ano-resultado',1,async p=>{await p.evaluate(()=>{const A=Jogos.Ano;A.pontos=1500;A.acertos=9;A.acabar()});await p.waitForSelector('.jg-dias')}],
  ['tv',3,async()=>{}],['tv-ligada',3,async p=>{await p.locator('.jg-liga').click();await p.waitForTimeout(500)}],
  ['copa',2,async()=>{}],['copa-votou',2,p=>p.evaluate(()=>{const C=Jogos.Copa,j=C.d.jogos[0];j.meu=j.a.id;C.pintar()})],['copa-comparar',2,p=>p.evaluate(()=>{const C=Jogos.Copa,j=C.d.jogos[0];j.meu=j.a.id;C.comparar(1,1)})],['copa-quartas',2,async()=>{},{fase:2}],['copa-encerrada',2,p=>p.evaluate(()=>Jogos.Copa.comparar(1,1)),{fase:2}],['copa-semi',2,async()=>{},{fase:3}],['copa-final',2,async()=>{},{fase:4}]];
for(const tema of ['light','dark'])for(const w of [1280,390])test(`claro e escuro: ${tema} ${w}px, todo texto dos jogos fica legível em todas as telas`,async()=>{
  const ruins=[];
  for(const [nome,i,arma,o={}] of TELAS){const p=await jogo({w,...o},i);await p.evaluate(t=>{document.documentElement.dataset.theme=t},tema);await arma(p);
    await p.evaluate(()=>document.querySelectorAll('body>*').forEach(e=>{if(getComputedStyle(e).position==='fixed')e.style.display='none'}));
    await p.addStyleTag({content:'.hd,#nsTopo,.toast,.cq-avisos{display:none!important}*{transition:none!important}'});await p.waitForTimeout(250);
    assert.match(await p.evaluate(()=>{const s=document.querySelector('.jg-s:not([inert])');return s.matches('.jg-juizo')?'gradient':getComputedStyle(s).backgroundImage}),/gradient/,nome+': o cenário precisa estar desenhado');
    const cx=p.locator('.jg-caixa').first();if(process.env.FOTOS)await cx.screenshot({path:`${process.env.FOTOS}/${nome}-${tema}-${w}.png`});
    const L=await p.evaluate(()=>{const c=document.querySelector('.jg-caixa').getBoundingClientRect(),s=document.querySelector('.jg-s:not([inert])'),W=document.createTreeWalker(s,NodeFilter.SHOW_TEXT),L=[];
      while(W.nextNode()){const n=W.currentNode,e=n.parentElement;if(!n.data.trim()||e.closest('.jg-img,.jg-video,.jg-tela,.jg-regua,[hidden],[inert]')||!e.getClientRects().length)continue;const g=document.createRange(),k=getComputedStyle(e),px=parseFloat(k.fontSize);g.selectNodeContents(n);let op=1;for(let x=e;x&&x!==s;x=x.parentElement)op*=+getComputedStyle(x).opacity;
        const eb=e.getBoundingClientRect();for(const r of g.getClientRects())if(r.width>3&&r.height>3&&r.y+r.height/2<eb.bottom)L.push({t:n.data.trim().slice(0,24),x:r.x-c.x,y:r.y-c.y+r.height*.15,w:r.width,h:r.height*.7,cor:k.color,min:px>=24||(px>=18.6&&+k.fontWeight>=700)?3:4.5})}return L});
    await p.addStyleTag({content:'.jg-s *{color:#0000!important;-webkit-text-fill-color:#0000!important;text-shadow:none!important}'});await p.waitForTimeout(120);const img=(await cx.screenshot()).toString('base64');
    ruins.push(...await p.evaluate(async([img,L,nome])=>{const i=new Image();i.src='data:image/png;base64,'+img;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);
      const lum=v=>{v=v.map(n=>{n/=255;return n<=.03928?n/12.92:((n+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]},R=[];
      for(const r of L){if(r.x<0||r.y<0||r.x+r.w>i.width||r.y+r.h>i.height)continue;const d=x.getImageData(r.x,r.y,r.w,Math.max(1,r.h)).data,k=lum(r.cor.match(/[\d.]+/g).slice(0,3).map(Number)),q=[];for(let j=0;j<d.length;j+=4){const v=lum([d[j],d[j+1],d[j+2]]);q.push((Math.max(v,k)+.05)/(Math.min(v,k)+.05))}q.sort((a,b)=>a-b);const m=q[Math.floor(q.length*.05)];if(m<r.min)R.push(`${nome}: "${r.t}" ${m.toFixed(2)} (mínimo ${r.min})`)}return R},[img,L,nome]));
    assert.ok(L.length>=3,nome);assert.deepEqual(p.er,[]);await p.context().close()}
  assert.deepEqual([...new Set(ruins)],[]);
});

test('Juízo Final à noite: nuvens da noite, e no celular a lua fica acima do título (não some atrás dele)',async()=>{
  for(const w of [1280,390]){const p=await jogo({w},0);const nv=()=>p.evaluate(()=>[...document.querySelectorAll('.jg-pl i')].map(e=>/-noite\.webp/.test(getComputedStyle(e).backgroundImage)));
    assert.ok((await nv()).every(x=>!x));await p.evaluate(()=>{document.documentElement.dataset.theme='dark'});assert.ok((await nv()).every(Boolean));
    if(w===390){const r=await p.evaluate(()=>{const c=document.querySelector('.jg-azul-ceu'),s=getComputedStyle(c);return {lua:parseFloat(s.getPropertyValue('--sy'))+40*parseFloat(s.getPropertyValue('--e')),titulo:document.querySelector('.jg-cab').getBoundingClientRect().top-c.getBoundingClientRect().top}});assert.ok(r.lua<=r.titulo,JSON.stringify(r))}
    await p.context().close()}
});

test('código secreto no controle do Zapeando: dá a conquista no celular, com a TV ligada ou não, e o teclado continua valendo',async()=>{
  const COD=['c+','c+','c-','c-','v-','v+','v-','v+','mudo','mudo'],espia=p=>p.evaluate(()=>{window.EV=[];Api.conquistaEvento=async(t,r)=>{EV.push(t+':'+r);return {nova:false}}});
  const aperta=async(p,L)=>{for(const k of L)await p.locator(`[data-r="${k}"]`).click()},ev=p=>p.evaluate(()=>EV.filter(x=>x.startsWith('konami')).length);
  for(const ligada of [false,true]){const p=await jogo({w:390},3);await espia(p);if(ligada){await p.locator('.jg-liga').click();await p.waitForTimeout(200)}
    await aperta(p,COD.slice(0,9));await aperta(p,['c+']);assert.equal(await ev(p),0,'código incompleto não vale');
    await aperta(p,['c+',...COD]);assert.equal(await ev(p),1,'vale mesmo com um toque a mais no começo');
    const o=p.locator('.jg-osd.cod');assert.match(await o.innerText(),/^PLAYSTATION!$/);const [a,b]=[await o.boundingBox(),await p.locator('.jg-tela').boundingBox()];assert.ok(a.x>=b.x&&a.x+a.width<=b.x+b.width,'cabe na tela da TV');
    assert.equal(await p.evaluate(()=>Jogos.TV.ligada),ligada);assert.equal(await p.evaluate(()=>Jogos.TV.mudo),false);await aperta(p,COD);assert.equal(await ev(p),1,'só uma vez por sessão');assert.deepEqual(p.er,[]);await p.context().close()}
  const c=await jogo({w:390,logado:false},3);await espia(c);await aperta(c,COD);assert.match(await c.locator('.jg-osd.cod').innerText(),/Entre na sua conta/);assert.equal(await ev(c),0);await c.context().close();
  const t=await jogo({},0);await espia(t);await t.evaluate(()=>document.activeElement.blur());for(const k of ['ArrowUp','ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'])await t.keyboard.press(k);assert.equal(await ev(t),1);await t.context().close()
});

test('Juízo Final: só o cenário fica desfocado (o meme e os botões não), sem clarear as bordas',async()=>{
  for(const [w,px] of [[1280,3],[390,2.5]]){const p=await jogo({w},0);const r=await p.evaluate(()=>{const c=document.querySelector('.jg-cena'),a=c.getBoundingClientRect(),b=document.querySelector('.jg-juizo').getBoundingClientRect(),F=e=>getComputedStyle(e).filter;
      let pai=0;for(let e=document.querySelector('.jg-carta');e;e=e.parentElement)if(F(e)!=='none')pai++;return {foco:F(c),sobra:Math.min(b.left-a.left,b.top-a.top,a.right-b.right,a.bottom-b.bottom),pai}});
    assert.equal(r.foco,`blur(${px}px)`);assert.ok(r.sobra>=px*3,'passa da borda');assert.equal(r.pai,0);await p.context().close()}
});

test('Juízo Final: salvo sobe com asas e queimado pega fogo por cima do jogo, sem travar o próximo voto; com menos movimento não há animação',async()=>{
  const p=await jogo({},0);await p.emulateMedia({reducedMotion:'no-preference'});
  for(const [v,n] of [['1',2],['0',3]]){await p.locator(`[data-v="${v}"]`).click();await p.waitForSelector('.jg-voo canvas',{state:'attached'});assert.equal(await p.locator('.jg-voo:last-child .jg-asa').count(),v==='1'?2:0);
    if(v==='0'){await p.waitForTimeout(500);assert.ok(await p.evaluate(()=>{const c=document.querySelector('.jg-voo:last-child canvas'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let i=3;i<d.length;i+=40)if(d[i])return true}),'o fogo está desenhado')}
    await p.waitForFunction(n=>new RegExp(`Meme ${n} de 10`).test(document.querySelector('.jg-juizo').textContent),n);assert.equal(await p.locator('.jg-juizo>.jg-jz [data-v="1"]').isEnabled(),true)}
  assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('.jg-tr i')].slice(0,4).map(x=>x.className)),['s','n','a','']);
  await p.waitForFunction(()=>!document.querySelector('.jg-voo,.jg-luz'),null,{timeout:6000});
  await p.emulateMedia({reducedMotion:'reduce'});await p.locator('[data-v="1"]').click();await p.waitForFunction(()=>/Meme 4 de 10/.test(document.querySelector('.jg-juizo').textContent));assert.equal(await p.locator('.jg-voo').count(),0);assert.deepEqual(p.er,[]);await p.context().close()
});
test('conquistas do Zapeando e da busca: ligar a TV, passar por todas as categorias, 30 minutos no ar e procurar o que não existe',async()=>{
  const p=await jogo({},3);await p.evaluate(()=>{window.EV=[];Conquistas.evento=t=>EV.push(t)});const tem=t=>p.evaluate(t=>EV.includes(t),t);
  await p.locator('.jg-liga').click();await p.waitForFunction(()=>Jogos.TV.toca);assert.ok(await tem('tv'));assert.ok(!await tem('tvtodas'));
  const b=p.locator('.jg-cs button'),n=await b.count();for(let i=0;i<n;i++){if(i===n-2)assert.ok(!await tem('tvtodas'),'ainda falta categoria');await b.nth(i).click();await p.waitForTimeout(40)}
  assert.ok(await tem('tvtodas'));await p.waitForFunction(()=>Jogos.TV.toca);
  await p.evaluate(()=>{Jogos.TV.seg=1794});assert.ok(!await tem('tv30'));await p.evaluate(()=>{Jogos.TV.seg=1796});await p.waitForFunction(()=>EV.includes('tv30'),null,{timeout:12000});
  await p.locator('.jg-pw').click();assert.equal(await p.evaluate(()=>Jogos.TV.rel),0,'desligou: para de contar');
  await p.evaluate(()=>{const q=document.getElementById('q');q.value='zzqqxx';q.dispatchEvent(new Event('input',{bubbles:true}))});await p.waitForFunction(()=>EV.includes('buscavazia'),null,{timeout:5000});
  assert.deepEqual(p.er,[]);await p.context().close();
});
test('sorteio sem repetir: no Que ano foi isso? e no Zapeando nenhum meme volta, nem em outra visita, e os novos entram uma vez em cada três',async()=>{
  const p=await abrir('/',{logado:false});await rolar(p,300);await p.waitForFunction(()=>window.Jogos);await p.waitForTimeout(500);
  const r=await p.evaluate(()=>{const A=Jogos.Ano,T=Jogos.TV,L=A.lista(),V=T.videos('Todos');localStorage.removeItem('ns_ano_ja');localStorage.removeItem('ns_tv_ja');A.pintar=()=>{};A.dia='x';A.a=null;
    const agora=new Date().toISOString();[...L].forEach(a=>{delete a.addedTs});const novos=L.slice(0,12).map(a=>(a.addedTs=agora,a.id));
    const ids=[];while(ids.length<L.length){if(ids.length%7===0)A.novo();else A.proximo();ids.push(A.a.id)}A.proximo();const recomeca=JSON.parse(localStorage.ns_ano_ja).length;
    // chance de um meme novo sair na primeira rodada: perto de um terço
    let n=0;for(let i=0;i<600;i++){localStorage.removeItem('ns_ano_ja');A.vistos=new Set();A.proximo();if(novos.includes(A.a.id))n++}
    T.vistos=new Set();T.a=null;const tv=[];for(let i=0;i<Math.min(60,V.length);i++){const a=T.sortear(V);T.vistos.add(a.id);tv.push(a.id)}
    return {t:L.length,u:new Set(ids).size,recomeca,taxa:n/600,tv:tv.length,utv:new Set(tv).size}});
  assert.equal(r.u,r.t,'passa por todos antes de repetir');assert.equal(r.recomeca,1,'só recomeça quando acabam');assert.ok(r.taxa>.25&&r.taxa<.6,'taxa '+r.taxa);assert.equal(r.utv,r.tv);assert.deepEqual(p.er,[]);await p.context().close()});
test('versões de outro meme não aparecem no Que ano foi isso? nem no Zapeando: só o original',async()=>{
  const p=await abrir('/',{logado:false});await rolar(p,300);await p.waitForFunction(()=>window.Jogos);await p.waitForTimeout(500);
  const r=await p.evaluate(()=>{const A=Jogos.Ano,T=Jogos.TV,V=T.videos('Todos').filter(a=>A.lista().includes(a)),[o,...resto]=V,vs=resto.slice(0,3);vs.forEach(a=>{a.vde=o.id;a.vtp='parodia'});
    const l=A.lista(),v=T.videos('Todos'),r={ano:vs.some(a=>l.includes(a)),tv:vs.some(a=>v.includes(a)),orig:l.includes(o)&&v.includes(o)};vs.forEach(a=>{delete a.vde;delete a.vtp});return r});
  assert.deepEqual(r,{ano:false,tv:false,orig:true});assert.deepEqual(p.er,[]);await p.context().close()});
test('Que ano foi isso?: post do Instagram, do TikTok ou do X que não toca no jogo não entra; um já sorteado é trocado sem perder nada',async()=>{
  const p=await abrir('/',{});await p.locator('#jogos').scrollIntoViewIfNeeded();await p.waitForFunction(()=>window.Jogos&&Jogos.ativo);
  const r=await p.evaluate(async()=>{const A=Jogos.Ano,base=A.lista(),v=base.filter(a=>a.yt).slice(0,5);
    const [x,insta,tk,xarq,foto]=v;v.forEach(a=>{delete a.yt;delete a.fb;a.img='/logo.webp'});
    x.rede={tipo:'x',url:'https://x.com/a/status/12345'};insta.rede={tipo:'instagram',url:'https://www.instagram.com/reel/abcde/'};tk.rede={tipo:'tiktok',url:'https://www.tiktok.com/@a/video/12345'};
    xarq.rede={...x.rede};xarq.mp4={src:'https://video.twimg.com/a.mp4'};foto.tipo='foto';
    const l=A.lista();Jogos.ir(1,true);await new Promise(ok=>setTimeout(ok,300));
    A.vidas=2;A.pontos=180;A.acertos=2;A.fase='joga';A.a=x;A.guardar();await A.abrir();
    return{fora:[x,insta,tk].some(a=>l.includes(a)),dentro:l.includes(xarq)&&l.includes(foto),trocou:A.a!==x,placar:[A.vidas,A.pontos,A.acertos],fase:A.fase}});
  assert.deepEqual(r,{fora:false,dentro:true,trocou:true,placar:[2,180,2],fase:'joga'});assert.deepEqual(p.er,[]);await p.context().close()});
