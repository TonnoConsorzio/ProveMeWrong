"use strict";

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const $ = (selector) => document.querySelector(selector);
const setup = $("#setup");
const resume = $("#resume");
const board = $("#board");
const help = $("#help");
const finish = $("#finish");
const topicCard = $("#topic");
const countdown = $("#countdown");
const clockDisplay = $("#clock");
const diceScene = $("#dice-scene");
const criterionCard = $("#criterion");
const deckView = $("#deck");
const drawnCard = $("#drawn-card");
const archives = [...document.querySelectorAll(".archive")];
const scoreButtons = [...document.querySelectorAll(".score")];
const hammerMeters = [...document.querySelectorAll(".hammer-meter")];
let match;
let pendingSave = null;
let pinnedCard = null;
let wakeup;
let audio;
let soundOn = true;
let tearTimer = null;
const tearPoints = [[0, 50], [5, 45], [15, 55], [25, 45], [35, 55], [45, 45], [55, 55], [65, 45], [75, 55], [85, 45], [95, 55], [100, 50]];

for (const side of dieFaces) {
  const face = document.createElement("span");
  face.className = "face";
  face.textContent = debateCriteria[side.criterion].icon;
  $("#cube").append(face);
}

function gavelIcon() {
  const icon = document.createElement("img");
  icon.className = "gavel-icon";
  icon.src = "assets/gavel.svg";
  icon.alt = "";
  icon.setAttribute("aria-hidden", "true");
  icon.draggable = false;
  return icon;
}

function renderCriterionBadge(badge, value) {
  const criterion = debateCriteria[value] ?? Object.values(debateCriteria).find((item) => item.label === value);
  if (!criterion) return;
  const summary = criterion.label + ": " + criterion.detail;
  badge.querySelector("use").setAttribute("href", "#icon-" + criterion.outline);
  badge.setAttribute("aria-label", summary);
  badge.dataset.tooltip = summary;
}

function renderTopic(topic, criterion) {
  topicCard.querySelector(".topic-text").textContent = topic;
  renderCriterionBadge(topicCard.querySelector(".topic-criterion"), criterion);
}

function phase(name) {
  if (!["reading", "research", "debate"].includes(name)) cancelTear();
  board.dataset.phase = name;
  for (const button of scoreButtons) button.disabled = name !== "debate";
  renderHammers();
  renderTurn();
}

function renderTurn() {
  const debating = board.dataset.phase === "debate";
  const speaker = match?.current?.speaker ?? "hitler";
  if (!debating) board.dataset.cover = "";
  else if (!board.dataset.cover) board.dataset.cover = speaker;
  board.dataset.speaker = debating ? speaker : "";
  for (const button of scoreButtons) {
    button.dataset.speaking = debating && button.dataset.team === speaker;
  }
}

function changeTurn() {
  if (board.hidden || match?.phase !== "debate") return;
  const speaker = match.current.speaker ?? "hitler";
  match.current.speaker = speaker === "hitler" ? "gandhi" : "hitler";
  saveMatch();
  renderTurn();
  announce("Turno di " + teamNames[match.current.speaker] + ".");
}

function reportStorage(message = "") {
  const notice = $("#storage-notice");
  notice.textContent = message;
  notice.hidden = !message;
}

function saveMatch() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(match));
    reportStorage();
  } catch {
    reportStorage("Salvataggio locale non disponibile. La ripresa potrebbe perdere gli ultimi progressi.");
  }
}

function setMatchPhase(name) {
  match.phase = name;
  saveMatch();
  phase(name);
}

function announce(text) {
  $("#announce").textContent = text;
}

function clock(seconds) {
  const minutes = Math.floor(seconds / 60);
  return String(minutes).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
}

function shuffledTopics() {
  const deck = [...topics];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function pauseForMotion(milliseconds) {
  return wait(reduceMotion.matches ? 0 : milliseconds);
}

function enableAudio() {
  if (!soundOn) return;
  try {
    audio ??= new AudioContext();
    audio.resume().catch(() => {});
  } catch {
    // The game can also run with audio blocked by the browser.
  }
}

function tone(frequency, delay, duration, volume, type = "sine") {
  if (!soundOn || audio?.state !== "running") return;
  const start = audio.currentTime + delay;
  const voice = audio.createOscillator();
  const gain = audio.createGain();
  voice.type = type;
  voice.frequency.value = frequency;
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(.001, start + duration);
  voice.connect(gain).connect(audio.destination);
  voice.start(start);
  voice.stop(start + duration);
}

function applause() {
  if (!soundOn || audio?.state !== "running") return;
  const length = audio.sampleRate;
  const buffer = audio.createBuffer(1, length, length);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    const time = i / length;
    const claps = (1 - (time * 13 % 1)) ** 4 + (1 - ((time * 17 + .4) % 1)) ** 6;
    samples[i] = (Math.random() * 2 - 1) * claps * (1 - time) * .17;
  }
  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1400;
  source.buffer = buffer;
  source.connect(filter).connect(audio.destination);
  source.start();
}

function startMatch() {
  if (!$("#settings").reportValidity()) return;
  enableAudio();
  const settings = new FormData($("#settings"));
  match = {
    version: 1,
    start: Date.now(),
    research: Number(settings.get("research")) * 60,
    target: Number(settings.get("target")),
    deck: shuffledTopics(),
    recentSubcategories: [],
    rounds: [],
    hammers: { gandhi: { hits: 0, deducted: 0 }, hitler: { hits: 0, deducted: 0 } },
    soundOn,
  };
  setup.hidden = true;
  finish.hidden = true;
  board.hidden = false;
  updateScores();
  renderArchives();
  nextRound();
}

async function roll(active, face) {
  phase("roll");
  const criterion = debateCriteria[face.criterion];
  diceScene.hidden = false;
  const travel = $(".dice-travel");
  const shadow = $(".dice-shadow");
  const cube = $("#cube");
  const landing = "rotateX(" + face.x + "deg) rotateY(" + face.y + "deg)";
  cube.style.transform = landing;

  if (!reduceMotion.matches) {
    tone(126, .4, .11, .13, "triangle");
    tone(95, .72, .12, .12, "triangle");
    tone(72, .96, .13, .08, "triangle");
    const duration = 1800;
    const path = [
      { transform: "translate(-112%, -82%)", offset: 0 },
      { transform: "translate(-58%, 0)", offset: .36 },
      { transform: "translate(-24%, -47%)", offset: .54 },
      { transform: "translate(-7%, 0)", offset: .65 },
      { transform: "translate(8%, -17%)", offset: .75 },
      { transform: "translate(15%, 0)", offset: .84 },
      { transform: "translate(0, 0)", offset: 1 },
    ];
    travel.animate(path, { duration });
    shadow.animate([
      { opacity: .25, transform: "translate(-70%, 100%) scale(.67)" },
      { opacity: 1, transform: "translate(0, 88%) scale(1)" },
    ], { duration: duration * .7, easing: "ease-out" });
    await cube.animate([
      { transform: "rotateX(-43deg) rotateY(-100deg)" },
      { transform: "rotateX(" + (720 + face.x) + "deg) rotateY(" + (720 + face.y) + "deg)" },
    ], { duration, easing: "cubic-bezier(.15,.55,.49,1)" }).finished.catch(() => {});
  }

  await pauseForMotion(320);
  if (match !== active) return;
  diceScene.hidden = true;
  $(".criterion-icon").textContent = criterion.icon;
  $("#criterion-title").textContent = criterion.label;
  $("#criterion-detail").textContent = criterion.detail;
  criterionCard.hidden = false;
  announce("Criterio: " + criterion.label + ". " + criterion.detail);
  tone(587, 0, .23, .08);
  await wait(3000);
  if (match === active) criterionCard.hidden = true;
}

function nextRound() {
  topicCard.classList.remove("criterion-landed");
  match.recentSubcategories ??= [];
  match.recentFamilies ??= match.recentSubcategories.slice(-4).map((subcategory) =>
    topicFamilyBySubcategory.get(subcategory) ?? subcategory);
  match.recentCategories ??= [...(match.rounds ?? []).map((round) => round.topic), match.current?.topic]
    .filter(Boolean)
    .slice(-2)
    .map((topic) => topicMetadata.get(topic)?.category ?? "legacy:" + topic);
  if (!match.deck.length) {
    match.deck = shuffledTopics();
  }
  const details = (topic) => topicMetadata.get(topic) ?? {
    category: "legacy:" + topic,
    subcategory: "legacy:" + topic,
    family: "legacy:" + topic,
  };
  const recentFamilies = new Set(match.recentFamilies.slice(-4));
  const recentCategories = new Set(match.recentCategories.slice(-2));
  const familyBalanced = match.deck.filter((topic) => !recentFamilies.has(details(topic).family));
  const candidates = familyBalanced.filter((topic) => !recentCategories.has(details(topic).category));
  const available = candidates.length ? candidates : familyBalanced.length ? familyBalanced : match.deck;
  const topic = available[Math.floor(Math.random() * available.length)];
  match.deck.splice(match.deck.indexOf(topic), 1);
  const metadata = details(topic);
  match.recentSubcategories.push(metadata.subcategory);
  match.recentSubcategories = match.recentSubcategories.slice(-4);
  match.recentFamilies.push(metadata.family);
  match.recentFamilies = match.recentFamilies.slice(-4);
  match.recentCategories.push(metadata.category);
  match.recentCategories = match.recentCategories.slice(-2);
  match.current = { topic, face: drawDieFace() };
  setMatchPhase("intro");
  playIntro(match);
}

function animate(element, frames, options) {
  return element.animate(frames, options).finished.catch(() => {});
}

async function playIntro(active) {
  topicCard.hidden = true;
  countdown.hidden = true;
  await roll(active, dieFaces[active.current.face]);
  if (match !== active) return;

  phase("draw");
  deckView.hidden = false;
  tone(221, 0, .06, .06, "triangle");
  tone(330, .14, .09, .06, "triangle");
  await pauseForMotion(800);
  if (match !== active) return;
  if (!reduceMotion.matches) {
    await animate(drawnCard, [
      { transform: "none", offset: 0 },
      { transform: "translate(65%, -33%) rotate(9deg) scale(1.13)", offset: .46 },
      { transform: "perspective(650px) translate(0, -6%) rotateY(90deg) scale(1.23)", offset: 1 },
    ], { duration: 650, easing: "ease-in-out", fill: "forwards" });
    if (match !== active) return;
    drawnCard.getAnimations().forEach((animation) => animation.cancel());
  }
  deckView.hidden = true;
  const criterion = dieFaces[active.current.face].criterion;
  renderTopic(active.current.topic, criterion);
  topicCard.hidden = false;
  if (!reduceMotion.matches) {
    await animate(topicCard, [
      { transform: "perspective(650px) rotateY(-89deg) scale(.43)", opacity: .22 },
      { transform: "perspective(650px) rotateY(0deg) scale(1)", opacity: 1 },
    ], { duration: 450, easing: "cubic-bezier(.15,.8,.2,1)" });
  }
  if (match !== active) return;
  await flyCriterion(active, criterion);
  if (match !== active) return;
  const readingTime = Math.min(12000, Math.max(6000, active.current.topic.length * 60));
  match.deadline = Date.now() + readingTime;
  setMatchPhase("reading");
  announce("Tema: " + match.current.topic);
  scheduleReading();
}

async function flyCriterion(active, criterion) {
  const badge = topicCard.querySelector(".topic-criterion");
  topicCard.classList.add("criterion-landed");
  if (reduceMotion.matches) return;
  await animate(badge, [
    { transform: "scale(.78) rotate(-8deg)", opacity: .25 },
    { transform: "scale(1.12) rotate(4deg)", opacity: 1, offset: .7 },
    { transform: "scale(1) rotate(0deg)", opacity: 1 },
  ], { duration: 420, easing: "cubic-bezier(.18,.75,.22,1)" });
}

function scheduleReading() {
  clearTimeout(wakeup);
  const delay = match.deadline - Date.now();
  if (delay > 0) {
    wakeup = setTimeout(scheduleReading, delay);
    return;
  }
  if (!match.research) {
    openDebate();
    return;
  }
  match.deadline = Date.now() + match.research * 1000;
  resizeTopic("research", true);
  tickResearch();
}

function resizeTopic(nextPhase, timerVisible) {
  const before = topicCard.getBoundingClientRect();
  const beforeColor = getComputedStyle(topicCard).backgroundColor;
  countdown.hidden = !timerVisible;
  setMatchPhase(nextPhase);
  if (reduceMotion.matches) return;
  const after = topicCard.getBoundingClientRect();
  const offsetY = before.top + before.height / 2 - after.top - after.height / 2;
  const scale = timerVisible ? 1.24 : .8;
  animate(topicCard, [
    { transform: "translateY(" + offsetY + "px) scale(" + scale + ")", backgroundColor: beforeColor },
    { transform: "none", backgroundColor: getComputedStyle(topicCard).backgroundColor },
  ], { duration: 950, easing: "cubic-bezier(.25,.68,.22,1)" });
  if (timerVisible) {
    animate(countdown, [
      { opacity: 0, transform: "translateY(12px) scale(.92)", offset: 0 },
      { opacity: 0, transform: "translateY(12px) scale(.92)", offset: .25 },
      { opacity: 1, transform: "none", offset: 1 },
    ], { duration: 950, easing: "ease-out" });
  }
}

function tickResearch() {
  clearTimeout(wakeup);
  const milliseconds = match.deadline - Date.now();
  if (milliseconds <= 0) {
    openDebate(true);
    return;
  }
  clockDisplay.textContent = clock(Math.ceil(milliseconds / 1000));
  wakeup = setTimeout(tickResearch, milliseconds % 1000 || 1000);
}

function openDebate(fromResearch = false) {
  match.current.debateStart = Date.now();
  match.current.speaker = "hitler";
  delete match.deadline;
  if (fromResearch) resizeTopic("debate", false);
  else setMatchPhase("debate");
  tone(784, 0, .36, .12);
  tone(1047, .15, .41, .085);
  announce("Turno di Hitler. " + match.current.topic);
}

function updateScores() {
  for (const button of scoreButtons) {
    const team = button.dataset.team;
    const points = teamScore(match, team);
    button.querySelector(".digit").textContent = points;
    button.dataset.wide = points >= 10;
    button.setAttribute("aria-label", "Assegna il punto a " + teamNames[team] + ", " + points + " punti");
  }
  renderHammers();
}

function teamScore(saved, team) {
  const wins = saved.rounds.filter((round) => round.winner === team).length;
  return Math.max(0, wins - (saved.hammers?.[team]?.deducted ?? 0));
}

function renderHammers() {
  for (const meter of hammerMeters) {
    const team = meter.dataset.team;
    const impact = meter.dataset.impact === "true";
    const count = impact ? 3 : (match.hammers?.[team]?.hits ?? 0);
    const earned = Array.from({ length: count }, () => {
      const icon = gavelIcon();
      icon.classList.add("hammer-earned");
      return icon;
    });
    const children = [...earned];
    if (!impact) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "hammer-next";
      button.setAttribute("aria-label", "Assegna il colpo di martello " + (count + 1) + " a " + teamNames[team]);
      button.append(gavelIcon());
      button.addEventListener("click", () => addHammer(team, meter));
      children.push(button);
    }
    meter.replaceChildren(...children);
    meter.hidden = match.phase !== "debate";
  }
}

function addHammer(team, meter) {
  if (match.phase !== "debate") return;
  match.hammers ??= { gandhi: { hits: 0, deducted: 0 }, hitler: { hits: 0, deducted: 0 } };
  match.hammers[team] ??= { hits: 0, deducted: 0 };
  const state = match.hammers[team];
  state.hits++;
  let message = "Colpo di martello " + state.hits + " a " + teamNames[team] + ".";
  const finalStrike = state.hits === 3;
  if (finalStrike) {
    state.hits = 0;
    const before = teamScore(match, team);
    if (before > 0) {
      state.deducted++;
      message = "Tre colpi: " + teamNames[team] + " perde un punto.";
    } else {
      message = "Tre colpi: il punteggio di " + teamNames[team] + " è già zero.";
    }
  }
  saveMatch();
  if (finalStrike) {
    meter.dataset.impact = "true";
    setTimeout(() => {
      delete meter.dataset.impact;
      renderHammers();
    }, 560);
  }
  updateScores();
  announce(message);
  if (finalStrike) {
    if (soundOn) tone(170, 0, .13, .11, "triangle");
  }
}

function renderArchives() {
  closeArchive();
  for (const archive of archives) {
    archive.hidden = true;
    archive.querySelector(".archive-tabs").replaceChildren();
  }
  match.rounds.forEach((round, index) => addArchiveTab(round, index));
  for (const archive of archives) {
    const tabs = archive.querySelector(".archive-tabs");
    tabs.scrollTop = tabs.scrollHeight;
  }
}

function addArchiveTab(round, index, pending = false) {
  const archive = archives.find((element) => element.dataset.team === round.winner);
  const tabs = archive.querySelector(".archive-tabs");
  const tab = document.createElement("button");
  const number = tabs.childElementCount + 1;
  tab.type = "button";
  tab.className = "archive-tab";
  tab.classList.toggle("pending", pending);
  tab.dataset.card = index;
  tab.textContent = number;
  tab.setAttribute("aria-label", "Carta " + number + ", vinta da " + teamNames[round.winner]);
  tab.setAttribute("aria-controls", archive.querySelector(".archive-card").id);
  tab.setAttribute("aria-expanded", "false");
  tabs.append(tab);
  archive.hidden = false;
  if (pending) tabs.scrollTop = tabs.scrollHeight;
  return tab;
}

function showArchiveCard(index) {
  const round = match?.rounds[index];
  for (const archive of archives) {
    const card = archive.querySelector(".archive-card");
    const selected = round?.winner === archive.dataset.team;
    const opening = card.hidden;
    card.hidden = !selected;
    for (const tab of archive.querySelector(".archive-tabs").children) {
      const current = selected && Number(tab.dataset.card) === index;
      tab.setAttribute("aria-expanded", current);
      if (current) card.style.setProperty("--memo-top", (tab.offsetTop - tab.parentElement.scrollTop) + "px");
    }
    if (selected) {
      const text = card.querySelector("p");
      renderCriterionBadge(card.querySelector(".archive-criterion"), round.criterion);
      if (opening || text.textContent !== round.topic) {
        text.textContent = round.topic;
        if (!reduceMotion.matches) {
          card.getAnimations().forEach((animation) => animation.cancel());
          animate(card, [
            { opacity: 0, transform: getComputedStyle(card).getPropertyValue("--memo-entry").trim() },
            { opacity: 1, transform: "none" },
          ], { duration: 220, easing: "ease-out" });
        }
      }
    }
  }
}

function closeArchive() {
  pinnedCard = null;
  showArchiveCard(null);
}

async function fileCard(tab) {
  if (reduceMotion.matches) return;
  const from = topicCard.getBoundingClientRect();
  const to = tab.getBoundingClientRect();
  const copy = topicCard.cloneNode(true);
  copy.removeAttribute("id");
  copy.setAttribute("aria-hidden", "true");
  copy.classList.add("card-in-flight");
  copy.style.left = from.left + "px";
  copy.style.top = from.top + "px";
  copy.style.width = from.width + "px";
  board.append(copy);
  const dx = to.left + (to.width - from.width) / 2 - from.left;
  const dy = to.top + (to.height - from.height) / 2 - from.top;
  const scale = Math.min(to.width / from.width, to.height / from.height);
  topicCard.hidden = true;
  try {
    await copy.animate([
      { transform: "none", opacity: 1 },
      { transform: "translate(" + dx + "px, " + dy + "px) scale(" + scale + ") rotate(-8deg)", opacity: .35 },
    ], { duration: 650, easing: "cubic-bezier(.35,.03,.24,1)" }).finished;
  } finally {
    copy.remove();
  }
}

async function award(button) {
  if (match.phase !== "debate") return;
  const active = match;
  const winner = button.dataset.team;
  const now = Date.now();
  match.rounds.push({
    topic: match.current.topic,
    criterion: debateCriteria[dieFaces[match.current.face].criterion].label,
    seconds: Math.max(0, Math.round((now - match.current.debateStart) / 1000)),
    winner,
  });
  match.pointAt = now;
  setMatchPhase("point");
  const tab = addArchiveTab(match.rounds.at(-1), match.rounds.length - 1, true);
  await fileCard(tab).catch(() => {});
  if (match !== active) return;
  topicCard.hidden = true;
  updateScores();
  tab.classList.remove("pending");
  tab.classList.add("landed");
  button.classList.add("scored");
  tone(523, 0, .24, .085, "triangle");
  tone(784, .09, .24, .085, "triangle");
  applause();
  announce("Punto a " + teamNames[winner] + ".");
  await wait(reduceMotion.matches ? 250 : 720);
  button.classList.remove("scored");
  if (match === active) continueAfterPoint();
}

function continueAfterPoint() {
  const winner = match.rounds.at(-1).winner;
  const points = teamScore(match, winner);
  if (points < match.target) {
    nextRound();
    return;
  }
  setMatchPhase("finish");
  showResults(winner, match.pointAt);
}

function showResults(winner, end) {
  const [shortest, longest] = match.rounds.reduce(
    ([min, max], round) => [round.seconds < min.seconds ? round : min, round.seconds > max.seconds ? round : max],
    [match.rounds[0], match.rounds[0]],
  );
  $("#winner").textContent = "Vince " + teamNames[winner] + "!";
  renderMatchScore("final", match);
  for (const team of $("#final-score").children) team.dataset.winner = team.dataset.team === winner;
  const stats = [
    ["Durata partita", clock(Math.max(0, Math.round((end - match.start) / 1000)))],
    ["Dibattito più breve", clock(shortest.seconds), teamNames[shortest.winner]],
    ["Dibattito più lungo", clock(longest.seconds), teamNames[longest.winner]],
  ];
  $("#stats").replaceChildren(...stats.map(([label, value, team]) => {
    const row = document.createElement("div");
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = label;
    description.textContent = value;
    if (team) {
      const owner = document.createElement("small");
      owner.textContent = team;
      description.append(owner);
    }
    row.append(term, description);
    return row;
  }));
  $("#round-list").replaceChildren(...match.rounds.map((round) => {
    const row = document.createElement("li");
    const text = document.createElement("span");
    const result = document.createElement("small");
    text.textContent = round.topic;
    result.textContent = teamNames[round.winner] + " · " + clock(round.seconds);
    result.dataset.team = round.winner;
    row.append(text, result);
    return row;
  }));
  board.hidden = true;
  finish.hidden = false;
  $("#winner").focus();
}

function renderMatchScore(prefix, saved) {
  for (const team of Object.keys(teamNames)) {
    $("#" + prefix + "-" + team).textContent = teamScore(saved, team);
  }
}

function restore(saved) {
  cancelTear();
  clearTimeout(wakeup);
  match = saved;
  pendingSave = null;
  resume.hidden = true;
  closeArchive();
  for (const element of [deckView, criterionCard, diceScene, countdown, topicCard, $("#criterion-flight")]) element.hidden = true;
  for (const element of board.querySelectorAll(".card-in-flight")) element.remove();
  for (const element of [topicCard, countdown, drawnCard, $("#cube"), $(".dice-travel"), $(".dice-shadow")]) {
    element.getAnimations().forEach((animation) => animation.cancel());
  }
  setup.hidden = false;
  finish.hidden = true;
  board.hidden = true;
  if (!match) {
    return;
  }
  $("#research").value = match.research / 60;
  $("#target").value = match.target;
  soundOn = match.soundOn !== false;
  $(".sound-toggle").setAttribute("aria-pressed", soundOn);
  if (match.editingSettings) return;

  setup.hidden = true;
  board.hidden = false;
  updateScores();
  renderArchives();
  phase(match.phase);
  if (match.phase === "finish") {
    showResults(match.rounds.at(-1).winner, match.pointAt);
  } else if (match.phase === "point") {
    continueAfterPoint();
  } else if (match.phase === "intro") {
    playIntro(match);
  } else {
    renderTopic(match.current.topic, dieFaces[match.current.face].criterion);
    topicCard.hidden = false;
    if (match.phase === "reading") scheduleReading();
    if (match.phase === "research") {
      countdown.hidden = false;
      tickResearch();
    }
  }
}

function offerResume(saved) {
  if (!saved) {
    restore(null);
    return;
  }
  pendingSave = saved;
  const states = {
    intro: "Inizio del round",
    reading: "Lettura della carta",
    research: "Ricerca",
    debate: "Dibattito in corso",
    point: "Punto assegnato",
    finish: "Partita conclusa",
  };
  $("#resume-phase").textContent = states[saved.phase];
  renderMatchScore("resume", saved);
  setup.hidden = true;
  board.hidden = true;
  finish.hidden = true;
  resume.hidden = false;
  $("#resume-match").focus();
}

$("#resume-match").addEventListener("click", () => {
  restore(pendingSave);
  enableAudio();
});
$("#reset-match").addEventListener("click", () => {
  if (!pendingSave) return;
  try {
    forgetSavedMatch();
  } catch {
    reportStorage("Impossibile resettare il salvataggio locale.");
    return;
  }
  $("#research").value = pendingSave.research / 60;
  $("#target").value = pendingSave.target;
  reportStorage();
  restore(null);
  $("#research").focus();
});

$("#settings").addEventListener("submit", (event) => {
  event.preventDefault();
  startMatch();
});
for (const button of scoreButtons) button.addEventListener("click", () => award(button));
board.addEventListener("transitionend", (event) => {
  if (event.target !== board || event.propertyName !== "clip-path") return;
  const speaker = board.dataset.speaker;
  const incoming = speaker === "gandhi" ? "::before" : "::after";
  if (speaker && event.pseudoElement === incoming) board.dataset.cover = speaker;
});
async function discardCurrentCard() {
  if (board.hidden || !match || !["reading", "research", "debate"].includes(match.phase) || match.discarding) return;
  const active = match;
  active.discarding = true;
  clearTimeout(wakeup);
  announce("Carta scartata.");
  const rect = topicCard.getBoundingClientRect();
  const appearance = getComputedStyle(topicCard);
  const forwardEdge = tearPoints.map(([x, y]) => `${x}% ${y}%`).join(", ");
  const backwardEdge = [...tearPoints].reverse().map(([x, y]) => `${x}% ${y}%`).join(", ");
  const halves = ["top", "bottom"].map((half) => {
    const piece = topicCard.cloneNode(true);
    piece.removeAttribute("id");
    piece.removeAttribute("aria-live");
    piece.setAttribute("aria-hidden", "true");
    piece.classList.remove("tearing", "criterion-landed");
    piece.classList.add("tear-piece");
    piece.querySelector(".tear-cut")?.remove();
    piece.querySelectorAll("[tabindex]").forEach((element) => element.removeAttribute("tabindex"));
    Object.assign(piece.style, {
      position: "fixed", left: rect.left + "px", top: rect.top + "px",
      width: rect.width + "px", height: rect.height + "px", margin: "0",
      zIndex: "1000", pointerEvents: "none", overflow: "hidden", backgroundColor: appearance.backgroundColor,
      font: appearance.font, padding: appearance.padding, letterSpacing: appearance.letterSpacing,
      clipPath: half === "top"
        ? `polygon(0 0, 100% 0, ${backwardEdge})`
        : `polygon(${forwardEdge}, 100% 100%, 0 100%)`,
    });
    document.body.append(piece);
    return piece;
  });
  topicCard.hidden = true;
  // Lock gameplay now, keeping the current backdrop until the pieces leave.
  active.phase = "intro";
  saveMatch();
  for (const button of scoreButtons) button.disabled = true;
  if (!reduceMotion.matches) {
    await Promise.all(halves.map((piece, index) => animate(piece, [
      { transform: "translateY(0)", opacity: 1, offset: 0 },
      { transform: `translateY(${index ? 18 : -18}%)`, opacity: 1, offset: .65 },
      { transform: `translateY(${index ? 35 : -35}%)`, opacity: 0, offset: 1 },
    ], { duration: 520, easing: "ease-in-out" })));
  } else {
    await pauseForMotion(100);
  }
  halves.forEach((piece) => piece.remove());
  if (match !== active) return;
  delete active.discarding;
  nextRound();
}

function cancelTear() {
  clearTimeout(tearTimer);
  tearTimer = null;
  topicCard.classList.remove("tearing");
  topicCard.querySelector(".tear-cut")?.remove();
}

window.addEventListener("keydown", (event) => {
  if ((event.code !== "KeyR" && event.key?.toLowerCase() !== "r") ||
      event.altKey || event.ctrlKey || event.metaKey || event.isComposing ||
      event.target.isContentEditable || event.target.closest?.("input, textarea, select, [contenteditable]:not([contenteditable='false'])")) return;
  if (help.open || board.hidden || !match || !["reading", "research", "debate"].includes(match.phase)) return;
  event.preventDefault();
  if (event.repeat || tearTimer !== null) return;
  const active = match;
  const current = match.current;
  const cut = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  cut.setAttribute("class", "tear-cut");
  cut.setAttribute("viewBox", "0 0 100 100");
  cut.setAttribute("preserveAspectRatio", "none");
  cut.setAttribute("aria-hidden", "true");
  const line = document.createElementNS(cut.namespaceURI, "polyline");
  line.setAttribute("points", tearPoints.map(([x, y]) => `${x},${y}`).join(" "));
  cut.append(line);
  topicCard.append(cut);
  topicCard.classList.add("tearing");
  tearTimer = setTimeout(() => {
    cancelTear();
    if (match === active && match.current === current && !help.open && !board.hidden &&
        ["reading", "research", "debate"].includes(match.phase)) void discardCurrentCard();
  }, 3000);
}, true);

window.addEventListener("keyup", (event) => {
  if (event.code === "KeyR" || event.key?.toLowerCase() === "r") cancelTear();
}, true);
window.addEventListener("blur", cancelTear);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) cancelTear();
});

document.addEventListener("keydown", (event) => {
  if (!event.defaultPrevented && !event.isComposing && !event.repeat &&
      !event.altKey && !event.ctrlKey && !event.metaKey &&
      !event.target.isContentEditable && !event.target.closest?.("input, textarea, select, [contenteditable]:not([contenteditable='false'])") &&
      event.key.toLowerCase() === "h" && (!board.hidden || help.open)) {
    event.preventDefault();
    if (help.open) help.close();
    else openHelp();
    return;
  }
  if (help.open) return;
  if (event.key === "Escape" && archives.some((archive) => !archive.querySelector(".archive-card").hidden)) {
    closeArchive();
    return;
  }
  if (event.key !== " " || event.defaultPrevented || event.isComposing ||
      event.altKey || event.ctrlKey || event.metaKey || board.hidden || match?.phase !== "debate") return;
  if (event.target.isContentEditable || event.target.closest?.("input, textarea, select")) return;
  event.preventDefault();
  if (!event.repeat) changeTurn();
});
function openHelp() {
  cancelTear();
  help.showModal();
}
$(".help-toggle").addEventListener("click", openHelp);
$(".help-close").addEventListener("click", () => help.close());
for (const archive of archives) {
  const tabs = archive.querySelector(".archive-tabs");
  tabs.addEventListener("pointerover", (event) => {
    const tab = event.target.closest("[data-card]");
    if (tab && event.pointerType !== "touch") showArchiveCard(Number(tab.dataset.card));
  });
  tabs.addEventListener("focusin", (event) => {
    const tab = event.target.closest("[data-card]");
    if (tab) showArchiveCard(Number(tab.dataset.card));
  });
  tabs.addEventListener("click", (event) => {
    const tab = event.target.closest("[data-card]");
    if (!tab) return;
    const index = Number(tab.dataset.card);
    pinnedCard = pinnedCard === index ? null : index;
    showArchiveCard(pinnedCard);
  });
  archive.addEventListener("pointerleave", () => showArchiveCard(pinnedCard));
  archive.addEventListener("focusout", (event) => {
    if (!archive.contains(event.relatedTarget)) showArchiveCard(pinnedCard);
  });
}
document.addEventListener("pointerdown", (event) => {
  if (pinnedCard !== null && !event.target.closest(".archive")) closeArchive();
});
$("#replay").addEventListener("click", startMatch);
$("#change-settings").addEventListener("click", () => {
  match.editingSettings = true;
  saveMatch();
  finish.hidden = true;
  setup.hidden = false;
  $("#research").focus();
});
$(".sound-toggle").addEventListener("click", (event) => {
  soundOn = !soundOn;
  event.currentTarget.setAttribute("aria-pressed", soundOn);
  enableAudio();
  match.soundOn = soundOn;
  saveMatch();
});
// Audio playback after reopening needs a user gesture in some browsers.
document.addEventListener("pointerdown", enableAudio, { once: true });
document.addEventListener("keydown", enableAudio, { once: true });

window.addEventListener("storage", (event) => {
  if (event.key !== storageKey) return;
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw !== null && raw === JSON.stringify(match)) return;
    const saved = readMatch(raw);
    if (!match || pendingSave) offerResume(saved);
    else restore(saved);
  } catch {
    reportStorage("Impossibile leggere il salvataggio locale.");
  }
});

try {
  offerResume(loadSavedMatch());
} catch {
  reportStorage("Impossibile leggere il salvataggio locale. Puoi avviare una nuova partita.");
}

