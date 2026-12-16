(() => {
  "use strict";

  // Personalise these two values if your milestones change.
  const PASSWORD = "26092025";
  const TOGETHER_SINCE = "2025-09-26T00:00:00";
  const $ = (id) => document.getElementById(id);

  const story = { date: "", activities: [], note: "" };
  let enteredPin = "";
  let counterTimer = null;
  let toastTimer = null;
  let audioContext = null;
  let musicNodes = [];
  let musicTimer = null;
  let musicOn = false;

  const pages = ["coverPage", "lockPage", "loadingPage", "letterPage", "timelinePage", "countdownPage", "plannerPage", "finalPage"];

  function showPage(id) {
    pages.forEach((pageId) => $(pageId).classList.toggle("active", pageId === id));
    window.scrollTo({ top: 0, behavior: "smooth" });
    playChime();
    if (counterTimer) { clearInterval(counterTimer); counterTimer = null; }
    if (id === "countdownPage") {
      updateCounter();
      counterTimer = setInterval(updateCounter, 1000);
    }
  }

  function showToast(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function updatePinDisplay() {
    [...$("pinDisplay").children].forEach((pin, index) => pin.classList.toggle("filled", index < enteredPin.length));
  }

  function press(digit) {
    if (enteredPin.length >= 8) return;
    enteredPin += String(digit);
    updatePinDisplay();
    $("wrongPin").textContent = "";
    playClick();
    if (enteredPin.length === 8) setTimeout(checkPassword, 180);
  }
  function clearPin() { enteredPin = ""; updatePinDisplay(); $("wrongPin").textContent = ""; }
  function backspace() { enteredPin = enteredPin.slice(0, -1); updatePinDisplay(); $("wrongPin").textContent = ""; }

  function checkPassword() {
    if (enteredPin !== PASSWORD) {
      $("wrongPin").textContent = "Not quite, try our special date again 🙈";
      enteredPin = "";
      updatePinDisplay();
      playError();
      return;
    }
    showPage("loadingPage");
    const messages = ["Finding smiles...", "Collecting little moments...", "Almost ready, my love..."];
    let index = 0;
    $("loadingText").textContent = messages[0];
    const loader = setInterval(() => {
      index += 1;
      if (index < messages.length) $("loadingText").textContent = messages[index];
      else {
        clearInterval(loader);
        showPage("letterPage");
        typeLetter();
      }
    }, 850);
  }

  const letterText = `Before we choose another adventure...\n\nI just wanted to remind you that meeting you on 26 September 2025 remains one of my favourite moments.\n\nSome memories become special without even trying. That day became one of mine because it had you in it.\n\nHere's to all the little adventures still waiting for us.\n\nWith love,\nAayush ❤️`;

  function typeLetter() {
    const target = $("typedLetter");
    const button = $("continueButton");
    target.textContent = "";
    button.hidden = true;
    let index = 0;
    const timer = setInterval(() => {
      target.textContent += letterText[index++];
      if (index >= letterText.length) {
        clearInterval(timer);
        button.hidden = false;
      }
    }, 28);
  }

  function updateCounter() {
    const start = new Date(TOGETHER_SINCE);
    const now = new Date();
    let diff = Math.max(0, now - start);
    const days = Math.floor(diff / 86400000); diff %= 86400000;
    const hours = Math.floor(diff / 3600000); diff %= 3600000;
    const minutes = Math.floor(diff / 60000); diff %= 60000;
    const seconds = Math.floor(diff / 1000);
    $("days").textContent = days.toLocaleString("en-IN");
    $("hours").textContent = String(hours).padStart(2, "0");
    $("minutes").textContent = String(minutes).padStart(2, "0");
    $("seconds").textContent = String(seconds).padStart(2, "0");
  }

  function finishPlanner() {
    const date = $("datePicker").value;
    if (!date) { $("plannerError").textContent = "Choose a date for our next little adventure ❤️"; $("datePicker").focus(); return; }
    if (date < new Date().toISOString().slice(0, 10)) { $("plannerError").textContent = "Let's choose today or a day in the future ❤️"; return; }
    story.date = date;
    story.note = $("note").value.trim();
    $("plannerError").textContent = "";
    const formatted = new Date(`${date}T12:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
    const activities = story.activities.length ? story.activities.join(", ") : "A little time together";
    $("planSummary").innerHTML = `<strong>Our little plan</strong><br>📅 ${escapeHTML(formatted)}<br>💗 ${escapeHTML(activities)}${story.note ? `<br>💌 “${escapeHTML(story.note)}”` : ""}`;
    showPage("finalPage");
  }

  function escapeHTML(value) {
    return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  }

  async function sharePlan() {
    const date = new Date(`${story.date}T12:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
    const message = `Our next adventure ❤️\nDate: ${date}\nPlan: ${story.activities.length ? story.activities.join(", ") : "A little time together"}${story.note ? `\nA note: ${story.note}` : ""}\n\nIshita & Aayush`;
    if (navigator.share) {
      try { await navigator.share({ title: "Our next adventure ❤️", text: message }); return; }
      catch (error) { if (error.name === "AbortError") return; }
    }
    try {
      await navigator.clipboard.writeText(message);
      showToast("Our plan has been copied. Send it to Aayush ❤️");
    } catch {
      const wa = `https://wa.me/?text=${encodeURIComponent(message)}`;
      window.open(wa, "_blank", "noopener,noreferrer");
    }
  }

  // Soft, original ambient tones generated in-browser; no external music file is required.
  function startAmbientMusic() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) { showToast("Background audio isn't supported in this browser."); return; }
    if (!audioContext) audioContext = new AudioCtx();
    audioContext.resume();
    musicOn = true;
    $("musicToggle").setAttribute("aria-pressed", "true");
    $("musicToggle").querySelector(".music-label").textContent = "Music on";
    const master = audioContext.createGain();
    master.gain.value = 0.045;
    master.connect(audioContext.destination);
    musicNodes.push(master);
    const chords = [[261.63, 329.63, 392.00], [220.00, 261.63, 329.63], [174.61, 220.00, 261.63], [196.00, 246.94, 293.66]];
    let chordIndex = 0;
    const playChord = () => {
      if (!musicOn || !audioContext) return;
      const now = audioContext.currentTime;
      chords[chordIndex % chords.length].forEach((frequency, i) => {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.type = i === 0 ? "sine" : "triangle";
        osc.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(i === 0 ? 0.24 : 0.11, now + 1.1);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);
        osc.connect(gain); gain.connect(master);
        osc.start(now); osc.stop(now + 3.7);
      });
      chordIndex++;
    };
    playChord();
    musicTimer = setInterval(playChord, 3200);
  }
  function stopAmbientMusic() {
    musicOn = false;
    clearInterval(musicTimer);
    musicNodes.forEach((node) => { try { node.disconnect(); } catch {} });
    musicNodes = [];
    $("musicToggle").setAttribute("aria-pressed", "false");
    $("musicToggle").querySelector(".music-label").textContent = "Music off";
  }
  function toggleMusic() { if (musicOn) stopAmbientMusic(); else startAmbientMusic(); }

  function tone(frequency, duration, type = "sine", volume = 0.035) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioContext) audioContext = new AudioCtx();
    audioContext.resume();
    const osc = audioContext.createOscillator(), gain = audioContext.createGain();
    osc.type = type; osc.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);
    osc.connect(gain); gain.connect(audioContext.destination);
    osc.start(); osc.stop(audioContext.currentTime + duration);
  }
  function playClick() { tone(660, .07, "sine", .018); }
  function playChime() { tone(523.25, .16, "sine", .018); setTimeout(() => tone(659.25, .2, "sine", .014), 90); }
  function playError() { tone(190, .18, "triangle", .025); }

  function createParticles() {
    const holder = $("particles");
    for (let i = 0; i < 34; i++) {
      const particle = document.createElement("i");
      particle.className = "particle";
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.animationDuration = `${12 + Math.random() * 15}s`;
      particle.style.animationDelay = `${Math.random() * 12}s`;
      holder.appendChild(particle);
    }
  }
  function floatHeart() {
    const holder = $("hearts");
    const heart = document.createElement("span");
    heart.className = "floating-heart";
    heart.textContent = Math.random() > .5 ? "♥" : "♡";
    heart.style.left = `${Math.random() * 96}%`;
    heart.style.fontSize = `${12 + Math.random() * 18}px`;
    heart.style.animationDuration = `${9 + Math.random() * 7}s`;
    holder.appendChild(heart);
    setTimeout(() => heart.remove(), 17000);
  }

  $("openBook").addEventListener("click", () => { showPage("lockPage"); playClick(); });
  $("musicToggle").addEventListener("click", toggleMusic);
  $("continueButton").addEventListener("click", () => showPage("timelinePage"));
  document.querySelectorAll(".next-button").forEach((button) => button.addEventListener("click", () => showPage(button.dataset.next)));
  document.querySelectorAll("[data-digit]").forEach((button) => button.addEventListener("click", () => press(button.dataset.digit)));
  document.querySelector('[data-action="clear"]').addEventListener("click", clearPin);
  document.querySelector('[data-action="backspace"]').addEventListener("click", backspace);
  document.addEventListener("keydown", (event) => {
    if (!$("lockPage").classList.contains("active")) return;
    if (/^[0-9]$/.test(event.key)) press(event.key);
    else if (event.key === "Backspace") backspace();
    else if (event.key === "Escape") clearPin();
  });
  document.querySelectorAll(".choice").forEach((button) => button.addEventListener("click", () => {
    const activity = button.querySelector("span").textContent;
    const selected = button.getAttribute("aria-pressed") === "true";
    button.setAttribute("aria-pressed", String(!selected));
    story.activities = selected ? story.activities.filter((item) => item !== activity) : [...story.activities, activity];
    playClick();
  }));
  $("finish").addEventListener("click", finishPlanner);
  $("sharePlan").addEventListener("click", sharePlan);
  $("replay").addEventListener("click", () => { clearPin(); showPage("coverPage"); });
  $("datePicker").min = new Date().toISOString().slice(0, 10);

  createParticles();
  floatHeart();
  setInterval(floatHeart, 2400);
})();
