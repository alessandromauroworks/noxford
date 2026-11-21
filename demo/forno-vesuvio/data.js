/* Forno Vesuvio - dati condivisi tra sito e pannello ordini.
   Demo: tutto resta nel browser (localStorage). Nessun dato viene inviato. */
(function () {
  "use strict";
  // testi tradotti quando l'app è in inglese (lingua.js); il pannello del titolare resta in italiano
  function tr(s) { return window.FVL ? FVL.tr(s) : s; }
  function ftr(s, n) { return tr(s).replace("{n}", n); }
  function en() { return !!(window.FVL && FVL.lang() === "en"); }
  function loc() { return en() ? "en-US" : "it-IT"; }

  var ALLERGENI = {
    glu: "Glutine", lat: "Latte", uov: "Uova", pes: "Pesce", fru: "Frutta a guscio",
    sed: "Sedano", sol: "Solfiti", soi: "Soia", ses: "Sesamo", sen: "Senape"
  };

  var CATEGORIE = [
    { id: "classiche", nome: "Classiche" },
    { id: "speciali", nome: "Speciali" },
    { id: "fritti", nome: "Fritti" },
    { id: "bevande", nome: "Bevande" }
  ];

  // foto: solo per i piatti fotografati; gli altri hanno il disegno.
  var MENU = [
    { id: "margherita", cat: "classiche", nome: "Margherita", prezzo: 6.0, foto: "img/margherita.webp",
      ingr: "Pomodoro San Marzano, fior di latte, basilico, olio extravergine", all: ["glu", "lat"], pz: { salsa: "rossa", formaggio: "fiordilatte", top: ["basilico"] } },
    { id: "marinara", cat: "classiche", nome: "Marinara", prezzo: 5.0,
      ingr: "Pomodoro, aglio, origano, olio extravergine", all: ["glu"], veg: true, pz: { salsa: "rossa", formaggio: "nessuno", top: ["origano"] } },
    { id: "diavola", cat: "classiche", nome: "Diavola", prezzo: 7.5, foto: "img/diavola.webp",
      ingr: "Pomodoro, fior di latte, salame piccante, peperoncino", all: ["glu", "lat"], pz: { salsa: "rossa", formaggio: "fiordilatte", top: ["salame", "peperoncino"] } },
    { id: "capricciosa", cat: "classiche", nome: "Capricciosa", prezzo: 8.5,
      ingr: "Pomodoro, fior di latte, prosciutto cotto, funghi, carciofini, olive nere", all: ["glu", "lat"], pz: { salsa: "rossa", formaggio: "fiordilatte", top: ["prosciutto", "funghi", "carciofi", "olive"] } },
    { id: "napoli", cat: "classiche", nome: "Napoli", prezzo: 7.0,
      ingr: "Pomodoro, fior di latte, alici, capperi, origano", all: ["glu", "lat", "pes"], pz: { salsa: "rossa", formaggio: "fiordilatte", top: ["acciughe", "capperi", "origano"] } },
    { id: "cosacca", cat: "classiche", nome: "Cosacca", prezzo: 6.0,
      ingr: "Pomodoro, pecorino romano, basilico, olio extravergine", all: ["glu", "lat"], pz: { salsa: "rossa", formaggio: "nessuno", top: ["pecorino", "basilico"] } },

    { id: "margheritasg", cat: "classiche", nome: "Margherita senza glutine", prezzo: 8.5,
      ingr: "Impasto senza glutine preparato a parte, pomodoro San Marzano, fior di latte, basilico", all: ["lat"], pz: { impasto: "senzaglutine", salsa: "rossa", formaggio: "fiordilatte", top: ["basilico"] } },
    { id: "diavolasg", cat: "classiche", nome: "Diavola senza glutine", prezzo: 10.0,
      ingr: "Impasto senza glutine, pomodoro, fior di latte, salame piccante, peperoncino fresco", all: ["lat"], pz: { impasto: "senzaglutine", salsa: "rossa", formaggio: "fiordilatte", top: ["salame", "peperoncino"] } },
    { id: "tonnocipolla", cat: "classiche", nome: "Tonno e cipolla", prezzo: 9.0,
      ingr: "Pomodoro, fior di latte, tonno, cipolla rossa", all: ["glu", "lat", "pes"], pz: { salsa: "rossa", formaggio: "fiordilatte", top: ["tonno", "cipolla"] } },
    { id: "quattroformaggi", cat: "classiche", nome: "Quattro formaggi", prezzo: 9.5,
      ingr: "Fior di latte, gorgonzola, scamorza, scaglie di parmigiano", all: ["glu", "lat"], veg: true, pz: { salsa: "bianca", formaggio: "fiordilatte", top: ["gorgonzola", "scamorza", "parmigiano"] } },
    { id: "bimbi", cat: "classiche", nome: "Würstel e patatine", prezzo: 8.0,
      ingr: "Pomodoro, fior di latte, würstel, patatine fritte in uscita", all: ["glu", "lat"], pz: { salsa: "rossa", formaggio: "fiordilatte", top: ["wurstel", "patatine"] } },

    { id: "friarielli", cat: "speciali", nome: "Salsiccia e friarielli", prezzo: 9.0, foto: "img/friarielli.webp",
      ingr: "Provola affumicata, friarielli saltati, salsiccia di maiale, olio", all: ["glu", "lat"], pz: { salsa: "bianca", formaggio: "provola", top: ["friarielli", "salsiccia"] } },
    { id: "bufalina", cat: "speciali", nome: "Bufalina", prezzo: 9.0,
      ingr: "Pomodorini, mozzarella di bufala campana aggiunta in uscita, basilico", all: ["glu", "lat"], pz: { salsa: "rossa", formaggio: "bufala", top: ["pomodorini", "basilico"] } },
    { id: "gialla", cat: "speciali", nome: "Gialla del Vesuvio", prezzo: 9.5,
      ingr: "Pomodorino giallo, fior di latte, ricotta, basilico", all: ["glu", "lat"], pz: { salsa: "giallo", formaggio: "fiordilatte", top: ["ricotta", "basilico"] } },
    { id: "calabrese", cat: "speciali", nome: "Calabrese", prezzo: 9.0,
      ingr: "Pomodoro, fior di latte, 'nduja, cipolla rossa, olive nere", all: ["glu", "lat"], pz: { salsa: "rossa", formaggio: "fiordilatte", top: ["nduja", "cipolla", "olive"] } },
    { id: "ortolana", cat: "speciali", nome: "Ortolana", prezzo: 8.5,
      ingr: "Fior di latte, peperoni, funghi, carciofini, rucola in uscita", all: ["glu", "lat"], veg: true, pz: { salsa: "bianca", formaggio: "fiordilatte", top: ["peperoni", "funghi", "carciofi", "rucola"] } },

    { id: "bufalinasg", cat: "speciali", nome: "Bufalina senza glutine", prezzo: 11.5,
      ingr: "Impasto senza glutine, pomodorini, mozzarella di bufala campana, basilico", all: ["lat"], pz: { impasto: "senzaglutine", salsa: "rossa", formaggio: "bufala", top: ["pomodorini", "basilico"] } },
    { id: "vegana", cat: "speciali", nome: "Vegana dell'orto", prezzo: 9.0,
      ingr: "Pomodoro, zucchine e melanzane grigliate, peperoni, rucola in uscita. Senza formaggio", all: ["glu"], veg: true, pz: { salsa: "rossa", formaggio: "nessuno", top: ["zucchine", "melanzane", "peperoni", "rucola"] } },
    { id: "senzalattosio", cat: "speciali", nome: "Contadina senza lattosio", prezzo: 8.5,
      ingr: "Pomodoro, funghi, carciofini, olive nere, origano. Senza formaggio", all: ["glu"], veg: true, pz: { salsa: "rossa", formaggio: "nessuno", top: ["funghi", "carciofi", "olive", "origano"] } },
    { id: "pistacchiosa", cat: "speciali", nome: "Pistacchiosa", prezzo: 12.0, gourmet: true,
      ingr: "Crema di pistacchio, fior di latte, mortadella e stracciatella in uscita, granella di pistacchio", all: ["glu", "lat", "fru"], pz: { salsa: "pistacchio", formaggio: "fiordilatte", top: ["mortadella", "stracciatella", "pistacchio"] } },
    { id: "zuccaspeck", cat: "speciali", nome: "Zucca e speck", prezzo: 11.0, gourmet: true,
      ingr: "Crema di zucca, provola affumicata, speck, scaglie di parmigiano in uscita", all: ["glu", "lat"], pz: { salsa: "zucca", formaggio: "provola", top: ["speck", "parmigiano"] } },
    { id: "crudoburrata", cat: "speciali", nome: "Crudo e burrata", prezzo: 12.5, gourmet: true,
      ingr: "Pomodoro, fior di latte, in uscita crudo di Parma, burrata intera e rucola", all: ["glu", "lat"], pz: { salsa: "rossa", formaggio: "fiordilatte", top: ["crudo", "burrata", "rucola"] } },
    { id: "porchetta", cat: "speciali", nome: "Porchetta e patate", prezzo: 10.5,
      ingr: "Provola affumicata, porchetta, patate al forno, olio", all: ["glu", "lat"], pz: { salsa: "bianca", formaggio: "provola", top: ["patate", "porchetta"] } },
    { id: "inferno", cat: "speciali", nome: "Inferno", prezzo: 9.5,
      ingr: "Pomodoro, fior di latte, salame piccante, 'nduja, peperoncino fresco", all: ["glu", "lat"], pz: { salsa: "rossa", formaggio: "fiordilatte", top: ["salame", "nduja", "peperoncino"] } },
    { id: "pesto", cat: "speciali", nome: "Pesto e pomodorini", prezzo: 9.5, gourmet: true,
      ingr: "Fior di latte, pesto genovese, pomodorini, scaglie di parmigiano in uscita", all: ["glu", "lat", "fru"], veg: true, pz: { salsa: "bianca", formaggio: "fiordilatte", top: ["pomodorini", "pesto", "parmigiano"] } },

    { id: "frittatina", cat: "fritti", nome: "Frittatina di pasta", prezzo: 3.0, foto: "img/fritti.webp",
      ingr: "Bucatini, besciamella, piselli, prosciutto cotto, impanata e fritta", all: ["glu", "lat", "uov"] },
    { id: "arancino", cat: "fritti", nome: "Arancino al ragù", prezzo: 3.0,
      ingr: "Riso, ragù di carne, piselli, provola", all: ["glu", "lat", "uov", "sed"] },
    { id: "crocche", cat: "fritti", nome: "Crocchè di patate", prezzo: 1.5,
      ingr: "Patate, provola, prezzemolo, pangrattato", all: ["glu", "lat", "uov"], veg: true },
    { id: "montanarina", cat: "fritti", nome: "Montanarina", prezzo: 2.5,
      ingr: "Pizzetta fritta con pomodoro, parmigiano e basilico", all: ["glu", "lat"], veg: true },
    { id: "cuoppo", cat: "fritti", nome: "Cuoppo misto", prezzo: 7.0,
      ingr: "Due frittatine, due crocchè, un arancino, zeppoline", all: ["glu", "lat", "uov", "sed"] },

    { id: "acqua", cat: "bevande", nome: "Acqua naturale o frizzante 50 cl", prezzo: 1.5, ingr: "In bottiglia", all: [] },
    { id: "cola", cat: "bevande", nome: "Bibita alla cola 33 cl", prezzo: 2.5, ingr: "In lattina", all: [] },
    { id: "limonata", cat: "bevande", nome: "Limonata artigianale 27,5 cl", prezzo: 3.0, ingr: "Limoni della costiera, in vetro", all: [] },
    { id: "birra", cat: "bevande", nome: "Birra chiara artigianale 33 cl", prezzo: 4.5, ingr: "Alc. 5%", all: ["glu"] },
    { id: "vino", cat: "bevande", nome: "Calice di rosso campano", prezzo: 4.0, ingr: "Aglianico, servito al tavolo o in bottiglietta da asporto", all: ["sol"] }
  ];

  // Componi la tua pizza
  var COMPONI = {
    impasti: [
      { id: "classico", nome: "Classico", nota: "24 ore di lievitazione", prezzo: 0 },
      { id: "integrale", nome: "Integrale", nota: "Farina di tipo 1 e crusca", prezzo: 1.0 },
      { id: "multicereali", nome: "Multicereali", nota: "Sette cereali e semi", prezzo: 1.5 },
      { id: "canapa", nome: "Canapa", nota: "Gusto tostato, più fibre", prezzo: 2.0 },
      { id: "senzaglutine", nome: "Senza glutine", nota: "Preparato a parte", prezzo: 2.5 }
    ],
    bordi: [
      { id: "classico", nome: "Cornicione classico", nota: "Alto e soffice", prezzo: 0 },
      { id: "ripieno", nome: "Ripieno di ricotta", nota: "Si vede dopo il forno", prezzo: 2.0, all: ["lat"] }
    ],
    quantita: [
      { id: "poco", nome: "Poco", fattore: 0.5, pezzi: 0.6 },
      { id: "normale", nome: "Normale", fattore: 1, pezzi: 1 },
      { id: "doppio", nome: "Doppio", fattore: 2, pezzi: 1.75 }
    ],
    misure: [
      { id: "baby", nome: "Baby", nota: "26 cm", prezzo: 5.0, scala: 0.8 },
      { id: "normale", nome: "Normale", nota: "32 cm", prezzo: 6.5, scala: 0.9 },
      { id: "maxi", nome: "Maxi", nota: "40 cm", prezzo: 9.5, scala: 1 }
    ],
    salse: [
      { id: "rossa", nome: "Pomodoro San Marzano", prezzo: 0 },
      { id: "giallo", nome: "Pomodorino giallo", prezzo: 1.0 },
      { id: "bianca", nome: "Bianca, solo olio", prezzo: 0 },
      { id: "pistacchio", nome: "Crema di pistacchio", prezzo: 2.5, all: ["fru", "lat"] },
      { id: "zucca", nome: "Crema di zucca", prezzo: 1.5 }
    ],
    formaggi: [
      { id: "fiordilatte", nome: "Fior di latte", prezzo: 0, all: ["lat"] },
      { id: "bufala", nome: "Bufala campana", prezzo: 2.0, all: ["lat"] },
      { id: "provola", nome: "Provola affumicata", prezzo: 1.0, all: ["lat"] },
      { id: "senzalattosio", nome: "Mozzarella senza lattosio", prezzo: 1.5, all: ["lat"], nota: "Per chi non digerisce il lattosio" },
      { id: "nessuno", nome: "Senza formaggio", prezzo: 0, all: [] }
    ],
    cotture: [
      { id: "classica", nome: "Classica", nota: "Morbida, come a Napoli" },
      { id: "bencotta", nome: "Ben cotta", nota: "Bordo più croccante" },
      { id: "tagliata", nome: "Tagliata a spicchi", nota: "Comoda da asporto" }
    ],
    gruppi: [
      { id: "salumi", nome: "Salumi" },
      { id: "formaggi", nome: "Formaggi" },
      { id: "verdure", nome: "Verdure" },
      { id: "mare", nome: "Mare" },
      { id: "uscita", nome: "In uscita", nota: "Messi a crudo dopo il forno" },
      { id: "tocchi", nome: "Tocchi finali" }
    ],
    // ordine = ordine degli strati sulla pizza (dal basso verso l'alto); "uscita" va sopra, dopo la cottura
    ingredienti: [
      { id: "patate", g: "verdure", nome: "Patate al forno", prezzo: 1.0, n: 10 },
      { id: "zucchine", g: "verdure", nome: "Zucchine grigliate", prezzo: 1.0, n: 9 },
      { id: "melanzane", g: "verdure", nome: "Melanzane grigliate", prezzo: 1.0, n: 7 },
      { id: "friarielli", g: "verdure", nome: "Friarielli", prezzo: 2.0, n: 9 },
      { id: "peperoni", g: "verdure", nome: "Peperoni", prezzo: 1.0, n: 11 },
      { id: "funghi", g: "verdure", nome: "Funghi champignon", prezzo: 1.0, n: 10 },
      { id: "carciofi", g: "verdure", nome: "Carciofini", prezzo: 1.5, n: 8 },
      { id: "cipolla", g: "verdure", nome: "Cipolla rossa", prezzo: 0.5, n: 10 },
      { id: "pomodorini", g: "verdure", nome: "Pomodorini", prezzo: 1.0, n: 9 },
      { id: "salsiccia", g: "salumi", nome: "Salsiccia", prezzo: 2.0, n: 15 },
      { id: "porchetta", g: "salumi", nome: "Porchetta", prezzo: 2.5, n: 6 },
      { id: "speck", g: "salumi", nome: "Speck", prezzo: 2.0, n: 6 },
      { id: "salame", g: "salumi", nome: "Salame piccante", prezzo: 1.5, n: 9 },
      { id: "prosciutto", g: "salumi", nome: "Prosciutto cotto", prezzo: 1.5, n: 7 },
      { id: "wurstel", g: "salumi", nome: "Würstel", prezzo: 1.0, n: 12 },
      { id: "nduja", g: "salumi", nome: "'Nduja", prezzo: 1.5, n: 8 },
      { id: "tonno", g: "mare", nome: "Tonno", prezzo: 2.0, n: 9, all: ["pes"] },
      { id: "acciughe", g: "mare", nome: "Alici", prezzo: 1.5, n: 7, all: ["pes"] },
      { id: "capperi", g: "mare", nome: "Capperi", prezzo: 0.5, n: 20 },
      { id: "olive", g: "verdure", nome: "Olive nere", prezzo: 1.0, n: 14 },
      { id: "scamorza", g: "formaggi", nome: "Scamorza", prezzo: 1.5, n: 12, all: ["lat"] },
      { id: "gorgonzola", g: "formaggi", nome: "Gorgonzola", prezzo: 1.5, n: 10, all: ["lat"] },
      { id: "ricotta", g: "formaggi", nome: "Ricotta", prezzo: 1.5, n: 7, all: ["lat"] },
      { id: "pecorino", g: "formaggi", nome: "Pecorino romano", prezzo: 1.5, n: 10, all: ["lat"] },
      { id: "origano", g: "tocchi", nome: "Origano", prezzo: 0, n: 1 },
      { id: "peperoncino", g: "tocchi", nome: "Peperoncino fresco", prezzo: 0.5, n: 12 },
      { id: "pesto", g: "tocchi", nome: "Pesto genovese", prezzo: 1.5, n: 7, all: ["fru", "lat"] },
      { id: "basilico", g: "tocchi", nome: "Basilico", prezzo: 0.5, n: 7 },
      { id: "crudo", g: "uscita", uscita: true, nome: "Crudo di Parma", prezzo: 2.5, n: 6 },
      { id: "mortadella", g: "uscita", uscita: true, nome: "Mortadella", prezzo: 2.0, n: 5 },
      { id: "patatine", g: "uscita", uscita: true, nome: "Patatine fritte", prezzo: 1.5, n: 12 },
      { id: "burrata", g: "uscita", uscita: true, nome: "Burrata intera", prezzo: 3.0, n: 1, all: ["lat"] },
      { id: "stracciatella", g: "uscita", uscita: true, nome: "Stracciatella", prezzo: 2.5, n: 7, all: ["lat"] },
      { id: "parmigiano", g: "uscita", uscita: true, nome: "Scaglie di parmigiano", prezzo: 1.5, n: 9, all: ["lat"] },
      { id: "rucola", g: "uscita", uscita: true, nome: "Rucola", prezzo: 1.0, n: 16 },
      { id: "pistacchio", g: "uscita", uscita: true, nome: "Granella di pistacchio", prezzo: 2.0, n: 8, all: ["fru"] },
      { id: "olio", g: "uscita", uscita: true, nome: "Olio a crudo", prezzo: 0.5, n: 1 }
    ],
    massimo: 8 // per la pizza intera, oppure per ciascuna metà
  };

  // Orari di esempio: lunedì chiuso.
  var TURNI = [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 30]];
  function apertoIl(giorno) { return giorno !== 1; } // 1 = lunedì

  var ZONE = [
    { id: "centro", nome: "Centro storico", costo: 2.0 },
    { id: "chiaia", nome: "Chiaia e lungomare", costo: 2.5 },
    { id: "vomero", nome: "Vomero e Arenella", costo: 3.0 }
  ];
  var MINIMO_CONSEGNA = 12;

  var STATI = ["ricevuto", "preparazione", "forno", "uscita", "chiuso"];
  function nomeStato(s, modo) {
    return {
      ricevuto: tr("Ricevuto"), preparazione: tr("In preparazione"), forno: tr("In forno"),
      uscita: modo === "consegna" ? tr("In consegna") : tr("Pronto al banco"),
      chiuso: modo === "consegna" ? tr("Consegnato") : tr("Ritirato"), annullato: tr("Annullato")
    }[s] || s;
  }

  // ---------- archivio nel browser ----------
  var mem = {};
  function leggi(k, def) {
    try { var v = localStorage.getItem("fv_" + k); return v ? JSON.parse(v) : def; }
    catch (e) { return k in mem ? mem[k] : def; }
  }
  function scrivi(k, v) {
    mem[k] = v;
    try { localStorage.setItem("fv_" + k, JSON.stringify(v)); } catch (e) { /* modalità privata: resta in memoria */ }
  }

  function euro(n) { var v = (Math.round(n * 100) / 100).toFixed(2); return en() ? "€" + v : "€ " + v.replace(".", ","); }
  function trova(lista, id) { for (var i = 0; i < lista.length; i++) if (lista[i].id === id) return lista[i]; return null; }
  function hhmm(min) { return String(Math.floor(min / 60)).padStart(2, "0") + ":" + String(min % 60).padStart(2, "0"); }
  function oggiChiave(d) { d = d || new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }

  // Prezzo di una pizza composta
  // completa una pizza salvata con i campi nuovi (bordo, metà e metà, quantità, note)
  function minus(s) { return /[A-Z]/.test(s.slice(1)) ? s : s.charAt(0).toLowerCase() + s.slice(1); }
  function normalizza(c) {
    c = c || {};
    var ok = function (lista, id, def) { return trova(lista, id) ? id : def; };
    var buoni = function (l) { return (l || []).filter(function (id, i, a) { return trova(COMPONI.ingredienti, id) && a.indexOf(id) === i; }); };
    return {
      impasto: ok(COMPONI.impasti, c.impasto, "classico"), bordo: ok(COMPONI.bordi, c.bordo, "classico"),
      misura: ok(COMPONI.misure, c.misura, "normale"), salsa: ok(COMPONI.salse, c.salsa, "rossa"),
      formaggio: ok(COMPONI.formaggi, c.formaggio, "fiordilatte"), cottura: ok(COMPONI.cotture, c.cottura, "classica"),
      meta: !!c.meta, top: buoni(c.top), top2: c.meta ? buoni(c.top2) : [], q: c.q && typeof c.q === "object" ? c.q : {}, note: typeof c.note === "string" ? c.note.slice(0, 200) : ""
    };
  }
  function fattore(c, id) { var q = trova(COMPONI.quantita, (c.q || {})[id] || "normale"); return q ? q.fattore : 1; }
  function costoLista(c, l) { var p = 0; (l || []).forEach(function (id) { var x = trova(COMPONI.ingredienti, id); if (x) p += x.prezzo * fattore(c, id); }); return p; }
  // Prezzo di una pizza composta. Metà e metà: ogni metà paga i suoi ingredienti a metà prezzo.
  function prezzoPizza(c) {
    c = normalizza(c);
    var p = trova(COMPONI.misure, c.misura).prezzo;
    p += trova(COMPONI.impasti, c.impasto).prezzo;
    p += trova(COMPONI.bordi, c.bordo).prezzo;
    p += trova(COMPONI.salse, c.salsa).prezzo;
    p += trova(COMPONI.formaggi, c.formaggio).prezzo;
    p += c.meta ? (costoLista(c, c.top) + costoLista(c, c.top2)) / 2 : costoLista(c, c.top);
    return Math.round(p * 100) / 100;
  }

  // Fasce orarie: ogni 15 minuti dentro i turni, prima possibile = ora + preparazione
  function fasce(modo, adesso) {
    adesso = adesso || new Date();
    var anticipo = modo === "consegna" ? 45 : 30, out = [];
    for (var g = 0; g < 7 && out.length < 18; g++) {
      var d = new Date(adesso.getFullYear(), adesso.getMonth(), adesso.getDate() + g);
      if (!apertoIl(d.getDay())) continue;
      var minimo = g === 0 ? adesso.getHours() * 60 + adesso.getMinutes() + anticipo : 0;
      TURNI.forEach(function (t) {
        var inizio = t[0] + (modo === "consegna" ? 15 : 0);
        for (var m = inizio; m <= t[1]; m += 15) {
          if (m < minimo || out.length >= 18) continue;
          var giorno = g === 0 ? tr("Oggi") : g === 1 ? tr("Domani") : d.toLocaleDateString(loc(), { weekday: "long" });
          out.push({ valore: oggiChiave(d) + " " + hhmm(m), etichetta: giorno + (en() ? " at " : " alle ") + hhmm(m), giorno: giorno, ora: hhmm(m) });
        }
      });
    }
    return out;
  }

  // Stato del locale adesso, per il cartello in alto
  function statoLocale(adesso) {
    adesso = adesso || new Date();
    var m = adesso.getHours() * 60 + adesso.getMinutes();
    if (apertoIl(adesso.getDay())) {
      for (var i = 0; i < TURNI.length; i++) {
        if (m >= TURNI[i][0] && m < TURNI[i][1]) return { aperto: true, testo: tr("Forno acceso fino alle") + " " + hhmm(TURNI[i][1]) };
        if (m < TURNI[i][0]) return { aperto: false, testo: tr("Accendiamo il forno alle") + " " + hhmm(TURNI[i][0]) + ". " + tr("Puoi già ordinare.") };
      }
    }
    return { aperto: false, testo: tr("Ora siamo chiusi. Puoi ordinare per il prossimo turno.") };
  }

  // Avanzamento automatico degli ordini (solo per la demo), finché il titolare non interviene
  var PASSI_AUTO = [["preparazione", 25], ["forno", 55], ["uscita", 110]];
  var VIAGGIO = 75; // secondi della demo per il tragitto del fattorino
  function avanzaAuto() {
    var ordini = leggi("ordini", []), cambiato = false, ora = Date.now();
    var auto = leggi("impostazioni", { auto: true }).auto !== false;
    if (!auto) return ordini;
    ordini.forEach(function (o) {
      if (!o.auto || o.stato === "chiuso" || o.stato === "annullato") return;
      var sec = (ora - o.creato) / 1000, nuovo = "ricevuto";
      PASSI_AUTO.forEach(function (p) { if (sec >= p[1]) nuovo = p[0]; });
      if (o.modo === "consegna" && sec >= 110 + VIAGGIO) nuovo = "chiuso";
      if (STATI.indexOf(nuovo) > STATI.indexOf(o.stato)) { o.stato = nuovo; o.storia.push({ stato: nuovo, t: ora }); cambiato = true; }
    });
    if (cambiato) scrivi("ordini", ordini);
    return ordini;
  }

  function nuovoNumero() {
    var c = leggi("contatore", { giorno: "", n: 100 });
    if (c.giorno !== oggiChiave()) c = { giorno: oggiChiave(), n: 100 };
    c.n += 1; scrivi("contatore", c);
    return "FV-" + c.n;
  }

  function descriviRiga(r) {
    if (r.tipo === "composta") {
      var c = normalizza(r.composta), parti = [];
      var nomi = function (l) { return l.map(function (id) { var q = (c.q || {})[id]; return (q === "doppio" ? tr("doppio") + " " : q === "poco" ? tr("poco") + " " : "") + minus(tr(trova(COMPONI.ingredienti, id).nome)); }).join(", "); };
      parti.push(tr(trova(COMPONI.misure, c.misura).nome) + " " + trova(COMPONI.misure, c.misura).nota);
      parti.push(ftr("impasto {n}", minus(tr(trova(COMPONI.impasti, c.impasto).nome))));
      if (c.bordo !== "classico") parti.push(minus(tr(trova(COMPONI.bordi, c.bordo).nome)));
      parti.push(minus(tr(trova(COMPONI.salse, c.salsa).nome)));
      parti.push(minus(tr(trova(COMPONI.formaggi, c.formaggio).nome)));
      if (c.meta) { parti.push(tr("metà sinistra") + ": " + (c.top.length ? nomi(c.top) : tr("semplice"))); parti.push(tr("metà destra") + ": " + (c.top2.length ? nomi(c.top2) : tr("semplice"))); }
      else if (c.top.length) parti.push(nomi(c.top));
      parti.push(ftr("cottura {n}", minus(tr(trova(COMPONI.cotture, c.cottura).nome))));
      if (c.note) parti.push(tr("nota") + ": " + c.note);
      return parti.join(" · ");
    }
    return r.extra && r.extra.length ? r.extra.map(tr).join(" · ") : "";
  }


  // ---------- OFFERTA DEL LOCALE ----------
  // Per adattare l'app a una pizzeria vera si cambia solo questo blocco: cosa il locale offre davvero.
  // Il titolare può cambiarlo anche dal suo pannello ("Cosa offriamo"); la sua scelta resta in fv_offerta.
  //  - senzaGlutine: impasto senza glutine preparato a parte (se false: niente impasto, niente pizze e domande "senza glutine")
  //  - senzaLattosio: mozzarella senza lattosio (se false: la scelta e la domanda spariscono)
  //  - vegana: pizze e proposte vegane (senza formaggi e senza prodotti animali)
  //  - impasti / misure: quali impasti e misure si possono scegliere (classico e normale ci sono sempre)
  //  - gli ingredienti del giorno si spengono da "Ingredienti finiti"
  // Numero WhatsApp del locale per le conferme (solo cifre con prefisso, es. "393331234567").
  // Vuoto nella demo: l'attività è inventata, quindi WhatsApp si apre senza destinatario.
  var WHATSAPP = "";
  var OFFERTA_BASE = { senzaGlutine: true, senzaLattosio: true, vegana: true, impasti: ["classico", "integrale", "multicereali", "canapa", "senzaglutine"], misure: ["baby", "normale", "maxi"] };
  function offerta() {
    var o = Object.assign({}, OFFERTA_BASE, leggi("offerta", null) || {});
    var imp = (o.impasti || []).slice(); if (imp.indexOf("classico") < 0) imp.unshift("classico");
    if (!o.senzaGlutine) imp = imp.filter(function (x) { return x !== "senzaglutine"; }); else if (imp.indexOf("senzaglutine") < 0) imp.push("senzaglutine");
    var mis = (o.misure || []).slice(); if (mis.indexOf("normale") < 0) mis.push("normale");
    o.impasti = imp; o.misure = mis; return o;
  }
  function offerti(lista, chiave) {
    var o = offerta();
    if (chiave === "impasti") return lista.filter(function (x) { return o.impasti.indexOf(x.id) >= 0; });
    if (chiave === "misure") return lista.filter(function (x) { return o.misure.indexOf(x.id) >= 0; });
    if (chiave === "formaggi") return lista.filter(function (x) { return x.id !== "senzalattosio" || o.senzaLattosio; });
    return lista;
  }
  // una pizza del menu si può fare qui? (senza glutine solo se offerto)
  function pizzaOfferta(p) { return !p.pz || p.pz.impasto !== "senzaglutine" || offerta().senzaGlutine; }

  // ---------- tempo di attesa dal vivo ----------
  // 20 minuti di base, 4 in più per ogni ordine in coda, 20 se il titolare segna "forno pieno"
  function attesa(modo) {
    var oggi = oggiChiave(), coda = leggi("ordini", []).filter(function (o) { return oggiChiave(new Date(o.creato)) === oggi && ["ricevuto", "preparazione", "forno"].indexOf(o.stato) >= 0; }).length;
    var pieno = leggi("impostazioni", { auto: true }).fornoPieno === true;
    var m = Math.min(75, 20 + coda * 4 + (pieno ? 20 : 0));
    m = Math.ceil(m / 5) * 5;
    return { minuti: modo === "consegna" ? m + 15 : m, pieno: pieno, coda: coda };
  }

  // ---------- codici sconto ----------
  var CODICI = {
    VESUVIO10: { tipo: "perc", valore: 10, minimo: 20, testo: "10% di sconto da € 20 di prodotti" },
    BENVENUTO: { tipo: "fisso", valore: 3, minimo: 15, testo: "€ 3 di sconto sul primo ordine da € 15" },
    FAMIGLIA: { tipo: "fisso", valore: 5, minimo: 35, testo: "€ 5 di sconto da € 35" }
  };
  // restituisce { ok, sconto, errore }
  function provaCodice(codice, subtotale) {
    var k = String(codice || "").trim().toUpperCase().replace(/\s+/g, ""), c = CODICI[k];
    if (!k) return { ok: false, errore: tr("Scrivi un codice.") };
    if (!c) return { ok: false, errore: tr("Questo codice non esiste. Controlla le lettere, per esempio VESUVIO10.") };
    if (k === "BENVENUTO" && leggi("ordini", []).some(function (o) { return o.stato !== "annullato"; })) return { ok: false, errore: tr("BENVENUTO vale solo sul primo ordine: questo codice l'hai già usato o hai già ordinato.") };
    if (subtotale < c.minimo) return { ok: false, errore: (window.FVL ? FVL.trf("{c} vale da {m} di prodotti: ne mancano {d}.", { c: k, m: euro(c.minimo), d: euro(c.minimo - subtotale) }) : k + " vale da " + euro(c.minimo) + " di prodotti: ne mancano " + euro(c.minimo - subtotale) + ".") };
    var s = c.tipo === "perc" ? Math.round(subtotale * c.valore) / 100 : c.valore;
    return { ok: true, codice: k, sconto: Math.min(s, subtotale), testo: tr(c.testo) };
  }

  // ---------- tessera fedeltà: una pizza ogni 10 ----------
  function tessera() { var t = leggi("tessera", { timbri: 0, premi: 0, storico: 0 }); return { timbri: t.timbri || 0, premi: t.premi || 0, storico: t.storico || 0 }; }
  function timbra(n) {
    var t = tessera(), nuovi = 0;
    for (var i = 0; i < n; i++) { t.timbri++; t.storico++; nuovi++; if (t.timbri >= 10) { t.timbri = 0; t.premi++; } }
    scrivi("tessera", t); return t;
  }
  function usaPremio() { var t = tessera(); if (t.premi > 0) { t.premi--; scrivi("tessera", t); return true; } return false; }

  // ---------- prenotazioni del tavolo ----------
  var FASCE_TAVOLO = ["12:30", "13:00", "13:30", "14:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00"];
  var COPERTI = 48;
  function postiLiberi(giorno, ora) {
    // occupazione credibile: più piena a cena e nel fine settimana, meno a inizio e fine turno
    var d = new Date(giorno + "T12:00:00"), fs = d.getDay() === 5 || d.getDay() === 6 || d.getDay() === 0;
    var h = seme(giorno + ora) % 100 / 100, sera = ora >= "19:30", picco = ora === "20:30" || ora === "21:00" || ora === "13:00";
    var pieni = Math.round(COPERTI * (.25 + (sera ? .25 : 0) + (fs ? .15 : 0) + (picco ? .15 : 0) + h * .15));
    leggi("prenotazioni", []).forEach(function (p) { if (p.giorno === giorno && p.ora === ora && p.stato !== "annullata") pieni += p.persone; });
    return Math.max(0, COPERTI - pieni);
  }
  function seme(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function giorniTavolo(n) {
    var out = [], d = new Date();
    for (var g = 0; out.length < (n || 8) && g < 14; g++) {
      var x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + g);
      if (!apertoIl(x.getDay())) continue;
      var iso = x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
      out.push({ iso: iso, data: x, oggi: g === 0, etichetta: g === 0 ? tr("Oggi") : g === 1 ? tr("Domani") : x.toLocaleDateString(loc(), { weekday: "short" }), num: x.getDate(), mese: x.toLocaleDateString(loc(), { month: "short" }) });
    }
    return out;
  }

  window.FV = {
    ALLERGENI: ALLERGENI, CATEGORIE: CATEGORIE, MENU: MENU, COMPONI: COMPONI, TURNI: TURNI, ZONE: ZONE,
    MINIMO_CONSEGNA: MINIMO_CONSEGNA, STATI: STATI, nomeStato: nomeStato, apertoIl: apertoIl,
    leggi: leggi, scrivi: scrivi, euro: euro, trova: trova, hhmm: hhmm, oggiChiave: oggiChiave,
    prezzoPizza: prezzoPizza, normalizza: normalizza, costoLista: costoLista, fasce: fasce, statoLocale: statoLocale, avanzaAuto: avanzaAuto,
    nuovoNumero: nuovoNumero, descriviRiga: descriviRiga, attesa: attesa, CODICI: CODICI, provaCodice: provaCodice, tessera: tessera, timbra: timbra, usaPremio: usaPremio,
    WHATSAPP: WHATSAPP, offerta: offerta, offerti: offerti, pizzaOfferta: pizzaOfferta, OFFERTA_BASE: OFFERTA_BASE,
    FASCE_TAVOLO: FASCE_TAVOLO, postiLiberi: postiLiberi, giorniTavolo: giorniTavolo, VIAGGIO: VIAGGIO, tr: tr
  };
})();
