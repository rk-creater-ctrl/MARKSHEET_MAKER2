"""PDF generator for standard school/institute progress reports."""

from __future__ import annotations

import os
from datetime import date
from typing import Any

from PIL import Image as PILImage
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    Image,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

NAVY = colors.HexColor("#1E3A5F")
SLATE = colors.HexColor("#475569")
LIGHT_BG = colors.HexColor("#F1F5F9")
BORDER = colors.HexColor("#CBD5E1")
PASS_GREEN = colors.HexColor("#15803D")
FAIL_RED = colors.HexColor("#B91C1C")


def compute_grade(percentage: float) -> str:
    """Return a standard letter grade for a percentage score."""
    if percentage >= 90:
        return "A+"
    if percentage >= 80:
        return "A"
    if percentage >= 70:
        return "B+"
    if percentage >= 60:
        return "B"
    if percentage >= 50:
        return "C"
    if percentage >= 40:
        return "D"
    return "F"


def summarize_subjects(subjects: list[dict[str, Any]]) -> dict[str, Any]:
    """Calculate per-subject stats and overall totals from raw subject rows."""
    if not subjects:
        raise ValueError("At least one subject is required.")

    rows = []
    total_max = 0.0
    total_obtained = 0.0
    all_passed = True

    for item in subjects:
        name = str(item.get("name", "")).strip()
        if not name:
            raise ValueError("Subject name cannot be empty.")

        max_m = float(item["max_marks"])
        obt_m = float(item["obtained_marks"])
        if max_m <= 0:
            raise ValueError(f"Max marks for '{name}' must be greater than 0.")
        if obt_m < 0 or obt_m > max_m:
            raise ValueError(
                f"Obtained marks for '{name}' must be between 0 and {max_m:g}."
            )

        pct = (obt_m / max_m) * 100.0
        grade = compute_grade(pct)
        if pct < 33.0:
            all_passed = False

        total_max += max_m
        total_obtained += obt_m
        rows.append(
            {
                "name": name,
                "max_marks": max_m,
                "obtained_marks": obt_m,
                "percentage": pct,
                "grade": grade,
            }
        )

    overall_pct = (total_obtained / total_max) * 100.0 if total_max > 0 else 0.0
    overall_grade = compute_grade(overall_pct)
    result = "PASS" if all_passed and overall_pct >= 33.0 else "NEEDS IMPROVEMENT"

    return {
        "rows": rows,
        "total_max": total_max,
        "total_obtained": total_obtained,
        "overall_percentage": overall_pct,
        "overall_grade": overall_grade,
        "result": result,
    }


def _fit_logo(logo_path: str, max_size_mm: float = 22.0) -> Image | None:
    """Load and proportionally scale a logo image for the report header."""
    if not logo_path or not os.path.isfile(logo_path):
        return None
    with PILImage.open(logo_path) as img:
        w, h = img.size
    if w <= 0 or h <= 0:
        return None
    scale = min((max_size_mm * mm) / w, (max_size_mm * mm) / h)
    return Image(logo_path, width=w * scale, height=h * scale)


def generate_marksheet_pdf(data: dict[str, Any], output_path: str) -> str:
    """Build an A4 portrait progress report PDF and return the saved path."""
    summary = summarize_subjects(data.get("subjects", []))

    os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)

    doc = SimpleDocTemplate(
        output_path,
        pagesize=A4,
        leftMargin=16 * mm,
        rightMargin=16 * mm,
        topMargin=16 * mm,
        bottomMargin=16 * mm,
        title="Student Progress Report",
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "InstTitle",
        parent=styles["Heading1"],
        fontName="Helvetica-Bold",
        fontSize=17,
        leading=21,
        textColor=colors.white,
        alignment=1,
    )
    sub_style = ParagraphStyle(
        "InstSub",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9.5,
        leading=13,
        textColor=colors.HexColor("#E2E8F0"),
        alignment=1,
    )
    banner_title = ParagraphStyle(
        "ReportBanner",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=12.5,
        leading=16,
        textColor=NAVY,
        alignment=1,
    )
    label_style = ParagraphStyle(
        "Label",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=9,
        leading=12,
        textColor=SLATE,
    )
    value_style = ParagraphStyle(
        "Value",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9.5,
        leading=12,
        textColor=colors.black,
    )
    cell_center = ParagraphStyle(
        "CellCenter",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9.5,
        leading=12,
        alignment=1,
    )
    cell_left = ParagraphStyle(
        "CellLeft",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9.5,
        leading=12,
        alignment=0,
    )

    elements: list[Any] = []

    # 1. Institution Header
    inst_name = (data.get("institute_name") or "Sample School / Institute").strip()
    inst_addr = (data.get("institute_address") or "").strip()
    exam_title = (data.get("exam_title") or "Progress Report").strip()
    session = (data.get("session") or "").strip()

    header_text = [Paragraph(inst_name, title_style)]
    if inst_addr:
        header_text.append(Paragraph(inst_addr, sub_style))

    logo_flowable = _fit_logo(data.get("logo_path", ""))
    if logo_flowable is not None:
        header_table = Table(
            [[logo_flowable, header_text]],
            colWidths=[28 * mm, 150 * mm],
        )
        header_table.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, -1), NAVY),
                    ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                    ("ALIGN", (0, 0), (0, 0), "CENTER"),
                    ("LEFTPADDING", (0, 0), (-1, -1), 10),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 10),
                    ("TOPPADDING", (0, 0), (-1, -1), 10),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
                ]
            )
        )
    else:
        header_table = Table([[header_text]], colWidths=[178 * mm])
        header_table.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, -1), NAVY),
                    ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                    ("LEFTPADDING", (0, 0), (-1, -1), 12),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 12),
                    ("TOPPADDING", (0, 0), (-1, -1), 12),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 12),
                ]
            )
        )

    elements.append(header_table)
    elements.append(Spacer(1, 5 * mm))

    exam_heading = f"{exam_title} ({session})" if session else exam_title
    elements.append(Paragraph(exam_heading.upper(), banner_title))
    elements.append(Spacer(1, 4 * mm))

    # 2. Student Details Grid
    info_rows = [
        [
            Paragraph("Student Name", label_style),
            Paragraph(data.get("student_name") or "-", value_style),
            Paragraph("Roll / ID No.", label_style),
            Paragraph(data.get("roll_no") or "-", value_style),
        ],
        [
            Paragraph("Class / Course", label_style),
            Paragraph(data.get("class_name") or "-", value_style),
            Paragraph("Date of Birth", label_style),
            Paragraph(data.get("dob") or "-", value_style),
        ],
        [
            Paragraph("Father / Guardian", label_style),
            Paragraph(data.get("guardian_name") or "-", value_style),
            Paragraph("Attendance", label_style),
            Paragraph(data.get("attendance") or "-", value_style),
        ],
    ]
    info_table = Table(
        info_rows,
        colWidths=[34 * mm, 55 * mm, 32 * mm, 57 * mm],
    )
    info_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (0, -1), LIGHT_BG),
                ("BACKGROUND", (2, 0), (2, -1), LIGHT_BG),
                ("GRID", (0, 0), (-1, -1), 0.6, BORDER),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("LEFTPADDING", (0, 0), (-1, -1), 6),
                ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
            ]
        )
    )
    elements.append(info_table)
    elements.append(Spacer(1, 6 * mm))

    # 3. Marks Table
    table_data: list[list[Any]] = [
        [
            Paragraph("<b>S.No.</b>", cell_center),
            Paragraph("<b>Subject</b>", cell_left),
            Paragraph("<b>Max Marks</b>", cell_center),
            Paragraph("<b>Marks Obtained</b>", cell_center),
            Paragraph("<b>Percentage</b>", cell_center),
            Paragraph("<b>Grade</b>", cell_center),
        ]
    ]

    for idx, row in enumerate(summary["rows"], start=1):
        table_data.append(
            [
                Paragraph(str(idx), cell_center),
                Paragraph(row["name"], cell_left),
                Paragraph(f"{row['max_marks']:g}", cell_center),
                Paragraph(f"{row['obtained_marks']:g}", cell_center),
                Paragraph(f"{row['percentage']:.1f}%", cell_center),
                Paragraph(row["grade"], cell_center),
            ]
        )

    table_data.append(
        [
            Paragraph("", cell_center),
            Paragraph("<b>TOTAL</b>", cell_left),
            Paragraph(f"<b>{summary['total_max']:g}</b>", cell_center),
            Paragraph(f"<b>{summary['total_obtained']:g}</b>", cell_center),
            Paragraph(f"<b>{summary['overall_percentage']:.1f}%</b>", cell_center),
            Paragraph(f"<b>{summary['overall_grade']}</b>", cell_center),
        ]
    )

    marks_table = Table(
        table_data,
        colWidths=[14 * mm, 70 * mm, 24 * mm, 28 * mm, 24 * mm, 18 * mm],
        repeatRows=1,
    )

    ts = [
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("BACKGROUND", (0, -1), (-1, -1), LIGHT_BG),
        ("GRID", (0, 0), (-1, -1), 0.6, BORDER),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
    ]
    # Header white text override for Paragraphs
    for col in range(6):
        table_data[0][col] = Paragraph(
            f"<font color='white'><b>{['S.No.', 'Subject', 'Max Marks', 'Marks Obtained', 'Percentage', 'Grade'][col]}</b></font>",
            cell_left if col == 1 else cell_center,
        )
    for r in range(1, len(table_data) - 1):
        if r % 2 == 0:
            ts.append(("BACKGROUND", (0, r), (-1, r), colors.HexColor("#F8FAFC")))

    marks_table.setStyle(TableStyle(ts))
    elements.append(marks_table)
    elements.append(Spacer(1, 6 * mm))

    # 4. Result & Remarks Box
    result_color = PASS_GREEN if summary["result"] == "PASS" else FAIL_RED
    remarks = (data.get("remarks") or "Keep up the consistent effort.").strip()
    issue_date = (data.get("issue_date") or date.today().strftime("%d-%m-%Y")).strip()

    summary_rows = [
        [
            Paragraph(
                f"<b>Result:</b> <font color='{result_color.hexval()}'><b>{summary['result']}</b></font>",
                value_style,
            ),
            Paragraph(f"<b>Issue Date:</b> {issue_date}", value_style),
        ],
        [
            Paragraph(f"<b>Remarks:</b> {remarks}", value_style),
            Paragraph("", value_style),
        ],
    ]
    summary_table = Table(summary_rows, colWidths=[118 * mm, 60 * mm])
    summary_table.setStyle(
        TableStyle(
            [
                ("SPAN", (0, 1), (1, 1)),
                ("BOX", (0, 0), (-1, -1), 0.7, BORDER),
                ("BACKGROUND", (0, 0), (-1, -1), LIGHT_BG),
                ("LEFTPADDING", (0, 0), (-1, -1), 8),
                ("RIGHTPADDING", (0, 0), (-1, -1), 8),
                ("TOPPADDING", (0, 0), (-1, -1), 6),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    elements.append(summary_table)
    elements.append(Spacer(1, 18 * mm))

    # 5. Signature Lines
    sig_table = Table(
        [
            ["_______________________", "_______________________"],
            [
                Paragraph("Class Teacher", cell_center),
                Paragraph("Principal / Head of Institute", cell_center),
            ],
        ],
        colWidths=[89 * mm, 89 * mm],
    )
    sig_table.setStyle(
        TableStyle(
            [
                ("ALIGN", (0, 0), (-1, -1), "CENTER"),
                ("TOPPADDING", (0, 0), (-1, -1), 3),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
            ]
        )
    )
    elements.append(sig_table)

    doc.build(elements)
    return output_path
