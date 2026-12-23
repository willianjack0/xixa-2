// Botão "i" do título do meme: como escrever para o acervo ficar padronizado (sugestão, nada é obrigatório).
// Usado no "Enviar meme" (index.html) e no painel (seppzone/admin.js), para as regras serem as mesmas nos dois. Estilo: .ti-* no theme.css.
(function(){
const CHAVE="ns_adm_titulo_ok"; // "Entendi": deixa de abrir sozinho neste aparelho
const svg=d=>`<span class="ti-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg></span>`;
const regra=(d,quando,a,sep,b,como)=>`<li>${svg(d)}<div><b>${quando}</b><p class="ti-ex"><span class="ti-a">${a}</span><span class="ti-s">${sep}</span><span class="ti-b">${b}</span></p><small>${como}</small></div></li>`;
/** devolve { botao, painel } para pôr junto do campo de id `id` */
function montar(id){
  let aberto=true;try{aberto=localStorage.getItem(CHAVE)!=="1"}catch(e){}
  const painel=document.createElement("div"),botao=document.createElement("button");
  painel.className="ti-info";painel.id=id+"-info";painel.hidden=!aberto;
  painel.innerHTML=`<p class="ti-t">Como escrever o título</p><ul>${
    regra('<path d="M4 5h16v11H9l-5 4z"/>',"É uma fala","Luva de Pedreiro",": ","Receba!","pessoa ou personagem, dois-pontos e a fala")}${
    regra('<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',"É uma música","Tiririca"," - ","Florentina","artista, traço e o nome da música")}${
    regra('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 3l4 4 4-4"/>',"Veio de filme, série, programa ou novela","Pânico na TV"," | ","Jô Suado","produção, barra e o título")}</ul>
    <p class="ti-sug">É só uma sugestão: deixa o site organizado e ajuda nas próximas atualizações.</p><button type="button" class="b peq ti-ok">Entendi, não abrir sozinho</button>`;
  botao.type="button";botao.className="ti-i";botao.textContent="i";botao.setAttribute("aria-label","Como escrever o título do meme");botao.setAttribute("aria-controls",painel.id);
  const por=v=>{painel.hidden=!v;botao.setAttribute("aria-expanded",String(v))};por(aberto);
  botao.addEventListener("click",()=>por(painel.hidden));
  painel.querySelector(".ti-ok").addEventListener("click",()=>{try{localStorage.setItem(CHAVE,"1")}catch(e){}por(false);botao.focus()});
  return{botao,painel};
}
window.TituloDica={montar};
})();
