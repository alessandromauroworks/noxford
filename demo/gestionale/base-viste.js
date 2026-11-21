/* Base comune del motore gestionali Noxford · viste e funzioni comuni (v4, 18/11/2026).
   CRM completo (scheda con storico, prossime azioni, documenti), Agenda giorno/settimana, Bilancio e storico del mese
   (PDF vero con pdf.js, CSV), Documenti, Registro delle modifiche, ricerca globale, notifiche, tasti rapidi tema/vetro,
   connessione debole (bozze), importazione CSV con controllo dei doppioni.
   I dati stanno in base-dati.js (G). Ogni testo dell'utente passa da NX.esc prima di finire in HTML. */
(function () {
  "use strict";
  var d = document, G = window.G, esc = NX.esc, U = G.u;
  G.R = G.R || {};
  var X = null; /* contesto dato da app.js */
  var GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
  var IC = {
    campana: '<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15z"/><path d="M10 20.5a2.2 2.2 0 004 0"/>',
    luna: '<path d="M19.5 14.5A8 8 0 019.5 4.5a8 8 0 1010 10z"/>',
    sole: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    vetro: '<rect x="3.5" y="5" width="17" height="14" rx="4"/><path d="M7 9.5c1.5-1.6 3.5-2 5-1.6"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    piu: '<path d="M12 5v14M5 12h14"/>',
    sx: '<path d="M15 5l-7 7 7 7"/>',
    dx: '<path d="M9 5l7 7-7 7"/>',
    file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
    giu: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
    su: '<path d="M12 16V5M7 9.5l5-5 5 5M5 20h14"/>',
    cestino: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
    chiamata: '<path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 006 6l1.5-2 4 1.5v3a2 2 0 01-2 2A16 16 0 014.5 5.5a2 2 0 012-2z"/>',
    messaggio: '<path d="M4 5h16v11H9l-5 4z"/>',
    appuntamento: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    nota: '<path d="M5 4h14v16H5z"/><path d="M8.5 9h7M8.5 13h7M8.5 17h4"/>',
    lente: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L20 20"/>',
    matita: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>',
    ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>'
  };
  function ic(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (IC[k] || "") + "</svg>"; }
  G.icona = ic;
  function $(id) { return d.getElementById(id); }
  function oggiS() { return G.oggiS(); }
  function fData(s, anno) { if (!s) return "—"; var x = U.dd(s); return x.getDate() + " " + G.MESI[x.getMonth()] + (anno || x.getFullYear() !== X.oggi.getFullYear() ? " " + x.getFullYear() : ""); }
  function fOra(s) { return s && s.length > 10 ? s.slice(11, 16) : ""; }
  function fDataOra(s) { return fData(s) + (fOra(s) ? ", " + fOra(s) : ""); }
  function quando(s) { return s ? NX.quando(U.dd(s), X.oggi) : "mai"; }
  function giornoLungo(s) { var x = U.dd(s); return GIORNI[x.getDay()] + " " + x.getDate() + " " + G.MESIL[x.getMonth()]; }
  function maiusc(s) { return String(s).replace(/^./, function (c) { return c.toUpperCase(); }); }
  function iniz(n) { return String(n || "?").split(/\s+/).filter(Boolean).slice(0, 2).map(function (p) { return p[0]; }).join("").toUpperCase(); }
  function tono(f) { var cr = X.n.crm, i = cr.fasi.indexOf(f), t = cr.toni || ["info", "acc", "ok", "wait", ""]; return i < 0 ? "" : t[i % t.length] || ""; }
  function pillFase(f) { return '<span class="nx-pill ' + esc(tono(f)) + '">' + esc(f) + "</span>"; }
  function campi() { return (X.n.crm && X.n.crm.campi) || []; }
  function sing() { return (X.n.crm && X.n.crm.sing) || "cliente"; }
  function plur() { return (X.n.crm && X.n.crm.plur) || "clienti"; }
  /* suggerimento della ricerca globale: campo "cerca" della nicchia, se manca lo costruisce dal CRM */
  G.testoCerca = function (n) { n = n || X.n; return n.cerca || ("Cerca " + ((n.crm && n.crm.plur) || "clienti") + " e documenti"); };
  function prova() { return '<p class="g-prova">' + ic("nota") + "<span><b>È una prova.</b> Quello che scrivi resta solo su questo dispositivo: non inserire dati veri.</span></p>"; }
  var TIPI = { chiamata: "Chiamata", messaggio: "Messaggio", appuntamento: "Appuntamento", nota: "Nota" };
  var RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, RE_TEL = /^[+\d][\d\s./()-]{5,19}$/;

  /* ---------- connessione debole ---------- */
  G.rete = { online: function () { return navigator.onLine !== false; } };
  function avvisoRete() {
    var b = $("g-rete"), off = !G.rete.online();
    if (b) b.hidden = !off;
    d.documentElement.classList.toggle("g-offline", off);
  }
  window.addEventListener("offline", function () { avvisoRete(); NX.toast("Sei senza rete. Quello che scrivi resta salvato come bozza su questo dispositivo.", "no"); });
  window.addEventListener("online", function () {
    avvisoRete();
    var S = G.stato(), n = S && S.coda || 0;
    if (S && n) { S.coda = 0; G.log("Salvate " + n + (n === 1 ? " modifica fatta" : " modifiche fatte") + " senza rete", "Sistema", ""); G.salva(); }
    NX.toast(n ? "Connessione tornata: " + n + (n === 1 ? " modifica salvata." : " modifiche salvate.") : "Connessione tornata.");
  });

  /* ---------- moduli: bozza automatica, controllo dei campi ---------- */
  function legaBozza(f, nome, dopoRiempi) {
    var corpo = f.querySelector(".nx-foglio-corpo");
    function valori() { var v = {}; corpo.querySelectorAll("[data-b]").forEach(function (el) { v[el.getAttribute("data-b")] = el.value; }); return v; }
    var bz = G.bozza.leggi(nome);
    if (bz && bz.v && Object.keys(bz.v).some(function (k) { return bz.v[k]; })) {
      corpo.querySelectorAll("[data-b]").forEach(function (el) { var k = el.getAttribute("data-b"); if (bz.v[k] != null) el.value = bz.v[k]; });
      var n = NX.el('<div class="g-bozza-n" role="status">' + ic("nota") + "<span>Bozza ripristinata, scritta " + esc(fDataOra(bz.d)) + '.</span><button type="button" class="nx-btn t g-mini g-bz-via">Scarta</button></div>');
      corpo.insertBefore(n, corpo.firstChild);
      n.querySelector(".g-bz-via").addEventListener("click", function () { G.bozza.togli(nome); n.remove(); NX.toast("Bozza scartata. Chiudi e riapri per ripartire da zero."); });
      if (dopoRiempi) dopoRiempi(bz.v);
    }
    var t = null;
    function salva() { clearTimeout(t); t = setTimeout(function () { G.bozza.scrivi(nome, valori()); }, 250); }
    corpo.addEventListener("input", salva); corpo.addEventListener("change", salva);
    return { via: function () { clearTimeout(t); G.bozza.togli(nome); }, adesso: function () { G.bozza.scrivi(nome, valori()); } };
  }
  function errore(el, msg) {
    if (!el) { NX.toast(msg, "no"); return false; }
    el.setAttribute("aria-invalid", "true");
    var c = el.closest(".nx-campo") || el.parentNode, e = c.querySelector(".g-err");
    if (!e) { e = d.createElement("small"); e.className = "g-err"; c.appendChild(e); }
    e.textContent = msg;
    try { el.focus(); } catch (x) {}
    NX.toast(msg, "no");
    return false;
  }
  function pulisciErrori(f) { f.querySelectorAll("[aria-invalid]").forEach(function (x) { x.removeAttribute("aria-invalid"); }); f.querySelectorAll(".g-err").forEach(function (x) { x.remove(); }); }
  /* foglio con un modulo: opz {titolo, html, etichetta, bozza, salva(f) -> true per chiudere, elimina(f), dopo(f)} */
  function modulo(opz) {
    var f = NX.foglio.apri({
      titolo: opz.titolo, html: prova() + opz.html,
      piede: (opz.elimina ? '<button type="button" class="nx-btn r g-f-del">' + esc(opz.eliminaTesto || "Elimina") + "</button>" : "") + '<button type="button" class="nx-btn p g-f-salva">' + esc(opz.etichetta || "Salva") + "</button>"
    });
    f.classList.add("g-modulo");
    if (opz.dopo) opz.dopo(f);
    var bz = opz.bozza ? legaBozza(f, opz.bozza, opz.riempi ? function (v) { opz.riempi(f, v); } : null) : null;
    f.querySelector(".g-f-salva").addEventListener("click", function () {
      pulisciErrori(f);
      if (opz.salva(f) === true) { if (bz) bz.via(); NX.foglio.chiudi(f); }
    });
    var del = f.querySelector(".g-f-del");
    if (del) del.addEventListener("click", function () {
      if (!del.getAttribute("data-conf")) { del.setAttribute("data-conf", "1"); del.textContent = "Tocca ancora per eliminare"; return; }
      if (bz) bz.via(); NX.foglio.chiudi(f); opz.elimina(f);
    });
    f.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.matches("input:not([type=file])")) { e.preventDefault(); f.querySelector(".g-f-salva").click(); } });
    return f;
  }
  function campo(l, html, nota) { return '<label class="nx-campo"><span>' + esc(l) + "</span>" + html + (nota ? "<small>" + esc(nota) + "</small>" : "") + "</label>"; }
  function inp(b, v, extra) { return '<input data-b="' + esc(b) + '" value="' + esc(v == null ? "" : v) + '" autocomplete="off"' + (extra || "") + ">"; }
  function chipsSel(nome, opzioni, scelto) {
    return '<div class="nx-chips g-chsel" data-chsel="' + esc(nome) + '" role="group">' + opzioni.map(function (o) {
      var v = Array.isArray(o) ? o[0] : o, l = Array.isArray(o) ? o[1] : o;
      return '<button type="button" class="nx-chip" data-v="' + esc(v) + '" aria-pressed="' + (v === scelto) + '">' + esc(l) + "</button>";
    }).join("") + '</div><input type="hidden" data-b="' + esc(nome) + '" value="' + esc(scelto) + '">';
  }
  function legaChips(f, cb) {
    f.querySelectorAll("[data-chsel]").forEach(function (box) {
      var nome = box.getAttribute("data-chsel"), h = f.querySelector('input[data-b="' + nome + '"]');
      box.addEventListener("click", function (e) {
        var b = e.target.closest(".nx-chip"); if (!b) return;
        box.querySelectorAll(".nx-chip").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        h.value = b.getAttribute("data-v"); h.dispatchEvent(new Event("change", { bubbles: true }));
        if (cb) cb(nome, h.value);
      });
    });
  }
  function riempiChips(f, v) {
    f.querySelectorAll("[data-chsel]").forEach(function (box) {
      var nome = box.getAttribute("data-chsel"); if (v[nome] == null) return;
      box.querySelectorAll(".nx-chip").forEach(function (x) { x.setAttribute("aria-pressed", x.getAttribute("data-v") === v[nome] ? "true" : "false"); });
    });
  }
  function val(f, b) { var el = f.querySelector('[data-b="' + b + '"]'); return el ? String(el.value || "").trim() : ""; }
  function el(f, b) { return f.querySelector('[data-b="' + b + '"]'); }

  /* ---------- PDF: si carica solo quando serve ---------- */
  function conPdf(fn) {
    if (window.GPDF) { fn(); return; }
    var s = d.createElement("script"); s.src = "pdf.js";
    s.onload = function () { if (window.GPDF) fn(); };
    s.onerror = function () { NX.toast("Non riesco a preparare il PDF. Riprova tra poco.", "no"); };
    d.head.appendChild(s);
  }
  function prepPdf() { if (!window.GPDF && !d.querySelector('script[src="pdf.js"]')) { var s = d.createElement("script"); s.src = "pdf.js"; d.head.appendChild(s); } }

  /* ---------- importazione CSV con controllo dei doppioni ---------- */
  /* o: {titolo, cosa, campi:[{k,l,obbl,alias,tipo:"email"|"tel"}], esempio, chiave(rec)->[chiavi], trova(rec)->esistente|null,
         descr(esistente)->testo, applica(voci, fonte)->{nuovi,uniti,saltati}} */
  G.importa = function (o) {
    var f = NX.foglio.apri({ titolo: o.titolo, html: "", classe: "nx-imp" }), corpo = f.querySelector(".nx-foglio-corpo"), dati = null, fonte = "", recs = [];
    function passi(n) { var h = '<div class="nx-imp-passi g-passi4" aria-hidden="true">'; for (var i = 1; i <= 4; i++) h += "<i" + (i <= n ? ' class="on"' : "") + "></i>"; return h + "</div>"; }
    function mostra(h) { corpo.innerHTML = h; corpo.classList.remove("nx-entra-dx"); void corpo.offsetWidth; corpo.classList.add("nx-entra-dx"); corpo.scrollTop = 0; }
    function carica() { corpo.innerHTML = passi(2) + NX.stato.caricamento(5); }
    function passo1() {
      mostra(passi(1) + prova() + '<div class="nx-imp-fonti">' +
        '<label class="nx-imp-fonte" data-nx-premi><span class="nx-c-ic">' + ic("file") + '</span><span><b>File CSV dal computer</b><small>Esportato da Excel, Fogli Google o dal vecchio programma</small></span><input type="file" accept=".csv,text/csv,text/plain" class="nx-sr g-imp-file"></label>' +
        '<button type="button" class="nx-imp-fonte g-imp-g" data-nx-premi><span class="nx-c-ic">' + ic("nota") + '</span><span><b>Fogli Google</b><small>Incolla il link di un foglio pubblicato come CSV</small></span></button>' +
        (o.esempio ? '<button type="button" class="nx-imp-fonte g-imp-es" data-nx-premi><span class="nx-c-ic">' + ic("ok") + '</span><span><b>Usa un foglio di esempio</b><small>Per provare subito, con dati inventati e qualche doppione</small></span></button>' : "") +
        '</div><p class="nx-imp-nota">Il file resta nel tuo browser: non viene caricato su nessun server.</p>');
      corpo.querySelector(".g-imp-file").addEventListener("change", function () {
        var file = this.files && this.files[0]; if (!file) return;
        if (file.size > 5 * 1024 * 1024) { sbaglio("File troppo grande", "Il limite è 5 MB. Prova a dividere il file in due."); return; }
        carica();
        var r = new FileReader();
        r.onload = function () { analizza(String(r.result), file.name); };
        r.onerror = function () { sbaglio("Non riesco a leggere il file", "Controlla che sia un file CSV e riprova."); };
        r.readAsText(file);
      });
      corpo.querySelector(".g-imp-g").addEventListener("click", passoGoogle);
      var es = corpo.querySelector(".g-imp-es");
      if (es) es.addEventListener("click", function () { carica(); setTimeout(function () { analizza(o.esempio, "Foglio di esempio"); }, 300); });
    }
    function passoGoogle() {
      mostra(passi(1) + '<label class="nx-campo"><span>Link del foglio</span><input type="url" class="g-imp-link" inputmode="url" autocomplete="off" placeholder="https://docs.google.com/spreadsheets/…"><small>In Fogli Google: File → Condividi → Pubblica sul web → scegli CSV, poi copia il link.</small></label>' +
        '<div class="g-riga-btn"><button type="button" class="nx-btn p g-imp-leggi">Leggi il foglio</button><button type="button" class="nx-btn t g-imp-ind">Indietro</button></div>' +
        '<p class="nx-imp-nota">Il foglio viene letto direttamente dal tuo browser da Google: noi non riceviamo niente.</p>');
      var i = corpo.querySelector(".g-imp-link");
      setTimeout(function () { i.focus(); }, 60);
      corpo.querySelector(".g-imp-ind").addEventListener("click", passo1);
      function vai() {
        if (!NX.fogli.urlCSV(i.value)) { i.setAttribute("aria-invalid", "true"); NX.toast("Il link deve essere di un foglio Google (docs.google.com).", "no"); i.focus(); return; }
        carica();
        NX.fogli.carica(i.value).then(function (tx) { analizza(tx, "Fogli Google"); }, function (e) {
          if (e.message === "privato") sbaglio("Il foglio non è pubblicato", "Apri il foglio, poi File → Condividi → Pubblica sul web → CSV, e incolla il nuovo link.", passoGoogle);
          else sbaglio("Non riesco a leggere il foglio", "Controlla il link e la connessione, poi riprova.", passoGoogle);
        });
      }
      corpo.querySelector(".g-imp-leggi").addEventListener("click", vai);
      i.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); vai(); } });
    }
    function sbaglio(t, p, riprova) {
      mostra(passi(1) + NX.stato.errore(t, p, ["Riprova", "riprova"]));
      corpo.querySelector('[data-nx-azione="riprova"]').addEventListener("click", riprova || passo1);
    }
    function nrm(s) { return U.norm(s); }
    function analizza(testo, nome) {
      var righe = NX.csv.leggi(testo);
      if (righe.length < 2) { sbaglio("Il foglio è vuoto", "Servono una riga di intestazione e almeno una riga di dati."); return; }
      fonte = nome;
      var testa = righe[0];
      dati = { testa: testa, righe: righe.slice(1, 1001), tot: righe.length - 1 };
      var map = {};
      o.campi.forEach(function (c) {
        var nomi = [c.k, c.l].concat(c.alias || []).map(nrm);
        testa.forEach(function (h, i) { if (map[c.k] == null && nomi.indexOf(nrm(h)) >= 0) map[c.k] = i; });
        if (map[c.k] == null) testa.forEach(function (h, i) { if (map[c.k] == null && nomi.some(function (n) { return n && nrm(h).indexOf(n) >= 0; })) map[c.k] = i; });
      });
      var ante = '<div class="nx-imp-ante"><table><thead><tr>' + testa.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("") + "</tr></thead><tbody>" +
        dati.righe.slice(0, 5).map(function (r) { return "<tr>" + testa.map(function (_, i) { return "<td>" + esc(r[i] || "") + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
      var sel = '<div class="nx-imp-map">' + o.campi.map(function (c) {
        return "<label><span>" + esc(c.l) + (c.obbl ? '<em aria-hidden="true">*</em>' : "") + '</span><select data-k="' + esc(c.k) + '"><option value="">Non importare</option>' +
          testa.map(function (h, i) { return '<option value="' + i + '"' + (map[c.k] === i ? " selected" : "") + ">" + esc(h || "Colonna " + (i + 1)) + "</option>"; }).join("") + "</select></label>";
      }).join("") + "</div>";
      mostra(passi(2) + '<p class="g-imp-t"><b>' + esc(nome) + "</b> · " + dati.tot + " righe, " + testa.length + " colonne. Ecco le prime righe:</p>" + ante +
        '<h3 class="g-h3">Abbina le colonne</h3><p class="g-imp-t">Le abbiamo abbinate da sole dove i nomi corrispondono: controlla e correggi.</p>' + sel +
        '<div class="g-riga-btn"><button type="button" class="nx-btn p g-imp-avanti">Avanti: controlla i doppioni</button><button type="button" class="nx-btn t g-imp-ind">Scegli un altro file</button></div>');
      corpo.querySelector(".g-imp-ind").addEventListener("click", passo1);
      corpo.querySelector(".g-imp-avanti").addEventListener("click", controlla);
    }
    function controlla() {
      var m = {};
      corpo.querySelectorAll(".nx-imp-map select").forEach(function (s) { if (s.value !== "") m[s.getAttribute("data-k")] = +s.value; });
      var manca = o.campi.filter(function (c) { return c.obbl && m[c.k] == null; });
      if (manca.length) { NX.toast("Abbina almeno: " + manca.map(function (c) { return c.l; }).join(", ") + ".", "no"); return; }
      recs = []; var scartati = [], visti = {};
      dati.righe.forEach(function (r, i) {
        var rec = { riga: i + 2, v: {} };
        Object.keys(m).forEach(function (k) { rec.v[k] = String(r[m[k]] || "").trim(); });
        var no = null;
        o.campi.forEach(function (c) {
          if (no) return;
          var x = rec.v[c.k] || "";
          if (c.obbl && !x) no = "manca " + c.l.toLowerCase();
          else if (x && c.tipo === "email" && !RE_EMAIL.test(x)) no = "email non valida";
          else if (x && c.tipo === "tel" && !RE_TEL.test(x)) no = "telefono non valido";
        });
        if (no) { scartati.push({ riga: rec.riga, motivo: no }); return; }
        rec.es = o.trova(rec.v);
        if (!rec.es) { /* doppione dentro lo stesso file */
          (o.chiave(rec.v) || []).forEach(function (k) { if (!rec.es && k && visti[k]) rec.dentro = visti[k]; });
        }
        (o.chiave(rec.v) || []).forEach(function (k) { if (k && !visti[k]) visti[k] = rec; });
        rec.scelta = rec.es || rec.dentro ? "unisci" : "nuovo";
        recs.push(rec);
      });
      dati.scartati = scartati;
      var dup = recs.filter(function (r) { return r.es || r.dentro; });
      var h = passi(3) + '<p class="g-imp-t"><b>' + recs.length + " righe valide</b>" + (scartati.length ? ", " + scartati.length + " da scartare" : "") + ". " +
        (dup.length ? dup.length + (dup.length === 1 ? " sembra già presente" : " sembrano già presenti") + ": scegli cosa fare." : "Nessun doppione trovato.") + "</p>";
      if (dup.length) {
        h += '<div class="g-dup-tutti"><span>Per tutti:</span><div class="nx-seg g-dup-seg" data-tutti role="group" aria-label="Scelta per tutti i doppioni"><button type="button" data-v="unisci" aria-pressed="true">Unisci</button><button type="button" data-v="salta" aria-pressed="false">Salta</button><button type="button" data-v="nuovo" aria-pressed="false">Crea nuovo</button></div></div>';
        h += '<ul class="g-dup">' + dup.map(function (r) {
          var gia = r.es ? o.descr(r.es) : "riga " + r.dentro.riga + " dello stesso file";
          return '<li data-i="' + recs.indexOf(r) + '"><div class="g-dup-t"><b>' + esc(r.v[o.campi[0].k]) + "</b><small>Riga " + r.riga + " del file · già presente: " + esc(gia) + '</small></div><div class="nx-seg g-dup-seg" role="group" aria-label="Cosa fare"><button type="button" data-v="unisci" aria-pressed="true">Unisci</button><button type="button" data-v="salta" aria-pressed="false">Salta</button><button type="button" data-v="nuovo" aria-pressed="false">Crea nuovo</button></div></li>';
        }).join("") + "</ul>";
        h += '<p class="nx-imp-nota">Unisci: completa la scheda già presente con i campi vuoti e aggiunge le note. Salta: la riga non entra. Crea nuovo: un\'altra scheda.</p>';
      }
      if (scartati.length) h += '<details class="g-scarti"><summary>Righe scartate (' + scartati.length + ")</summary><ul>" + scartati.slice(0, 30).map(function (s) { return "<li>Riga " + s.riga + ": " + esc(s.motivo) + "</li>"; }).join("") + "</ul></details>";
      h += '<div class="g-riga-btn"><button type="button" class="nx-btn p g-imp-ok"' + (recs.length ? "" : " disabled") + ">Importa</button><button type=\"button\" class=\"nx-btn t g-imp-ind\">Indietro</button></div>";
      mostra(h);
      corpo.querySelectorAll(".g-dup-seg").forEach(function (s) {
        NX.seg(s, function (v) {
          if (s.hasAttribute("data-tutti")) {
            recs.forEach(function (r) { if (r.es || r.dentro) r.scelta = v; });
            corpo.querySelectorAll(".g-dup li .g-dup-seg").forEach(function (x) { x.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-v") === v ? "true" : "false"); }); if (x._nxMuovi) x._nxMuovi(); });
          } else recs[+s.closest("li").getAttribute("data-i")].scelta = v;
        });
      });
      corpo.querySelector(".g-imp-ind").addEventListener("click", function () { analizza(NX.csv.scrivi([dati.testa].concat(dati.righe)), fonte); });
      corpo.querySelector(".g-imp-ok").addEventListener("click", applica);
    }
    function applica() {
      var r = o.applica(recs, fonte) || { nuovi: 0, uniti: 0, saltati: 0 };
      var sc = dati.scartati.length;
      mostra(passi(4) + '<div class="nx-stato"><span class="nx-imp-ok">' + ic("ok") + "</span><b>Importazione finita</b><p>Da " + esc(fonte) + ".</p></div>" +
        '<ul class="g-riep"><li><b class="nx-num">' + r.nuovi + "</b><span>nuovi</span></li><li><b class=\"nx-num\">" + r.uniti + "</b><span>uniti a schede già presenti</span></li><li><b class=\"nx-num\">" + r.saltati + "</b><span>saltati</span></li><li><b class=\"nx-num\">" + sc + "</b><span>scartati</span></li></ul>" +
        '<div class="g-riga-btn"><button type="button" class="nx-btn p g-imp-fine">Fatto</button></div>');
      corpo.querySelector(".g-imp-fine").addEventListener("click", function () { NX.foglio.chiudi(f); });
      NX.toast("Importati: " + r.nuovi + " nuovi, " + r.uniti + " uniti, " + r.saltati + " saltati.");
    }
    passo1();
    return f;
  };

  /* ====================================================================
     CRM
     ==================================================================== */
  var CRM = { q: "", fase: "tutti", modo: "lista" };
  function clientiFiltrati() {
    var q = U.norm(CRM.q);
    return G.clienti().filter(function (c) {
      if (CRM.fase !== "tutti" && c.fase !== CRM.fase) return false;
      if (!q) return true;
      var h = U.norm([c.nome, c.tel, c.email, c.fase].concat(campi().map(function (e) { return c.x[e.k]; })).concat(c.st.map(function (s) { return s.t; })).join(" "));
      return h.indexOf(q) >= 0;
    }).sort(function (a, b) { return String(G.ultimo(b) || "").localeCompare(String(G.ultimo(a) || "")); });
  }
  function azTesto(a) {
    if (!a) return "—";
    var sc = a.d < oggiS(), og = a.d === oggiS();
    return '<span class="g-azt' + (sc ? " sc" : og ? " og" : "") + '">' + esc(a.t) + "<small>" + (sc ? "scaduta il " : og ? "" : "entro il ") + (og ? "oggi" : esc(fData(a.d))) + "</small></span>";
  }
  function crmCorpo() {
    var cl = G.clienti(), v = clientiFiltrati(), ex = campi(), h;
    if (!cl.length) return NX.stato.vuoto("Ancora nessun " + sing(), "Aggiungine uno a mano oppure importa l'elenco da un file o da Fogli Google.", ["Importa " + plur(), "g-imp"]);
    if (CRM.modo === "pipe") {
      h = '<div class="nx-pipe">' + X.n.crm.fasi.map(function (f) {
        var cs = clientiFiltrati.call(null).filter(function (c) { return c.fase === f; });
        if (CRM.fase !== "tutti") cs = cl.filter(function (c) { return c.fase === f; });
        return '<section class="nx-pipe-col"><h3>' + esc(f) + "<em>" + cs.length + "</em></h3>" + (cs.length ? cs.map(function (c) {
          return '<button type="button" class="nx-pipe-card" data-gz="crm-apri" data-id="' + esc(c.id) + '"><b>' + esc(c.nome) + "</b><small>" + esc([ex[0] ? c.x[ex[0].k] : "", quando(G.ultimo(c))].filter(Boolean).join(" · ")) + "</small></button>";
        }).join("") : '<p class="nx-pipe-vuota">Nessuno in questa fase</p>') + "</section>";
      }).join("") + "</div>";
      return h;
    }
    if (!v.length) return NX.stato.vuoto("Nessun risultato", "Nessun " + sing() + " corrisponde alla ricerca o al filtro.", ["Azzera i filtri", "g-azzera"]);
    h = '<div class="nx-crm-tw nx-solo-largo"><table class="nx-crm-tab"><thead><tr><th>' + esc(X.n.crm.nomeCol || "Nome") + "</th><th>Telefono</th>" + (ex[0] ? "<th>" + esc(ex[0].l) + "</th>" : "") + "<th>Prossima azione</th><th>Ultimo contatto</th><th>Fase</th></tr></thead><tbody>" +
      v.map(function (c) {
        return '<tr data-gz="crm-apri" data-id="' + esc(c.id) + '" tabindex="0"><td><span class="nx-crm-nome"><span class="nx-av" aria-hidden="true">' + esc(iniz(c.nome)) + "</span>" + esc(c.nome) + "</span></td><td>" + esc(c.tel || "—") + "</td>" +
          (ex[0] ? "<td>" + esc(c.x[ex[0].k] || "—") + "</td>" : "") + "<td>" + azTesto(G.azioneAperta(c)) + "</td><td>" + esc(quando(G.ultimo(c))) + "</td><td>" + pillFase(c.fase) + "</td></tr>";
      }).join("") + "</tbody></table></div>" +
      '<ul class="nx-lista nx-crm-lista nx-solo-stretto">' + v.map(function (c) {
        var a = G.azioneAperta(c), sotto = [quando(G.ultimo(c))].concat(a ? [a.t] : []).join(" · ");
        return '<li><button type="button" class="nx-cella" data-gz="crm-apri" data-id="' + esc(c.id) + '"><span class="nx-av" aria-hidden="true">' + esc(iniz(c.nome)) + '</span><span class="nx-c-tx"><b>' + esc(c.nome) + "</b><small>" + esc(sotto) + '</small></span><span class="nx-c-dx">' + pillFase(c.fase) + '<i class="nx-chev"></i></span></button></li>';
      }).join("") + "</ul>";
    return h;
  }
  function crmChips() {
    var cl = G.clienti(), cnt = { tutti: cl.length };
    X.n.crm.fasi.forEach(function (f) { cnt[f] = 0; }); cl.forEach(function (c) { cnt[c.fase] = (cnt[c.fase] || 0) + 1; });
    return ["tutti"].concat(X.n.crm.fasi).map(function (f) { return '<button type="button" class="nx-chip" data-gz="crm-fase" data-f="' + esc(f) + '" aria-pressed="' + (CRM.fase === f) + '">' + (f === "tutti" ? "Tutti" : esc(f)) + "<em>" + (cnt[f] || 0) + "</em></button>"; }).join("");
  }
  function crmConta() { var v = clientiFiltrati(); return CRM.modo === "pipe" ? G.clienti().length + " " + plur() + " in " + X.n.crm.fasi.length + " fasi" : v.length + " di " + G.clienti().length + " " + plur(); }
  G.R.gcrm = function () {
    return '<div class="g-crm2 nx-crm"><div class="nx-crm-barra">' +
      '<label class="nx-cerca">' + ic("lente") + '<input type="search" class="g-crm-q" value="' + esc(CRM.q) + '" placeholder="Cerca ' + esc(plur()) + ', telefono, note" aria-label="Cerca tra i ' + esc(plur()) + '"></label>' +
      '<div class="nx-seg nx-crm-modo" data-gseg="crm-modo" role="group" aria-label="Vista"><button type="button" data-v="lista" aria-pressed="' + (CRM.modo === "lista") + '">Elenco</button><button type="button" data-v="pipe" aria-pressed="' + (CRM.modo === "pipe") + '">Fasi</button></div>' +
      '<div class="nx-crm-azioni"><button type="button" class="nx-btn p nx-crm-nuovo" data-gz="crm-nuovo">' + ic("piu") + "Nuovo</button>" +
      '<button type="button" class="nx-btn nx-crm-imp" data-gz="g-imp" aria-label="Importa ' + esc(plur()) + ' da CSV o Fogli Google">' + ic("giu") + "<span>Importa</span></button>" +
      '<button type="button" class="nx-btn nx-crm-esp" data-gz="crm-esp" aria-label="Esporta ' + esc(plur()) + ' in CSV">' + ic("su") + "<span>Esporta</span></button></div></div>" +
      '<div class="nx-chips nx-crm-fasi" role="group" aria-label="Filtra per fase"' + (CRM.modo === "pipe" ? " hidden" : "") + ">" + crmChips() + "</div>" +
      '<div class="g-crm-corpo" aria-live="polite">' + crmCorpo() + "</div>" +
      '<div class="g-crm-piede"><p class="nx-crm-conta">' + esc(crmConta()) + '</p><button type="button" class="nx-btn t g-mini" data-gz="ripristina">Ripristina dati demo</button></div></div>';
  };
  function crmAggiorna(anim) {
    var box = d.querySelector("#g-vista .g-crm2"); if (!box) return;
    var c = box.querySelector(".g-crm-corpo"), h = crmCorpo();
    if (anim) NX.vista(c, h); else c.innerHTML = h;
    var ch = box.querySelector(".nx-crm-fasi"); ch.innerHTML = crmChips(); ch.hidden = CRM.modo === "pipe";
    box.querySelector(".nx-crm-conta").textContent = crmConta();
  }
  function crmEsporta() {
    var ex = campi();
    var testa = ["Nome", "Telefono", "Email"].concat(ex.map(function (e) { return e.l; })).concat(["Fase", "Cliente dal", "Ultimo contatto", "Prossima azione", "Scadenza azione", "Ultime note"]);
    var righe = G.clienti().map(function (c) {
      var a = G.azioneAperta(c), u = G.ultimo(c);
      return [c.nome, c.tel, c.email].concat(ex.map(function (e) { return c.x[e.k] || ""; })).concat([c.fase, fData(c.creato, true), u ? fData(u, true) : "", a ? a.t : "", a ? fData(a.d, true) : "",
        c.st.filter(function (s) { return s.tipo === "nota"; }).slice(0, 3).map(function (s) { return s.t; }).join(" | ")]);
    });
    G.scarica(plur() + "-" + X.k + ".csv", [testa].concat(righe));
    G.log("Esportati " + righe.length + " " + plur() + " in CSV", "CRM", "");
    G.salva();
    NX.toast("Esportati " + righe.length + " " + plur() + " in CSV.");
  }
  function crmImporta() {
    var ex = campi(), cr = X.n.crm;
    var es = cr.esempio ? cr.esempio.slice() : null;
    /* nel foglio di esempio aggiungiamo un doppione vero, così il controllo si vede */
    if (es && G.clienti()[0]) {
      var c0 = G.clienti()[0], r = es[0].map(function (h) { var n = U.norm(h); return /^nome|cliente|assistit|pazient|ospit|iscritt|committ/.test(n) ? c0.nome : /tel/.test(n) ? c0.tel : /mail/.test(n) ? "" : /^not/.test(n) ? "Ha richiamato, vuole un appuntamento" : ""; });
      es = es.concat([r]);
    }
    G.importa({
      titolo: "Importa " + plur(), cosa: plur(), esempio: es ? NX.csv.scrivi(es) : null,
      campi: [{ k: "nome", l: "Nome", obbl: true, alias: ["nominativo", "cliente", "nome e cognome", "ragione sociale", sing(), cr.nomeCol || ""] }, { k: "tel", l: "Telefono", tipo: "tel", alias: ["cellulare", "cell", "tel", "numero"] }, { k: "email", l: "Email", tipo: "email", alias: ["mail", "e-mail", "posta"] }]
        .concat(ex.map(function (e) { return { k: e.k, l: e.l, alias: e.alias || [] }; })).concat([{ k: "fase", l: "Fase", alias: ["stato", "pipeline"] }, { k: "nota", l: "Note", alias: ["note", "commento"] }]),
      chiave: function (v) { return ["n:" + U.norm(v.nome), v.email ? "e:" + v.email.toLowerCase() : "", v.tel ? "t:" + v.tel.replace(/\D/g, "") : ""]; },
      trova: function (v) {
        var n = U.norm(v.nome), e = (v.email || "").toLowerCase(), t = (v.tel || "").replace(/\D/g, ""), r = null;
        G.clienti().forEach(function (c) { if (!r && (U.norm(c.nome) === n || (e && c.email.toLowerCase() === e) || (t && t.length > 5 && c.tel.replace(/\D/g, "") === t))) r = c; });
        return r;
      },
      descr: function (c) { return c.nome + (c.tel ? ", " + c.tel : "") + " (" + c.fase + ")"; },
      applica: function (recs, fonte) {
        var nuovi = 0, uniti = 0, saltati = 0, ora = U.dts(G.adesso());
        recs.forEach(function (r) {
          var v = r.v, dest = r.es || (r.dentro && r.dentro._c) || null;
          if (r.scelta === "salta") { saltati++; return; }
          if (r.scelta === "unisci" && dest) {
            if (!dest.tel && v.tel) dest.tel = v.tel;
            if (!dest.email && v.email) dest.email = v.email;
            ex.forEach(function (e) { if (!dest.x[e.k] && v[e.k]) dest.x[e.k] = v[e.k]; });
            dest.st.unshift({ id: G.id("s"), tipo: "nota", d: ora, t: "Unito da " + fonte + (v.nota ? ": " + v.nota : "") });
            r._c = dest; uniti++; return;
          }
          var c = { id: G.id("c"), nome: v.nome, tel: v.tel || "", email: v.email || "", fase: cr.fasi.indexOf(v.fase) >= 0 ? v.fase : cr.fasi[0], x: {}, creato: oggiS(), st: [{ id: G.id("s"), tipo: "nota", d: ora, t: "Importato da " + fonte + (v.nota ? ": " + v.nota : "") }], az: [], doc: [] };
          ex.forEach(function (e) { if (v[e.k]) c.x[e.k] = v[e.k]; });
          G.clienti().unshift(c); r._c = c; nuovi++;
        });
        G.log("Importazione da " + fonte + ": " + nuovi + " nuovi, " + uniti + " uniti, " + saltati + " saltati", "CRM", "");
        G.salva(); CRM.fase = "tutti"; crmAggiorna(true);
        return { nuovi: nuovi, uniti: uniti, saltati: saltati };
      }
    });
  }

  /* ---------- scheda del cliente ---------- */
  var SCH = { tipo: "tutto" };
  function schedaHtml(c) {
    var ex = campi(), u = G.ultimo(c), ora = U.dts(G.adesso());
    var futuri = c.st.filter(function (s) { return s.tipo === "appuntamento" && s.d > ora; }).sort(function (a, b) { return a.d < b.d ? -1 : 1; });
    var passati = c.st.filter(function (s) { return s.d <= ora && (SCH.tipo === "tutto" || s.tipo === SCH.tipo); });
    var h = '<div class="nx-scheda-testa g-sc-testa"><span class="nx-av" aria-hidden="true">' + esc(iniz(c.nome)) + '</span><span><b>' + esc(c.nome) + "</b><small>" + esc(maiusc(sing())) + " dal " + esc(fData(c.creato, true)) + " · ultimo contatto " + esc(quando(u)) + "</small></span>" + pillFase(c.fase) + "</div>";
    h += '<div class="g-sc-az">' + (c.tel ? '<a class="nx-btn" href="tel:' + esc(String(c.tel).replace(/[^\d+]/g, "")) + '">' + ic("chiamata") + "Chiama</a>" : "") + (c.email ? '<a class="nx-btn" href="mailto:' + esc(c.email) + '">' + ic("messaggio") + "Email</a>" : "") +
      '<button type="button" class="nx-btn p" data-gs="contatto">' + ic("piu") + 'Registra contatto</button><button type="button" class="nx-btn" data-gs="modifica">' + ic("matita") + "Modifica</button></div>";
    h += '<dl class="g-sc-dati"><div><dt>Telefono</dt><dd>' + esc(c.tel || "—") + "</dd></div><div><dt>Email</dt><dd>" + esc(c.email || "—") + "</dd></div>" + ex.map(function (e) { return "<div><dt>" + esc(e.l) + "</dt><dd>" + esc(c.x[e.k] || "—") + "</dd></div>"; }).join("") + "</dl>";
    /* prossime azioni */
    var az = c.az.slice().sort(function (a, b) { return (a.ok - b.ok) || (a.d < b.d ? -1 : 1); });
    h += '<section class="g-sc-sez"><h3 class="g-h3">Prossime azioni</h3>' + (az.length ? '<ul class="g-az">' + az.map(function (a) {
      var sc = !a.ok && a.d < oggiS();
      return '<li class="' + (a.ok ? "ok" : sc ? "sc" : "") + '"><label><input type="checkbox" data-gs="az-ok" data-id="' + esc(a.id) + '"' + (a.ok ? " checked" : "") + '><i aria-hidden="true"></i><span><b>' + esc(a.t) + "</b><small>" + (a.ok ? "fatta" : sc ? "scaduta il " + esc(fData(a.d)) : a.d === oggiS() ? "oggi" : "entro il " + esc(fData(a.d))) + '</small></span></label><button type="button" class="nx-btn ico t g-x" data-gs="az-del" data-id="' + esc(a.id) + '" aria-label="Elimina l\'azione: ' + esc(a.t) + '">' + ic("x") + "</button></li>";
    }).join("") + "</ul>" : '<p class="g-vuoto">Nessuna azione in programma.</p>') +
      '<div class="g-az-nuova"><label class="nx-campo"><span class="nx-sr">Nuova azione</span><input class="g-az-t" placeholder="Nuova azione (es. richiamare)" maxlength="140" autocomplete="off"></label><label class="nx-campo"><span class="nx-sr">Entro il</span><input type="date" class="g-az-d" value="' + esc(U.ds(U.piuGiorni(X.oggi, 2))) + '"></label><button type="button" class="nx-btn" data-gs="az-add">' + ic("piu") + "Aggiungi</button></div></section>";
    /* appuntamenti in arrivo */
    if (futuri.length) h += '<section class="g-sc-sez"><h3 class="g-h3">Appuntamenti in arrivo</h3><ul class="g-storia">' + futuri.map(function (s) { return voceStoria(s, true); }).join("") + "</ul></section>";
    /* storico */
    var n = { tutto: 0 }; c.st.forEach(function (s) { if (s.d <= ora) { n.tutto++; n[s.tipo] = (n[s.tipo] || 0) + 1; } });
    h += '<section class="g-sc-sez"><h3 class="g-h3">Storico</h3><div class="nx-chips g-sc-filtri" role="group" aria-label="Filtra lo storico">' + [["tutto", "Tutto"], ["chiamata", "Chiamate"], ["messaggio", "Messaggi"], ["appuntamento", "Appuntamenti"], ["nota", "Note"]].map(function (t) {
      return '<button type="button" class="nx-chip" data-gs="st-tipo" data-v="' + t[0] + '" aria-pressed="' + (SCH.tipo === t[0]) + '">' + t[1] + "<em>" + (n[t[0]] || 0) + "</em></button>";
    }).join("") + "</div>" + (passati.length ? '<ol class="g-storia">' + passati.map(function (s) { return voceStoria(s, false); }).join("") + "</ol>" : '<p class="g-vuoto">Niente da mostrare.</p>') + "</section>";
    /* documenti */
    h += '<section class="g-sc-sez"><h3 class="g-h3">Documenti</h3>' + (c.doc.length ? '<ul class="g-docs">' + c.doc.map(function (dc) { return voceDoc(dc, c, false); }).join("") + "</ul>" : '<p class="g-vuoto">Nessun documento allegato.</p>') +
      '<label class="nx-btn g-allega" data-nx-premi>' + ic("su") + 'Allega un documento<input type="file" class="nx-sr" data-gs="doc-file"></label><small class="g-nota-doc">PDF, immagini o documenti fino a 1 MB. Si scaricano, non si aprono nella pagina. Restano su questo dispositivo: non caricare documenti veri.</small></section>';
    return h;
  }
  function voceStoria(s, futuro) {
    return '<li class="t-' + esc(s.tipo) + '"><span class="g-st-ic" aria-hidden="true">' + ic(s.tipo) + '</span><div><b>' + esc(s.t || TIPI[s.tipo]) + "</b><small>" + esc(TIPI[s.tipo] || s.tipo) + " · " + esc(futuro ? giornoLungo(s.d) + ", " + fOra(s.d) : fDataOra(s.d)) + (s.con && s.con !== "Agenda" ? " · " + esc(s.con) : "") + (s.dur ? " · " + s.dur + " min" : "") + "</small></div></li>";
  }
  function voceDoc(dc, c, conCliente) {
    return '<li><span class="g-doc-ic" aria-hidden="true">' + ic("file") + '</span><div class="g-doc-t"><b>' + esc(dc.nome) + "</b><small>" + (conCliente ? esc(c.nome) + " · " : "") + esc(dc.tipo) + " · " + esc(fData(dc.d, true)) + (dc.kb ? " · " + dc.kb + " kB" : "") + (dc.es ? " · esempio" : "") + "</small></div>" +
      '<button type="button" class="nx-btn g-mini" data-gz="doc-scarica" data-c="' + esc(c.id) + '" data-id="' + esc(dc.id) + '" aria-label="Scarica ' + esc(dc.nome) + '">' + ic("giu") + "<span>Scarica</span></button>" +
      '<button type="button" class="nx-btn ico t g-x" data-gz="doc-del" data-c="' + esc(c.id) + '" data-id="' + esc(dc.id) + '" aria-label="Elimina ' + esc(dc.nome) + '">' + ic("cestino") + "</button></li>";
  }
  function apriScheda(id) {
    var c = G.cliente(id); if (!c) { NX.toast("Questa scheda non c'è più.", "no"); return; }
    SCH.tipo = "tutto"; prepPdf();
    var f = NX.foglio.apri({ titolo: c.nome, html: schedaHtml(c), piede: '<button type="button" class="nx-btn r g-sc-del">Elimina ' + esc(sing()) + '</button><button type="button" class="nx-btn p g-sc-chiudi">Fatto</button>', classe: "g-scheda" });
    f.setAttribute("data-cliente", c.id);
    var corpo = f.querySelector(".nx-foglio-corpo");
    function rifai() { var y = corpo.scrollTop; corpo.innerHTML = schedaHtml(c); corpo.scrollTop = y; f.querySelector("h2").textContent = c.nome; }
    f._rifai = rifai;
    f.querySelector(".g-sc-chiudi").addEventListener("click", function () { NX.foglio.chiudi(f); });
    var del = f.querySelector(".g-sc-del");
    del.addEventListener("click", function () {
      if (!del.getAttribute("data-conf")) { del.setAttribute("data-conf", "1"); del.textContent = "Tocca ancora: elimina anche storico e documenti"; return; }
      var l = G.clienti(); l.splice(l.indexOf(c), 1);
      G.log("Eliminata la scheda di " + c.nome, "CRM", c.st.length + " voci di storico, " + c.doc.length + " documenti");
      G.salva(); NX.foglio.chiudi(f); NX.toast(c.nome + " eliminato.", "info"); X.ridisegna();
    });
    corpo.addEventListener("click", function (e) {
      var t = e.target.closest("[data-gs]"); if (!t) return;
      var az = t.getAttribute("data-gs");
      if (az === "contatto") { moduloContatto(c, null, rifai); return; }
      if (az === "modifica") { moduloCliente(c, rifai); return; }
      if (az === "st-tipo") { SCH.tipo = t.getAttribute("data-v"); rifai(); return; }
      if (az === "az-del") {
        var a = trovaIn(c.az, t.getAttribute("data-id")); if (!a) return;
        c.az.splice(c.az.indexOf(a), 1); G.log("Tolta l'azione «" + a.t + "» di " + c.nome, "CRM", ""); G.salva(); rifai(); return;
      }
      if (az === "az-add") {
        var ti = corpo.querySelector(".g-az-t"), di = corpo.querySelector(".g-az-d"), tt = ti.value.trim();
        if (tt.length < 2) { errore(ti, "Scrivi cosa c'è da fare."); return; }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(di.value)) { errore(di, "Scegli una data valida."); return; }
        c.az.push({ id: G.id("a"), t: tt, d: di.value, ok: false }); G.log("Nuova azione per " + c.nome + ": " + tt, "CRM", "entro il " + fData(di.value, true)); G.salva(); rifai(); NX.toast("Azione aggiunta."); return;
      }
    });
    corpo.addEventListener("change", function (e) {
      var t = e.target;
      if (t.matches('[data-gs="az-ok"]')) { var a = trovaIn(c.az, t.getAttribute("data-id")); if (!a) return; a.ok = t.checked; G.log((a.ok ? "Fatta: " : "Riaperta: ") + a.t + " (" + c.nome + ")", "CRM", ""); G.salva(); rifai(); return; }
      if (t.matches('[data-gs="doc-file"]')) allega(c, t.files && t.files[0], rifai);
    });
    return f;
  }
  function trovaIn(l, id) { var r = null; l.forEach(function (x) { if (x.id === id) r = x; }); return r; }
  function rifaiSchede() { d.querySelectorAll(".nx-foglio.g-scheda").forEach(function (f) { if (f._rifai) f._rifai(); }); }

  function moduloCliente(c, dopo) {
    var nuovo = !c, ex = campi(), cr = X.n.crm;
    var v = c || { nome: "", tel: "", email: "", fase: cr.fasi[0], x: {} };
    modulo({
      titolo: nuovo ? "Nuovo " + sing() : "Modifica " + v.nome, etichetta: nuovo ? "Aggiungi" : "Salva", bozza: "cliente-" + (nuovo ? "nuovo" : v.id),
      html: campo("Nome e cognome *", inp("nome", v.nome, ' maxlength="80" required')) + campo("Telefono", inp("tel", v.tel, ' type="tel" inputmode="tel" maxlength="20"'), "Solo numeri, spazi e il + iniziale") +
        campo("Email", inp("email", v.email, ' type="email" inputmode="email" maxlength="80"')) + ex.map(function (e) { return campo(e.l, inp("x-" + e.k, v.x[e.k] || "", ' maxlength="80"')); }).join("") +
        '<div class="nx-campo"><span>Fase</span>' + chipsSel("fase", cr.fasi, v.fase) + "</div>",
      dopo: function (f) { legaChips(f); },
      riempi: riempiChips,
      salva: function (f) {
        var nome = val(f, "nome"), tel = val(f, "tel"), email = val(f, "email"), fase = val(f, "fase");
        if (nome.length < 2) return errore(el(f, "nome"), "Scrivi almeno nome e cognome.");
        if (tel && !RE_TEL.test(tel)) return errore(el(f, "tel"), "Il telefono non sembra giusto: usa solo numeri, spazi e il + iniziale.");
        if (email && !RE_EMAIL.test(email)) return errore(el(f, "email"), "L'email non sembra giusta (manca la @ o il dominio).");
        var doppio = null; G.clienti().forEach(function (x) { if (x !== c && U.norm(x.nome) === U.norm(nome)) doppio = x; });
        if (doppio && !f.getAttribute("data-ok-doppio")) { f.setAttribute("data-ok-doppio", "1"); return errore(el(f, "nome"), "C'è già una scheda «" + doppio.nome + "». Premi di nuovo per salvarla lo stesso."); }
        var prima = c ? c.fase : null;
        if (nuovo) c = { id: G.id("c"), nome: nome, tel: tel, email: email, fase: fase || cr.fasi[0], x: {}, creato: oggiS(), st: [{ id: G.id("s"), tipo: "nota", d: U.dts(G.adesso()), t: "Scheda creata" }], az: [], doc: [] };
        c.nome = nome; c.tel = tel; c.email = email; c.fase = fase || c.fase;
        ex.forEach(function (e) { var x = val(f, "x-" + e.k); if (x) c.x[e.k] = x; else delete c.x[e.k]; });
        if (nuovo) { G.clienti().unshift(c); G.log("Nuova scheda: " + nome, "CRM", c.fase); }
        else G.log("Modificata la scheda di " + nome, "CRM", prima !== c.fase ? "fase: " + prima + " → " + c.fase : "");
        G.salva(); NX.toast(nuovo ? nome + " aggiunto." : "Modifiche salvate.");
        CRM.fase = "tutti";
        if (dopo) dopo(c); else X.ridisegna();
        return true;
      }
    });
  }
  function moduloContatto(c, app, dopo) {
    var RS = G.risorse(), ora = G.adesso(), modifica = !!app;
    var tipo = app ? app.tipo : "chiamata", data = app ? app.d.slice(0, 10) : U.ds(ora), hh = app ? app.d.slice(11, 16) : U.p2(ora.getHours()) + ":" + U.p2(ora.getMinutes() - ora.getMinutes() % 5);
    var clienti = G.clienti().slice().sort(function (a, b) { return a.nome.localeCompare(b.nome); });
    modulo({
      titolo: modifica ? "Sposta l'appuntamento" : c ? "Registra un contatto" : "Nuovo appuntamento", etichetta: modifica ? "Salva" : "Registra",
      bozza: modifica ? "app-" + app.id : c ? "contatto-" + c.id : "appuntamento",
      elimina: modifica ? function () { c.st.splice(c.st.indexOf(app), 1); G.log("Tolto l'appuntamento di " + c.nome + " del " + fDataOra(app.d), "Agenda", ""); G.salva(); NX.toast("Appuntamento tolto."); if (dopo) dopo(); X.ridisegna(); rifaiSchede(); } : null,
      eliminaTesto: "Togli l'appuntamento",
      html: (c ? "" : campo(maiusc(sing()) + " *", '<select data-b="cliente"><option value="">Scegli…</option>' + clienti.map(function (x) { return '<option value="' + esc(x.id) + '">' + esc(x.nome) + "</option>"; }).join("") + "</select>")) +
        (modifica || !c ? '<input type="hidden" data-b="tipo" value="appuntamento">' : '<div class="nx-campo"><span>Tipo</span>' + chipsSel("tipo", [["chiamata", "Chiamata"], ["messaggio", "Messaggio"], ["appuntamento", "Appuntamento"], ["nota", "Nota"]], tipo) + "</div>") +
        '<div class="g-2col">' + campo("Giorno", inp("data", data, ' type="date"')) + campo("Ora", inp("ora", hh, ' type="time" step="300"')) + "</div>" +
        '<div class="g-2col g-solo-app">' + campo("Durata", '<select data-b="dur">' + [15, 30, 45, 60, 90, 120].map(function (m) { return '<option value="' + m + '"' + ((app ? app.dur : 45) === m ? " selected" : "") + ">" + m + " minuti</option>"; }).join("") + "</select>") +
        campo("Con", '<select data-b="con">' + RS.ris.map(function (r) { return '<option' + (app && app.con === r ? " selected" : "") + ">" + esc(r) + "</option>"; }).join("") + "</select>") + "</div>" +
        campo("Cosa è stato detto o fatto *", '<textarea data-b="t" rows="3" maxlength="400" placeholder="Es. confermato l\'appuntamento, manda i documenti venerdì">' + esc(app ? app.t : "") + "</textarea>"),
      dopo: function (f) {
        function vedi() { var t = val(f, "tipo"); f.querySelectorAll(".g-solo-app").forEach(function (x) { x.hidden = t !== "appuntamento"; }); }
        legaChips(f, vedi); vedi();
        f._vedi = vedi;
      },
      riempi: function (f, v) { riempiChips(f, v); if (f._vedi) f._vedi(); },
      salva: function (f) {
        var cli = c || G.cliente(val(f, "cliente")), t = val(f, "t"), tp = val(f, "tipo") || "chiamata", dt = val(f, "data"), o = val(f, "ora");
        if (!cli) return errore(el(f, "cliente"), "Scegli il " + sing() + ".");
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dt)) return errore(el(f, "data"), "Scegli un giorno valido.");
        if (!/^\d{2}:\d{2}$/.test(o)) return errore(el(f, "ora"), "Scegli un'ora valida.");
        var quando2 = dt + "T" + o, adesso = U.dts(G.adesso());
        if (tp !== "appuntamento" && quando2 > adesso) return errore(el(f, "data"), "Una chiamata o una nota non può essere nel futuro: per il futuro scegli «Appuntamento».");
        if (t.length < 2) { if (tp === "appuntamento") t = RS.cosa; else return errore(el(f, "t"), "Scrivi due parole su cosa è stato detto o fatto."); }
        var dur = +val(f, "dur") || 45, con = val(f, "con") || RS.ris[0];
        if (tp === "appuntamento") {
          var h0 = +o.slice(0, 2) + +o.slice(3) / 60;
          if (h0 < RS.da || h0 + dur / 60 > RS.a + 0.01) return errore(el(f, "ora"), "L'orario va dalle " + RS.da + ":00 alle " + RS.a + ":00.");
          var urto = null;
          G.appuntamenti(dt, dt).forEach(function (x) {
            if (x.e === app || x.e.con !== con) return;
            var a0 = +x.e.d.slice(11, 13) + +x.e.d.slice(14, 16) / 60, a1 = a0 + (x.e.dur || 45) / 60;
            if (h0 < a1 && h0 + dur / 60 > a0) urto = x;
          });
          if (urto && !f.getAttribute("data-ok-urto")) { f.setAttribute("data-ok-urto", "1"); return errore(el(f, "ora"), "A quell'ora " + con + " ha già " + urto.c.nome + " (" + fOra(urto.e.d) + "). Premi di nuovo per tenerlo lo stesso."); }
        }
        if (modifica) {
          var prima = app.d; app.d = quando2; app.t = t; app.dur = dur; app.con = con;
          G.log("Spostato l'appuntamento di " + cli.nome, "Agenda", fDataOra(prima) + " → " + fDataOra(quando2));
        } else {
          cli.st.unshift({ id: G.id("s"), tipo: tp, d: quando2, t: t, dur: tp === "appuntamento" ? dur : null, con: tp === "appuntamento" ? con : null });
          cli.st.sort(function (a, b) { return a.d < b.d ? 1 : -1; });
          G.log(tp === "appuntamento" ? "Fissato un appuntamento con " + cli.nome : "Registrato: " + TIPI[tp].toLowerCase() + " con " + cli.nome, tp === "appuntamento" ? "Agenda" : "CRM", fDataOra(quando2));
        }
        G.salva(); NX.toast(modifica ? "Appuntamento spostato." : tp === "appuntamento" ? "Appuntamento fissato: " + fDataOra(quando2) + "." : "Registrato nello storico.");
        if (dopo) dopo(); X.ridisegna(); rifaiSchede();
        return true;
      }
    });
  }
  function allega(c, file, dopo) {
    if (!file) return;
    if (file.size > 1024 * 1024) { NX.toast("Il file è più grande di 1 MB: nella demo il limite è 1 MB.", "no"); return; }
    var r = new FileReader();
    r.onload = function () {
      var nome = String(file.name || "documento").replace(/[\\/:*?"<>|]+/g, "-").slice(0, 80);
      var tipo = /fattur/i.test(nome) ? "Fattura" : /contratt/i.test(nome) ? "Contratto" : /\.pdf$/i.test(nome) ? "PDF" : /\.(jpe?g|png|webp|heic)$/i.test(nome) ? "Immagine" : "Documento";
      c.doc.unshift({ id: G.id("d"), nome: nome, tipo: tipo, d: oggiS(), kb: Math.max(1, Math.round(file.size / 1024)), mime: String(file.type || "application/octet-stream"), dati: String(r.result) });
      G.log("Allegato «" + nome + "» alla scheda di " + c.nome, "Documenti", Math.max(1, Math.round(file.size / 1024)) + " kB");
      if (G.salva()) NX.toast("Documento allegato."); else c.doc.shift();
      if (dopo) dopo();
      if (/archivio/.test(X.vistaId() || "")) X.ridisegna();
    };
    r.onerror = function () { NX.toast("Non riesco a leggere il file.", "no"); };
    r.readAsDataURL(file);
  }
  /* scarica un documento: quelli di esempio si generano in PDF, quelli caricati tornano come file (mai aperti nella pagina) */
  function scaricaDoc(cid, did) {
    var c = G.cliente(cid), dc = c && trovaIn(c.doc, did); if (!dc) return;
    var nomeFile = dc.dati ? dc.nome : U.slug(dc.nome + " " + c.nome) + ".pdf";
    if (dc.dati) {
      var parti = dc.dati.split(","), bin = atob(parti[1] || ""), b = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
      G.scaricaBlob(nomeFile, new Blob([b], { type: "application/octet-stream" }));
      NX.toast("Scaricato: " + dc.nome); return;
    }
    conPdf(function () { GPDF.scarica(nomeFile, pdfDocumento(c, dc)); NX.toast("Scaricato: " + nomeFile); });
  }
  function testata(p, titolo, sotto) {
    var n = X.n;
    p.rett(0, 0, p.W, 6, tinta());
    p.testo(48, 52, n.nome, { size: 15, bold: true });
    p.testo(48, 68, n.settore, { size: 10, col: [0.4, 0.4, 0.43] });
    p.testo(p.W - 48, 52, "Progetto dimostrativo · dati inventati", { size: 8.5, al: "dx", col: [0.55, 0.3, 0.1] });
    p.linea(48, 82, p.W - 48, 82);
    p.testo(48, 112, titolo, { size: 19, bold: true });
    if (sotto) p.testo(48, 130, sotto, { size: 10.5, col: [0.35, 0.35, 0.38] });
    return 156;
  }
  function tinta() {
    var h = String(X.n.tinta || "#336699").replace("#", ""); if (h.length === 3) h = h.replace(/./g, "$&$&");
    return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255];
  }
  function piedi(p, nota) {
    var tot = p.numero();
    for (var i = 0; i < tot; i++) { p.vai(i); p.linea(48, p.H - 46, p.W - 48, p.H - 46); p.testo(48, p.H - 32, nota, { size: 8, col: [0.45, 0.45, 0.48], max: p.W - 160 }); p.testo(p.W - 48, p.H - 32, "Pagina " + (i + 1) + " di " + tot, { size: 8, al: "dx", col: [0.45, 0.45, 0.48] }); }
  }
  function pdfDocumento(c, dc) {
    var p = GPDF.nuovo({ titolo: dc.nome + " · " + c.nome }), y = testata(p, dc.nome, c.nome + " · " + fData(dc.d, true));
    var par = function (t, o) { p.righe(t, p.W - 96, 11, o && o.bold).forEach(function (r) { p.testo(48, y, r, { size: 11, bold: o && o.bold }); y += 16; }); y += 6; };
    par("Documento di esempio generato dalla demo: nomi, importi e date sono inventati. Non ha valore legale né fiscale.", { bold: true });
    var I = X.n.incassi, voci = I ? I.voci.filter(function (v) { return U.norm(v[0]) === U.norm(c.nome); }) : [];
    if (dc.gen === "contratto") {
      par("Tra " + X.n.nome + " e " + c.nome + " si concorda quanto segue.");
      par("1. Oggetto. " + X.n.settore + ": i servizi descritti nella scheda del cliente" + (campi()[0] && c.x[campi()[0].k] ? " (" + c.x[campi()[0].k] + ")" : "") + ".");
      par("2. Durata. Dodici mesi dalla firma, con rinnovo tacito salvo disdetta scritta trenta giorni prima.");
      par("3. Compenso. Come da preventivo accettato; pagamento entro trenta giorni dalla data della fattura.");
      par("4. Dati personali. Trattati come descritto nell'informativa consegnata al cliente.");
      y += 20; p.testo(48, y, "Firma dello studio", { size: 10, col: [0.4, 0.4, 0.43] }); p.testo(330, y, "Firma del cliente", { size: 10, col: [0.4, 0.4, 0.43] }); y += 30; p.linea(48, y, 250, y); p.linea(330, y, p.W - 48, y);
    } else if (dc.gen === "privacy") {
      par("Informativa sul trattamento dei dati personali (esempio).");
      par("Titolare: " + X.n.nome + ". I dati servono solo per fornire il servizio richiesto e per gli obblighi di legge.");
      par("Si conservano per il tempo previsto dalla legge. Il cliente può chiedere di vederli, correggerli o cancellarli.");
      par("Firmata da " + c.nome + " il " + fData(dc.d, true) + ".");
    } else {
      par(dc.gen === "preventivo" ? "Preventivo per " + c.nome + "." : dc.nome + " di " + c.nome + ".");
      var righe = voci.length ? voci.map(function (v) { return [v[1], Math.round(v[2] * 100)]; }) : [["Servizio come da accordi", 48000], ["Spese di segreteria", 3500]];
      y += 4; p.rett(48, y - 12, p.W - 96, 20); p.testo(56, y + 2, "Voce", { size: 10, bold: true }); p.testo(p.W - 56, y + 2, "Importo", { size: 10, bold: true, al: "dx" }); y += 24;
      var tot = 0;
      righe.forEach(function (r) { p.testo(56, y, r[0], { size: 10.5, max: 360 }); p.testo(p.W - 56, y, G.eur(r[1]), { size: 10.5, al: "dx" }); tot += r[1]; y += 18; });
      p.linea(48, y - 6, p.W - 48, y - 6); p.testo(56, y + 8, "Totale", { size: 11, bold: true }); p.testo(p.W - 56, y + 8, G.eur(tot), { size: 11, bold: true, al: "dx" }); y += 30;
      par(dc.gen === "preventivo" ? "Valido trenta giorni. Prezzi di esempio." : "Documento di esempio: non è una fattura elettronica e non va trasmesso.");
    }
    piedi(p, "Generato dalla demo del gestionale · " + X.n.nome + " è un'attività inventata.");
    return p.fine();
  }

  /* ====================================================================
     AGENDA (giorno e settimana) dagli appuntamenti del CRM
     ==================================================================== */
  var AG = { modo: "giorno", data: null };
  function lunedi(s) { var x = U.dd(s), g = x.getDay(); return U.ds(U.piuGiorni(x, g === 0 ? -6 : 1 - g)); }
  function hh(x) { var h = Math.floor(x), m = Math.round((x - h) * 60); return h + ":" + U.p2(m); }
  G.R.gagenda = function () {
    var RS = G.risorse(), data = AG.data || oggiS(), giorni, ris, evs;
    if (AG.modo === "settimana") {
      var l = lunedi(data); giorni = []; for (var i = 0; i < 7; i++) giorni.push(U.ds(U.piuGiorni(U.dd(l), i)));
      evs = G.appuntamenti(giorni[0], giorni[6]);
      if (!evs.some(function (x) { return U.dd(x.e.d).getDay() === 0; })) giorni = giorni.slice(0, 6);
      ris = giorni.map(function (g) { var x = U.dd(g); return GIORNI[x.getDay()].slice(0, 3) + " " + x.getDate(); });
    } else { giorni = [data]; evs = G.appuntamenti(data, data); ris = RS.ris; }
    var da = Math.floor(RS.da), a = Math.ceil(RS.a);
    evs.forEach(function (x) { var h0 = +x.e.d.slice(11, 13), h1 = h0 + (x.e.dur || 45) / 60 + +x.e.d.slice(14, 16) / 60; if (h0 < da) da = h0; if (h1 > a) a = Math.ceil(h1); });
    var H = 54, assi = "";
    for (var o = da; o <= a; o++) assi += '<span class="g-ag-ora" style="top:' + (o - da) * H + 'px">' + o + ":00</span>";
    var adesso = G.adesso(), ORA = adesso.getHours() + adesso.getMinutes() / 60;
    var colAdesso = AG.modo === "settimana" ? giorni.indexOf(oggiS()) : (data === oggiS() ? 0 : -1);
    var tit = AG.modo === "settimana" ? "Settimana dal " + fData(giorni[0]) + " al " + fData(giorni[giorni.length - 1]) : maiusc(giornoLungo(data)) + (data === oggiS() ? " · oggi" : "");
    var h = '<div class="g-agb"><div class="nx-seg" data-gseg="ag-modo" role="group" aria-label="Vista dell\'agenda"><button type="button" data-v="giorno" aria-pressed="' + (AG.modo === "giorno") + '">Giorno</button><button type="button" data-v="settimana" aria-pressed="' + (AG.modo === "settimana") + '">Settimana</button></div>' +
      '<div class="g-agb-nav"><button type="button" class="nx-btn ico" data-gz="ag-prec" aria-label="' + (AG.modo === "settimana" ? "Settimana prima" : "Giorno prima") + '">' + ic("sx") + '</button><button type="button" class="nx-btn g-mini" data-gz="ag-oggi">Oggi</button><button type="button" class="nx-btn ico" data-gz="ag-succ" aria-label="' + (AG.modo === "settimana" ? "Settimana dopo" : "Giorno dopo") + '">' + ic("dx") + "</button></div>" +
      '<h2 class="g-agb-t" aria-live="polite">' + esc(tit) + '</h2><button type="button" class="nx-btn p g-mini" data-gz="ag-nuovo">' + ic("piu") + "<span>Appuntamento</span></button></div>";
    h += '<div class="g-ag" style="--ris:' + ris.length + '"><div class="g-ag-in"><div class="g-ag-t"><span></span>' + ris.map(function (r, i) { return "<b" + (AG.modo === "settimana" && giorni[i] === oggiS() ? ' class="og"' : "") + ">" + esc(r) + "</b>"; }).join("") + "</div>" +
      '<div class="g-ag-c" style="height:' + (a - da) * H + 'px"><div class="g-ag-assi">' + assi + "</div>" +
      ris.map(function (r, ri) {
        var mie = evs.filter(function (x) { return AG.modo === "settimana" ? x.e.d.slice(0, 10) === giorni[ri] : x.e.con === r || (ri === 0 && RS.ris.indexOf(x.e.con) < 0); });
        return '<div class="g-ag-col">' + mie.map(function (x) {
          var e = x.e, h0 = +e.d.slice(11, 13) + +e.d.slice(14, 16) / 60, du = (e.dur || 45) / 60, pass = e.d <= U.dts(adesso);
          return '<button type="button" class="g-ag-ev ' + (pass ? "ok" : "x") + (du <= .75 ? " corto" : "") + '" data-gz="ag-ev" data-c="' + esc(x.c.id) + '" data-id="' + esc(e.id) + '" style="top:' + (h0 - da) * H + "px;height:" + (du * H - 3) + 'px"><b>' + esc(x.c.nome) + "</b><small>" + hh(h0) + " · " + esc(AG.modo === "settimana" && e.con !== "Agenda" ? e.con : e.t) + "</small></button>";
        }).join("") + "</div>";
      }).join("") + (colAdesso >= 0 && ORA >= da && ORA <= a ? '<i class="g-ag-ora-ora" style="top:' + (ORA - da) * H + 'px" aria-hidden="true"></i>' : "") + "</div></div></div>";
    /* elenco leggibile anche sul telefono */
    h += '<h3 class="g-h3 g-ag-lt">' + (evs.length ? evs.length + (evs.length === 1 ? " appuntamento" : " appuntamenti") : "Nessun appuntamento") + "</h3>";
    if (evs.length) h += '<ol class="g-lista g-ag-lista">' + evs.map(function (x) {
      var pass = x.e.d <= U.dts(adesso);
      return '<li class="' + (pass ? "fatto" : "") + '"><time class="nx-num">' + esc(AG.modo === "settimana" ? GIORNI[U.dd(x.e.d).getDay()].slice(0, 3) + " " + fOra(x.e.d) : fOra(x.e.d)) + '</time><i class="g-dot" aria-hidden="true"></i><div class="g-l-tx"><b>' + esc(x.c.nome) + "</b><small>" + esc(x.e.t) + (x.e.con && x.e.con !== "Agenda" ? " · " + esc(x.e.con) : "") + " · " + (x.e.dur || 45) + ' min</small></div><button type="button" class="nx-btn t g-mini" data-gz="ag-ev" data-c="' + esc(x.c.id) + '" data-id="' + esc(x.e.id) + '">Apri</button></li>';
    }).join("") + "</ol>";
    else h += '<p class="g-vuoto">' + (AG.modo === "settimana" ? "Settimana libera." : "Giornata libera.") + " Gli appuntamenti si fissano da qui o dalla scheda del " + esc(sing()) + ".</p>";
    return h;
  };
  function apriAppuntamento(cid, id) {
    var c = G.cliente(cid), e = c && trovaIn(c.st, id); if (!e) return;
    var pass = e.d <= U.dts(G.adesso());
    var f = NX.foglio.apri({
      titolo: c.nome,
      html: '<ul class="nx-lista"><li><div class="nx-cella"><span class="nx-c-tx"><small style="margin:0">Quando</small><b>' + esc(maiusc(giornoLungo(e.d)) + ", " + fOra(e.d)) + " · " + (e.dur || 45) + ' minuti</b></span></div></li>' +
        (e.con && e.con !== "Agenda" ? '<li><div class="nx-cella"><span class="nx-c-tx"><small style="margin:0">Con</small><b>' + esc(e.con) + "</b></span></div></li>" : "") +
        '<li><div class="nx-cella"><span class="nx-c-tx"><small style="margin:0">Note</small><b>' + esc(e.t) + "</b></span></div></li>" +
        (c.tel ? '<li><a class="nx-cella" href="tel:' + esc(String(c.tel).replace(/[^\d+]/g, "")) + '"><span class="nx-c-tx"><small style="margin:0">Telefono</small><b>' + esc(c.tel) + "</b></span></a></li>" : "") + "</ul>" +
        (pass ? '<p class="g-vuoto">Appuntamento già passato: resta nello storico del ' + esc(sing()) + ".</p>" : ""),
      piede: '<button type="button" class="nx-btn g-ap-sch">Apri la scheda</button>' + (pass ? "" : '<button type="button" class="nx-btn p g-ap-sp">Sposta o togli</button>')
    });
    f.querySelector(".g-ap-sch").addEventListener("click", function () { NX.foglio.chiudi(f); setTimeout(function () { apriScheda(c.id); }, 60); });
    var sp = f.querySelector(".g-ap-sp");
    if (sp) sp.addEventListener("click", function () { NX.foglio.chiudi(f); setTimeout(function () { moduloContatto(c, e, null); }, 60); });
  }

  /* ====================================================================
     BILANCIO E STORICO DEL MESE
     ==================================================================== */
  var BI = { k: null, filtro: "tutti", tutti: false, storico: "mesi" };
  function pct(a, b) { return b ? (a - b) / Math.abs(b) * 100 : null; }
  /* confronto onesto: sempre la differenza in euro; la percentuale solo se la base è di almeno 1.000 € e la variazione sotto il 100% */
  function confronto(ora, prima, giuMeglio, etichetta) {
    if (prima == null) return '<small class="g-cf0">' + esc(etichetta) + ": nessun dato</small>";
    var dif = ora - prima, p = pct(ora, prima), bene = giuMeglio ? dif < 0 : dif > 0;
    var cl = dif === 0 ? "pari" : bene ? "bene" : "male";
    var perc = p != null && Math.abs(prima) >= 100000 && Math.abs(p) < 100 ? " (" + (p >= 0 ? "+" : "−") + Math.abs(p).toFixed(Math.abs(p) < 10 ? 1 : 0).replace(".", ",") + "%)" : "";
    return '<small><span class="g-var ' + cl + '">' + (dif === 0 ? "=" : (dif > 0 ? "+" : "−") + esc(G.eur(Math.abs(dif)))) + "</span>" + esc(perc) + " " + esc(etichetta) + "</small>";
  }
  function etichettaPrima(b) { return "su " + U.ymLab(U.ymAdd(b.k, -1)).split(" ")[0] + (b.corrente ? " (stessi giorni)" : ""); }
  function etichettaAnno(b) { return "su " + U.ymLab(U.ymAdd(b.k, -12)) + (b.corrente ? " (stessi giorni)" : ""); }
  G.vistaBilancio = function () {
    var mesi = G.mesiDati(), cur = G.meseCorrente();
    if (!BI.k || mesi.indexOf(BI.k) < 0) BI.k = cur;
    var b = G.bilancio(BI.k);
    var bl = [{ t: "gbil-testa", pieno: true, b: b, mesi: mesi }, { t: "gbil-kpi", pieno: true, b: b }];
    /* grafico: entrate e uscite degli ultimi 12 mesi fino al mese scelto */
    var x = [], xl = [], se = [], su = [];
    for (var i = 11; i >= 0; i--) {
      var k = U.ymAdd(BI.k, -i); if (mesi.indexOf(k) < 0 && k !== cur) continue;
      var s = G.somme(k);
      x.push(G.MESI[+k.slice(5) - 1] + (k === cur ? "*" : "")); xl.push(U.ymLab(k) + (k === cur ? " (in corso)" : ""));
      se.push(Math.round(s.E / 100)); su.push(Math.round(s.U / 100));
    }
    if (x.length > 1) bl.push({ t: "colonne", w: "l", h: "Entrate e uscite, mese per mese", u: "€", x: x, xl: xl, asse: "Mese", esporta: "entrate-uscite-12-mesi.csv", s: [{ n: "Entrate", v: se, c: "t" }, { n: "Uscite", v: su, c: "p" }] });
    bl.push({ t: "gbil-obiettivo", w: "s", b: b });
    bl.push({ t: "gbil-cat", w: "m", b: b, tipo: "e" });
    bl.push({ t: "gbil-cat", w: "m", b: b, tipo: "u" });
    bl.push({ t: "gbil-aperti", w: "m", b: b });
    bl.push({ t: "gbil-clienti", w: "m", b: b });
    bl.push({ t: "gbil-mov", w: "f", b: b });
    bl.push({ t: "gbil-storico", w: "f", b: b, mesi: mesi });
    return bl;
  };
  G.R["gbil-testa"] = function (bl) {
    var b = bl.b, mesi = bl.mesi.slice().reverse(), i = bl.mesi.indexOf(b.k);
    var stato = b.corrente ? "Mese in corso: numeri fino a " + giornoLungo(b.oggiS) + ". Il mese non è completo e si chiude da solo il 1° " + U.ymLab(U.ymAdd(b.k, 1)) + "."
      : "Mese chiuso in automatico il 1° " + U.ymLab(U.ymAdd(b.k, 1)) + ": i numeri non cambiano più.";
    return '<div class="g-bil-t"><div class="g-bil-nav"><button type="button" class="nx-btn ico" data-gz="bil-prec" aria-label="Mese prima"' + (i <= 0 ? " disabled" : "") + ">" + ic("sx") + "</button>" +
      '<label class="g-sel"><span class="nx-sr">Mese del bilancio</span><select class="g-bil-sel">' + mesi.map(function (k) { return '<option value="' + k + '"' + (k === b.k ? " selected" : "") + ">" + esc(maiusc(U.ymLab(k))) + (k === G.meseCorrente() ? " · in corso" : "") + "</option>"; }).join("") + "</select></label>" +
      '<button type="button" class="nx-btn ico" data-gz="bil-succ" aria-label="Mese dopo"' + (i >= bl.mesi.length - 1 ? " disabled" : "") + ">" + ic("dx") + "</button></div>" +
      '<div class="g-bil-az"><button type="button" class="nx-btn g-mini" data-gz="bil-pdf">' + ic("giu") + '<span>PDF</span></button><button type="button" class="nx-btn g-mini" data-gz="bil-csv">' + ic("giu") + "<span>CSV</span></button>" +
      (b.corrente ? '<button type="button" class="nx-btn p g-mini" data-gz="bil-nuovo">' + ic("piu") + "<span>Movimento</span></button>" : "") + "</div></div>" +
      '<p class="g-bil-nota"><b>Bilancio di gestione</b>, per capire come va l\'attività: non è il bilancio d\'esercizio né un documento fiscale. Conta solo i movimenti registrati (incassi e pagamenti fatti davvero).</p>' +
      '<p class="g-bil-stato ' + (b.corrente ? "corr" : "chiuso") + '">' + esc(stato) + (b.chiusura && Math.abs(b.chiusura.M - b.M) > 0 ? " Attenzione: i movimenti non tornano con la chiusura." : "") + "</p>";
  };
  G.R["gbil-kpi"] = function (bl) {
    var b = bl.b, pr = b.prima, an = b.anno, marg = b.E ? Math.round(b.M / b.E * 1000) / 10 : 0;
    function k(l, v, chiave, giu, nota) {
      return '<div class="g-k g-cf"><span>' + esc(l) + '</span><b class="nx-num" data-tot="' + chiave + '">' + esc(G.eur(v)) + "</b>" + (nota ? "<small>" + esc(nota) + "</small>" : "") +
        confronto(v, pr ? pr[chiave] : null, giu, etichettaPrima(b)) + confronto(v, an ? an[chiave] : null, giu, etichettaAnno(b)) + "</div>";
    }
    return '<div class="g-kpi n3">' + k("Entrate", b.E, "E", false, b.n + " movimenti") + k("Uscite", b.U, "U", true, "") + k("Margine", b.M, "M", false, b.E ? "il " + String(marg).replace(".", ",") + "% delle entrate" : "") + "</div>";
  };
  G.R["gbil-obiettivo"] = function (bl) {
    var b = bl.b, ob = b.obiettivo;
    var h = '<div class="g-bh"><h2>Obiettivo del mese</h2></div>';
    if (!ob) h += '<p class="g-vuoto">' + (b.corrente ? "Nessun obiettivo impostato." : "Per questo mese non era stato impostato un obiettivo.") + "</p>";
    else {
      var p = Math.round(b.E / ob * 100), manca = ob - b.E;
      h += '<p class="g-ob-n"><b class="nx-num">' + esc(G.eur(b.E, true)) + "</b> su " + esc(G.eur(ob, true)) + '</p><span class="g-tr" role="progressbar" aria-valuenow="' + Math.min(100, p) + '" aria-valuemin="0" aria-valuemax="100" aria-label="Obiettivo raggiunto al ' + p + '%"><i style="--w:' + Math.min(100, p) + '%"></i></span>' +
        '<p class="g-ob-t">' + (manca > 0 ? "Mancano " + esc(G.eur(manca)) + (b.corrente ? " · siamo al " + p + "%" : " · non raggiunto") : "Raggiunto: " + esc(G.eur(-manca)) + " oltre l'obiettivo") + "</p>";
    }
    if (b.corrente) h += '<div class="g-ob-f"><label class="nx-campo"><span>' + (ob ? "Cambia l'obiettivo di entrate" : "Imposta un obiettivo di entrate") + '</span><input class="g-ob-in" inputmode="decimal" placeholder="Es. 30.000" value="' + (ob ? esc(String(Math.round(ob / 100))) : "") + '" autocomplete="off"></label><button type="button" class="nx-btn" data-gz="bil-ob">Salva</button>' + (ob ? '<button type="button" class="nx-btn t" data-gz="bil-ob-via">Togli</button>' : "") + "</div>";
    return h;
  };
  G.R["gbil-cat"] = function (bl) {
    var b = bl.b, e = bl.tipo === "e", m = e ? b.ent : b.usc, tot = e ? b.E : b.U, pm = b.prima ? (e ? b.prima.ent : b.prima.usc) : null;
    var l = Object.keys(m).map(function (c) { return [c, m[c]]; }).sort(function (a, x) { return x[1] - a[1]; });
    var h = '<div class="g-bh"><h2>' + (e ? "Entrate per servizio" : "Uscite per categoria") + "</h2></div>";
    if (!l.length) return h + '<p class="g-vuoto">Nessun movimento.</p>';
    h += '<table class="g-bt"><thead><tr><th>' + (e ? "Servizio" : "Categoria") + '</th><th class="n">Importo</th><th class="n">Quota</th>' + (pm ? '<th class="n g-nasc">' + esc(etichettaPrima(b).replace(/^su /, "")) + "</th>" : "") + "</tr></thead><tbody>" +
      l.map(function (r, i) {
        var q = tot ? Math.round(r[1] / tot * 1000) / 10 : 0, pv = pm ? pm[r[0]] || 0 : null;
        var tag = e && l.length > 2 ? (i === 0 ? ' <span class="nx-pill ok">rende di più</span>' : i === l.length - 1 ? ' <span class="nx-pill">rende di meno</span>' : "") : "";
        return "<tr><td>" + esc(r[0]) + tag + '</td><td class="n nx-num">' + esc(G.eur(r[1])) + '</td><td class="n">' + String(q).replace(".", ",") + "%</td>" + (pm ? '<td class="n g-nasc">' + esc(G.eur(pv)) + "</td>" : "") + "</tr>";
      }).join("") + '</tbody><tfoot><tr><td>Totale</td><td class="n nx-num" data-somma="' + (e ? "E" : "U") + '">' + esc(G.eur(somma(l.map(function (r) { return r[1]; })))) + '</td><td class="n">100%</td>' + (pm ? '<td class="n g-nasc">' + esc(G.eur(e ? b.prima.E : b.prima.U)) + "</td>" : "") + "</tr></tfoot></table>";
    return h;
  };
  function somma(a) { return a.reduce(function (t, x) { return t + x; }, 0); }
  G.R["gbil-aperti"] = function (bl) {
    var b = bl.b;
    var h = '<div class="g-bh"><h2>Da incassare e in scadenza</h2></div>';
    if (!b.corrente) return h + '<p class="g-vuoto">Gli incassi aperti e i pagamenti in scadenza si vedono nel mese in corso.</p>';
    function riga(m, inc) {
      var sc = (m.scad || m.d) < b.oggiS, dif = U.giorniTra(b.oggiS, m.scad || m.d);
      return '<li class="' + (sc ? "urg" : dif <= 3 ? "vicina" : "") + '"><div class="g-l-tx"><b>' + esc(m.cli || m.voce) + "</b><small>" + esc(m.cli ? m.voce : m.cat) + " · " + (sc ? "scaduto da " + (-dif) + (dif === -1 ? " giorno" : " giorni") : dif === 0 ? "scade oggi" : "scade il " + esc(fData(m.scad || m.d))) + '</small></div><em class="nx-num">' + esc(G.eur(m.c)) + '</em><button type="button" class="nx-btn t g-mini" data-gz="bil-paga" data-id="' + esc(m.id) + '">' + (inc ? "Incassato" : "Pagato") + "</button></li>";
    }
    var ti = somma(b.daInc.map(function (m) { return m.c; })), tu = somma(b.inScad.map(function (m) { return m.c; }));
    h += '<h3 class="g-h3">Da incassare <em>' + esc(G.eur(ti)) + (b.scaduti.length ? " · " + b.scaduti.length + " scadut" + (b.scaduti.length === 1 ? "o" : "i") : "") + "</em></h3>" + (b.daInc.length ? '<ul class="g-aperti">' + b.daInc.map(function (m) { return riga(m, true); }).join("") + "</ul>" : '<p class="g-vuoto">Niente da incassare.</p>');
    h += '<h3 class="g-h3">Pagamenti nei prossimi 30 giorni <em>' + esc(G.eur(tu)) + "</em></h3>" + (b.inScad.length ? '<ul class="g-aperti">' + b.inScad.map(function (m) { return riga(m, false); }).join("") + "</ul>" : '<p class="g-vuoto">Nessun pagamento in scadenza.</p>');
    return h;
  };
  G.R["gbil-clienti"] = function (bl) {
    var b = bl.b, c = b.cli, s = G.soglia();
    function gr(l, tit, nota) { return '<li><b class="nx-num">' + l.length + "</b><div><span>" + tit + "</span><small>" + (l.length ? esc(l.slice(0, 4).map(function (x) { return x.nome; }).join(", ") + (l.length > 4 ? " e altri " + (l.length - 4) : "")) : esc(nota)) + "</small></div></li>"; }
    return '<div class="g-bh"><h2>' + esc(maiusc(plur())) + " del mese</h2></div><ul class=\"g-cli\">" + gr(c.nuovi, "nuovi", "nessuno") + gr(c.tornati, "tornati dopo più di " + s + " giorni", "nessuno") + gr(c.persi, "persi: non si fanno vivi da " + s + " giorni", "nessuno") + "</ul>" +
      '<p class="g-ia-n">Persi e tornati si contano dallo storico del CRM e dagli incassi a nome del ' + esc(sing()) + ". Soglia: " + s + " giorni.</p>";
  };
  G.R["gbil-mov"] = function (bl) {
    var b = bl.b, f = BI.filtro;
    var l = b.movs.filter(function (m) { return f === "tutti" || m.t === f; }).slice().reverse();
    var vis = BI.tutti ? l : l.slice(0, 30);
    var se = somma(b.movs.filter(function (m) { return m.t === "e"; }).map(function (m) { return m.c; })), su = somma(b.movs.filter(function (m) { return m.t === "u"; }).map(function (m) { return m.c; }));
    var h = '<div class="g-bh"><h2>Movimenti del mese</h2><div class="nx-chips" role="group" aria-label="Filtra i movimenti">' + [["tutti", "Tutti", b.movs.length], ["e", "Entrate", b.movs.filter(function (m) { return m.t === "e"; }).length], ["u", "Uscite", b.movs.filter(function (m) { return m.t === "u"; }).length]].map(function (x) {
      return '<button type="button" class="nx-chip" data-gz="bil-filtro" data-f="' + x[0] + '" aria-pressed="' + (f === x[0]) + '">' + x[1] + "<em>" + x[2] + "</em></button>";
    }).join("") + "</div></div>";
    if (!l.length) return h + '<p class="g-vuoto">Nessun movimento registrato.</p>';
    h += '<div class="g-tw"><table class="g-bt g-movt"><thead><tr><th>Data</th><th>Voce</th><th class="g-nasc">Categoria</th><th class="n">Importo</th>' + (b.corrente ? '<th><span class="nx-sr">Azione</span></th>' : "") + "</tr></thead><tbody>" +
      vis.map(function (m) {
        return '<tr class="' + m.t + '"><td>' + esc(fData(m.d)) + "</td><td><b>" + esc(m.voce) + "</b>" + (m.cli ? "<small>" + esc(m.cli) + "</small>" : "") + '<small class="g-sol-str">' + esc(m.cat) + '</small></td><td class="g-nasc">' + esc(m.cat) + '</td><td class="n nx-num ' + (m.t === "e" ? "pos" : "neg") + '" data-mov="' + m.t + '" data-c="' + m.c + '">' + (m.t === "e" ? "+" : "−") + esc(G.eur(m.c)) + "</td>" +
          (b.corrente ? '<td class="g-az">' + (m.es ? "" : '<button type="button" class="nx-btn ico t g-x" data-gz="bil-del" data-id="' + esc(m.id) + '" aria-label="Elimina il movimento: ' + esc(m.voce) + '">' + ic("cestino") + "</button>") + "</td>" : "") + "</tr>";
      }).join("") + "</tbody></table></div>";
    if (l.length > vis.length) h += '<button type="button" class="nx-btn t g-mini g-tutti" data-gz="bil-tutti">Mostra tutti i ' + l.length + " movimenti</button>";
    h += '<p class="g-somma">Somma dei movimenti: entrate <b class="nx-num" data-somma-mov="E">' + esc(G.eur(se)) + '</b> · uscite <b class="nx-num" data-somma-mov="U">' + esc(G.eur(su)) + '</b> · margine <b class="nx-num" data-somma-mov="M">' + esc(G.eur(se - su)) + "</b>" + (se === b.E && su === b.U ? " · tornano con il riepilogo" : " · NON tornano con il riepilogo") + ".</p>";
    if (b.corrente) h += '<p class="g-ia-n">I movimenti di esempio non si eliminano; quelli che aggiungi tu sì, finché il mese è aperto.</p>';
    return h;
  };
  G.R["gbil-storico"] = function (bl) {
    var S = G.stato(), cur = G.meseCorrente();
    var mesi = bl.mesi.slice().reverse();
    var h = '<div class="g-bh"><h2>Storico</h2><div class="nx-seg" data-gseg="bil-storico" role="group" aria-label="Storico"><button type="button" data-v="mesi" aria-pressed="' + (BI.storico === "mesi") + '">Mese per mese</button><button type="button" data-v="anni" aria-pressed="' + (BI.storico === "anni") + '">Anno per anno</button></div></div>';
    function val(k) { var c = S.chiusure[k]; if (c) return c; var s = G.somme(k); return { E: s.E, U: s.U, M: s.M, corrente: true }; }
    if (BI.storico === "anni") {
      var anni = {}; mesi.forEach(function (k) { var y = k.slice(0, 4), v = val(k); anni[y] = anni[y] || { E: 0, U: 0, M: 0, n: 0, parz: false }; anni[y].E += v.E; anni[y].U += v.U; anni[y].M += v.M; anni[y].n++; if (k === cur) anni[y].parz = true; });
      var ys = Object.keys(anni).sort().reverse();
      h += '<div class="g-tw"><table class="g-bt"><thead><tr><th>Anno</th><th class="n">Entrate</th><th class="n">Uscite</th><th class="n">Margine</th><th class="n g-nasc">Mesi</th></tr></thead><tbody>' + ys.map(function (y) {
        var a = anni[y];
        return "<tr><td><b>" + y + "</b>" + (a.parz ? "<small>in corso</small>" : a.n < 12 ? "<small>" + a.n + " mesi registrati</small>" : "") + '</td><td class="n nx-num">' + esc(G.eur(a.E, true)) + '</td><td class="n nx-num">' + esc(G.eur(a.U, true)) + '</td><td class="n nx-num">' + esc(G.eur(a.M, true)) + '</td><td class="n g-nasc">' + a.n + "</td></tr>";
      }).join("") + "</tbody></table></div><p class=\"g-ia-n\">Ogni anno somma i mesi chiusi; l'anno in corso comprende il mese non ancora finito.</p>";
      return h;
    }
    h += '<div class="g-tw"><table class="g-bt"><thead><tr><th>Mese</th><th class="n">Entrate</th><th class="n">Uscite</th><th class="n">Margine</th><th class="n g-nasc">Anno prima</th><th><span class="nx-sr">Apri</span></th></tr></thead><tbody>' + mesi.map(function (k) {
      var v = val(k), a = S.chiusure[U.ymAdd(k, -12)];
      return '<tr class="' + (k === BI.k ? "sel" : "") + '"><td><b>' + esc(maiusc(U.ymLab(k))) + "</b><small>" + (k === cur ? "in corso" : "chiuso il 1° " + esc(U.ymLab(U.ymAdd(k, 1)))) + '</small></td><td class="n nx-num">' + esc(G.eur(v.E, true)) + '</td><td class="n nx-num">' + esc(G.eur(v.U, true)) + '</td><td class="n nx-num">' + esc(G.eur(v.M, true)) + '</td><td class="n g-nasc">' + (a ? esc(G.eur(a.M, true)) : "—") + '</td><td class="g-az"><button type="button" class="nx-btn t g-mini" data-gz="bil-apri" data-k="' + k + '"' + (k === BI.k ? ' aria-current="true"' : "") + ">Apri</button></td></tr>";
    }).join("") + "</tbody></table></div>";
    return h;
  };
  function bilancioCsv() {
    var b = G.bilancio(BI.k), n = X.n;
    var r = [["Bilancio di gestione", n.nome], ["Mese", U.ymLab(b.k)], ["Stato", b.corrente ? "in corso, dati fino al " + fData(b.oggiS, true) : "chiuso il 1° " + U.ymLab(U.ymAdd(b.k, 1))], ["Nota", "Bilancio di gestione con dati inventati: non è il bilancio d'esercizio né un documento fiscale"], [],
      ["Riepilogo", "Euro"], ["Entrate", b.E / 100], ["Uscite", b.U / 100], ["Margine", b.M / 100], []];
    r.push(["Entrate per servizio", "Euro"]); Object.keys(b.ent).forEach(function (c) { r.push([c, b.ent[c] / 100]); }); r.push([]);
    r.push(["Uscite per categoria", "Euro"]); Object.keys(b.usc).forEach(function (c) { r.push([c, b.usc[c] / 100]); }); r.push([]);
    r.push(["Data", "Tipo", "Voce", "Cliente", "Categoria", "Importo (euro)"]);
    b.movs.forEach(function (m) { r.push([fData(m.d, true), m.t === "e" ? "Entrata" : "Uscita", m.voce, m.cli || "", m.cat, m.c / 100]); });
    G.scarica("bilancio-" + X.k + "-" + b.k + ".csv", r);
    G.log("Esportato in CSV il bilancio di " + U.ymLab(b.k), "Bilancio", ""); G.salva();
    NX.toast("Bilancio di " + U.ymLab(b.k) + " esportato in CSV.");
  }
  function bilancioPdf() {
    var b = G.bilancio(BI.k);
    conPdf(function () {
      var p = GPDF.nuovo({ titolo: "Bilancio di gestione · " + U.ymLab(b.k) });
      var y = testata(p, "Bilancio di gestione · " + maiusc(U.ymLab(b.k)), b.corrente ? "Mese in corso: dati fino a " + giornoLungo(b.oggiS) + " (mese non completo)" : "Mese chiuso in automatico il 1° " + U.ymLab(U.ymAdd(b.k, 1)));
      var grigio = [0.4, 0.4, 0.43], X0 = 48, X1 = p.W - 48;
      function nuovaSe(h) { if (y + h > p.H - 70) { p.pagina(); y = 60; } }
      function tit(t) { nuovaSe(40); y += 10; p.testo(X0, y, t, { size: 12.5, bold: true }); y += 8; p.linea(X0, y, X1, y); y += 16; }
      function riga(a, v, o) { nuovaSe(18); o = o || {}; p.testo(X0 + (o.ind || 0), y, a, { size: 10.5, bold: o.bold, max: 330, col: o.col }); if (o.c3 != null) p.testo(X1 - 110, y, o.c3, { size: 10, al: "dx", col: grigio }); p.testo(X1, y, v, { size: 10.5, bold: o.bold, al: "dx" }); y += 17; }
      p.righe("Bilancio di gestione, per capire come va l'attività: non è il bilancio d'esercizio né un documento fiscale. Conta solo i movimenti registrati. Documento di esempio con dati inventati.", X1 - X0, 9.5).forEach(function (r) { p.testo(X0, y, r, { size: 9.5, col: grigio }); y += 13; });
      y += 6;
      tit("Riepilogo");
      riga("Entrate", G.eur(b.E), { bold: true }); riga("Uscite", G.eur(b.U), { bold: true }); riga("Margine", G.eur(b.M), { bold: true });
      function cf(l, o2, p2, g) { if (!p2) return; var dif = o2 - p2; riga(l, (dif >= 0 ? "+" : "−") + G.eur(Math.abs(dif)), { ind: 12, col: grigio }); }
      if (b.prima) { y += 4; riga("Confronto con " + U.ymLab(U.ymAdd(b.k, -1)) + (b.corrente ? " (stessi giorni)" : ""), "", { col: grigio }); cf("entrate", b.E, b.prima.E); cf("uscite", b.U, b.prima.U); cf("margine", b.M, b.prima.M); }
      if (b.anno) { y += 4; riga("Confronto con " + U.ymLab(U.ymAdd(b.k, -12)) + (b.corrente ? " (stessi giorni)" : ""), "", { col: grigio }); cf("entrate", b.E, b.anno.E); cf("uscite", b.U, b.anno.U); cf("margine", b.M, b.anno.M); }
      if (b.obiettivo) { y += 4; riga("Obiettivo di entrate", G.eur(b.obiettivo, true)); riga(b.E >= b.obiettivo ? "Raggiunto, oltre di" : "Mancano", G.eur(Math.abs(b.obiettivo - b.E)), { ind: 12 }); }
      tit("Entrate per servizio");
      Object.keys(b.ent).sort(function (a, c) { return b.ent[c] - b.ent[a]; }).forEach(function (c) { riga(c, G.eur(b.ent[c]), { c3: (b.E ? (Math.round(b.ent[c] / b.E * 1000) / 10).toString().replace(".", ",") : "0") + "%" }); });
      riga("Totale entrate", G.eur(b.E), { bold: true });
      tit("Uscite per categoria");
      Object.keys(b.usc).sort(function (a, c) { return b.usc[c] - b.usc[a]; }).forEach(function (c) { riga(c, G.eur(b.usc[c]), { c3: (b.U ? (Math.round(b.usc[c] / b.U * 1000) / 10).toString().replace(".", ",") : "0") + "%" }); });
      riga("Totale uscite", G.eur(b.U), { bold: true });
      if (b.corrente) {
        tit("Da incassare e in scadenza");
        b.daInc.forEach(function (m) { riga((m.cli ? m.cli + " · " : "") + m.voce, G.eur(m.c), { c3: ((m.scad || m.d) < b.oggiS ? "scaduto " : "scade ") + fData(m.scad || m.d) }); });
        if (!b.daInc.length) riga("Niente da incassare", "");
        b.inScad.forEach(function (m) { riga("Pagamento · " + m.voce, G.eur(m.c), { c3: "scade " + fData(m.scad || m.d) }); });
      }
      tit(maiusc(plur()) + " del mese");
      riga("Nuovi", String(b.cli.nuovi.length)); riga("Tornati dopo più di " + G.soglia() + " giorni", String(b.cli.tornati.length)); riga("Persi (nessun contatto da " + G.soglia() + " giorni)", String(b.cli.persi.length));
      tit("Movimenti del mese (" + b.movs.length + ")");
      b.movs.forEach(function (m) { riga(fData(m.d) + "  " + m.voce + (m.cli ? " · " + m.cli : ""), (m.t === "e" ? "+" : "−") + G.eur(m.c), { c3: m.cat }); });
      y += 4; nuovaSe(60); p.linea(X0, y - 8, X1, y - 8);
      riga("Somma delle entrate", G.eur(b.E), { bold: true }); riga("Somma delle uscite", G.eur(b.U), { bold: true }); riga("Margine", G.eur(b.M), { bold: true });
      piedi(p, "Bilancio di gestione, non fiscale · " + X.n.nome + " · dati inventati per la demo");
      GPDF.scarica("bilancio-" + X.k + "-" + b.k + ".pdf", p.fine());
      G.log("Esportato in PDF il bilancio di " + U.ymLab(b.k), "Bilancio", ""); G.salva();
      NX.toast("Bilancio di " + U.ymLab(b.k) + " scaricato in PDF.");
    });
  }
  function moduloMovimento() {
    var cats = { e: G.categorie("e"), u: G.categorie("u") };
    var clienti = G.clienti().slice().sort(function (a, b) { return a.nome.localeCompare(b.nome); });
    modulo({
      titolo: "Nuovo movimento", etichetta: "Registra", bozza: "movimento",
      html: '<div class="nx-campo"><span>Tipo</span>' + chipsSel("t", [["e", "Entrata"], ["u", "Uscita"]], "e") + "</div>" +
        '<div class="nx-campo"><span>Stato</span>' + chipsSel("st", [["ok", "Già incassato o pagato"], ["da", "Da incassare o da pagare"]], "ok") + "</div>" +
        '<div class="g-2col">' + campo("Importo in euro *", inp("c", "", ' inputmode="decimal" placeholder="Es. 1.250,00" maxlength="14"')) + campo("Data *", inp("d", oggiS(), ' type="date"')) + "</div>" +
        campo("Voce *", inp("voce", "", ' maxlength="80" placeholder="Es. Fattura n. 41, Affitto di dicembre"')) +
        campo("Categoria *", '<input data-b="cat" list="g-cat-l" maxlength="40" autocomplete="off" placeholder="Scegli o scrivi"><datalist id="g-cat-l">' + cats.e.concat(cats.u).map(function (c) { return '<option value="' + esc(c) + '">'; }).join("") + "</datalist>") +
        campo(maiusc(sing()) + " (facoltativo)", '<select data-b="cli"><option value="">Nessuno</option>' + clienti.map(function (c) { return '<option value="' + esc(c.nome) + '">' + esc(c.nome) + "</option>"; }).join("") + "</select>") +
        '<p class="g-ia-n">Il mese passato è chiuso: si registrano movimenti del mese in corso (già fatti fino a oggi) o da incassare e pagare da oggi in poi.</p>',
      dopo: function (f) { legaChips(f); },
      riempi: riempiChips,
      salva: function (f) {
        var t = val(f, "t") || "e", st = val(f, "st") || "ok", c = G.leggiImporto(val(f, "c")), dt = val(f, "d"), voce = val(f, "voce"), cat = val(f, "cat"), cur = G.meseCorrente(), oggi = oggiS();
        if (c == null || c <= 0) return errore(el(f, "c"), "Scrivi un importo valido, per esempio 1.250,00.");
        if (c > 100000000) return errore(el(f, "c"), "Importo troppo alto per un singolo movimento (massimo 1.000.000 €).");
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dt)) return errore(el(f, "d"), "Scegli una data valida.");
        if (st === "ok" && (dt.slice(0, 7) !== cur || dt > oggi)) return errore(el(f, "d"), dt.slice(0, 7) < cur ? "Quel mese è chiuso: registra il movimento con una data di " + U.ymLab(cur) + "." : "Un movimento già fatto non può essere nel futuro.");
        if (st === "da" && (dt < oggi || dt > U.ds(U.piuGiorni(X.oggi, 365)))) return errore(el(f, "d"), "Per un movimento da incassare o da pagare scegli una scadenza da oggi a un anno.");
        if (voce.length < 2) return errore(el(f, "voce"), "Scrivi la voce del movimento.");
        if (cat.length < 2) return errore(el(f, "cat"), "Scegli o scrivi una categoria.");
        G.aggiungiMovimento({ d: dt, t: t, cat: cat, voce: voce, cli: val(f, "cli"), c: c, st: st, scad: st === "da" ? dt : null });
        NX.toast((t === "e" ? "Entrata" : "Uscita") + " registrata: " + G.eur(c) + ".");
        X.ridisegna();
        return true;
      }
    });
  }

  /* ====================================================================
     DOCUMENTI di tutti i clienti
     ==================================================================== */
  var DOC = { q: "", tipo: "tutti" };
  function tuttiDoc() { var l = []; G.clienti().forEach(function (c) { c.doc.forEach(function (dc) { l.push({ c: c, dc: dc }); }); }); return l.sort(function (a, b) { return a.dc.d < b.dc.d ? 1 : -1; }); }
  G.R.gdoc = function () {
    var l = tuttiDoc(), tipi = {}; l.forEach(function (x) { tipi[x.dc.tipo] = (tipi[x.dc.tipo] || 0) + 1; });
    var h = '<div class="g-bh"><h2>Documenti per ' + esc(sing()) + '</h2><div class="g-bh-a"><button type="button" class="nx-btn p g-mini" data-gz="doc-nuovo">' + ic("su") + "<span>Allega</span></button></div></div>" +
      '<div class="g-tbar"><label class="nx-cerca g-dcerca">' + ic("lente") + '<input type="search" class="g-doc-q" value="' + esc(DOC.q) + '" placeholder="Cerca documento o ' + esc(sing()) + '" aria-label="Cerca tra i documenti"></label>' +
      '<div class="nx-chips" role="group" aria-label="Filtra per tipo">' + ["tutti"].concat(Object.keys(tipi).sort()).map(function (t) { return '<button type="button" class="nx-chip" data-gz="doc-tipo" data-f="' + esc(t) + '" aria-pressed="' + (DOC.tipo === t) + '">' + (t === "tutti" ? "Tutti" : esc(t)) + "<em>" + (t === "tutti" ? l.length : tipi[t]) + "</em></button>"; }).join("") + "</div></div>" +
      '<div class="g-doc-corpo">' + docCorpo() + "</div>" +
      '<p class="g-ia-n">I documenti si scaricano e non si aprono nella pagina. Quelli di esempio diventano un PDF con dati inventati; quelli che alleghi restano su questo dispositivo.</p>';
    return h;
  };
  function docCorpo() {
    var q = U.norm(DOC.q), l = tuttiDoc().filter(function (x) { return (DOC.tipo === "tutti" || x.dc.tipo === DOC.tipo) && (!q || U.norm(x.dc.nome + " " + x.c.nome + " " + x.dc.tipo).indexOf(q) >= 0); });
    if (!l.length) return NX.stato.vuoto("Nessun documento", q ? "Nessun documento contiene «" + DOC.q + "»." : "Allega il primo dalla scheda di un " + sing() + ".");
    return '<ul class="g-docs g-docs-tutti">' + l.map(function (x) { return voceDoc(x.dc, x.c, true); }).join("") + "</ul>";
  }
  function moduloDocumento() {
    var clienti = G.clienti().slice().sort(function (a, b) { return a.nome.localeCompare(b.nome); });
    var file = null;
    modulo({
      titolo: "Allega un documento", etichetta: "Allega",
      html: campo(maiusc(sing()) + " *", '<select data-b="cli"><option value="">Scegli…</option>' + clienti.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.nome) + "</option>"; }).join("") + "</select>") +
        campo("File *", '<input type="file" class="g-doc-file">', "Fino a 1 MB. Si scarica, non si apre nella pagina."),
      dopo: function (f) { f.querySelector(".g-doc-file").addEventListener("change", function () { file = this.files && this.files[0]; }); },
      salva: function (f) {
        var c = G.cliente(val(f, "cli"));
        if (!c) return errore(el(f, "cli"), "Scegli il " + sing() + ".");
        if (!file) return errore(f.querySelector(".g-doc-file"), "Scegli il file da allegare.");
        if (file.size > 1024 * 1024) return errore(f.querySelector(".g-doc-file"), "Il file è più grande di 1 MB.");
        allega(c, file, function () { X.ridisegna(); });
        return true;
      }
    });
  }

  /* ====================================================================
     REGISTRO DELLE MODIFICHE
     ==================================================================== */
  var REG = { dove: "tutti", q: "", tutti: false };
  G.R.greg = function () {
    var S = G.stato(), dove = {}; S.registro.forEach(function (r) { dove[r.dove] = (dove[r.dove] || 0) + 1; });
    return '<div class="g-bh"><h2>Chi ha cambiato cosa e quando</h2><div class="g-bh-a"><button type="button" class="nx-btn g-mini" data-gz="reg-esp" aria-label="Esporta il registro in CSV">' + ic("su") + "<span>Esporta</span></button></div></div>" +
      '<div class="g-tbar"><label class="nx-cerca g-dcerca">' + ic("lente") + '<input type="search" class="g-reg-q" value="' + esc(REG.q) + '" placeholder="Cerca nel registro" aria-label="Cerca nel registro"></label>' +
      '<div class="nx-chips" role="group" aria-label="Filtra per sezione">' + ["tutti"].concat(Object.keys(dove).filter(Boolean).sort()).map(function (t) { return '<button type="button" class="nx-chip" data-gz="reg-dove" data-f="' + esc(t) + '" aria-pressed="' + (REG.dove === t) + '">' + (t === "tutti" ? "Tutto" : esc(t)) + "<em>" + (t === "tutti" ? S.registro.length : dove[t]) + "</em></button>"; }).join("") + "</div></div>" +
      '<div class="g-reg-corpo">' + regCorpo() + "</div>" +
      '<p class="g-ia-n">Nella demo le modifiche sono firmate da un utente di esempio. Nella versione vera ogni persona entra con il suo account e il registro non si può modificare né cancellare, nemmeno dal titolare.</p>';
  };
  function regFiltrati() { var q = U.norm(REG.q); return G.stato().registro.filter(function (r) { return (REG.dove === "tutti" || r.dove === REG.dove) && (!q || U.norm(r.cosa + " " + r.det + " " + r.chi).indexOf(q) >= 0); }); }
  function regCorpo() {
    var l = regFiltrati(), vis = REG.tutti ? l : l.slice(0, 60);
    if (!l.length) return NX.stato.vuoto("Niente nel registro", "Nessuna modifica corrisponde.");
    return '<ol class="g-reg">' + vis.map(function (r) {
      return '<li><time class="nx-num">' + esc(fDataOra(r.d)) + '</time><div class="g-l-tx"><b>' + esc(r.cosa) + "</b><small>" + esc(r.chi) + (r.dove ? " · " + esc(r.dove) : "") + (r.det ? " · " + esc(r.det) : "") + (r.es ? " · esempio" : "") + "</small></div></li>";
    }).join("") + "</ol>" + (l.length > vis.length ? '<button type="button" class="nx-btn t g-mini g-tutti" data-gz="reg-tutti">Mostra tutte le ' + l.length + " voci</button>" : "");
  }

  /* ====================================================================
     RICERCA GLOBALE (CRM, righe delle sezioni, documenti, appuntamenti)
     ==================================================================== */
  var indice = null;
  d.addEventListener("g:dati", function () { indice = null; });
  function costruisciIndice() {
    var l = [];
    G.clienti().forEach(function (c) { l.push({ gr: maiusc(plur()), t: c.nome, s: [c.fase, c.tel, campi()[0] ? c.x[campi()[0].k] : ""].filter(Boolean).join(" · "), h: U.norm([c.nome, c.tel, c.email].concat(Object.keys(c.x).map(function (k) { return c.x[k]; })).join(" ")), az: { tipo: "cliente", id: c.id } }); });
    X.viste().forEach(function (v) {
      (v.b || []).forEach(function (b, k) {
        if (b.t === "tab") b.r.forEach(function (r) { var t = X.puro(r[0]), s = r.slice(1).map(X.puro).filter(function (x) { return x && x !== "—"; }).join(" · "); l.push({ gr: v.nome, t: t, s: s, h: U.norm(r.map(X.puro).join(" ")), az: { tipo: "riga", vista: v.id, k: k, q: t } }); });
        else if (b.t === "celle") b.r.forEach(function (r) { l.push({ gr: v.nome, t: X.puro(r[0]), s: X.puro(r[1]), h: U.norm(X.puro(r[0]) + " " + X.puro(r[2] || "")), az: { tipo: "vista", vista: v.id } }); });
        else if (b.t === "scad" || b.t === "lista") b.r.forEach(function (r) { var t = X.puro(b.t === "scad" ? r[1] : r[1]); l.push({ gr: v.nome, t: t, s: X.puro(r[2] || ""), h: U.norm(t + " " + X.puro(r[2] || "")), az: { tipo: "vista", vista: v.id } }); });
      });
    });
    tuttiDoc().forEach(function (x) { l.push({ gr: "Documenti", t: x.dc.nome, s: x.c.nome + " · " + x.dc.tipo, h: U.norm(x.dc.nome + " " + x.c.nome), az: { tipo: "doc", q: x.dc.nome, cid: x.c.id } }); });
    G.appuntamenti(oggiS(), U.ds(U.piuGiorni(X.oggi, 60))).forEach(function (x) { l.push({ gr: "Appuntamenti", t: x.c.nome + ", " + fDataOra(x.e.d), s: x.e.t, h: U.norm(x.c.nome + " " + x.e.t), az: { tipo: "app", d: x.e.d.slice(0, 10) } }); });
    return l;
  }
  G.cerca = function (q) {
    q = U.norm(q); if (q.length < 2) return [];
    if (!indice) indice = costruisciIndice();
    var per = {}, out = [];
    indice.forEach(function (x) { if (x.h.indexOf(q) >= 0) { per[x.gr] = per[x.gr] || []; if (per[x.gr].length < 5) per[x.gr].push(x); } });
    Object.keys(per).forEach(function (g) { out = out.concat(per[g]); });
    return out.slice(0, 24);
  };
  function risultatiHtml(l, q) {
    if (U.norm(q).length < 2) return '<p class="g-cr-v">Scrivi almeno due lettere: cerco tra ' + esc(plur()) + ", le sezioni del gestionale, i documenti e gli appuntamenti.</p>";
    if (!l.length) return '<p class="g-cr-v">Nessun risultato per «' + esc(q) + "».</p>";
    var h = "", gr = null;
    l.forEach(function (x, i) {
      if (x.gr !== gr) { if (gr) h += "</ul>"; gr = x.gr; h += '<p class="g-cr-g">' + esc(gr) + '</p><ul class="g-cr-l" role="group">'; }
      h += '<li><button type="button" class="g-cr-r" role="option" id="g-cr-' + i + '" data-i="' + i + '"><b>' + esc(x.t) + "</b>" + (x.s ? "<small>" + esc(x.s) + "</small>" : "") + "</button></li>";
    });
    return h + "</ul>";
  }
  var ULT = [], pend = null;
  function vaiA(x) {
    var az = x.az, id = null;
    if (az.tipo === "cliente") { id = X.idBase("crm"); pend = { scheda: az.id }; }
    else if (az.tipo === "riga") { var b = X.blocco(az.vista, az.k); if (b) { b._q = az.q; b._f = "tutti"; } id = az.vista; pend = { evidenzia: az.k }; }
    else if (az.tipo === "vista") id = az.vista;
    else if (az.tipo === "doc") { DOC.q = az.q; DOC.tipo = "tutti"; id = X.idBase("documenti"); }
    else if (az.tipo === "app") { AG.modo = "giorno"; AG.data = az.d; id = X.idBase("agenda"); }
    chiudiPannello(); NX.foglio.chiudi();
    if (id) X.vai(id);
  }
  function chiudiPannello() { var p = $("g-cerca-pan"), i = $("g-cerca"); if (p) p.hidden = true; if (i) i.setAttribute("aria-expanded", "false"); }
  function legaRicerca() {
    var i = $("g-cerca"), p = $("g-cerca-pan"), sel = -1, t = null;
    if (!i || !p) return;
    function disegna() { ULT = G.cerca(i.value); p.innerHTML = risultatiHtml(ULT, i.value); p.hidden = false; i.setAttribute("aria-expanded", "true"); sel = -1; }
    i.addEventListener("input", function () { clearTimeout(t); t = setTimeout(disegna, 80); });
    i.addEventListener("focus", function () { if (i.value) disegna(); });
    i.addEventListener("keydown", function (e) {
      var bt = p.querySelectorAll(".g-cr-r");
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (!bt.length) return; sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + bt.length) % bt.length; bt.forEach(function (b, k) { b.classList.toggle("su", k === sel); }); i.setAttribute("aria-activedescendant", bt[sel].id); bt[sel].scrollIntoView({ block: "nearest" }); }
      else if (e.key === "Enter") { e.preventDefault(); clearTimeout(t); if (!ULT.length) disegna(); var k = sel >= 0 ? sel : 0; if (ULT[k]) vaiA(ULT[k]); }
      else if (e.key === "Escape") { chiudiPannello(); }
    });
    p.addEventListener("click", function (e) { var b = e.target.closest(".g-cr-r"); if (b) vaiA(ULT[+b.getAttribute("data-i")]); });
    d.addEventListener("click", function (e) { if (!e.target.closest(".g-cerca") && !e.target.closest("#g-cerca-pan")) chiudiPannello(); });
    var bm = $("g-cerca-btn");
    if (bm) bm.addEventListener("click", function () {
      var f = NX.foglio.apri({ titolo: "Cerca", html: '<label class="nx-cerca g-cerca-m">' + ic("lente") + '<input type="search" class="g-cm-in" placeholder="' + esc(G.testoCerca()) + '" aria-label="Cerca in tutto il gestionale" autocomplete="off"></label><div class="g-cm-ris" role="listbox" aria-label="Risultati">' + risultatiHtml([], "") + "</div>" });
      var mi = f.querySelector(".g-cm-in"), box = f.querySelector(".g-cm-ris"), tt = null;
      setTimeout(function () { mi.focus(); }, 80);
      mi.addEventListener("input", function () { clearTimeout(tt); tt = setTimeout(function () { ULT = G.cerca(mi.value); box.innerHTML = risultatiHtml(ULT, mi.value); }, 80); });
      mi.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ULT = G.cerca(mi.value); if (ULT[0]) vaiA(ULT[0]); } });
      box.addEventListener("click", function (e) { var b = e.target.closest(".g-cr-r"); if (b) vaiA(ULT[+b.getAttribute("data-i")]); });
    });
  }

  /* ====================================================================
     NOTIFICHE E SCADENZE
     ==================================================================== */
  function quandoN(n) { return n < 0 ? "scaduta da " + (-n) + (n === -1 ? " giorno" : " giorni") : n === 0 ? "oggi" : n === 1 ? "domani" : "tra " + n + " giorni"; }
  G.notifiche = function () {
    var out = [], oS = oggiS(), ora = U.dts(G.adesso());
    function add(o) { o.id = o.gr + "|" + o.t + "|" + (o.k || ""); out.push(o); }
    X.viste().forEach(function (v) {
      (v.b || []).forEach(function (b) {
        if (b.t === "scad") b.r.forEach(function (r) { if (r[0] <= 3 && r[0] >= -15 && !/^ok\|/.test(r[3] || "")) add({ gr: "Scadenze", t: X.puro(r[1]), s: quandoN(r[0]) + " · " + X.puro(r[2]), urg: r[0] <= 0, az: { tipo: "vista", vista: v.id }, k: r[0] }); });
        if (b.t === "tab") b.r.forEach(function (r) { var s = X.puro(r[r.length - 1]); if (/scort|esaur|riordin|sotto.*minim|finit/i.test(s) && !/^ok\|/.test(r[r.length - 1])) add({ gr: "Scorte", t: X.puro(r[0]), s: s + " · " + v.nome, urg: /^no\|/.test(r[r.length - 1]), az: { tipo: "riga", vista: v.id, k: v.b.indexOf(b), q: X.puro(r[0]) } }); });
      });
    });
    var bil = X.idBase("bilancio");
    G.movimenti().forEach(function (m) {
      if (m.st !== "da") return;
      var dif = U.giorniTra(oS, m.scad || m.d);
      if (m.t === "e" && dif <= 3) add({ gr: "Incassi e pagamenti", t: (dif < 0 ? "Scaduto: " : "Da incassare: ") + (m.cli || m.voce) + ", " + G.eur(m.c, true), s: m.voce + " · " + (dif < 0 ? "scaduto da " + (-dif) + " giorni" : quandoN(dif)), urg: dif < 0, az: { tipo: "vista", vista: X.idBase("incassi") || bil }, k: m.id });
      if (m.t === "u" && dif <= 7) add({ gr: "Incassi e pagamenti", t: "Da pagare: " + m.voce + ", " + G.eur(m.c, true), s: quandoN(dif), urg: dif <= 1, az: { tipo: "vista", vista: bil }, k: m.id });
    });
    G.appuntamenti(oS, U.ds(U.piuGiorni(X.oggi, 1))).forEach(function (x) {
      if (x.e.d <= ora) return;
      add({ gr: "Appuntamenti", t: x.c.nome + ", " + (x.e.d.slice(0, 10) === oS ? "oggi" : "domani") + " alle " + fOra(x.e.d), s: x.e.t + (x.e.con && x.e.con !== "Agenda" ? " · " + x.e.con : ""), az: { tipo: "app", d: x.e.d.slice(0, 10) }, k: x.e.id });
    });
    G.clienti().forEach(function (c) { c.az.forEach(function (a) { if (!a.ok && a.d <= oS) add({ gr: "Da fare", t: a.t + " · " + c.nome, s: a.d < oS ? "scaduta il " + fData(a.d) : "oggi", urg: a.d < oS, az: { tipo: "cliente", id: c.id }, k: a.id }); }); });
    return out;
  };
  function badge() {
    var b = $("g-campana"); if (!b || !G.stato()) return;
    var l = G.notifiche(), n = l.filter(function (x) { return !G.letta(x.id); }).length;
    var e = b.querySelector(".g-badge"); e.textContent = n > 99 ? "99+" : String(n); e.hidden = !n;
    b.setAttribute("aria-label", "Notifiche e scadenze: " + l.length + (n ? ", " + n + " da leggere" : ""));
  }
  G.badge = badge;
  function apriNotifiche() {
    var l = G.notifiche(), ordine = ["Scadenze", "Incassi e pagamenti", "Appuntamenti", "Da fare", "Scorte"], h = "";
    if (!l.length) h = NX.stato.vuoto("Tutto in ordine", "Nessuna scadenza, scorta o appuntamento da segnalare.");
    ordine.forEach(function (g) {
      var x = l.filter(function (n) { return n.gr === g; }); if (!x.length) return;
      h += '<p class="nx-gruppo-t g-nt-g">' + esc(g) + " · " + x.length + '</p><ul class="nx-lista g-nt">' + x.map(function (n) {
        return '<li><button type="button" class="nx-cella g-nt-r' + (n.urg ? " urg" : "") + (G.letta(n.id) ? "" : " nuova") + '" data-i="' + l.indexOf(n) + '"><i class="g-nt-p" aria-hidden="true"></i><span class="nx-c-tx"><b>' + esc(n.t) + "</b><small>" + esc(n.s) + '</small></span><i class="nx-chev"></i></button></li>';
      }).join("") + "</ul>";
    });
    var f = NX.foglio.apri({ titolo: "Notifiche e scadenze", html: h, piede: l.length ? '<button type="button" class="nx-btn g-nt-tutte">Segna tutte come lette</button>' : null });
    f.addEventListener("click", function (e) {
      var r = e.target.closest(".g-nt-r");
      if (r) { var n = l[+r.getAttribute("data-i")]; G.leggiTutte([n.id]); badge(); vaiA(n); return; }
      if (e.target.closest(".g-nt-tutte")) { G.leggiTutte(l.map(function (n) { return n.id; })); badge(); f.querySelectorAll(".nuova").forEach(function (x) { x.classList.remove("nuova"); }); NX.toast("Notifiche segnate come lette."); }
    });
  }

  /* ====================================================================
     TASTI RAPIDI: giorno/notte e Liquid Glass
     ==================================================================== */
  function legaTasti() {
    var t = $("g-q-tema"), v = $("g-q-vetro");
    function sync() {
      var scuro = NX.pref.temaAttivo() === "scuro", vt = NX.pref.vetroAttivo();
      if (t) { t.setAttribute("aria-pressed", scuro ? "true" : "false"); t.innerHTML = ic(scuro ? "sole" : "luna"); t.setAttribute("aria-label", scuro ? "Passa al tema chiaro" : "Passa al tema scuro"); t.title = t.getAttribute("aria-label"); }
      if (v) { v.setAttribute("aria-pressed", vt ? "true" : "false"); v.setAttribute("aria-label", vt ? "Spegni il Liquid Glass" : "Accendi il Liquid Glass"); v.title = v.getAttribute("aria-label"); }
    }
    if (t) t.addEventListener("click", function () { NX.pref.tema(NX.pref.temaAttivo() === "scuro" ? "chiaro" : "scuro"); });
    if (v) { v.innerHTML = ic("vetro"); v.addEventListener("click", function () { NX.pref.vetro(!NX.pref.vetroAttivo()); d.documentElement.classList.remove("g-vetro-auto"); }); }
    d.addEventListener("nx:pref", sync); sync();
  }
  /* dispositivo lento: se nessuno ha scelto, il vetro si spegne da solo (la scelta non si salva) */
  function vetroAutomatico() {
    var q = new URLSearchParams(location.search);
    if (q.get("vetro") || NX.leggi("nx-vetro") || !NX.pref.vetroAttivo() || !window.requestAnimationFrame) return;
    var t0 = 0, n = 0, lunghi = 0, prima = 0;
    function giro(ts) {
      if (prima) { if (ts - prima > 45) lunghi++; n++; } prima = ts;
      if (!t0) t0 = ts;
      if (n < 40 && ts - t0 < 2500) requestAnimationFrame(giro);
      else if (lunghi >= Math.max(8, n * 0.35)) spegni("Il dispositivo è lento: ho spento il Liquid Glass. Lo riaccendi dal tasto in alto.");
    }
    setTimeout(function () { requestAnimationFrame(giro); }, 400);
  }
  function spegni(msg) { NX.pref.vetro(false, { salva: false }); d.documentElement.classList.add("g-vetro-auto"); if (msg) NX.toast(msg); }

  /* ====================================================================
     COLLEGAMENTO CON IL MOTORE (app.js)
     ==================================================================== */
  G.vista = function (base) {
    if (base === "agenda") return [{ t: "gagenda", w: "f" }];
    if (base === "bilancio") return G.vistaBilancio();
    if (base === "documenti") return [{ t: "gdoc", w: "f" }];
    if (base === "registro") return [{ t: "greg", w: "f" }];
    return [];
  };
  /* dopo che la vista è nel documento: controlli segmentati, azioni rimandate */
  G.dopo = function (box) {
    box.querySelectorAll(".nx-seg[data-gseg]").forEach(function (s) {
      NX.seg(s, function (v) {
        var k = s.getAttribute("data-gseg");
        if (k === "crm-modo") { CRM.modo = v; crmAggiorna(true); }
        else if (k === "ag-modo") { AG.modo = v; X.ridisegna(); }
        else if (k === "bil-storico") { BI.storico = v; X.ridisegna(); }
      });
    });
    if (box.querySelector(".g-bil-t, .g-crm2, .g-doc-corpo")) prepPdf();
    if (pend) {
      var p = pend; pend = null;
      if (p.scheda) setTimeout(function () { apriScheda(p.scheda); }, 80);
      if (p.evidenzia != null) { var s = box.querySelector('[data-k="' + p.evidenzia + '"]'); if (s) { s.classList.add("g-evid"); s.scrollIntoView({ block: "start", behavior: "smooth" }); setTimeout(function () { s.classList.remove("g-evid"); }, 1800); } }
    }
    badge();
  };
  G.apriScheda = apriScheda;
  G.avvia = function (ctx) {
    X = ctx;
    var vista = $("g-vista");
    vista.addEventListener("click", function (e) {
      var t = e.target.closest("[data-gz]"), a = e.target.closest("[data-nx-azione]");
      if (a && !t) { var na = a.getAttribute("data-nx-azione"); if (na === "g-imp") crmImporta(); if (na === "g-azzera") { CRM.fase = "tutti"; CRM.q = ""; var qi = d.querySelector(".g-crm-q"); if (qi) qi.value = ""; crmAggiorna(true); } return; }
      if (!t) return;
      var az = t.getAttribute("data-gz");
      if (t.tagName === "TR" && e.target.closest("a,button") && e.target.closest("a,button") !== t) return;
      switch (az) {
        case "crm-apri": apriScheda(t.getAttribute("data-id")); break;
        case "crm-fase": CRM.fase = t.getAttribute("data-f"); crmAggiorna(true); break;
        case "crm-nuovo": moduloCliente(null, null); break;
        case "g-imp": crmImporta(); break;
        case "crm-esp": crmEsporta(); break;
        case "ripristina": chiediRipristino(); break;
        case "ag-prec": case "ag-succ": AG.data = U.ds(U.piuGiorni(U.dd(AG.data || oggiS()), (az === "ag-prec" ? -1 : 1) * (AG.modo === "settimana" ? 7 : 1))); X.ridisegna(); break;
        case "ag-oggi": AG.data = oggiS(); X.ridisegna(); break;
        case "ag-nuovo": moduloContatto(null, null, null); break;
        case "ag-ev": apriAppuntamento(t.getAttribute("data-c"), t.getAttribute("data-id")); break;
        case "bil-prec": case "bil-succ": var ms = G.mesiDati(), ix = ms.indexOf(BI.k) + (az === "bil-prec" ? -1 : 1); if (ms[ix]) { BI.k = ms[ix]; BI.tutti = false; X.ridisegna(); } break;
        case "bil-apri": BI.k = t.getAttribute("data-k"); BI.tutti = false; X.ridisegna(); window.scrollTo({ top: 0, behavior: "smooth" }); break;
        case "bil-pdf": bilancioPdf(); break;
        case "bil-csv": bilancioCsv(); break;
        case "bil-nuovo": moduloMovimento(); break;
        case "bil-filtro": BI.filtro = t.getAttribute("data-f"); X.ridisegna(); break;
        case "bil-tutti": BI.tutti = true; X.ridisegna(); break;
        case "bil-paga": G.pagaMovimento(t.getAttribute("data-id")); NX.toast("Segnato: entra nel bilancio di oggi."); X.ridisegna(); break;
        case "bil-del":
          if (!t.getAttribute("data-conf")) { t.setAttribute("data-conf", "1"); t.classList.add("conf"); t.setAttribute("aria-label", "Tocca ancora per eliminare"); NX.toast("Tocca ancora il cestino per eliminare il movimento."); return; }
          if (G.eliminaMovimento(t.getAttribute("data-id"))) { NX.toast("Movimento eliminato."); X.ridisegna(); } break;
        case "bil-ob": case "bil-ob-via":
          var oi = d.querySelector(".g-ob-in");
          if (az === "bil-ob-via") { G.obiettivo(BI.k, null); X.ridisegna(); break; }
          var c = G.leggiImporto(oi.value);
          if (c == null || c <= 0) { errore(oi, "Scrivi un obiettivo valido, per esempio 30.000."); break; }
          G.obiettivo(BI.k, c); NX.toast("Obiettivo salvato."); X.ridisegna(); break;
        case "doc-scarica": scaricaDoc(t.getAttribute("data-c"), t.getAttribute("data-id")); break;
        case "doc-del": eliminaDoc(t); break;
        case "doc-nuovo": moduloDocumento(); break;
        case "doc-tipo": DOC.tipo = t.getAttribute("data-f"); X.ridisegna(); break;
        case "reg-dove": REG.dove = t.getAttribute("data-f"); REG.tutti = false; X.ridisegna(); break;
        case "reg-tutti": REG.tutti = true; var rc = d.querySelector(".g-reg-corpo"); if (rc) rc.innerHTML = regCorpo(); break;
        case "reg-esp":
          G.scarica("registro-modifiche-" + X.k + ".csv", [["Quando", "Chi", "Cosa", "Sezione", "Dettaglio"]].concat(regFiltrati().map(function (r) { return [fDataOra(r.d), r.chi, r.cosa, r.dove, r.det]; })));
          NX.toast("Registro esportato in CSV."); break;
      }
    });
    vista.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.matches('tr[data-gz="crm-apri"]')) apriScheda(e.target.getAttribute("data-id")); });
    var tq = null;
    vista.addEventListener("input", function (e) {
      var t = e.target;
      if (t.matches(".g-crm-q")) { clearTimeout(tq); tq = setTimeout(function () { CRM.q = t.value; crmAggiorna(false); }, 90); }
      else if (t.matches(".g-doc-q")) { DOC.q = t.value; var dc = d.querySelector(".g-doc-corpo"); if (dc) dc.innerHTML = docCorpo(); }
      else if (t.matches(".g-reg-q")) { REG.q = t.value; var rc = d.querySelector(".g-reg-corpo"); if (rc) rc.innerHTML = regCorpo(); }
    });
    vista.addEventListener("change", function (e) { if (e.target.matches(".g-bil-sel")) { BI.k = e.target.value; BI.tutti = false; X.ridisegna(); } });
    /* i documenti si possono scaricare anche dalla scheda (foglio fuori dalla vista) */
    d.addEventListener("click", function (e) {
      var t = e.target.closest(".nx-foglio [data-gz]"); if (!t) return;
      var az = t.getAttribute("data-gz");
      if (az === "doc-scarica") scaricaDoc(t.getAttribute("data-c"), t.getAttribute("data-id"));
      if (az === "doc-del") eliminaDoc(t);
    });
    var cb = $("g-campana"); if (cb) cb.addEventListener("click", apriNotifiche);
    d.querySelectorAll("[data-g-ripristina]").forEach(function (b) { b.addEventListener("click", chiediRipristino); });
    d.addEventListener("g:dati", badge);
    legaRicerca(); legaTasti(); avvisoRete(); vetroAutomatico();
  };
  function eliminaDoc(t) {
    var c = G.cliente(t.getAttribute("data-c")), dc = c && trovaIn(c.doc, t.getAttribute("data-id")); if (!dc) return;
    if (!t.getAttribute("data-conf")) { t.setAttribute("data-conf", "1"); t.classList.add("conf"); t.setAttribute("aria-label", "Tocca ancora per eliminare " + dc.nome); NX.toast("Tocca ancora il cestino per eliminare «" + dc.nome + "»."); return; }
    c.doc.splice(c.doc.indexOf(dc), 1);
    G.log("Eliminato il documento «" + dc.nome + "» di " + c.nome, "Documenti", ""); G.salva();
    NX.toast("Documento eliminato."); rifaiSchede(); if (d.querySelector("#g-vista .g-doc-corpo")) X.ridisegna();
  }
  function chiediRipristino() {
    var f = NX.foglio.apri({ titolo: "Ripristina dati demo", html: '<p class="g-imp-t">Tornano i dati di esempio di questa demo. Si perdono le schede, gli appuntamenti, i movimenti e i documenti che hai aggiunto o cambiato su questo dispositivo.</p>', piede: '<button type="button" class="nx-btn g-rp-no">Annulla</button><button type="button" class="nx-btn p g-rp-si">Ripristina</button>' });
    f.querySelector(".g-rp-no").addEventListener("click", function () { NX.foglio.chiudi(f); });
    f.querySelector(".g-rp-si").addEventListener("click", function () {
      NX.foglio.chiudi(f); G.ripristina(); CRM.q = ""; CRM.fase = "tutti"; BI.k = null; DOC.q = ""; REG.q = "";
      if (X.ripristinaNicchia) X.ripristinaNicchia(); else X.ridisegna();
      NX.toast("Dati demo ripristinati.");
    });
  }
})();
