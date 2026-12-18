# ADR-0002: flusso configurabile e ripristino locale

- **Stato:** accettato
- **Data:** 2026-12-18
- **Sostituisce parzialmente:** ADR-0001 per durata della ricerca, guida dei turni e trattamento temporaneo della squadra attiva.

## Decisione

La plancia mantiene una sola schermata locale, ma il giudice può impostare la durata della ricerca e di ogni turno. La Carta Dibattito resta in reveal per quattro secondi. Hitler inizia; la barra Spazio alterna i turni e la squadra attiva prende temporaneamente lo sfondo e l'intera card del punteggio. Il giudice può comunque chiudere il dibattito con il martelletto.

La partita salva lo stato semantico in IndexedDB e propone la ripresa sullo stesso origin. Il dado 3D con fisica è un miglioramento progressivo: la partita resta giocabile con il percorso DOM se WebGL o WASM non è disponibile.

## Conseguenze

- I cinque minuti fissi dell'ADR-0001 diventano il valore predefinito, non un vincolo.
- La composizione TV essenziale resta la base fuori dal turno; il takeover è limitato alla fase di dibattito e si chiude con Spazio o Sentenza.
- Il salvataggio locale non è un backup remoto e non trasferisce dati fra origin diversi.
