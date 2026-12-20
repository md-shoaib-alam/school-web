"use client";

import React, { useState } from "react";
import {
  ShieldAlert,
  Check,
  X,
  Database,
  Sigma,
  Cpu,
  ChevronRight,
  FileSpreadsheet,
  FileText,
  Download,
  Maximize2,
  ArrowUpRight,
  Clock,
  BookOpen,
} from "lucide-react";

export interface ShowcaseApprovalRow {
  label: string;
  value?: string;
  tone?: "emerald" | "amber" | "rose" | "muted";
}

export interface ShowcaseProfileData {
  name: string;
  initials: string;
  subtitle: string;
  statusLabel: string;
  statusTone?: "emerald" | "amber" | "rose" | "muted";
  metrics: Array<{ label: string; value: string; tone?: "emerald" | "amber" | "rose" | "muted" }>;
}

export interface ShowcaseComputationData {
  label: string;
  durationMs?: number;
  steps?: string[];
}

export interface ShowcaseChartBar {
  label: string;
  value: number;
  formatted: string;
  highlighted?: boolean;
}

export interface ShowcaseChartData {
  title: string;
  subtitle?: string;
  badge?: string;
  bars: ShowcaseChartBar[];
}

export interface ShowcaseFileData {
  kind: "excel" | "pdf";
  filename: string;
  subtitle?: string;
  schoolName?: string;
  title?: string;
}

export interface ShowcaseTimetableSlot {
  period?: number;
  subject: string;
  teacher?: string;
  time: string;
  isBreak?: boolean;
}

export interface ShowcaseTimetableData {
  title: string;
  subtitle?: string;
  isToday?: boolean;
  slots: ShowcaseTimetableSlot[];
}

export interface ShowcaseHowToData {
  title: string;
  breadcrumbs?: string[];
  steps: string[];
  ctaLabel?: string;
  ctaRoute?: string;
}

function formatDuration(ms?: number): string | null {
  if (typeof ms !== "number" || !Number.isFinite(ms) || ms <= 0) return null;
  if (ms >= 1000) return `${(ms / 1000).toFixed(1)}s`;
  return `${Math.round(ms)}ms`;
}

/** Matches Inkwelly showcase screenshots 1, 2, and 3: Approval Card */
export function ApprovalCard({
  title,
  subtitle,
  rows,
  confirmLabel = "Approve",
  cancelLabel = "Cancel",
  tone = "default",
  status = "pending",
  disabled = false,
  onApprove,
  onCancel,
}: {
  title: string;
  subtitle?: string;
  rows: ShowcaseApprovalRow[];
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "default" | "danger";
  status?: "pending" | "approved" | "cancelled" | "failed";
  disabled?: boolean;
  onApprove: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="w-full max-w-[360px] rounded-2xl border border-black/[0.07] dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 sm:p-4 shadow-[0_4px_18px_rgba(15,23,42,0.05)] space-y-3">
      <div className="flex items-start gap-2.5">
        <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#f3f3f6] dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 mt-0.5">
          <ShieldAlert className="size-4 stroke-[2]" />
        </div>
        <div className="min-w-0">
          <h3 className="text-[14px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 leading-snug">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-0.5 text-[11.5px] text-[#7f7f88] dark:text-zinc-400 leading-snug">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {rows.length > 0 && (
        <div className="rounded-xl bg-[#f7f7f9] dark:bg-zinc-800/60 px-3 divide-y divide-black/[0.06] dark:divide-white/[0.07]">
          {rows.map((row, idx) => (
            <div key={`${row.label}-${idx}`} className="flex items-center justify-between gap-3 py-2 text-[12px]">
              <span className="text-[#8a8a93] dark:text-zinc-400 font-normal shrink-0">{row.label}</span>
              <span
                className={`text-right font-medium tabular-nums truncate ${
                  row.tone === "rose"
                    ? "text-rose-600 dark:text-rose-400"
                    : row.tone === "amber"
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-zinc-900 dark:text-zinc-100"
                }`}
              >
                {row.value || "—"}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center justify-end gap-2">
        {status === "approved" ? (
          <span
            role="status"
            className="inline-flex items-center gap-1 h-8 rounded-full bg-[#16a34a] px-3.5 text-[12px] font-semibold text-white shadow-2xs"
          >
            <Check className="size-3.5 stroke-[2.75]" />
            <span>Approved</span>
          </span>
        ) : status === "cancelled" ? (
          <span
            role="status"
            className="inline-flex items-center gap-1 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 px-3.5 text-[12px] font-semibold text-zinc-600 dark:text-zinc-300"
          >
            <X className="size-3" />
            <span>Cancelled</span>
          </span>
        ) : status === "failed" ? (
          <span
            role="status"
            className="inline-flex items-center gap-1 h-8 rounded-full bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 px-3.5 text-[12px] font-semibold text-rose-700 dark:text-rose-300"
          >
            <span>Failed</span>
          </span>
        ) : (
          <>
            <button
              type="button"
              disabled={disabled}
              onClick={onCancel}
              className="inline-flex items-center justify-center h-8 rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 px-3.5 text-[12px] font-medium text-zinc-800 dark:text-zinc-100 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={onApprove}
              className={`inline-flex items-center justify-center h-8 rounded-full px-4 text-[12px] font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                tone === "danger"
                  ? "bg-rose-600 hover:bg-rose-700 text-white"
                  : "bg-[#0d0d0f] hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-zinc-950"
              }`}
            >
              {confirmLabel}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/** Matches Inkwelly showcase screenshot 4: Profile Card */
export function ProfileCard({ profile }: { profile: ShowcaseProfileData }) {
  const pillClasses =
    profile.statusTone === "amber"
      ? "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
      : profile.statusTone === "rose"
        ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
        : "bg-[#ebf8f0] text-[#15803d] dark:bg-emerald-950/60 dark:text-emerald-300";

  return (
    <div className="w-full max-w-[360px] rounded-2xl border border-black/[0.07] dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-[0_4px_18px_rgba(15,23,42,0.05)] overflow-hidden">
      <div className="h-11 bg-gradient-to-br from-[#ece8fb] via-[#f2eefc] to-[#e3dbfb] dark:from-violet-950/60 dark:via-zinc-900 dark:to-violet-950/30" />
      <div className="px-4 pb-4">
        <div className="flex items-end justify-between -mt-6 mb-2.5">
          <div className="grid size-12 place-items-center rounded-full bg-[#6d28d9] text-white text-sm font-bold ring-4 ring-white dark:ring-zinc-900 shadow-2xs">
            {profile.initials}
          </div>
          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${pillClasses}`}>
            {profile.statusLabel}
          </span>
        </div>

        <h3 className="text-[15px] font-bold tracking-tight text-zinc-900 dark:text-zinc-50 leading-tight">
          {profile.name}
        </h3>
        {profile.subtitle && (
          <p className="mt-0.5 text-[12px] text-[#7f7f88] dark:text-zinc-400 truncate">
            {profile.subtitle}
          </p>
        )}

        {profile.metrics.length > 0 && (
          <div className="mt-3.5 grid grid-cols-3 divide-x divide-black/[0.07] dark:divide-white/[0.08]">
            {profile.metrics.slice(0, 3).map((m, idx) => (
              <div key={`${m.label}-${idx}`} className={idx === 0 ? "pr-2.5" : idx === 2 ? "pl-2.5" : "px-2.5"}>
                <p className="text-[10.5px] text-[#8a8a93] dark:text-zinc-400 truncate">{m.label}</p>
                <p
                  className={`mt-0.5 text-[14px] font-bold tabular-nums tracking-tight ${
                    m.tone === "emerald"
                      ? "text-[#15803d] dark:text-emerald-400"
                      : m.tone === "amber"
                        ? "text-amber-600 dark:text-amber-400"
                        : m.tone === "rose"
                          ? "text-rose-600 dark:text-rose-400"
                          : "text-zinc-900 dark:text-zinc-50"
                  }`}
                >
                  {m.value}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/** Matches Inkwelly showcase screenshot 5: Expandable Tool / Computation Row */
export function ComputationBar({ computation }: { computation: ShowcaseComputationData }) {
  const [expanded, setExpanded] = useState(false);
  const steps = computation.steps ?? [];
  return (
    <div className="space-y-1.5">
      <button
        type="button"
        onClick={() => steps.length > 0 && setExpanded((v) => !v)}
        aria-expanded={expanded}
        className={`inline-flex items-center gap-2.5 text-[13px] font-medium text-[#55555f] dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors ${
          steps.length > 0 ? "cursor-pointer" : "cursor-default"
        }`}
      >
        <span className="flex items-center -space-x-1.5 shrink-0" aria-hidden>
          <span className="grid size-6 place-items-center rounded-full border border-black/[0.08] dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 shadow-2xs">
            <Database className="size-3" />
          </span>
          <span className="grid size-6 place-items-center rounded-full border border-black/[0.08] dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 shadow-2xs">
            <Sigma className="size-3" />
          </span>
          <span className="grid size-6 place-items-center rounded-full border border-black/[0.08] dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 shadow-2xs">
            <Cpu className="size-3" />
          </span>
        </span>
        <span className="truncate max-w-[280px] sm:max-w-[380px]">{computation.label}</span>
        {steps.length > 0 && (
          <ChevronRight
            className={`size-3.5 text-zinc-400 transition-transform duration-150 ${expanded ? "rotate-90" : ""}`}
          />
        )}
      </button>

      {expanded && steps.length > 0 && (
        <ul className="ml-2 rounded-2xl border border-black/[0.06] dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/70 px-3.5 py-2.5 space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
          {steps.map((step, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="mt-1.5 size-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span>{step}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Matches Inkwelly showcase screenshot 5: Big Metric Result Card with timing pill */
export function MetricResultCard({
  label,
  value,
  subtext,
  tone,
  durationMs,
}: {
  label?: string;
  value: string;
  subtext?: string;
  tone?: "emerald" | "amber" | "rose" | "muted";
  durationMs?: number;
}) {
  const durationLabel = formatDuration(durationMs);
  return (
    <div className="w-full max-w-[360px] rounded-2xl border border-black/[0.07] dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-3.5 shadow-[0_4px_18px_rgba(15,23,42,0.05)] space-y-1.5">
      {label && <p className="text-[11.5px] font-medium text-[#7f7f88] dark:text-zinc-400">{label}</p>}
      <p
        className={`text-[26px] font-bold tracking-tight tabular-nums leading-none ${
          tone === "amber"
            ? "text-amber-600 dark:text-amber-400"
            : tone === "rose"
              ? "text-rose-600 dark:text-rose-400"
              : "text-zinc-900 dark:text-zinc-50"
        }`}
      >
        {value}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        {subtext && <p className="text-[11.5px] text-[#7f7f88] dark:text-zinc-400 truncate max-w-[210px]">{subtext}</p>}
        {durationLabel && (
          <span className="inline-flex items-center rounded-full bg-[#ebf8f0] dark:bg-emerald-950/60 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#15803d] dark:text-emerald-300 tabular-nums">
            Computed in {durationLabel}
          </span>
        )}
      </div>
    </div>
  );
}

/** Matches Inkwelly showcase screenshot 6: Excel / PDF File Card with Download pill */
export function FileReportCard({
  file,
  columns,
  rows,
  onDownload,
  onExpand,
}: {
  file: ShowcaseFileData;
  columns: string[];
  rows: string[][];
  onDownload: () => void;
  onExpand?: () => void;
}) {
  const isExcel = file.kind === "excel";
  const previewRows = rows.slice(0, 6);

  return (
    <div className="w-full max-w-[440px] rounded-2xl border border-black/[0.07] dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-[0_4px_18px_rgba(15,23,42,0.05)] overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-3.5 py-3 border-b border-black/[0.06] dark:border-zinc-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`grid size-8 shrink-0 place-items-center rounded-lg text-white shadow-2xs ${
              isExcel
                ? "bg-gradient-to-br from-[#22a055] to-[#107c41]"
                : "bg-gradient-to-br from-[#ef4444] to-[#b91c1c]"
            }`}
          >
            {isExcel ? <FileSpreadsheet className="size-4" /> : <FileText className="size-4" />}
          </div>
          <div className="min-w-0">
            <p className="text-[13.5px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 truncate">
              {file.filename}
            </p>
            <p className="text-[11px] text-[#7f7f88] dark:text-zinc-400 truncate">
              {file.subtitle || `${rows.length} rows`}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onDownload}
          className="inline-flex items-center gap-1.5 h-8 shrink-0 rounded-full bg-[#0d0d0f] hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 px-3.5 text-[11.5px] font-semibold text-white dark:text-zinc-950 transition-colors cursor-pointer"
        >
          <Download className="size-3" />
          <span>Download</span>
        </button>
      </div>

      {!isExcel && (file.schoolName || file.title) && (
        <div className="px-5 py-3 bg-[#fafafa] dark:bg-zinc-800/40 border-b border-black/[0.06] dark:border-zinc-800">
          {file.schoolName && (
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {file.schoolName}
            </p>
          )}
          <div className="flex items-center justify-between gap-2 mt-0.5">
            <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">{file.title || file.filename}</p>
            <span className="text-[11px] text-zinc-400">{new Date().toLocaleDateString()}</span>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr className={isExcel ? "bg-[#eef7f1] dark:bg-emerald-950/35" : "bg-[#f6f6f8] dark:bg-zinc-800/70"}>
              <th className="w-9 border-b border-r border-black/[0.06] dark:border-zinc-800 px-2 py-2 text-center text-[11.5px] font-medium text-zinc-400">
                1
              </th>
              {columns.map((col, ci) => (
                <th
                  key={ci}
                  className={`border-b border-black/[0.06] dark:border-zinc-800 px-3.5 py-2 font-semibold whitespace-nowrap ${
                    ci === columns.length - 1 ? "text-right" : "text-left"
                  } ${isExcel ? "text-[#1e6b3d] dark:text-emerald-300" : "text-zinc-700 dark:text-zinc-200"}`}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {previewRows.map((row, ri) => (
              <tr
                key={ri}
                className="border-b last:border-b-0 border-black/[0.05] dark:border-zinc-800/80 hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 transition-colors"
              >
                <td className="border-r border-black/[0.06] dark:border-zinc-800 bg-[#fafafa] dark:bg-zinc-900/50 px-2 py-2.5 text-center text-[11.5px] text-zinc-400 tabular-nums">
                  {ri + 2}
                </td>
                {columns.map((_, ci) => (
                  <td
                    key={ci}
                    className={`px-3.5 py-2.5 text-zinc-900 dark:text-zinc-100 whitespace-nowrap tabular-nums ${
                      ci === columns.length - 1 ? "text-right font-medium" : "text-left"
                    }`}
                  >
                    {row[ci] ?? "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {rows.length > previewRows.length && onExpand && (
        <button
          type="button"
          onClick={onExpand}
          className="flex w-full items-center justify-between border-t border-black/[0.06] dark:border-zinc-800 bg-[#fafafa] dark:bg-zinc-900/60 px-4 py-2 text-[12px] font-medium text-[#6b6b76] dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
        >
          <span>Showing {previewRows.length} of {rows.length} rows</span>
          <span className="inline-flex items-center gap-1">
            <span>View all</span>
            <Maximize2 className="size-3" />
          </span>
        </button>
      )}
    </div>
  );
}

/** Matches Inkwelly showcase screenshot 7: Vertical Bar Chart Card */
export function BarChartCard({ chart }: { chart: ShowcaseChartData }) {
  const maxVal = Math.max(1, ...chart.bars.map((b) => b.value));

  return (
    <div className="w-full max-w-[380px] rounded-2xl border border-black/[0.07] dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-[0_4px_18px_rgba(15,23,42,0.05)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[14.5px] font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            {chart.title}
          </h3>
          {chart.subtitle && (
            <p className="mt-0.5 text-[11.5px] text-[#7f7f88] dark:text-zinc-400">{chart.subtitle}</p>
          )}
        </div>
        {chart.badge && (
          <span className="inline-flex items-center rounded-full bg-[#f0ecff] dark:bg-violet-950/60 px-2.5 py-0.5 text-[11px] font-semibold text-[#6d28d9] dark:text-violet-300 shrink-0 tabular-nums">
            {chart.badge}
          </span>
        )}
      </div>

      <div className="mt-5 flex items-end justify-between gap-2" role="img" aria-label={`${chart.title} bar chart`}>
        {chart.bars.map((bar, idx) => {
          const pct = bar.value <= 0 ? 10 : Math.max(14, Math.round((bar.value / maxVal) * 100));
          return (
            <div key={`${bar.label}-${idx}`} className="flex-1 flex flex-col items-center gap-1.5 min-w-0">
              <span className="text-[11px] font-bold text-zinc-900 dark:text-zinc-100 tabular-nums whitespace-nowrap leading-none">
                {bar.formatted}
              </span>
              <div className="h-20 w-full flex items-end justify-center">
                <div
                  className={`w-full max-w-[38px] rounded-[8px] transition-all duration-300 ${
                    bar.highlighted
                      ? "bg-[#7c3aed] dark:bg-violet-500 shadow-2xs"
                      : "bg-[#ded7fe] dark:bg-violet-900/50"
                  }`}
                  style={{ height: `${pct}%` }}
                />
              </div>
              <span className="text-[11px] text-[#7f7f88] dark:text-zinc-400 font-medium truncate w-full text-center leading-tight">
                {bar.label}
              </span>
            </div>
          );
        })}
      </div>

      <ul className="sr-only">
        {chart.bars.map((b, i) => (
          <li key={i}>{`${b.label}: ${b.formatted}`}</li>
        ))}
      </ul>
    </div>
  );
}

/** Inkwelly showcase Timetable Card */
export function TimetableCard({ timetable }: { timetable: ShowcaseTimetableData }) {
  return (
    <div className="w-full max-w-[380px] rounded-2xl border border-black/[0.07] dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-[0_4px_18px_rgba(15,23,42,0.05)] overflow-hidden">
      <div className="flex items-start justify-between gap-3 px-4 py-3 border-b border-black/[0.06] dark:border-zinc-800">
        <div>
          <h3 className="text-[14.5px] font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            {timetable.title}
          </h3>
          {timetable.subtitle && (
            <p className="mt-0.5 text-[11.5px] text-[#7f7f88] dark:text-zinc-400">{timetable.subtitle}</p>
          )}
        </div>
        {timetable.isToday && (
          <span className="inline-flex items-center rounded-full bg-[#ebf8f0] dark:bg-emerald-950/60 px-2 py-0.5 text-[10.5px] font-semibold text-[#15803d] dark:text-emerald-300">
            Today
          </span>
        )}
      </div>
      <div className="divide-y divide-black/[0.05] dark:divide-zinc-800">
        {timetable.slots.length === 0 ? (
          <p className="px-4 py-5 text-center text-xs text-zinc-400">No periods scheduled for this day.</p>
        ) : (
          timetable.slots.map((slot, idx) => (
            <div key={idx} className="flex items-center justify-between gap-2.5 px-4 py-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#f4f4f7] dark:bg-zinc-800 text-[11px] font-semibold text-zinc-600 dark:text-zinc-300 tabular-nums">
                  {slot.period ?? idx + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-[12.5px] font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                    {slot.subject}
                  </p>
                  {slot.teacher && (
                    <p className="text-[11px] text-[#7f7f88] dark:text-zinc-400 truncate">{slot.teacher}</p>
                  )}
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#f4f4f7] dark:bg-zinc-800 px-2 py-0.5 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 tabular-nums shrink-0">
                <Clock className="size-2.5 text-zinc-400" />
                {slot.time}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/** Inkwelly showcase How-To Guidance Card */
export function HowToCard({
  howto,
  onNavigate,
}: {
  howto: ShowcaseHowToData;
  onNavigate?: (route: string) => void;
}) {
  return (
    <div className="w-full max-w-[380px] rounded-2xl border border-black/[0.07] dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-[0_4px_18px_rgba(15,23,42,0.05)] space-y-3">
      <div className="flex items-start gap-2.5">
        <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#f0ecff] dark:bg-violet-950/60 text-[#6d28d9] dark:text-violet-300">
          <BookOpen className="size-4" />
        </div>
        <div className="min-w-0">
          {howto.breadcrumbs && howto.breadcrumbs.length > 0 && (
            <p className="text-[10.5px] font-medium text-[#8a8a93] dark:text-zinc-400">
              {howto.breadcrumbs.join(" › ")}
            </p>
          )}
          <h3 className="text-[14px] font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            {howto.title}
          </h3>
        </div>
      </div>

      <ol className="space-y-2">
        {howto.steps.map((step, i) => (
          <li key={i} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-zinc-700 dark:text-zinc-300">
            <span className="mt-0.5 grid size-4.5 shrink-0 place-items-center rounded-full bg-zinc-100 dark:bg-zinc-800 text-[10.5px] font-semibold text-zinc-700 dark:text-zinc-200 tabular-nums">
              {i + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>

      {howto.ctaRoute && onNavigate && (
        <div className="pt-0.5 flex justify-end">
          <button
            type="button"
            onClick={() => onNavigate(howto.ctaRoute!)}
            className="inline-flex items-center gap-1 h-8 rounded-full bg-[#0d0d0f] hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 px-3.5 text-[11.5px] font-semibold text-white dark:text-zinc-950 transition-colors cursor-pointer"
          >
            <span>{howto.ctaLabel || "Open page"}</span>
            <ArrowUpRight className="size-3" />
          </button>
        </div>
      )}
    </div>
  );
}
