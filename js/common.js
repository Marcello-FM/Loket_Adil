const SHIFT_ID_KEY = "loket_adil_shift_id";
const SOUND_KEY = "loket_adil_sound";
let sopDrawerOpen = false;
let audioCtx = null;

function isSoundEnabled() {
  return sessionStorage.getItem(SOUND_KEY) !== "off";
}

function setSoundEnabled(enabled) {
  sessionStorage.setItem(SOUND_KEY, enabled ? "on" : "off");
  updateSoundButton();
}

function updateSoundButton() {
  const btn = document.getElementById("btn-toggle-sound");
  if (!btn) {
    return;
  }
  const active = isSoundEnabled();
  btn.setAttribute("aria-pressed", active ? "true" : "false");
  btn.querySelector("span").textContent = active ? "Suara: Aktif" : "Suara: Bisu";
}

function getAudioContext() {
  if (!isSoundEnabled()) {
    return null;
  }
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) {
    return null;
  }
  if (!audioCtx) {
    audioCtx = new AudioCtor();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

function playTone(freq, startOffset, duration, volume, waveType) {
  const ctx = getAudioContext();
  if (!ctx) {
    return;
  }
  try {
    const startTime = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = waveType || "sine";
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  } catch (error) {
    return;
  }
}

function playBellSound() {
  playTone(784, 0, 0.22, 0.05, "sine");
  playTone(659.25, 0.16, 0.34, 0.05, "sine");
}

function playClickSound() {
  playTone(520, 0, 0.06, 0.025, "triangle");
}

function playEvaluationSound(statusType) {
  if (statusType === "etis") {
    playTone(587.33, 0, 0.14, 0.04, "sine");
    playTone(880, 0.11, 0.24, 0.045, "sine");
    return;
  }
  if (statusType === "kurang") {
    playTone(440, 0, 0.18, 0.035, "triangle");
    return;
  }
  playTone(293.66, 0, 0.22, 0.04, "triangle");
}

function formatDelta(value) {
  if (value > 0) {
    return "+" + value;
  }
  return String(value);
}

function getStatusClass(statusType) {
  if (statusType === "etis") {
    return "status-etis";
  }
  if (statusType === "kurang") {
    return "status-kurang";
  }
  return "status-melanggar";
}

function getActiveShiftId() {
  return sessionStorage.getItem(SHIFT_ID_KEY);
}

function setActiveShiftId(shiftId) {
  sessionStorage.setItem(SHIFT_ID_KEY, shiftId);
}

function clearActiveShiftId() {
  sessionStorage.removeItem(SHIFT_ID_KEY);
}

function resolveShiftId() {
  const params = new URLSearchParams(window.location.search);
  const fromUrl = params.get("shiftId");
  if (fromUrl) {
    setActiveShiftId(fromUrl);
    return fromUrl;
  }
  return getActiveShiftId();
}

async function createServerShift() {
  const response = await fetch("/api/shifts", {
    method: "POST",
    headers: { "Content-Type": "application/json" }
  });
  if (!response.ok) {
    throw new Error("Gagal membuat sesi shift di server.");
  }
  const data = await response.json();
  setActiveShiftId(data.shiftId);
  return data;
}

function updateWibClock() {
  const clockEl = document.getElementById("wib-clock");
  if (!clockEl) {
    return;
  }
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  const wibDate = new Date(utcMs + 7 * 3600000);
  const hours = String(wibDate.getHours()).padStart(2, "0");
  const minutes = String(wibDate.getMinutes()).padStart(2, "0");
  const seconds = String(wibDate.getSeconds()).padStart(2, "0");
  clockEl.textContent = hours + ":" + minutes + ":" + seconds + " WIB";
}

function renderSopDrawer() {
  const listEl = document.getElementById("sop-principles-list");
  if (!listEl || typeof SOP_PRINCIPLES === "undefined") {
    return;
  }
  listEl.innerHTML = "";
  SOP_PRINCIPLES.forEach(function (item) {
    const card = document.createElement("article");
    card.className = "sop-card";
    card.innerHTML =
      '<div class="sop-card-top">' +
      '<div class="sop-card-title-wrap">' +
      '<span class="sop-num mono">' + item.number + "</span>" +
      '<h3 class="sop-card-title">' + item.title + "</h3>" +
      "</div>" +
      '<span class="sop-code mono">' + item.code + "</span>" +
      "</div>" +
      '<p class="sop-card-desc">' + item.description + "</p>";
    listEl.appendChild(card);
  });
}

function isSopDrawerOpen() {
  return sopDrawerOpen;
}

function openSopDrawer() {
  const drawerEl = document.getElementById("sop-drawer");
  const closeBtn = document.getElementById("btn-close-sop");
  if (!drawerEl) {
    return;
  }
  playClickSound();
  sopDrawerOpen = true;
  drawerEl.hidden = false;
  if (closeBtn) {
    closeBtn.focus();
  }
}

function closeSopDrawer() {
  const drawerEl = document.getElementById("sop-drawer");
  if (!drawerEl) {
    return;
  }
  sopDrawerOpen = false;
  drawerEl.hidden = true;
}

function initCommon() {
  renderSopDrawer();
  updateSoundButton();
  updateWibClock();
  setInterval(updateWibClock, 1000);

  const btnToggleSound = document.getElementById("btn-toggle-sound");
  if (btnToggleSound) {
    btnToggleSound.addEventListener("click", function () {
      const nextState = !isSoundEnabled();
      setSoundEnabled(nextState);
      if (nextState) {
        playClickSound();
      }
    });
  }

  const openTriggers = [
    document.getElementById("btn-open-sop-header"),
    document.getElementById("btn-open-sop-start"),
    document.getElementById("btn-open-sop-report")
  ];

  openTriggers.forEach(function (btn) {
    if (btn) {
      btn.addEventListener("click", openSopDrawer);
    }
  });

  const btnCloseSop = document.getElementById("btn-close-sop");
  const btnCloseSopFooter = document.getElementById("btn-close-sop-footer");
  const sopDrawer = document.getElementById("sop-drawer");

  if (btnCloseSop) {
    btnCloseSop.addEventListener("click", closeSopDrawer);
  }
  if (btnCloseSopFooter) {
    btnCloseSopFooter.addEventListener("click", closeSopDrawer);
  }
  if (sopDrawer) {
    sopDrawer.addEventListener("click", function (event) {
      if (event.target === sopDrawer) {
        closeSopDrawer();
      }
    });
  }

  const btnStartShift = document.getElementById("btn-start-shift");
  if (btnStartShift) {
    btnStartShift.addEventListener("click", async function () {
      if (btnStartShift.disabled) {
        return;
      }
      btnStartShift.disabled = true;
      const labelSpan = btnStartShift.querySelector("span");
      const originalText = labelSpan ? labelSpan.textContent : "";
      if (labelSpan) {
        labelSpan.textContent = "Membuka Loket...";
      }
      try {
        clearActiveShiftId();
        const created = await createServerShift();
        playBellSound();
        setTimeout(function () {
          window.location.href = "gameplay.html?shiftId=" + encodeURIComponent(created.shiftId);
        }, 180);
      } catch (error) {
        btnStartShift.disabled = false;
        if (labelSpan) {
          labelSpan.textContent = originalText;
        }
        window.alert("Gagal terhubung ke server Loket Adil. Silakan coba lagi.");
      }
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && sopDrawerOpen) {
      closeSopDrawer();
    }
  });
}

initCommon();
