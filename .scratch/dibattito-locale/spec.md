# Spec: plancia locale persistente per il dibattito

## Problem Statement

Il prototipo permette già di simulare una partita, ma la Carta Dibattito appare troppo velocemente, le animazioni non lasciano tempo di lettura, il criterio del Dio/giudice non viene estratto con un dado e le frasi sono hardcoded nella pagina. I turni non sono guidati visivamente, una chiusura accidentale perde la partita e il riepilogo non misura il tempo investito nel dibattito.

## Solution

Trasformare il prototipo in una plancia locale per un solo computer collegato alla TV. Le Carte Dibattito arrivano da un file JSON versionabile; il giudice configura la durata della ricerca e di ogni turno; dopo una pausa di lettura di quattro secondi viene lanciato un dado 3D con fisica su un tavolo virtuale e il risultato diventa il Criterio. Durante il dibattito la barra Spazio alterna Hitler e Gandhi, con un takeover visivo del colore della squadra attiva. Lo stato viene salvato automaticamente nello storage locale e può essere ripreso dopo una riapertura. Quando una squadra arriva a cinque carte, la plancia mostra vincitore, punteggi, carte, Criteri e tempi.

## User Stories

1. As a giudice, I want to start a local game from the existing setup screen, so that I can configure the session before the first Carta Dibattito.
2. As a giudice, I want to set a custom duration for the research phase, so that the group can adapt the game to the available time.
3. As a giudice, I want to set a custom duration for each speaking turn, so that every intervention receives an equal amount of time.
4. As a player, I want the newly revealed Carta Dibattito to remain visible for four seconds, so that I can read it before the next phase begins.
5. As a giudice, I want the game to load original phrases from a versioned JSON file, so that I can edit the deck without changing JavaScript.
6. As a giudice, I want cards to be validated before the game starts, so that malformed or duplicate entries cannot break a session.
7. As a player, I want the current Carta Dibattito to remain readable on a TV, so that both teams can follow the same prompt.
8. As a giudice, I want to launch a 3D die after the card reveal, so that the Criterio is visibly selected instead of being silently random.
9. As a player, I want the die to fall, bounce and settle on a virtual table, so that the selection feels like the physical board game.
10. As a giudice, I want the selected die face to announce its Criterio in text, so that the rule used for the Sentenza is unambiguous.
11. As a player, I want a usable fallback when WebGL or the physics runtime is unavailable, so that the game remains playable on another browser or computer.
12. As a player, I want Hitler to start the dibattito, so that the digital flow follows the base rules.
13. As a player, I want pressing Space to advance to the next team, so that the group can control turns from the keyboard.
14. As a player, I want the active team to take over the screen with its color and enlarged score card, so that nobody misses whose turn it is.
15. As a player, I want the turn indicator to alternate Hitler and Gandhi for three exchanges each, so that both teams receive equivalent speaking opportunities.
16. As a giudice, I want to close the debate and choose the winning team, so that the Sentenza remains under human control.
17. As a player, I want the winning team score to update as a visible card animation, so that the awarded Carta Dibattito is clear.
18. As a giudice, I want the party state to be saved after each meaningful transition, so that a crash does not erase the session.
19. As a giudice, I want to resume a saved game after reopening the page, so that I can continue from the last valid phase.
20. As a giudice, I want to discard a saved game explicitly, so that I can start a new session without accidental recovery.
21. As a player, I want the game to end when one team reaches five cards, so that the win condition is enforced consistently.
22. As a player, I want the final screen to show who won and the final score, so that the outcome is immediately understandable.
23. As a player, I want the final screen to list every awarded Carta Dibattito and Criterio, so that the group can review the match.
24. As a player, I want the recap to show the duration of each debate and the total duration, so that we know how much time the game took.
25. As a player, I want the palette to use only red, black and white, so that the board has a coherent visual identity.
26. As a player, I want reduced-motion preferences to remain respected, so that the board is usable without unnecessary animation.
27. As a giudice, I want the game to remain local and single-screen, so that no accounts, backend or phone synchronization are required.

## Implementation Decisions

- The existing single-page HTML/CSS/JavaScript prototype remains the starting point and the application continues to be a local, single-screen plancia.
- The game is represented by one serializable semantic state: setup, reveal, research, die roll, debate, verdict, score and finished. Timer values are stored as deadlines or remaining seconds; the state is persisted after meaningful transitions, on visibility changes and with a debounced timer checkpoint, never on every render frame.
- The included deck is a relative JSON asset. Each Carta Dibattito has an id, text, category, sensitivity and source. The app validates JSON shape, required text, duplicate IDs and a non-empty deck before replacing the active deck. Rendering uses text nodes, not HTML interpolation.
- The Criterio is chosen by a virtual six-sided die. The die is rendered with Three.js and simulated with Rapier 3D, with a fixed table collider, a dynamic die body, gravity, collision detection and a settled-state threshold. The face-to-Criterio mapping is data-driven so the set of six labels can be changed without changing the state machine.
- The die runtime is a progressive enhancement. If WebGL, WASM or the physics initialization fails, the same state transition is completed through an accessible manual/semplified die control and an aria-live announcement.
- After a four-second reveal pause, the research timer starts. The research duration and per-turn duration are configured at setup; zero is allowed only for the optional debate timer, not for research.
- The guided debate starts with Hitler. Each Space press changes the active team, swaps the takeover background and enlarges the active score card. The default flow gives each team three speaking turns, then exposes Sentenza. The judge may still end the debate early with the existing hammer control.
- The score cards use a red Gandhi card and a black Hitler card, both with white numerals. The rest of the board uses black, red and white; decorative colors from the old prototype are removed.
- The local recovery record is versioned as `game-state-v1` in IndexedDB. It contains the semantic game state, active deck identity, used-card IDs, current Carta Dibattito, Criterio, scores, turn index, phase timings and round history. A saved physics snapshot is not required for recovery; an interrupted die roll is restarted or completed through the fallback path.
- The finish screen reports the winning team, final score, every round’s card, Criterio, winning team, debate duration and total elapsed game time.
- Controls remain native buttons and keyboard-accessible. The page retains visible focus, live announcements, a reduced-motion mode and a readable DOM representation independent of the canvas.

## Testing Decisions

- The primary seam is the game-state controller: tests exercise externally visible transitions for setup, reveal pause, die completion, turn changes, timer expiry, verdict, scoring, persistence recovery and finish. They do not assert CSS selectors or private implementation details.
- The deck loader is tested with valid data, malformed JSON, missing fields, duplicate IDs and an empty deck.
- The persistence adapter is tested for save, load, discard and recovery after a simulated interrupted phase; failures must preserve the last valid state.
- The die integration is tested at the boundary: a settled face produces the configured Criterio, and unavailable WebGL/WASM still exposes a playable manual path. Exact physics trajectories are not snapshot-tested.
- A browser smoke test covers start, reveal, configurable timers, die/fallback, Space-driven turns, Sentenza, score-to-five and recap. The existing focus and reduced-motion behavior must remain intact.
- There is no existing test framework in the repository; the smallest suitable test harness may be introduced only if needed by the controller seam. Manual browser smoke verification remains required for the canvas and TV layout.

## Out of Scope

- Multiplayer online, accounts, backend services and synchronization between devices.
- Automatic audio detection of interruptions or automatic penalty assignment.
- Reproducing or importing official copyrighted card text, illustrations or branding.
- Physical hardware dice, sensors, cameras or a real-world table.
- A permanent remote backup guarantee; local storage is origin-bound and may be cleared by the browser.
- Changing the base game’s win condition or replacing the judge’s Sentenza with voting.

## Further Notes

- The technical research recommends Three.js plus `@dimforge/rapier3d-compat`, IndexedDB and a relative JSON deck; see `docs/ricerca-implementazione-tecnica.md`.
- The existing ADR for a minimal TV view remains valid. The takeover animation is a temporary phase treatment, not a permanent dashboard panel.
- The six Criteri are data-driven because the current repository documents five official labels but does not establish the sixth die face; the initial data must make the sixth label explicit as a project choice rather than silently inventing an official rule.
