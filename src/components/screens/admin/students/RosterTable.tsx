"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { GraduationCap } from "lucide-react";
import type { RosterColumn, RosterRow } from "./columns";
import type { StudentInfo } from "./types";

interface RosterTableProps {
  rows: RosterRow[];
  columns: RosterColumn[];
  onView: (student: StudentInfo) => void;
  highlight?: string;
}

function HighlightText({ text, query }: { text: string; query?: string }) {
  const q = query?.trim();
  if (!q || !text) return <>{text}</>;
  const tokens = Array.from(
    new Set(q.split(/\s+/).filter((t) => t.length > 0)),
  ).sort((a, b) => b.length - a.length);
  if (tokens.length === 0) return <>{text}</>;
  const escaped = tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const regex = new RegExp(`(${escaped.join("|")})`, "gi");
  const tokenSet = new Set(tokens.map((t) => t.toLowerCase()));
  const parts = text.split(regex);
  if (parts.length <= 1) return <>{text}</>;
  return (
    <>
      {parts.map((part, i) =>
        tokenSet.has(part.toLowerCase()) ? (
          <mark
            key={i}
            className="bg-blue-100 text-blue-700 underline decoration-blue-500/70 decoration-2 underline-offset-2 dark:bg-blue-950/70 dark:text-blue-300 rounded-[3px] px-0.5 font-semibold"
          >
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}

// "2020-12-28" -> "28 Dec 2020"; anything unparseable shows as-is.
function fmtDate(value: string | null): string | null {
  if (!value) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!m) return value;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const mon = months[Number(m[2]) - 1];
  if (!mon) return value;
  return `${Number(m[3])} ${mon} ${m[1]}`;
}

const cap = (v: string | null) => (v ? v.charAt(0).toUpperCase() + v.slice(1) : null);

function ProfileRing({ pct }: { pct: number }) {
  const r = 13;
  const c = 2 * Math.PI * r;
  const strokeColor =
    pct >= 80 ? "#10b981" : pct >= 50 ? "#f59e0b" : "#ef4444";
  return (
    <div className="relative size-8 shrink-0" title={`${pct}% profile complete`}>
      <svg viewBox="0 0 32 32" className="size-8 -rotate-90">
        <circle
          cx="16"
          cy="16"
          r={r}
          fill="none"
          stroke="currentColor"
          className="text-slate-200 dark:text-zinc-800"
          strokeWidth="3"
        />
        <circle
          cx="16"
          cy="16"
          r={r}
          fill="none"
          stroke={strokeColor}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={`${(pct / 100) * c} ${c}`}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[9px] font-semibold tabular-nums text-slate-700 dark:text-zinc-200">
        {pct}%
      </span>
    </div>
  );
}

function initials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .filter(Boolean)
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function Cell({ col, row, highlight }: { col: RosterColumn; row: RosterRow; highlight?: string }) {
  const dash = <span className="text-slate-300 dark:text-zinc-600">—</span>;
  switch (col.key) {
    case "photo":
      return row.avatar ? (
        <img src={row.avatar} alt="" className="size-9 rounded-full object-cover shrink-0" />
      ) : (
        <div className="size-9 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 flex items-center justify-center text-[11px] font-semibold shrink-0">
          {initials(row.name)}
        </div>
      );
    case "name":
      return (
        <span className="font-medium text-[13px] text-slate-800 dark:text-zinc-100 whitespace-nowrap">
          <HighlightText text={row.name} query={highlight} />
        </span>
      );
    case "profile":
      return <ProfileRing pct={row.profileScore} />;
    case "studentId":
      return (
        <span className="text-[12.5px] font-[family-name:var(--font-mono,monospace)] text-[#64748B] dark:text-zinc-400 whitespace-nowrap">
          {row.username ? <HighlightText text={row.username} query={highlight} /> : "—"}
        </span>
      );
    case "class":
      return <span className="text-[13px] text-slate-600 dark:text-zinc-300 whitespace-nowrap">{row.className || dash}</span>;
    case "rollNumber":
      return (
        <span className="text-[13px] text-slate-600 dark:text-zinc-300">
          {row.rollNumber ? <HighlightText text={row.rollNumber} query={highlight} /> : "—"}
        </span>
      );
    case "dob":
      return <span className="text-[13px] text-slate-600 dark:text-zinc-300 whitespace-nowrap">{fmtDate(row.dateOfBirth) ?? dash}</span>;
    case "admissionDate":
      return <span className="text-[13px] text-slate-600 dark:text-zinc-300 whitespace-nowrap">{fmtDate(row.admissionDate) ?? dash}</span>;
    case "gender":
      return <span className="text-[13px] text-slate-600 dark:text-zinc-300">{cap(row.gender) ?? dash}</span>;
    case "category":
      return <span className="text-[13px] text-slate-600 dark:text-zinc-300 uppercase whitespace-nowrap">{row.category || dash}</span>;
    case "status": {
      const s = row.status?.toLowerCase();
      const isRed = s === "inactive" || s === "suspended";
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${
            isRed
              ? "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400 border border-red-200 dark:border-red-800"
              : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800"
          }`}
        >
          <span
            className={`size-1.5 rounded-full ${
              isRed ? "bg-red-500" : "bg-emerald-500"
            }`}
          />
          {cap(row.status) ?? "Active"}
        </span>
      );
    }
    case "mobile":
      return <span className="text-[13px] text-slate-600 dark:text-zinc-300 whitespace-nowrap">{row.phone || dash}</span>;
    case "rte":
      return <span className="text-[13px] text-slate-600 dark:text-zinc-300">{row.isRte ? "Yes" : "No"}</span>;
    case "address":
      return (
        <span className="text-[13px] text-slate-600 dark:text-zinc-300 block max-w-[260px] truncate" title={row.address ?? undefined}>
          {row.address || dash}
        </span>
      );
    default: {
      const v = (row as unknown as Record<string, unknown>)[col.key];
      const highlightable =
        col.key === "fatherName" ||
        col.key === "motherName" ||
        col.key === "phone" ||
        col.key === "mobile" ||
        col.key === "admissionNo";
      return (
        <span className="text-[13px] text-slate-600 dark:text-zinc-300 whitespace-nowrap">
          {typeof v === "string" && v ? (
            highlightable ? <HighlightText text={v} query={highlight} /> : v
          ) : (
            dash
          )}
        </span>
      );
    }
  }
}

export function RosterTable({ rows, columns, onView, highlight }: RosterTableProps) {
  return (
    <div className="overflow-x-auto px-2 sm:px-6">
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((col) => (
              <TableHead
                key={col.key}
                className={`h-12 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 ${
                  col.key === "photo" || col.key === "name" ? "sticky left-0 bg-white dark:bg-zinc-950" : ""
                } ${col.key === "name" ? "min-w-[160px]" : ""}`}
              >
                {col.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="text-center py-12 text-muted-foreground">
                <GraduationCap className="size-10 mx-auto mb-2 opacity-30" />
                <p>No students found</p>
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row) => (
              <TableRow
                key={row.id}
                className="hover:bg-emerald-50/50 dark:hover:bg-emerald-900/20 transition-colors border-b last:border-none cursor-pointer"
                onClick={() => onView(row as unknown as StudentInfo)}
              >
                {columns.map((col) => (
                  <TableCell key={col.key} className="py-3.5">
                    <Cell col={col} row={row} highlight={highlight} />
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
