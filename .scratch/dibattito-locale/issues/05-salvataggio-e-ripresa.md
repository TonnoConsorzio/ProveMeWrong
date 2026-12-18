# 05: Salvataggio automatico e ripresa

**What to build:** Una partita interrotta può essere ripresa sullo stesso browser dalla fase e dall’ultimo stato valido, oppure eliminata esplicitamente per iniziare una nuova partita.

**Blocked by:** 02: Setup con tempi personalizzabili e pausa di lettura

**Status:** resolved

- [ ] Lo stato versionato viene salvato in IndexedDB dopo ogni transizione significativa e quando la pagina diventa nascosta.
- [ ] Una partita salvata mostra “Riprendi” e “Nuova partita” alla riapertura.
- [ ] Il ripristino conserva carta, Criterio, punteggi, fase, turni, timer, carte usate e storico.
- [ ] Errori di storage non sovrascrivono l’ultimo stato valido e vengono comunicati.
- [ ] Il giudice può eliminare il salvataggio locale con conferma esplicita.

## Answer

Implementato `game-state-v1` in IndexedDB, con salvataggio sulle transizioni e su `visibilitychange`, identità del mazzo, ripresa validata sullo stesso origin e conferma prima della cancellazione.
