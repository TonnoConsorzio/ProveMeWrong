"use strict";

const teamNames = { gandhi: "Gandhi", hitler: "Hitler" };

const debateCriteria = {
  humor: { icon: "😄", outline: "humor", label: "Senso dell’umorismo", detail: "Dio valuta le battute e l’ironia nelle performance dei giocatori." },
  reasoning: { icon: "⚖️", outline: "reasoning", label: "Abilità dialettiche", detail: "Dio valuta la capacità di presentare prove e argomentazioni logiche." },
  speech: { icon: "📣", outline: "speech", label: "Discorso ispirato", detail: "Dio valuta lo stile espressivo e la capacità di persuadere e mobilitare le folle." },
  speed: { icon: "⚡", outline: "speed", label: "Velocità di ragionamento", detail: "Dio valuta SOLO la velocità con cui vengono presentate le argomentazioni, a prescindere da logica o veridicità." },
  free: { icon: "✨", outline: "free", label: "Improvvisazione", detail: "Dio valuta ciò che vuole. Il suo volere è incontestabile." },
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
