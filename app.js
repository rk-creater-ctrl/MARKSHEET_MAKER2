const state = {
  subjects: [
    { name: "English", max: 100, obtained: 82 },
    { name: "Mathematics", max: 100, obtained: 78 },
    { name: "Science", max: 100, obtained: 85 },
    { name: "Social Studies", max: 100, obtained: 74 },
    { name: "Computer Basics", max: 100, obtained: 91 },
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
  const instName = el("instName").value.trim() || "School / Institute Name";
  const instAddr = el("instAddr").value.trim();
  const examTitle = el("examTitle").value.trim() || "Progress Report";
  const session = el("session").value.trim();

  el("previewInstName").textContent = instName;
  el("previewInstAddr").textContent = instAddr;
  el("previewInstAddr").hidden = !instAddr;
  el("previewExamBanner").textContent = (
    session ? `${examTitle} (${session})` : examTitle
  ).toUpperCase();

  el("prevStudentName").textContent = el("studentName").value.trim() || "-";
  el("prevRollNo").textContent = el("rollNo").value.trim() || "-";
  el("prevClassName").textContent = el("className").value.trim() || "-";
  el("prevDob").textContent = el("dob").value.trim() || "-";
  el("prevGuardian").textContent = el("guardianName").value.trim() || "-";
  el("prevAttendance").textContent = el("attendance").value.trim() || "-";
  el("prevRemarks").textContent = el("remarks").value.trim() || "-";
  el("prevIssueDate").textContent = el("issueDate").value.trim() || formatToday();

  const tbody = el("previewMarksBody");
  tbody.innerHTML = "";

  let totalMax = 0;
  let totalObt = 0;
  let allPassed = true;

  state.subjects.forEach((subj, idx) => {
    const max = Math.max(0, Number(subj.max) || 0);
    const obt = Math.max(0, Math.min(max, Number(subj.obtained) || 0));
    const pct = max > 0 ? (obt / max) * 100 : 0;
    const grade = computeGrade(pct);
    if (pct < 33) allPassed = false;

    totalMax += max;
    totalObt += obt;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${idx + 1}</td>
      <td class="col-subj">${escapeHtml(subj.name || "Untitled Subject")}</td>
      <td>${max}</td>
      <td>${obt}</td>
      <td>${pct.toFixed(1)}%</td>
      <td>${grade}</td>
    `;
    tbody.appendChild(tr);
  });

  const overallPct = totalMax > 0 ? (totalObt / totalMax) * 100 : 0;
  const overallGrade = computeGrade(overallPct);
  const passed = allPassed && overallPct >= 33;

  el("prevTotalMax").innerHTML = `<strong>${totalMax}</strong>`;
  el("prevTotalObt").innerHTML = `<strong>${totalObt}</strong>`;
  el("prevTotalPct").innerHTML = `<strong>${overallPct.toFixed(1)}%</strong>`;
  el("prevTotalGrade").innerHTML = `<strong>${overallGrade}</strong>`;

  const resultEl = el("prevResult");
  resultEl.textContent = passed ? "PASS" : "NEEDS IMPROVEMENT";
  resultEl.className = `result-badge ${passed ? "pass" : "fail"}`;
}

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function init() {
  el("issueDate").value = formatToday();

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
    el("remarks").value = "Good progress.";
    renderPreview();
  });

  el("printPdfBtn").addEventListener("click", () => window.print());

  renderSubjectEditor();
  renderPreview();
}

init();
