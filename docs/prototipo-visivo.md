# Prototipo visivo TV

**Direzione attuale:** una schermata unica, a tutto schermo, con il minimo necessario per la fase corrente. Le tre proposte precedenti sono state scartate dopo il feedback: si conserva il tema centrale della A e la chiarezza dei controlli della B.

## Fasi e contenuti visibili

- **Nuova partita:** durata personalizzabile della ricerca e di ogni turno.
- **Estrazione:** la nuova carta entra al centro e resta leggibile quattro secondi; poi parte la ricerca.
- **Ricerca:** timer grande al centro, carta ridotta subito sotto.
- **Dado:** il dado 3D cade su un tavolo virtuale e mostra il Criterio; un controllo semplificato resta disponibile senza WebGL/WASM.
- **Dibattito:** Hitler inizia; la barra Spazio alterna Gandhi e Hitler. La squadra attiva prende lo sfondo e la card del punteggio ingrandita riempie la plancia; il timer del turno compare solo se impostato.
- **Sentenza:** il giudice preme il martelletto e sceglie la squadra vincente.
- **Punto:** il punteggio si anima; poi compare la carta successiva e riparte la ricerca.
- **Riepilogo:** alla quinta carta vinta, mostra punteggio finale, temi, Criteri e tempi per round e totali.

## Linguaggio visivo

Forme rotonde, colori pieni e animazioni leggibili da party game web, con palette esclusiva nero, rosso e bianco. Gandhi usa il rosso, Hitler il nero e i numeri restano bianchi. L'ispirazione a Gartic Phone riguarda energia e ritmo; non si riutilizzano logo, illustrazioni o schermate.

Il layout usa tutta l'altezza disponibile e ridimensiona testo e controlli per TV, monitor e telefono. Le animazioni rispettano `prefers-reduced-motion`.

## Interazione simulata

Il prototipo gira in una sola scheda. Simula estrazione, timer, dado, turni, avviso sonoro, sentenza, punteggi e riepilogo. La partita viene salvata in locale e può essere ripresa dopo la chiusura del browser sullo stesso origin.

I valori per i timer finiti del dibattito sono preset dimostrativi e vanno scelti con il gruppo; non sono regole ufficiali.
