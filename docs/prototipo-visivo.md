# Prototipo visivo TV

**Direzione attuale:** una schermata unica, a tutto schermo, con il minimo necessario per la fase corrente. Le tre proposte precedenti sono state scartate dopo il feedback: si conserva il tema centrale della A e la chiarezza dei controlli della B.

## Fasi e contenuti visibili

- **Nuova partita:** durata del dibattito opzionale; ricerca fissa di 5 minuti.
- **Estrazione:** la nuova carta entra al centro con un'animazione breve; il timer di ricerca parte automaticamente.
- **Ricerca:** timer grande al centro, carta ridotta subito sotto.
- **Dibattito:** Gandhi e Hitler con i rispettivi punteggi in alto ai due angoli; carta al centro. Il timer del dibattito compare solo se impostato.
- **Sentenza:** il giudice preme il martelletto e sceglie la squadra vincente.
- **Punto:** il punteggio si anima; poi compare la carta successiva e riparte la ricerca.
- **Riepilogo:** alla quinta carta vinta, mostra punteggio finale e temi assegnati.

## Linguaggio visivo

Forme rotonde, colori pieni e animazioni elastiche da party game web, con fondo chiaro, rosso e bianco come base e colori squadra per distinguere i punteggi. L'ispirazione a Gartic Phone riguarda energia e ritmo; non si riutilizzano logo, illustrazioni o schermate. Niente logo inventato, contatori di round, descrizioni ripetute o pannelli permanenti.

Il layout usa tutta l'altezza disponibile e ridimensiona testo e controlli per TV, monitor e telefono. Le animazioni rispettano `prefers-reduced-motion`.

## Interazione simulata

Il prototipo gira in una sola scheda. Simula estrazione, timer, avviso sonoro, sentenza, punteggi e riepilogo. La scheda non persiste dopo la chiusura del browser.

I valori per i timer finiti del dibattito sono preset dimostrativi e vanno scelti con il gruppo; non sono regole ufficiali.
