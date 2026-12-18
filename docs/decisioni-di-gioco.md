# Decisioni di gioco

## Confermato il 18 dicembre 2026

- Una schermata di gioco condivisa su un computer collegato a una TV.
- Ricerca e durata di ogni turno sono configurabili all'avvio; la Carta Dibattito resta leggibile quattro secondi prima della ricerca.
- Il timer del turno può essere disattivato inserendo zero.
- Il dado digitale viene lanciato dopo la ricerca e determina il Criterio; se la fisica 3D non è disponibile resta disponibile un dado semplificato.
- Hitler inizia; la barra Spazio alterna Hitler e Gandhi e l'area della squadra attiva prende temporaneamente tutto lo schermo.
- La partita salva automaticamente lo stato nel browser e propone la ripresa dopo una riapertura.
- La palette della plancia è limitata a nero, rosso e bianco: Gandhi rosso, Hitler nero, numeri bianchi.
- Il giudice continua a decidere quando chiudere il dibattito col martelletto.
- Schermata essenziale: Gandhi e Hitler con punteggi ai due angoli superiori; carta al centro durante il dibattito; timer grande al centro durante la ricerca.
- Stile party game web, colorato, rotondo e animato; restano solo il tema centrale della vecchia A e la chiarezza dei controlli della vecchia B.
- Il riepilogo finale include vincitore, punteggi, Carte Dibattito assegnate, Criteri, durata di ogni dibattito e durata totale.

## Ancora da decidere

1. **Edizione:** prendiamo come base l'edizione italiana Asmodee che possiedi? Le fonti ufficiali non concordano sul tempo di preparazione.
2. **Sesto Criterio:** il progetto deve confermare il testo della sesta faccia del dado; il prototipo usa temporaneamente “Scelta del giudice”.
4. **Martelletto:** una pressione per chiudere; un comando distinto per chiedere silenzio? L'ordine è una variante facoltativa.
5. **Penalità per interruzione:** solo richiamo, perdita di tempo, sottrazione di una risorsa o nessuna penalità? La rilevazione audio automatica non è prevista.
6. **Aiuti:** teniamo i gettoni, quanti ne avrà ogni squadra e come il giudice conferma che un suggerimento è stato usato?
7. **Contenuti:** temi scritti apposta, temi inseriti dagli utenti o carte ufficiali con autorizzazione?
8. **Tono e accessibilità:** il gruppo vuole filtrare argomenti delicati e poter saltare una carta?
9. **Riepilogo:** il registro dei temi assegnati è sufficiente o vuoi annotare anche i criteri?

## Stato dell'implementazione

La prima implementazione del flusso configurabile è descritta in `.scratch/dibattito-locale/spec.md`; aiuti, penalità e ordine restano varianti successive.
