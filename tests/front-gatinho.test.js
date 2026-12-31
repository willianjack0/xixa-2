// Gatinho novo (common.js, GATINHO): todas as opções desenham sem erro, o gato salvo antes continua igual, as expressões entram no editor e na conta.
const {test,before,after}=require('node:test');const assert=require('node:assert');const http=require('node:http');const fs=require('node:fs');const path=require('node:path');const {chromium}=require('playwright');
const root=path.join(__dirname,'..'),TIPO={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'};let srv,base,b;
before(async()=>{srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=path.join(root,u==='/'?'index.html':u);if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TIPO[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});await new Promise(k=>srv.listen(0,'127.0.0.1',k));base='http://127.0.0.1:'+srv.address().port;b=await chromium.launch()});
after(async()=>{await b.close();srv.close()});
const GATO={fur:1,pat:0,eye:2,acc:3,clo:0,bg:4};
async function abrir(url='/',gato=GATO,w=390){const c=await b.newContext({viewport:{width:w,height:844},reducedMotion:'reduce'}),env=[],u={id:1,apelido:'Ana',cadastro_completo:true,avatar_gato:gato};
  await c.addInitScript(()=>localStorage.setItem('ns_convidado','1'));await c.route(x=>x.hostname!=='127.0.0.1',r=>r.abort());
  await c.route('**/api/**',r=>{const q=r.request(),p=new URL(q.url()).pathname,j=(o,s=200)=>r.fulfill({status:s,contentType:'application/json',body:JSON.stringify(o)});
    if(p==='/api/eu'&&q.method()==='PATCH'){const d=q.postDataJSON();env.push(d);Object.assign(u,d);return j({usuario:u,pacote_boas_vindas:null})}
    if(p==='/api/eu')return j({usuario:u,papel:'usuario',csrf:'x'});if(p==='/api/carteira')return j({moedas:10,xp:200,patente:{id:'banda_larga',nome:'Banda larga',xp_minimo:150,cor:'#2fbf5b'}});return j({erro:'x'},404)});
  const p=await c.newPage();p.er=[];p.env=env;p.on('pageerror',e=>p.er.push(e.message));await p.goto(base+url);await p.waitForFunction(()=>SESSAO&&SESSAO.usuario);return p}
const fim=async p=>{assert.deepEqual(p.er,[]);await p.context().close()};

test('toda opção desenha um SVG válido, sem valor quebrado e sem id repetido',async()=>{
  const p=await abrir();const r=await p.evaluate(()=>{const B={fur:0,pat:0,eye:0,acc:0,clo:0,bg:0,exp:0},L=[],ruins=[];
    for(const k of['fur','pat','eye','acc','clo','bg'])SG[k].forEach((_,i)=>L.push({...B,[k]:i}));GATINHO.EXP.forEach((_,i)=>{for(const fur of[0,2,9])for(const acc of[0,2,3,20])L.push({...B,fur,acc,exp:i})});SG.pat.forEach((_,i)=>L.push({...B,fur:2,pat:i,exp:7},{...B,fur:9,pat:i}));
    const ids=new Set();for(const o of L){const s=catSVG(o),d=new DOMParser().parseFromString(s,'image/svg+xml');if(d.querySelector('parsererror')||/undefined|NaN|null|Infinity/.test(s))ruins.push(o);d.querySelectorAll('[id]').forEach(e=>{if(ids.has(e.id))ruins.push(e.id);ids.add(e.id)});for(const m of s.matchAll(/url\(#([^)]+)\)/g))if(!d.getElementById(m[1]))ruins.push(m[1])}
    return{n:L.length,ruins,maior:Math.max(...L.map(o=>catSVG(o).length))}});assert.ok(r.n>200);assert.deepEqual(r.ruins,[]);assert.ok(r.maior<18000,'leve: '+r.maior);await fim(p)
});
test('gato salvo antes (sem expressão) vale "Tranquilo"; expressão estranha não quebra; sem cílios; Sphynx sem pelo no peito',async()=>{
  const p=await abrir();const r=await p.evaluate(g=>{const n=s=>s.replace(/g\d+_/g,'');const t=o=>n(catSVG(o));return{igual:t(g)===t({...g,exp:0}),estranha:t({...g,exp:99})===t(g),valido:gatoValido(g)&&gatoValido({...g,exp:3}),muda:new Set(GATINHO.EXP.map((_,i)=>t({...g,exp:i}))).size,
    peito:[1,9].map(fur=>/M152 312/.test(catSVG({...g,fur,clo:7}))),fundo:/<rect width="400" height="400"/.test(catSVG(g,'semfundo'))}},GATO);
  assert.deepEqual(r,{igual:true,estranha:true,valido:true,muda:12,peito:[true,false],fundo:false});await fim(p)
});
test('quadros do editor: cada acessório sozinho ocupa o quadro dele, sem vazar',async()=>{
  const p=await abrir();const r=await p.evaluate(()=>SG.acc.map((a,i)=>{if(!i||i===15)return null;const d=document.createElement('div');d.innerHTML=GATINHO.acessorio(i);document.body.append(d);d.querySelectorAll('defs').forEach(e=>e.remove());d.querySelectorAll('[clip-path]').forEach(e=>{if(!(e.tagName==='g'&&e.querySelector('ellipse[rx="13"]')))e.remove()});
    const x=d.firstChild.getBBox(),v=d.firstChild.viewBox.baseVal;d.remove();return[a[0],x.x>=v.x&&x.y>=v.y&&x.x+x.width<=v.x+v.width&&x.y+x.height<=v.y+v.height,Math.max(x.width,x.height)/v.width]}).filter(Boolean));
  assert.equal(r.length,19);for(const [n,dentro,q] of r){assert.ok(dentro,n+' vazou');assert.ok(q>.72,n+' pequeno: '+q)}await fim(p)
});
test('editor: aba Expressão com 12 carinhas do próprio gato; escolher muda a prévia, salva e volta marcada',async()=>{
  const p=await abrir();await p.evaluate(()=>openSignup());await p.locator('#sgTabs [role=tab]',{hasText:'Expressão'}).click();const o=p.locator('#sgOpts .sg-o');assert.equal(await o.count(),12);assert.equal(await o.nth(0).getAttribute('aria-pressed'),'true');assert.equal(await p.locator('#sgOpts .sg-rosto').count(),12);
  const antes=await p.locator('#sgBig').innerHTML();await o.nth(4).click();assert.notEqual((await p.locator('#sgBig').innerHTML()).replace(/g\d+_/g,''),antes.replace(/g\d+_/g,''));assert.match(await o.nth(4).innerText(),/Apaixonado/);
  assert.deepEqual(await p.evaluate(()=>{const t=document.getElementById('sgTabs');return[t.scrollWidth<=t.clientWidth,[...t.children].every(b=>b.scrollWidth<=b.clientWidth)]}),[true,true],'as 5 abas cabem');
  await p.click('#sgGo');await p.waitForFunction(()=>!document.getElementById('sgm').classList.contains('open'));assert.deepEqual(p.env[0].avatar_gato,{...GATO,exp:4});await p.evaluate(()=>openSignup());assert.equal(await p.evaluate(()=>sgO.exp),4);await fim(p)
});
test('404: o gatinho aparece sem o fundo do avatar e com a expressão',async()=>{
  const p=await abrir('/404.html',{...GATO,exp:8});await p.waitForFunction(()=>document.querySelector('#gato svg'));const r=await p.evaluate(()=>{const s=document.querySelector('#gato svg');return[s.getAttribute('width'),!!s.querySelector('rect[width="400"]'),JSON.parse(localStorage.ns_gato404).exp]});assert.deepEqual(r,['200',false,8]);await fim(p)
});
test('editor: as 15 roupas e os 28 uniformes de time aparecem inteiras (nada encosta na borda do quadro) e os quadros ficam na mesma altura da linha',async()=>{
  const p=await abrir();await p.evaluate(()=>openSignup());await p.evaluate(()=>{sgTab=2;sgRender()});
  const r=await p.evaluate(async()=>{const O=[];for(let i=0;i<SG.clo.length;i++){const s=GATINHO.roupa(i).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" '),im=new Image();await new Promise((k,n)=>{im.onload=k;im.onerror=()=>n(new Error('roupa '+i));im.src='data:image/svg+xml,'+encodeURIComponent(s)});const c=document.createElement('canvas');c.width=c.height=120;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,120,120).data;let b=0,n=0;for(let y=0;y<120;y++)for(let z=0;z<120;z++)if(d[(y*120+z)*4+3]>20){n++;if(!y||!z||y===119||z===119)b++}O.push([b,n>2500])}
    const T={};document.querySelectorAll('#sgOpts .sg-o').forEach(e=>{const l=Math.round(e.getBoundingClientRect().top);(T[l]=T[l]||new Set()).add(Math.round(e.querySelector('svg').getBoundingClientRect().top))});return{O,linhas:Object.values(T).map(s=>s.size)}});
  assert.deepEqual(r.O,Array(43).fill([0,true]));assert.ok(r.linhas.every(n=>n===1));await fim(p)
});

require("node:test").test("o focinho fica na frente dos olhos em todas as expressões; o Sphynx, sem focinho claro, não muda", () => {
  const s = require("node:fs").readFileSync(require("node:path").join(__dirname, "..", "common.js"), "utf8"), G = new Function(s.slice(s.indexOf("const SG="), s.indexOf("function catSVG(")) + ";return GATINHO")(), A = require("node:assert");
  G.EXP.forEach((e, i) => { const x = G.svg({ fur: 1, pat: 0, eye: 0, acc: 0, clo: 0, bg: 0, exp: i }), id = /<clipPath id="(g\d+_o)"><path clip-rule="evenodd"/.exec(x); A.ok(id && x.includes(`<g clip-path="url(#${id[1]})">`), e[0]); A.strictEqual((x.match(/<g[\s>]/g) || []).length, (x.match(/<\/g>/g) || []).length, e[0]); });
  A.ok(!G.svg({ fur: 9, pat: 0, eye: 0, acc: 0, clo: 0, bg: 0 }).includes('clip-rule="evenodd"'));
});
