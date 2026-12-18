# Ricerca: regolamento e riferimenti per la versione digitale

**Aggiornato al 18 dicembre 2026.** Questo appunto raccoglie fatti verificabili e idee di adattamento; non sostituisce il regolamento, non trascrive le carte e non stabilisce ancora le regole della versione digitale.

## Stato del gioco

Il titolo non risulta un'uscita futura: [Asmodee Italia lo ha nel catalogo](https://www.asmodee.it/product/dio-hitler-e-gandhi-entrano-in-un-bar/) con link per trovare un rivenditore e il regolamento scaricabile. Anche il sito ufficiale del produttore [Creative Toys](https://creativetoys.pt/en/products/deus-hitler-e-gandhi-entram-num-bar) mostra il prodotto acquistabile. Queste pagine confermano che il gioco è già distribuito; non indicano una data precisa di prima uscita.

Le schede ufficiali riportano dati d'età diversi: Asmodee Italia indica 14+, mentre Creative Live Games indica 18+. Perciò il prototipo non dovrebbe fissare o reinterpretare il rating: fa fede l'edizione fisica scelta per il mercato e il testo aggiornato del relativo editore.

## Regole ufficiali, in breve

La fonte principale è il [regolamento italiano scaricabile da Asmodee](https://cdn.svc.asmodee.net/production-asmodeeit/uploads/2026/05/Dio_Hitler_e_Gandhi_entrano_in_un_bar-ITA.pdf). La [scheda del produttore Creative Live Games](https://creativelive.games/produtos/god-hitler-and-gandhi-walk-into-a-bar/) offre una seconda descrizione ufficiale. In sintesi:

1. **Ruoli e obiettivo.** Una persona interpreta Dio; gli altri si dividono in due squadre. Gandhi difende l'affermazione della carta, Hitler la attacca. Vince la prima squadra che conquista cinque carte Dibattito.
2. **Preparazione.** Dio riceve martelletto e dado. Ogni squadra parte con tre gettoni Aiuto. Le carte Dibattito si tengono coperte.
3. **Criterio.** Dio tira il dado per stabilire il criterio che userà per giudicare quel dibattito. Il regolamento italiano elenca umorismo, abilità dialettiche, discorso ispirato, velocità di ragionamento e improvvisazione.
4. **Carta e aiuto.** Dio pesca e legge l'affermazione, poi assegna i ruoli Gandhi e Hitler alle squadre. Se una squadra chiede per prima un aiuto, paga un gettone per vedere i suggerimenti argomentativi sul retro della carta.
5. **Dibattito.** Dio avvia la sessione con il martelletto e Hitler inizia. Le squadre intervengono a turno, fino a tre round di argomentazioni ciascuna; Dio deve dare loro opportunità uguali. Il foglio italiano menziona due minuti per squadra e rimanda al timer ufficiale.
6. **Sentenza.** Allo scadere, Dio batte il martelletto, assegna la carta alla squadra vincente e si passa a un nuovo dibattito. Si può anche giocare senza gettoni Aiuto.

### Dettagli da non assumere senza chiarimento

- Il PDF italiano dice **due minuti per squadra** e consente fino a tre round di argomentazioni per squadra, ma non chiarisce del tutto se i due minuti siano il totale della squadra o il tempo di ciascuno dei suoi interventi. La pagina Creative Live Games descrive invece **un minuto di preparazione** prima dell'attacco e della difesa. La sequenza e il timer vanno verificati sull'edizione effettivamente posseduta; i cinque minuti di ricerca immaginati per la versione digitale sono una variante nuova, non una regola confermata.
- Il foglio italiano elenca cinque criteri, mentre l'oggetto è un dado: dal testo accessibile non si ricava con sicurezza la sesta faccia.
- Il regolamento ufficiale prescrive il criterio, l'ordine iniziale e il tempo, ma non cita penalità per sovrapporsi o per parlare fuori turno. Punti di penalità, microfoni o pulsanti “ordine” sarebbero regole opzionali da progettare.

## Spunti per la versione digitale (proposte, non regole ufficiali)

- **Base fedele:** una persona fa da giudice/Dio; due squadre; criterio sorteggiato; carta in evidenza; Gandhi difende e Hitler attacca; gettoni Aiuto e traguardo a cinque carte. Conservare una modalità che rispecchia l'edizione scelta.
- **Regolazione del ritmo:** interruttori indipendenti per timer, preparazione, interventi a turno e durata massima. Preimpostare i valori sul regolamento; consentire un'opzione breve per le serate veloci. L'idea di cinque minuti di ricerca va presentata come modalità personalizzata.
- **Martelletto come comando:** una pressione avvia il dibattito, un'altra chiude il tempo e apre la sentenza. “Ordine” può essere un comando separato opzionale; evitare di conteggiare automaticamente le sovrapposizioni finché il gruppo non sceglie una regola misurabile.
- **Punto e riepilogo:** alla sentenza, il giudice assegna la carta a una squadra; mostrare il punteggio aggiornato e conservare un registro dei temi/criteri/vincitori per il riepilogo. La scheda vinta, non un punto extra per azioni non previste, è l'unità di punteggio di base.
- **Uso su TV:** una vista condivisa, leggibile a distanza, con tema al centro e controlli rapidi per il giudice. Si può usare da un solo computer collegato alla TV; un sito statico su GitHub Pages non sincronizza da solo telefoni o browser separati, quindi il multiplayer remoto richiederebbe un servizio aggiuntivo.
- **Dati:** tenere le carte in un file dati versionabile (ad esempio JSON) è sufficiente per un catalogo locale e facilita filtri e categorie. XML non è necessario salvo un vincolo concreto di importazione.
- **Diritti e contenuti:** nella prima demo utilizzare temi di esempio scritti apposta o forniti dall'utente, non scansioni, immagini, testi delle carte o componenti grafici originali. La scheda ufficiale del prodotto offre accesso alle istruzioni, non una licenza per ripubblicare mazzo e illustrazioni.

## Riferimento UX: Gartic Phone

La [pagina ufficiale “Come si gioca”](https://garticphone.com/en) spiega il gioco in passaggi brevi e sequenziali; la [lobby ufficiale](https://garticphone.com/lobby) presenta più preset, ciascuno con una differenza di regole esplicitata. Per il nostro progetto sono spunti utili: modalità selezionabili prima dell'avvio, descrizioni di una riga, fasi visive chiare e riepilogo/rivelazione finale. È una lezione di struttura e ritmo, non una richiesta di replicare logo, illustrazioni, testo o schermate di Gartic Phone.

## Decisioni da prendere insieme

1. L'edizione di riferimento è quella italiana Asmodee? Quale interpretazione del timer useremo finché la discrepanza dei due minuti non viene chiarita?
2. La prima versione è un **tabellone digitale per una stanza** (giocatori presenti, un computer e TV) o deve già supportare squadre da browser diversi?
3. Quali modalità vuoi conservare: regole originali, partita breve, tempo libero, preparazione/ricerca, oppure varianti con penalità per sovrapporsi?
4. Le carte saranno esclusivamente temi originali o creati dagli utenti, in attesa di chiarire eventuali diritti digitali sui contenuti ufficiali?
5. Il giudice può assegnare la vittoria liberamente, oppure vuoi rendere disponibili voti/criteri aggiuntivi? Nel regolamento base decide Dio.

## Fonti consultate

- [Asmodee Italia — scheda del prodotto](https://www.asmodee.it/product/dio-hitler-e-gandhi-entrano-in-un-bar/)
- [Asmodee Italia — regolamento PDF in italiano](https://cdn.svc.asmodee.net/production-asmodeeit/uploads/2026/05/Dio_Hitler_e_Gandhi_entrano_in_un_bar-ITA.pdf)
- [Creative Live Games — scheda e istruzioni del produttore](https://creativelive.games/produtos/god-hitler-and-gandhi-walk-into-a-bar/)
- [Creative Toys — scheda di vendita ufficiale](https://creativetoys.pt/en/products/deus-hitler-e-gandhi-entram-num-bar)
- [Gartic Phone — guida ufficiale](https://garticphone.com/en)
- [Gartic Phone — lobby e preset ufficiali](https://garticphone.com/lobby)
