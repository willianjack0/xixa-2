(()=>{
// quem marca +18 (no envio de meme ou tweet e no painel da equipe) confirma se é mesmo adulto: palavrão e duplo sentido não contam. "Não" (ou Esc) tira o selo.
// Vale para o seletor de selo e a caixinha com data-cf18; a troca feita pelo próprio site não pergunta
const LIGADO=v=>v==="adulto"||v==="sim"; // "sim": a pergunta "É +18?" dos tweets no painel
document.addEventListener("focusin",e=>{const c=e.target;if(c.matches&&c.matches("select[data-cf18]"))c.dataset.antes=c.value});
document.addEventListener("change",e=>{const c=e.target;if(!c.matches||!c.matches("[data-cf18]"))return;const sel=c.tagName==="SELECT",antes=sel?c.dataset.antes||"":"";if(sel)c.dataset.antes=c.value;
  if((sel?LIGADO(c.value):c.checked)&&!document.querySelector(".cf18"))confirma18(sim=>{if(sim)return;if(sel){c.value=LIGADO(antes)?"":antes;if(c.selectedIndex<0)c.value="nao";c.dataset.antes=c.value}else c.checked=false;c.dispatchEvent(new Event("change",{bubbles:true}));if(typeof toast==="function")toast("Selo +18 retirado.",2600)},c)});
function confirma18(fim,volta){
  const d=document.createElement("dialog");let sim=false;d.className="cf18";d.setAttribute("aria-labelledby","cf18T");d.setAttribute("aria-describedby","cf18N");
  d.innerHTML=`<h3 id="cf18T"><i class="cdo-18b" aria-hidden="true">+18</i>Este conteúdo é mesmo +18?</h3>
   <p class="cf18-n" id="cf18N"><b>Palavrão não é +18.</b> Meme com palavrão, xingamento, piada de duplo sentido ou humor ácido <b>não</b> leva o selo.</p>
   <p class="cf18-q">O selo é só para quando aparece, de forma explícita:</p>
   <ul><li>Nudez ou sexo</li><li>Uso de drogas</li><li>Violência forte</li><li>Linguagem sexual explícita</li></ul>
   <p class="cf18-p">Este conteúdo tem algo disso?</p>
   <div><button type="button" class="cf18-b" data-nao autofocus>Não, tirar o selo</button><button type="button" class="cf18-b sim" data-sim>Sim, tem</button></div>`;
  d.addEventListener("keydown",e=>{if(e.key==="Escape")e.stopPropagation()});
  d.addEventListener("close",()=>{d.remove();fim(sim);if(volta&&volta.isConnected)volta.focus({preventScroll:true})});
  d.querySelector("[data-nao]").onclick=()=>d.close();d.querySelector("[data-sim]").onclick=()=>{sim=true;d.close()};
  document.body.append(d);d.showModal()}
})();
