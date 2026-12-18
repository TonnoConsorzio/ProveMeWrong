import test from "node:test";
import assert from "node:assert/strict";

import {
  createDeckStore,
  createGameController,
  parseDeckJson,
  validateDeck
} from "../prototype/ui/game.js";

const validDocument = {
  version: 1,
  cards: [
    {
      id: "tema-001",
      text: "Le biblioteche dovrebbero restare aperte tutta la notte?",
      category: "quotidiano",
      sensitivity: "bassa",
      source: "originale"
    }
  ]
};

test("valida un mazzo di Carte Dibattito completo", () => {
  const deck = validateDeck(validDocument);

  assert.deepEqual(deck, [
    {
      id: "tema-001",
      text: "Le biblioteche dovrebbero restare aperte tutta la notte?",
      category: "quotidiano",
      sensitivity: "bassa",
      source: "originale"
    }
  ]);
});

test("rifiuta JSON non valido, schema incompleto, mazzo vuoto e ID duplicati", () => {
  assert.throws(() => parseDeckJson("{"), /JSON non valido/);
  assert.throws(() => validateDeck({ version: 2, cards: validDocument.cards }), /Versione mazzo/);
  assert.throws(() => validateDeck({}), /cards deve essere un array/);
  assert.throws(() => validateDeck({ cards: [] }), /mazzo.*vuoto/i);
  assert.throws(
    () => validateDeck({ cards: [{ ...validDocument.cards[0] }, { ...validDocument.cards[0] }] }),
    /ID duplicato/
  );
  assert.throws(
    () => validateDeck({ cards: [{ ...validDocument.cards[0], text: " " }] }),
    /campo text obbligatorio/
  );
});

test("un errore di caricamento non sostituisce il mazzo attivo", async () => {
  const store = createDeckStore(validDocument);
  const fetchImpl = async () => ({
    ok: true,
    text: async () => "{"
  });

  await assert.rejects(() => store.load("./bad.json", fetchImpl), /JSON non valido/);
  assert.deepEqual(store.getDeck(), validateDeck(validDocument));
});

test("il controller pesca carte uniche e conserva lo stato semantico del round", () => {
  const controller = createGameController({
    deck: {
      version: 1,
      cards: [
        validDocument.cards[0],
        { ...validDocument.cards[0], id: "tema-002", text: "Le città dovrebbero avere più parchi?" }
      ]
    },
    random: () => 0
  });

  assert.equal(controller.getState().phase, "setup");
  controller.start();
  assert.equal(controller.getState().phase, "reveal");
  assert.equal(controller.getState().currentCard.id, "tema-001");
  assert.deepEqual(controller.getState().scores, { Gandhi: 0, Hitler: 0 });

  controller.toResearch();
  controller.toDebate();
  controller.toVerdict();
  controller.award("Gandhi");

  assert.equal(controller.getState().phase, "score");
  assert.equal(controller.getState().scores.Gandhi, 1);
  assert.equal(controller.getState().history[0].card.id, "tema-001");
  assert.equal(controller.getState().history[0].winner, "Gandhi");

  controller.nextRound();
  assert.equal(controller.getState().phase, "reveal");
  assert.equal(controller.getState().currentCard.id, "tema-002");
  assert.deepEqual(controller.getState().usedCardIds, ["tema-001", "tema-002"]);
});

test("il controller alterna sei turni e apre la Sentenza", () => {
  const controller = createGameController({ deck: validDocument });
  controller.start();
  controller.toResearch();
  controller.toDebate();

  assert.equal(controller.getState().activeTeam, "Hitler");
  for (let turn = 0; turn < 5; turn += 1) controller.nextTurn();
  assert.equal(controller.getState().activeTeam, "Gandhi");
  controller.nextTurn();
  assert.equal(controller.getState().phase, "verdict");
});
