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
  metric?: CardMetric;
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
        metric:
          m && typeof m.value === "string"
            ? {
                label: typeof m.label === "string" ? m.label : undefined,
                value: m.value,
                subtext: typeof m.subtext === "string" ? m.subtext : undefined,
                tone: m.tone,
              }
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
  return (
    <table className={`w-full border-collapse ${fullSize ? "text-sm" : "text-xs"}`}>
      <thead className="sticky top-0 z-10 bg-muted">
        <tr>
          <th
            className={`sticky left-0 z-20 bg-muted border-b border-r border-border/70 text-center font-semibold text-muted-foreground ${
              fullSize ? "px-3 py-2.5 w-12" : "px-2.5 py-2 w-9"
            }`}
          >
            #
          </th>
          {table.columns.map((col, ci) => (
            <th
              key={ci}
              className={`border-b border-r last:border-r-0 border-border/70 text-left font-semibold text-foreground whitespace-nowrap ${
                fullSize ? "px-4 py-2.5" : "px-3 py-2"
              }`}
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
            className="even:bg-muted/25 hover:bg-muted/40 transition-colors"
          >
            <td
              className={`sticky left-0 z-[1] bg-background border-b border-r border-border/60 text-center text-muted-foreground tabular-nums ${
                fullSize ? "px-3 py-2.5 text-xs" : "px-2.5 py-2 text-[11px]"
              }`}
            >
              {ri + 1}
            </td>
            {table.columns.map((_, ci) => (
              <td
                key={ci}
                className={`border-b border-r last:border-r-0 border-border/60 text-foreground whitespace-nowrap tabular-nums ${
                  fullSize ? "px-4 py-2.5" : "px-3 py-2"
                }`}
              >
                {row[ci] ?? "—"}
              </td>
            ))}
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

async function downloadTableAsPdf(
  table: CardTable,
  summary: string,
  onExportStatus?: ExportStatusCallback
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
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 32;
    const usableWidth = pageWidth - margin * 2;
    const headers = ["#", ...table.columns];
    const colCount = headers.length;
    const indexColW = 30;
    const otherColW = (usableWidth - indexColW) / Math.max(1, colCount - 1);
    const rowHeight = 20;

    let y = margin;
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    const titleLines = doc.splitTextToSize(summary || "Report", usableWidth);
    doc.text(titleLines, margin, y + 12);
    y += titleLines.length * 15 + 4;

    doc.setFontSize(8.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100);
    doc.text(`${table.rows.length} row${table.rows.length === 1 ? "" : "s"} · ${table.columns.length} column${table.columns.length === 1 ? "" : "s"}`, margin, y + 8);
    y += 18;
    doc.setTextColor(20);

    const drawHeader = () => {
      let x = margin;
      doc.setFillColor(240, 242, 245);
      doc.rect(margin, y, usableWidth, rowHeight, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      headers.forEach((h, i) => {
        const w = i === 0 ? indexColW : otherColW;
        doc.setDrawColor(215);
        doc.rect(x, y, w, rowHeight);
        const label = doc.splitTextToSize(String(h), w - 8)[0] || "";
        doc.text(label, x + 4, y + 13);
        x += w;
      });
      y += rowHeight;
      doc.setFont("helvetica", "normal");
    };

    drawHeader();
    table.rows.forEach((row, ri) => {
      if (y + rowHeight > pageHeight - margin) {
        doc.addPage();
        y = margin;
        drawHeader();
      }
      if (ri % 2 === 1) {
        doc.setFillColor(248, 249, 251);
        doc.rect(margin, y, usableWidth, rowHeight, "F");
      }
      let x = margin;
      headers.forEach((_, ci) => {
        const w = ci === 0 ? indexColW : otherColW;
        doc.setDrawColor(225);
        doc.rect(x, y, w, rowHeight);
        const raw = ci === 0 ? String(ri + 1) : String(row[ci - 1] ?? "—");
        const text = doc.splitTextToSize(raw, w - 8)[0] || "";
        doc.text(text, x + 4, y + 13);
        x += w;
      });
      y += rowHeight;
    });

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
      <div className="space-y-2">
        <div className="rounded-xl border border-border/80 bg-background/90 dark:bg-zinc-900/80 overflow-hidden shadow-2xs">
          <div className="overflow-auto max-h-[340px]">
            <SheetTable table={table} />
          </div>
          <div className="px-3 py-1.5 bg-muted/40 border-t border-border/60 text-[11px] text-muted-foreground flex items-center justify-between gap-2">
            <span>{rowCountLabel}</span>
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
              title="Open full-size Excel sheet view"
              aria-label="Open full-size Excel sheet view"
            >
              <span>Excel Sheet View</span>
              <Maximize2 className="size-3" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void downloadTableAsPdf(table, summary, onExportStatus)}
              className="inline-flex items-center gap-1.5 h-8 rounded-xl border border-border bg-background hover:bg-muted px-3 text-xs font-medium text-foreground transition-colors cursor-pointer"
              title="Download PDF"
              aria-label="Download table as PDF"
            >
              <Download className="size-3.5" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              onClick={() => void downloadTableAsExcel(table, summary, onExportStatus)}
              className="inline-flex items-center gap-1.5 h-8 rounded-xl border border-border bg-background hover:bg-muted px-3 text-xs font-medium text-foreground transition-colors cursor-pointer"
              title="Download Excel (.xlsx)"
              aria-label="Download table as Excel"
            >
              <FileSpreadsheet className="size-3.5" />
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
                  className="inline-flex items-center gap-1 h-8 rounded-xl border border-brand/30 bg-brand/10 hover:bg-brand/15 px-3 text-xs font-semibold text-brand transition-colors cursor-pointer"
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
}

export function AiMessageContent({
  content,
  showActions = true,
  onNavigate,
  onQuickSend,
  onExportStatus,
  confirmDisabled = false,
}: AiMessageContentProps) {
  const [confirmHandled, setConfirmHandled] = useState(false);
  const isConfirmDisabled = confirmHandled || confirmDisabled;
  const [restoring, setRestoring] = useState(false);
  const [restored, setRestored] = useState(false);
  const card = tryParseStructuredCard(content);

  if (card) {
    return (
      <div className="space-y-3">
        <p className="text-sm leading-relaxed text-foreground">
          {renderInlineBold(card.summary)}
        </p>

        {card.metric && (
          <div className="rounded-xl border border-border/70 bg-background/80 dark:bg-zinc-900/70 px-4 py-3 space-y-1">
            {card.metric.label && (
              <p className="text-[11px] font-medium text-muted-foreground">
                {card.metric.label}
              </p>
            )}
            <p className={`text-2xl font-bold tracking-tight tabular-nums ${toneClass(card.metric.tone)}`}>
              {card.metric.value}
            </p>
            {card.metric.subtext && (
              <p className="text-xs text-muted-foreground">
                {card.metric.subtext}
              </p>
            )}
          </div>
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
          <div className="rounded-xl border border-border/70 bg-background/70 dark:bg-zinc-900/70 divide-y divide-border/60 overflow-hidden">
            {card.rows.map((row, idx) => (
              <div
                key={`${row.label}-${idx}`}
                className="flex items-center justify-between gap-4 px-3.5 py-2.5"
              >
                <span className="text-[13px] font-semibold text-foreground min-w-0 truncate">
                  {row.label}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  {row.tag && (
                    <span className="rounded-md bg-muted px-2 py-0.5 text-[10.5px] font-semibold text-muted-foreground whitespace-nowrap">
                      {row.tag}
                    </span>
                  )}
                  {row.value && (
                    <span className={`text-[13px] font-bold tabular-nums text-right whitespace-nowrap ${toneClass(row.tone)}`}>
                      {row.value}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {card.confirmAction && onQuickSend && (
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <button
              type="button"
              disabled={isConfirmDisabled}
              onClick={() => {
                if (isConfirmDisabled) return;
                setConfirmHandled(true);
                onQuickSend(card.confirmAction!.confirmPrompt);
              }}
              className={`inline-flex items-center gap-1.5 h-8 rounded-xl px-3.5 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                card.confirmAction.tone === "danger"
                  ? "bg-rose-600 text-white hover:bg-rose-700"
                  : "bg-brand text-brand-foreground hover:opacity-90"
              }`}
            >
              {card.confirmAction.confirmLabel}
            </button>
            <button
              type="button"
              disabled={isConfirmDisabled}
              onClick={() => {
                if (isConfirmDisabled) return;
                setConfirmHandled(true);
                onQuickSend(card.confirmAction!.cancelPrompt);
              }}
              className="inline-flex items-center gap-1.5 h-8 rounded-xl border border-border bg-background hover:bg-muted px-3.5 text-xs font-medium text-foreground transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {card.confirmAction.cancelLabel}
            </button>
          </div>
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
              className="inline-flex items-center gap-1.5 h-8 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <RotateCcw className="size-3.5" />
              <span>{restored ? "Restored" : restoring ? "Restoring..." : card.restoreAction.label}</span>
            </button>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate(card.actions?.[0]?.route || "/students?trash=1")}
                className="inline-flex items-center gap-1 h-8 rounded-xl border border-border bg-background hover:bg-muted px-3 text-xs font-medium text-foreground transition-colors cursor-pointer"
              >
                <span>Open Trash</span>
                <ArrowUpRight className="size-3.5" />
              </button>
            )}
          </div>
        )}

        {!(card.table && card.table.columns.length > 0) &&
          !card.confirmAction &&
          !card.restoreAction &&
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
                className="inline-flex items-center gap-1 rounded-xl border border-brand/30 bg-brand/10 hover:bg-brand/15 px-3 py-1.5 text-xs font-semibold text-brand transition-colors cursor-pointer"
              >
                <span>{act.label}</span>
                {act.route ? <ArrowUpRight className="size-3.5" /> : null}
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
