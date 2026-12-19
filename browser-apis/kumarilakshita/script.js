const textInput = document.getElementById("text-input");
const charCount = document.getElementById("char-count");
const voiceSelect = document.getElementById("voice-select");
const voiceInfo = document.getElementById("voice-info");
const rateInput = document.getElementById("rate");
const rateValue = document.getElementById("rate-value");
const pitchInput = document.getElementById("pitch");
const pitchValue = document.getElementById("pitch-value");
const speakBtn = document.getElementById("speak-btn");
const stopBtn = document.getElementById("stop-btn");
const statusEl = document.getElementById("status");

const synth = window.speechSynthesis;
let voices = [];

function setStatus(msg) {
  statusEl.textContent = msg;
}

function updateCount() {
  charCount.textContent = `${textInput.value.length} / ${textInput.maxLength}`;
}

function updateLabels() {
  rateValue.textContent = `${Number(rateInput.value).toFixed(1)}×`;
  pitchValue.textContent = Number(pitchInput.value).toFixed(1);
}

function loadVoices() {
  voices = synth.getVoices();
  voiceSelect.innerHTML = "";

  if (!voices.length) {
    voiceSelect.innerHTML = '<option value="">No voices found</option>';
    voiceInfo.textContent = "Your browser did not expose any speech voices.";
    return;
  }

  // Group-friendly flat list, default voice first.
  const defaultIndex = voices.findIndex((v) => v.default);
  const ordered = [...voices];
  if (defaultIndex > 0) ordered.unshift(ordered.splice(defaultIndex, 1)[0]);

  ordered.forEach((voice, i) => {
    const opt = document.createElement("option");
    opt.value = String(voices.indexOf(voice));
    opt.textContent = `${voice.name} — ${voice.lang}${voice.default ? " (default)" : ""}`;
    voiceSelect.appendChild(opt);
  });

  const first = ordered[0];
  voiceInfo.textContent = `${voices.length} voice${voices.length === 1 ? "" : "s"} available · default: ${first.name}`;
}

function currentUtterance() {
  const text = textInput.value.trim();
  if (!text) {
    setStatus("Type something first.");
    return null;
  }
  const u = new SpeechSynthesisUtterance(text);
  const voiceIdx = Number(voiceSelect.value);
  if (Number.isInteger(voiceIdx) && voices[voiceIdx]) u.voice = voices[voiceIdx];
  u.rate = Number(rateInput.value);
  u.pitch = Number(pitchInput.value);
  u.onstart = () => {
    speakBtn.disabled = true;
    stopBtn.disabled = false;
    setStatus("Speaking…");
  };
  u.onend = u.onerror = () => {
    speakBtn.disabled = false;
    stopBtn.disabled = true;
    setStatus("");
  };
  return u;
}

speakBtn.addEventListener("click", () => {
  synth.cancel();
  const u = currentUtterance();
  if (u) synth.speak(u);
});

stopBtn.addEventListener("click", () => synth.cancel());
textInput.addEventListener("input", updateCount);
rateInput.addEventListener("input", updateLabels);
pitchInput.addEventListener("input", updateLabels);
voiceSelect.addEventListener("change", () => {
  const v = voices[Number(voiceSelect.value)];
  if (v) voiceInfo.textContent = `${v.name} · ${v.lang}${v.localService ? " · local" : " · network"}`;
});

if (!("speechSynthesis" in window)) {
  setStatus("Web Speech API is not supported in this browser.");
  speakBtn.disabled = true;
} else {
  // Voices load asynchronously in most browsers.
  loadVoices();
  synth.onvoiceschanged = loadVoices;
}

updateCount();
updateLabels();
