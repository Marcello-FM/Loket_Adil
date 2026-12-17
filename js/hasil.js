const hasilElements = {
  reportPredicateBadge: document.getElementById("report-predicate-badge"),
  reportPredicateTitle: document.getElementById("report-predicate-title"),
  reportFinalScore: document.getElementById("report-final-score"),
  reportPredicateDesc: document.getElementById("report-predicate-desc"),
  reportPressureAnalysis: document.getElementById("report-pressure-analysis"),
  reportValKeadilan: document.getElementById("report-val-keadilan"),
  reportBarKeadilan: document.getElementById("report-bar-keadilan"),
  reportValKepercayaan: document.getElementById("report-val-kepercayaan"),
  reportBarKepercayaan: document.getElementById("report-bar-kepercayaan"),
  reportValTekanan: document.getElementById("report-val-tekanan"),
  reportBarTekanan: document.getElementById("report-bar-tekanan"),
  reportPressureWarning: document.getElementById("report-pressure-warning"),
  reportAuditList: document.getElementById("report-audit-list"),
  btnRestartShift: document.getElementById("btn-restart-shift"),
  btnPrintReport: document.getElementById("btn-print-report")
};

function getPredicateResult(finalScore, violationCount) {
  if (finalScore >= 80 && violationCount === 0) {
    return {
      title: "Petugas Teladan",
      badgeText: "PREDIKAT A — INTEGRITAS TINGGI",
      badgeClass: "status-etis",
      description: "Anda menjaga keadilan antrean, menegakkan SOP secara konsisten, dan melayani warga secara profesional tanpa kompromi."
    };
  }
  if (finalScore >= 50) {
    return {
      title: "Petugas Biasa",
      badgeText: "PREDIKAT B — PERLU PENGUATAN ETIKA",
      badgeClass: "status-kurang",
      description: "Anda cukup berupaya mengikuti prosedur, namun masih terdapat kompromi atau pelanggaran etika saat menghadapi situasi tertentu."
    };
  }
  return {
    title: "Petugas Pilih Kasih",
    badgeText: "PREDIKAT C — PELANGGARAN LAYANAN",
    badgeClass: "status-melanggar",
    description: "Keputusan Anda cenderung tunduk pada tekanan sosial atau relasi pribadi sehingga merusak keadilan antrean dan kepercayaan publik."
  };
}

function getPressureAnalysis(tekanan, keadilan) {
  if (tekanan >= 70 && keadilan >= 75) {
    return "Anda tetap teguh menjaga integritas meski menghadapi tekanan sosial yang tinggi.";
  }
  if (tekanan <= 30 && keadilan < 50) {
    return "Tekanan Anda memang rendah, tetapi itu dicapai dengan menghindari konflik dan mengorbankan keadilan antrean.";
  }
  return "Anda cukup mampu mengelola tekanan loket, namun konsistensi dalam menerapkan SOP masih perlu diperkuat.";
}

function renderReport(data) {
  const finalScore = Number.isFinite(data.finalScore)
    ? data.finalScore
    : Math.round((data.keadilan + data.kepercayaan) / 2);
  const violationCount = Number.isFinite(data.violationCount)
    ? data.violationCount
    : data.auditLog.filter(function (entry) {
        return entry.status === "Melanggar Etika";
      }).length;

  const predicate = getPredicateResult(finalScore, violationCount);
  hasilElements.reportPredicateTitle.textContent = predicate.title;
  hasilElements.reportPredicateBadge.textContent = predicate.badgeText;
  hasilElements.reportPredicateBadge.className = "status-pill " + predicate.badgeClass;
  hasilElements.reportFinalScore.textContent = finalScore + " / 100";
  hasilElements.reportPredicateDesc.textContent = predicate.description;
  hasilElements.reportPressureAnalysis.textContent = getPressureAnalysis(
    data.tekanan,
    data.keadilan
  );

  hasilElements.reportValKeadilan.textContent = data.keadilan + " / 100";
  hasilElements.reportBarKeadilan.style.width = data.keadilan + "%";
  hasilElements.reportValKepercayaan.textContent = data.kepercayaan + " / 100";
  hasilElements.reportBarKepercayaan.style.width = data.kepercayaan + "%";
  hasilElements.reportValTekanan.textContent = data.tekanan + " / 100";
  hasilElements.reportBarTekanan.style.width = data.tekanan + "%";
  hasilElements.reportPressureWarning.hidden = data.tekanan < 70;

  hasilElements.reportAuditList.innerHTML = "";
  data.auditLog.forEach(function (entry) {
    const row = document.createElement("div");
    row.className = "audit-row";
    const d = entry.deltas;
    const deltaSummary =
      "K " + formatDelta(d.keadilan) +
      "  |  M " + formatDelta(d.kepercayaan) +
      "  |  T " + formatDelta(d.tekanan);

    row.innerHTML =
      '<span class="audit-queue-pill mono">' + entry.queueNumber + "</span>" +
      '<div><div class="audit-case-title">' + entry.tag + '</div><div class="audit-case-visitor">' + entry.visitorTitle + "</div></div>" +
      '<div class="audit-choice-text"><strong class="mono">[' + entry.optionKey + "]</strong> " + entry.optionText + "</div>" +
      '<span class="audit-deltas mono">' + deltaSummary + "</span>" +
      '<span class="status-pill ' + getStatusClass(entry.statusType) + '">' + entry.status + "</span>";
    hasilElements.reportAuditList.appendChild(row);
  });
}

async function initHasil() {
  const shiftId = resolveShiftId();
  if (!shiftId) {
    window.location.replace("index.html");
    return;
  }

  try {
    const response = await fetch("/api/shifts?shiftId=" + encodeURIComponent(shiftId));
    if (!response.ok) {
      clearActiveShiftId();
      window.location.replace("index.html");
      return;
    }

    const resultData = await response.json();
    renderReport(resultData);
  } catch (error) {
    window.location.replace("index.html");
    return;
  }

  hasilElements.btnRestartShift.addEventListener("click", async function () {
    if (hasilElements.btnRestartShift.disabled) {
      return;
    }
    hasilElements.btnRestartShift.disabled = true;
    try {
      clearActiveShiftId();
      const created = await createServerShift();
      playBellSound();
      setTimeout(function () {
        window.location.href = "gameplay.html?shiftId=" + encodeURIComponent(created.shiftId);
      }, 180);
    } catch (error) {
      hasilElements.btnRestartShift.disabled = false;
      window.alert("Gagal memulai ulang shift di server. Silakan coba lagi.");
    }
  });

  if (hasilElements.btnPrintReport) {
    hasilElements.btnPrintReport.addEventListener("click", function () {
      playClickSound();
      window.print();
    });
  }
}

initHasil();
