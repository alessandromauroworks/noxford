/* Gestionale dimostrativo Noxford · nicchia "patronato" (patronato e CAF). Dati inventati: nomi, protocolli, importi, appuntamenti.
   Non sono indicazioni previdenziali o fiscali: termini e requisiti servono solo a rendere realistica la demo.
   Formato dei blocchi e della base comune (andamento, crm, incassi): nicchie/LEGGIMI-blocchi.md
   Questo file definisce solo window.NICCHIE.patronato: non toccare gli altri file della cartella. */
window.NICCHIE = window.NICCHIE || {};
(function () {
  /* pratiche per tipo, 24 mesi (nov 2024 → ott 2026): la somma dà le pratiche lavorate */
  var pila = [
    [40, 30, 38, 52, 70, 182, 248, 262, 151, 30, 64, 48, 42, 33, 41, 55, 76, 190, 259, 268, 166, 31, 70, 52],
    [96, 128, 190, 162, 104, 70, 66, 64, 58, 22, 90, 104, 98, 134, 205, 170, 110, 72, 69, 66, 60, 24, 96, 108],
    [44, 38, 96, 84, 52, 34, 30, 32, 28, 10, 34, 40, 46, 41, 104, 88, 56, 36, 33, 34, 30, 11, 38, 44],
    [47, 34, 47, 59, 61, 65, 76, 86, 69, 19, 49, 58, 50, 38, 56, 57, 60, 71, 84, 82, 78, 21, 58, 56],
    [59, 39, 56, 48, 53, 67, 78, 76, 71, 21, 52, 40, 47, 43, 53, 76, 58, 94, 100, 94, 74, 18, 57, 69]
  ];
  var prat = pila[0].map(function (_, i) { return pila.reduce(function (t, r) { return t + r[i]; }, 0); });
  var incServ = [8100, 6400, 8250, 8900, 9750, 12200, 13850, 14550, 12250, 3300, 8350, 9100, 8100, 6750, 8650, 9750, 10300, 12250, 14850, 14850, 12300, 3450, 8800, 9750];
  var mesi = ["giu", "lug", "ago", "set", "ott"].map(function (m, j) { return [m, Math.round(incServ[19 + j] / 100) / 10]; });
  mesi.push(["nov", 5.4]);

  window.NICCHIE.patronato = {
    nome: "Patronato e CAF Esempio", settore: "Patronato e CAF", cerca: "Cerca assistiti, pratiche INPS", sigla: "PC", tinta: "#2E7D6B", utente: "LB",
    foto: ["sportello", "pratiche", "isee", "andamento"],
    viste: [
      { id: "sportello", nome: "Sportello oggi", breve: "Sportello", ic: "home", b: [
        { t: "kpi", v: [["Appuntamenti oggi", "26", "4 senza documenti completi"], ["In coda ora", "5", "attesa media 9 minuti"], ["Esiti INPS arrivati", "9", "da comunicare"], ["Pratiche in scadenza", "7", "entro 10 giorni"]] },
        { t: "agenda", w: "f", h: "Appuntamenti di oggi, per sportello", ris: ["Sportello 1 · Laura", "Sportello 2 · Davide", "Invalidità · Marta", "CAF · Paolo"], da: 8, a: 14, ev: [
          [0, 8, 1, "Rosa Ferri", "NASpI", "ok"], [0, 9, 1, "Giuseppe Lodi", "ISEE · 4 persone", "acc"], [0, 10, 1, "Anna Pace", "Assegno unico", ""], [0, 11, 1, "Marco Sala", "Pensione anticipata", ""], [0, 12, 1, "Teresa Gatti", "Ricostituzione", ""],
          [1, 8, 1, "Paolo Riva", "ISEE corrente", "ok"], [1, 9, 1, "Sara Costa", "Assegno unico", "acc"], [1, 10, 1, "Ahmed Rahimi", "Disoccupazione agricola", "wait"], [1, 11.5, 1, "Enzo Martini", "Estratto contributivo", ""],
          [2, 9, 1.5, "Lucia Neri", "Invalidità · verbale", "wait"], [2, 10.5, 1, "Fam. Esposito", "Legge 104 · minore", ""], [2, 12, 1, "Carmine Viola", "Ricorso ATP", "wait"],
          [3, 8, 1.5, "Ivana Russo", "Successione", "acc"], [3, 10, 1, "Bruno Fanelli", "Modello RED", "ok"], [3, 11, 1.5, "Fam. Greco", "Contratto colf", ""]] },
        { t: "lista", w: "m", h: "Coda allo sportello", r: [["A12", "Giuseppe Lodi", "ISEE · allo sportello 1", "acc|Allo sportello"], ["A13", "Senza appuntamento", "Ritiro verbale invalidità", "|In attesa · 4 min"], ["B07", "Sara Costa", "Assegno unico · sportello 2", "acc|Allo sportello"], ["B08", "Senza appuntamento", "Informazioni NASpI", "|In attesa · 9 min"], ["C03", "Lucia Neri", "Invalidità · manca il certificato", "wait|Documenti incompleti"]] },
        { t: "scad", w: "m", h: "Scadenze vicine", r: [[2, "Domanda NASpI · Rosa Ferri", "termine di 68 giorni dal licenziamento", "wait|Da inviare"], [5, "Ricorso ATP · Carmine Viola", "accompagnamento negato a maggio", "no|Urgente"], [9, "Ricostituzione · Teresa Gatti", "redditi 2025 del coniuge", "|Da preparare"], [12, "ISEE di 14 famiglie", "per l'assegno unico di gennaio", "|Da iniziare"]] },
        { t: "ia", w: "f", h: "Lista documenti da mandare prima dell'appuntamento (esempio)", p: "Per i 6 appuntamenti di domani ho preparato la lista dei documenti da portare, una per pratica. Se la mandiamo stasera via SMS o WhatsApp evitiamo i ritorni allo sportello.", a: ["Vedi i messaggi"], bozza: "Esempio · NASpI\nBuongiorno, domani alle 9 la aspettiamo per la domanda di NASpI. Porti: documento d'identità, codice fiscale, lettera di licenziamento, ultima busta paga, IBAN intestato a lei. Patronato e CAF Esempio.\n\nEsempio · ISEE\nPorti: documenti di tutto il nucleo, saldo e giacenza media al 31/12/2024 di ogni conto, contratto d'affitto, targhe dei veicoli." }] },

      { id: "pratiche", nome: "Pratiche INPS", breve: "Pratiche", ic: "folder", b: [
        { t: "kpi", v: [["Pratiche aperte", "146", "38 in attesa di INPS"], ["Inviate questo mese", "61", "tutte con protocollo"], ["Esiti positivi, 12 mesi", "91%", "su 1.206 esiti"], ["Tempo medio di risposta", "32 giorni", "era 46 un anno fa"]] },
        { t: "tab", w: "f", h: "Pratiche in lavorazione", filtro: true, esporta: "pratiche-inps.csv", c: ["Assistito", "Pratica", "Protocollo INPS", "Inviata", "Operatore", "Stato"],
          azione: { l: "Segna accolta", a: "ok|Accolta" },
          imp: { cosa: "pratiche", es: [["Paolo Riva", "ISEE corrente", "", "@d-1", "Davide"], ["Sara Costa", "Assegno unico", "INPS.5100.16/11/2026.0418820", "@d-2", "Davide"]] },
          r: [["Rosa Ferri", "NASpI", "—", "—", "Laura", "wait|Da inviare"], ["Marco Sala", "Pensione anticipata", "INPS.5100.21/10/2026.0391177", "@d-28", "Laura", "info|In istruttoria"], ["Lucia Neri", "Invalidità civile", "INPS.5100.02/10/2026.0365402", "@d-47", "Marta", "wait|Visita fissata"], ["Anna Pace", "Assegno unico · variazione", "INPS.5100.12/11/2026.0410236", "@d-6", "Laura", "info|Inviata"], ["Teresa Gatti", "Ricostituzione reddituale", "—", "—", "Laura", "|Da preparare"], ["Ahmed Rahimi", "Disoccupazione agricola", "INPS.5100.30/03/2026.0098214", "@d-233", "Davide", "ok|Accolta"], ["Carmine Viola", "Indennità di accompagnamento", "INPS.5100.05/02/2026.0040331", "@d-286", "Marta", "no|Respinta · ricorso ATP"], ["Enzo Martini", "Pensione di vecchiaia", "INPS.5100.08/09/2026.0337845", "@d-71", "Davide", "ok|Accolta"], ["Fam. Esposito", "Legge 104 · minore", "INPS.5100.27/10/2026.0398004", "@d-22", "Marta", "info|Certificato inviato"]] },
        { t: "avanz", w: "m", h: "Invalidità civile · Lucia Neri", r: [["Certificato medico introduttivo", 100, "inviato dal medico curante"], ["Domanda con protocollo", 100, "02/10"], ["Visita in commissione", 50, "fissata al @d+6"], ["Verbale definitivo", 0, "atteso entro gennaio"]] },
        { t: "ia", w: "m", h: "Spiegare l'esito all'assistito (esempio)", p: "Enzo Martini: pensione di vecchiaia accolta. Bozza di messaggio in parole semplici, con la data del primo pagamento da controllare sul provvedimento.", a: ["Apri il messaggio"], bozza: "Buongiorno sig. Martini, l'INPS ha accolto la sua domanda di pensione di vecchiaia. Il primo pagamento è previsto per il mese indicato nella lettera che le consegniamo in sede. Se vuole passi da noi giovedì mattina: le spieghiamo il cedolino. Patronato e CAF Esempio.\n\nEsempio: date e importi vanno presi dal provvedimento INPS." }] },

      { id: "isee", nome: "ISEE e 730", breve: "ISEE e 730", ic: "receipt", b: [
        { t: "kpi", v: [["ISEE da rinnovare a gennaio", "412", "assistiti con assegno unico"], ["Già prenotati", "168", "dal 7 gennaio"], ["730 della campagna 2026", "1.268", "chiusa · 38 integrativi"], ["Modelli RED da inviare", "57", "pensionati con redditi da dichiarare"]] },
        { t: "colonne", w: "l", h: "DSU per l'ISEE, campagna di gennaio", u: "", confronto: true, x: ["1ª sett.", "2ª sett.", "3ª sett.", "4ª sett.", "5ª sett.", "6ª sett.", "7ª sett.", "8ª sett."], s: [{ n: "Prenotate per il 2027", v: [64, 52, 30, 22, null, null, null, null] }, { n: "Fatte nel 2026", v: [118, 132, 109, 96, 81, 70, 52, 40] }] },
        { t: "nota", w: "s", h: "In breve", r: ["Gennaio è il mese più carico: l'anno scorso 455 DSU in 4 settimane.", "Già 168 prenotazioni: spostare i ritardatari a febbraio entro fine mese.", "La campagna 730 è chiusa: restano 3 rimborsi da verificare."] },
        { t: "tab", w: "f", h: "ISEE e dichiarazioni in corso", filtro: true, esporta: "isee-730.csv", c: ["Assistito", "Tipo", "Nucleo", "Scadenza", "Stato"], azione: { l: "Segna trasmessa", a: "ok|Trasmessa" },
          imp: { cosa: "ISEE e 730", es: [["Famiglia Conte", "ISEE ordinario", "3 persone", "@d+50"]] },
          r: [["Giuseppe Lodi", "ISEE ordinario", "4 persone", "@d+12", "acc|In lavorazione"], ["Paolo Riva", "ISEE corrente", "2 persone", "@d+5", "wait|Manca la busta paga"], ["Famiglia Esposito", "ISEE minorenni", "3 persone", "@d+20", "|Prenotato"], ["Sara Costa", "ISEE ordinario", "3 persone", "@d+12", "ok|Trasmessa"], ["Bruno Fanelli", "Modello RED 2026", "1 persona", "@d+40", "acc|In lavorazione"], ["Teresa Gatti", "730 integrativo", "2 persone", "@d-24", "ok|Trasmessa"], ["Giulia Bassi", "ISEE universitario", "4 persone", "@d+8", "wait|Mancano le giacenze"]] },
        { t: "check", w: "m", h: "Per ogni DSU", r: [["Componenti del nucleo controllati", "anche figli fuori casa a carico"], ["Saldi e giacenze di tutti i conti", "anche libretti e carte prepagate"], ["Firma della dichiarazione", "fatto · in sede o con delega"], ["Esito ISEE consegnato", "via email o in sede"]] },
        { t: "ia", w: "m", h: "Controllo della DSU con IA (esempio)", p: "Nella DSU di Paolo Riva c'è un conto con giacenza media più alta del saldo di 12 volte. Può essere giusto (accredito a fine anno), ma conviene chiedere l'estratto conto prima di trasmettere.", a: ["Apri il controllo"], bozza: "Paolo Riva · ISEE corrente\nConto 2: saldo 31/12 = 420 €, giacenza media = 5.180 €\nPossibile errore di battitura: chiedere l'estratto conto annuale.\nIl controllo è automatico: decide sempre l'operatore." }] },

      { id: "assistiti", nome: "Assistiti", ic: "people", crm: true },

      { id: "documenti", nome: "Documenti mancanti", breve: "Documenti", ic: "doc", b: [
        { t: "kpi", v: [["Assistiti con documenti mancanti", "23", "31 documenti in tutto"], ["Pratiche ferme per documenti", "12", "da più di 7 giorni"], ["Arrivati via WhatsApp questa settimana", "48", "foto e PDF"]] },
        { t: "tab", w: "f", h: "Documenti da ricevere", filtro: true, esporta: "documenti-mancanti.csv", c: ["Assistito", "Documento", "Serve per", "Richiesto", "Stato"], azione: { l: "Segna ricevuto", a: "ok|Ricevuto" },
          imp: { cosa: "richieste di documenti", es: [["Rosa Ferri", "Ultima busta paga", "NASpI", "@d-1"]] },
          r: [["Lucia Neri", "Certificato del medico curante", "Invalidità civile", "@d-9", "no|Sollecitato 2 volte"], ["Rosa Ferri", "Lettera di licenziamento", "NASpI", "@d-3", "ok|Ricevuto"], ["Paolo Riva", "Buste paga degli ultimi 2 mesi", "ISEE corrente", "@d-4", "wait|In attesa"], ["Giulia Bassi", "Giacenze medie 2024", "ISEE universitario", "@d-5", "wait|In attesa"], ["Teresa Gatti", "CU 2026 del coniuge", "Ricostituzione", "@d-6", "wait|In attesa"], ["Carmine Viola", "Cartella clinica aggiornata", "Ricorso ATP", "@d-8", "no|Urgente"], ["Fam. Greco", "Permesso di soggiorno della colf", "Contratto colf", "@d-2", "wait|In attesa"]] },
        { t: "celle", w: "l", h: "Fascicoli per assistito", stati: ["ok|Completo", "wait|Incompleto", "no|Bloccato"], r: [["Rosa Ferri", "ok|Completo", "pronto per l'invio"], ["Lucia Neri", "no|Bloccato", "senza certificato"], ["Paolo Riva", "wait|Incompleto", "buste paga"], ["Teresa Gatti", "wait|Incompleto", "CU del coniuge"], ["Carmine Viola", "no|Bloccato", "cartella clinica"], ["Marco Sala", "ok|Completo", "in attesa di INPS"]] },
        { t: "ia", w: "s", h: "Promemoria gentile (esempio)", p: "Lucia Neri non ha ancora portato il certificato del medico. Bozza di messaggio breve, da mandare oggi.", a: ["Apri il messaggio"], bozza: "Buongiorno signora Neri, per andare avanti con la domanda di invalidità ci serve il certificato del suo medico curante. Può portarlo allo sportello o mandarne una foto su WhatsApp a questo numero? Grazie, Patronato e CAF Esempio." }] },

      { id: "deleghe", nome: "Deleghe e consensi", breve: "Deleghe", ic: "shield", b: [
        { t: "kpi", v: [["Mandati di patrocinio validi", "1.842", "firmati in sede"], ["Deleghe 730 precompilato", "1.190", "37 scadono a dicembre"], ["Consensi privacy da rinnovare", "64", "assistiti tornati dopo anni"]] },
        { t: "tab", w: "f", h: "Deleghe e consensi in scadenza", filtro: true, esporta: "deleghe.csv", c: ["Assistito", "Documento", "Firmato", "Scade", "Stato"], azione: { l: "Segna rinnovato", a: "ok|Rinnovato" },
          imp: { cosa: "deleghe", es: [["Mario Conte", "Delega cassetto fiscale", "@d-700", "@d+30"]] },
          r: [["Bruno Fanelli", "Delega 730 precompilato", "@d-720", "@d+12", "wait|Da rinnovare"], ["Teresa Gatti", "Delega cassetto fiscale", "@d-710", "@d+20", "wait|Da rinnovare"], ["Ahmed Rahimi", "Consenso privacy", "@d-1500", "—", "no|Da rifare"], ["Rosa Ferri", "Mandato di patrocinio NASpI", "@d-3", "a fine pratica", "ok|Valido"], ["Lucia Neri", "Mandato di patrocinio invalidità", "@d-47", "a fine pratica", "ok|Valido"], ["Fam. Esposito", "Delega del genitore per il minore", "@d-22", "a fine pratica", "ok|Valido"]] },
        { t: "check", w: "m", h: "Prima di aprire una pratica", r: [["Mandato di patrocinio firmato", "fatto · obbligatorio per ogni pratica INPS"], ["Consenso al trattamento dei dati", "anche per i dati sanitari"], ["Documento d'identità valido", "copia nel fascicolo"], ["Delega se viene un familiare", "con il documento del delegante"]] },
        { t: "nota", w: "m", h: "Dati sanitari", r: ["I certificati medici restano solo nel fascicolo della pratica.", "Li vedono soltanto gli operatori dell'ufficio invalidità.", "Ogni apertura del fascicolo resta registrata."] }] },

      { id: "sedi", nome: "Operatori e sedi", breve: "Sedi", ic: "pin", b: [
        { t: "kpi", v: [["Sedi", "3", "più 1 recapito"], ["Operatori", "5", "1 part-time"], ["Pratiche per operatore", "21", "media di novembre"]] },
        { t: "celle", w: "f", h: "Sedi e recapiti", stati: ["ok|Aperta", "wait|Su appuntamento", "no|Chiusa oggi"], r: [["Sede centrale · via Roma 14", "ok|Aperta", "lun-ven 8:30-13 e 15-18"], ["Sportello Nord · piazza Mercato", "ok|Aperta", "lun, mer, ven mattina"], ["Sportello Sud · via dei Mille", "no|Chiusa oggi", "mar e gio"], ["Recapito Comune di Sant'Anna", "wait|Su appuntamento", "il primo sabato del mese"]] },
        { t: "avanz", w: "m", h: "Carico degli operatori", r: [["Laura · previdenza", 86, "31 pratiche aperte"], ["Davide · disoccupazione e famiglie", 72, "26 pratiche"], ["Marta · invalidità", 94, "34 pratiche, 3 ricorsi"], ["Paolo · CAF", 58, "21 pratiche"], ["Elisa · ISEE (part-time)", 40, "14 pratiche"]] },
        { t: "colonne", w: "m", h: "Pratiche chiuse per sede, ultimi 3 mesi", u: "", x: ["ago", "set", "ott"], s: [{ n: "Sede centrale", v: [62, 238, 252] }, { n: "Sportello Nord", v: [22, 96, 104] }, { n: "Sportello Sud", v: [11, 64, 62] }] },
        { t: "ia", w: "f", h: "Riequilibrio dei carichi (esempio)", p: "Marta ha 34 pratiche di invalidità, 3 con ricorso. Elisa a gennaio passa a tempo pieno sull'ISEE: si possono spostare a lei 8 pratiche di assegno unico di Davide, così Davide aiuta Marta.", a: ["Vedi la proposta"], bozza: "Proposta di gennaio (esempio)\n- 8 pratiche assegno unico: da Davide a Elisa\n- 6 pratiche invalidità senza ricorso: da Marta a Davide\nCarico dopo lo spostamento: Marta 79%, Davide 75%, Elisa 64%\nLa decisione finale è del responsabile di sede." }] }
    ],
    crm: {
      nome: "Assistiti", sing: "assistito", plur: "assistiti", nomeCol: "Assistito",
      fasi: ["Primo contatto", "Documenti", "Pratica aperta", "In attesa INPS", "Chiusa"], toni: ["info", "wait", "acc", "", "ok"],
      campi: [{ k: "pratica", l: "Pratica", alias: ["servizio", "tipo"] }, { k: "sede", l: "Sede", alias: ["sportello"] }],
      dati: [
        { nome: "Rosa Ferri", tel: "333 210 4471", email: "rosa.ferri@example.it", fase: "Pratica aperta", ultimo: 0, pratica: "NASpI", sede: "Sede centrale", note: ["Lettera di licenziamento arrivata", "Inviare entro 2 giorni"] },
        { nome: "Giuseppe Lodi", tel: "347 552 0918", email: "g.lodi@example.it", fase: "Pratica aperta", ultimo: 0, pratica: "ISEE ordinario", sede: "Sede centrale", note: [] },
        { nome: "Marco Sala", tel: "320 118 7734", email: "marco.sala@example.it", fase: "In attesa INPS", ultimo: 14, pratica: "Pensione anticipata", sede: "Sportello Nord", note: ["Richiamare quando arriva l'esito"] },
        { nome: "Lucia Neri", tel: "349 806 2245", email: "lucia.neri@example.it", fase: "Documenti", ultimo: 3, pratica: "Invalidità civile", sede: "Sede centrale", note: ["Manca il certificato del medico curante", "Visita in commissione tra 6 giorni"] },
        { nome: "Carmine Viola", tel: "338 902 1177", email: "c.viola@example.it", fase: "Documenti", ultimo: 2, pratica: "Ricorso ATP accompagnamento", sede: "Sede centrale", note: ["Serve la cartella clinica aggiornata"] },
        { nome: "Enzo Martini", tel: "331 450 6612", email: "enzo.martini@example.it", fase: "Chiusa", ultimo: 1, pratica: "Pensione di vecchiaia", sede: "Sportello Sud", note: ["Accolta, comunicare l'esito"] },
        { nome: "Anna Pace", tel: "345 778 3310", email: "anna.pace@example.it", fase: "In attesa INPS", ultimo: 6, pratica: "Assegno unico", sede: "Sportello Nord", note: ["Nuovo figlio a ottobre"] },
        { nome: "Teresa Gatti", tel: "329 661 0485", email: "teresa.gatti@example.it", fase: "Documenti", ultimo: 6, pratica: "Ricostituzione pensione", sede: "Sede centrale", note: [] },
        { nome: "Ahmed Rahimi", tel: "351 220 9087", email: "a.rahimi@example.it", fase: "Chiusa", ultimo: 30, pratica: "Disoccupazione agricola", sede: "Recapito Sant'Anna", note: ["Consenso privacy da rifare"] }
      ],
      esempio: [["Nome", "Telefono", "Email", "Pratica", "Sede", "Fase", "Note"], ["Paolo Riva", "333 100 2000", "paolo.riva@example.it", "ISEE corrente", "Sede centrale", "Documenti", ""], ["Sara Costa", "347 300 4000", "sara.costa@example.it", "Assegno unico", "Sportello Nord", "Pratica aperta", "Nuovo figlio a ottobre"], ["Mario Conte", "338 500 6000", "mario.conte@example.it", "Pensione di vecchiaia", "Sportello Sud", "Primo contatto", "Compie 67 anni a marzo"]]
    },
    incassi: {
      base: 5400, voci: [["Ivana Russo", "Successione semplice", 350, 4, "wait"], ["Fam. Greco", "Contratto colf e buste paga annuali", 180, -3, "ok"], ["Studio Riva", "Convenzione buste paga", 480, -9, "no"], ["Marco Sala", "Simulazione pensione", 60, 0, "wait"], ["Bruno Fanelli", "Calcolo IMU", 25, -1, "ok"], ["Condominio Le Querce", "Registrazione contratto d'affitto", 90, -12, "no"], ["Giulia Bassi", "Contratto di locazione · rinnovo", 70, 6, "wait"]],
      mesi: mesi,
      pd: [["Assistiti tornati per documenti mancanti (%)", 64, 21, "lista dei documenti mandata prima"], ["Minuti di attesa allo sportello", 35, 12, "appuntamenti prenotati online"], ["Pratiche senza esito seguito", 18, 2, "controllo dei protocolli ogni lunedì"]],
      ia: { h: "Sollecito gentile (esempio)", p: "La convenzione buste paga dello Studio Riva è scaduta da 9 giorni. Bozza pronta. Le pratiche di patronato restano gratuite: qui ci sono solo i servizi CAF a pagamento.", a: ["Apri il sollecito"], bozza: "Buongiorno, le ricordiamo la fattura della convenzione buste paga di ottobre (480 €). Se ha già pagato non consideri questo messaggio. Grazie, Patronato e CAF Esempio." }
    },
    andamento: {
      fine: "2026-10",
      serie: [
        { nome: "Pratiche lavorate", u: "", v: prat },
        { nome: "Incassi servizi CAF", u: "€", v: incServ },
        { nome: "Tempo medio di risposta INPS", u: "giorni", media: true, meglio: "giu", v: [49, 51, 48, 47, 46, 47, 45, 44, 46, 52, 47, 46, 45, 44, 42, 40, 38, 37, 35, 34, 33, 38, 33, 32] },
        { nome: "Esiti positivi", u: "%", media: true, v: [86, 87, 85, 86, 88, 87, 88, 87, 86, 85, 88, 87, 88, 89, 90, 89, 91, 90, 92, 91, 91, 90, 92, 92] }
      ],
      pila: { h: "Pratiche per tipo", nomi: ["730 e dichiarazioni", "ISEE", "Assegno unico", "NASpI e disoccupazione", "Pensioni e invalidità"], v: pila },
      imbuto: { h: "Dal primo appuntamento alla pratica accolta", v: [["Appuntamenti", 4120], ["Documenti completi", 3460], ["Pratiche inviate", 3310], ["Pratiche accolte", 3010]] },
      extra: [
        { t: "colonne", w: "m", h: "Giorni medi di risposta INPS per tipo, ultimi 12 mesi", u: "giorni", x: ["NASpI", "Assegno unico", "Vecchiaia", "Anticipata", "Invalidità"], s: [{ n: "Giorni medi", v: [24, 19, 41, 63, 118] }] },
        { t: "torta", w: "m", h: "Esiti delle pratiche, ultimi 12 mesi", u: "", centro: "Esiti", v: [["Accolte", 1098], ["Accolte dopo integrazione", 52], ["Respinte", 41], ["Ricorso in corso", 15]] }
      ]
    }
  };
})();
