// Trocas de figurinhas repetidas: peças compartilhadas por trocas.html, perfil.html e album.html.
// Carregue depois de common.js e data.js (usa Api, COLLECTIONS, RARITIES, escapeHtml, fmt, toast, icon).
// O servidor decide tudo (regras, limites, reserva, moedas); aqui só se desenha e se explica o motivo de um bloqueio.
(function () {
  var esc = function (s) { return escapeHtml(String(s == null ? "" : s)); };
  var IDX = {};

  // ---- catálogo de cartas: id (igual ao servidor), nome, emoji, raridade e arte ----
  function indexar() {
    COLLECTIONS.forEach(function (c, ci) {
      c.cards.forEach(function (x, i) {
        var id = x.id || c.id + "-" + i;
        IDX[id] = { id: id, ci: ci, i: i, num: String(i + 1).padStart(3, "0"), name: x.name, e: x.e || "⭐", r: x.r, meme: x.meme, img: x.img };
      });
    });
  }
  indexar();
  // nome, emoji, raridade e imagem do banco (painel). Falhou: fica o data.js.
  function sincronizar() {
    return fetch("/api/cartas", { credentials: "same-origin" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d || !Array.isArray(d.itens)) return false;
      var noBanco = {}, veio = {};
      d.itens.forEach(function (s) {
        var ci = COLLECTIONS.findIndex(function (k) { return k.id === s.colecao_id; });
        if (ci < 0 || !s.numero) return;
        var c = IDX[s.id] || (IDX[s.id] = { id: s.id, ci: ci });
        noBanco[s.id] = veio[ci] = 1;
        c.i = s.numero - 1; c.num = String(s.numero).padStart(3, "0");
        c.name = s.nome; if (s.emoji) c.e = s.emoji; c.r = s.raridade;
        c.img = s.imagem || null; c.meme = s.meme_id || null;
      });
      // carta que saiu do álbum: some das listas (o histórico usa o nome que veio na troca)
      Object.keys(IDX).forEach(function (id) { if (veio[IDX[id].ci] && !noBanco[id]) delete IDX[id]; });
      return true;
    }).catch(function () { return false; });
  }
  var idDe = function (x) { return x && typeof x === "object" ? x.id : x; };
  function info(x) {
    var id = idDe(x), c = IDX[id];
    if (c) return c;
    var o = x && typeof x === "object" ? x : {};
    return { id: id, ci: Math.max(0, COLLECTIONS.findIndex(function (k) { return k.id === o.colecao_id; }), o.ci || 0), num: "???", name: o.nome || o.name || "Carta", e: o.emoji || o.e || "⭐", r: o.raridade || o.r || "Comum" };
  }
  function arte(c) {
    if (c.img) return "/" + String(c.img).replace(/^\/+/, "");
    var m = c.meme && typeof MEMES !== "undefined" && MEMES.find(function (x) { return x.id === c.meme; });
    return m && m.yt && /^[A-Za-z0-9_-]{11}$/.test(m.yt) ? "https://i.ytimg.com/vi/" + m.yt + "/mqdefault.jpg" : "";
  }
  // miniatura de figurinha (borda na cor da raridade). opt.qt: "×3", opt.tag: etiqueta embaixo
  function mini(x, opt) {
    opt = opt || {};
    var c = info(x), col = COLLECTIONS[c.ci] || COLLECTIONS[0], img = arte(c);
    return '<span class="tc ' + esc(c.r) + (opt.dim ? " dim" : "") + '" style="--rc:var(--' + esc(c.r) + ')">' +
      '<span class="tc-art" style="background:linear-gradient(150deg,' + esc(col.bg[0]) + ',' + esc(col.bg[1]) + ')">' +
      (img ? '<img src="' + esc(img) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="var e=this.nextElementSibling;if(e)e.hidden=false;this.remove()">' : "") +
      '<b' + (img ? " hidden" : "") + '>' + esc(c.e) + '</b></span>' +
      '<span class="tc-nm">' + esc(c.name) + '</span><span class="tc-r">' + esc(c.r) + '</span>' +
      (opt.qt ? '<span class="tc-qt">' + esc(opt.qt) + '</span>' : "") + '</span>';
  }

  // o lado "qualquer uma que eu não tenha" de uma oferta: um leque de cartas viradas com a cor da raridade
  function miniQualquer(r) {
    return '<span class="tc tc-q ' + esc(r) + '" style="--rc:var(--' + esc(r) + ')"><span class="tc-art"><i></i><i></i><b>?</b></span><span class="tc-nm">Qualquer uma</span><span class="tc-r">' + esc(r) + '</span></span>';
  }

  // ---- motivos de bloqueio: a API manda { erro, codigo }; a tela tem o texto (uma frase + o que fazer) ----
  var MOTIVOS = {
    carta_unica: "Carta única: ela fica no seu álbum. Só dá pra trocar cópia repetida.",
    sem_a_carta: "Você não tem essa carta.",
    carta_reservada: "Essa cópia já está numa oferta ou num bafo seu.",
    raridade_bloqueada: "Cartas Míticas não entram em troca por enquanto. Elas são as mais raras do álbum.",
    raridade_diferente: "A troca é sempre entre cartas da mesma raridade.",
    mesma_carta: "Escolha duas cartas diferentes.",
    ja_tem_a_carta: "Você já tem essa carta. A troca só vale quando você recebe carta nova.",
    destinatario_ja_tem: "Essa pessoa já tem a carta que você ofereceria. Troca só vale quando os dois recebem carta nova.",
    proponente_ja_tem: "Quem fez a oferta já tem a carta que receberia. A troca não vale mais.",
    destinatario_sem_a_carta: "Essa pessoa não tem a carta que você pediu.",
    destinatario_carta_unica: "Essa pessoa só tem uma dessa carta, e carta única não sai do álbum.",
    proponente_sem_repetida: "Quem fez a oferta não tem mais essa repetida para dar.",
    limite_diario: "Você já fez 3 trocas hoje. Volta amanhã à meia-noite (horário de Brasília).",
    limite_diario_outro: "A outra pessoa já fez as trocas de hoje. Tente amanhã.",
    limite_ofertas: "Você tem 5 ofertas abertas. Cancele uma ou espere alguém aceitar.",
    limite_par: "Vocês dois já atingiram o limite de trocas entre si (1 por dia, 3 por semana).",
    conta_inapta: "Sua conta ainda não pode trocar.",
    destinatario_inapto: "Essa pessoa ainda não pode trocar.",
    proponente_inapto: "Quem fez a oferta ainda não pode trocar.",
    destinatario_invalido: "Não encontrei essa pessoa. Confira o apelido.",
    oferta_inexistente: "Essa troca acabou de ser aceita, cancelada ou venceu.",
    oferta_expirada: "Essa troca acabou de ser aceita, cancelada ou venceu.",
    oferta_encerrada: "Essa troca acabou de ser aceita, cancelada ou venceu.",
    propria_oferta: "Você não pode aceitar a sua própria oferta.",
    troca_desativada: "As trocas estão desligadas no momento. Volte mais tarde.",
    carta_inexistente: "Essa carta não existe mais.",
    nenhuma_serve: "Suas repetidas dessa raridade a pessoa já tem. Quando sair outra no pacote, volte aqui.",
    destinatario_nada_serve: "Essa pessoa não tem repetida dessa raridade que falte no seu álbum.",
    escolha_a_carta: "Escolha qual repetida você entrega."
  };
  var OFERTA_SUMIU = { oferta_inexistente: 1, oferta_expirada: 1, oferta_encerrada: 1 };
  // texto para um erro da API ({status, erro, codigo}) ou para um código solto (bloqueio.codigo)
  function textoMotivo(e, codigo) {
    var m = codigo || (e && e.codigo);
    if (m === "conta_inapta" && e && e.erro) return e.erro.charAt(0).toUpperCase() + e.erro.slice(1) + ".";
    if (m && MOTIVOS[m]) return MOTIVOS[m];
    if (e && e.status === 0) return "Não consegui falar com o servidor. Nenhuma carta saiu do seu álbum.";
    if (e && e.status === 410) return "Essa função foi desligada. Agora as repetidas se trocam entre colecionadores.";
    if (e && e.erro) return e.erro.charAt(0).toUpperCase() + e.erro.slice(1) + (/[.!?]$/.test(e.erro) ? "" : ".");
    return "Não foi possível concluir a troca agora. Nenhuma carta saiu do seu álbum.";
  }

  // ---- limites do dia: achata o formato do servidor (GET /api/trocas/limites) no que as telas usam ----
  var num = function (v) { return typeof v === "number" && isFinite(v); };
  function normLimites(l) {
    if (!l) return null;
    var t = l.trocas || {}, o = l.ofertas_abertas || {}, m = l.moedas_hoje || {}, s = l.sequencia || {}, c = l.conta_apta || {}, b = s.proximo_bonus || {};
    return {
      trocas_hoje: t.feitas_hoje, trocas_max: t.max_por_dia, ofertas_abertas: o.usadas, ofertas_max: o.max,
      moedas_hoje: m.total, comentarios_restantes: m.comentario && m.comentario.restantes, votos_restantes: m.voto && m.voto.restantes,
      sequencia_dias: s.dias, proxima_meta: num(s.dias) && num(b.em_dias) ? s.dias + b.em_dias : null, proxima_recompensa: b.moedas,
      apta: c.apta !== false, motivos: c.motivos || [], dias_min: c.idade_minima_dias, ativa: l.ativa !== false,
      moedas_por_troca: l.moedas_por_troca || {}, reservadas: l.reservadas || {}
    };
  }
  function medidor(rot, v, max, cls) {
    var p = max > 0 ? Math.max(0, Math.min(100, Math.round(v / max * 100))) : 0;
    return '<div class="mt"><small>' + esc(rot) + '</small><b>' + fmt(v) + (max ? ' <span>de ' + fmt(max) + '</span>' : "") + '</b>' +
      (max ? '<div class="meter ' + (cls || "") + '" role="progressbar" aria-label="' + esc(rot) + '" aria-valuemin="0" aria-valuemax="' + max + '" aria-valuenow="' + v + '"><i style="width:' + p + '%"></i></div>' : "") + '</div>';
  }
  function limitesHTML(l) {
    if (!l) return "";
    var h = "";
    if (num(l.trocas_hoje) && num(l.trocas_max)) h += medidor("Trocas hoje", l.trocas_hoje, l.trocas_max);
    if (num(l.moedas_hoje)) h += medidor("Moedas hoje", l.moedas_hoje, l.moedas_max, "gd");
    if (num(l.ofertas_abertas) && num(l.ofertas_max)) h += medidor("Ofertas abertas", l.ofertas_abertas, l.ofertas_max);
    return h ? '<div class="hoje">' + h + '</div>' : "";
  }
  // quanto ainda dá para ganhar hoje com comentário e voto (o servidor manda o que resta)
  function restantesTexto(l) {
    if (!l) return "";
    var p = [];
    if (num(l.comentarios_restantes)) p.push("comentários que pagam: " + l.comentarios_restantes);
    if (num(l.votos_restantes)) p.push("votos que pagam: " + l.votos_restantes);
    return p.length ? "Ainda hoje: " + p.join(" · ") + "." : "";
  }
  // sequência de login: 7 casinhas; a folga (1 dia de tolerância) está explicada no texto
  function sequenciaHTML(l) {
    if (!l || !num(l.sequencia_dias)) return "";
    var d = l.sequencia_dias, cheias = d <= 0 ? 0 : ((d - 1) % 7) + 1, dias = ["1", "2", "3", "4", "5", "6", "7"];
    var casas = dias.map(function (n, i) { return '<i class="' + (i < cheias ? "f" : "") + '" aria-hidden="true">' + n + '</i>'; }).join("");
    var falta = num(l.proxima_meta) ? Math.max(0, l.proxima_meta - d) : null;
    var txt = d <= 0 ? "Entre amanhã de novo para começar uma sequência." :
      d + " dia" + (d > 1 ? "s" : "") + " seguido" + (d > 1 ? "s" : "") + "." +
      (falta ? " Mais " + falta + " para ganhar" + (num(l.proxima_recompensa) ? " +" + l.proxima_recompensa + " moedas" : " um bônus") + "." : "");
    var folga = " Se faltar um dia, a sequência espera: perder 1 dia não zera.";
    return '<div class="seq"><div class="seq-c" role="img" aria-label="Sequência de login: ' + d + ' dia' + (d === 1 ? "" : "s") + '">' + casas + '</div><p>' + esc(txt + folga) + '</p></div>';
  }
  // por que a conta ainda não troca (conta nova, sem gato, suspensa): o servidor manda as frases
  function inaptaTexto(l) {
    if (!l || l.apta !== false) return "";
    var m = (l.motivos || []).join("; ");
    return "Sua conta ainda não pode trocar" + (m ? ": " + m : "") + ".";
  }
  var SEM_GATO = /gato/i;
  var viraEm = function () { return "Os contadores do dia zeram à meia-noite (horário de Brasília)."; };

  // ---- textos de ajuda ----
  var AJUDA = [
    ["Como funciona a troca?", "Você oferece uma figurinha repetida e pede outra da mesma raridade que ainda não tem: pode ser uma específica ou “qualquer uma que eu não tenha”. Quando alguém aceita, as duas trocam de álbum na hora e cada um ganha moedas."],
    ["O que é “qualquer uma que eu não tenha”?", "Você aceita qualquer figurinha da mesma raridade que falte no seu álbum. O site confere sozinho e mostra para a outra pessoa quais repetidas dela servem e quais você já tem."],
    ["Quais cartas posso trocar?", "Só as cópias extras. A primeira cópia de cada carta nunca sai do seu álbum. Cartas Míticas ficam fora das trocas por enquanto."],
    ["Por que não posso pedir qualquer carta?", "A troca é 1 por 1, entre cartas da mesma raridade, e quem recebe precisa ainda não ter a carta. Assim os dois sempre ganham figurinha nova."],
    ["Quantas trocas posso fazer?", "3 trocas concluídas por dia (o dia vira à meia-noite de Brasília), até 5 ofertas abertas ao mesmo tempo e, com a mesma pessoa, 1 troca por dia e 3 por semana."],
    ["O que acontece com a carta que ofereci?", "Ela fica reservada até alguém aceitar, até você cancelar ou até a oferta vencer em 48 horas. Depois volta a ficar livre no seu álbum."],
    ["Quanto ganho com uma troca?", "Nas 3 primeiras trocas do dia, cada lado ganha moedas pela raridade: Comum 2, Relevante 3, Raro 5, Relíquia 8, Lendário 12."],
    ["De onde mais vêm as moedas?", "Login diário (5), sequência de 7 e 30 dias (+15 e +50), comentários (2, até 3 por dia), votos (1, até 5 por dia), meme aprovado (25), tweet aprovado (13), link antigo e coleção completa. O medidor “Moedas hoje” mostra quanto falta para o teto."],
    ["E se eu esquecer um dia de entrar?", "A sequência tem um dia de folga: perder um dia não zera. Perder dois seguidos recomeça a contagem, mas nada do que você já ganhou é tirado."],
    ["E o bafo?", "É o jogo do recreio, no álbum expandido. Você casa 1, 3 ou 5 repetidas, bate no monte e chama alguém (ou deixa a mesa aberta). Quem encarar casa as mesmas raridades e bate também. Quem fizer mais pontos leva as figurinhas do outro que virou. São até 3 por dia, só com repetidas, e as Míticas ficam de fora."],
    ["Quem pode trocar?", "Contas com 3 dias ou mais, com o gato criado e sem bloqueio."]
  ];
  function ajudaHTML(aberta) {
    return AJUDA.map(function (f, i) {
      return '<details' + (aberta && i === 0 ? " open" : "") + '><summary>' + esc(f[0]) + '</summary><p>' + esc(f[1]) + '</p></details>';
    }).join("");
  }

  // ---- diálogo (<dialog> nativo, foco preso e Esc fechando pelo navegador) ----
  var dlg = null;
  function dialogo(html, cls) {
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.className = "tr-dlg"; dlg.setAttribute("aria-modal", "true");
      dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
      document.body.appendChild(dlg);
    }
    dlg.className = "tr-dlg " + (cls || "");
    dlg.innerHTML = html;
    dlg.setAttribute("aria-labelledby", "trDlgT");
    if (!dlg.open) dlg.showModal();
    var f = dlg.querySelector("[autofocus]") || dlg.querySelector("button,input,select");
    if (f) f.focus();
    return dlg;
  }
  function fechar() { if (dlg && dlg.open) dlg.close(); }

  // ---- aceitar uma oferta (página de trocas e perfil) ----
  // o: oferta da API. opt: { quem, qtd: {id:n}, disp: {id:livres}, limites, depois(resposta), sumiu() }.
  // Na oferta "qualquer uma que eu não tenha" a pessoa escolhe aqui qual repetida entrega; o servidor já disse quais servem (o.servem).
  function aceitar(o, opt) {
    opt = opt || {};
    var qtd = opt.qtd || {}, L = opt.limites, rec = info(o.oferecida), nova = !(qtd[rec.id] > 0);
    var servem = o.qualquer ? (o.servem || []).map(info) : [], dou = o.qualquer ? (servem.length === 1 ? servem[0] : null) : info(o.pedida);
    var naoServem = o.qualquer && opt.disp ? Object.keys(opt.disp).filter(function (id) { return opt.disp[id] > 0 && (o.servem || []).indexOf(id) < 0; }).map(info).filter(function (c) { return c.r === rec.r && c.id !== rec.id; }) : [];
    function desenhar() {
      var n = dou ? qtd[dou.id] || 0 : 0;
      dialogo('<form method="dialog" class="tr-f"><h2 id="trDlgT">' + (o.qualquer && !dou ? "Qual você entrega?" : "Aceitar a troca?") + '</h2>' +
        '<div class="tr-conf"><div><span class="rot">Você dá</span>' + (dou ? mini(dou) : miniQualquer(rec.r)) + '</div><span class="seta" aria-hidden="true">⇄</span><div><span class="rot">Você recebe</span>' + mini(rec) + '</div></div>' +
        (o.qualquer ? '<fieldset class="tr-lado"><legend>Suas repetidas que servem</legend><div class="tr-grade" role="radiogroup" aria-label="Suas repetidas que servem">' + servem.map(function (c) {
          var on = dou && dou.id === c.id;
          return '<label class="tr-opt' + (on ? " on" : "") + '"><input type="radio" name="entrego" value="' + esc(c.id) + '"' + (on ? " checked" : "") + '>' + mini(c, qtd[c.id] ? { qt: "×" + qtd[c.id] } : {}) + '<small class="serve">✓ Serve</small></label>';
        }).join("") + naoServem.map(function (c) { return '<span class="tr-opt off">' + mini(c, { dim: true }) + '<small>✕ Já tem</small></span>'; }).join("") + '</div></fieldset>' : "") +
        (dou ? '<p class="tr-resumo">Você dá 1 <b>' + esc(dou.name) + '</b>' + (n > 1 ? " (fica com " + (n - 1) + ")" : "") + ' e ganha <b>' + esc(rec.name) + '</b>' + (opt.quem ? " de " + esc(opt.quem) : "") + (nova ? ", que é nova" : "") + '.' +
          (L && num(L.trocas_hoje) && L.trocas_hoje >= L.trocas_max ? " Você já fez as trocas do dia: ela vale a carta, mas não paga moedas." : "") + '</p>' : "") +
        '<p class="tr-erro" role="alert" id="trErro"></p><div class="tr-rod"><button type="button" class="tr-bt" id="trVolta">Voltar</button><button type="submit" class="tr-bt pri" id="trOk"' + (dou ? " autofocus" : " disabled") + '>Confirmar troca</button></div></form>');
      dlg.querySelectorAll("input[name=entrego]").forEach(function (r) { r.onchange = function () { dou = info(r.value); desenhar(); var m = dlg.querySelector("input[name=entrego]:checked"); if (m) m.focus(); }; });
      dlg.querySelector("#trVolta").onclick = fechar;
      dlg.querySelector("form").onsubmit = function (ev) {
        ev.preventDefault(); if (!dou) return;
        var bt = dlg.querySelector("#trOk"); bt.disabled = true;
        Api.trocaAceitar(o.id, { silencioso: true }, o.qualquer ? dou.id : null).then(function (r) { if (opt.depois) opt.depois(r, rec, nova); else fechar(); }, function (e) {
          if (e && e.status === 401) return;
          if (e && OFERTA_SUMIU[e.codigo]) { fechar(); toast(textoMotivo(e), 3600); if (opt.sumiu) opt.sumiu(); return; }
          bt.disabled = false; dlg.querySelector("#trErro").textContent = textoMotivo(e);
        });
      };
    }
    desenhar();
  }

  // ---- proposta direta a partir do perfil: o que ela tem e falta pra você / o que você tem e falta pra ela ----
  // match: { ela_tem: [carta], voce_tem: [carta] } (calculado pelo perfil com o álbum de quem visita; o servidor confere de novo). Escolher um de cada lado (mesma raridade) monta a proposta.
  // opt.pedir: id da figurinha dela já escolhida (veio da vitrine de trocas do perfil)
  function propor(apelido, match, depois, opt) {
    var A = ((match && match.ela_tem) || []).map(info), B = ((match && match.voce_tem) || []).map(info);
    var pedir = (opt && opt.pedir && A.filter(function (c) { return c.id === opt.pedir; })[0]) || null, dar = null;
    function lado(lista, nome, sel, outro, titulo, vazio) {
      var ok = function (c) { return !outro || outro.r === c.r; };
      return '<fieldset class="tr-lado"><legend>' + esc(titulo) + '</legend>' + (lista.length ?
        '<div class="tr-grade" role="radiogroup" aria-label="' + esc(titulo) + '">' + lista.map(function (c) {
          var on = sel && sel.id === c.id, dis = !ok(c);
          return '<label class="tr-opt' + (on ? " on" : "") + (dis ? " off" : "") + '"><input type="radio" name="' + nome + '" value="' + esc(c.id) + '"' + (on ? " checked" : "") + (dis ? " disabled" : "") + '>' +
            mini(c, { dim: dis }) + (dis ? '<small>Outra raridade</small>' : "") + '</label>';
        }).join("") + '</div>' : '<p class="tr-vazio-i">' + esc(vazio) + '</p>') + '</fieldset>';
    }
    function desenhar(erro) {
      var pronto = pedir && dar;
      dialogo('<form method="dialog" class="tr-f" id="trF"><h2 id="trDlgT">Propor troca para ' + esc(apelido) + '</h2>' +
        '<p class="tr-sub">Escolha uma carta de cada lado. A troca é 1 por 1, da mesma raridade' + (pedir || dar ? ": <b>" + esc((pedir || dar).r) + "</b>" : "") + '.</p>' +
        lado(A, "pedir", pedir, dar, "Ela tem e falta pra você", "Ela não tem repetida que falte pra você agora.") +
        lado(B, "dar", dar, pedir, "Você tem e falta pra ela", "Você não tem repetida que falte pra ela agora.") +
        (pronto ? '<p class="tr-resumo">Você dá <b>' + esc(dar.name) + '</b> e recebe <b>' + esc(pedir.name) + '</b>. A sua carta fica reservada por 48 h; se ela não aceitar, volta sozinha.</p>' : "") +
        '<p class="tr-erro" role="alert">' + esc(erro || "") + '</p>' +
        '<div class="tr-rod"><button type="button" class="tr-bt" id="trCancela">Cancelar</button><button type="submit" class="tr-bt pri" id="trEnvia"' + (pronto ? "" : " disabled") + '>Enviar proposta</button></div></form>');
      dlg.querySelectorAll("input[type=radio]").forEach(function (r) {
        r.onchange = function () { var c = IDX[r.value] || info(r.value); if (r.name === "pedir") pedir = c; else dar = c; desenhar(); };
      });
      dlg.querySelector("#trCancela").onclick = fechar;
      dlg.querySelector("#trF").onsubmit = function (ev) {
        ev.preventDefault(); if (!pedir || !dar) return;
        var bt = dlg.querySelector("#trEnvia"); bt.disabled = true;
        Api.trocaCriar({ carta_oferecida: dar.id, carta_pedida: pedir.id, destinatario: apelido }, { silencioso: true }).then(function () {
          fechar(); toast("Proposta enviada para " + apelido + ". Ela vale por 48 h.", 3600); if (depois) depois();
        }, function (e) { desenhar(textoMotivo(e)); });
      };
    }
    desenhar();
  }

  window.Trocas = {
    MOTIVOS: MOTIVOS, OFERTA_SUMIU: OFERTA_SUMIU, normLimites: normLimites, restantesTexto: restantesTexto, SEM_GATO: SEM_GATO, info: info, idDe: idDe, mini: mini, sincronizar: sincronizar,
    textoMotivo: textoMotivo, limitesHTML: limitesHTML, sequenciaHTML: sequenciaHTML, inaptaTexto: inaptaTexto, viraEm: viraEm,
    ajudaHTML: ajudaHTML, dialogo: dialogo, fechar: fechar, propor: propor, aceitar: aceitar, miniQualquer: miniQualquer, IDX: IDX
  };
})();
