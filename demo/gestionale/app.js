/* Motore dei gestionali dimostrativi - Noxford Agency (v4, 18/11/2026), costruito sul Kit Noxford.
   v4: base comune (base-dati.js, base-viste.js, pdf.js): CRM con storico e documenti, Agenda, Bilancio, Documenti,
   Registro, ricerca globale, notifiche, bozze se cade la rete, CSV con formule neutralizzate.
   URL: ?nicchia=<settore>&stile=<a|b|c|d>&tema=<chiaro|scuro>&vetro=<si|no>&foto=1  ·  #<vista>
   foto=1 nasconde la striscia della demo (solo per gli screenshot del portfolio).
   Dati inventati: un file per nicchia in nicchie/<chiave>.js, elenco in nicchie/indice.js; si carica solo quello scelto.
   Base comune aggiunta dal motore: vista Andamento (n.andamento) e vista Incassi (n.incassi), se la nicchia non le ridefinisce.
   Formato dei blocchi: nicchie/LEGGIMI-blocchi.md. Grafici: grafici.js (GX).
   Niente viene inviato a server: i contatti del CRM restano nel browser.
   Gli id interni della pagina hanno tutti il prefisso g- e non coincidono mai con gli id delle viste. */
(function () {
  "use strict";
  var d = document, NX = window.NX, GX = window.GX;
  var N = window.NICCHIE = window.NICCHIE || {};
  var ELENCO = window.NICCHIE_ELENCO || [];
  var esc = NX.esc;
  var oggi = new Date();
  if (oggi.getDay() === 6) oggi = new Date(oggi.getTime() + 2 * 864e5); /* nel fine settimana si mostra il lunedì */
  if (oggi.getDay() === 0) oggi = new Date(oggi.getTime() + 864e5);
  var GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
  var MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
  var MESIL = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
  var ORA = oggi.getHours() + oggi.getMinutes() / 60;
  function $(id) { return d.getElementById(id); }

  var ICONE = {
    home: '<path d="M3.5 10.5L12 3.5l8.5 7"/><path d="M5.5 9v11h13V9"/><path d="M10 20v-6h4v6"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 4.8a3.5 3.5 0 010 6.4M18 14.8c1.9.7 3 2.4 3.5 5.2"/>',
    doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    folder: '<path d="M3 6.5A1.5 1.5 0 014.5 5H9l2 2.5h8.5A1.5 1.5 0 0121 9v9.5a1.5 1.5 0 01-1.5 1.5h-15A1.5 1.5 0 013 18.5z"/>',
    box: '<path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5L12 12l8.5-4.5M12 12v9"/>',
    grid: '<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/>',
    card: '<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h4"/>',
    check: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M8 12.5l2.7 2.7L16 9.8"/>',
    euro: '<path d="M17.5 6.5A6.5 6.5 0 006.6 9.5M17.5 17.5a6.5 6.5 0 01-10.9-3M4 10h9M4 14h8"/>',
    spark: '<path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
    receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    scale: '<path d="M12 4v16M7 20h10M5 7h14"/><path d="M5 7l-3 6a3 3 0 006 0zM19 7l-3 6a3 3 0 006 0z"/>',
    chair: '<path d="M7 4h6a2 2 0 012 2v6H7z"/><path d="M5 12h14l-1 4H6zM8 16v4M16 16v4"/>',
    helmet: '<path d="M4 16a8 8 0 0116 0z"/><path d="M3 16h18v2.5H3zM10 8.3V5h4v3.3"/>',
    flame: '<path d="M12 21a6 6 0 006-6c0-4-3-6-4-10-2 2-3 4-3 6-1-1-1.5-2-1.5-3C7 10 6 12.5 6 15a6 6 0 006 6z"/>',
    table: '<rect x="3" y="8" width="18" height="3" rx="1"/><path d="M6 11v9M18 11v9M9 5h6"/>',
    bed: '<path d="M3 18V6M3 13h18v5M21 13a3 3 0 00-3-3h-7v3"/><circle cx="7" cy="10.5" r="1.8"/>',
    chart: '<path d="M3.5 3.5v17h17"/><path d="M7.5 15l3.8-4.6 3 2.8 5.2-6.2"/>',
    wrench: '<path d="M14.5 6.5a4 4 0 005 5L13 18a2.1 2.1 0 01-3-3z" transform="translate(-2 1)"/><path d="M15.7 3.6a4.5 4.5 0 00-5.3 5.9L4 15.9A2 2 0 006.9 18.8l6.4-6.4a4.5 4.5 0 005.9-5.3l-2.7 2.7-2.6-.6-.6-2.6z"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    phone: '<path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 006 6l1.5-2 4 1.5v3a2 2 0 01-2 2A16 16 0 014.5 5.5a2 2 0 012-2z"/>',
    star: '<path d="M12 3.8l2.5 5.2 5.6.8-4 3.9 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4-3.9 5.6-.8z"/>',
    shield: '<path d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6z"/><path d="M8.8 12l2.2 2.2 4.2-4.4"/>',
    tag: '<path d="M3.5 12.5V4.5a1 1 0 011-1h8l8 8-9 9z"/><circle cx="8.5" cy="8.5" r="1.6"/>',
    truck: '<path d="M2.5 6.5h11v10h-11zM13.5 10h4l3 3.5v3h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0112 7.2a4.3 4.3 0 017.5 2.6C19.5 15.4 12 20 12 20z"/>',
    pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0113 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    piu: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
    giu: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
    su: '<path d="M12 16V5M7 9.5l5-5 5 5M5 20h14"/>',
    lente: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L20 20"/>',
    copia: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V5.5A1.5 1.5 0 0014.5 4h-9A1.5 1.5 0 004 5.5v9A1.5 1.5 0 005.5 16H8"/>'
  };
  function svg(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONE[k] || ICONE.doc) + "</svg>"; }
  function dataBreve(n) { var x = new Date(oggi); x.setDate(x.getDate() + n); return x.getDate() + " " + MESI[x.getMonth()]; }
  function tx(s) { return esc(s).replace(/@d([+-]\d+)/g, function (_, n) { return dataBreve(+n); }); }
  function txt(s) { return String(s).replace(/@d([+-]\d+)/g, function (_, n) { return dataBreve(+n); }); }
  var RE_P = /^(ok|wait|acc|no|info|)\|(.*)$/;
  function pill(s) { var m = RE_P.exec(String(s)); return m ? '<span class="nx-pill ' + m[1] + '">' + tx(m[2]) + "</span>" : null; }
  function puro(s) { var m = RE_P.exec(String(s)); return txt(m ? m[2] : s); }
  function euro(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €"; }
  /* "Sito e WhatsApp" -> "sito e WhatsApp": abbassa solo la prima lettera, e solo se la seconda è minuscola */
  function minIn(s) { s = String(s || ""); return /^[A-ZÀ-Ý][a-zà-ÿ]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s; }
  G.minIn = minIn;
  function nomeFile(s) { return String(s || "dati").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) + ".csv"; }

  /* ---------- registro dei blocchi della vista corrente ---------- */
  var BL = [];

  function testa(b, k, extra) {
    if (!b.h && !extra) return "";
    return '<div class="g-bh"><h2>' + (b.t === "ia" ? '<span class="g-ia-l">' + svg("spark") + "IA</span>" : "") + tx(b.h || "") + "</h2>" + (extra || "") + "</div>";
  }
  function btnEsporta(b, az) { return '<button type="button" class="nx-btn g-mini" data-az="' + (az || "esp") + '" aria-label="Esporta in CSV: ' + esc(b.h || "dati") + '">' + svg("su") + "<span>Esporta</span></button>"; }

  /* righe di una tabella dopo filtro e ricerca */
  function righeTab(b) {
    var ultima = b.c.length - 1, f = b._f || "tutti", qq = (b._q || "").trim().toLowerCase();
    return b.r.map(function (r, i) { return { r: r, i: i }; }).filter(function (o) {
      return (f === "tutti" || puro(o.r[ultima]) === f) && (!qq || o.r.map(puro).join(" ").toLowerCase().indexOf(qq) >= 0);
    });
  }

  var R = {
    kpi: function (b) {
      return '<div class="g-kpi n' + b.v.length + '">' + b.v.map(function (k) {
        return '<div class="g-k"><span>' + tx(k[0]) + '</span><b class="nx-num">' + tx(k[1]) + "</b>" + (k[2] ? "<small>" + (k[3] === "su" ? '<i class="g-su" aria-hidden="true">▲</i>' : k[3] === "giu" ? '<i class="g-giu" aria-hidden="true">▼</i>' : "") + tx(k[2]) + "</small>" : "") + "</div>";
      }).join("") + "</div>";
    },
    lista: function (b) {
      return testa(b) + '<ol class="g-lista">' + b.r.map(function (r) {
        var cl = /^acc\|/.test(r[3]) ? "ora" : /^ok\|/.test(r[3]) ? "fatto" : /^no\|/.test(r[3]) ? "urg" : "";
        return '<li class="' + cl + '" data-q="' + esc((r[1] + " " + r[2]).toLowerCase()) + '"><time class="nx-num">' + tx(r[0]) + '</time><i class="g-dot" aria-hidden="true"></i><div class="g-l-tx"><b>' + tx(r[1]) + "</b><small>" + tx(r[2]) + "</small></div>" + (pill(r[3]) || "") + "</li>";
      }).join("") + "</ol>";
    },
    tab: function (b, k) {
      var ultima = b.c.length - 1, f = b._f || "tutti";
      var labels = [];
      if (b.filtro) b.r.forEach(function (r) { var l = puro(r[ultima]); if (labels.indexOf(l) < 0) labels.push(l); });
      var rows = righeTab(b);
      var az = b.azione, extra = "";
      if (b.imp) extra += '<button type="button" class="nx-btn g-mini" data-az="imp" aria-label="Importa ' + esc(b.imp.cosa) + ' da CSV o Fogli Google">' + svg("giu") + "<span>Importa</span></button>";
      if (b.esporta !== false) extra += btnEsporta(b);
      var h = testa(b, k, extra ? '<div class="g-bh-a">' + extra + "</div>" : "");
      var cerca = b.cerca !== false && b.r.length >= 4;
      if (b.filtro || cerca) {
        h += '<div class="g-tbar">';
        if (cerca) h += '<label class="nx-cerca g-tcerca">' + svg("lente") + '<input type="search" value="' + esc(b._q || "") + '" placeholder="Cerca" aria-label="Cerca in ' + esc(b.h || "tabella") + '"></label>';
        if (b.filtro) h += '<div class="nx-chips g-filtri" role="group" aria-label="Filtra per stato">' + ["tutti"].concat(labels).map(function (l) {
          var n = l === "tutti" ? b.r.length : b.r.filter(function (r) { return puro(r[ultima]) === l; }).length;
          return '<button type="button" class="nx-chip" data-az="filtro" data-f="' + esc(l) + '" aria-pressed="' + (f === l) + '">' + (l === "tutti" ? "Tutti" : esc(l)) + "<em>" + n + "</em></button>";
        }).join("") + "</div>";
        h += "</div>";
      }
      if (!rows.length) return h + NX.stato.vuoto("Niente qui", b._q ? "Nessuna riga contiene «" + b._q + "»." : "Nessuna riga con questo stato.", ["Mostra tutto", "tutti"]);
      h += '<div class="g-tw nx-solo-largo"><table><thead><tr>' + b.c.map(function (c, i) { return '<th' + (i === ultima ? ' class="g-st"' : "") + ">" + tx(c) + "</th>"; }).join("") + (az ? '<th><span class="nx-sr">Azione</span></th>' : "") + "</tr></thead><tbody>" +
        rows.map(function (o) {
          var r = o.r, fatto = az && r[ultima] === az.a;
          return '<tr data-tq="' + esc(r.map(puro).join(" ").toLowerCase()) + '">' + r.map(function (c, i) { return "<td" + (i === 0 ? ' class="pr"' : "") + ">" + (pill(c) || tx(c)) + "</td>"; }).join("") +
            (az ? '<td class="g-az">' + (fatto ? "" : '<button type="button" class="nx-btn t g-mini" data-az="riga" data-i="' + o.i + '">' + esc(az.l) + "</button>") + "</td>" : "") + "</tr>";
        }).join("") + "</tbody></table></div>";
      h += '<ul class="nx-lista nx-solo-stretto g-tl">' + rows.map(function (o) {
        var r = o.r, sotto = r.slice(1, ultima).map(puro).filter(function (x) { return x && x !== "—"; }).join(" · ");
        return '<li data-tq="' + esc(r.map(puro).join(" ").toLowerCase()) + '"><button type="button" class="nx-cella" data-az="apri" data-i="' + o.i + '"><span class="nx-c-tx"><b>' + tx(r[0]) + "</b><small>" + esc(sotto) + '</small></span><span class="nx-c-dx">' + (pill(r[ultima]) || "") + '<i class="nx-chev"></i></span></button></li>';
      }).join("") + "</ul>";
      return h + '<p class="g-tvuoto" hidden>Nessuna riga trovata.</p>';
    },
    celle: function (b) {
      return testa(b) + '<ul class="g-celle">' + b.r.map(function (r, i) {
        var m = RE_P.exec(r[1]);
        return '<li data-q="' + esc((r[0] + " " + r[2]).toLowerCase()) + '"><button type="button" class="g-cel st-' + (m ? m[1] || "x" : "x") + '" data-az="cella" data-i="' + i + '" data-nx-premi><b>' + tx(r[0]) + "</b>" + (pill(r[1]) || "") + "<small>" + (tx(r[2]) || "&nbsp;") + "</small></button></li>";
      }).join("") + "</ul>";
    },
    agenda: function (b) {
      var ore = b.a - b.da, H = 54, h = "";
      var etO = function (x) { var hr = Math.floor(x), mi = Math.round((x - hr) * 60); return hr + ":" + (mi < 10 ? "0" : "") + mi; };
      if (b.da % 1) h += '<span class="g-ag-ora" style="top:0px">' + etO(b.da) + "</span>";
      for (var o = Math.ceil(b.da); o <= b.a; o++) if (o - b.da >= 0.5 || o === b.da) h += '<span class="g-ag-ora" style="top:' + (o - b.da) * H + 'px">' + etO(o) + "</span>";
      var adesso = ORA >= b.da && ORA <= b.a ? '<i class="g-ag-ora-ora" style="top:' + (ORA - b.da) * H + 'px" aria-hidden="true"></i>' : "";
      return testa(b) + '<div class="g-ag" style="--ris:' + b.ris.length + '"><div class="g-ag-in"><div class="g-ag-t"><span></span>' + b.ris.map(function (r) { return "<b>" + esc(r) + "</b>"; }).join("") + "</div>" +
        '<div class="g-ag-c" style="height:' + ore * H + 'px"><div class="g-ag-assi">' + h + "</div>" + b.ris.map(function (_, ri) {
          return '<div class="g-ag-col">' + b.ev.filter(function (e) { return e[0] === ri; }).map(function (e) {
            var hh = function (x) { var hr = Math.floor(x), mi = Math.round((x - hr) * 60); return hr + ":" + (mi < 10 ? "0" : "") + mi; };
            return '<button type="button" class="g-ag-ev ' + (e[5] || "x") + (e[2] <= .75 ? " corto" : "") + '" data-az="ev" data-q="' + esc((e[3] + " " + e[4]).toLowerCase()) + '" data-t="' + esc(e[3]) + '" data-s="' + esc(e[4] + " · " + hh(e[1]) + "–" + hh(e[1] + e[2]) + " · " + b.ris[ri]) + '" style="top:' + (e[1] - b.da) * H + "px;height:" + (e[2] * H - 3) + 'px"><b>' + esc(e[3]) + "</b><small>" + hh(e[1]) + " · " + esc(e[4]) + "</small></button>";
          }).join("") + "</div>";
        }).join("") + adesso + "</div></div></div>";
    },
    scad: function (b) {
      return testa(b) + '<ul class="g-scad">' + b.r.map(function (r) {
        var n = r[0], x = new Date(oggi); x.setDate(x.getDate() + n);
        var q = n < 0 ? "scaduta da " + (-n) + (n === -1 ? " giorno" : " giorni") : n === 0 ? "oggi" : n === 1 ? "domani" : "tra " + n + " giorni";
        var cl = n <= 0 ? "urg" : n <= 3 ? "vicina" : "";
        return '<li class="' + cl + '" data-q="' + esc((r[1] + " " + r[2]).toLowerCase()) + '"><span class="g-sc-d" aria-hidden="true"><b class="nx-num">' + x.getDate() + "</b>" + MESI[x.getMonth()] + '</span><div class="g-l-tx"><b>' + tx(r[1]) + "</b><small>" + esc(q) + " · " + tx(r[2]) + "</small></div>" + (pill(r[3]) || "") + "</li>";
      }).join("") + "</ul>";
    },
    barre: function (b) {
      var max = Math.max.apply(null, b.v.map(function (v) { return v[1]; })) || 1;
      return testa(b) + '<div class="g-barre" role="img" aria-label="' + esc(b.h + ": " + b.v.map(function (v) { return v[0] + " " + v[1] + (b.u === "%" ? "%" : b.u === "k" ? " mila euro" : ""); }).join(", ")) + '">' + b.v.map(function (v, i) {
        var val = v[1] ? (String(v[1]).replace(".", ",") + (b.u === "k" ? "k" : b.u === "%" ? "%" : "")) : "—";
        return '<div class="g-bc' + (i === b.v.length - 1 ? " ult" : "") + '"><em class="nx-num">' + val + '</em><i style="--h:' + Math.max(2, Math.round(v[1] / max * 100)) + '%"></i><span>' + tx(v[0]) + "</span></div>";
      }).join("") + "</div>";
    },
    avanz: function (b) {
      return testa(b) + '<ul class="g-avanz">' + b.r.map(function (r) {
        return '<li data-q="' + esc(r[0].toLowerCase()) + '"><div class="g-ar"><b>' + tx(r[0]) + '</b><em class="nx-num">' + r[1] + '%</em></div><span class="g-tr" role="progressbar" aria-valuenow="' + r[1] + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + esc(r[0]) + '"><i style="--w:' + r[1] + '%"></i></span>' + (r[2] ? "<small>" + tx(r[2]) + "</small>" : "") + "</li>";
      }).join("") + "</ul>";
    },
    ia: function (b) {
      return testa(b) + '<p class="g-ia-t">' + tx(b.p) + '</p><div class="g-ia-a">' + (b.a || []).map(function (a) { return '<button type="button" class="nx-btn g-ia-b" data-az="ia">' + tx(a) + "</button>"; }).join("") + '</div><p class="g-ia-n">Esempio di funzione IA: in uso reale il testo va sempre controllato da una persona.</p>';
    },
    check: function (b) {
      return testa(b, 0, '<span class="g-conta"></span>') + '<ul class="g-check">' + b.r.map(function (r) {
        return '<li data-q="' + esc(r[0].toLowerCase()) + '"><label><input type="checkbox"' + (/^fatto/.test(r[1]) ? " checked" : "") + '><i aria-hidden="true"></i><span><b>' + tx(r[0]) + "</b>" + (r[1] ? "<small>" + tx(r[1]) + "</small>" : "") + "</span></label></li>";
      }).join("") + "</ul>";
    },
    pd: function (b) {
      return testa(b) + '<ul class="g-pd">' + b.r.map(function (r) {
        var max = Math.max(r[1], r[2], 1), meglio = (r[2] < r[1]) === !b.su;
        return '<li><div class="g-ar"><b>' + tx(r[0]) + '</b><em class="nx-num ' + (meglio ? "bene" : "") + '">' + r[1] + " → " + r[2] + '</em></div><span class="g-pdb pr"><i style="--w:' + Math.round(r[1] / max * 100) + '%"></i><small>prima</small></span><span class="g-pdb do"><i style="--w:' + Math.round(r[2] / max * 100) + '%"></i><small>dopo</small></span><small class="g-pdn">' + tx(r[3]) + "</small></li>";
      }).join("") + '</ul><p class="g-ia-n">Valori di esempio, per mostrare come si leggono gli indicatori.</p>';
    },
    crm: function () { return '<div class="g-crm"></div>'; },
    /* grafici (grafici.js) */
    linea: grafico, colonne: grafico, torta: grafico, imbuto: grafico, nota: grafico,
    confronto: function (b) { return (b.h ? '<div class="g-bh"><h2>' + tx(b.h) + "</h2></div>" : "") + GX.html(b); },
    /* barra del periodo della vista Andamento */
    periodo: function (b) {
      return '<div class="g-per"><div class="nx-seg g-per-seg" role="group" aria-label="Periodo dei grafici">' + [["3", "3 mesi"], ["12", "12 mesi"], ["anno", "Anno su anno"]].map(function (p) {
        return '<button type="button" data-v="' + p[0] + '" aria-pressed="' + (PER === p[0]) + '">' + p[1] + "</button>";
      }).join("") + '</div><p class="g-per-n">' + esc(b.nota) + '</p><button type="button" class="nx-btn g-mini" data-az="esp-and">' + svg("su") + "<span>Esporta CSV</span></button></div>";
    }
  };
  Object.keys(G.R).forEach(function (k) { R[k] = G.R[k]; });
  function grafico(b) {
    var extra = b.esporta ? '<div class="g-bh-a">' + btnEsporta(b, "esp-g") + "</div>" : "";
    return testa(b, 0, extra) + GX.html(b);
  }
  function blocco(b, k) {
    if (b.t === "kpi" || b.t === "confronto" || b.t === "periodo" || b.pieno) return '<section class="g-blk w-f g-kpis t-' + b.t + '" data-k="' + k + '">' + R[b.t](b, k) + "</section>";
    if (!R[b.t]) return "";
    return '<section class="g-blk w-' + (b.w || "m") + " t-" + b.t + '" data-k="' + k + '">' + R[b.t](b, k) + "</section>";
  }
  function disegnaGrafici(radice) {
    (radice || d).querySelectorAll("#g-vista .g-ch, .g-ch").forEach(function (box) {
      var s = box.closest("[data-k]"); if (!s || !BL[+s.getAttribute("data-k")]) return;
      GX.disegna(box, BL[+s.getAttribute("data-k")]);
    });
  }
  function ridisegna(k) {
    var s = d.querySelector('#g-vista [data-k="' + k + '"]'); if (!s) return;
    var n = NX.el(blocco(BL[k], k)); s.replaceWith(n); contaCheck(); disegnaGrafici(n);
  }

  /* ---------- vista Incassi generata dai dati della nicchia ---------- */
  var STI = { ok: "ok|Incassato", wait: "wait|Da incassare", no: "no|Scaduto" };
  function vistaIncassi(n) {
    var I = n.incassi;
    var inc = I.base, da = 0, sc = 0, aperti = 0;
    I.voci.forEach(function (v) { if (v[4] === "ok") inc += v[2]; else { da += v[2]; aperti++; if (v[4] === "no") sc += v[2]; } });
    if (G.stato()) inc = Math.round(G.somme(G.meseCorrente()).E / 100);
    var tab = I._tab || (I._tab = { t: "tab", w: "f", h: "Pagamenti", filtro: true, esporta: "incassi-" + MESIL[oggi.getMonth()] + ".csv", c: ["Cliente", "Voce", "Importo", "Scadenza", "Stato"], azione: { l: "Segna incassato", a: STI.ok }, incassi: true });
    tab.r = I.voci.map(function (v) { return [v[0], v[1], euro(v[2]), v[3] === 0 ? "oggi" : "@d" + (v[3] > 0 ? "+" : "") + v[3], STI[v[4]]]; });
    var b = [
      { t: "kpi", v: [["Incassato a " + MESIL[oggi.getMonth()], euro(inc), "fino a oggi"], ["Da incassare", euro(da), aperti + (aperti === 1 ? " pagamento aperto" : " pagamenti aperti")], ["Scaduto", euro(sc), sc ? "da sollecitare" : "niente in ritardo"]] },
      tab
    ];
    if (I.ia) b.push({ t: "ia", w: "s", h: I.ia.h, p: I.ia.p, a: I.ia.a, bozza: I.ia.bozza });
    if (I.mesi) b.push({ t: "barre", w: "s", h: "Incassi, ultimi 6 mesi", u: "k", v: I.mesi });
    if (I.pd) b.push({ t: "pd", w: "s", h: "Prima e dopo il gestionale", r: I.pd });
    return b;
  }

  /* ---------- vista Andamento generata da n.andamento ---------- */
  var PER = "12";
  var PER_N = { "3": "ultimi 3 mesi", "12": "ultimi 12 mesi", anno: "da gennaio" };
  function mesiAnd(A) {
    var f = String(A.fine || "").split("-"), fy = +f[0] || oggi.getFullYear(), fm = (+f[1] || oggi.getMonth() + 1) - 1, n = A.serie[0].v.length, out = [];
    for (var i = 0; i < n; i++) { var idx = fm + i - (n - 1), yy = fy + Math.floor(idx / 12), mm = ((idx % 12) + 12) % 12; out.push({ m: mm, y: yy, c: MESI[mm], l: MESIL[mm] + " " + yy }); }
    return out;
  }
  function periodo(A) {
    var M = mesiAnd(A), n = M.length, cur = [], i;
    if (PER === "3") for (i = n - 3; i < n; i++) cur.push(i);
    else if (PER === "12") for (i = n - 12; i < n; i++) cur.push(i);
    else for (i = n - 1 - M[n - 1].m; i < n; i++) cur.push(i);
    cur = cur.filter(function (x) { return x >= 0; });
    return { M: M, cur: cur, prev: cur.map(function (x) { return x - 12; }) };
  }
  function val(v, i) { return i >= 0 && i < v.length && v[i] != null ? v[i] : null; }
  function agg(s, idx) {
    var t = 0, c = 0, tp = 0;
    idx.forEach(function (i) { var x = val(s.v, i); if (x != null) { var w = s.media && s.pesi ? +s.pesi[i] || 0 : 1; t += x * w; c++; tp += w; } });
    if (!c) return null;
    if (s.media && s.pesi) return tp ? Math.round(t / tp * 10) / 10 : null;
    return s.media ? Math.round(t / c * 10) / 10 : t;
  }
  function segno(p) { return (p >= 0 ? "+" : "−") + GX.dec(Math.abs(p), Math.abs(p) < 10 ? 1 : 0) + "%"; }
  function vistaAndamento(n) {
    var A = n.andamento, P = periodo(A), M = P.M, cur = P.cur, prev = P.prev, S = A.serie, s0 = S[0];
    var ult = M[M.length - 1], anno = ult.y;
    var nomi = PER === "anno" ? [String(anno), String(anno - 1)] : PER === "3" ? ["Ultimi 3 mesi", "Stessi mesi, anno prima"] : ["Ultimi 12 mesi", "I 12 mesi prima"];
    var xc = cur.map(function (i) { return M[i].c; }), xl = cur.map(function (i) { return M[i].l; });
    var b = [{ t: "periodo", nota: "Dati fino a " + ult.l + " · numeri inventati per la demo" }];
    b.push({ t: "confronto", v: S.slice(0, 4).map(function (s) { return [s.nome + (s.media ? (s.pesi ? " (media pesata)" : " (media dei mesi)") : "") + " · " + PER_N[PER], agg(s, cur), agg(s, prev), s.u, s.meglio, "anno prima"]; }) });
    /* serie principale */
    function graficoSerie(s, w) {
      if (PER === "3") return { t: "colonne", w: w, h: s.nome + ", " + PER_N[PER], u: s.u, x: xc, xl: xl, confronto: true, asse: "Mese", s: [{ n: nomi[0], v: cur.map(function (i) { return val(s.v, i); }) }, { n: nomi[1], v: prev.map(function (i) { return val(s.v, i); }) }] };
      if (PER === "anno") {
        var a0 = cur[0], va = [], vp = [];
        for (var m = 0; m < 12; m++) { va.push(a0 + m < M.length ? val(s.v, a0 + m) : null); vp.push(val(s.v, a0 - 12 + m)); }
        return { t: "linea", w: w, h: s.nome + ", " + (anno) + " e " + (anno - 1), u: s.u, x: MESI, xl: MESIL, asse: "Mese", confronto: true, s: [{ n: nomi[0], v: va }, { n: nomi[1], v: vp }] };
      }
      return { t: "linea", w: w, h: s.nome + ", " + PER_N[PER], u: s.u, x: xc, xl: xl, asse: "Mese", confronto: true, s: [{ n: nomi[0], v: cur.map(function (i) { return val(s.v, i); }) }, { n: nomi[1], v: prev.map(function (i) { return val(s.v, i); }) }] };
    }
    b.push(graficoSerie(s0, "l"));
    /* in breve: frasi calcolate dai dati */
    var fr = [], a = agg(s0, cur), p = agg(s0, prev);
    if (a != null && p) fr.push(s0.nome + ": " + segno(GX.pct(a, p)) + " rispetto agli stessi mesi dell'anno prima (" + GX.fmt(a, s0.u) + " contro " + GX.fmt(p, s0.u) + ").");
    if (cur.length > 1) {
      var mx = cur[0], mn = cur[0];
      cur.forEach(function (i) { if (val(s0.v, i) > val(s0.v, mx)) mx = i; if (val(s0.v, i) < val(s0.v, mn)) mn = i; });
      fr.push("Mese migliore: " + M[mx].l + " (" + GX.fmt(s0.v[mx], s0.u) + "). Il più debole: " + M[mn].l + ".");
    }
    S.slice(1).forEach(function (s) { var x = agg(s, cur), y = agg(s, prev); if (x != null && y) fr.push(s.nome + ": " + GX.fmt(x, s.u) + (s.media ? (s.pesi ? " di media pesata" : " come media dei mesi") : "") + ", " + segno(GX.pct(x, y)) + " sull'anno prima."); });
    if (A.pila) {
      var best = null, tot = 0, big = null;
      A.pila.nomi.forEach(function (nm, j) {
        var x = agg({ v: A.pila.v[j] }, cur), y = agg({ v: A.pila.v[j] }, prev); tot += x || 0;
        if (y && (!best || GX.pct(x, y) > best.p)) best = { n: nm, p: GX.pct(x, y) };
        if (!big || x > big.x) big = { n: nm, x: x };
      });
      if (big && tot) fr.push("La voce più grande è " + minIn(big.n) + ": " + GX.dec(big.x / tot * 100, 0) + "% del totale.");
      if (best) fr.push("Cresce di più: " + minIn(best.n) + " (" + segno(best.p) + ").");
    }
    b.push({ t: "nota", w: "s", h: "In breve", r: fr });
    if (S[1]) b.push(graficoSerie(S[1], "m"));
    if (A.pila) {
      var pu = A.pila.u || s0.u;
      b.push({ t: "torta", w: S[1] ? "m" : "s", h: A.pila.h + ", " + PER_N[PER], u: pu, centro: "Totale", v: A.pila.nomi.map(function (nm, j) { return [nm, agg({ v: A.pila.v[j] }, cur) || 0]; }) });
      b.push({ t: "colonne", w: A.imbuto ? "l" : "f", h: A.pila.h + ", mese per mese", u: pu, pila: true, x: xc, xl: xl, asse: "Mese", s: A.pila.nomi.map(function (nm, j) { return { n: nm, v: cur.map(function (i) { return val(A.pila.v[j], i); }) }; }) });
    }
    if (A.imbuto) {
      var fat = PER === "12" ? 1 : cur.length / 12;
      b.push({ t: "imbuto", w: "s", h: A.imbuto.h, u: A.imbuto.u, nota: PER === "12" ? "ultimi 12 mesi" : PER_N[PER], v: A.imbuto.v.map(function (r) { return [r[0], Math.round(r[1] * fat)]; }) });
    }
    S.slice(2).forEach(function (s) { b.push(graficoSerie(s, "m")); });
    (A.extra || []).forEach(function (x) { b.push(x); });
    return b;
  }
  function esportaAndamento(n) {
    var A = n.andamento, P = periodo(A), S = A.serie, pl = A.pila;
    var testa = ["Mese"].concat(S.map(function (s) { return s.nome + (s.u && s.u !== "%" ? " (" + s.u + ")" : s.u === "%" ? " (%)" : ""); }), S.map(function (s) { return s.nome + ", anno prima"; }), pl ? pl.nomi : []);
    var righe = P.cur.map(function (i, j) {
      return [P.M[i].l].concat(S.map(function (s) { return val(s.v, i); }), S.map(function (s) { return val(s.v, P.prev[j]); }), pl ? pl.v.map(function (r) { return val(r, i); }) : []).map(function (x) { return x == null ? "" : x; });
    });
    if (A.imbuto) { righe.push([]); righe.push([A.imbuto.h, "ultimi 12 mesi"]); A.imbuto.v.forEach(function (r) { righe.push([r[0], r[1]]); }); }
    G.scarica("andamento-" + nicchia + "-" + { "3": "3-mesi", "12": "12-mesi", anno: "anno-su-anno" }[PER] + ".csv", [testa].concat(righe));
    NX.toast("Esportati i dati di " + P.cur.length + " mesi in CSV.");
  }
  function cambiaPeriodo(v) {
    PER = v;
    var griglia = d.querySelector("#g-vista .g-griglia"); if (!griglia) return;
    BL = vistaAndamento(N[nicchia]);
    griglia.querySelectorAll("[data-k]").forEach(function (s) { if (s.getAttribute("data-k") !== "0") s.remove(); });
    var html = BL.map(function (b, k) { return k ? blocco(b, k) : ""; }).join("");
    griglia.insertAdjacentHTML("beforeend", html);
    if (!foto) griglia.querySelectorAll("[data-k]").forEach(function (s) { if (s.getAttribute("data-k") !== "0") s.classList.add("nx-entra"); });
    disegnaGrafici();
  }

  /* ---------- stato ---------- */
  var q = new URLSearchParams(location.search);
  var chiavi = ELENCO.map(function (e) { return e[0]; });
  var nicchia = chiavi.indexOf(q.get("nicchia")) >= 0 ? q.get("nicchia") : chiavi[0];
  var stile = /^[abcd]$/.test(q.get("stile") || "") ? q.get("stile") : "a";
  var foto = q.get("foto") === "1";
  var viste = [], vistaId = null, crmApi = null, segStile = null;

  /* carica il file della nicchia solo quando serve */
  function carica(k, fatto, nuovo) {
    if (N[k] && !nuovo) { fatto(); return; }
    var pre = d.querySelector('script[data-g-nicchia="' + k + '"]');
    if (pre && !nuovo) { pre.addEventListener("load", function () { if (N[k]) fatto(); else NX.toast("Questa demo non si è caricata.", "no"); }); pre.addEventListener("error", function () { NX.toast("Non riesco a caricare questa demo. Riprova tra poco.", "no"); }); return; }
    if (nuovo) delete N[k];
    var s = d.createElement("script");
    s.src = "nicchie/" + k + ".js" + (nuovo ? "?r=" + Date.now() : "");
    s.onload = function () { if (N[k]) fatto(); else NX.toast("Questa demo non si è caricata.", "no"); };
    s.onerror = function () { NX.toast("Non riesco a caricare questa demo. Riprova tra poco.", "no"); };
    d.head.appendChild(s);
  }

  /* preferenze: i parametri dell'indirizzo valgono solo per questa visita */
  NX.pref.init();
  if (q.get("tema")) NX.pref.tema(q.get("tema"), { salva: false });
  if (q.get("vetro")) NX.pref.vetro(q.get("vetro") !== "no", { salva: false });
  /* dispositivo debole o sistema che chiede meno trasparenza (avvio.js): vetro spento da solo, se nessuno ha scelto */
  else if (d.documentElement.hasAttribute("data-g-debole") && !NX.leggi("nx-vetro")) { NX.pref.vetro(false, { salva: false }); d.documentElement.classList.add("g-vetro-auto"); }

  function scriviUrl() {
    var p = new URLSearchParams(location.search); p.set("nicchia", nicchia); p.set("stile", stile);
    try { history.replaceState(null, "", location.pathname + "?" + p.toString() + location.hash); } catch (e) {}
  }
  /* viste della nicchia + base comune (Andamento, Incassi) se la nicchia non le ridefinisce */
  var BASE = [
    { id: "andamento", nome: "Andamento", ic: "chart", base: "andamento", serve: "andamento" },
    { id: "incassi", nome: "Incassi", ic: "euro", base: "incassi", serve: "incassi" }
  ];
  /* sezioni comuni a ogni gestionale, nel gruppo "Gestione" in fondo al menu */
  var GESTIONE = [
    { id: "agenda", nome: "Agenda", alt: "Appuntamenti", re: /agenda/i, ic: "cal", base: "agenda" },
    { id: "bilancio", nome: "Bilancio", ic: "scale", base: "bilancio" },
    { id: "archivio", nome: "Documenti", alt: "Archivio documenti", breve: "Documenti", re: /document/i, ic: "folder", base: "documenti" },
    { id: "registro", nome: "Registro modifiche", breve: "Registro", ic: "list", base: "registro" }
  ];
  function vistePer(n) {
    var v = n.viste.slice();
    BASE.forEach(function (bv) {
      if (!n[bv.serve]) return;
      var i = -1; v.forEach(function (x, j) { if (x.id === bv.id) i = j; });
      if (i < 0) v.push(bv);
      else if (!v[i].b) v[i] = Object.assign({}, bv, v[i], { base: bv.base });
    });
    GESTIONE.forEach(function (gv) {
      if (v.some(function (x) { return x.id === gv.id; })) return;
      var nome = gv.re && v.some(function (x) { return gv.re.test(x.nome); }) ? gv.alt : gv.nome;
      v.push(Object.assign({}, gv, { nome: nome, gruppo: true }));
    });
    return v;
  }
  function idBase(base) {
    var r = null;
    viste.forEach(function (v) { if (!r && (base === "crm" ? v.crm : v.base === base)) r = v.id; });
    return r;
  }
  function preparaNicchia() {
    var n = N[nicchia];
    viste = vistePer(n);
    G.carica({ n: n, k: nicchia, oggi: oggi });
    G.tabApplica(viste);
    d.documentElement.style.setProperty("--tinta", n.tinta);
    $("g-nome").textContent = n.nome;
    $("g-settore").textContent = n.settore;
    $("g-sigla").textContent = n.sigla; $("g-sigla2").textContent = n.sigla;
    $("g-io").textContent = n.utente || "MR";
    var gr = false, ges = viste.filter(function (v) { return v.gruppo; });
    /* nomi lunghi: nel menu compatto (C) e in quello in alto (D) si vede il nome breve, il nome intero resta per i lettori di schermo */
    function etichetta(v) {
      return v.breve && v.nome.length > 14 ? '<span class="g-nv-n">' + esc(v.nome) + '</span><span class="g-nv-b" aria-hidden="true">' + esc(v.breve) + "</span>" : "<span>" + esc(v.nome) + "</span>";
    }
    $("g-nav").innerHTML = viste.map(function (v) {
      var t = v.gruppo && !gr ? '<p class="g-nav-gr" role="presentation">Gestione</p>' : ""; if (v.gruppo) gr = true;
      return t + '<a href="#' + v.id + '" data-v="' + v.id + '"' + (v.gruppo ? ' class="g-nav-ge"' : "") + (v.breve && v.nome.length > 14 ? ' title="' + esc(v.nome) + '"' : "") + ">" + svg(v.ic) + etichetta(v) + "</a>";
    }).join("") +
      /* layout D: le sezioni comuni stanno in un menu "Gestione" in fondo alla barra */
      (ges.length ? '<div class="g-ged"><button type="button" class="g-ged-b" id="g-ged-b" aria-expanded="false" aria-controls="g-ged-m">Gestione<svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5"/></svg></button>' +
        '<div class="g-ged-m" id="g-ged-m" hidden>' + ges.map(function (v) { return '<a href="#' + v.id + '" data-v="' + v.id + '">' + svg(v.ic) + "<span>" + esc(v.nome) + "</span></a>"; }).join("") + "</div></div>" : "");
    CERCA_L = G.testoCerca(n); CERCA_C = "Cerca " + ((n.crm && n.crm.plur) || "clienti"); adattaCerca();
    var tab = viste.length > 5 ? viste.slice(0, 4) : viste;
    $("g-tab").innerHTML = tab.map(function (v) { return '<a href="#' + v.id + '" data-v="' + v.id + '">' + svg(v.ic) + "<span>" + esc(v.breve || v.nome) + "</span></a>"; }).join("") +
      (viste.length > 5 ? '<button type="button" id="g-altro" aria-haspopup="dialog">' + svg("piu") + "<span>Altro</span></button>" : "");
    $("g-sel-n").value = nicchia;
    crmApi = null;
  }
  /* suggerimento della ricerca: quello completo se ci sta nella casella, altrimenti la versione corta (mai tagliato) */
  var CERCA_L = "Cerca", CERCA_C = "Cerca", misura = null;
  function adattaCerca() {
    var i = $("g-cerca"); if (!i) return;
    if (!i.offsetWidth) { i.setAttribute("placeholder", CERCA_L); return; }
    var cs = getComputedStyle(i), lib = i.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    misura = misura || d.createElement("canvas").getContext("2d");
    misura.font = cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily;
    i.setAttribute("placeholder", misura.measureText(CERCA_L).width <= lib ? CERCA_L : CERCA_C);
  }
  if (window.ResizeObserver) new ResizeObserver(function () { adattaCerca(); }).observe($("g-cerca"));
  else window.addEventListener("resize", adattaCerca);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(adattaCerca);
  function trovaVista(id) { var v = null; viste.forEach(function (x) { if (x.id === id) v = x; }); return v || viste[0]; }
  function mostra(anim) {
    var v = trovaVista(decodeURIComponent((location.hash || "").slice(1))), n = N[nicchia];
    var prima = viste.indexOf(trovaVista(vistaId)), dopo = viste.indexOf(v);
    vistaId = v.id;
    var t0 = window.performance ? performance.now() : 0;
    BL = v.base === "incassi" ? vistaIncassi(n) : v.base === "andamento" ? vistaAndamento(n) : v.crm ? [{ t: "gcrm", w: "f" }] : GESTIONE.some(function (g) { return g.base === v.base; }) ? G.vista(v.base) : (v.b || []);
    var html = '<div class="g-griglia">' + BL.map(blocco).join("") + "</div>";
    var box = $("g-vista");
    if (anim && !foto) NX.vista(box, html, dopo > prima ? "dx" : "sx"); else box.innerHTML = html;
    G.dopo(box);
    var seg = d.querySelector("#g-vista .g-per-seg");
    if (seg) NX.seg(seg, cambiaPeriodo);
    disegnaGrafici();
    d.querySelectorAll("#g-nav a, #g-tab a").forEach(function (a) { if (a.getAttribute("data-v") === v.id) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    var gb = $("g-ged-b"); if (gb) gb.classList.toggle("on", !!v.gruppo);
    var attivo = d.querySelector('#g-nav a[aria-current="page"]');
    if (attivo && stile === "d" && attivo.parentNode.scrollWidth > attivo.parentNode.clientWidth) {
      var nv = attivo.parentNode; nv.scrollLeft = Math.max(0, attivo.offsetLeft - nv.clientWidth / 2 + attivo.offsetWidth / 2);
    }
    var altro = $("g-altro");
    if (altro) { var fuori = viste.indexOf(v) >= 4; altro.setAttribute("aria-selected", fuori ? "true" : "false"); altro.querySelector("span").textContent = fuori ? (v.breve || v.nome) : "Altro"; }
    $("g-titolo").textContent = v.nome; $("g-tit-pic").textContent = v.nome;
    d.title = v.nome + " · " + n.settore + " · Demo gestionale | Noxford Agency";
    d.body.classList.toggle("g-v-crm", !!v.crm);
    contaCheck(); segnaScorrimento();
    if (t0) d.documentElement.setAttribute("data-g-ms", String(Math.round(performance.now() - t0)));
  }
  /* tabelle più larghe del riquadro: sfumatura sul lato dove c'è altro da vedere */
  function segnaScorrimento(el) {
    (el ? [el] : d.querySelectorAll("#g-vista .g-tw, #g-vista .g-ag, #g-vista .nx-crm-tw")).forEach(function (t) {
      var dx = t.scrollWidth - t.clientWidth - t.scrollLeft > 4, sx = t.scrollLeft > 4;
      t.classList.toggle("g-piu-dx", dx); t.classList.toggle("g-piu-sx", sx);
    });
  }
  d.addEventListener("scroll", function (e) { var t = e.target; if (t && t.classList && (t.classList.contains("g-tw") || t.classList.contains("g-ag") || t.classList.contains("nx-crm-tw"))) segnaScorrimento(t); }, true);
  window.addEventListener("resize", function () { segnaScorrimento(); });
  function applicaStile() {
    d.body.setAttribute("data-stile", stile);
    if (segStile) segStile.scegli(stile);
    setTimeout(function () { disegnaGrafici(); segnaScorrimento(); }, 0);
  }
  function contaCheck() {
    d.querySelectorAll("#g-vista .t-check").forEach(function (s) {
      var n = s.querySelectorAll("input:not(:checked)").length, c = s.querySelector(".g-conta");
      if (c) c.textContent = n ? n + " da fare" : "tutto fatto";
    });
  }

  /* ---------- intestazione e controlli della demo ---------- */
  $("g-oggi").textContent = GIORNI[oggi.getDay()].replace(/^./, function (c) { return c.toUpperCase(); }) + " " + oggi.getDate() + " " + MESIL[oggi.getMonth()] + " " + oggi.getFullYear();
  var sel = $("g-sel-n");
  sel.innerHTML = ELENCO.map(function (e) { return '<option value="' + esc(e[0]) + '">' + esc(e[1]) + "</option>"; }).join("");
  function cambiaNicchia(k) {
    if (k === nicchia) return;
    carica(k, function () {
      nicchia = k; PER = "12"; preparaNicchia();
      try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
      scriviUrl(); mostra(true); window.scrollTo(0, 0);
    });
  }
  sel.addEventListener("change", function () { cambiaNicchia(sel.value); });
  segStile = NX.seg($("g-seg-stile"), function (v) { stile = v; applicaStile(); scriviUrl(); });
  NX.pref.collega($("g-tg-tema"), "tema");
  NX.pref.collega($("g-tg-vetro"), "vetro");

  /* sul telefono le opzioni della demo stanno in un foglio */
  $("g-demo-btn").addEventListener("click", function () {
    var f = NX.foglio.apri({
      titolo: "Opzioni della demo",
      html: '<label class="nx-campo"><span>Settore</span><select class="g-f-n">' + sel.innerHTML + "</select></label>" +
        '<div class="nx-campo"><span>Layout</span><div class="nx-seg pieno g-f-s" role="group" aria-label="Layout"><button type="button" data-v="a">A</button><button type="button" data-v="b">B</button><button type="button" data-v="c">C</button><button type="button" data-v="d">D</button></div></div>' +
        '<ul class="nx-lista"><li><label class="nx-cella nx-toggle" style="justify-content:space-between"><span>Tema scuro</span><input type="checkbox" class="g-f-t"><i></i></label></li><li><label class="nx-cella nx-toggle" style="justify-content:space-between"><span>Effetto vetro</span><input type="checkbox" class="g-f-v"><i></i></label></li></ul>' +
        '<p class="g-ia-n" style="margin-top:16px">Progetto dimostrativo: attività inventata, dati di esempio. Le modifiche restano solo in questo browser.</p>' +
        '<button type="button" class="nx-btn pieno g-f-rip" style="margin-top:12px">Ripristina dati demo</button>'
    });
    var s = f.querySelector(".g-f-n"); s.value = nicchia;
    s.addEventListener("change", function () { cambiaNicchia(s.value); });
    f.querySelectorAll(".g-f-s button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-v") === stile ? "true" : "false"); });
    NX.seg(f.querySelector(".g-f-s"), function (v) { stile = v; applicaStile(); scriviUrl(); });
    NX.pref.collega(f.querySelector(".g-f-t"), "tema");
    NX.pref.collega(f.querySelector(".g-f-v"), "vetro");
    f.querySelector(".g-f-rip").addEventListener("click", function () { NX.foglio.chiudi(f); setTimeout(function () { var b = d.querySelector("[data-g-ripristina]"); if (b) b.click(); }, 60); });
  });

  /* ---------- menu "Gestione" del layout D (mouse e tastiera) ---------- */
  function gedChiudi(fuoco) {
    var b = $("g-ged-b"), m = $("g-ged-m"); if (!b || !m || m.hidden) return;
    m.hidden = true; b.setAttribute("aria-expanded", "false"); if (fuoco) b.focus();
  }
  function gedApri(primo) {
    var b = $("g-ged-b"), m = $("g-ged-m"); if (!b || !m) return;
    m.hidden = false; b.setAttribute("aria-expanded", "true");
    if (primo) { var a = m.querySelector('a[aria-current="page"]') || m.querySelector("a"); if (a) a.focus(); }
  }
  $("g-nav").addEventListener("click", function (e) {
    if (e.target.closest("#g-ged-b")) { if ($("g-ged-m").hidden) gedApri(e.detail === 0); else gedChiudi(false); return; }
    if (e.target.closest("#g-ged-m a")) gedChiudi(false);
  });
  $("g-nav").addEventListener("keydown", function (e) {
    var m = $("g-ged-m"); if (!m) return;
    if (e.target.id === "g-ged-b" && e.key === "ArrowDown") { e.preventDefault(); gedApri(true); return; }
    if (!e.target.closest("#g-ged-m")) return;
    var l = [].slice.call(m.querySelectorAll("a")), i = l.indexOf(e.target);
    if (e.key === "Escape") { e.preventDefault(); gedChiudi(true); }
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); l[(i + (e.key === "ArrowDown" ? 1 : -1) + l.length) % l.length].focus(); }
  });
  $("g-nav").addEventListener("focusout", function (e) { var g = e.target.closest(".g-ged"); if (g && e.relatedTarget && !g.contains(e.relatedTarget)) gedChiudi(false); });
  d.addEventListener("click", function (e) { if (!e.target.closest(".g-ged")) gedChiudi(false); });
  d.addEventListener("keydown", function (e) { if (e.key === "Escape" && $("g-ged-m") && !$("g-ged-m").hidden) gedChiudi(true); });

  /* ---------- eventi ---------- */
  window.addEventListener("hashchange", function () { mostra(true); scriviUrl(); window.scrollTo(0, 0); NX.foglio.chiudi(); });
  /* il collegamento "Vai al contenuto" non deve cambiare vista */
  d.querySelector(".g-salta").addEventListener("click", function (e) { e.preventDefault(); $("g-vista").focus(); });
  $("g-tab").addEventListener("click", function (e) {
    if (!e.target.closest("#g-altro")) return;
    var resto = viste.slice(4);
    var voce = function (v) { return '<li><a class="nx-cella ic" href="#' + v.id + '"' + (v.id === vistaId ? ' aria-current="page"' : "") + '><span class="nx-c-ic">' + svg(v.ic) + '</span><span class="nx-c-tx"><b>' + esc(v.nome) + '</b></span><i class="nx-chev"></i></a></li>'; };
    var mest = resto.filter(function (v) { return !v.gruppo; }), ges = resto.filter(function (v) { return v.gruppo; });
    var f = NX.foglio.apri({ titolo: "Altre sezioni", html: (mest.length ? '<ul class="nx-lista">' + mest.map(voce).join("") + "</ul>" : "") + (ges.length ? '<p class="nx-gruppo-t g-altro-gr">Gestione</p><ul class="nx-lista">' + ges.map(voce).join("") + "</ul>" : "") });
    f.addEventListener("click", function (ev) { if (ev.target.closest("a")) NX.foglio.chiudi(f); });
  });
  var vista = $("g-vista");
  vista.addEventListener("change", function (e) { if (e.target.matches(".g-check input")) contaCheck(); });
  /* ricerca dentro una tabella: filtra le righe senza ridisegnare (il campo resta attivo) */
  vista.addEventListener("input", function (e) {
    if (!e.target.matches(".g-tcerca input")) return;
    var sez = e.target.closest("[data-k]"), b = BL[+sez.getAttribute("data-k")], v = e.target.value.trim().toLowerCase(), vis = 0;
    b._q = e.target.value;
    var lista = sez.querySelectorAll("tbody tr[data-tq]"); if (!lista.length) lista = sez.querySelectorAll(".g-tl li[data-tq]");
    sez.querySelectorAll("[data-tq]").forEach(function (el) { el.hidden = !!v && el.getAttribute("data-tq").indexOf(v) < 0; });
    lista.forEach(function (el) { if (!el.hidden) vis++; });
    var vu = sez.querySelector(".g-tvuoto"); if (vu) { vu.hidden = vis > 0; vu.textContent = "Nessuna riga contiene «" + e.target.value.trim() + "»."; }
  });
  vista.addEventListener("click", function (e) {
    var t = e.target.closest("[data-az]"), sez = e.target.closest("[data-k]");
    if (!t || !sez) {
      if (e.target.closest('[data-nx-azione="tutti"]') && sez) { var bb = BL[+sez.getAttribute("data-k")]; bb._f = "tutti"; bb._q = ""; ridisegna(+sez.getAttribute("data-k")); }
      return;
    }
    var k = +sez.getAttribute("data-k"), b = BL[k], az = t.getAttribute("data-az"), i = +t.getAttribute("data-i");
    if (az === "filtro") { b._f = t.getAttribute("data-f"); ridisegna(k); var s2 = d.querySelector('#g-vista [data-k="' + k + '"] .g-tw, #g-vista [data-k="' + k + '"] .g-tl'); if (s2) s2.classList.add("nx-entra"); return; }
    if (az === "riga") { esegui(b, k, i); return; }
    if (az === "apri") { apriRiga(b, k, i); return; }
    if (az === "esp") { esporta(b); return; }
    if (az === "esp-g") { G.scarica(b.esporta === true ? nomeFile(b.h) : b.esporta, GX.righe(b)); NX.toast("Dati del grafico esportati in CSV."); return; }
    if (az === "esp-and") { esportaAndamento(N[nicchia]); return; }
    if (az === "imp") { importaTab(b, k); return; }
    if (az === "cella") { apriCella(b, k, i); return; }
    if (az === "ia") { apriIA(b); return; }
    if (az === "ev") { NX.foglio.apri({ titolo: t.getAttribute("data-t"), html: '<p style="margin:0 0 16px;color:var(--nx-tx2)">' + esc(t.getAttribute("data-s")) + '</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="nx-btn p" data-chiudi>Segna arrivato</button><button type="button" class="nx-btn" data-chiudi>Sposta</button></div>' }).addEventListener("click", function (ev) { if (ev.target.closest("[data-chiudi]")) { NX.foglio.chiudi(); NX.toast("Fatto: nella demo l'agenda non cambia."); } }); }
  });

  function esegui(b, k, i) {
    var r = b.r[i], ultima = b.c.length - 1;
    if (b.incassi) {
      G.incassa(i);
      mostra(false);
      NX.toast(r[0] + ": " + puro(r[2]) + " segnati come incassati.");
      return;
    }
    r[ultima] = b.azione.a; ridisegna(k);
    G.tabSalva(vistaId, k, b); G.log(puro(r[0]) + ": " + minIn(puro(b.azione.a)), trovaVista(vistaId).nome, puro(b.h || "")); G.salva();
    NX.toast(puro(r[0]) + ": " + minIn(puro(b.azione.a)) + ".");
  }
  function apriRiga(b, k, i) {
    var r = b.r[i], ultima = b.c.length - 1, az = b.azione;
    var f = NX.foglio.apri({
      titolo: puro(r[0]),
      html: '<ul class="nx-lista">' + b.c.slice(1).map(function (c, j) { var v = r[j + 1]; return '<li><div class="nx-cella"><span class="nx-c-tx"><small style="margin:0">' + tx(c) + "</small><b>" + (pill(v) || tx(v)) + "</b></span></div></li>"; }).join("") + "</ul>",
      piede: az && r[ultima] !== az.a ? '<button type="button" class="nx-btn p g-f-az">' + esc(az.l) + "</button>" : null
    });
    var bt = f.querySelector(".g-f-az");
    if (bt) bt.addEventListener("click", function () { NX.foglio.chiudi(f); esegui(b, k, i); });
  }
  /* esporta le righe che si vedono (filtro e ricerca applicati) */
  function esporta(b) {
    var rows = righeTab(b).map(function (o) { return o.r; });
    G.scarica(typeof b.esporta === "string" ? b.esporta : nomeFile(b.h), [b.c.map(txt)].concat(rows.map(function (r) { return r.map(puro); })));
    NX.toast("Esportate " + rows.length + (rows.length === 1 ? " riga" : " righe") + " in CSV.");
  }
  /* importazione nelle tabelle della nicchia: anteprima, abbinamento, doppioni (stesse prime due colonne), riepilogo */
  function importaTab(b, k) {
    var cols = b.c.slice(0, -1), vid = vistaId;
    var chiaveR = function (r) { return G.u.norm(puro(r[0])) + "|" + G.u.norm(puro(r[1] || "")); };
    var es = [cols].concat(b.imp.es.map(function (r) { return r.map(txt); }));
    if (b.r[0]) es.push(cols.map(function (_, j) { return puro(b.r[0][j] || ""); }));
    G.importa({
      titolo: "Importa " + b.imp.cosa, cosa: b.imp.cosa,
      campi: cols.map(function (c, j) { return { k: "c" + j, l: txt(c), obbl: j === 0 }; }),
      esempio: NX.csv.scrivi(es),
      chiave: function (v) { return [G.u.norm(v.c0) + "|" + G.u.norm(v.c1 || "")]; },
      trova: function (v) { var kk = G.u.norm(v.c0) + "|" + G.u.norm(v.c1 || ""), r = null; b.r.forEach(function (x) { if (!r && chiaveR(x) === kk) r = x; }); return r; },
      descr: function (r) { return r.slice(0, -1).map(puro).filter(function (x) { return x && x !== "—"; }).slice(0, 3).join(" · "); },
      applica: function (recs, fonte) {
        var nu = 0, un = 0, sa = 0;
        recs.forEach(function (o) {
          var dest = o.es || (o.dentro && o.dentro._r) || null;
          if (o.scelta === "salta") { sa++; return; }
          if (o.scelta === "unisci" && dest) { cols.forEach(function (_, j) { if ((!dest[j] || dest[j] === "—") && o.v["c" + j]) dest[j] = o.v["c" + j]; }); o._r = dest; un++; return; }
          var r = cols.map(function (_, j) { return o.v["c" + j] || "—"; }).concat(["info|Importato"]); b.r.unshift(r); o._r = r; nu++;
        });
        b._f = "tutti"; b._q = ""; ridisegna(k);
        G.tabSalva(vid, k, b); G.log("Importazione in «" + puro(b.h || b.imp.cosa) + "» da " + fonte + ": " + nu + " nuove, " + un + " unite, " + sa + " saltate", trovaVista(vid).nome, ""); G.salva();
        return { nuovi: nu, uniti: un, saltati: sa };
      }
    });
  }
  function apriCella(b, k, i) {
    var r = b.r[i], stati = b.stati || [];
    var f = NX.foglio.apri({
      titolo: puro(r[0]),
      html: '<p style="margin:0 0 16px;color:var(--nx-tx2)">' + (tx(r[2]) || "Nessuna nota") + "</p>" +
        (stati.length ? '<div class="nx-campo"><span>Cambia lo stato</span><div class="nx-chips g-f-st" role="group" aria-label="Stato">' + stati.map(function (s) { return '<button type="button" class="nx-chip" data-s="' + esc(s) + '" aria-pressed="' + (puro(s) === puro(r[1])) + '">' + esc(puro(s)) + "</button>"; }).join("") + "</div></div>" : "")
    });
    f.addEventListener("click", function (e) {
      var c = e.target.closest(".g-f-st .nx-chip"); if (!c) return;
      r[1] = c.getAttribute("data-s"); ridisegna(k); NX.foglio.chiudi(f);
      G.tabSalva(vistaId, k, b); G.log(puro(r[0]) + ": " + minIn(puro(r[1])), trovaVista(vistaId).nome, puro(b.h || "")); G.salva();
      NX.toast(puro(r[0]) + ": " + minIn(puro(r[1])) + ".");
    });
  }
  function apriIA(b) {
    var testo = txt(b.bozza || b.p);
    var f = NX.foglio.apri({
      titolo: b.h,
      html: '<p class="g-ia-tag"><span class="g-ia-l">' + svg("spark") + 'IA</span>Testo di esempio, scritto per questa demo</p><div class="g-bozza">' + esc(testo).replace(/\n/g, "<br>") + '</div><p class="g-ia-n">In uso reale l\'IA prepara la bozza con i vostri dati; una persona la controlla prima di mandarla.</p>',
      piede: '<button type="button" class="nx-btn g-f-copia">' + svg("copia") + 'Copia il testo</button><button type="button" class="nx-btn p g-f-ok">Va bene</button>'
    });
    f.querySelector(".g-f-copia").addEventListener("click", function () {
      var ok = function () { NX.toast("Testo copiato."); }, ko = function () { NX.toast("Non riesco a copiare: seleziona il testo a mano.", "no"); };
      try { navigator.clipboard.writeText(testo).then(ok, ko); } catch (e) { ko(); }
    });
    f.querySelector(".g-f-ok").addEventListener("click", function () { NX.foglio.chiudi(f); });
  }

  /* ---------- collegamento con la base comune (base-viste.js) ---------- */
  G.avvia({
    get n() { return N[nicchia]; }, get k() { return nicchia; }, oggi: oggi, svg: svg, puro: puro, txt: txt,
    viste: function () { return viste; }, vistaId: function () { return vistaId; }, idBase: idBase,
    blocco: function (id, k) { var v = trovaVista(id); return v && v.b ? v.b[k] : null; },
    vai: function (id) { if (decodeURIComponent((location.hash || "").slice(1)) === id) { mostra(false); window.scrollTo(0, 0); } else location.hash = id; },
    ridisegna: function () { mostra(false); },
    ripristinaNicchia: function () { carica(nicchia, function () { preparaNicchia(); mostra(false); }, true); }
  });

  /* ---------- avvio: prima si carica il file della nicchia ---------- */
  applicaStile();
  NX.titoloGrande($("g-top"), 40);
  carica(nicchia, function () {
    preparaNicchia(); scriviUrl(); mostra(false);
    d.documentElement.classList.add("g-pronto");
  });
})();
