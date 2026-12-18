# Ricerca tecnica per l’implementazione

**Aggiornato al 18 dicembre 2026.** Ricerca documentale per la prima plancia locale: un solo browser controlla la partita, la UI è una pagina statica, e la pubblicazione prevista è compatibile con GitHub Pages. Le raccomandazioni specifiche per questo repository sono inferenze progettuali basate sulle fonti indicate.

## Vincoli del repository

`docs/architettura.md` chiede HTML, CSS e JavaScript senza backend, file JSON versionabili, percorsi relativi compatibili con una project site e accessibilità da TV; ADR-0001 conferma una plancia locale essenziale. GitHub Pages pubblica file HTML, CSS e JavaScript dal repository e, per una project site, usa un URL sotto `/<nome-repository>/`; non fornisce quindi un server applicativo per sincronizzare lo stato fra dispositivi. [GitHub Docs — What is GitHub Pages?](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) · [GitHub Docs — Creating a GitHub Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)

## 1. Dado 3D con fisica e collisione sul tavolo

### Opzioni affidabili

| Opzione | Cosa offre | Costo/rischio per questo repo |
| --- | --- | --- |
| **Three.js + Rapier 3D** | Three.js fornisce il renderer WebGL2; Rapier fornisce corpi rigidi, colliders, gravità, impulsi e CCD in JavaScript/WASM. Un corpo dinamico con un collider può cadere e collidere con un corpo fisso usato come tavolo. [Three.js — `WebGLRenderer`](https://threejs.org/docs/pages/WebGLRenderer) · [Rapier — JavaScript getting started](https://rapier.rs/docs/user_guides/javascript/getting_started_js/) · [Rapier — rigid bodies](https://rapier.rs/docs/user_guides/javascript/rigid_bodies/) · [Rapier — colliders](https://rapier.rs/docs/user_guides/javascript/colliders/) | È la combinazione più piccola e separabile: il renderer resta sostituibile e la fisica non invade la logica della partita. Rapier richiede inizializzazione asincrona WASM; la build deve includere gli asset, non dipendere da un CDN esterno. |
| **Babylon.js + Havok** | Babylon integra Havok tramite un plugin di fisica; Havok per il web è un modulo WebAssembly con pacchetto npm e supporta corpi e forme fisiche. Richiede WebAssembly SIMD; la documentazione segnala l’assenza di supporto su iOS precedente a 16.4 e sconsiglia il CDN in produzione. [Babylon.js — physics V2](https://doc.babylonjs.com/features/featuresDeepDive/physics) · [Babylon.js — Havok plugin](https://doc.babylonjs.com/features/featuresDeepDive/physics/havokPlugin/) · [BabylonJS/Havok — repository del runtime](https://github.com/BabylonJS/havok) | È una scelta valida se si vuole adottare Babylon come framework completo, ma introduce una sostituzione più ampia dell’attuale plancia HTML/CSS/JS. La dipendenza SIMD rende necessario un fallback più esplicito. |
| **Three.js + cannon-es** | cannon-es è un engine 3D JavaScript leggero; la sua guida usa gravità, mondo fisico e `fixedStep()` indipendente dal frame rate. [cannon-es — repository e API](https://github.com/pmndrs/cannon-es) · [cannon-es — getting started](https://github.com/pmndrs/cannon-es/blob/master/getting-started.md) | È il prototipo più semplice da distribuire senza WASM, ma richiede di verificare con test propri la stabilità del dado, il tunneling e la qualità delle collisioni alle velocità scelte. La fonte lo descrive come leggero, non come una garanzia di realismo per questo caso. |
| **Three.js + ammo.js/Bullet** | ammo.js è un port diretto di Bullet in JavaScript tramite Emscripten e dichiara funzionalità equivalenti al codice Bullet originale. [ammo.js — README del progetto](https://github.com/kripken/ammo.js/blob/main/README.md) | Ha un modello fisico maturo, ma API generate e gestione manuale degli oggetti più onerose per una plancia piccola; lo sceglierei solo se servissero caratteristiche Bullet già presenti o interoperabilità con asset esistenti. |

### Scelta raccomandata

Per questo repository raccomando **Three.js + `@dimforge/rapier3d-compat`**, con una build che copia localmente JavaScript e dipendenze WASM. La documentazione Rapier indica che il pacchetto `rapier3d` è WASM e va inizializzato asincronamente; per l’uso senza bundler indica il pacchetto compat, che incorpora il WASM nel JavaScript. [Rapier — getting started JavaScript, inclusa la sezione senza bundler](https://rapier.rs/docs/user_guides/javascript/getting_started_js/) · [Rapier — bindings JavaScript ufficiali nel repository Dimforge](https://github.com/dimforge/rapier/tree/master/typescript)

Il tavolo deve essere un corpo rigido fisso con collider box; il dado un corpo dinamico con collider coerente con la sua geometria visiva, massa/densità, attrito e restituzione calibrati con test. La gravità va applicata al mondo, la simulazione va avanzata a passo fisso, e il CCD va abilitato o verificato se il lancio può produrre velocità tali da attraversare il tavolo. Rapier documenta sia l’associazione fra rigid-body e collider sia il CCD per evitare il *tunneling*. [Rapier — rigid bodies e collider](https://rapier.rs/docs/user_guides/javascript/rigid_bodies/) · [Rapier — continuous collision detection](https://rapier.rs/docs/user_guides/javascript/rigid_bodies/#continuous-collision-detection)

Il risultato del dado non va dedotto leggendo un singolo frame: dopo il lancio bisogna attendere che velocità lineare e angolare siano sotto una soglia, poi determinare la faccia superiore da una normale o da un mapping dichiarato delle facce. Questa è una decisione algoritmica del progetto, non una proprietà garantita dal renderer; la fisica restituisce lo stato del corpo, mentre la semantica di “criterio” resta nella logica della partita. L’inferenza è coerente con la separazione documentata fra corpi/colliders di Rapier e scena renderizzata di Three.js. [Rapier — rigid bodies](https://rapier.rs/docs/user_guides/javascript/rigid_bodies/) · [Three.js — `WebGLRenderer`](https://threejs.org/docs/pages/WebGLRenderer)

## 2. Salvataggio automatico e ripristino

### Scelta dello storage

Per lo stato della partita raccomando **IndexedDB**. La specifica la definisce come un database transazionale di record e oggetti gerarchici, con object store e indici; le transazioni `readwrite` possono modificare i record e il commit è atomico rispetto alle modifiche della transazione. [W3C — Indexed Database API 3.0, introduzione](https://w3c.github.io/IndexedDB/#introduction) · [W3C — Indexed Database API 3.0, transazioni](https://w3c.github.io/IndexedDB/#transactions)

Userei `localStorage` soltanto per preferenze minuscole e non critiche, per esempio audio disattivato, modalità di visualizzazione o ultimo tema scelto. Web Storage espone coppie chiave/valore legate al sito e `localStorage` è condiviso fra finestre dello stesso origin; le operazioni sono sincrone, quindi una serializzazione frequente o voluminosa può bloccare la UI. [WHATWG — Web Storage](https://html.spec.whatwg.org/multipage/webstorage.html) · [MDN — Web Storage API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API)

### Schema e frequenza

Salvare un record versionato, ad esempio `game-state-v1`, con: fase corrente, punteggi di Gandhi e Hitler, carta in uso, criterio, gettoni, timer in termini di deadline/tempo residuo, mazzo già visto e seed o decisione del dado. Scrivere dopo ogni transizione significativa — avvio ricerca, avvio/chiusura dibattito, sentenza, cambio punteggio — e usare un debounce per il timer; non scrivere a ogni frame WebGL. Questa è una raccomandazione progettuale derivata dai costi sincroni di Web Storage e dal modello transazionale asincrono di IndexedDB. [W3C — Indexed Database API 3.0](https://w3c.github.io/IndexedDB/) · [MDN — IndexedDB API](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)

Registrare anche `document.visibilitychange` e salvare quando la pagina passa a `hidden`: la documentazione web indica questa transizione come l’ultimo evento osservabile in modo affidabile in molti cicli di vita; `beforeunload` non è una garanzia, soprattutto su dispositivi mobili. [MDN — `visibilitychange`](https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event) · [MDN — `beforeunload`](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event)

### Limiti, rischi e mitigazioni

- Lo storage è separato per origin. `http://localhost`, il dominio `github.io` e un eventuale dominio personalizzato non condividono automaticamente la stessa partita; IndexedDB segue inoltre la same-origin policy. Mostrare sempre “partita ripristinata”, “nessun salvataggio” o “salvataggio fallito”, e offrire esportazione/importazione manuale del record di partita se il trasferimento fra computer è necessario. [MDN — IndexedDB API](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) · [MDN — storage quotas e origin](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)
- Le quote non sono una promessa uniforme: la Storage Standard definisce quota e uso come stime dipendenti dall’implementazione; i bucket ordinari sono `best-effort` e possono essere cancellati sotto pressione. `navigator.storage.estimate()` restituisce stime, non una garanzia. [WHATWG — Storage Standard](https://storage.spec.whatwg.org/#usage-and-quota) · [WHATWG — Storage Standard, `estimate()` e `persist()`](https://storage.spec.whatwg.org/#storagemanager)
- `localStorage` ha limiti ridotti e, al superamento della quota, le scritture possono fallire con `QuotaExceededError`; IndexedDB ha quote variabili e può fallire anch’esso. Racchiudere ogni scrittura in gestione errori, conservare l’ultimo stato valido e non sovrascriverlo con un payload corrotto. [MDN — storage quotas](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) · [W3C — IndexedDB, `QuotaExceededError`](https://w3c.github.io/IndexedDB/#exceptions)
- `navigator.storage.persist()` può richiedere o ottenere persistenza, ma l’esito dipende dal browser e non sostituisce esportazione e gestione degli errori. Usarlo solo come miglioramento opzionale dopo aver informato l’utente; non promettere un backup permanente. [WHATWG — Storage Standard, persistenza](https://storage.spec.whatwg.org/#persistence) · [MDN — `StorageManager.persist()`](https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist)

### Snapshot della fisica

Rapier può serializzare il mondo con `world.takeSnapshot()` e ricostruirlo con `World.restoreSnapshot()`, producendo un `Uint8Array`. Tuttavia la documentazione avverte che lo snapshot non è un formato stabile: va letto dalla stessa build/versione, dimensione, precisione e feature, e va trattato come dato proveniente da fonte fidata. [Rapier — JavaScript serialization](https://rapier.rs/docs/user_guides/javascript/serialization/) · [Rapier — API `World.takeSnapshot`/`restoreSnapshot`](https://rapier.rs/javascript3d/classes/World.html)

Per la prima versione salverei in IndexedDB lo **stato semantico** della partita e ricostruirei il dado quando necessario. È più robusto dopo un aggiornamento della dipendenza e sufficiente per una partita locale. In una seconda fase, se serve riprendere un lancio interrotto nello stesso istante, si può salvare anche lo snapshot Rapier insieme a versione esatta del motore e a un fallback semantico.

## 3. Caricamento di un JSON locale di Carta Dibattito

Ci sono due casi distinti:

1. **Mazzo versionato nel repository.** Mettere il file, per esempio, in `data/carte-dibattito.json` e caricarlo con un percorso relativo rispetto alla pagina pubblicata, usando `fetch()` e `Response.json()`. Fetch definisce il metodo `json()` che legge il body e lo interpreta come JSON; il percorso relativo evita di assumere che la pagina sia pubblicata alla radice del dominio. [WHATWG — Fetch Standard, `Response.json()`](https://fetch.spec.whatwg.org/#dom-body-json) · [GitHub Docs — project site e percorsi pubblicati](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
2. **File scelto dal giudice dal disco.** Usare un controllo nativo `<input type="file" accept=".json,application/json">`. HTML definisce che il controllo rappresenta i file selezionati e rende disponibile una `FileList`; la File API permette di leggere il `File`/`Blob` in modo asincrono (`file.text()` o `FileReader`). [WHATWG — HTML, File Upload state](https://html.spec.whatwg.org/multipage/input.html#file-upload-state) · [W3C — File API](https://w3c.github.io/FileAPI/)

Il flusso consigliato è: controllare che esista un solo file, limitarne la dimensione, leggere il testo, eseguire `JSON.parse`, verificare la forma attesa (`id`, `text`, `category`, `sensitivity`, `source`), controllare ID duplicati e mostrare un errore comprensibile senza sostituire il mazzo attivo finché la validazione non è conclusa. `JSON.parse` solleva un `SyntaxError` se il testo non è JSON valido. [ECMA-262 — `JSON.parse`](https://tc39.es/ecma262/multipage/structured-data.html#sec-json.parse)

Il solo attributo `accept` non basta a validare il contenuto: è un filtro per il selettore dei file, mentre il contenuto deve essere verificato dall’applicazione. Questa è un’inferenza progettuale dalla distinzione HTML fra selezione del file e parsing ECMAScript. Per il file già incluso nel repository, servire la plancia con un server locale durante lo sviluppo; aprire `index.html` con `file://` può rendere fallimentosi `fetch`, moduli e altre richieste, perché i browser possono trattare i file locali come origin opachi e applicare restrizioni CORS. [WHATWG — HTML, File Upload state](https://html.spec.whatwg.org/multipage/input.html#file-upload-state) · [MDN — CORS request not HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS/Errors/CORSRequestNotHttp)

Il testo importato deve essere renderizzato come testo (`textContent` o nodi DOM), non concatenato in `innerHTML`; questa è una misura difensiva raccomandata per dati utente non fidati, non una caratteristica garantita dal formato JSON. [MDN — `innerHTML`, security considerations](https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML#security_considerations) Se l’app offre esportazione, conservare il JSON delle carte separato dallo stato della partita e indicare nome file/versione del mazzo.

## 4. Accessibilità e fallback

Il canvas non deve essere l’unica rappresentazione della partita. Il flusso principale deve restare in HTML semantico: carta, criterio, timer, punteggi, messaggi di stato e comandi nativi `<button>`. WCAG richiede una modalità con indicatore di focus visibile per ogni interfaccia azionabile da tastiera; il pattern WAI-ARIA per i pulsanti prevede attivazione con `Enter` e `Space`. [W3C — WCAG 2.2, focus visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible) · [W3C WAI-ARIA APG — Button Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/)

Il `<canvas>` deve contenere testo di fallback utile, per esempio “Dado 3D non disponibile; usa il pulsante Tira il dado”. HTML definisce il contenuto alternativo del canvas per user agent che non supportano il canvas o quando il canvas non è utilizzabile. [WHATWG — HTML, canvas element](https://html.spec.whatwg.org/multipage/canvas.html#the-canvas-element)

All’avvio, provare a creare il contesto WebGL e gestire il caso `null`; inoltre ascoltare `webglcontextcreationerror`, `webglcontextlost` e `webglcontextrestored`. La specifica WebGL definisce che la creazione può fallire restituendo `null`, e documenta il ripristino come una ricreazione delle risorse GPU. [Khronos — WebGL Specification, context creation](https://registry.khronos.org/webgl/specs/latest/1.0/#context-creation) · [Khronos — WebGL Specification, context lost/restored](https://registry.khronos.org/webgl/specs/latest/1.0/#context-lost)

Fallback operativo raccomandato:

- se WebGL non parte, nascondere la scena 3D e mantenere la plancia DOM con una modalità “Dado manuale/semplificato”: un pulsante accessibile produce il criterio e comunica il risultato in un’area `aria-live`;
- se il renderer parte ma Rapier/WASM fallisce, mantenere la stessa modalità semplificata e segnalarlo senza bloccare carte, timer e sentenza;
- se il contesto si perde durante il lancio, fermare l’animazione, salvare lo stato semantico già valido e offrire di ritirare il dado; non dichiarare un risultato basandosi su una scena incompleta;
- preferire sempre il flusso testuale/DOM come percorso principale per tastiera, screen reader e dispositivi senza accelerazione grafica.

Per le animazioni del lancio, rispettare `@media (prefers-reduced-motion: reduce)` sostituendo il lancio fisico con una transizione breve o con il risultato testuale. La specifica Media Queries definisce questa preferenza per rimuovere o sostituire movimenti non essenziali. [W3C — Media Queries Level 5, `prefers-reduced-motion`](https://www.w3.org/TR/mediaqueries-5/#prefers-reduced-motion)

## Decisione concreta per questo repository

1. **Rendering/fisica:** introdurre Three.js solo per la scena del dado e Rapier 3D per mondo, tavolo fisso e dado dinamico; distribuire le dipendenze come asset locali prodotti dalla build. Non usare un CDN runtime in produzione. [Three.js — `WebGLRenderer`](https://threejs.org/docs/pages/WebGLRenderer) · [Rapier — compat package senza bundler](https://rapier.rs/docs/user_guides/javascript/getting_started_js/)
2. **Stato:** IndexedDB per un record `game-state-v1`, salvataggio a ogni transizione di partita e su `visibilitychange`; `localStorage` solo per preferenze non critiche; pulsante esplicito “Ripristina”, “Nuova partita” e “Azzera dati locali”. [W3C — IndexedDB](https://w3c.github.io/IndexedDB/) · [WHATWG — Web Storage](https://html.spec.whatwg.org/multipage/webstorage.html)
3. **Carte:** JSON versionato in un percorso relativo per il mazzo incluso; `<input type="file">` per importare una Carta Dibattito locale, con parsing, schema e ID verificati prima dell’attivazione. [WHATWG — HTML File Upload](https://html.spec.whatwg.org/multipage/input.html#file-upload-state) · [W3C — File API](https://w3c.github.io/FileAPI/) · [ECMA-262 — `JSON.parse`](https://tc39.es/ecma262/multipage/structured-data.html#sec-json.parse)
4. **Fallback:** la partita completa resta giocabile in DOM senza WebGL, WASM o fisica; il dado 3D è un miglioramento progressivo, non una dipendenza dal percorso critico. Il fallback conserva i vincoli dell’ADR: carta centrale, timer, controlli semplici e uso da tastiera/TV. [Khronos — WebGL Specification](https://registry.khronos.org/webgl/specs/latest/1.0/) · [W3C — WCAG 2.2](https://www.w3.org/TR/WCAG22/)

Questa soluzione conserva il modello locale già deciso: un solo computer, nessun backend e nessuna sincronizzazione fra browser. Il salvataggio locale migliora il recupero sullo stesso origin, ma non è un backup remoto né una promessa di conservazione permanente; per trasferire una partita fra dispositivi servirà un’esportazione/importazione esplicita o, in futuro, un servizio backend. [GitHub Docs — GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) · [WHATWG — Storage Standard](https://storage.spec.whatwg.org/)

## Fonti primarie e ufficiali consultate

- [GitHub Pages — GitHub Docs](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
- [Three.js — WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer)
- [Rapier — JavaScript getting started](https://rapier.rs/docs/user_guides/javascript/getting_started_js/)
- [Rapier — rigid bodies, colliders e serialization](https://rapier.rs/docs/user_guides/javascript/rigid_bodies/) · [colliders](https://rapier.rs/docs/user_guides/javascript/colliders/) · [serialization](https://rapier.rs/docs/user_guides/javascript/serialization/)
- [Babylon.js — physics e Havok](https://doc.babylonjs.com/features/featuresDeepDive/physics/havokPlugin/)
- [cannon-es — repository e getting started](https://github.com/pmndrs/cannon-es) · [getting started](https://github.com/pmndrs/cannon-es/blob/master/getting-started.md)
- [ammo.js — README del port Bullet](https://github.com/kripken/ammo.js/blob/main/README.md)
- [WHATWG — Web Storage](https://html.spec.whatwg.org/multipage/webstorage.html) · [Storage Standard](https://storage.spec.whatwg.org/)
- [W3C — Indexed Database API 3.0](https://w3c.github.io/IndexedDB/)
- [WHATWG — HTML File Upload](https://html.spec.whatwg.org/multipage/input.html#file-upload-state) · [W3C — File API](https://w3c.github.io/FileAPI/)
- [WHATWG — Fetch Standard](https://fetch.spec.whatwg.org/) · [ECMA-262 — JSON.parse](https://tc39.es/ecma262/multipage/structured-data.html#sec-json.parse)
- [Khronos — WebGL Specification](https://registry.khronos.org/webgl/specs/latest/1.0/)
- [W3C — WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [WAI-ARIA APG Button Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/) · [Media Queries Level 5](https://www.w3.org/TR/mediaqueries-5/)
