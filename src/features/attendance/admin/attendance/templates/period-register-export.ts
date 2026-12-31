import { downloadHtmlTemplateAsPdf, resolveSchoolLogoDataUri, downloadUint8Array } from "./export-helpers";
import {
  lessonMark,
  codes,
  labels,
  rate,
  summaryHeaders,
  summaryCounts,
  subjectName,
  type Register,
  type Totals,
} from "../period-register";

const headers = ["Attendance", ...summaryHeaders];
const totals = (t: Totals) => [rate(t), ...summaryCounts(t)];
const legend =
  "P present · A absent · L late · LV leave · — unmarked. Attended / marked includes late. Leave and unmarked periods are excluded. A dot indicates pending marks.";
const escape = (value: unknown) =>
  String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

interface ReportOptions {
  school: string;
  logo?: string | null;
  session?: string;
  classLabel: string;
  month: string;
  monthLabel: string;
  period: string;
  summary: boolean;
}

export async function exportPeriodRegister(report: Register, type: "PDF" | "Excel", options: ReportOptions) {
  const { school, session, classLabel, month, monthLabel, period, summary } = options;
  const { subject } = report;
  if (!subject) throw new Error("Select a subject before exporting.");
  const kind = summary ? "summary" : "register";
  const file = ["period", kind, classLabel, month, subject, period && "P" + period]
    .filter(Boolean)
    .join("-")
    .replace(/[^\p{L}\p{N}_-]+/gu, "-");
  const title = [
    school,
    "Period " + kind,
    session,
    classLabel,
    monthLabel,
    "Subject: " + subject,
    "Period: " + (period || "All"),
  ]
    .filter(Boolean)
    .join(" · ");
  const uri = await resolveSchoolLogoDataUri(options.logo);
  const logo = uri && /^data:image\/(png|jpeg|gif|webp);base64,[a-z0-9+/=]+$/i.test(uri) ? uri : "";
  const signatures = "Class teacher ____________________                 Principal ____________________";
  const students = [
    ["Roll", "Student", ...headers],
    ...report.rows.map((r) => [r.student.rollNumber, r.student.name, ...totals(r.totals)]),
    ["", "Total", ...totals(report.total)],
  ];
  const grid = (start: number, end: number) => [
    ["Roll", "Student", ...report.columns.slice(start, end).map((d) => d.date.slice(-2))],
    ...report.rows.map((r) => [
      r.student.rollNumber,
      r.student.name,
      ...r.cells.slice(start, end).map((c) => {
        if (type !== "PDF" || c.day.selected.length < 2) return c.text;
        return [
          c.text,
          ...c.day.selected.map((l) => "P" + l.periodNumber + ": " + codes[lessonMark(c.entry, l) ?? "pending"]),
        ].join("\n");
      }),
    ]),
  ];

  if (type === "PDF") {
    const table = (rows: (string | number)[][]) =>
      "<table>" +
      rows
        .map(
          (row, i) =>
            (i ? "" : "<thead>") +
            "<tr>" +
            row.map((v) => `<td>${escape(v)}</td>`).join("") +
            "</tr>" +
            (i ? "" : "</thead>"),
        )
        .join("") +
      "</table>";
    const pages: string[] = [];
    if (!summary)
      for (let i = 0; i < report.columns.length; i += 12) {
        const schedule = report.columns
          .slice(i, i + 12)
          .filter((d) => d.selected.length)
          .map((d) => [d.date, d.selected.map((l) => "P" + l.periodNumber + " " + subjectName(l)).join(" · ")]);
        pages.push(
          table(grid(i, i + 12)) +
            (schedule.length ? "<h3>Periods by date</h3>" + table([["Date", "Subject"], ...schedule]) : ""),
        );
      }
    pages.push(table(students));
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>
      body{font:11px Arial,sans-serif;color:#172033;padding:12px}section+section{break-before:page}
      h2{font-size:16px;overflow-wrap:anywhere}img{height:34px;vertical-align:middle;margin-right:10px}footer{margin-top:36px;white-space:pre;break-inside:avoid}h3{break-after:avoid}p{color:#475569}table{width:100%;border-collapse:collapse}
      tr{break-inside:avoid}td{white-space:pre-line;border:1px solid #cbd5e1;padding:6px;text-align:center;overflow-wrap:anywhere}
      td:nth-child(2){text-align:left;overflow-wrap:anywhere}
      thead{background:#e2f6f2;font-weight:bold}tbody tr:nth-child(even){background:#f8fafc}
    </style></head><body>${pages.map((page) => `<section><h2>${logo ? '<img src="' + logo + '">' : ""}${escape(title)}</h2><p>${legend}</p>${page}<footer>${signatures}</footer></section>`).join("")}</body></html>`;
    return downloadHtmlTemplateAsPdf(html, file + ".pdf", "landscape");
  }

  const { default: ExcelJS } = await import("exceljs");
  const book = new ExcelJS.Workbook();
  const extension = (["png", "jpeg", "gif"] as const).find((ext) => logo.startsWith("data:image/" + ext + ";"));
  const image = extension ? book.addImage({ base64: logo, extension }) : undefined;
  const add = (name: string, rows: (string | number)[][]) => {
    const sheet = book.addWorksheet(name, {
      views: [{ state: "frozen", ySplit: 3, xSplit: 2 }],
    });
    const width = Math.max(6, rows[0].length);
    sheet.pageSetup = {
      orientation: "landscape",
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      printTitlesRow: "1:3",
    };
    sheet.headerFooter.oddFooter = "&LClass teacher ______________&RPrincipal ______________";
    sheet.addRow([title]);
    sheet.addRow([legend]);
    sheet.mergeCells(1, 1, 1, width);
    sheet.mergeCells(2, 1, 2, width);
    if (image !== undefined) sheet.addImage(image, { tl: { col: 0, row: 0 }, ext: { width: 36, height: 36 } });
    sheet.getCell("A1").alignment = { wrapText: true, vertical: "middle", indent: image === undefined ? 0 : 6 };
    sheet.getCell("A1").font = { bold: true, size: 12 };
    sheet.getRow(1).height = 50;
    sheet.getRow(2).alignment = { wrapText: true };
    sheet.getRow(2).height = 46;
    sheet.addRows(rows);
    sheet.columns.forEach((col, i) => {
      col.width = i === 1 ? 28 : 15;
    });
    sheet.getRow(3).eachCell((cell) => {
      cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0F766E" } };
    });
    return sheet;
  };
  if (!summary) add("Register", grid(0, report.columns.length));
  add("Students", students);
  if (!summary) {
    const details = add("Lessons", [["Roll", "Student", "Date", "Period", "Subject", "Teacher", "Time", "Mark"]]);
    for (const { student, cells } of report.rows)
      for (const c of cells) {
        for (const l of c.day.selected) {
          const mark = lessonMark(c.entry, l);
          details.addRow([
            student.rollNumber,
            student.name,
            c.day.date,
            l.periodNumber,
            subjectName(l),
            l.teacherName,
            [l.startTime, l.endTime].filter(Boolean).join("–"),
            mark ? labels[mark] : "Unmarked",
          ]);
        }
      }
  }
  downloadUint8Array(
    new Uint8Array(await book.xlsx.writeBuffer()),
    file + ".xlsx",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  );
}
