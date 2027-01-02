"use client";

import { format } from "date-fns";
import { apiFetch } from "@/lib/api";
import type { MonthDayInfo } from "../calendar-utils";
import { formatMonthLabel } from "../calendar-utils";
import type { MonthlyRegisterReportData } from "./monthly-register-excel";
import { buildMonthlyRegisterHtml } from "./monthly-register-html";
import {
  buildEligibilityReportHtml,
  type EligibilityReportData,
} from "./eligibility-report-html";

export function downloadUint8Array(
  bytes: Uint8Array,
  filename: string,
  mimeType: string
) {
  const blob = new Blob([bytes as unknown as BlobPart], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function buildMonthlyRegisterPayload(params: {
  schoolName: string;
  schoolLogo?: string | null;
  sessionYear: string;
  className: string;
  section: string;
  currentYearMonth: string;
  days: MonthDayInfo[];
  students: Array<{
    id: string;
    rollNumber?: string | number | null;
    rollNo?: string | number | null;
    admissionNo?: string | null;
    name: string;
  }>;
  attendanceMap: Map<string, string>;
  generatedBy?: string;
}): MonthlyRegisterReportData {
  const {
    schoolName,
    schoolLogo,
    sessionYear,
    className,
    section,
    currentYearMonth,
    days,
    students,
    attendanceMap,
    generatedBy = "Admin",
  } = params;

  const dayNames = days.map((d) => d.dayOfWeek);
  const isSunday = days.map((d) => d.isSunday);
  const workingDaysCount = days.filter((d) => d.isWorkingDay).length;
  const holidaysCount = days.filter((d) => d.isHoliday || d.isSunday).length;

  const toCode = (st?: string) => {
    switch (st) {
      case "present":
        return "P";
      case "absent":
        return "A";
      case "late":
        return "L";
      case "half_day":
      case "halfDay":
        return "H";
      case "leave":
        return "LV";
      default:
        return "—";
    }
  };

  const rows = students.map((s) => {
    const dayMap: Record<number, string> = {};
    let presentCount = 0;
    let absentCount = 0;
    let lateCount = 0;
    let halfDayCount = 0;
    let markedWorking = 0;

    for (const d of days) {
      if (d.isHoliday || d.isSunday) {
        dayMap[d.dayOfMonth] = "•";
        continue;
      }
      const st = attendanceMap.get(`${s.id}_${d.date}`);
      const code = toCode(st);
      dayMap[d.dayOfMonth] = code;
      if (st) markedWorking++;
      if (st === "present") presentCount++;
      else if (st === "absent") absentCount++;
      else if (st === "late") lateCount++;
      else if (st === "half_day" || st === "halfDay") halfDayCount++;
    }

    const denom = markedWorking > 0 ? markedWorking : workingDaysCount;
    const effectivePresent = presentCount + lateCount + halfDayCount * 0.5;
    const percentage =
      denom > 0 ? Math.round((effectivePresent / denom) * 1000) / 10 : 0;

    return {
      id: s.id,
      rollNumber: String(s.rollNumber ?? s.rollNo ?? "-"),
      admissionNo: String(s.admissionNo || "-"),
      studentName: s.name,
      days: dayMap,
      presentCount,
      absentCount,
      lateCount,
      halfDayCount,
      workingDays: workingDaysCount,
      percentage,
    };
  });

  return {
    school: { name: schoolName || "School", logo: schoolLogo || null },
    sessionYear: sessionYear || "2026-27",
    className: `${className}${section ? ` - ${section}` : ""}`,
    month: currentYearMonth,
    monthFormatted: formatMonthLabel(currentYearMonth),
    daysInMonth: days.length,
    dayNames,
    isSunday,
    stats: {
      workingDays: workingDaysCount,
      holidays: holidaysCount,
      totalStudents: students.length,
    },
    rows,
    generatedDateFormatted: format(new Date(), "dd MMM yyyy, hh:mm a"),
    generatedBy,
  };
}

export async function exportMonthlyRegisterExcelFile(
  data: MonthlyRegisterReportData,
  filename: string
) {
  const { generateMonthlyRegisterExcel } = await import("./monthly-register-excel");
  const bytes = await generateMonthlyRegisterExcel(data);
  downloadUint8Array(
    bytes,
    filename,
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );
}

async function renderHtmlToPdfClient(
  html: string,
  filename: string,
  orientation: "landscape" | "portrait"
) {
  const captureWidth = orientation === "landscape" ? 1123 : 794;
  const captureHeight = orientation === "landscape" ? 794 : 1123;

  const iframe = document.createElement("iframe");
  Object.assign(iframe.style, {
    position: "fixed",
    left: "-9999px",
    top: "0",
    width: `${captureWidth}px`,
    height: `${captureHeight}px`,
    border: "0",
    opacity: "0",
    pointerEvents: "none",
  });
  document.body.appendChild(iframe);

  try {
    const doc = iframe.contentDocument;
    if (!doc) throw new Error("Unable to initialize PDF frame");
    doc.open();
    doc.write(html);
    doc.close();

    if (doc.fonts?.ready) {
      await doc.fonts.ready.catch(() => {});
    }
    await new Promise((r) => setTimeout(r, 300));

    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
      import("html2canvas"),
      import("jspdf"),
    ]);

    const target = doc.body || doc.documentElement;
    const canvas = await html2canvas(target, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      width: captureWidth,
      windowWidth: captureWidth,
    });

    const a4WidthMM = orientation === "landscape" ? 297 : 210;
    const a4HeightMM = orientation === "landscape" ? 210 : 297;
    const pdf = new jsPDF({
      orientation,
      unit: "mm",
      format: "a4",
      compress: true,
    });

    const pagePixelHeight = Math.floor((canvas.width * a4HeightMM) / a4WidthMM);
    const totalPages = Math.max(1, Math.ceil(canvas.height / pagePixelHeight));

    for (let page = 0; page < totalPages; page++) {
      const sliceY = page * pagePixelHeight;
      const sliceHeight = Math.min(pagePixelHeight, canvas.height - sliceY);
      const sliceCanvas = document.createElement("canvas");
      sliceCanvas.width = canvas.width;
      sliceCanvas.height = sliceHeight;
      const ctx = sliceCanvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
        ctx.drawImage(canvas, 0, sliceY, canvas.width, sliceHeight, 0, 0, canvas.width, sliceHeight);
      }
      const imgData = sliceCanvas.toDataURL("image/jpeg", 0.96);
      const imgHeightMM = (sliceHeight * a4WidthMM) / canvas.width;
      if (page > 0) pdf.addPage();
      pdf.addImage(imgData, "JPEG", 0, 0, a4WidthMM, imgHeightMM, undefined, "FAST");
    }

    const safeFilename = filename.replace(/[/\\?%*:|"<>]/g, "_");
    pdf.save(safeFilename);
  } finally {
    if (iframe.parentNode) {
      iframe.parentNode.removeChild(iframe);
    }
  }
}

export async function downloadHtmlTemplateAsPdf(
  html: string,
  filename: string,
  orientation: "landscape" | "portrait"
) {
  try {
    const res = await apiFetch("/api/attendance/pdf", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        html,
        filename,
        landscape: orientation === "landscape",
      }),
    });
    if (res.ok) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      return;
    }
  } catch {
    // Fall back to client-side PDF rendering below
  }

  await renderHtmlToPdfClient(html, filename, orientation);
}

export async function resolveSchoolLogoDataUri(logo?: string | null): Promise<string | undefined> {
  if (logo && logo.startsWith("data:image/")) return logo;
  const candidates = logo ? [logo, "/default-school-logo.png"] : ["/default-school-logo.png"];
  for (const url of candidates) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const blob = await res.blob();
      const dataUri = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(typeof reader.result === "string" ? reader.result : "");
        reader.onerror = () => resolve("");
        reader.readAsDataURL(blob);
      });
      if (dataUri) return dataUri;
    } catch {
      // try next fallback
    }
  }
  return undefined;
}

export async function exportMonthlyRegisterPdfFile(
  data: MonthlyRegisterReportData,
  filename: string
) {
  const logoUri = await resolveSchoolLogoDataUri(data.school.logo);
  const html = buildMonthlyRegisterHtml({
    ...data,
    school: { ...data.school, logo: logoUri || data.school.logo },
  });
  await downloadHtmlTemplateAsPdf(html, filename, "landscape");
}

export async function exportEligibilityExcelFile(
  data: EligibilityReportData,
  filename: string
) {
  const { generateEligibilityExcel } = await import("./eligibility-report-excel");
  const bytes = await generateEligibilityExcel(data);
  downloadUint8Array(
    bytes,
    filename,
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );
}

export async function exportEligibilityPdfFile(
  data: EligibilityReportData,
  filename: string
) {
  const logoUri = await resolveSchoolLogoDataUri(data.school.logo);
  const html = buildEligibilityReportHtml({
    ...data,
    school: { ...data.school, logo: logoUri || data.school.logo },
  });
  await downloadHtmlTemplateAsPdf(html, filename, "portrait");
}

async function exportStyledTabularExcel(params: {
  sheetName: string;
  schoolName: string;
  subtitle: string;
  meta: string;
  headers: string[];
  widths: number[];
  rows: Array<Array<string | number>>;
  filename: string;
}) {
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(params.sheetName, {
    views: [{ showGridLines: true }],
    pageSetup: { orientation: "landscape", fitToPage: true, fitToWidth: 1, paperSize: 9 },
  });

  ws.columns = params.widths.map((w) => ({ width: w }));
  const lastCol = ws.getColumn(params.headers.length).letter;

  ws.mergeCells(`A1:${lastCol}1`);
  const r1 = ws.getCell("A1");
  r1.value = params.schoolName;
  r1.font = { name: "Arial", size: 15, bold: true, color: { argb: "FF0F172A" } };
  r1.alignment = { horizontal: "center", vertical: "middle" };
  ws.getRow(1).height = 26;

  ws.mergeCells(`A2:${lastCol}2`);
  const r2 = ws.getCell("A2");
  r2.value = params.subtitle;
  r2.font = { name: "Arial", size: 11, bold: true, color: { argb: "FF00875A" } };
  r2.alignment = { horizontal: "center", vertical: "middle" };
  ws.getRow(2).height = 20;

  ws.mergeCells(`A3:${lastCol}3`);
  const r3 = ws.getCell("A3");
  r3.value = params.meta;
  r3.font = { name: "Arial", size: 9.5, italic: true, color: { argb: "FF64748B" } };
  r3.alignment = { horizontal: "center", vertical: "middle" };
  ws.getRow(3).height = 18;

  ws.addRow([]);

  const hdrRow = ws.addRow(params.headers);
  hdrRow.height = 24;
  hdrRow.eachCell((cell) => {
    cell.font = { name: "Arial", size: 10, bold: true, color: { argb: "FF334155" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF1F5F9" } };
    cell.alignment = { horizontal: "center", vertical: "middle" };
    cell.border = {
      top: { style: "thin", color: { argb: "FFCBD5E1" } },
      bottom: { style: "thin", color: { argb: "FFCBD5E1" } },
      left: { style: "thin", color: { argb: "FFCBD5E1" } },
      right: { style: "thin", color: { argb: "FFCBD5E1" } },
    };
  });

  params.rows.forEach((vals, idx) => {
    const row = ws.addRow(vals);
    row.height = 20;
    row.eachCell((cell) => {
      cell.font = { name: "Arial", size: 9.5, color: { argb: "FF0F172A" } };
      if (idx % 2 === 1) {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF8FAFC" } };
      }
      cell.border = {
        bottom: { style: "thin", color: { argb: "FFE2E8F0" } },
        left: { style: "thin", color: { argb: "FFE2E8F0" } },
        right: { style: "thin", color: { argb: "FFE2E8F0" } },
      };
    });
  });

  const buf = await wb.xlsx.writeBuffer();
  downloadUint8Array(
    new Uint8Array(buf as ArrayBuffer),
    params.filename,
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );
}

export async function exportUdiseExcelFile(params: {
  schoolName: string;
  from: string;
  to: string;
  boys: number;
  girls: number;
  rows: Array<Array<string | number>>;
  filename: string;
}) {
  return exportStyledTabularExcel({
    sheetName: "UDISE+ Attendance",
    schoolName: params.schoolName,
    subtitle: "UDISE+ ATTENDANCE SUBMISSION REPORT",
    meta: `Period: ${params.from} to ${params.to}  •  Total Students: ${params.rows.length} (Boys: ${params.boys}, Girls: ${params.girls})`,
    headers: [
      "Admission No",
      "Student Name",
      "Class",
      "Gender",
      "Religion",
      "Social Category",
      "RTE",
      "Instructional Days",
      "Present Days",
      "Attendance %",
    ],
    widths: [16, 26, 16, 10, 14, 16, 8, 18, 14, 14],
    rows: params.rows,
    filename: params.filename,
  });
}

export async function exportRawAttendanceExcelFile(params: {
  schoolName: string;
  from: string;
  to: string;
  rows: Array<Array<string | number>>;
  filename: string;
}) {
  return exportStyledTabularExcel({
    sheetName: "Raw Attendance",
    schoolName: params.schoolName,
    subtitle: "RAW ATTENDANCE EXPORT",
    meta: `Period: ${params.from} to ${params.to}  •  Total Records: ${params.rows.length}`,
    headers: ["Date", "Admission No", "Roll No", "Student Name", "Class", "Status", "Remarks"],
    widths: [14, 16, 10, 26, 16, 14, 28],
    rows: params.rows,
    filename: params.filename,
  });
}
