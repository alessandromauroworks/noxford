/* Gestionale dimostrativo Noxford · nicchia "termoidraulica". Dati inventati: nomi, importi, impianti, persone.
   Formato dei blocchi e della base comune (andamento, crm, incassi): nicchie/LEGGIMI-blocchi.md
   Questo file definisce solo window.NICCHIE.termoidraulica: non toccare gli altri file della cartella. */
window.NICCHIE = window.NICCHIE || {};
window.NICCHIE.termoidraulica = {
  nome: "Termoidraulica Esempio", settore: "Termoidraulica", cerca: "Cerca clienti, interventi", sigla: "TE", tinta: "#1C7479", utente: "AF",
  foto: ["interventi", "manutenzioni", "libretti", "andamento"],
  viste: [
    { id: "interventi", nome: "Interventi", ic: "home", b: [
      { t: "kpi", v: [["Interventi oggi", "11", "3 urgenti"], ["Tecnici in giro", "4 di 5", "Simone in ferie"], ["Chiamate da assegnare", "3", "1 senza acqua calda"], ["Rapportini da chiudere", "5", "da ieri"]] },
      { t: "agenda", w: "f", h: "Giornata dei tecnici", ris: ["Andrea", "Marco", "Luca", "Davide"], da: 8, a: 18, ev: [[0, 8.5, 1, "Fam. Russo", "caldaia in blocco", "ok"], [0, 10, 1.5, "Sig.ra Galli", "manutenzione annuale", "acc"], [0, 14, 1, "Fam. Bruno", "controllo e analisi fumi", ""], [0, 15.5, 1.5, "Pizzeria Napoli", "manutenzione 35 kW", "wait"], [1, 9, 1, "Bar Sport", "perdita sotto il lavello", "ok"], [1, 14, 3.5, "Studio Moretti", "climatizzatore 3 split", ""], [2, 8.5, 1.5, "Scuola Arcobaleno", "pressione bassa impianto", "ok"], [2, 11, 1.5, "Condominio Ulivi", "acqua calda assente", "no"], [2, 15, 1, "Fam. Rizzi", "manutenzione annuale", ""], [3, 9, 3, "Fam. Conti", "sopralluogo bagno e misure", ""], [3, 14, 3.5, "Studio Moretti", "con Marco, linee frigorifere", ""]] },
      { t: "tab", w: "l", h: "Chiamate da assegnare", filtro: true, esporta: "chiamate.csv", c: ["Cliente", "Problema", "Zona", "Chiamata", "Stato"], azione: { l: "Assegna", a: "acc|Assegnata" },
        r: [["Condominio Ulivi · scala B", "Acqua calda assente", "Centro", "10:42", "no|Urgente"], ["Sig. Pellegrini", "Caldaia rumorosa", "Borgo Nord", "9:15", "wait|Oggi"], ["Marco Sechi", "Preventivo pompa di calore", "Colline", "ieri", "|Da fissare"], ["Fam. Leone", "Radiatore che non scalda", "Centro", "8:50", "wait|Oggi"]] },
      { t: "ia", w: "s", h: "Riepilogo del giorno", p: "Il Condominio Ulivi ha chiamato due volte: Luca è a 8 minuti. Per la Sig.ra Galli serve lo scambiatore: c'è sul furgone di Andrea (ultimo pezzo, poi da riordinare).", a: ["Avvisa il cliente"], bozza: "Buongiorno, il nostro tecnico Luca arriva da voi tra circa 8 minuti per il problema dell'acqua calda nella scala B. Termoidraulica Esempio" },
      { t: "check", w: "m", h: "Rapportini da chiudere", r: [["Fam. Russo · sblocco caldaia", "foto e firma fatte, manca l'importo"], ["Bar Sport · sifone", "fatto"], ["Fam. Ferri · pompa di calore", "manca la firma del cliente"], ["Condominio Ulivi · ieri sera", "ore e materiali da inserire"], ["Sig.ra Galli · RCEE", "da trasmettere al catasto impianti"]] },
      { t: "colonne", w: "m", h: "Interventi della settimana", u: "", x: ["lun", "mar", "mer", "gio", "ven", "sab"], s: [{ n: "Interventi", v: [12, 11, 14, 13, 15, 4] }] }] },
    { id: "manutenzioni", nome: "Manutenzioni programmate", breve: "Manutenzioni", ic: "flame", b: [
      { t: "kpi", v: [["Contratti attivi", "1.240", "caldaie e pompe di calore"], ["Controlli a novembre", "64", "46 fatti"], ["Da fissare entro 30 giorni", "18", "promemoria pronti"], ["Rinnovi di contratto", "22", "scadono a dicembre"]] },
      { t: "scad", w: "l", h: "Controlli in scadenza", r: [[0, "Pizzeria Napoli · murale 35 kW", "ultimo controllo un anno fa", "no|Scade oggi"], [7, "Fam. Bruno · condensazione", "via Manzoni 8 · con analisi fumi", "wait|Da fissare"], [10, "Fam. Rizzi · condensazione", "fissato con Luca", "ok|Fissato"], [25, "Sig. Pellegrini · basamento a gas", "più controllo fumi", "wait|Da fissare"], [32, "Scuola Arcobaleno · centrale termica", "contratto annuale con terzo responsabile", "acc|Da preparare"]] },
      { t: "ia", w: "s", h: "Promemoria ai clienti", p: "A dicembre scadono 41 controlli, 12 in più di novembre. Conviene mandare ora il promemoria a chi scade entro 30 giorni, con due fasce già libere in agenda.", a: ["Prepara i promemoria"], bozza: "Buongiorno, la manutenzione annuale della sua caldaia scade il mese prossimo. Possiamo passare martedì 9-12 oppure giovedì 14-17: quale preferisce? Basta rispondere a questo messaggio. Termoidraulica Esempio" },
      { t: "tab", w: "f", h: "Contratti di manutenzione", filtro: true, esporta: "contratti.csv", c: ["Cliente", "Impianto", "Contratto", "Canone", "Prossima visita", "Stato"], azione: { l: "Segna fatto", a: "ok|Fatto" },
        imp: { cosa: "contratti", es: [["Fam. Gatti", "Murale a condensazione", "Base", "110 €", "@d+60"], ["Ottica Lume", "Pompa di calore", "Completo", "190 €", "@d+120"]] },
        r: [["Fam. Bruno", "Murale a condensazione", "Base", "110 €", "@d+7", "wait|Da fissare"], ["Sig. Pellegrini", "Basamento a gas", "Base", "130 €", "@d+25", "wait|Da fissare"], ["Pizzeria Napoli", "Murale 35 kW", "Completo", "160 €", "oggi", "no|Scaduta"], ["Fam. Rizzi", "Murale a condensazione", "Base", "110 €", "@d+10", "acc|Fissata"], ["Sig.ra Ferri", "Pompa di calore", "Completo", "190 €", "@d+165", "ok|Fatto"], ["Scuola Arcobaleno", "Centrale termica 180 kW", "Terzo responsabile", "1.450 €", "@d+32", "acc|Da preparare"]] },
      { t: "colonne", w: "m", h: "Controlli in calendario, prossimi 6 mesi", u: "", x: ["dic", "gen", "feb", "mar", "apr", "mag"], s: [{ n: "Controlli", v: [41, 112, 138, 96, 74, 58] }] },
      { t: "torta", w: "m", h: "Impianti sotto contratto", u: "", centro: "Impianti", v: [["Caldaie a condensazione", 742], ["Caldaie tradizionali", 268], ["Pompe di calore", 154], ["Climatizzatori", 61], ["Centrali termiche", 15]] }] },
    { id: "clienti", nome: "Clienti", ic: "people", crm: true },
    { id: "magazzino", nome: "Magazzino e furgoni", breve: "Magazzino", ic: "box", b: [
      { t: "kpi", v: [["Articoli", "312", "in sede e sui furgoni"], ["Sotto scorta", "4", "da riordinare"], ["Valore", "18.640 €", "al prezzo d'acquisto"], ["Viaggi in sede evitati", "14", "questo mese"]] },
      { t: "celle", w: "f", h: "Furgoni", stati: ["ok|Completo", "wait|Da rifornire", "no|Mancano pezzi"], r: [["Furgone 1 · Andrea", "wait|Da rifornire", "scambiatore: ultimo pezzo"], ["Furgone 2 · Marco", "ok|Completo", "kit climatizzatori caricato"], ["Furgone 3 · Luca", "no|Mancano pezzi", "valvola tre vie, vaso 8 L"], ["Furgone 4 · Davide", "ok|Completo", ""], ["Furgone 5 · Simone", "ok|Completo", "fermo, tecnico in ferie"]] },
      { t: "tab", w: "f", h: "Ricambi", filtro: true, esporta: "magazzino.csv", c: ["Articolo", "Codice", "Sede", "Sui furgoni", "Minimo", "Stato"], azione: { l: "Segna ordinato", a: "acc|Ordinato" },
        imp: { cosa: "articoli", es: [["Termocoppia universale", "TC-01", "8", "4", "3"], ["Pompa di circolazione", "PC-25", "2", "1", "2"]] },
        r: [["Scambiatore secondario", "SC-210", "0", "1", "2", "wait|Da riordinare"], ["Vaso di espansione 8 L", "VE-08", "6", "3", "3", "ok|Ok"], ["Valvola a tre vie", "V3-55", "0", "0", "2", "no|Esaurito"], ["Flussostato", "FL-12", "4", "5", "2", "ok|Ok"], ["Sonda NTC", "NTC-10", "9", "8", "4", "ok|Ok"], ["Raccordo a pressare 16", "RP-16", "140", "60", "50", "ok|Ok"], ["Rubinetto lavello", "RB-30", "2", "1", "3", "wait|Da riordinare"], ["Gas R32 · bombola 9 kg", "R32-9", "2", "1", "2", "ok|Ok"]] },
      { t: "check", w: "m", h: "Ordine al grossista", r: [["Valvola a tre vie × 4", "urgente: 2 interventi fermi"], ["Scambiatore secondario × 2", ""], ["Rubinetti lavello × 6", ""], ["Vaso di espansione 8 L × 2", "per il furgone di Luca"]] },
      { t: "torta", w: "m", h: "Valore del magazzino", u: "€", centro: "Magazzino", v: [["Ricambi caldaie", 8240], ["Raccorderia e tubi", 3960], ["Climatizzazione", 3480], ["Sanitari e rubinetteria", 1910], ["Attrezzi e consumo", 1050]] }] },
    { id: "libretti", nome: "Libretti e F-gas", breve: "Libretti", ic: "doc", b: [
      { t: "kpi", v: [["Libretti d'impianto", "1.240", "tenuti in ordine"], ["Rapporti da trasmettere", "7", "al catasto impianti regionale"], ["Apparecchi con F-gas", "186", "climatizzatori e pompe di calore"], ["Controlli perdite in scadenza", "9", "entro 60 giorni"]] },
      { t: "tab", w: "f", h: "Libretti d'impianto e rapporti di efficienza", filtro: true, esporta: "libretti.csv", c: ["Impianto", "Cliente", "Generatore", "Ultimo rapporto", "Stato"], azione: { l: "Segna trasmesso", a: "ok|Trasmesso" },
        imp: { cosa: "libretti", es: [["IMP-0811", "Fam. Gatti", "Murale a condensazione · 24 kW", "@d-30"]] },
        r: [["IMP-0412", "Sig.ra Galli", "Murale a gas · 24 kW", "oggi", "wait|Da trasmettere"], ["IMP-0388", "Fam. Russo", "Murale a condensazione · 28 kW", "@d-2", "wait|Da trasmettere"], ["IMP-0157", "Scuola Arcobaleno", "Centrale termica · 180 kW", "@d-333", "acc|Analisi fumi a dicembre"], ["IMP-0590", "Pizzeria Napoli", "Murale · 35 kW", "@d-365", "no|Rapporto scaduto"], ["IMP-0203", "Fam. Rizzi", "Murale a condensazione · 24 kW", "@d-300", "ok|Trasmesso"], ["IMP-0644", "Sig.ra Ferri", "Pompa di calore · 9 kW", "@d-200", "ok|Trasmesso"]] },
      { t: "tab", w: "f", h: "Apparecchi con gas fluorurati", filtro: true, esporta: "f-gas.csv", c: ["Cliente", "Apparecchio", "Gas e carica", "CO₂ eq.", "Controllo perdite", "Stato"],
        imp: { cosa: "apparecchi F-gas", es: [["Ottica Lume", "Pompa di calore 12 kW", "R32 · 1,8 kg", "1,2 t", "—"]] },
        r: [["Supermercato Esempio", "Banco frigo e condensatore", "R404A · 6,5 kg", "25,5 t", "@d+21", "wait|Da fissare"], ["Studio Moretti", "Climatizzatore 3 split", "R32 · 2,1 kg", "1,4 t", "—", "acc|Da comunicare"], ["Hotel Esempio", "Pompa di calore 40 kW", "R410A · 8,0 kg", "16,7 t", "@d+48", "ok|Fissato"], ["Palestra Esempio", "Rooftop 25 kW", "R410A · 5,2 kg", "10,9 t", "@d+12", "wait|Da fissare"], ["Sig.ra Ferri", "Pompa di calore 9 kW", "R32 · 1,3 kg", "0,9 t", "—", "ok|Non obbligatorio"]] },
      { t: "ia", w: "m", h: "Installazione da comunicare", p: "Il climatizzatore dello Studio Moretti si installa oggi: la comunicazione alla banca dati F-gas va fatta entro 30 giorni. I dati sono già pronti dal rapportino.", a: ["Prepara i dati"], bozza: "Comunicazione installazione (esempio)\nCliente: Studio Moretti\nApparecchio: climatizzatore 3 split, matricola UE-7781-X\nGas: R32 · carica 2,1 kg · 1,4 t CO₂ equivalente\nTecnico: Marco, certificato persona n. 000 di esempio\nData: oggi · da inviare entro 30 giorni" },
      { t: "scad", w: "m", h: "Certificazioni", r: [[45, "Certificato F-gas impresa", "rinnovo con l'ente", "acc|Pratica avviata"], [90, "Patentino F-gas · Davide", "esame di rinnovo", "wait|Da prenotare"], [210, "Patentino F-gas · Marco", "", "ok|Valido"], [400, "Abilitazione impianti termici", "", "ok|Valida"]] }] },
    { id: "preventivi", nome: "Preventivi", ic: "receipt", b: [
      { t: "kpi", v: [["Preventivi aperti", "12", "38.400 € in totale"], ["Accettati a ottobre", "9 su 16", "56%"], ["Valore medio", "3.200 €", "esclusi i contratti"], ["Da sollecitare", "4", "oltre 10 giorni"]] },
      { t: "tab", w: "f", h: "Preventivi", filtro: true, esporta: "preventivi.csv", c: ["Cliente", "Lavoro", "Inviato", "Importo", "Stato"], azione: { l: "Segna accettato", a: "ok|Accettato" },
        imp: { cosa: "preventivi", es: [["Fam. Gatti", "Sostituzione caldaia", "@d-1", "2.900 €"]] },
        r: [["Marco Sechi", "Pompa di calore al posto della caldaia", "@d-3", "9.800 €", "wait|In attesa"], ["Fam. Conti", "Bagno nuovo: impianti", "@d-1", "4.600 €", "wait|In attesa"], ["Condominio Ulivi", "Sostituzione bollitore centrale", "@d-14", "7.200 €", "no|Da sollecitare"], ["Bar Sport", "Addolcitore e filtri", "@d-12", "1.350 €", "no|Da sollecitare"], ["Studio Moretti", "Climatizzatore 3 split", "@d-20", "4.100 €", "ok|Accettato"], ["Sig. Pellegrini", "Caldaia a condensazione", "@d-40", "3.100 €", "|Rifiutato"]] },
      { t: "ia", w: "m", h: "Preventivo dal sopralluogo", p: "Dalle note del sopralluogo dalla Fam. Conti (foto, misure, impianto esistente) una prima bozza con le voci di listino. Le quantità le controlla il tecnico.", a: ["Apri la bozza"], bozza: "Preventivo · impianti bagno Fam. Conti (esempio)\nSmontaggio sanitari e vecchie tubazioni: 420 €\nNuovo impianto acqua calda e fredda, multistrato: 1.380 €\nScarichi e colonna: 690 €\nPiatto doccia filo pavimento e miscelatore termostatico: 1.240 €\nSanitari sospesi e cassetta incasso: 870 €\nTotale: 4.600 € + IVA · validità 30 giorni" },
      { t: "colonne", w: "m", h: "Preventivi inviati e accettati", u: "", x: ["mag", "giu", "lug", "ago", "set", "ott"], s: [{ n: "Inviati", v: [14, 19, 17, 6, 15, 16] }, { n: "Accettati", v: [7, 11, 9, 2, 8, 9], c: "p" }] }] },
    { id: "tecnici", nome: "Tecnici", ic: "helmet", b: [
      { t: "celle", w: "f", h: "Tecnici adesso", stati: ["ok|Libero", "acc|Da un cliente", "wait|In viaggio", "no|Assente"], r: [["Andrea", "acc|Da un cliente", "Sig.ra Galli · fine 11:30"], ["Marco", "ok|Libero", "in sede, carica il furgone"], ["Luca", "wait|In viaggio", "verso Condominio Ulivi · 11:08"], ["Davide", "acc|Da un cliente", "Fam. Conti · sopralluogo"], ["Simone", "no|Assente", "ferie, rientra @d+3"]] },
      { t: "tab", w: "f", h: "Il mese dei tecnici", esporta: "tecnici.csv", c: ["Tecnico", "Interventi", "Ore fatturate", "Tempo medio", "Risolti al primo passaggio", "Stato"],
        r: [["Andrea", "42", "118", "1 h 40", "91%", "ok|In linea"], ["Marco", "38", "131", "2 h 10", "88%", "ok|In linea"], ["Luca", "35", "102", "1 h 45", "83%", "ok|In linea"], ["Davide", "29", "97", "2 h 20", "79%", "wait|In formazione"], ["Simone", "18", "54", "1 h 50", "86%", "|In ferie"]] },
      { t: "colonne", w: "m", h: "Interventi per tecnico, questo mese", u: "", x: ["Andrea", "Marco", "Luca", "Davide", "Simone"], s: [{ n: "Interventi", v: [42, 38, 35, 29, 18] }] },
      { t: "scad", w: "m", h: "Reperibilità e turni", r: [[3, "Reperibilità del weekend", "Luca, con Andrea di riserva", "ok|Coperta"], [10, "Reperibilità del weekend", "manca il secondo tecnico", "wait|Da coprire"], [36, "Ferie di Natale", "chiusura dal 24 al 27", "info|In calendario"]] }] }
  ],
  crm: {
    nome: "Clienti", sing: "cliente", plur: "clienti", nomeCol: "Cliente",
    fasi: ["Richiesta", "Sopralluogo", "Preventivo", "Con contratto", "Saltuario"], toni: ["info", "wait", "acc", "ok", ""],
    campi: [{ k: "impianto", l: "Impianto", alias: ["caldaia", "apparecchio"] }],
    dati: [
      { nome: "Fam. Russo", tel: "333 412 2208", email: "russo.f@example.it", fase: "Con contratto", ultimo: 0, impianto: "Murale a condensazione", note: ["Caldaia in blocco, risolto"] },
      { nome: "Condominio Ulivi", tel: "081 555 3321", email: "amm.ulivi@example.it", fase: "Con contratto", ultimo: 0, impianto: "Centrale termica", note: ["Urgenza acqua calda scala B", "Preventivo bollitore da sollecitare"] },
      { nome: "Sig.ra Galli", tel: "320 771 8810", email: "galli@example.it", fase: "Con contratto", ultimo: 0, impianto: "Murale a gas", note: [] },
      { nome: "Studio Moretti", tel: "349 230 4476", email: "moretti@studio.example", fase: "Preventivo", ultimo: 4, impianto: "Climatizzatore 3 split", note: ["Installazione oggi alle 14"] },
      { nome: "Fam. Conti", tel: "338 554 3390", email: "conti@example.it", fase: "Sopralluogo", ultimo: 0, impianto: "Bagno nuovo", note: [] },
      { nome: "Bar Sport", tel: "331 867 0045", email: "barsport@example.it", fase: "Saltuario", ultimo: 0, impianto: "Idraulica", note: [] },
      { nome: "Pizzeria Napoli", tel: "329 145 9912", email: "pizzerianapoli@example.it", fase: "Con contratto", ultimo: 365, impianto: "Murale 35 kW", note: ["Controllo scaduto oggi", "Manutenzione 2025 ancora da pagare"] },
      { nome: "Marco Sechi", tel: "345 602 7783", email: "marco.sechi@example.it", fase: "Preventivo", ultimo: 3, impianto: "Pompa di calore", note: ["Vuole sostituire la caldaia entro l'inverno"] },
      { nome: "Scuola Arcobaleno", tel: "081 555 6060", email: "arcobaleno@scuola.example", fase: "Con contratto", ultimo: 6, impianto: "Centrale termica 180 kW", note: ["Siamo terzo responsabile"] }
    ],
    esempio: [["Nome", "Telefono", "Email", "Impianto", "Fase", "Note"], ["Fam. Bruno", "333 202 3030", "bruno@example.it", "Murale a condensazione", "Con contratto", ""], ["Sig. Pellegrini", "347 404 5050", "pellegrini@example.it", "Basamento a gas", "Con contratto", ""], ["Ottica Lume", "081 555 7070", "lume@example.it", "Pompa di calore", "Preventivo", ""], ["Fam. Rizzi", "320 707 8080", "rizzi@example.it", "Murale a condensazione", "Con contratto", ""]]
  },
  incassi: {
    base: 15200, voci: [["Condominio Ulivi", "Intervento urgente", 240, 0, "wait"], ["Pizzeria Napoli", "Manutenzione 2025", 160, -40, "no"], ["Studio Moretti", "Climatizzatore, acconto", 1200, 0, "wait"], ["Fam. Russo", "Sblocco caldaia", 90, 0, "ok"], ["Bar Sport", "Riparazione perdita", 120, 0, "ok"], ["Sig. Pellegrini", "Controllo e analisi fumi", 130, -12, "no"], ["Fam. Rizzi", "Manutenzione annuale", 110, 10, "wait"], ["Scuola Arcobaleno", "Canone terzo responsabile, 2ª rata", 725, 14, "wait"]],
    mesi: [["giu", 13.1], ["lug", 11.4], ["ago", 7.9], ["set", 14.8], ["ott", 17.2], ["nov", 15.2]],
    pd: [["Manutenzioni dimenticate (%)", 15, 2, "promemoria automatico 30 giorni prima"], ["Viaggi a vuoto in sede al mese", 20, 6, "scorte dei furgoni nel gestionale"], ["Fatture fatte a fine mese (%)", 100, 10, "fattura dal telefono a fine intervento"]],
    ia: { h: "Sollecito", p: "La Pizzeria Napoli ha la manutenzione dell'anno scorso ancora da pagare. Bozza da mandare insieme al promemoria del nuovo controllo.", a: ["Apri la bozza"], bozza: "Buongiorno, oltre al controllo annuale della caldaia (scade oggi), risulta ancora aperta la manutenzione dell'anno scorso (160 €). Possiamo sistemare tutto alla prossima visita. Termoidraulica Esempio" }
  },
  andamento: {
    fine: "2026-10",
    serie: [
      { nome: "Fatturato", u: "€", v: [16000, 16500, 15600, 13600, 11850, 10800, 11500, 12100, 10550, 7600, 13800, 16800, 16350, 17400, 16450, 14150, 12150, 11400, 12150, 13100, 11400, 7900, 14800, 17200] },
      { nome: "Interventi", u: "", v: [174, 178, 170, 149, 125, 122, 122, 136, 145, 95, 146, 169, 184, 178, 185, 159, 127, 126, 128, 145, 151, 101, 146, 174] },
      { nome: "Contratti attivi", u: "", media: true, v: [1102, 1108, 1115, 1121, 1124, 1128, 1131, 1135, 1137, 1138, 1146, 1158, 1167, 1176, 1184, 1190, 1194, 1199, 1203, 1208, 1211, 1213, 1224, 1240] },
      { nome: "Attesa media per le urgenze", u: "ore", media: true, meglio: "giu", v: [6.1, 6.4, 6.8, 5.9, 5.2, 4.8, 4.9, 5.0, 5.3, 5.6, 5.1, 5.4, 4.6, 4.4, 4.7, 4.1, 3.8, 3.6, 3.5, 3.6, 3.9, 4.0, 3.4, 3.1] }
    ],
    pila: { h: "Fatturato per tipo di intervento", nomi: ["Manutenzioni caldaie", "Riparazioni", "Installazioni", "Climatizzatori", "Contratti di assistenza"], v: [
      [5150, 4750, 4650, 4300, 3950, 3500, 3900, 4050, 3400, 2550, 4300, 5350, 5400, 6150, 5650, 4450, 4250, 3750, 4050, 4400, 4100, 2600, 4850, 6200],
      [4400, 4550, 4400, 3950, 3550, 3000, 3050, 3550, 3000, 1950, 4050, 4650, 4400, 4550, 4250, 3900, 3000, 2850, 2950, 3250, 3000, 2050, 3650, 4550],
      [3700, 3700, 3900, 3500, 2950, 2550, 2750, 2700, 2700, 1900, 3100, 4000, 3850, 4250, 3750, 3350, 2900, 2700, 2900, 3050, 2750, 1850, 3450, 4000],
      [1650, 1750, 1700, 1450, 1350, 1150, 1350, 1350, 1150, 850, 1450, 1800, 1900, 2000, 1750, 1550, 1350, 1200, 1300, 1500, 1300, 900, 1550, 1950],
      [1100, 1750, 950, 400, 50, 600, 450, 450, 300, 350, 900, 1000, 800, 450, 1050, 900, 650, 900, 950, 900, 250, 500, 1300, 500]
    ] },
    imbuto: { h: "Dalla chiamata al contratto", v: [["Richieste", 1220], ["Interventi fatti", 1040], ["Clienti tornati", 410], ["Contratti di manutenzione", 186]] },
    extra: [
      { t: "colonne", w: "l", h: "Ore fatturate e ore pagate, ultimi 6 mesi", u: "ore", x: ["mag", "giu", "lug", "ago", "set", "ott"], s: [{ n: "Ore fatturate", v: [418, 452, 401, 246, 470, 502], c: "t" }, { n: "Ore pagate ai tecnici", v: [640, 650, 655, 380, 660, 670], c: "p" }], esporta: "ore-tecnici.csv" },
      { t: "nota", w: "s", h: "In breve", r: ["Le ore fatturate sono il 75% di quelle pagate a ottobre, contro il 65% di maggio.", "L'attesa per le urgenze è passata da 5,4 ore a 3,1 in un anno.", "Agosto resta il mese più vuoto: è il momento giusto per le installazioni dei climatizzatori."] }
    ]
  }
};
