// Carimbo do ?v= na montagem do site (scripts/build/versao.mjs): muda quando qualquer .js ou .css muda, fica igual quando nada muda.
const {test}=require('node:test');const assert=require('node:assert');const fs=require('node:fs');const os=require('node:os');const path=require('node:path');
const raiz=path.join(__dirname,'..'),mod=()=>import(path.join(raiz,'scripts/build/versao.mjs'));
const site=()=>{const d=fs.mkdtempSync(path.join(os.tmpdir(),'ver-'));fs.mkdirSync(d+'/seppzone');fs.writeFileSync(d+'/a.js','const v="20261231zz";load("/b.js?v="+v);x(`/c.css?v=20261231zz`)');fs.writeFileSync(d+'/b.js','1');fs.writeFileSync(d+'/index.html','<script src="a.js?v=20261231zz"></script><img src="x.png?v=1"><p>20261231 e 2026</p>');fs.writeFileSync(d+'/seppzone/index.html','<script src="/seppzone/admin.js?v=115"></script>');return d};
test('carimba html, constantes e números curtos; não mexe em imagem nem em texto; muda com o conteúdo',async()=>{const{carimbar}=await mod();const a=site(),b=site(),c=site();fs.writeFileSync(c+'/b.js','2');
  const [x,y,z]=[await carimbar(a),await carimbar(b),await carimbar(c)];assert.equal(x.codigo,y.codigo);assert.notEqual(x.codigo,z.codigo);assert.equal(x.mudou,3);const h=fs.readFileSync(a+'/index.html','utf8');
  assert.equal(h,`<script src="a.js?v=20261231zz-${x.codigo}"></script><img src="x.png?v=1"><p>20261231 e 2026</p>`);assert.equal(fs.readFileSync(a+'/a.js','utf8'),`const v="20261231zz-${x.codigo}";load("/b.js?v="+v);x(\`/c.css?v=20261231zz-${x.codigo}\`)`);
  assert.match(fs.readFileSync(a+'/seppzone/index.html','utf8'),new RegExp(`admin\\.js\\?v=115-${x.codigo}"`));for(const d of[a,b,c])fs.rmSync(d,{recursive:true})});
test('no site de verdade: todo .js e .css com ?v= recebe o carimbo, e os scripts continuam válidos',async()=>{const{carimbarTexto}=await mod();const vm=require('node:vm');
  for(const f of[...fs.readdirSync(raiz).filter(f=>/\.(html|js)$/.test(f)),'seppzone/index.html','seppzone/admin.js']){const t=carimbarTexto(fs.readFileSync(path.join(raiz,f),'utf8'),'abcd1234');
    for(const m of t.matchAll(/\.(?:js|css)\?v=([\w-]+)/g))assert.match(m[1],/-abcd1234$/,f+': '+m[0]);if(/\.js$/.test(f))new vm.Script(t,{filename:f})}});
test('o Dockerfile leva o versao.mjs junto com o otimizar.mjs',()=>assert.match(fs.readFileSync(path.join(raiz,'Dockerfile'),'utf8'),/COPY .*otimizar\.mjs .*versao\.mjs/));
