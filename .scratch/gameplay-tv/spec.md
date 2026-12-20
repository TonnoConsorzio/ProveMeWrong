# Prove Me Wrong sulla TV

Status: ready-for-agent

## Problema

Il giudice vuole condurre la partita dalla TV con pochi comandi. I giocatori devono leggere tema e punteggi da lontano.

## Soluzione

Il mockup dell’utente guida la plancia. Un dado a icone anticipa il tema e la ricerca. A dibattito concluso, il giudice assegna il punto dalla card della squadra. Il gioco conserva la carta e mostra il registro al termine.

## Storie utente

1. Come giudice, voglio scegliere la durata della ricerca prima di iniziare.
2. Come giudice, voglio fissare il traguardo con cinque punti come valore iniziale.
3. Come giocatore, voglio vedere un solo dado e leggere il criterio estratto.
4. Come giocatore, voglio vedere il mazzo pescare una carta prima che inizi il timer.
5. Come giocatore, voglio rileggere il tema durante la ricerca.
6. Come giudice, voglio lasciare aperto il dibattito finché decido a chi assegnare il punto.
7. Come giudice, voglio cliccare il punteggio della squadra vincente per concludere il round.
8. Come giocatore, voglio vedere la carta raggiungere la squadra che l’ha vinta.
9. Come giocatore, voglio rileggere le carte vinte con mouse, tastiera o tocco.
10. Come giocatore, voglio vedere la durata della partita e i vincitori dei dibattiti più breve e più lungo.
11. Come giudice, voglio rigiocare con le stesse impostazioni oppure cambiarle.
12. Come giocatore, voglio poter disattivare i suoni e usare le impostazioni di movimento ridotto del mio dispositivo.

## Decisioni di implementazione

- La plancia è statica e locale. Il registro della partita è la fonte per i punti, gli archivi e il riepilogo.
- Il timer di ricerca usa una scadenza. La sentenza misura il tempo dall’apertura del dibattito.
- Ogni round ha un tema originale, un criterio, una squadra vincente e una durata quando viene assegnato.
- I punteggi sono attivi durante il dibattito. In fase di assegnazione sono bloccati per evitare doppi punti.
- Preset di questa versione: ricerca 2, 3 o 5 minuti, traguardo 3, 5, 7 o 10 punti.

## Verifica

Flusso dal browser, dal menu al riepilogo. Controllare scadenza della ricerca, entrambi i pulsanti del punteggio, click ripetuti, passaggio al round successivo e azioni di fine partita. Verificare anche la leggibilità su TV e telefono.

## Perimetro

Partita nella stessa stanza con un solo computer. Il registro resta nella scheda corrente.
