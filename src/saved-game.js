"use strict";

const storageKey = "prove-me-wrong.session.v1";
const transferKey = "pmw-transfer";
const legacyHandledKey = "prove-me-wrong.legacy-handled";

function readMatch(raw) {
  if (!raw) return null;
  const saved = JSON.parse(raw);
  const between = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
  const timestamp = (value) => Number.isFinite(value) && value > 0;
  const validRound = (round) => round && typeof round.topic === "string" &&
    typeof round.criterion === "string" && Object.hasOwn(teamNames, round.winner) &&
    Number.isFinite(round.seconds) && round.seconds >= 0;
  const validHammers = (hammers) => hammers === undefined ||
    (hammers && ["gandhi", "hitler"].every((team) => hammers[team] &&
      between(hammers[team].hits, 0, 2) && between(hammers[team].deducted, 0,
        saved.rounds.filter((round) => round.winner === team).length)));
  if (!saved || saved.version !== 1 || !timestamp(saved.start) ||
      !between(saved.research, 0, 120 * 60) || !between(saved.target, 1, 99) ||
      !Array.isArray(saved.deck) || !saved.deck.every((topic) => typeof topic === "string") ||
      (saved.recentSubcategories !== undefined && (!Array.isArray(saved.recentSubcategories) ||
        saved.recentSubcategories.length > 4 || !saved.recentSubcategories.every((subcategory) => typeof subcategory === "string"))) ||
      (saved.recentFamilies !== undefined && (!Array.isArray(saved.recentFamilies) ||
        saved.recentFamilies.length > 4 || !saved.recentFamilies.every((family) => typeof family === "string"))) ||
      (saved.recentCategories !== undefined && (!Array.isArray(saved.recentCategories) ||
        saved.recentCategories.length > 2 || !saved.recentCategories.every((category) => typeof category === "string"))) ||
      !Array.isArray(saved.rounds) || !saved.rounds.every(validRound) || !validHammers(saved.hammers) ||
      !["intro", "reading", "research", "debate", "point", "finish"].includes(saved.phase) ||
      typeof saved.current?.topic !== "string" || !between(saved.current.face, 0, dieFaces.length - 1) ||
      (saved.current.speaker !== undefined && !Object.hasOwn(teamNames, saved.current.speaker)) ||
      (["point", "finish"].includes(saved.phase) && !saved.rounds.length) ||
      (["reading", "research"].includes(saved.phase) && !timestamp(saved.deadline)) ||
      (saved.phase === "debate" && !timestamp(saved.current.debateStart)) ||
      (["point", "finish"].includes(saved.phase) && !timestamp(saved.pointAt))) {
    throw new Error("Salvataggio non valido");
  }
  return saved;
}

function legacyDestination(destination) {
  if (location.protocol !== "file:" || destination.protocol !== "file:") return destination;
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw && !localStorage.getItem(legacyHandledKey)) {
      destination.hash = new URLSearchParams({ [transferKey]: raw }).toString();
    }
  } catch {
    // The old entry still redirects when local storage is unavailable.
  }
  return destination;
}

function loadSavedMatch() {
  const url = new URL(location.href);
  const transfer = new URLSearchParams(url.hash.slice(1)).get(transferKey);
  if (transfer !== null && url.protocol === "file:") {
    // File URLs can have separate storage buckets. Consume and remove this one-time handoff.
    url.hash = "";
    history.replaceState(null, "", url);
    if (!localStorage.getItem(storageKey) && !localStorage.getItem(legacyHandledKey)) {
      const saved = readMatch(transfer);
      if (saved) localStorage.setItem(storageKey, JSON.stringify(saved));
    }
    localStorage.setItem(legacyHandledKey, "1");
  }
  return readMatch(localStorage.getItem(storageKey));
}

function forgetSavedMatch() {
  localStorage.setItem(legacyHandledKey, "1");
  localStorage.removeItem(storageKey);
}
