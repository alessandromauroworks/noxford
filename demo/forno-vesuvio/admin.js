/* Forno Vesuvio - pannello ordini del titolare (demo, dati solo nel browser). */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function avvisa(t, tipo) { NX.toast(t, tipo); }
  /* conferma in un foglio dal basso, al posto della finestra del browser */
  function chiedi(tit, testo, etichetta, fatto) {
    var f = NX.foglio.apri({ titolo: tit, html: '<p class="p-nota p-conf">' + esc(testo) + "</p>", piede: '<button class="nx-btn" type="button" data-no>Lascia stare</button><button class="nx-btn p p-rosso" type="button" data-si>' + esc(etichetta) + "</button>" });
    f.querySelector("[data-no]").addEventListener("click", function () { NX.foglio.chiudi(f); });
    f.querySelector("[data-si]").addEventListener("click", function () { NX.foglio.chiudi(f); fatto(); });
  }
  NX.pref.init();
  var qp = new URLSearchParams(location.search);
  if (qp.get("tema")) NX.pref.tema(qp.get("tema"), { salva: false });
  NX.pref.collega($("#tg-tema"), "tema");

  var filtro = "arrivo", visti = null, ultimaFirma = "";
  var GRUPPI = { arrivo: ["ricevuto"], lavoro: ["preparazione", "forno"], uscita: ["uscita"], chiusi: ["chiuso", "annullato"] };
  var AZIONE = {
    ricevuto: "Inizia a preparare", preparazione: "Metti in forno",
    forno: function (o) { return o.modo === "consegna" ? "Affida al fattorino" : "Pronta: chiama il cliente"; },
    uscita: function (o) { return o.modo === "consegna" ? "Segna come consegnato" : "Segna come ritirato"; }
  };

  function diOggi(o) { return FV.oggiChiave(new Date(o.creato)) === FV.oggiChiave(); }
  function ordiniOggi() { return FV.avanzaAuto().filter(diOggi); }

  function disegna() {
    var tutti = ordiniOggi(), validi = tutti.filter(function (o) { return o.stato !== "annullato"; });
    $("#nOrdini").textContent = validi.length;
    $("#nIncasso").textContent = FV.euro(validi.reduce(function (a, o) { return a + o.totale; }, 0));
    $("#nAttesa").textContent = tutti.filter(function (o) { return o.stato === "ricevuto" || o.stato === "preparazione"; }).length;
    $("#nPizze").textContent = validi.reduce(function (a, o) { return a + o.righe.filter(function (r) { return r.pizza; }).reduce(function (b, r) { return b + r.q; }, 0); }, 0);
    Object.keys(GRUPPI).forEach(function (g) { $('[data-n="' + g + '"]').textContent = tutti.filter(function (o) { return GRUPPI[g].indexOf(o.stato) >= 0; }).length; });

    var lista = tutti.filter(function (o) { return filtro === "tutti" || GRUPPI[filtro].indexOf(o.stato) >= 0; });
    // prima chi va servito prima
    lista.sort(function (a, b) { var x = a.perValore || "", y = b.perValore || ""; return x > y ? 1 : x < y ? -1 : a.creato - b.creato; });
    var firma = filtro + JSON.stringify(tutti.map(function (o) { return o.numero + o.stato + o.auto; })) + Math.floor(Date.now() / 60000);
    if (firma === ultimaFirma) return;
    ultimaFirma = firma;
    var nuovi = visti ? tutti.filter(function (o) { return visti.indexOf(o.numero) < 0; }).map(function (o) { return o.numero; }) : [];
    if (nuovi.length && visti) avvisa(nuovi.length === 1 ? "Nuovo ordine " + nuovi[0] : nuovi.length + " ordini nuovi");
    visti = tutti.map(function (o) { return o.numero; });
    var inArrivo = tutti.filter(function (o) { return o.stato === "ricevuto"; }).length;
    document.title = (inArrivo ? "(" + inArrivo + ") " : "") + "Pannello ordini · Forno Vesuvio (demo)";

    $("#ordini").innerHTML = lista.length ? lista.map(function (o) { return scheda(o, nuovi.indexOf(o.numero) >= 0); }).join("") :
      '<div class="p-vuoto">' + NX.stato.vuoto("Niente qui", tutti.length ? "Nessun ordine in questo stato." : "Ancora nessun ordine oggi. Fanne uno dall'app oppure usa Aggiungi 3 ordini di prova.") + "</div>";
  }

  function scheda(o, nuovo) {
    var az = AZIONE[o.stato], testoAz = typeof az === "function" ? az(o) : az;
    var i = FV.STATI.indexOf(o.stato), minuti = Math.round((Date.now() - o.creato) / 60000);
    var tono = { ricevuto: "info", preparazione: "wait", forno: "wait", uscita: "acc", chiuso: "ok", annullato: "no" }[o.stato];
    return '<article class="ord stato-' + o.stato + (nuovo ? " nuovo" : "") + '" data-n="' + o.numero + '">' +
      '<header><b class="ord-num nx-num">' + o.numero + '</b><span class="nx-pill ' + tono + '">' + FV.nomeStato(o.stato, o.modo) + '</span>' + (o.auto && o.stato !== "chiuso" && o.stato !== "annullato" ? '<span class="ord-auto" title="Avanza da solo per la demo">automatico</span>' : "") + '</header>' +
      '<p class="ord-quando"><span class="ord-modo ' + o.modo + '">' + (o.modo === "consegna" ? "Consegna" : "Ritiro") + '</span> ' + esc(o.per) + ' <small>· arrivato ' + (minuti < 1 ? "ora" : minuti + " min fa") + '</small></p>' +
      '<p class="ord-chi"><b>' + esc(o.nome) + '</b> · <a href="tel:' + esc(o.telefono.replace(/[^\d+]/g, "")) + '">' + esc(o.telefono) + '</a>' + (o.indirizzo ? '<br>' + esc(o.indirizzo) + ' <small>(' + esc(o.zona) + ')</small>' : "") + '</p>' +
      '<ul class="ord-righe">' + o.righe.map(function (r) {
        return '<li>' + (r.tipo === "composta" ? '<span class="ord-mini">' + FVPizza.statica(r.composta, "Pizza composta dal cliente") + '</span>' : "") + '<span><b>' + r.q + ' × ' + esc(r.nome) + '</b>' + (FV.descriviRiga(r) ? '<small>' + esc(FV.descriviRiga(r)) + '</small>' : "") + '</span></li>';
      }).join("") + '</ul>' +
      (o.note ? '<p class="ord-note"><b>Note:</b> ' + esc(o.note) + '</p>' : "") +
      (o.sconto ? '<p class="ord-note"><b>Sconto:</b> ' + FV.euro(o.sconto) + (o.codice ? " con il codice " + esc(o.codice) : "") + (o.premio ? " · pizza in regalo dalla tessera" : "") + '</p>' : "") +
      (o.lingua === "en" ? '<p class="ord-note"><b>Cliente straniero:</b> ha ordinato dall\'app in inglese.</p>' : "") +
      '<p class="ord-tot"><span>Da incassare' + (o.consegna ? " (consegna inclusa)" : "") + '</span><b class="nx-num">' + FV.euro(o.totale) + '</b></p>' +
      '<div class="ord-azioni">' +
      (testoAz ? '<button type="button" class="nx-btn p" data-az="avanti">' + testoAz + '</button>' : "") +
      (i > 0 && o.stato !== "annullato" ? '<button type="button" class="nx-btn" data-az="indietro">Indietro</button>' : "") +
      (o.stato !== "chiuso" && o.stato !== "annullato" ? '<button type="button" class="nx-btn r" data-az="annulla">Annulla</button>' : "") +
      (o.stato === "annullato" ? '<button type="button" class="nx-btn" data-az="ripristina">Ripristina</button>' : "") +
      '</div></article>';
  }

  $("#ordini").addEventListener("click", function (e) {
    var b = e.target.closest("[data-az]"); if (!b) return;
    var num = b.closest(".ord").getAttribute("data-n"), az = b.getAttribute("data-az");
    if (az === "annulla") { chiedi("Annullare l'ordine " + num + "?", "Nella realtà chiameresti il cliente per avvisarlo.", "Annulla l'ordine", function () { cambia(num, az); }); return; }
    cambia(num, az);
  });
  function cambia(num, az) {
    var ordini = FV.leggi("ordini", []);
    var o = ordini.filter(function (x) { return x.numero === num; })[0]; if (!o) return;
    var i = FV.STATI.indexOf(o.stato);
    if (az === "avanti") o.stato = FV.STATI[Math.min(i + 1, FV.STATI.length - 1)];
    if (az === "indietro") o.stato = FV.STATI[Math.max(i - 1, 0)];
    if (az === "annulla") o.stato = "annullato";
    if (az === "ripristina") o.stato = "ricevuto";
    o.auto = false; o.storia.push({ stato: o.stato, t: Date.now() });
    FV.scrivi("ordini", ordini);
    avvisa(num + ": " + FV.nomeStato(o.stato, o.modo).toLowerCase(), o.stato === "annullato" ? "no" : "");
    disegna();
  }

  $("#filtri").addEventListener("click", function (e) {
    var b = e.target.closest("[data-f]"); if (!b) return;
    filtro = b.getAttribute("data-f");
    $$("#filtri [data-f]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    disegna();
  });

  // ingredienti finiti, divisi per gruppo
  function disegnaFiniti() {
    var fin = FV.leggi("finiti", []);
    $("#finiti").innerHTML = FV.COMPONI.gruppi.map(function (g) {
      return '<li class="p-fin-g">' + g.nome + "</li>" + FV.COMPONI.ingredienti.filter(function (x) { return x.g === g.id; }).map(function (x) {
        return '<li><label class="nx-cella nx-toggle p-riga-tg"><span class="nx-c-tx"><b>' + x.nome + '</b></span><input type="checkbox" value="' + x.id + '"' + (fin.indexOf(x.id) < 0 ? " checked" : "") + '><i></i></label></li>';
      }).join("");
    }).join("");
  }

  // cosa offre il locale: senza glutine, senza lattosio, vegano, impasti e misure (data.js, blocco OFFERTA)
  var VOCI_OFFERTA = [["senzaGlutine", "Impasto senza glutine", "Preparato a parte"], ["senzaLattosio", "Mozzarella senza lattosio", ""], ["vegana", "Pizze vegane", "Proposte senza prodotti animali"],
    ["imp:integrale", "Impasto integrale", ""], ["imp:multicereali", "Impasto multicereali", ""], ["imp:canapa", "Impasto alla canapa", ""], ["mis:baby", "Misura baby (26 cm)", ""], ["mis:maxi", "Misura maxi (40 cm)", ""]];
  function disegnaOfferta() {
    var o = FV.offerta();
    $("#offerta").innerHTML = VOCI_OFFERTA.map(function (v) {
      var k = v[0], on = k.indexOf("imp:") === 0 ? o.impasti.indexOf(k.slice(4)) >= 0 : k.indexOf("mis:") === 0 ? o.misure.indexOf(k.slice(4)) >= 0 : !!o[k];
      return '<li><label class="nx-cella nx-toggle p-riga-tg"><span class="nx-c-tx"><b>' + v[1] + "</b>" + (v[2] ? "<small>" + v[2] + "</small>" : "") + '</span><input type="checkbox" data-of="' + k + '"' + (on ? " checked" : "") + "><i></i></label></li>";
    }).join("");
  }
  $("#offerta").addEventListener("change", function (e) {
    var k = e.target.getAttribute("data-of"); if (!k) return;
    var o = FV.offerta(), cur = { senzaGlutine: o.senzaGlutine, senzaLattosio: o.senzaLattosio, vegana: o.vegana, impasti: o.impasti.slice(), misure: o.misure.slice() };
    if (k.indexOf("imp:") === 0 || k.indexOf("mis:") === 0) {
      var l = k.indexOf("imp:") === 0 ? cur.impasti : cur.misure, id = k.slice(4), i = l.indexOf(id);
      if (e.target.checked && i < 0) l.push(id); if (!e.target.checked && i >= 0) l.splice(i, 1);
    } else cur[k] = e.target.checked;
    FV.scrivi("offerta", cur); disegnaOfferta();
    avvisa(e.target.closest("label").querySelector("b").textContent + (e.target.checked ? ": la offriamo" : ": non la offriamo più"));
  });

  // forno pieno: allunga l'attesa mostrata nell'app
  function disegnaForno() {
    var imp = FV.leggi("impostazioni", { auto: true }), a = FV.attesa();
    $("#pieno").checked = imp.fornoPieno === true;
    $("#attesaTesto").textContent = "Ai clienti ora: ritiro " + a.minuti + " min, consegna " + FV.attesa("consegna").minuti + " min (" + a.coda + " in coda)";
  }
  $("#pieno").addEventListener("change", function (e) {
    var imp = FV.leggi("impostazioni", { auto: true }); imp.fornoPieno = e.target.checked; FV.scrivi("impostazioni", imp);
    disegnaForno(); avvisa(e.target.checked ? "Forno pieno: i clienti vedono 20 minuti in più" : "Attesa normale");
  });

  // prenotazioni dei tavoli
  function disegnaPrenotazioni() {
    var oggi = FV.giorniTavolo(1)[0] ? FV.giorniTavolo(1)[0].iso : "", l = FV.leggi("prenotazioni", []).filter(function (p) { return p.giorno >= oggi || !oggi; });
    l.sort(function (a, b) { return (a.giorno + a.ora) > (b.giorno + b.ora) ? 1 : -1; });
    var coperti = l.filter(function (p) { return p.stato !== "annullata"; }).reduce(function (a, p) { return a + p.persone; }, 0);
    $("#prenotazioni").innerHTML = l.length ? '<p class="p-nota">' + l.filter(function (p) { return p.stato !== "annullata"; }).length + " prenotazioni · " + coperti + " coperti</p>" + '<ul class="nx-lista p-pren">' + l.map(function (p) {
      var g = new Date(p.giorno + "T12:00:00").toLocaleDateString("it-IT", { weekday: "short", day: "numeric", month: "short" });
      return '<li class="' + (p.stato === "annullata" ? "annullata" : "") + '"><div class="nx-cella"><span class="nx-c-tx"><b>' + esc(g) + " · " + p.ora + " · " + p.persone + (p.persone === 1 ? " persona" : " persone") + "</b><small>" + esc(p.nome) + ' · <a href="tel:' + esc(p.telefono.replace(/[^\d+]/g, "")) + '">' + esc(p.telefono) + "</a>" + (p.lingua === "en" ? " · parla inglese" : "") + "</small>" +
        (p.extra && p.extra.length || p.nota ? '<small class="p-pren-n">' + esc((p.extra || []).concat(p.nota ? [p.nota] : []).join(" · ")) + "</small>" : "") + "</span>" +
        (p.stato === "annullata" ? '<span class="nx-pill no">Annullata</span>' : '<button type="button" class="nx-btn t" data-pann="' + p.id + '">Annulla</button>') + "</div></li>";
    }).join("") + "</ul>" : '<p class="p-nota">Nessuna prenotazione. Prova "Prenota un tavolo" nell\'app.</p>';
  }
  $("#prenotazioni").addEventListener("click", function (e) {
    var b = e.target.closest("[data-pann]"); if (!b) return;
    var id = b.getAttribute("data-pann");
    chiedi("Annullare il tavolo?", "Nella realtà chiameresti il cliente per avvisarlo.", "Annulla il tavolo", function () {
      var l = FV.leggi("prenotazioni", []); l.forEach(function (p) { if (p.id === id) p.stato = "annullata"; }); FV.scrivi("prenotazioni", l); disegnaPrenotazioni(); avvisa("Tavolo annullato", "no");
    });
  });
  $("#finiti").addEventListener("change", function () {
    var fin = $$("#finiti input").filter(function (i) { return !i.checked; }).map(function (i) { return i.value; });
    FV.scrivi("finiti", fin);
    avvisa(fin.length ? fin.length + (fin.length === 1 ? " ingrediente segnato come finito" : " ingredienti segnati come finiti") : "Tutti gli ingredienti disponibili");
  });

  // impostazioni della demo
  var imp = FV.leggi("impostazioni", { auto: true });
  $("#auto").checked = imp.auto !== false;
  $("#auto").addEventListener("change", function (e) { var i = FV.leggi("impostazioni", { auto: true }); i.auto = e.target.checked; FV.scrivi("impostazioni", i); });

  $("#prova").addEventListener("click", function () {
    var ordini = FV.leggi("ordini", []), ora = Date.now();
    var esempi = [
      { modo: "ritiro", nome: "Cliente di prova A", righe: [{ tipo: "menu", id: "margherita", nome: "Margherita", prezzo: 6, q: 2, extra: [], pizza: true }, { tipo: "menu", id: "frittatina", nome: "Frittatina di pasta", prezzo: 3, q: 2, extra: [], pizza: false }] },
      { modo: "consegna", nome: "Cliente di prova B", zona: "Vomero e Arenella", indirizzo: "Via di prova 1 · interno 3", righe: [{ tipo: "composta", nome: "La tua pizza", q: 1, pizza: true, composta: { impasto: "integrale", misura: "maxi", salsa: "rossa", formaggio: "bufala", top: ["salame", "funghi", "olive", "basilico"], cottura: "bencotta" } }, { tipo: "menu", id: "birra", nome: "Birra chiara artigianale 33 cl", prezzo: 4.5, q: 2, extra: [], pizza: false }] },
      { modo: "ritiro", nome: "Cliente di prova C", righe: [{ tipo: "menu", id: "diavola", nome: "Diavola", prezzo: 7.5, q: 1, extra: ["Ben cotta"], pizza: true }] }
    ];
    esempi.forEach(function (e, k) {
      e.righe.forEach(function (r) { if (r.tipo === "composta") r.prezzo = FV.prezzoPizza(r.composta); });
      var f = FV.fasce(e.modo)[k * 2] || { etichetta: "Oggi", ora: "" };
      var sub = e.righe.reduce(function (a, r) { return a + r.prezzo * r.q; }, 0), c = e.modo === "consegna" ? 3 : 0;
      ordini.push({ numero: FV.nuovoNumero(), creato: ora + k, modo: e.modo, per: f.etichetta, perOra: f.ora, perValore: f.valore || "", nome: e.nome, telefono: "000 000 0000", note: k === 1 ? "Esempio di nota: citofono a destra" : "", zona: e.zona || "", indirizzo: e.indirizzo || "", righe: e.righe, consegna: c, totale: sub + c, stato: "ricevuto", auto: false, storia: [{ stato: "ricevuto", t: ora }], prova: true });
    });
    FV.scrivi("ordini", ordini); filtro = "arrivo";
    $$("#filtri [data-f]").forEach(function (x) { x.setAttribute("aria-pressed", String(x.getAttribute("data-f") === "arrivo")); });
    disegna();
  });
  $("#svuota").addEventListener("click", function () {
    chiedi("Cancellare gli ordini della demo?", "Togliamo tutti gli ordini salvati in questo browser. Non si può annullare.", "Cancella", function () {
      FV.scrivi("ordini", []); FV.scrivi("ultimo", null); visti = []; ultimaFirma = ""; disegna(); avvisa("Ordini della demo cancellati");
    });
  });

  function orologio() { $("#orologio").textContent = new Date().toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" }) + " · " + new Date().toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" }); }
  window.addEventListener("storage", function (e) { if (e.key === "fv_ordini") { disegna(); disegnaForno(); } if (e.key === "fv_finiti") disegnaFiniti(); if (e.key === "fv_prenotazioni") disegnaPrenotazioni(); if (e.key === "fv_impostazioni") disegnaForno(); if (e.key === "fv_offerta") disegnaOfferta(); });
  orologio(); setInterval(orologio, 20000);
  disegnaFiniti(); disegnaOfferta(); disegnaForno(); disegnaPrenotazioni(); disegna(); setInterval(function () { disegna(); disegnaForno(); }, 4000);
})();
