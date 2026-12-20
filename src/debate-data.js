"use strict";

const topics = [
  "Le biblioteche dovrebbero restare aperte tutta la notte.",
  "I gruppi WhatsApp dovrebbero chiudere per ferie.",
  "Ogni città dovrebbe avere una giornata senza automobili.",
  "I supermercati dovrebbero avere una corsia per chi compra solo dolci.",
  "È giusto pagare un biglietto per vedere il tramonto.",
  "Chi arriva in ritardo alla cena sceglie il dessert per tutti.",
  "Le sveglie dovrebbero avere diritto a un giorno di riposo.",
  "Gli oggetti smarriti dovrebbero andare a chi li ritrova.",
  "La colazione è il pasto migliore anche di sera.",
  "Il diritto a cambiare idea dovrebbe essere festeggiato.",
  "Le panchine migliori dovrebbero essere prenotabili.",
  "I nomi delle vie potrebbero cambiare una volta all’anno.",
  "Tutti dovrebbero fare una vacanza senza fotografie.",
  "Chi vince a un gioco può inventare la prossima regola.",
  "Al cinema bisogna poter applaudire prima dei titoli di coda.",
  "Sulle confezioni dei biscotti andrebbe indicato quanti ne restano.",
  "Gli uffici dovrebbero avere una stanza per fare un sonnellino.",
  "Si dovrebbe poter scambiare il proprio compleanno con un altro giorno.",
  "La prima tazzina di caffè del lunedì dovrebbe essere gratis.",
];

const teamNames = { gandhi: "Gandhi", hitler: "Hitler" };

const debateCriteria = {
  humor: { icon: "humor", label: "Senso dell’umorismo", detail: "Dio valuta le battute e l’ironia nelle performance dei giocatori." },
  reasoning: { icon: "reasoning", label: "Abilità dialettiche", detail: "Dio valuta la capacità di presentare prove e argomentazioni logiche." },
  speech: { icon: "speech", label: "Discorso ispirato", detail: "Dio valuta lo stile espressivo e la capacità di persuadere e mobilitare le folle." },
  speed: { icon: "speed", label: "Velocità di ragionamento", detail: "Dio valuta SOLO la velocità con cui vengono presentate le argomentazioni, a prescindere da logica o veridicità." },
  free: { icon: "free", label: "Improvvisazione", detail: "Dio valuta ciò che vuole. Il suo volere è incontestabile." },
};

// Keep face indices stable for in-progress matches.
const dieFaces = [
  { criterion: "humor", x: 0, y: 0 },
  { criterion: "reasoning", x: 0, y: -90 },
  { criterion: "speech", x: 0, y: 180 },
  { criterion: "speed", x: 0, y: 90 },
  { criterion: "free", x: -90, y: 0 },
  { criterion: "free", x: 90, y: 0 },
];

function drawDieFace() {
  const outcomes = Object.keys(debateCriteria);
  const outcome = outcomes[Math.floor(Math.random() * outcomes.length)];
  const faces = dieFaces.flatMap((face, index) => face.criterion === outcome ? [index] : []);
  return faces[Math.floor(Math.random() * faces.length)];
}
