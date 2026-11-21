/* Gestionale dimostrativo Noxford · nicchia "palestra". Dati inventati: nomi, importi, ingressi, corsi.
   Dei certificati medici si mostrano solo tipo e scadenza, mai il contenuto. Formato dei blocchi: nicchie/LEGGIMI-blocchi.md
   Questo file definisce solo window.NICCHIE.palestra: non toccare gli altri file della cartella. */
window.NICCHIE = window.NICCHIE || {};
window.NICCHIE.palestra = {
  nome: "Palestra Esempio", settore: "Palestra", cerca: "Cerca iscritti, abbonamenti", sigla: "PA", tinta: "#23774A", utente: "LC",
  foto: ["oggi", "corsi", "abbonamenti", "andamento"],
  viste: [
    { id: "oggi", nome: "Oggi e ingressi", breve: "Oggi", ic: "home", b: [
      { t: "kpi", v: [["Ingressi oggi", "96", "media del mese: 102"], ["In sala adesso", "34", "su 120 posti"], ["Fermati al tornello", "3", "2 abbonamenti, 1 certificato"], ["Iscritti attivi", "412", "+18 a novembre", "su"]] },
      { t: "lista", w: "m", h: "Tornello, ultimi passaggi", r: [["10:58", "Riccardo Sala", "Annuale · badge 0412", "ok|Entrato"], ["10:51", "Sofia Riva", "Annuale · badge 0377", "ok|Entrato"], ["10:47", "Matteo Conti", "Mensile scaduto da 2 giorni", "no|Fermato"], ["10:44", "Elena Mura", "Certificato scaduto ieri", "no|Fermato"], ["10:40", "Andrea Bassi", "10 ingressi · ne restano 5", "ok|Entrato"], ["10:32", "Chiara Neri", "Prova gratuita · 1 di 3", "info|Prova"]] },
      { t: "colonne", w: "m", h: "Ingressi per fascia oraria, media del mese", u: "", x: ["7–9", "9–12", "12–14", "14–17", "17–19", "19–22"], s: [{ n: "Ingressi medi", v: [21, 14, 13, 9, 27, 18] }] },
      { t: "lista", w: "m", h: "Corsi di oggi", r: [["9:00", "Pilates", "Sala 2 · Marta · 12 su 14", "ok|Finito"], ["12:30", "Functional", "Sala 1 · Luca · 16 su 20", "|Prenotabile"], ["18:00", "Over 50", "Sala 1 · Dario · 10 su 12", "|Prenotabile"], ["18:30", "Spinning", "Sala bike · Ale · 20 su 20", "wait|Pieno · 6 in attesa"], ["19:30", "Yoga", "Sala 2 · Elisa · 9 su 15", "|Prenotabile"], ["20:00", "Boxe fit", "Sala 1 · Sara · 18 su 18", "wait|Pieno · 3 in attesa"]] },
      { t: "ia", w: "m", h: "Rischio abbandono", p: "11 iscritti non entrano da più di tre settimane, 7 hanno l'annuale. Un invito a una lezione di prova di un corso che non hanno mai fatto di solito ne riporta qualcuno.", a: ["Prepara i messaggi"], bozza: "Ciao Davide, è un po' che non ti vediamo! Giovedì alle 19:30 c'è yoga con Elisa e ci sono posti liberi: ti teniamo un posto? Palestra Esempio" }] },
    { id: "corsi", nome: "Corsi e sale", breve: "Corsi", ic: "cal", b: [
      { t: "kpi", v: [["Corsi oggi", "10", "in 3 sale"], ["Posti prenotati", "138 su 165", "84%"], ["In lista d'attesa", "9", "spinning e boxe"]] },
      { t: "agenda", w: "f", h: "Sale, oggi", ris: ["Sala 1 · Functional", "Sala 2 · Pilates e yoga", "Sala bike"], da: 7, a: 22,
        ev: [[0, 9, 1, "Cross training", "Luca · 14/16", "ok"], [0, 12.5, 1, "Functional", "Luca · 16/20", ""], [0, 18, 1, "Over 50", "Dario · 10/12", ""], [0, 20, 1, "Boxe fit", "Sara · 18/18", "wait"], [1, 9, 1, "Pilates", "Marta · 12/14", "ok"], [1, 11, 1, "Posturale", "Marta · 8/10", "acc"], [1, 19.5, 1, "Yoga", "Elisa · 9/15", ""], [2, 7.5, .75, "Spinning", "Ale · 20/20", "ok"], [2, 13, .75, "Spinning pranzo", "Ale · 11/20", ""], [2, 18.5, .75, "Spinning", "Ale · 20/20", "wait"]] },
      { t: "tab", w: "l", h: "Posti nei corsi della settimana", filtro: true, c: ["Corso", "Istruttore", "Giorni", "Posti", "Stato"], esporta: "corsi-settimana.csv",
        r: [["Spinning sera", "Ale", "lun, mer, ven", "20 su 20", "wait|Pieno"], ["Boxe fit", "Sara", "mar, gio", "18 su 18", "wait|Pieno"], ["Pilates", "Marta", "mar, gio", "12 su 14", "ok|Posti liberi"], ["Functional", "Luca", "lun–ven", "16 su 20", "ok|Posti liberi"], ["Over 50", "Dario", "mar, ven", "10 su 12", "ok|Posti liberi"], ["Yoga", "Elisa", "mer, sab", "9 su 15", "ok|Posti liberi"], ["Spinning pranzo", "Ale", "mar, gio", "11 su 20", "ok|Posti liberi"]] },
      { t: "avanz", w: "s", h: "Riempimento medio, ultimo mese", r: [["Spinning sera", 100, "6 in attesa: aprire un turno alle 19:30?"], ["Boxe fit", 96, ""], ["Pilates", 82, ""], ["Functional", 78, ""], ["Yoga", 58, "spostarlo alle 18?"], ["Spinning pranzo", 52, ""]] },
      { t: "nota", w: "s", h: "Regole di prenotazione", r: ["Si prenota dall'app fino a 2 ore prima.", "Disdetta gratuita fino a 3 ore prima.", "3 assenze senza disdetta: stop alle prenotazioni per 7 giorni.", "Se si libera un posto, entra il primo della lista d'attesa."] },
      { t: "ia", w: "l", h: "Un turno di spinning in più", p: "Lo spinning delle 18:30 è pieno da 5 settimane con 6 persone in lista d'attesa. La Sala bike è libera dalle 19:30. Un secondo turno alle 19:30 si riempirebbe quasi subito.", a: ["Scrivi alla lista d'attesa"], bozza: "Ciao! Da lunedì apriamo un secondo turno di spinning alle 19:30 con Ale. Sei in lista d'attesa per le 18:30: vuoi che ti spostiamo nel nuovo turno? Rispondi sì. Palestra Esempio" }] },
    { id: "abbonamenti", nome: "Abbonamenti e rinnovi", breve: "Rinnovi", ic: "card", b: [
      { t: "kpi", v: [["In scadenza", "27", "entro 15 giorni"], ["Già rinnovati", "9", "dei 27"], ["Rinnovi alla scadenza", "77%", "ottobre", "su"], ["Rate scadute", "1", "245 €, Davide Pinna"]] },
      { t: "tab", w: "f", h: "In scadenza entro 15 giorni", filtro: true, c: ["Iscritto", "Abbonamento", "Scadenza", "Ultimo ingresso", "Stato"], azione: { l: "Segna rinnovato", a: "ok|Rinnovato" }, esporta: "abbonamenti-in-scadenza.csv",
        r: [["Matteo Conti", "Mensile", "@d-2", "@d-24", "no|Scaduto"], ["Chiara Neri", "Mensile", "@d+4", "@d-6", "wait|Da proporre"], ["Giulia Ferri", "Trimestrale", "@d+9", "ieri", "wait|Da proporre"], ["Paolo Rizzi", "Annuale", "@d+12", "oggi", "acc|Proposto"], ["Lisa Gallo", "Trimestrale", "@d+14", "@d-1", "ok|Rinnovato"], ["Davide Pinna", "Annuale", "@d+6", "@d-22", "wait|Da proporre"], ["Andrea Bassi", "10 ingressi", "5 rimasti", "oggi", "acc|Proposto"]] },
      { t: "ia", w: "s", h: "Proposta di rinnovo", p: "Giulia viene 3 volte a settimana: con l'annuale spenderebbe 110 € in meno rispetto a 4 trimestrali. Bozza pronta.", a: ["Apri la bozza"], bozza: "Ciao Giulia, il tuo trimestrale scade tra 9 giorni. Visto che vieni spesso, con l'annuale (490 €) risparmieresti 110 € rispetto a rinnovare ogni tre mesi. Ne parliamo in reception?" },
      { t: "torta", w: "s", h: "Iscritti per abbonamento", u: "", centro: "Iscritti", v: [["Annuale", 188], ["Trimestrale", 97], ["Mensile", 79], ["10 ingressi", 48]] },
      { t: "colonne", w: "s", h: "Abbonamenti scaduti e rinnovati", u: "", x: ["mag", "giu", "lug", "ago", "set", "ott"], s: [{ n: "Scaduti", v: [41, 35, 29, 58, 47, 39], c: "p" }, { n: "Rinnovati", v: [27, 22, 15, 44, 34, 30], c: "t" }] },
      { t: "tab", w: "f", h: "Listino", c: ["Abbonamento", "Prezzo", "Cosa comprende", "Attivi", "Stato"], esporta: "listino-abbonamenti.csv",
        r: [["Annuale", "490 € · anche in 2 rate", "sala pesi e tutti i corsi", "188", "ok|In vendita"], ["Trimestrale", "150 €", "sala pesi e tutti i corsi", "97", "ok|In vendita"], ["Mensile", "55 €", "sala pesi e tutti i corsi", "79", "ok|In vendita"], ["10 ingressi", "70 €", "valido 4 mesi, solo sala pesi", "48", "ok|In vendita"], ["Studenti annuale", "390 €", "fino a 25 anni", "—", "wait|Da lanciare a gennaio"]] }] },
    { id: "iscritti", nome: "Iscritti", ic: "people", crm: true },
    { id: "certificati", nome: "Certificati medici", breve: "Certificati", ic: "shield", b: [
      { t: "kpi", v: [["Validi", "404", "21 scadono entro 30 giorni"], ["Scaduti", "6", "ingresso fermato al tornello"], ["Mancanti", "2", "nuovi iscritti, 15 giorni di tempo"]] },
      { t: "scad", w: "s", h: "Prossime scadenze", r: [[-1, "Elena Mura", "non agonistico", "no|Scaduto"], [3, "Sofia Riva", "non agonistico", "acc|Avvisata"], [5, "Nico Deiana", "agonistico, boxe", "wait|Da avvisare"], [8, "Giulia Ferri", "non agonistico", "wait|Da avvisare"], [12, "Riccardo Sala", "non agonistico", "acc|Avvisato"], [26, "Anna Melis", "non agonistico", "|Avviso tra 11 giorni"]] },
      { t: "nota", w: "s", h: "Cosa salva il gestionale", r: ["Solo tipo di certificato, data di rilascio e scadenza.", "Il contenuto del certificato non si copia e non si legge.", "Avviso automatico 30 e 7 giorni prima.", "Dal giorno dopo la scadenza il tornello non apre."] },
      { t: "ia", w: "s", h: "Avviso di scadenza", p: "Nico Deiana fa boxe e il suo certificato agonistico scade tra 5 giorni. Messaggio pronto, senza toni allarmati.", a: ["Apri la bozza"], bozza: "Ciao Nico, il tuo certificato per la boxe scade tra 5 giorni. Quando hai quello nuovo portalo in reception o mandane una foto qui: lo segniamo e continui ad allenarti senza stop. Palestra Esempio" },
      { t: "tab", w: "f", h: "Certificati", filtro: true, c: ["Iscritto", "Tipo", "Scadenza", "Avvisato", "Stato"], azione: { l: "Segna consegnato", a: "ok|Valido" }, esporta: "certificati.csv",
        imp: { cosa: "certificati", es: [["Paolo Rizzi", "Non agonistico", "12/03/2027", "no"], ["Lisa Gallo", "Non agonistico", "30/06/2027", "no"]] },
        r: [["Elena Mura", "Non agonistico", "@d-1", "2 volte", "no|Scaduto"], ["Matteo Conti", "Non agonistico", "@d-9", "3 volte", "no|Scaduto"], ["Sofia Riva", "Non agonistico", "@d+3", "sì", "wait|In scadenza"], ["Nico Deiana", "Agonistico, boxe", "@d+5", "no", "wait|In scadenza"], ["Marta Cossu", "—", "manca", "sì", "no|Mancante"], ["Riccardo Sala", "Non agonistico", "@d+12", "sì", "wait|In scadenza"], ["Andrea Bassi", "Non agonistico", "set 2027", "—", "ok|Valido"]] }] },
    { id: "pt", nome: "Personal trainer", breve: "Trainer", ic: "star", b: [
      { t: "kpi", v: [["Lezioni a novembre", "86", "fino a oggi"], ["Pacchetti attivi", "23", "5 quasi finiti"], ["Incasso personal", "3.010 €", "a novembre"], ["Da pagare ai trainer", "1.682 €", "a fine mese"]] },
      { t: "agenda", w: "f", h: "Personal trainer, oggi", ris: ["Luca", "Marta", "Dario", "Sara"], da: 7, a: 22,
        ev: [[0, 7, 1, "Riccardo Sala", "Forza · 4/10", "ok"], [0, 14, 1, "Paolo Rizzi", "Scheda nuova", ""], [0, 17, 1, "Lisa Gallo", "Dimagrimento · 7/10", ""], [1, 8, 1, "Anna Melis", "Postura · 2/5", "ok"], [1, 13, 1, "Giulia Ferri", "Pilates 1:1", ""], [2, 10, 1, "Franco Pala", "Over 60 · 9/10", "acc"], [2, 16, 1, "Lucia Atzeni", "Rientro dopo pausa", ""], [3, 18, 1, "Nico Deiana", "Boxe · 3/5", ""], [3, 21, 1, "Ugo Pes", "Prova gratuita", "wait"]] },
      { t: "tab", w: "f", h: "Pacchetti personal", filtro: true, c: ["Iscritto", "Trainer", "Pacchetto", "Lezioni fatte", "Stato"], azione: { l: "Segna rinnovato", a: "ok|Rinnovato" }, esporta: "pacchetti-personal.csv",
        r: [["Franco Pala", "Dario", "10 lezioni · 350 €", "9 di 10", "wait|Quasi finito"], ["Lisa Gallo", "Luca", "10 lezioni · 350 €", "7 di 10", "acc|In corso"], ["Riccardo Sala", "Luca", "10 lezioni · 350 €", "4 di 10", "acc|In corso"], ["Nico Deiana", "Sara", "5 lezioni · 185 €", "3 di 5", "acc|In corso"], ["Anna Melis", "Marta", "5 lezioni · 185 €", "2 di 5", "acc|In corso"], ["Elisa Porcu", "Marta", "5 lezioni · 185 €", "5 di 5", "wait|Finito, da rinnovare"]] },
      { t: "tab", w: "m", h: "Compensi dei trainer, novembre", c: ["Trainer", "Lezioni", "A lezione", "Da pagare", "Stato"], esporta: "compensi-trainer.csv",
        r: [["Luca", "31", "20 €", "620 €", "wait|Da pagare"], ["Marta", "24", "20 €", "480 €", "wait|Da pagare"], ["Dario", "19", "18 €", "342 €", "wait|Da pagare"], ["Sara", "12", "20 €", "240 €", "wait|Da pagare"]] },
      { t: "colonne", w: "m", h: "Lezioni di personal, ultimi 6 mesi", u: "", x: ["mag", "giu", "lug", "ago", "set", "ott"], s: [{ n: "Lezioni", v: [121, 118, 84, 40, 131, 142] }] },
      { t: "ia", w: "f", h: "A chi proporre un personal", p: "14 iscritti hanno chiesto una scheda nuova negli ultimi 2 mesi e non hanno mai fatto un personal. Una lezione di prova con il trainer della sala di solito diventa un pacchetto per uno su quattro.", a: ["Mostra i 14 iscritti"], bozza: "Esempio di messaggio: Ciao Paolo, hai chiesto una scheda nuova: se vuoi, Luca ti fa una prima lezione di personal gratis per impostarla bene. Martedì o giovedì alle 14? Palestra Esempio" }] },
    { id: "incassi", nome: "Incassi", ic: "euro" },
    { id: "andamento", nome: "Andamento", ic: "chart" }
  ],
  crm: {
    nome: "Iscritti", sing: "iscritto", plur: "iscritti", nomeCol: "Iscritto",
    fasi: ["Contatto", "Prova", "Iscritto", "A rischio", "Scaduto"], toni: ["info", "acc", "ok", "wait", "no"],
    campi: [{ k: "abb", l: "Abbonamento", alias: ["abbonamento", "piano"] }, { k: "cert", l: "Certificato fino al", alias: ["certificato", "scadenza certificato"] }],
    dati: [
      { nome: "Riccardo Sala", tel: "333 412 9087", email: "riccardo.sala@example.it", fase: "Iscritto", ultimo: 0, abb: "Annuale", cert: "tra 12 giorni", note: ["Personal con Luca, 4 di 10"] },
      { nome: "Giulia Ferri", tel: "347 098 1123", email: "giulia.ferri@example.it", fase: "Iscritto", ultimo: 1, abb: "Trimestrale", cert: "tra 8 giorni", note: ["Proporre l'annuale"] },
      { nome: "Matteo Conti", tel: "320 771 5546", email: "matteo.conti@example.it", fase: "Scaduto", ultimo: 24, abb: "Mensile", cert: "scaduto", note: ["Fermato al tornello oggi"] },
      { nome: "Sofia Riva", tel: "349 230 7781", email: "sofia.riva@example.it", fase: "Iscritto", ultimo: 0, abb: "Annuale", cert: "tra 3 giorni", note: [] },
      { nome: "Andrea Bassi", tel: "338 554 0039", email: "andrea.bassi@example.it", fase: "Iscritto", ultimo: 0, abb: "10 ingressi", cert: "set 2027", note: ["Ne restano 5"] },
      { nome: "Chiara Neri", tel: "331 867 2264", email: "chiara.neri@example.it", fase: "Prova", ultimo: 0, abb: "Prova gratuita", cert: "—", note: ["Interessata al pilates"] },
      { nome: "Davide Pinna", tel: "329 145 8803", email: "davide.pinna@example.it", fase: "A rischio", ultimo: 22, abb: "Annuale", cert: "mag 2027", note: ["Rata 2 di 2 scaduta"] },
      { nome: "Elena Mura", tel: "342 730 6618", email: "elena.mura@example.it", fase: "Iscritto", ultimo: 0, abb: "Trimestrale", cert: "scaduto ieri", note: ["Porta il certificato domani"] },
      { nome: "Nico Deiana", tel: "320 999 3434", email: "nico.deiana@example.it", fase: "Iscritto", ultimo: 2, abb: "Annuale", cert: "tra 5 giorni", note: ["Boxe: serve l'agonistico"] },
      { nome: "Marta Cossu", tel: "345 602 1170", email: "marta.cossu@example.it", fase: "Contatto", ultimo: 1, abb: "—", cert: "—", note: ["Ha scritto su Instagram"] }
    ],
    esempio: [["Nome", "Telefono", "Email", "Abbonamento", "Certificato fino al", "Fase", "Note"], ["Paolo Rizzi", "333 777 1212", "paolo.rizzi@example.it", "Annuale", "12/03/2027", "Iscritto", ""], ["Lisa Gallo", "347 888 2323", "lisa.gallo@example.it", "Trimestrale", "30/06/2027", "Iscritto", ""], ["Ugo Pes", "320 999 4545", "ugo.pes@example.it", "Prova gratuita", "", "Prova", "Vuole provare boxe"], ["Anna Melis", "349 111 4545", "anna.melis@example.it", "Mensile", "14/12/2026", "A rischio", "Assente da 3 settimane"]]
  },
  incassi: {
    base: 21700, voci: [["Matteo Conti", "Rinnovo mensile", 55, -2, "no"], ["Giulia Ferri", "Rinnovo trimestrale", 150, 9, "wait"], ["Paolo Rizzi", "Rinnovo annuale", 490, 12, "wait"], ["Lisa Gallo", "Trimestrale", 150, -1, "ok"], ["Riccardo Sala", "Personal · 10 lezioni", 350, -3, "ok"], ["Chiara Neri", "Mensile", 55, 4, "wait"], ["Davide Pinna", "Rata annuale 2 di 2", 245, -7, "no"], ["Franco Pala", "Personal · rinnovo", 350, 3, "wait"]],
    mesi: [["giu", 19.8], ["lug", 15.1], ["ago", 8.7], ["set", 31.2], ["ott", 24.6], ["nov", 21.7]],
    pd: [["Iscritti persi alla scadenza (%)", 34, 19, "rinnovo proposto 15 giorni prima"], ["Ingressi con abbonamento scaduto", 9, 0, "tornello collegato al gestionale"], ["Certificati scaduti in sala", 14, 0, "avviso 30 e 7 giorni prima"]],
    ia: { h: "Rate e rinnovi scaduti", p: "Due pagamenti sono scaduti: Matteo Conti (mensile) e Davide Pinna (rata annuale). Bozza di messaggio senza toni duri.", a: ["Apri la bozza"], bozza: "Ciao Davide, ti ricordiamo la seconda rata dell'annuale (245 €). Puoi saldarla in reception o con il link di pagamento. Ti aspettiamo in sala! Palestra Esempio" }
  },
  andamento: {
    fine: "2026-10",
    serie: [
      { nome: "Fatturato", u: "€", v: [20200, 15300, 25700, 20400, 19300, 17800, 17900, 19800, 14900, 8500, 30700, 24100, 20900, 16500, 27100, 21400, 20500, 19000, 18800, 19800, 15100, 8700, 31200, 24600] },
      { nome: "Nuovi iscritti", u: "", v: [21, 12, 43, 27, 23, 22, 19, 21, 14, 9, 44, 29, 22, 13, 46, 28, 25, 23, 21, 22, 15, 9, 48, 31] },
      { nome: "Iscritti attivi", u: "", media: true, v: [368, 357, 379, 387, 393, 396, 394, 390, 373, 349, 364, 376, 383, 373, 398, 407, 415, 419, 419, 416, 400, 376, 395, 409] },
      { nome: "Ingressi al giorno", u: "", media: true, v: [92, 75, 102, 101, 98, 95, 87, 74, 60, 35, 95, 94, 96, 78, 107, 106, 104, 101, 92, 79, 64, 38, 103, 102] }
    ],
    pila: { h: "Fatturato per voce", nomi: ["Abbonamenti annuali", "Mensili", "Corsi", "Personal training", "Bar e integratori"], v: [
      [8800, 6600, 11000, 8100, 8100, 8000, 7800, 8700, 6700, 3800, 14000, 11100, 8600, 7600, 12600, 10100, 9300, 8400, 8500, 9000, 6900, 3700, 14200, 10800],
      [5100, 4000, 6600, 5100, 5000, 4300, 4400, 4800, 3300, 1900, 7500, 5700, 4800, 3900, 6000, 4600, 4400, 4200, 4300, 4100, 3400, 1800, 6500, 5200],
      [3600, 2500, 4500, 3600, 3200, 3200, 3000, 3400, 2500, 1400, 5100, 4300, 3500, 2800, 4400, 3600, 3500, 3200, 3000, 3500, 2600, 1400, 5500, 4400],
      [2300, 1700, 3000, 2200, 2200, 2000, 1900, 2300, 1600, 900, 3500, 2600, 2300, 1800, 2900, 2400, 2200, 2000, 2000, 2200, 1700, 1000, 3400, 2600],
      [400, 500, 600, 1400, 800, 300, 800, 600, 800, 500, 600, 400, 1700, 400, 1200, 700, 1100, 1200, 1000, 1000, 500, 800, 1600, 1600]
    ] },
    imbuto: { h: "Dal contatto all'iscrizione", v: [["Contatti", 780], ["Prove gratuite", 430], ["Iscritti", 303]] },
    extra: [
      { t: "torta", w: "m", h: "Da dove arrivano i nuovi iscritti, ultimi 12 mesi", u: "", centro: "Nuovi iscritti", esporta: "provenienza-iscritti.csv", v: [["Passaparola", 98], ["Instagram", 74], ["Google", 52], ["Passavano davanti", 41], ["Convenzioni aziendali", 38]] },
      { t: "colonne", w: "m", h: "Iscritti persi, ultimi 6 mesi", u: "", x: ["mag", "giu", "lug", "ago", "set", "ott"], s: [{ n: "Persi", v: [21, 25, 31, 33, 29, 17] }] }
    ]
  }
};
