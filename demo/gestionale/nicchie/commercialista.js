/* Gestionale dimostrativo Noxford · nicchia "commercialista". Dati inventati: nomi, importi, scadenze, codici.
   Non sono indicazioni fiscali: date e codici tributo servono solo a rendere realistica la demo.
   Formato dei blocchi e della base comune (andamento, crm, incassi): nicchie/LEGGIMI-blocchi.md
   Questo file definisce solo window.NICCHIE.commercialista: non toccare gli altri file della cartella. */
window.NICCHIE = window.NICCHIE || {};
(function () {
  /* fatturato per servizio, 24 mesi (nov 2024 → ott 2026): la somma dà il fatturato */
  var pila = [
    [9600, 9500, 8100, 8200, 8700, 7600, 8000, 8000, 8800, 3800, 9700, 10700, 9700, 11400, 8600, 9000, 9900, 9200, 10500, 9900, 9900, 4600, 9800, 10900],
    [6000, 6400, 5400, 5100, 5300, 5200, 5600, 4800, 5800, 2200, 5400, 6200, 6100, 6900, 4900, 5200, 5700, 4900, 5200, 4800, 6000, 2300, 5200, 6100],
    [4900, 5400, 3900, 3900, 4200, 4100, 4400, 4200, 4100, 1900, 4600, 4800, 5000, 5100, 4100, 4100, 4600, 4500, 4400, 4500, 4600, 2100, 4700, 5000],
    [3200, 3900, 3100, 2900, 3300, 3000, 2900, 3000, 3300, 1300, 3200, 3400, 3700, 3800, 2900, 3000, 3500, 3100, 3100, 3300, 3700, 1500, 3500, 3900],
    [2000, 3100, 1800, 1400, 2700, 2000, 2100, 2400, 2200, 1100, 1200, 1500, 2700, 2500, 3000, 1600, 2200, 2000, 2400, 1600, 2600, 700, 2200, 3000]
  ];
  var fatt = pila[0].map(function (_, i) { return pila.reduce(function (t, r) { return t + r[i]; }, 0); });
  var mesi = ["giu", "lug", "ago", "set", "ott"].map(function (m, j) { return [m, Math.round(fatt[19 + j] / 100) / 10]; });
  mesi.push(["nov", 21.4]);

  window.NICCHIE.commercialista = {
    nome: "Studio Esempio Associati", settore: "Studio commercialista", cerca: "Cerca clienti, scadenze, F24", sigla: "SA", tinta: "#2F5F9E", utente: "GR",
    foto: ["scadenze", "f24", "dichiarazioni", "andamento"],
    viste: [
      { id: "scadenze", nome: "Scadenze fiscali", breve: "Scadenze", ic: "cal", b: [
        { t: "kpi", v: [["Scadenze entro il 30/11", "47", "21 acconti, 6 Lipe"], ["F24 da preparare", "14", "6 senza i dati"], ["Clienti con documenti mancanti", "7", "11 documenti in tutto"], ["Deleghe F24 da rinnovare", "3", "scadono a dicembre"]] },
        { t: "scad", w: "l", h: "Prossime scadenze", r: [
          [0, "Lipe 3° trimestre · invio", "Bar Centrale, Ferramenta Riva e altri 4 clienti", "acc|In corso"],
          [5, "Controllo ricevute telematiche", "Redditi e IRAP inviati a ottobre · 2 scarti da rivedere", "wait|2 scarti"],
          [12, "Secondo acconto IRPEF, IRES, IRAP", "21 clienti · F24 pronti 15 di 21", "wait|6 da preparare"],
          [12, "Imposta di bollo e-fatture 3° trimestre", "15 clienti · dati dal cassetto fiscale", "ok|Pronto"],
          [28, "IVA mensile di novembre · codice 6011", "8 clienti mensili", "|Da iniziare"],
          [28, "Saldo IMU", "19 clienti con immobili", "|Da iniziare"],
          [39, "Acconto IVA", "34 clienti · metodo storico o previsionale", "|Da iniziare"]] },
        { t: "ia", w: "s", h: "La settimana in breve", p: "Il 30 novembre è la scadenza più carica dell'anno: 21 acconti e 6 Lipe. Mancano i dati di 6 clienti. I più in ritardo sono Moda Fiore, Studio Neri e Bar Centrale: conviene scrivere a loro oggi.", a: ["Prepara i 3 solleciti"], bozza: "Esempio di messaggio:\nBuongiorno, per preparare l'F24 del secondo acconto in scadenza il 30 novembre ci servono gli estratti conto di ottobre. Può caricarli entro venerdì dal link che le abbiamo mandato? Grazie, Studio Esempio Associati." },
        { t: "agenda", w: "f", h: "Carico di lavoro, oggi", ris: ["Giulia R.", "Marco T.", "Sara P."], da: 8, a: 19, ev: [
          [0, 8.5, 2, "Lipe 3° trim.", "6 clienti", "acc"], [0, 11, 1, "Bar Centrale", "telefonata", ""], [0, 14, 3, "Acconti IRPEF", "8 clienti", "wait"],
          [1, 9, 3, "Paghe novembre", "4 aziende · 31 cedolini", "acc"], [1, 14.5, 1.5, "F24 ritenute", "codice 1001", "ok"], [1, 16.5, 1, "Riunione studio", "", ""],
          [2, 9, 1.5, "Contabilità Panificio", "registrazione ottobre", "ok"], [2, 11, 1, "Nuovo cliente", "Elena Marini · apertura P. IVA", "acc"], [2, 15, 2.5, "Scarti telematici", "2 dichiarazioni", "wait"]] },
        { t: "check", w: "m", h: "Promemoria dello studio", r: [["Inviare le Lipe entro stasera", "6 clienti rimasti"], ["Richiamare Moda Fiore", "estratti conto di ottobre"], ["Rinnovare le deleghe F24 in scadenza", "3 clienti"], ["Scaricare le ricevute dell'invio Redditi", "fatto ieri da Sara"]] },
        { t: "colonne", w: "m", h: "Adempimenti per mese, prossimi 3 mesi", u: "", pila: true, x: ["nov", "dic", "gen"], s: [{ n: "Versamenti F24", v: [132, 118, 96] }, { n: "Comunicazioni", v: [40, 12, 18] }, { n: "Dichiarazioni", v: [4, 2, 6] }] }] },

      { id: "f24", nome: "F24", ic: "receipt", b: [
        { t: "kpi", v: [["Da preparare", "14", "entro il 30/11"], ["Pronti, in attesa di delega", "9", "da far firmare"], ["Pagati a novembre", "126", "tutti con quietanza"], ["Compensazioni usate", "18.420 €", "crediti IVA e IRPEF"]] },
        { t: "tab", w: "f", h: "F24 di novembre", filtro: true, esporta: "f24-novembre.csv", c: ["Cliente", "Tributo", "Periodo", "Importo", "Scadenza", "Stato"],
          azione: { l: "Segna pagato", a: "ok|Pagato" },
          imp: { cosa: "F24", es: [["Bar Centrale srl", "6011 IVA mensile", "10/2026", "1.840 €", "@d+28"], ["Dott. Leone", "4034 acconto IRPEF", "2026", "3.200 €", "@d+12"], ["Moda Fiore snc", "2002 acconto IRES", "2026", "2.150 €", "@d+12"]] },
          r: [["Studio Neri", "4034 · 2° acconto IRPEF", "2026", "4.310 €", "@d+12", "wait|Da preparare"], ["Moda Fiore snc", "2002 · 2° acconto IRES", "2026", "2.150 €", "@d+12", "no|Mancano i dati"], ["Moda Fiore snc", "3813 · 2° acconto IRAP", "2026", "640 €", "@d+12", "no|Mancano i dati"], ["Dott.ssa Bruni", "1841 · 2° acconto cedolare", "2026", "1.120 €", "@d+12", "acc|Pronto"], ["Dott. Paolo Leone", "4034 · 2° acconto IRPEF", "2026", "3.200 €", "@d+12", "acc|Pronto"], ["Panificio Gallo", "AF · contributi artigiani", "3ª rata", "1.065 €", "@d-2", "ok|Pagato"], ["Autofficina Greco", "1001 · ritenute dipendenti", "10/2026", "640 €", "@d-2", "ok|Pagato"], ["Ferramenta Riva", "6010 · IVA ottobre", "10/2026", "920 €", "@d-2", "ok|Pagato"], ["Agriturismo Colle", "2501 · imposta di bollo", "3° trim.", "48 €", "@d+12", "wait|Da preparare"]] },
        { t: "ia", w: "m", h: "Controllo F24 con IA (esempio)", p: "Ho confrontato gli F24 pronti con quelli dell'anno scorso. Il secondo acconto del Dott. Leone è il 38% più basso: forse è stato usato il metodo previsionale. Va confermato con il cliente prima di inviare.", a: ["Apri il confronto"], bozza: "Dott. Paolo Leone · 2° acconto IRPEF\n2026: 3.200 € · 2025: 5.180 € (−38%)\nNelle note: \"redditi 2026 in calo, chiesto acconto ridotto\"\nDa fare: far firmare la richiesta di acconto ridotto e archiviarla nel fascicolo.\nIl controllo è automatico: decide sempre il professionista." },
        { t: "check", w: "m", h: "Prima dell'invio a Entratel", r: [["Deleghe di addebito firmate", "fatto · 9 su 9"], ["Codici tributo e anni controllati", "fatto da Giulia"], ["Compensazioni oltre 5.000 € con visto", "2 clienti, visto apposto"], ["Quietanze archiviate nel fascicolo", "dopo il pagamento"]] }] },

      { id: "dichiarazioni", nome: "Dichiarazioni", breve: "Dichiar.", ic: "doc", b: [
        { t: "kpi", v: [["Redditi PF inviati", "164 / 168", "4 tardive entro gennaio"], ["730 della campagna", "212", "tutti con esito"], ["Redditi SC e SP", "38 / 38", "con IRAP"], ["Scarti da correggere", "2", "ricevute di ottobre"]] },
        { t: "tab", w: "f", h: "Stato delle dichiarazioni 2026 (anno d'imposta 2025)", filtro: true, esporta: "dichiarazioni-2026.csv", c: ["Cliente", "Modello", "Invio", "Esito", "Stato"],
          azione: { l: "Segna chiusa", a: "ok|Chiusa" },
          imp: { cosa: "dichiarazioni", es: [["Officina Bassi", "Redditi PF", "@d-30", "Accolta"], ["Gelateria Polo", "730", "@d-120", "Rimborso in busta paga"]] },
          r: [["Moda Fiore snc", "Redditi SP + IRAP", "@d-19", "Scartata · codice errore anagrafico", "no|Da reinviare"], ["Studio Neri", "Redditi PF forfettario", "@d-19", "Accolta", "ok|Chiusa"], ["Bar Centrale srl", "Redditi SC + IRAP", "@d-20", "Accolta con avviso", "wait|Da controllare"], ["Dott. Paolo Leone", "Redditi PF", "@d-25", "Accolta", "ok|Chiusa"], ["Elena Marini", "Redditi PF", "—", "Non ancora inviata", "info|Tardiva entro 90 gg"], ["Panificio Gallo", "Redditi PF + ISA", "@d-22", "Accolta · ISA 8,4", "ok|Chiusa"], ["Agriturismo Colle", "Redditi SP agricolo", "@d-21", "Scartata · quadro RD", "no|Da reinviare"], ["Fam. Gatti (coniugi)", "730 congiunto", "@d-150", "Rimborso 1.280 €", "ok|Chiusa"]] },
        { t: "avanz", w: "m", h: "Campagna dichiarativa 2026", r: [["730 inviati", 100, "212 su 212"], ["Redditi persone fisiche", 98, "164 su 168"], ["Redditi società", 100, "38 su 38"], ["770 sostituti d'imposta", 100, "27 su 27"], ["Conservazione digitale delle fatture 2025", 64, "entro gennaio · 61 clienti su 95"]] },
        { t: "ia", w: "m", h: "Lettura degli scarti (esempio)", p: "Due ricevute di scarto: Moda Fiore ha il codice fiscale di un socio sbagliato nel quadro RO; Agriturismo Colle ha una riga del quadro RD senza superficie. Bastano due correzioni e un nuovo invio.", a: ["Apri le ricevute"], bozza: "Moda Fiore snc · ricevuta di scarto del 30/10\n- Quadro RO, rigo 2: codice fiscale del socio non valido\nAgriturismo Colle · ricevuta di scarto del 28/10\n- Quadro RD, rigo 1: manca la superficie\nLa lettura è automatica: controllare sempre la ricevuta originale." }] },

      { id: "clienti", nome: "Clienti", ic: "people", crm: true },

      { id: "documenti", nome: "Documenti mancanti", breve: "Documenti", ic: "folder", b: [
        { t: "kpi", v: [["Documenti richiesti", "11", "a 7 clienti"], ["In ritardo oltre 7 giorni", "4", "da sollecitare"], ["Caricati dal portale questa settimana", "86", "fatture, estratti, spese"]] },
        { t: "tab", w: "f", h: "Documenti da ricevere", filtro: true, esporta: "documenti-mancanti.csv", c: ["Cliente", "Documento", "Serve per", "Richiesto", "Stato"], azione: { l: "Segna ricevuto", a: "ok|Ricevuto" },
          imp: { cosa: "richieste di documenti", es: [["Bar Centrale srl", "Corrispettivi novembre", "Liquidazione IVA", "@d-1"]] },
          r: [["Moda Fiore snc", "Estratti conto di ottobre", "2° acconto IRES", "@d-9", "no|Sollecitato 2 volte"], ["Moda Fiore snc", "Codice fiscale del nuovo socio", "Reinvio Redditi SP", "@d-6", "no|Sollecitato"], ["Studio Neri", "Fatture di acquisto ottobre", "Lipe 3° trimestre", "@d-5", "wait|In attesa"], ["Bar Centrale srl", "Corrispettivi di ottobre", "IVA mensile", "@d-4", "wait|In attesa"], ["Agriturismo Colle", "Visure catastali dei terreni", "Quadro RD", "@d-3", "wait|In attesa"], ["Dott. Leone", "Richiesta acconto ridotto firmata", "2° acconto IRPEF", "@d-2", "wait|In attesa"], ["Dott.ssa Bruni", "Contratto d'affitto rinnovato", "Cedolare secca", "@d-8", "ok|Ricevuto"]] },
        { t: "ia", w: "s", h: "Lettura documenti con IA (esempio)", p: "Dal PDF caricato da Bar Centrale: 30 giorni di corrispettivi su 31, totale 38.920 €. Manca il 12 ottobre. Le cifre vanno controllate prima di registrarle.", a: ["Vedi i dati letti"], bozza: "Corrispettivi ottobre · Bar Centrale srl\nGiorni letti: 30 su 31 (manca il 12/10)\nTotale: 38.920 € · IVA 10%: 3.538 €\nDa controllare a mano prima della registrazione." },
        { t: "celle", w: "l", h: "Fascicoli per cliente", stati: ["ok|Completo", "wait|Incompleto", "no|Bloccato"], r: [["Bar Centrale srl", "wait|Incompleto", "manca 1 documento"], ["Ferramenta Riva", "ok|Completo", "aggiornato oggi"], ["Studio Neri", "wait|Incompleto", "fatture di ottobre"], ["Moda Fiore snc", "no|Bloccato", "2 documenti, 2 scadenze"], ["Dott. Leone", "wait|Incompleto", "manca una firma"], ["Panificio Gallo", "ok|Completo", "aggiornato @d-3"]] },
        { t: "scad", w: "s", h: "Conservazione digitale", r: [[3, "Pacchetti fatture ottobre", "versati al conservatore", "ok|Fatto"], [44, "Libri e registri 2025", "34 clienti", "wait|Da preparare"], [74, "Fatture 2025 · ultimi clienti", "34 clienti rimasti", "|Da iniziare"]] }] },

      { id: "incassi", nome: "Parcelle e incassi", breve: "Parcelle", ic: "euro" }
    ],
    crm: {
      nome: "Clienti", sing: "cliente", plur: "clienti", nomeCol: "Cliente",
      fasi: ["Contatto", "Preventivo", "Attivo", "Da sollecitare", "Chiuso"], toni: ["info", "acc", "ok", "wait", ""],
      campi: [{ k: "regime", l: "Regime", alias: ["tipo", "contabilita"] }, { k: "servizi", l: "Servizi", alias: ["mandato"] }],
      dati: [
        { nome: "Bar Centrale srl", tel: "333 412 7781", email: "amministrazione@barcentrale.example", fase: "Da sollecitare", ultimo: 4, regime: "Ordinario", servizi: "Contabilità, paghe, IVA mensile", note: ["Mancano i corrispettivi di ottobre", "Parcella 3° trimestre scaduta"] },
        { nome: "Ferramenta Riva", tel: "347 098 2214", email: "riva@ferramenta.example", fase: "Attivo", ultimo: 0, regime: "Semplificato", servizi: "Contabilità, IVA mensile", note: ["F24 IVA pagato"] },
        { nome: "Studio Neri", tel: "320 771 0943", email: "neri@studio.example", fase: "Attivo", ultimo: 5, regime: "Forfettario", servizi: "Dichiarazione, acconti", note: [] },
        { nome: "Moda Fiore snc", tel: "349 230 1158", email: "fiore@moda.example", fase: "Da sollecitare", ultimo: 9, regime: "Ordinario", servizi: "Contabilità, bilancio, Redditi SP", note: ["Sollecitati due volte gli estratti conto", "Nuovo socio da settembre"] },
        { nome: "Dott. Paolo Leone", tel: "338 554 9021", email: "p.leone@example.it", fase: "Attivo", ultimo: 2, regime: "Ordinario professionisti", servizi: "Redditi PF, acconti", note: ["Chiede acconto ridotto"] },
        { nome: "Agriturismo Colle", tel: "331 867 4410", email: "info@colle.example", fase: "Preventivo", ultimo: 1, regime: "Agricolo", servizi: "Contabilità da gennaio", note: ["Vuole passare a noi da gennaio"] },
        { nome: "Elena Marini", tel: "329 145 6672", email: "elena.marini@example.it", fase: "Contatto", ultimo: 0, regime: "Da valutare", servizi: "Apertura partita IVA", note: ["Grafica, primo anno di attività"] },
        { nome: "Panificio Gallo", tel: "345 602 3398", email: "gallo@panificio.example", fase: "Attivo", ultimo: 3, regime: "Semplificato", servizi: "Contabilità, paghe", note: [] },
        { nome: "Autofficina Greco", tel: "081 555 0412", email: "greco@officina.example", fase: "Attivo", ultimo: 7, regime: "Semplificato", servizi: "Paghe, 770", note: [] }
      ],
      esempio: [["Nome", "Telefono", "Email", "Regime", "Servizi", "Fase", "Note"], ["Officina Bassi", "333 101 2020", "bassi@officina.example", "Semplificato", "Contabilità", "Contatto", "Chiede un preventivo"], ["Gelateria Polo", "347 303 4040", "polo@gelateria.example", "Forfettario", "Dichiarazione", "Preventivo", ""], ["Arch. Serra", "320 505 6060", "serra@studio.example", "Forfettario", "Dichiarazione", "Attivo", "Passa da noi a gennaio"], ["B&B Il Mandorlo", "349 707 8080", "mandorlo@bb.example", "Ordinario", "Contabilità, IVA", "Contatto", ""]]
    },
    incassi: {
      base: 21400, voci: [["Bar Centrale srl", "Parcella 3° trimestre", 1450, -12, "no"], ["Moda Fiore snc", "Bilancio 2025 e Redditi SP", 2200, -3, "no"], ["Studio Neri", "Dichiarazione dei redditi", 380, 5, "wait"], ["Agriturismo Colle", "Consulenza di avvio", 600, 10, "wait"], ["Ferramenta Riva", "Contabilità ottobre", 290, -5, "ok"], ["Dott. Paolo Leone", "Redditi PF e acconti", 380, -8, "ok"], ["Panificio Gallo", "Contabilità e paghe ottobre", 320, 2, "wait"], ["Autofficina Greco", "Paghe ottobre · 6 cedolini", 410, 15, "wait"]],
      mesi: mesi,
      pd: [["Parcelle pagate in ritardo (%)", 41, 18, "promemoria automatico a 7 giorni"], ["Ore al mese per cercare documenti", 22, 6, "fascicolo unico e portale clienti"], ["Scadenze scoperte all'ultimo", 12, 2, "avvisi a 15 e a 5 giorni"]],
      ia: { h: "Sollecito gentile (esempio)", p: "Bar Centrale ha la parcella del 3° trimestre scaduta da 12 giorni. Bozza pronta, con il link per pagare.", a: ["Apri il sollecito"], bozza: "Buongiorno, le ricordiamo la parcella del 3° trimestre (1.450 €), scaduta il mese scorso. Se ha già pagato non consideri questo messaggio. Grazie, Studio Esempio Associati." }
    },
    andamento: {
      fine: "2026-10",
      serie: [
        { nome: "Fatturato", u: "€", v: fatt },
        { nome: "Pratiche chiuse", u: "", v: [228, 220, 202, 184, 212, 214, 216, 207, 244, 91, 213, 261, 232, 219, 206, 200, 226, 227, 238, 212, 248, 96, 231, 266] },
        { nome: "Clienti attivi", u: "", media: true, v: [131, 132, 134, 136, 137, 137, 138, 138, 139, 139, 140, 141, 142, 143, 146, 148, 149, 150, 150, 151, 151, 151, 153, 155] },
        { nome: "Giorni medi d'incasso", u: "giorni", media: true, meglio: "giu", v: [52, 50, 55, 49, 47, 51, 48, 46, 50, 58, 47, 45, 44, 41, 43, 38, 36, 35, 33, 32, 31, 36, 30, 29] }
      ],
      pila: { h: "Fatturato per servizio", nomi: ["Contabilità", "Dichiarazioni", "Paghe", "Consulenze", "Bilanci"], v: pila },
      imbuto: { h: "Dalla richiesta al nuovo cliente", v: [["Richieste arrivate", 118], ["Primo incontro", 64], ["Preventivo inviato", 47], ["Mandato firmato", 29]] },
      extra: [
        { t: "torta", w: "m", h: "Clienti per regime", u: "", centro: "Clienti", v: [["Forfettario", 58], ["Semplificato", 41], ["Ordinario", 33], ["Professionisti", 15], ["Agricolo", 8]] },
        { t: "colonne", w: "m", h: "F24 inviati, ultimi 6 mesi", u: "", esporta: "f24-per-mese.csv", x: ["mag", "giu", "lug", "ago", "set", "ott"], s: [{ n: "F24 inviati", v: [148, 231, 196, 62, 154, 139] }] }
      ]
    }
  };
})();
