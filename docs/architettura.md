# Architettura della beta

## Obiettivo

Un sito statico pubblicabile su GitHub Pages e usabile come plancia su un solo computer collegato alla TV. Un solo browser gestisce lo stato; le persone giocano nella stessa stanza.

## Implementazione della beta

- HTML, CSS e JavaScript del browser, senza backend.
- Temi originali locali, mescolati all’avvio della partita. I percorsi relativi permettono di aprire il file HTML direttamente dal disco.
- Uno snapshot con versione in `localStorage` conserva impostazioni, mazzo, carta corrente, fase, scadenze e sentenze. I dati restano nel profilo e nell’indirizzo usati per giocare.
- I colpi di martello e i punti sottratti sono nello stesso snapshot; il punteggio mostrato è netto e non scende sotto zero.
- Il conto alla rovescia deriva da una scadenza assoluta. Il browser aggiorna la cifra ogni secondo e salva solo i cambi di stato. Il punto viene scritto prima dell’animazione, così il ripristino non lo duplica.
- Uso di percorsi relativi e asset locali per compatibilità con un repository Pages pubblicato sotto `/<nome-repo>/`.
- Controlli grandi e leggibili da TV, ma azionabili dallo stesso computer con mouse e tastiera.
- Accessibilità: focus visibile, contrasto, comandi da tastiera, animazioni rispettose di `prefers-reduced-motion`, suoni disattivabili.

## Struttura

- [index.html](../index.html) è l’ingresso della beta, anche su GitHub Pages.
- [src/game.js](../src/game.js) gestisce fasi e interfaccia. [src/game.css](../src/game.css) definisce layout e animazioni.
- [src/debate-data.js](../src/debate-data.js) contiene temi originali, criteri e facce grafiche. Il sorteggio sceglie prima il criterio.
- [src/saved-game.js](../src/saved-game.js) convalida i salvataggi e gestisce il trasferimento dal vecchio ingresso.
- [assets](../assets/) contiene la favicon.
- Il [vecchio ingresso](../prototype/ui/index.html) porta alla radice. Se era stato aperto come file locale, può trasferire un salvataggio quando la radice non ne ha già uno.

## Limiti

- GitHub Pages distribuisce file statici: non sincronizza la partita fra computer o telefoni diversi.
- La pubblicazione futura dovrà verificare i diritti sui testi delle carte, sui marchi, sulle immagini e sull'eventuale uso del nome commerciale.
- L’ingresso alla radice e i percorsi relativi sono pronti per GitHub Pages. [`.github/workflows/pages.yml`](../.github/workflows/pages.yml) assembla e pubblica il sito statico quando cambia `main`.
