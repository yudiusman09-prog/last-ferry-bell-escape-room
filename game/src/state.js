// The whole game state in one small object: three locks, one chain of clues.
export const ITEMS = {
  fuse: { icon: "🧨", name: "Ceramic fuse" },
  ticket: { icon: "🎟️", name: "Punched ticket" },
  crank: { icon: "⚙️", name: "Sluice crank" },
  key: { icon: "🗝️", name: "Iron door key" },
};

export function createState(now = Date.now()) {
  return {
    startedAt: now,
    finishedAt: null,
    inventory: [],
    selectedItem: null,
    dials: ["moon", "star", "moon"],
    drawerOpen: false,
    powered: false,
    safeOpen: false,
    sluiceOpen: false,
    doorUnlocked: false,
    escaped: false,
    hintsUsed: 0,
    attempts: 0,
    lastActionAt: now,
  };
}

export function addItem(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
}

export function hasItem(state, item) {
  return state.inventory.includes(item);
}

export function elapsedSeconds(state, now = Date.now()) {
  return Math.max(0, Math.floor(((state.finishedAt ?? now) - state.startedAt) / 1000));
}

export function formatClock(totalSeconds) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}
