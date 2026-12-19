"""Desktop GUI for generating standard school/institute progress report PDFs."""

from __future__ import annotations

import os
import re
import tkinter as tk
from datetime import date
from tkinter import filedialog, messagebox, ttk

from pdf_generator import generate_marksheet_pdf, summarize_subjects

APP_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_OUT_DIR = os.path.join(APP_DIR, "output")


class MarksheetApp:
    """Tkinter application for editing and exporting student progress reports."""

    def __init__(self, root: tk.Tk) -> None:
        self.root = root
        self.root.title("School Progress Report & Marksheet Generator")
        self.root.geometry("940x720")
        self.root.minsize(860, 660)

        self.logo_path = tk.StringVar()
        self.subjects: list[dict[str, float | str]] = [
            {"name": "English", "max_marks": 100.0, "obtained_marks": 82.0},
            {"name": "Mathematics", "max_marks": 100.0, "obtained_marks": 78.0},
            {"name": "Science", "max_marks": 100.0, "obtained_marks": 85.0},
            {"name": "Social Studies", "max_marks": 100.0, "obtained_marks": 74.0},
            {"name": "Computer Basics", "max_marks": 100.0, "obtained_marks": 91.0},
        ]

        self._build_ui()
        self._refresh_subjects_table()

    def _build_ui(self) -> None:
        container = ttk.Frame(self.root, padding=14)
        container.pack(fill=tk.BOTH, expand=True)

        # Institution Frame
        inst_frame = ttk.LabelFrame(container, text="Institution & Exam Details", padding=10)
        inst_frame.pack(fill=tk.X, pady=(0, 10))
        inst_frame.columnconfigure(1, weight=1)
        inst_frame.columnconfigure(3, weight=1)

        self.inst_name = self._add_field(inst_frame, "Institute Name:", 0, 0, "Savvy Mother School")
        self.inst_addr = self._add_field(inst_frame, "Address / Subtitle:", 0, 2, "Academic Excellence Center")
        self.exam_title = self._add_field(inst_frame, "Exam Title:", 1, 0, "Annual Progress Report")
        self.session = self._add_field(inst_frame, "Session:", 1, 2, "2025-26")

        ttk.Label(inst_frame, text="Logo (Optional):").grid(row=2, column=0, sticky=tk.W, pady=4, padx=(0, 6))
        logo_box = ttk.Frame(inst_frame)
        logo_box.grid(row=2, column=1, columnspan=3, sticky=tk.EW, pady=4)
        ttk.Entry(logo_box, textvariable=self.logo_path, state="readonly").pack(side=tk.LEFT, fill=tk.X, expand=True)
        ttk.Button(logo_box, text="Browse...", command=self._browse_logo).pack(side=tk.LEFT, padx=(6, 0))
        ttk.Button(logo_box, text="Clear", command=lambda: self.logo_path.set("")).pack(side=tk.LEFT, padx=(4, 0))

        # Student Frame
        stu_frame = ttk.LabelFrame(container, text="Student Details", padding=10)
        stu_frame.pack(fill=tk.X, pady=(0, 10))
        stu_frame.columnconfigure(1, weight=1)
        stu_frame.columnconfigure(3, weight=1)

        self.student_name = self._add_field(stu_frame, "Student Name:", 0, 0, "")
        self.roll_no = self._add_field(stu_frame, "Roll / ID No.:", 0, 2, "")
        self.class_name = self._add_field(stu_frame, "Class / Course:", 1, 0, "")
        self.dob = self._add_field(stu_frame, "Date of Birth:", 1, 2, "")
        self.guardian_name = self._add_field(stu_frame, "Father / Guardian:", 2, 0, "")
        self.attendance = self._add_field(stu_frame, "Attendance:", 2, 2, "")
        self.remarks = self._add_field(stu_frame, "Remarks:", 3, 0, "Good progress.")
        self.issue_date = self._add_field(stu_frame, "Issue Date:", 3, 2, date.today().strftime("%d-%m-%Y"))

        # Subjects Frame
        subj_frame = ttk.LabelFrame(container, text="Subjects & Marks", padding=10)
        subj_frame.pack(fill=tk.BOTH, expand=True, pady=(0, 10))

        entry_row = ttk.Frame(subj_frame)
        entry_row.pack(fill=tk.X, pady=(0, 8))

        ttk.Label(entry_row, text="Subject:").pack(side=tk.LEFT, padx=(0, 4))
        self.subj_name_var = tk.StringVar()
        ttk.Entry(entry_row, textvariable=self.subj_name_var, width=28).pack(side=tk.LEFT, padx=(0, 10))

        ttk.Label(entry_row, text="Max Marks:").pack(side=tk.LEFT, padx=(0, 4))
        self.subj_max_var = tk.StringVar(value="100")
        ttk.Entry(entry_row, textvariable=self.subj_max_var, width=8).pack(side=tk.LEFT, padx=(0, 10))

        ttk.Label(entry_row, text="Obtained:").pack(side=tk.LEFT, padx=(0, 4))
        self.subj_obt_var = tk.StringVar()
        ttk.Entry(entry_row, textvariable=self.subj_obt_var, width=8).pack(side=tk.LEFT, padx=(0, 10))

        ttk.Button(entry_row, text="Add / Update", command=self._add_or_update_subject).pack(side=tk.LEFT, padx=(0, 6))
        ttk.Button(entry_row, text="Remove Selected", command=self._remove_selected_subject).pack(side=tk.LEFT)

        columns = ("sno", "subject", "max", "obtained", "pct", "grade")
        self.tree = ttk.Treeview(subj_frame, columns=columns, show="headings", height=8)
        for col, text, w, anchor in [
            ("sno", "S.No.", 55, tk.CENTER),
            ("subject", "Subject", 320, tk.W),
            ("max", "Max Marks", 100, tk.CENTER),
            ("obtained", "Obtained", 100, tk.CENTER),
            ("pct", "Percentage", 100, tk.CENTER),
            ("grade", "Grade", 80, tk.CENTER),
        ]:
            self.tree.heading(col, text=text)
            self.tree.column(col, width=w, anchor=anchor)
        self.tree.pack(fill=tk.BOTH, expand=True)
        self.tree.bind("<<TreeviewSelect>>", self._on_select_subject)

        # Summary & Actions Bar
        bottom_bar = ttk.Frame(container)
        bottom_bar.pack(fill=tk.X)

        self.summary_var = tk.StringVar(value="Total: 0 / 0 | 0.0% | Grade: -")
        ttk.Label(bottom_bar, textvariable=self.summary_var, font=("Segoe UI", 10, "bold")).pack(
            side=tk.LEFT, pady=4
        )

        ttk.Button(bottom_bar, text="Generate PDF", command=self._generate_pdf).pack(side=tk.RIGHT, padx=(6, 0))
        ttk.Button(bottom_bar, text="Clear Student Fields", command=self._clear_student).pack(side=tk.RIGHT)

    def _add_field(
        self, parent: ttk.Frame, label: str, row: int, col: int, default: str
    ) -> tk.StringVar:
        ttk.Label(parent, text=label).grid(row=row, column=col, sticky=tk.W, pady=4, padx=(0, 6))
        var = tk.StringVar(value=default)
        ttk.Entry(parent, textvariable=var).grid(row=row, column=col + 1, sticky=tk.EW, pady=4, padx=(0, 14))
        return var

    def _browse_logo(self) -> None:
        path = filedialog.askopenfilename(
            title="Select Institution Logo",
            filetypes=[("Image files", "*.png *.jpg *.jpeg *.bmp"), ("All files", "*.*")],
        )
        if path:
            self.logo_path.set(path)

    def _on_select_subject(self, _event: tk.Event) -> None:
        selected = self.tree.selection()
        if not selected:
            return
        idx = int(selected[0])
        item = self.subjects[idx]
        self.subj_name_var.set(str(item["name"]))
        self.subj_max_var.set(f"{item['max_marks']:g}")
        self.subj_obt_var.set(f"{item['obtained_marks']:g}")

    def _add_or_update_subject(self) -> None:
        name = self.subj_name_var.get().strip()
        if not name:
            messagebox.showwarning("Missing Subject", "Please enter a subject name.")
            return
        try:
            max_m = float(self.subj_max_var.get())
            obt_m = float(self.subj_obt_var.get())
        except ValueError:
            messagebox.showwarning("Invalid Marks", "Max Marks and Obtained Marks must be numbers.")
            return
        if max_m <= 0 or obt_m < 0 or obt_m > max_m:
            messagebox.showwarning("Invalid Marks", f"Obtained marks must be between 0 and {max_m:g}.")
            return

        selected = self.tree.selection()
        if selected:
            idx = int(selected[0])
            self.subjects[idx] = {"name": name, "max_marks": max_m, "obtained_marks": obt_m}
        else:
            self.subjects.append({"name": name, "max_marks": max_m, "obtained_marks": obt_m})

        self.subj_name_var.set("")
        self.subj_obt_var.set("")
        self.tree.selection_remove(self.tree.selection())
        self._refresh_subjects_table()

    def _remove_selected_subject(self) -> None:
        selected = self.tree.selection()
        if not selected:
            return
        idx = int(selected[0])
        del self.subjects[idx]
        self.subj_name_var.set("")
        self.subj_obt_var.set("")
        self._refresh_subjects_table()

    def _refresh_subjects_table(self) -> None:
        for item_id in self.tree.get_children():
            self.tree.delete(item_id)

        if not self.subjects:
            self.summary_var.set("No subjects added.")
            return

        summary = summarize_subjects(self.subjects)
        for idx, row in enumerate(summary["rows"]):
            self.tree.insert(
                "",
                tk.END,
                iid=str(idx),
                values=(
                    idx + 1,
                    row["name"],
                    f"{row['max_marks']:g}",
                    f"{row['obtained_marks']:g}",
                    f"{row['percentage']:.1f}%",
                    row["grade"],
                ),
            )

        self.summary_var.set(
            f"Total: {summary['total_obtained']:g} / {summary['total_max']:g} | "
            f"{summary['overall_percentage']:.1f}% | "
            f"Grade: {summary['overall_grade']} | "
            f"Result: {summary['result']}"
        )

    def _clear_student(self) -> None:
        for var in (self.student_name, self.roll_no, self.class_name, self.dob, self.guardian_name, self.attendance):
            var.set("")
        self.remarks.set("Good progress.")

    def _generate_pdf(self) -> None:
        if not self.subjects:
            messagebox.showwarning("No Subjects", "Please add at least one subject.")
            return

        raw_name = self.student_name.get().strip() or "student"
        safe_name = re.sub(r"[^A-Za-z0-9_-]+", "_", raw_name).strip("_") or "student"
        os.makedirs(DEFAULT_OUT_DIR, exist_ok=True)
        default_file = f"{safe_name}_report.pdf"

        out_path = filedialog.asksaveasfilename(
            title="Save Progress Report PDF",
            initialdir=DEFAULT_OUT_DIR,
            initialfile=default_file,
            defaultextension=".pdf",
            filetypes=[("PDF files", "*.pdf")],
        )
        if not out_path:
            return

        payload = {
            "institute_name": self.inst_name.get(),
            "institute_address": self.inst_addr.get(),
            "exam_title": self.exam_title.get(),
            "session": self.session.get(),
            "logo_path": self.logo_path.get(),
            "student_name": self.student_name.get(),
            "roll_no": self.roll_no.get(),
            "class_name": self.class_name.get(),
            "dob": self.dob.get(),
            "guardian_name": self.guardian_name.get(),
            "attendance": self.attendance.get(),
            "remarks": self.remarks.get(),
            "issue_date": self.issue_date.get(),
            "subjects": self.subjects,
        }

        try:
            saved = generate_marksheet_pdf(payload, out_path)
        except Exception as exc:
            messagebox.showerror("Error", f"Could not generate PDF:\n{exc}")
            return

        if messagebox.askyesno("PDF Saved", f"Saved to:\n{saved}\n\nOpen the PDF now?"):
            os.startfile(saved)


def main() -> None:
    root = tk.Tk()
    MarksheetApp(root)
    root.mainloop()


if __name__ == "__main__":
    main()
