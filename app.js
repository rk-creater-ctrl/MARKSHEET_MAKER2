const state = {
  subjects: [
    { code: "101", name: "English Literature & Language", max: 100, theory: "68", practical: "XX", internal: "18", grade: "" },
    { code: "102", name: "Mathematics", max: 100, theory: "72", practical: "XX", internal: "19", grade: "" },
    { code: "103", name: "Science & Technology", max: 100, theory: "54", practical: "18", internal: "16", grade: "" },
    { code: "104", name: "Social Sciences", max: 100, theory: "61", practical: "XX", internal: "17", grade: "" },
    { code: "105", name: "Computer Science", max: 100, theory: "60", practical: "20", internal: "18", grade: "" },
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

function numberToWords(num) {
  const n = Math.round(Number(num));
  if (!Number.isFinite(n) || n < 0) return "";
  if (n === 0) return "ZERO";

  const ones = [
    "", "ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT", "NINE",
    "TEN", "ELEVEN", "TWELVE", "THIRTEEN", "FOURTEEN", "FIFTEEN", "SIXTEEN",
    "SEVENTEEN", "EIGHTEEN", "NINETEEN",
  ];
  const tens = ["", "", "TWENTY", "THIRTY", "FORTY", "FIFTY", "SIXTY", "SEVENTY", "EIGHTY", "NINETY"];

  const belowThousand = (val) => {
    const parts = [];
    if (val >= 100) {
      parts.push(`${ones[Math.floor(val / 100)]} HUNDRED`);
      val %= 100;
    }
    if (val >= 20) {
      const rem = val % 10;
      parts.push(rem ? `${tens[Math.floor(val / 10)]}-${ones[rem]}` : tens[Math.floor(val / 10)]);
    } else if (val > 0) {
      parts.push(ones[val]);
    }
    return parts.join(" ");
  };

  if (n >= 1000) {
    const thousands = Math.floor(n / 1000);
    const rest = n % 1000;
    return rest
      ? `${belowThousand(thousands)} THOUSAND ${belowThousand(rest)}`
      : `${belowThousand(thousands)} THOUSAND`;
  }
  return belowThousand(n);
}

function dobToWords(dobText) {
  const match = dobText.trim().match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (!match) return "";
  const day = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const year = Number(match[3]);
  const months = [
    "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
    "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER",
  ];
  if (day < 1 || day > 31 || monthIdx < 0 || monthIdx > 11 || year < 1900 || year > 2100) {
    return "";
  }
  return `${numberToWords(day)} ${months[monthIdx]} ${numberToWords(year)}`;
}

function parseMark(val) {
  const raw = String(val ?? "").trim();
  if (!raw || raw === "-" || raw.toUpperCase() === "XX" || raw.toUpperCase() === "AB") {
    return { numeric: 0, display: raw ? raw.toUpperCase() : "-" };
  }
  const num = Number(raw);
  if (!Number.isFinite(num) || num < 0) {
    return { numeric: 0, display: raw };
  }
  return { numeric: num, display: String(num) };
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

function makeMiniField(labelText, value, placeholder, onInput) {
  const wrap = document.createElement("label");
  wrap.className = "mini-field";
  const span = document.createElement("span");
  span.textContent = labelText;
  const input = document.createElement("input");
  input.type = "text";
  input.placeholder = placeholder;
  input.value = value;
  input.addEventListener("input", (e) => onInput(e.target.value));
  wrap.append(span, input);
  return wrap;
}

function renderSubjectEditor() {
  const container = el("subjectsEditor");
  container.innerHTML = "";

  state.subjects.forEach((subj, idx) => {
    const card = document.createElement("div");
    card.className = "subject-card";

    const top = document.createElement("div");
    top.className = "subject-top";

    const codeInput = document.createElement("input");
    codeInput.type = "text";
    codeInput.placeholder = "Code";
    codeInput.value = subj.code;
    codeInput.addEventListener("input", (e) => {
      state.subjects[idx].code = e.target.value;
      renderPreview();
    });

    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.placeholder = "Subject name";
    nameInput.value = subj.name;
    nameInput.addEventListener("input", (e) => {
      state.subjects[idx].name = e.target.value;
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

    top.append(codeInput, nameInput, delBtn);

    const bottom = document.createElement("div");
    bottom.className = "subject-bottom";
    bottom.append(
      makeMiniField("Max", subj.max, "100", (v) => {
        state.subjects[idx].max = Number(v) || 0;
        renderPreview();
      }),
      makeMiniField("Theory", subj.theory, "0 / XX", (v) => {
        state.subjects[idx].theory = v;
        renderPreview();
      }),
      makeMiniField("Practical", subj.practical, "0 / XX", (v) => {
        state.subjects[idx].practical = v;
        renderPreview();
      }),
      makeMiniField("Internal", subj.internal, "0 / XX", (v) => {
        state.subjects[idx].internal = v;
        renderPreview();
      }),
      makeMiniField("Grade", subj.grade, "Auto", (v) => {
        state.subjects[idx].grade = v;
        renderPreview();
      })
    );

    card.append(top, bottom);
    container.appendChild(card);
  });
}

function renderPreview() {
  const instName = el("instName").value.trim() || "Institute Name";
  const instAddr = el("instAddr").value.trim();
  const examTitle = el("examTitle").value.trim() || "Statement of Marks";
  const session = el("session").value.trim();
  const issueDate = el("issueDate").value.trim() || formatToday();

  const serialNo = el("serialNo").value.trim();
  const regNo = el("regNo").value.trim();
  const centerCode = el("centerCode").value.trim();

  el("prevSerialNo").innerHTML = serialNo ? `<strong>S.No.:</strong> ${escapeHtml(serialNo)}` : "";
  el("prevSerialNo").hidden = !serialNo;
  el("prevRegNo").innerHTML = regNo ? `<strong>Reg. No.:</strong> ${escapeHtml(regNo)}` : "";
  el("prevRegNo").hidden = !regNo;
  el("prevCenterCode").innerHTML = centerCode ? `<strong>Center Code:</strong> ${escapeHtml(centerCode)}` : "";
  el("prevCenterCode").hidden = !centerCode;
  el("prevMetaStrip").hidden = !serialNo && !regNo && !centerCode;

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
  el("prevFatherName").textContent = el("fatherName").value.trim() || "-";
  el("prevMotherName").textContent = el("motherName").value.trim() || "-";

  const guardian = el("guardianName").value.trim();
  el("prevGuardian").textContent = guardian;
  el("prevGuardianRow").hidden = !guardian;

  el("prevClassName").textContent = el("className").value.trim() || "-";
  el("prevEnrolledFrom").textContent = el("enrolledFrom").value.trim() || "-";

  const dobVal = el("dob").value.trim();
  el("prevDob").textContent = dobVal || "-";
  el("prevAttendance").textContent = el("attendance").value.trim() || "-";

  const customDobWords = el("dobWords").value.trim();
  const computedDobWords = customDobWords || dobToWords(dobVal);
  el("prevDobWords").textContent = computedDobWords || "-";
  el("prevDobWordsRow").hidden = !computedDobWords;

  el("prevRemarks").textContent = el("remarks").value.trim() || "-";
  el("prevIssueDate").textContent = issueDate;
  el("prevFooterDate").textContent = issueDate;
  el("prevIssuePlace").textContent = el("issuePlace").value.trim() || "-";
  el("prevLeftSig").textContent = el("leftSigTitle").value.trim() || "Coordinator";
  el("prevRightSig").textContent = el("rightSigTitle").value.trim() || "Principal";

  const tbody = el("previewMarksBody");
  tbody.innerHTML = "";

  let totalMax = 0;
  let totalTheory = 0;
  let totalPractical = 0;
  let totalInternal = 0;
  let totalObt = 0;
  let allPassed = true;

  const rawPass = el("passThreshold").value.trim();
  const parsedPass = rawPass === "" ? 33 : Number(rawPass);
  const passMin = Number.isFinite(parsedPass) ? Math.max(0, Math.min(100, parsedPass)) : 33;

  state.subjects.forEach((subj, idx) => {
    const max = Math.max(0, Number(subj.max) || 0);
    const th = parseMark(subj.theory);
    const pr = parseMark(subj.practical);
    const intl = parseMark(subj.internal);
    const subTotal = th.numeric + pr.numeric + intl.numeric;

    const pct = max > 0 ? (subTotal / max) * 100 : 0;
    const autoGrade = computeGrade(pct);
    const grade = String(subj.grade || "").trim() || autoGrade;
    if (pct < passMin) allPassed = false;

    totalMax += max;
    totalTheory += th.numeric;
    totalPractical += pr.numeric;
    totalInternal += intl.numeric;
    totalObt += subTotal;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${escapeHtml(subj.code || String(idx + 1))}</td>
      <td class="col-subj">${escapeHtml(subj.name || "Untitled Subject")}</td>
      <td>${max}</td>
      <td>${escapeHtml(th.display)}</td>
      <td>${escapeHtml(pr.display)}</td>
      <td>${escapeHtml(intl.display)}</td>
      <td><strong>${subTotal}</strong></td>
      <td><strong>${escapeHtml(grade)}</strong></td>
    `;
    tbody.appendChild(tr);
  });

  const autoPct = totalMax > 0 ? (totalObt / totalMax) * 100 : 0;
  const autoGrade = computeGrade(autoPct);
  const autoPassed = allPassed && autoPct >= passMin;

  const customPct = el("pctOverride").value.trim();
  const customGrade = el("gradeOverride").value.trim();
  const customResult = el("resultOverride").value.trim();
  const customTotalWords = el("totalWordsOverride").value.trim();
  const colorMode = el("resultColor").value;

  const displayPct = customPct || `${autoPct.toFixed(1)}%`;
  const displayGrade = customGrade || autoGrade;
  const displayResult = customResult || (autoPassed ? "PASS" : "NEEDS IMPROVEMENT");
  const displayTotalWords = customTotalWords || numberToWords(totalObt);

  let badgeClass = autoPassed ? "pass" : "fail";
  if (colorMode === "pass" || colorMode === "fail") {
    badgeClass = colorMode;
  } else if (customResult) {
    badgeClass = /fail|improvement|compartment|detain/i.test(customResult) ? "fail" : "pass";
  }

  el("prevTotalMax").innerHTML = `<strong>${totalMax}</strong>`;
  el("prevTotalTheory").innerHTML = `<strong>${totalTheory}</strong>`;
  el("prevTotalPractical").innerHTML = `<strong>${totalPractical}</strong>`;
  el("prevTotalInternal").innerHTML = `<strong>${totalInternal}</strong>`;
  el("prevTotalObt").innerHTML = `<strong>${totalObt}</strong>`;
  el("prevTotalGrade").innerHTML = `<strong>${escapeHtml(displayGrade)}</strong>`;

  el("prevMetricPct").textContent = displayPct;
  el("prevMetricGrade").textContent = displayGrade;
  el("prevTotalWords").textContent = displayTotalWords || "-";
  el("prevTotalWordsRow").hidden = !displayTotalWords;

  const resultEl = el("prevResult");
  resultEl.textContent = displayResult;
  resultEl.className = `result-badge ${badgeClass}`;

  const gradingText = el("gradingNote").value.trim();
  el("prevGradingNote").textContent = gradingText;
  el("prevGradingNote").hidden = !gradingText;

  el("prevPhotoBox").hidden = !el("showPhotoBox").checked;

  const showQr = el("showQr").checked;
  const qrBox = el("prevQrBox");
  if (!showQr || typeof window.qrcode !== "function") {
    qrBox.hidden = true;
  } else {
    const customQr = el("qrCustomText").value.trim();
    const autoQr = [
      instName,
      `Roll:${el("rollNo").value.trim() || "-"}`,
      `Name:${el("studentName").value.trim() || "-"}`,
      `Session:${session || "-"}`,
      `Marks:${totalObt}/${totalMax}`,
      `Result:${displayResult}`,
    ].join(" | ");
    const qrPayload = customQr || autoQr;
    try {
      const qr = window.qrcode(0, "M");
      qr.addData(qrPayload);
      qr.make();
      el("prevQrImg").src = qr.createDataURL(4, 2);
      const caption = el("qrCaption").value.trim();
      el("prevQrCaption").textContent = caption;
      el("prevQrCaption").hidden = !caption;
      qrBox.hidden = false;
    } catch (err) {
      console.error("QR generation failed:", err);
      qrBox.hidden = true;
    }
  }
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

  const prevWidth = sheet.style.width;
  const prevMinHeight = sheet.style.minHeight;
  const prevBoxShadow = sheet.style.boxShadow;

  try {
    sheet.style.width = "210mm";
    sheet.style.minHeight = "297mm";
    sheet.style.boxShadow = "none";

    const sheetBg = getComputedStyle(sheet).backgroundColor || "#ffffff";
    const canvas = await window.html2canvas(sheet, {
      scale: 2,
      useCORS: true,
      backgroundColor: sheetBg,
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

const BORDER_SVGS = {
  "border-royal": {
    corner: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M2 58V14C2 7.4 7.4 2 14 2H58" stroke="var(--primary)" stroke-width="2.2"/>
      <path d="M7 54V16C7 11 11 7 16 7H54" stroke="var(--accent)" stroke-width="1.4"/>
      <path d="M12 46C12 31 15 24 22 22C24 15 31 12 46 12" stroke="var(--primary)" stroke-width="1.3"/>
      <path d="M12 34C17 34 20 30 20 26C20 22 17 20 14 20" stroke="var(--accent)" stroke-width="1.3"/>
      <path d="M34 12C34 17 30 20 26 20C22 20 20 17 20 14" stroke="var(--accent)" stroke-width="1.3"/>
      <path d="M10 10L20 14L14 20L10 10Z" fill="var(--accent)"/>
      <circle cx="10" cy="10" r="3" fill="var(--primary)"/>
      <circle cx="4" cy="48" r="1.8" fill="var(--accent)"/>
      <circle cx="48" cy="4" r="1.8" fill="var(--accent)"/>
    </svg>`,
    crest: `<svg viewBox="0 0 120 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 10H44M76 10H116" stroke="var(--accent)" stroke-width="1.3"/>
      <path d="M46 10L60 3L74 10L60 17L46 10Z" fill="var(--sheet-bg)" stroke="var(--primary)" stroke-width="1.6"/>
      <path d="M53 10L60 6L67 10L60 14L53 10Z" fill="var(--accent)"/>
      <circle cx="38" cy="10" r="2.2" fill="var(--primary)"/>
      <circle cx="82" cy="10" r="2.2" fill="var(--primary)"/>
    </svg>`,
  },
  "border-guilloche": {
    corner: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="3" width="22" height="22" rx="3" fill="var(--sheet-bg)" stroke="var(--primary)" stroke-width="1.8"/>
      <circle cx="14" cy="14" r="8" stroke="var(--accent)" stroke-width="1.4"/>
      <path d="M14 4L17 11L24 14L17 17L14 24L11 17L4 14L11 11L14 4Z" fill="var(--primary)"/>
      <circle cx="14" cy="14" r="2.5" fill="var(--accent)"/>
      <path d="M25 8H56M8 25V56" stroke="var(--primary)" stroke-width="1.5"/>
      <path d="M28 13H50M13 28V50" stroke="var(--accent)" stroke-width="1.1" stroke-dasharray="3 2"/>
    </svg>`,
    crest: "",
  },
  "border-laurel": {
    corner: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="8" fill="var(--sheet-bg)" stroke="var(--primary)" stroke-width="1.8"/>
      <circle cx="12" cy="12" r="4.2" fill="var(--accent)"/>
      <path d="M21 11C28 8 36 8 44 12" stroke="var(--primary)" stroke-width="1.4"/>
      <path d="M11 21C8 28 8 36 12 44" stroke="var(--primary)" stroke-width="1.4"/>
      <path d="M24 9C27 5 31 6 31 10C28 11 25 10 24 9Z" fill="var(--accent)"/>
      <path d="M33 9C36 5 40 6 40 10C37 11 34 10 33 9Z" fill="var(--primary)"/>
      <path d="M9 24C5 27 6 31 10 31C11 28 10 25 9 24Z" fill="var(--accent)"/>
      <path d="M9 33C5 36 6 40 10 40C11 37 10 34 9 33Z" fill="var(--primary)"/>
      <path d="M22 15C26 17 31 17 36 14" stroke="var(--accent)" stroke-width="1.1"/>
      <path d="M15 22C17 26 17 31 14 36" stroke="var(--accent)" stroke-width="1.1"/>
    </svg>`,
    crest: `<svg viewBox="0 0 120 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 10C26 4 38 15 50 10M110 10C94 4 82 15 70 10" stroke="var(--primary)" stroke-width="1.5"/>
      <circle cx="60" cy="10" r="6" fill="var(--sheet-bg)" stroke="var(--primary)" stroke-width="1.6"/>
      <circle cx="60" cy="10" r="3" fill="var(--accent)"/>
    </svg>`,
  },
  "border-artdeco": {
    corner: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 54V3H54" stroke="var(--primary)" stroke-width="2.4"/>
      <path d="M9 48V9H48" stroke="var(--accent)" stroke-width="1.6"/>
      <path d="M15 36V15H36" stroke="var(--primary)" stroke-width="1.4"/>
      <path d="M3 20H20V3" stroke="var(--accent)" stroke-width="1.5"/>
      <path d="M15 6L21 15L15 24L9 15L15 6Z" fill="var(--accent)" opacity="0.25"/>
      <path d="M9 9L17 17" stroke="var(--primary)" stroke-width="1.6"/>
      <rect x="6" y="6" width="6" height="6" fill="var(--primary)"/>
    </svg>`,
    crest: "",
  },
};

function applySheetAppearance() {
  const sheet = el("reportSheet");
  const borderStyle = el("borderSelect").value;
  const layoutStyle = el("layoutSelect").value;
  sheet.className = `sheet ${borderStyle} ${layoutStyle}`;
  const spec = BORDER_SVGS[borderStyle];
  const styles = getComputedStyle(document.body);
  const primary = styles.getPropertyValue("--primary").trim() || "#1b365d";
  const accent = styles.getPropertyValue("--accent").trim() || "#b8860b";
  const sheetBg = styles.getPropertyValue("--sheet-bg").trim() || "#ffffff";

  const resolveColors = (svg) =>
    svg
      .replaceAll("var(--primary)", primary)
      .replaceAll("var(--accent)", accent)
      .replaceAll("var(--sheet-bg)", sheetBg);

  document.querySelectorAll(".cert-corner").forEach((node) => {
    node.innerHTML = spec ? resolveColors(spec.corner) : "";
  });
  document.querySelectorAll(".cert-crest").forEach((node) => {
    node.innerHTML = spec && spec.crest ? resolveColors(spec.crest) : "";
  });
}

function init() {
  el("issueDate").value = formatToday();

  el("themeSelect").addEventListener("change", (e) => {
    document.body.className = e.target.value;
    applySheetAppearance();
  });
  el("borderSelect").addEventListener("change", applySheetAppearance);
  el("layoutSelect").addEventListener("change", applySheetAppearance);
  el("resultColor").addEventListener("change", renderPreview);
  el("showQr").addEventListener("change", renderPreview);
  el("showPhotoBox").addEventListener("change", renderPreview);

  [
    "instName",
    "instAddr",
    "examTitle",
    "session",
    "serialNo",
    "regNo",
    "centerCode",
    "enrolledFrom",
    "studentName",
    "rollNo",
    "fatherName",
    "motherName",
    "guardianName",
    "className",
    "dob",
    "dobWords",
    "attendance",
    "remarks",
    "issueDate",
    "issuePlace",
    "resultOverride",
    "pctOverride",
    "gradeOverride",
    "passThreshold",
    "totalWordsOverride",
    "gradingNote",
    "leftSigTitle",
    "rightSigTitle",
    "qrCustomText",
    "qrCaption",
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

  el("photoInput").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      el("prevStudentPhoto").src = String(reader.result || "");
      el("prevStudentPhoto").hidden = false;
      el("prevPhotoPlaceholder").hidden = true;
      el("showPhotoBox").checked = true;
      renderPreview();
    };
    reader.readAsDataURL(file);
  });

  el("clearPhotoBtn").addEventListener("click", () => {
    el("photoInput").value = "";
    el("prevStudentPhoto").src = "";
    el("prevStudentPhoto").hidden = true;
    el("prevPhotoPlaceholder").hidden = false;
  });

  el("addSubjectBtn").addEventListener("click", () => {
    const nextCode = String(101 + state.subjects.length);
    state.subjects.push({
      code: nextCode,
      name: "New Subject",
      max: 100,
      theory: "0",
      practical: "XX",
      internal: "0",
      grade: "",
    });
    renderSubjectEditor();
    renderPreview();
  });

  el("clearStudentBtn").addEventListener("click", () => {
    [
      "studentName",
      "rollNo",
      "fatherName",
      "motherName",
      "guardianName",
      "className",
      "dob",
      "dobWords",
      "attendance",
      "resultOverride",
      "pctOverride",
      "gradeOverride",
      "totalWordsOverride",
    ].forEach((id) => {
      el(id).value = "";
    });
    el("remarks").value = "Consistent academic performance.";
    el("photoInput").value = "";
    el("prevStudentPhoto").src = "";
    el("prevStudentPhoto").hidden = true;
    el("prevPhotoPlaceholder").hidden = false;
    renderPreview();
  });

  el("printPdfBtn").addEventListener("click", () => window.print());
  el("downloadPdfBtn").addEventListener("click", downloadPdf);

  applySheetAppearance();
  renderSubjectEditor();
  renderPreview();
}

init();
