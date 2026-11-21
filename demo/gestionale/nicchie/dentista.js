/* Gestionale dimostrativo Noxford · nicchia "dentista". Dati inventati: nomi, importi, appuntamenti, cure.
   Nessun dato sanitario vero. Formato dei blocchi e della base comune: nicchie/LEGGIMI-blocchi.md
   Questo file definisce solo window.NICCHIE.dentista: non toccare gli altri file della cartella. */
window.NICCHIE = window.NICCHIE || {};
window.NICCHIE.dentista = {
  nome: "Studio Dentistico Esempio", settore: "Studio dentistico", cerca: "Cerca pazienti, piani di cura", sigla: "SD", tinta: "#2672B0", utente: "MR",
  foto: ["oggi", "poltrone", "piani", "andamento"],
  viste: [
    { id: "oggi", nome: "Oggi", ic: "home", b: [
      { t: "kpi", v: [["Pazienti oggi", "16", "2 prime visite"], ["Ore libere in agenda", "5", "igiene libera dalle 16"], ["Preventivi da consegnare", "2", "Pace e Fois"], ["Dal laboratorio", "2 rientri", "1 lavoro in ritardo"]] },
      { t: "lista", w: "l", h: "Prossimi appuntamenti", r: [
        ["10:00", "Carla Fiore", "Devitalizzazione 36 · Poltrona 1 · Dott.ssa Neri", "acc|In poltrona"],
        ["10:00", "Rita Moro", "Igiene · Igienista Pinna", "acc|In poltrona"],
        ["11:00", "Franco Melis", "Consegna ponte · Poltrona 2 · Dott. Vitale", "|In sala d'attesa"],
        ["11:00", "Elisa Riva", "Igiene e sbiancamento · Igienista Pinna", "|Confermato"],
        ["11:30", "Leo Marras", "Attivazione espansore · Poltrona 3", "|Confermato"],
        ["12:00", "Luigi Pace", "Prima visita · Poltrona 1", "info|Prima visita"],
        ["14:30", "Bruno Serra", "Impianto 14 · Poltrona 2 · serve la dima", "no|Manca la dima"],
        ["15:00", "Ugo Ferri", "Prova corona 46 · Poltrona 1", "|Confermato"],
        ["15:00", "Sara Testa", "Igiene, dal richiamo · Igienista Pinna", "|Confermato"],
        ["16:00", "Giada Marchi", "Allineatori, fase 2 · Poltrona 3", "|Confermato"]] },
      { t: "ia", w: "s", h: "Riepilogo del giorno", p: "16 pazienti. La dima di Bruno Serra non è ancora rientrata e l'impianto è alle 14:30: va chiamato il laboratorio entro le 11. L'igiene è libera dalle 16: ci sono 6 pazienti in lista d'attesa.", a: ["Scrivi al laboratorio", "Proponi lo spazio"], bozza: "Buongiorno, è Studio Dentistico Esempio. La dima chirurgica di Bruno Serra doveva rientrare ieri e l'intervento è oggi alle 14:30. Riuscite a mandarla entro le 13? Grazie." },
      { t: "check", w: "m", h: "Promemoria", r: [["Test autoclave del mattino", "fatto · alle 8:10"], ["Consegnare il preventivo a Luigi Pace", "dopo la prima visita"], ["Preventivo apparecchio per Bianca Fois", "da mandare ai genitori"], ["Firmare i consensi di Bruno Serra", "prima dell'impianto"]] },
      { t: "colonne", w: "m", h: "Ore libere in agenda, questa settimana", u: "ore", x: ["lun", "mar", "mer", "gio", "ven"], s: [{ n: "Ore libere", v: [2, 5, 3.5, 6, 1.5] }] }] },
    { id: "poltrone", nome: "Poltrone", ic: "chair", b: [
      { t: "kpi", v: [["Occupazione oggi", "81%", "su 4 postazioni"], ["Ore libere", "5", "3 all'igiene"], ["Lista d'attesa", "6", "pazienti pronti ad anticipare"]] },
      { t: "agenda", w: "f", h: "Agenda per poltrona, oggi", ris: ["Poltrona 1 · Dott.ssa Neri", "Poltrona 2 · Dott. Vitale", "Poltrona 3 · Dott.ssa Conti", "Igiene · Igienista Pinna"], da: 9, a: 18,
        ev: [[0, 9, 1, "Anna Russo", "Otturazione 26", "ok"], [0, 10, 1.5, "Carla Fiore", "Devitalizzazione 36", "acc"], [0, 12, .5, "Luigi Pace", "Prima visita", ""], [0, 15, 1, "Ugo Ferri", "Prova corona 46", ""], [0, 16.5, 1, "Nadia Riva", "Estrazione 48", ""],
          [1, 9, 1.5, "Tommaso Gentile", "Impianto, 2ª fase", "ok"], [1, 11, 1, "Franco Melis", "Consegna ponte", "acc"], [1, 14.5, 1.5, "Bruno Serra", "Impianto 14", "wait"],
          [2, 9.5, .5, "Pietro Sala", "Controllo apparecchio", "ok"], [2, 10, .5, "Bianca Fois", "Prima visita orto", "ok"], [2, 11.5, .5, "Leo Marras", "Espansore", ""], [2, 16, .5, "Giada Marchi", "Allineatori", ""],
          [3, 9, 1, "Marco Bellini", "Igiene", "ok"], [3, 10, 1, "Rita Moro", "Igiene", "acc"], [3, 11, 1, "Elisa Riva", "Igiene e sbiancamento", ""], [3, 15, 1, "Sara Testa", "Igiene · richiamo", ""]] },
      { t: "celle", w: "l", h: "Postazioni adesso", stati: ["ok|Libera", "acc|Occupata", "wait|Da sanificare"], r: [["Poltrona 1", "acc|Occupata", "Carla Fiore · fino 11:30"], ["Poltrona 2", "wait|Da sanificare", "pronta alle 10:50"], ["Poltrona 3", "ok|Libera", "prossimo alle 11:30"], ["Igiene", "acc|Occupata", "Rita Moro · fino 11:00"]] },
      { t: "ia", w: "s", h: "Riempire i buchi", p: "Igiene libera dalle 16 alle 18. Irene Costa e Lucia Deiana hanno detto che possono il pomeriggio: un messaggio a entrambe, chi risponde prima prende il posto.", a: ["Prepara il messaggio"], bozza: "Buongiorno, si è liberato un posto oggi alle 16:00 per la sua igiene. Le va bene? Risponda sì a questo messaggio e lo fissiamo. Studio Dentistico Esempio." },
      { t: "tab", w: "f", h: "Lista d'attesa", filtro: true, c: ["Paziente", "Cura", "Quando può", "Medico", "Stato"], azione: { l: "Proponi spazio", a: "acc|Proposto" },
        r: [["Irene Costa", "Igiene", "pomeriggio", "Igienista Pinna", "wait|In attesa"], ["Davide Leone", "Controllo", "dopo le 16", "Dott.ssa Neri", "wait|In attesa"], ["Paola Neri", "Igiene", "qualsiasi ora", "Igienista Pinna", "acc|Proposto"], ["Mario Pinna", "Controllo impianto", "martedì", "Dott. Vitale", "wait|In attesa"], ["Lucia Deiana", "Igiene", "dopo le 17", "Igienista Pinna", "wait|In attesa"], ["Gianni Loi", "Controllo orto", "mattina", "Dott.ssa Conti", "ok|Spostato"]] }] },
    { id: "piani", nome: "Piani e preventivi", breve: "Piani", ic: "doc", b: [
      { t: "kpi", v: [["In attesa di risposta", "3", "6.880 €"], ["Accettati a novembre", "5", "6.320 €"], ["Preventivi accettati", "69%", "ultimi 12 mesi", "su"], ["Da incassare a rate", "12.600 €", "su 9 piani"]] },
      { t: "tab", w: "f", h: "Preventivi", filtro: true, c: ["Paziente", "Cura", "Importo", "Consegnato", "Stato"], azione: { l: "Segna accettato", a: "ok|Accettato" }, esporta: "preventivi.csv",
        r: [["Luigi Pace", "Otturazioni 15 e 24, igiene", "340 €", "oggi", "wait|Da consegnare"], ["Bianca Fois", "Apparecchio fisso, 24 mesi", "3.600 €", "oggi", "wait|Da consegnare"], ["Nadia Riva", "Estrazione 48 e impianto 46", "2.900 €", "@d-6", "acc|In attesa"], ["Greta Usai", "Allineatori trasparenti", "3.200 €", "@d-9", "acc|In attesa"], ["Ugo Ferri", "Corona in zirconia 46", "780 €", "@d-18", "no|Da richiamare"], ["Franco Melis", "Ponte di 3 elementi", "1.950 €", "@d-30", "ok|Accettato"], ["Ivo Sanna", "Bite notturno", "420 €", "@d-3", "ok|Accettato"]] },
      { t: "ia", w: "s", h: "Bozza di preventivo", p: "Luigi Pace: due otturazioni e igiene, 340 € in due sedute. Testo pronto per email, da rileggere prima dell'invio.", a: ["Apri la bozza"], bozza: "Gentile Luigi, come visto in visita le proponiamo: igiene professionale (80 €) e due otturazioni (130 € l'una), in due sedute. Totale 340 €. Può confermare rispondendo a questa email. Studio Dentistico Esempio." },
      { t: "avanz", w: "s", h: "Piani di cura in corso", r: [["Tommaso Gentile · Impianto", 60, "3 sedute su 5 · pagati 2.400 € di 4.000 €"], ["Carla Fiore · Devitalizzazione e corona", 40, "2 sedute su 5 · rate mensili"], ["Pietro Sala · Apparecchio", 35, "mese 7 di 20"], ["Franco Melis · Ponte", 80, "consegna oggi"], ["Leo Marras · Espansore", 20, "mese 3 di 18"]] },
      { t: "colonne", w: "s", h: "Preventivi consegnati e accettati", u: "", x: ["mag", "giu", "lug", "ago", "set", "ott"], s: [{ n: "Consegnati", v: [15, 14, 16, 7, 17, 19], c: "p" }, { n: "Accettati", v: [10, 9, 12, 5, 12, 13], c: "t" }] },
      { t: "tab", w: "f", h: "Rate dei piani", filtro: true, c: ["Paziente", "Piano", "Rata", "Scadenza", "Stato"], azione: { l: "Segna pagata", a: "ok|Pagata" }, esporta: "rate-piani.csv",
        r: [["Tommaso Gentile", "Impianto · 3 di 5", "800 €", "@d-4", "no|Scaduta"], ["Carla Fiore", "Endo e corona · 2 di 4", "250 €", "@d+2", "wait|In arrivo"], ["Pietro Sala", "Apparecchio · 8 di 20", "180 €", "@d-1", "ok|Pagata"], ["Franco Melis", "Ponte · 1 di 3", "650 €", "@d+10", "wait|In arrivo"], ["Leo Marras", "Espansore · 3 di 18", "150 €", "@d+13", "wait|In arrivo"]] }] },
    { id: "pazienti", nome: "Pazienti", ic: "people", crm: true },
    { id: "richiami", nome: "Richiami e igiene", breve: "Richiami", ic: "phone", b: [
      { t: "kpi", v: [["Richiami scaduti", "22", "igiene oltre i 6 mesi"], ["Da fare entro 30 giorni", "38", ""], ["Tornati dopo il richiamo", "65%", "ultimi 6 mesi", "su"]] },
      { t: "tab", w: "f", h: "Richiami", filtro: true, c: ["Paziente", "Motivo", "Ultima visita", "Canale", "Stato"], azione: { l: "Segna contattato", a: "acc|Contattato" }, esporta: "richiami.csv",
        imp: { cosa: "richiami", es: [["Rita Moro", "Igiene semestrale", "14 apr", "WhatsApp"], ["Ugo Ferri", "Controllo annuale", "2 feb", "SMS"]] },
        r: [["Sara Testa", "Igiene semestrale", "12 mar", "WhatsApp", "ok|Prenotato"], ["Davide Leone", "Controllo annuale", "2 apr", "SMS", "wait|Da contattare"], ["Paola Neri", "Igiene semestrale", "20 apr", "WhatsApp", "acc|Contattato"], ["Irene Costa", "Igiene semestrale", "11 mag", "Email", "wait|Da contattare"], ["Mario Pinna", "Controllo impianto", "nov 2025", "Telefono", "no|Secondo avviso"], ["Lucia Deiana", "Igiene semestrale", "28 apr", "WhatsApp", "wait|Da contattare"], ["Gianni Loi", "Controllo ortodontico", "3 giu", "SMS", "acc|Contattato"]] },
      { t: "nota", w: "s", h: "Come partono i richiami", r: ["Igiene: avviso dopo 6 mesi dall'ultima seduta.", "Impianti: controllo ogni 12 mesi.", "Senza risposta dopo 15 giorni parte il secondo avviso.", "Solo a chi ha dato il consenso ai promemoria."] },
      { t: "colonne", w: "s", h: "Richiami mandati e visite prenotate", u: "", x: ["mag", "giu", "lug", "ago", "set", "ott"], s: [{ n: "Mandati", v: [42, 38, 35, 20, 51, 48], c: "p" }, { n: "Prenotati", v: [25, 24, 22, 11, 33, 31], c: "t" }] },
      { t: "ia", w: "s", h: "Messaggio di richiamo", p: "Per i 22 richiami scaduti: un messaggio breve con due orari liberi già scelti dall'agenda, così il paziente risponde con un numero.", a: ["Apri la bozza"], bozza: "Buongiorno Davide, è passato un anno dal suo ultimo controllo. Abbiamo libero giovedì alle 16:30 o venerdì alle 9:00: risponda 1 o 2 e lo fissiamo. Studio Dentistico Esempio." }] },
    { id: "magazzino", nome: "Magazzino e scadenze", breve: "Magazzino", ic: "box", b: [
      { t: "kpi", v: [["Sotto scorta", "4", "da ordinare"], ["In scadenza", "3", "entro 60 giorni"], ["Ordini in arrivo", "2", "1.180 €"], ["Spesa materiali", "2.640 €", "a novembre"]] },
      { t: "tab", w: "f", h: "Materiali", filtro: true, c: ["Materiale", "Scorta", "Minimo", "Scadenza", "Stato"], azione: { l: "Ordina", a: "acc|Ordinato" }, esporta: "materiali.csv",
        imp: { cosa: "materiali", es: [["Guanti nitrile L", "8 scatole", "6", "—"], ["Fili di sutura", "40", "20", "giu 2027"]] },
        r: [["Composito A2, siringhe", "6", "10", "mar 2027", "no|Sotto scorta"], ["Anestetico, tubofiale", "48", "100", "@d+40", "no|Sotto scorta"], ["Guanti nitrile M", "9 scatole", "10", "—", "no|Sotto scorta"], ["Cemento provvisorio", "3", "4", "@d+55", "no|Sotto scorta"], ["Materiale da impronta", "5", "4", "@d+25", "wait|Scade presto"], ["Frese diamantate", "34", "20", "—", "ok|Disponibile"], ["Kit monouso igiene", "120", "80", "—", "ok|Disponibile"], ["Buste per sterilizzare", "1.400", "500", "—", "ok|Disponibile"]] },
      { t: "scad", w: "s", h: "Controlli dello studio", r: [[-3, "Estintori, controllo semestrale", "manutentore", "no|In ritardo"], [0, "Test autoclave", "ogni mattina, sul registro", "ok|Fatto"], [2, "Controllo mensile sterilizzatrice", "tecnico interno", "wait|Da fare"], [9, "Ritiro rifiuti speciali", "ditta autorizzata", "|Prenotato"], [23, "Manutenzione compressore", "ogni 6 mesi", "|Prenotato"], [41, "Verifica apparecchi radiologici", "esperto qualificato", "wait|Da fissare"]] },
      { t: "tab", w: "l", h: "Ordini ai fornitori", filtro: true, c: ["Ordine", "Fornitore", "Importo", "Consegna", "Stato"], esporta: "ordini-materiali.csv",
        r: [["N. 118 · kit igiene e buste", "Deposito Dentale Esempio", "520 €", "@d+1", "acc|In arrivo"], ["N. 117 · frese e lucidanti", "Forniture Studio Esempio", "660 €", "@d+2", "acc|In arrivo"], ["N. 116 · anestetico", "Deposito Dentale Esempio", "390 €", "@d-9", "ok|Consegnato"], ["N. 115 · guanti e mascherine", "Forniture Studio Esempio", "280 €", "@d-16", "ok|Consegnato"]] }] },
    { id: "laboratorio", nome: "Laboratorio", breve: "Lab", ic: "truck", b: [
      { t: "kpi", v: [["Lavori fuori studio", "8", "2 laboratori"], ["Rientrano oggi", "2", "Ferri e Marchi"], ["In ritardo", "1", "dima di Bruno Serra"], ["Costo del mese", "3.420 €", "lavori di laboratorio"]] },
      { t: "tab", w: "f", h: "Lavori protesici", filtro: true, c: ["Paziente", "Lavoro", "Laboratorio", "Uscito", "Rientro", "Stato"], azione: { l: "Segna rientrato", a: "ok|Rientrato" }, esporta: "lavori-laboratorio.csv",
        r: [["Bruno Serra", "Dima chirurgica", "Lab. Esempio Nord", "@d-6", "@d-1", "no|In ritardo"], ["Ugo Ferri", "Corona in zirconia 46", "Lab. Esempio Nord", "@d-8", "oggi", "wait|Rientra oggi"], ["Giada Marchi", "Allineatori, fase 2", "Lab. Esempio Sud", "@d-14", "oggi", "wait|Rientra oggi"], ["Franco Melis", "Ponte di 3 elementi", "Lab. Esempio Nord", "@d-12", "@d-1", "ok|Rientrato"], ["Tommaso Gentile", "Corona su impianto 36", "Lab. Esempio Sud", "@d-10", "@d+4", "acc|In lavorazione"], ["Ivo Sanna", "Bite notturno", "Lab. Esempio Nord", "@d-3", "@d+5", "acc|In lavorazione"], ["Leo Marras", "Espansore palatale", "Lab. Esempio Sud", "@d-5", "@d+6", "acc|In lavorazione"], ["Pietro Sala", "Placca di contenzione", "Lab. Esempio Sud", "@d-2", "@d+9", "info|Impronta spedita"], ["Carla Fiore", "Corona provvisoria 36", "Lab. Esempio Nord", "@d-1", "@d+3", "info|Impronta spedita"]] },
      { t: "ia", w: "s", h: "Sollecito al laboratorio", p: "La dima di Bruno Serra doveva rientrare ieri e l'impianto è oggi alle 14:30. Messaggio pronto per il Lab. Esempio Nord.", a: ["Apri la bozza"], bozza: "Buongiorno, è Studio Dentistico Esempio. La dima chirurgica di Bruno Serra (uscita 6 giorni fa) doveva rientrare ieri: l'intervento è oggi alle 14:30. Riuscite a consegnarla entro le 13? Grazie." },
      { t: "check", w: "s", h: "Prima di spedire un'impronta", r: [["Impronta disinfettata", "fatto · sul registro"], ["Colore e note sulla scheda", "scala colori dello studio"], ["Scheda di lavoro firmata dal medico", ""], ["Ritiro del corriere prenotato", "entro le 17"]] },
      { t: "colonne", w: "s", h: "Costo laboratorio, ultimi 6 mesi", u: "€", x: ["mag", "giu", "lug", "ago", "set", "ott"], s: [{ n: "Costo laboratorio", v: [3100, 2900, 3600, 1500, 3800, 4100] }] }] },
    { id: "incassi", nome: "Incassi", ic: "euro" },
    { id: "andamento", nome: "Andamento", ic: "chart" }
  ],
  crm: {
    nome: "Pazienti", sing: "paziente", plur: "pazienti", nomeCol: "Paziente",
    fasi: ["Nuovo", "Prima visita", "In cura", "Richiamo", "In regola"], toni: ["info", "wait", "acc", "no", "ok"],
    campi: [{ k: "cura", l: "Cura", alias: ["trattamento", "terapia"] }, { k: "medico", l: "Medico", alias: ["dottore", "dentista"] }],
    dati: [
      { nome: "Marco Bellini", tel: "333 412 0098", email: "m.bellini@example.it", fase: "In regola", ultimo: 0, cura: "Igiene", medico: "Igienista Pinna", note: ["Prossima igiene tra 6 mesi"] },
      { nome: "Anna Russo", tel: "347 098 4411", email: "anna.russo@example.it", fase: "In cura", ultimo: 0, cura: "Otturazioni", medico: "Dott.ssa Neri", note: ["Manca un'ultima seduta"] },
      { nome: "Carla Fiore", tel: "320 771 2290", email: "carla.fiore@example.it", fase: "In cura", ultimo: 0, cura: "Devitalizzazione e corona", medico: "Dott.ssa Neri", note: ["Paga a rate mensili"] },
      { nome: "Luigi Pace", tel: "349 230 5512", email: "luigi.pace@example.it", fase: "Prima visita", ultimo: 0, cura: "Da preventivare", medico: "Dott.ssa Neri", note: ["Preventivo da consegnare oggi"] },
      { nome: "Tommaso Gentile", tel: "345 602 9931", email: "t.gentile@example.it", fase: "In cura", ultimo: 0, cura: "Impianto", medico: "Dott. Vitale", note: ["Rata 3 scaduta da 4 giorni"] },
      { nome: "Bruno Serra", tel: "331 204 7765", email: "bruno.serra@example.it", fase: "In cura", ultimo: 12, cura: "Impianto", medico: "Dott. Vitale", note: ["Intervento oggi alle 14:30"] },
      { nome: "Bianca Fois", tel: "338 555 6677", email: "fois.famiglia@example.it", fase: "Prima visita", ultimo: 0, cura: "Ortodonzia", medico: "Dott.ssa Conti", note: ["Minorenne: preventivo ai genitori"] },
      { nome: "Sara Testa", tel: "338 554 1803", email: "sara.testa@example.it", fase: "Richiamo", ultimo: 250, cura: "Igiene", medico: "Igienista Pinna", note: ["Prenotata dal richiamo"] },
      { nome: "Davide Leone", tel: "331 867 3307", email: "d.leone@example.it", fase: "Richiamo", ultimo: 230, cura: "Controllo", medico: "Dott.ssa Neri", note: [] },
      { nome: "Mario Pinna", tel: "328 900 1432", email: "mario.pinna@example.it", fase: "Richiamo", ultimo: 375, cura: "Controllo impianto", medico: "Dott. Vitale", note: ["Secondo avviso mandato"] },
      { nome: "Elisa Riva", tel: "329 145 7720", email: "elisa.riva@example.it", fase: "In regola", ultimo: 0, cura: "Igiene e sbiancamento", medico: "Igienista Pinna", note: [] },
      { nome: "Greta Usai", tel: "340 318 2276", email: "greta.usai@example.it", fase: "Nuovo", ultimo: 9, cura: "Allineatori", medico: "Dott.ssa Conti", note: ["Arrivata dal sito"] }
    ],
    esempio: [["Nome", "Telefono", "Email", "Cura", "Medico", "Fase", "Note"], ["Rita Moro", "333 111 2233", "rita.moro@example.it", "Igiene", "Igienista Pinna", "Richiamo", "Ultima igiene ad aprile"], ["Ugo Ferri", "347 222 3344", "ugo.ferri@example.it", "Corona", "Dott.ssa Neri", "In cura", ""], ["Nadia Riva", "320 333 4455", "nadia.riva@example.it", "Impianto", "Dott. Vitale", "Prima visita", "Aspetta il preventivo"], ["Ivo Sanna", "349 444 5566", "ivo.sanna@example.it", "Bite", "Dott.ssa Neri", "In regola", ""], ["Leo Marras", "338 666 7788", "marras.famiglia@example.it", "Ortodonzia", "Dott.ssa Conti", "In cura", "Minorenne"]]
  },
  incassi: {
    base: 18420, voci: [["Tommaso Gentile", "Impianto · rata 3 di 5", 800, -4, "no"], ["Carla Fiore", "Endo e corona · rata 2", 250, 2, "wait"], ["Anna Russo", "Otturazione", 130, 0, "ok"], ["Pietro Sala", "Apparecchio · rata 8", 180, -1, "ok"], ["Franco Melis", "Ponte · rata 1 di 3", 650, 10, "wait"], ["Marco Bellini", "Igiene", 80, 0, "ok"], ["Rita Moro", "Igiene", 80, 0, "wait"], ["Mario Pinna", "Controllo di ottobre", 60, -21, "no"]],
    mesi: [["giu", 16.2], ["lug", 17.8], ["ago", 9.4], ["set", 19.1], ["ott", 20.6], ["nov", 18.4]],
    pd: [["Appuntamenti saltati al mese", 13, 4, "promemoria WhatsApp il giorno prima"], ["Rate pagate in ritardo (%)", 30, 9, "avviso automatico alla scadenza"], ["Ore di poltrona vuote a settimana", 18, 7, "spazi liberi proposti alla lista d'attesa"]],
    ia: { h: "Promemoria rata", p: "Tommaso Gentile ha la rata 3 dell'impianto scaduta da 4 giorni ed è in studio oggi. Bozza di messaggio gentile.", a: ["Apri la bozza"], bozza: "Buongiorno Tommaso, le ricordiamo la terza rata del piano di cura (800 €). Se preferisce, può saldarla oggi in studio dopo la seduta. Grazie! Studio Dentistico Esempio" }
  },
  andamento: {
    fine: "2026-10",
    serie: [
      { nome: "Fatturato", u: "€", v: [16200, 13500, 14600, 15600, 16300, 16200, 16100, 15100, 16300, 8600, 17200, 18900, 16900, 14800, 15300, 16500, 18000, 17400, 18100, 16200, 17800, 9400, 19100, 20600] },
      { nome: "Prime visite", u: "", v: [18, 14, 19, 18, 20, 17, 19, 16, 20, 8, 22, 24, 20, 15, 21, 20, 21, 20, 20, 18, 22, 9, 24, 27] },
      { nome: "Occupazione poltrone", u: "%", media: true, v: [74, 70, 72, 75, 77, 76, 75, 73, 76, 48, 79, 81, 77, 71, 74, 77, 80, 79, 81, 78, 82, 52, 84, 86] },
      { nome: "Appuntamenti saltati", u: "", meglio: "giu", v: [14, 12, 13, 15, 12, 13, 14, 12, 13, 6, 14, 15, 13, 11, 12, 12, 10, 9, 8, 7, 6, 3, 5, 4] }
    ],
    pila: { h: "Fatturato per tipo di cura", nomi: ["Implantologia", "Conservativa", "Ortodonzia", "Igiene", "Protesi"], v: [
      [4900, 3800, 4000, 4500, 5100, 4500, 4700, 4500, 4600, 2600, 5200, 5800, 5300, 4700, 4500, 5400, 5700, 5500, 6000, 5400, 5600, 3200, 6600, 6900],
      [4800, 3800, 3900, 4300, 4200, 4500, 4300, 4000, 4400, 2200, 4600, 5100, 4500, 3800, 3800, 4200, 4500, 4700, 4600, 3800, 4700, 2400, 4600, 4800],
      [3300, 2900, 3100, 3300, 3600, 3300, 3200, 3000, 3500, 1800, 3700, 3800, 3600, 3000, 3100, 3400, 3700, 3700, 3900, 3300, 4000, 1900, 3800, 4300],
      [2300, 1900, 2000, 2200, 2400, 2200, 2300, 2100, 2400, 1200, 2300, 2600, 2300, 2200, 2100, 2200, 2300, 2400, 2400, 2200, 2600, 1300, 2700, 2900],
      [900, 1100, 1600, 1300, 1000, 1700, 1600, 1500, 1400, 800, 1400, 1600, 1200, 1100, 1800, 1300, 1800, 1100, 1200, 1500, 900, 600, 1400, 1700]
    ] },
    imbuto: { h: "Dalla prima visita al piano di cura", v: [["Prime visite", 237], ["Preventivi consegnati", 171], ["Piani accettati", 118]] },
    extra: [
      { t: "torta", w: "m", h: "Da dove arrivano i nuovi pazienti, ultimi 12 mesi", u: "", centro: "Prime visite", esporta: "provenienza-pazienti.csv", v: [["Passaparola", 104], ["Google", 63], ["Prenotazione dal sito", 34], ["Convenzioni", 22], ["Instagram", 14]] },
      { t: "colonne", w: "m", h: "Costo laboratorio sul fatturato protesi e impianti", u: "%", x: ["mag", "giu", "lug", "ago", "set", "ott"], s: [{ n: "Costo laboratorio", v: [43, 42, 55, 39, 48, 48] }] }
    ]
  }
};
