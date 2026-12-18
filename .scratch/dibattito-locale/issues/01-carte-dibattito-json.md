# 01: Carte Dibattito da JSON e modello della partita

**What to build:** Il giudice può avviare una partita con un mazzo di Carte Dibattito letto da un file JSON locale, validato e mescolato senza ripetizioni, mentre la partita espone uno stato semantico sufficiente a guidare tutte le fasi.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Il mazzo incluso è caricato da un percorso relativo e contiene dati originali di esempio.
- [ ] JSON non valido, schema incompleto, mazzo vuoto e ID duplicati mostrano un errore leggibile senza sostituire il mazzo attivo.
- [ ] La partita pesca una Carta Dibattito non ancora usata e conserva lo storico delle carte.
- [ ] Il controller espone transizioni verificabili per setup, carta corrente, punteggi, fase e storico.
