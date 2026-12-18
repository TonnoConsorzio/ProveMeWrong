export class DeckValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "DeckValidationError";
  }
}

export class DeckLoadError extends Error {
  constructor(message) {
    super(message);
    this.name = "DeckLoadError";
  }
}

const CARD_FIELDS = ["id", "text", "category", "sensitivity", "source"];

export function validateDeck(document) {
  if (!document || typeof document !== "object" || Array.isArray(document)) {
    throw new DeckValidationError("Schema mazzo non valido: atteso un oggetto con cards.");
  }

  if (!Array.isArray(document.cards)) {
    throw new DeckValidationError("Schema mazzo non valido: cards deve essere un array.");
  }

  if (document.cards.length === 0) {
    throw new DeckValidationError("Il mazzo di Carte Dibattito è vuoto.");
  }

  const seenIds = new Set();
  const cards = document.cards.map((card, index) => {
    if (!card || typeof card !== "object" || Array.isArray(card)) {
      throw new DeckValidationError(`Carta ${index + 1} non valida.`);
    }

    for (const field of CARD_FIELDS) {
      if (typeof card[field] !== "string" || card[field].trim() === "") {
        throw new DeckValidationError(`Carta ${index + 1}: campo ${field} obbligatorio.`);
      }
    }

    if (seenIds.has(card.id)) {
      throw new DeckValidationError(`ID duplicato nel mazzo: ${card.id}.`);
    }
    seenIds.add(card.id);

    return Object.fromEntries(CARD_FIELDS.map((field) => [field, card[field].trim()]));
  });

  if (document.version !== 1) {
    throw new DeckValidationError("Versione mazzo non supportata: atteso version 1.");
  }
  return cards;
}

export function parseDeckJson(text) {
  let document;
  try {
    document = JSON.parse(text);
  } catch {
    throw new DeckValidationError("JSON non valido nel mazzo di Carte Dibattito.");
  }
  return validateDeck(document);
}

export async function loadDeck(url, fetchImpl = globalThis.fetch) {
  if (typeof fetchImpl !== "function") {
    throw new DeckLoadError("Impossibile caricare il mazzo: fetch non disponibile.");
  }

  let response;
  try {
    response = await fetchImpl(url);
  } catch {
    throw new DeckLoadError(`Impossibile caricare il mazzo da ${url}.`);
  }

  if (!response || response.ok === false) {
    throw new DeckLoadError(`Impossibile caricare il mazzo da ${url}.`);
  }

  let text;
  try {
    text = await response.text();
  } catch {
    throw new DeckLoadError(`Impossibile leggere il mazzo da ${url}.`);
  }
  return parseDeckJson(text);
}

function copyDeck(deck) {
  return deck?.map((card) => ({ ...card })) ?? null;
}

export function createDeckStore(initialDocument = null) {
  let activeDeck = initialDocument === null ? null : validateDeck(initialDocument);

  return {
    getDeck() {
      return copyDeck(activeDeck);
    },
    hasDeck() {
      return activeDeck !== null;
    },
    async load(url, fetchImpl = globalThis.fetch) {
      const nextDeck = await loadDeck(url, fetchImpl);
      activeDeck = nextDeck;
      return copyDeck(activeDeck);
    }
  };
}

export function createGameController({ deck, random = Math.random, now = Date.now } = {}) {
  const cards = validateDeck(deck);
  const state = {
    phase: "setup",
    scores: { Gandhi: 0, Hitler: 0 },
    history: [],
    rounds: [],
    usedCardIds: [],
    currentCard: null,
    criterion: null,
    activeTeam: "Hitler",
    turnIndex: 0,
    updatedAt: now()
  };

  const snapshot = () => structuredClone(state);
  const pickCard = () => {
    const remaining = cards.filter((card) => !state.usedCardIds.includes(card.id));
    const pool = remaining.length ? remaining : cards;
    const card = pool[Math.floor(random() * pool.length)];
    state.usedCardIds.push(card.id);
    return { ...card };
  };
  const move = (phase) => {
    state.phase = phase;
    state.updatedAt = now();
  };

  return {
    getState: snapshot,
    getMutableState() {
      return state;
    },
    restore(saved) {
      Object.assign(state, structuredClone(saved));
      return snapshot();
    },
    start(settings = {}) {
      if (state.phase !== "setup") throw new Error("La partita è già iniziata.");
      state.researchDuration = settings.researchDuration ?? 300;
      state.turnDuration = settings.turnDuration ?? 60;
      state.currentCard = pickCard();
      state.activeTeam = "Hitler";
      state.turnIndex = 0;
      move("reveal");
      return snapshot();
    },
    toResearch() {
      if (state.phase !== "reveal") throw new Error("La Carta Dibattito non è in reveal.");
      move("research");
      return snapshot();
    },
    toDebate() {
      if (!(["research", "die"].includes(state.phase))) throw new Error("La ricerca non è conclusa.");
      move("debate");
      return snapshot();
    },
    nextTurn() {
      if (state.phase !== "debate") throw new Error("Il dibattito non è attivo.");
      if (state.turnIndex >= 5) {
        move("verdict");
        return snapshot();
      }
      state.turnIndex += 1;
      state.activeTeam = state.activeTeam === "Hitler" ? "Gandhi" : "Hitler";
      state.updatedAt = now();
      return snapshot();
    },
    toVerdict() {
      if (state.phase !== "debate") throw new Error("Il dibattito non è attivo.");
      move("verdict");
      return snapshot();
    },
    award(winner) {
      if (state.phase !== "verdict" || !["Gandhi", "Hitler"].includes(winner)) {
        throw new Error("La Sentenza non è disponibile.");
      }
      state.scores[winner] += 1;
      const round = {
        card: { ...state.currentCard },
        cardText: state.currentCard.text,
        criterion: state.criterion,
        winner,
        durationMs: Math.max(0, now() - (state.debateStartedAt || state.roundStartedAt || now()))
      };
      state.history.push(round);
      state.rounds.push(round);
      move("score");
      return snapshot();
    },
    nextRound() {
      if (state.phase !== "score") throw new Error("Il punteggio non è ancora stato assegnato.");
      state.currentCard = pickCard();
      state.criterion = null;
      state.activeTeam = "Hitler";
      state.turnIndex = 0;
      move("reveal");
      return snapshot();
    }
  };
}
