# Prove Me Wrong

Party game di dibattito per due squadre e un giudice. La [beta](index.html) si può aprire su un computer collegato a una TV. La home mostra le impostazioni essenziali, dimensionate per essere lette da lontano. Il mazzo resta di 110 carte: 35 testi sono stati riscritti o sostituiti per aumentare varietà, umorismo e possibilità di discussione.

Digita i minuti per la ricerca e i punti per vincere. Con 0 minuti si passa dalla lettura della carta direttamente al dibattito. Premi **Spazio** per passare il turno. Il dibattito dura finché il giudice clicca il punteggio della squadra vincente. I numeri accanto al punteggio aprono le carte vinte da quella squadra, a partire da 1.

Durante il dibattito si può assegnare un colpo di martello cliccando il gavel sotto la card della squadra. Al terzo colpo la squadra perde un punto e il conteggio riparte; il punteggio non scende sotto zero. Il punteggio è netto, mentre l’archivio conserva tutte le carte assegnate.

Il sorteggio distribuisce le aree: dà priorità a quelle assenti negli ultimi due round e non ripropone per quattro round sottotemi o gruppi tematici collegati, come Shoah/antisemitismo, immigrazione, gerarchie razziali, ruoli di genere, diritti LGBTQ+, consenso, nucleare, Ucraina e bioetica. Se il mazzo residuo non offre carte compatibili, allenta i vincoli per non bloccare la partita.

La partita si salva sul dispositivo a ogni cambio di fase e a ogni punto. Dopo un ricaricamento o una riapertura nello stesso browser, scegli **Continua partita** o **Resetta partita**. Il timer di ricerca conserva la sua scadenza. Resetta partita cancella il salvataggio e torna alle impostazioni. Per recuperare una partita già avviata dal vecchio file locale, apri una volta il [vecchio indirizzo](prototype/ui/index.html).

Il workflow `.github/workflows/pages.yml` pubblica la beta statica su GitHub Pages quando cambia `main`; si può avviare anche da **Actions → Deploy GitHub Pages → Run workflow**. Per attivarlo una volta, in **Settings → Pages → Build and deployment → Source** seleziona **GitHub Actions**. [Documentazione GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

- [Regolamento digitale](docs/regolamento-digitale.md)
- [Guida alla schermata](docs/schermata-tv.md)
- [Ricerca sul lancio del dado](docs/ricerca-sequenza-dado.md)
- [Verifica dei criteri e delle regole di condotta](docs/ricerca-dado-e-condotta.md)
- [Specifiche dei colpi di martello](.scratch/condotta/spec.md)
- [Specifica e ticket locali](.scratch/gameplay-tv/spec.md)
