const STORAGE_KEY = "loket_adil_shift_result";
let sopDrawerOpen = false;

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

function clearShiftStorage() {
  sessionStorage.removeItem(STORAGE_KEY);
}

function saveShiftResult(payload) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

function loadShiftResult() {
  const raw = sessionStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.auditLog) || parsed.auditLog.length === 0) {
      return null;
    }
    return parsed;
  } catch (error) {
    return null;
  }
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
  updateWibClock();
  setInterval(updateWibClock, 1000);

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
    btnStartShift.addEventListener("click", function () {
      clearShiftStorage();
      window.location.href = "gameplay.html";
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && sopDrawerOpen) {
      closeSopDrawer();
    }
  });
}

initCommon();
