const demoFacts = [
  "Väte: H, atomnummer 1, lättast och vanligt i stjärnor.",
  "Helium: He, atomnummer 2, ädelgas som får ballonger att sväva.",
  "Kol: C, atomnummer 6, livets byggsten i organiska ämnen.",
  "Kväve: N, atomnummer 7, största delen av luften.",
  "Syre: O, atomnummer 8, behövs för andning och förbränning.",
  "Natrium: Na, atomnummer 11, reagerar kraftigt med vatten.",
  "Magnesium: Mg, atomnummer 12, brinner med starkt vitt ljus.",
  "Aluminium: Al, atomnummer 13, lätt metall i burkar och flygplan.",
  "Kisel: Si, atomnummer 14, viktigt i glas, sand och elektronik.",
  "Järn: Fe, atomnummer 26, stark metall i blod och stål."
];

const defaultBlocks = [
  { name: "Intro", duration: 12, intensity: "low", slots: 1 },
  { name: "Vers 1", duration: 28, intensity: "medium", slots: 3 },
  { name: "Refräng", duration: 22, intensity: "high", slots: 2 },
  { name: "Vers 2", duration: 28, intensity: "medium", slots: 3 },
  { name: "Brygga", duration: 18, intensity: "medium", slots: 1 },
  { name: "Refräng", duration: 24, intensity: "high", slots: 2 }
];

const imageSeeds = {
  "Väte": {
    core: "en silverblank zeppelinare som blir större för varje takt",
    hook: "zeppelinaren spricker upp till ett enormt H och siffran 1 på himlen"
  },
  "Helium": {
    core: "två ballonger som pratar med pipig röst och vägrar landa",
    hook: "ballongerna knyts ihop som He och flyger genom refrängens tak"
  },
  "Kol": {
    core: "en svart kolbit som bygger ett skelett, en diamant och en blyertspenna",
    hook: "sex glänsande hörn låser sig till bokstaven C"
  },
  "Kväve": {
    core: "en osynlig luftpublik med sju blå halsdukar",
    hook: "hela rummet fylls av ett gigantiskt N som nästan inte märks"
  },
  "Syre": {
    core: "åtta röda syreringar som tänder andningen som små lampor",
    hook: "ett O blåser liv i elden och lungorna samtidigt"
  },
  "Natrium": {
    core: "en salt kub som hoppar nervöst vid kanten av en pool",
    hook: "Na kastar sig i vattnet och exploderar i konfetti"
  },
  "Magnesium": {
    core: "en magiker med Mg på hatten som tänder en vit sol",
    hook: "tolv strålar bränner in formeln i mörkret"
  },
  "Aluminium": {
    core: "en burk som vecklar ut sig till ett ultralätt flygplan",
    hook: "Al lyfter med tretton nitar som blinkar i takt"
  },
  "Kisel": {
    core: "sandkorn som blir glas, sedan ett skimrande datorchip",
    hook: "Si ritar fjorton ledningar över en strand"
  },
  "Järn": {
    core: "en järnstång som pumpar rött blod och bygger en bro",
    hook: "Fe slår tjugosex hammarslag i stål"
  }
};

let coachStyle = "balanced";
let mapItems = [];
let playTimer = null;
let playStartedAt = 0;
let pausedAt = 0;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

function loadDemo() {
  $("#topicInput").value = "Periodiska systemets 10 viktigaste grundämnen";
  $("#songInput").value = "En tydlig poplåt med stark refräng";
  $("#factsInput").value = demoFacts.join("\n");
  renderBlocks(defaultBlocks);
}

function getFacts() {
  return $("#factsInput").value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function getBlocks() {
  return $$(".song-block").map((block) => ({
    name: block.querySelector(".block-name").value.trim() || "Block",
    duration: Math.max(6, Number(block.querySelector(".block-duration").value) || 12),
    intensity: block.querySelector(".block-intensity").value,
    slots: Math.max(1, Number(block.querySelector(".block-slots").value) || 1)
  }));
}

function renderBlocks(blocks) {
  const editor = $("#blockEditor");
  const template = $("#blockTemplate");
  editor.innerHTML = "";
  blocks.forEach((block) => {
    const node = template.content.firstElementChild.cloneNode(true);
    node.dataset.role = baseRole(block.name);
    node.querySelector(".block-name").value = block.name;
    node.querySelector(".block-duration").value = block.duration;
    node.querySelector(".block-intensity").value = block.intensity;
    node.querySelector(".block-slots").value = block.slots;
    node.querySelector(".block-name").addEventListener("input", () => {
      node.dataset.role = baseRole(node.querySelector(".block-name").value);
    });
    node.querySelector(".remove-block").addEventListener("click", () => {
      node.remove();
      if (!$("#blockEditor").children.length) {
        addBlock("Vers");
      }
    });
    editor.appendChild(node);
  });
}

function addBlock(role) {
  const defaults = {
    Intro: { duration: 10, intensity: "low", slots: 1 },
    Vers: { duration: 28, intensity: "medium", slots: 3 },
    Refräng: { duration: 22, intensity: "high", slots: 2 },
    Brygga: { duration: 18, intensity: "medium", slots: 1 }
  };
  renderBlocks([...getBlocks(), { name: role, ...defaults[role] }]);
}

function baseRole(name) {
  const lower = name.toLowerCase();
  if (lower.includes("refr") || lower.includes("hook")) return "Refräng";
  if (lower.includes("bryg") || lower.includes("bridge")) return "Brygga";
  if (lower.includes("intro")) return "Intro";
  return "Vers";
}

function parseFact(fact) {
  const [termPart, ...rest] = fact.split(":");
  const term = rest.length ? termPart.trim() : fact.split(",")[0].trim();
  const body = rest.length ? rest.join(":").trim() : fact.trim();
  const symbol = body.match(/\b[A-Z][a-z]?\b/)?.[0] || "";
  const number = body.match(/atomnummer\s+(\d+)|nummer\s+(\d+)|\b(\d+)\b/i);
  return {
    raw: fact,
    term,
    body,
    symbol,
    number: number ? number[1] || number[2] || number[3] : ""
  };
}

function blockWeight(block) {
  const role = baseRole(block.name);
  if (role === "Refräng") return 3;
  if (role === "Brygga") return 2;
  return 1;
}

function makeSlots(blocks) {
  return blocks.flatMap((block, blockIndex) => {
    const total = block.slots;
    return Array.from({ length: total }, (_, slotIndex) => ({
      block,
      blockIndex,
      slotIndex,
      role: baseRole(block.name),
      pressure: Math.round(((slotIndex + 1) / total) * 100)
    }));
  });
}

function generateMap() {
  const facts = getFacts().map(parseFact);
  const blocks = getBlocks();
  const slots = makeSlots(blocks);
  const sortedFactIndexes = facts
    .map((fact, index) => ({ fact, index, score: importanceScore(fact, index) }))
    .sort((a, b) => b.score - a.score);
  const hookSlots = slots.filter((slot) => slot.role === "Refräng");
  const otherSlots = slots.filter((slot) => slot.role !== "Refräng");
  const placement = [];
  const hookCapacity = hookSlots.length;

  sortedFactIndexes.forEach((entry, rank) => {
    const preferred = rank < hookCapacity ? hookSlots : otherSlots;
    const fallback = rank < hookCapacity ? otherSlots : hookSlots;
    const slot = preferred.shift() || fallback.shift() || slots[rank % slots.length];
    placement[entry.index] = slot;
  });

  mapItems = facts.map((fact, index) => buildMapItem(fact, placement[index], index));
  renderMap();
  renderQueue();
  buildQuiz();
  showView("map");
}

function importanceScore(fact, index) {
  const raw = fact.raw.toLowerCase();
  let score = 100 - index * 4;
  if (raw.includes("lättast") || raw.includes("andning") || raw.includes("livets")) score += 24;
  if (raw.includes("reagerar") || raw.includes("brinner") || raw.includes("stjärnor")) score += 18;
  if (fact.number && Number(fact.number) <= 8) score += 10;
  return score;
}

function buildMapItem(fact, slot, index) {
  const seed = imageSeeds[fact.term] || fallbackSeed(fact, index);
  const block = slot.block;
  const role = slot.role;
  const isHook = role === "Refräng";
  const factBody = trimSentence(fact.body);
  const verb = coachStyle === "tidy" ? "Placera" : coachStyle === "wild" ? "Släpp lös" : "Föreställ dig";
  const absurdBoost = coachStyle === "wild"
    ? "Gör bilden överdriven: för stor, för nära, för högljudd och nästan pinsamt tydlig."
    : coachStyle === "tidy"
      ? "Håll bilden ren: en symbol, en rörelse, ett tal."
      : "Låt bilden växa stegvis tills den känns självklar.";
  const prompt = isHook
    ? `${verb} ${seed.core}. När ${block.name} träffar sin krok: ${seed.hook}. Knyt det direkt till: ${factBody}. ${absurdBoost}`
    : `${verb} ${seed.core}. Låt bilden röra sig genom ${block.name}, och låt varje rörelse peka tillbaka på: ${factBody}. ${absurdBoost}`;

  return {
    id: crypto.randomUUID(),
    fact: fact.raw,
    term: fact.term,
    blockName: block.name,
    blockIndex: slot.blockIndex,
    slotIndex: slot.slotIndex,
    role,
    duration: Math.max(5, Math.round(block.duration / block.slots)),
    prompt,
    answerTokens: [fact.term, fact.symbol, fact.number].filter(Boolean)
  };
}

function fallbackSeed(fact, index) {
  const numberText = fact.number ? `siffran ${fact.number}` : `minneskort ${index + 1}`;
  return {
    core: `${fact.term} som en fysisk skylt bredvid ${numberText}`,
    hook: `${fact.term} blir enormt och låser fast ${numberText} i taktens starkaste slag`
  };
}

function renderMap() {
  const list = $("#mapList");
  list.innerHTML = "";
  mapItems.forEach((item) => {
    const article = document.createElement("article");
    article.className = "map-item";
    article.innerHTML = `
      <div>
        <span class="map-tag">${item.blockName}</span>
        <h3>${escapeHtml(item.term)}</h3>
        <p class="prompt-copy">${escapeHtml(item.fact)}</p>
      </div>
      <label class="field">
        <span>Hjärnans bildprompt</span>
        <textarea data-map-id="${item.id}">${escapeHtml(item.prompt)}</textarea>
      </label>
    `;
    article.querySelector("textarea").addEventListener("input", (event) => {
      const current = mapItems.find((entry) => entry.id === event.target.dataset.mapId);
      current.prompt = event.target.value;
      renderQueue();
    });
    list.appendChild(article);
  });
  const hookSlots = mapItems.filter((item) => item.role === "Refräng").length;
  $("#hookScore").textContent = `${Math.round((hookSlots / Math.max(1, mapItems.length)) * 100)}%`;
  $("#slotCount").textContent = String(mapItems.length);
}

function renderQueue(activeIndex = -1) {
  const queue = $("#queueList");
  queue.innerHTML = "";
  mapItems.forEach((item, index) => {
    const node = document.createElement("article");
    node.className = `queue-item${index === activeIndex ? " active" : ""}`;
    node.innerHTML = `<strong>${escapeHtml(item.blockName)}: ${escapeHtml(item.term)}</strong><span>${escapeHtml(item.fact)}</span>`;
    queue.appendChild(node);
  });
}

function startPlayback() {
  if (!mapItems.length) generateMap();
  clearInterval(playTimer);
  playStartedAt = Date.now() - pausedAt;
  playTimer = setInterval(updatePlayback, 250);
  updatePlayback();
}

function pausePlayback() {
  clearInterval(playTimer);
  pausedAt = Math.max(0, Date.now() - playStartedAt);
}

function resetPlayback() {
  clearInterval(playTimer);
  pausedAt = 0;
  $("#progressFill").style.width = "0%";
  $("#timerLabel").textContent = "00:00";
  $("#currentBlock").textContent = "Start";
  $("#promptCard").innerHTML = `
    <p class="eyebrow">Tryck start</p>
    <h2>Lyssna på låten bredvid och låt bilden växa.</h2>
    <p>Prompterna visas i takt med din manuella låtkarta.</p>
  `;
  renderQueue();
}

function updatePlayback() {
  const elapsed = (Date.now() - playStartedAt) / 1000;
  const total = mapItems.reduce((sum, item) => sum + item.duration, 0);
  if (elapsed >= total) {
    pausePlayback();
    pausedAt = total * 1000;
    showCompletion(total);
    return;
  }
  let cursor = 0;
  let activeIndex = 0;
  for (let index = 0; index < mapItems.length; index += 1) {
    const nextCursor = cursor + mapItems[index].duration;
    if (elapsed < nextCursor) {
      activeIndex = index;
      break;
    }
    cursor = nextCursor;
  }
  const item = mapItems[activeIndex];
  const localProgress = Math.min(1, Math.max(0, (elapsed - cursor) / item.duration));
  $("#progressFill").style.width = `${Math.round((elapsed / total) * 100)}%`;
  $("#timerLabel").textContent = formatTime(elapsed);
  $("#currentBlock").textContent = item.blockName;
  $("#promptCard").innerHTML = `
    <p class="eyebrow">${escapeHtml(item.blockName)} bygger ${Math.round(localProgress * 100)}%</p>
    <h2>${escapeHtml(item.term)}</h2>
    <p>${escapeHtml(item.prompt)}</p>
  `;
  renderQueue(activeIndex);
}

function showCompletion(total) {
  $("#progressFill").style.width = "100%";
  $("#timerLabel").textContent = formatTime(total);
  $("#currentBlock").textContent = "Klar";
  $("#promptCard").innerHTML = `
    <p class="eyebrow">Efterklang</p>
    <h2>Spela hooken i huvudet. Vad dök upp?</h2>
    <p>Gå vidare till quizet och svara innan du tittar tillbaka på kartan.</p>
  `;
  renderQueue(-1);
}

function buildQuiz() {
  if (!mapItems.length) return;
  const list = $("#quizList");
  list.innerHTML = "";
  mapItems.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = "quiz-card";
    card.innerHTML = `
      <label>
        <span>${index + 1}. Vilket fakta låg i ${escapeHtml(item.blockName)} när bilden var: ${escapeHtml(shortPrompt(item.prompt))}</span>
        <input type="text" data-answer-index="${index}" placeholder="Skriv vad du minns">
      </label>
      <p class="answer-key" hidden>${escapeHtml(item.fact)}</p>
    `;
    list.appendChild(card);
  });
  $("#quizScore").textContent = "Inte rättat än";
  $("#quizReflection").textContent = "Efter lyssningen: försök spela upp låtens hook i huvudet innan du svarar.";
}

function checkQuiz() {
  const cards = $$(".quiz-card");
  let score = 0;
  cards.forEach((card, index) => {
    const answer = card.querySelector("input").value.toLowerCase();
    const item = mapItems[index];
    const matched = item.answerTokens.some((token) => answer.includes(String(token).toLowerCase()));
    card.classList.toggle("correct", matched);
    card.classList.toggle("missed", !matched);
    card.querySelector(".answer-key").hidden = false;
    if (matched) score += 1;
  });
  $("#quizScore").textContent = `${score} av ${mapItems.length} satt`;
  $("#quizReflection").textContent = score === mapItems.length
    ? "Det där är precis känslan prototypen jagar: fakta som kommer via melodin."
    : "Missarna är också data: flytta de svagaste korten till refräng eller gör bilderna mer absurda.";
}

function showView(id) {
  $$(".view").forEach((view) => view.classList.toggle("active", view.id === id));
  $$(".step-button").forEach((button) => button.classList.toggle("active", button.dataset.view === id));
  if (id === "play") renderQueue();
  if (id === "quiz") buildQuiz();
}

function formatTime(seconds) {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = String(Math.floor(safe / 60)).padStart(2, "0");
  const secs = String(safe % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

function shortPrompt(prompt) {
  const clean = prompt.replace(/\s+/g, " ");
  return clean.length > 110 ? `${clean.slice(0, 107)}...` : clean;
}

function trimSentence(value) {
  return String(value).trim().replace(/[.!?]+$/, "");
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function bindEvents() {
  $("#loadDemo").addEventListener("click", loadDemo);
  $("#generateMap").addEventListener("click", generateMap);
  $("#regenerateMap").addEventListener("click", generateMap);
  $("#playButton").addEventListener("click", startPlayback);
  $("#pauseButton").addEventListener("click", pausePlayback);
  $("#resetButton").addEventListener("click", resetPlayback);
  $("#buildQuiz").addEventListener("click", buildQuiz);
  $("#checkQuiz").addEventListener("click", checkQuiz);

  $$(".step-button").forEach((button) => {
    button.addEventListener("click", () => showView(button.dataset.view));
  });
  $$(".mode-button").forEach((button) => {
    button.addEventListener("click", () => {
      coachStyle = button.dataset.style;
      $$(".mode-button").forEach((mode) => mode.classList.toggle("active", mode === button));
      if (mapItems.length) generateMap();
    });
  });
  $$("[data-add-block]").forEach((button) => {
    button.addEventListener("click", () => addBlock(button.dataset.addBlock));
  });
}

bindEvents();
loadDemo();
