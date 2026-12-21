// The Last Ferry Bell: examine the room, chain its clues, open three locks.
import { addItem, createState, elapsedSeconds, formatClock, hasItem } from "./state.js";
import { drawerIsSolved, nextHint, nextSymbol, safeIsSolved, symbolIcon } from "./puzzles.js";
import { setSoundEnabled, sounds } from "./audio.js";
import {
  closePanel,
  makeParagraph,
  makeRain,
  openPanel,
  renderClock,
  renderInventory,
  renderRoom,
  shakePanel,
  showMessage,
} from "./ui.js";

let state = createState();
let soundOn = true;
let safeEntry = "";

function refresh(message) {
  renderRoom(state);
  renderInventory(state, selectItem);
  renderClock(state);
  if (message) showMessage(message);
}

function touch() {
  state.lastActionAt = Date.now();
}

function selectItem(item) {
  touch();
  state.selectedItem = state.selectedItem === item ? null : item;
  sounds.click();
  const advice = {
    fuse: "Ceramic fuse selected. The dark power panel is waiting.",
    ticket: "The ticket is punched wave, bell, gull — in that order.",
    crank: "Sluice crank selected. It should fit the winch wheel.",
    key: "Iron key selected. The padlock is the last thing between you and dawn.",
  };
  refresh(state.selectedItem ? advice[item] : "Item put away.");
}

function examineWindow() {
  sounds.click();
  openPanel({
    kicker: "HIDDEN IN PLAIN SIGHT",
    title: "The harbour window",
    body: makeParagraph("Gulls circle over a rising tide. Painted along the sill, almost lost in the grime, are three harbour marks: a gull, a bell and a wave."),
  });
}

function examineBoard() {
  sounds.click();
  const text = state.powered
    ? "The board hums awake: GULL 1 · BELL 4 · WAVE 7. Numbers, but in what order?"
    : "The departure board is dark. Its little power lamp is dead.";
  openPanel({ kicker: "DEPARTURES", title: "A board without power", body: makeParagraph(text) });
  refresh(text);
}

function examinePoster() {
  sounds.click();
  openPanel({
    kicker: "FIRST TIDE",
    title: "Ride the first tide",
    body: makeParagraph("A cheerful poster, printed before the flood: sunrise over three harbour marks. Beneath them, in small type: “gull · bell · wave”."),
  });
}

function openDrawerPanel() {
  if (state.drawerOpen) {
    refresh("The drawer stands open. Inside were the fuse and the punched ticket.");
    return;
  }
  const body = document.createElement("div");
  body.append(makeParagraph("Three brass dials. Click each one to turn it; the drawer opens when the harbour marks line up."));
  const row = document.createElement("div");
  row.className = "dialRow";
  state.dials.forEach((symbol, index) => {
    const button = document.createElement("button");
    button.className = "dialButton";
    button.dataset.dial = String(index);
    button.textContent = symbolIcon(symbol);
    button.setAttribute("aria-label", `Turn dial ${index + 1}`);
    button.addEventListener("click", () => turnDial(index));
    row.append(button);
  });
  body.append(row);
  openPanel({ kicker: "LOCK ONE · SYMBOL DIALS", title: "The ticket drawer", body });
}

function turnDial(index) {
  touch();
  state.dials[index] = nextSymbol(state.dials[index]);
  sounds.dial();
  renderRoom(state);
  document.querySelector(`[data-dial="${index}"]`).textContent = symbolIcon(state.dials[index]);
  if (!drawerIsSolved(state.dials)) return;
  state.drawerOpen = true;
  addItem(state, "fuse");
  addItem(state, "ticket");
  sounds.unlock();
  closePanel();
  refresh("Click. The drawer opens: a ceramic fuse and a ticket punched wave, bell, gull.");
}

function usePanel() {
  if (state.powered) {
    refresh("The fuse glows warmly. The departure board and safe have power.");
    return;
  }
  if (state.selectedItem !== "fuse" || !hasItem(state, "fuse")) {
    sounds.denied();
    refresh(hasItem(state, "fuse")
      ? "An empty fuse slot. Select the ceramic fuse in your inventory first."
      : "An empty fuse slot. Something ceramic and cylindrical belongs here.");
    return;
  }
  state.powered = true;
  state.selectedItem = null;
  sounds.power();
  refresh("The fuse seats with a hum. Lights wake: GULL 1 · BELL 4 · WAVE 7.");
}

function openSafePanel() {
  if (state.safeOpen) {
    refresh("The safe is open. The crank and iron key are already yours.");
    return;
  }
  if (!state.powered) {
    sounds.denied();
    refresh("The keypad is dead. No power, no code, no safe.");
    return;
  }
  safeEntry = "";
  const body = document.createElement("div");
  body.append(makeParagraph("Three digits. The board numbers the harbour marks; something you carry gives their order."));
  const display = document.createElement("div");
  display.className = "codeDisplay";
  display.id = "codeDisplay";
  display.textContent = "···";
  body.append(display);
  const keypad = document.createElement("div");
  keypad.className = "keypad";
  for (const digit of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"]) {
    const button = document.createElement("button");
    button.className = "keyButton";
    button.dataset.key = digit;
    button.textContent = digit;
    button.addEventListener("click", () => pressSafeKey(digit));
    keypad.append(button);
  }
  body.append(keypad);
  openPanel({ kicker: "LOCK TWO · KEYPAD", title: "The harbour safe", body });
}

function pressSafeKey(digit) {
  touch();
  if (digit === "C") safeEntry = "";
  else if (digit === "⌫") safeEntry = safeEntry.slice(0, -1);
  else if (safeEntry.length < 3) safeEntry += digit;
  sounds.keypad(/^[0-9]$/.test(digit) ? digit : "0");
  document.querySelector("#codeDisplay").textContent = safeEntry.padEnd(3, "·");
  if (safeEntry.length !== 3) return;
  state.attempts += 1;
  if (!safeIsSolved(safeEntry)) {
    sounds.denied();
    shakePanel();
    safeEntry = "";
    document.querySelector("#codeDisplay").textContent = "···";
    showMessage("A flat buzz. The order matters as much as the numbers.");
    return;
  }
  state.safeOpen = true;
  addItem(state, "crank");
  addItem(state, "key");
  sounds.unlock();
  closePanel();
  refresh("The safe sighs open: a sluice crank and a heavy iron door key.");
}

function useWinch() {
  if (state.sluiceOpen) {
    refresh("The sluice is open. The tide is draining away from the door.");
    return;
  }
  if (state.selectedItem !== "crank" || !hasItem(state, "crank")) {
    sounds.denied();
    refresh(hasItem(state, "crank")
      ? "The winch wheel has a square socket. Select the sluice crank first."
      : "A sluice winch with its crank missing. The door is held shut by floodwater.");
    return;
  }
  state.sluiceOpen = true;
  state.selectedItem = null;
  sounds.water();
  refresh("The crank turns, chains groan, and the room's tide rushes out through the sluice.");
}

function useDoor() {
  if (state.escaped) return;
  if (!state.doorUnlocked) {
    if (state.selectedItem !== "key" || !hasItem(state, "key")) {
      sounds.denied();
      refresh(hasItem(state, "key")
        ? "A heavy padlock. Select the iron key, then use it here."
        : "A heavy padlock and a door swollen by the tide. You need its key — and less water.");
      return;
    }
    if (!state.sluiceOpen) {
      sounds.denied();
      refresh("The key turns, but floodwater pins the door. Drain the room first.");
      return;
    }
    state.doorUnlocked = true;
    state.selectedItem = null;
    sounds.unlock();
    refresh("The padlock falls open. One push, and the morning is yours.");
    return;
  }
  escapeRoom();
}

function escapeRoom() {
  state.escaped = true;
  state.finishedAt = Date.now();
  sounds.bell();
  refresh("Dawn, gulls, and the last ferry waiting at the pier.");
  const hints = state.hintsUsed === 1 ? "1 hint" : `${state.hintsUsed} hints`;
  document.querySelector("#endingText").textContent =
    `You escaped in ${formatClock(elapsedSeconds(state))} with ${hints}. The ticket in your pocket was punched for exactly this tide.`;
  document.querySelector("#ending").hidden = false;
  document.querySelector("#playAgain").focus();
}

const actions = {
  window: examineWindow,
  board: examineBoard,
  poster: examinePoster,
  drawer: openDrawerPanel,
  panel: usePanel,
  safe: openSafePanel,
  winch: useWinch,
  door: useDoor,
};

document.querySelectorAll(".hotspot").forEach((button) => {
  button.addEventListener("click", () => {
    touch();
    actions[button.dataset.action]();
  });
});

document.querySelector("#panelClose").addEventListener("click", closePanel);
document.querySelector("#hintButton").addEventListener("click", () => {
  state.hintsUsed += 1;
  sounds.click();
  refresh(`Hint: ${nextHint(state)}`);
});
document.querySelector("#soundButton").addEventListener("click", (event) => {
  soundOn = !soundOn;
  setSoundEnabled(soundOn);
  event.currentTarget.textContent = soundOn ? "Sound on" : "Sound off";
  event.currentTarget.setAttribute("aria-pressed", String(soundOn));
  if (soundOn) sounds.click();
});
document.querySelector("#playAgain").addEventListener("click", () => {
  state = createState();
  safeEntry = "";
  document.querySelector("#ending").hidden = true;
  refresh("Rain ticks against the glass. The drawer, safe and door are all locked.");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closePanel();
  if (event.key.toLowerCase() === "h") document.querySelector("#hintButton").click();
  if (!document.querySelector("#panel").hidden && /^[0-9]$/.test(event.key) && document.querySelector("#codeDisplay")) {
    pressSafeKey(event.key);
  }
  const shortcuts = { 1: "window", 2: "board", 3: "poster", 4: "drawer", 5: "panel", 6: "safe", 7: "winch", 8: "door" };
  if (shortcuts[event.key] && document.querySelector("#panel").hidden) actions[shortcuts[event.key]]();
});

makeRain();
refresh();
setInterval(() => renderClock(state), 500);
