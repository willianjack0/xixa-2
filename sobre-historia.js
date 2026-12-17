// A história do Não Salvo (sobre.html) num texto simples que o painel edita, e de volta para HTML.
// Usado pelo sobre.html (mostra a versão salva no painel) e pelo painel (lê o texto que já está na página).
// Cada bloco fica separado por uma linha em branco:
//   ~ Desde 2008                 selo pequeno do começo
//   ^ Texto de abertura          primeiro parágrafo, maior
//   # 2007 | No Orkut            marco da linha do tempo (ano | assunto)
//   Texto comum                  parágrafo
//   ! star | Título              curiosidade (ícone opcional antes da barra); as linhas de baixo são o texto
//   % 8 | 46 milhões             salto de números; as linhas de baixo são a legenda
//   = 1 milhão | de visitas      números em grade (uma linha por número)
//   > Citação                    citação; uma linha começando com "—" é quem disse
//   + Texto                      parágrafo do agradecimento final (com o mascote)
//   ++ Frase final               frase de destaque do agradecimento
// No texto: **negrito** e *itálico*.
(function (raiz) {
  "use strict";
  var ICONES = ["star", "coin", "mic", "heart", "fire", "trophy", "book", "timeline", "album", "send", "clock", "check"];
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  // **negrito** e *itálico*, sempre depois de escapar o texto
  var fmt = function (s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\*([^*]+)\*/g, "<i>$1</i>"); };
  var dividir = function (l) { var i = l.indexOf("|"); return i < 0 ? [l.trim(), ""] : [l.slice(0, i).trim(), l.slice(i + 1).trim()]; };
  var ico = function (nome) { return '<i data-ic="' + (ICONES.indexOf(nome) >= 0 ? nome : "star") + '"></i>'; };

  /** texto do painel → HTML do artigo (as classes são as do sobre.html) */
  function paraHTML(txt) {
    var blocos = String(txt || "").replace(/\r/g, "").split(/\n\s*\n/).map(function (b) { return b.trim(); }).filter(Boolean);
    var out = [], obrigado = [], abriu = false;
    var fecharObrigado = function () {
      if (!obrigado.length) return;
      out.push('<section class="sob-obrigado" aria-label="Homenagem"><img src="avatar-ns.png?v=1" alt="" width="128" height="128"><div>' + obrigado.join("") + "</div></section>");
      obrigado = [];
    };
    blocos.forEach(function (b) {
      var linhas = b.split("\n").map(function (l) { return l.trim(); }), l0 = linhas[0], resto = linhas.slice(1).join(" ").trim(), p;
      if (/^\+\+\s?/.test(l0) || /^\+\s?/.test(l0)) {
        linhas.forEach(function (l) {
          if (/^\+\+\s?/.test(l)) obrigado.push('<p class="sob-obrigado-t">' + fmt(l.replace(/^\+\+\s?/, "")) + "</p>");
          else if (l) obrigado.push("<p>" + fmt(l.replace(/^\+\s?/, "")) + "</p>");
        });
        return;
      }
      fecharObrigado();
      if (/^~\s?/.test(l0)) out.push('<p class="sob-lide-k" aria-hidden="true">' + esc(l0.replace(/^~\s?/, "")) + "</p>");
      else if (/^\^\s?/.test(l0)) { out.push('<p class="sob-abre">' + fmt(linhas.join(" ").replace(/^\^\s?/, "")) + '</p><div class="sob-lide-fim" aria-hidden="true"></div>'); abriu = true; }
      else if (/^#\s?/.test(l0)) { p = dividir(l0.replace(/^#\s?/, "")); out.push('<p class="sob-marca"><span>' + esc(p[0]) + "</span>" + esc(p[1]) + "</p>"); if (resto) out.push("<p>" + fmt(resto) + "</p>"); }
      else if (/^!\s?/.test(l0)) {
        p = dividir(l0.replace(/^!\s?/, "")); var temIco = p[1] !== "", tit = temIco ? p[1] : p[0], ic = temIco ? p[0] : "star";
        out.push('<aside class="sob-curio" aria-label="Curiosidade"><p class="sob-curio-k">' + ico(ic) + "Curiosidade</p><h3>" + fmt(tit) + "</h3>" + (resto ? "<p>" + fmt(resto) + "</p>" : "") + "</aside>");
      }
      else if (/^%\s?/.test(l0)) {
        p = dividir(l0.replace(/^%\s?/, ""));
        out.push('<figure class="sob-salto"><div class="sob-salto-n" aria-hidden="true"><span>' + esc(p[0]) + '</span><i data-ic="arrowUp"></i><span>' + esc(p[1]) + "</span></div><figcaption>" + fmt(resto) + "</figcaption></figure>");
      }
      else if (/^=\s?/.test(l0)) {
        out.push('<ul class="sob-num" aria-label="O Não Salvo em números">' + linhas.filter(function (l) { return /^=/.test(l); }).map(function (l) {
          var q = dividir(l.replace(/^=\s?/, "")); return "<li><b>" + esc(q[0]) + "</b><span>" + fmt(q[1]) + "</span></li>";
        }).join("") + "</ul>");
      }
      else if (/^>\s?/.test(l0)) {
        var cit = linhas.filter(function (l) { return !/^[—–-]\s/.test(l); }).map(function (l) { return l.replace(/^>\s?/, ""); }).join(" ");
        var quem = linhas.filter(function (l) { return /^[—–-]\s/.test(l); })[0];
        out.push('<blockquote class="sob-cita"><p>' + fmt(cit) + "</p>" + (quem ? "<footer>— " + esc(quem.replace(/^[—–-]\s*/, "")) + "</footer>" : "") + "</blockquote>");
      }
      else out.push("<p>" + fmt(linhas.join(" ")) + "</p>");
    });
    fecharObrigado();
    return { html: out.join("\n"), abertura: abriu };
  }

  // HTML do artigo → texto do painel (lê o que já está no sobre.html, para o painel nunca ficar desatualizado)
  function inline(el) {
    var s = "";
    el.childNodes.forEach(function (n) {
      if (n.nodeType === 3) s += n.textContent;
      else if (n.nodeType === 1) {
        var t = n.tagName.toLowerCase();
        if (t === "b" || t === "strong") s += "**" + inline(n) + "**";
        else if (t === "i" && !n.hasAttribute("data-ic") || t === "em") s += "*" + inline(n) + "*";
        else if (t !== "i" && t !== "svg") s += inline(n);
      }
    });
    return s.replace(/\s+/g, " ").trim();
  }
  function daPagina(art) {
    var out = [];
    if (!art) return "";
    Array.prototype.forEach.call(art.children, function (el) {
      var c = el.classList, t = el.tagName.toLowerCase();
      if (c.contains("sob-lide-fim")) return;
      if (c.contains("sob-lide-k")) out.push("~ " + el.textContent.trim());
      else if (c.contains("sob-abre")) out.push("^ " + inline(el));
      else if (c.contains("sob-marca")) { var sp = el.querySelector("span"); out.push("# " + (sp ? sp.textContent.trim() : "") + " | " + el.textContent.replace(sp ? sp.textContent : "", "").trim()); }
      else if (c.contains("sob-curio")) {
        var ic = el.querySelector("[data-ic]"), h3 = el.querySelector("h3"), p = el.querySelector("p:not(.sob-curio-k)");
        out.push("! " + (ic ? ic.getAttribute("data-ic") : "star") + " | " + (h3 ? inline(h3) : "") + (p ? "\n" + inline(p) : ""));
      }
      else if (c.contains("sob-salto")) {
        var ns = el.querySelectorAll(".sob-salto-n span"), cap = el.querySelector("figcaption");
        out.push("% " + (ns[0] ? ns[0].textContent.trim() : "") + " | " + (ns[1] ? ns[1].textContent.trim() : "") + (cap ? "\n" + inline(cap) : ""));
      }
      else if (c.contains("sob-num")) out.push(Array.prototype.map.call(el.querySelectorAll("li"), function (li) { var b = li.querySelector("b"), s = li.querySelector("span"); return "= " + (b ? b.textContent.trim() : "") + " | " + (s ? inline(s) : ""); }).join("\n"));
      else if (c.contains("sob-cita")) { var cp = el.querySelector("p"), f = el.querySelector("footer"); out.push("> " + (cp ? inline(cp) : "") + (f ? "\n— " + f.textContent.replace(/^[—–-]\s*/, "").trim() : "")); }
      else if (c.contains("sob-obrigado")) out.push(Array.prototype.map.call(el.querySelectorAll("p"), function (p) { return (p.classList.contains("sob-obrigado-t") ? "++ " : "+ ") + inline(p); }).join("\n"));
      else if (t === "p") out.push(inline(el));
    });
    return out.join("\n\n");
  }

  /** resumo para o painel: marcos, curiosidades e números, na ordem do texto */
  function resumo(txt) {
    return String(txt || "").replace(/\r/g, "").split(/\n\s*\n/).map(function (b) { return b.trim(); }).map(function (b) {
      var l = b.split("\n")[0];
      if (/^#/.test(l)) { var p = dividir(l.replace(/^#\s?/, "")); return { tipo: "marco", texto: p[0] + " · " + p[1] }; }
      if (/^!/.test(l)) { var q = dividir(l.replace(/^!\s?/, "")); return { tipo: "curiosidade", texto: q[1] || q[0] }; }
      if (/^%/.test(l)) return { tipo: "destaque", texto: l.replace(/^%\s?/, "").replace("|", "→") };
      if (/^=/.test(l)) return { tipo: "numeros", texto: b.split("\n").filter(function (x) { return /^=/.test(x.trim()); }).map(function (x) { return dividir(x.trim().replace(/^=\s?/, ""))[0]; }).join(" · ") };
      if (/^>/.test(l)) return { tipo: "citacao", texto: l.replace(/^>\s?/, "").slice(0, 80) };
      if (/^\+/.test(l)) return { tipo: "obrigado", texto: "Agradecimento final" };
      return null;
    }).filter(Boolean);
  }

  raiz.SobreHistoria = { paraHTML: paraHTML, daPagina: daPagina, resumo: resumo };
  if (typeof module === "object" && module.exports) module.exports = raiz.SobreHistoria;
})(typeof window !== "undefined" ? window : globalThis);
