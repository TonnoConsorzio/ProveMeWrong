# 03: Dado 3D con fisica e Criterio

**What to build:** Dopo la Carta Dibattito il giudice lancia un dado 3D che cade e rimbalza su un tavolo virtuale, si ferma su una faccia e annuncia il Criterio corrispondente; se la grafica non è disponibile la partita resta giocabile.

**Blocked by:** 01: Carte Dibattito da JSON e modello della partita

**Status:** resolved

- [ ] Il dado usa un corpo dinamico, un tavolo fisso, gravità e collisioni reali.
- [ ] Il risultato viene letto solo quando il dado è stabilizzato e produce un Criterio data-driven.
- [ ] Il lancio non blocca il recupero semantico della partita.
- [ ] WebGL/WASM non disponibile produce un fallback accessibile con risultato annunciato.

## Answer

Implementato il lancio Three.js + Rapier 3D con tavolo fisso, dado dinamico, gravità, CCD e soglia di stabilizzazione. I sei Criteri arrivano da `data/criteria.json`; se il runtime grafico fallisce resta il pulsante “Usa dado semplificato” con annuncio live.
