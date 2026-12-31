// Sons da abertura de pacotes do álbum. Tudo é sintetizado com Web Audio (sem arquivos de áudio).
// Quanto mais rara a figurinha, mais longo e "cheio" o som. Desligável pelo botão 🔊 do palco (guardado em ns_som).
(function(){
  let A=null,M=null,ruidoBuf=null;
  const ligado=()=>{try{return localStorage.getItem("ns_som")!=="0"}catch(e){return true}};
  function ctx(){
    if(!ligado())return null;
    try{
      if(!A){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;A=new C();M=A.createGain();M.gain.value=.55;
        const c=A.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=4;M.connect(c);c.connect(A.destination)}
      // o celular pode recusar o som (Safari: "Failed to start the audio device"): a animação segue muda, sem erro
      if(A.state==="suspended"){const p=A.resume();if(p&&p.catch)p.catch(()=>{})}return A;
    }catch(e){return null}
  }
  const nota=n=>440*Math.pow(2,(n-69)/12);
  function ruido(a){if(!ruidoBuf){ruidoBuf=a.createBuffer(1,a.sampleRate*2,a.sampleRate);const d=ruidoBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return ruidoBuf}
  function saida(a,pan){if(pan&&a.createStereoPanner){const p=a.createStereoPanner();p.pan.value=pan;p.connect(M);return p}return M}
  function tom({f,t=0,d=.2,tipo="sine",v=.3,ataque=.005,f2=null,pan=0,det=0}){const a=ctx();if(!a)return;const t0=a.currentTime+t,o=a.createOscillator(),g=a.createGain();
    o.type=tipo;o.frequency.setValueAtTime(f,t0);o.detune.value=det;if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+d);
    g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+ataque);g.gain.exponentialRampToValueAtTime(.0001,t0+d);o.connect(g);g.connect(saida(a,pan));o.start(t0);o.stop(t0+d+.05)}
  function sopro({t=0,d=.2,v=.3,tipo="bandpass",f=1200,f2=null,q=1,pan=0,pan2=null,ataque=.01}){const a=ctx();if(!a)return;const t0=a.currentTime+t,s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();
    s.buffer=ruido(a);s.playbackRate.value=.8+Math.random()*.4;fl.type=tipo;fl.frequency.setValueAtTime(f,t0);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t0+d);fl.Q.value=q;
    g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+ataque);g.gain.exponentialRampToValueAtTime(.0001,t0+d);
    const out=saida(a,pan||(pan2!=null?.001:0));if(pan2!=null&&out.pan)out.pan.linearRampToValueAtTime(pan2,t0+d);s.connect(fl);fl.connect(g);g.connect(out);s.start(t0,Math.random());s.stop(t0+d+.05)}
  // chiado contínuo (TV sem sinal): toca até chamar fim(); vol(v) ajusta na hora
  function chiado(v){const a=ctx();if(!a)return null;const s=a.createBufferSource(),alto=a.createBiquadFilter(),baixo=a.createBiquadFilter(),g=a.createGain();
    s.buffer=ruido(a);s.loop=true;alto.type="highpass";alto.frequency.value=700;baixo.type="lowpass";baixo.frequency.value=7500;g.gain.value=0;
    const vol=(x,t=.08)=>g.gain.setTargetAtTime(x,a.currentTime,t);s.connect(alto);alto.connect(baixo);baixo.connect(g);g.connect(M);s.start(0,Math.random());vol(v);
    return {vol,fim(){vol(0,.04);s.stop(a.currentTime+.3)}}}
  function brilho(t,n,base,v){for(let i=0;i<n;i++)tom({f:nota(base+[0,4,7,12,16,19,24][i%7]),t:t+i*.045,d:.35,tipo:"triangle",v,pan:Math.random()*1.4-.7})}
  function acorde(ns,t,d,tipo,v){ns.forEach(n=>{tom({f:nota(n),t,d,tipo,v,ataque:.02,det:-6});tom({f:nota(n),t,d,tipo:"sine",v:v*.7,ataque:.02,det:6})})}
  const seguro=fn=>function(){try{return fn.apply(null,arguments)}catch(e){}};
  // duração do suspense (ms) antes de virar: Relíquia, Lendário, Mítico
  const SUSP={3:560,4:1000,5:1600};
  const SOM={
    ligado,SUSP,
    alternar(){const on=!ligado();try{localStorage.setItem("ns_som",on?"1":"0")}catch(e){}if(!on&&A)try{A.suspend()}catch(e){}return on},
    // nível do pacote: 0 comum, 1 especial (garante Relevante/Raro/Relíquia), 2 premium (garante Lendário ou melhor)
    nivel(guar){const i=["Comum","Relevante","Raro","Relíquia","Lendário","Mítico"].indexOf(guar||"");return i>=4?2:i>=1?1:0},
    entra:seguro(n=>{sopro({d:.35,v:.18,f:600,f2:2400,q:.7});for(let i=0;i<4;i++)sopro({t:.05+i*.05,d:.05,v:.12,tipo:"highpass",f:3000,q:.5});if(n>=2)brilho(.15,6,88,.05)}),
    balanca:seguro(()=>{sopro({d:.04,v:.08,tipo:"highpass",f:3500});sopro({t:.12,d:.04,v:.06,tipo:"highpass",f:4000})}),
    rasga:seguro(n=>{for(let i=0;i<9;i++)sopro({t:i*.028,d:.06,v:.22,f:1800+Math.random()*2200,q:2});sopro({d:.32,v:.22,f:4000,f2:900,q:.8});
      if(n>=1)brilho(.12,n>=2?10:6,n>=2?86:84,.07);if(n>=2)acorde([72,76,79,84],.25,1.4,"triangle",.07)}),
    sobem:seguro(q=>{for(let i=0;i<q;i++){sopro({t:i*.09,d:.11,v:.16,f:1500+i*350,f2:3200+i*400,q:1.2});tom({f:nota(67+i*2),t:i*.09,d:.08,v:.04})}}),
    cai:seguro(()=>{tom({f:140,f2:50,d:.35,v:.35});sopro({d:.2,v:.12,tipo:"lowpass",f:500})}),
    suspense:seguro(r=>{const dur=(SUSP[r]||0)/1000;if(!dur)return;
      if(r===5)[0,.45].forEach(t=>{tom({f:70,f2:45,t,d:.16,v:.5});tom({f:70,f2:45,t:t+.18,d:.14,v:.35})});
      const t0=r===5?.8:0,dd=dur-t0;sopro({t:t0,d:dd,v:.18,f:400,f2:5000,q:3,ataque:dd-.05});tom({f:nota(48),f2:nota(r===5?72:67),t:t0,d:dd,tipo:"sawtooth",v:.05,ataque:dd-.08});
      if(r>=4){const n=Math.floor(dd/.06);for(let i=0;i<n;i++)sopro({t:t0+i*.06,d:.04,v:.05+.12*i/n,f:180,q:1.5})}}),
    vira:seguro(r=>{sopro({d:.09,v:.2,f:2500,f2:5000,q:.9});
      if(r<=0){tom({f:nota(76),t:.05,d:.12,tipo:"triangle",v:.12});tom({f:nota(64),t:.05,d:.08,tipo:"square",v:.03})}
      else if(r===1){tom({f:nota(72),t:.05,d:.35,tipo:"triangle",v:.16});tom({f:nota(76),t:.13,d:.45,tipo:"triangle",v:.16})}
      else if(r===2){[72,76,79].forEach((n,i)=>tom({f:nota(n),t:.05+i*.07,d:.5,tipo:"triangle",v:.15}));brilho(.25,5,91,.04)}
      else if(r===3){tom({f:90,f2:45,d:.5,v:.3});acorde([62,69,74,78],.05,1.8,"triangle",.09);brilho(.1,12,86,.05)}
      else if(r===4){tom({f:120,f2:40,d:.7,v:.45});sopro({d:.6,v:.2,tipo:"lowpass",f:900});
        [[72,0],[72,.1],[72,.2],[77,.3],[81,.55],[84,.8]].forEach(([n,t],i)=>tom({f:nota(n),t:.05+t,d:i===5?.9:.18,tipo:"square",v:.09}));acorde([65,69,72,77],.85,1.6,"sawtooth",.035);brilho(.85,10,89,.05)}
      else{tom({f:80,f2:28,d:1.2,v:.55});sopro({d:1,v:.25,tipo:"lowpass",f:700});acorde([57,64,69,72,76],.1,2.8,"sine",.11);acorde([69,76,81],.1,2.8,"triangle",.06);
        [84,88,91,96,100,103].forEach((n,i)=>tom({f:nota(n),t:.6+i*.08,d:.6,tipo:"square",v:.04,pan:i%2?.5:-.5}));brilho(.3,16,88,.05)}
      if(r>=3&&ligado()&&navigator.vibrate)try{navigator.vibrate(r===5?[60,40,120]:r===4?[40,30,80]:40)}catch(e){}}),
    nova:seguro(()=>{tom({f:nota(79),f2:nota(91),d:.18,v:.18,t:.25});tom({f:nota(91),t:.37,d:.15,v:.1})}),
    repetida:seguro(()=>{tom({f:nota(55),t:.04,d:.12,tipo:"triangle",v:.14});tom({f:nota(52),t:.12,d:.14,tipo:"triangle",v:.1})}),
    joga:seguro(dir=>sopro({d:.32,v:.22,f:700,f2:2600,q:.8,pan2:dir*.9})),
    volta:seguro(()=>{tom({f:nota(67),f2:nota(74),d:.09,v:.12});tom({f:nota(74),t:.08,d:.06,v:.06})}),
    // conquista desbloqueada: quanto mais rara, mais longa e cheia (comum: plim; rara: arpejo com brilho;
    // épica: chegada, batida e fanfarra; lendária: fanfarra maior com coro; mítica: subida de suspense, explosão e coro brilhante)
    conquista:seguro(rr=>{const r=Math.max(0,["comum","rara","epica","lendaria","mitica"].indexOf(rr));
      if(r===0){tom({f:nota(84),d:.14,tipo:"triangle",v:.14});tom({f:nota(91),t:.09,d:.35,tipo:"triangle",v:.14});brilho(.12,3,93,.03);return}
      if(r===1){[79,84,88,91].forEach((n,i)=>tom({f:nota(n),t:i*.07,d:i===3?.6:.14,tipo:"triangle",v:.14}));brilho(.25,7,91,.04);sopro({d:.25,v:.06,tipo:"highpass",f:4000,f2:9000,q:.5});return}
      const t0=r===4?1.1:.42;
      if(r===4){sopro({d:1.1,v:.16,f:300,f2:6000,q:3,ataque:1});tom({f:nota(48),f2:nota(84),d:1.1,tipo:"sawtooth",v:.04,ataque:1});for(let i=0;i<14;i++)sopro({t:i*.07,d:.04,v:.04+.1*i/14,f:220,q:1.5})}
      else sopro({d:.45,v:.16,f:400,f2:3200,q:.7});
      tom({f:120,f2:40,t:t0,d:.5,v:.45});sopro({t:t0,d:.3,v:.18,tipo:"lowpass",f:900});
      const F=[[72,76,79,84],[72,76,79,84,88,91],[69,72,76,81,84,88,93]][r-2],p=.085,tf=t0+.15+F.length*p;
      F.forEach((n,i)=>{const fim=i===F.length-1;tom({f:nota(n),t:t0+.15+i*p,d:fim?1.2:.16,tipo:"square",v:.05});tom({f:nota(n),t:t0+.15+i*p,d:fim?1.2:.16,tipo:"triangle",v:.08})});
      acorde(r>=3?[60,64,67,72,76]:[60,64,67,72],tf,1.6+r*.3,"triangle",.06);brilho(tf,6+r*4,86,.045);
      if(r>=3)acorde([48,55,60,64],tf,2,"sawtooth",.022);
      if(r===4){acorde([72,76,79,84,88],tf+.4,2.6,"sine",.05);[96,100,103,108].forEach((n,i)=>tom({f:nota(n),t:tf+.3+i*.12,d:.8,tipo:"sine",v:.035,pan:i%2?.6:-.6}));sopro({t:tf,d:2,v:.1,tipo:"highpass",f:3000,f2:9000,q:.5})}
      if(ligado()&&navigator.vibrate)try{navigator.vibrate(r===4?[80,50,160]:r===3?[60,40,120]:[40,30,80])}catch(e){}}),
    conquistaPassa:seguro(()=>{sopro({d:.12,v:.14,f:1800,f2:3600,q:1});tom({f:nota(84),t:.04,d:.12,tipo:"triangle",v:.08})}),
    // álbum expandido: pegar a figurinha da bandeja, colar na vaga (acorde que cresce com a raridade), vaga errada e repetida indo pro bolinho
    pega:seguro(()=>sopro({d:.09,v:.16,f:2200,f2:4200,q:1.2})),
    cola:seguro(r=>{r=Math.max(0,Math.min(5,r|0));sopro({d:.06,v:.55,tipo:"lowpass",f:2000,f2:450,q:.7});tom({f:160,f2:70,d:.13,v:.45});
      const N=[[76],[79,84],[79,84,88],[76,81,84,88],[72,79,84,88,91,96],[72,76,79,84,88,91,96,100]][r];
      N.forEach((n,i)=>tom({f:nota(n),t:.08+i*(r>=4?.06:.08),d:r>=4?.6:.35,tipo:"triangle",v:r?.14:.08}));
      if(r>=3)for(let i=0;i<(r===5?18:r===4?10:5);i++)tom({f:2400+Math.random()*3200,t:.2+i*.035,d:.18,v:.035,pan:Math.random()*1.4-.7});
      if(r===5){acorde([48,55,60,64],.05,1.4,"sawtooth",.025);sopro({t:.05,d:1.1,v:.12,tipo:"highpass",f:3000,f2:9000,q:.5})}}),
    erro:seguro(()=>{tom({f:nota(55),d:.12,tipo:"triangle",v:.22});tom({f:nota(51),t:.13,d:.2,tipo:"triangle",v:.22})}),
    // álbum expandido: a folha virando (papel passando e assentando do outro lado)
    pagina:seguro(dir=>{const p=dir<0?-.6:.6;sopro({d:.38,v:.2,f:500,f2:2600,q:.7,pan:p,pan2:-p});sopro({t:.05,d:.22,v:.09,tipo:"highpass",f:3500,q:.5});sopro({t:.34,d:.08,v:.16,tipo:"lowpass",f:900,f2:300,q:.6});tom({f:110,f2:70,t:.35,d:.09,v:.12})}),
    elastico:seguro(()=>{sopro({d:.05,v:.4,tipo:"highpass",f:2500});tom({f:330,f2:160,d:.09,tipo:"square",v:.06})}),
    vitrine:seguro(i=>{tom({f:nota(79+[0,2,4,7,9][i%5]),d:.1,tipo:"triangle",v:.1});sopro({d:.03,v:.06,tipo:"highpass",f:4000})}),
    pular:seguro(()=>{for(let i=0;i<14;i++)sopro({t:i*.035,d:.05,v:.12,f:2500+Math.random()*1500,q:2})}),
    resumo:seguro(c=>{[72,76,79,84].forEach((n,i)=>tom({f:nota(n),t:i*.09,d:i===3?.8:.2,tipo:"triangle",v:.14}));acorde([72,76,79],.36,1,"sine",.06);
      if(c){[[84,.7],[84,.82],[88,.94],[91,1.1]].forEach(([n,t],i)=>tom({f:nota(n),t,d:i===3?1:.12,tipo:"square",v:.07}));acorde([60,67,72,76,79],1.1,2,"sawtooth",.03);
        for(let i=0;i<8;i++){const t=1.2+i*.11+Math.random()*.03;tom({f:nota(98),t,d:.08,tipo:"square",v:.05});tom({f:nota(103),t:t+.05,d:.25,tipo:"square",v:.05})}}})
  };
  SOM.kit={tom,sopro,chiado,brilho,acorde,nota,seguro}; // peças para os sons dos jogos (jogos.js)
  window.SOM=SOM;
})();
