/* Admin · Não Salvo. Tela real: fala com /api/eu e /api/admin/*, /api/mod/*. O servidor confere tudo de novo; aqui só se esconde.
   Regra: nada de innerHTML com dado vindo da API; tudo por DOM/textContent. */
(function () {
"use strict";

// ---------- utilidades ----------
const PROPS = new Set(["value", "checked", "disabled", "hidden", "selected", "required", "maxLength", "textContent"]);
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  const poe = (k) => { const v = props[k]; if (v == null || v === false) return;
    if (k === "class") el.className = v;
    else if (k === "on") for (const [e, f] of Object.entries(v)) el.addEventListener(e, f);
    else if (PROPS.has(k)) el[k] = v;
    else el.setAttribute(k, v === true ? "" : String(v)); };
  const adiar = [];
  if (props) for (const k of Object.keys(props)) { if (k === "value") adiar.push(k); else poe(k); }
  const poeKids = (list) => { for (const k of list) { if (k == null || k === false) continue; if (Array.isArray(k)) poeKids(k); else el.append(k instanceof Node ? k : document.createTextNode(String(k))); } };
  poeKids(kids);
  adiar.forEach(poe); // value de <select> só vale depois das <option>
  return el;
}
const $ = (s, r) => (r || document).querySelector(s);
const trocar = (el, ...kids) => { el.replaceChildren(...kids.flat().filter((k) => k != null && k !== false)); };
let _u = 0; const uid = (p) => p + (++_u);
const quando = (iso) => { const d = new Date(iso); return isNaN(d) ? "—" : d.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }); };
const seguro = (u) => { try { const x = new URL(String(u)); return /^https?:$/.test(x.protocol) ? x.href : null; } catch (e) { return null; } };
// papel de quem está no painel: o da equipe ou "patente" (chegou a Moderador pelo XP: só a aba Moderação, com memes e Memepédia)
const ehPatente = () => !!eu && eu.papel !== "admin" && eu.papel !== "moderador" && !!eu.moderacao;
const papelPainel = () => (ehPatente() ? "patente" : eu.papel);
const PAPEL = { usuario: "Usuário", moderador: "Moderador", admin: "Admin" };
const RARIDADES_CARTA = ["Comum", "Relevante", "Raro", "Relíquia", "Lendário", "Mítico"];
const STATUS_MEME = { publicado: "Publicado", oculto: "Oculto", removido: "Removido" };
const norm = (v) => (v == null ? "" : String(v));

let eu = null;           // resposta de /api/eu
const app = $("#app");

// ---------- avisos (aria-live) ----------
function aviso(msg, tipo) {
  const erro = tipo === "erro";
  const caixa = $(erro ? "#av-erro" : "#av-ok");
  const el = h("div", { class: "aviso " + (erro ? "erro" : "ok") }, h("span", null, msg),
    h("button", { type: "button", "aria-label": "Fechar aviso", on: { click: () => el.remove() } }, "Fechar"));
  caixa.append(el);
  setTimeout(() => el.remove(), erro ? 15000 : 6000);
}

// ---------- API ----------
async function api(metodo, caminho, corpo) {
  const o = { method: metodo, credentials: "same-origin", headers: {} };
  if (metodo !== "GET") { o.headers["X-CSRF"] = (eu && eu.csrf) || ""; o.headers["Content-Type"] = "application/json"; }
  if (corpo !== undefined) o.body = JSON.stringify(corpo);
  let r;
  try { r = await fetch(caminho, o); } catch (e) { return { ok: false, status: 0, data: {} }; }
  let data = null; try { data = await r.json(); } catch (e) { /* sem corpo JSON */ }
  if (r.status === 401 && caminho !== "/api/eu") sessaoExpirou();
  return { ok: r.ok, status: r.status, data: data || {} };
}
function msgErro(r) {
  const d = r.data || {};
  if (r.status === 0) return "Sem conexão com o servidor. Verifique a internet e tente de novo.";
  if (typeof d.erro === "string" && d.erro) return d.erro;
  if (typeof d.error === "string" && d.error) return d.error;
  if (r.status === 401) return "Sua sessão expirou. Entre de novo.";
  if (r.status === 403) return "Você não tem permissão para isso.";
  if (r.status === 404) return "Não encontrado.";
  if (r.status === 409) return "Conflito: o item mudou ou já foi tratado.";
  if (r.status === 429) return "Muitas ações em pouco tempo. Aguarde um instante e tente de novo.";
  return "Algo deu errado (código " + r.status + ").";
}

// ---------- estados ----------
const carregando = (t) => h("div", { class: "estado", role: "status" }, h("span", { class: "spin", "aria-hidden": "true" }), t || "Carregando…");
const vazio = (t) => h("div", { class: "estado" }, t);
const erroEstado = (t, retry) => h("div", { class: "estado erro", role: "alert" }, t, retry ? h("div", null, h("button", { class: "b", type: "button", on: { click: retry } }, "Tentar de novo")) : null);
const chip = (t, cls) => h("span", { class: "chip" + (cls ? " " + cls : "") }, t);

// ---------- diálogos ----------
function fecharDialogos() { document.querySelectorAll("dialog[open]").forEach((d) => d.close()); }
function abrirDialogo(dlg) { document.body.append(dlg); dlg.addEventListener("close", () => dlg.remove()); dlg.showModal(); }

/** Confirmação. opts: {titulo, texto, ok, perigo, motivo:{rotulo,max}}. Resolve null (cancelou) ou {motivo}. */
function confirmar(opts) {
  return new Promise((resolve) => {
    let feito = false;
    const idT = uid("dt"), idM = uid("dm");
    const motivo = opts.motivo ? h("textarea", { id: idM, maxLength: opts.motivo.max, rows: 3 }) : null;
    const dlg = h("dialog", { "aria-labelledby": idT, role: "alertdialog" },
      h("form", { class: "dlg", on: { submit: (e) => { e.preventDefault(); feito = true; resolve({ motivo: motivo ? motivo.value.trim() : "" }); dlg.close(); } } },
        h("header", null, h("h2", { id: idT }, opts.titulo)),
        h("div", { class: "corpo" }, h("p", null, opts.texto),
          motivo ? h("div", { class: "campo" }, h("label", { for: idM }, opts.motivo.rotulo), motivo) : null),
        h("footer", null,
          h("button", { class: "b", type: "button", on: { click: () => dlg.close() } }, "Cancelar"),
          h("button", { class: "b " + (opts.perigo ? "bad" : "pri"), type: "submit" }, opts.ok || "Confirmar"))));
    dlg.addEventListener("close", () => { if (!feito) resolve(null); });
    abrirDialogo(dlg);
    $("footer .b", dlg).focus();
  });
}

// envio: "2015-06-01" = só o mês (junho de 2015); 90 = 1:30
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const dataEnvio = (d) => { const [a, m, di] = String(d).split("-").map(Number); return di === 1 ? MESES[m - 1] + " de " + a : di + " de " + MESES[m - 1] + " de " + a; };
const tempoEnvio = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");

// duração em tempo (3:17 ou 1:02:03) <-> segundos; vazio = null; inválido = NaN (o servidor recusa com a mensagem do campo)
const tempoTexto = (n) => { if (!Number.isFinite(n) || n < 0) return ""; const hh = Math.floor(n / 3600), mm = Math.floor((n % 3600) / 60), ss = n % 60;
  return (hh ? hh + ":" + String(mm).padStart(2, "0") : mm) + ":" + String(ss).padStart(2, "0"); };
function lerTempo(t, nulo) { t = String(t || "").trim(); if (!t) return nulo ? null : undefined;
  let m = /^(\d{1,2}):(\d{1,2}):(\d{2})$/.exec(t); if (m) return +m[1] * 3600 + +m[2] * 60 + +m[3];
  m = /^(\d{1,4}):(\d{2})$/.exec(t); if (m) return +m[1] * 60 + +m[2];
  return /^\d{1,6}$/.test(t) ? +t : NaN; }

/** Imagem do meme (tipo foto): envia do computador (qualquer formato: o navegador converte) ou baixa de um link, com a fonte. ler() = mídia ou null. */
function campoImagemMeme(v0, id, desc) {
  let atual = v0 && v0.caminho ? { ...v0 } : null;
  const prev = h("div", { class: "img-meme-prev" });
  const k = uid("im"), estado = h("p", { class: "mini", role: "status" });
  const link = h("input", { id: k + "l", type: "url", inputmode: "url", maxLength: 1000, placeholder: "https://…/imagem.jpg" });
  const por = h("input", { id: k + "p", type: "text", maxLength: 120, value: norm(atual && atual.credito_por) });
  const curl = h("input", { id: k + "u", type: "url", maxLength: 500, value: norm(atual && atual.credito_url) });
  const pinta = () => trocar(prev, atual ? h("img", { src: "/" + atual.caminho, alt: "Imagem do meme", loading: "lazy" }) : h("span", { class: "mini" }, "Nenhuma imagem ainda."));
  const pronto = (d, origem) => { atual = { tipo: "imagem", caminho: d.caminho, largura: d.largura, altura: d.altura, origem_url: origem || (atual && atual.origem_url) || null }; pinta(); estado.textContent = "Imagem pronta: " + kb(d.bytes || 0) + "."; };
  const envio = botaoEnviarImagem({ perfil: "meme", rotulo: "Enviar do computador", aoEnviar: (d) => pronto(d, null) });
  const usar = h("button", { class: "b peq", type: "button", on: { click: async () => {
    const u = link.value.trim(); if (!/^https?:\/\/\S+$/i.test(u)) { estado.textContent = "Cole o link completo da imagem (começa com http)."; return; }
    usar.disabled = true; estado.textContent = "Baixando e otimizando…";
    const r = await api("POST", "/api/admin/uploads/imagem-link?perfil=meme", { url: u }); usar.disabled = false;
    if (!r.ok) { estado.textContent = msgErro(r); return; } pronto(r.data, u); } } }, "Usar este link");
  pinta();
  const el = h("div", { class: "campo img-meme", id, role: "group", "aria-labelledby": id + "-l", "aria-describedby": desc }, prev,
    h("div", { class: "img-meme-acoes" }, envio.el), h("div", { class: "campo" }, h("label", { for: k + "l" }, "Ou o link da imagem"), h("div", { class: "linha-link" }, link, usar)), estado,
    h("div", { class: "duas" }, h("div", { class: "campo" }, h("label", { for: k + "p" }, "Fonte: quem (opcional)"), por), h("div", { class: "campo" }, h("label", { for: k + "u" }, "Fonte: link (opcional)"), curl)));
  return { el, ler: () => (atual ? { ...atual, tipo: "imagem", credito_por: por.value.trim() || null, credito_url: curl.value.trim() || null, origem_url: atual.origem_url || null, largura: atual.largura ?? null, altura: atual.altura ?? null } : null) };
}

/** Escolha do tipo do meme novo: vídeo ou imagem (cada um mostra só os campos dele). Resolve "video", "foto" ou null. */
function escolherTipoMeme() {
  return new Promise((resolve) => {
    let feito = false; const idT = uid("dt");
    const opc = (v, t, d) => h("button", { class: "tipo-op", type: "button", on: { click: () => { feito = true; resolve(v); dlg.close(); } } }, h("b", null, t), h("small", null, d));
    const dlg = h("dialog", { "aria-labelledby": idT }, h("div", { class: "dlg" }, h("header", null, h("h2", { id: idT }, "Novo meme: é vídeo ou imagem?")),
      h("div", { class: "corpo tipo-esc" }, opc("video", "🎬 Vídeo", "YouTube, TikTok, X ou Instagram"), opc("foto", "🖼️ Imagem", "Foto, print ou montagem (arquivo ou link)")),
      h("footer", null, h("button", { class: "b", type: "button", on: { click: () => dlg.close() } }, "Cancelar"))));
    dlg.addEventListener("close", () => { if (!feito) resolve(null); });
    abrirDialogo(dlg); $(".tipo-op", dlg).focus();
  });
}

/** Data presa ao campo Ano do mesmo formulário: o ano vem de lá sozinho; dia e mês são opcionais (sem dia = só o mês, como no acervo). */
function campoDiaMes(v0, id, desc, anoRef) {
  const [, , m0, d0] = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v0 || "") || [];
  const mes = h("select", { id, "aria-describedby": desc }, h("option", { value: "" }, "Mês (opcional)"), MESES.map((n, i) => h("option", { value: String(i + 1).padStart(2, "0") }, n)));
  const dia = h("select", { "aria-label": "Dia (opcional)", "aria-describedby": desc });
  const ano = h("span", { class: "dm-ano", "aria-live": "polite" });
  const anoAtual = () => { const a = anoRef() && String(anoRef().value || "").trim(); return /^\d{4}$/.test(a) ? a : ""; };
  const dias = () => { const a = +anoAtual() || 2000, m = +mes.value, n = m ? new Date(a, m, 0).getDate() : 31, sel = dia.value;
    dia.replaceChildren(h("option", { value: "" }, "Dia (opcional)"), ...Array.from({ length: n }, (_, i) => h("option", { value: String(i + 1).padStart(2, "0") }, String(i + 1))));
    dia.value = +sel <= n ? sel : ""; dia.disabled = !mes.value; ano.textContent = anoAtual() ? "de " + anoAtual() : "escolha o ano"; };
  if (m0) mes.value = m0;
  dias(); if (d0 && d0 !== "01") dia.value = d0;
  mes.addEventListener("change", dias);
  setTimeout(() => { const a = anoRef(); if (a) a.addEventListener("input", dias); dias(); if (d0 && d0 !== "01") dia.value = d0; }, 0);
  const el = h("div", { class: "diames" }, dia, mes, ano);
  return { el, ler: () => (mes.value && anoAtual() ? anoAtual() + "-" + mes.value + "-" + (dia.value || "01") : null), foco: mes };
}

/** Campo de slug: espaço vira hífen na hora; maiúscula vira minúscula e acento sai (ã → a). O cursor fica no lugar. */
const slugar = (v) => v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[\s_]+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/-{2,}/g, "-");
function ligarSlug(el) {
  el.setAttribute("autocapitalize", "none"); el.setAttribute("autocomplete", "off"); el.spellcheck = false;
  el.addEventListener("input", () => {
    const pos = el.selectionStart, antes = el.value.slice(0, pos), novo = slugar(el.value);
    if (novo === el.value) return;
    el.value = novo; const p = slugar(antes).length; el.setSelectionRange(p, p);
  });
}
/** Formulário em diálogo. campos: [{n,r,t:'texto|area|num|data|sel|lista|midias',ops,max,dica,req,nulo,ro}] */
function formulario({ titulo, intro, campos, valores, ok, salvar, extra, cancelar, espiar, aoAbrir }) {
  valores = valores || {};
  return new Promise((resolve) => {
    let feito = false;
    const idT = uid("dt"), refs = {};
    const geral = h("p", { class: "erro-geral", role: "alert" });
    const corpo = h("div", { class: "corpo" }, intro ? h("p", { class: "mini" }, intro) : null);
    let linhaDupla = null; const ligarDepois = [];
    for (const c of campos) {
      if (c.t === "secao") { linhaDupla = null; corpo.append(h("h3", { class: "secao" }, c.r)); if (c.dica) corpo.append(h("p", { class: "mini secao-d" }, c.dica)); continue; }
      const id = uid("f-" + c.n + "-");
      const erro = h("p", { class: "erro", id: id + "-e" });
      const dicaEl = c.dica ? h("p", { class: "dica", id: id + "-d" }, c.dica) : null;
      let entrada, ler;
      const desc = [dicaEl ? id + "-d" : null, id + "-e"].filter(Boolean).join(" ");
      const v0 = valores[c.n];
      if (c.t === "area") { entrada = h("textarea", { id, maxLength: c.max, value: norm(v0), "aria-describedby": desc, rows: c.rows || 5 }); ler = () => { const v = entrada.value.trim(); return v === "" && c.nulo ? null : v; }; }
      else if (c.t === "sel") { entrada = h("select", { id, value: norm(v0), "aria-describedby": desc, "data-cf18": c.n === "cuidado_tipo" || c.n === "adulto" ? "" : null }, (c.ops || []).map((o) => { const [v, r] = Array.isArray(o) ? o : [o, o]; return h("option", { value: v }, r); })); ler = () => entrada.value; }
      else if (c.t === "num") { entrada = h("input", { id, type: "number", inputmode: "numeric", value: norm(v0), "aria-describedby": desc }); ler = () => (entrada.value.trim() === "" ? (c.nulo ? null : undefined) : Number(entrada.value)); }
      else if (c.t === "data") { entrada = h("input", { id, type: "date", value: norm(v0), "aria-describedby": desc }); ler = () => entrada.value || null; }
      else if (c.t === "diames") { const ed = campoDiaMes(norm(v0), id, desc, () => refs[c.ano || "ano"] && refs[c.ano || "ano"].entrada); entrada = ed.el; ler = ed.ler; }
      else if (c.t === "lista") { entrada = h("input", { id, type: "text", value: (v0 || []).join(", "), "aria-describedby": desc }); ler = () => entrada.value.split(",").map((s) => s.trim()).filter(Boolean); }
      else if (c.t === "meme") { const ed = campoMeme(v0, valores.meme_titulo, id, desc); entrada = ed.el; ler = ed.ler; }
      else if (c.t === "imagemCarta") { const ed = campoImagem(v0, "carta", id, desc); entrada = ed.el; ler = ed.ler; }
      else if (c.t === "midias") { const ed = editorMidias(v0 || [], id, desc); entrada = ed.el; ler = ed.ler; }
      else if (c.t === "tempo") { entrada = h("input", { id, type: "text", maxLength: 9, placeholder: "ex.: 3:17", value: v0 == null || v0 === "" ? "" : tempoTexto(Number(v0)), "aria-describedby": desc }); ler = () => lerTempo(entrada.value, c.nulo); }
      else if (c.t === "imagemMeme") { const ed = campoImagemMeme(v0, id, desc); entrada = ed.el; ler = ed.ler; }
      else if (c.t === "recorteX") { const ed = campoRecorteX(v0, () => refs[c.de], () => refs.vertical, !!valores.video_direto, () => refs.midias, !!valores.tem_capa); entrada = ed.el; ler = ed.ler; ligarDepois.push(ed.ligar); }
      else if (c.t === "duracaoAuto") { const ed = campoDuracaoAuto(v0, () => refs[c.de]); entrada = ed.el; ler = ed.ler; ligarDepois.push(ed.ligar); }
      else if (c.t === "donos") { const ed = campoDonos(v0, id, desc); entrada = ed.el; ler = ed.ler; }
      else if (c.t === "foto") { const ed = campoFoto(v0, id, desc); entrada = ed.el; ler = ed.ler; }
      else if (c.t === "encaixe") { const ed = campoEncaixe(v0, id, desc, () => refs[c.de], () => refs.tipo, valores.nome); entrada = ed.el; ler = ed.ler; ligarDepois.push(ed.ligar); }
      else if (c.t === "versoes") { const ed = campoVersoes(v0 || [], id, desc); entrada = ed.el; ler = ed.ler; }
      else if (c.t === "fotoNota") { const ed = campoFotoNota(v0, id, desc, c); entrada = ed.el; ler = ed.ler; ligarDepois.push(ed.ligar); }
      else if (c.t === "memesNota") { const ed = campoMemesNota(v0 || [], id, desc, c); entrada = ed.el; ler = ed.ler; }
      else if (c.t === "escolha") { const ed = campoEscolha(v0, id, desc, c.ops); entrada = ed.el; ler = ed.ler; }
      else if (c.t === "confirma") { const x = h("input", { type: "checkbox", checked: !!v0, "aria-describedby": desc }); entrada = h("label", { class: "nt-ck", id }, x, h("span", null, c.r)); ler = () => x.checked; }
      else if (c.t === "redes") { const ed = campoRedes(v0 || [], id, desc, () => refs[c.de]); entrada = ed.el; ler = ed.ler; ligarDepois.push(ed.ligar); }
      else if (c.t === "multi") { const ed = campoMulti(v0 || [], c, id, desc); entrada = ed.el; ler = ed.ler; }
      else { entrada = h("input", { id, type: "text", maxLength: c.max, value: norm(v0), disabled: !!c.ro, "aria-describedby": desc }); ler = () => { const v = entrada.value.trim(); return v === "" && c.nulo ? null : v; }; }
      if (c.slug && entrada.tagName === "INPUT") ligarSlug(entrada);
      if (c.req && !["midias", "meme", "imagemCarta", "multi", "imagemMeme", "donos", "foto", "encaixe", "redes", "versoes", "fotoNota", "memesNota", "escolha", "confirma"].includes(c.t)) entrada.setAttribute("aria-required", "true");
      refs[c.n] = { entrada, erro, ler };
      const info = c.info ? c.info(id) : null;
      const bloco = c.t === "confirma" ? h("div", { class: "campo" }, entrada, dicaEl, erro) : c.t === "recorteX" ? h("div", { class: "campo rx-campo", hidden: true }, entrada, erro) : h("div", { class: "campo" }, ["midias", "meme", "imagemCarta", "multi", "imagemMeme", "donos", "foto", "encaixe", "redes", "versoes", "fotoNota", "memesNota", "escolha"].includes(c.t) ? h("span", { class: "rot", id: id + "-l" }, c.r) : h("label", { for: id }, c.r + (c.req ? " (obrigatório)" : "")), info ? info.botao : null, info ? info.painel : null, entrada, dicaEl, erro);
      if (c.caps) { const caps = window.TituloCaps.ligar(entrada, { oque: c.caps }); refs[c.n].caps = () => caps.ruim() && entrada.value.trim() !== norm(v0); } // o título que já estava assim só incomoda se alguém mexer nele
      if (c.so) ligarDepois.push(() => { const t = refs.tipo.entrada, ver = () => { bloco.hidden = t.value !== c.so; }; t.addEventListener("change", ver); ver(); });
      if (c.meia) { if (!linhaDupla) { linhaDupla = h("div", { class: "duas" }); corpo.append(linhaDupla); } linhaDupla.append(bloco); }
      else { linhaDupla = null; corpo.append(bloco); }
    }
    corpo.append(geral);
    ligarDepois.forEach((f) => f()); if (aoAbrir) aoAbrir(refs);
    const salvarBtn = h("button", { class: "b pri", type: "submit" }, ok || "Salvar");
    const dlg = h("dialog", { "aria-labelledby": idT },
      h("form", { class: "dlg", novalidate: true, on: { submit: async (e) => {
        e.preventDefault();
        for (const r of Object.values(refs)) { r.erro.textContent = ""; r.entrada.removeAttribute("aria-invalid"); }
        geral.textContent = "";
        const gritou = Object.values(refs).find((r) => r.caps && r.caps()); if (gritou) { geral.textContent = "Corrija os campos marcados."; gritou.entrada.focus(); return; }
        const v = {}; for (const c of campos) if (refs[c.n]) v[c.n] = refs[c.n].ler();
        salvarBtn.disabled = true;
        const r = await salvar(v);
        salvarBtn.disabled = false;
        if (r && r.ok) { feito = true; resolve(r); dlg.close(); return; }
        if (!r) return;
        const cs = (r.data && r.data.campos) || {}; let primeiro = null;
        for (const [k, m] of Object.entries(cs)) {
          if (refs[k]) { refs[k].erro.textContent = String(m); refs[k].entrada.setAttribute("aria-invalid", "true"); primeiro = primeiro || refs[k].entrada; }
        }
        const soltos = Object.keys(cs).filter((k) => !refs[k]).map((k) => k + ": " + cs[k]);
        const extra = ((r.data && r.data.desconhecidos) || []).length ? "Campos não aceitos: " + r.data.desconhecidos.join(", ") : "";
        geral.textContent = [primeiro ? "Corrija os campos marcados." : msgErro(r), ...soltos, extra].filter(Boolean).join(" ");
        (primeiro && primeiro.focus && primeiro.focus());
      } } },
        h("header", null, h("h2", { id: idT }, titulo)), corpo,
        h("footer", null, extra ? h("button", { class: "b fora", type: "button", on: { click: () => { feito = true; resolve({ extra: true }); dlg.close(); } } }, extra) : null,
          espiar ? h("button", { class: "b fora", type: "button", on: { click: () => { const v = {}; for (const c of campos) if (refs[c.n]) v[c.n] = refs[c.n].ler(); espiar.f(v); } } }, espiar.r) : null,
          h("button", { class: "b", type: "button", on: { click: () => dlg.close() } }, cancelar || "Cancelar"), salvarBtn)));
    dlg.addEventListener("close", () => { if (!feito) resolve(null); corpo.dispatchEvent(new Event("fim")); });
    abrirDialogo(dlg);
    const primeiro = $("input:not([disabled]):not([type=file]),textarea,select", corpo); if (primeiro) primeiro.focus();
  });
}

/** Duração do vídeo do YouTube, sem ninguém digitar: abre o vídeo mudo e fora da tela, pergunta o tempo ao player e fecha. null = não deu
 *  (vídeo que não toca fora do YouTube, sem internet): o meme é salvo sem a duração e a página dele mostra quando o vídeo abrir. */
const DURACAO_YT = new Map();
function duracaoDoYoutube(id) {
  if (DURACAO_YT.has(id)) return DURACAO_YT.get(id);
  const p = new Promise((ok) => {
    const f = h("iframe", { title: "Lendo a duração do vídeo", tabindex: "-1", "aria-hidden": "true", allow: "autoplay; encrypted-media", src: "https://www.youtube-nocookie.com/embed/" + id + "?enablejsapi=1&autoplay=1&mute=1&controls=0&origin=" + encodeURIComponent(location.origin) });
    f.style.cssText = "position:fixed;left:-9999px;top:0;width:320px;height:180px;border:0";
    const fim = (s) => { clearInterval(chama); clearTimeout(limite); removeEventListener("message", ouve); f.remove(); if (!s) DURACAO_YT.delete(id); ok(s); };
    const ouve = (e) => { if (e.source !== f.contentWindow) return; let d; try { d = typeof e.data === "string" ? JSON.parse(e.data) : e.data; } catch { return; }
      if (d && d.event === "onError") return fim(null);
      const s = d && d.info && Number(d.info.duration); if (s > 0 && s <= 86400) fim(Math.round(s)); };
    const chama = setInterval(() => { try { f.contentWindow.postMessage(JSON.stringify({ event: "listening", id, channel: "widget" }), "*"); } catch { /* ainda não abriu */ } }, 250);
    const limite = setTimeout(() => fim(null), 8000);
    addEventListener("message", ouve); document.body.append(f);
  });
  DURACAO_YT.set(id, p); return p;
}
const idDoYoutube = (t) => { t = String(t || "").trim(); const m = /^[\w-]{11}$/.exec(t) || /(?:youtu\.be\/|[?&]v=|\/(?:shorts|embed|live|v)\/)([\w-]{11})(?![\w-])/.exec(t); return m ? m[1] || m[0] : null; };
/** Linha "Duração do vídeo: 3:17 (automática)" embaixo do link; ler() devolve uma promessa com os segundos, null ou undefined (não mexer). */
function campoDuracaoAuto(v0, refLink) {
  const el = h("p", { class: "dica", role: "status", hidden: true }); let ini = null, atual = null, espera = null, pronto = Promise.resolve(undefined);
  const mostra = (t) => { el.textContent = t; el.hidden = !t; };
  const ver = () => { const id = idDoYoutube(refLink().entrada.value); if (id === atual) return; atual = id;
    if (!id) { pronto = Promise.resolve(ini ? null : undefined); return mostra(""); }
    if (id === ini && v0 != null) { pronto = Promise.resolve(undefined); return mostra("Duração do vídeo: " + tempoTexto(Number(v0)) + " (automática)"); }
    mostra("Lendo a duração do vídeo…");
    pronto = duracaoDoYoutube(id).then((s) => { if (atual === id) mostra(s ? "Duração do vídeo: " + tempoTexto(s) + " (automática)" : "Não deu para ler a duração agora. Pode salvar assim: a página do meme mostra quando o vídeo abrir."); return s || (id === ini ? undefined : null); }); };
  return { el, ler: () => { clearTimeout(espera); ver(); return pronto; },
    ligar: () => { const l = el.parentElement.querySelector("label"); if (l) l.remove(); // é só um aviso, não um campo
      ini = idDoYoutube(refLink().entrada.value); atual = undefined; ver(); refLink().entrada.addEventListener("input", () => { clearTimeout(espera); espera = setTimeout(ver, 400); }); } };
}
/** Recorte do vídeo do X (recorte-x.js): aparece sozinho quando o campo do link tem um post do X; em outro link, some e vale null. */
function campoRecorteX(inicial, refLink, refVertical, direto, refMidias, temCapa) {
  // meme do X de antes de dez/2026: o arquivo do vídeo já está guardado e toca direto; o recorte só vale se ele parar de funcionar
  const nota = h("p", { class: "dica", hidden: true }, "Este meme ainda toca o vídeo direto, sem o post do X. O recorte abaixo só vale se um dia o vídeo direto parar.");
  // o X não entrega mais a miniatura (dez/2026): sem uma imagem, o cartão do meme fica só com o ícone
  // a imagem posta aqui entra na lista de imagens do meme (o campo de mídias) e só vale depois de salvar; é opcional
  const capaVer = h("div", { class: "rx-capa-v", hidden: true });
  const porCapa = (d) => { refMidias().entrada.porImagem(d); trocar(capaVer, h("img", { src: "/" + d.caminho, alt: "Miniatura escolhida" }), h("p", { role: "status" }, h("b", null, "Miniatura pronta."), " Falta salvar o meme.")); capaVer.hidden = false; semCapa.hidden = true; };
  const envCapa = botaoEnviarImagem({ perfil: "meme", rotulo: "Escolher imagem", classe: "b peq", aoEnviar: porCapa });
  const semCapa = h("div", { class: "rx-capa", hidden: true }, h("p", null, h("b", null, "Este meme está sem miniatura."), " A miniatura dos vídeos do X não carrega sozinha: o X não manda mais a imagem. Tire um print do vídeo e coloque aqui, ou aperte Ctrl + V com o print copiado."), envCapa.el);
  const colar = (e) => { const f = !semCapa.hidden && [...((e.clipboardData && e.clipboardData.files) || [])].find((x) => /^image\//.test(x.type)); if (f) { e.preventDefault(); envCapa.enviar(f); } };
  const caixa = h("div"), el = h("div", { role: "group" }, nota, semCapa, capaVer, caixa); let ctl = null, idIni = null;
  const ligar = () => {
    const link = refLink() && refLink().entrada; if (!link || !window.RecorteX) return;
    idIni = window.RecorteX.idDoPost(link.value);
    const conferir = () => {
      const id = window.RecorteX.idDoPost(link.value);
      if (ctl && ctl.id === id) return;
      if (ctl) { ctl.destruir(); ctl = null; }
      el.parentNode.hidden = !id; nota.hidden = !(direto && id === idIni);
      const md = refMidias(); semCapa.hidden = !id || !md || (temCapa && id === idIni) || md.ler().some((m) => m.tipo === "imagem");
      if (id) ctl = window.RecorteX.montar(caixa, { url: link.value, valor: id === idIni ? inicial || null : null,
        aoMudar: (v, f) => { const s = f && refVertical() && refVertical().entrada; if (s) s.value = f === "9:16" ? "true" : "false"; } });
    };
    link.addEventListener("input", conferir); conferir(); document.addEventListener("paste", colar);
    el.closest(".corpo").addEventListener("fim", () => { document.removeEventListener("paste", colar); if (ctl) ctl.destruir(); });
  };
  return { el, ligar, ler: () => (ctl ? ctl.ler() : null) };
}
const mesmoCorte = (a, b) => ["y", "h", "H", "x", "w"].every((k) => ((a || {})[k] ?? null) === ((b || {})[k] ?? null));

/** De quem é o meme: personalidades e programas (personalidades.js). valor = { ids, novo }; ler() devolve o mesmo formato. */
function campoDonos(v0, id, desc) {
  const v = v0 || {}, pe = h("div"), pr = h("div");
  const a = Pers.campo(pe, { valor: v.ids || [], rotulo: "Personalidades" });
  const b = Pers.campo(pr, { programa: true, valor: v.ids || [], novo: v.novo || "", rotulo: "Programas" });
  return { el: h("div", { class: "donos", id, role: "group", "aria-labelledby": id + "-l", "aria-describedby": desc, tabindex: "-1" }, pe, pr), ler: () => ({ ids: [...a.ler(), ...b.ler()], novo: b.novo() }) };
}
/** Foto da personalidade ou logo do programa: arquivo do computador ou link. ler() = caminho (midias/…) ou null. */
function campoFoto(v0, id, desc) {
  let atual = v0 || null; const k = uid("ft");
  const prev = h("div", { class: "foto-prev" }), estado = h("p", { class: "mini", role: "status" });
  const pinta = () => trocar(prev, atual ? h("img", { src: "/" + atual, alt: "Imagem atual", loading: "lazy" }) : h("span", { class: "mini" }, "Sem imagem ainda."),
    atual ? h("button", { class: "b bad peq", type: "button", on: { click: () => { atual = null; pinta(); avisar(); } } }, "Remover imagem") : null);
  const avisar = () => el.dispatchEvent(new Event("trocou"));
  const pronto = (d) => { atual = d.caminho; pinta(); avisar(); estado.textContent = "Imagem pronta. Falta salvar."; };
  const link = h("input", { id: k, type: "url", inputmode: "url", maxLength: 1000, placeholder: "https://…/imagem.jpg" });
  const usar = h("button", { class: "b peq", type: "button", on: { click: async () => {
    const u = link.value.trim(); if (!/^https?:\/\/\S+$/i.test(u)) { estado.textContent = "Cole o link completo da imagem (começa com http)."; return; }
    usar.disabled = true; estado.textContent = "Baixando e otimizando…"; const r = await api("POST", "/api/admin/uploads/imagem-link?perfil=meme", { url: u }); usar.disabled = false;
    if (!r.ok) { estado.textContent = msgErro(r); return; } pronto(r.data); } } }, "Usar este link");
  pinta();
  const el = h("div", { class: "campo img-meme", id, role: "group", "aria-labelledby": id + "-l", "aria-describedby": desc }, prev, botaoEnviarImagem({ perfil: "meme", rotulo: "Enviar do computador", aoEnviar: pronto }).el,
    h("div", { class: "campo" }, h("label", { for: k }, "Ou o link da imagem"), h("div", { class: "linha-link" }, link, usar)), estado);
  return { el, ler: () => atual };
}

/** Encaixe da foto na moldura da página: arrastar, zoom, setas. A imagem guardada não é cortada. ler() = { x, y, z } ou null (automático). */
// arco = { m: proporção, aoVer(w, h) }: a moldura da nota de pesar, que fica sempre cheia (sem sobra em volta da foto)
function campoEncaixe(v0, id, desc, refFoto, refTipo, nome, arco) {
  let a = v0 || null, tam = null, pega = null, prog = false;
  const nova = () => h("img", { alt: "", draggable: "false" }), img = nova(), mini = nova(), fundo = nova(), fundoMini = nova(); // fundo: a mesma imagem borrada atrás do logo, como no site
  fundo.className = fundoMini.className = "ps-bl";
  const mold = h("div", { class: "ec-mold", tabindex: "0", role: "group", "aria-label": "Foto na moldura. Setas movem, mais e menos mudam o tamanho." }, img, fundo), moldMini = h("span", { class: "ec-mini" }, mini, fundoMini);
  const zoom = h("input", { type: "range", min: "0", max: "100", step: "0.5", "aria-label": "Tamanho da foto" }), nota = h("p", { class: "mini", role: "status" });
  // parte da moldura que a imagem ocupa quando cabe inteira
  const parte = () => { const m = arco ? arco.m : prog ? 16 / 9 : 1, r = tam ? tam.w / tam.h : m; return { w: Math.min(1, r / m), h: Math.min(1, m / r) }; };
  const cheio = () => { const p = parte(); return Math.max(1 / p.w, 1 / p.h); }, menor = () => (arco ? cheio() : 0.5), maior = () => Math.min(40, cheio() * 5);
  const agora = () => a || { x: 0, y: 0, z: prog && !(tam && Pers.largo(tam.w, tam.h)) ? 1 : cheio() };
  const arr = (n) => Math.round(n * 100) / 100, preso = (n, l) => Math.max(-l, Math.min(l, n));
  function pinta() {
    const v = agora(), css = Pers.encaixe(v); for (const i of [img, mini]) i.style.cssText = css;
    zoom.value = String(100 * Math.log(v.z / menor()) / Math.log(maior() / menor())); zoom.setAttribute("aria-valuetext", Math.round(100 * v.z / cheio()) + "%");
    nota.textContent = a ? "Encaixe escolhido por você. Falta salvar se você mexeu agora." : "Encaixe automático.";
  }
  function poe(x, y, z) {
    if (!tam) return; z = Math.max(menor(), Math.min(maior(), z)); const p = parte(), sobra = (t) => (arco ? Math.max(0, 50 * (t * z - 1)) : 50 * (t * z + 1) - 10);
    a = { x: arr(preso(x, sobra(p.w))), y: arr(preso(y, sobra(p.h))), z: Math.round(z * 1000) / 1000 }; pinta(); // sempre sobra um pedaço da foto à vista
  }
  const tamanho = (z) => { const v = agora(), n = Math.max(menor(), Math.min(maior(), z)), k = n / v.z; poe(v.x * k, v.y * k, n); };
  zoom.addEventListener("input", () => tamanho(menor() * Math.pow(maior() / menor(), zoom.value / 100)));
  mold.addEventListener("wheel", (e) => { e.preventDefault(); tamanho(agora().z * (e.deltaY < 0 ? 1.06 : 1 / 1.06)); }, { passive: false });
  mold.addEventListener("pointerdown", (e) => { if (e.button) return; pega = { x: e.clientX, y: e.clientY, v: agora() }; mold.setPointerCapture(e.pointerId); mold.classList.add("pega"); });
  mold.addEventListener("pointermove", (e) => { if (pega) poe(pega.v.x + 100 * (e.clientX - pega.x) / mold.clientWidth, pega.v.y + 100 * (e.clientY - pega.y) / mold.clientHeight, pega.v.z); });
  for (const f of ["pointerup", "pointercancel"]) mold.addEventListener(f, () => { pega = null; mold.classList.remove("pega"); });
  mold.addEventListener("keydown", (e) => {
    const v = agora(), d = e.shiftKey ? 10 : 2, m = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[e.key];
    if (m) { e.preventDefault(); poe(v.x + m[0], v.y + m[1], v.z); } else if (e.key === "+" || e.key === "=") { e.preventDefault(); tamanho(v.z * 1.06); } else if (e.key === "-") { e.preventDefault(); tamanho(v.z / 1.06); }
  });
  const bt = (t, f) => h("button", { class: "b peq", type: "button", on: { click: f } }, t);
  const el = h("div", { class: "ec", id, role: "group", "aria-labelledby": id + "-l", "aria-describedby": desc }, h("div", { class: "ec-ver" }, mold, arco ? null : h("div", { class: "ec-lado" }, moldMini, h("span", { class: "mini" }, "Nas listas"))),
    h("div", { class: "ec-z" }, h("span", { "aria-hidden": "true" }, "−"), zoom, h("span", { "aria-hidden": "true" }, "+")),
    h("div", { class: "acts" }, arco ? null : [bt("Mostrar inteira", () => poe(0, 0, 1)), bt("Preencher a moldura", () => poe(0, 0, cheio()))], bt("Voltar ao automático", () => { a = null; pinta(); })), nota);
  const ligar = () => {
    const foto = refFoto(), tipo = arco ? h("input") : refTipo().entrada; if (arco) mold.classList.add("arco");
    const forma = () => { prog = tipo.value === "programa"; for (const m of [mold, moldMini]) { m.classList.toggle("prog", prog); m.style.background = prog || !nome ? "" : Pers.cor(nome); } pinta(); }; // o mesmo fundo do site
    const abrir = () => { const c = foto.ler(); el.closest(".campo").hidden = !c; tam = null; if (c) img.src = mini.src = fundo.src = fundoMini.src = "/" + c; };
    img.addEventListener("load", () => { tam = { w: img.naturalWidth || 1, h: img.naturalHeight || 1 }; pinta(); if (arco) arco.aoVer(tam.w, tam.h); });
    foto.entrada.addEventListener("trocou", () => { a = null; abrir(); }); tipo.addEventListener("change", () => { const era = prog; if (era !== (tipo.value === "programa")) a = null; forma(); }); abrir(); forma();
  };
  return { el, ligar, ler: () => a };
}

// ---------- nota de pesar: os campos dela no formulário ----------
let NOTA_PRONTA = null;
/** Carrega a tela da nota (a mesma do site) para a prévia e o texto padrão. null = não deu. */
function carregarNotaPesar() {
  const v = (/[?&]v=([^&]+)/.exec(($('script[src*="seppzone/admin.js"]') || {}).src || "") || [])[1] || "1";
  return NOTA_PRONTA || (NOTA_PRONTA = new Promise((ok, erro) => {
    document.head.append(h("link", { rel: "stylesheet", href: "/nota-pesar.css?v=" + v }));
    const s = h("script", { src: "/nota-pesar.js?v=" + v }); s.onload = () => ok(window.NotaPesar); s.onerror = erro; document.head.append(s);
  }).catch(() => { NOTA_PRONTA = null; return null; }));
}
/** Uma opção entre poucas, lado a lado, sem nenhuma marcada de saída. ler() = valor ou null. */
function campoEscolha(v0, id, desc, ops) {
  const el = h("div", { class: "nt-seg", id, role: "radiogroup", "aria-labelledby": id + "-l", "aria-describedby": desc, tabindex: "-1" }, ops.map(([v, r]) => h("label", null, h("input", { type: "radio", name: id, value: v, checked: v === v0 }), h("span", null, r))));
  return { el, ler: () => { const m = $("input:checked", el); return m ? m.value : null; } };
}
/** Foto da nota: a do cadastro ou outra, no encaixe em arco. ler() = { foto: caminho ou null (a do cadastro), ajuste }. */
function campoFotoNota(v0, id, desc, c) {
  const v = v0 || {}, foto = campoFoto(v.foto || c.cadastro, id + "f", desc), pouca = h("p", { class: "nt-pouca", role: "status", hidden: true });
  const ec = campoEncaixe(v.ajuste || null, id + "a", desc, () => ({ ler: foto.ler, entrada: foto.el }), null, "", { m: 226 / 316, aoVer: (w, a) => { pouca.hidden = w >= 430 && a >= 600; pouca.textContent = "Foto pequena (" + w + " x " + a + "): pode ficar borrada. Prefira uma foto só da pessoa, com pelo menos 600 px de altura."; } });
  foto.el.addEventListener("trocou", () => { pouca.hidden = true; });
  const caixa = h("div", { class: "campo" }, ec.el), el = h("div", { class: "nt-foto", id, role: "group", "aria-labelledby": id + "-l", tabindex: "-1" }, caixa, pouca, h("details", null, h("summary", null, "Usar outra foto"), foto.el));
  return { el, ligar: ec.ligar, ler: () => { const f = foto.ler(); return { foto: f && f !== c.cadastro ? f : null, ajuste: f ? ec.ler() : null }; } };
}
/** Até 4 memes da página da pessoa, na ordem em que foram marcados. ler() = [ids]. */
function campoMemesNota(v0, id, desc, c) {
  const MAX = 4; let ids = v0.filter((i) => c.lista.some((m) => m.id === i)); const conta = h("p", { class: "mini", role: "status" });
  const cx = c.lista.map((m) => { const x = h("input", { type: "checkbox", checked: ids.includes(m.id), on: { change: () => { ids = x.checked ? [...ids, m.id] : ids.filter((i) => i !== m.id); pinta(); } } });
    const capa = m.imagem ? "/" + String(m.imagem).replace(/^\/+/, "") : m.youtube_id ? "https://i.ytimg.com/vi/" + encodeURIComponent(m.youtube_id) + "/mqdefault.jpg" : null;
    return { x, id: m.id, el: h("label", { class: "nt-m" }, x, capa ? h("img", { src: capa, alt: "", loading: "lazy" }) : h("i", { "aria-hidden": "true" }), h("span", null, h("b", null, m.titulo), h("small", null, String(m.ano)))) }; });
  const pinta = () => { conta.textContent = c.lista.length ? ids.length + " de " + Math.min(MAX, c.lista.length) + " escolhidos" : "Esta pessoa ainda não tem memes na página."; for (const k of cx) k.x.disabled = !k.x.checked && ids.length >= MAX; };
  pinta();
  return { el: h("div", { class: "nt-ms", id, role: "group", "aria-labelledby": id + "-l", "aria-describedby": desc, tabindex: "-1" }, conta, h("div", { class: "nt-ml" }, cx.map((k) => k.el))), ler: () => ids.slice() };
}

/** Versões (remixes) de um meme de imagem: várias imagens de uma vez, nome, quem fez e ordem. A original fica no campo da imagem. ler() = mídias. */
const MAX_VERSOES = 99; // com a original, 100 imagens (limite da API)
function campoVersoes(v0, id, desc) {
  const lista = h("ul", { class: "vz" }), estado = h("p", { class: "mini", role: "status" }), linhas = () => [...lista.children];
  const arq = h("input", { type: "file", accept: "image/*", multiple: true, class: "so-leitor", tabindex: "-1", "aria-hidden": "true" });
  const mudou = () => linhas().forEach((l, i) => { l.num.textContent = i + 2; l.subir.disabled = !i; l.nome.setAttribute("aria-label", "Nome da versão " + (i + 2)); l.por.setAttribute("aria-label", "Quem fez a versão " + (i + 2)); });
  function nova(m) {
    const num = h("b", { class: "vz-n" }), nome = h("input", { type: "text", maxLength: 40, value: norm(m.nome), placeholder: "Nome da versão" }), por = h("input", { type: "text", maxLength: 120, value: norm(m.credito_por), placeholder: "Quem fez (opcional)" });
    const subir = h("button", { class: "b peq", type: "button", "aria-label": "Subir", on: { click: () => { const a = li.previousElementSibling; if (a) { a.before(li); mudou(); (subir.disabled ? nome : subir).focus(); } } } }, "↑");
    const li = h("li", null, num, h("img", { src: "/" + m.caminho, alt: "", loading: "lazy" }), nome, por, subir, h("button", { class: "b bad peq", type: "button", "aria-label": "Tirar", on: { click: () => { li.remove(); mudou(); escolher.focus(); } } }, "×"));
    Object.assign(li, { num, nome, por, subir, ler: () => { const { id: _i, ...x } = m; return { ...x, tipo: "imagem", nome: nome.value.trim() || null, credito_por: por.value.trim() || null }; } });
    lista.append(li); mudou(); return li;
  }
  async function enviar(arquivos) {
    let primeira = null, falhas = 0; const cabem = MAX_VERSOES - linhas().length, L = arquivos.slice(0, Math.max(0, cabem));
    escolher.disabled = true;
    for (const [i, a] of L.entries()) {
      estado.textContent = "Enviando " + (i + 1) + " de " + L.length + "…";
      const r = await enviarImagem(a, "meme"); if (!r.ok) { falhas++; aviso(a.name + ": " + msgErro(r), "erro"); continue; }
      const l = nova({ caminho: r.data.caminho, largura: r.data.largura ?? null, altura: r.data.altura ?? null }); primeira = primeira || l;
    }
    escolher.disabled = false; estado.textContent = (L.length - falhas) + (L.length - falhas === 1 ? " imagem pronta." : " imagens prontas.") + " Falta salvar." + (arquivos.length > L.length ? " O limite é " + (MAX_VERSOES + 1) + " imagens por meme." : "");
    if (primeira) primeira.nome.focus();
  }
  const escolher = h("button", { class: "b", type: "button", on: { click: () => arq.click() } }, "Escolher imagens");
  arq.addEventListener("change", () => { const L = [...arq.files]; arq.value = ""; if (L.length) enviar(L); });
  const solta = h("div", { class: "vz-a" }, escolher, h("span", null, "ou arraste várias de uma vez para cá"), arq);
  for (const e of ["dragenter", "dragover"]) solta.addEventListener(e, (x) => { x.preventDefault(); solta.classList.add("on"); });
  for (const e of ["dragleave", "drop"]) solta.addEventListener(e, (x) => { x.preventDefault(); solta.classList.remove("on"); });
  solta.addEventListener("drop", (x) => { const L = [...((x.dataTransfer && x.dataTransfer.files) || [])]; if (L.length && !escolher.disabled) enviar(L); });
  v0.forEach(nova);
  return { el: h("div", { id, role: "group", "aria-labelledby": id + "-l", "aria-describedby": desc, tabindex: "-1" }, lista, solta, estado), ler: () => linhas().map((l) => l.ler()) };
}

/** Redes sociais oficiais (redes-sociais.js): uma linha por rede, com a rede, o link, subir e tirar. Personagem não tem. ler() = [{ rede, url }]. */
function campoRedes(v0, id, desc, refTipo) {
  const lista = h("ul", { class: "rd-lista" }), opcoes = h("div", { class: "rd-ops" }), k = uid("rd"), estado = h("p", { class: "mini", role: "status" });
  const svg = (rede) => { const s = h("span", { class: "rd-ic", "aria-hidden": "true" }); s.innerHTML = Redes.icone(rede); s.style.setProperty("--c", Redes.LISTA[rede].cor); return s; };
  const linhas = () => [...lista.children];
  function mudou() {
    const usadas = linhas().map((l) => l.ler().rede);
    trocar(opcoes, Object.entries(Redes.LISTA).filter(([r]) => !usadas.includes(r)).map(([r, x]) => h("button", { class: "rd-op", type: "button", on: { click: () => { const l = nova(r, ""); mudou(); l.campo.focus(); } } }, svg(r), x.nome)));
    linhas().forEach((l, i) => { l.subir.disabled = !i; });
  }
  function nova(rede, url) {
    const ic = h("span", { class: "rd-ic-cx" }), aviso = h("p", { class: "erro", id: uid("rde") });
    const sel = h("select", { "aria-label": "Rede" }, Object.entries(Redes.LISTA).map(([r, x]) => h("option", { value: r }, x.nome)));
    const campo = h("input", { type: "url", inputmode: "url", maxLength: 300, value: url, "aria-label": "Link do perfil", "aria-describedby": aviso.id, placeholder: "https://" + (Redes.LISTA[rede].hosts[0] || "site.com") + "/…" });
    const subir = h("button", { class: "b peq", type: "button", "aria-label": "Subir", on: { click: () => { const a = li.previousElementSibling; if (a) { a.before(li); mudou(); (subir.disabled ? campo : subir).focus(); } } } }, "↑");
    const tirar = h("button", { class: "b bad peq", type: "button", "aria-label": "Tirar", on: { click: () => { li.remove(); mudou(); colar.focus(); } } }, "×");
    const li = h("li", null, ic, sel, campo, subir, tirar, aviso);
    const conferir = () => {
      trocar(ic, svg(sel.value)); const u = campo.value.trim(), ok = !u || Redes.serve(sel.value, u);
      aviso.textContent = ok ? "" : Redes.reconhecer(u) ? "Esse link não é da rede escolhida (" + Redes.LISTA[sel.value].nome + ")." : "Cole o link completo (começa com https://).";
      if (ok) campo.removeAttribute("aria-invalid"); else campo.setAttribute("aria-invalid", "true");
    };
    sel.value = rede; sel.addEventListener("change", () => { conferir(); mudou(); }); campo.addEventListener("change", conferir);
    Object.assign(li, { campo, subir, ler: () => ({ rede: sel.value, url: campo.value.trim() }) });
    lista.append(li); conferir(); return li;
  }
  const colar = h("input", { id: k, type: "url", inputmode: "url", maxLength: 300, placeholder: "https://…" });
  const usar = () => {
    const u = colar.value.trim(), rede = Redes.reconhecer(u);
    if (!rede) { estado.textContent = "Cole o link completo do perfil (começa com https://)."; return; }
    nova(rede, u); mudou(); colar.value = ""; estado.textContent = Redes.LISTA[rede].nome + " entrou na lista. Falta salvar."; colar.focus();
  };
  colar.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); usar(); } });
  v0.forEach((r) => { if (Object.hasOwn(Redes.LISTA, r.rede)) nova(r.rede, r.url); }); mudou();
  const el = h("div", { class: "rd", id, role: "group", "aria-labelledby": id + "-l", "aria-describedby": desc, tabindex: "-1" }, lista,
    h("div", { class: "rd-mais" }, h("label", { for: k }, "Adicionar: cole o link do perfil"), h("div", { class: "linha-link" }, colar, h("button", { class: "b peq", type: "button", on: { click: usar } }, "Adicionar")), estado,
      h("p", { class: "mini" }, "Ou escolha a rede:"), opcoes));
  const ligar = () => { const t = refTipo().entrada, ver = () => { el.closest(".campo").hidden = t.value === "personagem"; }; t.addEventListener("change", ver); ver(); };
  // linha sem link não é gravada; link colado sem clicar em Adicionar entra junto
  return { el, ligar, ler: () => { if (Redes.reconhecer(colar.value)) usar(); return linhas().map((l) => l.ler()).filter((r) => r.url); } };
}

/** Várias escolhas (caixas de marcar), com botão opcional para criar uma opção nova (c.criar: async () => nome | null). */
function campoMulti(inicial, c, id, desc) {
  const marcados = new Set(inicial);
  const caixas = h("div", { class: "multi-ops" });
  const opcao = (nome, marcar) => {
    const k = uid(id + "-o");
    const cb = h("input", { id: k, type: "checkbox", value: nome }); cb.checked = marcar || marcados.has(nome);
    caixas.append(h("label", { class: "multi-op", for: k }, cb, ICONES_CAT[nome] ? icone(nome) : null, h("span", null, nome)));
    return cb;
  };
  (c.ops || []).forEach((o) => opcao(o));
  const novo = c.criar ? h("button", { class: "b peq", type: "button", on: { click: async () => {
    const nome = await c.criar(); if (!nome) return;
    const ja = [...caixas.querySelectorAll("input")].find((x) => x.value === nome);
    (ja || opcao(nome, true)).checked = true; (ja || caixas.lastElementChild.querySelector("input")).focus();
  } } }, c.rotCriar || "Criar nova") : null;
  const el = h("div", { class: "multi", role: "group", "aria-labelledby": id + "-l", "aria-describedby": desc }, caixas, novo);
  return { el, ler: () => [...caixas.querySelectorAll("input:checked")].map((x) => x.value) };
}

/** Nova categoria pelo formulário de meme: cria na API e põe na lista da categoria principal também. */
async function criarCategoria() {
  const r = await formulario({ titulo: "Nova categoria", ok: "Criar categoria",
    campos: [{ n: "nome", r: "Nome", t: "texto", req: true, max: 40 }, { n: "emoji", r: "Emoji (opcional)", t: "texto", nulo: true, max: 16 }],
    salvar: (v) => { const corpo = { nome: v.nome }; if (v.emoji) corpo.emoji = v.emoji; return api("POST", "/api/admin/categorias", corpo); } });
  if (!r) return null;
  const nome = r.data.categoria.nome;
  if (categorias && !categorias.includes(nome)) categorias.push(nome);
  document.querySelectorAll('select[id^="f-categoria-"]').forEach((sel) => { if (![...sel.options].some((o) => o.value === nome)) sel.append(h("option", { value: nome }, nome)); });
  aviso("Categoria \"" + nome + "\" criada.", "ok");
  return nome;
}

function editorMidias(inicial, id, desc) {
  const raiz = h("div", { class: "campo", role: "group", "aria-labelledby": id + "-l", "aria-describedby": desc });
  const lista = h("div", { class: "campo" }); const linhas = [];
  function nova(m) {
    m = m || {};
    const k = uid("m");
    const f = (nome, rot, val, max) => { const e = h("input", { id: k + nome, type: "text", maxLength: max, value: norm(val) }); return [e, h("div", { class: "campo" }, h("label", { for: k + nome }, rot), e)]; };
    const legado = m.tipo === "video_arquivo";
    const tipo = h("select", { id: k + "t", value: m.tipo || "imagem", disabled: !legado }, h("option", { value: "imagem" }, "Imagem"), legado ? h("option", { value: "video_arquivo" }, "Vídeo (arquivo antigo)") : null);
    const [cam, camB] = f("c", "Caminho no site (preenchido ao enviar a imagem)", m.caminho, 200);
    const [ori, oriB] = f("o", "Link de origem (opcional)", m.origem_url, 500);
    const [cpor, cporB] = f("p", "Crédito: quem (opcional)", m.credito_por, 120);
    const [curl, curlB] = f("u", "Crédito: link (opcional)", m.credito_url, 500);
    const larg = h("input", { id: k + "w", type: "number", inputmode: "numeric", value: norm(m.largura) });
    const alt = h("input", { id: k + "a", type: "number", inputmode: "numeric", value: norm(m.altura) });
    const envio = botaoEnviarImagem({ perfil: "meme", rotulo: "Enviar imagem do computador", aoEnviar: (d) => { cam.value = d.caminho; larg.value = d.largura; alt.value = d.altura; } });
    const el = h("div", { class: "midia" },
      h("div", { class: "duas" }, h("div", { class: "campo" }, h("label", { for: k + "t" }, "Tipo"), tipo), camB),
      legado ? null : envio.el,
      oriB, h("div", { class: "duas" }, cporB, curlB),
      h("div", { class: "duas" }, h("div", { class: "campo" }, h("label", { for: k + "w" }, "Largura (px)"), larg), h("div", { class: "campo" }, h("label", { for: k + "a" }, "Altura (px)"), alt)),
      h("div", null, h("button", { class: "b bad peq", type: "button", on: { click: () => { el.remove(); linhas.splice(linhas.indexOf(l), 1); } } }, "Remover esta mídia")));
    const nul = (e) => (e.value.trim() === "" ? null : e.value.trim());
    const l = { el, ler: () => ({ tipo: tipo.value, caminho: cam.value.trim(), origem_url: nul(ori), credito_por: nul(cpor), credito_url: nul(curl), largura: larg.value.trim() === "" ? null : Number(larg.value), altura: alt.value.trim() === "" ? null : Number(alt.value) }) };
    linhas.push(l); lista.append(el); return l;
  }
  inicial.forEach(nova);
  raiz.porImagem = (d) => nova({ tipo: "imagem", caminho: d.caminho, largura: d.largura, altura: d.altura }); // miniatura posta na caixa do vídeo do X
  raiz.append(lista, h("div", null, h("button", { class: "b peq", type: "button", on: { click: () => nova().el.querySelector("input").focus() } }, "Adicionar mídia")));
  return { el: raiz, ler: () => linhas.map((l) => l.ler()) };
}

// ---------- upload de imagem (vai para o S3, otimizada pelo servidor) ----------
const TIPOS_IMAGEM = ["image/jpeg", "image/png", "image/webp"];
const MAX_UPLOAD_MB = 10;
const kb = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1).replace(".", ",") + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");

async function paraWebpAdm(f) {
  const bmp = await createImageBitmap(f), k = Math.min(1, 2400 / Math.max(bmp.width, bmp.height)), c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k)); c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  const b = await new Promise((ok) => c.toBlob(ok, "image/webp", 0.9)); if (!b) throw new Error("sem blob"); return b;
}
/** Valida no navegador e envia o arquivo; resolve { ok, data } como api(). Vídeo, GIF e SVG nunca saem do navegador. */
async function enviarImagem(arquivo, perfil) {
  if (!arquivo) return { ok: false, status: 0, data: { erro: "Escolha um arquivo." } };
  if (!TIPOS_IMAGEM.includes(arquivo.type) && /^image\//.test(arquivo.type) && !/svg/.test(arquivo.type)) {
    // outros formatos de imagem (gif, heic, avif, bmp…): o navegador converte para WebP antes de enviar
    try { arquivo = await paraWebpAdm(arquivo); } catch (e) { return { ok: false, status: 415, data: { erro: "Não consegui abrir essa imagem. Tente salvar como JPG ou PNG." } }; }
  }
  if (!TIPOS_IMAGEM.includes(arquivo.type)) {
    const video = /^video\//.test(arquivo.type);
    return { ok: false, status: 415, data: { erro: video ? "Vídeo não pode ser enviado: use o link do YouTube no campo do vídeo." : "Só imagens jpeg, png ou webp (GIF e SVG não são aceitos)." } };
  }
  if (arquivo.size > MAX_UPLOAD_MB * 1048576) return { ok: false, status: 413, data: { erro: "A imagem passa de " + MAX_UPLOAD_MB + " MB." } };
  let r;
  try {
    r = await fetch("/api/admin/uploads/imagem?perfil=" + encodeURIComponent(perfil), { method: "POST", credentials: "same-origin", headers: { "X-CSRF": (eu && eu.csrf) || "", "Content-Type": arquivo.type }, body: arquivo });
  } catch (e) { return { ok: false, status: 0, data: {} }; }
  let data = null; try { data = await r.json(); } catch (e) { /* sem corpo JSON */ }
  if (r.status === 401) sessaoExpirou();
  return { ok: r.ok, status: r.status, data: data || {} };
}

/** Botão + seletor de arquivo. aoEnviar(dados) recebe a resposta do servidor. Devolve { el, botao }. */
function botaoEnviarImagem({ perfil, rotulo, aoEnviar, classe }) {
  const id = uid("up");
  const entrada = h("input", { id, type: "file", accept: "image/*", class: "so-leitor", tabindex: "-1", "aria-hidden": "true" });
  const estado = h("span", { class: "mini", role: "status" });
  const botao = h("button", { class: classe || "b peq", type: "button", on: { click: () => entrada.click() } }, rotulo || "Enviar imagem");
  const enviar = async (arq) => {
    if (!arq || botao.disabled) return;
    botao.disabled = true; estado.textContent = "Enviando e otimizando…";
    const r = await enviarImagem(arq, perfil);
    botao.disabled = false;
    if (!r.ok) { estado.textContent = ""; aviso(msgErro(r), "erro"); return; }
    estado.textContent = "Pronta: " + kb(r.data.bytes) + " (original " + kb(r.data.bytes_original) + ")";
    aoEnviar(r.data);
  };
  entrada.addEventListener("change", () => { const arq = entrada.files && entrada.files[0]; entrada.value = ""; enviar(arq); });
  return { el: h("span", { class: "up-linha" }, botao, entrada, estado), botao, enviar };
}

/** Campo de imagem da carta: mostra a arte atual, envia outra ou remove. ler() devolve o caminho (midias/...) ou null. */
function campoImagem(valorInicial, perfil, id, desc) {
  let atual = valorInicial || null;
  const prev = h("div", { class: "preview" });
  function pinta() {
    trocar(prev, atual ? h("img", { src: "/" + atual, alt: "Arte atual", width: 96, height: 128, loading: "lazy" }) : h("span", { class: "mini" }, "Sem imagem."),
      atual ? h("button", { class: "b bad peq", type: "button", on: { click: () => { atual = null; pinta(); } } }, "Remover imagem") : null);
  }
  const envio = botaoEnviarImagem({ perfil, rotulo: atual ? "Trocar imagem" : "Enviar imagem", aoEnviar: (d) => { atual = d.caminho; pinta(); } });
  pinta();
  const raiz = h("div", { class: "campo", id, role: "group", "aria-describedby": desc, "aria-label": "Imagem" }, prev, envio.el);
  return { el: raiz, ler: () => atual };
}

/** Busca de meme com lista de resultados (combobox): digite parte do título; escolha com clique ou setas + Enter. ler() = id ou null. */
function campoMeme(idInicial, tituloInicial, id, desc) {
  let escolhido = idInicial ? { id: idInicial, titulo: tituloInicial || idInicial } : null, timer = null, aba = 0;
  const entrada = h("input", { id, type: "search", role: "combobox", "aria-autocomplete": "list", "aria-expanded": "false", "aria-controls": id + "-lb", autocomplete: "off", maxLength: 60, placeholder: "Digite parte do título do meme…", "aria-describedby": desc });
  const lista = h("ul", { id: id + "-lb", class: "pick-lista", role: "listbox", hidden: true });
  const atual = h("div", { class: "pick-atual", role: "status" });
  function pintaAtual() {
    trocar(atual, escolhido
      ? [h("span", { class: "chip info" }, "Ligado a: " + escolhido.titulo), h("span", { class: "chip cod" }, escolhido.id), h("button", { class: "b peq", type: "button", on: { click: () => { escolhido = null; pintaAtual(); entrada.focus(); } } }, "Desligar do meme")]
      : h("span", { class: "mini" }, "Sem meme ligado."));
  }
  function fecha() { lista.hidden = true; entrada.setAttribute("aria-expanded", "false"); entrada.removeAttribute("aria-activedescendant"); }
  function escolhe(m) { escolhido = { id: m.id, titulo: m.titulo }; entrada.value = ""; fecha(); pintaAtual(); }
  const opcoes = () => [...lista.querySelectorAll("[role=option]")];
  function marca(i) { opcoes().forEach((o, k) => o.setAttribute("aria-selected", String(k === i))); const o = opcoes()[i]; if (o) { entrada.setAttribute("aria-activedescendant", o.id); o.scrollIntoView({ block: "nearest" }); } }
  async function busca() {
    const t = entrada.value.trim();
    if (t.length < 2) { fecha(); return; }
    const minha = ++aba;
    trocar(lista, h("li", { class: "pick-st", role: "presentation" }, "Buscando…")); lista.hidden = false; entrada.setAttribute("aria-expanded", "true");
    const r = await api("GET", "/api/admin/memes?" + new URLSearchParams({ busca: t, limite: "8" }));
    if (minha !== aba) return;
    if (!r.ok) { trocar(lista, h("li", { class: "pick-st", role: "presentation" }, msgErro(r))); return; }
    const itens = r.data.itens || [];
    if (!itens.length) { trocar(lista, h("li", { class: "pick-st", role: "presentation" }, "Nenhum meme com “" + t + "”.")); return; }
    trocar(lista, itens.map((m, i) => h("li", { id: id + "-o" + i, role: "option", "aria-selected": "false", class: "pick-op", on: { mousedown: (e) => e.preventDefault(), click: () => escolhe(m) } },
      h("b", null, m.titulo), h("span", { class: "mini" }, m.ano + " · " + m.categoria + (m.status !== "publicado" ? " · " + (STATUS_MEME[m.status] || m.status) : "") + " · " + m.id))));
    marca(0);
  }
  entrada.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(busca, 250); });
  entrada.addEventListener("blur", () => setTimeout(fecha, 150));
  entrada.addEventListener("keydown", (e) => {
    const ops = opcoes(); const i = ops.findIndex((o) => o.getAttribute("aria-selected") === "true");
    if (e.key === "ArrowDown" && ops.length) { e.preventDefault(); marca((i + 1) % ops.length); }
    else if (e.key === "ArrowUp" && ops.length) { e.preventDefault(); marca((i - 1 + ops.length) % ops.length); }
    else if (e.key === "Enter" && !lista.hidden && ops[i]) { e.preventDefault(); e.stopPropagation(); ops[i].click(); }
    else if (e.key === "Escape" && !lista.hidden) { e.stopPropagation(); fecha(); }
  });
  pintaAtual();
  return { el: h("div", { class: "campo pick" }, atual, entrada, lista), ler: () => (escolhido ? escolhido.id : null), entrada };
}

// ---------- lista paginada (cursor ou offset) ----------
function listaPaginada(box, { buscar, desenhar, vazio: txtVazio, resumo }) {
  let cursor = null, ul = null, resumoEl = null, mais = null, ocupado = false;
  async function carregar(reset) {
    if (ocupado) return; ocupado = true;
    if (reset) { cursor = null; trocar(box, carregando()); } else mais.disabled = true;
    const r = await buscar(cursor);
    ocupado = false;
    if (!r.ok) { if (reset) trocar(box, erroEstado(msgErro(r), () => carregar(true))); else { mais.disabled = false; aviso(msgErro(r), "erro"); } return; }
    if (reset) {
      if (!r.itens.length) { trocar(box, vazio(txtVazio)); return; }
      ul = h("ul", { class: "lista" }); resumoEl = h("p", { class: "mini", role: "status" });
      mais = h("button", { class: "b", type: "button", on: { click: () => carregar(false) } }, "Carregar mais");
      trocar(box, resumoEl, ul, h("div", { class: "pager" }, mais));
    }
    r.itens.forEach((i) => ul.append(desenhar(i)));
    cursor = r.proximo;
    mais.parentNode.hidden = cursor == null; mais.disabled = false;
    resumoEl.textContent = resumo ? resumo(r, ul.children.length) : ul.children.length + " itens carregados.";
  }
  carregar(true);
  return { recarregar: () => carregar(true) };
}

// ---------- quem alterou: "Última alteração: fulano · quando" em tudo que se edita no painel ----------
// autoria("memes:nyan-cat") devolve a linha; os pedidos da tela saem juntos (GET /api/admin/historico?alvos=…). Clicar mostra o histórico.
const ACAO_ROT = { "meme.criar": "Criou o meme", "meme.editar": "Editou o meme", "tweet.criar": "Colocou o tweet", "tweet.editar": "Editou o tweet", "tweet.apagar": "Apagou o tweet", "link.direto": "Trocou o link", "carta.criar": "Criou a carta", "carta.editar": "Editou a carta", "carta.arte_aprovar": "Aprovou uma arte", "carta.arte_rejeitar": "Recusou uma arte",
  "colecao.editar": "Editou a coleção", "era.editar": "Editou a era", "memepedia.direto": "Escreveu na Memepédia", "memepedia.moderar": "Moderou um texto da Memepédia", "memepedia.restaurar": "Restaurou um texto da Memepédia",
  "personalidade.criar": "Criou a página", "personalidade.editar": "Editou a página", "personalidade.memes": "Mudou os memes da página", "personalidade.moderar": "Moderou um texto", "personalidade.texto": "Escreveu um texto", "personalidade.nota": "Mexeu na nota de pesar",
  "sobre.editar": "Editou o Sobre", "sobre.restaurar": "Restaurou uma versão", "texto.editar": "Editou o texto", "texto.restaurar": "Restaurou uma versão", "usuario.papel": "Mudou o papel", "usuario.banir": "Baniu", "usuario.desbanir": "Desbaniu", "usuario.moderacao_bloquear": "Pausou a moderação", "usuario.moderacao_liberar": "Devolveu a moderação" };
let autoriaFila = [], autoriaT = 0;
function autoria(alvo, nome) {
  const el = h("p", { class: "mini autoria", hidden: true });
  autoriaFila.push({ el, alvo, nome }); clearTimeout(autoriaT); autoriaT = setTimeout(pedirAutoria, 30);
  return el;
}
async function pedirAutoria() {
  const lote = autoriaFila; autoriaFila = [];
  const alvos = [...new Set(lote.map((x) => x.alvo))];
  for (let i = 0; i < alvos.length; i += 60) {
    const parte = alvos.slice(i, i + 60), r = await api("GET", "/api/admin/historico?alvos=" + encodeURIComponent(parte.join(",")));
    if (!r.ok || !r.data || !r.data.ultimas) continue;
    for (const x of lote) { const u = parte.includes(x.alvo) && r.data.ultimas[x.alvo]; if (!u) continue;
      trocar(x.el, "Última alteração: ", h("b", null, u.quem), " · " + quando(u.criado_em) + " ", h("button", { class: "autoria-b", type: "button", "aria-label": "Ver o histórico de " + (x.nome || x.alvo), on: { click: () => verHistorico(x.alvo, x.nome) } }, "Ver histórico"));
      x.el.hidden = false; }
  }
}
async function verHistorico(alvo, nome) {
  const idH = uid("hh"), corpo = h("div", { class: "corpo" }, carregando("Carregando o histórico…"));
  const dlg = h("dialog", { "aria-labelledby": idH }, h("div", { class: "dlg" }, h("header", null, h("h2", { id: idH }, "Quem alterou: " + (nome || alvo))), corpo,
    h("footer", null, h("button", { class: "b pri", type: "button", on: { click: () => dlg.close() } }, "Fechar"))));
  abrirDialogo(dlg);
  const r = await api("GET", "/api/admin/historico?alvo=" + encodeURIComponent(alvo));
  if (!r.ok) return trocar(corpo, h("p", { class: "erro" }, msgErro(r)));
  const it = r.data.itens || [];
  trocar(corpo, it.length ? h("ol", { class: "lista hist-l" }, it.map((l) => h("li", { class: "item" },
    h("div", { class: "item-h" }, h("h3", null, l.quem), h("span", { class: "mini" }, quando(l.criado_em))), h("p", { class: "txt" }, ACAO_ROT[l.acao] || l.acao), detalheLinhas(l.detalhe)))) : vazio("Nada registrado ainda."));
}

// ---------- navegação por abas (sidebar agrupada) ----------
const ABAS = [
  { id: "visao", nome: "Visão geral", grupo: null, papeis: ["admin"], montar: abaVisao, sempre: true },
  { id: "moderacao", nome: "Moderação", grupo: "Moderação", papeis: ["patente", "moderador", "admin"], montar: abaMod, sempre: true },
  { id: "memepedia", nome: "Memepédia", grupo: "Moderação", papeis: ["moderador", "admin"], montar: abaMemepedia },
  { id: "personalidades", nome: "Personalidades e programas", grupo: "Moderação", papeis: ["moderador", "admin"], montar: abaPersonalidades },
  { id: "memes", nome: "Memes", grupo: "Acervo", papeis: ["admin"], montar: abaMemes },
  { id: "cartas", nome: "Cartas e coleções", grupo: "Acervo", papeis: ["admin"], montar: abaCartas },
  { id: "eras", nome: "Eras", grupo: "Acervo", papeis: ["admin"], montar: abaEras },
  { id: "sobre", nome: "Sobre e Aviso legal", grupo: "Acervo", papeis: ["admin"], montar: abaTextos },
  { id: "usuarios", nome: "Usuários", grupo: "Pessoas", papeis: ["admin"], montar: abaUsuarios },
  { id: "comunidade", nome: "Comunidade", grupo: "Pessoas", papeis: ["admin"], montar: abaComunidade },
  { id: "erros", nome: "Erros do site", grupo: "Sistema", papeis: ["admin"], montar: abaErros },
  { id: "mudancas", nome: "Mudanças do site", grupo: "Sistema", papeis: ["admin"], montar: abaMudancas },
  { id: "log", nome: "Log", grupo: "Sistema", papeis: ["admin"], montar: abaLog },
  { id: "mcp", nome: "MCP", grupo: "Sistema", papeis: ["admin"], montar: abaMcp }
];
// ícones fixos do próprio código (nunca dado da API): traço 24x24 com currentColor
const ICONES = {
  visao: "M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z",
  moderacao: "M12 3v18M5 7h14M7 7l-3 7a3 3 0 0 0 6 0zM17 7l-3 7a3 3 0 0 0 6 0zM8 21h8",
  memepedia: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M9 8h6",
  personalidades: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 12-5M14 12h8v7h-8zM16 9l2 3 2-3",
  memes: "M3 6h18v13H3zM3 6l3-3h12l3 3M8 12l3 2-3 2z",
  cartas: "M7 4h9a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 9h6M9 13h6",
  eras: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
  sobre: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v6M12 7.6v.4",
  erros: "M12 3 2 20h20zM12 10v4M12 17v.5",
  usuarios: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 4a4 4 0 0 1 0 7M22 21a7 7 0 0 0-4-6",
  comunidade: "M4 5h16v11H9l-5 4zM8 9h8M8 12h5",
  mudancas: "M4 6h10M4 12h10M4 18h7M18 3l1.2 2.3L21.5 6.5 19.2 7.7 18 10l-1.2-2.3-2.3-1.2 2.3-1.2z",
  log: "M6 3h12v18H6zM9 8h6M9 12h6M9 16h4",
  mcp: "M8 15a4 4 0 1 1 3.9-5H22v4h-3v3h-3v-3h-4.1A4 4 0 0 1 8 15z"
};
// ícones das categorias (os mesmos do site: CAT_IC e ICONS em common.js)
const ICONES_CAT = {
  "Vídeos": "M5.5 5.5h13a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-13a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2ZM3.5 9h17M3.5 15h17M8 5.5v3.5M8 15v3.5M16 5.5v3.5M16 15v3.5",
  "TV": "M5.5 6.5h13a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-13a2 2 0 0 1 -2 -2v-8a2 2 0 0 1 2 -2ZM8.5 3 12 6.5 15.5 3M8 21h8",
  "Música": "M9 18V5.5l11-2V16M4 18a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0M15 16a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0",
  "Cultura": "M3.5 12a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0 -17 0M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5Z",
  "Zoeira": "M3.5 12a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0 -17 0M8 14.5a4.5 4.5 0 0 0 8 0ZM8.5 9.5l1.5 1M15.5 9.5l-1.5 1",
  "Imagens": "M4 8.5h3l1.5-2.5h7L17 8.5h3v11H4zM8.5 13.5a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0",
  "Esportes": "M3.5 12a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0 -17 0M12 7.5l3.5 2.6-1.3 4.1H9.8L8.5 10.1 12 7.5ZM12 3.5v4M15.5 10.1l4.5-1.4M14.2 14.2l2.6 3.8M9.8 14.2l-2.6 3.8M8.5 10.1 4 8.7",
  "LGBTQIAPN+": "M5 21.5v-18M5 4.6c2.6-1.4 4.8-1 7 0s4.4 1.4 7.5 0v10.2c-3.1 1.4-5.3 1-7.5 0s-4.4-1.4-7 0M5 8c2.6-1.4 4.8-1 7 0s4.4 1.4 7.5 0M5 11.4c2.6-1.4 4.8-1 7 0s4.4 1.4 7.5 0",
  "Política": "M10.2 19.5V3.5M13.8 19.5V3.5M1.9 19.5a3.1 3.1 0 0 1 6.2 0M15.9 15.6h6.2a3.1 3.1 0 0 1-6.2 0ZM1.5 19.5h21",
  "Games": "M7.4 7h9.2a4.9 4.9 0 0 1 4.8 3.9l1 4.9a2.6 2.6 0 0 1-4.6 2.2L15.6 15.2H8.4l-2.2 2.8a2.6 2.6 0 0 1-4.6-2.2l1-4.9A4.9 4.9 0 0 1 7.4 7ZM8 9v4M6 11h4M15.3 11.9h.01M17.6 10.2h.01"
};
function icone(nome) {
  const NS = "http://www.w3.org/2000/svg";
  const s = document.createElementNS(NS, "svg");
  s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false"); s.setAttribute("class", "ico");
  const p = document.createElementNS(NS, "path"); p.setAttribute("d", ICONES[nome] || ICONES_CAT[nome] || ""); s.append(p); return s;
}

function painel() {
  const visiveis = ABAS.filter((a) => a.papeis.includes(papelPainel()));
  const tabs = h("div", { class: "tabs", role: "tablist", "aria-orientation": "vertical", "aria-label": "Seções do painel" });
  const paineis = h("div");
  const mapa = {};
  let grupoAtual, caixa = null;
  for (const a of visiveis) {
    if (!caixa || a.grupo !== grupoAtual) {
      grupoAtual = a.grupo;
      caixa = h("div", { class: "nav-grupo", role: "none" });
      if (a.grupo) caixa.append(h("span", { class: "nav-rot", "aria-hidden": "true" }, a.grupo));
      tabs.append(caixa);
    }
    const b = h("button", { class: "tab", type: "button", role: "tab", id: "t-" + a.id, "aria-controls": "p-" + a.id, "aria-selected": "false", tabindex: "-1", title: a.nome }, icone(a.id), h("span", { class: "tab-nome" }, a.nome));
    const p = h("section", { role: "tabpanel", id: "p-" + a.id, "aria-labelledby": "t-" + a.id, hidden: true, tabindex: "0" });
    b.addEventListener("click", () => { fecharGaveta(); if (location.hash !== "#" + a.id) location.hash = a.id; else ativar(a.id); });
    caixa.append(h("div", { class: "nav-item", role: "none" }, b));
    paineis.append(p); mapa[a.id] = { a, b, p, montado: false };
  }
  tabs.addEventListener("keydown", (e) => {
    const ids = Object.keys(mapa); const i = ids.findIndex((k) => mapa[k].b === document.activeElement);
    if (i < 0) return; let j = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") j = (i + 1) % ids.length; else if (e.key === "ArrowUp" || e.key === "ArrowLeft") j = (i - 1 + ids.length) % ids.length;
    else if (e.key === "Home") j = 0; else if (e.key === "End") j = ids.length - 1;
    if (j == null) return; e.preventDefault(); mapa[ids[j]].b.focus(); location.hash = ids[j];
  });
  // selo com a contagem da fila de moderação (só aparece se a API entregar o número; erro = sem selo)
  const selo = h("span", { class: "nav-selo", "aria-hidden": "true", hidden: true });
  const desc = h("span", { class: "sr", id: "bd-moderacao" });
  if (mapa.moderacao) mapa.moderacao.b.parentNode.append(selo, desc);
  let contando = false;
  async function contarFila() {
    if (!mapa.moderacao || contando) return; contando = true;
    try {
      const r = await api("GET", "/api/mod/fila");
      const n = r.ok && r.data && Array.isArray(r.data.itens) ? r.data.itens.filter((x) => !x.meu_voto).length : 0;
      pintarSelo(n);
    } catch (e) { /* sem selo */ } finally { contando = false; }
  }
  function pintarSelo(n) {
    selo.hidden = !n; selo.textContent = n > 99 ? "99+" : n ? String(n) : "";
    desc.textContent = n ? n + (n === 1 ? " envio esperando o seu voto" : " envios esperando o seu voto") : "";
    if (n) mapa.moderacao.b.setAttribute("aria-describedby", "bd-moderacao"); else mapa.moderacao.b.removeAttribute("aria-describedby");
  }
  window.addEventListener("fila-mudou", (e) => { if (mapa.moderacao) pintarSelo(e.detail); });
  function ativar(id) {
    const caidos = id === "videos-caidos" && !!mapa.memes; if (caidos) id = "memes"; // link do sino: direto na lista de vídeos caídos
    if (!mapa[id]) id = visiveis[0].id;
    for (const [k, t] of Object.entries(mapa)) { const on = k === id; t.b.setAttribute("aria-selected", on); t.b.tabIndex = on ? 0 : -1; t.p.hidden = !on; }
    const t = mapa[id];
    titulo(t.a.nome);
    if (!t.montado || t.a.sempre) { t.montado = true; trocar(t.p); t.a.montar(t.p); }
    else if (caidos) window.dispatchEvent(new Event("ver-videos-caidos"));
    contarFila();
  }
  window.addEventListener("hashchange", () => { if ($("#p-" + (location.hash.slice(1) || "x")) || !location.hash || location.hash === "#videos-caidos") ativar(location.hash.slice(1)); });
  trocar($("#nav"), tabs);
  trocar(app, paineis);
  ativar(location.hash.slice(1));
}
function titulo(nome) {
  const t = $("#titulo"); if (t) t.textContent = nome;
  const c = $("#crumb"); if (c) c.textContent = nome;
  document.title = nome + " · Admin · NÃO SALVO";
}
// gaveta (celular) e recolher (desktop)
function abrirGaveta() {
  $("#adm").classList.add("gaveta-aberta"); $("#scrim").hidden = false;
  $("#menu-btn").setAttribute("aria-expanded", "true");
  const sel = $("#nav [role=tab][aria-selected=true]") || $("#nav [role=tab]"); if (sel) sel.focus();
}
function fecharGaveta(devolverFoco) {
  const adm = $("#adm"); if (!adm.classList.contains("gaveta-aberta")) return;
  adm.classList.remove("gaveta-aberta"); $("#scrim").hidden = true;
  $("#menu-btn").setAttribute("aria-expanded", "false");
  if (devolverFoco) $("#menu-btn").focus();
}
function ligarShell() {
  const adm = $("#adm"), menu = $("#menu-btn"), rec = $("#recolher-btn");
  let r0 = false; try { r0 = localStorage.getItem("ns_admin_nav") === "1"; } catch (e) { /* sem storage */ }
  const pinta = (r) => { adm.classList.toggle("recolhida", r); rec.setAttribute("aria-expanded", String(!r)); rec.setAttribute("aria-label", r ? "Expandir menu lateral" : "Recolher menu lateral"); };
  pinta(r0);
  rec.addEventListener("click", () => { const r = !adm.classList.contains("recolhida"); pinta(r); try { localStorage.setItem("ns_admin_nav", r ? "1" : "0"); } catch (e) { /* sem storage */ } });
  menu.addEventListener("click", () => (adm.classList.contains("gaveta-aberta") ? fecharGaveta(true) : abrirGaveta()));
  $("#scrim").addEventListener("click", () => fecharGaveta(true));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && adm.classList.contains("gaveta-aberta") && !document.querySelector("dialog[open]")) { e.preventDefault(); fecharGaveta(true); } });
  window.matchMedia("(max-width: 900px)").addEventListener("change", () => fecharGaveta(false));
}

// ---------- Visão geral ----------
function abaVisao(p) {
  const cartao = (titulo, aba, carregar) => {
    const num = h("p", { class: "num", "aria-live": "polite" }, "…"), mini = h("p", { class: "mini" });
    const corpo = h("div", { class: "card kpi" }, h("h2", null, titulo), num, mini, h("p", { class: "acts" }, h("a", { class: "b peq", href: "#" + aba }, "Abrir " + titulo.toLowerCase())));
    const ir = async () => {
      num.textContent = "…"; num.classList.remove("alerta"); mini.textContent = "Carregando…";
      try { const r = await carregar(); num.textContent = r.valor; mini.textContent = r.texto || ""; if (r.alerta) num.classList.add("alerta"); }
      catch (e) { num.textContent = "—"; mini.textContent = ""; mini.append(e.msg || "Não foi possível carregar. ", h("button", { class: "b peq", type: "button", on: { click: ir } }, "Tentar de novo")); }
    };
    ir(); return corpo;
  };
  const ok = (r) => { if (!r.ok) throw { msg: r.status === 404 ? "Indisponível ainda neste servidor." : msgErro(r) + " " }; return r.data; };
  trocar(p, h("div", { class: "grid g4" },
    cartao("Memes", "memes", async () => {
      // o tweet também conta como meme; o que ocupa o lugar de um meme publicado já está na conta dele
      const [t, a, b, c] = await Promise.all([api("GET", "/api/admin/tweets/total"), ...["publicado", "oculto", "removido"].map((s) => api("GET", "/api/admin/memes?limite=1&status=" + s))]);
      const w = t.ok ? t.data : { publicados: 0, ocultos: 0, a_mais: 0 };
      return { valor: ok(a).total + w.a_mais, texto: (w.publicados ? "publicados, com " + w.publicados + (w.publicados === 1 ? " tweet" : " tweets") : "publicados") + " · " + (ok(b).total + w.ocultos) + " ocultos · " + ok(c).total + " removidos" };
    }),
    cartao("Moderação", "moderacao", async () => {
      const f = ok(await api("GET", "/api/mod/fila")).itens || [];
      return { valor: f.length, texto: "envios na fila · " + f.filter((x) => !x.meu_voto).length + " esperando seu voto" };
    }),
    cartao("Remoções", "moderacao", async () => {
      const f = (ok(await api("GET", "/api/mod/remocoes")).itens || []).filter((x) => x.status === "aberta");
      const atr = f.filter((x) => x.atrasada).length;
      return { valor: f.length, texto: "pedidos abertos" + (atr ? " · " + atr + " atrasados" : ""), alerta: atr > 0 };
    }),
    cartao("Links sugeridos", "comunidade", async () => {
      const n = (ok(await api("GET", "/api/admin/links")).items || []).filter((x) => x.status === "pendente").length;
      return { valor: n, texto: "esperando aprovação" };
    }),
    cartao("Feedback", "comunidade", async () => ({ valor: (ok(await api("GET", "/api/admin/feedback")).items || []).length, texto: "mensagens recebidas" }))
  ), painelNavegacao());
}

// ---------- Navegação do site (Visão geral) ----------
const NOMES_PAGINA = { home: "Início", "linha-do-tempo": "Linha do tempo", memepedia: "Memepédia", album: "Álbum", tweets: "nãotwitter", perfil: "Perfil", entrar: "Entrar", contribuir: "Contribuir", equipe: "Equipe", "404": "Página não encontrada", outras: "Outras" };
const NOMES_ORIGEM = { direto: "Direto / link salvo", google: "Google", bing: "Bing", duckduckgo: "DuckDuckGo", instagram: "Instagram", facebook: "Facebook", x: "X (Twitter)", tiktok: "TikTok", youtube: "YouTube", whatsapp: "WhatsApp", telegram: "Telegram", reddit: "Reddit", discord: "Discord", outros: "Outros sites" };
const NOMES_DISP = { celular: "Celular", desktop: "Computador", tablet: "Tablet" };
const PERIODOS_NAV = [["hoje", "Hoje"], ["7d", "7 dias"], ["30d", "30 dias"], ["total", "Todo o tempo"]];
const fmtN = (n) => Number(n || 0).toLocaleString("pt-BR");
function fmtTempo(s) {
  s = Math.max(0, Math.round(Number(s) || 0));
  if (s < 60) return s + " s";
  const m = Math.floor(s / 60);
  if (m < 60) return m + " min " + String(s % 60).padStart(2, "0") + " s";
  return Math.floor(m / 60) + " h " + String(m % 60).padStart(2, "0") + " min";
}

function painelNavegacao() {
  let per = "hoje", tipoMeme = "visita";
  const raiz = h("section", { class: "sec", "aria-labelledby": "nav-t" });
  const botoes = PERIODOS_NAV.map(([k, r]) => h("button", { type: "button", "aria-pressed": String(k === per), on: { click: () => { per = k; marca(); carregar(); } } }, r));
  const barra = h("div", { class: "sub", role: "group", "aria-label": "Período" }, botoes);
  const corpo = h("div", { "aria-live": "polite" });
  const memes = h("div", { class: "mem-blk" });
  const marca = () => botoes.forEach((b, i) => b.setAttribute("aria-pressed", String(PERIODOS_NAV[i][0] === per)));

  const kpi = (titulo, valor, mini) => h("div", { class: "card kpi" }, h("h3", null, titulo), h("p", { class: "num" }, valor), h("p", { class: "mini" }, mini || ""));
  function ranking(titulo, itens, nomes, comTempo) {
    const max = Math.max(1, ...itens.map((x) => x.visualizacoes));
    return h("div", { class: "card" }, h("h3", null, titulo),
      itens.length ? h("ul", { class: "rk" }, itens.map((x) => h("li", null,
        h("span", { class: "rk-n" }, nomes[x.nome] || x.nome),
        h("span", { class: "rk-v" }, fmtN(x.visualizacoes) + " vis." + (comTempo && x.sessoes ? " · " + fmtTempo(x.segundos / x.sessoes) + "/sessão" : "")),
        h("span", { class: "rk-b", "aria-hidden": "true" }, h("span", { style: "width:" + Math.max(2, Math.round((x.visualizacoes / max) * 100)) + "%" })))))
        : h("p", { class: "mini" }, "Sem dados neste período."));
  }
  function grafico(serie) {
    const max = Math.max(1, ...serie.map((d) => d.visualizacoes));
    const fmtDia = (d) => d.slice(8, 10) + "/" + d.slice(5, 7);
    return h("div", { class: "card" }, h("h3", null, "Visualizações por dia (últimos 30 dias)"),
      h("div", { class: "barras", role: "img", "aria-label": "Gráfico de barras com as visualizações dos últimos 30 dias. Detalhes na tabela abaixo." },
        serie.map((d) => h("span", { title: fmtDia(d.dia) + ": " + fmtN(d.visualizacoes) + " visualizações", style: "height:" + Math.max(2, Math.round((d.visualizacoes / max) * 100)) + "%" }))),
      h("p", { class: "mini" }, fmtDia(serie[0].dia) + " a " + fmtDia(serie[serie.length - 1].dia) + " · pico de " + fmtN(max) + " em um dia"),
      h("details", null, h("summary", null, "Ver em tabela"),
        h("div", { class: "tabela-rol" }, h("table", null, h("thead", null, h("tr", null, ["Dia", "Visualizações", "Visitantes", "Sessões", "Tempo"].map((t) => h("th", { scope: "col" }, t)))),
          h("tbody", null, [...serie].reverse().map((d) => h("tr", null, h("th", { scope: "row" }, fmtDia(d.dia)), h("td", null, fmtN(d.visualizacoes)), h("td", null, fmtN(d.visitantes)), h("td", null, fmtN(d.sessoes)), h("td", null, fmtTempo(d.segundos)))))))));
  }
  async function carregar() {
    trocar(corpo, carregando("Carregando navegação…"));
    const r = await api("GET", "/api/admin/analytics?periodo=" + per);
    if (!r.ok) return trocar(corpo, erroEstado(r.status === 404 ? "Indisponível ainda neste servidor." : msgErro(r), carregar));
    const d = r.data, p = d.periodos[per];
    trocar(corpo,
      h("div", { class: "grid g4" },
        kpi("Visualizações", fmtN(p.visualizacoes), "páginas abertas"),
        kpi("Visitantes", fmtN(p.visitantes), per === "hoje" ? "pessoas diferentes hoje" : "únicos por dia, somados"),
        kpi("Sessões", fmtN(p.sessoes), "visitas ao site"),
        kpi("Tempo por sessão", fmtTempo(p.tempo_medio_sessao), fmtTempo(p.segundos) + " no total")),
      h("div", { class: "grid g2" }, grafico(d.serie)),
      h("div", { class: "grid g3" }, ranking("Páginas mais vistas", d.paginas, NOMES_PAGINA, true), ranking("De onde vêm", d.origens, NOMES_ORIGEM, false), ranking("Dispositivos", d.dispositivos, NOMES_DISP, false)));
    carregarMemes();
  }
  async function carregarMemes() {
    const tipos = [["visita", "Mais visitados"], ["clique", "Mais clicados (play)"]];
    const bt = tipos.map(([k, r]) => h("button", { type: "button", "aria-pressed": String(k === tipoMeme), on: { click: () => { tipoMeme = k; carregarMemes(); } } }, r));
    const cab = h("div", { class: "sub", role: "group", "aria-label": "Tipo de contagem" }, bt);
    trocar(memes, h("h2", null, "Memes · " + PERIODOS_NAV.find((x) => x[0] === per)[1].toLowerCase()), cab, carregando("Carregando memes…"));
    const r = await api("GET", "/api/admin/analytics/memes?periodo=" + per + "&tipo=" + tipoMeme);
    const lista = !r.ok ? erroEstado(msgErro(r), carregarMemes)
      : (r.data.itens || []).length ? h("ol", { class: "rk rk-memes" }, r.data.itens.map((x) => h("li", null,
          h("span", { class: "rk-n" }, x.titulo, x.status !== "publicado" ? h("span", { class: "chip" }, STATUS_MEME[x.status] || x.status) : null),
          h("span", { class: "rk-v" }, fmtN(x.total) + (tipoMeme === "visita" ? " visitas" : " plays")),
          h("span", { class: "rk-b", "aria-hidden": "true" }, h("span", { style: "width:" + Math.max(2, Math.round((x.total / r.data.itens[0].total) * 100)) + "%" })))))
        : vazio("Nenhum meme com " + (tipoMeme === "visita" ? "visita" : "play") + " neste período.");
    trocar(memes, h("h2", null, "Memes · " + PERIODOS_NAV.find((x) => x[0] === per)[1].toLowerCase()), cab, lista);
  }
  trocar(raiz, h("h2", { id: "nav-t" }, "Navegação do site"), h("p", { class: "mini" }, "Contagem anônima: sem IP, sem cookie, só totais por dia. Quem ativa “Não rastrear” no navegador não entra na conta."), barra, corpo, memes);
  carregar();
  return raiz;
}

// ---------- Moderação ----------
const VOTOS = { aprovado: "Aprovar", rejeitado: "Rejeitar", ajuste: "Pedir ajuste", duplicado: "Duplicado" };
const VOTO_PASSADO = { aprovado: "Aprovado", rejeitado: "Rejeitado", ajuste: "Ajuste pedido", duplicado: "Duplicado" };
let contadores = [];
setInterval(() => { contadores = contadores.filter((c) => c.el.isConnected); contadores.forEach(pintaPrazo); }, 30000);
function textoPrazo(iso) {
  const ms = new Date(iso) - Date.now();
  if (isNaN(ms)) return { t: "prazo indisponível", atrasado: false };
  const abs = Math.abs(ms), hh = Math.floor(abs / 36e5), mm = Math.floor((abs % 36e5) / 6e4);
  const t = hh + " h " + String(mm).padStart(2, "0") + " min";
  return ms < 0 ? { t: "atrasada há " + t, atrasado: true } : { t: "faltam " + t, atrasado: false };
}
function pintaPrazo(c) { const r = textoPrazo(c.prazo); c.el.textContent = "Prazo de 72 h: " + r.t; c.el.classList.toggle("bad", r.atrasado || c.forcaAtraso); }

// contagem ao lado do título da seção (some quando não há nada)
function contaMod(box, n, sing, plur) {
  const c = box.parentNode && box.parentNode.querySelector(".mod-cont"); if (!c) return;
  c.hidden = !n; c.textContent = n ? n + " " + (n === 1 ? sing : plur) : "";
}
function abaMod(p) {
  contadores = [];
  const fila = h("div"), rem = h("div"), artes = h("div"), recs = h("div"), mp = h("div"), links = h("div");
  const sec = (tit, box, cls) => h("div", { class: "sec mod-sec " + cls }, h("h2", null, tit, h("span", { class: "chip info mod-cont", hidden: true })), box);
  p.classList.add("mod");
  if (ehPatente()) {
    const nome = (eu.patente && eu.patente.nome) || "Moderador";
    trocar(p, h("div", { class: "mod-pat" }, h("b", null, "Você modera pela patente " + nome), h("p", null, "Aqui chegam os memes enviados e as edições da Memepédia de quem tem patente menor que a sua. Cada decisão certa em um meme vale 15 XP." + (eu.moderacao.desempata ? " A sua patente também desempata votos divididos." : ""))),
      sec("Fila de envios", fila, "mod-fila"), sec("Edições da Memepédia", mp, "mod-mp"), sec("Recusados", recs, "mod-recs-s"));
    carregarFila(fila); carregarEdicoesMp(mp); recusadosFechados(recs);
    return;
  }
  // a ordem é a de trabalho: o que chega mais fica em cima, os recusados (só consulta) por último.
  const admin = eu.papel === "admin"; // as sugestões de link são decididas só por admin (a rota é /api/admin/links)
  trocar(p, sec("Fila de envios", fila, "mod-fila"), sec("Edições da Memepédia", mp, "mod-mp"), admin ? sec("Sugestões de link", links, "mod-links") : null, sec("Artes de figurinhas", artes, "mod-artes"),
    sec("Pedidos de remoção", rem, "mod-rem-s"), sec("Recusados", recs, "mod-recs-s"));
  carregarFila(fila); carregarEdicoesMp(mp); if (admin) carregarLinksMod(links); carregarArtes(artes); carregarRemocoes(rem); recusadosFechados(recs);
}

/** Recusados: ficam fechados e só são buscados quando alguém clica para ver. */
function recusadosFechados(box) {
  const id = uid("recs"), area = h("div", { id, hidden: true }); let lido = false;
  const b = h("button", { class: "b", type: "button", "aria-expanded": "false", "aria-controls": id, on: { click: () => {
    const abrir = area.hidden; area.hidden = !abrir; b.setAttribute("aria-expanded", String(abrir)); b.textContent = abrir ? "Esconder recusados" : "Ver recusados";
    if (abrir && !lido) { lido = true; carregarRecusados(area); } } } }, "Ver recusados");
  trocar(box, b, area);
}

// ---------- sugestões de link: quem visita manda outro link para o vídeo de um meme (as já decididas ficam em Comunidade → Links sugeridos) ----------
async function carregarLinksMod(box) {
  trocar(box, carregando("Carregando as sugestões…")); contaMod(box, 0);
  const r = await api("GET", "/api/admin/links");
  if (!r.ok) return trocar(box, erroEstado(msgErro(r), () => carregarLinksMod(box)));
  const itens = (r.data.items || []).filter((i) => i.status === "pendente"); let faltam = itens.length;
  const lista = h("ul", { class: "lista mod-grade" }), pintar = () => { contaMod(box, faltam, "pendente", "pendentes"); if (!faltam) trocar(box, vazio("Nenhuma sugestão de link esperando decisão.")); };
  itens.forEach((i) => {
    const yt = "https://www.youtube.com/watch?v=" + encodeURIComponent(i.yt), botoes = [];
    const decidir = async (status) => {
      botoes.forEach((b) => (b.disabled = true));
      const d = await api("POST", "/api/admin/links/" + encodeURIComponent(i.id), { status });
      if (!d.ok) { aviso(msgErro(d), "erro"); botoes.forEach((b) => (b.disabled = false)); return; }
      aviso(status === "aprovado" ? "Link aprovado: já é o vídeo do meme." : "Sugestão recusada.", "ok");
      const prox = li.nextElementSibling || li.previousElementSibling; li.remove(); faltam--; pintar();
      if (prox) { const t = $("h3", prox); t.tabIndex = -1; t.focus({ preventScroll: true }); }
    };
    botoes.push(h("button", { class: "b ok", type: "button", on: { click: () => decidir("aprovado") } }, "Aprovar"), h("button", { class: "b bad", type: "button", on: { click: () => decidir("recusado") } }, "Recusar"));
    const li = h("li", { class: "item mod-item mod-link" },
      h("a", { class: "mod-capa", href: yt, target: "_blank", rel: "noopener noreferrer", "aria-label": "Ver o vídeo sugerido para " + i.meme_id }, h("img", { src: "https://i.ytimg.com/vi/" + encodeURIComponent(i.yt) + "/mqdefault.jpg", alt: "", loading: "lazy", referrerpolicy: "no-referrer", on: { error: (e) => e.target.remove() } }),
        h("span", { class: "mod-capa-r" }, "YouTube"), h("span", { class: "mod-capa-a", "aria-hidden": "true" }, "Ver vídeo ↗")),
      h("div", { class: "item-h" }, h("h3", null, i.meme_id)),
      h("p", { class: "mini" }, "Por " + (i.autor || "—") + " · " + quando(i.criado_em) + " · ", h("a", { href: "/meme/" + encodeURIComponent(i.meme_id), target: "_blank", rel: "noopener" }, "ver como está hoje")),
      h("div", { class: "acts" }, botoes));
    lista.append(li);
  });
  if (itens.length) trocar(box, h("p", { class: "mini" }, "Aprovar troca o vídeo do meme na hora."), lista);
  pintar();
}

// ---------- edições da Memepédia esperando decisão (equipe e quem modera pela patente) ----------
async function carregarEdicoesMp(box) {
  trocar(box, carregando("Carregando as edições…")); contaMod(box, 0);
  const r = await api("GET", "/api/mod/memepedia/pendentes");
  if (!r.ok) return trocar(box, erroEstado(msgErro(r), () => carregarEdicoesMp(box)));
  const itens = r.data.itens || [], nada = () => vazio("Nenhuma edição esperando decisão.");
  let faltam = itens.length;
  const lista = h("ul", { class: "lista mod-grade" }), pintar = () => { contaMod(box, faltam, "pendente", "pendentes"); if (!faltam) trocar(box, nada()); };
  itens.forEach((e) => lista.append(cartaoEdicaoMp(e, (li) => { const prox = li.nextElementSibling || li.previousElementSibling; li.remove(); faltam--; pintar(); if (prox) { const t = $("h3", prox); t.tabIndex = -1; t.focus({ preventScroll: true }); } })));
  if (itens.length) trocar(box, h("p", { class: "mini" }, "Aprovar põe o texto no ar na página do meme. Na dúvida, abra a fonte e confira antes."), lista);
  pintar();
}
function cartaoEdicaoMp(e, saiu) {
  const fonte = e.fonte && seguro(e.fonte), botoes = [];
  const decidir = async (status) => {
    if (status === "recusado") { const c = await confirmar({ titulo: "Recusar esta edição?", texto: "O texto de " + (e.autor || "quem escreveu") + " para “" + e.titulo + "” não vai para o ar.", ok: "Recusar", perigo: true }); if (!c) return; }
    botoes.forEach((b) => (b.disabled = true));
    const r = await api("POST", "/api/mod/memepedia/edicoes/" + e.id + "/decidir", { status });
    if (!r.ok && r.status !== 409) { aviso(msgErro(r), "erro"); botoes.forEach((b) => (b.disabled = false)); return; }
    aviso(!r.ok ? "Outra pessoa já decidiu esta edição." : status === "aprovado" ? "Texto aprovado: já está na página do meme." : "Edição recusada.", r.ok ? "ok" : "erro"); saiu(li);
  };
  botoes.push(h("button", { class: "b ok", type: "button", on: { click: () => decidir("aprovado") } }, "Aprovar"), h("button", { class: "b bad", type: "button", on: { click: () => decidir("recusado") } }, "Recusar"));
  const li = h("li", { class: "item mod-item mod-edicao" },
    h("div", { class: "item-h" }, h("h3", null, e.titulo), chip(CAMPOS_MP[e.campo] || e.campo, "info")),
    h("p", { class: "mini" }, "Por " + (e.autor || "—") + " · " + quando(e.criado_em) + " · ", h("a", { href: "/meme/" + encodeURIComponent(e.meme_id), target: "_blank", rel: "noopener" }, "ver a página do meme")),
    h("p", { class: "txt" }, e.texto),
    h("p", { class: "mini" }, "Fonte: ", fonte ? h("a", { href: fonte, target: "_blank", rel: "noopener noreferrer" }, e.fonte) : e.fonte || "não informada"),
    e.texto_atual ? h("details", null, h("summary", null, "Ver o texto que está no ar"), h("p", { class: "txt" }, e.texto_atual)) : h("p", { class: "mini" }, "Este campo ainda está vazio na página."),
    h("div", { class: "acts" }, botoes));
  return li;
}

// ---------- artes de cartas enviadas pela página enviar-arte.html (temporária) ----------
// Aprovar grava a imagem da carta (e rejeita as outras pendentes da mesma carta); rejeitar exige o motivo. A prévia sai de uma rota
// que só moderador acessa (o arquivo pendente nunca é público). Quem enviou não decide a própria arte (só admin).
async function carregarArtes(box) {
  trocar(box, carregando("Carregando as artes…")); contaMod(box, 0);
  const r = await api("GET", "/api/mod/arte/envios?status=pendente");
  if (r.status === 404) return trocar(box, vazio("O envio de arte de carta ainda não está disponível neste servidor."));
  if (!r.ok) return trocar(box, erroEstado(msgErro(r), () => carregarArtes(box)));
  const itens = r.data.itens || [];
  if (!itens.length) return trocar(box, vazio("Nenhuma arte esperando moderação."));
  contaMod(box, r.data.total || itens.length, "pendente", "pendentes");
  trocar(box, h("p", { class: "mini" }, (r.data.total || itens.length) + " arte(s) esperando. Aprovar põe a imagem na carta e rejeita as outras artes pendentes dela."),
    h("ul", { class: "lista mod-grade" }, itens.map((i) => cartaoArte(i, box))));
}

function cartaoArte(i, box) {
  const botoes = [];
  const travar = (v) => botoes.forEach((b) => (b.disabled = v));
  async function aprovar() {
    const c = await confirmar({ titulo: "Aprovar esta arte?", texto: "A imagem vira a arte oficial de “" + i.carta_nome + "”" + (i.outros_pendentes ? " e as outras " + i.outros_pendentes + " artes pendentes dela serão rejeitadas." : "."), ok: "Aprovar" });
    if (!c) return;
    travar(true);
    const r = await api("POST", "/api/mod/arte/envios/" + encodeURIComponent(i.id) + "/aprovar", {});
    if (!r.ok) { aviso(msgErro(r), "erro"); if (r.status === 409) carregarArtes(box); else travar(false); return; }
    aviso("Arte aprovada: a carta já aparece com a nova imagem.", "ok"); carregarArtes(box);
  }
  async function rejeitar() {
    const c = await confirmar({ titulo: "Rejeitar esta arte?", texto: "A pessoa vê o motivo em “Seus envios”. A carta continua aberta para outras artes.", ok: "Rejeitar", perigo: true, motivo: { rotulo: "Motivo (3 a 300 caracteres)", max: 300 } });
    if (!c) return;
    if (c.motivo.length < 3) { aviso("Diga o motivo da rejeição (pelo menos 3 caracteres).", "erro"); return; }
    travar(true);
    const r = await api("POST", "/api/mod/arte/envios/" + encodeURIComponent(i.id) + "/rejeitar", { motivo: c.motivo });
    if (!r.ok) { aviso(msgErro(r), "erro"); if (r.status === 409) carregarArtes(box); else travar(false); return; }
    aviso("Arte rejeitada.", "ok"); carregarArtes(box);
  }
  botoes.push(h("button", { class: "b ok", type: "button", on: { click: aprovar } }, "Aprovar"), h("button", { class: "b bad", type: "button", on: { click: rejeitar } }, "Rejeitar"));
  return h("li", { class: "item mod-item" },
    h("div", { class: "item-h" }, h("h3", null, i.carta_nome), chip(i.colecao_nome), chip(i.raridade),
      i.outros_pendentes ? chip(i.outros_pendentes + " concorrente(s)", "info") : null, i.carta_ja_tem_arte ? chip("Carta já tem arte", "bad") : null),
    h("div", { class: "meta" }, h("span", null, "Enviado por " + i.autor + " · " + quando(i.criado_em)), h("span", null, i.largura + " × " + i.altura + " px · " + Math.round((i.bytes || 0) / 1024) + " KB")),
    h("img", { class: "arte-previa", src: "/api/mod/arte/envios/" + encodeURIComponent(i.id) + "/arquivo", alt: "Arte enviada para a carta " + i.carta_nome, loading: "lazy", width: 240, height: 320 }),
    h("div", { class: "acts" }, botoes));
}

// mensagens de recusa: toda a equipe lê o que foi escrito (o resto do voto continua secreto até o envio fechar)
const linhaRecusa = (x) => h("p", { class: "mod-rec" }, h("b", null, x.quem || "moderação"), h("span", { class: "mini" }, " · " + (VOTO_PASSADO[x.voto] || x.voto) + " · " + quando(x.em)), x.duplicado_de ? h("span", { class: "mod-rec-t" }, "Repetido de: ", h("b", null, x.duplicado_de)) : null, x.motivo || !x.duplicado_de ? h("span", { class: "mod-rec-t" }, x.motivo || "Sem mensagem.") : null);
async function carregarRecusados(box) {
  trocar(box, carregando("Carregando os recusados…"));
  const r = await api("GET", "/api/mod/recusados");
  if (r.status === 404) return trocar(box, vazio("Disponível depois da próxima atualização do servidor."));
  if (!r.ok) return trocar(box, erroEstado(msgErro(r), () => carregarRecusados(box)));
  const it = r.data.itens || [];
  trocar(box, h("p", { class: "mini" }, "Os últimos envios recusados e o que cada pessoa da equipe escreveu."),
    it.length ? h("ul", { class: "lista mod-grade" }, it.map((e) => h("li", { class: "item mod-recusado" },
      h("div", { class: "item-h" }, h("h3", null, e.titulo), chip(VOTO_PASSADO[e.status] || e.status, "bad")),
      h("p", { class: "mini" }, "Por " + (e.autor || "—") + " · " + e.ano + " · decidido em " + quando(e.decidido_em)),
      h("div", { class: "mod-recusas" }, e.recusas.length ? e.recusas.map(linhaRecusa) : h("p", { class: "mini" }, "Ninguém escreveu mensagem."))))) : vazio("Nenhum envio recusado ainda."));
}
async function carregarFila(box) {
  trocar(box, carregando("Carregando a fila…")); contaMod(box, 0);
  const [r] = await Promise.all([api("GET", "/api/mod/fila"), Pers.carregar()]);
  if (r.status === 404) return trocar(box, vazio("A fila de envios ainda não está disponível neste servidor."));
  if (!r.ok) return trocar(box, erroEstado(msgErro(r), () => carregarFila(box)));
  // quem já votou não vê mais o envio: a fila mostra só o que falta (o envio continua aberto para os outros votos)
  const todos = r.data.itens || [], itens = todos.filter((i) => !i.meu_voto);
  let votei = todos.length - itens.length, faltam = itens.length;
  const resumo = h("p", { class: "mini mod-votei", role: "status" });
  const pintar = () => {
    contaMod(box, faltam, "para você votar", "para você votar");
    resumo.textContent = votei ? votei + (votei === 1 ? " envio já tem o seu voto e espera os outros." : " envios já têm o seu voto e esperam os outros.") : ""; resumo.hidden = !votei;
    window.dispatchEvent(new CustomEvent("fila-mudou", { detail: faltam }));
  };
  const nada = () => vazio(votei ? "Você já votou em tudo. Nada esperando o seu voto agora." : "Nenhum envio esperando o seu voto. Seus próprios envios não entram aqui (acompanhe em \"Meus envios\", no menu da sua conta no site).");
  const lista = h("ul", { class: "lista mod-grade" });
  // votou: o cartão sai na hora, sem recarregar a fila (o que você escreveu nos outros cartões continua lá)
  const saiu = (li, decidido) => {
    const prox = li.nextElementSibling || li.previousElementSibling; li.remove(); faltam--; if (!decidido) votei++;
    pintar(); if (!faltam) lista.replaceWith(nada()); else if (prox) { const t = $("h3", prox); t.tabIndex = -1; t.focus({ preventScroll: true }); }
  };
  itens.forEach((i) => lista.append(cartaoEnvio(i, box, saiu)));
  trocar(box, h("p", { class: "mini" }, "Voto cego: você vê quantos votos o envio já tem e as mensagens de recusa da equipe. Dois votos iguais fecham o envio; se dividir, quem é Dono de comunidade (ou patente maior) ou um admin desempata."),
    resumo, faltam ? lista : nada());
  pintar();
}

/** Capa do envio: miniatura do YouTube, a imagem enviada ou, nas outras redes, o nome da rede. Sempre no mesmo quadro 16:9. */
function capaEnvio(i, url) {
  const yt = url && /(?:youtu\.be\/|[?&]v=|\/(?:shorts|embed|live)\/)([\w-]{11})/.exec(url);
  const rede = !url ? "Sem link" : /tiktok\.com/i.test(url) ? "TikTok" : /instagram\.com/i.test(url) ? "Instagram" : /(?:\/\/|\.)(?:x|twitter)\.com/i.test(url) ? "X (Twitter)" : "Link do vídeo";
  const src = i.imagem ? "/" + i.imagem : i.tipo === "imagem" || i.tipo === "tweet" ? null : yt ? "https://i.ytimg.com/vi/" + yt[1] + "/mqdefault.jpg" : null;
  const href = i.tipo === "imagem" || (i.tweet && i.tweet.modo === "print") ? src : url;
  const dentro = [src ? h("img", { src, alt: "", loading: "lazy", referrerpolicy: "no-referrer", on: { error: (e) => e.target.remove() } }) : null,
    h("span", { class: "mod-capa-r" }, i.tipo === "imagem" ? "Imagem" : i.tipo === "tweet" ? (i.tweet.modo === "print" ? "Print" : "Tweet") : yt ? "YouTube" : rede), h("span", { class: "mod-capa-a", "aria-hidden": "true" }, i.tipo === "imagem" ? "Ver imagem ↗" : i.tipo === "tweet" ? "Abrir ↗" : "Ver vídeo ↗")];
  return href ? h("a", { class: "mod-capa", href, target: "_blank", rel: "noopener noreferrer", "aria-label": (i.tipo === "imagem" ? "Ver a imagem de " : i.tipo === "tweet" ? "Abrir: " : "Ver o vídeo de ") + i.titulo }, dentro)
    : h("div", { class: "mod-capa" }, dentro);
}

/** Cartão do envio, sempre no mesmo molde: capa, título, dados, texto, parecidos, detalhes, motivo e os quatro votos embaixo. */
function cartaoEnvio(i, box, saiu) {
  const tw = i.tipo === "tweet" ? i.tweet : null; // tweet (nãotwitter): mostra o tweet pronto; não tem "ajustar"
  const idM = uid("motivo"), url = seguro(i.url);
  const motivo = h("textarea", { id: idM, maxLength: 300, rows: 2 });
  const botoes = Object.entries(VOTOS).filter(([v]) => !tw || v !== "ajuste").map(([v, rot]) => h("button", { class: "b " + (v === "aprovado" ? "ok" : v === "rejeitado" ? "bad" : ""), type: "button",
    on: { click: () => (v === "ajuste" ? editar() : votar(v)) } }, v === "ajuste" ? "Ajustar envio" : rot));
  // "Ajustar envio": quem modera corrige o envio na hora (título, ano, link…); pedir ajuste ao autor fica como opção dentro do editor
  async function editar() {
    const r = await editarEnvio(i);
    if (!r) return;
    if (r.extra) return votar("ajuste");
    if (r.data && r.data.semMudanca) return aviso("Nada mudou no envio.", "ok");
    aviso("Envio ajustado. Ele continua na fila: agora é só votar." + (r.data && r.data.votos_ajuste_removidos ? " Os pedidos de ajuste anteriores caíram." : ""), "ok");
    carregarFila(box);
  }
  async function votar(v, alvo) {
    if (v === "duplicado" && !alvo) {
      const c = await escolherDuplicado(i, motivo.value.trim()); if (!c) return;
      alvo = c.alvo; motivo.value = c.motivo;
    }
    let recusa = null;
    if (v === "rejeitado") { recusa = await escolherRecusa(i, motivo.value.trim()); if (!recusa) return; motivo.value = recusa.motivo; }
    botoes.forEach((b) => (b.disabled = true));
    const corpo = { voto: v }; if (motivo.value.trim()) corpo.motivo = motivo.value.trim(); if (v === "duplicado" && alvo) corpo.duplicado_de = { tipo: alvo.tipo, id: String(alvo.id) }; if (recusa) corpo.motivo_tipo = recusa.tipo;
    const r = await api("POST", "/api/mod/fila/" + encodeURIComponent(i.id) + "/voto", corpo);
    if (!r.ok) { aviso(msgErro(r), "erro"); if (r.status === 409) carregarFila(box); else botoes.forEach((b) => (b.disabled = false)); return; }
    const d = r.data;
    if (d.decidido) aviso("Decidido: " + (VOTO_PASSADO[d.decidido] || d.decidido).toLowerCase() + (d.por === "desempate" ? " (desempate)" : " (consenso)") + (d.tweet_id ? ". Já está no nãotwitter: /tweet/" + d.tweet_id : d.meme_id ? (i.versao_de ? ". A versão entrou em: " + i.versao_de.titulo : ". Meme criado: " + d.meme_id) : "."), "ok");
    else if (d.espera_admin) aviso("Voto registrado. Este tweet não foi confirmado pelo X: falta a aprovação de um admin.", "ok");
    else aviso("Voto registrado (" + (VOTO_PASSADO[v]).toLowerCase() + "). O envio saiu da sua fila e espera os outros votos.", "ok");
    saiu(li, !!d.decidido);
  }
  const linha = (rot, ...v) => h("div", null, h("dt", null, rot), h("dd", null, ...v));
  const fonte = i.credito_por || i.credito_url;
  const cred = i.credito_url && seguro(i.credito_url);
  const conf = blocoConferencia(i.conferencia);
  const li = h("li", { class: "item mod-item" },
    capaEnvio(i, url),
    h("h3", { title: i.titulo }, i.titulo),
    tw ? h("div", { class: "mod-versao mod-tweet" }, tw.foto ? h("img", { src: "/" + tw.foto, alt: "Foto do perfil", loading: "lazy" }) : null, h("span", null, h("b", null, tw.nome + " · @" + tw.usuario), h("span", { class: "txt" }, tw.texto || "Sem texto."), tw.citado ? h("small", null, "Citou @" + tw.citado.usuario + ": " + tw.citado.texto) : null, h("small", null, dataEnvio(tw.data)))) : null,
    h("p", { class: "mod-dados" }, [i.ano, tw ? "Tweets" : i.categoria, ...((tw ? tw.categorias : i.categorias) || [])].filter(Boolean).join(" · ")),
    i.versao_de ? h("a", { class: "mod-versao", href: "/meme/" + encodeURIComponent(i.versao_de.id), target: "_blank", rel: "noopener" }, i.versao_de.imagem ? h("img", { src: "/" + i.versao_de.imagem, alt: "Imagem original", loading: "lazy" }) : null,
      h("span", null, h("b", null, "Versão de: " + i.versao_de.titulo), h("small", null, i.versao_de.imagens > 1 ? "Já tem " + i.versao_de.imagens + " imagens. Ver ↗" : "Seria a primeira versão. Ver ↗"))) : null,
    versoesDoEnvio(i),
    i.ligado_a ? h("a", { class: "mod-versao", href: "/meme/" + encodeURIComponent(i.ligado_a.id), target: "_blank", rel: "noopener" }, i.ligado_a.imagem || i.ligado_a.youtube_id ? h("img", { src: i.ligado_a.imagem ? "/" + i.ligado_a.imagem : "https://i.ytimg.com/vi/" + i.ligado_a.youtube_id + "/mqdefault.jpg", alt: "Meme original", loading: "lazy", referrerpolicy: "no-referrer" }) : null,
      h("span", null, h("b", null, "Versão de: " + i.ligado_a.titulo), h("small", null, ((TIPOS_VERSAO.find(([v]) => v === i.ligado_a.tipo) || [])[1] || "Outro tipo") + ". Vira um meme próprio, ligado ao original. Ver ↗"))) : null,
    h("p", { class: "mini mod-quem" }, "Por " + (i.autor || "—") + " · " + quando(i.criado_em) + " · " + (i.votos || 0) + (i.votos === 1 ? " voto" : " votos")),
    h("div", { class: "mod-selos" }, tw ? chip("Tweet", "info") : null, tw && !tw.conferido ? chip(tw.modo === "print" ? "Print: confira se é verdadeiro (só entra com um admin)" : "Digitado à mão: o X não confirmou (só entra com um admin)", "warn") : null, tw && tw.conferido ? chip("Confirmado pelo X", "info") : null, tw && tw.apagado ? chip("Apagado", "warn") : null, tw && tw.adulto ? chip("+18", "warn") : null, ...(i.personalidades || []).map((x) => { const p = Pers.achar(x); return chip(p ? (Pers.ehPrograma(p) ? "Programa: " : "De: ") + p.nome : x, "info"); }), i.programa_novo ? chip("Programa novo: " + i.programa_novo, "warn") : null, i.cuidado_tipo ? chip("Selo de cuidado: " + (NOME_CUIDADO[i.cuidado_tipo] || i.cuidado_tipo), "warn") : null,
      i.conferencia && i.conferencia.tweet_parecido ? h("div", { class: "mod-recusas", role: "note" }, h("b", null, "Pode ser repetido"), h("p", { class: "mod-rec" }, i.conferencia.tweet_parecido === "fila" ? "Já havia um tweet com o mesmo texto na fila." : ["Parece com um tweet do museu. ", h("a", { href: "/tweet/" + (+i.conferencia.tweet_parecido), target: "_blank", rel: "noopener" }, "Ver ↗")])) : null,
      i.conferencia && i.conferencia.recusado ? h("div", { class: "mod-recusas", role: "note" }, h("b", null, i.conferencia.recusado.parecida ? (tw ? "Um tweet muito parecido já foi rejeitado" : "Uma imagem muito parecida já foi rejeitada") : "Já foi rejeitado antes"), h("p", { class: "mod-rec" }, i.conferencia.recusado.motivo || "Sem motivo escrito.", i.conferencia.recusado.em ? h("span", { class: "mini" }, " · " + quando(i.conferencia.recusado.em)) : null)) : null,
      i.conferencia && i.conferencia.resposta === "sem_resposta" ? chip("Não respondeu se é outro meme", "warn") : null,
      i.editado_em ? chip("Ajustado por " + (i.editado_por || "moderação"), "warn") : null,
      (i.recusas || []).length ? h("div", { class: "mod-recusas", role: "note" }, h("b", null, "Mensagem de recusa da equipe"), i.recusas.map(linhaRecusa)) : null),
    tw ? null : h("p", { class: "txt mod-desc" + (i.descricao ? "" : " vazio"), title: i.descricao || null }, i.descricao || "Sem descrição."),
    tw ? null : blocoSemelhantes(i, votar),
    h("details", { class: "mod-mais" }, h("summary", null, "Ver detalhes do envio"),
      i.descricao ? h("p", { class: "txt" }, i.descricao) : null,
      h("dl", null,
        linha(tw ? "Tweet" : i.tipo === "imagem" ? "Origem" : "Link", url ? h("a", { href: url, target: "_blank", rel: "noopener noreferrer" }, i.url) : i.url && i.tipo !== "imagem" ? "Link inválido: " + i.url : "Não informado"),
        i.data ? linha("Data", dataEnvio(i.data)) : null, i.inicio ? linha("Começa em", tempoEnvio(i.inicio)) : null, i.fim ? linha("Termina em", tempoEnvio(i.fim)) : null,
        i.vertical == null ? null : linha("Formato", i.vertical ? "Vertical" : "Deitado"), i.video_corte ? linha("Recorte", "Centralizado por quem enviou") : null,
        fonte ? linha("Fonte", i.credito_por || "", cred ? [i.credito_por ? " · " : "", h("a", { href: cred, target: "_blank", rel: "noopener noreferrer" }, i.credito_url)] : null) : null,
        i.editado_em ? linha("Ajuste", (i.editado_por || "moderação") + " · " + quando(i.editado_em)) : null),
      conf),
    h("details", { class: "mod-motivo" }, h("summary", null, "Escrever uma mensagem para a equipe"),
      h("div", { class: "campo" }, h("label", { for: idM }, "Mensagem, até 300 caracteres"), motivo)),
    h("div", { class: "acts" }, botoes));
  return li;
}

// meme de imagem que veio com outras versões: todas entram junto se for aprovado. Uma que não serve pode sair antes (o resto continua na fila)
function versoesDoEnvio(i) {
  const L = Array.isArray(i.versoes) ? i.versoes : []; if (!L.length) return null;
  const cx = h("div", { class: "mod-vs" }), pinta = () => { cx.hidden = !L.length; trocar(cx, h("b", null, L.length === 1 ? "Vem com mais 1 versão" : "Vem com mais " + L.length + " versões"), h("ul", null, L.map((v) => h("li", null,
    h("a", { href: "/" + v.imagem, target: "_blank", rel: "noopener", "aria-label": "Ver a versão " + v.nome }, h("img", { src: "/" + v.imagem, alt: "", loading: "lazy" })), h("span", null, v.nome, v.credito_por ? h("small", null, v.credito_por) : null),
    i.meu_voto ? null : h("button", { class: "b bad peq", type: "button", "aria-label": "Tirar a versão " + v.nome, on: { click: (e) => tirar(e.currentTarget, v) } }, "×"))))); };
  async function tirar(b, v) {
    if (!(await confirmar({ titulo: "Tirar esta versão?", texto: "“" + v.nome + "” sai do envio. Quem enviou recebe um aviso de que a moderação ajustou.", ok: "Tirar", perigo: true }))) return;
    b.disabled = true; const r = await api("PATCH", "/api/mod/fila/" + encodeURIComponent(i.id), { versoes: L.filter((x) => x !== v).map((x) => x.imagem) });
    if (!r.ok) { b.disabled = false; return aviso(msgErro(r), "erro"); }
    L.splice(L.indexOf(v), 1); pinta(); aviso("Versão tirada do envio.", "ok");
  }
  pinta(); return cx;
}

// semelhantes do envio (GET /api/mod/fila → semelhantes): os até 4 memes do acervo ou envios da fila mais parecidos, com a
// porcentagem. 90%+ provável duplicado, 60–89% parecido (pode ser outro meme), abaixo disso só para conferência.
const NIVEL_SEM = { duplicado: ["Provável duplicado", "bad"], parecido: ["Parecido", "warn"], baixo: ["Pouco parecido", ""] };
// o que quem enviou viu no formulário (os parecidos daquele momento) e o que respondeu
function blocoConferencia(c) {
  if (!c || typeof c !== "object") return null;
  const viu = Array.isArray(c.viu) ? c.viu : [];
  const resp = c.resposta === "outro_meme" ? "respondeu que é outro meme" : c.resposta === "sem_resposta" ? "enviou sem responder se é outro meme" : null;
  if (!viu.length && !resp && !c.recusado) return null;
  return h("div", { class: "mod-conf" + (c.resposta === "sem_resposta" ? " alerta" : "") },
    !viu.length && !resp ? null : h("p", { class: "mod-conf-t" }, h("b", null, "No envio: "), viu.length
      ? ["quem enviou viu ", viu.map((v, k) => [k ? ", " : "", h("b", null, v.titulo), " (" + v.pct + "%)"]), resp ? " e " + resp : ""]
      : resp || ""),
    c.nota ? h("p", { class: "mod-conf-n" }, "“" + c.nota + "”") : null,
    c.na_fila ? h("p", { class: "mini" }, "Já havia um envio muito parecido na fila.") : null);
}

// Motivos de recusa: [id, nome, trava, explicação]. Com trava, o mesmo link ou a mesma imagem não pode ser mandado de novo; sem, a pessoa só é avisada.
// Os mesmos de api/lib/recusas.js (o teste recusas.test.js confere).
const RECUSA_MOTIVOS = [
  ["nao-brasileiro", "Não é brasileiro", true, "O meme nasceu fora do Brasil e não ganhou uma versão ou um uso próprio daqui. Dublagem, legenda ou montagem brasileira que viralizou pode entrar."],
  ["nao-meme", "Não é um meme", true, "É só um vídeo ou uma foto comum: ninguém repetiu, imitou ou usou como piada."],
  ["ofensivo", "Conteúdo ofensivo ou preconceituoso", true, "Humilha ou ataca alguém ou um grupo, sem valor de registro. Se o meme é conhecido e só precisa de aviso, use o selo de cuidado e aprove."],
  ["improprio", "Conteúdo sexual ou violento demais", true, "Tem sexo, nudez ou violência forte que nem o selo de +18 resolve."],
  ["autopromocao", "Autopromoção", true, "Foi criado pela própria pessoa que mandou, ou quase não tem visualizações. O museu guarda o que já circulou na internet."],
  ["propaganda", "É propaganda ou spam", true, "Serve para vender ou divulgar um produto, canal, loja ou site. Comercial que virou meme pode entrar."],
  ["falso", "Informação falsa ou montagem enganosa", true, "Engana como se fosse verdade: notícia falsa, print inventado ou vídeo feito por IA sem dizer que é. Montagem que é claramente piada pode entrar."],
  ["pouco-conhecido", "Ainda não é conhecido o bastante", false, "Circulou um pouco, mas ainda não virou meme. Se crescer, pode ser mandado de novo."],
  ["fora-do-ar", "O vídeo não abre ou foi apagado", false, "O link está quebrado, privado ou bloqueado. A pessoa pode mandar outro link do mesmo meme."],
  ["qualidade", "Qualidade muito ruim", false, "Não dá para ver ou ouvir direito, ou está cortado. Com uma versão melhor, pode entrar."],
  ["sem-contexto", "Não deu para entender o meme", false, "Falta contar o que aconteceu ou de onde veio. Com essa explicação, pode ser mandado de novo."],
  ["outro", "Outro motivo", false, "Nenhum dos outros serve. Escreva o motivo: é o que a pessoa vai ler."]
]; // fim dos motivos
// "Entendi, não mostrar novamente" do "i": a mesma lista do site (common.js, INFO_OK_CHAVE), neste navegador
const INFO_RECUSA = "recusa";
const infoOcultas = () => { try { const l = JSON.parse(localStorage.getItem("ns_info_ok") || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; } };
/** Janela da recusa: escolhe o motivo e, se quiser, escreve um detalhe. Resolve null (cancelou) ou { tipo, motivo }. */
function escolherRecusa(i, texto0) {
  return new Promise((resolve) => {
    const idT = uid("dt"), idM = uid("dm"), idI = uid("di"), nome = uid("rec"); let feito = null, tipo = null;
    const msg = h("textarea", { id: idM, maxLength: 230, rows: 2, value: texto0 || "" }), rot = h("label", { for: idM }), previa = h("p", { class: "dup-pv", role: "status" }), erro = h("p", { class: "rec-er", role: "alert" });
    const ok = h("button", { class: "b bad", type: "submit", disabled: true }, "Rejeitar");
    const pinta = () => { const m = RECUSA_MOTIVOS.find((x) => x[0] === tipo), t = msg.value.trim(); ok.disabled = !m; erro.textContent = ""; rot.textContent = tipo === "outro" ? "Escreva o motivo" : "Quer completar? (opcional)";
      trocar(previa, m ? [h("b", null, "Quem enviou vai ler: "), "“" + (tipo === "outro" ? t || "…" : m[1] + (t ? ". " + t : "")) + "” ", m[2] ? "Este link ou imagem não poderá ser enviado de novo." : "Quem mandar de novo será avisado, mas poderá enviar."] : "Escolha um motivo."); };
    const grupo = (trava, titulo) => h("fieldset", { class: "rec-g" }, h("legend", null, titulo), RECUSA_MOTIVOS.filter((m) => m[2] === trava).map((m) =>
      h("label", { class: "rec-op" }, h("input", { type: "radio", name: nome, value: m[0], on: { change: () => { tipo = m[0]; pinta(); if (tipo === "outro") msg.focus(); } } }), h("span", null, m[1]))));
    const caixa = h("div", { class: "rec-i", id: idI, hidden: true }, h("b", null, "O que é cada motivo"), h("dl", null, RECUSA_MOTIVOS.map((m) => h("div", null, h("dt", null, m[1]), h("dd", null, m[3])))),
      h("button", { class: "b peq", type: "button", on: { click: () => { const l = infoOcultas(); if (!l.includes(INFO_RECUSA)) l.push(INFO_RECUSA); try { localStorage.setItem("ns_info_ok", JSON.stringify(l)); } catch (e) { /* sem armazenamento */ } caixa.remove(); bi.remove(); aviso("Pronto: essa explicação não aparece mais.", "ok"); (dlg.querySelector(".rec-op input")).focus(); } } }, "Entendi, não mostrar novamente"));
    const bi = h("button", { class: "rec-bi", type: "button", "aria-label": "O que é cada motivo", "aria-expanded": "false", "aria-controls": idI, on: { click: () => { caixa.hidden = !caixa.hidden; bi.setAttribute("aria-expanded", String(!caixa.hidden)); if (!caixa.hidden) caixa.scrollIntoView({ block: "nearest" }); } } }, "i");
    const ver = !infoOcultas().includes(INFO_RECUSA);
    msg.addEventListener("input", pinta);
    const dlg = h("dialog", { "aria-labelledby": idT, class: "rec-dlg" }, h("form", { class: "dlg", on: { submit: (e) => { e.preventDefault(); const t = msg.value.trim(); if (!tipo) return; if (tipo === "outro" && t.length < 3) { erro.textContent = "Escreva o motivo (pelo menos 3 letras)."; return msg.focus(); } feito = { tipo, motivo: t }; dlg.close(); } } },
      h("header", null, h("h2", { id: idT }, "Por que rejeitar?"), ver ? bi : null, h("p", { class: "mini" }, "“" + i.titulo + "”")),
      h("div", { class: "corpo" }, ver ? caixa : null, grupo(true, "Não pode ser enviado de novo"), grupo(false, "Pode ser enviado de novo, com aviso"), h("div", { class: "campo" }, rot, msg, erro), previa),
      h("footer", null, h("button", { class: "b", type: "button", on: { click: () => dlg.close() } }, "Cancelar"), ok)));
    dlg.addEventListener("close", () => resolve(feito)); pinta(); abrirDialogo(dlg); dlg.querySelector(".rec-op input").focus();
  });
}

/** Faixa a partir da qual o parecido pode ser o mesmo meme: abaixo dela não há botão "Duplicado deste". */
const SEM_PARECIDO = 60, SEM_DUPLICADO = 90;
// "Duplicado": de qual? Um meme do site ou um envio que chegou antes e está na fila. Quem enviou vê exatamente o que for escolhido aqui.
const capaSemelhante = (s) => (s.imagem ? "/" + s.imagem : s.youtube_id ? "https://i.ytimg.com/vi/" + encodeURIComponent(s.youtube_id) + "/mqdefault.jpg" : null);
function escolherDuplicado(i, motivo0) {
  return new Promise((resolve) => {
    const tw = i.tipo === "tweet", oque = tw ? "tweet" : "meme", idT = uid("dt"), idB = uid("db"), idM = uid("dm"), nome = uid("dup"); let feito = null, alvo = null, vez = 0, t = 0;
    const busca = h("input", { id: idB, type: "search", maxLength: 300, autocomplete: "off", placeholder: tw ? "Texto do tweet, @ ou link do tweet no site" : "Título ou link do meme no site" });
    const lista = h("div", { class: "dup-l", role: "radiogroup", "aria-label": "Repetido de qual?" }), estado = h("p", { class: "mini", role: "status" }), previa = h("p", { class: "dup-pv" });
    const msg = h("textarea", { id: idM, maxLength: 300, rows: 2, value: motivo0 || "" });
    const ok = h("button", { class: "b pri", type: "submit", disabled: true }, "Marcar como duplicado");
    const fila = (s) => s.tipo === "envio";
    function pinta() {
      ok.disabled = !alvo;
      trocar(previa, alvo ? [h("b", null, "Quem enviou vai ler: "), fila(alvo) ? "“Outra pessoa já havia enviado este mesmo " + oque + " primeiro, e ele está na fila de aprovação.”" : "“Este " + oque + " já está no site”, com o link de “" + alvo.titulo + "”."] : "Escolha acima. Quem enviou vai ver qual é o repetido.");
    }
    const opcao = (s) => { const img = capaSemelhante(s), marcado = alvo && alvo.tipo === s.tipo && String(alvo.id) === String(s.id);
      const r = h("input", { type: "radio", name: nome, on: { change: () => { alvo = s; pinta(); } } }); r.checked = !!marcado;
      return h("label", { class: "dup-op" }, r, img ? h("img", { src: img, alt: "", loading: "lazy", referrerpolicy: "no-referrer" }) : h("span", { class: "dup-si", "aria-hidden": "true" }),
        h("span", { class: "dup-tx" }, h("b", null, s.titulo), h("span", null, chip(fila(s) ? "Na fila" : "No site", fila(s) ? "warn" : "ok"), s.ano ? " " + s.ano : "", s.pct ? " · " + s.pct + "% parecido" : ""))); };
    const mostra = (l, tx) => { if (alvo && !l.some((s) => s.tipo === alvo.tipo && String(s.id) === String(alvo.id))) l = [alvo, ...l]; trocar(lista, l.map(opcao)); estado.textContent = tx; pinta(); };
    const sugestoes = (i.semelhantes || []).filter((s) => podeSerOriginal(i, s));
    const inicio = () => mostra(sugestoes, sugestoes.length ? "Os mais parecidos. Se não for nenhum destes, procure acima." : "Procure pelo título para achar o repetido.");
    async function procura() { const q = busca.value.trim(), eu = ++vez; if (q.length < 2) return inicio(); estado.textContent = "Procurando…";
      const r = await api("GET", "/api/mod/fila/" + encodeURIComponent(i.id) + "/duplicados?busca=" + encodeURIComponent(q)); if (eu !== vez) return;
      if (!r.ok) return mostra([], msgErro(r)); const l = r.data.itens || []; mostra(l, l.length ? l.length + (l.length === 1 ? " resultado." : " resultados.") : "Nada com “" + q + "” no site nem na fila."); }
    busca.addEventListener("input", () => { clearTimeout(t); t = setTimeout(procura, 250); });
    busca.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); clearTimeout(t); procura(); } });
    const sai = (x) => { feito = x; dlg.close(); };
    const dlg = h("dialog", { "aria-labelledby": idT, class: "dup-dlg" }, h("form", { class: "dlg", on: { submit: (e) => { e.preventDefault(); if (alvo) sai({ alvo, motivo: msg.value.trim() }); } } },
      h("header", null, h("h2", { id: idT }, "Repetido de qual?")),
      h("div", { class: "corpo" }, h("p", null, "Envio: “" + i.titulo + "”"), h("div", { class: "campo" }, h("label", { for: idB }, "Procurar no site e na fila"), busca), estado, lista, previa,
        h("div", { class: "campo" }, h("label", { for: idM }, "Mensagem extra (opcional)"), msg)),
      h("footer", null, h("button", { class: "b fora", type: "button", on: { click: () => sai({ alvo: null, motivo: msg.value.trim() }) } }, "Não achei o original"), h("button", { class: "b", type: "button", on: { click: () => dlg.close() } }, "Cancelar"), ok)));
    dlg.addEventListener("close", () => { clearTimeout(t); resolve(feito); });
    inicio(); abrirDialogo(dlg); busca.focus();
  });
}
// meme oculto não serve (quem enviou não conseguiria abrir), nem envio que chegou depois deste (não foi "o primeiro")
const podeSerOriginal = (i, s) => (s.tipo === "envio" ? Number(s.id) < Number(i.id) : s.status !== "oculto");
function blocoSemelhantes(i, votar) {
  const todos = Array.isArray(i.semelhantes) ? i.semelhantes : [];
  if (!todos.length) return h("p", { class: "mod-sem baixo mod-sem-nada" }, "Nenhum meme parecido.");
  // com um provável duplicado, os "pouco parecidos" só atrapalham: ficam de fora
  const sem = todos[0].pct >= SEM_DUPLICADO ? todos.filter((s) => s.pct >= SEM_PARECIDO) : todos;
  const nomeAlvo = (s) => (s.tipo === "envio" ? "envio #" + s.id + " (na fila)" : "meme " + s.id);
  const top = sem[0], [rotTop, clsTop] = NIVEL_SEM[top.nivel] || NIVEL_SEM.baixo;
  return h("details", { class: "mod-sem " + (top.nivel || "baixo") },
    h("summary", { class: "mod-sem-top" }, chip(top.pct + "% · " + rotTop, clsTop), " ", h("span", null, "com ", h("b", null, top.titulo), top.ano ? " (" + top.ano + ")" : "")),
    h("ol", { class: "mod-sem-lista", "aria-label": "Memes parecidos com este envio" }, sem.map((s) => {
      const [rot, cls] = NIVEL_SEM[s.nivel] || NIVEL_SEM.baixo, img = capaSemelhante(s);
      const titulo = s.tipo === "meme" ? h("a", { href: "/meme/" + encodeURIComponent(s.id), target: "_blank", rel: "noopener" }, s.titulo) : h("span", null, s.titulo);
      return h("li", { class: "mod-sem-it" },
        img ? h("img", { class: "mod-sem-img", src: img, alt: "", loading: "lazy", referrerpolicy: "no-referrer" }) : h("span", { class: "mod-sem-img vazio", "aria-hidden": "true" }),
        h("div", { class: "mod-sem-txt" },
          h("p", { class: "mod-sem-tit" }, chip(s.pct + "%", cls), " ", titulo, s.ano ? " · " + s.ano : "", s.tipo === "envio" ? " · na fila" : ""),
          h("p", { class: "mini" }, rot + (s.motivos && s.motivos.length ? ": " + s.motivos.join(", ") : ""))),
        i.meu_voto || s.pct < SEM_PARECIDO || !podeSerOriginal(i, s) ? null : h("button", { class: "b", type: "button", title: "Votar duplicado deste " + nomeAlvo(s),
          on: { click: () => votar("duplicado", s) } }, "Duplicado deste"));
    })));
}

/** Versão de um meme: só o nome e a fonte mudam (o resto vem do original). */
function editarVersao(i) {
  const orig = { titulo: i.titulo, credito_por: i.credito_por || null, credito_url: i.credito_url || null };
  return formulario({ titulo: "Ajustar versão: " + i.titulo, ok: "Salvar ajuste", valores: orig, intro: "Versão de “" + i.versao_de.titulo + "”. Ela continua na fila para votar, e " + (i.autor || "quem enviou") + " recebe um aviso.", extra: "Só pedir ajuste ao autor",
    campos: [{ n: "titulo", r: "Nome da versão", t: "texto", req: true, max: 40, caps: "nome" }, { n: "credito_por", r: "Quem fez (opcional)", t: "texto", nulo: true, max: 120, meia: true }, { n: "credito_url", r: "Link de onde veio (opcional)", t: "texto", nulo: true, max: 500, meia: true }],
    salvar: async (v) => {
      const corpo = {}; for (const k of Object.keys(orig)) if ((v[k] ?? null) !== orig[k]) corpo[k] = v[k];
      return Object.keys(corpo).length ? api("PATCH", "/api/mod/fila/" + encodeURIComponent(i.id), corpo) : { ok: true, data: { semMudanca: true } };
    } });
}

/** Editor do envio para quem modera (PATCH /api/mod/fila/:id). Resolve com a resposta, { extra: true } (só pedir ajuste) ou null. */
async function editarEnvio(i) {
  if (i.versao_de) return editarVersao(i);
  const img = i.tipo === "imagem", cats = await carregaCategorias();
  const temCat = (c) => c && !cats.includes(c) ? [c] : [];
  const ops = [...new Set([...cats, ...temCat(i.categoria), ...(i.categorias || [])])];
  await Pers.carregar();
  const orig = { titulo: i.titulo, donos: { ids: i.personalidades || [], novo: i.programa_novo || "" }, ano: i.ano, categoria: i.categoria || "", data: i.data || null, categorias: i.categorias || [], descricao: i.descricao || null,
    cuidado_tipo: i.cuidado_tipo || "",
    ...(img ? { origem_url: /^https?:\/\//.test(i.url || "") ? i.url : null, credito_por: i.credito_por || null, credito_url: i.credito_url || null }
      : { url: i.url, inicio: i.inicio ? tempoTexto(Number(i.inicio)) : null, fim: i.fim ? tempoTexto(Number(i.fim)) : null, vertical: i.vertical == null ? "" : String(i.vertical), video_corte: i.video_corte || null }) };
  const campos = [
    { t: "secao", r: "O meme" },
    { n: "titulo", r: "Título", t: "texto", req: true, max: 200, caps: "título" },
    { n: "ano", r: "Ano", t: "num", req: true, meia: true }, { n: "categoria", r: "Categoria principal", t: "sel", ops: [["", img ? "Imagens (padrão)" : "Vídeos (padrão)"], ...ops], meia: true },
    { n: "data", r: "Data que viralizou: dia e mês (opcional)", t: "diames", dica: "O ano é o do campo Ano." },
    { n: "categorias", r: "Outras categorias (opcional)", t: "multi", ops },
    { n: "donos", r: "De quem é o meme (opcional)", t: "donos", dica: "O meme entra na página da pessoa ou do programa na Memepédia. Programa novo ganha a página quando o meme for aprovado." },
    ...(img ? [
      { t: "secao", r: "A imagem" },
      { n: "origem_url", r: "Link de onde a imagem veio (opcional)", t: "texto", nulo: true, max: 500 },
      { n: "credito_por", r: "Fonte: nome (opcional)", t: "texto", nulo: true, max: 120, meia: true },
      { n: "credito_url", r: "Fonte: link (opcional)", t: "texto", nulo: true, max: 500, meia: true }
    ] : [
      { t: "secao", r: "O vídeo" },
      { n: "url", r: "Link do vídeo", t: "texto", req: true, max: 500, dica: "YouTube, TikTok, X (Twitter) ou Instagram." },
      { n: "video_corte", r: "Recorte do vídeo do X", t: "recorteX", de: "url" },
      { n: "inicio", r: "Começar em (opcional)", t: "texto", nulo: true, max: 10, meia: true, dica: "Ex.: 1:30. Só para YouTube." },
      { n: "fim", r: "Terminar em (opcional)", t: "texto", nulo: true, max: 10, meia: true, dica: "Ex.: 1:45. O player para ali." },
      { n: "vertical", r: "Vídeo vertical?", t: "sel", meia: true, ops: [["", "Automático"], ["true", "Sim, vertical"], ["false", "Não, deitado"]] }
    ]),
    { t: "secao", r: "Contexto e cuidado" },
    { n: "descricao", r: "Descrição", t: "area", nulo: true, max: 2000 },
    { n: "cuidado_tipo", r: "Selo de cuidado", t: "sel", ops: TEMAS_CUIDADO }
  ];
  return formulario({ titulo: "Ajustar envio: " + i.titulo, ok: "Salvar ajuste", valores: orig, campos,
    intro: "Corrija o que estiver errado e salve: o envio continua na fila para votar, e " + (i.autor || "quem enviou") + " recebe um aviso. Se preferir que a própria pessoa corrija, use “Só pedir ajuste ao autor”.",
    extra: "Só pedir ajuste ao autor",
    salvar: async (v) => {
      const corpo = {};
      for (const k of Object.keys(orig)) {
        if (k === "donos") { if (v.donos.ids.join() !== orig.donos.ids.join()) corpo.personalidades = v.donos.ids; if (v.donos.novo !== orig.donos.novo) corpo.programa_novo = v.donos.novo || null; continue; }
        let x = v[k];
        if (k === "video_corte") { if (!mesmoCorte(x, orig[k])) corpo[k] = x; continue; }
        if (k === "vertical") x = x === "" ? null : x === "true";
        if (k === "cuidado_tipo" || k === "categoria") x = x || null;
        const o = k === "vertical" ? (orig.vertical === "" ? null : orig.vertical === "true") : (k === "cuidado_tipo" || k === "categoria") ? orig[k] || null : orig[k];
        if (JSON.stringify(x ?? null) !== JSON.stringify(o ?? null)) corpo[k] = x;
      }
      if (corpo.ano !== undefined && (corpo.ano === null || Number.isNaN(corpo.ano))) return { ok: false, status: 422, data: { erro: "Corrija os campos marcados.", campos: { ano: "ano entre 1990 e o atual" } } };
      if (corpo.categoria === null) corpo.categoria = "";
      if (!Object.keys(corpo).length) return { ok: true, data: { semMudanca: true } };
      return api("PATCH", "/api/mod/fila/" + encodeURIComponent(i.id), corpo);
    } });
}

async function carregarRemocoes(box) {
  trocar(box, carregando("Carregando pedidos de remoção…")); contaMod(box, 0);
  const r = await api("GET", "/api/mod/remocoes");
  if (r.status === 404) return trocar(box, vazio("Os pedidos de remoção ainda não estão disponíveis neste servidor."));
  if (!r.ok) return trocar(box, erroEstado(msgErro(r), () => carregarRemocoes(box)));
  const todos = r.data.itens || [];
  contaMod(box, todos.filter((x) => x.status === "aberta").length, "aberta", "abertas");
  const idF = uid("rf");
  const sel = h("select", { id: idF, value: "aberta" }, h("option", { value: "aberta" }, "Abertas"), h("option", { value: "" }, "Todas"), h("option", { value: "atendida" }, "Atendidas"), h("option", { value: "negada" }, "Negadas"));
  const area = h("div");
  function desenhar() {
    contadores = [];
    const lista = todos.filter((x) => !sel.value || x.status === sel.value).sort((a, b) => (a.status === "aberta" ? 0 : 1) - (b.status === "aberta" ? 0 : 1) || new Date(a.prazo_em) - new Date(b.prazo_em));
    if (!lista.length) return trocar(area, vazio(sel.value === "aberta" ? "Nenhum pedido de remoção aberto." : "Nenhum pedido neste filtro."));
    trocar(area, h("ul", { class: "lista mod-grade" }, lista.map((x) => cartaoRemocao(x, box))));
  }
  sel.addEventListener("change", desenhar);
  trocar(box, h("div", { class: "filtros" }, h("div", { class: "campo" }, h("label", { for: idF }, "Mostrar"), sel)), area);
  desenhar();
}

function cartaoRemocao(x, box) {
  const aberta = x.status === "aberta";
  const cd = h("span", { class: "cd", role: "timer" });
  const atrasada = aberta && (x.atrasada || textoPrazo(x.prazo_em).atrasado);
  if (aberta) { const c = { el: cd, prazo: x.prazo_em, forcaAtraso: !!x.atrasada }; contadores.push(c); pintaPrazo(c); }
  async function decidir(dec) {
    const c = await confirmar(dec === "atendida"
      ? { titulo: "Atender o pedido?", texto: "O meme \"" + (x.meme_titulo || x.meme_id) + "\" sai do site. Confirme só se o pedido é legítimo.", ok: "Atender e tirar do site", perigo: true }
      : { titulo: "Negar o pedido?", texto: "O meme \"" + (x.meme_titulo || x.meme_id) + "\" continua no site e o pedido fica como negado.", ok: "Negar pedido" });
    if (!c) return;
    const r = await api("POST", "/api/mod/remocoes/" + encodeURIComponent(x.id), { decisao: dec });
    if (!r.ok) { aviso(msgErro(r), "erro"); return; }
    aviso(dec === "atendida" ? "Pedido atendido: o meme saiu do site." : "Pedido negado.", "ok");
    carregarRemocoes(box);
  }
  return h("li", { class: "item mod-item" + (atrasada ? " atrasada" : "") },
    h("div", { class: "item-h" }, h("h3", null, x.meme_titulo || x.meme_id), x.meme_id ? h("span", { class: "chip cod" }, x.meme_id) : null,
      chip(aberta ? (atrasada ? "Aberta · atrasada" : "Aberta") : x.status === "atendida" ? "Atendida" : "Negada", aberta ? (atrasada ? "bad" : "warn") : x.status === "atendida" ? "ok" : "")),
    h("div", { class: "meta" }, h("span", null, "Pedido por " + (x.solicitante || "—")), x.contato ? h("span", null, "Contato: " + x.contato) : null, h("span", null, "Recebido em " + quando(x.criado_em))),
    x.motivo ? h("p", { class: "txt" }, x.motivo) : null,
    aberta ? h("p", null, cd) : h("p", { class: "mini" }, x.respondido_em ? "Respondido em " + quando(x.respondido_em) : ""),
    aberta ? h("div", { class: "acts" }, h("button", { class: "b bad", type: "button", on: { click: () => decidir("atendida") } }, "Atender (tirar do site)"), h("button", { class: "b", type: "button", on: { click: () => decidir("negada") } }, "Negar")) : null);
}

// ---------- Usuários ----------
function abaUsuarios(p) {
  const idB = uid("ub"), idP = uid("up"), idN = uid("un");
  const busca = h("input", { id: idB, type: "search", maxLength: 20, autocomplete: "off", "aria-describedby": idB + "e" });
  const erroB = h("p", { class: "erro", id: idB + "e" });
  const papel = h("select", { id: idP }, h("option", { value: "" }, "Todos"), Object.entries(PAPEL).map(([v, r]) => h("option", { value: v }, r)));
  const ban = h("select", { id: idN }, h("option", { value: "" }, "Todos"), h("option", { value: "0" }, "Não banidos"), h("option", { value: "1" }, "Banidos"));
  const box = h("div"); let lp = null;
  const form = h("form", { class: "filtros", role: "search", on: { submit: (e) => { e.preventDefault(); filtrar(); } } },
    h("div", { class: "campo larg" }, h("label", { for: idB }, "Apelido contém"), busca, erroB),
    h("div", { class: "campo" }, h("label", { for: idP }, "Papel"), papel), h("div", { class: "campo" }, h("label", { for: idN }, "Situação"), ban),
    h("button", { class: "b pri", type: "submit" }, "Filtrar"));
  function filtrar() {
    erroB.textContent = ""; busca.removeAttribute("aria-invalid");
    const b = busca.value.trim();
    if (b && !/^[A-Za-z0-9_.-]{1,20}$/.test(b)) { erroB.textContent = "Use só letras sem acento, números, ponto, hífen e sublinhado (até 20)."; busca.setAttribute("aria-invalid", "true"); busca.focus(); return; }
    lp = listaPaginada(box, {
      vazio: "Nenhum usuário encontrado com esses filtros.",
      buscar: async (antes) => {
        const q = new URLSearchParams({ limite: "50" }); if (b) q.set("busca", b); if (papel.value) q.set("papel", papel.value); if (ban.value) q.set("banido", ban.value); if (antes) q.set("antes", antes);
        const r = await api("GET", "/api/admin/usuarios?" + q); return { ...r, itens: r.data.items || [], proximo: r.data.proximo || null };
      },
      desenhar: linhaUsuario, resumo: (r, n) => n + " usuários carregados."
    });
  }
  trocar(p, form, box); filtrar();
}

function linhaUsuario(u) {
  const eleMesmo = eu.usuario && String(eu.usuario.id) === String(u.id);
  const idS = uid("papel");
  const sel = h("select", { id: idS, value: u.papel, disabled: eleMesmo, "aria-label": "Papel de " + u.apelido }, Object.entries(PAPEL).map(([v, r]) => h("option", { value: v }, r)));
  const porPatente = u.papel === "usuario" && (u.patente_modera || u.moderacao_bloqueada); // chegou a Moderador pelo XP
  const li = h("li", { class: "item" },
    h("div", { class: "item-h" }, h("h3", null, u.apelido || "(sem apelido)"), eleMesmo ? chip("você", "info") : null, chip(PAPEL[u.papel] || u.papel, u.papel === "admin" ? "warn" : u.papel === "moderador" ? "info" : ""), u.banido ? chip("Banido", "bad") : null, porPatente ? (u.moderacao_bloqueada ? chip("Moderação pausada", "bad") : chip("Modera pela patente", "info")) : null),
    h("div", { class: "meta" }, h("span", null, "ID " + u.id), h("span", null, u.xp + " XP"), h("span", null, u.moedas + " moedas"), h("span", null, "Criado em " + quando(u.criado_em)), h("span", null, "Último acesso: " + (u.ultimo_acesso ? quando(u.ultimo_acesso) : "nunca"))), autoria("usuarios:" + u.id, u.apelido),
    eleMesmo ? h("p", { class: "mini" }, "Esta é a sua conta: não dá para alterá-la aqui.")
      : h("div", { class: "acts" }, h("label", { for: idS }, "Papel"), sel,
        h("button", { class: "b " + (u.banido ? "" : "bad"), type: "button", on: { click: banir } }, u.banido ? "Desbanir" : "Banir"),
        porPatente ? h("button", { class: "b", type: "button", on: { click: frear } }, u.moderacao_bloqueada ? "Devolver a moderação" : "Pausar a moderação") : null));
  const troca = (novo) => { const n = linhaUsuario(novo); li.replaceWith(n); const f = $("select,button", n.querySelector(".acts") || n); if (f) f.focus(); };
  sel.addEventListener("change", async () => {
    const novo = sel.value;
    const c = await confirmar({ titulo: "Mudar o papel?", texto: "Mudar o papel de " + u.apelido + " para " + PAPEL[novo] + "?", ok: "Mudar papel" });
    if (!c) { sel.value = u.papel; return; }
    const r = await api("POST", "/api/admin/usuarios/" + encodeURIComponent(u.id) + "/papel", { papel: novo });
    if (!r.ok) { sel.value = u.papel; aviso(msgErro(r), "erro"); return; }
    aviso("Papel de " + u.apelido + " agora é " + PAPEL[novo] + ".", "ok"); troca(r.data.usuario || { ...u, papel: novo });
  });
  // tira (ou devolve) a moderação que veio da patente, sem mexer no XP
  async function frear() {
    const pausar = !u.moderacao_bloqueada;
    const c = await confirmar(pausar
      ? { titulo: "Pausar a moderação de " + u.apelido + "?", texto: "A pessoa continua com o XP e a patente, mas deixa de votar na fila e nas edições da Memepédia.", ok: "Pausar", perigo: true, motivo: { rotulo: "Motivo (opcional, até 200 caracteres; só a equipe vê)", max: 200 } }
      : { titulo: "Devolver a moderação para " + u.apelido + "?", texto: "A pessoa volta a moderar quem tem patente menor.", ok: "Devolver" });
    if (!c) return;
    const corpo = { bloqueada: pausar }; if (pausar && c.motivo) corpo.motivo = c.motivo;
    const r = await api("POST", "/api/admin/usuarios/" + encodeURIComponent(u.id) + "/moderacao", corpo);
    if (!r.ok) { aviso(msgErro(r), "erro"); return; }
    aviso(pausar ? "Moderação de " + u.apelido + " pausada." : u.apelido + " voltou a moderar.", "ok"); troca(r.data.usuario || { ...u, moderacao_bloqueada: pausar });
  }
  async function banir() {
    const banindo = !u.banido;
    const c = await confirmar(banindo
      ? { titulo: "Banir " + u.apelido + "?", texto: "A pessoa perde o acesso na hora e as sessões dela caem.", ok: "Banir", perigo: true, motivo: { rotulo: "Motivo (opcional, até 200 caracteres)", max: 200 } }
      : { titulo: "Desbanir " + u.apelido + "?", texto: "A pessoa volta a poder entrar no site.", ok: "Desbanir" });
    if (!c) return;
    const corpo = { banido: banindo }; if (banindo && c.motivo) corpo.motivo = c.motivo;
    const r = await api("POST", "/api/admin/usuarios/" + encodeURIComponent(u.id) + "/banir", corpo);
    if (!r.ok) { aviso(msgErro(r), "erro"); return; }
    aviso(u.apelido + (banindo ? " foi banido(a)." : " foi desbanido(a)."), "ok"); troca(r.data.usuario || { ...u, banido: banindo });
  }
  return li;
}

// ---------- Log ----------
const ACOES = ["meme.criar", "meme.editar", "carta.criar", "carta.editar", "colecao.editar", "era.editar", "usuario.papel", "usuario.banir", "usuario.desbanir", "usuario.moderacao_bloquear", "usuario.moderacao_liberar", "envio.decidir", "link.aprovar", "link.recusar", "feedback.excluir", "feedback.status", "comentario.excluir", "contribuidor.excluir"];
const fmt = (v) => (v == null ? "—" : typeof v === "object" ? JSON.stringify(v) : String(v));
function detalheLinhas(d) {
  if (d == null || d === "") return null;
  if (typeof d !== "object") return h("ul", { class: "det" }, h("li", null, String(d)));
  const itens = [];
  const campos = d.campos && typeof d.campos === "object" ? d.campos : null;
  if (campos) for (const [k, v] of Object.entries(campos)) {
    itens.push(v && typeof v === "object" && ("de" in v || "para" in v)
      ? h("li", null, h("b", null, k + ": "), h("span", { class: "de" }, fmt(v.de)), " → ", h("span", { class: "para" }, fmt(v.para)))
      : h("li", null, h("b", null, k + ": "), fmt(v)));
  }
  for (const [k, v] of Object.entries(d)) {
    if (k === "campos" && campos) continue;
    itens.push(k === "de" && "para" in d ? null : k === "para" && "de" in d ? h("li", null, h("span", { class: "de" }, fmt(d.de)), " → ", h("span", { class: "para" }, fmt(d.para))) : h("li", null, h("b", null, k + ": "), fmt(v)));
  }
  const f = itens.filter(Boolean);
  return f.length ? h("ul", { class: "det" }, f) : null;
}

function abaLog(p) {
  const idA = uid("la"), idU = uid("lu");
  const acao = h("input", { id: idA, type: "text", list: idA + "l", maxLength: 60, autocomplete: "off" });
  const usu = h("input", { id: idU, type: "text", inputmode: "numeric", maxLength: 18, autocomplete: "off" });
  const erroU = h("p", { class: "erro", id: idU + "e" });
  const box = h("div");
  function filtrar() {
    erroU.textContent = ""; usu.removeAttribute("aria-invalid");
    const a = acao.value.trim(), u = usu.value.trim();
    if (u && !/^\d{1,18}$/.test(u)) { erroU.textContent = "Digite só o número do ID."; usu.setAttribute("aria-invalid", "true"); usu.focus(); return; }
    listaPaginada(box, {
      vazio: "Nenhum registro no log com esses filtros.",
      buscar: async (antes) => { const q = new URLSearchParams({ limite: "50" }); if (a) q.set("acao", a); if (u) q.set("usuario_id", u); if (antes) q.set("antes", antes);
        const r = await api("GET", "/api/admin/log?" + q); return { ...r, itens: r.data.items || [], proximo: r.data.proximo || null }; },
      desenhar: (l) => h("li", { class: "item" },
        h("div", { class: "item-h" }, chip(l.acao, "info"), h("span", { class: "chip cod" }, l.alvo || "—"), h("span", { class: "mini" }, quando(l.criado_em))),
        h("div", { class: "meta" }, h("span", null, "Por " + (l.apelido || "token de emergência / sistema") + (l.usuario_id ? " (ID " + l.usuario_id + ")" : ""))), detalheLinhas(l.detalhe)),
      resumo: (r, n) => n + " registros carregados (do mais novo ao mais antigo)."
    });
  }
  trocar(p, h("form", { class: "filtros", role: "search", on: { submit: (e) => { e.preventDefault(); filtrar(); } } },
    h("div", { class: "campo larg" }, h("label", { for: idA }, "Ação (ex.: meme.editar)"), acao, h("datalist", { id: idA + "l" }, ACOES.map((a) => h("option", { value: a })))),
    h("div", { class: "campo" }, h("label", { for: idU }, "ID do usuário"), usu, erroU), h("button", { class: "b pri", type: "submit" }, "Filtrar")), box);
  filtrar();
}

// ---------- Mudanças do site (patch notes): tudo o que entrou no site, quem fez e quando ----------
// Dados de /api/admin/mudancas, gerados do histórico do git a cada publicação (scripts/gerar-mudancas.mjs).
const TIPO_MUDANCA = { novidade: ["Novidade", "ok"], correcao: ["Correção", "warn"], ajuste: ["Ajuste", "info"] };
const REPO_PR = "https://github.com/willianjack0/xixa-2/pull/";
const diaLongo = (iso) => { const d = new Date(iso); return isNaN(d) ? "—" : d.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" }); };
const diaCurto = (iso) => { const d = new Date(iso); return isNaN(d) ? "—" : d.toLocaleDateString("pt-BR"); };
const hora = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }); };
const semAcento = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function abaMudancas(p) {
  trocar(p, carregando("Carregando o histórico de mudanças…"));
  const POR_PAGINA = 40;
  (async () => {
    const r = await api("GET", "/api/admin/mudancas");
    if (!r.ok) { trocar(p, vazio(msgErro(r))); return; }
    const todos = Array.isArray(r.data.itens) ? r.data.itens : [];
    if (!todos.length) { trocar(p, vazio("Ainda não há mudanças registradas.")); return; }
    const idB = uid("mb"), idP = uid("mp"), idT = uid("mt");
    const busca = h("input", { id: idB, type: "search", maxLength: 80, autocomplete: "off", placeholder: "título, commit ou #PR" });
    const pessoas = [...new Set(todos.flatMap((m) => [m.autor, ...(m.colaboradores || [])]).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));
    const pessoa = h("select", { id: idP }, h("option", { value: "" }, "Todas as pessoas"), pessoas.map((x) => h("option", { value: x }, x)));
    const tipo = h("select", { id: idT }, h("option", { value: "" }, "Tudo"), [["novidade", "Novidades"], ["correcao", "Correções"], ["ajuste", "Ajustes"]].map(([k, rot]) => h("option", { value: k }, rot)));
    const contagem = h("p", { class: "mini", role: "status" });
    const ul = h("ul", { class: "lista mud-lista" });
    const mais = h("button", { class: "b", type: "button" }, "Mostrar mais");
    const pager = h("div", { class: "pager" }, mais);
    let filtrados = todos, mostrados = 0, ultimoDia = "";

    const linha = (m) => {
      const [rot, cls] = TIPO_MUDANCA[m.tipo] || TIPO_MUDANCA.ajuste;
      const com = (m.colaboradores || []).length ? " · com " + m.colaboradores.join(", ") : "";
      const commits = m.commits || [];
      return h("li", { class: "item mud mud-" + (m.tipo || "ajuste") },
        h("div", { class: "item-h" }, chip(rot, cls), h("h3", null, m.titulo),
          m.pr ? h("a", { class: "chip cod", href: REPO_PR + m.pr, target: "_blank", rel: "noopener", "aria-label": "Abrir o PR #" + m.pr + " no GitHub (abre em nova aba)" }, "#" + m.pr) : chip("direto, sem PR")),
        h("div", { class: "meta" },
          h("span", null, h("b", null, "Por " + m.autor), com),
          h("span", null, "Feita em " + diaCurto(m.data) + (hora(m.data) ? " às " + hora(m.data) : "")),
          m.no_ar ? chip("No ar desde " + diaCurto(m.no_ar), "ok") : chip("Ainda não está no ar", "warn")),
        commits.length > 1 || (commits.length === 1 && commits[0].titulo !== m.titulo)
          ? h("details", { class: "mud-det" }, h("summary", null, commits.length === 1 ? "Ver o commit" : "Ver os " + commits.length + " commits"),
            h("ul", { class: "mud-commits" }, commits.map((c) => h("li", null, h("code", null, c.sha), " ", c.titulo, h("span", { class: "mini" }, " — " + c.autor + ", " + diaCurto(c.data))))))
          : null);
    };
    function pintarMais() {
      const ate = Math.min(filtrados.length, mostrados + POR_PAGINA);
      for (; mostrados < ate; mostrados++) {
        const m = filtrados[mostrados], dia = diaLongo(m.data);
        if (dia !== ultimoDia) { ultimoDia = dia; ul.append(h("li", { class: "mud-dia", role: "presentation" }, h("h2", null, dia))); }
        ul.append(linha(m));
      }
      pager.hidden = mostrados >= filtrados.length;
      contagem.textContent = filtrados.length === todos.length
        ? `${todos.length} mudanças no total · mostrando ${mostrados}`
        : `${filtrados.length} de ${todos.length} mudanças com esses filtros · mostrando ${mostrados}`;
    }
    function filtrar() {
      const q = busca.value.trim().replace(/^#/, ""), sha = q.toLowerCase(), quem = pessoa.value, t = tipo.value;
      const base = todos.filter((m) => (!t || m.tipo === t) && (!quem || m.autor === quem || (m.colaboradores || []).includes(quem))
        ), direto = q ? base.filter((m) => String(m.pr) === q || (m.commits || []).some((c) => c.sha.startsWith(sha))) : [];
      filtrados = direto.length ? direto : Busca.filtrar(q, base, (m) => [m.titulo, (m.commits || []).map((c) => c.titulo).join(" ")]);
      mostrados = 0; ultimoDia = ""; ul.replaceChildren();
      if (!filtrados.length) { ul.append(h("li", { class: "estado" }, "Nenhuma mudança com esses filtros.")); pager.hidden = true; contagem.textContent = "0 mudanças com esses filtros."; return; }
      pintarMais();
    }
    let espera = null;
    busca.addEventListener("input", () => { clearTimeout(espera); espera = setTimeout(filtrar, 200); });
    pessoa.addEventListener("change", filtrar); tipo.addEventListener("change", filtrar);
    mais.addEventListener("click", () => { const antes = mostrados; pintarMais(); const prox = ul.querySelectorAll(".mud")[antes]; if (prox) { const a = prox.querySelector("h3"); a && a.setAttribute("tabindex", "-1"); a && a.focus(); } });
    const n = (t) => todos.filter((m) => m.tipo === t).length;
    trocar(p,
      h("p", { class: "mud-intro" }, "Tudo o que mudou no site, da mais nova para a mais antiga: cada PR (e cada commit que entrou direto) com quem fez, a data e quando foi para o ar. ",
        r.data.gerado_em ? h("span", { class: "mini" }, "Lista atualizada em " + quando(r.data.gerado_em) + ".") : null),
      h("div", { class: "mud-resumo" }, chip(n("novidade") + " novidades", "ok"), chip(n("correcao") + " correções", "warn"), chip(n("ajuste") + " ajustes", "info")),
      h("form", { class: "filtros", role: "search", on: { submit: (e) => { e.preventDefault(); filtrar(); } } },
        h("div", { class: "campo larg" }, h("label", { for: idB }, "Buscar"), busca),
        h("div", { class: "campo" }, h("label", { for: idT }, "Tipo"), tipo),
        h("div", { class: "campo" }, h("label", { for: idP }, "Quem fez"), pessoa)),
      contagem, ul, pager);
    filtrar();
  })();
}

// ---------- MCP: chaves de API e llms.txt ----------
const ESCOPOS_MCP = [
  ["ler", "Ler", "Buscar memes, conferir duplicados e listar valores válidos. Não altera nada."],
  ["escrever", "Escrever", "Criar e editar memes como rascunho oculto, anexar mídias e criar cartas."],
  ["publicar", "Publicar", "Publicar direto, sem passar pelo painel. Use só em chave de confiança."]
];
const ROTULO_ESCOPO = { ler: "Ler", escrever: "Escrever", publicar: "Publicar" };
const ESTADO_CHAVE = { ativa: ["Ativa", "ok"], expirada: ["Expirada", "warn"], revogada: ["Revogada", "bad"] };

function copiarTexto(texto, ok) {
  const fim = () => aviso(ok || "Copiado.", "ok");
  const falha = () => aviso("Não consegui copiar. Selecione o texto e copie à mão.", "erro");
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texto).then(fim, falha); else falha();
}

function linhaChave(c, recarregar) {
  const [rotEstado, clsEstado] = ESTADO_CHAVE[c.estado] || [c.estado, ""];
  const revogar = async () => {
    const r = await confirmar({ titulo: "Revogar a chave?", texto: `A chave "${c.nome}" (ns_mcp_${c.prefixo}…) para de funcionar na hora e não dá para reativar.`, ok: "Revogar", perigo: true });
    if (!r) return;
    const x = await api("DELETE", "/api/admin/mcp/chaves/" + c.id);
    if (x.ok) { aviso("Chave revogada.", "ok"); recarregar(); } else aviso(msgErro(x), "erro");
  };
  return h("li", { class: "item" + (c.estado === "ativa" ? "" : " feito") },
    h("div", { class: "item-h" }, h("h3", null, c.nome), chip(rotEstado, clsEstado), c.minha ? chip("Minha", "info") : null),
    h("div", { class: "meta" },
      h("span", { class: "cod" }, "ns_mcp_" + c.prefixo + "…"),
      h("span", null, "Dono: " + c.dono),
      h("span", null, "Escopos: " + (c.escopos || []).map((e) => ROTULO_ESCOPO[e] || e).join(", "))),
    h("div", { class: "meta" },
      h("span", null, "Criada: " + quando(c.criada_em)),
      h("span", null, "Expira: " + quando(c.expira_em)),
      h("span", null, "Último uso: " + (c.ultimo_uso_em ? quando(c.ultimo_uso_em) : "nunca"))),
    c.estado === "ativa" ? h("div", { class: "acts" }, h("button", { class: "b bad", type: "button", on: { click: revogar } }, "Revogar")) : null);
}

function abaMcp(p) {
  const lista = h("div"), segredoBox = h("div");
  const idN = uid("mn"), idV = uid("mv");
  const nome = h("input", { id: idN, type: "text", maxLength: 60, autocomplete: "off", required: true, "aria-describedby": idN + "e" });
  const erroNome = h("p", { class: "erro", id: idN + "e" });
  const validade = h("select", { id: idV, value: "90" }, [30, 90, 180, 365].map((d) => h("option", { value: String(d) }, d + " dias")));
  const caixas = {};
  const escopoCampos = ESCOPOS_MCP.map(([v, rot, dica]) => {
    const id = uid("me-" + v + "-");
    const cx = h("input", { id, type: "checkbox", checked: v !== "publicar", disabled: v === "ler" });
    caixas[v] = cx;
    return h("label", { class: "opc", for: id }, cx, h("span", null, h("b", null, rot), h("span", { class: "dica" }, " " + dica)));
  });
  const geral = h("p", { class: "erro", role: "alert" });
  const enviar = h("button", { class: "b pri", type: "submit" }, "Criar chave");

  async function criar(e) {
    e.preventDefault();
    erroNome.textContent = ""; geral.textContent = ""; nome.removeAttribute("aria-invalid");
    const n = nome.value.trim();
    if (!n) { erroNome.textContent = "Dê um nome para reconhecer a chave (ex.: Notebook do Xet)."; nome.setAttribute("aria-invalid", "true"); nome.focus(); return; }
    enviar.disabled = true;
    const escopos = ESCOPOS_MCP.map(([v]) => v).filter((v) => v === "ler" || caixas[v].checked);
    const r = await api("POST", "/api/admin/mcp/chaves", { nome: n, escopos, dias: Number(validade.value) });
    enviar.disabled = false;
    if (!r.ok) {
      const c = r.data && r.data.campos;
      if (c && c.nome) { erroNome.textContent = c.nome; nome.setAttribute("aria-invalid", "true"); nome.focus(); } else geral.textContent = msgErro(r);
      return;
    }
    nome.value = "";
    mostrarSegredo(r.data.chave, r.data.item);
    carregar();
  }

  function mostrarSegredo(chave, item) {
    const cmd = 'claude mcp add --transport http naosalvo ' + location.origin + '/mcp --header "Authorization: Bearer ' + chave + '"';
    const idS = uid("ms");
    const campo = h("input", { id: idS, class: "cod", type: "text", readOnly: false, value: chave, "aria-label": "Chave criada", spellcheck: "false", autocomplete: "off" });
    campo.readOnly = true;
    trocar(segredoBox, h("section", { class: "card segredo", role: "status" },
      h("h2", null, "Chave criada: copie agora"),
      h("p", { class: "txt" }, "Esta é a única vez que a chave aparece. Guarde num gerenciador de senhas. Se perder, revogue e crie outra."),
      h("div", { class: "chave-linha" }, campo, h("button", { class: "b pri", type: "button", on: { click: () => copiarTexto(chave, "Chave copiada.") } }, "Copiar chave")),
      h("p", { class: "mini" }, `Nome: ${item.nome} · escopos: ${item.escopos.map((e) => ROTULO_ESCOPO[e]).join(", ")} · expira em ${quando(item.expira_em)}`),
      h("p", { class: "txt" }, "Para conectar o Claude Code:"),
      h("pre", { class: "llms" }, cmd),
      h("div", { class: "acts" },
        h("button", { class: "b", type: "button", on: { click: () => copiarTexto(cmd, "Comando copiado.") } }, "Copiar comando"),
        h("button", { class: "b", type: "button", on: { click: () => { trocar(segredoBox); nome.focus(); } } }, "Já guardei, fechar"))));
    campo.focus(); campo.select();
  }

  async function carregar() {
    trocar(lista, carregando("Carregando as chaves…"));
    const r = await api("GET", "/api/admin/mcp/chaves");
    if (!r.ok) return trocar(lista, erroEstado(msgErro(r), carregar));
    const itens = r.data.items || [];
    if (!itens.length) return trocar(lista, vazio("Nenhuma chave criada ainda."));
    trocar(lista, h("ul", { class: "lista" }, itens.map((c) => linhaChave(c, carregar))));
  }

  // llms.txt: texto para a IA, com as habilidades e o modo de uso (gerado pelo servidor a partir do registro de ferramentas)
  const llmsBox = h("div");
  let llmsTexto = "";
  async function carregarLlms() {
    trocar(llmsBox, carregando("Carregando o llms.txt…"));
    let r;
    try { r = await fetch("/api/admin/mcp/llms.txt", { credentials: "same-origin" }); } catch (e) { return trocar(llmsBox, erroEstado("Sem conexão com o servidor.", carregarLlms)); }
    if (!r.ok) return trocar(llmsBox, erroEstado("Não consegui carregar o llms.txt (código " + r.status + ").", carregarLlms));
    llmsTexto = await r.text();
    trocar(llmsBox,
      h("div", { class: "acts" },
        h("button", { class: "b", type: "button", on: { click: () => copiarTexto(llmsTexto, "llms.txt copiado.") } }, "Copiar"),
        h("button", { class: "b", type: "button", on: { click: () => {
          const a = h("a", { href: URL.createObjectURL(new Blob([llmsTexto], { type: "text/plain;charset=utf-8" })), download: "llms.txt" });
          document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 0);
        } } }, "Baixar llms.txt")),
      h("pre", { class: "llms", tabindex: "0", "aria-label": "Conteúdo do llms.txt" }, llmsTexto));
  }

  trocar(p,
    h("section", { class: "sec" }, h("h2", null, "Criar chave de API"),
      h("p", { class: "mini" }, "Cada admin cria a sua. A chave age como você: se você deixar de ser admin, ela para de valer. Máximo de 5 chaves ativas por admin."),
      h("form", { class: "card form-chave", on: { submit: criar }, novalidate: true },
        h("div", { class: "campo" }, h("label", { for: idN }, "Nome da chave"), nome, erroNome),
        h("fieldset", { class: "escopos" }, h("legend", null, "O que a chave pode fazer"), escopoCampos),
        h("div", { class: "campo" }, h("label", { for: idV }, "Validade"), validade),
        geral, h("div", { class: "acts" }, enviar)),
      segredoBox),
    h("section", { class: "sec" }, h("h2", null, "Chaves"), lista),
    h("section", { class: "sec" }, h("h2", null, "llms.txt: habilidades e uso"),
      h("p", { class: "mini" }, "Texto para colar no assistente de IA (ou deixar o cliente MCP ler). É gerado a partir das ferramentas do servidor, então acompanha o que está ativo."), llmsBox));
  carregar(); carregarLlms();
}

// ---------- Memes ----------
let categorias = null;
async function carregaCategorias() {
  if (categorias) return categorias;
  const r = await api("GET", "/api/categorias");
  categorias = r.ok ? (r.data.itens || []).map((c) => c.nome) : [];
  return categorias;
}
const dia = (d) => (d ? String(d).slice(0, 10) : "");

function camposMeme(criando, tipo) {
  const video = tipo !== "foto";
  return (cats) => [
    { n: "_s1", t: "secao", r: "1. O meme" },
    { n: "titulo", r: "Título", t: "texto", req: true, max: 200, caps: "título", info: (id) => window.TituloDica.montar(id) },
    { n: "ano", r: "Ano", t: "num", req: true, meia: true }, { n: "categoria", r: "Categoria principal", t: "sel", req: true, ops: cats, meia: true },
    { n: "data", r: "Data que viralizou: dia e mês (opcional)", t: "diames", dica: "O ano é o do campo Ano. Sem o dia, vale o mês." },
    { n: "categorias", r: "Outras categorias (opcional)", t: "multi", ops: cats, criar: criarCategoria, rotCriar: "Nova categoria",
      dica: "O meme aparece também nestas categorias, além da principal." },
    { n: "donos", r: "De quem é o meme (opcional)", t: "donos", dica: "Meme de personalidade ou de programa não tem verbete próprio: entra na página dela na Memepédia. Quem tem o nome no título já vem escolhido ao salvar." },
    ...(video ? [
      { n: "_s2", t: "secao", r: "2. O vídeo" },
      { n: "youtube_id", r: "Link ou ID do YouTube", t: "texto", nulo: true, max: 200, dica: "Cole o link do YouTube. Link com o minuto (…?t=1m30s) já faz o vídeo começar ali." },
      { n: "duracao", r: "", t: "duracaoAuto", de: "youtube_id" },
      { n: "inicio", r: "Começar em (opcional)", t: "tempo", nulo: true, dica: "Ex.: 1:30. Só para YouTube.", meia: true },
      { n: "fim", r: "Terminar em (opcional)", t: "tempo", nulo: true, dica: "Ex.: 1:45. O player para ali, e a barra mostra só o trecho do meme.", meia: true },
      { n: "video_url", r: "Ou: vídeo do X (Twitter), Instagram ou TikTok", t: "texto", nulo: true, max: 300,
        dica: "Link completo do post (x.com/…/status/…, instagram.com/reel/…, tiktok.com/@…/video/…). Toca no player da época e quem não tem conta na rede também assiste." },
      { n: "video_corte", r: "Recorte do vídeo do X", t: "recorteX", de: "video_url" },
      { n: "vertical", r: "Vídeo vertical?", t: "sel", meia: true, ops: [["", "Automático"], ["true", "Sim, vertical"], ["false", "Não, deitado"]],
        dica: "Sim: abre no visual de TikTok, Shorts, Reels ou Kwai da época. Automático: o site descobre." }
    ] : [
      { n: "_s2", t: "secao", r: "2. A imagem" },
      { n: "imagem", r: "Imagem do meme", t: "imagemMeme", dica: "Qualquer formato de imagem: o painel converte e o servidor otimiza (WebP)." },
      { n: "versoes", r: "Outras versões (opcional)", t: "versoes", dica: "Remixes desta imagem. No player, a pessoa passa de uma para a outra; a busca também acha pelo nome da versão. A imagem de cima é sempre a primeira." }
    ]),
    { n: "_s3", t: "secao", r: "3. Contexto" },
    { n: "descricao", r: "Conta pra quem não viveu (descrição)", t: "area", nulo: true, max: 2000 },
    { n: "_sv", t: "secao", r: "É versão de outro meme? (opcional)", dica: "Funk, remix, paródia… de um meme que já está no site. Este continua com a página dele e aparece junto do original no player." },
    { n: "versao_de", r: "Meme original", t: "meme" },
    { n: "versao_tipo", r: "Tipo de versão", t: "sel", ops: TIPOS_VERSAO },
    { n: "_s4", t: "secao", r: "4. Selo de cuidado" },
    { n: "cuidado_tipo", r: "Conteúdo preconceituoso ou sensível?", t: "sel", ops: TEMAS_CUIDADO,
      dica: "Marque se o meme tem racismo, LGBTQIAPN+fobia, machismo, capacitismo, xenofobia, intolerância religiosa, gordofobia, etarismo, se fala de suicídio ou se é +18 (nudez, sexo, drogas ou violência forte; palavrão não conta). No site ele fica borrado até a pessoa escolher ver." },
    { n: "cuidado_nota", r: "Por que este meme tem o selo (opcional)", t: "area", nulo: true, max: 600,
      dica: "Uma ou duas frases sobre este meme. Ex.: \"A piada do vídeo é sobre a cor da pele de uma pessoa negra.\"" },
    { n: "_s5", t: "secao", r: "5. Acervo", dica: "Como o meme aparece no site." },
    ...(criando ? [{ n: "id", r: "Identificador (slug)", t: "texto", req: true, max: 80, slug: true, dica: "Letras minúsculas, números e hífen (ex.: nyan-cat). O espaço vira hífen sozinho. Não dá para mudar depois." }] : []),
    { n: "status", r: "Situação", t: "sel", ops: Object.entries(STATUS_MEME), meia: true },
    { n: "autor", r: "Autor (perfil que publicou)", t: "texto", nulo: true, max: 80, dica: "O canal ou @ que publicou o vídeo ou a imagem, não quem mandou o meme para o site. Em branco, o site preenche pelo link do YouTube, X, TikTok ou Instagram." },
    ...(video ? [{ n: "midias", r: "Imagens extras (capa, prints) — substituem a lista ao salvar", t: "midias" }] : [])
  ];
}
const CAMPOS_SIMPLES = ["titulo", "ano", "data", "categoria", "tipo", "status", "autor", "duracao", "youtube_id", "inicio", "fim", "video_url", "descricao", "cuidado_tipo", "cuidado_nota", "versao_de", "versao_tipo"];
const TIPOS_VERSAO = [["", "Escolha o tipo"], ["funk", "Funk"], ["remix", "Remix"], ["parodia", "Paródia"], ["dublagem", "Dublagem"], ["cover", "Cover"], ["montagem", "Montagem"], ["outra", "Outro tipo"]];
// temas do selo de cuidado (mesmos da API; o texto, a lei e as ONGs de cada um ficam no site)
const TEMAS_CUIDADO = [["", "Não tem"], ["racismo", "Racismo"], ["lgbtfobia", "LGBTQIAPN+fobia"], ["machismo", "Machismo"], ["capacitismo", "Capacitismo"],
  ["xenofobia", "Xenofobia (inclusive contra nordestinos e nortistas)"], ["intolerancia_religiosa", "Intolerância religiosa"], ["gordofobia", "Gordofobia"], ["etarismo", "Etarismo"], ["suicidio", "Suicídio (piada ou menção)"], ["adulto", "+18 (sexo, nudez, violência forte ou drogas)"]];
const NOME_CUIDADO = Object.fromEntries(TEMAS_CUIDADO.filter(([v]) => v).map(([v, r]) => [v, r.split(" (")[0]]));
// palavras que costumam aparecer em meme preconceituoso: ao salvar SEM selo, o painel pergunta (não marca nada sozinho)
const PISTAS_CUIDADO = [
  ["racismo", /\bmacac|crioul|neguinh|nega maluca|cabelo (ruim|duro|de bombril)|blackface|\bescrav/i],
  ["lgbtfobia", /\bviad|\bbicha|boiola|baitola|sapat[aã]o|traveco|\bgay\b/i],
  ["machismo", /\bvadia|piranh|lugar de mulher|mulher no volante|\bputa\b/i],
  ["capacitismo", /retardad|aleijad|\bmongol|d[eé]bil mental|\bdoido varrido/i],
  ["xenofobia", /\bbaian[oa]s?\b|\bpara[ií]ba\b|nordestin|\bnortist|\bbolivian|haitian|venezuelan/i],
  ["intolerancia_religiosa", /macumb|chuta que [eé]|\bdemoni|\bpai de santo|m[aã]e de santo/i],
  ["gordofobia", /\bbaleia|rolha de po[cç]o|\bgord[ao]s?\b|\bobes/i],
  ["etarismo", /\bvelh(o|a|ote)s?\b|\bv[eé]i[oa]\b|\bcaqu[eé]tic/i],
  ["suicidio", /\bsuic[ií]d|pr[oó]pria vida|\bme matar\b|\bvou me matar|\bse enforc|\bpular da ponte/i],
  ["adulto", /\+ ?18\b|\bnud[ae]s?\b|pelad[ao]|\bporn|\bsexo\b|\bputaria\b|\bsafad/i]];
const pistasCuidado = (v) => { const txt = [v.titulo, v.descricao].filter(Boolean).join(" "); return PISTAS_CUIDADO.filter(([, re]) => re.test(txt)).map(([t]) => NOME_CUIDADO[t]); };
const simNao = (v) => (v === "true" ? true : v === "false" ? false : null);

const chaveMidias = (l) => JSON.stringify(l.map((x) => ["tipo", "caminho", "nome", "origem_url", "credito_por", "credito_url", "largura", "altura"].map((k) => x[k] ?? null)));
async function abrirMeme(m, aoSalvar) {
  const criando = !m;
  const [cats] = await Promise.all([carregaCategorias(), Pers.carregar()]);
  let orig = null;
  if (!criando) {
    const r = await api("GET", "/api/admin/memes/" + encodeURIComponent(m.id));
    if (!r.ok) { aviso(msgErro(r), "erro"); return; }
    orig = { ...r.data, meme_titulo: r.data.versao_titulo, versao_tipo: r.data.versao_tipo || "", data: dia(r.data.data), midias: r.data.midias || [], categorias: r.data.categorias || [], vertical: r.data.vertical == null ? "" : String(r.data.vertical), cuidado_tipo: r.data.cuidado_tipo || "", donos: { ids: r.data.personalidades || [], novo: "" } };
  }
  const lista = (v) => { const s = [...cats]; if (v && !s.includes(v)) s.unshift(v); return s; };
  const tipo = criando ? await escolherTipoMeme() : orig.tipo === "foto" ? "foto" : "video";
  if (!tipo) return;
  if (!criando && tipo === "foto") { const im = orig.midias.find((x) => x.tipo === "imagem"); orig.imagem = im ? { ...im } : null; orig.versoes = orig.midias.filter((x) => x.tipo === "imagem" && x !== im); }
  const campos = camposMeme(criando, tipo)(lista(orig && orig.categoria));
  const r = await formulario({
    titulo: criando ? "Novo meme" : "Editar meme: " + orig.titulo, campos, ok: criando ? "Criar meme" : "Salvar meme",
    valores: criando ? { tipo, status: "publicado", categoria: (tipo === "foto" && cats.includes("Imagens") ? "Imagens" : cats[0]) || "", midias: [], categorias: [], vertical: "", cuidado_tipo: "" } : orig,
    salvar: async (v) => {
      v.tipo = tipo;
      if (v.duracao) { v.duracao = await v.duracao; if (v.duracao === undefined && orig) v.duracao = orig.duracao; }
      if (!v.versao_de) v.versao_tipo = "";
      else if (!v.versao_tipo) return { ok: false, status: 422, data: { erro: "Corrija os campos marcados.", campos: { versao_tipo: "escolha o tipo de versão" } } };
      if (tipo === "foto") {
        if (!v.imagem) return { ok: false, status: 422, data: { erro: "Escolha a imagem do meme (arquivo ou link).", campos: { imagem: "obrigatória" } } };
        const { id: _i, ...img } = v.imagem; v.midias = [img, ...v.versoes, ...(orig ? orig.midias.filter((x) => x.tipo !== "imagem").map(({ id, ...x }) => x) : [])];
        for (const k of ["youtube_id", "inicio", "fim", "video_url", "duracao"]) v[k] = criando ? undefined : orig && orig[k] != null ? null : undefined;
      }
      for (const k of ["inicio", "fim"]) if (Number.isNaN(v[k])) return { ok: false, status: 422, data: { erro: "Corrija os campos marcados.", campos: { [k]: "use o tempo, como 3:17 ou 1:02:03" } } };
      if (v.fim && v.fim <= (v.inicio || 0)) return { ok: false, status: 422, data: { erro: "Corrija os campos marcados.", campos: { fim: "precisa ser depois do começo" } } };
      // sem selo, mas com palavras que costumam vir em meme preconceituoso: pergunta antes de salvar
      const pistas = !v.cuidado_tipo && (criando || orig.cuidado_tipo == null) && !(orig && orig._semSelo) ? pistasCuidado(v) : [];
      if (pistas.length) {
        const c = await confirmar({ titulo: "Este meme precisa do selo de cuidado?", ok: "Salvar sem selo",
          texto: "O título ou a descrição têm palavras que costumam aparecer em conteúdo preconceituoso (" + pistas.join(", ") + "). Se o meme tiver preconceito, cancele e escolha o tema em \"Selo de cuidado\". Se não tiver, pode salvar assim." });
        if (!c) { const sel = document.querySelector('dialog select[id^="f-cuidado_tipo-"]'); if (sel) sel.focus(); return null; }
        if (orig) orig._semSelo = true;
      }
      const extras = v.categorias.filter((c) => c !== v.categoria);
      // programa escrito na hora: a página é criada antes de salvar o meme
      if (v.donos.novo) {
        const n = await api("POST", "/api/admin/personalidades", { nome: v.donos.novo, tipo: "programa" });
        if (!n.ok) return { ok: false, status: n.status, data: { erro: "Corrija os campos marcados.", campos: { donos: msgErro(n) } } };
        await Pers.carregar(true); v.donos.ids.push(n.data.personalidade.id);
      }
      const nomeNoTitulo = Pers.itens.filter((p) => p.memes && (p.termos || []).some((t) => (" " + Pers.dobra(v.titulo).replace(/[^a-z0-9]+/g, " ") + " ").includes(" " + t.replace(/[^a-z0-9]+/g, " ").trim() + " "))).map((p) => p.id);
      if (criando) { const corpo = { id: v.id }; for (const k of CAMPOS_SIMPLES) if (v[k] !== undefined && v[k] !== null && v[k] !== "") corpo[k] = v[k]; if (v.midias.length) corpo.midias = v.midias;
        if (v.vertical) corpo.vertical = simNao(v.vertical); if (v.video_corte) corpo.video_corte = v.video_corte; if (extras.length) corpo.categorias = extras; if (v.donos.ids.length) corpo.personalidades = [...new Set([...v.donos.ids, ...nomeNoTitulo])].slice(0, 6); return api("POST", "/api/admin/memes", corpo); }
      const corpo = {}; for (const k of CAMPOS_SIMPLES) if (norm(v[k]) !== norm(orig[k])) corpo[k] = v[k] === undefined ? null : v[k];
      if (v.vertical !== orig.vertical) corpo.vertical = simNao(v.vertical);
      if (tipo !== "foto" && !mesmoCorte(v.video_corte, orig.video_corte)) corpo.video_corte = v.video_corte;
      if ([...extras].sort().join("|") !== [...orig.categorias].sort().join("|")) corpo.categorias = extras;
      if (v.midias && chaveMidias(v.midias) !== chaveMidias(orig.midias)) corpo.midias = v.midias;
      if ([...v.donos.ids].sort().join() !== [...orig.donos.ids].sort().join()) corpo.personalidades = v.donos.ids;
      if (!Object.keys(corpo).length) return { ok: true, data: { semMudanca: true } };
      return api("PATCH", "/api/admin/memes/" + encodeURIComponent(m.id), corpo);
    }
  });
  if (!r) return;
  if (r.data.semMudanca) { aviso("Nada mudou.", "ok"); return; }
  aviso(criando ? "Meme criado." : "Meme salvo.", "ok"); aoSalvar(r.data.meme);
}

// tweets (nãotwitter), na mesma aba dos memes: editar o que mais se corrige, ocultar e apagar. O que falta (memes ligados, página da pessoa) fica no "Corrigir" da página do tweet
const SIM_NAO = [["nao", "Não"], ["sim", "Sim"]];
async function abrirTweet(t, aoSalvar) {
  const cats = await carregaCategorias(), ci = t.citado || {};
  const orig = { ...t, foto: t.foto_propria, citado_nome: ci.nome || "", citado_usuario: ci.usuario || "", citado_texto: ci.texto || "", categorias: t.categorias || [] };
  const MARCAS = ["apagado", "adulto", "nao_oficial"]; for (const k of MARCAS) orig[k] = t[k] ? "sim" : "nao";
  const r = await formulario({ titulo: "Editar tweet de @" + t.usuario, valores: orig, ok: "Salvar tweet",
    intro: t.conferido ? "O @ e a data foram conferidos no X, por isso não mudam." : "",
    campos: [{ n: "_s1", t: "secao", r: "1. O tweet" }, { n: "nome", r: "Nome", t: "texto", req: true, max: 80, meia: true }, { n: "usuario", r: "@ do perfil", t: "texto", req: true, max: 16, ro: t.conferido, meia: true },
      { n: "texto", r: "Texto", t: "area", max: 4000 }, { n: "data", r: "Data", t: t.conferido ? "texto" : "data", req: true, ro: t.conferido, meia: true },
      ...(t.conferido ? [] : [{ n: "precisao", r: "A data está certa?", t: "sel", meia: true, ops: [["dia", "Sim, o dia certo"], ["mes", "Só o mês e o ano"], ["ano", "Só mais ou menos o ano"]] }]),
      { n: "contexto", r: "Contexto (opcional)", t: "area", nulo: true, max: 1500, dica: "A história por trás. Aparece no botão \"Ver contexto\"." },
      { n: "categorias", r: "Categorias (opcional)", t: "multi", ops: cats.filter((c) => !["Tweets", "Vídeos", "Imagens"].includes(c)), dica: "\"Tweets\" já vale para todos." },
      { n: "_s2", t: "secao", r: "2. Imagens" }, { n: "foto", r: "Foto do perfil no Twitter", t: "foto" }, { n: "imagem", r: "Imagem do tweet", t: "foto" },
      { n: "_s3", t: "secao", r: "3. Tweet citado (opcional)", dica: "O tweet que ele estava comentando. Para tirar, deixe os três vazios." },
      { n: "citado_nome", r: "Nome", t: "texto", max: 80, meia: true }, { n: "citado_usuario", r: "@", t: "texto", max: 16, meia: true }, { n: "citado_texto", r: "Texto do citado", t: "area", max: 4000, rows: 3 },
      { n: "_s4", t: "secao", r: "4. Situação" }, { n: "status", r: "No site", t: "sel", ops: Object.entries(STATUS_TWEET), meia: true }, { n: "apagado", r: "Foi apagado no Twitter?", t: "sel", ops: SIM_NAO, meia: true },
      { n: "adulto", r: "É +18?", t: "sel", ops: SIM_NAO, meia: true }, { n: "nao_oficial", r: "Perfil não oficial?", t: "sel", ops: SIM_NAO, meia: true }],
    salvar: async (v) => {
      const c = {}; for (const k of ["nome", "texto", "contexto", "status", "foto", "imagem", ...(t.conferido ? [] : ["usuario", "data", "precisao"])]) if (norm(v[k]) !== norm(orig[k])) c[k] = v[k];
      if (c.usuario) c.usuario = c.usuario.replace(/^@/, ""); if ("imagem" in c) c.imagem_largura = c.imagem_altura = null;
      for (const k of MARCAS) if (v[k] !== orig[k]) c[k] = v[k] === "sim";
      if ([...v.categorias].sort().join("|") !== [...orig.categorias].sort().join("|")) c.categorias = v.categorias;
      if (["nome", "usuario", "texto"].some((k) => norm(v["citado_" + k]) !== norm(orig["citado_" + k]))) c.citado = v.citado_nome || v.citado_usuario || v.citado_texto ? { nome: v.citado_nome, usuario: v.citado_usuario, texto: v.citado_texto } : null;
      if (!Object.keys(c).length) return { ok: true, data: { semMudanca: true } };
      const x = await api("PATCH", "/api/admin/tweets/" + t.id, c);
      if (!x.ok && x.data && x.data.campos && x.data.campos.citado) { x.data.campos.citado_texto = x.data.campos.citado; delete x.data.campos.citado; }
      return x;
    } });
  if (!r) return;
  if (r.data.semMudanca) { aviso("Nada mudou.", "ok"); return; }
  aviso("Tweet salvo.", "ok"); aoSalvar();
}
const STATUS_TWEET = { publicado: "Publicado", oculto: "Oculto" };
/** Lista de tweets da aba Memes. O servidor manda todos de uma vez; os filtros são feitos aqui. */
function listaTweets(box, f) {
  let todos = null;
  const lp = listaPaginada(box, { vazio: "Nenhum tweet encontrado com esses filtros.",
    buscar: async (off) => {
      if (!off || !todos) { const r = await api("GET", "/api/admin/tweets"); if (!r.ok) return r;
        todos = (r.data.itens || []).filter((t) => (!f.ano || t.data.startsWith(f.ano)) && (!f.status || t.status === f.status) && (!f.cat || f.cat === "Tweets" || (t.categorias || []).includes(f.cat)));
        todos = Busca.filtrar(f.busca, todos, (t) => [t.nome + " " + t.usuario, t.texto + " " + (t.citado && t.citado.texto || "")]);
        if (f.ordem) todos.sort((a, b) => b.id - a.id); }
      const i = off || 0; return { ok: true, itens: todos.slice(i, i + 50), proximo: i + 50 < todos.length ? i + 50 : null }; },
    desenhar: linha, resumo: (r, n) => n + " de " + todos.length + (todos.length === 1 ? " tweet." : " tweets.") });
  function linha(t) {
    const nome = "tweet de @" + t.usuario, dt = t.data.split("-").reverse().join("/");
    const mudar = async (s) => {
      const c = await confirmar({ titulo: s === "publicado" ? "Publicar de novo?" : "Ocultar o tweet?", texto: s === "publicado" ? "O " + nome + " volta a aparecer no site." : "O " + nome + " sai do site, mas continua aqui: dá para publicar de novo depois.", ok: s === "publicado" ? "Publicar" : "Ocultar" });
      if (!c) return; const r = await api("PATCH", "/api/admin/tweets/" + t.id, { status: s }); if (!r.ok) { aviso(msgErro(r), "erro"); return; }
      aviso("Tweet agora está " + STATUS_TWEET[s].toLowerCase() + ".", "ok"); const n = linha({ ...t, status: s }); li.replaceWith(n); $("button", n).focus(); };
    const apagar = async () => {
      const c = await confirmar({ titulo: "Apagar o tweet de vez?", texto: "O " + nome + " (" + dt + ") é apagado do site, com as curtidas e os retweets nos perfis. Não dá para desfazer. Se for só para tirar do ar, use Ocultar.", ok: "Apagar de vez", perigo: true });
      if (!c) return; const r = await api("DELETE", "/api/admin/tweets/" + t.id); if (!r.ok) { aviso(msgErro(r), "erro"); return; }
      aviso("Tweet apagado.", "ok"); lp.recarregar(); };
    const li = h("li", { class: "item meme-lin st-" + t.status + (t.status !== "publicado" ? " feito" : "") },
      h("div", { class: "item-h" }, h("h3", null, t.nome + " · @" + t.usuario), chip(STATUS_TWEET[t.status] || t.status, t.status === "publicado" ? "ok" : "warn")),
      h("p", { class: "tw-lin" }, t.foto ? h("img", { src: "/" + t.foto, alt: "", loading: "lazy", width: 40, height: 40 }) : null, h("span", null, t.texto || "Tweet só com imagem")),
      h("div", { class: "meta" }, chip(dt), (t.categorias || []).map((c) => chip(c)), t.adulto ? chip("+18", "warn") : null, t.apagado ? chip("Apagado no Twitter") : null, t.contexto ? chip("Tem contexto") : null,
        t.status === "publicado" ? h("a", { class: "chip info mem-link", href: "/tweet/" + t.id, target: "_blank", rel: "noopener", "aria-label": "Ver no site: " + nome }, "Ver no site ↗") : null),
      autoria("tweets:" + t.id, nome),
      h("div", { class: "acts" }, h("button", { class: "b", type: "button", on: { click: () => abrirTweet(t, () => lp.recarregar()) } }, "Editar"),
        t.status === "publicado" ? h("button", { class: "b", type: "button", on: { click: () => mudar("oculto") } }, "Ocultar") : h("button", { class: "b ok", type: "button", on: { click: () => mudar("publicado") } }, "Publicar"),
        h("button", { class: "b bad", type: "button", on: { click: apagar } }, "Apagar")));
    return li;
  }
}

function abaMemes(p) {
  const idT = uid("mt"), tipo = h("select", { id: idT }, h("option", { value: "" }, "Memes"), h("option", { value: "tweets" }, "Tweets"));
  const idB = uid("mb"), idA = uid("ma"), idC = uid("mc"), idS = uid("ms"), idK = uid("mk");
  const idL = uid("ml"), idO = uid("mo");
  const link = h("select", { id: idL }, h("option", { value: "" }, "Todos"), [["youtube", "YouTube"], ["x", "X (Twitter)"], ["instagram", "Instagram"], ["tiktok", "TikTok"]].map(([v, t]) => h("option", { value: v }, t)), h("option", { value: "sem" }, "Só vídeos sem link"));
  const ordem = h("select", { id: idO }, h("option", { value: "" }, "Por ano"), h("option", { value: "recentes" }, "Últimos adicionados"));
  const selo = h("select", { id: idK }, h("option", { value: "" }, "Todos"), h("option", { value: "1" }, "Só com selo"));
  const busca = h("input", { id: idB, type: "search", maxLength: 60, autocomplete: "off" });
  const ano = h("input", { id: idA, type: "text", inputmode: "numeric", maxLength: 4, autocomplete: "off" });
  const cat = h("select", { id: idC }, h("option", { value: "" }, "Todas"));
  const st = h("select", { id: idS }, h("option", { value: "" }, "Todas"), Object.entries(STATUS_MEME).map(([v, r]) => h("option", { value: v }, r)));
  const box = h("div"); const erroA = h("p", { class: "erro", id: idA + "e" });
  let lp = null;
  function filtrar() {
    erroA.textContent = ""; ano.removeAttribute("aria-invalid");
    const a = ano.value.trim(); if (a && !/^\d{4}$/.test(a)) { erroA.textContent = "Digite o ano com 4 dígitos."; ano.setAttribute("aria-invalid", "true"); ano.focus(); return; }
    if (tipo.value) { listaTweets(box, { busca: busca.value.trim(), ano: a, cat: cat.value, status: st.value, ordem: ordem.value }); return; }
    lp = listaPaginada(box, {
      vazio: "Nenhum meme encontrado com esses filtros.",
      buscar: async (off) => { off = off || 0; const q = new URLSearchParams({ limite: "50", offset: String(off) });
        if (busca.value.trim()) q.set("busca", busca.value.trim()); if (a) q.set("ano", a); if (cat.value) q.set("categoria", cat.value); if (st.value) q.set("status", st.value); if (selo.value) q.set("cuidado", "1"); if (link.value) q.set("link", link.value); if (ordem.value) q.set("ordem", ordem.value);
        const r = await api("GET", "/api/admin/memes?" + q); const it = r.data.itens || []; return { ...r, itens: it, proximo: off + it.length < (r.data.total || 0) ? off + it.length : null, total: r.data.total }; },
      desenhar: linhaMeme, resumo: (r, n) => n + " de " + (r.total != null ? r.total : n) + " memes."
    });
  }
  // de onde vem o vídeo, com atalho para abrir o original (o link aprovado vale mais que o do cadastro, como no site)
  function linkDoMeme(m) {
    const yt = m.yt_aprovado || m.youtube_id, url = yt ? "https://www.youtube.com/watch?v=" + encodeURIComponent(yt) : seguro(m.video_url);
    if (!url) return null;
    const rede = yt ? "YouTube" : /(^|\.)(x|twitter)\.com$/i.test(new URL(url).hostname) ? "X (Twitter)" : /(^|\.)instagram\.com$/i.test(new URL(url).hostname) ? "Instagram" : /(^|\.)tiktok\.com$/i.test(new URL(url).hostname) ? "TikTok" : /(^|\.)(facebook\.com|fb\.watch)$/i.test(new URL(url).hostname) ? "Facebook" : "Link";
    return h("a", { class: "chip info mem-link", href: url, target: "_blank", rel: "noopener noreferrer", "aria-label": "Abrir no " + rede + ": " + m.titulo }, rede + " ↗");
  }
  function linhaMeme(m) {
    const li = h("li", { class: "item meme-lin st-" + m.status + (m.status !== "publicado" ? " feito" : "") },
      h("div", { class: "item-h" }, h("h3", null, m.titulo), chip(STATUS_MEME[m.status] || m.status, m.status === "publicado" ? "ok" : m.status === "oculto" ? "warn" : "bad")),
      h("div", { class: "meta" }, chip(m.ano), chip(m.categoria), linkDoMeme(m), m.cuidado_tipo ? chip("Selo de cuidado: " + (NOME_CUIDADO[m.cuidado_tipo] || m.cuidado_tipo), "warn") : null, ordem.value && m.publicado_em ? h("span", { class: "mini" }, "Adicionado em " + quando(m.publicado_em)) : null, h("span", { class: "chip cod" }, m.id)),
      autoria("memes:" + m.id, m.titulo),
      h("div", { class: "acts" }, h("button", { class: "b", type: "button", on: { click: () => abrirMeme(m, (novo) => troca(novo)) } }, "Editar"),
        m.status !== "publicado" ? h("button", { class: "b ok", type: "button", on: { click: () => mudar("publicado") } }, "Publicar") : null,
        m.status === "publicado" ? h("button", { class: "b", type: "button", on: { click: () => mudar("oculto") } }, "Ocultar") : null,
        m.status !== "removido" ? h("button", { class: "b bad", type: "button", on: { click: () => mudar("removido") } }, "Remover") : null));
    const troca = (novo) => { const n = linhaMeme({ ...m, ...novo }); li.replaceWith(n); const b = $("button", n); if (b) b.focus(); };
    async function mudar(s) {
      const c = await confirmar({ titulo: s === "publicado" ? "Publicar de novo?" : s === "oculto" ? "Ocultar o meme?" : "Remover o meme do site?", texto: "O meme \"" + m.titulo + "\" " + (s === "publicado" ? "volta a aparecer no site." : "sai do site. Ele não é apagado: dá para publicar de novo depois."), ok: s === "publicado" ? "Publicar" : s === "oculto" ? "Ocultar" : "Remover", perigo: s === "removido" });
      if (!c) return;
      const r = await api("PATCH", "/api/admin/memes/" + encodeURIComponent(m.id), { status: s });
      if (!r.ok) { aviso(msgErro(r), "erro"); return; }
      aviso("Meme agora está " + STATUS_MEME[s].toLowerCase() + ".", "ok"); troca(r.data.meme || { status: s });
    }
    return li;
  }
  trocar(p, h("form", { class: "filtros mem-filtros", role: "search", on: { submit: (e) => { e.preventDefault(); filtrar(); } } },
    h("div", { class: "campo" }, h("label", { for: idT }, "Mostrar"), tipo), h("div", { class: "campo larg" }, h("label", { for: idB }, "Título contém"), busca),
    h("div", { class: "campo" }, h("label", { for: idA }, "Ano"), ano, erroA), h("div", { class: "campo" }, h("label", { for: idC }, "Categoria"), cat), h("div", { class: "campo" }, h("label", { for: idS }, "Situação"), st), h("div", { class: "campo so-meme" }, h("label", { for: idK }, "Selo de cuidado"), selo),
    h("div", { class: "campo so-meme" }, h("label", { for: idL }, "Link"), link), h("div", { class: "campo" }, h("label", { for: idO }, "Ordem"), ordem),
    h("button", { class: "b pri", type: "submit" }, "Filtrar"),
    h("button", { class: "b mem-novo so-meme", type: "button", on: { click: () => abrirMeme(null, () => filtrar()) } }, "Novo meme"),
    h("button", { class: "b so-meme", type: "button", on: { click: () => videosQueNaoTocam(box, filtrar) } }, "Vídeos que não tocam")), box);
  [link, ordem].forEach((s) => s.addEventListener("change", filtrar));
  const novoTw = h("a", { class: "b mem-novo", href: "/tweets", target: "_blank", rel: "noopener" }, "Novo tweet ↗");
  tipo.addEventListener("change", () => { const tw = !!tipo.value;
    p.querySelectorAll(".so-meme").forEach((e) => { e.hidden = tw; }); if (tw) $(".mem-novo", p).before(novoTw); else novoTw.remove();
    p.querySelector('label[for="' + idB + '"]').textContent = tw ? "Texto, nome ou @" : "Título contém";
    const rem = [...st.options].find((o) => o.value === "removido"); rem.hidden = rem.disabled = tw; if (tw && st.value === "removido") st.value = ""; filtrar(); });
  carregaCategorias().then((cs) => cs.forEach((c) => cat.append(h("option", { value: c }, c))));
  const verCaidos = () => videosQueNaoTocam(box, () => { if (location.hash === "#videos-caidos") history.replaceState(null, "", "#memes"); filtrar(); });
  window.addEventListener("ver-videos-caidos", verCaidos);
  if (location.hash === "#videos-caidos") verCaidos(); else filtrar();
}

// ---------- Personalidades e programas ----------
// Página única na Memepédia para quem é "meme ambulante" e para programas de humor. Moderador revisa os textos; o cadastro é do admin.
const TIPOS_PERS = [["pessoa", "Pessoa"], ["personagem", "Personagem"], ["programa", "Programa"]];
const CAMPO_PERS = { origem: "Quem é / o que é", porque: "Por que virou meme", hoje: "Onde está hoje", curiosidades: "Curiosidades" };
// seções do verbete: campo, título (personalidade), título (programa) e o que escrever em cada uma. Iguais às da memepedia.html
const SECOES_PERS = [
  ["origem", "Quem é", "O que é", "Quem é a pessoa e de onde ela surgiu.", "Canal, época e quem fazia o programa."],
  ["porque", "Por que virou meme ambulante", "Por que virou meme", "O que faz tudo dela virar meme.", "O que fez os quadros viralizarem."],
  ["hoje", "Onde está hoje", "Onde está hoje", "O que ela faz hoje.", "O que aconteceu com o programa e o elenco."],
  ["curiosidades", "Curiosidades", "Curiosidades", "Bastidores, bordões, homenagens.", "Bastidores, bordões, quadros."]];
function abaPersonalidades(p) {
  const textos = h("div"), lista = h("div"), ehAdmin = eu.papel === "admin";
  let itens = [];
  async function carregarTextos() {
    const r = await api("GET", "/api/mod/personalidades/textos");
    if (!r.ok) return trocar(textos, erroEstado(msgErro(r), carregarTextos));
    const t = r.data.itens || [];
    trocar(textos, h("h2", { class: "ps-h" }, "Textos para revisar"), t.length ? h("ul", { class: "lista" }, t.map(cartaoTexto)) : vazio("Nenhum texto esperando revisão."));
  }
  function cartaoTexto(t) {
    const fonte = seguro(t.fonte);
    const decide = (status) => async () => { const r = await api("POST", "/api/mod/personalidades/textos/" + encodeURIComponent(t.id), { status }); if (!r.ok) aviso(msgErro(r), "erro"); else aviso(status === "aprovado" ? "Texto publicado." : "Texto recusado.", "ok"); carregarTextos(); };
    return h("li", { class: "item" }, h("div", { class: "item-h" }, h("h3", null, t.nome), chip(CAMPO_PERS[t.campo] || t.campo, "info")),
      h("div", { class: "meta" }, h("span", null, "Por " + (t.autor || "—") + " · " + quando(t.criado_em))), h("p", { class: "txt" }, t.texto),
      fonte ? h("p", null, "Fonte: ", h("a", { href: fonte, target: "_blank", rel: "noopener noreferrer" }, fonte)) : null,
      t.atual ? h("details", null, h("summary", null, "Texto que está no ar agora"), h("p", { class: "txt" }, t.atual)) : null,
      h("div", { class: "acts" }, h("button", { class: "b ok", type: "button", on: { click: decide("aprovado") } }, "Publicar"), h("button", { class: "b bad", type: "button", on: { click: decide("recusado") } }, "Recusar")));
  }
  const idB = uid("pb"), idT = uid("pt");
  const busca = h("input", { id: idB, type: "search", maxLength: 60, autocomplete: "off", on: { input: () => desenhar() } });
  const tipo = h("select", { id: idT, on: { change: () => desenhar() } }, h("option", { value: "" }, "Todos"), TIPOS_PERS.map(([v, r]) => h("option", { value: v }, r)));
  const grade = h("div");
  async function carregar() {
    trocar(grade, carregando("Carregando…"));
    const r = await api("GET", "/api/admin/personalidades");
    if (!r.ok) return trocar(grade, erroEstado(msgErro(r), carregar));
    itens = r.data.itens || []; Pers.carregar(true); desenhar();
  }
  const retrato = (x) => (x.foto ? (() => { const i = h("img", { src: "/" + x.foto, alt: "", loading: "lazy" }); i.style.cssText = Pers.encaixe(x.foto_ajuste); return h("span", { class: "ps-foto" + (x.tipo === "programa" ? " prog" : "") }, x.tipo === "programa" ? h("img", { class: "ps-bl", src: "/" + x.foto, alt: "", loading: "lazy" }) : null, i); })() : h("span", { class: "ps-foto vazia", "aria-hidden": "true" }, x.nome.charAt(0)));
  function desenhar() {
    const l = Pers.filtrar(itens.filter((x) => !tipo.value || x.tipo === tipo.value), busca.value);
    trocar(grade, h("p", { class: "mini", role: "status" }, l.length + " de " + itens.length + ". Sem foto: " + itens.filter((x) => !x.foto).length + "."),
      l.length ? h("ul", { class: "lista ps-grade" }, l.map((x) => h("li", { class: "item ps-item" }, retrato(x),
        h("div", { class: "ps-dados" }, h("h3", null, x.nome), h("p", { class: "mini" }, (TIPOS_PERS.find(([v]) => v === x.tipo) || ["", x.tipo])[1] + " · " + x.memes + (x.memes === 1 ? " meme" : " memes") + (x.foto ? "" : " · sem foto") + (x.nota ? " · nota de pesar no ar" : "")), autoria("personalidades:" + x.id, x.nome),
          h("div", { class: "acts" }, h("button", { class: "b pri", type: "button", on: { click: () => verbete(x) } }, "Editar verbete"), h("button", { class: "b", type: "button", on: { click: () => editar(x) } }, "Cadastro"), h("button", { class: "b", type: "button", on: { click: () => memes(x) } }, "Memes"), x.nota || x.recente ? h("button", { class: "b", type: "button", on: { click: () => nota(x) } }, "Nota de pesar") : null,
            h("a", { class: "b", href: "/memepedia.html#" + encodeURIComponent(x.id), target: "_blank", rel: "noopener" }, "Ver página"), h("button", { class: "b bad", type: "button", on: { click: () => excluir(x) } }, "Excluir")))))) : vazio("Ninguém com esse filtro."));
  }
  async function editar(x) {
    const orig = x || { tipo: tipo.value || "pessoa", termos: [], excluir: [], redes: [] };
    const r = await formulario({ titulo: x ? "Cadastro: " + x.nome : "Adicionar personalidade ou programa", ok: x ? "Salvar" : "Adicionar", valores: orig, campos: [
      { n: "nome", r: "Nome", t: "texto", req: true, max: 60 }, { n: "tipo", r: "Tipo", t: "sel", ops: TIPOS_PERS },
      { n: "foto", r: "Foto da pessoa ou logo do programa", t: "foto" },
      { n: "foto_ajuste", r: "Encaixe na moldura", t: "encaixe", de: "foto", dica: "Arraste a foto para posicionar e use a barra para aumentar ou diminuir. É assim que ela aparece na página." },
      { n: "foto_credito_por", r: "Fonte da imagem: quem (opcional)", t: "texto", nulo: true, max: 120, meia: true }, { n: "foto_credito_url", r: "Fonte da imagem: link (opcional)", t: "texto", nulo: true, max: 500, meia: true },
      { n: "redes", r: "Redes sociais oficiais (opcional)", t: "redes", de: "tipo", dica: "Aparecem embaixo da foto, nesta ordem. Só perfil oficial da pessoa ou do programa." },
      { n: "faleceu_em", r: "Data do falecimento (opcional)", t: "data", so: "pessoa", dica: "Só para quem já morreu: a página mostra “Em memória” com a data embaixo do nome. Se faz até 30 dias, ao salvar abre a nota de pesar." },
      { n: "descricao", r: "Resumo (opcional)", t: "area", nulo: true, max: 600, rows: 3, dica: "Aparece na página enquanto ninguém escreve a primeira seção." },
      { n: "termos", r: "Nomes que entram sozinhos", t: "lista", dica: "Separados por vírgula. Todo meme com um deles no título entra na página. Vazio: usa o nome." },
      { n: "excluir", r: "Nomes parecidos que não são (opcional)", t: "lista", dica: "Separados por vírgula. Ex.: para Silvio Santos, “silvio santos do ceará”." }],
    salvar: (v) => {
      if (!v.termos.length) v.termos = v.nome ? [v.nome] : [];
      if (!x) return api("POST", "/api/admin/personalidades", v);
      const corpo = {}; for (const k of Object.keys(v)) if (JSON.stringify(v[k] ?? null) !== JSON.stringify(orig[k] ?? null)) corpo[k] = v[k];
      return Object.keys(corpo).length ? api("PATCH", "/api/admin/personalidades/" + encodeURIComponent(x.id), corpo) : { ok: true, data: {} };
    } });
    if (!r) return;
    aviso(x ? "Salvo." : "Adicionado. A página já está na Memepédia.", "ok"); carregar();
    const p = r.data.personalidade; if (p && p.recente && p.faleceu_em !== (orig.faleceu_em ?? null)) nota(p); // morte recente: já oferece a homenagem
  }
  // a nota de pesar: homenagem em tela cheia que aparece uma vez para cada visitante (nota-pesar.js)
  async function nota(x) {
    const url = "/api/admin/personalidades/" + encodeURIComponent(x.id) + "/nota", [l, N] = await Promise.all([api("GET", url), carregarNotaPesar()]);
    if (!l.ok || !N) return aviso(l.ok ? "Não deu para abrir a nota agora. Tente de novo." : msgErro(l), "erro");
    const d = l.data, n = d.nota && d.nota.no_ar ? d.nota : null, dataCurta = (t) => new Date(t).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
    const montar = (v) => { const { foto, ...o } = v; return { tratamento: o.tratamento, foto: foto.foto, foto_ajuste: foto.ajuste, causa: o.causa, info: o.info, mensagem: o.mensagem, memes: o.memes, dias: Number(o.dias), noticia: o.noticia, confirmado: o.confirmado }; };
    const r = await formulario({ titulo: "Nota de pesar: " + x.nome, ok: n ? "Salvar nota" : "Publicar nota", cancelar: n ? "Cancelar" : "Agora não", extra: n ? "Tirar do ar" : null,
      intro: n ? "No ar até " + dataCurta(n.termina_em) + ". O que você corrigir aqui muda na hora e não aparece de novo para quem já viu." : "Aparece em tela cheia, uma vez, para todo mundo que entrar no site. Confira a notícia antes de publicar.",
      valores: n ? { ...n, dias: String(n.dias), foto: { foto: n.foto, ajuste: n.foto_ajuste }, confirmado: true } : { dias: "7" },
      campos: [
        { n: "tratamento", r: "Como tratar (obrigatório)", t: "escolha", ops: [["ela", "Ela"], ["ele", "Ele"], ["nome", "Sem pronome"]], dica: "Muda o texto todo: “da” ou “do” " + x.nome + ", “dela” ou “dele”." },
        { n: "foto", r: "Foto da nota", t: "fotoNota", cadastro: d.foto, dica: "Vale só para a nota: a foto da página continua a mesma. Arraste para posicionar e use a barra para aproximar." },
        { n: "memes", r: "Memes que aparecem na nota", t: "memesNota", lista: d.memes, dica: "Escolha até 4, de preferência os que lembram a pessoa com carinho. Sem nenhum, essa parte some." },
        { n: "causa", r: "Causa da morte (opcional)", t: "texto", nulo: true, max: 160, dica: "Deixe em branco se a família não divulgou ou se for um assunto delicado." },
        { n: "info", r: "Outra informação (opcional)", t: "area", nulo: true, max: 600, rows: 2, dica: "Ex.: horário da despedida, homenagem, pedido da família." },
        { n: "mensagem", r: "Mensagem (opcional)", t: "area", nulo: true, max: 800, rows: 4, dica: "Em branco, vai a mensagem padrão que está em cinza." },
        { n: "dias", r: "Fica no ar por", t: "sel", ops: [["3", "3 dias"], ["7", "7 dias"], ["15", "15 dias"], ["30", "30 dias"]] },
        { n: "noticia", r: "Link da notícia (opcional)", t: "texto", nulo: true, max: 500, dica: "Só a equipe vê." },
        { n: "confirmado", r: "Confirmei a morte em uma fonte confiável", t: "confirma" }],
      espiar: { r: "Ver como vai ficar", f: (v) => { const c = montar(v), por = new Map(d.memes.map((m) => [m.id, m]));
        if (!c.tratamento) return aviso("Escolha antes como tratar: ela, ele ou sem pronome.", "erro");
        N.abrir({ ...c, id: 0, personalidade_id: x.id, nome: x.nome, faleceu_em: d.faleceu_em, foto: c.foto || d.foto, memes: c.memes.map((i) => por.get(i)), total: d.memes.length }, { previa: true }); } },
      aoAbrir: (refs) => { const m = refs.mensagem.entrada, pinta = () => { m.placeholder = N.padrao(x.nome, refs.tratamento.ler() || "nome"); }; refs.tratamento.entrada.addEventListener("change", pinta); pinta(); },
      salvar: (v) => api("POST", url, montar(v)) });
    if (!r) return;
    if (r.extra) {
      if (!(await confirmar({ titulo: "Tirar a nota do ar?", ok: "Tirar do ar", perigo: true, texto: "A homenagem para " + x.nome + " para de aparecer na hora. A data do falecimento continua no cadastro." }))) return nota(x);
      const f = await api("DELETE", url); if (!f.ok) return aviso(msgErro(f), "erro"); aviso("A nota saiu do ar.", "ok");
    } else aviso(n ? "Nota atualizada." : "Nota publicada. Fica no ar até " + dataCurta(r.data.nota.termina_em) + ".", "ok");
    carregar();
  }
  // o verbete da Memepédia, com as quatro seções de uma vez (as mesmas perguntas da página); salvar já publica
  async function verbete(x) {
    const l = await api("GET", "/api/admin/personalidades/" + encodeURIComponent(x.id));
    if (!l.ok) return aviso(msgErro(l), "erro");
    const tx = l.data.textos || {}, prog = x.tipo === "programa", valores = {}, orig = {};
    for (const [c] of SECOES_PERS) { orig[c] = (tx[c] && tx[c].texto) || ""; orig[c + "_fonte"] = (tx[c] && tx[c].fonte) || ""; valores[c] = orig[c]; valores[c + "_fonte"] = orig[c + "_fonte"]; }
    const r = await formulario({ titulo: "Verbete: " + x.nome, ok: "Publicar", valores, campos: [
      ...SECOES_PERS.flatMap(([c, pes, pro, dPes, dPro], i) => [
        { n: "_v" + i, t: "secao", r: prog ? pro : pes },
        { n: c, r: "Texto", t: "area", max: 2000, rows: 6, dica: (prog ? dPro : dPes) + (tx[c] ? (tx[c].autor ? " No ar agora: texto de " + tx[c].autor + "." : "") + " Apagar tudo tira a seção da página." : " Ainda não tem texto." + (c === "origem" && x.descricao ? " Enquanto isso, a página mostra o resumo do cadastro." : "")) },
        { n: c + "_fonte", r: "Fonte: link (opcional)", t: "texto", max: 300 }])],
    salvar: (v) => {
      const campos = {}; for (const [c] of SECOES_PERS) if (v[c] !== orig[c] || v[c + "_fonte"] !== orig[c + "_fonte"]) campos[c] = { texto: v[c], fonte: v[c + "_fonte"] };
      return Object.keys(campos).length ? api("POST", "/api/admin/personalidades/" + encodeURIComponent(x.id) + "/textos", { campos }) : { ok: true, data: { igual: true } };
    } });
    if (r) aviso(r.data.igual ? "Nada mudou." : "Verbete publicado. Pode levar até 1 minuto para aparecer na página.", "ok");
  }
  async function excluir(x) {
    const c = await confirmar({ titulo: "Excluir " + x.nome + "?", ok: "Excluir", perigo: true, texto: "A página, a foto e os textos dela saem da Memepédia. Os " + x.memes + " memes continuam no site e cada um volta a ter o próprio verbete. Não dá para desfazer." });
    if (!c) return;
    const r = await api("DELETE", "/api/admin/personalidades/" + encodeURIComponent(x.id));
    if (!r.ok) return aviso(msgErro(r), "erro");
    aviso(x.nome + " saiu da lista.", "ok"); carregar();
  }
  // quais memes estão na página: põe, tira e mostra sugestões
  async function memes(x) {
    const corpo = h("div", { class: "corpo" }), idH = uid("ph"), idM = uid("pm");
    const escolha = campoMeme(null, "", idM, "");
    const mudar = async (id, dentro) => { const r = await api("POST", "/api/admin/personalidades/" + encodeURIComponent(x.id) + "/memes", { meme_id: id, dentro }); if (!r.ok) return aviso(msgErro(r), "erro"); aviso(dentro ? "Meme colocado na página." : "Meme tirado da página.", "ok"); ler(); };
    const linha = (m, dentro) => h("li", { class: "ps-m" }, h("a", { href: "/meme/" + encodeURIComponent(m.id), target: "_blank", rel: "noopener" }, m.titulo), h("span", { class: "mini" }, m.ano + (m.como === "mao" ? " · colocado à mão" : "")),
      h("button", { class: "b peq" + (dentro ? "" : " bad"), type: "button", "aria-label": (dentro ? "Colocar " : "Tirar ") + m.titulo, on: { click: () => mudar(m.id, dentro) } }, dentro ? "Colocar" : "Tirar"));
    const bloco = (t, l, dentro, nada) => (l.length || nada ? [h("h3", { class: "secao" }, t + " (" + l.length + ")"), l.length ? h("ul", { class: "ps-ms" }, l.map((m) => linha(m, dentro))) : h("p", { class: "mini" }, nada)] : null);
    async function ler() {
      const r = await api("GET", "/api/admin/personalidades/" + encodeURIComponent(x.id));
      if (!r.ok) return trocar(corpo, erroEstado(msgErro(r), ler));
      trocar(corpo, h("div", { class: "campo" }, h("label", { for: idM }, "Colocar um meme à mão"), escolha.el, h("button", { class: "b pri", type: "button", on: { click: () => { const id = escolha.ler(); if (id) mudar(id, true); else escolha.entrada.focus(); } } }, "Colocar na página")),
        bloco("Na página", r.data.memes, false, "Nenhum meme ainda."), bloco("Sugestões: citam o nome só na descrição", r.data.sugestoes, true), bloco("Tirados à mão", r.data.fora, true));
    }
    trocar(corpo, carregando("Carregando…")); ler();
    const dlg = h("dialog", { "aria-labelledby": idH }, h("div", { class: "dlg" }, h("header", null, h("h2", { id: idH }, "Memes: " + x.nome)), corpo, h("footer", null, h("button", { class: "b pri", type: "button", on: { click: () => dlg.close() } }, "Fechar"))));
    dlg.addEventListener("close", carregar); abrirDialogo(dlg);
  }
  trocar(p, textos, ehAdmin ? [h("h2", { class: "ps-h" }, "Cadastro"), h("p", { class: "mini" }, "Cada personalidade ou programa tem uma página só na Memepédia, com todos os memes dentro."),
    h("form", { class: "filtros", role: "search", on: { submit: (e) => e.preventDefault() } }, h("div", { class: "campo larg" }, h("label", { for: idB }, "Procurar"), busca), h("div", { class: "campo" }, h("label", { for: idT }, "Tipo"), tipo),
      h("button", { class: "b pri", type: "button", on: { click: () => editar(null) } }, "Adicionar")), grade] : null);
  carregarTextos(); if (ehAdmin) carregar();
}

/** Memes cujo vídeo não toca no site: avisos do player e dos visitantes (YouTube, X, Instagram, TikTok, Facebook) e, se pedir, conferência na API do YouTube. */
const NOME_REDE = { youtube: "YouTube", x: "X (Twitter)", instagram: "Instagram", tiktok: "TikTok", facebook: "Facebook", outra: "site de origem" };
async function videosQueNaoTocam(box, voltar) {
  // troca o link sem sair da lista: YouTube vai num campo e as redes em outro; o corte do vídeo antigo não vale para o novo
  function trocarNaHora(x, li) {
    const id = uid("vt"), campo = h("input", { id, type: "url", maxLength: 300, autocomplete: "off", placeholder: "Cole o link novo", "aria-describedby": id + "e" });
    const erro = h("p", { class: "erro", id: id + "e", role: "alert" }), bt = h("button", { class: "b pri", type: "submit" }, "Trocar");
    const falha = (t) => { erro.textContent = t; campo.setAttribute("aria-invalid", "true"); campo.focus(); };
    return h("form", { class: "vt-form", novalidate: true, on: { submit: async (e) => {
      e.preventDefault(); erro.textContent = ""; campo.removeAttribute("aria-invalid");
      const u = campo.value.trim(); if (!u) return falha("Cole o link do vídeo novo.");
      if (u === x.url) return falha("Este é o link que não está abrindo. Cole outro.");
      const rede = /(^|[/.])(x|twitter|instagram|tiktok|facebook)\.com\/|fb\.watch\//i.test(u);
      bt.disabled = true;
      const minuto = !rede && /[?&#](t|start)=/i.test(u); // com o minuto no link, o servidor já preenche o começo
      const r = await api("PATCH", "/api/admin/memes/" + encodeURIComponent(x.id), { youtube_id: rede ? null : u, video_url: rede ? u : null, fim: null, ...(minuto ? {} : { inicio: null }) });
      bt.disabled = false;
      if (!r.ok) { const c = (r.data && r.data.campos) || {}; return falha(c.youtube_id || c.video_url || msgErro(r)); }
      aviso("Link trocado: " + x.titulo + ".", "ok"); sair(li);
    } } }, h("label", { for: id }, "Link novo de " + x.titulo), h("div", { class: "vt-l" }, campo, bt), erro);
  }
  function sair(li) {
    const viz = li.nextElementSibling || li.previousElementSibling; li.remove();
    const b = viz ? $("input", viz) : $("h2", box); if (b) b.focus();
    if (!viz) { const u = $("ul.lista", box); if (u) u.replaceWith(vazio("Nenhum vídeo com problema.")); }
  }
  function linha(x) {
    const li = h("li", { class: "item" + (x.hoje ? " vt-hoje" : "") },
      h("div", { class: "item-h" }, h("h3", null, x.titulo), x.hoje ? chip("Caiu hoje", "bad") : null, chip(x.motivo, x.rede === "youtube" && !/^pode ser/.test(x.motivo) ? "bad" : "warn")),
      h("div", { class: "meta" }, chip(x.ano), h("span", { class: "chip cod" }, x.id), chip(x.fonte === "site" ? x.avisos + (x.avisos === 1 ? " aviso do site" : " avisos do site") : x.fonte),
        seguro(x.url) ? h("a", { href: seguro(x.url), target: "_blank", rel: "noopener noreferrer" }, "Abrir no " + (NOME_REDE[x.rede] || NOME_REDE.outra) + " ↗") : null));
    li.append(trocarNaHora(x, li), h("div", { class: "acts" },
      x.fonte !== "YouTube" ? h("button", { class: "b", type: "button", "aria-label": "Está tocando: " + x.titulo, on: { click: async () => {
        const r = await api("POST", "/api/admin/videos-bloqueados/tocando", { meme_id: x.id });
        if (!r.ok && r.status !== 404) return aviso(msgErro(r), "erro"); aviso("Tirado da lista: " + x.titulo + ".", "ok"); sair(li);
      } } }, "Está tocando") : null,
      h("button", { class: "b", type: "button", "aria-label": "Editar o meme " + x.titulo, on: { click: () => abrirMeme({ id: x.id }, () => carregar(false)) } }, "Editar o meme")));
    return li;
  }
  async function carregar(conferir) {
    trocar(box, carregando(conferir ? "Conferindo todos os vídeos no YouTube…" : "Carregando…"));
    const r = await api("GET", "/api/admin/videos-bloqueados" + (conferir ? "?conferir=1" : ""));
    if (!r.ok) return trocar(box, erroEstado(msgErro(r), () => carregar(conferir)));
    const it = r.data.itens || [];
    trocar(box, h("div", { class: "sec" },
      h("h2", null, "Vídeos que não tocam no site"),
      h("p", { class: "mini" }, "Cole o link de outro upload do mesmo vídeo e toque em Trocar. Vídeo só com restrição de idade não entra aqui. No X, Instagram, TikTok e Facebook os avisos vêm dos visitantes: abra o vídeo antes e, se estiver funcionando, toque em Está tocando."),
      r.data.erro ? h("p", { class: "mini aviso-txt", role: "status" }, r.data.erro) : r.data.conferido ? h("p", { class: "mini", role: "status" }, "Conferido agora no YouTube.") : null,
      h("div", { class: "acts" }, h("button", { class: "b", type: "button", on: { click: () => carregar(true) } }, "Conferir todos no YouTube"),
        h("button", { class: "b", type: "button", on: { click: voltar } }, "Voltar à lista de memes")),
      it.length ? h("ul", { class: "lista vt-lista" }, it.map(linha)) : vazio("Nenhum vídeo com problema." + (r.data.conferido ? "" : " Use \"Conferir todos no YouTube\" para checar o acervo inteiro."))));
    const t = $("h2", box); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); box.scrollIntoView({ block: "start" }); }
  }
  carregar(false);
}

// ---------- Cartas e coleções ----------
const corValida = (c) => { try { return !!c && CSS.supports("color", c); } catch (e) { return false; } };
function abaCartas(p) {
  const idC = uid("cc"), sel = h("select", { id: idC });
  const topo = h("div"), cartas = h("div"); let colecoes = [];
  async function carregarColecoes(manter) {
    trocar(topo, carregando("Carregando coleções…")); trocar(cartas);
    const r = await api("GET", "/api/admin/colecoes");
    if (!r.ok) return trocar(topo, erroEstado(msgErro(r), () => carregarColecoes(manter)));
    colecoes = r.data.itens || [];
    if (!colecoes.length) return trocar(topo, vazio("Nenhuma coleção cadastrada."));
    trocar(sel, colecoes.map((c) => h("option", { value: c.id }, c.nome + " (" + c.cartas + ")")));
    if (manter && colecoes.some((c) => c.id === manter)) sel.value = manter;
    trocar(topo, h("div", { class: "filtros" }, h("div", { class: "campo larg" }, h("label", { for: idC }, "Coleção"), sel)), h("div", { id: "col-det" }));
    mostrar();
  }
  const atual = () => colecoes.find((c) => c.id === sel.value);
  function mostrar() {
    const c = atual(); if (!c) return;
    const det = $("#col-det", topo);
    trocar(det, h("div", { class: "card" },
      h("div", { class: "item-h" }, h("h3", null, (c.icone ? c.icone + " " : "") + c.nome), chip("ordem " + c.ordem), chip(c.cartas + " cartas")),
      h("div", { class: "meta" }, c.cor ? h("span", null, h("span", { class: "cor" }), "Cor: " + c.cor) : null, (c.cores_fundo || []).length ? h("span", null, "Fundo: ", (c.cores_fundo || []).map((k) => h("span", { class: "chip cod" }, k))) : null),
      c.sobre ? h("p", { class: "txt" }, c.sobre) : null, autoria("colecoes:" + c.id, c.nome),
      h("div", { class: "acts" }, h("button", { class: "b", type: "button", on: { click: editarColecao } }, "Editar coleção"))));
    pintaCor(det, c);
    carregarCartas();
  }
  function pintaCor(det, c) { const sw = $(".cor", det); if (sw) sw.style.background = corValida(c.cor) ? c.cor : "transparent"; }
  async function editarColecao() {
    const c = atual();
    const r = await formulario({ titulo: "Editar coleção: " + c.nome, ok: "Salvar coleção", valores: c,
      campos: [{ n: "nome", r: "Nome", t: "texto", req: true, max: 80 }, { n: "icone", r: "Ícone", t: "texto", nulo: true, max: 40, meia: true }, { n: "cor", r: "Cor", t: "texto", nulo: true, max: 20, meia: true, dica: "Ex.: #25aae3" },
        { n: "ordem", r: "Ordem", t: "num", req: true, meia: true }, { n: "cores_fundo", r: "Cores de fundo (até 6, separadas por vírgula)", t: "lista", dica: "Ex.: #0b3a5c, #25aae3" },
        { n: "sobre", r: "Sobre", t: "area", nulo: true, max: 2000 }],
      salvar: async (v) => { const corpo = {}; for (const k of ["nome", "icone", "cor", "sobre", "ordem"]) if (norm(v[k]) !== norm(c[k])) corpo[k] = v[k]; if (v.cores_fundo.join() !== (c.cores_fundo || []).join()) corpo.cores_fundo = v.cores_fundo;
        if (!Object.keys(corpo).length) return { ok: true, data: { semMudanca: true } }; return api("PATCH", "/api/admin/colecoes/" + encodeURIComponent(c.id), corpo); } });
    if (!r) return; if (r.data.semMudanca) return aviso("Nada mudou.", "ok");
    aviso("Coleção salva.", "ok"); carregarColecoes(c.id);
  }
  const camposCarta = [{ n: "nome", r: "Nome", t: "texto", req: true, max: 80 }, { n: "emoji", r: "Emoji", t: "texto", nulo: true, max: 16, meia: true }, { n: "raridade", r: "Raridade", t: "sel", req: true, ops: RARIDADES_CARTA, meia: true },
    { n: "meme_id", r: "Meme ligado (opcional)", t: "meme", dica: "Digite parte do título e escolha na lista." },
    { n: "imagem", r: "Imagem da carta (opcional)", t: "imagemCarta", dica: "jpeg, png ou webp até 10 MB; é reduzida e convertida para WebP." }];
  async function cartaForm(carta) {
    const c = atual(), criando = !carta;
    const r = await formulario({ titulo: criando ? "Nova carta em " + c.nome : "Editar carta: " + carta.nome, ok: criando ? "Criar carta" : "Salvar carta", campos: camposCarta, valores: carta || { raridade: "Comum" },
      salvar: async (v) => { if (criando) { const corpo = { colecao_id: c.id, nome: v.nome, raridade: v.raridade }; if (v.emoji) corpo.emoji = v.emoji; if (v.meme_id) corpo.meme_id = v.meme_id; if (v.imagem) corpo.imagem = v.imagem; return api("POST", "/api/admin/cartas", corpo); }
        const corpo = {}; for (const k of ["nome", "emoji", "raridade", "meme_id", "imagem"]) if (norm(v[k]) !== norm(carta[k])) corpo[k] = v[k];
        if (!Object.keys(corpo).length) return { ok: true, data: { semMudanca: true } }; return api("PATCH", "/api/admin/cartas/" + encodeURIComponent(carta.id), corpo); } });
    if (!r) return; if (r.data.semMudanca) return aviso("Nada mudou.", "ok");
    aviso(criando ? "Carta criada na próxima posição." : "Carta salva.", "ok"); criando ? carregarColecoes(c.id) : carregarCartas();
  }
  async function carregarCartas() {
    const c = atual(); trocar(cartas, carregando("Carregando cartas…"));
    const r = await api("GET", "/api/admin/cartas?colecao=" + encodeURIComponent(c.id));
    if (!r.ok) return trocar(cartas, erroEstado(msgErro(r), carregarCartas));
    const it = r.data.itens || [];
    trocar(cartas, h("div", { class: "sec" }, h("h2", null, "Cartas", h("button", { class: "b pri peq", type: "button", on: { click: () => cartaForm(null) } }, "Nova carta")),
      it.length ? h("ul", { class: "lista" }, it.map((x) => h("li", { class: "item" },
        h("div", { class: "item-h" }, h("h3", null, "#" + x.numero + " " + (x.emoji ? x.emoji + " " : "") + x.nome), chip(x.raridade)),
        h("div", { class: "meta" }, h("span", { class: "chip cod" }, x.id), x.meme_id ? h("span", null, "Meme: " + (x.meme_titulo || x.meme_id)) : h("span", null, "Sem meme ligado"), x.imagem ? h("img", { class: "mini-arte", src: "/" + x.imagem, alt: "Arte da carta " + x.nome, width: 36, height: 48, loading: "lazy" }) : h("span", null, "Sem imagem")), autoria("cartas:" + x.id, x.nome),
        h("div", { class: "acts" }, h("button", { class: "b", type: "button", on: { click: () => cartaForm(x) } }, "Editar"))))) : vazio("Esta coleção ainda não tem cartas.")));
  }
  sel.addEventListener("change", mostrar);
  trocar(p, topo, cartas); carregarColecoes();
}

// ---------- Eras ----------
function abaEras(p) {
  const box = h("div");
  async function carregar() {
    trocar(box, carregando("Carregando eras…"));
    const r = await api("GET", "/api/eras");
    if (!r.ok) return trocar(box, erroEstado(msgErro(r), carregar));
    const it = r.data.itens || [];
    if (!it.length) return trocar(box, vazio("Nenhuma era cadastrada."));
    trocar(box, h("ul", { class: "lista" }, it.map((e) => h("li", { class: "item" },
      h("div", { class: "item-h" }, h("h3", null, e.rotulo), chip(e.ano + (e.ano_fim ? "–" + e.ano_fim : ""))),
      e.lema ? h("p", { class: "txt" }, h("b", null, e.lema)) : null, e.texto ? h("p", { class: "txt" }, e.texto) : null, autoria("eras:" + e.ano, e.rotulo),
      h("div", { class: "acts" }, h("button", { class: "b", type: "button", on: { click: () => editar(e) } }, "Editar"))))));
  }
  async function editar(e) {
    const r = await formulario({ titulo: "Editar era " + e.ano, ok: "Salvar era", valores: e,
      campos: [{ n: "rotulo", r: "Rótulo", t: "texto", req: true, max: 20 }, { n: "lema", r: "Lema", t: "texto", req: true, max: 120 }, { n: "texto", r: "Texto", t: "area", req: true, max: 2000 }],
      salvar: async (v) => { const corpo = {}; for (const k of ["rotulo", "lema", "texto"]) if (norm(v[k]) !== norm(e[k])) corpo[k] = v[k];
        if (!Object.keys(corpo).length) return { ok: true, data: { semMudanca: true } }; return api("PATCH", "/api/admin/eras/" + encodeURIComponent(e.ano), corpo); } });
    if (!r) return; if (r.data.semMudanca) return aviso("Nada mudou.", "ok");
    aviso("Era salva.", "ok"); carregar();
  }
  trocar(p, box); carregar();
}

// ---------- Sobre o projeto (sobre.html): o texto da página inteira, com versões ----------
// O texto padrão é lido do próprio sobre.html (assim o painel nunca fica atrás da página); uma versão salva aqui vale por cima dele.
// A história (homenagem) usa o formato simples de /sobre-historia.js e só é salva quando muda: sem mudança, a página segue o texto dela.
const SOBRE_RESERVA = { chapeu: "Sobre o projeto", titulo: "Um museu da *internet brasileira*.", ideia_titulo: "De onde veio a ideia desse site", historia_titulo: "A história do Não Salvo" };
let sobrePagina = null;
async function lerSobrePagina() {
  if (sobrePagina) return sobrePagina;
  try {
    const r = await fetch("/sobre.html", { cache: "no-store", credentials: "same-origin" });
    const doc = new DOMParser().parseFromString(await r.text(), "text/html");
    const $ = (id) => doc.getElementById(id), txt = (id) => ($(id) ? $(id).textContent.replace(/\s+/g, " ").trim() : "");
    const forte = (el) => { let s = ""; el.childNodes.forEach((n) => { s += n.nodeType === 3 ? n.textContent : n.tagName === "B" || n.tagName === "STRONG" ? "**" + n.textContent + "**" : n.textContent; }); return s.replace(/\s+/g, " ").trim(); };
    const tit = $("sbT"); let titulo = "";
    if (tit) tit.childNodes.forEach((n) => { titulo += n.nodeType === 1 && n.tagName === "EM" ? "*" + n.textContent + "*" : n.textContent; });
    await carregarScript("/sobre-historia.js?v=" + VERSAO_SOBRE);
    sobrePagina = {
      chapeu: txt("sbK"), titulo: titulo.replace(/\s+/g, " ").trim(), chamada: txt("sbLead"),
      historia_titulo: txt("historia"), historia_sub: txt("sbHistSub"), historia: window.SobreHistoria ? SobreHistoria.daPagina($("sbHist")) : "",
      ideia_titulo: txt("sbIdeiaT"), ideia: $("sbIdeiaTx") ? [...$("sbIdeiaTx").querySelectorAll("p")].map(forte).join("\n\n") : "",
      fim: txt("sbFim")
    };
  } catch (e) { sobrePagina = { ...SOBRE_RESERVA }; }
  return sobrePagina;
}
const VERSAO_SOBRE = "20261231zzzo";
function carregarScript(src) {
  return new Promise((ok) => { if (document.querySelector('script[data-src="' + src + '"]')) return ok(); const sc = document.createElement("script"); sc.src = src; sc.dataset.src = src; sc.onload = ok; sc.onerror = ok; document.head.append(sc); });
}
// na mesma ordem em que aparece na página
const CAMPOS_SOBRE = [
  { t: "secao", r: "1. Topo da página" },
  { n: "chapeu", r: "Chapéu (texto pequeno acima do título)", t: "texto", max: 40 },
  { n: "titulo", r: "Título", t: "texto", req: true, max: 90, dica: "O trecho entre *asteriscos* aparece em azul." },
  { n: "chamada", r: "Chamada", t: "area", req: true, max: 400 },
  { t: "secao", r: "2. A história do Não Salvo (homenagem)" },
  { n: "historia_titulo", r: "Título da história", t: "texto", req: true, max: 60 },
  { n: "historia_sub", r: "Subtítulo da história", t: "texto", max: 200 },
  { n: "historia", r: "Texto da história", t: "area", max: 20000, rows: 18,
    dica: "Um bloco por parágrafo, com uma linha em branco entre eles. Começos especiais: “# 2007 | No Orkut” (marco do ano), “! star | Título” e o texto na linha de baixo (curiosidade), “% 8 | 46 milhões” e a legenda embaixo (salto de números), “= 1 milhão | de visitas por dia” (um número por linha), “> citação” e “— quem disse” embaixo, “^ ” (abertura), “~ ” (selo do começo), “+ ” e “++ ” (agradecimento final e a frase de destaque). **negrito** e *itálico*. Apague tudo para voltar ao texto da página." },
  { t: "secao", r: "3. De onde veio a ideia" },
  { n: "ideia_titulo", r: "Título do quadro", t: "texto", req: true, max: 60 },
  { n: "ideia", r: "Texto", t: "area", req: true, max: 2000, rows: 6, dica: "Parágrafos separados por uma linha em branco. O trecho entre **dois asteriscos** fica em negrito." },
  { t: "secao", r: "4. Fim da página" },
  { n: "fim", r: "Convite do fim da página", t: "area", max: 300 }
];
const ROT_RESUMO = { marco: "Ano", curiosidade: "Curiosidade", destaque: "Destaque", numeros: "Números", citacao: "Citação", obrigado: "Fim" };
// aba "Sobre e Aviso legal": o texto da página Sobre e o aviso que aparece no rodapé do site inteiro
function abaTextos(p) {
  const a = h("div"), b = h("div");
  trocar(p, h("div", { class: "sec" }, h("h2", null, "Aviso legal (rodapé do site)"), a), h("div", { class: "sec" }, h("h2", null, "Sobre o projeto"), b));
  blocoAviso(a); abaSobre(b);
}
const AVISO_PADRAO = "O Não Salvo é apenas um compilado de vídeos e fotos que já estão publicados na internet. Não hospedamos nenhum vídeo: todos são exibidos direto do YouTube, pelo player oficial, e continuam pertencendo aos seus autores e canais de origem. As fotos e marcas citadas pertencem aos seus respectivos donos.";
function blocoAviso(box) {
  let d = null;
  async function carregar() {
    trocar(box, carregando("Carregando o aviso legal…"));
    const r = await api("GET", "/api/admin/textos/aviso-legal");
    if (!r.ok) return trocar(box, erroEstado(r.status === 404 ? "Indisponível ainda neste servidor." : msgErro(r), carregar));
    d = r.data; const vs = d.versoes || [], at = vs[0], txt = at ? at.texto : AVISO_PADRAO;
    trocar(box, h("div", { class: "item" },
      h("div", { class: "item-h" }, h("h3", null, "Texto no ar"), chip(at ? "editado por " + (at.autor || "admin") + " · " + quando(at.criado_em) : "texto original")),
      txt.split(/\n{2,}/).map((x) => h("p", { class: "txt" }, x)),
      h("div", { class: "acts" }, h("button", { class: "b pri", type: "button", on: { click: editar } }, "Editar aviso legal"))),
      vs.length > 1 ? h("details", { class: "mod-mais" }, h("summary", null, "Versões anteriores (" + (vs.length - 1) + ")"), h("ul", { class: "lista" }, vs.slice(1).map((v) => h("li", { class: "item" },
        h("div", { class: "item-h" }, h("h3", null, quando(v.criado_em)), chip(v.autor || "admin")), h("p", { class: "txt" }, v.texto.length > 220 ? v.texto.slice(0, 220) + "…" : v.texto),
        h("div", { class: "acts" }, h("button", { class: "b", type: "button", on: { click: () => restaurar(v) } }, "Restaurar esta versão")))))) : null);
  }
  async function editar() {
    const at = d.versoes && d.versoes[0];
    const r = await formulario({ titulo: "Editar o Aviso legal", ok: "Salvar e publicar", valores: { texto: at ? at.texto : AVISO_PADRAO },
      intro: "Aparece no rodapé de todas as páginas assim que você salvar. A linha “Peça a remoção” e o © continuam no lugar.",
      campos: [{ n: "texto", r: "Texto do aviso", t: "area", req: true, max: 3000, rows: 9, dica: "Deixe uma linha em branco para separar parágrafos." }],
      salvar: (v) => (at && v.texto === at.texto ? { ok: true, data: { semMudanca: true } } : api("POST", "/api/admin/textos/aviso-legal", v)) });
    if (!r) return; if (r.data.semMudanca) return aviso("Nada mudou.", "ok");
    aviso("Aviso legal atualizado no site.", "ok"); carregar();
  }
  async function restaurar(v) {
    const ok = await confirmar({ titulo: "Restaurar esta versão?", texto: "O aviso de " + quando(v.criado_em) + " volta para o rodapé. O atual continua guardado.", ok: "Restaurar" });
    if (!ok) return;
    const r = await api("POST", "/api/admin/textos/aviso-legal/versoes/" + encodeURIComponent(v.id) + "/restaurar", {});
    if (!r.ok) return aviso(msgErro(r), "erro");
    aviso("Versão restaurada.", "ok"); carregar();
  }
  carregar();
}
function abaSobre(p) {
  const box = h("div", { class: "sobre-adm" });
  let dados = null, pagina = null;
  async function carregar() {
    trocar(box, carregando("Carregando o Sobre…"));
    const [r, pg] = await Promise.all([api("GET", "/api/admin/sobre"), lerSobrePagina()]);
    if (!r.ok) return trocar(box, erroEstado(msgErro(r), carregar));
    dados = r.data; pagina = pg;
    const salvo = (dados.atual && dados.atual.conteudo) || {};
    const c = { ...pagina, ...salvo };
    const linha = (rot, v) => v ? h("div", { class: "sobre-l" }, h("span", { class: "mini" }, rot), h("p", { class: "txt" }, v)) : null;
    const partes = window.SobreHistoria ? SobreHistoria.resumo(c.historia) : [];
    trocar(box,
      h("div", { class: "item" },
        h("div", { class: "item-h" }, h("h3", null, "Texto da página"), chip(dados.atual ? "editado por " + (dados.atual.autor || "admin") + " · " + quando(dados.atual.em) : "texto da página")),
        h("h4", { class: "sobre-sec" }, "1. Topo"), linha("Chapéu", c.chapeu), linha("Título", c.titulo), linha("Chamada", c.chamada),
        h("h4", { class: "sobre-sec" }, "2. A história do Não Salvo"), linha("Título", c.historia_titulo), linha("Subtítulo", c.historia_sub),
        h("div", { class: "sobre-l" }, h("span", { class: "mini" }, "Texto da história " + (salvo.historia ? "(versão do painel)" : "(o que está na página)")),
          partes.length ? h("ol", { class: "sobre-res" }, partes.map((x) => h("li", null, h("b", null, ROT_RESUMO[x.tipo] + ": "), x.texto))) : h("p", { class: "mini" }, "—")),
        h("h4", { class: "sobre-sec" }, "3. De onde veio a ideia"), linha("Título", c.ideia_titulo), linha("Texto", c.ideia),
        h("h4", { class: "sobre-sec" }, "4. Fim"), linha("Convite", c.fim),
        h("div", { class: "acts" },
          h("button", { class: "b pri", type: "button", on: { click: editar } }, "Editar texto"),
          h("a", { class: "b", href: "/sobre.html", target: "_blank", rel: "noopener" }, "Ver a página"))),
      h("h3", { class: "secao" }, "Versões"),
      dados.versoes.length
        ? h("ul", { class: "lista" }, dados.versoes.map((v, i) => h("li", { class: "item" },
            h("div", { class: "item-h" }, h("h3", null, (i === 0 ? "Atual · " : "") + quando(v.criado_em)), chip(v.autor || "admin")),
            i === 0 ? null : h("div", { class: "acts" }, h("button", { class: "b", type: "button", on: { click: () => restaurar(v) } }, "Restaurar esta versão")))))
        : vazio("Nenhuma versão salva ainda: a página mostra o texto que está no sobre.html."));
  }
  async function editar() {
    const salvo = (dados.atual && dados.atual.conteudo) || {};
    const valores = { ...pagina, ...salvo };
    const r = await formulario({ titulo: "Editar o Sobre o projeto", ok: "Salvar e publicar", valores, campos: CAMPOS_SOBRE,
      intro: "Os campos já vêm com o texto que está no ar. Ele muda assim que você salvar; cada salvamento vira uma versão e dá para voltar a uma antiga.",
      salvar: async (v) => {
        const conteudo = {};
        for (const c of CAMPOS_SOBRE) if (c.n && v[c.n]) conteudo[c.n] = v[c.n];
        // a história só é guardada quando muda: assim, se ninguém mexer, a página segue com o texto dela mesma
        const norm = (t) => String(t || "").replace(/\r/g, "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
        if (conteudo.historia && norm(conteudo.historia) === norm(pagina.historia) && !salvo.historia) delete conteudo.historia;
        return api("POST", "/api/admin/sobre", { conteudo });
      } });
    if (!r) return;
    aviso("Sobre o projeto atualizado.", "ok"); carregar();
  }
  async function restaurar(v) {
    const ok = await confirmar({ titulo: "Restaurar esta versão?", texto: "O texto de " + quando(v.criado_em) + " volta para o ar. A versão atual continua guardada.", ok: "Restaurar" });
    if (!ok) return;
    const r = await api("POST", "/api/admin/sobre/versoes/" + encodeURIComponent(v.id) + "/restaurar", {});
    if (!r.ok) return aviso(msgErro(r), "erro");
    aviso("Versão restaurada.", "ok"); carregar();
  }
  trocar(p, box); carregar();
}

// ---------- Erros do site: erros de JavaScript nos aparelhos dos visitantes (erros-site.js) ----------
function abaErros(p) {
  const box = h("div", { class: "erros-adm" });
  async function carregar() {
    trocar(box, carregando("Carregando os erros…"));
    const r = await api("GET", "/api/admin/erros");
    if (!r.ok) return trocar(box, erroEstado(msgErro(r), carregar));
    const itens = r.data.itens || [], abertos = itens.filter((x) => !x.resolvido_em), feitos = itens.filter((x) => x.resolvido_em);
    const cartao = (x) => h("li", { class: "item" + (x.resolvido_em ? " feito" : "") },
      h("div", { class: "item-h" }, h("h3", { class: "erro-msg" }, x.mensagem), chip((x.vezes === 1 ? "1 vez" : x.vezes + " vezes"))),
      h("p", { class: "mini" }, [x.arquivo ? x.arquivo + (x.linha != null ? ":" + x.linha + (x.coluna != null ? ":" + x.coluna : "") : "") : "sem arquivo",
        x.pagina ? "na página " + x.pagina : null, x.navegador].filter(Boolean).join(" · ")),
      h("p", { class: "mini" }, "Última vez " + quando(x.ultimo_em) + (x.vezes > 1 ? " · primeira " + quando(x.primeiro_em) : "") + (x.resolvido_em ? " · resolvido " + quando(x.resolvido_em) : "")),
      x.pilha ? h("details", null, h("summary", null, "Ver a pilha"), h("pre", { class: "erro-pilha" }, x.pilha.replace(/ ⏎ /g, "\n"))) : null,
      x.resolvido_em ? null : h("div", { class: "acts" }, h("button", { class: "b", type: "button", on: { click: () => resolver(x) } }, "Marcar como resolvido")));
    trocar(box,
      h("p", { class: "intro" }, "Erros de JavaScript que aconteceram nos aparelhos de quem usa o site. O mesmo erro aparece uma vez só, com quantas vezes aconteceu. Sem dado pessoal: só a mensagem, o arquivo, a página e o tipo de navegador. Se um erro resolvido voltar a acontecer, ele reabre sozinho."),
      h("h3", { class: "secao" }, "Em aberto (" + abertos.length + ")"),
      abertos.length ? h("ul", { class: "lista" }, abertos.map(cartao)) : vazio("Nenhum erro em aberto. Tudo funcionando."),
      feitos.length ? h("h3", { class: "secao" }, "Resolvidos (" + feitos.length + ")") : null,
      feitos.length ? h("ul", { class: "lista" }, feitos.map(cartao)) : null,
      feitos.length ? h("div", { class: "acts" }, h("button", { class: "b", type: "button", on: { click: limpar } }, "Apagar os resolvidos")) : null);
  }
  async function resolver(x) {
    const r = await api("POST", "/api/admin/erros/" + encodeURIComponent(x.id) + "/resolver", {});
    if (!r.ok) return aviso(msgErro(r), "erro");
    aviso("Erro marcado como resolvido.", "ok"); carregar();
  }
  async function limpar() {
    const ok = await confirmar({ titulo: "Apagar os erros resolvidos?", texto: "Eles saem da lista. Se algum voltar a acontecer, aparece de novo em aberto.", ok: "Apagar" });
    if (!ok) return;
    const r = await api("POST", "/api/admin/erros/limpar", {});
    if (!r.ok) return aviso(msgErro(r), "erro");
    aviso("Resolvidos apagados.", "ok"); carregar();
  }
  trocar(p, box); carregar();
}

// ---------- Comunidade (contribuidores, feedback, comentários, links, memepédia) ----------
const TIPOS_FB = { ideia: "Ideia", bug: "Bug", elogio: "Elogio", remocao: "Remoção" };
const ST_LINK = { pendente: "Pendente", aprovado: "Aprovado", recusado: "Recusado" };
const CAMPOS_MP = { origem: "De onde surgiu", porque: "Por que viralizou", usos: "Como é usado", rede: "Onde ficou famoso", hoje: "Onde está hoje", curiosidades: "Curiosidades" };
const ST_MP = { pendente: "Pendente", aprovado: "Aprovado", recusado: "Recusado" };
function abaComunidade(p) {
  const segs = [
    { id: "contribuidores", nome: "Contribuidores", cfg: cfgContribuidores }, { id: "feedback", nome: "Feedback", cfg: cfgFeedback },
    { id: "comentarios", nome: "Comentários", cfg: cfgComentarios }, { id: "links", nome: "Links sugeridos", cfg: cfgLinks },
    { id: "memepedia", nome: "Memepédia", cfg: cfgMemepedia }
  ];
  const corpo = h("div", { class: "com-corpo" }); const bar = h("div", { class: "sub com-seg", role: "group", "aria-label": "Tipo de item" });
  p.classList.add("com");
  const botoes = segs.map((s) => h("button", { type: "button", "aria-pressed": "false", on: { click: () => ir(s) } }, s.nome));
  bar.append(...botoes);
  function ir(s) { botoes.forEach((b, i) => b.setAttribute("aria-pressed", segs[i] === s)); corpo.dataset.seg = s.id; listaCliente(corpo, s.cfg()); }
  trocar(p, bar, corpo); ir(segs[0]);
}

function listaCliente(box, cfg) {
  let itens = []; const area = h("div"), cont = h("p", { class: "mini com-cont", role: "status" });
  const idB = uid("cb"), busca = h("input", { id: idB, type: "search", autocomplete: "off" });
  const idT = uid("ct"), tipo = cfg.filtro ? h("select", { id: idT, value: cfg.filtro.padrao || "" }) : null;
  const idT2 = uid("ct"), tipo2 = cfg.filtro2 ? h("select", { id: idT2 }) : null;
  const filtros = h("div", { class: "filtros com-filtros" }, h("div", { class: "campo larg" }, h("label", { for: idB }, "Buscar"), busca),
    tipo ? h("div", { class: "campo" }, h("label", { for: idT }, cfg.filtro.rotulo), tipo) : null,
    tipo2 ? h("div", { class: "campo" }, h("label", { for: idT2 }, cfg.filtro2.rotulo), tipo2) : null, cfg.extra ? cfg.extra() : null);
  const resumo = h("div", { class: "com-resumo" });
  const ctx = {
    async apagar(item, txt) {
      const c = await confirmar({ titulo: "Excluir?", texto: txt + " Não dá para desfazer.", ok: "Excluir", perigo: true }); if (!c) return;
      const r = await api("DELETE", cfg.url + "/" + encodeURIComponent(item.id));
      if (!r.ok) return aviso(msgErro(r), "erro");
      itens = itens.filter((x) => x !== item); aviso("Excluído.", "ok"); desenhar();
    },
    async decidir(item, status) {
      const r = await api("POST", cfg.url + "/" + encodeURIComponent(item.id), { status });
      if (!r.ok) return aviso(msgErro(r), "erro");
      item.status = status; aviso((cfg.rotuloAviso || "Item") + " " + status + ".", "ok"); desenhar();
    }
  };
  function desenhar() {
    const lista = Busca.filtrar(busca.value, itens.filter((i) => (!tipo || !tipo.value || cfg.filtro.valor(i) === tipo.value) && (!tipo2 || !tipo2.value || cfg.filtro2.valor(i) === tipo2.value)), (i) => cfg.texto(i));
    cont.textContent = lista.length + " de " + itens.length + " " + cfg.rotulo + "." + (itens.length >= (cfg.limite || 1000) ? " Atenção: o servidor entrega no máximo " + (cfg.limite || 1000) + " itens, os mais recentes; os mais antigos não aparecem aqui." : "");
    if (cfg.resumo) trocar(resumo, itens.length ? cfg.resumo(itens) : null);
    if (!itens.length) return trocar(area, vazio(cfg.vazio));
    if (!lista.length) return trocar(area, vazio("Nada encontrado com esse filtro."));
    trocar(area, h("ul", { class: "lista com-lista" }, lista.map((i) => cfg.desenhar(i, ctx))));
  }
  async function carregar() {
    trocar(area, carregando());
    const r = await api("GET", cfg.url);
    if (!r.ok) return trocar(area, erroEstado(msgErro(r), carregar));
    itens = r.data.items || [];
    if (tipo) { const atual = tipo.value; trocar(tipo, h("option", { value: "" }, "Todos"), [...new Set(itens.map(cfg.filtro.valor))].map((v) => h("option", { value: v }, cfg.filtro.nome(v)))); tipo.value = [...tipo.options].some((o) => o.value === atual) ? atual : (cfg.filtro.padrao && [...tipo.options].some((o) => o.value === cfg.filtro.padrao) ? cfg.filtro.padrao : ""); }
    if (tipo2) { const atual = tipo2.value; trocar(tipo2, h("option", { value: "" }, "Todas"), cfg.filtro2.opcoes.map(([v, n]) => h("option", { value: v }, n))); tipo2.value = atual; }
    desenhar();
  }
  ctx.redesenhar = () => desenhar();
  busca.addEventListener("input", desenhar); if (tipo) tipo.addEventListener("change", desenhar); if (tipo2) tipo2.addEventListener("change", desenhar);
  trocar(box, cfg.resumo ? resumo : null, filtros, cont, area); carregar();
}

// Resumo dos cadastros (o antigo /dashboard mostrava totais e distribuições): contadores e barras por área, experiência, horas e dia.
function contar(lista) { const m = new Map(); lista.forEach((k) => m.set(k, (m.get(k) || 0) + 1)); return [...m].sort((a, b) => b[1] - a[1]); }
function ranking(titulo, pares) {
  const max = pares.length ? pares[0][1] : 1;
  return h("div", { class: "card com-rk" }, h("h3", null, titulo), pares.length
    ? h("ul", { class: "rk" }, pares.map(([n, v]) => h("li", null, h("span", { class: "rk-n" }, n), h("span", { class: "rk-v" }, String(v)),
      h("span", { class: "rk-b", "aria-hidden": "true" }, h("span", { style: "width:" + Math.max(2, Math.round((v / max) * 100)) + "%" })))))
    : h("p", { class: "mini" }, "Sem dados."));
}
function resumoContribuidores(it) {
  const horas = it.reduce((s, i) => s + (Number(i.horas_semana) || 0), 0), sete = it.filter((i) => Date.now() - new Date(i.criado_em) < 7 * 864e5).length;
  const kpi = (n, r) => h("div", { class: "card com-kpi" }, h("span", { class: "num" }, String(n)), h("span", { class: "mini" }, r));
  const areas = []; it.forEach((i) => { (i.areas || []).forEach((a) => areas.push(a)); if (i.area_outros) areas.push("Outros"); });
  const faixa = (x) => { const v = Number(x) || 0; return v <= 5 ? "Até 5 h" : v <= 10 ? "6 a 10 h" : v <= 20 ? "11 a 20 h" : "Mais de 20 h"; };
  return h("div", { class: "com-res" },
    h("div", { class: "grid g4" }, kpi(it.length, "Cadastros"), kpi(sete, "Nos últimos 7 dias"), kpi(horas, "Horas por semana somadas"), kpi(it.length ? Math.round(horas / it.length) : 0, "Média de horas")),
    h("details", { class: "com-det" }, h("summary", null, "Distribuição dos cadastros"),
      h("div", { class: "grid g3" }, ranking("Por área", contar(areas)), ranking("Experiência", contar(it.map((i) => i.experiencia || "Não informou"))),
        ranking("Disponibilidade semanal", contar(it.map((i) => faixa(i.horas_semana)))),
        ranking("Cadastros por dia (últimos 7)", contar(it.map((i) => new Date(i.criado_em).toLocaleDateString("pt-BR"))).slice(0, 7)))));
}
const cfgContribuidores = () => ({
  resumo: resumoContribuidores, limite: 5000,
  url: "/api/admin/contribuidores", rotulo: "cadastros", vazio: "Ninguém se cadastrou como contribuidor ainda.",
  texto: (i) => [i.nome, i.nick, i.discord, (i.areas || []).join(" "), i.area_outros, i.ferramentas, i.experiencia].join(" "),
  extra: () => h("button", { class: "b", type: "button", on: { click: exportarCsv } }, "Exportar CSV"),
  desenhar: (i, c) => h("li", { class: "item" },
    h("div", { class: "item-h" }, h("h3", null, i.nome), h("span", { class: "mini" }, quando(i.criado_em))),
    h("div", { class: "meta" }, h("span", null, "@" + i.nick), h("span", null, "Discord: " + i.discord), h("span", null, i.horas_semana + " h por semana")),
    h("div", { class: "meta" }, (i.areas || []).map((a) => chip(a)), i.area_outros ? chip("Outros: " + i.area_outros) : null),
    i.experiencia ? h("p", { class: "txt" }, "Experiência: " + i.experiencia) : null, i.ferramentas ? h("p", { class: "txt" }, "Ferramentas: " + i.ferramentas) : null,
    i.mensagem ? h("p", { class: "txt" }, "“" + i.mensagem + "”") : null,
    h("div", { class: "acts" }, h("button", { class: "b bad", type: "button", on: { click: () => c.apagar(i, "Excluir o cadastro de " + i.nome + "?") } }, "Excluir"))) });
async function exportarCsv() {
  try {
    const r = await fetch("/api/admin/contribuidores.csv", { credentials: "same-origin" });
    if (r.status === 401) return sessaoExpirou();
    if (!r.ok) return aviso("Não foi possível exportar (código " + r.status + ").", "erro");
    const url = URL.createObjectURL(await r.blob()); const a = h("a", { href: url, download: "contribuidores.csv" }); document.body.append(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    aviso("Arquivo contribuidores.csv baixado.", "ok");
  } catch (e) { aviso("Sem conexão com o servidor. Tente exportar de novo.", "erro"); }
}
// situação do feedback: quem mandou logado recebe aviso no sininho em "Vai ser feito", "Em andamento" e "Implementado"
const ST_FB = [["novo", "Novo", "info"], ["em_analise", "Em análise", "info"], ["planejado", "Vai ser feito", "ok"], ["em_andamento", "Em andamento", "ok"],
  ["implementado", "Implementado", "ok"], ["pausado", "Pausado", "warn"], ["recusado", "Não vai ser feito", "bad"]];
const ST_FB_AVISA = ["planejado", "em_andamento", "implementado"];
const stFb = (v) => ST_FB.find((x) => x[0] === v) || ST_FB[0];
async function mudarSituacaoFb(i, sel, ctx) {
  const novo = sel.value, antes = i.status || "novo";
  if (novo === antes) return;
  sel.disabled = true;
  const r = await api("POST", "/api/admin/feedback/" + encodeURIComponent(i.id), { status: novo });
  sel.disabled = false;
  if (!r.ok) { sel.value = antes; return aviso(msgErro(r), "erro"); }
  i.status = novo; if (r.data.avisado) i.avisado_status = novo;
  aviso("Situação: " + stFb(novo)[1] + "." + (r.data.avisado ? " " + (i.usuario_apelido || "A pessoa") + " foi avisada no sininho." : ""), "ok");
  ctx.redesenhar();
}
const cfgFeedback = () => ({
  url: "/api/admin/feedback", rotulo: "mensagens", vazio: "Nenhum feedback recebido ainda.", texto: (i) => [i.msg, i.contato, i.pagina, i.usuario_apelido].join(" "),
  filtro: { rotulo: "Tipo", valor: (i) => i.tipo, nome: (v) => TIPOS_FB[v] || v },
  filtro2: { rotulo: "Situação", valor: (i) => i.status || "novo", opcoes: ST_FB.map(([v, n]) => [v, n]) },
  desenhar: (i, c) => {
    const [, nomeSt, clsSt] = stFb(i.status), idS = uid("fs");
    const sel = h("select", { id: idS, value: i.status || "novo", on: { change: (e) => mudarSituacaoFb(i, e.target, c) } }, ST_FB.map(([v, n]) => h("option", { value: v }, n)));
    const avisa = i.usuario_id ? (i.avisado_status ? "Avisada no sininho (" + stFb(i.avisado_status)[1].toLowerCase() + ")." : "Recebe aviso no sininho se for aceito.") : "Mandou sem login: não recebe aviso.";
    return h("li", { class: "item fb-item fb-st-" + (i.status || "novo") },
      h("div", { class: "item-h" }, chip(TIPOS_FB[i.tipo] || i.tipo, "info"), chip(nomeSt, clsSt), h("span", { class: "mini" }, quando(i.criado_em))),
      h("p", { class: "txt" }, i.msg),
      h("div", { class: "meta" }, h("span", null, "De: " + (i.usuario_apelido ? "@" + i.usuario_apelido : "sem login")), h("span", null, "Contato: " + (i.contato || "—")), h("span", null, "Página: " + (i.pagina || "—"))),
      h("div", { class: "acts fb-acts" },
        h("div", { class: "campo fb-sit" }, h("label", { for: idS }, "Situação"), sel, h("span", { class: "mini" }, avisa)),
        h("button", { class: "b bad", type: "button", on: { click: () => c.apagar(i, "Excluir esta mensagem de feedback?") } }, "Excluir")));
  } });
const cfgComentarios = () => ({
  url: "/api/admin/comentarios", rotulo: "comentários", vazio: "Nenhum comentário ainda.", texto: (i) => [i.texto, i.autor, i.meme_id].join(" "),
  desenhar: (i, c) => h("li", { class: "item" },
    h("div", { class: "item-h" }, h("h3", null, i.autor || "—"), h("span", { class: "chip cod" }, i.meme_id), h("span", { class: "mini" }, quando(i.criado_em))),
    h("p", { class: "txt" }, i.texto), h("div", { class: "acts" }, h("button", { class: "b bad", type: "button", on: { click: () => c.apagar(i, "Excluir este comentário?") } }, "Excluir"))) });
const cfgLinks = () => ({
  url: "/api/admin/links", rotulo: "links", rotuloAviso: "Link", vazio: "Nenhum link sugerido ainda.", texto: (i) => [i.meme_id, i.yt, i.autor].join(" "),
  filtro: { rotulo: "Situação", valor: (i) => i.status, nome: (v) => ST_LINK[v] || v, padrao: "pendente" },
  desenhar: (i, c) => { const yt = "https://www.youtube.com/watch?v=" + encodeURIComponent(i.yt); return h("li", { class: "item" },
    h("div", { class: "item-h" }, h("h3", null, i.meme_id), chip(ST_LINK[i.status] || i.status, i.status === "aprovado" ? "ok" : i.status === "recusado" ? "bad" : "warn"), h("span", { class: "mini" }, quando(i.criado_em))),
    h("div", { class: "meta" }, h("a", { href: yt, target: "_blank", rel: "noopener noreferrer" }, "youtu.be/" + i.yt), h("span", null, "Enviado por " + (i.autor || "—"))),
    h("div", { class: "acts" }, i.status === "pendente"
      ? [h("button", { class: "b ok", type: "button", on: { click: () => c.decidir(i, "aprovado") } }, "Aprovar"), h("button", { class: "b bad", type: "button", on: { click: () => c.decidir(i, "recusado") } }, "Recusar")]
      : h("button", { class: "b", type: "button", on: { click: () => c.decidir(i, i.status === "aprovado" ? "recusado" : "aprovado") } }, i.status === "aprovado" ? "Mudar para recusado" : "Mudar para aprovado"))); } });

const cfgMemepedia = () => ({
  url: "/api/admin/memepedia", rotulo: "edições", rotuloAviso: "Texto da Memepédia", vazio: "Nenhum texto enviado ainda.",
  texto: (i) => [i.meme_id, CAMPOS_MP[i.campo] || i.campo, i.texto, i.autor, i.fonte || ""].join(" "),
  filtro: { rotulo: "Situação", valor: (i) => i.status, nome: (v) => ST_MP[v] || v, padrao: "pendente" },
  desenhar: (i, c) => h("li", { class: "item" },
    h("div", { class: "item-h" },
      h("h3", null, h("a", { href: "/memepedia.html#" + encodeURIComponent(i.meme_id), target: "_blank", rel: "noopener noreferrer" }, i.meme_id)),
      chip(CAMPOS_MP[i.campo] || i.campo, "info"),
      chip(ST_MP[i.status] || i.status, i.status === "aprovado" ? "ok" : i.status === "recusado" ? "bad" : "warn"),
      h("span", { class: "mini" }, quando(i.criado_em))),
    h("p", { class: "txt" }, i.texto),
    h("div", { class: "meta" },
      h("span", null, "Enviado por " + (i.autor || "—")),
      i.fonte ? h("a", { href: i.fonte, target: "_blank", rel: "noopener noreferrer nofollow" }, "Fonte externa") : null,
      i.revisado_em ? h("span", { class: "mini" }, "Revisado em " + quando(i.revisado_em)) : null),
    h("div", { class: "acts" }, i.status === "pendente"
      ? [h("button", { class: "b ok", type: "button", on: { click: () => c.decidir(i, "aprovado") } }, "Aprovar"),
         h("button", { class: "b bad", type: "button", on: { click: () => c.decidir(i, "recusado") } }, "Recusar")]
      : [h("button", { class: "b", type: "button", on: { click: () => c.decidir(i, i.status === "aprovado" ? "recusado" : "aprovado") } }, i.status === "aprovado" ? "Recusar" : "Aprovar"),
         h("button", { class: "b", type: "button", on: { click: () => c.decidir(i, "pendente") } }, "Voltar à fila")])) });

// ---------- Memepédia: cobertura, editor por campo, histórico, restaurar e pendentes (aba própria; moderador e admin) ----------
// API em /api/mod/memepedia/*. Nenhum HTML é montado com dado da API: todo texto entra como nó de texto (h()).
const MP_FILTROS = [["todos", "Todos"], ["sem", "Sem nenhum texto"], ["incompletos", "Texto incompleto"], ["completos", "Completos"], ["pendentes", "Com edições pendentes"]];
// as mesmas seções da memepedia.html ("Como é usado" e "Onde ficou famoso" saíram do site)
const MP_CAMPOS = ["origem", "porque", "hoje", "curiosidades"];
const MP_COR = { aprovado: "ok", recusado: "bad", pendente: "warn" };
const MP_ST = { aprovado: "Aprovada", recusado: "Recusada", pendente: "Pendente" };

function abaMemepedia(p) {
  const raiz = h("div", { class: "mp" });
  trocar(p, raiz);
  listaMemepedia(raiz);
}

/** Barra de cobertura: x de y campos com texto aprovado. */
function barraCobertura(feitos, total, rotulo) {
  const pct = total ? Math.round((feitos / total) * 100) : 0;
  const i = h("i"); i.style.width = pct + "%";
  return h("div", { class: "mp-barra", role: "img", "aria-label": rotulo + ": " + feitos + " de " + total + " (" + pct + "%)" }, i);
}

/** Os campos de um meme: ✓ com texto aprovado, ✕ sem texto (não depende só de cor). */
function chipsCampos(tem) {
  return h("ul", { class: "mp-campos", "aria-label": "Campos com texto aprovado" },
    MP_CAMPOS.map((c) => h("li", { class: "chip" + (tem.includes(c) ? " ok" : "") }, (tem.includes(c) ? "✓ " : "✕ ") + CAMPOS_MP[c])));
}

function listaMemepedia(raiz) {
  let busca = "", filtro = "todos", pagina = 1, token = 0, itens = [];
  const idB = uid("mpb"), idF = uid("mpf");
  const inBusca = h("input", { id: idB, type: "search", autocomplete: "off", maxLength: 60, placeholder: "título ou id do meme" });
  const selF = h("select", { id: idF, value: "todos" }, MP_FILTROS.map(([v, r]) => h("option", { value: v }, r)));
  const resumoEl = h("div", { class: "mp-resumo" }), info = h("p", { class: "mini", role: "status" }), ul = h("ul", { class: "lista mp-grade" });
  const mais = h("button", { class: "b", type: "button", hidden: true, on: { click: () => carregar(false) } }, "Mostrar mais memes");
  trocar(raiz,
    h("div", { class: "sec" }, h("h2", null, "Memepédia"), resumoEl),
    h("div", { class: "filtros" }, h("div", { class: "campo larg" }, h("label", { for: idB }, "Buscar meme"), inBusca), h("div", { class: "campo" }, h("label", { for: idF }, "Mostrar"), selF)),
    info, ul, h("div", { class: "pager" }, mais));

  // os números do resumo são atalhos do filtro "Mostrar"; clicar no que já está ligado volta para todos
  let focar = null;
  const numero = (f, n, rot, cls) => h("li", { class: cls || null }, h("button", { type: "button", "data-filtro": f, "aria-pressed": String(filtro === f),
    on: { click: () => { filtro = filtro === f ? "todos" : f; selF.value = filtro; focar = f; carregar(true); } } }, h("b", null, n), rot));
  function desenharResumo(r) {
    const total = r.resumo.campos_total;
    const pct = total ? Math.round(r.resumo.campos_preenchidos / total * 100) : 0;
    const anel = h("div", { class: "mp-anel", role: "img", "aria-label": "Cobertura: " + pct + "%" }, h("span", null, pct + "%"));
    anel.style.setProperty("--pct", pct);
    resumoEl.className = "mp-resumo mp-resumo-card";
    trocar(resumoEl, anel, h("div", { class: "mp-resumo-txt" },
      h("p", { class: "mp-cobertura" }, h("b", null, r.resumo.campos_preenchidos + " de " + total), " campos com texto aprovado (", total ? Math.round(r.resumo.campos_preenchidos / total * 100) : 0, "%) em ", r.resumo.memes, " memes"),
      barraCobertura(r.resumo.campos_preenchidos, total, "Cobertura da Memepédia"),
      h("ul", { class: "mp-numeros" },
        numero("sem", r.resumo.sem_nenhum, " sem nenhum texto"), numero("incompletos", r.resumo.incompletos, " com texto incompleto"), numero("completos", r.resumo.completos, " completos"),
        numero("pendentes", r.resumo.pendentes, " edições esperando moderação", r.resumo.pendentes ? "mp-num-pend" : null))));
    if (focar) { const b = $('[data-filtro="' + focar + '"]', resumoEl); if (b) b.focus({ preventScroll: true }); focar = null; }
  }

  function cartao(i) {
    return h("li", { class: "item mp-meme" + (i.pendentes ? " mp-meme-pend" : "") },
      h("div", { class: "item-h" }, h("h3", null, i.titulo),
        i.status !== "publicado" ? chip(STATUS_MEME[i.status] || i.status, "warn") : null,
        i.pendentes ? chip(i.pendentes + (i.pendentes === 1 ? " pendente" : " pendentes"), "warn") : null,
        h("span", { class: "chip" + (i.preenchidos === MP_CAMPOS.length ? " ok" : "") }, i.preenchidos + "/" + MP_CAMPOS.length)),
      h("div", { class: "meta" }, h("span", null, i.ano + " · " + i.categoria), h("span", { class: "mini" }, i.id)),
      barraCobertura(i.preenchidos, MP_CAMPOS.length, "Cobertura de " + i.titulo),
      chipsCampos(i.campos), autoria("memes:" + i.id, i.titulo),
      h("div", { class: "acts" }, h("button", { class: "b pri", type: "button", on: { click: () => editorMemepedia(raiz, i.id, () => listaMemepedia(raiz)) } }, "Editar textos")));
  }

  async function carregar(zerar) {
    if (zerar) { pagina = 1; itens = []; trocar(ul); } else pagina++;
    const meu = ++token; mais.disabled = true;
    if (zerar) trocar(info, carregando("Carregando os memes…"));
    const qs = "filtro=" + encodeURIComponent(filtro) + "&pagina=" + pagina + "&limite=30" + (busca ? "&busca=" + encodeURIComponent(busca) : "");
    const r = await api("GET", "/api/mod/memepedia/memes?" + qs);
    if (meu !== token) return;
    if (!r.ok) { mais.hidden = true; return trocar(info, erroEstado(msgErro(r), () => carregar(true))); }
    desenharResumo(r.data);
    r.data.itens.forEach((i) => ul.append(cartao(i)));
    const mostrados = ul.children.length;
    trocar(info, r.data.total ? mostrados + " de " + r.data.total + " memes" : vazio("Nenhum meme neste filtro."));
    if (r.data.total) info.className = "mini"; mais.hidden = mostrados >= r.data.total; mais.disabled = false;
  }
  let t = null;
  inBusca.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { busca = inBusca.value.trim(); carregar(true); }, 300); });
  selF.addEventListener("change", () => { filtro = selF.value; carregar(true); });
  carregar(true);
}

/** Barra de formatação do texto da Memepédia (a mesma escrita do site): **negrito**, *itálico*, "- " lista e [texto](link). Ctrl+B/I/K. */
function barraFormatacao(ta, idDica) {
  const mudou = () => ta.dispatchEvent(new Event("input", { bubbles: true }));
  function envolver(tipo) {
    const a = ta.selectionStart, b = ta.selectionEnd, v = ta.value, sel = v.slice(a, b);
    if (tipo === "b" || tipo === "i") {
      const k = tipo === "b" ? "**" : "*", x = sel || (tipo === "b" ? "negrito" : "itálico");
      ta.setRangeText(k + x + k, a, b, "end"); ta.setSelectionRange(a + k.length, a + k.length + x.length);
    } else if (tipo === "ul") {
      const ini = v.lastIndexOf("\n", a - 1) + 1, linhas = v.slice(ini, b || a).split("\n");
      const txt = linhas.map((l) => (/^- /.test(l) ? l : "- " + l)).join("\n");
      ta.setRangeText(txt, ini, b || a, "end");
    }
    ta.focus(); mudou();
  }
  const idL = uid("mpl");
  const link = h("input", { id: idL, type: "url", placeholder: "https://…", "aria-label": "Endereço do link" });
  let guardada = [0, 0];
  const caixa = h("div", { class: "mp-lk", hidden: true }, link,
    h("button", { class: "b peq", type: "button", on: { click: inserirLink } }, "Inserir link"),
    h("button", { class: "b peq", type: "button", on: { click: () => { caixa.hidden = true; ta.focus(); } } }, "Cancelar"));
  function abrirLink() {
    guardada = [ta.selectionStart, ta.selectionEnd]; const x = ta.value.slice(...guardada);
    link.value = /^https?:\/\//.test(x) ? x : ""; caixa.hidden = false; link.focus();
  }
  function inserirLink() {
    const u = link.value.trim();
    if (!/^https?:\/\/\S+$/i.test(u)) { link.setCustomValidity("Use um link que começa com http"); link.reportValidity(); link.setCustomValidity(""); return; }
    const [a, b] = guardada, x = ta.value.slice(a, b), txt = x && !/^https?:\/\//.test(x) ? x : "texto do link";
    ta.setRangeText("[" + txt + "](" + u + ")", a, b, "end"); caixa.hidden = true; ta.focus();
    if (txt === "texto do link") ta.setSelectionRange(a + 1, a + 1 + txt.length);
    mudou();
  }
  link.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); inserirLink(); } if (e.key === "Escape") { caixa.hidden = true; ta.focus(); } });
  ta.addEventListener("keydown", (e) => {
    if (!(e.ctrlKey || e.metaKey)) return; const k = e.key.toLowerCase();
    if (k === "b" || k === "i") { e.preventDefault(); envolver(k); } else if (k === "k") { e.preventDefault(); abrirLink(); }
  });
  const bt = (rot, tit, conteudo, fn) => h("button", { class: "mp-fmt-b", type: "button", title: tit, "aria-label": rot, on: { click: fn } }, conteudo);
  const barra = h("div", { class: "mp-fmt", role: "toolbar", "aria-label": "Formatação do texto", "aria-controls": ta.id },
    bt("Negrito", "Negrito (Ctrl+B)", h("b", null, "B"), () => envolver("b")),
    bt("Itálico", "Itálico (Ctrl+I)", h("i", null, "I"), () => envolver("i")),
    bt("Lista", "Lista", "• Lista", () => envolver("ul")),
    bt("Link", "Link (Ctrl+K)", "🔗 Link", abrirLink),
    h("span", { class: "mp-fmt-dica", id: idDica }, "**negrito** · *itálico* · - lista · [texto](link)"));
  return h("div", { class: "mp-fmt-box" }, barra, caixa);
}

/** Editor de um meme: um bloco por campo (pendentes, texto atual, histórico). voltar() devolve à lista. */
function editorMemepedia(raiz, id, voltar) {
  const rascunho = {};          // campo -> { texto, fonte } digitado e ainda não publicado
  const abertos = new Set();    // históricos abertos
  const corpo = h("div");
  let dados = null;
  const sujo = () => Object.keys(rascunho).length > 0;
  async function sair() {
    if (sujo()) { const c = await confirmar({ titulo: "Descartar o que você digitou?", texto: "Há texto digitado e não publicado.", ok: "Descartar", perigo: true }); if (!c) return; }
    voltar();
  }
  trocar(raiz, h("div", { class: "sec" }, h("button", { class: "b", type: "button", on: { click: sair } }, "← Voltar à lista")), corpo);

  async function carregar(manterRolagem) {
    const y = window.scrollY;
    if (!dados) trocar(corpo, carregando("Carregando o meme…"));
    const r = await api("GET", "/api/mod/memepedia/memes/" + encodeURIComponent(id));
    if (!r.ok) return trocar(corpo, erroEstado(msgErro(r), () => carregar(false)));
    dados = r.data; desenhar();
    if (manterRolagem) window.scrollTo(0, y);
  }
  async function acao(metodo, caminho, corpoReq, ok) {
    const r = await api(metodo, caminho, corpoReq);
    if (!r.ok) { aviso(msgErro(r), "erro"); if (r.status === 409 || r.status === 404) await carregar(true); return false; }
    aviso(typeof ok === "function" ? ok(r.data) : ok, "ok"); await carregar(true); return true;
  }

  function blocoPendente(e, campo) {
    const f = seguro(e.fonte);
    return h("li", { class: "item mp-pend" },
      h("div", { class: "item-h" }, chip("Pendente", "warn"), h("span", { class: "mini" }, "Enviado por " + (e.autor || "—") + " · " + quando(e.criado_em))),
      h("p", { class: "txt" }, e.texto),
      f ? h("p", { class: "mini" }, h("a", { href: f, target: "_blank", rel: "noopener noreferrer nofollow" }, "Fonte externa")) : null,
      h("div", { class: "acts" },
        h("button", { class: "b ok", type: "button", on: { click: () => acao("POST", "/api/mod/memepedia/edicoes/" + e.id + "/decidir", { status: "aprovado" }, "Texto aprovado e publicado.") } }, "Aprovar e publicar"),
        h("button", { class: "b bad", type: "button", on: { click: () => acao("POST", "/api/mod/memepedia/edicoes/" + e.id + "/decidir", { status: "recusado" }, "Texto recusado.") } }, "Recusar"),
        h("button", { class: "b", type: "button", on: { click: () => usarNoEditor(campo, e) } }, "Editar a partir deste")));
  }

  function usarNoEditor(campo, e) {
    rascunho[campo] = { texto: e.texto, fonte: e.fonte || "" };
    desenhar();
    const ta = $("#mp-t-" + campo, corpo); if (ta) { ta.focus(); ta.scrollIntoView({ block: "center" }); }
  }

  function blocoCampo(c) {
    const lim = dados.limites, rot = CAMPOS_MP[c.campo] || c.campo;
    const base = { texto: c.atual ? c.atual.texto : "", fonte: c.atual && c.atual.fonte ? c.atual.fonte : "" };
    const rasc = rascunho[c.campo] || base;
    const idT = "mp-t-" + c.campo, idF = "mp-f-" + c.campo, idC = "mp-c-" + c.campo, idE = "mp-e-" + c.campo;
    const ta = h("textarea", { id: idT, rows: 6, maxLength: lim.texto_max, value: rasc.texto, "aria-describedby": idC + " " + idE + " mp-d-" + c.campo });
    const fo = h("input", { id: idF, type: "url", maxLength: lim.fonte_max, value: rasc.fonte, placeholder: "https://… (opcional)" });
    const cont = h("p", { class: "mini mp-cont", id: idC });
    const erro = h("p", { class: "erro", id: idE, role: "alert" });
    const bt = h("button", { class: "b pri", type: "button" }, "Publicar agora");
    function atualizar() {
      const tx = ta.value.trim(), n = [...ta.value.trim()].length, f = fo.value.trim();
      const mudou = tx !== base.texto || f !== base.fonte;
      if (mudou) rascunho[c.campo] = { texto: ta.value, fonte: fo.value }; else delete rascunho[c.campo];
      cont.textContent = n + " / " + lim.texto_max + " caracteres · mínimo " + lim.texto_min;
      const ruim = n < lim.texto_min || n > lim.texto_max;
      const fonteRuim = f && (!/^https?:\/\/\S+$/i.test(f) || f.length > lim.fonte_max);
      cont.classList.toggle("ruim", ruim && tx !== "");
      ta.setAttribute("aria-invalid", ruim && tx !== "" ? "true" : "false"); fo.setAttribute("aria-invalid", fonteRuim ? "true" : "false");
      erro.textContent = fonteRuim ? "A fonte precisa ser um link http ou https de até " + lim.fonte_max + " caracteres." : "";
      bt.disabled = !mudou || ruim || !!fonteRuim;
    }
    ta.addEventListener("input", atualizar); fo.addEventListener("input", atualizar);
    bt.addEventListener("click", async () => {
      bt.disabled = true;
      const corpoReq = { texto: ta.value }; if (fo.value.trim()) corpoReq.fonte = fo.value.trim();
      const r = await api("POST", "/api/mod/memepedia/memes/" + encodeURIComponent(id) + "/campos/" + c.campo, corpoReq);
      if (!r.ok) { erro.textContent = msgErro(r); aviso(msgErro(r), "erro"); bt.disabled = false; return; }
      delete rascunho[c.campo];
      aviso(r.data.sem_mudanca ? "Esse já é o texto publicado." : "Texto publicado.", "ok"); carregar(true);
    });
    atualizar();

    const pend = c.historico.filter((e) => e.status === "pendente");
    const hist = h("details", { class: "mp-hist" }, h("summary", null, "Histórico (" + c.historico.length + ")"),
      c.historico.length ? h("ul", { class: "lista" }, c.historico.map((e) => linhaHistorico(c, e))) : h("p", { class: "mini" }, "Nenhuma edição ainda."));
    if (abertos.has(c.campo)) hist.open = true;
    hist.addEventListener("toggle", () => { if (hist.open) abertos.add(c.campo); else abertos.delete(c.campo); });

    return h("section", { class: "mp-campo", "aria-labelledby": "mp-h-" + c.campo },
      h("div", { class: "item-h" }, h("h3", { id: "mp-h-" + c.campo }, rot),
        c.atual ? chip("Publicado", "ok") : chip("Sem texto", "bad"), pend.length ? chip(pend.length + (pend.length === 1 ? " pendente" : " pendentes"), "warn") : null),
      c.atual ? h("p", { class: "mini" }, "Publicado por " + (c.atual.autor || "—") + " em " + quando(c.atual.revisado_em)) : null,
      pend.length ? h("div", null, h("h4", null, "Esperando moderação"), h("ul", { class: "lista" }, pend.map((e) => blocoPendente(e, c.campo)))) : null,
      h("div", { class: "campo" }, h("label", { for: idT }, "Texto publicado"), barraFormatacao(ta, "mp-d-" + c.campo), ta, cont),
      h("div", { class: "campo" }, h("label", { for: idF }, "Fonte (link, opcional)"), fo, erro),
      h("div", { class: "acts" }, bt, rascunho[c.campo] ? h("button", { class: "b", type: "button", on: { click: () => { delete rascunho[c.campo]; desenhar(); } } }, "Desfazer o que digitei") : null),
      hist);
  }

  function linhaHistorico(c, e) {
    const f = seguro(e.fonte), atual = e.id === c.atual_id;
    const podeRestaurar = !atual && (e.status === "aprovado" || e.status === "recusado");
    return h("li", { class: "item" + (atual ? " mp-atual" : "") },
      h("div", { class: "item-h" }, chip(MP_ST[e.status] || e.status, MP_COR[e.status]), atual ? chip("Publicada agora", "info") : null,
        h("span", { class: "mini" }, (e.autor || "—") + " · enviada " + quando(e.criado_em) + (e.revisado_em ? " · decidida " + (e.revisado_por ? "por " + e.revisado_por + " " : "") + quando(e.revisado_em) : ""))),
      h("p", { class: "txt" }, e.texto),
      f ? h("p", { class: "mini" }, h("a", { href: f, target: "_blank", rel: "noopener noreferrer nofollow" }, "Fonte externa")) : null,
      h("div", { class: "acts" },
        h("button", { class: "b", type: "button", on: { click: () => usarNoEditor(c.campo, e) } }, "Editar a partir desta"),
        podeRestaurar ? h("button", { class: "b", type: "button", on: { click: async () => {
          const ok = await confirmar({ titulo: "Restaurar esta versão?", texto: "O texto vira o publicado de “" + (CAMPOS_MP[c.campo] || c.campo) + "”. O histórico continua inteiro: é criada uma edição nova.", ok: "Restaurar" });
          if (ok) acao("POST", "/api/mod/memepedia/edicoes/" + e.id + "/restaurar", {}, "Versão restaurada e publicada.");
        } } }, "Restaurar esta versão") : null));
  }

  function desenhar() {
    const m = dados.meme, feitos = dados.campos.filter((c) => c.atual).length;
    trocar(corpo,
      h("div", { class: "sec mp-cab" },
        h("h2", null, m.titulo, h("a", { class: "b peq", href: "/memepedia.html#" + encodeURIComponent(m.id), target: "_blank", rel: "noopener noreferrer" }, "Ver na Memepédia")),
        h("div", { class: "meta" }, chip(m.ano + " · " + m.categoria), m.status !== "publicado" ? chip(STATUS_MEME[m.status] || m.status, "warn") : null, chip(feitos + "/" + MP_CAMPOS.length + " campos com texto", feitos === MP_CAMPOS.length ? "ok" : ""), h("span", { class: "mini" }, m.id)),
        barraCobertura(feitos, MP_CAMPOS.length, "Cobertura deste meme")),
      h("div", { class: "mp-campos-grade" }, dados.campos.map(blocoCampo)));
  }
  carregar(false);
}

// ---------- telas de acesso e inicialização ----------
function sessaoExpirou() {
  if (!eu) return; eu = null; fecharDialogos(); mostraQuem();
  telaEntrar("Sua sessão expirou. Entre de novo para continuar.");
}
function telaEntrar(msg) {
  eu = null; mostraQuem(); trocar($("#nav")); fecharGaveta(false); titulo("Admin");
  trocar(app, h("div", { class: "estado" }, h("h2", null, "Entre para acessar"), h("p", null, msg || "O painel é só para a equipe do Não Salvo. Entre com o Discord para continuar."),
    h("p", null, h("a", { class: "b pri", href: "/entrar.html?voltar=/seppzone/" }, "Entrar"))));
  app.querySelector("h2").tabIndex = -1; app.querySelector("h2").focus();
}
function mostraQuem() {
  const q = $("#quem");
  trocar(q, eu && eu.usuario ? [h("span", null, eu.usuario.apelido || "Você"), chip(ehPatente() ? (eu.patente && eu.patente.nome) || "Moderador" : PAPEL[eu.papel] || eu.papel, eu.papel === "admin" ? "warn" : "info")] : null);
}
async function boot() {
  trocar(app, carregando("Verificando seu acesso…"));
  const r = await api("GET", "/api/eu");
  if (r.status === 401) return telaEntrar();
  if (!r.ok) return trocar(app, erroEstado(msgErro(r), boot));
  eu = r.data; mostraQuem();
  if (eu.papel !== "admin" && eu.papel !== "moderador" && !eu.moderacao) {
    trocar(app, h("div", { class: "estado erro", role: "alert" }, h("h2", null, "Acesso negado"), h("p", null, "Sua conta não tem permissão para usar o painel."), h("p", null, h("a", { class: "b", href: "/" }, "Voltar ao site"))));
    return;
  }
  painel();
}

const temaB = $("#tema");
const pintaTema = () => { const d = document.documentElement.dataset.theme === "dark"; temaB.setAttribute("aria-checked", d); temaB.querySelector(".rot").textContent = d ? "Tema: escuro" : "Tema: claro"; };
temaB.addEventListener("click", () => { const n = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; document.documentElement.dataset.theme = n; try { localStorage.setItem("ns_theme", n); } catch (e) { /* sem storage */ } pintaTema(); });
pintaTema();
ligarShell();
boot();
window.NS_CONFIRMAR = confirmar; // app-toque.js: "Sair sem salvar?" quando o voltar do aparelho fecharia um formulário já mexido
})();
