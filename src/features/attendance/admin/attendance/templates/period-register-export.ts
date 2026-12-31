import { downloadHtmlTemplateAsPdf, downloadUint8Array } from "./export-helpers";
import { labels, rate, subjectName, type Register, type Totals } from "../period-register";

const headers = ["Attendance", "Attended", "Late", "Absent", "Leave", "Unmarked"];
const totals = (t: Totals) => [rate(t), t.attended, t.late, t.absent, t.leave, t.pending];
const legend = "Attended / marked. Late is included in attended. Leave, unmarked and daily entries are excluded. A dot indicates pending marks.";
const escape = (value: unknown) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

export async function exportPeriodRegister(report: Register, type: "PDF" | "Excel", title: string, month: string) {
  const file = "period-register-" + month;
  const students = [["Roll", "Student", ...headers],
    ...report.rows.map(r => [r.student.rollNumber, r.student.name, ...totals(r.totals)])];
  const subjects = [["Subject", ...headers], ...report.subjects.map(([name,t]) => [name, ...totals(t)])];
  const grid = (start: number, end: number) => [
    ["Roll", "Student", ...report.columns.slice(start,end).map(d => d.date.slice(-2))],
    ...report.rows.map(r => [r.student.rollNumber, r.student.name, ...r.cells.slice(start,end).map(c => c.text)]),
  ];

  if (type === "PDF") {
    const table = (rows: (string | number)[][]) => "<table>" + rows.map((row, i) =>
      (i ? "" : "<thead>") + "<tr>" + row.map(v => `<td>${escape(v)}</td>`).join("") + "</tr>" + (i ? "" : "</thead>")).join("") + "</table>";
    const pages: string[] = [];
    for (let i = 0; i < report.columns.length; i += 12) pages.push(table(grid(i,i+12)));
    pages.push(table(students) + (subjects.length > 1 ? "<h3>Subjects</h3>" + table(subjects) : ""));
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>
      body{font:11px Arial,sans-serif;color:#172033;padding:12px}section+section{break-before:page}
      h2{font-size:16px}p{color:#475569}table{width:100%;border-collapse:collapse}
      tr{break-inside:avoid}td{border:1px solid #cbd5e1;padding:6px;text-align:center}
      td:nth-child(2){text-align:left;max-width:170px;overflow-wrap:anywhere}
      thead{background:#e2f6f2;font-weight:bold}tbody tr:nth-child(even){background:#f8fafc}
    </style></head><body>${pages.map(page => `<section><h2>Period register · ${escape(title)}</h2><p>${legend}</p>${page}</section>`).join("")}</body></html>`;
    return downloadHtmlTemplateAsPdf(html, file + ".pdf", "landscape");
  }

  const { default: ExcelJS } = await import("exceljs");
  const book = new ExcelJS.Workbook();
  const add = (name: string, rows: (string | number)[][]) => {
    const sheet = book.addWorksheet(name, { views: [{ state: "frozen", ySplit: 3, xSplit: name === "Subjects" ? 1 : 2 }] });
    const width = rows[0].length;
    sheet.addRow([title]);
    sheet.addRow([legend]);
    sheet.mergeCells(1,1,1,width);
    sheet.mergeCells(2,1,2,width);
    sheet.getRow(2).alignment = { wrapText:true };
    sheet.getRow(2).height = 32;
    sheet.addRows(rows);
    sheet.columns.forEach((col,i) => { col.width = i === 1 || (name === "Subjects" && !i) ? 28 : 15; });
    sheet.getRow(3).eachCell(cell => {
      cell.font = { bold: true, color: {argb:"FFFFFFFF"} };
      cell.fill = { type:"pattern", pattern:"solid", fgColor:{argb:"FF0F766E"} };
    });
    return sheet;
  };
  add("Register",grid(0,report.columns.length));
  add("Students",students);
  add("Subjects",subjects);
  const details = add("Lessons",[["Roll","Student","Date","Period","Subject","Teacher","Time","Mark","Full day"]]);
  for (const { student, cells } of report.rows) for (const c of cells) {
    if (c.old) continue;
    for (const l of c.day.selected) {
      const mark = c.entry?.approvedLeave ? "leave" : c.entry?.statuses[l.periodNumber-1];
      details.addRow([student.rollNumber,student.name,c.day.date,l.periodNumber,subjectName(l),l.teacherName,
        [l.startTime,l.endTime].filter(Boolean).join("–"),mark ? labels[mark] : "Unmarked",labels[c.status]]);
    }
  }
  downloadUint8Array(new Uint8Array(await book.xlsx.writeBuffer()),file+".xlsx",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
}
