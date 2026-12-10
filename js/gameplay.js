const gameState = {
  currentIndex: 0,
  metrics: { ...INITIAL_METRICS },
  auditLog: [],
  isModalOpen: false,
  activeTab: "dialog",
  docVerified: false
};

const gameElements = {
  hudCaseNumber: document.getElementById("hud-case-number"),
  hudValKeadilan: document.getElementById("hud-val-keadilan"),
  hudBarKeadilan: document.getElementById("hud-bar-keadilan"),
  hudValKepercayaan: document.getElementById("hud-val-kepercayaan"),
  hudBarKepercayaan: document.getElementById("hud-bar-kepercayaan"),
  hudValTekanan: document.getElementById("hud-val-tekanan"),
  hudBarTekanan: document.getElementById("hud-bar-tekanan"),
  hudPressureWarning: document.getElementById("hud-pressure-warning"),
  gameWaitingMood: document.getElementById("game-waiting-mood"),
  gameQueueNumber: document.getElementById("game-queue-number"),
  gameChannelStatus: document.getElementById("game-channel-status"),
  gameWaitingCount: document.getElementById("game-waiting-count"),
  tabDialog: document.getElementById("tab-dialog"),
  tabDoc: document.getElementById("tab-doc"),
  panelTabDialog: document.getElementById("panel-tab-dialog"),
  panelTabDoc: document.getElementById("panel-tab-doc"),
  docVerifyTag: document.getElementById("doc-verify-tag"),
  docSheetTitle: document.getElementById("doc-sheet-title"),
  docSheetCode: document.getElementById("doc-sheet-code"),
  docFieldsList: document.getElementById("doc-fields-list"),
  gameFollowupNote: document.getElementById("game-followup-note"),
  gameFollowupText: document.getElementById("game-followup-text"),
  gameVisitorAvatar: document.getElementById("game-visitor-avatar"),
  gameCaseTag: document.getElementById("game-case-tag"),
  gameCaseCode: document.getElementById("game-case-code"),
  gameVisitorTitle: document.getElementById("game-visitor-title"),
  gameCaseContext: document.getElementById("game-case-context"),
  gameTranscriptRef: document.getElementById("game-transcript-ref"),
  gameDialog: document.getElementById("game-dialog"),
  optionsList: document.getElementById("options-list"),
  evalModal: document.getElementById("eval-modal"),
  modalCaseMeta: document.getElementById("modal-case-meta"),
  modalKeyBadge: document.getElementById("modal-key-badge"),
  modalCaseSubtitle: document.getElementById("modal-case-subtitle"),
  modalStatusBadge: document.getElementById("modal-status-badge"),
  modalDeltaKeadilan: document.getElementById("modal-delta-keadilan"),
  modalDeltaKepercayaan: document.getElementById("modal-delta-kepercayaan"),
  modalDeltaTekanan: document.getElementById("modal-delta-tekanan"),
  modalChosenBox: document.getElementById("modal-chosen-box"),
  modalExplanation: document.getElementById("modal-explanation"),
  modalPrinciples: document.getElementById("modal-principles"),
  btnNextCase: document.getElementById("btn-next-case")
};

function clampScore(value) {
  return Math.max(0, Math.min(100, value));
}

function getVisitorAvatarSvg(avatarType) {
  if (avatarType === "hurry") {
    return '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"></circle><path d="M12 9v4l2.5 1.5"></path><path d="M9 3h6"></path></svg>';
  }
  if (avatarType === "friend") {
    return '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"></circle><path d="M3 19a6 6 0 0 1 12 0"></path><circle cx="17.5" cy="9" r="2.5"></circle><path d="M16 14.5a4.5 4.5 0 0 1 5 4.5"></path></svg>';
  }
  if (avatarType === "authority") {
    return '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="3" width="12" height="18" rx="2"></rect><path d="M10 7h4"></path><path d="M12 17h.01"></path></svg>';
  }
  return '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="3.5"></circle><path d="M6 20a6 6 0 0 1 12 0"></path><path d="M12 14v3"></path><path d="M10.5 15.5h3"></path></svg>';
}

function getWaitingMoodInfo() {
  if (gameState.metrics.kepercayaan < 40) {
    return { text: "Ruang Tunggu: Warga Memprotes", cls: "status-melanggar" };
  }
  if (gameState.metrics.tekanan >= 70 || gameState.metrics.kepercayaan < 50) {
    return { text: "Ruang Tunggu: Mulai Gelisah", cls: "status-kurang" };
  }
  if (gameState.metrics.kepercayaan >= 60) {
    return { text: "Ruang Tunggu: Tertib & Kondusif", cls: "status-etis" };
  }
  return { text: "Ruang Tunggu: Kondusif", cls: "status-neutral" };
}

function updateHud() {
  gameElements.hudCaseNumber.textContent = String(gameState.currentIndex + 1);
  gameElements.hudValKeadilan.textContent = String(gameState.metrics.keadilan);
  gameElements.hudBarKeadilan.style.width = gameState.metrics.keadilan + "%";
  gameElements.hudValKepercayaan.textContent = String(gameState.metrics.kepercayaan);
  gameElements.hudBarKepercayaan.style.width = gameState.metrics.kepercayaan + "%";
  gameElements.hudValTekanan.textContent = String(gameState.metrics.tekanan);
  gameElements.hudBarTekanan.style.width = gameState.metrics.tekanan + "%";
  gameElements.hudPressureWarning.hidden = gameState.metrics.tekanan < 70;

  const mood = getWaitingMoodInfo();
  gameElements.gameWaitingMood.textContent = mood.text;
  gameElements.gameWaitingMood.className = "status-pill " + mood.cls;
}

function switchWindowTab(tabName) {
  gameState.activeTab = tabName;
  const isDialog = tabName === "dialog";

  gameElements.tabDialog.classList.toggle("is-active", isDialog);
  gameElements.tabDialog.setAttribute("aria-selected", isDialog ? "true" : "false");
  gameElements.tabDoc.classList.toggle("is-active", !isDialog);
  gameElements.tabDoc.setAttribute("aria-selected", !isDialog ? "true" : "false");

  gameElements.panelTabDialog.hidden = !isDialog;
  gameElements.panelTabDoc.hidden = isDialog;

  if (!isDialog && !gameState.docVerified) {
    gameState.docVerified = true;
    gameElements.docVerifyTag.textContent = "Sudah Dicek";
    gameElements.docVerifyTag.classList.add("is-verified");
  }
}

function renderDocumentSheet(scenario) {
  gameElements.docSheetTitle.textContent = scenario.documentCheck.title;
  gameElements.docSheetCode.textContent = scenario.queueNumber;
  gameElements.docFieldsList.innerHTML = "";

  scenario.documentCheck.fields.forEach(function (field) {
    const row = document.createElement("div");
    row.className = "doc-field-row";
    let toneClass = "";
    if (field.tone === "etis") {
      toneClass = "doc-val-etis";
    } else if (field.tone === "warning") {
      toneClass = "doc-val-warning";
    } else if (field.tone === "error") {
      toneClass = "doc-val-error";
    }
    row.innerHTML =
      '<dt class="doc-field-label">' + field.label + "</dt>" +
      '<dd class="doc-field-value ' + toneClass + '">' + field.value + "</dd>";
    gameElements.docFieldsList.appendChild(row);
  });
}

function renderScenario() {
  const scenario = SCENARIOS[gameState.currentIndex];
  gameState.docVerified = false;
  gameElements.docVerifyTag.textContent = "Belum Dicek";
  gameElements.docVerifyTag.classList.remove("is-verified");
  switchWindowTab("dialog");
  updateHud();

  gameElements.gameQueueNumber.textContent = scenario.queueNumber;
  gameElements.gameChannelStatus.textContent = scenario.channelStatus;
  gameElements.gameWaitingCount.textContent = String(scenario.waitingCount);
  gameElements.gameVisitorAvatar.innerHTML = getVisitorAvatarSvg(scenario.avatarType);
  gameElements.gameCaseTag.textContent = scenario.tag;
  gameElements.gameCaseCode.textContent = "KASUS " + String(scenario.id).padStart(2, "0");
  gameElements.gameVisitorTitle.textContent = scenario.visitorTitle;
  gameElements.gameCaseContext.textContent = scenario.context;
  gameElements.gameTranscriptRef.textContent = "ANTREAN " + scenario.queueNumber;
  gameElements.gameDialog.textContent = '"' + scenario.dialog + '"';

  if (gameState.auditLog.length > 0 && scenario.followUpReactions) {
    const prevEntry = gameState.auditLog[gameState.auditLog.length - 1];
    const reactionText = scenario.followUpReactions[prevEntry.statusType];
    if (reactionText) {
      gameElements.gameFollowupText.textContent = reactionText;
      gameElements.gameFollowupNote.hidden = false;
    } else {
      gameElements.gameFollowupNote.hidden = true;
    }
  } else {
    gameElements.gameFollowupNote.hidden = true;
  }

  renderDocumentSheet(scenario);

  gameElements.optionsList.innerHTML = "";
  scenario.options.forEach(function (option) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option-card";
    button.dataset.key = option.key;
    button.innerHTML =
      '<span class="option-key mono">[' + option.key + "]</span>" +
      '<span class="option-text">' + option.text + "</span>";
    button.addEventListener("click", function () {
      handleOptionSelect(option.key);
    });
    gameElements.optionsList.appendChild(button);
  });
}

function applyDeltaText(element, delta, invertTone) {
  element.textContent = formatDelta(delta);
  element.classList.remove("delta-pos", "delta-neg", "delta-neutral");
  if (delta === 0) {
    element.classList.add("delta-neutral");
    return;
  }
  if (invertTone) {
    element.classList.add(delta > 0 ? "delta-neg" : "delta-pos");
    return;
  }
  element.classList.add(delta > 0 ? "delta-pos" : "delta-neg");
}

function openEvaluationModal(scenario, option) {
  gameState.isModalOpen = true;
  const casePad = String(scenario.id).padStart(2, "0");
  gameElements.modalCaseMeta.textContent = "KASUS " + casePad + " / 04 (" + scenario.queueNumber + ")";
  gameElements.modalKeyBadge.textContent = "KEPUTUSAN " + option.key;
  gameElements.modalCaseSubtitle.textContent = "Penilaian Tindakan Petugas — " + scenario.tag;

  gameElements.modalStatusBadge.textContent = option.status;
  gameElements.modalStatusBadge.className = "status-pill " + getStatusClass(option.statusType);

  applyDeltaText(gameElements.modalDeltaKeadilan, option.deltas.keadilan, false);
  applyDeltaText(gameElements.modalDeltaKepercayaan, option.deltas.kepercayaan, false);
  applyDeltaText(gameElements.modalDeltaTekanan, option.deltas.tekanan, true);

  gameElements.modalChosenBox.innerHTML =
    '<strong class="mono">[' + option.key + "]</strong> " + option.text;
  gameElements.modalExplanation.textContent = option.explanation;

  gameElements.modalPrinciples.innerHTML = "";
  option.principles.forEach(function (principle) {
    const tag = document.createElement("span");
    tag.className = "principle-tag";
    tag.textContent = principle;
    gameElements.modalPrinciples.appendChild(tag);
  });

  const isLastCase = gameState.currentIndex === SCENARIOS.length - 1;
  gameElements.btnNextCase.textContent = isLastCase
    ? "Lihat Evaluasi Akhir"
    : "Panggil Antrean Berikutnya";

  gameElements.evalModal.hidden = false;
  gameElements.btnNextCase.focus();
}

function closeEvaluationModal() {
  gameState.isModalOpen = false;
  gameElements.evalModal.hidden = true;
}

function handleOptionSelect(key) {
  if (gameState.isModalOpen || isSopDrawerOpen()) {
    return;
  }

  const scenario = SCENARIOS[gameState.currentIndex];
  const chosen = scenario.options.find(function (opt) {
    return opt.key === key;
  });

  if (!chosen) {
    return;
  }

  const cards = gameElements.optionsList.querySelectorAll(".option-card");
  cards.forEach(function (card) {
    card.classList.toggle("is-selected", card.dataset.key === key);
  });

  gameState.metrics.keadilan = clampScore(gameState.metrics.keadilan + chosen.deltas.keadilan);
  gameState.metrics.kepercayaan = clampScore(gameState.metrics.kepercayaan + chosen.deltas.kepercayaan);
  gameState.metrics.tekanan = clampScore(gameState.metrics.tekanan + chosen.deltas.tekanan);

  gameState.auditLog.push({
    queueNumber: scenario.queueNumber,
    tag: scenario.tag,
    visitorTitle: scenario.visitorTitle,
    optionKey: chosen.key,
    optionText: chosen.text,
    deltas: chosen.deltas,
    status: chosen.status,
    statusType: chosen.statusType
  });

  playEvaluationSound(chosen.statusType);
  updateHud();
  openEvaluationModal(scenario, chosen);
}

function advanceAfterModal() {
  if (!gameState.isModalOpen) {
    return;
  }
  closeEvaluationModal();
  if (gameState.currentIndex < SCENARIOS.length - 1) {
    playBellSound();
    gameState.currentIndex += 1;
    renderScenario();
  } else {
    const violationCount = gameState.auditLog.filter(function (entry) {
      return entry.status === "Melanggar Etika";
    }).length;

    saveShiftResult({
      keadilan: gameState.metrics.keadilan,
      kepercayaan: gameState.metrics.kepercayaan,
      tekanan: gameState.metrics.tekanan,
      violationCount: violationCount,
      auditLog: gameState.auditLog
    });

    playClickSound();
    window.location.href = "hasil.html";
  }
}

function handleGameplayKeydown(event) {
  if (isSopDrawerOpen()) {
    return;
  }

  if (gameState.isModalOpen) {
    if (event.key === "Enter") {
      event.preventDefault();
      advanceAfterModal();
    }
    return;
  }

  const key = event.key.toUpperCase();
  if (key === "A" || key === "B" || key === "C") {
    event.preventDefault();
    handleOptionSelect(key);
  }
}

function initGameplay() {
  clearShiftStorage();
  renderScenario();

  gameElements.tabDialog.addEventListener("click", function () {
    playClickSound();
    switchWindowTab("dialog");
  });
  gameElements.tabDoc.addEventListener("click", function () {
    playClickSound();
    switchWindowTab("doc");
  });

  gameElements.btnNextCase.addEventListener("click", advanceAfterModal);
  document.addEventListener("keydown", handleGameplayKeydown);
}

initGameplay();
