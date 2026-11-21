/* Gestionale dimostrativo Noxford · nicchia "estetica". Dati inventati: nomi, importi, appuntamenti, prodotti.
   Formato dei blocchi e della base comune: nicchie/LEGGIMI-blocchi.md
   Questo file definisce solo window.NICCHIE.estetica: non toccare gli altri file della cartella. */
window.NICCHIE = window.NICCHIE || {};
window.NICCHIE.estetica = {
  nome: "Centro Estetico Esempio", settore: "Centro estetico", cerca: "Cerca clienti, carnet, prodotti", sigla: "CE", tinta: "#9A5B82", utente: "SV",
  foto: ["oggi", "cabine", "carnet", "andamento"],
  viste: [
    { id: "oggi", nome: "Oggi", ic: "home", b: [
      { t: "kpi", v: [["Appuntamenti oggi", "19", "4 operatrici"], ["Incassato oggi", "640 €", "di cui 85 € di prodotti"], ["Carnet quasi finiti", "6", "rinnovo da proporre"], ["Clienti da richiamare", "15", "assenti da 60 giorni"]] },
      { t: "lista", w: "l", h: "Prossimi appuntamenti", r: [
        ["11:00", "Elena Rossi", "Massaggio drenante · Cabina 2 · Giulia", "acc|In cabina"],
        ["11:00", "Vera Sala", "Manicure · Mani e piedi · Noemi", "acc|In postazione"],
        ["11:30", "Paola Serra", "Laser viso · Cabina 3 · Martina", "|In arrivo"],
        ["12:00", "Silvia Bassi", "Prima seduta viso · Cabina 1 · Sofia", "info|Cliente nuova"],
        ["12:30", "Ines Cara", "Pedicure · Mani e piedi · Noemi", "|Confermato"],
        ["14:00", "Sara Longo", "Laser gambe · Cabina 3 · Martina", "|Confermato"],
        ["15:00", "Giorgia Fabbri", "Peeling · Cabina 1 · Sofia", "wait|Da confermare"],
        ["15:30", "Federica Neri", "Massaggio, carnet 3 di 5 · Cabina 2", "|Confermato"],
        ["16:30", "Sara Longo", "Pulizia viso, ultima del carnet · Cabina 1", "wait|Proporre rinnovo"]] },
      { t: "ia", w: "s", h: "Riepilogo del giorno", p: "19 appuntamenti. Sara Longo oggi fa l'ultima pulizia del carnet: è il momento giusto per proporre il rinnovo. Giorgia Fabbri non ha ancora confermato le 15:00.", a: ["Scrivi a Giorgia"], bozza: "Ciao Giorgia, ti aspettiamo oggi alle 15:00 per il peeling. Ci confermi con un sì? Se non riesci, dimmelo pure: spostiamo senza problemi. Centro Estetico Esempio" },
      { t: "colonne", w: "m", h: "Cabine occupate, questa settimana", u: "%", x: ["lun", "mar", "mer", "gio", "ven", "sab"], s: [{ n: "Occupazione", v: [62, 78, 71, 84, 92, 97] }] },
      { t: "check", w: "m", h: "Promemoria", r: [["Riordinare il gel per il laser", "ne resta 1 tanica"], ["Confermare le clienti di domani", "11 appuntamenti"], ["Foto prima e dopo di Chiara Monti", "solo con il suo consenso firmato"], ["Chiusura cassa", "fatto · ieri alle 19:40"]] }] },
    { id: "cabine", nome: "Cabine", ic: "grid", b: [
      { t: "kpi", v: [["Occupazione oggi", "78%", "4 postazioni"], ["Ore libere", "4,5", "Cabina 2 dalle 12"], ["Lista d'attesa", "4", "clienti pronte ad anticipare"]] },
      { t: "agenda", w: "f", h: "Cabine, oggi", ris: ["Cabina 1 · Viso · Sofia", "Cabina 2 · Corpo · Giulia", "Cabina 3 · Laser · Martina", "Mani e piedi · Noemi"], da: 9, a: 19,
        ev: [[0, 9, 1, "Laura Gatti", "Pulizia viso", "ok"], [0, 10.5, 1, "Ilaria Cossu", "Anti-età", "ok"], [0, 12, 1, "Silvia Bassi", "Prima seduta viso", ""], [0, 15, 1, "Giorgia Fabbri", "Peeling", "wait"], [0, 16.5, 1, "Sara Longo", "Pulizia viso 6/6", ""], [0, 18, .75, "Dora Pisu", "Sopracciglia", ""],
          [1, 9.5, 1, "Anna Pini", "Drenante 2/4", "ok"], [1, 11, 1, "Elena Rossi", "Massaggio drenante", "acc"], [1, 15.5, 1, "Federica Neri", "Massaggio 3/5", ""], [1, 17, 1, "Rosa Lai", "Decontratturante", ""],
          [2, 10, .75, "Chiara Monti", "Laser gambe", "ok"], [2, 11.5, .5, "Paola Serra", "Laser viso", ""], [2, 14, .75, "Sara Longo", "Laser gambe", ""], [2, 16, 1, "Lia Murgia", "Laser inguine", ""],
          [3, 9, 1, "Marta Villa", "Semipermanente", "ok"], [3, 11, 1, "Vera Sala", "Manicure", "acc"], [3, 12.5, 1, "Ines Cara", "Pedicure", ""], [3, 15, 1, "Nora Piras", "Ricostruzione", ""], [3, 17.5, 1, "Bea Contu", "Semipermanente piedi", ""]] },
      { t: "celle", w: "l", h: "Postazioni adesso", stati: ["ok|Libera", "acc|Occupata", "wait|In pulizia"], r: [["Cabina 1 · Viso", "ok|Libera", "prossima alle 12:00"], ["Cabina 2 · Corpo", "acc|Occupata", "Elena Rossi · fino 12:00"], ["Cabina 3 · Laser", "wait|In pulizia", "pronta alle 11:20"], ["Mani e piedi", "acc|Occupata", "Vera Sala · fino 12:00"]] },
      { t: "ia", w: "s", h: "Riempire la Cabina 2", p: "La Cabina 2 è libera dalle 12 alle 15:30. Rosa Lai ha chiesto un massaggio in pausa pranzo: proporle le 13:00 riempie un'ora e mezza.", a: ["Prepara il messaggio"], bozza: "Ciao Rosa, oggi si è liberato un posto alle 13:00 per il massaggio decontratturante con Giulia. Ti va? Rispondi sì e lo fissiamo. Centro Estetico Esempio" },
      { t: "tab", w: "f", h: "Lista d'attesa", filtro: true, c: ["Cliente", "Trattamento", "Quando può", "Operatrice", "Stato"], azione: { l: "Proponi spazio", a: "acc|Proposto" },
        r: [["Rosa Lai", "Massaggio decontratturante", "pausa pranzo", "Giulia", "wait|In attesa"], ["Dora Pisu", "Pulizia viso", "dopo le 17", "Sofia", "wait|In attesa"], ["Lia Murgia", "Laser gambe", "sabato", "Martina", "acc|Proposto"], ["Bea Contu", "Pedicure", "qualsiasi ora", "Noemi", "wait|In attesa"]] }] },
    { id: "carnet", nome: "Carnet e pacchetti", breve: "Carnet", ic: "card", b: [
      { t: "kpi", v: [["Carnet attivi", "48", "14 venduti a novembre", "su"], ["Sedute pagate da fare", "126", "4.980 € già incassati"], ["Rinnovi da proporre", "6", "carnet oltre l'80%"], ["In scadenza", "4", "entro 30 giorni"]] },
      { t: "avanz", w: "s", h: "Carnet quasi finiti", r: [["Sara Longo · 6 pulizie viso", 83, "5 usate · l'ultima oggi"], ["Elena Rossi · 10 sedute laser", 90, "9 usate · rinnovo con il 10%"], ["Ilaria Cossu · 8 anti-età", 88, "7 usate"], ["Chiara Monti · 10 laser gambe", 80, "8 usate"], ["Rosa Lai · 8 massaggi", 50, "4 usati · scade @d+70"]] },
      { t: "ia", w: "s", h: "Messaggio di rinnovo", p: "Sara Longo finisce oggi il carnet di pulizie viso. Testo da darle a voce o da mandare stasera.", a: ["Usa questo testo"], bozza: "Ciao Sara, oggi hai fatto l'ultima pulizia del carnet. Se rinnovi entro fine mese il nuovo carnet da 6 costa 260 € invece di 290 €. Vuoi che te lo prepariamo per la prossima volta? Centro Estetico Esempio" },
      { t: "colonne", w: "s", h: "Carnet venduti e rinnovati", u: "", x: ["giu", "lug", "ago", "set", "ott", "nov"], s: [{ n: "Nuovi", v: [8, 9, 4, 11, 10, 9], c: "t" }, { n: "Rinnovi", v: [3, 4, 1, 5, 5, 5], c: "p" }] },
      { t: "tab", w: "f", h: "Carnet attivi", filtro: true, c: ["Cliente", "Pacchetto", "Sedute", "Scade", "Stato"], azione: { l: "Segna rinnovato", a: "ok|Rinnovato" }, esporta: "carnet-attivi.csv",
        r: [["Sara Longo", "6 pulizie viso", "5 di 6", "@d+20", "wait|Da rinnovare"], ["Elena Rossi", "10 laser ascelle", "9 di 10", "@d+45", "wait|Da rinnovare"], ["Federica Neri", "5 massaggi", "2 di 5", "@d+60", "acc|In corso"], ["Anna Pini", "4 drenanti", "1 di 4", "@d+90", "acc|In corso"], ["Lia Murgia", "6 laser inguine", "1 di 6", "@d+12", "no|Scade presto"], ["Chiara Monti", "10 laser gambe", "8 di 10", "@d+110", "acc|In corso"]] },
      { t: "tab", w: "f", h: "Pacchetti in listino", filtro: true, c: ["Pacchetto", "Sedute", "Prezzo", "Venduti nel 2026", "Stato"], esporta: "listino-pacchetti.csv",
        imp: { cosa: "pacchetti", es: [["Pedicure curativo", "4", "150 €", "0"], ["Massaggio schiena", "5", "220 €", "0"]] },
        r: [["Laser gambe complete", "10", "690 €", "38", "ok|In vendita"], ["Pulizia viso profonda", "6", "290 €", "52", "ok|In vendita"], ["Massaggio drenante", "5", "260 €", "41", "ok|In vendita"], ["Laser ascelle", "10", "290 €", "29", "ok|In vendita"], ["Viso e collo anti-età", "8", "520 €", "12", "wait|Da rivedere"], ["Manicure semipermanente", "6", "180 €", "33", "ok|In vendita"]] }] },
    { id: "clienti", nome: "Clienti", ic: "people", crm: true },
    { id: "prodotti", nome: "Prodotti e magazzino", breve: "Prodotti", ic: "tag", b: [
      { t: "kpi", v: [["Venduto al banco", "1.180 €", "a novembre", "su"], ["Margine medio", "47%", "sui prodotti venduti"], ["Sotto scorta", "4", "da riordinare"], ["Usato in cabina", "230 €", "prodotti professionali"]] },
      { t: "tab", w: "f", h: "Prodotti", filtro: true, c: ["Prodotto", "Linea", "Prezzo", "Giacenza", "Stato"], azione: { l: "Riordina", a: "acc|Ordinato" }, esporta: "prodotti.csv",
        imp: { cosa: "prodotti", es: [["Maschera viso argilla 75 ml", "Viso", "24 €", "6"], ["Scrub corpo 250 ml", "Corpo", "28 €", "4"]] },
        r: [["Siero viso idratante 30 ml", "Viso", "39 €", "3", "no|Sotto scorta"], ["Crema notte rigenerante 50 ml", "Viso", "46 €", "8", "ok|Disponibile"], ["Solare viso SPF 50", "Viso", "29 €", "2", "no|Sotto scorta"], ["Olio corpo drenante 200 ml", "Corpo", "32 €", "7", "ok|Disponibile"], ["Gel lenitivo post-laser", "Laser", "22 €", "5", "ok|Disponibile"], ["Gel per laser 5 l (cabina)", "Laser", "uso interno", "1", "no|Sotto scorta"], ["Crema mani 75 ml", "Mani", "14 €", "12", "ok|Disponibile"], ["Base semipermanente", "Mani", "uso interno", "2", "no|Sotto scorta"]] },
      { t: "torta", w: "s", h: "Venduto al banco per linea, novembre", u: "€", centro: "Venduto", v: [["Viso", 560], ["Corpo", 290], ["Mani", 180], ["Laser", 150]] },
      { t: "ia", w: "s", h: "Chi sta finendo il prodotto", p: "9 clienti hanno comprato il siero viso tra 50 e 60 giorni fa: di solito dura due mesi. Si può ricordarlo a fine seduta, senza messaggi.", a: ["Mostra le 9 clienti"], bozza: "Elenco: Laura Gatti (oggi in cabina), Ilaria Cossu, Silvia Bassi, Paola Serra, Dora Pisu, Lia Murgia, Nora Piras, Bea Contu, Vera Sala. Tre di loro sono in agenda questa settimana." },
      { t: "nota", w: "s", h: "Come si riordina", r: ["Sotto il minimo il prodotto entra nella lista ordini.", "Gli ordini al fornitore partono il lunedì.", "I prodotti da cabina non si vendono: si scaricano a seduta."] },
      { t: "tab", w: "f", h: "Ultime vendite al banco", c: ["Ora", "Cliente", "Prodotto", "Operatrice", "Importo"], esporta: "vendite-banco.csv",
        r: [["10:20", "Laura Gatti", "Siero viso idratante", "Sofia", "39 €"], ["10:05", "Marta Villa", "Crema mani", "Noemi", "14 €"], ["ieri 18:40", "Chiara Monti", "Gel post-laser", "Martina", "22 €"], ["ieri 17:10", "Anna Pini", "Olio corpo drenante", "Giulia", "32 €"], ["ieri 12:30", "Ilaria Cossu", "Crema notte", "Sofia", "46 €"]] }] },
    { id: "fidelity", nome: "Fidelity e promozioni", breve: "Fidelity", ic: "star", b: [
      { t: "kpi", v: [["Clienti con tessera", "312", "+11 a novembre", "su"], ["Punti da spendere", "18.400", "pari a 368 € di buoni"], ["Promozioni attive", "3", "1 programmata"], ["Compleanni a novembre", "14", "con consenso: 11"]] },
      { t: "tab", w: "l", h: "Promozioni", filtro: true, c: ["Promozione", "Periodo", "Usata", "Incasso", "Stato"], esporta: "promozioni.csv",
        r: [["Rinnovo carnet laser −10%", "novembre", "9 volte", "3.110 €", "ok|Attiva"], ["Porta un'amica: viso a metà prezzo", "ott–nov", "14 volte", "1.260 €", "ok|Attiva"], ["Manicure in regalo al compleanno", "tutto l'anno", "6 volte", "—", "ok|Attiva"], ["Prodotti −20% a fine novembre", "@d+10", "—", "—", "wait|Programmata"], ["Pacchetto sposa", "primavera", "—", "—", "|Bozza"]] },
      { t: "nota", w: "s", h: "Come funziona la tessera", r: ["1 punto per ogni euro speso.", "500 punti diventano un buono da 10 €.", "I punti scadono dopo 12 mesi senza visite.", "Messaggi promozionali solo a chi ha dato il consenso."] },
      { t: "tab", w: "f", h: "Premi pronti", filtro: true, c: ["Cliente", "Punti", "Premio", "Consenso", "Stato"], azione: { l: "Segna avvisata", a: "ok|Avvisata" },
        r: [["Laura Gatti", "1.240", "buono da 20 €", "sì", "wait|Da avvisare"], ["Marta Villa", "980", "buono da 10 €", "sì", "wait|Da avvisare"], ["Ilaria Cossu", "1.610", "buono da 30 €", "sì", "ok|Avvisata"], ["Federica Neri", "540", "buono da 10 €", "no", "|Solo in cassa"]] },
      { t: "colonne", w: "s", h: "Clienti tornate entro 60 giorni", u: "%", x: ["Con tessera", "Senza tessera"], s: [{ n: "Tornate entro 60 giorni", v: [71, 38] }] },
      { t: "scad", w: "s", h: "Compleanni in arrivo", r: [[1, "Vera Sala", "manicure in regalo", "wait|Da mandare"], [3, "Dora Pisu", "manicure in regalo", "wait|Da mandare"], [6, "Rosa Lai", "manicure in regalo", "|Programmato"], [9, "Nora Piras", "senza consenso", "|Solo auguri in cassa"]] },
      { t: "ia", w: "s", h: "Messaggio di compleanno", p: "Vera Sala compie gli anni domani e ha dato il consenso ai messaggi. Bozza corta, con il regalo e una data già libera.", a: ["Apri la bozza"], bozza: "Buon compleanno Vera! Per festeggiare ti regaliamo una manicure: è valida tutto il mese. Venerdì alle 17:30 Noemi è libera, ti teniamo il posto? Centro Estetico Esempio" }] },
    { id: "operatrici", nome: "Operatrici e provvigioni", breve: "Operatrici", ic: "people", b: [
      { t: "kpi", v: [["In turno oggi", "4", "9:00–19:00"], ["Servizi a novembre", "9.860 €", "fino a oggi"], ["Provvigioni maturate", "611 €", "da liquidare a fine mese"]] },
      { t: "tab", w: "l", h: "Provvigioni di novembre", filtro: true, c: ["Operatrice", "Servizi", "Prodotti venduti", "Provvigione", "Stato"], esporta: "provvigioni-novembre.csv",
        r: [["Sofia · viso", "3.180 €", "420 €", "201 €", "wait|Da liquidare"], ["Giulia · corpo", "2.760 €", "260 €", "164 €", "wait|Da liquidare"], ["Martina · laser", "2.540 €", "180 €", "145 €", "wait|Da liquidare"], ["Noemi · mani e piedi", "1.380 €", "320 €", "101 €", "wait|Da liquidare"]] },
      { t: "nota", w: "s", h: "Regola delle provvigioni", r: ["5% sui servizi fatti.", "10% sui prodotti venduti al banco.", "Si liquidano con la busta paga del mese.", "I carnet contano seduta per seduta, non alla vendita."] },
      { t: "colonne", w: "m", h: "Incassato per operatrice, novembre", u: "€", pila: true, x: ["Sofia", "Giulia", "Martina", "Noemi"], s: [{ n: "Servizi", v: [3180, 2760, 2540, 1380] }, { n: "Prodotti", v: [420, 260, 180, 320] }] },
      { t: "avanz", w: "m", h: "Obiettivo di novembre", r: [["Sofia · 5.000 €", 72, "3.600 € fino a oggi"], ["Giulia · 4.500 €", 67, "3.020 €"], ["Martina · 4.200 €", 65, "2.720 €"], ["Noemi · 2.600 €", 65, "1.700 €"]] },
      { t: "lista", w: "f", h: "Turni della settimana", r: [["lun", "Sofia, Giulia, Noemi", "Martina a riposo", "|Confermato"], ["mar", "Tutte e quattro", "9:00–19:00", "|Confermato"], ["mer", "Sofia, Martina, Noemi", "Giulia a riposo", "|Confermato"], ["gio", "Tutte e quattro", "orario lungo fino alle 20", "|Confermato"], ["ven", "Tutte e quattro", "9:00–19:00", "|Confermato"], ["sab", "Sofia, Giulia, Martina", "9:00–17:00", "wait|Manca una persona"]] }] },
    { id: "incassi", nome: "Incassi", ic: "euro" },
    { id: "andamento", nome: "Andamento", ic: "chart" }
  ],
  crm: {
    nome: "Clienti", sing: "cliente", plur: "clienti", nomeCol: "Cliente",
    fasi: ["Nuova", "Prima seduta", "Con carnet", "Da richiamare", "Abituale"], toni: ["info", "wait", "acc", "no", "ok"],
    campi: [{ k: "tratt", l: "Trattamento preferito", alias: ["trattamento", "preferito"] }, { k: "tessera", l: "Punti tessera", alias: ["punti", "fidelity"] }],
    dati: [
      { nome: "Laura Gatti", tel: "333 412 5530", email: "laura.gatti@example.it", fase: "Abituale", ultimo: 0, tratt: "Pulizia viso", tessera: "1.240", note: ["Buono da 20 € da avvisare"] },
      { nome: "Elena Rossi", tel: "347 098 6621", email: "elena.rossi@example.it", fase: "Con carnet", ultimo: 0, tratt: "Laser", tessera: "860", note: ["Proporre il rinnovo del carnet"] },
      { nome: "Sara Longo", tel: "340 227 1904", email: "sara.longo@example.it", fase: "Con carnet", ultimo: 0, tratt: "Pulizia viso", tessera: "720", note: ["Ultima seduta del carnet oggi"] },
      { nome: "Giorgia Fabbri", tel: "320 771 4402", email: "giorgia.f@example.it", fase: "Da richiamare", ultimo: 75, tratt: "Manicure", tessera: "310", note: [] },
      { nome: "Marta Villa", tel: "349 230 8813", email: "marta.villa@example.it", fase: "Abituale", ultimo: 0, tratt: "Semipermanente", tessera: "980", note: [] },
      { nome: "Paola Serra", tel: "338 554 2209", email: "paola.serra@example.it", fase: "Da richiamare", ultimo: 90, tratt: "Laser", tessera: "150", note: ["Preferisce il sabato"] },
      { nome: "Federica Neri", tel: "331 867 1196", email: "federica.neri@example.it", fase: "Con carnet", ultimo: 7, tratt: "Massaggio", tessera: "540", note: ["Niente messaggi promozionali"] },
      { nome: "Silvia Bassi", tel: "329 145 3378", email: "silvia.bassi@example.it", fase: "Prima seduta", ultimo: 0, tratt: "Viso", tessera: "—", note: ["Arrivata da Instagram"] },
      { nome: "Ilaria Cossu", tel: "346 510 7723", email: "ilaria.cossu@example.it", fase: "Abituale", ultimo: 0, tratt: "Anti-età", tessera: "1.610", note: [] },
      { nome: "Ines Cara", tel: "345 602 4417", email: "ines.cara@example.it", fase: "Nuova", ultimo: 1, tratt: "Pedicure", tessera: "—", note: ["Ha prenotato dal sito"] }
    ],
    esempio: [["Nome", "Telefono", "Email", "Trattamento preferito", "Punti tessera", "Fase", "Note"], ["Vera Sala", "333 121 3434", "vera.sala@example.it", "Manicure", "420", "Abituale", ""], ["Rosa Lai", "347 565 7878", "rosa.lai@example.it", "Massaggio", "610", "Con carnet", "8 massaggi"], ["Dora Pisu", "320 909 1212", "dora.pisu@example.it", "Laser", "0", "Nuova", "Regalo di compleanno"], ["Lia Murgia", "349 343 5656", "lia.murgia@example.it", "Viso", "90", "Da richiamare", ""]]
  },
  incassi: {
    base: 9860, voci: [["Elena Rossi", "Carnet laser · saldo", 345, -3, "no"], ["Federica Neri", "Carnet massaggi · 2ª metà", 130, 5, "wait"], ["Laura Gatti", "Pulizia viso e siero", 94, 0, "ok"], ["Marta Villa", "Semipermanente e crema mani", 49, 0, "ok"], ["Rosa Lai", "Carnet 8 massaggi", 410, 1, "wait"], ["Silvia Bassi", "Prima seduta viso", 60, 0, "wait"], ["Giorgia Fabbri", "Buono regalo non ritirato", 50, -12, "no"]],
    mesi: [["giu", 10.4], ["lug", 11.9], ["ago", 6.2], ["set", 10.8], ["ott", 11.3], ["nov", 9.9]],
    pd: [["Clienti perse in un anno", 38, 21, "richiami dopo 60 giorni"], ["Carnet non rinnovati (%)", 55, 30, "proposta all'80% del carnet"], ["Buchi in agenda a settimana", 14, 5, "lista d'attesa e messaggio automatico"]],
    ia: { h: "Promemoria pagamento", p: "Elena Rossi ha il saldo del carnet laser aperto ed è in cabina adesso. Bozza gentile da mandare se non salda oggi.", a: ["Apri la bozza"], bozza: "Ciao Elena, ti ricordiamo il saldo del carnet laser (345 €). Puoi saldarlo alla prossima seduta, anche con carta. Grazie! Centro Estetico Esempio" }
  },
  andamento: {
    fine: "2026-10",
    serie: [
      { nome: "Fatturato", u: "€", v: [9400, 11500, 7400, 7950, 9350, 9950, 10500, 9700, 10950, 5650, 9800, 10750, 9750, 12000, 8050, 8900, 9400, 10600, 11350, 10400, 11900, 6200, 10800, 11300] },
      { nome: "Trattamenti fatti", u: "", v: [386, 448, 319, 345, 379, 397, 422, 433, 436, 232, 395, 415, 388, 482, 337, 349, 411, 417, 456, 457, 459, 233, 422, 433] },
      { nome: "Scontrino medio", u: "€", media: true, v: [24.4, 25.7, 23.2, 23, 24.7, 25.1, 24.9, 22.4, 25.1, 24.4, 24.8, 25.9, 25.1, 24.9, 23.9, 25.5, 22.9, 25.4, 24.9, 22.8, 25.9, 26.6, 25.6, 26.1] },
      { nome: "Clienti nuove", u: "", v: [13, 12, 15, 14, 15, 16, 14, 15, 17, 8, 13, 14, 15, 13, 17, 16, 18, 17, 16, 18, 20, 9, 15, 16] }
    ],
    pila: { h: "Fatturato per trattamento", nomi: ["Viso", "Corpo", "Epilazione", "Mani e piedi", "Prodotti"], v: [
      [2450, 2700, 1950, 2050, 2450, 2500, 2550, 2550, 3050, 1400, 2450, 2750, 2750, 3150, 2350, 2550, 2650, 2900, 3250, 2800, 3600, 1900, 3200, 3450],
      [2500, 3050, 1800, 1900, 2350, 2350, 2450, 2400, 2650, 1400, 2300, 2700, 2350, 2900, 2000, 2200, 2300, 2550, 2500, 2450, 2650, 1500, 2400, 2650],
      [2000, 2600, 1550, 1700, 1850, 1950, 2250, 2000, 2150, 1150, 1900, 2250, 2050, 2650, 1750, 1850, 2100, 2250, 2500, 2200, 2600, 1350, 2400, 2450],
      [1550, 1750, 1200, 1200, 1450, 1600, 1700, 1450, 1750, 950, 1550, 1700, 1650, 1950, 1250, 1500, 1400, 1650, 1850, 1750, 1850, 950, 1600, 1900],
      [900, 1400, 900, 1100, 1250, 1550, 1550, 1300, 1350, 750, 1600, 1350, 950, 1350, 700, 800, 950, 1250, 1250, 1200, 1200, 500, 1200, 850]
    ] },
    imbuto: { h: "Dalla prima seduta al carnet", v: [["Prime sedute", 190], ["Tornate una seconda volta", 122], ["Carnet acquistati", 64]] },
    extra: [
      { t: "torta", w: "m", h: "Da dove arrivano le clienti nuove, ultimi 12 mesi", u: "", centro: "Clienti nuove", esporta: "provenienza-clienti.csv", v: [["Passaparola", 72], ["Instagram", 51], ["Prenotazione dal sito", 33], ["Buoni regalo", 21], ["Google", 13]] },
      { t: "colonne", w: "m", h: "Carnet rinnovati alla fine, ultimi 6 mesi", u: "%", x: ["mag", "giu", "lug", "ago", "set", "ott"], s: [{ n: "Rinnovati", v: [44, 52, 58, 41, 63, 70] }] }
    ]
  }
};
