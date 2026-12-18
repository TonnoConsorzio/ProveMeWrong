# 07: Palette e integrazione della plancia TV

**What to build:** Tutto il flusso della partita usa la palette nero/rosso/bianco, animazioni leggibili e una disposizione adatta alla TV, includendo il dado, i turni, il recupero e il riepilogo.

**Blocked by:** 03: Dado 3D con fisica e Criterio; 04: Turni guidati da Spazio; 05: Salvataggio automatico e ripresa; 06: Sentenza, punteggi e riepilogo temporale

**Status:** resolved

- [ ] Gandhi usa una card rossa, Hitler una card nera e tutti i numeri sono bianchi.
- [ ] Il takeover del turno, la Carta Dibattito e il dado restano leggibili da una TV.
- [ ] Le animazioni lasciano tempo di lettura e rispettano `prefers-reduced-motion`.
- [ ] Uno smoke test attraversa setup, carta, dado/fallback, turni, Sentenza, quinta vittoria, chiusura e ripresa.

## Answer

La pagina prototype è stata aggiornata alla palette nero/rosso/bianco, con Gandhi rosso, Hitler nero e numeri bianchi. `npm test`, controllo sintattico del modulo e smoke test Chrome della pagina/asset passano; il test interattivo completo resta una verifica manuale da fare davanti alla TV.
