# 02: Setup con tempi personalizzabili e pausa di lettura

**What to build:** Prima della partita il giudice può impostare durata ricerca e durata di ogni turno; quando appare una Carta Dibattito, resta leggibile quattro secondi prima dell’avvio della ricerca.

**Blocked by:** 01: Carte Dibattito da JSON e modello della partita

**Status:** resolved

- [ ] Il setup accetta durata personalizzata della ricerca e del turno.
- [ ] La durata della ricerca non può essere zero; il timer del turno può essere disattivato solo con l’opzione senza timer.
- [ ] La Carta Dibattito resta nella fase di reveal per quattro secondi.
- [ ] I timer aggiornano lo stato senza dipendere dalla velocità dei frame grafici.

## Answer

Implementati input numerici per ricerca e turno, con ricerca minima di un secondo e turno disattivabile con zero. La fase reveal usa una deadline di quattro secondi e il loop aggiorna i timer senza contare i frame grafici.
