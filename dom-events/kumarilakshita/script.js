const HISTORY_LIMIT = 6;

const keycap = document.getElementById("keycap");
const keycapLabel = document.getElementById("keycap-label");
const keyValue = document.getElementById("key-value");
const codeValue = document.getElementById("code-value");
const repeatValue = document.getElementById("repeat-value");
const hint = document.getElementById("hint");
const historyList = document.getElementById("history");
const modifierCaps = {
  ctrl: document.getElementById("mod-ctrl"),
  shift: document.getElementById("mod-shift"),
  alt: document.getElementById("mod-alt"),
  meta: document.getElementById("mod-meta"),
};

const heldCodes = new Set();
const pressedStack = [];

function displayKey(key) {
  if (key === " ") return "Space";
  if (key.length === 1) return key.toUpperCase();
  return key;
}

function syncModifiers(e) {
  modifierCaps.ctrl.classList.toggle("active", e.ctrlKey);
  modifierCaps.shift.classList.toggle("active", e.shiftKey);
  modifierCaps.alt.classList.toggle("active", e.altKey);
  modifierCaps.meta.classList.toggle("active", e.metaKey);
}

function paintKeycap(e) {
  const top = pressedStack[pressedStack.length - 1];
  if (!top) {
    keycapLabel.textContent = "?";
    keycap.classList.remove("pressed");
    return;
  }
  keycapLabel.textContent = displayKey(top.key);
  keycap.classList.add("pressed");
}

function pushHistory(e) {
  const li = document.createElement("li");
  const mods = [e.ctrlKey && "Ctrl", e.shiftKey && "Shift", e.altKey && "Alt", e.metaKey && "Meta"]
    .filter(Boolean)
    .join("+");
  li.innerHTML = `<code>${displayKey(e.key)}</code><span class="meta">${e.code}${mods ? " · " + mods : ""}${e.repeat ? " · repeat" : ""}</span>`;
  historyList.prepend(li);
  while (historyList.children.length > HISTORY_LIMIT) {
    historyList.lastChild.remove();
  }
}

window.addEventListener("keydown", (e) => {
  if (e.key === "F5" || e.key === "F12") return;
  hint.textContent = "Listening…";
  heldCodes.add(e.code);
  pressedStack.push({ key: e.key, code: e.code });

  keyValue.textContent = e.key === " " ? "Space" : e.key;
  codeValue.textContent = e.code;
  repeatValue.textContent = String(e.repeat);
  syncModifiers(e);
  paintKeycap(e);
  if (!e.repeat) pushHistory(e);
});

window.addEventListener("keyup", (e) => {
  heldCodes.delete(e.code);
  const idx = pressedStack.map((p) => p.code).lastIndexOf(e.code);
  if (idx !== -1) pressedStack.splice(idx, 1);
  syncModifiers(e);
  paintKeycap(e);
});

window.addEventListener("blur", () => {
  heldCodes.clear();
  pressedStack.length = 0;
  paintKeycap();
  Object.values(modifierCaps).forEach((el) => el.classList.remove("active"));
});
