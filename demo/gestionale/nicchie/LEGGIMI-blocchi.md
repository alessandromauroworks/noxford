# Motore gestionali Noxford: file delle nicchie e blocchi (v4, 18/11/2026)

## Dove si lavora

- Un file per nicchia: `nicchie/<chiave>.js`. Ogni agente tocca **solo il suo file**.
- Il file fa sempre così:
  ```js
  window.NICCHIE = window.NICCHIE || {};
  window.NICCHIE.patronato = { ... };
  ```
- `nicchie/indice.js` elenca le nicchie del selettore (chiave e nome). Lo cura il motore: non serve toccarlo.
- Il motore (`app.js`, `grafici.js`, `style.css`) e il kit (`assets/kit/`) non si toccano.
- Indirizzo: `index.html?nicchia=<chiave>&stile=a|b|c|d&tema=chiaro|scuro&vetro=si|no&foto=1#<id-vista>`.
- Dati inventati e dichiarati in pagina. Testi in italiano naturale, niente frasi fatte.

## Struttura di una nicchia

```js
{
  nome: "Patronato e CAF Esempio", settore: "Patronato e CAF", sigla: "PC", tinta: "#2E7D6B", utente: "LB",
  foto: ["oggi", "pratiche", "assistiti", "incassi"],   // 4 viste per gli screenshot del portfolio
  viste: [ { id, nome, breve, ic, b: [blocchi] }, ..., { id: "assistiti", nome: "Assistiti", ic: "people", crm: true } ],
  crm: { ... },        // dati del CRM (vista con crm: true)
  incassi: { ... },    // genera la vista Incassi
  andamento: { ... }   // genera la vista Andamento
}
```

- **7-9 sezioni** in tutto, contando Andamento e Incassi che il motore aggiunge in fondo.
- `id` della vista: minuscole senza spazi (è l'hash `#id`). Non usare id che iniziano con `g-`.
- `breve` (facoltativo): nome corto della sezione. Si usa nella barra in basso del telefono (le prime 4 viste;
  le altre vanno in "Altro") e, quando `nome` supera i 14 caratteri, anche nel menu a icone del layout C e nel
  menu in alto del layout D (il nome intero resta per i lettori di schermo e come suggerimento al passaggio del mouse).
  Massimo 12 caratteri, parole intere: "Documenti", "Deleghe", "Planning", "Tassa sogg.", "Registro".
  Metti per prime le 4 sezioni più usate ogni giorno.
- `cerca` (facoltativo, nella nicchia accanto a `settore`): suggerimento della ricerca globale in alto, con le cose
  che quel mestiere cerca davvero, es. `cerca: "Cerca assistiti, pratiche INPS"`, `"Cerca ospiti, camere"`,
  `"Cerca clienti, fascicoli"`. Massimo 32 caratteri. Se manca vale "Cerca " + `crm.plur` + " e documenti".
- Layout D: le sezioni comuni (Agenda, Bilancio, Documenti, Registro) stanno nel menu "Gestione" in fondo alla barra;
  se le voci non stanno su una riga la barra va a capo, nessuna voce resta nascosta.
- `ic`: home, cal, people, doc, folder, box, grid, card, check, euro, receipt, scale, chair, helmet, flame,
  table, bed, chart, wrench, clock, mail, phone, star, shield, tag, truck, heart, pin, list, spark.
- Base comune: se la nicchia ha `andamento` compare la vista **Andamento**, se ha `incassi` la vista **Incassi**.
  Per spostarle nel menu mettile tu nella lista: `{ id: "andamento", nome: "Andamento", ic: "chart" }` (senza `b`).
  Con `b` la vista è tua e il motore non la genera.

## Valori comuni

- Stati (toni): `"ok|Testo"` verde, `"wait|Testo"` arancio, `"no|Testo"` rosso, `"acc|Testo"` colore del brand, `"info|Testo"` blu, `"|Testo"` grigio.
- `"@d+3"` / `"@d-2"` = data di oggi più o meno N giorni (es. "19 nov").
- `w` = larghezza su computer (griglia di 12): `"s"` 4, `"m"` 6, `"l"` 8, `"f"` 12. Sul telefono tutto va a tutta larghezza.
- `u` (unità dei numeri): `"€"` euro, `"k"` migliaia di euro, `"%"`, `""` numero semplice, altro testo = suffisso (es. `"ore"`).

## Blocchi di base

| t | formato |
|---|---|
| `kpi` | `{t:"kpi", v:[["Etichetta", "Valore", "nota", "su"|"giu"]]}` 1-4 riquadri, sempre a tutta larghezza |
| `lista` | `{t:"lista", h, r:[["9:00", "Titolo", "sotto", "acc|In corso"]]}` agenda a righe |
| `tab` | `{t:"tab", h, c:["Col1",...,"Stato"], r:[[...celle, "ok|Stato"]], filtro:true, azione:{l:"Segna pagato", a:"ok|Pagato"}, esporta:"file.csv", imp:{cosa:"pratiche", es:[[...celle senza stato]]}}` |
| `celle` | `{t:"celle", h, r:[["Nome", "ok|Libero", "nota"]], stati:["ok|Libero","no|Occupato"]}` riquadri cliccabili |
| `agenda` | `{t:"agenda", h, ris:["Sala 1","Sala 2"], da:8, a:19, ev:[[indiceRisorsa, inizio, durata, "Titolo", "sotto", "acc"|"ok"|"wait"|""]]}` (ore decimali: 9.5 = 9:30) |
| `scad` | `{t:"scad", h, r:[[giorniDaOggi, "Titolo", "sotto", "wait|Stato"]]}` |
| `avanz` | `{t:"avanz", h, r:[["Nome", 65, "nota"]]}` barre di avanzamento in % |
| `barre` | `{t:"barre", h, u, v:[["giu", 24.1], ...]}` colonnine semplici (per serie vere usa `colonne`) |
| `check` | `{t:"check", h, r:[["Cosa fare", "nota" (se inizia con "fatto" è spuntato)]]}` |
| `ia` | `{t:"ia", h, p:"testo", a:["Pulsante"], bozza:"testo completo"}` sempre dichiarato come esempio |
| `pd` | `{t:"pd", h, r:[["Indicatore", prima, dopo, "nota"]], su:true se più alto è meglio}` |

### Tabelle (`tab`): uguali in tutte le nicchie

- **Cerca** dentro la tabella (da 4 righe in su; `cerca:false` per toglierla).
- **Esporta** CSV sempre (righe visibili, con filtro e ricerca). Nome file: `esporta:"nome.csv"`, altrimenti dal titolo. `esporta:false` per toglierlo.
- **Importa** CSV o Fogli Google solo se metti `imp` (dove ha senso: clienti, pratiche, articoli, prodotti...).
- `filtro:true` mostra le chip per stato (ultima colonna). `azione` aggiunge il pulsante sulla riga.

## Grafici (SVG, `grafici.js`)

Tocco o passaggio del mouse mostra i valori; con la tastiera si usano le frecce. Ogni grafico ha titolo, testo
alternativo e tabella nascosta per i lettori di schermo. Colori: serie principale = tinta della nicchia,
confronto = grigio tratteggiato, categorie = palette fissa (massimo 5: dalla sesta in poi vanno in "Altro").
`esporta:"file.csv"` (o `true`) aggiunge il pulsante Esporta con i dati del grafico.

### `linea`: andamento nel tempo (1-2 serie, area leggera sotto la prima)
```js
{ t: "linea", w: "l", h: "Fatturato, ultimi 12 mesi", u: "€",
  x: ["nov","dic","gen","feb","mar","apr","mag","giu","lug","ago","set","ott"],
  xl: ["novembre 2025", ..., "ottobre 2026"],       // facoltativo: etichette lunghe per il tooltip
  confronto: true,                                  // 2a serie grigia tratteggiata (anno prima)
  s: [ { n: "Quest'anno", v: [24100, 26800, ...] }, { n: "Anno prima", v: [22500, 24900, ...] } ],
  area: true }                                      // false per togliere l'area
```
Un valore `null` lascia un buco nella linea (es. mesi non ancora arrivati).

### `colonne`: confronto tra mesi o categorie (affiancate o impilate)
```js
{ t: "colonne", w: "m", h: "Prime visite, ultimi 6 mesi", u: "", x: ["mag","giu","lug","ago","set","ott"],
  s: [ { n: "Prime visite", v: [21, 18, 22, 9, 24, 27] } ] }                 // una serie: valori sopra le colonne (fino a 8)
{ t: "colonne", w: "l", h: "Incassi per servizio", u: "€", pila: true, x: [...],
  s: [ { n: "Pulizia", v: [...] }, { n: "Impianti", v: [...] }, { n: "Ortodonzia", v: [...] } ] }   // impilate
```
Con `confronto: true` e 2 serie: tinta + grigio (quest'anno contro anno prima).
Per un colore preciso: `{ n, v, c: "t" }` (tinta), `"p"` (grigio), `"1"`…`"5"` (palette).

### `torta`: ciambella con legenda e percentuali
```js
{ t: "torta", w: "m", h: "Da dove arrivano i pazienti", u: "", centro: "Pazienti",
  v: [["Passaparola", 48], ["Google", 31], ["Instagram", 12], ["Convenzioni", 9]] }
```
Ordinata dal più grande; tocco su una fetta o sulla legenda per vedere la sua percentuale al centro.

### `confronto`: KPI con variazione rispetto allo stesso periodo dell'anno prima
```js
{ t: "confronto", h: "Ottobre contro ottobre 2025",            // h facoltativo
  v: [ ["Fatturato", 28900, 26400, "€"],
       ["Disdette", 14, 19, "", "giu"],                        // "giu" = scendere è un bene (freccia verde)
       ["Occupazione", 81.5, 78, "%", "su", "ottobre 2025"] ] } // 6° valore = testo del confronto
```
Formato riga: `[etichetta, valore ora, valore prima, unità, "su"|"giu" (cosa è meglio), testo confronto]`. Sempre a tutta larghezza, 1-4 riquadri.

### `imbuto`: dai contatti ai clienti
```js
{ t: "imbuto", w: "s", h: "Dalla richiesta al cantiere", u: "", nota: "ultimi 12 mesi",
  v: [["Richieste", 176], ["Sopralluoghi", 98], ["Preventivi", 71], ["Cantieri firmati", 26]] }
```
Mostra la percentuale tra un passo e il successivo e quella totale.

### `nota`: frasi brevi ("In breve")
```js
{ t: "nota", w: "s", h: "In breve", r: ["Ottobre è il mese migliore dell'anno.", "Le disdette sono calate."] }
```

## Base comune

### `andamento` → vista Andamento (generata dal motore)
```js
andamento: {
  fine: "2026-10",                    // ultimo mese con dati (AAAA-MM). Ogni serie ha 24 valori: il primo è il più vecchio
  serie: [                            // 1-4 serie; la prima è la principale
    { nome: "Fatturato", u: "€", v: [ ...24 numeri ] },
    { nome: "Prime visite", u: "", v: [ ...24 ] },
    { nome: "Occupazione media", u: "%", media: true, v: [ ...24 ] },   // media: si fa la media, non la somma
    { nome: "Disdette", u: "", meglio: "giu", v: [ ...24 ] }           // meglio "giu": scendere è un bene
  ],
  pila: { h: "Fatturato per tipo di cura", nomi: ["Implantologia", "Conservativa", "Ortodonzia", "Igiene", "Protesi"],
          v: [ [ ...24 ], [ ...24 ], ... ] },  // una riga per voce (max 5), stessi mesi delle serie; la somma = serie[0]
  imbuto: { h: "Dalla prima visita al piano di cura", v: [["Prime visite", 236], ["Preventivi", 171], ["Piani accettati", 118]] }, // valori su 12 mesi
  extra: [ ...blocchi in più in fondo alla vista ]   // facoltativo
}
```
La vista mostra: periodo (3 mesi / 12 mesi / anno su anno) che ridisegna tutto, **Esporta CSV** dei dati del periodo,
riquadri `confronto` per ogni serie, linea (o colonne a 3 mesi) della serie principale con l'anno prima, frasi
"In breve" calcolate dai numeri, colonne della seconda serie, ciambella e colonne impilate di `pila`, imbuto.
I numeri devono essere coerenti con il resto della nicchia (es. gli ultimi mesi di `incassi.mesi`).

### `incassi` → vista Incassi
```js
incassi: { base: 21400,                        // già incassato nel mese oltre alle voci
  voci: [["Cliente", "Voce", 1450, -12, "no"]], // importo, giorni alla scadenza, "ok"|"wait"|"no"
  mesi: [["giu", 24.1], ...],                  // migliaia di euro, ultimi 6 mesi
  pd: [["Indicatore", prima, dopo, "nota"]],
  ia: { h, p, a, bozza } }
```

### `crm` → vista con `crm: true`
```js
crm: { nome: "Assistiti", sing: "assistito", plur: "assistiti", nomeCol: "Assistito",
  fasi: [5 fasi], toni: ["info","wait","acc","","ok"], campi: [{ k: "pratica", l: "Pratica", alias: ["tipo"] }],
  dati: [{ nome, tel, email, fase, ultimo: giorniFa, pratica, note: ["..."] }],
  esempio: [["Nome","Telefono","Email","Pratica","Fase","Note"], [...righe di esempio]] }
```
Il CRM ha già ricerca, filtri per fase, scheda, nuovo, importazione da CSV o Fogli Google ed esportazione.

## Base comune v4 (18/11/2026): cosa aggiunge il motore da solo

File del motore: `avvio.js` (tema e vetro prima del primo disegno, scarica subito la nicchia), `base-dati.js` (dati),
`base-viste.js` (viste comuni), `pdf.js` (PDF vero, si carica solo quando serve). Il kit non cambia.

- **Banner fisso** «Progetto dimostrativo · dati inventati» (nascosto solo con `foto=1`).
- **Un solo archivio per nicchia** nel browser (`localStorage` «g-dati-<nicchia>»): clienti del CRM con storico
  (chiamate, messaggi, appuntamenti, note), prossime azioni, documenti; movimenti di entrate e uscite in centesimi;
  chiusure dei mesi; obiettivi; registro delle modifiche. Resta dopo il ricaricamento. «Ripristina dati demo»
  (barra della demo, foglio Opzioni sul telefono, piede del CRM) riporta i dati di partenza.
  Finché l'utente non tocca niente, i dati si rigenerano da soli se cambia il mese o se cambia il file della nicchia.
- **CRM** (vista con `crm: true`): elenco o fasi, scheda completa con storico filtrabile, appuntamenti in arrivo,
  prossime azioni (spunta, aggiungi, togli), documenti allegati (si scaricano, non si aprono), registra contatto,
  modifica, elimina; importazione con anteprima, abbinamento colonne, **controllo doppioni** (unisci / salta / crea
  nuovo, per riga o per tutti) e riepilogo; esportazione CSV.
- **Sezioni comuni nel gruppo "Gestione"** in fondo al menu (sul telefono finiscono in "Altro"):
  Agenda (`#agenda`, giorno e settimana dagli appuntamenti del CRM), Bilancio (`#bilancio`), Documenti
  (`#archivio`, tutti i documenti dei clienti), Registro modifiche (`#registro`).
  Gli id `agenda`, `bilancio`, `archivio`, `registro` sono riservati: se la nicchia ne usa uno con `b`, vince la nicchia.
  Se la nicchia ha già una sezione che si chiama "Agenda" o "Documenti…", le comuni diventano "Appuntamenti" e "Archivio documenti".
- **Bilancio e storico del mese**: entrate, uscite, margine per servizio e categoria; confronto con il mese prima e con
  lo stesso mese dell'anno prima (sugli stessi giorni se il mese è in corso; differenza sempre in euro, percentuale solo
  con base da 1.000 € e sotto il 100%); da incassare e pagamenti nei 30 giorni; clienti nuovi, tornati, persi;
  servizio che rende di più e di meno; obiettivo; movimenti con la somma che torna al centesimo; storico mese per mese
  e anno per anno; chiusura automatica dal 1° del mese dopo; PDF e CSV. Scritto in pagina che è un bilancio di gestione, non fiscale.
  I movimenti nascono da `andamento` (prima serie in `€` o `k` che non sia una media, divisa per le voci di `pila`),
  da `incassi` (mese in corso: `base` + voci) e da uscite di esempio. «Segna incassato» in Incassi entra nel bilancio.
- **Ricerca globale** nella barra in alto (sul telefono la lente): clienti, righe di tutte le tabelle (pratiche,
  prodotti…), riquadri, scadenze, documenti, appuntamenti.
- **Notifiche** (campanella): righe dei blocchi `scad` entro 3 giorni non `ok|`, righe delle tabelle con stato che parla
  di scorte (`Sotto scorta`, `Esaurito`, `Da riordinare`, `Quasi finito`…), incassi scaduti o in scadenza, pagamenti
  entro 7 giorni, appuntamenti di oggi e domani, azioni del CRM scadute.
- **Registro delle modifiche**: ogni azione (CRM, agenda, bilancio, documenti, importazioni, pulsanti delle tabelle e
  dei riquadri `celle`) con chi, cosa, quando. Le azioni sulle tabelle e sui riquadri ora restano dopo il ricaricamento.
- **Connessione debole**: ogni modulo salva la bozza mentre si scrive; senza rete compare l'avviso in alto e, al ritorno
  della rete, le modifiche fatte offline vengono contate e salvate. Ogni modulo dice che è una prova e di non inserire dati veri.
- **Tasti rapidi** in alto a destra: giorno/notte e Liquid Glass (la scelta resta). Il vetro si spegne da solo su
  telefoni vecchi, connessione a risparmio dati, "meno trasparenza" o se lo schermo va a scatti.
- **CSV sicuri**: ogni esportazione mette un apostrofo davanti alle celle che iniziano con `= + - @`.
- **Sicurezza**: Content-Security-Policy con `script-src 'self'`, `referrer no-referrer`; `connect-src` apre solo
  `https://docs.google.com` e `https://*.googleusercontent.com` (Google risponde al CSV del foglio con un rinvio lì).

### Campi facoltativi nuovi per le nicchie (tutti opzionali)

```js
appuntamenti: { ris: ["Dott.ssa Neri", "Dott. Vitale"], da: 9, a: 19, cosa: "Visita" },
  // chi riceve gli appuntamenti nell'Agenda comune. Senza: il primo blocco `agenda` con al massimo 4 risorse
  // (salvo mezzi, sale, turni, udienze, tavoli), altrimenti una colonna sola "Agenda".
bilancio: {
  uscite: [["Personale", 0.30, true], ["Affitto e utenze", 0.08, true], ["Prodotti", 0.12]], // [voce, quota sulle entrate, fissa?]
  obiettivo: 30000,      // obiettivo di entrate del mese in corso, in euro (senza: +8% sullo stesso mese dell'anno prima)
  sogliaPersi: 90        // dopo quanti giorni senza contatti un cliente conta come perso (default 60)
},
crm: { dati: [{ ...,
  storico: [["chiamata", -3, "Ha chiesto il preventivo"], ["appuntamento", 2, "Prima visita"]], // tipo, giorni da oggi, testo
  azioni: [["Mandare il preventivo", 1]],                         // testo, giorni da oggi
  documenti: [["Consenso informato", "Consenso"]]                  // nome, tipo (si genera un PDF di esempio)
}] },
andamento: { serie: [{ nome: "Prezzo medio a notte", u: "€", media: true, pesi: [ ...24 notti vendute ] }] }
  // media pesata; senza `pesi` la media è dei mesi e la pagina lo scrive ("media dei mesi")
```

Consigli: per avere clienti "persi" e "tornati" nel bilancio servono alcuni `ultimo` oltre la soglia (es. 75, 120).
I nomi nelle frasi "In breve" tengono le maiuscole delle sigle e dei marchi (WhatsApp, IVA): scrivi i nomi delle voci come vanno letti.
