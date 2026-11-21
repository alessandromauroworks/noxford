/* Gestionale dimostrativo Noxford · nicchia "avvocato". Dati inventati: nomi, numeri di ruolo, importi, udienze.
   Non sono indicazioni legali: termini e articoli servono solo a rendere realistica la demo.
   Formato dei blocchi e della base comune (andamento, crm, incassi): nicchie/LEGGIMI-blocchi.md
   Questo file definisce solo window.NICCHIE.avvocato: non toccare gli altri file della cartella. */
window.NICCHIE = window.NICCHIE || {};
(function () {
  /* fatturato per materia, 24 mesi (nov 2024 → ott 2026): la somma dà il fatturato */
  var pila = [
    [8900, 10100, 7700, 8100, 8700, 8500, 9500, 9200, 8500, 3000, 10800, 9700, 9500, 10000, 8100, 9300, 10200, 9700, 10400, 10600, 10000, 3600, 11100, 10400],
    [6600, 7700, 6300, 6300, 7100, 6200, 7200, 6800, 6800, 2400, 7200, 7000, 7000, 7000, 6200, 5900, 6500, 6200, 7000, 7300, 6200, 2300, 7400, 6600],
    [4600, 5300, 4400, 4800, 5100, 4600, 5100, 5500, 4700, 1700, 5500, 5300, 5200, 5700, 4700, 4700, 5600, 5200, 5000, 5300, 4600, 1800, 5900, 5200],
    [3700, 4100, 3300, 3500, 3800, 3400, 3700, 4000, 3700, 1400, 4700, 3800, 4000, 4100, 3400, 3600, 4400, 3900, 4000, 4400, 3800, 1400, 4500, 3900],
    [3200, 3400, 2800, 3600, 3300, 3000, 2600, 3100, 3100, 1100, 3200, 2000, 2900, 4000, 2700, 2700, 2900, 2900, 2100, 3600, 2900, 700, 4200, 3300]
  ];
  var fatt = pila[0].map(function (_, i) { return pila.reduce(function (t, r) { return t + r[i]; }, 0); });
  var mesi = ["giu", "lug", "ago", "set", "ott"].map(function (m, j) { return [m, Math.round(fatt[19 + j] / 100) / 10]; });
  mesi.push(["nov", 18.9]);

  window.NICCHIE.avvocato = {
    nome: "Studio Legale Esempio", settore: "Studio legale", cerca: "Cerca clienti, fascicoli", sigla: "SL", tinta: "#7D2E3E", utente: "AM",
    foto: ["oggi", "udienze", "ore", "andamento"],
    viste: [
      { id: "oggi", nome: "Oggi", ic: "home", b: [
        { t: "kpi", v: [["Udienze questa settimana", "6", "2 domani"], ["Termini entro 10 giorni", "4", "1 perentorio"], ["Fascicoli aperti", "58", "+3 questo mese"], ["Ore da fatturare", "41", "su 9 pratiche"]] },
        { t: "lista", w: "l", h: "Agenda di oggi", r: [
          ["9:00", "Udienza · Tribunale di Napoli, sez. II civile", "Ferri c/ Condominio Aurora · RG 4521/2024 · precisazione conclusioni", "ok|Trattenuta in decisione"],
          ["10:30", "Studio · Marco De Santis", "Prima consulenza · recupero di 12.000 € di fatture", "ok|Fatta"],
          ["11:30", "Videochiamata · Edil Esempio srl", "Contratto d'appalto, terza revisione", "acc|In corso"],
          ["15:00", "Deposito telematico (PCT)", "Memoria ex art. 171-ter n. 2 · Bianchi c/ Assicurazioni", "wait|Da firmare"],
          ["17:30", "Studio · Famiglia Russo", "Successione · firma del mandato e della procura", "|Confermato"]] },
        { t: "ia", w: "s", h: "Riepilogo del giorno (esempio)", p: "Domani alle 9 c'è Marino c/ Banca Esempio: fascicolo completo, manca la nota spese. La memoria Bianchi scade tra 3 giorni ed è al 70%. Gallo deve decidere sull'appello: il termine breve scade tra 9 giorni.", a: ["Apri la checklist di domani"], bozza: "Udienza Marino c/ Banca Esempio · domani 9:00\nTribunale di Napoli, sez. IV civile · RG 1187/2025\n✓ Fascicolo completo\n✗ Nota spese da preparare\n✓ Delega di sostituzione al collega firmata\nPromemoria generato in automatico: va sempre controllato sugli atti." },
        { t: "scad", w: "m", h: "Termini processuali vicini", r: [[3, "Memoria ex art. 171-ter n. 2", "Bianchi c/ Assicurazioni Esempio", "wait|Bozza al 70%"], [6, "Memoria ex art. 183 c. 6 n. 2", "Ditta Neri c/ Fornitore · causa del 2022", "acc|In scrittura"], [9, "Appello · termine breve", "Gallo c/ Comune · sentenza notificata", "no|Decide il cliente"], [21, "Comparsa conclusionale", "Ferri c/ Condominio Aurora", "|Da iniziare"]] },
        { t: "colonne", w: "m", h: "Ore registrate, ultime 6 settimane", u: "ore", x: ["S1", "S2", "S3", "S4", "S5", "S6"], s: [{ n: "Fatturabili", v: [31, 35, 28, 37, 33, 24] }, { n: "Non fatturabili", v: [7, 7, 7, 7, 7, 7], c: "p" }], pila: true }] },

      { id: "fascicoli", nome: "Fascicoli", ic: "scale", b: [
        { t: "kpi", v: [["Contenzioso civile", "31", "11 in decisione"], ["Stragiudiziale", "19", "6 trattative aperte"], ["Recupero crediti", "8", "124.000 € da recuperare"]] },
        { t: "tab", w: "f", h: "Fascicoli aperti", filtro: true, esporta: "fascicoli.csv", c: ["Pratica", "RG / ufficio", "Materia", "Prossimo atto", "Avvocato", "Stato"],
          imp: { cosa: "fascicoli", es: [["Pace c/ Pace", "RG 2210/2026 · Trib. Napoli", "Famiglia", "Udienza presidenziale · @d+30", "Avv. Mauri"]] },
          r: [["Bianchi c/ Assicurazioni Esempio", "RG 6733/2025 · Trib. Napoli", "RC auto", "Memoria 171-ter · @d+3", "Avv. Mauri", "wait|Termine vicino"], ["Ferri c/ Condominio Aurora", "RG 4521/2024 · Trib. Napoli", "Condominio", "Conclusionale · @d+21", "Avv. Mauri", "acc|In decisione"], ["Gallo c/ Comune", "Sent. 812/2026 · TAR Campania", "Amministrativo", "Appello · @d+9", "Avv. Riva", "no|Decide il cliente"], ["Marino c/ Banca Esempio", "RG 1187/2025 · Trib. Napoli", "Bancario", "Udienza · @d+1", "Avv. Mauri", "acc|In corso"], ["Ditta Neri c/ Fornitore", "RG 9044/2022 · Trib. Nola", "Recupero crediti", "Memoria 183 · @d+6", "Avv. Riva", "acc|In corso"], ["Edil Esempio srl", "Stragiudiziale", "Contratti", "Revisione · oggi", "Avv. Riva", "acc|In corso"], ["Successione Russo", "Stragiudiziale", "Successioni", "Firma mandato · oggi", "Avv. Mauri", "info|Nuovo"], ["Serra c/ Logistica Sud srl", "RG 512/2026 · Trib. Lavoro", "Lavoro", "Ricorso ex art. 414 · @d+14", "Avv. Riva", "info|Nuovo"]] },
        { t: "avanz", w: "m", h: "A che punto sono le cause principali", r: [["Ferri c/ Condominio Aurora", 85, "trattenuta in decisione"], ["Ditta Neri c/ Fornitore", 60, "istruttoria · testimoni sentiti"], ["Bianchi c/ Assicurazioni", 45, "fase delle memorie · CTU fatta"], ["Marino c/ Banca Esempio", 30, "prima udienza fatta"]] },
        { t: "ia", w: "m", h: "Riassunto del fascicolo con IA (esempio)", p: "Bianchi c/ Assicurazioni: 47 documenti. Sinistro del 14/03/2025, responsabilità contestata al 50%, CTU favorevole sul danno (18.400 €). Punto debole: un solo testimone.", a: ["Leggi il riassunto"], bozza: "Bianchi c/ Assicurazioni Esempio · sintesi (esempio)\n1. Sinistro del 14/03/2025, incrocio di via Roma\n2. CTU: danno 18.400 €, nesso causale confermato\n3. Controparte: concorso di colpa al 50%\n4. Da rafforzare: un solo testimone\nIl riassunto va sempre verificato sugli atti." }] },

      { id: "udienze", nome: "Udienze", ic: "cal", b: [
        { t: "agenda", w: "f", h: "Udienze di domani, per ufficio giudiziario", ris: ["Trib. Napoli", "Trib. Nola", "Giudice di pace", "Corte d'appello"], da: 8, a: 14, ev: [
          [0, 9, 1, "Marino c/ Banca", "sez. IV · aula 14", "acc"], [0, 11, 1, "Pace c/ Pace", "sez. I famiglia", ""],
          [1, 10, 1.5, "Ditta Neri c/ Fornitore", "testimoni · Avv. Riva", "wait"],
          [2, 9, 1, "Cuomo c/ Telefonia", "sanzione · sostituto", "ok"], [2, 11.5, 1, "Condominio Pini", "decreto ingiuntivo", ""],
          [3, 12, 1, "Esposito c/ Assicuraz.", "trattazione scritta", "ok"]] },
        { t: "tab", w: "f", h: "Udienze dei prossimi 30 giorni", filtro: true, esporta: "udienze.csv", c: ["Data", "Ufficio", "Pratica", "RG", "Attività", "Stato"],
          r: [["@d+1", "Trib. Napoli · sez. IV", "Marino c/ Banca Esempio", "1187/2025", "Prima comparizione", "wait|Nota spese mancante"], ["@d+1", "Trib. Nola", "Ditta Neri c/ Fornitore", "9044/2022", "Escussione testimoni", "acc|Pronta"], ["@d+1", "Corte d'appello Napoli", "Esposito c/ Assicurazioni", "3301/2025", "Trattazione scritta ex art. 127-ter", "ok|Note depositate"], ["@d+6", "Trib. Napoli · sez. II", "Bianchi c/ Assicurazioni", "6733/2025", "Ammissione prove", "|In agenda"], ["@d+13", "Giudice di pace Napoli", "Cuomo c/ Telefonia srl", "4410/2026", "Discussione", "info|Sostituto: Avv. Greco"], ["@d+22", "Trib. Napoli · Lavoro", "Serra c/ Logistica Sud srl", "512/2026", "Prima udienza", "|In agenda"], ["@d+28", "TAR Campania", "Gallo c/ Comune", "—", "Camera di consiglio", "no|Da confermare"]] },
        { t: "check", w: "m", h: "Prima di ogni udienza", r: [["Fascicolo telematico aggiornato", "fatto · scaricati gli ultimi verbali"], ["Nota spese pronta", "manca per Marino"], ["Delega di sostituzione firmata", "Cuomo c/ Telefonia"], ["Cliente avvisato dell'esito", "dopo l'udienza, dalla scheda"]] },
        { t: "torta", w: "m", h: "Udienze del mese per ufficio", u: "", centro: "Udienze", v: [["Trib. Napoli", 14], ["Trib. Nola", 5], ["Giudice di pace", 4], ["Corte d'appello", 2], ["TAR", 1]] }] },

      { id: "termini", nome: "Termini processuali", breve: "Termini", ic: "clock", b: [
        { t: "kpi", v: [["Termini aperti", "23", "su 17 fascicoli"], ["Entro 10 giorni", "4", "avviso già mandato"], ["Perentori", "9", "doppio controllo"], ["Calcolati con la sospensione feriale", "6", "1-31 agosto"]] },
        { t: "scad", w: "l", h: "Conto alla rovescia", r: [[3, "Memoria ex art. 171-ter n. 2", "Bianchi c/ Assicurazioni · RG 6733/2025", "wait|Bozza al 70%"], [6, "Memoria ex art. 183 c. 6 n. 2", "Ditta Neri c/ Fornitore · RG 9044/2022", "acc|In scrittura"], [9, "Appello al Consiglio di Stato · termine breve", "Gallo c/ Comune · notifica del 28/09", "no|Perentorio"], [14, "Deposito ricorso ex art. 414 c.p.c.", "Serra c/ Logistica Sud srl", "|Da iniziare"], [21, "Comparsa conclusionale", "Ferri c/ Condominio Aurora", "|Da iniziare"], [41, "Memoria di replica", "Ferri c/ Condominio Aurora", "|Da iniziare"]] },
        { t: "ia", w: "s", h: "Calcolo del termine (esempio)", p: "Sentenza Gallo c/ Comune notificata via PEC il 28/09. Il calcolo segna il termine breve tra 9 giorni. Avviso al cliente pronto: deve dire se vuole fare appello.", a: ["Apri l'avviso"], bozza: "Gentile sig. Gallo, la sentenza del TAR ci è stata notificata il 28 settembre. Per decidere se fare appello abbiamo pochi giorni: le propongo un incontro in studio entro venerdì. Avv. Riva\n\nIl calcolo è automatico: il termine va sempre verificato dall'avvocato." },
        { t: "tab", w: "f", h: "Registro dei termini", filtro: true, esporta: "termini.csv", c: ["Termine", "Pratica", "Decorre da", "Scade", "Avvisi", "Stato"], azione: { l: "Segna adempiuto", a: "ok|Adempiuto" },
          r: [["Memoria 171-ter n. 2", "Bianchi c/ Assicurazioni", "Decreto ex 171-bis", "@d+3", "a 10 e 3 giorni", "wait|In corso"], ["Memoria 183 c. 6 n. 2", "Ditta Neri c/ Fornitore", "Udienza del 25/09", "@d+6", "a 10 e 3 giorni", "acc|In scrittura"], ["Appello · termine breve", "Gallo c/ Comune", "Notifica PEC 28/09", "@d+9", "a 15, 7 e 2 giorni", "no|Perentorio"], ["Ricorso art. 414", "Serra c/ Logistica Sud", "Lettera di licenziamento", "@d+14", "a 15 e 5 giorni", "|Da iniziare"], ["Memoria 171-ter n. 1", "Bianchi c/ Assicurazioni", "Decreto ex 171-bis", "@d-27", "—", "ok|Adempiuto"]] }] },

      { id: "ore", nome: "Ore e parcelle", breve: "Ore", ic: "euro", b: [
        { t: "kpi", v: [["Ore registrate a novembre", "118", "94 fatturabili"], ["Ore non ancora fatturate", "41", "valore 7.380 €"], ["Preavvisi di parcella aperti", "5", "11.600 € in tutto"], ["Tariffa media oraria", "180 €", "da accordo con il cliente"]] },
        { t: "tab", w: "f", h: "Ore per pratica, novembre", filtro: true, esporta: "ore-novembre.csv", c: ["Pratica", "Attività", "Avvocato", "Ore", "Valore", "Stato"],
          imp: { cosa: "ore", es: [["Edil Esempio srl", "Revisione contratto", "Avv. Riva", "2,5", "450 €"]] },
          r: [["Bianchi c/ Assicurazioni", "Studio CTU e memoria 171-ter", "Avv. Mauri", "9,5", "1.710 €", "wait|Da fatturare"], ["Edil Esempio srl", "Revisione contratto d'appalto", "Avv. Riva", "7", "1.260 €", "wait|Da fatturare"], ["Ditta Neri c/ Fornitore", "Preparazione testimoni", "Avv. Riva", "5,5", "990 €", "acc|In preavviso"], ["Successione Russo", "Ricerca atti e consulenza", "Avv. Mauri", "4", "720 €", "wait|Da fatturare"], ["Ferri c/ Condominio Aurora", "Udienza e note", "Avv. Mauri", "3", "540 €", "ok|Fatturato"], ["Marco De Santis", "Prima consulenza", "Avv. Mauri", "1", "150 €", "ok|Fatturato"]] },
        { t: "tab", w: "f", h: "Preavvisi di parcella", filtro: true, esporta: "preavvisi.csv", c: ["Cliente", "Fase", "Importo", "Inviato", "Stato"], azione: { l: "Segna accettato", a: "ok|Accettato" },
          r: [["Ditta Neri", "Fase istruttoria", "3.100 €", "@d-10", "no|Nessuna risposta"], ["Lucia Bianchi", "Fase introduttiva e memorie", "2.400 €", "@d-4", "wait|In attesa"], ["Edil Esempio srl", "Consulenza contratti", "2.400 €", "@d-2", "wait|In attesa"], ["Famiglia Russo", "Fondo spese successione", "1.500 €", "oggi", "acc|Da inviare"], ["Antonio Gallo", "Giudizio d'appello", "2.200 €", "@d-1", "wait|In attesa"]] },
        { t: "ia", w: "s", h: "Preavviso dalle ore registrate (esempio)", p: "Bianchi c/ Assicurazioni: 9,5 ore a novembre e la fase delle memorie quasi chiusa. Bozza di preavviso pronta con il dettaglio delle attività.", a: ["Apri la bozza"], bozza: "Preavviso di parcella · Lucia Bianchi\nFase: memorie ex art. 171-ter\nAttività: studio della CTU (3 h), memoria n. 1 (2,5 h), memoria n. 2 (4 h)\nTotale: 9,5 ore · 1.710 € + spese generali e accessori\nImporti di esempio: la parcella la decide l'avvocato." },
        { t: "avanz", w: "l", h: "Ore usate sul preventivo concordato", r: [["Edil Esempio srl · contratti", 88, "22 ore su 25"], ["Bianchi c/ Assicurazioni", 61, "34 ore su 56"], ["Successione Russo", 25, "4 ore su 16"]] }] },

      { id: "atti", nome: "Documenti e atti", breve: "Atti", ic: "folder", b: [
        { t: "tab", w: "f", h: "Atti e depositi telematici", filtro: true, esporta: "atti.csv", c: ["Atto", "Pratica", "Data", "Ricevute PEC", "Stato"], azione: { l: "Segna depositato", a: "ok|Depositato" },
          r: [["Memoria 171-ter n. 2", "Bianchi c/ Assicurazioni", "@d+3", "—", "wait|Da firmare"], ["Procura alle liti", "Successione Russo", "oggi", "—", "wait|Da firmare"], ["Note di trattazione scritta", "Esposito c/ Assicurazioni", "@d-2", "4 su 4 · accettato", "ok|Depositato"], ["Nota spese", "Marino c/ Banca", "@d+1", "—", "no|Mancante"], ["Ricorso per decreto ingiuntivo", "Condominio Pini", "@d-6", "3 su 4 · attesa cancelleria", "acc|In accettazione"], ["Atto di citazione", "Ditta Neri c/ Fornitore", "@d-400", "4 su 4 · accettato", "ok|Depositato"]] },
        { t: "check", w: "s", h: "Da firmare oggi", r: [["Memoria Bianchi", "firma digitale PAdES"], ["Procura Russo", "in studio alle 17:30"], ["Lettera di diffida", "Ditta Neri"]] },
        { t: "celle", w: "l", h: "Archivio per cliente", stati: ["ok|Completo", "wait|Da integrare", "no|Mancano atti"], r: [["Lucia Bianchi", "ok|Completo", "47 documenti"], ["Condominio Aurora", "ok|Completo", "controparte"], ["Antonio Gallo", "wait|Da integrare", "manca la delibera"], ["Edil Esempio srl", "ok|Completo", "contratto v3"], ["Famiglia Russo", "no|Mancano atti", "certificato di morte"], ["Franco Marino", "wait|Da integrare", "estratti conto"]] },
        { t: "ia", w: "s", h: "Bozza dell'atto (esempio)", p: "Dal modello dello studio e dai dati del fascicolo: bozza di ricorso per decreto ingiuntivo per la Ditta Neri, con l'elenco delle fatture non pagate.", a: ["Apri la bozza"], bozza: "Ricorso per decreto ingiuntivo · Ditta Neri\nCredito: 12.480 € · 6 fatture (elenco allegato)\nProva scritta: fatture ed estratto autentico delle scritture\nRichiesta: provvisoria esecuzione\nBozza da rivedere e completare dall'avvocato prima del deposito." }] },

      { id: "clienti", nome: "Clienti", ic: "people", crm: true }
    ],
    crm: {
      nome: "Clienti", sing: "cliente", plur: "clienti", nomeCol: "Cliente",
      fasi: ["Primo contatto", "Consulenza", "Mandato firmato", "In causa", "Chiuso"], toni: ["info", "wait", "acc", "ok", ""],
      campi: [{ k: "materia", l: "Materia", alias: ["pratica", "oggetto"] }, { k: "conflitto", l: "Conflitto di interessi", alias: ["conflitti"] }],
      dati: [
        { nome: "Lucia Bianchi", tel: "333 220 1874", email: "lucia.bianchi@example.it", fase: "In causa", ultimo: 1, materia: "RC auto", conflitto: "Controllato", note: ["Aggiornata sulla CTU", "Preavviso di parcella inviato"] },
        { nome: "Marco De Santis", tel: "347 551 0912", email: "desantis@example.it", fase: "Consulenza", ultimo: 0, materia: "Recupero crediti", conflitto: "Controllato", note: ["Fatture non pagate per 12.000 €"] },
        { nome: "Edil Esempio srl", tel: "081 555 0199", email: "legale@edilesempio.example", fase: "Mandato firmato", ultimo: 0, materia: "Contratti", conflitto: "Controllato", note: [] },
        { nome: "Antonio Gallo", tel: "320 118 4467", email: "a.gallo@example.it", fase: "In causa", ultimo: 6, materia: "Amministrativo", conflitto: "Controllato", note: ["Decidere entro 9 giorni se fare appello"] },
        { nome: "Famiglia Russo", tel: "349 773 2051", email: "russo.famiglia@example.it", fase: "Mandato firmato", ultimo: 2, materia: "Successioni", conflitto: "Controllato", note: [] },
        { nome: "Franco Marino", tel: "338 640 9922", email: "f.marino@example.it", fase: "In causa", ultimo: 3, materia: "Bancario", conflitto: "Controllato", note: [] },
        { nome: "Giulia Serra", tel: "331 902 7745", email: "giulia.serra@example.it", fase: "Mandato firmato", ultimo: 1, materia: "Lavoro", conflitto: "Controllato", note: ["Licenziamento: ricorso da depositare"] },
        { nome: "Carla Pace", tel: "333 404 1212", email: "carla.pace@example.it", fase: "Primo contatto", ultimo: 0, materia: "Famiglia", conflitto: "Da controllare", note: ["Chiede un appuntamento per la separazione"] },
        { nome: "Ditta Neri", tel: "081 555 7720", email: "neri@ditta.example", fase: "In causa", ultimo: 10, materia: "Recupero crediti", conflitto: "Controllato", note: ["Preavviso senza risposta da 10 giorni"] }
      ],
      esempio: [["Nome", "Telefono", "Email", "Materia", "Fase", "Note"], ["Officine Riva srl", "081 555 3030", "riva@officine.example", "Contratti", "Consulenza", ""], ["Luca Testa", "347 606 5656", "luca.testa@example.it", "Lavoro", "Primo contatto", ""], ["Condominio Pini", "081 555 7878", "pini@condominio.example", "Condominio", "Mandato firmato", "Infiltrazioni"]]
    },
    incassi: {
      base: 18900, voci: [["Lucia Bianchi", "Acconto fase istruttoria", 1800, -20, "no"], ["Edil Esempio srl", "Consulenza contratti", 2400, -6, "wait"], ["Famiglia Russo", "Fondo spese successione", 1500, 3, "wait"], ["Franco Marino", "Acconto causa", 2000, -2, "ok"], ["Ditta Neri", "Fase istruttoria", 3100, -10, "no"], ["Marco De Santis", "Prima consulenza", 150, 0, "ok"], ["Antonio Gallo", "Giudizio d'appello", 2200, 14, "wait"], ["Condominio Pini", "Contributo unificato e spese", 380, 5, "wait"]],
      mesi: mesi,
      pd: [["Parcelle incassate oltre 60 giorni (%)", 46, 20, "acconti per fase e promemoria"], ["Termini segnati solo sull'agenda di carta", 100, 0, "registro dei termini condiviso"], ["Ore lavorate e non fatturate (%)", 18, 5, "ore registrate per pratica"]],
      ia: { h: "Sollecito cortese (esempio)", p: "Ditta Neri: preavviso di 3.100 € senza risposta da 10 giorni. Bozza di messaggio con il dettaglio delle attività svolte.", a: ["Apri la bozza"], bozza: "Gentile cliente, le inviamo il riepilogo delle attività svolte nella fase istruttoria e il preavviso di parcella di 3.100 €. Restiamo a disposizione per qualsiasi chiarimento. Studio Legale Esempio." }
    },
    andamento: {
      fine: "2026-10",
      serie: [
        { nome: "Fatturato", u: "€", v: fatt },
        { nome: "Ore fatturate", u: "ore", v: [164, 149, 148, 159, 164, 152, 168, 160, 155, 68, 174, 166, 167, 153, 157, 162, 173, 162, 169, 175, 157, 70, 177, 170] },
        { nome: "Nuovi mandati", u: "", v: [2, 1, 2, 2, 3, 2, 2, 1, 2, 0, 3, 2, 2, 2, 1, 2, 3, 2, 2, 3, 2, 0, 3, 2] },
        { nome: "Giorni medi d'incasso", u: "giorni", media: true, meglio: "giu", v: [74, 71, 78, 69, 72, 70, 66, 68, 71, 80, 65, 63, 61, 58, 60, 52, 49, 47, 45, 44, 42, 50, 41, 39] }
      ],
      pila: { h: "Fatturato per materia", nomi: ["Civile", "Lavoro", "Famiglia", "Recupero crediti", "Aziende"], v: pila },
      imbuto: { h: "Dalla richiesta al mandato", v: [["Richieste arrivate", 84], ["Consulenze fatte", 52], ["Preventivi accettati", 31], ["Mandati firmati", 23]] },
      extra: [
        { t: "torta", w: "m", h: "Come si sono chiuse le pratiche, ultimi 12 mesi", u: "", centro: "Pratiche", v: [["Accordo o transazione", 19], ["Sentenza favorevole", 12], ["Recupero riuscito", 7], ["Sentenza sfavorevole", 4], ["Rinuncia del cliente", 2]] },
        { t: "colonne", w: "m", h: "Udienze per mese, ultimi 6 mesi", u: "", esporta: "udienze-per-mese.csv", x: ["mag", "giu", "lug", "ago", "set", "ott"], s: [{ n: "Udienze", v: [24, 27, 19, 0, 22, 29] }] }
      ]
    }
  };
})();
