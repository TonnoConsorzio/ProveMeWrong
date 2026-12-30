# Prove Me Wrong

Party game italiano di dibattito per due squadre e un giudice. Proietta la plancia su una TV e usa il computer per avviare i round e assegnare i punti.

Prove Me Wrong è un progetto fan-made indipendente e non ufficiale, ispirato al gioco da tavolo [Dio, Hitler e Gandhi entrano in un bar…](https://www.asmodee.it/product/dio-hitler-e-gandhi-entrano-in-un-bar/). Non è affiliato ad Asmodee.

## Avviare una partita

Apri la [beta su GitHub Pages](https://tonnoconsorzio.github.io/ProveMeWrong/) oppure `index.html` nel browser. Scegli i minuti di ricerca e i punti necessari per vincere. La ricerca può durare anche 0 minuti.

## Come si gioca

1. Il dado sceglie il criterio con cui il giudice valuterà il dibattito e viene rivelata una carta.
2. Finita la ricerca, Hitler apre il dibattito. Premi **Spazio** per passare la parola.
3. Il giudice assegna il punto cliccando il punteggio della squadra vincente. Tieni premuto **R** per 3 secondi per scartare la carta corrente e ne pesca un’altra.
4. Il giudice può assegnare colpi di martello durante il dibattito: al terzo colpo la squadra perde un punto. Le carte vinte restano archiviate accanto al punteggio.
5. Vince la prima squadra che raggiunge il traguardo impostato.

Il mazzo beta contiene **53 carte italiane**. Il sorteggio distribuisce gli argomenti ed evita, quando possibile, di proporre a breve distanza temi collegati.

## Salvataggio

La partita si salva automaticamente nel browser. Dopo F5 o una riapertura, puoi scegliere **Continua partita** o **Resetta partita**. Il salvataggio resta nel profilo e nell’indirizzo del browser usati per giocare.

## GitHub Pages

Il workflow [pages.yml](.github/workflows/pages.yml) pubblica il sito quando cambia `main`. In **Settings → Pages → Build and deployment**, seleziona **GitHub Actions** come sorgente. `robots.txt`, `sitemap.xml` e `llms.txt` vengono pubblicati insieme alla beta. Dopo la pubblicazione, invia la sitemap a Google Search Console per chiedere l’indicizzazione; la presenza nei risultati non è immediata né garantita.

## Documentazione

- [Tutorial Anti-Alberto e regolamento digitale](docs/regolamento-digitale.md)
- [Guida alla schermata TV](docs/schermata-tv.md)
- [Ricerca sul lancio del dado](docs/ricerca-sequenza-dado.md)
- [Criteri e regole di condotta](docs/ricerca-dado-e-condotta.md)
- [Specifiche dei colpi di martello](.scratch/condotta/spec.md)
- [Specifica e ticket locali](.scratch/gameplay-tv/spec.md)

