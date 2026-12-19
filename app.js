const state = {
  subjects: [
    { name: "English Literature & Language", max: 100, obtained: 84 },
    { name: "Mathematics", max: 100, obtained: 88 },
    { name: "Physics & Chemistry", max: 100, obtained: 81 },
    { name: "Social Sciences", max: 100, obtained: 76 },
    { name: "Computer Science", max: 100, obtained: 93 },
  ],
};

function computeGrade(pct) {
  if (pct >= 90) return "A+";
  if (pct >= 80) return "A";
  if (pct >= 70) return "B+";
  if (pct >= 60) return "B";
  if (pct >= 50) return "C";
  if (pct >= 40) return "D";
  return "F";
}

function formatToday() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const yyyy = now.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

function el(id) {
  return document.getElementById(id);
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderSubjectEditor() {
  const container = el("subjectsEditor");
  container.innerHTML = "";

  state.subjects.forEach((subj, idx) => {
    const row = document.createElement("div");
    row.className = "subject-item";

    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.placeholder = "Subject name";
    nameInput.value = subj.name;
    nameInput.addEventListener("input", (e) => {
      state.subjects[idx].name = e.target.value;
      renderPreview();
    });

    const maxInput = document.createElement("input");
    maxInput.type = "number";
    maxInput.min = "1";
    maxInput.placeholder = "Max";
    maxInput.value = subj.max;
    maxInput.addEventListener("input", (e) => {
      state.subjects[idx].max = Number(e.target.value) || 0;
      renderPreview();
    });

    const obtInput = document.createElement("input");
    obtInput.type = "number";
    obtInput.min = "0";
    obtInput.placeholder = "Obtained";
    obtInput.value = subj.obtained;
    obtInput.addEventListener("input", (e) => {
      state.subjects[idx].obtained = Number(e.target.value) || 0;
      renderPreview();
    });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn btn-danger";
    delBtn.textContent = "Remove";
    delBtn.disabled = state.subjects.length <= 1;
    delBtn.addEventListener("click", () => {
      if (state.subjects.length > 1) {
        state.subjects.splice(idx, 1);
        renderSubjectEditor();
        renderPreview();
      }
    });

    row.append(nameInput, maxInput, obtInput, delBtn);
    container.appendChild(row);
  });
}

function renderPreview() {
  const instName = el("instName").value.trim() || "Institute Name";
  const instAddr = el("instAddr").value.trim();
  const examTitle = el("examTitle").value.trim() || "Statement of Marks";
  const session = el("session").value.trim();
  const issueDate = el("issueDate").value.trim() || formatToday();

  el("previewInstName").textContent = instName;
  el("previewInstAddr").textContent = instAddr;
  el("previewInstAddr").hidden = !instAddr;
  el("previewExamBanner").textContent = examTitle.toUpperCase();
  el("previewSession").textContent = session
    ? `ACADEMIC SESSION: ${session.toUpperCase()}`
    : "";
  el("previewSession").hidden = !session;

  el("prevStudentName").textContent = el("studentName").value.trim() || "-";
  el("prevRollNo").textContent = el("rollNo").value.trim() || "-";
  el("prevClassName").textContent = el("className").value.trim() || "-";
  el("prevDob").textContent = el("dob").value.trim() || "-";
  el("prevGuardian").textContent = el("guardianName").value.trim() || "-";
  el("prevAttendance").textContent = el("attendance").value.trim() || "-";
  el("prevRemarks").textContent = el("remarks").value.trim() || "-";
  el("prevIssueDate").textContent = issueDate;
  el("prevFooterDate").textContent = issueDate;
  el("prevIssuePlace").textContent = el("issuePlace").value.trim() || "-";
  el("prevLeftSig").textContent = el("leftSigTitle").value.trim() || "Coordinator";
  el("prevRightSig").textContent = el("rightSigTitle").value.trim() || "Principal";

  const tbody = el("previewMarksBody");
  tbody.innerHTML = "";

  let totalMax = 0;
  let totalObt = 0;
  let allPassed = true;

  const rawPass = el("passThreshold").value.trim();
  const parsedPass = rawPass === "" ? 33 : Number(rawPass);
  const passMin = Number.isFinite(parsedPass) ? Math.max(0, Math.min(100, parsedPass)) : 33;

  state.subjects.forEach((subj, idx) => {
    const max = Math.max(0, Number(subj.max) || 0);
    const obt = Math.max(0, Math.min(max, Number(subj.obtained) || 0));
    const pct = max > 0 ? (obt / max) * 100 : 0;
    const grade = computeGrade(pct);
    if (pct < passMin) allPassed = false;

    totalMax += max;
    totalObt += obt;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${idx + 1}</td>
      <td class="col-subj">${escapeHtml(subj.name || "Untitled Subject")}</td>
      <td>${max}</td>
      <td>${obt}</td>
      <td>${pct.toFixed(1)}%</td>
      <td><strong>${grade}</strong></td>
    `;
    tbody.appendChild(tr);
  });

  const autoPct = totalMax > 0 ? (totalObt / totalMax) * 100 : 0;
  const autoGrade = computeGrade(autoPct);
  const autoPassed = allPassed && autoPct >= passMin;

  const customPct = el("pctOverride").value.trim();
  const customGrade = el("gradeOverride").value.trim();
  const customResult = el("resultOverride").value.trim();
  const colorMode = el("resultColor").value;

  const displayPct = customPct || `${autoPct.toFixed(1)}%`;
  const displayGrade = customGrade || autoGrade;
  const displayResult = customResult || (autoPassed ? "PASS" : "NEEDS IMPROVEMENT");

  let badgeClass = autoPassed ? "pass" : "fail";
  if (colorMode === "pass" || colorMode === "fail") {
    badgeClass = colorMode;
  } else if (customResult) {
    badgeClass = /fail|improvement|compartment|detain/i.test(customResult) ? "fail" : "pass";
  }

  el("prevTotalMax").innerHTML = `<strong>${totalMax}</strong>`;
  el("prevTotalObt").innerHTML = `<strong>${totalObt}</strong>`;
  el("prevTotalPct").innerHTML = `<strong>${displayPct}</strong>`;
  el("prevTotalGrade").innerHTML = `<strong>${displayGrade}</strong>`;

  el("prevMetricPct").textContent = displayPct;
  el("prevMetricGrade").textContent = displayGrade;

  const resultEl = el("prevResult");
  resultEl.textContent = displayResult;
  resultEl.className = `result-badge ${badgeClass}`;

  const gradingText = el("gradingNote").value.trim();
  el("prevGradingNote").textContent = gradingText;
  el("prevGradingNote").hidden = !gradingText;
}

async function downloadPdf() {
  const btn = el("downloadPdfBtn");
  const sheet = el("reportSheet");

  if (!window.html2canvas || !window.jspdf?.jsPDF) {
    alert("PDF library is still loading or blocked offline. Opening Print dialog instead.");
    window.print();
    return;
  }

  btn.disabled = true;
  btn.textContent = "Generating PDF...";

  // Force crisp A4 desktop width during capture even on narrow viewports
  const prevWidth = sheet.style.width;
  const prevMinHeight = sheet.style.minHeight;
  const prevBoxShadow = sheet.style.boxShadow;

  try {
    sheet.style.width = "210mm";
    sheet.style.minHeight = "297mm";
    sheet.style.boxShadow = "none";

    const canvas = await window.html2canvas(sheet, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      logging: false,
    });

    const imgData = canvas.toDataURL("image/png");
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
      compress: true,
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const imgHeight = (canvas.height * pageWidth) / canvas.width;
    const renderHeight = Math.min(pageHeight, imgHeight);

    pdf.addImage(imgData, "PNG", 0, 0, pageWidth, renderHeight, undefined, "FAST");

    const rawName = el("studentName").value.trim() || "Student";
    const safeName = rawName.replace(/[^A-Za-z0-9_-]+/g, "_").replace(/^_+|_+$/g, "") || "Student";
    pdf.save(`${safeName}_Marksheet.pdf`);
  } catch (err) {
    console.error("PDF download failed:", err);
    alert("Could not generate PDF directly. Opening Print dialog instead.");
    window.print();
  } finally {
    sheet.style.width = prevWidth;
    sheet.style.minHeight = prevMinHeight;
    sheet.style.boxShadow = prevBoxShadow;
    btn.disabled = false;
    btn.textContent = "Download PDF";
  }
}

function init() {
  el("issueDate").value = formatToday();

  el("themeSelect").addEventListener("change", (e) => {
    document.body.className = e.target.value;
  });
  el("resultColor").addEventListener("change", renderPreview);

  [
    "instName",
    "instAddr",
    "examTitle",
    "session",
    "studentName",
    "rollNo",
    "className",
    "dob",
    "guardianName",
    "attendance",
    "remarks",
    "issueDate",
    "issuePlace",
    "resultOverride",
    "pctOverride",
    "gradeOverride",
    "passThreshold",
    "gradingNote",
    "leftSigTitle",
    "rightSigTitle",
  ].forEach((id) => {
    el(id).addEventListener("input", renderPreview);
  });

  el("logoInput").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      el("previewLogo").src = String(reader.result || "");
      el("previewLogoWrap").hidden = false;
    };
    reader.readAsDataURL(file);
  });

  el("clearLogoBtn").addEventListener("click", () => {
    el("logoInput").value = "";
    el("previewLogo").src = "";
    el("previewLogoWrap").hidden = true;
  });

  el("addSubjectBtn").addEventListener("click", () => {
    state.subjects.push({ name: "New Subject", max: 100, obtained: 0 });
    renderSubjectEditor();
    renderPreview();
  });

  el("clearStudentBtn").addEventListener("click", () => {
    ["studentName", "rollNo", "className", "dob", "guardianName", "attendance"].forEach(
      (id) => {
        el(id).value = "";
      }
    );
    el("remarks").value = "Consistent academic performance.";
    renderPreview();
  });

  el("printPdfBtn").addEventListener("click", () => window.print());
  el("downloadPdfBtn").addEventListener("click", downloadPdf);

  renderSubjectEditor();
  renderPreview();
}

init();
