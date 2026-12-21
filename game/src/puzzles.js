// Puzzle rules, kept apart from rendering so the chain can be read at a glance.
export const SYMBOLS = [
  { id: "moon", icon: "🌙", label: "Moon" },
  { id: "gull", icon: "🕊️", label: "Gull" },
  { id: "star", icon: "⭐", label: "Star" },
  { id: "bell", icon: "🔔", label: "Bell" },
  { id: "wave", icon: "🌊", label: "Wave" },
  { id: "anchor", icon: "⚓", label: "Anchor" },
];

// The poster says it outright: gull, bell, wave.
export const DRAWER_CODE = ["gull", "bell", "wave"];

// Once powered, the board gives each symbol a platform number. The punched
// ticket orders them wave -> bell -> gull, so the safe code is 7-4-1.
export const PLATFORM_NUMBERS = { gull: "1", bell: "4", wave: "7" };
export const TICKET_ORDER = ["wave", "bell", "gull"];
export const SAFE_CODE = TICKET_ORDER.map((symbol) => PLATFORM_NUMBERS[symbol]).join("");

export function symbolIcon(id) {
  return SYMBOLS.find((symbol) => symbol.id === id)?.icon ?? "?";
}

export function nextSymbol(id) {
  const index = SYMBOLS.findIndex((symbol) => symbol.id === id);
  return SYMBOLS[(index + 1) % SYMBOLS.length].id;
}

export function drawerIsSolved(dials) {
  return dials.every((symbol, index) => symbol === DRAWER_CODE[index]);
}

export function safeIsSolved(entry) {
  return entry === SAFE_CODE;
}

export function nextHint(state) {
  if (!state.drawerOpen) return "Read the poster like a harbour signal: the order is printed under the sunrise.";
  if (!state.powered) return "The drawer gave you a ceramic fuse. Select it, then click the power panel.";
  if (!state.safeOpen) return "The board numbers the symbols; the ticket tells you which order to read them in.";
  if (!state.sluiceOpen) return "Fit the crank to the sluice winch. The door will not move against a room full of tide.";
  if (!state.doorUnlocked) return "Select the iron key, then turn it in the padlock.";
  return "The way is open. Step through the door.";
}
