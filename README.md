# Prove Me Wrong

Party game italiano di dibattito per due squadre e un giudice. Proietta la plancia su una TV e usa il computer per avviare i round e assegnare i punti.

## Avviare una partita

Apri `index.html` in un browser oppure avvia il sito pubblicato con GitHub Pages. Scegli i minuti di ricerca e i punti necessari per vincere. La ricerca può durare anche 0 minuti.

## Come si gioca

1. Il dado sceglie il criterio con cui il giudice valuterà il dibattito e viene rivelata una carta.
2. Finita la ricerca, Hitler apre il dibattito. Premi **Spazio** per passare la parola.
3. Il giudice assegna il punto cliccando il punteggio della squadra vincente.
4. Il giudice può assegnare colpi di martello durante il dibattito: al terzo colpo la squadra perde un punto. Le carte vinte restano archiviate accanto al punteggio.
5. Vince la prima squadra che raggiunge il traguardo impostato.

Il mazzo beta contiene **45 carte italiane**. Il sorteggio distribuisce gli argomenti ed evita, quando possibile, di proporre a breve distanza temi collegati.

## Salvataggio

La partita si salva automaticamente nel browser. Dopo F5 o una riapertura, puoi scegliere **Continua partita** o **Resetta partita**. Il salvataggio resta nel profilo e nell’indirizzo del browser usati per giocare.

## GitHub Pages

Il workflow [pages.yml](.github/workflows/pages.yml) pubblica il sito quando cambia `main`. In **Settings → Pages → Build and deployment**, seleziona **GitHub Actions** come sorgente. Puoi avviare il workflow anche dalla scheda **Actions**.

## Documentazione

- [Regolamento digitale](docs/regolamento-digitale.md)
- [Guida alla schermata TV](docs/schermata-tv.md)
- [Ricerca sul lancio del dado](docs/ricerca-sequenza-dado.md)
- [Criteri e regole di condotta](docs/ricerca-dado-e-condotta.md)
- [Specifiche dei colpi di martello](.scratch/condotta/spec.md)
- [Specifica e ticket locali](.scratch/gameplay-tv/spec.md)
