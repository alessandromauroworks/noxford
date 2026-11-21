/* Base comune del motore gestionali Noxford · dati (v4, 18/11/2026).
   Una sola fonte di verità per ogni nicchia, salvata nel browser (localStorage "g-dati-<nicchia>") e ancora lì dopo il ricaricamento:
   - clienti del CRM con storico (chiamate, messaggi, appuntamenti, note), prossime azioni e documenti allegati;
   - movimenti di entrate e uscite (in centesimi, così i totali tornano al centesimo);
   - chiusure dei mesi (il mese si chiude da solo dal 1° del mese dopo), obiettivi, registro delle modifiche.
   I dati di partenza si ricavano da quelli della nicchia (crm, incassi, andamento, viste) e da campi facoltativi
   descritti in nicchie/LEGGIMI-blocchi.md ("Base comune v4"). Niente viene inviato a server. */
(function () {
  "use strict";
  var G = window.G = window.G || {};
  var GG = 864e5, VER = 4;
  var MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
  var MESIL = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
  G.MESI = MESI; G.MESIL = MESIL;

  /* ---------- utilità ---------- */
  function p2(n) { return (n < 10 ? "0" : "") + n; }
  function ds(dt) { return dt.getFullYear() + "-" + p2(dt.getMonth() + 1) + "-" + p2(dt.getDate()); }
  function dts(dt) { return ds(dt) + "T" + p2(dt.getHours()) + ":" + p2(dt.getMinutes()); }
  function dd(s) { var a = String(s || "").split(/[-T:]/); return new Date(+a[0], (+a[1] || 1) - 1, +a[2] || 1, +a[3] || 0, +a[4] || 0); }
  function ym(dt) { return dt.getFullYear() + "-" + p2(dt.getMonth() + 1); }
  function ymAdd(k, n) { var a = k.split("-"), y = +a[0], m = +a[1] - 1 + n; y += Math.floor(m / 12); m = ((m % 12) + 12) % 12; return y + "-" + p2(m + 1); }
  function ymLab(k) { var a = String(k).split("-"); return MESIL[+a[1] - 1] + " " + a[0]; }
  function gMese(k) { var a = k.split("-"); return new Date(+a[0], +a[1], 0).getDate(); }
  function piuGiorni(dt, n) { var x = new Date(dt); x.setDate(x.getDate() + n); return x; }
  function giorniTra(a, b) { return Math.round((dd(b.slice(0, 10)) - dd(a.slice(0, 10))) / GG); }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, ""); }
  function slug(s) { return String(s || "file").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "file"; }
  function minIn(s) { s = String(s || ""); return /^[A-ZÀ-Ý][a-zà-ÿ]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s; }
  function somma(a) { return a.reduce(function (t, x) { return t + x; }, 0); }
  function rng(seme) {
    var a = 2166136261;
    for (var i = 0; i < seme.length; i++) { a ^= seme.charCodeAt(i); a = Math.imul(a, 16777619); }
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  /* divide un totale in centesimi secondo dei pesi, con la somma esatta */
  function dividi(tot, pesi) {
    var s = somma(pesi), out = [], acc = 0;
    if (!(s > 0)) { pesi = pesi.map(function () { return 1; }); s = pesi.length; }
    pesi.forEach(function (p, i) { var v = i === pesi.length - 1 ? tot - acc : Math.round(tot * p / s); out.push(v); acc += v; });
    return out;
  }
  G.u = { p2: p2, ds: ds, dts: dts, dd: dd, ym: ym, ymAdd: ymAdd, ymLab: ymLab, gMese: gMese, piuGiorni: piuGiorni, giorniTra: giorniTra, norm: norm, slug: slug };

  /* importi in centesimi -> "1.234,56 €" (segno meno tipografico) */
  G.eur = function (c, intero) {
    c = Math.round(c || 0);
    var neg = c < 0; c = Math.abs(c);
    var e = Math.floor(c / 100), ce = c % 100;
    return (neg ? "−" : "") + String(e).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (intero ? "" : "," + p2(ce)) + " €";
  };
  /* testo scritto dall'utente -> centesimi (accetta 1.234,56 · 1234.56 · 1234) ; null se non valido */
  G.leggiImporto = function (s) {
    s = String(s || "").trim().replace(/\s|€/g, "");
    if (!s) return null;
    if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(s)) s = s.replace(/\./g, "").replace(",", ".");
    else if (/^\d+(,\d{1,2})?$/.test(s)) s = s.replace(",", ".");
    else if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
    var v = Math.round(parseFloat(s) * 100);
    return isFinite(v) ? v : null;
  };

  /* ---------- CSV sicuro: formule neutralizzate ---------- */
  /* stringhe che iniziano con = + - @ (o tab, a capo) prendono un apostrofo davanti, così Excel non esegue niente.
     I numeri (type number) li scrive il motore: escono con la virgola decimale e senza apostrofo. */
  G.csvSicuro = function (righe) {
    return righe.map(function (r) {
      return (r || []).map(function (x) {
        if (typeof x === "number") return isFinite(x) ? String(Math.round(x * 100) / 100).replace(".", ",") : "";
        x = x == null ? "" : String(x);
        return /^[=+\-@\t\r]/.test(x) ? "'" + x : x;
      });
    });
  };
  G.scarica = function (nome, righe) { NX.csv.scarica(nome, G.csvSicuro(righe)); };
  /* scarica un file (Blob) senza aprirlo nella pagina */
  G.scaricaBlob = function (nome, blob) {
    var a = document.createElement("a"), u = URL.createObjectURL(blob);
    a.href = u; a.download = nome; a.rel = "noopener"; a.style.display = "none"; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 1500);
  };

  /* ---------- stato ---------- */
  var S = null, C = null, cache = null;
  G.stato = function () { return S; };
  G.ctx = function () { return C; };
  function chiave() { return "g-dati-" + C.k; }
  G.adesso = function () { var o = C.oggi, r = new Date(); return new Date(o.getFullYear(), o.getMonth(), o.getDate(), r.getHours(), r.getMinutes(), r.getSeconds()); };
  G.oggiS = function () { return ds(C.oggi); };
  G.meseCorrente = function () { return ym(C.oggi); };
  G.id = function (p) { S.seq = (S.seq || 1) + 1; return (p || "x") + S.seq.toString(36) + Math.random().toString(36).slice(2, 5); };
  function impronta() {
    var n = C.n, t = JSON.stringify([n.crm && n.crm.dati, n.incassi && [n.incassi.base, n.incassi.voci], n.andamento && n.andamento.fine, n.bilancio, n.appuntamenti]);
    var h = 0; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
    return h;
  }
  /* carica (o prepara la prima volta) i dati della nicchia */
  G.carica = function (ctx) {
    C = ctx; cache = null;
    var raw = NX.leggi(chiave()), s = null;
    try { s = raw ? JSON.parse(raw) : null; } catch (e) { s = null; }
    var rifai = !s || s.v !== VER || !Array.isArray(s.clienti) || !Array.isArray(s.mov);
    /* dati mai toccati dall'utente: si rigenerano se è cambiato il mese o se la nicchia ha dati nuovi */
    if (!rifai && !s.toccato && (s.genMese !== ym(C.oggi) || s.impronta !== impronta())) rifai = true;
    if (rifai) { S = genera(); scrivi(); } else S = s;
    applicaIncassi();
    if (chiudiMesi()) scrivi();
    return S;
  };
  function scrivi() {
    try { localStorage.setItem(chiave(), JSON.stringify(S)); return true; }
    catch (e) { if (window.NX) NX.toast("Spazio del browser pieno: elimina qualche documento allegato.", "no"); return false; }
  }
  /* salva dopo una modifica dell'utente: registra, segna i dati come "toccati", avvisa le viste */
  G.salva = function () {
    S.toccato = true; cache = null;
    var ok = scrivi();
    if (G.rete && !G.rete.online()) { S.coda = (S.coda || 0) + 1; scrivi(); }
    document.dispatchEvent(new CustomEvent("g:dati"));
    return ok;
  };
  G.ripristina = function () {
    try { localStorage.removeItem(chiave()); localStorage.removeItem("nx-crm-" + C.k); } catch (e) {}
    G.bozza.svuota();
    S = genera(); applicaIncassi(); chiudiMesi(); scrivi(); cache = null;
    document.dispatchEvent(new CustomEvent("g:dati"));
  };
  G.utente = function () { return S.utente || "Utente di esempio"; };

  /* ---------- registro delle modifiche ---------- */
  G.log = function (cosa, dove, det) {
    S.registro.unshift({ d: dts(G.adesso()), chi: G.utente(), cosa: String(cosa), dove: dove || "", det: det ? String(det) : "" });
    if (S.registro.length > 400) S.registro.length = 400;
  };

  /* ---------- risorse dell'agenda (chi riceve gli appuntamenti) ---------- */
  G.risorse = function () {
    var n = C.n;
    if (n.appuntamenti && n.appuntamenti.ris && n.appuntamenti.ris.length) return { ris: n.appuntamenti.ris.slice(0, 5), da: n.appuntamenti.da || 8, a: n.appuntamenti.a || 19, cosa: n.appuntamenti.cosa || "Appuntamento" };
    var trovato = null;
    (n.viste || []).forEach(function (v) {
      (v.b || []).forEach(function (b) {
        if (!trovato && b.t === "agenda" && b.ris && b.ris.length <= 4 && !/mezzi|attrezz|sala di|turni|udienz|tavol/i.test(b.h || "")) trovato = b;
      });
    });
    if (trovato) return { ris: trovato.ris.slice(), da: Math.max(7, Math.min(trovato.da || 8, 10)), a: Math.min(21, Math.max(trovato.a || 19, 17)), cosa: "Appuntamento" };
    return { ris: ["Agenda"], da: 8, a: 19, cosa: "Appuntamento" };
  };

  /* ---------- generazione dei dati di partenza ---------- */
  var TESTI = {
    chiamata: ["Telefonata: aggiornamento sullo stato", "Ha chiamato per una domanda", "Richiamato per confermare", "Telefonata: concordati i prossimi passi"],
    messaggio: ["Messaggio: promemoria dell'appuntamento", "Email con il riepilogo", "Messaggio: mandati i documenti richiesti", "Risposto su WhatsApp"],
    appuntamento: ["Appuntamento", "Incontro in sede", "Appuntamento di controllo"]
  };
  var AZIONI = ["Richiamare per un aggiornamento", "Mandare il riepilogo via email", "Fissare il prossimo appuntamento", "Chiedere i documenti mancanti", "Preparare il preventivo"];
  var USCITE = [["Personale", 0.31, 1, 27], ["Affitto e utenze", 0.08, 1, 5], ["Fornitori e materiali", 0.13, 0, 9], ["Software e servizi", 0.025, 1, 12], ["Pubblicità", 0.035, 0, 15]];

  function genera() {
    var n = C.n, R = rng("noxford-" + C.k), oggi = C.oggi, ora = G.adesso();
    var s = { v: VER, k: C.k, gen: ds(oggi), genMese: ym(oggi), impronta: impronta(), toccato: false, seq: 1, clienti: [], mov: [], chiusure: {}, obiettivi: {}, registro: [], letti: [], tab: {}, coda: 0, utente: "Utente di esempio" };
    var bk = S; S = s; /* G.id usa S */
    var RS = G.risorse(), cr = n.crm || { fasi: ["Nuovo"], dati: [], campi: [] }, fasi = cr.fasi, campi = cr.campi || [];
    var inizioMese = new Date(oggi.getFullYear(), oggi.getMonth(), 1);
    /* occupazione delle risorse per evitare appuntamenti sovrapposti */
    var occ = {};
    function libero(giorno, r, h, dur) {
      var k = giorno + "|" + r; occ[k] = occ[k] || [];
      var ok = occ[k].every(function (x) { return h + dur / 60 <= x[0] || h >= x[1]; });
      if (ok) occ[k].push([h, h + dur / 60]);
      return ok;
    }
    function orario(dt, h) { var x = new Date(dt); x.setHours(Math.floor(h), Math.round((h % 1) * 60), 0, 0); return x; }
    var sceglie = function (a) { return a[Math.floor(R() * a.length)]; };

    (cr.dati || []).forEach(function (c, i) {
      var ult = typeof c.ultimo === "number" ? c.ultimo : 7;
      var x = {}; campi.forEach(function (f) { if (c[f.k] != null && c[f.k] !== "") x[f.k] = String(c[f.k]); });
      var argomento = campi.length && x[campi[0].k] ? x[campi[0].k] : "";
      var fi = Math.max(0, fasi.indexOf(c.fase));
      var last = piuGiorni(oggi, -ult);
      var hh = 9 + Math.floor(R() * 8) + (R() < .5 ? 0 : .5);
      if (ult === 0) hh = Math.max(8, Math.min(hh, ora.getHours() + ora.getMinutes() / 60 - 1));
      last = orario(last, hh);
      var nuovo = fi === 0 && ult < oggi.getDate();
      var creato = nuovo ? piuGiorni(last, -Math.floor(R() * 2)) : piuGiorni(last, -(70 + Math.floor(R() * 640)));
      if (nuovo && creato < inizioMese) creato = new Date(inizioMese);
      var st = [];
      var tipo0 = ult === 0 ? "chiamata" : sceglie(["chiamata", "messaggio", "appuntamento"]);
      st.push({ id: G.id("s"), tipo: tipo0, d: dts(last), t: sceglie(TESTI[tipo0]) + (tipo0 === "appuntamento" && argomento ? " · " + argomento : ""), dur: tipo0 === "appuntamento" ? 45 : null, con: tipo0 === "appuntamento" ? RS.ris[i % RS.ris.length] : null });
      (c.note || []).forEach(function (t, j) { st.push({ id: G.id("s"), tipo: "nota", d: dts(orario(piuGiorni(last, -j * 2), 9 + (j % 3))), t: String(t) }); });
      (c.storico || []).forEach(function (e) { st.push({ id: G.id("s"), tipo: e[0], d: dts(orario(piuGiorni(oggi, e[1]), 10)), t: String(e[2] || ""), dur: e[0] === "appuntamento" ? 45 : null, con: e[0] === "appuntamento" ? RS.ris[0] : null }); });
      var cur = piuGiorni(last, -(c.note || []).length * 2), prec = nuovo ? 0 : 2 + Math.floor(R() * 3);
      for (var j = 0; j < prec; j++) {
        var gap = (i % 4 === 2 && j === 0) ? 75 + Math.floor(R() * 40) : 6 + Math.floor(R() * 28);
        cur = piuGiorni(cur, -gap);
        if (cur <= creato) break;
        var tp = sceglie(["chiamata", "messaggio", "appuntamento", "chiamata"]);
        st.push({ id: G.id("s"), tipo: tp, d: dts(orario(cur, 9 + Math.floor(R() * 8))), t: sceglie(TESTI[tp]) + (tp === "appuntamento" && argomento ? " · " + argomento : ""), dur: tp === "appuntamento" ? 45 : null, con: tp === "appuntamento" ? RS.ris[(i + j) % RS.ris.length] : null });
      }
      st.push({ id: G.id("s"), tipo: "nota", d: dts(orario(creato, 9)), t: nuovo ? "Primo contatto: scheda creata" : "Scheda creata" + (argomento ? " · " + argomento : "") });
      /* appuntamenti in arrivo (solo dopo l'ora attuale, così l'ultimo contatto resta quello della nicchia) */
      var ultimaFase = fi === fasi.length - 1;
      if (!ultimaFase && R() < .7) {
        for (var t = 0; t < 8; t++) {
          var off = i < 4 ? 0 : 1 + Math.floor(R() * 6);
          var g = piuGiorni(oggi, off); if (g.getDay() === 0) g = piuGiorni(g, 1); if (g.getDay() === 6) g = piuGiorni(g, 2);
          var h = RS.da + 1 + Math.floor(R() * Math.max(1, (RS.a - RS.da - 2) * 2)) / 2;
          if (ds(g) === ds(oggi) && h < ora.getHours() + ora.getMinutes() / 60 + .5) { if (t < 7) continue; g = piuGiorni(oggi, 1); if (g.getDay() === 6) g = piuGiorni(g, 2); }
          var dur = sceglie([30, 45, 60]), r = RS.ris[(i + t) % RS.ris.length];
          if (!libero(ds(g), r, h, dur)) continue;
          st.push({ id: G.id("s"), tipo: "appuntamento", d: dts(orario(g, h)), t: RS.cosa + (argomento ? " · " + argomento : ""), dur: dur, con: r });
          break;
        }
      }
      st.sort(function (a, b) { return a.d < b.d ? 1 : -1; });
      /* prossime azioni */
      var az = [];
      if (c.azioni) c.azioni.forEach(function (a) { az.push({ id: G.id("a"), t: String(a[0]), d: ds(piuGiorni(oggi, +a[1] || 0)), ok: false }); });
      else if (!ultimaFase && R() < .65) az.push({ id: G.id("a"), t: (cr.toni && /wait|no/.test(cr.toni[fi] || "")) ? "Sollecitare e richiamare" : AZIONI[(i + 2) % AZIONI.length], d: ds(piuGiorni(oggi, [-2, 0, 1, 3, 7, 2][i % 6])), ok: false });
      /* documenti allegati (di esempio, generati in PDF quando si scaricano) */
      var doc = [];
      if (c.documenti) c.documenti.forEach(function (dc) { doc.push({ id: G.id("d"), nome: String(dc[0]), tipo: String(dc[1] || "Documento"), d: ds(piuGiorni(last, -3)), gen: "generico", es: true }); });
      else {
        if (!nuovo) doc.push({ id: G.id("d"), nome: "Informativa privacy firmata", tipo: "Privacy", d: ds(creato), gen: "privacy", es: true });
        if (fi >= 2) doc.push({ id: G.id("d"), nome: "Contratto di servizio", tipo: "Contratto", d: ds(piuGiorni(creato, 3)), gen: "contratto", es: true });
        else if (fi === 1) doc.push({ id: G.id("d"), nome: "Preventivo", tipo: "Preventivo", d: ds(piuGiorni(last, -1)), gen: "preventivo", es: true });
      }
      s.clienti.push({ id: "c" + (i + 1), nome: String(c.nome || "Senza nome"), tel: String(c.tel || ""), email: String(c.email || ""), fase: fasi[fi], x: x, creato: ds(creato), st: st, az: az, doc: doc, es: true });
    });

    /* ---------- movimenti ---------- */
    var cur = ym(oggi);
    var A = n.andamento, se = null;
    if (A && A.serie) A.serie.forEach(function (sr) { if (!se && (sr.u === "€" || sr.u === "k") && !sr.media) se = sr; });
    var mesi = [], cats = [], vals = [];
    if (se) {
      var N = se.v.length, fine = A.fine || ymAdd(cur, -1);
      for (var m = 0; m < N; m++) mesi.push(ymAdd(fine, m - (N - 1)));
      var tot = se.v.map(function (x) { return x == null ? null : (se.u === "k" ? x * 1000 : x); });
      var pila = A.pila && A.pila.v && A.pila.v.length ? A.pila : null;
      if (pila) {
        cats = pila.nomi.slice();
        vals = cats.map(function () { return []; });
        tot.forEach(function (t, mi) {
          if (t == null) { cats.forEach(function (_, j) { vals[j].push(null); }); return; }
          var parti = dividi(Math.round(t * 100), pila.v.map(function (r) { return Math.max(0, r[mi] || 0); }));
          parti.forEach(function (p, j) { vals[j].push(p); });
        });
      } else { cats = ["Servizi"]; vals = [tot.map(function (t) { return t == null ? null : Math.round(t * 100); })]; }
    } else if (n.incassi && n.incassi.mesi) {
      cats = ["Servizi"]; vals = [[]];
      n.incassi.mesi.forEach(function (r, j) { mesi.push(ymAdd(cur, j - n.incassi.mesi.length)); vals[0].push(Math.round(r[1] * 100000)); });
    }
    var US = n.bilancio && n.bilancio.uscite ? n.bilancio.uscite.map(function (u, j) { return [String(u[0]), +u[1] || 0.05, u[2] ? 1 : 0, [27, 5, 9, 12, 15, 20][j % 6]]; }) : USCITE;
    var perMese = {}; /* totale entrate per mese, in centesimi */
    function aggiungi(o) { o.id = G.id("m"); o.es = true; s.mov.push(o); return o; }
    var inizio = ymAdd(cur, -24);
    /* mesi tra l'ultimo dato e il mese corrente: media degli ultimi 3 */
    var ultimoDato = mesi.length ? mesi[mesi.length - 1] : null;
    if (ultimoDato) for (var k = ymAdd(ultimoDato, 1); k < cur; k = ymAdd(k, 1)) {
      mesi.push(k);
      vals.forEach(function (v) { var u3 = v.slice(-3).filter(function (x) { return x != null; }); v.push(u3.length ? Math.round(somma(u3) / u3.length) : null); });
    }
    mesi.forEach(function (k, mi) {
      if (k >= cur || k < inizio) return;
      var g = gMese(k), t = 0;
      cats.forEach(function (cat, j) {
        var c = vals[j][mi]; if (c == null || c <= 0) return;
        t += c;
        /* quattro incassi settimanali, così il confronto "stessi giorni" con il mese in corso è onesto */
        var pz = dividi(c, [0.8 + R() * 0.4, 0.8 + R() * 0.4, 0.8 + R() * 0.4, 0.8 + R() * 0.4]);
        pz = pz.map(function (x, q) { return q < 3 ? x - (x % 100) + Math.floor(R() * 100) : x; });
        pz[3] = c - pz[0] - pz[1] - pz[2];
        [4, 11, 18, 25].forEach(function (gg, q) { gg = Math.min(g, gg + Math.floor(R() * 3) - 1); aggiungi({ d: k + "-" + p2(gg), t: "e", cat: cat, voce: "Incassi " + minIn(cat) + ", settimana " + (q + 1), cli: "", c: pz[q], st: "ok" }); });
      });
      perMese[k] = t;
    });
    /* mese corrente: da incassi (già incassato + voci) */
    var gOggi = oggi.getDate(), prevK = ymAdd(cur, -1);
    var pesiCat = cats.map(function (_, j) { var mi = mesi.indexOf(prevK); return mi >= 0 && vals[j][mi] ? vals[j][mi] : 1; });
    if (!cats.length) { cats = ["Servizi"]; pesiCat = [1]; }
    function catPer(voce) {
      var v = norm(voce), best = -1;
      cats.forEach(function (c, j) { if (best < 0 && c.split(/\s+/).some(function (w) { return w.length >= 4 && v.indexOf(norm(w).slice(0, 6)) >= 0; })) best = j; });
      if (best < 0) { var mx = 0; pesiCat.forEach(function (p, j) { if (p > pesiCat[mx]) mx = j; }); best = mx; }
      return cats[best];
    }
    var I = n.incassi;
    if (I) {
      var parti = dividi(Math.round((I.base || 0) * 100), pesiCat);
      parti.forEach(function (c, j) {
        if (c <= 0) return;
        var giorni = []; for (var x = 2; x <= gOggi; x += 4) giorni.push(x); if (!giorni.length) giorni = [1];
        var pz = dividi(c, giorni.map(function () { return 0.7 + R() * 0.6; }));
        giorni.forEach(function (gg, q) { aggiungi({ d: cur + "-" + p2(gg), t: "e", cat: cats[j], voce: "Incassi " + minIn(cats[j]) + " del " + gg + " " + MESI[oggi.getMonth()], cli: "", c: pz[q], st: "ok" }); });
      });
      (I.voci || []).forEach(function (v, i) {
        var scad = piuGiorni(oggi, +v[3] || 0), c = Math.round((+v[2] || 0) * 100);
        if (v[4] === "ok") { var d0 = scad > oggi ? oggi : scad; if (d0 < inizioMese) d0 = inizioMese; aggiungi({ d: ds(d0), t: "e", cat: catPer(v[1]), voce: String(v[1]), cli: String(v[0]), c: c, st: "ok", rif: "v" + i }); }
        else aggiungi({ d: ds(scad), t: "e", cat: catPer(v[1]), voce: String(v[1]), cli: String(v[0]), c: c, st: "da", scad: ds(scad), rif: "v" + i });
      });
    } else if (mesi.indexOf(prevK) >= 0) {
      cats.forEach(function (cat, j) { var c = vals[j][mesi.indexOf(prevK)]; if (!c) return; aggiungi({ d: cur + "-" + p2(Math.max(1, gOggi - 1)), t: "e", cat: cat, voce: "Incassi " + minIn(cat) + " fino a oggi", cli: "", c: Math.round(c * gOggi / gMese(cur)), st: "ok" }); });
    }
    /* uscite: fisse sulla media dei 12 mesi, variabili sul mese */
    var mesiOk = Object.keys(perMese).sort();
    function media12(k) { var l = mesiOk.filter(function (x) { return x < k && x >= ymAdd(k, -12); }); if (!l.length) l = mesiOk.slice(0, 3); return l.length ? somma(l.map(function (x) { return perMese[x]; })) / l.length : 0; }
    mesiOk.concat([cur, ymAdd(cur, 1)]).forEach(function (k) {
      var base = perMese[k] != null ? perMese[k] : (perMese[prevK] || media12(k)), m12 = media12(k) || base, g = gMese(k);
      US.forEach(function (u, j) {
        var c = Math.round((u[2] ? m12 : base) * u[1] * (u[2] ? 0.98 + R() * 0.04 : 0.9 + R() * 0.2));
        if (c <= 0) return;
        var giorni = u[3] === 9 ? [9, 21] : [u[3]];
        var pz = dividi(c, giorni.map(function () { return 0.8 + R() * 0.4; }));
        giorni.forEach(function (gg, q) {
          gg = Math.min(gg, g);
          var d = k + "-" + p2(gg), voce = u[0] === "Personale" ? "Stipendi e contributi" : u[0] === "Affitto e utenze" ? "Affitto, luce e telefono" : u[0] === "Fornitori e materiali" ? "Fatture fornitori" : u[0] === "Software e servizi" ? "Abbonamenti software" : u[0];
          if (k > cur && gg > 10) return; /* del mese dopo basta l'affitto e poco altro */
          var futuro = d > ds(oggi);
          if (k > cur && !futuro) return;
          aggiungi({ d: d, t: "u", cat: u[0], voce: voce, cli: "", c: pz[q], st: futuro ? "da" : "ok", scad: futuro ? d : null });
        });
      });
    });
    s.mov.sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; });
    /* obiettivo di esempio del mese corrente */
    var annoPrima = perMese[ymAdd(cur, -12)];
    if (n.bilancio && n.bilancio.obiettivo) s.obiettivi[cur] = Math.round(n.bilancio.obiettivo * 100);
    else if (annoPrima) s.obiettivi[cur] = Math.round(annoPrima * 1.08 / 50000) * 50000;
    /* registro: qualche voce di esempio */
    var ris = RS.ris[0] !== "Agenda" ? RS.ris[0] : "Collaboratrice di esempio";
    var cl = s.clienti;
    var esempi = [
      [3, "Utente di esempio", "Preparato lo storico dei mesi", "Bilancio", "Dati di esempio della demo"],
      [2, ris, cl[1] ? "Aggiunta una nota a " + cl[1].nome : "Aggiunta una nota", "CRM", ""],
      [1, "Utente di esempio", cl[3] ? "Cambiata la fase di " + cl[3].nome : "Cambiata una fase", "CRM", cl[3] ? "→ " + cl[3].fase : ""],
      [0, ris, cl[0] ? "Registrata una telefonata con " + cl[0].nome : "Registrata una telefonata", "CRM", ""]
    ];
    esempi.forEach(function (e) { var d = piuGiorni(ora, -e[0]); d.setHours(Math.min(ora.getHours(), 9 + e[0] * 2), 10 + e[0] * 7); s.registro.push({ d: dts(d), chi: e[1], cosa: e[2], dove: e[3], det: e[4], es: true }); });
    S = bk;
    return s;
  }

  /* lo stato delle voci di n.incassi segue i movimenti (un incasso segnato resta dopo il ricaricamento) */
  function applicaIncassi() {
    var I = C.n.incassi; if (!I || !I.voci) return;
    S.mov.forEach(function (m) {
      if (!m.rif || m.rif.charAt(0) !== "v") return;
      var v = I.voci[+m.rif.slice(1)];
      if (v && String(v[0]) === m.cli && m.st === "ok") v[4] = "ok";
    });
  }
  /* "Segna incassato" dalla vista Incassi */
  G.incassa = function (i) {
    var I = C.n.incassi, v = I && I.voci[i]; if (!v) return;
    var m = null; S.mov.forEach(function (x) { if (x.rif === "v" + i && x.cli === String(v[0])) m = x; });
    if (!m) m = { id: G.id("m"), t: "e", cat: "Servizi", voce: String(v[1]), cli: String(v[0]), c: Math.round(v[2] * 100), rif: "v" + i };
    else S.mov.splice(S.mov.indexOf(m), 1);
    m.st = "ok"; m.d = G.oggiS(); m.scad = null; m.incassato = dts(G.adesso());
    S.mov.push(m);
    v[4] = "ok";
    G.log("Segnato incassato: " + v[0] + ", " + G.eur(m.c), "Incassi", String(v[1]));
    G.salva();
  };

  /* ---------- tabelle e riquadri delle nicchie: modifiche salvate ---------- */
  G.tabSalva = function (vista, k, b) { S.tab = S.tab || {}; S.tab[vista + ":" + k] = b.r; };
  G.tabApplica = function (viste) {
    if (!S.tab) return;
    viste.forEach(function (v) { (v.b || []).forEach(function (b, k) { var r = S.tab[v.id + ":" + k]; if (r && Array.isArray(r) && (b.t === "tab" || b.t === "celle")) b.r = r; }); });
  };

  /* ---------- clienti ---------- */
  G.clienti = function () { return S.clienti; };
  G.cliente = function (id) { var r = null; S.clienti.forEach(function (c) { if (c.id === id) r = c; }); return r; };
  G.clientePerNome = function (nome) { var k = norm(nome), r = null; if (!k) return null; S.clienti.forEach(function (c) { if (!r && norm(c.nome) === k) r = c; }); return r; };
  /* ultimo contatto = voce più recente dello storico non nel futuro */
  G.ultimo = function (c) { var ora = dts(G.adesso()), u = null; c.st.forEach(function (e) { if (e.d <= ora && (!u || e.d > u)) u = e.d; }); return u; };
  G.prossimo = function (c) { var ora = dts(G.adesso()), u = null; c.st.forEach(function (e) { if (e.tipo === "appuntamento" && e.d > ora && (!u || e.d < u.d)) u = e; }); return u; };
  G.azioneAperta = function (c) { var a = null; c.az.forEach(function (x) { if (!x.ok && (!a || x.d < a.d)) a = x; }); return a; };
  G.appuntamenti = function (da, a) {
    var out = [];
    S.clienti.forEach(function (c) { c.st.forEach(function (e) { if (e.tipo === "appuntamento" && e.d.slice(0, 10) >= da && e.d.slice(0, 10) <= a) out.push({ c: c, e: e }); }); });
    return out.sort(function (x, y) { return x.e.d < y.e.d ? -1 : 1; });
  };

  /* ---------- attività per cliente (storico + incassi col suo nome) ---------- */
  function attivita() {
    if (cache && cache.att) return cache.att;
    cache = cache || {};
    var ora = dts(G.adesso()), att = {};
    S.clienti.forEach(function (c) { att[c.id] = c.st.filter(function (e) { return e.d <= ora; }).map(function (e) { return e.d.slice(0, 10); }); });
    var perNome = {}; S.clienti.forEach(function (c) { perNome[norm(c.nome)] = c.id; });
    S.mov.forEach(function (m) { if (m.cli && m.st === "ok" && perNome[norm(m.cli)]) att[perNome[norm(m.cli)]].push(m.d); });
    Object.keys(att).forEach(function (k) { att[k].sort(); });
    cache.att = att;
    return att;
  }
  G.soglia = function () { return (C.n.bilancio && +C.n.bilancio.sogliaPersi) || 60; };
  function clientiMese(k) {
    var att = attivita(), soglia = G.soglia(), ini = k + "-01", fin = k + "-" + p2(gMese(k));
    if (k === ym(C.oggi)) fin = ds(C.oggi);
    var nuovi = [], tornati = [], persi = [];
    S.clienti.forEach(function (c) {
      var a = att[c.id] || [];
      if (c.creato >= ini && c.creato <= fin) { nuovi.push(c); return; }
      var dentro = a.filter(function (x) { return x >= ini && x <= fin; }), prima = a.filter(function (x) { return x < ini; });
      if (dentro.length && prima.length && giorniTra(prima[prima.length - 1], dentro[0]) > soglia) tornati.push(c);
      var finoA = a.filter(function (x) { return x <= fin; });
      if (finoA.length && !dentro.length) {
        var perso = ds(piuGiorni(dd(finoA[finoA.length - 1]), soglia));
        if (perso >= ini && perso <= fin) persi.push(c);
      }
    });
    return { nuovi: nuovi, tornati: tornati, persi: persi };
  }

  /* ---------- movimenti e bilancio ---------- */
  G.movimenti = function () { return S.mov; };
  G.mesiDati = function () {
    var m = {}; S.mov.forEach(function (x) { if (x.st === "ok") m[x.d.slice(0, 7)] = 1; });
    m[ym(C.oggi)] = 1;
    return Object.keys(m).sort();
  };
  G.meseChiuso = function (k) { return k < ym(C.oggi); };
  function somme(k, finoGiorno) {
    var E = 0, U = 0, ent = {}, usc = {}, n = 0;
    S.mov.forEach(function (m) {
      if (m.st !== "ok" || m.d.slice(0, 7) !== k) return;
      if (finoGiorno && +m.d.slice(8, 10) > finoGiorno) return;
      n++;
      if (m.t === "e") { E += m.c; ent[m.cat] = (ent[m.cat] || 0) + m.c; } else { U += m.c; usc[m.cat] = (usc[m.cat] || 0) + m.c; }
    });
    return { E: E, U: U, M: E - U, ent: ent, usc: usc, n: n };
  }
  G.somme = somme;
  G.bilancio = function (k) {
    var cur = ym(C.oggi), corrente = k === cur, lim = corrente ? C.oggi.getDate() : 0;
    var s = somme(k), oggiS = ds(C.oggi);
    var movs = S.mov.filter(function (m) { return m.st === "ok" && m.d.slice(0, 7) === k; });
    var pk = ymAdd(k, -1), ak = ymAdd(k, -12);
    var prima = somme(pk, lim || null), anno = somme(ak, lim || null);
    var haPrima = S.mov.some(function (m) { return m.d.slice(0, 7) === pk && m.st === "ok"; }), haAnno = S.mov.some(function (m) { return m.d.slice(0, 7) === ak && m.st === "ok"; });
    var daInc = S.mov.filter(function (m) { return m.t === "e" && m.st === "da"; }).sort(function (a, b) { return (a.scad || a.d) < (b.scad || b.d) ? -1 : 1; });
    var limite = ds(piuGiorni(C.oggi, 30));
    var inScad = S.mov.filter(function (m) { return m.t === "u" && m.st === "da" && (m.scad || m.d) <= limite; }).sort(function (a, b) { return (a.scad || a.d) < (b.scad || b.d) ? -1 : 1; });
    var cats = Object.keys(s.ent).map(function (c) { return { c: c, v: s.ent[c], p: prima.ent[c] || 0 }; }).sort(function (a, b) { return b.v - a.v; });
    return {
      k: k, corrente: corrente, chiuso: k < cur, giorno: lim, oggiS: oggiS,
      E: s.E, U: s.U, M: s.M, ent: s.ent, usc: s.usc, n: s.n, movs: movs,
      prima: haPrima ? prima : null, anno: haAnno ? anno : null,
      daInc: daInc, inScad: inScad, scaduti: daInc.filter(function (m) { return (m.scad || m.d) < oggiS; }),
      cats: cats, cli: clientiMese(k), obiettivo: S.obiettivi[k] || null, chiusura: S.chiusure[k] || null
    };
  };
  /* chiude da sola ogni mese passato non ancora chiuso; restituisce true se ne ha chiuso qualcuno */
  function chiudiMesi() {
    var cur = ym(C.oggi), nuove = [];
    G.mesiDati().forEach(function (k) {
      if (k >= cur || S.chiusure[k]) return;
      var b = G.bilancio(k);
      S.chiusure[k] = { E: b.E, U: b.U, M: b.M, ent: b.ent, usc: b.usc, n: b.n, nuovi: b.cli.nuovi.length, tornati: b.cli.tornati.length, persi: b.cli.persi.length, obiettivo: b.obiettivo, chiuso: ymAdd(k, 1) + "-01", fatto: dts(G.adesso()) };
      nuove.push(k);
    });
    if (nuove.length && S.registro && S.registro.length && S.gen !== ds(C.oggi)) G.log(nuove.length === 1 ? "Chiuso in automatico il mese di " + ymLab(nuove[0]) : "Chiusi in automatico " + nuove.length + " mesi", "Bilancio", "Chiusura del 1° del mese");
    return nuove.length > 0;
  }
  G.chiudiMesi = chiudiMesi;
  G.aggiungiMovimento = function (o) {
    o.id = G.id("m"); S.mov.push(o);
    S.mov.sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; });
    G.log((o.t === "e" ? "Registrata un'entrata: " : "Registrata un'uscita: ") + o.voce + ", " + G.eur(o.c), "Bilancio", o.cat + (o.st === "da" ? " · da " + (o.t === "e" ? "incassare" : "pagare") : ""));
    G.salva();
  };
  G.eliminaMovimento = function (id) {
    var m = null; S.mov.forEach(function (x) { if (x.id === id) m = x; });
    if (!m || G.meseChiuso(m.d.slice(0, 7)) && m.st === "ok") return false;
    S.mov.splice(S.mov.indexOf(m), 1);
    G.log("Eliminato il movimento: " + m.voce + ", " + G.eur(m.c), "Bilancio", "");
    G.salva(); return true;
  };
  G.pagaMovimento = function (id) {
    var m = null; S.mov.forEach(function (x) { if (x.id === id) m = x; });
    if (!m || m.st !== "da") return;
    if (m.rif && m.rif.charAt(0) === "v") { G.incassa(+m.rif.slice(1)); return; }
    S.mov.splice(S.mov.indexOf(m), 1); m.st = "ok"; m.d = G.oggiS(); m.scad = null; S.mov.push(m);
    G.log((m.t === "e" ? "Segnato incassato: " : "Segnato pagato: ") + m.voce + ", " + G.eur(m.c), "Bilancio", "");
    G.salva();
  };
  G.categorie = function (t) {
    var m = {}; S.mov.forEach(function (x) { if (x.t === t) m[x.cat] = 1; });
    return Object.keys(m);
  };
  G.obiettivo = function (k, c) {
    if (c == null) delete S.obiettivi[k]; else S.obiettivi[k] = c;
    G.log(c == null ? "Tolto l'obiettivo di " + ymLab(k) : "Obiettivo di " + ymLab(k) + ": " + G.eur(c, true), "Bilancio", "");
    G.salva();
  };

  /* ---------- bozze dei moduli (connessione debole) ---------- */
  G.bozza = {
    k: function (nome) { return "g-bozza-" + (C ? C.k : "x") + "-" + nome; },
    leggi: function (nome) { try { var v = localStorage.getItem(G.bozza.k(nome)); return v ? JSON.parse(v) : null; } catch (e) { return null; } },
    scrivi: function (nome, valori) { try { localStorage.setItem(G.bozza.k(nome), JSON.stringify({ d: dts(G.adesso()), v: valori })); } catch (e) {} },
    togli: function (nome) { try { localStorage.removeItem(G.bozza.k(nome)); } catch (e) {} },
    svuota: function () { try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf("g-bozza-" + C.k + "-") === 0) localStorage.removeItem(k); }); } catch (e) {} }
  };

  /* ---------- notifiche lette ---------- */
  G.letta = function (id) { return S.letti.indexOf(id) >= 0; };
  G.leggiTutte = function (ids) { ids.forEach(function (id) { if (S.letti.indexOf(id) < 0) S.letti.push(id); }); if (S.letti.length > 300) S.letti = S.letti.slice(-300); scrivi(); };
})();
