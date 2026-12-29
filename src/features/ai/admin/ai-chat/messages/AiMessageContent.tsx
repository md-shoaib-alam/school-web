"use client";

import React, { useState } from "react";
import { ShieldAlert, Info, ArrowUpRight, Maximize2, Table2, Download, FileSpreadsheet, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import type { ExportCapsuleStatus } from "../../../../attendance/admin/attendance/ExportStatusDock";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ApprovalCard,
  BarChartCard,
  ComputationBar,
  FileReportCard,
  HowToCard,
  MetricResultCard,
  ProfileCard,
  TimetableCard,
  type ShowcaseChartData,
  type ShowcaseComputationData,
  type ShowcaseFileData,
  type ShowcaseHowToData,
  type ShowcaseProfileData,
  type ShowcaseTimetableData,
} from "./ShowcaseCards";

interface CardRow {
  label: string;
  tag?: string;
  value?: string;
  tone?: "emerald" | "amber" | "rose" | "muted";
}

interface CardTable {
  columns: string[];
  rows: string[][];
}

interface CardMetric {
  label?: string;
  value: string;
  subtext?: string;
  tone?: "emerald" | "amber" | "rose" | "muted";
}

interface CardAction {
  label: string;
  route?: string;
  prompt?: string;
}

interface CardConfirmAction {
  confirmLabel: string;
  cancelLabel: string;
  confirmPrompt: string;
  cancelPrompt: string;
  tone?: "danger" | "default";
}

interface CardRestoreAction {
  logId: string;
  label: string;
}

interface StructuredCard {
  tool?: string;
  access?: string;
  summary: string;
  scope?: string;
  metric?: CardMetric;
  profile?: ShowcaseProfileData;
  computation?: ShowcaseComputationData;
  chart?: ShowcaseChartData;
  file?: ShowcaseFileData;
  timetable?: ShowcaseTimetableData;
  howto?: ShowcaseHowToData;
  rows?: CardRow[];
  table?: CardTable;
  actions?: CardAction[];
  confirmAction?: CardConfirmAction;
  restoreAction?: CardRestoreAction;
}

function safeParseCardJson(raw: string): Record<string, any> | null {
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") return parsed as Record<string, any>;
  } catch {
    try {
      const cleaned = raw
        .replace(/[\u0000-\u001F]+/g, " ")
        .replace(/,\s*([}\]])/g, "$1")
        .replace(/\}\s*\}\s*,\s*"actions"/g, '},"actions"');
      const parsed = JSON.parse(cleaned);
      if (parsed && typeof parsed === "object") return parsed as Record<string, any>;
    } catch {
      return null;
    }
  }
  return null;
}

function tryParseStructuredCard(content: string): StructuredCard | null {
  let trimmed = content.trim();
  if (trimmed.startsWith("```")) {
    trimmed = trimmed.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  }

  // Try direct parse first, then fallback to extracting any valid { ... "summary" ... } JSON object
  const candidates: string[] = [trimmed];
  const toolIdx = trimmed.lastIndexOf('{"tool"');
  if (toolIdx !== -1) {
    candidates.unshift(trimmed.slice(toolIdx));
  }
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    const sliced = trimmed.slice(firstBrace, lastBrace + 1);
    candidates.push(sliced);
    if (sliced.includes('}},"actions":')) {
      candidates.push(sliced.replace('}},"actions":', '},"actions":'));
    }
  }

  for (const candidate of candidates) {
    const parsed = safeParseCardJson(candidate) as Partial<StructuredCard> | null;
    if (!parsed) continue;
    const rawSummary =
      typeof parsed.summary === "string"
        ? parsed.summary
        : typeof (parsed as any).message === "string"
          ? (parsed as any).message
          : typeof (parsed as any).error === "string"
            ? (parsed as any).error
            : typeof (parsed as any).reply === "string"
              ? (parsed as any).reply
              : typeof (parsed as any).text === "string"
                ? (parsed as any).text
                : "";
    const hasStructuredData =
      Boolean(parsed.rows && Array.isArray(parsed.rows) && parsed.rows.length > 0) ||
      Boolean(parsed.table && Array.isArray(parsed.table.columns) && Array.isArray(parsed.table.rows)) ||
      Boolean((parsed as any).metric && typeof (parsed as any).metric.value === "string") ||
      Boolean((parsed as any).profile && typeof (parsed as any).profile.name === "string") ||
      Boolean((parsed as any).chart && Array.isArray((parsed as any).chart.bars)) ||
      Boolean((parsed as any).file && typeof (parsed as any).file.filename === "string") ||
      Boolean((parsed as any).timetable && Array.isArray((parsed as any).timetable.slots)) ||
      Boolean((parsed as any).howto && Array.isArray((parsed as any).howto.steps)) ||
      Boolean((parsed as any).confirmAction) ||
      Boolean((parsed as any).restoreAction);

    // Auto-convert any array of objects (e.g. { students: [...] }) into a UI table if no table was provided
    let autoTable: { columns: string[]; rows: string[][] } | undefined;
    if (!parsed.table) {
      const arrayEntry = Object.entries(parsed).find(
        ([k, v]) => k !== "actions" && k !== "rows" && Array.isArray(v) && v.length > 0 && typeof v[0] === "object" && v[0] !== null
      );
      if (arrayEntry) {
        const items = arrayEntry[1] as Record<string, any>[];
        const cols = Array.from(new Set(items.flatMap((it) => Object.keys(it || {})))).slice(0, 8);
        if (cols.length > 0) {
          autoTable = {
            columns: cols.map((c) => c.replace(/([A-Z])/g, " $1").replace(/[_-]+/g, " ").replace(/^\w/, (ch) => ch.toUpperCase()).trim()),
            rows: items.map((it) => cols.map((c) => (it?.[c] === null || it?.[c] === undefined ? "—" : typeof it[c] === "object" ? JSON.stringify(it[c]) : String(it[c])))),
          };
        }
      }
    }

    const isErrorPayload = typeof (parsed as any).error === "string";
    const genericRows: CardRow[] | undefined =
      !hasStructuredData && !autoTable
        ? Object.entries(parsed)
            .filter(([k, v]) => {
              if (["actions", "tool", "access", "summary", "message", "error", "reply", "text"].includes(k)) return false;
              return v !== null && v !== undefined;
            })
            .flatMap(([k, v], idx): CardRow[] => {
              const label = k.replace(/([A-Z])/g, " $1").replace(/[_-]+/g, " ").replace(/^\w/, (c) => c.toUpperCase()).trim();
              if (Array.isArray(v)) {
                return [{ label, value: v.map((x) => (typeof x === "object" ? Object.values(x || {}).join(" · ") : String(x))).join(", "), tone: isErrorPayload ? "rose" : idx === 0 ? "emerald" : "muted" }];
              }
              if (typeof v === "object") {
                return Object.entries(v as Record<string, any>)
                  .filter(([, subVal]) => subVal !== null && subVal !== undefined && typeof subVal !== "object")
                  .map(([subK, subVal], subIdx) => ({
                    label: `${label} · ${subK.replace(/([A-Z])/g, " $1").replace(/[_-]+/g, " ").replace(/^\w/, (c) => c.toUpperCase()).trim()}`,
                    value: String(subVal),
                    tone: (isErrorPayload ? "rose" : idx === 0 && subIdx === 0 ? "emerald" : "muted") as CardRow["tone"],
                  }));
              }
              return [{ label, value: String(v), tone: (isErrorPayload ? "rose" : idx === 0 ? "emerald" : "muted") as CardRow["tone"] }];
            })
        : undefined;

    if (rawSummary.trim() || hasStructuredData || autoTable || (genericRows && genericRows.length > 0)) {
      const m = (parsed as any).metric;
      return {
        tool: typeof parsed.tool === "string" ? parsed.tool : undefined,
        access: typeof parsed.access === "string" ? parsed.access : undefined,
        summary: rawSummary.trim() || (isErrorPayload ? "Something went wrong:" : "Details:"),
        scope: typeof (parsed as any).scope === "string" ? (parsed as any).scope : undefined,
        metric:
          m && typeof m.value === "string"
            ? {
                label: typeof m.label === "string" ? m.label : undefined,
                value: m.value,
                subtext: typeof m.subtext === "string" ? m.subtext : undefined,
                tone: m.tone,
              }
            : undefined,
        profile:
          (parsed as any).profile && typeof (parsed as any).profile.name === "string"
            ? ((parsed as any).profile as ShowcaseProfileData)
            : undefined,
        computation:
          (parsed as any).computation && typeof (parsed as any).computation.label === "string"
            ? ((parsed as any).computation as ShowcaseComputationData)
            : undefined,
        chart:
          (parsed as any).chart && Array.isArray((parsed as any).chart.bars)
            ? ((parsed as any).chart as ShowcaseChartData)
            : undefined,
        file:
          (parsed as any).file && typeof (parsed as any).file.filename === "string"
            ? ((parsed as any).file as ShowcaseFileData)
            : undefined,
        timetable:
          (parsed as any).timetable && Array.isArray((parsed as any).timetable.slots)
            ? ((parsed as any).timetable as ShowcaseTimetableData)
            : undefined,
        howto:
          (parsed as any).howto && Array.isArray((parsed as any).howto.steps)
            ? ((parsed as any).howto as ShowcaseHowToData)
            : undefined,
        rows:
          genericRows && genericRows.length > 0
            ? genericRows
            : Array.isArray(parsed.rows)
              ? parsed.rows.filter(
                  (r): r is CardRow => Boolean(r && typeof r.label === "string")
                )
              : undefined,
        table:
          autoTable ||
          (parsed.table &&
          Array.isArray(parsed.table.columns) &&
          Array.isArray(parsed.table.rows)
            ? {
                columns: parsed.table.columns.map(String),
                rows: parsed.table.rows.map((r) => (Array.isArray(r) ? r.map(String) : [])),
              }
            : undefined),
        actions: Array.isArray((parsed as any).actions)
          ? (parsed as any).actions
              .filter(
                (a: any): a is CardAction =>
                  Boolean(
                    a &&
                      typeof a.label === "string" &&
                      ((typeof a.route === "string" && a.route.startsWith("/")) ||
                        (typeof a.prompt === "string" && a.prompt.trim().length > 0))
                  )
              )
              .slice(0, 3)
          : undefined,
        restoreAction:
          (parsed as any).restoreAction && typeof (parsed as any).restoreAction.logId === "string"
            ? {
                logId: String((parsed as any).restoreAction.logId),
                label: String((parsed as any).restoreAction.label || "Restore"),
              }
            : undefined,
        confirmAction:
          (parsed as any).confirmAction &&
          typeof (parsed as any).confirmAction.confirmPrompt === "string" &&
          typeof (parsed as any).confirmAction.cancelPrompt === "string"
            ? {
                confirmLabel: String((parsed as any).confirmAction.confirmLabel || "Confirm"),
                cancelLabel: String((parsed as any).confirmAction.cancelLabel || "Cancel"),
                confirmPrompt: String((parsed as any).confirmAction.confirmPrompt),
                cancelPrompt: String((parsed as any).confirmAction.cancelPrompt),
                tone: (parsed as any).confirmAction.tone === "danger" ? "danger" : "default",
              }
            : undefined,
      };
    }
  }

  // Last-resort fallback: if it's malformed/truncated card JSON, still extract summary so raw JSON never leaks
  if (trimmed.startsWith("{")) {
    const m = trimmed.match(/"(?:summary|message|error|reply|text)"\s*:\s*"((?:[^"\\]|\\.)*)"/);
    if (m && m[1]?.trim()) {
      return { summary: m[1].replace(/\\"/g, '"').replace(/\\n/g, " ").trim() };
    }
  }
  return null;
}

function renderInlineBold(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <span
          key={i}
          className="rounded-md bg-muted px-1.5 py-0.5 text-[12.5px] font-medium text-foreground"
        >
          {part.slice(1, -1)}
        </span>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function toneClass(tone?: CardRow["tone"]) {
  if (tone === "amber") return "text-amber-600 dark:text-amber-400";
  if (tone === "rose") return "text-rose-600 dark:text-rose-400";
  if (tone === "muted") return "text-muted-foreground";
  return "text-emerald-600 dark:text-emerald-400";
}

function SheetTable({
  table,
  fullSize = false,
}: {
  table: CardTable;
  fullSize?: boolean;
}) {
  const rightAligned = table.columns.map((c) => isNumericPdfColumn(c));
  const pendingCols = table.columns.map((c) => /\b(pending|due|unpaid|overdue)\b/i.test(c));
  const paidCols = table.columns.map((c) => /\b(paid|collected)\b/i.test(c));

  return (
    <table className={`w-full border-collapse ${fullSize ? "text-sm" : "text-[12.5px]"}`}>
      <thead className="sticky top-0 z-10 bg-[#eef7f1] dark:bg-emerald-950/40">
        <tr>
          <th
            className={`sticky left-0 z-20 bg-[#e6f3ea] dark:bg-emerald-950/60 border-b border-r border-black/[0.06] dark:border-zinc-800 text-center font-medium text-[#4d7c61] dark:text-emerald-300/80 ${
              fullSize ? "px-3 py-2.5 w-12" : "px-2 py-2 w-9 text-[11px]"
            }`}
          >
            #
          </th>
          {table.columns.map((col, ci) => (
            <th
              key={ci}
              className={`border-b border-r last:border-r-0 border-black/[0.06] dark:border-zinc-800 font-semibold text-[#1e6b3d] dark:text-emerald-300 whitespace-nowrap ${
                rightAligned[ci] ? "text-right" : "text-left"
              } ${fullSize ? "px-4 py-2.5" : "px-3 py-2"}`}
            >
              {col}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {table.rows.map((row, ri) => (
          <tr
            key={ri}
            className="even:bg-[#f8faf9] dark:even:bg-zinc-800/30 hover:bg-[#f1f6f3] dark:hover:bg-zinc-800/60 transition-colors"
          >
            <td
              className={`sticky left-0 z-[1] bg-[#fafafa] dark:bg-zinc-900 border-b border-r border-black/[0.05] dark:border-zinc-800 text-center text-zinc-400 tabular-nums ${
                fullSize ? "px-3 py-2.5 text-xs" : "px-2 py-2 text-[11px]"
              }`}
            >
              {ri + 1}
            </td>
            {table.columns.map((_, ci) => {
              const val = row[ci] ?? "—";
              const isPendingVal = pendingCols[ci] && /[1-9]/.test(val);
              const isPaidVal = paidCols[ci] && /[1-9]/.test(val);
              return (
                <td
                  key={ci}
                  className={`border-b border-r last:border-r-0 border-black/[0.05] dark:border-zinc-800/80 whitespace-nowrap tabular-nums ${
                    rightAligned[ci] ? "text-right" : "text-left"
                  } ${
                    isPendingVal
                      ? "font-semibold text-amber-700 dark:text-amber-400"
                      : isPaidVal
                        ? "font-semibold text-emerald-700 dark:text-emerald-400"
                        : rightAligned[ci]
                          ? "font-medium text-zinc-900 dark:text-zinc-100"
                          : "text-zinc-800 dark:text-zinc-200"
                  } ${fullSize ? "px-4 py-2.5" : "px-3 py-2"}`}
                >
                  {val}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function toSafeFileName(summary: string, ext: string): string {
  const base = summary
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return `${base || "ai-report"}.${ext}`;
}

type ExportStatusCallback = (next: ExportCapsuleStatus, autoClearMs?: number) => void;

async function downloadTableAsExcel(
  table: CardTable,
  summary: string,
  onExportStatus?: ExportStatusCallback
) {
  onExportStatus?.({ state: "preparing", label: "Preparing Excel..." });
  try {
    const fileName = toSafeFileName(summary, "xlsx");
    const XLSX = await import("xlsx");
    const sheetData = [
      ["#", ...table.columns],
      ...table.rows.map((row, ri) => [
        ri + 1,
        ...table.columns.map((_, ci) => row[ci] ?? ""),
      ]),
    ];
    const ws = XLSX.utils.aoa_to_sheet(sheetData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    XLSX.writeFile(wb, fileName);
    onExportStatus?.({ state: "done", label: "Excel downloaded" }, 2400);
  } catch {
    onExportStatus?.({ state: "error", label: "Failed to download Excel" }, 3500);
  }
}

function sanitizePdfText(input: unknown): string {
  return String(input ?? "")
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .replace(/₹/g, "Rs. ")
    .replace(/[–—]/g, "-")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/·/g, " | ")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isNumericPdfColumn(header: string): boolean {
  return /\b(pending|due|paid|amount|balance|total|billed|invoice|invoices|count|marks|score|rate|fee|fees|rs\.?)\b/i.test(header);
}

async function downloadTableAsPdf(
  table: CardTable,
  summary: string,
  onExportStatus?: ExportStatusCallback,
  schoolName?: string
) {
  onExportStatus?.({ state: "preparing", label: "Preparing PDF..." });
  try {
    const fileName = toSafeFileName(summary, "pdf");
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({
      orientation: table.columns.length > 5 ? "landscape" : "portrait",
      unit: "pt",
      format: "a4",
    });
    // Exact Fee Receipt (FeeDocument.tsx) design palette
    const TEAL: [number, number, number] = [16, 121, 111];        // #10796f
    const NAVY: [number, number, number] = [18, 28, 51];          // #121c33
    const MUTED: [number, number, number] = [80, 100, 128];       // #506480
    const SECTION_BG: [number, number, number] = [239, 244, 249]; // #eff4f9
    const ZEBRA_BG: [number, number, number] = [246, 248, 251];   // #f6f8fb
    const BORDER: [number, number, number] = [201, 214, 228];     // #c9d6e4
    const ROW_BORDER: [number, number, number] = [214, 223, 235]; // #d6dfeb
    const FOOTER_MUTED: [number, number, number] = [84, 102, 131];// #546683
    const AMBER_BG: [number, number, number] = [254, 243, 199];   // #fef3c7
    const AMBER_TEXT: [number, number, number] = [146, 64, 14];   // #92400e
    const EMERALD_BG: [number, number, number] = [209, 250, 229]; // #d1fae5
    const EMERALD_TEXT: [number, number, number] = [4, 120, 87];  // #047857

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 34;
    const footerReserve = 36;
    const usableWidth = pageWidth - margin * 2;
    const cleanColumns = table.columns.map(sanitizePdfText);
    const headers = ["#", ...cleanColumns];
    const indexColW = 30;
    const otherTotalW = usableWidth - indexColW;

    const colWeights = cleanColumns.map((col) => {
      if (/name|student|teacher|subject|email|description/i.test(col)) return 1.8;
      if (/roll|invoices|count|grade|status|class|section/i.test(col)) return 0.9;
      return 1.15;
    });
    const totalWeight = colWeights.reduce((a, b) => a + b, 0) || 1;
    const colWidths = [indexColW, ...colWeights.map((w) => (w / totalWeight) * otherTotalW)];
    const colAlignRight = [false, ...cleanColumns.map(isNumericPdfColumn)];

    const sectionBarH = 22;
    const headerHeight = 24;
    const rowHeight = 21;
    const cleanSummary = sanitizePdfText(summary) || "School Report";
    const cleanSchool = sanitizePdfText(schoolName) || "School Report";
    const isPendingReport = /pending|due|defaulter|unpaid|overdue|absent/i.test(cleanSummary);
    const badgeLabel = isPendingReport ? "PENDING REPORT" : "SUMMARY REPORT";
    const generatedAt = new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const drawTopStripe = () => {
      doc.setFillColor(...TEAL);
      doc.rect(0, 0, pageWidth, 8, "F");
    };

    const drawDocumentHeader = () => {
      drawTopStripe();
      let y = 32;

      // School Title (FeeDocument h1 style)
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.setTextColor(...NAVY);
      doc.text(cleanSchool, margin, y);

      // Right-aligned Report badge pill (FeeDocument status badge style)
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      const badgeW = doc.getTextWidth(badgeLabel) + 18;
      const badgeX = pageWidth - margin - badgeW;
      doc.setFillColor(...(isPendingReport ? AMBER_BG : EMERALD_BG));
      doc.roundedRect(badgeX, y - 13, badgeW, 18, 9, 9, "F");
      doc.setTextColor(...(isPendingReport ? AMBER_TEXT : EMERALD_TEXT));
      doc.text(badgeLabel, badgeX + badgeW / 2, y - 1, { align: "center" });

      y += 14;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(...MUTED);
      doc.text(`Generated on ${generatedAt}  |  Vidya AI`, margin, y);
      y += 14;

      // Header bottom divider (#c9d6e4)
      doc.setDrawColor(...BORDER);
      doc.setLineWidth(1.5);
      doc.line(margin, y, pageWidth - margin, y);
      y += 16;

      // Two-column info strip matching FeeDocument .info
      const splitX = margin + usableWidth * 0.68;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(...MUTED);
      doc.text("REPORT SUMMARY", margin, y);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(11.5);
      doc.setTextColor(...NAVY);
      const summaryLines = doc.splitTextToSize(cleanSummary, splitX - margin - 14);
      doc.text(summaryLines, margin, y + 14);

      // Vertical divider
      const blockH = Math.max(30, summaryLines.length * 14 + 12);
      doc.setDrawColor(...BORDER);
      doc.setLineWidth(0.75);
      doc.line(splitX, y - 6, splitX, y + blockH - 6);

      // Right meta column
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(...MUTED);
      doc.text("RECORDS", splitX + 16, y);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(...NAVY);
      doc.text(`${table.rows.length} rows`, splitX + 16, y + 14);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(...MUTED);
      doc.text(`${table.columns.length} columns`, splitX + 16, y + 27);

      y += blockH + 10;
      return y;
    };

    const drawTableHeader = (yPos: number, showSectionTitle: boolean) => {
      let y = yPos;
      if (showSectionTitle) {
        // Section header strip (#eff4f9 with border #c9d6e4) matching FeeDocument h3
        doc.setFillColor(...SECTION_BG);
        doc.setDrawColor(...BORDER);
        doc.setLineWidth(0.75);
        doc.rect(margin, y, usableWidth, sectionBarH, "FD");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8);
        doc.setTextColor(...NAVY);
        doc.text("REPORT DETAILS", margin + 9, y + 14);
        y += sectionBarH;
      }

      // Column header row (#f6f8fb with uppercase #506480) matching FeeDocument th
      let x = margin;
      headers.forEach((h, i) => {
        const w = colWidths[i]!;
        doc.setFillColor(...ZEBRA_BG);
        doc.setDrawColor(...ROW_BORDER);
        doc.setLineWidth(0.5);
        doc.rect(x, y, w, headerHeight, "FD");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(7.5);
        doc.setTextColor(...MUTED);
        const label = doc.splitTextToSize(h.toUpperCase(), Math.max(12, w - 12))[0] || "";
        if (colAlignRight[i]) {
          doc.text(label, x + w - 7, y + 15, { align: "right" });
        } else {
          doc.text(label, x + 7, y + 15);
        }
        x += w;
      });
      return y + headerHeight;
    };

    let y = drawDocumentHeader();
    y = drawTableHeader(y, true);

    table.rows.forEach((row, ri) => {
      if (y + rowHeight > pageHeight - margin - footerReserve) {
        doc.addPage();
        drawTopStripe();
        y = drawTableHeader(26, false);
      }

      const isEven = ri % 2 === 1;
      let x = margin;
      headers.forEach((_, ci) => {
        const w = colWidths[ci]!;
        if (isEven) {
          doc.setFillColor(...ZEBRA_BG);
          doc.rect(x, y, w, rowHeight, "F");
        }
        doc.setDrawColor(...ROW_BORDER);
        doc.setLineWidth(0.45);
        doc.rect(x, y, w, rowHeight);

        const raw = ci === 0 ? String(ri + 1) : sanitizePdfText(row[ci - 1] ?? "-");
        const text = doc.splitTextToSize(raw, Math.max(12, w - 12))[0] || "-";

        if (ci === 0) {
          doc.setFont("helvetica", "normal");
          doc.setFontSize(7.5);
          doc.setTextColor(...MUTED);
        } else if (colAlignRight[ci]) {
          doc.setFont("helvetica", "bold");
          doc.setFontSize(8.5);
          doc.setTextColor(...NAVY);
        } else {
          doc.setFont("helvetica", "normal");
          doc.setFontSize(8.5);
          doc.setTextColor(...NAVY);
        }

        if (colAlignRight[ci]) {
          doc.text(text, x + w - 7, y + 13.5, { align: "right" });
        } else {
          doc.text(text, x + 7, y + 13.5);
        }
        x += w;
      });
      y += rowHeight;
    });

    // Teal-accented total/summary footer box on last page (matching FeeDocument footer .total)
    const summaryMatch = cleanSummary.match(/Total:\s*(Rs\.\s*[\d,.]+)/i);
    if (summaryMatch) {
      const boxW = Math.min(240, usableWidth * 0.45);
      const boxH = 54;
      if (y + boxH + 16 > pageHeight - footerReserve) {
        doc.addPage();
        drawTopStripe();
        y = 32;
      } else {
        y += 14;
      }
      const boxX = pageWidth - margin - boxW;
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(...BORDER);
      doc.setLineWidth(0.75);
      doc.roundedRect(boxX, y, boxW, boxH, 6, 6, "FD");
      doc.setFillColor(...TEAL);
      doc.rect(boxX, y, boxW, 3, "F");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(...TEAL);
      doc.text("TOTAL OUTSTANDING", boxX + 12, y + 18);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.setTextColor(...NAVY);
      doc.text(summaryMatch[1]!, boxX + 12, y + 38);
    }

    // Consistent page footer with Page X of Y
    const pageCount = doc.getNumberOfPages();
    for (let p = 1; p <= pageCount; p++) {
      doc.setPage(p);
      doc.setDrawColor(...BORDER);
      doc.setLineWidth(0.5);
      doc.line(margin, pageHeight - 32, pageWidth - margin, pageHeight - 32);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(...FOOTER_MUTED);
      doc.text(
        `${cleanSchool}  |  Generated from authorized school records`,
        margin,
        pageHeight - 19
      );
      doc.text(`Page ${p} of ${pageCount}`, pageWidth - margin, pageHeight - 19, { align: "right" });
    }

    doc.save(fileName);
    onExportStatus?.({ state: "done", label: "PDF downloaded" }, 2400);
  } catch {
    onExportStatus?.({ state: "error", label: "Failed to download PDF" }, 3500);
  }
}

function CardTableView({
  table,
  summary,
  actions,
  onNavigate,
  onQuickSend,
  onExportStatus,
}: {
  table: CardTable;
  summary: string;
  actions?: CardAction[];
  onNavigate?: (route: string) => void;
  onQuickSend?: (text: string) => void;
  onExportStatus?: ExportStatusCallback;
}) {
  const [expanded, setExpanded] = useState(false);
  const rowCountLabel = `${table.rows.length} row${table.rows.length === 1 ? "" : "s"}`;
  const colCountLabel = `${table.columns.length} column${table.columns.length === 1 ? "" : "s"}`;

  return (
    <>
      <div className="space-y-2.5">
        <div className="rounded-2xl border border-black/[0.07] dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-[0_4px_18px_rgba(15,23,42,0.05)]">
          <div className="overflow-auto max-h-[320px]">
            <SheetTable table={table} />
          </div>
          <div className="px-3.5 py-2 bg-[#f7f8fa] dark:bg-zinc-900/80 border-t border-black/[0.06] dark:border-zinc-800 text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center justify-between gap-2">
            <span className="font-medium tabular-nums">{rowCountLabel}</span>
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-black/[0.04] dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              title="Open full-size Excel sheet view"
              aria-label="Open full-size Excel sheet view"
            >
              <span>Excel Sheet View</span>
              <Maximize2 className="size-3" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void downloadTableAsPdf(table, summary, onExportStatus)}
              className="inline-flex items-center gap-1.5 h-8 rounded-full border border-black/[0.08] dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 px-3.5 text-xs font-medium text-zinc-800 dark:text-zinc-200 shadow-2xs transition-colors cursor-pointer"
              title="Download PDF"
              aria-label="Download table as PDF"
            >
              <Download className="size-3.5 text-rose-600 dark:text-rose-400" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              onClick={() => void downloadTableAsExcel(table, summary, onExportStatus)}
              className="inline-flex items-center gap-1.5 h-8 rounded-full border border-black/[0.08] dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 px-3.5 text-xs font-medium text-zinc-800 dark:text-zinc-200 shadow-2xs transition-colors cursor-pointer"
              title="Download Excel (.xlsx)"
              aria-label="Download table as Excel"
            >
              <FileSpreadsheet className="size-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Excel</span>
            </button>
          </div>
          {actions && actions.length > 0 && (onNavigate || onQuickSend) && (
            <div className="flex flex-wrap items-center gap-2">
              {actions.map((act, idx) => (
                <button
                  key={`${act.route || act.prompt}-${idx}`}
                  type="button"
                  onClick={() => {
                    if (act.prompt && onQuickSend) onQuickSend(act.prompt);
                    else if (act.route && onNavigate) onNavigate(act.route);
                  }}
                  className="inline-flex items-center gap-1 h-8 rounded-full bg-[#0d0d0f] hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 px-3.5 text-xs font-semibold text-white dark:text-zinc-950 transition-colors cursor-pointer"
                >
                  <span>{act.label}</span>
                  {act.route ? <ArrowUpRight className="size-3.5" /> : null}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <Dialog open={expanded} onOpenChange={setExpanded}>
        <DialogContent className="w-[96vw] max-w-[96vw] sm:max-w-[96vw] h-[90vh] flex flex-col p-0 gap-0 overflow-hidden">
          <DialogHeader className="px-5 py-3.5 pr-12 border-b border-border/70 bg-muted/30 shrink-0 text-left">
            <div className="flex items-center justify-between gap-3 min-w-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand">
                  <Table2 className="size-4" />
                </div>
                <div className="min-w-0">
                  <DialogTitle className="text-sm font-semibold truncate">
                    Excel Sheet View
                  </DialogTitle>
                  <DialogDescription className="text-xs truncate">
                    {summary}
                  </DialogDescription>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => void downloadTableAsPdf(table, summary, onExportStatus)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background hover:bg-muted px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors cursor-pointer"
                >
                  <Download className="size-3.5" />
                  <span>Download PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => void downloadTableAsExcel(table, summary, onExportStatus)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background hover:bg-muted px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors cursor-pointer"
                >
                  <FileSpreadsheet className="size-3.5" />
                  <span>Download Excel</span>
                </button>
              </div>
            </div>
          </DialogHeader>

          <div className="flex-1 min-h-0 overflow-auto bg-background">
            <SheetTable table={table} fullSize />
          </div>

          <div className="px-5 py-2 border-t border-border/70 bg-muted/30 text-xs text-muted-foreground flex items-center justify-between shrink-0">
            <span>
              {rowCountLabel} · {colCountLabel}
            </span>
            <span>Press Esc to close</span>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

interface AiMessageContentProps {
  content: string;
  defaultAccess?: "read-only" | "read-write";
  showActions?: boolean;
  onNavigate?: (route: string) => void;
  onQuickSend?: (text: string) => void;
  onExportStatus?: ExportStatusCallback;
  confirmDisabled?: boolean;
  approvalStatus?: "pending" | "approved" | "cancelled" | "failed";
}

export function AiMessageContent({
  content,
  showActions = true,
  onNavigate,
  onQuickSend,
  onExportStatus,
  confirmDisabled = false,
  approvalStatus,
}: AiMessageContentProps) {
  const [confirmHandled, setConfirmHandled] = useState(false);
  const [localApprovalStatus, setLocalApprovalStatus] = useState<"pending" | "approved" | "cancelled" | "failed">("pending");
  const isConfirmDisabled = confirmHandled || confirmDisabled;
  const effectiveApprovalStatus = approvalStatus ?? localApprovalStatus;
  const [restoring, setRestoring] = useState(false);
  const [restored, setRestored] = useState(false);
  const [expandedFile, setExpandedFile] = useState(false);
  const card = tryParseStructuredCard(content);

  if (card) {
    // Dedicated Inkwelly Approval Card (compact chat scale)
    if (card.confirmAction && onQuickSend) {
      const cleanSummary = card.summary.replace(/\*\*/g, "").trim();
      const qIdx = cleanSummary.indexOf("?");
      const shortTitle =
        qIdx > 0 && qIdx < cleanSummary.length - 1
          ? cleanSummary.slice(0, qIdx + 1).trim()
          : cleanSummary;
      const shortSubtitle =
        qIdx > 0 && qIdx < cleanSummary.length - 1
          ? cleanSummary.slice(qIdx + 1).trim()
          : undefined;
      return (
        <div className="min-w-0 max-w-full space-y-2">
          {card.table && card.table.rows.length > 0 && (
            <div role="region" aria-label="Proposed changes" tabIndex={0}
              className="max-h-[42dvh] max-w-full overflow-auto rounded-xl border bg-background [&_td]:max-w-[32ch] [&_td]:whitespace-pre-wrap [&_td]:break-words">
              <SheetTable table={card.table} />
            </div>
          )}
        <ApprovalCard
          title={shortTitle.replace(/^Are you sure you want to delete\s+/i, "Delete ")}
          subtitle={shortSubtitle}
          rows={(card.rows ?? []).map((r) => ({ label: r.label, value: r.value, tone: r.tone }))}
          confirmLabel={
            card.confirmAction.confirmLabel === "Yes, Confirm"
              ? "Approve"
              : card.confirmAction.confirmLabel
          }
          cancelLabel={card.confirmAction.cancelLabel || "Cancel"}
          tone={card.confirmAction.tone}
          status={effectiveApprovalStatus}
          disabled={isConfirmDisabled}
          onApprove={() => {
            if (isConfirmDisabled) return;
            setConfirmHandled(true);
            setLocalApprovalStatus("approved");
            onQuickSend(card.confirmAction!.confirmPrompt);
          }}
          onCancel={() => {
            if (isConfirmDisabled) return;
            setConfirmHandled(true);
            setLocalApprovalStatus("cancelled");
            onQuickSend(card.confirmAction!.cancelPrompt);
          }}
        />
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {card.computation && <ComputationBar computation={card.computation} />}

        {card.profile ? (
          <ProfileCard profile={card.profile} />
        ) : card.chart ? (
          <BarChartCard chart={card.chart} />
        ) : card.timetable ? (
          <TimetableCard timetable={card.timetable} />
        ) : card.howto ? (
          <HowToCard howto={card.howto} onNavigate={onNavigate} />
        ) : card.file && card.table && card.table.columns.length > 0 ? (
          <>
            <FileReportCard
              file={card.file}
              columns={card.table.columns}
              rows={card.table.rows}
              onDownload={() => {
                if (card.file!.kind === "pdf") {
                  void downloadTableAsPdf(
                    card.table!,
                    card.file!.title || card.summary,
                    onExportStatus,
                    card.file!.schoolName
                  );
                } else {
                  void downloadTableAsExcel(card.table!, card.file!.title || card.summary, onExportStatus);
                }
              }}
              onExpand={() => setExpandedFile(true)}
            />
            <Dialog open={expandedFile} onOpenChange={setExpandedFile}>
              <DialogContent className="w-[96vw] max-w-[96vw] sm:max-w-[96vw] h-[90vh] flex flex-col p-0 gap-0 overflow-hidden">
                <DialogHeader className="px-5 py-3.5 pr-12 border-b border-border/70 bg-muted/30 shrink-0 text-left">
                  <div className="flex items-center justify-between gap-3 min-w-0">
                    <div className="min-w-0">
                      <DialogTitle className="text-sm font-semibold truncate">{card.file.filename}</DialogTitle>
                      <DialogDescription className="text-xs truncate">{card.summary}</DialogDescription>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (card.file!.kind === "pdf") {
                          void downloadTableAsPdf(
                            card.table!,
                            card.file!.title || card.summary,
                            onExportStatus,
                            card.file!.schoolName
                          );
                        } else {
                          void downloadTableAsExcel(card.table!, card.file!.title || card.summary, onExportStatus);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#0d0d0f] dark:bg-white px-4 py-1.5 text-xs font-semibold text-white dark:text-zinc-950 cursor-pointer"
                    >
                      <Download className="size-3.5" />
                      <span>Download</span>
                    </button>
                  </div>
                </DialogHeader>
                <div className="flex-1 min-h-0 overflow-auto bg-background">
                  <SheetTable table={card.table} fullSize />
                </div>
              </DialogContent>
            </Dialog>
          </>
        ) : (
          <>
            <p className="text-[14.5px] leading-relaxed text-zinc-900 dark:text-zinc-100">
              {renderInlineBold(card.summary)}
            </p>

            {card.scope && (
              <p className="text-[12px] text-[#7f7f88] dark:text-zinc-400">
                {card.scope}
              </p>
            )}

            {card.metric && (
              <MetricResultCard
                label={card.metric.label}
                value={card.metric.value}
                subtext={card.metric.subtext}
                tone={card.metric.tone}
                durationMs={card.computation?.durationMs}
              />
            )}

            {card.table && card.table.columns.length > 0 && (
              <CardTableView
                table={card.table}
                summary={card.summary}
                actions={showActions ? card.actions : undefined}
                onNavigate={onNavigate}
                onQuickSend={onQuickSend}
                onExportStatus={onExportStatus}
              />
            )}

            {card.rows && card.rows.length > 0 && (
              <div className="w-full max-w-[460px] rounded-[20px] border border-black/[0.06] dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 divide-y divide-black/[0.06] dark:divide-zinc-800 shadow-[0_6px_24px_rgba(15,23,42,0.05)] overflow-hidden">
                {card.rows.map((row, idx) => (
                  <div
                    key={`${row.label}-${idx}`}
                    className="flex items-center justify-between gap-4 py-3"
                  >
                    <span className="text-[13.5px] font-medium text-[#7f7f88] dark:text-zinc-400 min-w-0 truncate">
                      {row.label}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      {row.tag && (
                        <span className="rounded-full bg-zinc-100 dark:bg-zinc-800 px-2.5 py-0.5 text-[10.5px] font-semibold text-zinc-600 dark:text-zinc-300 whitespace-nowrap">
                          {row.tag}
                        </span>
                      )}
                      {row.value && (
                        <span className={`text-[13.5px] font-semibold tabular-nums text-right whitespace-nowrap ${
                          row.tone === "muted"
                            ? "text-zinc-900 dark:text-zinc-100"
                            : toneClass(row.tone)
                        }`}>
                          {row.value}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {card.restoreAction && (
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <button
              type="button"
              disabled={restoring || restored}
              onClick={async () => {
                setRestoring(true);
                try {
                  const res = await apiFetch(
                    `/api/ai-chat/trash/${encodeURIComponent(card.restoreAction!.logId)}/restore`,
                    { method: "POST" }
                  );
                  if (!res.ok) {
                    const err = await res.json().catch(() => ({}));
                    throw new Error(err?.error || "Failed to restore");
                  }
                  setRestored(true);
                  toast.success("Restored", {
                    description: `${card.restoreAction!.label.replace(/^Restore\s+/i, "")} is active again.`,
                  });
                } catch (err: any) {
                  toast.error(err?.message || "Failed to restore");
                } finally {
                  setRestoring(false);
                }
              }}
              className="inline-flex items-center gap-1.5 h-9 rounded-full bg-brand hover:bg-brand/90 text-brand-foreground px-4 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <RotateCcw className="size-3.5" />
              <span>{restored ? "Restored" : restoring ? "Restoring..." : card.restoreAction.label}</span>
            </button>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate(card.actions?.[0]?.route || "/students?trash=1")}
                className="inline-flex items-center gap-1 h-9 rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 px-3.5 text-xs font-medium text-zinc-900 dark:text-zinc-100 transition-colors cursor-pointer"
              >
                <span>Open Trash</span>
                <ArrowUpRight className="size-3.5" />
              </button>
            )}
          </div>
        )}

        {!(card.table && !card.file && card.table.columns.length > 0) &&
          !card.restoreAction &&
          !card.howto &&
          showActions &&
          card.actions &&
          card.actions.length > 0 &&
          (onNavigate || onQuickSend) && (
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            {card.actions.map((act, idx) => (
              <button
                key={`${act.route || act.prompt}-${idx}`}
                type="button"
                onClick={() => {
                  if (act.prompt && onQuickSend) onQuickSend(act.prompt);
                  else if (act.route && onNavigate) onNavigate(act.route);
                }}
                className="inline-flex items-center gap-1 h-8 rounded-full border border-black/[0.08] dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 px-3.5 text-xs font-semibold text-zinc-800 dark:text-zinc-200 shadow-2xs transition-colors cursor-pointer"
              >
                <span>{act.label}</span>
                {act.route ? <ArrowUpRight className="size-3.5 text-zinc-400" /> : null}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  const trimmed = content.trim();
  const isPermissionNotice = /^i do not have permission/i.test(trimmed);
  const isScopeNotice = /^i can only (help|assist) with/i.test(trimmed);

  if (isPermissionNotice || isScopeNotice) {
    return (
      <div className="flex items-start gap-2.5">
        {isPermissionNotice ? (
          <ShieldAlert className="size-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        ) : (
          <Info className="size-4 text-brand shrink-0 mt-0.5" />
        )}
        <p className="text-sm leading-relaxed text-foreground">
          {renderInlineBold(trimmed)}
        </p>
      </div>
    );
  }

  // Fallback: render clean formatted prose, markdown pipe tables, numbered steps, and bullet lists
  const lines = content.split("\n");
  const isPipeRow = (l: string) => /^\s*\|.+\|\s*$/.test(l);
  const isPipeSep = (l: string) => /^\s*\|(?:\s*:?-{2,}:?\s*\|)+\s*$/.test(l);
  const parsePipeCells = (l: string) =>
    l
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((c) => c.trim());

  const tableLines = lines.filter((l) => isPipeRow(l));
  const sepIdx = tableLines.findIndex((l) => isPipeSep(l));
  const mdTable: { headers: string[]; rows: string[][] } | null =
    sepIdx >= 1
      ? {
          headers: parsePipeCells(tableLines[sepIdx - 1]!),
          rows: tableLines.slice(sepIdx + 1).filter((l) => !isPipeSep(l)).map(parsePipeCells),
        }
      : null;

  const nonTableLines = mdTable ? lines.filter((l) => !isPipeRow(l)) : lines;
  const numberedLines = nonTableLines.filter((l) => /^\s*\d+[.)]\s+/.test(l));
  const bulletLines = nonTableLines.filter((l) => /^\s*[-*•]\s+/.test(l));
  const nonListLines = nonTableLines.filter(
    (l) => !/^\s*[-*•]\s+/.test(l) && !/^\s*\d+[.)]\s+/.test(l)
  );

  // Split prose before vs after the table if a table exists
  const firstPipeLineIdx = mdTable ? lines.findIndex((l) => isPipeRow(l)) : -1;
  const lastPipeLineIdx = mdTable
    ? lines.reduce((acc, l, idx) => (isPipeRow(l) ? idx : acc), -1)
    : -1;
  const introProse =
    mdTable && firstPipeLineIdx > 0
      ? lines
          .slice(0, firstPipeLineIdx)
          .filter((l) => !/^\s*[-*•]\s+/.test(l) && !/^\s*\d+[.)]\s+/.test(l))
          .join("\n")
          .trim()
      : "";
  const outroProse =
    mdTable && lastPipeLineIdx !== -1
      ? lines
          .slice(lastPipeLineIdx + 1)
          .filter((l) => !/^\s*[-*•]\s+/.test(l) && !/^\s*\d+[.)]\s+/.test(l))
          .join("\n")
          .trim()
      : nonListLines.join("\n").trim();

  return (
    <div className="space-y-2.5">
      {introProse &&
        introProse
          .split(/\n{2,}/)
          .filter(Boolean)
          .map((para, idx) => (
            <p key={`intro-${idx}`} className="text-sm leading-relaxed whitespace-pre-wrap">
              {renderInlineBold(para)}
            </p>
          ))}

      {mdTable && mdTable.headers.length > 0 && (
        <div className="rounded-xl border border-border/80 bg-background/90 dark:bg-zinc-900/80 overflow-hidden shadow-2xs">
          <div className="overflow-x-auto max-h-[340px]">
            <table className="w-full text-xs border-collapse">
              <thead className="sticky top-0 z-10 bg-muted">
                <tr>
                  {mdTable.headers.map((h, hi) => (
                    <th
                      key={hi}
                      className="px-3 py-2 text-left font-semibold text-foreground border-b border-r last:border-r-0 border-border/70 whitespace-nowrap"
                    >
                      {renderInlineBold(h)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {mdTable.rows.map((r, ri) => (
                  <tr key={ri} className="even:bg-muted/25 hover:bg-muted/40 transition-colors">
                    {mdTable.headers.map((_, ci) => (
                      <td
                        key={ci}
                        className="px-3 py-2 text-foreground border-b border-r last:border-r-0 border-border/60 align-top"
                      >
                        {r[ci] ? renderInlineBold(r[ci]!) : "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {outroProse &&
        outroProse
          .split(/\n{2,}/)
          .filter(Boolean)
          .map((para, idx) => (
            <p key={`outro-${idx}`} className="text-sm leading-relaxed whitespace-pre-wrap">
              {renderInlineBold(para)}
            </p>
          ))}
      {numberedLines.length > 0 && (
        <ol className="space-y-2 pt-0.5">
          {numberedLines.map((line, idx) => {
            const clean = line.replace(/^\s*\d+[.)]\s+/, "");
            return (
              <li key={idx} className="flex items-start gap-2.5 text-sm leading-relaxed">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand/10 text-[11px] font-semibold text-brand">
                  {idx + 1}
                </span>
                <span>{renderInlineBold(clean)}</span>
              </li>
            );
          })}
        </ol>
      )}
      {bulletLines.length > 0 && (
        <ul className="space-y-1.5 pt-0.5">
          {bulletLines.map((line, idx) => {
            const clean = line.replace(/^\s*[-*•]\s+/, "");
            return (
              <li key={idx} className="flex items-start gap-2 text-sm leading-relaxed">
                <span className="mt-2 size-1.5 rounded-full bg-brand shrink-0" />
                <span>{renderInlineBold(clean)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
