/* Forno Vesuvio · app dimostrativa sul kit Noxford.
   Dati e regole in data.js (condivisi col pannello del titolare), pizza fatta con foto vere in pizza.js,
   lingua in lingua.js (italiano o inglese per i turisti). Nessun dato viene inviato: tutto resta nel browser. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, esc = NX.esc, K = FV.COMPONI, euro = FV.euro, t = FVL.tr, tf = FVL.trf;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var ridotto = function () { return FVPizza.fermo(); };
  var EN = function () { return FVL.lang() === "en"; };
  var LOC = function () { return EN() ? "en-US" : "it-IT"; };

  var I = {
    opzioni: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    indietro: '<path d="M15 5l-7 7 7 7"/>', piu: '<path d="M12 5v14M5 12h14"/>', meno: '<path d="M5 12h14"/>',
    freccia: '<path d="M5 12h14M13 6l6 6-6 6"/>', orologio: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    pizza: '<circle cx="12" cy="12" r="8.5"/><circle cx="9" cy="10" r="1.3"/><circle cx="14.5" cy="9" r="1.3"/><circle cx="13" cy="14.5" r="1.3"/>',
    lista: '<path d="M5 6h14M5 12h14M5 18h9"/>', pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    filtro: '<path d="M4 6h16l-6 7v5l-4 2v-7z"/>', banco: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    fiamma: '<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.4 2.4-5.4 3.6-8.3.4 2 1.6 3 2.6 3.4.2-2.6 1.4-5 3.4-6.4-.2 2.6 1 4.4 2.3 6 1 1.3 1.6 2.6 1.6 4.4 0 4-2.9 7.1-7 7.1z"/>',
    ripeti: '<path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>',
    spicchi: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h17M6 6l12 12M18 6 6 18"/>',
    forno: '<path d="M3.5 19.5h17"/><path d="M5 19.5V13a7 7 0 0 1 14 0v6.5"/><path d="M9 19.5v-3.5a3 3 0 0 1 6 0v3.5"/>',
    tavolo: '<path d="M4 9h16M6 9v10M18 9v10M9 9V5h6v4"/>', calendario: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M9 3.5v4M15 3.5v4"/>',
    tu: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-3.8 4.2-5.6 7.5-5.6s6.3 1.8 7.5 5.6"/>', regalo: '<rect x="4" y="9" width="16" height="11" rx="2"/><path d="M12 9v11M4 13h16M12 9c-1.5-3.5-5.5-3.5-5.5-1 0 1.4 2.5 1 5.5 1zM12 9c1.5-3.5 5.5-3.5 5.5-1 0 1.4-2.5 1-5.5 1z"/>',
    whatsapp: '<path d="M5 19l1.2-3.6A7.5 7.5 0 1 1 9 18.3z"/><path d="M9.5 9.2c.3 2 1.8 3.8 4.2 4.6l1-1 1.6.8-.3 1.3c-3.2.4-6.6-2.5-7-5.9l1.3-.4.8 1.5z"/>',
    scarica: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>', installa: '<rect x="6.5" y="3" width="11" height="18" rx="2.5"/><path d="M12 8v6M9.5 11.5 12 14l2.5-2.5"/>',
    mondo: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.8 2.6 14.2 0 17M12 3.5c-2.6 2.8-2.6 14.2 0 17"/>'
  };
  function ic(k) { return '<svg class="a-i" viewBox="0 0 24 24" aria-hidden="true">' + (I[k] || "") + "</svg>"; }

  /* ---------- stile, tema, vetro, lingua ---------- */
  var q = new URLSearchParams(location.search);
  var stile = /^[abc]$/.test(q.get("stile") || "") ? q.get("stile") : "b";
  var STILI = { a: ["Classico", "Liste raggruppate, come le app di sistema."], b: ["Editoriale", "Foto grandi e titoli importanti."], c: ["Veloce", "Griglia fitta e aggiunta con un tocco."] };
  NX.pref.init();
  if (q.get("tema")) NX.pref.tema(q.get("tema"), { salva: false });
  if (q.get("vetro")) NX.pref.vetro(q.get("vetro") !== "no", { salva: false });
  if (q.get("lang") === "en" || q.get("lang") === "it") FVL.imposta(q.get("lang"));
  root.setAttribute("data-stile", stile);
  try { if (localStorage.getItem("nox-anim") === "off") root.classList.add("no-anim"); } catch (e) {}
  function scriviUrl() {
    var p = new URLSearchParams(location.search);
    p.set("stile", stile); p.set("tema", NX.pref.temaAttivo()); p.set("vetro", NX.pref.vetroAttivo() ? "si" : "no");
    if (EN()) p.set("lang", "en"); else p.delete("lang");
    try { history.replaceState(null, "", location.pathname + "?" + p.toString() + location.hash); } catch (e) {}
  }
  d.addEventListener("nx:pref", scriviUrl);
  function impostaStile(v) { stile = v; root.setAttribute("data-stile", v); scriviUrl(); route(false); }
  function testiFissi() {
    var s = $(".a-striscia"); if (s) s.textContent = t("App dimostrativa di un'attività inventata · Nomi, prezzi e piatti sono di esempio · Foto generate con l'IA");
    var ta = { home: "Home", menu: "Menu", componi: "Componi", carrello: "Carrello", tu: "Tu" };
    $$("#a-tab a").forEach(function (a) { var sp = $("span", a); if (sp) sp.textContent = t(ta[a.getAttribute("data-t")] || sp.textContent); });
    var tab = $("#a-tab"); if (tab) tab.setAttribute("aria-label", t("Sezioni dell'app"));
    var sl = $(".a-salta"); if (sl) sl.textContent = t("Vai al contenuto");
    var lato = $(".a-lato"); if (lato) { lato.innerHTML = latoHtml(); lato.setAttribute("aria-label", t("Informazioni sulla demo")); }
  }
  function latoHtml() {
    return '<div class="a-lato-marchio"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#B8321F"/><path d="M8 28h24L23.5 15.5c-.9-1.3-2.1-1.3-3 0l-1.6 2.3-1.2-1.4c-.8-1-1.8-1-2.6.1Z" fill="#F7E9D2"/><path d="M18 11c1-2 3-2 4-4" stroke="#F7E9D2" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>' +
      "<span><b>Forno Vesuvio</b><small>" + t("Pizza napoletana a legna") + "</small></span></div>" +
      "<p>" + t("Una pizzeria con ritiro, consegna e tavoli. Il cliente compone la pizza e la vede prendere forma, ordina per un orario, segue il fattorino sulla mappa e prenota il tavolo; il titolare vede tutto nel suo pannello.") + "</p>" +
      '<ul class="nx-lista a-lato-vie">' + [["#/home", "Home"], ["#/menu", "Menu e allergeni"], ["#/componi", "Componi la tua pizza"], ["#/prenota", "Prenota un tavolo"], ["#/carrello", "Carrello e ordine"], ["#/tu", "Tessera e profilo"], ["admin.html", "Pannello del titolare"]].map(function (x) {
        return '<li><a class="nx-cella" href="' + x[0] + '"><span class="nx-c-tx"><b>' + t(x[1]) + '</b></span><i class="nx-chev"></i></a></li>';
      }).join("") + "</ul>" +
      '<button class="nx-btn pieno" type="button" data-a="opzioni">' + t("Stile, tema e lingua") + "</button>" +
      '<p class="a-lato-nota">' + t("Attività inventata. Ordini e prenotazioni restano solo in questo browser.") + "</p>";
  }
  function opzioni() {
    var f = NX.foglio.apri({
      titolo: t("Stile, tema e lingua"),
      html: '<div class="nx-campo"><span>' + t("Lingua") + '</span><div class="nx-seg pieno a-f-l" role="group" aria-label="' + t("Lingua") + '"><button type="button" data-v="it" aria-pressed="' + !EN() + '">Italiano</button><button type="button" data-v="en" aria-pressed="' + EN() + '">English</button></div></div>' +
        '<div class="nx-campo"><span>' + t("Stile dell'app") + '</span><div class="nx-seg pieno a-f-s" role="group" aria-label="' + t("Stile dell'app") + '">' +
        ["a", "b", "c"].map(function (v) { return '<button type="button" data-v="' + v + '" aria-pressed="' + (v === stile) + '">' + t(STILI[v][0]) + "</button>"; }).join("") +
        '</div><small class="a-f-d">' + t(STILI[stile][1]) + "</small></div>" +
        '<ul class="nx-lista"><li><label class="nx-cella nx-toggle a-tg"><span class="nx-c-tx"><b>' + t("Tema scuro") + '</b></span><input type="checkbox" class="a-f-t"><i></i></label></li>' +
        '<li><label class="nx-cella nx-toggle a-tg"><span class="nx-c-tx"><b>' + t("Effetto vetro") + '</b></span><input type="checkbox" class="a-f-v"><i></i></label></li>' +
        '<li><label class="nx-cella nx-toggle a-tg"><span class="nx-c-tx"><b>' + t("Animazioni") + "</b><small>" + t("Spente: la pizza cambia subito, senza movimento") + '</small></span><input type="checkbox" class="a-f-m"' + (root.classList.contains("no-anim") ? "" : " checked") + '><i></i></label></li>' +
        '<li><a class="nx-cella" href="admin.html"><span class="nx-c-tx"><b>' + t("Pannello del titolare") + "</b><small>" + t("Ordini, prenotazioni e ingredienti finiti") + '</small></span><i class="nx-chev"></i></a></li></ul>' +
        '<p class="a-nota">' + t("Attività inventata, dati di esempio. Le scelte restano in questo browser.") + "</p>"
    });
    NX.seg(f.querySelector(".a-f-s"), function (v) { f.querySelector(".a-f-d").textContent = t(STILI[v][1]); impostaStile(v); });
    NX.seg(f.querySelector(".a-f-l"), function (v) { FVL.imposta(v); scriviUrl(); NX.foglio.chiudi(); testiFissi(); route(false); badge(); });
    NX.pref.collega(f.querySelector(".a-f-t"), "tema");
    NX.pref.collega(f.querySelector(".a-f-v"), "vetro");
    f.querySelector(".a-f-m").addEventListener("change", function (e) {
      root.classList.toggle("no-anim", !e.target.checked);
      try { localStorage.setItem("nox-anim", e.target.checked ? "on" : "off"); } catch (x) {}
    });
  }

  // le poche scritte del kit (pulsante di chiusura dei fogli, caricamento) seguono la lingua
  var apriFoglio = NX.foglio.apri;
  NX.foglio.apri = function (o) { var f = apriFoglio.call(NX.foglio, o); if (EN()) $$('[aria-label="Chiudi"]').forEach(function (b) { b.setAttribute("aria-label", "Close"); }); return f; };
  var caricamento = NX.stato.caricamento;
  NX.stato.caricamento = function (n) { var h = caricamento.call(NX.stato, n); return EN() ? h.replace(/Caricamento/g, "Loading") : h; };

  /* ---------- pezzi comuni ---------- */
  function marchio() { return '<a class="a-marchio" href="#/home" aria-label="' + t("Forno Vesuvio, home") + '"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#B8321F"/><path d="M8 28h24L23.5 15.5c-.9-1.3-2.1-1.3-3 0l-1.6 2.3-1.2-1.4c-.8-1-1.8-1-2.6.1Z" fill="#F7E9D2"/></svg></a>'; }
  function indietro(x, h) { return '<a class="nx-btn t a-indietro" href="' + h + '">' + ic("indietro") + "<span>" + esc(x) + "</span></a>"; }
  function nav(o) {
    return '<header class="nx-navbar a-nav' + (o.fissa ? " a-nav-fissa" : "") + '"><div class="nx-nb-riga"><div class="a-nb-sx">' + (o.sx || marchio()) + '</div><span class="nx-nb-pic">' + esc(o.titolo) +
      '</span><div class="a-nb-dx">' + (o.dx || "") + '<button class="nx-btn ico t" type="button" data-a="opzioni" aria-label="' + t("Stile, tema e lingua") + '">' + ic("opzioni") + "</button></div></div></header>";
  }
  function titolo(x, sotto) { return '<div class="a-pad a-testa"><h1 class="nx-tit-grande a-tit">' + esc(x) + "</h1>" + (sotto ? '<p class="a-sotto">' + sotto + "</p>" : "") + "</div>"; }
  function passo(attr, i, n, nome) {
    return '<span class="a-passo"><button type="button" ' + attr + '="-1"' + (i != null ? ' data-i="' + i + '"' : "") + ' aria-label="' + t("Uno in meno") + (nome ? ": " + esc(nome) : "") + '">' + ic("meno") + '</button><output class="nx-num">' + n +
      '</output><button type="button" ' + attr + '="1"' + (i != null ? ' data-i="' + i + '"' : "") + ' aria-label="' + t("Uno in più") + (nome ? ": " + esc(nome) : "") + '">' + ic("piu") + "</button></span>";
  }
  function pillStato() { var s = FV.statoLocale(); return '<span class="nx-pill ' + (s.aperto ? "ok" : "wait") + '">' + esc(s.testo) + "</span>"; }
  function pillAttesa(modo) {
    var a = FV.attesa(modo);
    return '<span class="nx-pill f-attesa' + (a.pieno ? " pieno" : "") + '" data-attesa>' + ic("fiamma") + '<span class="nx-num">' + tf(modo === "consegna" ? "Consegna: {m} minuti" : "Forno: {m} minuti", { m: a.minuti }) + "</span>" + (a.pieno ? " · " + t("forno pieno") : "") + "</span>";
  }
  function disegnata(p) { return FVPizza.statica(Object.assign({ impasto: "classico", misura: "maxi", cottura: "classica" }, p.pz), p.nome); }
  function foto(p, cls) {
    if (p.pz) return '<span class="a-th pz ' + (cls || "") + '" aria-hidden="true">' + disegnata(p) + "</span>";
    if (p.foto) return '<img class="a-th ' + (cls || "") + '" src="' + p.foto + '" alt="" loading="lazy" width="800" height="800">';
    if (p.pz) return '<span class="a-th pz ' + (cls || "") + '" aria-hidden="true">' + disegnata(p) + "</span>";
    return '<span class="a-th ic ' + (cls || "") + '" aria-hidden="true">' + esc(p.nome.charAt(0)) + "</span>";
  }
  function nomeP(p) { return p.nome; } // i nomi dei piatti restano in italiano
  function ingr(p) { return t(p.ingr); }
  function wa(testo) { var n = String(FV.WHATSAPP || "").replace(/[^\d]/g, ""); return "https://wa.me/" + n + "?text=" + encodeURIComponent(testo); }
  function bottoneWa(testo, etichetta) {
    return '<a class="nx-btn pieno f-wa" href="' + wa(testo) + '" target="_blank" rel="noopener">' + ic("whatsapp") + " " + esc(etichetta) + '<span class="nx-sr"> (' + t("si apre WhatsApp") + ")</span></a>" +
      '<p class="a-nota">' + t("Nella versione vera il messaggio arriva al numero WhatsApp del locale. Qui il numero non c'è perché l'attività è inventata.") + "</p>";
  }

  /* ---------- pizza del giorno ---------- */
  var GIRO = ["friarielli", "bufalina", "gialla", "calabrese", "ortolana", "diavola", "capricciosa"];
  var giorno = FV.trova(FV.MENU, GIRO[new Date().getDay()]);
  function prezzoMenu(p) { return p.id === giorno.id ? p.prezzo - 1 : p.prezzo; }
  function prezzoHtml(p) { return (p.id === giorno.id ? '<s class="a-was">' + euro(p.prezzo) + "</s> " : "") + euro(prezzoMenu(p)); }
  function isPizza(p) { return p.cat === "classiche" || p.cat === "speciali"; }
  function oggiNome() { return new Date().toLocaleDateString(LOC(), { weekday: "long" }); }

  /* ---------- HOME ---------- */
  function PASSI() {
    return [["img/ingredienti.webp", t("Ricevuto"), t("L'ordine arriva sul tablet del banco con l'orario che hai scelto. Se manca un ingrediente ti scriviamo subito.")],
      ["img/impasto.webp", t("In preparazione"), t("L'impasto ha riposato 24 ore. Lo stendiamo a mano e mettiamo gli ingredienti nell'ordine giusto.")],
      ["img/forno.webp", t("In forno"), t("Circa 90 secondi vicino alla fiamma. Il bordo si gonfia, la mozzarella resta morbida.")],
      ["img/sala.webp", t("Pronta o in consegna"), t("Al banco col tuo numero, oppure in borsa termica verso casa tua. La segui sulla mappa.")]];
  }
  function cartaGiorno(classe) {
    return '<section class="f-giorno ' + (classe || "") + '"><div class="f-giorno-m">' + (giorno.foto ? '<img src="' + giorno.foto + '" alt="' + esc(giorno.nome) + '" width="800" height="800" loading="lazy">' : disegnata(giorno)) + "</div>" +
      '<div class="f-giorno-t"><small>' + tf("La pizza di {g}", { g: oggiNome() }) + "</small><b>" + esc(giorno.nome) + "</b><span>" + esc(ingr(giorno)) + '</span><p class="nx-num">' + prezzoHtml(giorno) + " <em>" + t("un euro in meno, solo oggi") + "</em></p>" +
      '<button class="nx-btn p" type="button" data-sch="' + giorno.id + '">' + t("Aggiungi") + "</button></div></section>";
  }
  function ultimoOrdine() { var n = FV.leggi("ultimo", null); return n ? FV.leggi("ordini", []).filter(function (o) { return o.numero === n; })[0] : null; }
  function solita(classe) {
    var o = ultimoOrdine(); if (!o || !o.righe || !o.righe.length) return "";
    var r0 = o.righe[0], mini = miniatura(r0);
    var desc = o.righe.map(function (r) { return r.q + " × " + (r.tipo === "composta" ? t("La tua pizza") : r.nome); }).join(", ");
    return '<section class="f-solita ' + (classe || "") + '"><div class="f-solita-m">' + mini + '</div><div class="f-solita-t"><small>' + t("La tua solita") + "</small><b>" + esc(desc) + "</b><span class=\"nx-num\">" + euro(o.righe.reduce(function (a, r) { return a + r.prezzo * r.q; }, 0)) + " · " + tf("ordine {n}", { n: o.numero }) + "</span></div>" +
      '<button class="nx-btn p" type="button" data-a="riordina">' + ic("ripeti") + " " + t("Rimetti nel carrello") + "</button></section>";
  }
  function home() {
    var vie = '<ul class="nx-lista"><li><a class="nx-cella ic" href="#/componi"><span class="nx-c-ic">' + ic("pizza") + '</span><span class="nx-c-tx"><b>' + t("Componi la tua pizza") + "</b><small>" + t("Metà e metà, impasti, creme, ingredienti in uscita") + '</small></span><i class="nx-chev"></i></a></li>' +
      '<li><a class="nx-cella ic" href="#/menu"><span class="nx-c-ic">' + ic("lista") + '</span><span class="nx-c-tx"><b>' + t("Sfoglia il menu") + "</b><small>" + t("Con allergeni e filtri") + '</small></span><i class="nx-chev"></i></a></li>' +
      '<li><a class="nx-cella ic" href="#/prenota"><span class="nx-c-ic">' + ic("tavolo") + '</span><span class="nx-c-tx"><b>' + t("Prenota un tavolo") + "</b><small>" + t("Posti liberi dal vivo, conferma subito") + '</small></span><i class="nx-chev"></i></a></li></ul>';
    if (stile === "b") {
      return nav({ titolo: "Forno Vesuvio", fissa: 1 }) +
        '<div class="a-ed-hero"><img src="img/forno.webp" width="896" height="1200" alt="' + t("Una margherita appena sfornata sulla pala, davanti al forno a legna acceso") + '" fetchpriority="high"></div>' +
        '<div class="a-pad a-ed-apre"><p class="a-occhiello">' + esc(FV.statoLocale().testo) + "</p>" +
        '<h1 class="a-display">' + t("Pizza napoletana cotta a legna.") + " <em>" + t("Da ritirare, a casa tua o al tavolo.") + "</em></h1>" +
        '<p class="a-lead">' + t("Scegli dal menu o componi la tua pizza ingrediente per ingrediente. Vedi il prezzo mentre scegli e segui l'ordine fino alla porta.") + "</p>" +
        '<div class="a-righello">' + pillAttesa() + "</div>" +
        '<div class="f-cta2"><a class="nx-btn p a-cta" href="#/componi">' + t("Componi la tua pizza") + '</a><a class="nx-btn a-cta" href="#/prenota">' + t("Prenota un tavolo") + "</a></div></div>" +
        (ultimoOrdine() ? '<div class="a-pad a-sez">' + solita("ed") + "</div>" : "") +
        '<div class="a-pad a-sez">' + cartaGiorno("ed") + "</div>" +
        '<section class="a-pad a-sez"><h2 class="a-display-s">' + t("Dal tuo ordine al cartone") + '</h2><ol class="f-passi-b">' + PASSI().map(function (x, i) {
          return '<li><img src="' + x[0] + '" alt="" loading="lazy" width="800" height="600"><div><small>' + tf("{i} di 4", { i: i + 1 }) + "</small><b>" + x[1] + "</b><p>" + x[2] + "</p></div></li>";
        }).join("") + "</ol></section>" +
        '<div class="a-pad a-sez"><a class="f-locale-b" href="#/locale" data-nx-premi><span><b>' + t("Orari, zone e domande") + "</b><small>Vico del Forno Vecchio 12 · " + t("lunedì chiuso") + "</small></span>" + ic("freccia") + "</a></div>";
    }
    if (stile === "c") {
      var ult = ultimoOrdine();
      return nav({ titolo: "Forno Vesuvio" }) + titolo("Forno Vesuvio") +
        '<div class="a-pad"><div class="a-righello">' + pillStato() + pillAttesa() + "</div>" +
        '<section class="a-sez f-azioni-c"><a href="#/componi" data-nx-premi>' + ic("pizza") + "<b>" + t("Componi") + "</b><small>" + tf("Da {p}", { p: euro(K.misure[0].prezzo) }) + "</small></a>" +
        '<a href="#/prenota" data-nx-premi>' + ic("tavolo") + "<b>" + t("Tavolo") + "</b><small>" + t("Prenota") + "</small></a>" +
        (ult ? '<a href="#/ordine" data-nx-premi>' + ic("banco") + "<b>" + esc(ult.numero) + "</b><small>" + esc(FV.nomeStato(ult.stato, ult.modo)) + "</small></a>" : '<a href="#/menu" data-nx-premi>' + ic("lista") + "<b>" + t("Menu") + "</b><small>" + tf("{n} piatti", { n: FV.MENU.length }) + "</small></a>") + "</section>" +
        (ult ? '<section class="a-sez">' + solita("c") + "</section>" : "") +
        '<section class="a-sez">' + cartaGiorno("c") + "</section>" +
        '<section class="a-sez"><h2 class="a-sez-t">' + t("Le più ordinate") + '</h2><div class="a-griglia">' + ["margherita", "diavola", "friarielli", "frittatina"].map(function (id) { return tessera(FV.trova(FV.MENU, id)); }).join("") + "</div></section></div>";
    }
    return nav({ titolo: "Forno Vesuvio" }) + titolo("Forno Vesuvio", pillStato() + pillAttesa()) + '<div class="a-pad">' +
      '<a class="a-hero" href="#/componi" data-nx-premi><img src="img/forno.webp" width="896" height="1200" alt="' + t("Una margherita appena sfornata sulla pala, davanti al forno a legna acceso") + '" fetchpriority="high"><span class="a-hero-tx"><b>' + t("Pizza napoletana cotta a legna") + "</b><span>" + t("Da ritirare, a casa tua o al tavolo") + "</span></span></a>" +
      (ultimoOrdine() ? '<section class="a-sez">' + solita() + "</section>" : "") +
      '<section class="a-sez">' + vie + "</section>" +
      '<section class="a-sez">' + cartaGiorno() + "</section>" +
      '<section class="a-sez"><h2 class="nx-gruppo-t">' + t("Dal tuo ordine al cartone") + '</h2><ul class="nx-lista">' + PASSI().map(function (x) { return '<li><div class="nx-cella a-voce"><img class="a-th" src="' + x[0] + '" alt="" loading="lazy" width="300" height="300"><span class="nx-c-tx"><b>' + x[1] + '</b><small class="a-wrap">' + x[2] + "</small></span></div></li>"; }).join("") + "</ul></section>" +
      '<section class="a-sez"><ul class="nx-lista"><li><a class="nx-cella ic" href="#/locale"><span class="nx-c-ic">' + ic("pin") + '</span><span class="nx-c-tx"><b>' + t("Orari, zone e domande") + '</b><small>Vico del Forno Vecchio 12</small></span><i class="nx-chev"></i></a></li></ul></section></div>';
  }

  /* ---------- LOCALE ---------- */
  function locale() {
    return nav({ titolo: t("Il locale"), sx: indietro("Home", "#/home") }) + titolo(t("Orari, zone e domande")) + '<div class="a-pad">' +
      '<img class="f-sala" src="img/sala.webp" alt="' + t("La sala della pizzeria con tavoli in legno e maioliche") + '" width="1200" height="896" loading="lazy">' +
      '<p class="a-nota"><b>Vico del Forno Vecchio 12, Napoli.</b> ' + t("Indirizzo di esempio: l'attività non esiste.") + "</p>" +
      '<section class="nx-gruppo a-sez"><h2 class="nx-gruppo-t">' + t("Orari") + '</h2><ul class="nx-lista"><li><div class="nx-cella"><span class="nx-c-tx"><b>' + t("Lunedì") + '</b></span><span class="nx-c-dx">' + t("Chiuso") + '</span></div></li><li><div class="nx-cella"><span class="nx-c-tx"><b>' + t("Da martedì a domenica") + '</b></span><span class="nx-c-dx nx-num f-dx-2">12:00 – 15:00<br>19:00 – 23:30</span></div></li></ul></section>' +
      '<section class="nx-gruppo"><h2 class="nx-gruppo-t">' + t("Zone di consegna") + '</h2><ul class="nx-lista">' + FV.ZONE.map(function (z) { return '<li><div class="nx-cella"><span class="nx-c-tx"><b>' + t(z.nome) + '</b></span><span class="nx-c-dx nx-num">' + euro(z.costo) + "</span></div></li>"; }).join("") + '</ul><p class="a-nota">' + tf("Ordine minimo per la consegna {m}. Il ritiro al banco non ha minimo.", { m: euro(FV.MINIMO_CONSEGNA) }) + "</p></section>" +
      '<section class="nx-gruppo"><h2 class="nx-gruppo-t">' + t("Domande frequenti") + '</h2><div class="f-faq">' +
      [["Fate pizze senza glutine?", "Sì, con un impasto preparato a parte e cotte su una teglia dedicata. In una cucina con farina non possiamo escludere ogni traccia: se sei celiaco scrivilo nelle note."],
        ["Come pago?", "Al ritiro o alla consegna, in contanti o con carta. L'app non chiede dati di pagamento."],
        ["Posso cambiare l'orario dopo aver ordinato?", "Finché l'ordine è \"Ricevuto\" sì: chiamaci e lo spostiamo. Quando entra in forno non si può più cambiare."],
        ["Come funziona la tessera?", "Ogni pizza ordinata vale un timbro. Al decimo timbro la pizza successiva è in regalo: la scegli nel carrello."]].map(function (x) { return "<details><summary>" + t(x[0]) + "</summary><p>" + t(x[1]) + "</p></details>"; }).join("") + "</div></section></div>";
  }

  /* ---------- MENU ---------- */
  var filtro = { cat: "tutte", testo: "", via: [], veg: false }, menuPronto = false;
  function vegetariano(p) { return p.veg || (p.pz && p.pz.top.every(function (x) { return ["salame", "prosciutto", "salsiccia", "nduja", "acciughe"].indexOf(x) < 0; }) && p.cat !== "fritti") || p.cat === "bevande"; }
  function menu() {
    var n = filtro.via.length + (filtro.veg ? 1 : 0);
    return nav({ titolo: t("Menu") }) + titolo(t("Il menu")) +
      '<div class="a-filtri"><div class="f-cerca-riga"><label class="nx-cerca"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L20 20"/></svg><span class="nx-sr">' + t("Cerca nel menu") + '</span><input id="a-cerca" type="search" placeholder="' + t("Cerca: bufala, salsiccia, fritti") + '" autocomplete="off" value="' + esc(filtro.testo) + '"></label>' +
      '<button class="nx-btn f-allergie' + (n ? " on" : "") + '" type="button" data-a="allergie">' + ic("filtro") + "<span>" + (n ? t("Filtri") + " · " + n : t("Allergie")) + "</span></button></div>" +
      '<div class="nx-chips" role="group" aria-label="' + t("Categorie") + '"><button class="nx-chip" type="button" data-cat="tutte" aria-pressed="' + (filtro.cat === "tutte") + '">' + t("Tutto") + "</button>" + FV.CATEGORIE.map(function (c) { return '<button class="nx-chip" type="button" data-cat="' + c.id + '" aria-pressed="' + (filtro.cat === c.id) + '">' + t(c.nome) + "</button>"; }).join("") + "</div></div>" +
      '<div class="a-pad" id="a-lista" aria-live="polite">' + (menuPronto ? listaHtml() : NX.stato.caricamento(6)) + "</div>";
  }
  function voci(c) {
    return FV.MENU.filter(function (p) {
      if (p.cat !== c.id || !FV.pizzaOfferta(p)) return false;
      if (filtro.testo && (p.nome + " " + p.ingr + " " + t(p.ingr)).toLowerCase().indexOf(filtro.testo) < 0) return false;
      if (filtro.veg && !vegetariano(p)) return false;
      return filtro.via.every(function (a) { return p.all.indexOf(a) < 0 || (a === "glu" && isPizza(p) && FV.offerta().senzaGlutine); });
    });
  }
  function nota(p) {
    var sg = filtro.via.indexOf("glu") >= 0 && isPizza(p) && FV.offerta().senzaGlutine && p.all.indexOf("glu") >= 0;
    return (sg ? tf("Con impasto senza glutine (+ {p})", { p: euro(2.5) }) + " · " : "") + (p.all.length ? t("Allergeni") + ": " + p.all.map(function (a) { return t(FV.ALLERGENI[a]); }).join(", ") : t("Senza allergeni principali"));
  }
  function cella(p) {
    return '<li><button class="nx-cella a-voce" type="button" data-sch="' + p.id + '">' + foto(p) + '<span class="nx-c-tx"><b>' + esc(nomeP(p)) + (p.id === giorno.id ? ' <span class="nx-pill acc a-tag">' + t("Di oggi") + "</span>" : "") + "</b><small>" + esc(ingr(p)) + '</small><small class="f-all-s">' + esc(nota(p)) + '</small></span><span class="nx-c-dx a-prezzo nx-num f-dx-2">' + prezzoHtml(p) + "</span></button></li>";
  }
  function tessera(p) {
    return '<div class="a-tile"><button class="a-tile-l" type="button" data-sch="' + p.id + '" data-nx-premi>' + foto(p, "q") + "<b>" + esc(nomeP(p)) + '</b><span class="nx-num">' + euro(prezzoMenu(p)) + "</span></button>" +
      '<button class="nx-btn ico p a-tile-piu" type="button" data-agg="' + p.id + '" aria-label="' + tf("Aggiungi {n}", { n: esc(nomeP(p)) }) + '">' + ic("piu") + "</button></div>";
  }
  function listaHtml() {
    var out = "";
    FV.CATEGORIE.forEach(function (c) {
      if (filtro.cat !== "tutte" && filtro.cat !== c.id) return;
      var v = voci(c); if (!v.length) return;
      out += '<h2 class="nx-gruppo-t a-lista-t">' + t(c.nome) + "</h2>";
      if (stile === "c") out += '<div class="a-griglia">' + v.map(tessera).join("") + "</div>";
      else if (stile === "b") out += v.map(function (p) {
        return '<button class="a-card-b' + (p.foto && !p.pz ? " foto" : "") + '" type="button" data-sch="' + p.id + '" data-nx-premi>' + (p.foto && !p.pz ? '<img src="' + p.foto + '" alt="" loading="lazy" width="800" height="800">' : foto(p)) +
          '<span class="a-card-b-tx"><b>' + esc(nomeP(p)) + "</b><span>" + esc(ingr(p)) + '</span><small class="f-all-s">' + esc(nota(p)) + '</small><em class="nx-num">' + prezzoHtml(p) + "</em></span></button>";
      }).join("");
      else out += '<ul class="nx-lista">' + v.map(cella).join("") + "</ul>";
    });
    return out || NX.stato.vuoto(t("Nessun piatto con questi filtri"), t("Prova a togliere un filtro o a cercare un'altra parola."), [t("Togli i filtri"), "togli-filtri"]);
  }
  function disegnaLista() { var b = $("#a-lista"); if (b) b.innerHTML = listaHtml(); }
  function allergie() {
    var f = NX.foglio.apri({
      titolo: t("Allergie e preferenze"),
      html: '<p class="a-desc">' + t("Nascondi i piatti che contengono:") + '</p><ul class="nx-lista a-spazio">' + ["glu", "lat", "uov", "pes", "fru", "sed", "sol"].map(function (k) {
        return '<li><label class="nx-cella a-opz"><input type="checkbox" name="via" value="' + k + '"' + (filtro.via.indexOf(k) >= 0 ? " checked" : "") + '><span class="nx-c-tx"><b>' + t(FV.ALLERGENI[k]) + '</b></span><i class="a-segno" aria-hidden="true"></i></label></li>';
      }).join("") + '</ul><ul class="nx-lista a-spazio"><li><label class="nx-cella a-opz"><input type="checkbox" name="veg"' + (filtro.veg ? " checked" : "") + '><span class="nx-c-tx"><b>' + t("Solo vegetariani") + '</b></span><i class="a-segno" aria-hidden="true"></i></label></li></ul>' +
        (FV.offerta().senzaGlutine ? '<p class="a-nota">' + tf("Con \"Glutine\" le pizze restano visibili: si possono fare con l'impasto senza glutine, preparato a parte (+ {p}).", { p: euro(2.5) }) + "</p>" : '<p class="a-nota">' + t("Questo locale non prepara pizze senza glutine.") + "</p>"),
      piede: '<button class="nx-btn" type="button" data-a="togli-filtri">' + t("Togli tutti") + '</button><button class="nx-btn p" type="button" data-a="chiudi-f">' + t("Mostra i piatti") + "</button>"
    });
    f.addEventListener("change", function () {
      filtro.via = $$('input[name="via"]:checked', f).map(function (i) { return i.value; });
      filtro.veg = !!$('input[name="veg"]:checked', f);
      route(false);
    });
  }

  /* ---------- scheda prodotto (foglio) ---------- */
  var sch = { p: null, q: 1 };
  function opzioniScheda(p) {
    if (!isPizza(p)) return [];
    var of = FV.offerta(), o = [];
    if (of.impasti.indexOf("integrale") >= 0) o.push({ id: "integrale", nome: "Impasto integrale", prezzo: 1 });
    if (of.senzaGlutine && p.pz.impasto !== "senzaglutine") o.push({ id: "senzaglutine", nome: "Impasto senza glutine", prezzo: 2.5 });
    if (p.pz.formaggio !== "nessuno") o.push({ id: "bufala", nome: "Bufala al posto del fior di latte", prezzo: 2 }, { id: "doppia", nome: "Doppia mozzarella", prezzo: 1.5 });
    o.push({ id: "bencotta", nome: "Ben cotta", prezzo: 0 }, { id: "tagliata", nome: "Tagliata a spicchi", prezzo: 0 });
    return o;
  }
  function apriScheda(id) {
    var p = FV.trova(FV.MENU, id); sch = { p: p, q: 1 };
    var o = opzioniScheda(p);
    var media = p.foto ? '<img src="' + p.foto + '" alt="' + esc(p.nome) + '" width="800" height="800">' : p.pz ? disegnata(p) + "<small>" + t("Composta con le foto vere degli ingredienti") + "</small>" : '<span class="f-iniz" aria-hidden="true">' + esc(p.nome.charAt(0)) + "</span>";
    var f = NX.foglio.apri({
      titolo: nomeP(p), classe: "f-scheda",
      html: '<div class="f-sch-media' + (p.foto ? "" : p.pz ? " disegno" : " vuota") + '">' + media + "</div>" +
        '<p class="a-desc">' + esc(ingr(p)) + '</p><p class="f-all"><b>' + t("Allergeni") + "</b> " + (p.all.length ? p.all.map(function (a) { return t(FV.ALLERGENI[a]); }).join(" · ") : t("nessuno dei 14 principali")) + "</p>" +
        (o.length ? '<fieldset class="nx-gruppo a-scelta a-spazio"><legend class="nx-gruppo-t">' + t("Varianti") + '</legend><ul class="nx-lista">' + o.map(function (x) {
          return '<li><label class="nx-cella a-opz"><input type="checkbox" name="var" value="' + x.id + '"><span class="nx-c-tx"><b>' + t(x.nome) + '</b></span><span class="nx-c-dx nx-num">' + (x.prezzo ? "+ " + euro(x.prezzo) : t("gratis")) + '</span><i class="a-segno" aria-hidden="true"></i></label></li>';
        }).join("") + "</ul></fieldset>" : "") +
        (p.pz ? '<button class="nx-btn t f-pers" type="button" data-a="personalizza">' + ic("pizza") + " " + t("Personalizzala in Componi") + "</button>" : ""),
      piede: passo("data-sq", null, 1) + '<button class="nx-btn p" type="button" data-a="sch-agg">' + t("Aggiungi") + ' · <span class="f-sch-tot nx-num"></span></button>'
    });
    f.addEventListener("change", function (e) {
      if (e.target.checked && (e.target.value === "integrale" || e.target.value === "senzaglutine")) {
        var altro = $('input[value="' + (e.target.value === "integrale" ? "senzaglutine" : "integrale") + '"]', f); if (altro) altro.checked = false;
      }
      totScheda();
    });
    totScheda();
  }
  function sceltaScheda() {
    var f = NX.foglio.aperto(), o = opzioniScheda(sch.p), sel = f ? $$('input[name="var"]:checked', f).map(function (i) { return i.value; }) : [];
    var extra = 0, nomi = [];
    o.forEach(function (x) { if (sel.indexOf(x.id) >= 0) { extra += x.prezzo; nomi.push(x.nome); } });
    return { extra: extra, nomi: nomi };
  }
  function totScheda() {
    var f = NX.foglio.aperto(); if (!f) return;
    var s = sceltaScheda();
    $(".a-passo output", f).textContent = sch.q;
    $(".f-sch-tot", f).textContent = euro((prezzoMenu(sch.p) + s.extra) * sch.q);
  }

  /* ---------- COMPONI ---------- */
  var STATO0 = function () { return FV.normalizza({ top: ["basilico"] }); };
  var stato = FV.normalizza(FV.leggi("bozza", null) || { top: ["basilico"] });
  function finiti() { return FV.leggi("finiti", []); }
  function pulisciFiniti() { var f = finiti(); stato.top = stato.top.filter(function (x) { return f.indexOf(x) < 0; }); stato.top2 = stato.top2.filter(function (x) { return f.indexOf(x) < 0; }); }
  pulisciFiniti();
  var viva = null, mostrato = 0, rafPrezzo, partita = "", latoAtt = 0, gruppoF = "tutti";
  var D = FVPizza.DIR;
  function lista() { return stato.meta && latoAtt ? stato.top2 : stato.top; }
  function imposta(l) { if (stato.meta && latoAtt) stato.top2 = l; else stato.top = l; }
  var MEDIA = {
    impasto: function (x) { return '<span class="f-op-m f-op-disco" data-impasto="' + x.id + '"><img src="' + D + 'impasto-t.webp" alt="" width="88" height="88" loading="lazy"></span>'; },
    bordo: function (x) { return '<span class="f-op-m f-op-disco"><img src="' + D + (x.id === "ripieno" ? "ripieno-t" : "cotto-t") + '.webp" alt="" width="88" height="88" loading="lazy"></span>'; },
    misura: function (x) { return '<span class="f-op-m f-op-misura" aria-hidden="true"><i style="--s:' + x.scala + '"></i></span>'; },
    salsa: function (x) { return '<span class="f-op-m f-op-disco"><img src="' + D + "base-" + x.id + '.webp" alt="" width="88" height="88" loading="lazy">' + (x.id === "bianca" ? '<i class="f-op-olio"></i>' : "") + "</span>"; },
    formaggio: function (x) { return x.id === "nessuno" ? '<span class="f-op-m f-op-vuoto" aria-hidden="true"></span>' : '<span class="f-op-m f-op-pezzo">' + FVPizza.icona(x.id) + "</span>"; },
    cottura: function (x) { return '<span class="f-op-m f-op-ic" aria-hidden="true">' + ic(x.id === "tagliata" ? "spicchi" : x.id === "bencotta" ? "fiamma" : "forno") + "</span>"; }
  };
  function scelte(x, l, chiave, assoluto, n) {
    return '<fieldset class="f-gr" data-gr="' + chiave + '"><legend class="f-gr-t">' + t(x) + (n ? "<small>" + t(n) + "</small>" : "") + '</legend><div class="f-ops' + (l.length > 4 ? " molte" : "") + '">' + l.map(function (o) {
      var pr = assoluto ? euro(o.prezzo) : o.prezzo ? "+ " + euro(o.prezzo) : o.nota ? t(o.nota) : "";
      var na = nonAdatto(chiave, o.id);
      return '<label class="f-op' + (na ? " no-adatto" : "") + '"><input type="radio" name="' + chiave + '" value="' + o.id + '"' + (stato[chiave] === o.id ? " checked" : "") + (na ? " disabled" : "") + ">" + MEDIA[chiave](o) +
        '<span class="f-op-t"><b>' + t(o.nome) + "</b>" + (na ? '<small class="f-na">' + na + "</small>" : pr ? '<small class="nx-num">' + pr + "</small>" : "") + "</span></label>";
    }).join("") + "</div></fieldset>";
  }
  function quantitaDi(id) { return (stato.q || {})[id] || "normale"; }
  function tessereHtml() {
    var fin = finiti(), l = lista(), out = "";
    K.gruppi.forEach(function (g) {
      if (gruppoF !== "tutti" && gruppoF !== g.id) return;
      var voci = K.ingredienti.filter(function (x) { return x.g === g.id; });
      out += '<div class="f-tg" data-g="' + g.id + '"><h3 class="f-tg-t">' + t(g.nome) + (g.nota ? "<small>" + t(g.nota) + "</small>" : "") + '</h3><div class="f-tessere">' + voci.map(function (x) {
        var na = nonAdatto("top", x.id), no = fin.indexOf(x.id) >= 0 || !!na, on = l.indexOf(x.id) >= 0, qq = quantitaDi(x.id);
        return '<label class="f-tess' + (no ? " finito" : "") + (na ? " no-adatto" : "") + (x.uscita ? " uscita" : "") + '"><input type="checkbox" name="top" value="' + x.id + '"' + (on ? " checked" : "") + (no ? " disabled" : "") + ">" + FVPizza.icona(x.id) +
          '<span class="f-tess-t"><b>' + t(x.nome) + "</b><small" + (no ? "" : ' class="nx-num"') + ">" + (na || (no ? t("Finito per oggi") : x.prezzo ? "+ " + euro(x.prezzo) : t("gratis"))) + "</small>" + (x.all && x.all.length && !no ? '<small class="f-tess-a">' + x.all.map(function (a) { return t(FV.ALLERGENI[a]); }).join(", ") + "</small>" : "") +
          (x.uscita && !no ? '<em class="f-tess-u">' + t("dopo il forno") + "</em>" : "") + "</span>" +
          (on && qq !== "normale" ? '<em class="f-tess-q">' + (qq === "doppio" ? "×2" : t("poco")) + "</em>" : "") + '<i class="f-spunta" aria-hidden="true"></i></label>';
      }).join("") + "</div></div>";
    });
    return out;
  }
  // pizze di partenza: tutte quelle del menu, con le esigenze calcolate dagli ingredienti
  var ANIMALI = ["pecorino", "salsiccia", "porchetta", "speck", "salame", "prosciutto", "wurstel", "nduja", "tonno", "acciughe", "scamorza", "gorgonzola", "ricotta", "crudo", "mortadella", "burrata", "stracciatella", "parmigiano", "pesto"];
  var LATTICINI = ["pecorino", "scamorza", "gorgonzola", "ricotta", "burrata", "stracciatella", "parmigiano", "pesto"];
  function esigenze(p) {
    var z = p.pz, top = z.top || [], e = [];
    var all = p.all || [], latte = all.indexOf("lat") >= 0 || z.formaggio !== "nessuno" || z.salsa === "pistacchio" || top.some(function (x) { return LATTICINI.indexOf(x) >= 0; });
    if (z.impasto === "senzaglutine" && all.indexOf("glu") < 0) e.push("sg");
    if (!latte && all.indexOf("pes") < 0 && all.indexOf("uov") < 0 && !top.some(function (x) { return ANIMALI.indexOf(x) >= 0; })) e.push("vegana");
    if (!latte) e.push("senzalattosio");
    if (top.some(function (x) { return ["salame", "nduja", "peperoncino"].indexOf(x) >= 0; })) e.push("piccante");
    if (p.gourmet) e.push("gourmet");
    return e;
  }
  var FILTRI_P = [["tutte", "Tutte"], ["sg", "Senza glutine"], ["vegana", "Vegane"], ["senzalattosio", "Senza lattosio"], ["piccante", "Piccanti"], ["gourmet", "Gourmet"]];
  var filtroP = "tutte";
  function classiche() { return FV.MENU.filter(function (p) { return p.pz && FV.pizzaOfferta(p) && (filtroP === "tutte" || esigenze(p).indexOf(filtroP) >= 0); }); }
  function partiHtml() {
    return '<button class="f-parte" type="button" data-parti="vuota" data-nx-premi><span class="f-parte-m f-parte-vuota"><img src="' + D + 'base-rossa.webp" alt="" width="88" height="88" loading="lazy"></span><b>' + t("Da zero") + "</b></button>" +
      classiche().map(function (p) {
        var e = esigenze(p), fin = finiti(), manca = p.pz.top.filter(function (x) { return fin.indexOf(x) >= 0; });
        var pz = Object.assign({ impasto: "classico", cottura: "classica" }, p.pz, { top: p.pz.top.filter(function (x) { return fin.indexOf(x) < 0; }) });
        return '<button class="f-parte' + (partita === p.id ? " on" : "") + '" type="button" data-parti="' + p.id + '" data-nx-premi aria-pressed="' + (partita === p.id) + '"><span class="f-parte-m">' +
          FVPizza.statica(pz, p.nome) + "</span><b>" + esc(p.nome) + "</b>" +
          (manca.length ? '<small class="f-parte-no">' + tf("oggi senza {n}", { n: manca.map(function (x) { return minus(t(FV.trova(K.ingredienti, x).nome)); }).join(", ") }) + "</small>" : "") +
          (e.length ? '<small class="f-parte-e">' + e.filter(function (x) { return x !== "senzalattosio" || e.indexOf("vegana") < 0; }).map(function (x) { return t(FV.trova(FILTRI_P.map(function (f) { return { id: f[0], nome: f[1] }; }), x).nome); }).join(" · ") + "</small>" : "") + "</button>";
      }).join("");
  }
  function filtriPHtml() {
    return '<div class="nx-chips f-pfiltri" role="group" aria-label="' + t("Esigenze") + '">' + FILTRI_P.filter(function (f) { var o = FV.offerta(); return !(f[0] === "sg" && !o.senzaGlutine) && !(f[0] === "vegana" && !o.vegana) && !(f[0] === "senzalattosio" && !o.senzaLattosio); }).map(function (f) { return '<button class="nx-chip" type="button" data-pf="' + f[0] + '" aria-pressed="' + (filtroP === f[0]) + '">' + t(f[1]) + "</button>"; }).join("") + "</div>";
  }
  function ingredientiHtml() {
    return '<fieldset class="f-gr f-ingr"><legend class="f-gr-t f-leg">' + t("Ingredienti") + ' <span class="nx-pill acc nx-num" id="f-quanti"></span></legend>' +
      (stato.meta ? '<div class="nx-seg pieno f-lati" role="group" aria-label="' + t("Quale metà stai componendo") + '"><button type="button" data-lato="0" aria-pressed="' + (latoAtt === 0) + '">' + t("Metà sinistra") + '</button><button type="button" data-lato="1" aria-pressed="' + (latoAtt === 1) + '">' + t("Metà destra") + "</button></div>" +
        '<p class="a-nota f-meta-nota">' + tf("Fino a {n} ingredienti per metà. Ogni metà paga i suoi ingredienti a metà prezzo.", { n: K.massimo }) + "</p>" : "") +
      '<div class="nx-chips f-gchips" role="group" aria-label="' + t("Gruppi di ingredienti") + '"><button class="nx-chip" type="button" data-gf="tutti" aria-pressed="' + (gruppoF === "tutti") + '">' + t("Tutti") + "</button>" +
      K.gruppi.map(function (g) { return '<button class="nx-chip" type="button" data-gf="' + g.id + '" aria-pressed="' + (gruppoF === g.id) + '">' + t(g.nome) + "</button>"; }).join("") + "</div>" +
      '<div id="f-tessere">' + tessereHtml() + "</div></fieldset>";
  }
  // ciotole sotto la pizza: si trascinano sulla pizza (o si toccano)
  var gruppoC = "verdure";
  function ciotoleHtml() {
    var fin = finiti(), l = lista();
    return '<div class="nx-chips f-cgruppi" role="group" aria-label="' + t("Gruppi di ingredienti") + '">' + K.gruppi.map(function (g) { return '<button class="nx-chip" type="button" data-cg="' + g.id + '" aria-pressed="' + (gruppoC === g.id) + '">' + t(g.nome) + "</button>"; }).join("") + "</div>" +
      '<div class="f-ciotole">' + K.ingredienti.filter(function (x) { return x.g === gruppoC; }).map(function (x) {
        var na = nonAdatto("top", x.id), no = fin.indexOf(x.id) >= 0 || !!na, on = l.indexOf(x.id) >= 0, ii = [1, 2, 3].map(function (n) { var f = Math.min(n, (FVPizza._.FOTO[x.id] || [1])[0]); return x.id === "origano" || x.id === "olio" ? x.id + "-1" : x.id + "-" + f; });
        return '<button class="f-ciotola' + (on ? " on" : "") + (no ? " finito" : "") + '" type="button" data-ciotola="' + x.id + '" aria-pressed="' + on + '"' + (no ? " disabled" : "") + ' aria-label="' + esc(t(x.nome)) + ", " + (na ? na : no ? t("Finito per oggi") : x.prezzo ? "+ " + euro(x.prezzo) : t("gratis")) + '">' +
          '<span class="f-ciotola-c">' + ii.map(function (n, k) { return '<img src="' + D + n + '.webp" alt="" draggable="false" loading="lazy" style="--k:' + k + '">'; }).join("") + "</span>" +
          "<b>" + esc(t(x.nome)) + "</b><small>" + (na ? na : no ? t("finito") : x.prezzo ? "+ " + euro(x.prezzo) : t("gratis")) + "</small></button>";
      }).join("") + "</div>" +
      '<p class="f-ciotole-aiuto">' + t("Trascina una ciotola sulla pizza, oppure toccala. Tocca un pezzo per toglierlo, trascinalo per spostarlo.") + "</p>";
  }
  function precaricaCiotole() { if (!window.FV3D || !FV3D.precarica) return; var F = FVPizza._.FOTO; FV3D.precarica(K.ingredienti.filter(function (x) { return x.g === gruppoC && F[x.id]; }).reduce(function (a, x) { for (var i = 1; i <= F[x.id][0]; i++) a.push(x.id + "-" + i + ".webp"); return a; }, [])); }
  function ridisegnaCiotole() { precaricaCiotole(); var b = $("#f-ciotole"); if (b) { var sl = $(".f-ciotole", b), x = sl ? sl.scrollLeft : 0; b.innerHTML = ciotoleHtml(); sl = $(".f-ciotole", b); if (sl) sl.scrollLeft = x; } }
  function iconaCarrello() {
    var n = carrello.reduce(function (a, r) { return a + r.q; }, 0);
    return '<a class="nx-btn ico t f-nav-carr" href="#/carrello" aria-label="' + tf(n === 1 ? "Carrello, {n} prodotto" : "Carrello, {n} prodotti", { n: n }) + '"><svg class="a-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.4 11.2a1.5 1.5 0 0 1-1.5 1.3H7.9a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg><b class="f-nav-n"' + (n ? "" : " hidden") + ">" + n + "</b></a>";
  }
  function allergeniPizza() {
    var a = [];
    if (stato.impasto !== "senzaglutine") a.push("glu");
    var add = function (l) { (l || []).forEach(function (x) { if (a.indexOf(x) < 0) a.push(x); }); };
    add((FV.trova(K.formaggi, stato.formaggio) || {}).all); add((FV.trova(K.salse, stato.salsa) || {}).all); add((FV.trova(K.bordi, stato.bordo) || {}).all);
    stato.top.concat(stato.top2).forEach(function (id) { add((FV.trova(K.ingredienti, id) || {}).all); });
    return a;
  }
  function guidaHtml() {
    pulisciEsigenze();
    var e = esigenzeCliente(), nomi = { sg: "Senza glutine", senzalattosio: "Senza lattosio", vegana: "Vegana" };
    var tolte = esigenzeTolte.length ? '<p class="f-g-nota f-esig-tolte">' + tf("Il locale ora non offre: {n}. L'abbiamo tolto dalle tue esigenze.", { n: esigenzeTolte.map(function (x) { return t(nomi[x]); }).join(", ") }) + "</p>" : "";
    return '<button type="button" class="f-guida-apri" data-a="guida"><span>' + ic("pizza") + "</span><b>" + t("Aiutami a scegliere") + "</b><small>" + t("4 domande veloci e ti proponiamo le pizze giuste") + "</small></button>" +
      tolte + (e.length ? '<p class="f-esig">' + t("Le tue esigenze") + ": <b>" + e.map(function (x) { return t(nomi[x]); }).join(" · ") + '</b> <button type="button" class="nx-btn t" data-a="guida">' + t("Cambia") + "</button></p>" : "");
  }
  function componi() {
    var m = FV.trova(K.misure, stato.misura);
    return nav({ titolo: t("Componi"), dx: iconaCarrello() }) +
      '<div class="f-comp">' +
      '<div class="f-centro"><div class="f-scena" id="f-palco"><div class="f-tavolo" aria-hidden="true"></div>' +
      '<p class="f-fase" id="f-fase" aria-live="polite">' + t("Cruda, appena condita") + "</p>" +
      '<div id="f-viva" class="f-pizza" role="img" aria-label="' + t("Anteprima della tua pizza, fatta con foto vere degli ingredienti") + '"></div>' +
      '<div class="f-scena-piede"><button class="f-inforna nx-vetro" type="button" data-a="inforna">' + ic("fiamma") + "<span>" + t("Inforna") + "</span></button>" +
      '<div class="f-scena-dx"><p class="f-cartellino nx-vetro"><span id="f-misura">' + t(m.nome) + " · " + m.nota + '</span><b id="f-prezzo" class="nx-num">' + euro(FV.prezzoPizza(stato)) + "</b></p>" +
      '<button class="nx-btn p f-agg-scena" type="submit" form="f-componi">' + t("Aggiungi") + "</button></div></div></div>" +
      '<div class="f-ciotole-box" id="f-ciotole">' + ciotoleHtml() + "</div></div>" +
      '<div class="f-lato"><div class="f-testa">' + titolo(t("Componi la tua pizza"), stile === "c" ? "" : t("Trascina gli ingredienti sulla pizza, girala col dito, poi infornala.")) + "</div>" +
      '<div class="a-pad">' + guidaHtml() + '<section class="f-gr f-parti"><h2 class="f-gr-t">' + t("Parti da una pizza") + "</h2>" + filtriPHtml() + '<div class="f-parti-riga">' + partiHtml() + "</div></section>" +
      '<form id="f-componi" novalidate>' +
      '<fieldset class="f-gr"><legend class="f-gr-t">' + t("Come la vuoi") + '</legend><div class="nx-seg pieno f-modo" role="group" aria-label="' + t("Come la vuoi") + '"><button type="button" data-meta="0" aria-pressed="' + !stato.meta + '">' + t("Tutta uguale") + '</button><button type="button" data-meta="1" aria-pressed="' + stato.meta + '">' + t("Metà e metà") + "</button></div></fieldset>" +
      scelte("Impasto", FV.offerti(K.impasti, "impasti"), "impasto") + scelte("Cornicione", K.bordi, "bordo") + scelte("Misura", FV.offerti(K.misure, "misure"), "misura", true) + scelte("Base", K.salse, "salsa") + scelte("Formaggio", FV.offerti(K.formaggi, "formaggi"), "formaggio") +
      '<div id="f-ingr-box">' + ingredientiHtml() + "</div>" +
      scelte("Cottura", K.cotture, "cottura") +
      '<label class="f-gr nx-campo f-note-c"><span class="f-gr-t">' + t("Note per la cucina") + '</span><textarea id="f-note-c" rows="2" maxlength="200" placeholder="' + t("Per esempio: poco sale, ben tagliata, allergia alle noci") + '">' + esc(stato.note || "") + "</textarea></label>" +
      '<section class="f-riep"><h2>' + t("La tua pizza") + '</h2><ul id="f-riep"></ul><p class="f-riep-all" id="f-riep-all"></p><p class="f-riep-tot"><span>' + t("Totale") + '</span><b class="nx-num" id="f-riep-tot"></b></p></section>' +
      "</form></div>" +
      '<div class="a-aggiungi nx-vetro"><button class="nx-btn" type="button" data-a="ricomincia">' + t("Ricomincia") + '</button><button class="nx-btn p" type="submit" form="f-componi">' + t("Aggiungi") + ' · <span class="a-tot nx-num" id="f-tot"></span></button></div></div></div>';
  }
  function minus(s) { return /[A-Z]/.test(s.slice(1)) ? s : s.charAt(0).toLowerCase() + s.slice(1); }
  function rigaIngr(id, lato) {
    var x = FV.trova(K.ingredienti, id), qq = quantitaDi(id), f = FV.trova(K.quantita, qq).fattore, pr = x.prezzo * f * (stato.meta ? .5 : 1);
    var seg = x.prezzo ? '<span class="f-qta" role="group" aria-label="' + tf("Quantità di {n}", { n: t(x.nome) }) + '">' + K.quantita.map(function (o) {
      return '<button type="button" data-qta="' + id + ":" + o.id + '" aria-pressed="' + (qq === o.id) + '">' + t(o.nome) + "</button>";
    }).join("") + "</span>" : "";
    return '<li class="f-riep-i" data-r="' + id + '"><span class="f-riep-n"><b>' + esc(t(x.nome)) + "</b>" + (x.uscita ? "<small>" + t("messo a crudo dopo il forno") + "</small>" : "") + seg + '</span><span class="nx-num">' + (pr ? euro(pr) : t("incluso")) + "</span>" +
      '<button type="button" class="f-togli" data-togli="' + id + '" data-lato="' + lato + '" aria-label="' + tf("Togli {n}", { n: esc(t(x.nome)) }) + '">×</button></li>';
  }
  function riepilogo() {
    var m = FV.trova(K.misure, stato.misura), im = FV.trova(K.impasti, stato.impasto), bo = FV.trova(K.bordi, stato.bordo), h = "";
    var riga = function (a, p) { return "<li><span>" + esc(a) + '</span><span class="nx-num">' + (p ? euro(p) : t("incluso")) + "</span></li>"; };
    h += riga(t(m.nome) + " " + m.nota + ", " + tf("impasto {n}", { n: minus(t(im.nome)) }), m.prezzo + im.prezzo);
    if (stato.bordo !== "classico") h += riga(t(bo.nome), bo.prezzo);
    var sa = FV.trova(K.salse, stato.salsa); h += riga(t(sa.nome), sa.prezzo);
    var fo = FV.trova(K.formaggi, stato.formaggio); h += riga(t(fo.nome), fo.prezzo);
    if (stato.meta) {
      h += '<li class="f-riep-h">' + t("Metà sinistra") + "</li>" + (stato.top.length ? stato.top.map(function (id) { return rigaIngr(id, 0); }).join("") : '<li class="f-riep-v">' + t("Solo base e formaggio") + "</li>");
      h += '<li class="f-riep-h">' + t("Metà destra") + "</li>" + (stato.top2.length ? stato.top2.map(function (id) { return rigaIngr(id, 1); }).join("") : '<li class="f-riep-v">' + t("Solo base e formaggio") + "</li>");
    } else h += stato.top.map(function (id) { return rigaIngr(id, 0); }).join("");
    h += riga(t("Cottura") + ": " + minus(t(FV.trova(K.cotture, stato.cottura).nome)), 0);
    $("#f-riep").innerHTML = h;
    var al = allergeniPizza();
    $("#f-riep-all").textContent = t("Allergeni") + ": " + (al.length ? al.map(function (a) { return t(FV.ALLERGENI[a]); }).join(", ") : t("nessuno dei 14 principali"));
    var l = lista();
    $("#f-quanti").textContent = tf("{n} di {m}", { n: l.length, m: K.massimo }) + (stato.meta ? " · " + (latoAtt ? t("destra") : t("sinistra")) : "");
    $("#f-quanti").classList.toggle("pieno", l.length >= K.massimo);
    $("#f-misura").textContent = t(m.nome) + " · " + m.nota;
    $$("#f-tessere input").forEach(function (i) { i.closest(".f-tess").classList.toggle("bloccata", l.length >= K.massimo && !i.checked && !i.disabled); });
    $$(".f-ciotola").forEach(function (b) { var on = l.indexOf(b.getAttribute("data-ciotola")) >= 0; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
  }
  function animaPrezzo(fino) {
    cancelAnimationFrame(rafPrezzo);
    var da = mostrato, t0 = performance.now(), dur = ridotto() ? 0 : 420;
    function passoP(x) {
      var k = dur ? Math.min(1, (x - t0) / dur) : 1, v = da + (fino - da) * (1 - Math.pow(1 - k, 3)), s = euro(v);
      mostrato = v; ["#f-prezzo", "#f-riep-tot", "#f-tot"].forEach(function (y) { var e = $(y); if (e) e.textContent = s; });
      if (k < 1) rafPrezzo = requestAnimationFrame(passoP); else mostrato = fino;
    }
    rafPrezzo = requestAnimationFrame(passoP);
    var c = $(".f-cartellino"); if (c && Math.abs(fino - da) > .005 && !ridotto()) { c.classList.remove("batti", "giu"); void c.offsetWidth; c.classList.add(fino < da ? "giu" : "batti"); }
  }
  function fase(x) { var f = $("#f-fase"); if (f) f.textContent = x; }
  function bottoneForno(cotta, inCorso) {
    var b = $(".f-inforna"); if (!b) return;
    b.disabled = !!inCorso; b.classList.toggle("cotta", !!cotta);
    b.querySelector("span").textContent = inCorso ? t("In forno") : cotta ? t("Torna cruda") : t("Inforna");
  }
  function haUscita() { return stato.top.concat(stato.top2).some(function (id) { var x = FV.trova(K.ingredienti, id); return x && x.uscita; }); }
  function applica(anima) {
    if (!viva || !$("#f-viva")) return;
    var eraCotta = viva.cotta();
    viva.aggiorna(stato, anima);
    if (eraCotta && !viva.cotta()) { bottoneForno(false); fase(t("Di nuovo cruda: aggiungi pure")); }
    else if (!viva.cotta()) fase(haUscita() ? t("Cruda: gli ingredienti in uscita arrivano dopo il forno") : t("Cruda, appena condita"));
    riepilogo(); animaPrezzo(FV.prezzoPizza(stato)); FV.scrivi("bozza", stato);
  }
  function inforna() {
    if (!viva) return;
    if (viva.inCorso()) return;
    if (viva.cotta()) { viva.scuoci(); bottoneForno(false); fase(t("Cruda, appena condita")); return; }
    bottoneForno(false, true); fase(t("La pala la porta nel forno a legna, circa 90 secondi"));
    viva.inforna(function () {
      bottoneForno(true);
      fase(stato.cottura === "bencotta" ? t("Sfornata, ben cotta") : stato.cottura === "tagliata" ? t("Sfornata e tagliata a spicchi") : t("Appena sfornata: morbida, come a Napoli"));
    });
  }
  // aggiunge (o raddoppia) un ingrediente; punto = dove è stato lasciato sulla pizza
  function mettiIngr(id, punto, toggle) {
    var x = FV.trova(K.ingredienti, id); if (!x || finiti().indexOf(id) >= 0) return;
    var na = nonAdatto("top", id); if (na) { NX.toast(tf("{n}: {m}", { n: t(x.nome), m: na }), "info"); return; }
    if (stato.meta && punto) { latoAtt = punto.x < 0 ? 0 : 1; ridisegnaIngr(); }
    var l = lista().slice(), c = l.indexOf(id) >= 0;
    if (c && toggle) { imposta(l.filter(function (y) { return y !== id; })); }
    else if (c) {
      if (!x.prezzo || quantitaDi(id) === "doppio") { NX.toast(t("C'è già, ed è già doppio."), "info"); return; }
      stato.q = Object.assign({}, stato.q); stato.q[id] = "doppio"; NX.toast(tf("{n}: doppia porzione", { n: t(x.nome) }));
    } else {
      if (l.length >= K.massimo) { NX.toast(stato.meta ? tf("Massimo {n} ingredienti per metà: togline uno per aggiungerne un altro.", { n: K.massimo }) : tf("Massimo {n} ingredienti: togline uno per aggiungerne un altro.", { n: K.massimo }), "info"); return; }
      l.push(id); imposta(l);
      if (x.uscita && !(viva && viva.cotta())) NX.toast(t("Lo mettiamo a crudo quando esce dal forno: premi Inforna per vederlo."), "info");
    }
    if (partita) deselezionaPartita();
    if (punto && viva) viva.caduta(id, punto);
    $("#f-tessere").innerHTML = tessereHtml(); applica(true);
  }
  // trascinare una ciotola sulla pizza (dito o mouse)
  function avviaCiotole() {
    var box = $("#f-ciotole"); if (!box) return;
    var tr = null, fantasma = null;
    box.addEventListener("pointerdown", function (e) {
      var b = e.target.closest(".f-ciotola"); if (!b || b.disabled || e.button > 0) return;
      tr = { b: b, id: b.getAttribute("data-ciotola"), x0: e.clientX, y0: e.clientY, via: false, pid: e.pointerId };
    });
    box.addEventListener("pointermove", function (e) {
      if (!tr || e.pointerId !== tr.pid) return;
      var dx = e.clientX - tr.x0, dy = e.clientY - tr.y0;
      if (!tr.via) {
        if (Math.hypot(dx, dy) < 8) return;
        if (e.pointerType !== "mouse" && Math.abs(dx) > Math.abs(dy)) { tr = null; return; } // scorrimento orizzontale delle ciotole
        tr.via = true; try { tr.b.setPointerCapture(e.pointerId); } catch (x) {}
        fantasma = document.createElement("div"); fantasma.className = "f-fantasma"; fantasma.innerHTML = $(".f-ciotola-c", tr.b).innerHTML; document.body.appendChild(fantasma);
        tr.b.classList.add("presa"); FVPizza.vibra(6);
      }
      e.preventDefault();
      fantasma.style.transform = "translate(" + (e.clientX - 40) + "px," + (e.clientY - 56) + "px)";
      fantasma.classList.toggle("sopra", !!(viva && viva.dentro(e.clientX, e.clientY)));
    });
    function fine(e) {
      if (!tr || e.pointerId !== tr.pid) return;
      var t0 = tr; tr = null; t0.b.classList.remove("presa");
      if (!t0.via) return; // è un tocco: lo gestisce il click
      t0.b.dataset.trascinata = "1"; setTimeout(function () { delete t0.b.dataset.trascinata; }, 50);
      var punto = e.type === "pointerup" && viva ? viva.dentro(e.clientX, e.clientY) : null;
      if (fantasma) { var f = fantasma; fantasma = null; f.classList.add(punto ? "cade" : "torna"); setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, punto ? 160 : 260); }
      if (punto) mettiIngr(t0.id, punto, false);
    }
    box.addEventListener("pointerup", fine); box.addEventListener("pointercancel", fine);
  }
  function avviaComponi() {
    rispettaOfferta(); pulisciEsigenze(); adattaStato();
    var crea = window.FV3D ? FV3D.crea : FVPizza.crea;
    viva = crea($("#f-viva"), { vuoto: function (id, lato) {
      if (stato.meta && lato > 0) stato.top2 = stato.top2.filter(function (y) { return y !== id; }); else stato.top = stato.top.filter(function (y) { return y !== id; });
      $("#f-tessere").innerHTML = tessereHtml(); riepilogo(); animaPrezzo(FV.prezzoPizza(stato)); FV.scrivi("bozza", stato);
      NX.toast(tf("Tolto dalla pizza: {n}", { n: minus(t(FV.trova(K.ingredienti, id).nome)) }));
    } });
    mostrato = FV.prezzoPizza(stato) - 0.01; applica(false);
    viva.segui($("#f-palco"));
    avviaCiotole(); precaricaCiotole();
    if (!FV.leggi("guida", null) && !guidaEl) setTimeout(function () { if (corrente === "componi" && !guidaEl) apriGuida(); }, ridotto() ? 0 : 350);
    var riga = $(".f-parti-riga"), on = riga && riga.querySelector(".on"); if (on) riga.scrollLeft = on.offsetLeft - 16;
    $$(".f-modo button").forEach(function (b) { b.addEventListener("click", function () { cambiaMeta(b.getAttribute("data-meta") === "1"); }); });
  }
  function ridisegnaIngr() { var b = $("#f-ingr-box"); if (b) b.innerHTML = ingredientiHtml(); $$(".f-modo button").forEach(function (b2) { b2.setAttribute("aria-pressed", String((b2.getAttribute("data-meta") === "1") === stato.meta)); }); ridisegnaCiotole(); }
  function cambiaMeta(on) {
    if (on === stato.meta) return;
    stato.meta = on;
    if (on) { stato.top2 = []; latoAtt = 1; NX.toast(t("Ora scegli gli ingredienti della metà destra."), "info"); }
    else { stato.top2 = []; latoAtt = 0; NX.toast(t("Torna tutta uguale: tengo la metà sinistra.")); }
    ridisegnaIngr(); applica(true);
  }
  function deselezionaPartita() { partita = ""; $$(".f-parte.on").forEach(function (b) { b.classList.remove("on"); b.setAttribute("aria-pressed", "false"); }); }
  function carica(pz, id) {
    pz = adattaPizza(Object.assign({ impasto: "classico" }, pz), esigenzeCliente()); var top = pz.top;
    if (stato.meta) {
      imposta(top);
      fase(tf("{lato}: {p}", { lato: latoAtt ? t("Metà destra") : t("Metà sinistra"), p: id ? FV.trova(FV.MENU, id).nome : t("da zero") }));
      deselezionaPartita();
    } else {
      partita = id || "";
      stato.salsa = pz.salsa; stato.formaggio = pz.formaggio; stato.top = top; stato.q = {};
      stato.impasto = pz.impasto || "classico"; stato.bordo = pz.bordo || "classico";
      $$("#f-componi input[type=radio]").forEach(function (i) { i.checked = stato[i.name] === i.value; });
      $$(".f-parte").forEach(function (b) { var s = b.getAttribute("data-parti") === partita; b.classList.toggle("on", s); if (b.hasAttribute("aria-pressed")) b.setAttribute("aria-pressed", String(s)); });
    }
    $("#f-tessere").innerHTML = tessereHtml(); ridisegnaCiotole(); applica(true);
  }

  /* ---------- PERCORSO GUIDATO del Componi: 4 passi, una domanda per schermata ---------- */
  // Esigenze del cliente (sg = senza glutine, senzalattosio, vegana): filtrano impasti, basi, formaggi, ingredienti e pizze.
  function esigenzeCliente() { return FV.leggi("esigenze", []) || []; }
  function nonAdatto(chiave, id) {
    var e = esigenzeCliente(); if (!e.length) return "";
    var veg = e.indexOf("vegana") >= 0, sl = veg || e.indexOf("senzalattosio") >= 0, sg = e.indexOf("sg") >= 0;
    var r = function (v) { return veg && v ? t("non vegano") : t("contiene lattosio"); };
    if (chiave === "impasto" && sg && id !== "senzaglutine") return t("contiene glutine");
    if (chiave === "formaggio") { if (veg && id !== "nessuno") return t("non vegano"); if (sl && ["nessuno", "senzalattosio"].indexOf(id) < 0) return t("contiene lattosio"); }
    if (chiave === "salsa" && sl && id === "pistacchio") return r(true);
    if (chiave === "bordo" && sl && id === "ripieno") return r(true);
    if (chiave === "top") { if (veg && ANIMALI.indexOf(id) >= 0) return t("non vegano"); if (sl && LATTICINI.indexOf(id) >= 0) return t("contiene lattosio"); }
    return "";
  }
  // adatta una ricetta alle esigenze (e a quello che il locale offre)
  function adattaPizza(pz, e) {
    var z = JSON.parse(JSON.stringify(pz)), o = FV.offerta(), veg = e.indexOf("vegana") >= 0, sl = veg || e.indexOf("senzalattosio") >= 0;
    z.top = z.top || []; z.tolti = [];
    if (e.indexOf("sg") >= 0 && o.senzaGlutine) z.impasto = "senzaglutine";
    var via = function (lista) { z.top = z.top.filter(function (x) { if (lista.indexOf(x) >= 0) { z.tolti.push(x); return false; } return true; }); };
    if (veg) { z.formaggio = "nessuno"; via(ANIMALI); }
    else if (sl) { if (z.formaggio !== "nessuno") z.formaggio = o.senzaLattosio ? "senzalattosio" : "nessuno"; via(LATTICINI); }
    if (sl && z.salsa === "pistacchio") z.salsa = "rossa";
    if (sl && z.bordo === "ripieno") z.bordo = "classico";
    var fin = finiti(); z.top = z.top.filter(function (x) { return fin.indexOf(x) < 0; });
    return z;
  }
  function rispettaOfferta() {
    var o = FV.offerta();
    if (o.impasti.indexOf(stato.impasto) < 0) stato.impasto = "classico";
    if (o.misure.indexOf(stato.misura) < 0) stato.misura = "normale";
    if (stato.formaggio === "senzalattosio" && !o.senzaLattosio) stato.formaggio = "fiordilatte";
  }
  var GUSTI = [["classica", "Classica", "fiordilatte-1"], ["salumi", "Salumi", "salame-1"], ["verdure", "Verdure", "zucchine-1"], ["piccante", "Piccante", "peperoncino-1"], ["mare", "Mare", "acciughe-1"], ["formaggi", "Formaggi", "gorgonzola-1"], ["gourmet", "Gourmet", "burrata-1"]];
  var TIPI = [["croccante", "Bassa e croccante", "Cotta un po' di più, bordo croccante", "cotto-t"], ["classica", "Classica napoletana", "Morbida, cornicione alto", "cotto-t"], ["soffice", "Alta e soffice", "Cornicione ripieno, più alta", "ripieno-t"]];
  function gustiDi(p) {
    var z = p.pz, top = z.top || [], g = [];
    var gr = function (x) { var i = FV.trova(K.ingredienti, x); return i ? i.g : ""; };
    if (["margherita", "marinara", "napoli", "cosacca", "margheritasg", "capricciosa", "bufalina", "bufalinasg"].indexOf(p.id) >= 0) g.push("classica");
    if (top.some(function (x) { return gr(x) === "salumi" || x === "crudo" || x === "mortadella"; })) g.push("salumi");
    if (top.filter(function (x) { return gr(x) === "verdure"; }).length >= 2 || p.id === "vegana") g.push("verdure");
    if (esigenze(p).indexOf("piccante") >= 0) g.push("piccante");
    if (top.some(function (x) { return x === "tonno" || x === "acciughe"; })) g.push("mare");
    if (z.formaggio === "bufala" || top.some(function (x) { return gr(x) === "formaggi"; }) || p.id === "quattroformaggi") g.push("formaggi");
    if (p.gourmet) g.push("gourmet");
    return g;
  }
  function stileDi(tipo) {
    var e = guida.esig, sl = e.indexOf("vegana") >= 0 || e.indexOf("senzalattosio") >= 0;
    return { cottura: tipo === "croccante" ? "bencotta" : "classica", bordo: tipo === "soffice" && !sl ? "ripieno" : "classico" };
  }
  function proposte() {
    var e = guida.esig, gusti = guida.gusti.length ? guida.gusti : ["classica"], st = stileDi(guida.tipo), out = [];
    FV.MENU.filter(function (p) { return p.pz && FV.pizzaOfferta(p) && !(p.pz.impasto === "senzaglutine" && e.indexOf("sg") < 0); }).forEach(function (p) {
      var g = gustiDi(p), punti = gusti.filter(function (x) { return g.indexOf(x) >= 0; }).length;
      if (!punti) return;
      var z = adattaPizza(Object.assign({ impasto: "classico" }, p.pz), e);
      if (z.tolti.length && z.top.length < 1) return; // senza i suoi ingredienti non è più lei
      var senzaForm = p.pz.formaggio !== "nessuno" && z.formaggio === "nessuno";
      if ((senzaForm || z.formaggio === "senzalattosio") && p.pz.formaggio === "bufala") return; // la bufala è il senso della pizza
      z.senzaForm = senzaForm;
      z.cottura = st.cottura; z.bordo = st.bordo; z.misura = guida.misura;
      out.push({ p: p, z: z, punti: punti - z.tolti.length * .6 - (senzaForm ? .4 : 0) });
    });
    out.sort(function (a, b) { return b.punti - a.punti || a.p.prezzo - b.p.prezzo; });
    var visti = {}, scelte = [];
    out.forEach(function (x) { var k = x.p.nome.replace(/ senza glutine$/, ""); if (!visti[k] && scelte.length < 3) { visti[k] = 1; scelte.push(x); } });
    return scelte;
  }
  var guida = { passo: 0, esig: [], tipo: "classica", misura: "normale", gusti: [] }, guidaEl = null;
  function apriGuida() {
    guida = { passo: 0, esig: esigenzeCliente().slice(), tipo: "classica", misura: FV.offerta().misure.indexOf(stato.misura) >= 0 ? stato.misura : "normale", gusti: [] };
    if (guidaEl) guidaEl.remove();
    guidaEl = d.createElement("div"); guidaEl.className = "f-guida"; guidaEl.setAttribute("role", "dialog"); guidaEl.setAttribute("aria-modal", "true"); guidaEl.setAttribute("aria-labelledby", "g-tit");
    d.body.appendChild(guidaEl); d.body.classList.add("con-guida");
    disegnaGuida(); requestAnimationFrame(function () { guidaEl.classList.add("su"); });
  }
  function chiudiGuida() {
    if (!guidaEl) return; FV.scrivi("guida", { fatta: true });
    var g = guidaEl; guidaEl = null; d.body.classList.remove("con-guida");
    g.classList.remove("su"); setTimeout(function () { g.remove(); }, ridotto() ? 0 : 220);
    var a = $(".f-guida-apri"); if (a) a.focus();
  }
  function opG(attr, val, on, titolo, sotto, img, multi) {
    return '<button type="button" class="f-g-op' + (on ? " on" : "") + '" ' + attr + '="' + val + '" aria-pressed="' + !!on + '"' + (multi ? ' data-multi="1"' : "") + ">" +
      (img ? '<span class="f-g-img"><img src="' + D + img + '.webp" alt="" width="64" height="64"></span>' : "") + '<span class="f-g-tx"><b>' + titolo + "</b>" + (sotto ? "<small>" + sotto + "</small>" : "") + "</span>" + '<i class="f-g-spunta" aria-hidden="true"></i></button>';
  }
  function disegnaGuida() {
    if (!guidaEl) return;
    var o = FV.offerta(), n = guida.passo, corpo = "", tit = "", sotto = "";
    if (n === 0) {
      tit = t("Hai intolleranze o esigenze?"); sotto = t("Puoi sceglierne più di una. Ti mostriamo solo quello che fa per te.");
      var es = [["nessuna", "Nessuna", "Va bene tutto"]];
      if (o.senzaGlutine) es.push(["sg", "Senza glutine", "Impasto preparato a parte"]);
      if (o.senzaLattosio) es.push(["senzalattosio", "Senza lattosio", "Mozzarella senza lattosio"]);
      if (o.vegana) es.push(["vegana", "Vegana", "Senza formaggi e senza prodotti animali"]);
      corpo = es.map(function (x) { return opG("data-ge", x[0], x[0] === "nessuna" ? !guida.esig.length : guida.esig.indexOf(x[0]) >= 0, t(x[1]), t(x[2]), null, true); }).join("");
      if (!o.senzaGlutine || !o.senzaLattosio) corpo += '<p class="f-g-nota">' + (!o.senzaGlutine ? t("Questo locale non prepara pizze senza glutine.") + " " : "") + (!o.senzaLattosio ? t("Questo locale non ha la mozzarella senza lattosio.") : "") + "</p>";
    } else if (n === 1) {
      tit = t("Come ti piace la pizza?"); sotto = t("Scegli lo stile e la misura.");
      corpo = TIPI.map(function (x) { return opG("data-gt", x[0], guida.tipo === x[0], t(x[1]), t(x[2]), x[3]); }).join("") +
        '<h3 class="f-g-sub">' + t("Misura") + '</h3><div class="f-g-misure">' + FV.offerti(K.misure, "misure").map(function (m) {
          return '<button type="button" class="f-g-mis' + (guida.misura === m.id ? " on" : "") + '" data-gm="' + m.id + '" aria-pressed="' + (guida.misura === m.id) + '"><b>' + t(m.id === "baby" ? "Piccola" : m.id === "maxi" ? "Maxi" : "Normale") + "</b><small>" + m.nota + "</small></button>";
        }).join("") + "</div>";
    } else if (n === 2) {
      tit = t("Cosa ti piace di solito?"); sotto = t("Tocca tutto quello che ti piace.");
      corpo = '<div class="f-g-griglia">' + GUSTI.map(function (x) { return opG("data-gg", x[0], guida.gusti.indexOf(x[0]) >= 0, t(x[1]), "", x[2], true); }).join("") + "</div>";
    } else {
      tit = t("Ecco le pizze per te"); sotto = t("Tocca quella che ti piace: la trovi pronta da cambiare come vuoi.");
      var ps = proposte();
      var avviso = "";
      if (guida.esig.indexOf("vegana") >= 0 && guida.gusti.some(function (x) { return x === "formaggi" || x === "salumi" || x === "mare"; })) avviso = t("Con la scelta vegana niente formaggi, salumi e pesce: ti proponiamo le pizze più vicine.");
      if (!ps.length) avviso = t("Non abbiamo pizze di questo tipo adatte alle tue esigenze: componi la tua con gli ingredienti adatti.");
      corpo = (avviso ? '<p class="f-g-nota">' + avviso + "</p>" : "") + '<div class="f-g-prop">' + ps.map(function (x, i) {
        var ext = [];
        if (x.z.impasto === "senzaglutine") ext.push(t("senza glutine"));
        if (x.z.formaggio === "senzalattosio") ext.push(t("mozzarella senza lattosio"));
        if (guida.esig.indexOf("vegana") >= 0) ext.push(t("vegana"));
        if (x.z.senzaForm) ext.push(t("senza formaggio"));
        if (x.z.tolti.length) ext.push(tf("senza {n}", { n: x.z.tolti.map(function (y) { return minus(t(FV.trova(K.ingredienti, y).nome)); }).join(", ") }));
        if (x.z.cottura === "bencotta") ext.push(t("ben cotta")); if (x.z.bordo === "ripieno") ext.push(t("cornicione ripieno"));
        return '<button type="button" class="f-g-pizza" data-gp="' + i + '"><span class="f-g-pz">' + FVPizza.statica(x.z, x.p.nome) + '</span><span class="f-g-tx"><b>' + esc(x.p.nome) + "</b><small>" + esc(ext.join(" · ") || t(FV.trova(K.misure, x.z.misura).nome) + " " + FV.trova(K.misure, x.z.misura).nota) + '</small></span><em class="nx-num">' + euro(FV.prezzoPizza(x.z)) + "</em></button>";
      }).join("") + "</div>" + '<button type="button" class="nx-btn pieno f-g-mia" data-gmia="1">' + ic("pizza") + " " + t("Componi la mia") + "</button>";
      guida.prop = ps;
    }
    var piede = '<div class="f-guida-piede">' + (n ? '<button type="button" class="nx-btn" data-gi="1">' + t("Indietro") + "</button>" : "<span></span>") + (n < 3 ? '<button type="button" class="nx-btn p" data-gv="1">' + (n === 2 ? t("Vedi le proposte") : t("Avanti")) + "</button>" : "") + "</div>";
    guidaEl.innerHTML = '<div class="f-guida-box"><div class="f-guida-top"><div class="f-guida-bar" role="progressbar" aria-valuemin="1" aria-valuemax="4" aria-valuenow="' + (n + 1) + '"><i style="width:' + ((n + 1) * 25) + '%"></i></div>' +
      '<span class="f-guida-n">' + tf("Passo {n} di 4", { n: n + 1 }) + '</span><button type="button" class="nx-btn t f-guida-salta" data-gs="1">' + t("Vado da solo") + "</button></div>" +
      '<div class="f-guida-corpo' + (guida.ultimo !== n ? " entra" : "") + '"><h2 id="g-tit">' + tit + "</h2><p>" + sotto + '</p><div class="f-g-ops">' + corpo + "</div></div>" + piede + "</div>";
    var cambio = guida.ultimo !== n; guida.ultimo = n;
    if (cambio) { var f = $(".f-g-op, .f-g-pizza", guidaEl); if (f) f.focus({ preventScroll: true }); }
  }
  function confermaEsigenze() {
    FV.scrivi("esigenze", guida.esig.slice());
    var c = adattaStato();
    if (c.length) NX.toast(tf("La tua pizza ora è adatta alle tue esigenze: {c}.", { c: c.join(", ") }), "info");
  }
  // adatta la pizza che stai componendo alle esigenze scelte (impasto, formaggio, base, cornicione, ingredienti)
  function adattaStato() {
    var e = esigenzeCliente(); if (!e.length) return [];
    var z = adattaPizza(stato, e), z2 = stato.meta ? adattaPizza(Object.assign({}, stato, { top: stato.top2 }), e) : null, c = [];
    if (z.impasto !== stato.impasto) c.push(t("impasto senza glutine"));
    if (z.formaggio !== stato.formaggio) c.push(minus(t(FV.trova(K.formaggi, z.formaggio).nome)));
    if (z.salsa !== stato.salsa) c.push(minus(t(FV.trova(K.salse, z.salsa).nome)));
    if (z.bordo !== stato.bordo) c.push(minus(t("Cornicione classico")));
    var tolti = z.tolti.concat(z2 ? z2.tolti : []);
    if (tolti.length) c.push(tf("senza {n}", { n: tolti.map(function (y) { return minus(t(FV.trova(K.ingredienti, y).nome)); }).join(", ") }));
    stato.impasto = z.impasto; stato.formaggio = z.formaggio; stato.salsa = z.salsa; stato.bordo = z.bordo; stato.top = z.top; if (z2) stato.top2 = z2.top;
    FV.scrivi("bozza", stato);
    return c;
  }
  // scelte che non vanno bene per le esigenze (controllo prima di "Aggiungi")
  function problemiEsigenze() {
    var p = [], s = stato;
    [["impasto", K.impasti], ["bordo", K.bordi], ["salsa", K.salse], ["formaggio", K.formaggi]].forEach(function (x) {
      var na = nonAdatto(x[0], s[x[0]]); if (na) p.push(t(FV.trova(x[1], s[x[0]]).nome) + " (" + na + ")");
    });
    s.top.concat(s.meta ? s.top2 : []).forEach(function (id) { var na = nonAdatto("top", id); if (na) p.push(t(FV.trova(K.ingredienti, id).nome) + " (" + na + ")"); });
    return p;
  }
  // esigenze che il locale non offre più (il titolare le ha spente in "Cosa offriamo")
  var esigenzeTolte = [];
  function pulisciEsigenze() {
    var o = FV.offerta(), e = esigenzeCliente(), ok = e.filter(function (x) { return !(x === "sg" && !o.senzaGlutine) && !(x === "senzalattosio" && !o.senzaLattosio) && !(x === "vegana" && !o.vegana); });
    if (ok.length !== e.length) { esigenzeTolte = e.filter(function (x) { return ok.indexOf(x) < 0; }); FV.scrivi("esigenze", ok); }
  }
  function usaProposta(z, id) {
    stato = FV.normalizza(Object.assign({}, stato, { impasto: z.impasto || "classico", bordo: z.bordo, salsa: z.salsa, formaggio: z.formaggio, top: z.top, top2: [], meta: false, q: {}, cottura: z.cottura, misura: z.misura }));
    partita = id || ""; FV.scrivi("bozza", stato); chiudiGuida(); route(false);
  }
  d.addEventListener("click", function (e) {
    if (!guidaEl || !guidaEl.contains(e.target)) return;
    var b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-gs")) { confermaEsigenze(); chiudiGuida(); route(false); return; }
    if (b.hasAttribute("data-ge")) {
      var v = b.getAttribute("data-ge");
      if (v === "nessuna") guida.esig = [];
      else { var i = guida.esig.indexOf(v); if (i >= 0) guida.esig.splice(i, 1); else guida.esig.push(v); }
      if (guida.esig.indexOf("vegana") >= 0 && guida.esig.indexOf("senzalattosio") >= 0 && v === "vegana") guida.esig = guida.esig.filter(function (x) { return x !== "senzalattosio"; }); // vegana è già senza lattosio
      disegnaGuida(); var q = $('[data-ge="' + v + '"]', guidaEl); if (q) q.focus({ preventScroll: true }); return;
    }
    if (b.hasAttribute("data-gt")) { guida.tipo = b.getAttribute("data-gt"); disegnaGuida(); return; }
    if (b.hasAttribute("data-gm")) { guida.misura = b.getAttribute("data-gm"); disegnaGuida(); var m = $('[data-gm="' + guida.misura + '"]', guidaEl); if (m) m.focus({ preventScroll: true }); return; }
    if (b.hasAttribute("data-gg")) { var gg = b.getAttribute("data-gg"), k = guida.gusti.indexOf(gg); if (k >= 0) guida.gusti.splice(k, 1); else guida.gusti.push(gg); disegnaGuida(); var q2 = $('[data-gg="' + gg + '"]', guidaEl); if (q2) q2.focus({ preventScroll: true }); return; }
    if (b.hasAttribute("data-gv")) { if (guida.passo === 0) confermaEsigenze(); guida.passo++; disegnaGuida(); FVPizza.vibra(6); return; }
    if (b.hasAttribute("data-gi")) { guida.passo = Math.max(0, guida.passo - 1); disegnaGuida(); return; }
    if (b.hasAttribute("data-gp")) { var x = guida.prop[+b.getAttribute("data-gp")]; usaProposta(x.z, x.p.id); NX.toast(tf("{n}: ora la puoi cambiare come vuoi", { n: x.p.nome })); return; }
    if (b.hasAttribute("data-gmia")) {
      var st = stileDi(guida.tipo), base = adattaPizza({ impasto: "classico", salsa: "rossa", formaggio: "fiordilatte", top: [] }, guida.esig);
      gruppoC = { salumi: "salumi", verdure: "verdure", mare: "mare", formaggi: "formaggi", piccante: "salumi", gourmet: "uscita", classica: "verdure" }[guida.gusti[0] || "classica"];
      if (guida.esig.indexOf("vegana") >= 0 && ["salumi", "mare", "formaggi"].indexOf(gruppoC) >= 0) gruppoC = "verdure";
      base.cottura = st.cottura; base.bordo = st.bordo; base.misura = guida.misura; usaProposta(base, ""); NX.toast(t("Ora trascina gli ingredienti sulla pizza")); return;
    }
  });
  d.addEventListener("keydown", function (e) { if (guidaEl && e.key === "Escape") { confermaEsigenze(); chiudiGuida(); route(false); } });

  /* ---------- CARRELLO ---------- */
  var carrello = FV.leggi("carrello", []), modo = "ritiro", errori = "", codice = FV.leggi("codice", null), premio = false;
  function salvaCarrello() { FV.scrivi("carrello", carrello); badge(); }
  function badge() {
    var n = carrello.reduce(function (a, r) { return a + r.q; }, 0), b = $("#a-badge");
    b.hidden = !n; b.textContent = n; b.classList.remove("a-pop"); void b.offsetWidth; if (n) b.classList.add("a-pop");
    $$(".f-nav-n").forEach(function (x) { x.hidden = !n; x.textContent = n; });
    var l = $('#a-tab [data-t="carrello"]'); if (l) l.setAttribute("aria-label", tf(n === 1 ? "Carrello, {n} prodotto" : "Carrello, {n} prodotti", { n: n }));
  }
  function aggiungi(r) {
    var uguale = carrello.filter(function (x) { return x.tipo === "menu" && r.tipo === "menu" && x.id === r.id && JSON.stringify(x.extra) === JSON.stringify(r.extra); })[0];
    if (uguale) uguale.q += r.q; else { r.chiave = Date.now() + "-" + Math.random().toString(36).slice(2, 6); carrello.push(r); }
    salvaCarrello();
  }
  function subtotale() { return carrello.reduce(function (a, r) { return a + r.prezzo * r.q; }, 0); }
  function pizzeNelCarrello() { return carrello.filter(function (r) { return r.pizza; }); }
  function valorePremio() { var p = pizzeNelCarrello().map(function (r) { return r.prezzo; }); return p.length ? Math.min(Math.min.apply(null, p), 9) : 0; }
  function sconti() {
    var sub = subtotale(), out = { codice: 0, premio: 0, errore: "" };
    if (premio && FV.tessera().premi > 0) out.premio = valorePremio();
    if (codice) { var r = FV.provaCodice(codice, sub - out.premio); if (r.ok) out.codice = r.sconto; else out.errore = r.errore; }
    return out;
  }
  function miniatura(r) {
    if (r.tipo === "composta") return '<span class="a-th pz" aria-hidden="true">' + FVPizza.statica(r.composta, t("La tua pizza")) + "</span>";
    var p = FV.trova(FV.MENU, r.id) || {}; return foto(p.nome ? p : { nome: r.nome });
  }
  function nomeRiga(r) { return r.tipo === "composta" ? t("La tua pizza") : r.nome; }
  function carrelloV() {
    var h = nav({ titolo: t("Carrello") }) + titolo(t("Il tuo carrello"), carrello.length ? pillAttesa(modo) : "");
    if (!carrello.length) return h + '<div class="a-pad">' + NX.stato.vuoto(t("Il carrello è vuoto"), t("Scegli dal menu o componi una pizza tutta tua."), [t("Componi una pizza"), "vai-componi"]) + (ultimoOrdine() ? '<div class="a-sez">' + solita() + "</div>" : "") + "</div>";
    var cli = FV.leggi("cliente", {}) || {}, tess = FV.tessera();
    return h + '<div class="a-pad">' +
      '<section class="nx-gruppo"><ul class="nx-lista a-righe">' + carrello.map(function (r, i) {
        return '<li><div class="nx-cella">' + miniatura(r) + '<span class="nx-c-tx"><b>' + esc(nomeRiga(r)) + "</b><small>" + (esc(FV.descriviRiga(r)) || t("Come da menu")) + '</small></span><span class="a-riga-dx"><b class="nx-num">' + euro(r.prezzo * r.q) + "</b>" + passo("data-cq", i, r.q, nomeRiga(r)) + "</span></div></li>";
      }).join("") + "</ul></section>" +
      '<form id="f-ordine" novalidate>' +
      (tess.premi > 0 && pizzeNelCarrello().length ? '<section class="nx-gruppo"><ul class="nx-lista"><li><label class="nx-cella nx-toggle a-tg f-premio"><span class="nx-c-tx"><b>' + ic("regalo") + " " + t("Usa la pizza in regalo") + "</b><small>" + tf("Dalla tessera: sconto di {p} sulla pizza meno cara", { p: euro(valorePremio()) }) + '</small></span><input type="checkbox" id="f-premio"' + (premio ? " checked" : "") + "><i></i></label></li></ul></section>" : "") +
      '<section class="nx-gruppo"><h2 class="nx-gruppo-t">' + t("Codice sconto") + '</h2><div class="a-codice"><label class="nx-sr" for="f-codice">' + t("Codice sconto") + '</label><input id="f-codice" autocomplete="off" autocapitalize="characters" placeholder="' + t("Per esempio VESUVIO10") + '" value="' + esc(codice || "") + '"><button class="nx-btn" type="button" data-a="codice">' + t("Applica") + '</button></div><p class="a-msg" id="f-codice-msg" aria-live="polite"></p></section>' +
      '<section class="nx-gruppo"><h2 class="nx-gruppo-t">' + t("Come lo vuoi") + '</h2><div class="nx-seg pieno a-modo" role="group" aria-label="' + t("Come lo vuoi") + '"><button type="button" data-v="ritiro" aria-pressed="' + (modo === "ritiro") + '">' + t("Ritiro al banco") + '</button><button type="button" data-v="consegna" aria-pressed="' + (modo === "consegna") + '">' + t("Consegna") + "</button></div>" +
      '<p class="a-nota">' + (modo === "consegna" ? tf("Da {m} minuti. Minimo {p} di prodotti.", { m: FV.attesa("consegna").minuti, p: euro(FV.MINIMO_CONSEGNA) }) : tf("Pronto in {m} minuti, senza minimo.", { m: FV.attesa("ritiro").minuti })) + "</p></section>" +
      '<section class="nx-gruppo f-campi"><label class="nx-campo"><span>' + t("Orario") + '</span><select id="f-orario" required>' + FV.fasce(modo).map(function (x) { return '<option value="' + x.valore + '">' + x.etichetta + "</option>"; }).join("") + "</select></label>" +
      (modo === "consegna" ? '<label class="nx-campo"><span>' + t("Zona") + '</span><select id="f-zona">' + FV.ZONE.map(function (z) { return '<option value="' + z.id + '">' + t(z.nome) + " · " + euro(z.costo) + "</option>"; }).join("") + "</select></label>" +
        '<label class="nx-campo"><span>' + t("Indirizzo e numero civico") + '</span><input id="f-indirizzo" autocomplete="street-address" placeholder="' + t("Es. Via Esempio 4") + '"></label>' +
        '<label class="nx-campo"><span>' + t("Citofono e piano") + '</span><input id="f-citofono" placeholder="' + t("Es. Esposito, 2° piano") + '"></label>' : "") +
      '<label class="nx-campo"><span>' + t("Nome") + '</span><input id="f-nome" autocomplete="given-name" required placeholder="' + t("Come ti chiamiamo al banco") + '" value="' + esc(cli.nome || "") + '"></label>' +
      '<label class="nx-campo"><span>' + t("Telefono") + '</span><input id="f-tel" type="tel" inputmode="tel" autocomplete="tel" required placeholder="' + t("Per avvisarti se c'è un problema") + '" value="' + esc(cli.telefono || "") + '"></label>' +
      '<label class="nx-campo"><span>' + t("Note per la cucina (facoltative)") + '</span><textarea id="f-note" rows="2" placeholder="' + t("Allergie, citofono rotto, pizza ben tagliata") + '"></textarea></label></section>' +
      '<section class="a-conti nx-num" id="f-conti"></section>' +
      '<p class="a-msg no" id="f-err" role="alert">' + esc(errori) + "</p>" +
      '<button class="nx-btn p pieno a-invia" type="submit">' + t("Conferma l'ordine") + '</button><p class="a-nota">' + t("Paghi al ritiro o alla consegna, in contanti o con carta. Demo: nessun dato esce dal tuo browser.") + "</p></form></div>";
  }
  function costoConsegna() { var z = $("#f-zona"); return modo === "consegna" && z ? FV.trova(FV.ZONE, z.value).costo : 0; }
  function conti() {
    var b = $("#f-conti"); if (!b) return;
    var sub = subtotale(), c = costoConsegna(), s = sconti();
    var msg = $("#f-codice-msg");
    if (msg) { msg.className = "a-msg " + (codice ? (s.errore ? "no" : "ok") : ""); msg.textContent = codice ? (s.errore || tf("Codice {c} applicato: {t}.", { c: codice, t: FV.provaCodice(codice, sub - s.premio).testo })) : ""; }
    b.innerHTML = "<p><span>" + t("Prodotti") + "</span><span>" + euro(sub) + "</span></p>" +
      (s.premio ? '<p class="ok"><span>' + t("Pizza in regalo") + "</span><span>− " + euro(s.premio) + "</span></p>" : "") +
      (s.codice ? '<p class="ok"><span>' + t("Codice") + " " + esc(codice) + "</span><span>− " + euro(s.codice) + "</span></p>" : "") +
      (modo === "consegna" ? "<p><span>" + t("Consegna") + "</span><span>" + euro(c) + "</span></p>" : "") + '<p class="g"><span>' + t("Totale") + "</span><span>" + euro(sub - s.premio - s.codice + c) + "</span></p>";
  }
  function inviaOrdine(form) {
    var err = [], sub = subtotale(), nome = $("#f-nome").value.trim(), tel = $("#f-tel").value.replace(/[^\d+]/g, "");
    $$(".nx-campo", form).forEach(function (c) { c.classList.remove("f-sbagliato"); });
    function no(sel, x) { err.push(x); $(sel).closest(".nx-campo").classList.add("f-sbagliato"); }
    if (!$("#f-orario").value) no("#f-orario", t("scegli un orario"));
    if (nome.length < 2) no("#f-nome", t("scrivi il tuo nome"));
    if (tel.replace("+", "").length < 8) no("#f-tel", t("controlla il telefono"));
    if (modo === "consegna") {
      if ($("#f-indirizzo").value.trim().length < 5) no("#f-indirizzo", t("scrivi l'indirizzo"));
      if (sub < FV.MINIMO_CONSEGNA) err.push(tf("per la consegna servono almeno {m} di prodotti (mancano {d})", { m: euro(FV.MINIMO_CONSEGNA), d: euro(FV.MINIMO_CONSEGNA - sub) }));
    }
    var s = sconti();
    if (codice && s.errore) err.push(t("il codice sconto non vale: toglilo o correggilo"));
    if (err.length) { $("#f-err").textContent = t("Manca qualcosa") + ": " + err.join(", ") + "."; var p = $(".f-sbagliato input, .f-sbagliato select", form); if (p) p.focus(); return; }
    $("#f-err").textContent = "";
    var btn = $(".a-invia", form); btn.disabled = true; btn.innerHTML = '<span class="a-gira" aria-hidden="true"></span> ' + t("Invio in corso");
    setTimeout(function () {
      var f = FV.fasce(modo).filter(function (x) { return x.valore === $("#f-orario").value; })[0];
      var usaP = s.premio > 0 && FV.usaPremio();
      var nPizze = carrello.filter(function (r) { return r.pizza; }).reduce(function (a, r) { return a + r.q; }, 0);
      var o = {
        numero: FV.nuovoNumero(), creato: Date.now(), modo: modo, per: f ? f.etichetta : $("#f-orario").value, perOra: f ? f.ora : "", perValore: f ? f.valore : "",
        nome: nome, telefono: $("#f-tel").value.trim(), note: $("#f-note").value.trim(),
        zona: modo === "consegna" ? FV.trova(FV.ZONE, $("#f-zona").value).nome : "", indirizzo: modo === "consegna" ? ($("#f-indirizzo").value.trim() + ($("#f-citofono").value.trim() ? " · " + $("#f-citofono").value.trim() : "")) : "",
        righe: carrello, consegna: costoConsegna(), sconto: (usaP ? s.premio : 0) + s.codice, codice: s.codice ? codice : "", premio: usaP,
        totale: sub - (usaP ? s.premio : 0) - s.codice + costoConsegna(), stato: "ricevuto", auto: true, storia: [{ stato: "ricevuto", t: Date.now() }], lingua: FVL.lang()
      };
      var ordini = FV.leggi("ordini", []); ordini.push(o); FV.scrivi("ordini", ordini);
      FV.scrivi("ultimo", o.numero); FV.scrivi("cliente", { nome: nome, telefono: o.telefono });
      timbriNuovi = nPizze; FV.timbra(nPizze);
      carrello = []; salvaCarrello(); appena = true; codice = null; premio = false; FV.scrivi("codice", null);
      NX.toast(tf("Ordine {n} confermato", { n: o.numero })); location.hash = "#/ordine";
    }, ridotto() ? 150 : 850);
  }

  /* ---------- ORDINE: stato, mappa del fattorino, WhatsApp, riordina ---------- */
  var appena = false, timbriNuovi = 0, rafMappa = 0;
  function ordineMio() { return ultimoOrdine(); }
  function ordineV() {
    var o = ordineMio(), h = nav({ titolo: t("Ordine"), sx: indietro(t("Tu"), "#/tu") });
    if (!o) return h + titolo(t("Il tuo ordine")) + '<div class="a-pad">' + NX.stato.vuoto(t("Nessun ordine in corso"), t("Quando ordini, qui vedi la pizza passare dal banco al forno fino a te."), [t("Vai al menu"), "vai-menu"]) + "</div>";
    return h + titolo(tf("Ordine {n}", { n: o.numero }), (o.modo === "consegna" ? t("Consegna") : t("Ritiro al banco")) + " · " + esc(o.per)) + '<div class="a-pad" id="f-ordine-box">' + ordineHtml(o) + "</div>";
  }
  // percorso disegnato: dal forno (in basso a sinistra) a casa tua, lungo le strade del quartiere
  var PERCORSO = "M70 300 L70 250 Q70 236 84 236 L182 236 Q196 236 196 222 L196 150 Q196 136 210 136 L300 136 Q314 136 314 122 L314 74";
  function mappaHtml(o) {
    var strade = ["M0 236 H390", "M0 136 H390", "M70 0 V340", "M196 0 V340", "M314 0 V340", "M0 60 Q120 40 240 70 T390 50", "M130 340 L250 0"].map(function (p) { return '<path d="' + p + '"/>'; }).join("");
    var isol = [[12, 150, 44, 72], [92, 150, 90, 72], [212, 150, 88, 72], [330, 150, 60, 72], [12, 252, 44, 70], [92, 252, 90, 70], [212, 252, 88, 70], [330, 252, 60, 70], [92, 84, 90, 38], [212, 84, 88, 38]];
    return '<section class="f-mappa" aria-label="' + t("Mappa della consegna") + '"><svg viewBox="0 0 390 340" role="img" aria-label="' + t("Il fattorino va dal forno a casa tua") + '">' +
      '<rect class="m-terra" width="390" height="340"/>' + isol.map(function (b) { return '<rect class="m-isol" x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '" rx="8"/>'; }).join("") +
      '<path class="m-mare" d="M0 0 H390 V34 Q300 52 200 30 T0 40 Z"/>' +
      '<g class="m-strade">' + strade + "</g>" + '<text class="m-scritta" x="92" y="22">' + t("Golfo di Napoli") + "</text>" +
      '<path class="m-giro" d="' + PERCORSO + '"/><path class="m-fatto" id="m-fatto" d="' + PERCORSO + '" pathLength="1"/>' +
      '<g class="m-forno" transform="translate(70 300)"><circle r="13"/><path d="M-6 4h12l-4.3-6.3c-.5-.6-1-.6-1.5 0l-.8 1.1-.6-.7c-.4-.5-.9-.5-1.3 0Z" fill="#F7E9D2"/></g>' +
      '<g class="m-casa" transform="translate(314 74)"><circle r="13"/><path d="M-6 1 0-5l6 6v6h-4v-4h-4v4h-4z" fill="#fff"/></g>' +
      '<g class="m-rider" id="m-rider" transform="translate(70 300)"><circle class="m-alone" r="17"/><circle r="10"/><path d="M-4.5 2.5h9M-2.5-2.5h5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></g>' +
      "</svg><p class=\"f-mappa-t\" id=\"m-testo\" aria-live=\"polite\"></p></section>";
  }
  function viaggio(o) {
    var u = o.storia.filter(function (x) { return x.stato === "uscita"; })[0];
    if (o.stato === "chiuso") return 1;
    if (o.stato !== "uscita" || !u) return 0;
    return Math.max(0, Math.min(1, (Date.now() - u.t) / (FV.VIAGGIO * 1000)));
  }
  function aggiornaMappa() {
    cancelAnimationFrame(rafMappa);
    var o = ordineMio(), r = $("#m-rider"), path = $(".m-giro"), fatto = $("#m-fatto"), testo = $("#m-testo");
    if (!o || !r || !path) return;
    var L = path.getTotalLength(), k = viaggio(o), pt = path.getPointAtLength(L * k);
    r.setAttribute("transform", "translate(" + pt.x.toFixed(1) + " " + pt.y.toFixed(1) + ")");
    fatto.style.strokeDashoffset = String(1 - k);
    var min = Math.max(1, Math.ceil((1 - k) * 12));
    var fasi = $$(".f-mfase");
    var f = o.stato === "chiuso" ? 3 : o.stato === "uscita" ? 2 : o.stato === "forno" ? 1 : 0;
    fasi.forEach(function (x, i) { x.classList.toggle("fatto", i < f); x.classList.toggle("ora", i === f); });
    testo.textContent = o.stato === "chiuso" ? t("Consegnato. Buon appetito.") : o.stato === "uscita" ? (k > .72 ? tf("Quasi arrivato: {m} min", { m: min }) : tf("Partito: arriva tra {m} min", { m: min })) :
      o.stato === "annullato" ? t("Ordine annullato") : o.stato === "forno" ? tf("In forno: il fattorino parte tra poco, arrivo in circa {m} min", { m: 12 }) : tf("Ricevuto: lo prepariamo, arrivo in circa {m} min", { m: FV.attesa("consegna").minuti });
    if (o.stato === "uscita" && !ridotto()) rafMappa = requestAnimationFrame(function () { setTimeout(aggiornaMappa, 120); });
  }
  function ordineHtml(o) {
    var passi = ["ricevuto", "preparazione", "forno", "uscita", "chiuso"], idx = passi.indexOf(o.stato);
    var spieg = {
      ricevuto: t("Il banco ha il tuo ordine. Tra poco lo prepariamo."), preparazione: t("Stiamo stendendo l'impasto e mettendo gli ingredienti."), forno: t("È nel forno a legna: circa 90 secondi."),
      uscita: o.modo === "consegna" ? tf("Il fattorino è partito verso {i}.", { i: o.indirizzo.split(" · ")[0] || t("casa tua") }) : tf("È pronta al banco. Di' il numero {n}.", { n: o.numero }),
      chiuso: o.modo === "consegna" ? t("Consegnato. Buon appetito.") : t("Ritirato. Buon appetito."), annullato: t("Ordine annullato dal locale. Nella realtà ti avremmo chiamato.")
    };
    var quando = function (s) { var x = o.storia.filter(function (h) { return h.stato === s; })[0]; return x ? new Date(x.t).toLocaleTimeString(LOC(), { hour: "2-digit", minute: "2-digit" }) : ""; };
    var testoWa = tf("Ciao Forno Vesuvio, ho appena fatto l'ordine {n} ({m}, {p}).", { n: o.numero, m: o.modo === "consegna" ? t("consegna") : t("ritiro"), p: o.per }) + "\n" +
      o.righe.map(function (r) { return "· " + r.q + " × " + nomeRiga(r) + (FV.descriviRiga(r) ? " (" + FV.descriviRiga(r) + ")" : ""); }).join("\n") + "\n" + t("Totale") + ": " + euro(o.totale) + (o.nome ? "\n" + o.nome : "");
    var tess = FV.tessera();
    return (appena ? '<p class="f-ok">' + t("Ordine confermato") + "</p>" : "") +
      '<section class="f-ora ' + (o.stato === "annullato" ? "no" : "") + '" aria-live="polite"><b>' + FV.nomeStato(o.stato, o.modo) + "</b><span>" + spieg[o.stato] + "</span></section>" +
      (o.modo === "consegna" && o.stato !== "annullato" ? '<ol class="f-mfasi">' + [t("Ricevuto"), t("In forno"), t("Partito"), t("Consegnato")].map(function (x) { return '<li class="f-mfase">' + x + "</li>"; }).join("") + "</ol>" + mappaHtml(o) : "") +
      (o.stato === "annullato" || o.modo === "consegna" ? "" : '<ol class="a-fasi">' + passi.map(function (s, i) { return '<li class="' + (i < idx || o.stato === "chiuso" ? "fatto" : i === idx ? "ora" : "") + '"><i aria-hidden="true"></i><div><b>' + FV.nomeStato(s, o.modo) + "</b>" + (quando(s) ? "<small>" + tf("alle {o}", { o: quando(s) }) + "</small>" : "") + "</div></li>"; }).join("") + "</ol>") +
      (appena && timbriNuovi ? '<a class="f-timbri-ok" href="#/tu">' + ic("regalo") + " " + tf(timbriNuovi === 1 ? "+{n} timbro sulla tessera: ora sei a {t} di 10" : "+{n} timbri sulla tessera: ora sei a {t} di 10", { n: timbriNuovi, t: tess.timbri }) + (tess.premi ? " · " + t("hai una pizza in regalo") : "") + "</a>" : "") +
      '<section class="nx-gruppo a-sez"><h2 class="nx-gruppo-t">' + t("Riepilogo") + '</h2><ul class="nx-lista">' + o.righe.map(function (r) { return '<li><div class="nx-cella"><span class="nx-c-tx"><b>' + r.q + " × " + esc(nomeRiga(r)) + "</b>" + (FV.descriviRiga(r) ? '<small class="a-wrap">' + esc(FV.descriviRiga(r)) + "</small>" : "") + '</span><span class="nx-c-dx nx-num">' + euro(r.prezzo * r.q) + "</span></div></li>"; }).join("") +
      (o.sconto ? '<li><div class="nx-cella"><span class="nx-c-tx"><b>' + t("Sconti") + '</b></span><span class="nx-c-dx nx-num">− ' + euro(o.sconto) + "</span></div></li>" : "") +
      (o.consegna ? '<li><div class="nx-cella"><span class="nx-c-tx"><b>' + t("Consegna") + '</b></span><span class="nx-c-dx nx-num">' + euro(o.consegna) + "</span></div></li>" : "") +
      '<li><div class="nx-cella"><span class="nx-c-tx"><b>' + t("Totale da pagare") + '</b></span><span class="nx-c-dx nx-num f-forte">' + euro(o.totale) + "</span></div></li></ul></section>" +
      bottoneWa(testoWa, t("Manda la conferma su WhatsApp")) +
      '<div class="f-due"><button class="nx-btn pieno" type="button" data-a="riordina">' + ic("ripeti") + " " + t("Riordina uguale") + '</button><a class="nx-btn pieno" href="admin.html" target="_blank" rel="noopener">' + ic("banco") + " " + t("Pannello del titolare") + '<span class="nx-sr"> (' + t("si apre in una nuova scheda") + ")</span></a></div>" +
      '<p class="a-nota">' + t("In questa demo lo stato avanza da solo ogni mezzo minuto circa. Dal pannello del titolare puoi cambiarlo tu e vederlo aggiornarsi qui.") + "</p>";
  }
  function riordina() {
    var o = ultimoOrdine(); if (!o) return;
    var f = finiti(), mancanti = 0;
    o.righe.forEach(function (r) {
      var c = JSON.parse(JSON.stringify(r)); delete c.chiave;
      if (c.tipo === "composta") {
        var prima = c.composta.top.length + (c.composta.top2 || []).length;
        c.composta.top = c.composta.top.filter(function (x) { return f.indexOf(x) < 0; });
        if (c.composta.top2) c.composta.top2 = c.composta.top2.filter(function (x) { return f.indexOf(x) < 0; });
        mancanti += prima - c.composta.top.length - (c.composta.top2 || []).length;
        c.prezzo = FV.prezzoPizza(c.composta);
      } else { var p = FV.trova(FV.MENU, c.id); if (p) c.prezzo = prezzoMenu(p) + (c.prezzo - prezzoMenu(p) > 0 ? c.prezzo - prezzoMenu(p) : 0); }
      aggiungi(c);
    });
    NX.toast(mancanti ? t("Rimesso nel carrello. Un ingrediente oggi è finito e l'abbiamo tolto.") : t("La tua solita è nel carrello"));
    FVPizza.vibra(10);
    location.hash = "#/carrello";
  }

  /* ---------- PRENOTA UN TAVOLO ---------- */
  var pren = { giorno: null, ora: null, persone: 2 }, prenFatta = null;
  function prenotaV() {
    var giorni = FV.giorniTavolo(8);
    if (!pren.giorno || !giorni.some(function (g) { return g.iso === pren.giorno; })) pren.giorno = giorni[0].iso;
    var cli = FV.leggi("cliente", {}) || {};
    if (prenFatta) return nav({ titolo: t("Tavolo"), sx: indietro("Home", "#/home") }) + titolo(t("Tavolo prenotato")) + '<div class="a-pad">' + prenOk(prenFatta) + "</div>";
    return nav({ titolo: t("Tavolo"), sx: indietro("Home", "#/home") }) + titolo(t("Prenota un tavolo"), t("Vedi i posti liberi dal vivo. Confermiamo subito, senza chiamare.")) + '<div class="a-pad"><form id="f-pren" novalidate>' +
      '<fieldset class="f-gr"><legend class="f-gr-t">' + t("Giorno") + '</legend><div class="f-giorni" role="radiogroup" aria-label="' + t("Giorno") + '">' + giorni.map(function (g) {
        return '<label class="f-giorno-b"><input type="radio" name="pgiorno" value="' + g.iso + '"' + (g.iso === pren.giorno ? " checked" : "") + '><small>' + esc(g.etichetta) + "</small><b class=\"nx-num\">" + g.num + "</b><small>" + esc(g.mese) + "</small></label>";
      }).join("") + "</div></fieldset>" +
      '<fieldset class="f-gr"><legend class="f-gr-t">' + t("Persone") + '</legend><div class="f-persone">' + passo("data-pp", null, pren.persone) + '<span class="a-nota">' + t("Per gruppi oltre 12 persone chiamaci") + "</span></div></fieldset>" +
      '<fieldset class="f-gr"><legend class="f-gr-t">' + t("Orario") + '</legend><div id="f-fasce-t">' + fasceTavolo() + "</div></fieldset>" +
      '<section class="nx-gruppo f-campi"><label class="nx-campo"><span>' + t("Nome") + '</span><input id="p-nome" autocomplete="name" required value="' + esc(cli.nome || "") + '" placeholder="' + t("A nome di") + '"></label>' +
      '<label class="nx-campo"><span>' + t("Telefono") + '</span><input id="p-tel" type="tel" inputmode="tel" autocomplete="tel" required value="' + esc(cli.telefono || "") + '" placeholder="' + t("Per avvisarti se c'è un problema") + '"></label>' +
      '<fieldset class="f-pnote"><legend>' + t("Ti serve qualcosa?") + "</legend>" + ["Seggiolone", "Passeggino", "Accesso senza gradini", "Allergie o intolleranze"].map(function (x) { return '<label class="nx-chip f-pchip"><input type="checkbox" name="pextra" value="' + x + '">' + t(x) + "</label>"; }).join("") + "</fieldset>" +
      '<label class="nx-campo"><span>' + t("Nota (facoltativa)") + '</span><textarea id="p-nota" rows="2" placeholder="' + t("Per esempio: celiaco, festa di compleanno, tavolo all'aperto") + '"></textarea></label></section>' +
      '<p class="a-msg no" id="p-err" role="alert"></p>' +
      '<button class="nx-btn p pieno a-invia" type="submit">' + t("Prenota il tavolo") + '</button><p class="a-nota">' + t("Demo: la prenotazione resta in questo browser e compare nel pannello del titolare.") + "</p></form></div>";
  }
  function fasceTavolo() {
    var oggi = FV.giorniTavolo(1)[0].iso === pren.giorno, adesso = new Date(), ora = String(adesso.getHours()).padStart(2, "0") + ":" + String(adesso.getMinutes()).padStart(2, "0");
    var gruppi = [[t("Pranzo"), FV.FASCE_TAVOLO.filter(function (h) { return h < "17:00"; })], [t("Cena"), FV.FASCE_TAVOLO.filter(function (h) { return h >= "17:00"; })]];
    return gruppi.map(function (g) {
      return '<h3 class="f-tg-t">' + g[0] + '</h3><div class="f-fasce">' + g[1].map(function (h) {
        var liberi = FV.postiLiberi(pren.giorno, h), passato = oggi && h <= ora, no = passato || liberi < pren.persone;
        return '<label class="f-fascia' + (no ? " no" : "") + '"><input type="radio" name="pora" value="' + h + '"' + (pren.ora === h && !no ? " checked" : "") + (no ? " disabled" : "") + '><b class="nx-num">' + h + "</b><small>" + (passato ? t("passato") : liberi < pren.persone ? t("pieno") : liberi <= 8 ? tf("ultimi {n} posti", { n: liberi }) : tf("{n} posti", { n: liberi })) + "</small></label>";
      }).join("") + "</div>";
    }).join("");
  }
  function inviaPrenotazione(form) {
    var nome = $("#p-nome").value.trim(), tel = $("#p-tel").value.replace(/[^\d+]/g, ""), err = [];
    $$(".nx-campo", form).forEach(function (c) { c.classList.remove("f-sbagliato"); });
    if (!pren.ora) err.push(t("scegli un orario"));
    if (nome.length < 2) { err.push(t("scrivi il nome")); $("#p-nome").closest(".nx-campo").classList.add("f-sbagliato"); }
    if (tel.replace("+", "").length < 8) { err.push(t("controlla il telefono")); $("#p-tel").closest(".nx-campo").classList.add("f-sbagliato"); }
    if (pren.ora && FV.postiLiberi(pren.giorno, pren.ora) < pren.persone) err.push(t("a quell'ora non ci sono più posti, scegline un'altra"));
    if (err.length) { $("#p-err").textContent = t("Manca qualcosa") + ": " + err.join(", ") + "."; return; }
    var extra = $$('input[name="pextra"]:checked', form).map(function (i) { return i.value; });
    var p = { id: "T-" + Date.now().toString(36).slice(-5).toUpperCase(), creata: Date.now(), giorno: pren.giorno, ora: pren.ora, persone: pren.persone, nome: nome, telefono: $("#p-tel").value.trim(), extra: extra, nota: $("#p-nota").value.trim(), stato: "confermata", lingua: FVL.lang() };
    var l = FV.leggi("prenotazioni", []); l.push(p); FV.scrivi("prenotazioni", l);
    FV.scrivi("cliente", Object.assign({}, FV.leggi("cliente", {}) || {}, { nome: nome, telefono: p.telefono }));
    prenFatta = p; pren.ora = null; FVPizza.vibra([10, 40, 10]);
    route(false); window.scrollTo(0, 0); NX.toast(t("Tavolo prenotato"));
  }
  function piega(r) { var out = [], s = r; while (s.length > 75) { out.push(s.slice(0, 75)); s = " " + s.slice(75); } out.push(s); return out.join("\r\n"); }
  function dataLunga(iso) { return new Date(iso + "T12:00:00").toLocaleDateString(LOC(), { weekday: "long", day: "numeric", month: "long" }); }
  function ics(p) {
    var g = p.giorno.replace(/-/g, ""), h = p.ora.replace(":", "") + "00", fine = String((+p.ora.slice(0, 2) + 2) % 24).padStart(2, "0") + p.ora.slice(3) + "00";
    var testo = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Forno Vesuvio demo//IT", "BEGIN:VEVENT", "UID:" + p.id + "@forno-vesuvio.demo", "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z",
      "DTSTART:" + g + "T" + h, "DURATION:PT2H", "SUMMARY:" + tf("Tavolo da Forno Vesuvio ({n} persone)", { n: p.persone }), "LOCATION:Vico del Forno Vecchio 12\\, Napoli",
      "DESCRIPTION:" + tf("Prenotazione {id} a nome {nome}. Demo: attività inventata.", { id: p.id, nome: p.nome }), "END:VEVENT", "END:VCALENDAR"].map(piega).join("\r\n");
    return "data:text/calendar;charset=utf-8," + encodeURIComponent(testo);
  }
  function prenOk(p) {
    var testo = tf("Ciao Forno Vesuvio, ho prenotato un tavolo per {n} {g} alle {o}, a nome {nome} (codice {id}).", { n: tf(p.persone === 1 ? "{n} persona" : "{n} persone", { n: p.persone }), g: dataLunga(p.giorno), o: p.ora, nome: p.nome, id: p.id }) + (p.extra.length ? " " + p.extra.map(t).join(", ") + "." : "") + (p.nota ? " " + p.nota : "");
    return '<section class="f-pren-ok"><span class="f-pren-ic">' + ic("tavolo") + "</span><b>" + tf("{n} persone · {o}", { n: p.persone, o: p.ora }) + "</b><span>" + esc(dataLunga(p.giorno)) + '</span><small class="nx-num">' + tf("Codice {id} · a nome {nome}", { id: p.id, nome: esc(p.nome) }) + "</small>" +
      (p.extra.length || p.nota ? "<small>" + esc(p.extra.map(t).concat(p.nota ? [p.nota] : []).join(" · ")) + "</small>" : "") + "</section>" +
      '<a class="nx-btn pieno" href="' + ics(p) + '" download="forno-vesuvio-tavolo.ics">' + ic("calendario") + " " + t("Aggiungi al calendario") + "</a>" +
      bottoneWa(testo, t("Manda la conferma su WhatsApp")) +
      '<button class="nx-btn t pieno" type="button" data-a="nuova-pren">' + t("Prenota un altro tavolo") + "</button>";
  }

  /* ---------- TU: tessera, codici, prenotazioni, lingua, installa l'app ---------- */
  var promptInstalla = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); promptInstalla = e; if (corrente === "tu") route(false); });
  function installata() { return (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true; }
  function iPhone() { return /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream; }
  function tuV() {
    var tess = FV.tessera(), o = ultimoOrdine(), miePren = FV.leggi("prenotazioni", []).filter(function (p) { return p.stato !== "annullata" && p.giorno >= FV.giorniTavolo(1)[0].iso; });
    var timbri = "";
    for (var i = 0; i < 10; i++) timbri += '<i class="f-timbro' + (i < tess.timbri ? " pieno" : "") + (i === 9 ? " regalo" : "") + '" style="--i:' + i + '">' + (i === 9 ? ic("regalo") : i < tess.timbri ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5"/></svg>' : "") + "</i>";
    return nav({ titolo: t("Tu") }) + titolo(t("Tu"), t("Tessera, codici, prenotazioni e lingua")) + '<div class="a-pad">' +
      '<section class="f-tessera" aria-label="' + t("Tessera fedeltà") + '"><div class="f-tessera-t"><b>' + t("Tessera Forno Vesuvio") + "</b><span class=\"nx-num\">" + tf("{n} di 10 timbri", { n: tess.timbri }) + "</span></div>" +
      '<div class="f-timbri" role="img" aria-label="' + tf("{n} timbri su 10", { n: tess.timbri }) + '">' + timbri + "</div>" +
      "<p>" + (tess.premi ? '<b class="f-premio-ok">' + tf(tess.premi === 1 ? "Hai {n} pizza in regalo: la scegli nel carrello." : "Hai {n} pizze in regalo: le scegli nel carrello.", { n: tess.premi }) + "</b>" : tf("Ancora {n} pizze e la prossima è in regalo.", { n: 10 - tess.timbri })) + "</p></section>" +
      (o ? '<section class="a-sez"><ul class="nx-lista"><li><a class="nx-cella ic" href="#/ordine"><span class="nx-c-ic">' + ic("banco") + '</span><span class="nx-c-tx"><b>' + tf("Ordine {n}", { n: o.numero }) + "</b><small>" + esc(FV.nomeStato(o.stato, o.modo)) + " · " + esc(o.per) + '</small></span><i class="nx-chev"></i></a></li></ul></section>' : "") +
      (o ? '<section class="a-sez">' + solita() + "</section>" : "") +
      '<section class="nx-gruppo a-sez"><h2 class="nx-gruppo-t">' + t("I tuoi tavoli") + '</h2><ul class="nx-lista">' + (miePren.length ? miePren.map(function (p) { return '<li><div class="nx-cella"><span class="nx-c-tx"><b>' + esc(dataLunga(p.giorno)) + " · " + p.ora + "</b><small>" + tf("{n} persone · codice {id}", { n: p.persone, id: p.id }) + "</small></span></div></li>"; }).join("") : '<li><a class="nx-cella" href="#/prenota"><span class="nx-c-tx"><b>' + t("Prenota un tavolo") + "</b><small>" + t("Nessuna prenotazione per ora") + '</small></span><i class="nx-chev"></i></a></li>') + "</ul></section>" +
      '<section class="nx-gruppo"><h2 class="nx-gruppo-t">' + t("Codici sconto di questa settimana") + '</h2><ul class="nx-lista">' + Object.keys(FV.CODICI).map(function (k) { return '<li><div class="nx-cella"><span class="nx-c-tx"><b class="nx-num">' + k + "</b><small>" + t(FV.CODICI[k].testo) + '</small></span><button class="nx-btn t" type="button" data-copia="' + k + '">' + t("Usa") + "</button></div></li>"; }).join("") + "</ul></section>" +
      '<section class="nx-gruppo"><h2 class="nx-gruppo-t">' + t("Lingua") + '</h2><div class="nx-seg pieno f-lingua" role="group" aria-label="' + t("Lingua") + '"><button type="button" data-v="it" aria-pressed="' + !EN() + '">Italiano</button><button type="button" data-v="en" aria-pressed="' + EN() + '">English</button></div></section>' +
      '<section class="nx-gruppo"><h2 class="nx-gruppo-t">' + t("App sul telefono") + "</h2>" + installaHtml() + "</section></div>";
  }
  function installaHtml() {
    if (installata()) return '<p class="a-nota">' + t("Stai già usando l'app installata. Funziona anche senza rete per menu e componi.") + "</p>";
    if (promptInstalla) return '<button class="nx-btn p pieno" type="button" data-a="installa">' + ic("installa") + " " + t("Installa l'app") + '</button><p class="a-nota">' + t("Si apre come un'app, a tutto schermo, e funziona anche senza rete dopo la prima visita.") + "</p>";
    if (iPhone()) return '<ol class="f-ios"><li>' + t("Tocca Condividi in basso nel browser") + "</li><li>" + t("Scegli \"Aggiungi a Home\"") + "</li><li>" + t("Conferma con \"Aggiungi\": l'icona compare sulla schermata Home") + '</li></ol>';
    return '<p class="a-nota">' + t("Dal menu del browser scegli \"Installa app\" o \"Aggiungi a schermata Home\". Dopo la prima visita menu e componi funzionano anche senza rete.") + "</p>";
  }

  /* ---------- controllo periodico ---------- */
  var ultimoStato = "";
  function giro() {
    FV.avanzaAuto();
    var o = ordineMio(), p = $("#a-punto");
    if (p) p.hidden = !o || o.stato === "chiuso" || o.stato === "annullato";
    $$("[data-attesa]").forEach(function (el) { var tmp = d.createElement("div"); tmp.innerHTML = pillAttesa(corrente === "carrello" ? modo : undefined); if (tmp.firstChild.outerHTML !== el.outerHTML) el.replaceWith(tmp.firstChild); });
    if (!o) return;
    var firma = o.numero + o.stato;
    if (firma !== ultimoStato) {
      if (ultimoStato && ultimoStato.indexOf(o.numero) === 0) NX.toast(tf("Ordine {n}: {s}", { n: o.numero, s: FV.nomeStato(o.stato, o.modo).toLowerCase() }), o.stato === "annullato" ? "no" : "");
      ultimoStato = firma;
      var box = $("#f-ordine-box"); if (box) { box.innerHTML = ordineHtml(o); aggiornaMappa(); }
    }
  }
  window.addEventListener("storage", function (e) {
    if (e.key === "fv_ordini" || e.key === "fv_impostazioni") giro();
    if (e.key === "fv_offerta") { rispettaOfferta(); pulisciEsigenze(); adattaStato(); FV.scrivi("bozza", stato); route(false); if (guidaEl) { guida.esig = esigenzeCliente().slice(); disegnaGuida(); } }
    if (e.key === "fv_finiti" && corrente === "componi") { pulisciFiniti(); $("#f-tessere").innerHTML = tessereHtml(); ridisegnaCiotole(); var pr = $(".f-parti-riga"); if (pr) pr.innerHTML = partiHtml(); applica(false); }
  });

  /* ---------- router ---------- */
  var V = { home: home, locale: locale, menu: menu, componi: componi, carrello: carrelloV, ordine: ordineV, prenota: prenotaV, tu: tuV };
  var ORD = ["home", "locale", "menu", "componi", "prenota", "carrello", "ordine", "tu"];
  var TITOLI = { home: "Home", locale: "Orari e zone", menu: "Menu", componi: "Componi la tua pizza", carrello: "Carrello", ordine: "Il tuo ordine", prenota: "Prenota un tavolo", tu: "Tessera e profilo" };
  var vista = $("#a-vista"), corrente = null;
  function route(anima) {
    var p = location.hash.replace(/^#\/?/, "").split("/"), nome = V[p[0]] ? p[0] : "home";
    if (nome !== "prenota") prenFatta = null;
    cancelAnimationFrame(rafMappa);
    var html = V[nome]();
    if (anima === false || !corrente || ridotto()) vista.innerHTML = html;
    else NX.vista(vista, html, ORD.indexOf(nome) >= ORD.indexOf(corrente) ? "dx" : "sx");
    var cambio = nome !== corrente; corrente = nome;
    if (nome !== "ordine") appena = false;
    var tab = nome === "locale" || nome === "prenota" ? "home" : nome === "ordine" ? "tu" : nome;
    $$("#a-tab a").forEach(function (a) { if (a.getAttribute("data-t") === tab) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    d.title = t(TITOLI[nome]) + " · Forno Vesuvio (" + t("app dimostrativa") + ")";
    d.body.setAttribute("data-vista", nome);
    if (nome === "componi") avviaComponi();
    if (nome === "carrello") conti();
    if (nome === "ordine") aggiornaMappa();
    if (nome === "menu" && !menuPronto) setTimeout(function () { menuPronto = true; disegnaLista(); }, ridotto() ? 0 : 420);
    var s = $(".nx-seg.a-modo", vista); if (s) NX.seg(s, function (v) { modo = v; errori = ""; route(false); });
    var sl = $(".f-lingua", vista); if (sl) NX.seg(sl, function (v) { FVL.imposta(v); scriviUrl(); testiFissi(); route(false); badge(); });
    if (nome === "tu" && cambio && !ridotto()) $$(".f-timbro.pieno", vista).forEach(function (x, i) { x.animate && x.animate([{ transform: "scale(.3)", opacity: 0 }, { transform: "scale(1.15)", opacity: 1, offset: .6 }, { transform: "none" }], { duration: 480, delay: 120 + i * 70, easing: "cubic-bezier(.2,.9,.25,1.12)", fill: "backwards" }); });
    if (cambio && anima !== false) window.scrollTo(0, 0);
    nav$();
  }
  function nav$() { var n = $(".a-nav", vista); if (n) n.classList.toggle("nx-compatta", (window.scrollY || root.scrollTop) > 40); }
  window.addEventListener("scroll", nav$, { passive: true });

  /* ---------- eventi ---------- */
  d.addEventListener("click", function (e) {
    var a = e.target.closest("[data-a],[data-nx-azione],[data-sch],[data-agg],[data-cq],[data-cat],[data-parti],[data-togli],button[data-sq],button[data-pp],[data-gf],[data-lato],[data-qta],[data-copia],[data-ciotola],[data-pf],[data-cg]");
    if (!a) return;
    var az = a.getAttribute("data-a") || a.getAttribute("data-nx-azione");
    if (az === "opzioni") opzioni();
    else if (az === "allergie") allergie();
    else if (az === "togli-filtri") { filtro.via = []; filtro.veg = false; filtro.testo = ""; filtro.cat = "tutte"; NX.foglio.chiudi(); route(false); }
    else if (az === "chiudi-f") NX.foglio.chiudi();
    else if (az === "vai-componi") location.hash = "#/componi";
    else if (az === "inforna") inforna();
    else if (az === "guida") apriGuida();
    else if (az === "vai-menu") location.hash = "#/menu";
    else if (az === "riordina") riordina();
    else if (az === "nuova-pren") { prenFatta = null; route(false); }
    else if (az === "installa") { if (promptInstalla) { promptInstalla.prompt(); promptInstalla.userChoice.then(function () { promptInstalla = null; route(false); }); } }
    else if (az === "codice") { var c = $("#f-codice").value.trim().toUpperCase(); codice = c || null; FV.scrivi("codice", codice); conti(); }
    else if (az === "sch-agg") {
      var s = sceltaScheda();
      aggiungi({ tipo: "menu", id: sch.p.id, nome: sch.p.nome, prezzo: prezzoMenu(sch.p) + s.extra, q: sch.q, extra: s.nomi, pizza: isPizza(sch.p) });
      NX.foglio.chiudi(); NX.toast(tf("{q} × {n} nel carrello", { q: sch.q, n: sch.p.nome }));
    } else if (az === "personalizza") {
      var pz = sch.p.pz; NX.foglio.chiudi();
      stato.meta = false; stato.top2 = []; stato.salsa = pz.salsa; stato.formaggio = pz.formaggio; stato.impasto = pz.impasto || stato.impasto; stato.q = {}; stato.top = pz.top.filter(function (x) { return finiti().indexOf(x) < 0; }); partita = sch.p.id; FV.scrivi("bozza", stato);
      location.hash = "#/componi";
    } else if (az === "ricomincia") {
      stato = STATO0(); stato.top = []; partita = ""; latoAtt = 0;
      $$("#f-componi input[type=radio]").forEach(function (i) { i.checked = stato[i.name] === i.value; });
      var nt = $("#f-note-c"); if (nt) nt.value = "";
      deselezionaPartita(); ridisegnaIngr(); applica(true);
    } else if (a.hasAttribute("data-sch")) apriScheda(a.getAttribute("data-sch"));
    else if (a.hasAttribute("data-agg")) {
      var p = FV.trova(FV.MENU, a.getAttribute("data-agg"));
      aggiungi({ tipo: "menu", id: p.id, nome: p.nome, prezzo: prezzoMenu(p), q: 1, extra: [], pizza: isPizza(p) }); NX.toast(tf("{n} nel carrello", { n: p.nome }));
    } else if (a.hasAttribute("data-cat")) { filtro.cat = a.getAttribute("data-cat"); $$(".a-filtri .nx-chip").forEach(function (b) { b.setAttribute("aria-pressed", String(b === a)); }); disegnaLista(); }
    else if (a.hasAttribute("data-parti")) { var k = a.getAttribute("data-parti"); carica(k === "vuota" ? { salsa: "rossa", formaggio: "fiordilatte", top: [] } : FV.trova(FV.MENU, k).pz, k === "vuota" ? "" : k); }
    else if (a.hasAttribute("data-ciotola")) { if (!a.dataset.trascinata) mettiIngr(a.getAttribute("data-ciotola"), null, true); }
    else if (a.hasAttribute("data-pf")) { filtroP = a.getAttribute("data-pf"); $$(".f-pfiltri .nx-chip").forEach(function (b) { b.setAttribute("aria-pressed", String(b === a)); }); $(".f-parti-riga").innerHTML = partiHtml(); $(".f-parti-riga").scrollLeft = 0; }
    else if (a.hasAttribute("data-cg")) { gruppoC = a.getAttribute("data-cg"); ridisegnaCiotole(); }
    else if (a.hasAttribute("data-gf")) { gruppoF = a.getAttribute("data-gf"); $$(".f-gchips .nx-chip").forEach(function (b) { b.setAttribute("aria-pressed", String(b === a)); }); $("#f-tessere").innerHTML = tessereHtml(); riepilogo(); }
    else if (a.hasAttribute("data-lato")) { latoAtt = +a.getAttribute("data-lato"); ridisegnaIngr(); riepilogo(); fase(latoAtt ? t("Stai componendo la metà destra") : t("Stai componendo la metà sinistra")); }
    else if (a.hasAttribute("data-qta")) { var x = a.getAttribute("data-qta").split(":"); stato.q = Object.assign({}, stato.q); if (x[1] === "normale") delete stato.q[x[0]]; else stato.q[x[0]] = x[1]; $("#f-tessere").innerHTML = tessereHtml(); applica(true); }
    else if (a.hasAttribute("data-togli")) {
      var id = a.getAttribute("data-togli"), lt = +a.getAttribute("data-lato");
      if (stato.meta && lt) stato.top2 = stato.top2.filter(function (y) { return y !== id; }); else stato.top = stato.top.filter(function (y) { return y !== id; });
      $("#f-tessere").innerHTML = tessereHtml(); applica(true);
    } else if (a.hasAttribute("data-copia")) { codice = a.getAttribute("data-copia"); FV.scrivi("codice", codice); NX.toast(tf("Codice {c} pronto nel carrello", { c: codice })); }
    else if (a.hasAttribute("data-cq")) {
      var i = +a.getAttribute("data-i"), r = carrello[i]; if (!r) return;
      r.q += +a.getAttribute("data-cq"); if (r.q < 1) { carrello.splice(i, 1); NX.toast(tf("Tolto dal carrello: {n}", { n: nomeRiga(r) })); }
      salvaCarrello(); route(false);
    } else if (a.hasAttribute("data-sq")) { sch.q = Math.max(1, Math.min(20, sch.q + +a.getAttribute("data-sq"))); totScheda(); }
    else if (a.hasAttribute("data-pp")) { pren.persone = Math.max(1, Math.min(12, pren.persone + +a.getAttribute("data-pp"))); $(".f-persone output").textContent = pren.persone; $("#f-fasce-t").innerHTML = fasceTavolo(); }
  });
  d.addEventListener("change", function (e) {
    var x = e.target;
    if (x.closest("#f-componi")) {
      if (x.id === "f-note-c") { stato.note = x.value.trim().slice(0, 200); FV.scrivi("bozza", stato); return; }
      if (x.type === "radio") stato[x.name] = x.value;
      if ((x.name === "top" || x.name === "salsa" || x.name === "formaggio") && partita) deselezionaPartita();
      if (x.name === "top") {
        var l = lista().slice();
        if (x.checked) {
          if (l.length >= K.massimo) { x.checked = false; NX.toast(stato.meta ? tf("Massimo {n} ingredienti per metà: togline uno per aggiungerne un altro.", { n: K.massimo }) : tf("Massimo {n} ingredienti: togline uno per aggiungerne un altro.", { n: K.massimo }), "info"); return; }
          l.push(x.value);
          var ix = FV.trova(K.ingredienti, x.value); if (ix && ix.uscita && !(viva && viva.cotta())) NX.toast(t("Lo mettiamo a crudo quando esce dal forno: premi Inforna per vederlo."), "info");
        } else l = l.filter(function (y) { return y !== x.value; });
        imposta(l);
        $("#f-tessere").innerHTML = tessereHtml(); if (partita) deselezionaPartita();
      }
      applica(true);
    }
    if (x.id === "f-zona") conti();
    if (x.id === "f-premio") { premio = x.checked; conti(); }
    if (x.name === "pgiorno") { pren.giorno = x.value; pren.ora = null; $("#f-fasce-t").innerHTML = fasceTavolo(); }
    if (x.name === "pora") pren.ora = x.value;
  });
  d.addEventListener("input", function (e) { if (e.target.id === "a-cerca") { filtro.testo = e.target.value.trim().toLowerCase(); menuPronto = true; disegnaLista(); } });
  d.addEventListener("keydown", function (e) { if (e.target.id === "f-codice" && e.key === "Enter") { e.preventDefault(); $('[data-a="codice"]').click(); } });
  d.addEventListener("submit", function (e) {
    if (e.target.id === "f-componi") {
      e.preventDefault();
      var nt = $("#f-note-c"); if (nt) stato.note = nt.value.trim().slice(0, 200);
      var pb = problemiEsigenze();
      if (pb.length) { NX.toast(tf("Non adatta alle tue esigenze: {p}. Cambia queste scelte oppure le esigenze.", { p: pb.join(", ") }), "no"); FVPizza.vibra([20, 60, 20]); return; }
      var copia = JSON.parse(JSON.stringify(FV.normalizza(stato)));
      aggiungi({ tipo: "composta", nome: "La tua pizza", composta: copia, prezzo: FV.prezzoPizza(copia), q: 1, pizza: true });
      var palco = $("#f-palco"); palco.classList.remove("parte"); void palco.offsetWidth; palco.classList.add("parte");
      FVPizza.vibra(10); NX.toast(t("La tua pizza è nel carrello"));
    } else if (e.target.id === "f-ordine") { e.preventDefault(); inviaOrdine(e.target); }
    else if (e.target.id === "f-pren") { e.preventDefault(); inviaPrenotazione(e.target); }
  });
  window.addEventListener("hashchange", function () { NX.foglio.chiudi(); if (guidaEl) { guidaEl.remove(); guidaEl = null; d.body.classList.remove("con-guida"); } route(true); });

  // app installabile: service worker solo su http(s)
  // app installabile: service worker solo su http(s). Quando arriva una versione nuova la pagina si ricarica una volta, pulita.
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    var avevaSw = !!navigator.serviceWorker.controller, ricaricata = false;
    var aperta = Date.now();
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (!avevaSw || ricaricata) return;
      if (Date.now() - aperta < 6000) { ricaricata = true; location.reload(); return; }
      if ($(".f-nuova")) return;
      var b = d.createElement("button"); b.type = "button"; b.className = "f-nuova nx-vetro"; b.textContent = t("Nuova versione: ricarica");
      b.addEventListener("click", function () { location.reload(); }); d.body.appendChild(b);
    });
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(function (r) { r.update().catch(function () {}); setInterval(function () { r.update().catch(function () {}); }, 60000); }).catch(function () {});
    });
  }

  testiFissi(); badge(); route(false); giro(); setInterval(giro, 3000);
})();
