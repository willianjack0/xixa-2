// Emblemas das 14 patentes: um desenho para cada uma, e a moldura fica mais rica conforme a patente sobe
// (disco → escudo → hexágono → sol → sol com louros). A lista e as cores são as de RANKS (common.js).
(function(){
"use strict";
// desenhos em traço, quadro 24x24 (cor = branco sobre a moldura)
const D={
  discado:'<path d="M5.5 9.500C7 6 17 6 18.5 9.500l-.4 2.7-3.3-.6-.4-1.900h-4.800l-.4 1.9-3.3.6z"/><path d="M8.5 13.5 7 18.500h10l-1.5-5"/><circle cx="12" cy="15.6" r="1.5"/>',
  banda_larga:'<path d="M4 10.500a11.5 11.5 0 0 1 16 0M7 13.700a7 7 0 0 1 10 0M9.8 16.800a3.2 3.2 0 0 1 4.4 0"/><circle cx="12" cy="19" r=".9" fill="currentColor"/>',
  colaborador:'<path d="M10.2 13.800a3.6 3.6 0 0 0 5.2.2l2.7-2.700a3.7 3.7 0 0 0-5.2-5.200l-1.3 1.3"/><path d="M13.8 10.200a3.6 3.6 0 0 0-5.2-.2l-2.7 2.700a3.7 3.7 0 0 0 5.2 5.200l1.3-1.3"/>',
  lan_house:'<rect x="4" y="4.5" width="16" height="11" rx="1.5"/><path d="M9 19.500h6M12 15.500v4"/><path d="M12 7.300v3l1.9 1.2"/>',
  scrap:'<path d="M5 4.500h14v10l-5 5H5z"/><path d="M19 14.500h-5v5"/><path d="M12 13.600s-3.2-1.9-3.2-3.900a1.6 1.6 0 0 1 3.2-.4 1.6 1.6 0 0 1 3.2.4c0 2-3.2 3.9-3.2 3.900z" fill="currentColor"/>',
  moderador:'<path d="M12 4v15.500M8.5 19.500h7M5.5 7.200h13"/><path d="m6.8 7.2-2.6 5.600a2.7 2.7 0 0 0 5.2 0zM17.2 7.200l-2.6 5.600a2.7 2.7 0 0 0 5.2 0z"/>',
  dono:'<path d="m4.5 8 3.7 3.300L12 5.500l3.8 5.800L19.5 8 18 17H6z" fill="currentColor" fill-opacity=".25"/><path d="M6.5 19.800h11"/>',
  textao:'<path d="M6 3.800h12v16.400H6z"/><path d="M8.7 7.300h6.600M8.7 10h6.600M8.7 12.700h6.600M8.7 15.400h4"/><path d="m14.2 17.6 1.1 1.1 2.1-2.2"/>',
  zap:'<path d="M12 4a8 8 0 0 0-6.9 12L4 20l4.1-1.100A8 8 0 1 0 12 4z"/><circle cx="12" cy="12" r="1.9" fill="currentColor"/><path d="M12 7.600v1M12 15.400v1M7.6 12h1M15.4 12h1M8.9 8.900l.7.700M14.4 14.400l.7.700M15.1 8.900l-.7.700M9.6 14.400l-.7.7"/>',
  verificado:'<path d="m12 3.5 2.2 1.7 2.8-.2.9 2.6 2.3 1.5-.8 2.7.8 2.7-2.3 1.5-.9 2.6-2.8-.2L12 20.100l-2.2-1.7-2.8.2-.9-2.6-2.3-1.5.8-2.7-.8-2.700L6.1 7.6 7 5l2.8.2z"/><path d="m8.6 12 2.4 2.4 4.5-4.7"/>',
  viral:'<path d="M12.5 3.500c.5 3.5 5 5 5 10a5.5 5.5 0 0 1-11 0c0-2 1-3.4 2.2-4.7.2 1.5.8 2.2 1.7 2.7.2-3 .6-5.5 2.1-8z"/><path d="M12 19c-1.5 0-2.4-1-2.4-2.3 0-1.4 1.2-2 2.2-3.2 1.3 1.1 2.6 1.9 2.6 3.2 0 1.3-1 2.3-2.4 2.300z" fill="currentColor"/>',
  patrimonio:'<path d="m4 8.5 8-4.5 8 4.500zM4.5 19.500h15M6.5 17h11"/><path d="M7.5 8.500V17M10.5 8.500V17M13.5 8.500V17M16.5 8.500V17"/>',
  zoeira:'<path d="M7.5 8.500c-5 0-5 7 0 7 4 0 5-7 9-7 5 0 5 7 0 7-4 0-5-7-9-7z"/><path d="M12 3.500v1.500M12 19v1.500M7.3 4.900l.6 1M16.7 4.900l-.6 1M7.3 19.100l.6-1M16.7 19.100l-.6-1"/>',
  lenda:'<ellipse cx="12" cy="5.3" rx="5" ry="1.7"/><path d="m12 8.6 1.7 3.5 3.9.6-2.8 2.7.7 3.9-3.5-1.9-3.5 1.9.7-3.9-2.8-2.7 3.9-.6z" fill="currentColor"/>'
};
// molduras, quadro 48x48
const estrela=(n,r1,r2)=>{let d="";for(let i=0;i<n*2;i++){const r=i%2?r2:r1,a=Math.PI*i/n-Math.PI/2;d+=(i?"L":"M")+(24+r*Math.cos(a)).toFixed(1)+" "+(24+r*Math.sin(a)).toFixed(1)}return d+"z"};
const M=["M24 4a20 20 0 1 1 0 40 20 20 0 0 1 0-40z","M24 3.500c5 3.5 11 5 17 5v14c0 11-7.5 18-17 22-9.5-4-17-11-17-22v-14c6 0 12-1.5 17-5z","M24 3 42.2 13.500v21L24 45 5.8 34.500v-21z",estrela(14,22,18.6),estrela(20,22,18.8)];
const FAIXA=i=>i<3?0:i<6?1:i<9?2:i<12?3:4;
const LOURO='<path d="M9 40c-4-4-6.5-9-6.5-15M39 40c4-4 6.5-9 6.5-15" fill="none" stroke="#ffd65c" stroke-width="2.2" stroke-linecap="round"/><g fill="#ffd65c"><ellipse cx="2.9" cy="30" rx="1.5" ry="3.1" transform="rotate(-24 2.9 30)"/><ellipse cx="5.4" cy="36.5" rx="1.5" ry="3.1" transform="rotate(-42 5.4 36.5)"/><ellipse cx="45.1" cy="30" rx="1.5" ry="3.1" transform="rotate(24 45.1 30)"/><ellipse cx="42.6" cy="36.5" rx="1.5" ry="3.1" transform="rotate(42 42.6 36.5)"/></g>';
let n=0;
const mix=(h,p,a)=>{const x=parseInt(h.slice(1),16),c=[x>>16,x>>8&255,x&255].map(v=>Math.round(v+(p-v)*a));return "#"+c.map(v=>v.toString(16).padStart(2,"0")).join("")};
/** Emblema (SVG) da patente, pelo id ou pelo nome. "" se não existir. */
window.emblemaPatente=function(quem,cls){
  const i=RANKS.findIndex(k=>k.id===quem||k.name===quem);if(i<0||!D[RANKS[i].id])return"";
  const k=RANKS[i],f=FAIXA(i),g="pt"+(++n),c=k.color,esc=mix(c,0,.45);
  return `<svg class="ptn ${cls||""}" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${mix(c,255,.22)}"/><stop offset="1" stop-color="${mix(c,0,.28)}"/></linearGradient></defs>${f===4?LOURO:""}<path d="${M[f]}" fill="url(#${g})" stroke="${f>2?"#ffd65c":f>1?"#ffffffcc":esc}" stroke-width="${f>2?1.8:1.5}" stroke-linejoin="round"/>${f>2?`<circle cx="24" cy="24" r="15.5" fill="${esc}" fill-opacity=".45"/>`:""}<g transform="translate(${f===1?"11.3 10":"11.3 11.3"}) scale(1.060)" fill="none" stroke="#fff" color="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${D[k.id]}</g></svg>`};
})();
