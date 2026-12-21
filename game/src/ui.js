// Rendering the room's changing parts: inventory, board, locks and messages.
import { ITEMS, elapsedSeconds, formatClock } from "./state.js";
import { PLATFORM_NUMBERS, symbolIcon } from "./puzzles.js";

const $ = (selector) => document.querySelector(selector);

export function showMessage(text) {
  const message = $("#message");
  message.textContent = text;
  message.classList.remove("pop");
  void message.offsetWidth;
  message.classList.add("pop");
}

export function renderClock(state) {
  $("#clock").textContent = formatClock(elapsedSeconds(state));
}

export function renderInventory(state, onSelect) {
  const inventory = $("#inventory");
  inventory.replaceChildren();
  for (const item of state.inventory) {
    const button = document.createElement("button");
    button.className = `item${state.selectedItem === item ? " selected" : ""}`;
    button.dataset.item = item;
    button.setAttribute("aria-pressed", String(state.selectedItem === item));
    button.innerHTML = `<span class="icon">${ITEMS[item].icon}</span><span class="name">${ITEMS[item].name}</span>`;
    button.addEventListener("click", () => onSelect(item));
    inventory.append(button);
  }
  for (let i = state.inventory.length; i < 4; i += 1) {
    const slot = document.createElement("div");
    slot.className = "emptySlot";
    slot.setAttribute("aria-hidden", "true");
    inventory.append(slot);
  }
}

export function renderRoom(state) {
  state.dials.forEach((symbol, index) => {
    $(`#dial${index}`).textContent = symbolIcon(symbol);
  });
  $("#drawerGlow").setAttribute("opacity", state.drawerOpen ? "0.28" : "0");
  $("#boardGull").textContent = state.powered ? PLATFORM_NUMBERS.gull : "—";
  $("#boardBell").textContent = state.powered ? PLATFORM_NUMBERS.bell : "—";
  $("#boardWave").textContent = state.powered ? PLATFORM_NUMBERS.wave : "—";
  $("#boardLight").setAttribute("fill", state.powered ? "#9fe8c1" : "#5b3a24");
  $("#powerLight").setAttribute("fill", state.powered ? "#9fe8c1" : "#63351f");
  $("#fuseSlot").setAttribute("fill", state.powered ? "#e0aa4e" : "#3a2a1c");
  $("#safeDisplay").textContent = state.safeOpen ? "OPEN" : state.powered ? "· · ·" : "OFF";
  $("#safeDoor").setAttribute("transform", state.safeOpen ? "translate(-18 0) rotate(-4 630 420)" : "");
  $("#winchSpokes").setAttribute("transform", state.sluiceOpen ? "rotate(135 897 452)" : "");
  $("#padlock").setAttribute("opacity", state.doorUnlocked ? "0" : "1");
  $("#doorLeaf").setAttribute("transform", state.escaped ? "translate(-118 0) skewY(-3)" : "");
  $("#dawnWash").setAttribute("opacity", state.escaped ? "0.12" : state.powered ? "0.05" : "0");

  const done = {
    drawer: state.drawerOpen,
    panel: state.powered,
    safe: state.safeOpen,
    winch: state.sluiceOpen,
    door: state.escaped,
  };
  document.querySelectorAll(".hotspot").forEach((button) => {
    button.classList.toggle("done", Boolean(done[button.dataset.action]));
  });
}

export function openPanel({ kicker, title, body }) {
  $("#panelKicker").textContent = kicker;
  $("#panelTitle").textContent = title;
  $("#panelBody").replaceChildren(body);
  $("#panel").hidden = false;
  $("#panelClose").focus();
}

export function closePanel() {
  $("#panel").hidden = true;
}

export function shakePanel() {
  const panel = $("#panel");
  panel.classList.remove("shake");
  void panel.offsetWidth;
  panel.classList.add("shake");
}

export function makeParagraph(text) {
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  return paragraph;
}

export function makeRain() {
  const rain = $("#rain");
  let lines = "";
  for (let i = 0; i < 54; i += 1) {
    const x = 100 + ((i * 73) % 210);
    const y = 84 + ((i * 47) % 280);
    lines += `<line x1="${x}" y1="${y}" x2="${x - 7}" y2="${y + 24}"/>`;
  }
  rain.innerHTML = lines;
}
