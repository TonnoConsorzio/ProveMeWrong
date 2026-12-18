# Ipotesi di architettura

## Obiettivo

Un sito statico pubblicabile su GitHub Pages e usabile come plancia su un solo computer collegato alla TV. Un solo browser gestisce lo stato; le persone giocano nella stessa stanza.

## Prima implementazione dopo il prototipo

- HTML, CSS e JavaScript del browser, senza backend.
- File JSON versionabili per Carte Dibattito originali e Criteri; XML solo se serve importare dati da una sorgente esistente.
- Stato semantico della partita salvato in IndexedDB dopo le transizioni significative e su `visibilitychange`, con ripresa e azzeramento espliciti.
- Il dado usa Three.js e Rapier 3D come miglioramento progressivo; il percorso DOM resta giocabile se WebGL/WASM non è disponibile.
- Uso di percorsi relativi e asset locali per compatibilità con un repository Pages pubblicato sotto `/<nome-repo>/`; il prototype del dado è l'eccezione temporanea e usa moduli ESM versionati da CDN, da vendorizzare prima di una distribuzione offline.
- Controlli grandi e leggibili da TV, ma azionabili dallo stesso computer con mouse e tastiera.
- Accessibilità: focus visibile, contrasto, comandi da tastiera, animazioni rispettose di `prefers-reduced-motion`, suoni disattivabili.

## Dati d'esempio, non mazzo ufficiale

Quando il progetto passerà dal prototipo alla struttura dati, un tema originale può avere un record simile a:

```json
{
  "id": "tema-001",
  "text": "Le biblioteche dovrebbero restare aperte tutta la notte?",
  "category": "quotidiano",
  "sensitivity": "bassa",
  "source": "originale"
}
```

Il campo `source` rende esplicito se un tema è originale o inserito dall'utente. Il prototipo attuale usa questo testo solo come esempio scritto apposta; non importa carte o illustrazioni del gioco.

## Limiti

- GitHub Pages distribuisce file statici: non sincronizza la partita fra computer o telefoni diversi.
- La pubblicazione futura dovrà verificare i diritti sui testi delle carte, sui marchi, sulle immagini e sull'eventuale uso del nome commerciale.
- Prove, pubblicazione e repository GitHub saranno passaggi successivi; questa bozza non crea né pubblica un sito.

## Stato dell'implementazione

Il flusso iniziale è nella pagina prototype e usa percorsi relativi compatibili con una project site. La ricerca tecnica e i compromessi del dado sono in `docs/ricerca-implementazione-tecnica.md`.
