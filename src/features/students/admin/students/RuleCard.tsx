"use client";
import { useMemo, useState } from "react";
import { ChevronDown, ChevronUp, GripVertical, Hash, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { FORMAT_PARTS, FORMAT_SEPARATORS, shortSchoolYear, type IdRuleSettings } from "./settings-format";

export const CARD =
  "rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden";
export const CARD_HEAD =
  "flex items-center gap-3 px-4 sm:px-5 py-3 sm:py-3.5 bg-slate-50/80 dark:bg-zinc-900/60 border-b border-slate-200/70 dark:border-zinc-800";
const LABEL =
  "block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400";
const HELPER = "mt-1.5 text-[11px] sm:text-[12px] text-slate-500 dark:text-zinc-400";
export const FIELD =
  "h-9 sm:h-10 rounded-full px-3.5 border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs sm:text-sm placeholder:text-slate-400";

export function TintedIcon({ icon: Icon, tint }: { icon: typeof Hash; tint: string }) {
  return (
    <div className={`size-8 sm:size-9 rounded-full flex items-center justify-center shrink-0 ${tint}`}>
      <Icon className="size-4" />
    </div>
  );
}

export function Field({
  label,
  required,
  helper,
  children,
}: {
  label: string;
  required?: boolean;
  helper?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className={LABEL}>
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>
      <div className="mt-2">{children}</div>
      {helper && <p className={HELPER}>{helper}</p>}
    </div>
  );
}

export function RuleCard({
  receipt = false,
  icon,
  iconTint,
  title,
  description,
  rule,
  schoolCode,
  academicYear,
  onChange,
}: {
  receipt?: boolean;
  icon: typeof Hash;
  iconTint: string;
  title: string;
  description: string;
  rule: IdRuleSettings;
  schoolCode?: string;
  academicYear?: string;
  onChange: (patch: Partial<IdRuleSettings>) => void;
}) {
  const [open, setOpen] = useState(true);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const live = rule.enabled;

  // Parse raw format into reorderable parts (preserving exact raw token strings)
  const formatParts = useMemo(() => {
    const rawFormat = receipt ? rule.format : rule.format || "{PREFIX}{YEAR}{SEQ}";
    const regex = /(\{PREFIX\}|\{SCHOOL_CODE\}|\{YEAR\}|\{SCHOOL_YEAR\}|\{SEQ\}|[-/])/g;
    const parts: { raw: string; label: string; isToken: boolean; tint: string }[] = [];
    let match: RegExpExecArray | null;
    let lastIndex = 0;

    while ((match = regex.exec(rawFormat)) !== null) {
      if (match.index > lastIndex) {
        const text = rawFormat.slice(lastIndex, match.index);
        if (text) {
          parts.push({
            raw: text,
            label: text,
            isToken: false,
            tint: "border-slate-200/80 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300",
          });
        }
      }
      const tokenStr = match[0];
      const found = FORMAT_PARTS.find((p) => p.token === tokenStr);
      if (found) {
        parts.push({ raw: tokenStr, label: found.label, isToken: true, tint: found.tint });
      } else {
        parts.push({
          raw: tokenStr,
          label: tokenStr,
          isToken: false,
          tint: "border-slate-200/80 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300",
        });
      }
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < rawFormat.length) {
      const text = rawFormat.slice(lastIndex);
      if (text) {
        parts.push({
          raw: text,
          label: text,
          isToken: false,
          tint: "border-slate-200/80 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300",
        });
      }
    }
    return parts;
  }, [rule.format, receipt]);

  const handleReorderParts = (from: number, to: number) => {
    if (from === to || from < 0 || to < 0 || from >= formatParts.length || to >= formatParts.length) return;
    const next = [...formatParts];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange({ format: next.map((p) => p.raw).join("") });
  };

  const handleRemovePart = (index: number) => {
    const next = formatParts.filter((_, idx) => idx !== index);
    onChange({ format: next.map((p) => p.raw).join("") });
  };

  // Breakdown of tokens in format:
  const breakdownSegments = useMemo(() => {
    const rawFormat = receipt ? rule.format : rule.format || "{PREFIX}{YEAR}{SEQ}";
    const tokens = [
      {
        token: "{PREFIX}",
        label: "Prefix",
        value: rule.prefix || (receipt ? "RCPT" : title.includes("Student") ? "STU" : "ADM"),
        bg: "bg-emerald-100/70 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
      },
      {
        token: "{SCHOOL_CODE}",
        label: "School Code",
        value: schoolCode || (receipt ? "" : "DPS"),
        bg: "bg-indigo-100/70 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300",
      },
      {
        token: "{YEAR}",
        label: "Year",
        value: String(new Date().getFullYear()),
        bg: "bg-amber-100/70 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
      },
      {
        token: "{SCHOOL_YEAR}",
        label: "School Year",
        value: shortSchoolYear(academicYear) || `${new Date().getFullYear()}-${String(new Date().getFullYear() + 1).slice(2)}`,
        bg: "bg-amber-100/70 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
      },
      {
        token: "{SEQ}",
        label: "Number",
        value: (rule.startFrom ? rule.startFrom.replace(/\D/g, "") : "1").padStart(
          Math.min(10, Math.max(1, Number(rule.numberLength.replace(/\D/g, "")) || 4)),
          "0"
        ),
        bg: "bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300",
      },
    ];

    // Split format into parts
    const regex = /(\{PREFIX\}|\{SCHOOL_CODE\}|\{YEAR\}|\{SCHOOL_YEAR\}|\{SEQ\}|[-/])/g;
    const parts: { label?: string; value: string; bg?: string; isToken: boolean }[] = [];
    let match: RegExpExecArray | null;
    let lastIndex = 0;

    while ((match = regex.exec(rawFormat)) !== null) {
      if (match.index > lastIndex) {
        const text = rawFormat.slice(lastIndex, match.index);
        if (text) parts.push({ value: text, isToken: false });
      }
      const tokenStr = match[0];
      const found = tokens.find((t) => t.token === tokenStr);
      if (found) {
        parts.push({ label: found.label, value: found.value, bg: found.bg, isToken: true });
      } else {
        parts.push({ value: tokenStr, isToken: false });
      }
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < rawFormat.length) {
      parts.push({ value: rawFormat.slice(lastIndex), isToken: false });
    }
    if (receipt && !schoolCode) {
      const i = parts.findIndex(part => part.label === "School Code");
      if (i >= 0) {
        parts.splice(i, 1);
        if (parts[i] && !parts[i].isToken) parts.splice(i, 1);
        else if (i && !parts[i-1].isToken) parts.splice(i-1, 1);
      }
    }
    return parts;
  }, [rule.format, rule.prefix, rule.startFrom, rule.numberLength, schoolCode, academicYear, title, receipt]);

  return (
    <section className={CARD}>
      <div className={CARD_HEAD}>
        <TintedIcon icon={icon} tint={iconTint} />
        <div className="flex-1 min-w-0">
          <div className="text-[14px] sm:text-[15px] font-semibold text-slate-800 dark:text-zinc-100">
            {title}
          </div>
          <div className="text-[12px] text-slate-500 dark:text-zinc-400">{description}</div>
        </div>
        <Switch
          checked={rule.enabled}
          onCheckedChange={(checked) => onChange({ enabled: checked })}
          aria-label={`${title} enabled`}
        />
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Collapse " + title : "Expand " + title}
          aria-expanded={open}
          className="-mr-1 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300"
        >
          {open ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
        </button>
      </div>

      {open && (
        <div className={`px-5 py-4 space-y-4 transition-opacity ${live ? "" : "opacity-60"}`}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Prefix">
              <Input
                value={rule.prefix}
                disabled={!live}
                onChange={(e) => onChange({ prefix: receipt ? e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "") : e.target.value })}
                aria-label="Prefix"
                maxLength={receipt ? 8 : undefined}
                placeholder={receipt ? "RCPT" : "STU"}
                className={FIELD}
              />
            </Field>
            <Field label="Number length" helper="Number of digits for sequence (e.g., 4 = 0001)">
              <Input
                aria-label="Number length"
                value={rule.numberLength}
                disabled={!live}
                inputMode="numeric"
                onChange={(e) => onChange({ numberLength: e.target.value.replace(/\D/g, "").slice(0, 2) })}
                placeholder="4"
                className={FIELD}
              />
            </Field>
          </div>

          <Field label="Format">
            {receipt ? (
              <textarea
                aria-label="Format"
                rows={2}
                maxLength={100}
                disabled={!live}
                value={rule.format}
                onChange={e => onChange({format:e.target.value.toUpperCase().replace(/\s/g,"")})}
                className="block w-full resize-y rounded-xl border bg-background px-3.5 py-2 text-xs leading-5 shadow-2xs [overflow-wrap:anywhere] focus-visible:ring-2 focus-visible:ring-ring sm:h-10 sm:rounded-3xl sm:text-sm"
              />
            ) : (
              <Input
                aria-label="Format"
                value={rule.format}
                disabled={!live}
                onChange={e => onChange({format:e.target.value})}
                placeholder="{PREFIX}{YEAR}{SEQ}"
                className={FIELD}
              />
            )}
            <div className="mt-3 space-y-3">
              <div>
                <div className="flex items-center justify-between gap-2 text-[12px] text-slate-500 dark:text-zinc-400">
                  <span>Tap a part to add it</span>
                  {receipt && live && (
                    <button
                      type="button"
                      className="text-[11px] font-medium text-muted-foreground hover:text-brand dark:hover:text-blue-300 transition-colors cursor-pointer"
                      onClick={() => onChange({ format: "" })}
                    >
                      Clear format
                    </button>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {FORMAT_PARTS.map((part) => (
                    <button
                      key={part.token}
                      type="button"
                      disabled={!live}
                      onClick={() => onChange({ format: `${rule.format}${part.token}` })}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium disabled:opacity-50 cursor-pointer transition-opacity hover:opacity-90 ${part.tint}`}
                    >
                      + {part.label}
                    </button>
                  ))}
                  {FORMAT_SEPARATORS.map((sep) => (
                    <button
                      key={sep}
                      type="button"
                      disabled={!live}
                      onClick={() => onChange({ format: `${rule.format}${sep}` })}
                      className="inline-flex items-center rounded-full border border-slate-200/70 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-slate-500 dark:text-zinc-400 disabled:opacity-50 cursor-pointer hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
                    >
                      {sep}
                    </button>
                  ))}
                </div>
              </div>

              {formatParts.length > 0 && (
                <div>
                  <div className="text-[11px] font-medium text-slate-500 dark:text-zinc-400 mb-1.5">
                    Drag to reorder parts
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-dashed border-slate-200 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-950/40 p-2 min-h-[42px]">
                    {formatParts.map((part, idx) => {
                      const isDragging = dragIndex === idx;
                      const isOver = dragOverIndex === idx && dragIndex !== null && dragIndex !== idx;
                      return (
                        <div
                          key={`${part.raw}-${idx}`}
                          draggable={live}
                          onDragStart={(e) => {
                            if (!live) return;
                            setDragIndex(idx);
                            e.dataTransfer.effectAllowed = "move";
                            e.dataTransfer.setData("text/plain", String(idx));
                          }}
                          onDragOver={(e) => {
                            if (!live || dragIndex === null) return;
                            e.preventDefault();
                            e.dataTransfer.dropEffect = "move";
                            if (dragOverIndex !== idx) setDragOverIndex(idx);
                          }}
                          onDragLeave={() => {
                            if (dragOverIndex === idx) setDragOverIndex(null);
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            if (!live) return;
                            const from = dragIndex ?? Number(e.dataTransfer.getData("text/plain"));
                            if (!Number.isNaN(from)) {
                              handleReorderParts(from, idx);
                            }
                            setDragIndex(null);
                            setDragOverIndex(null);
                          }}
                          onDragEnd={() => {
                            setDragIndex(null);
                            setDragOverIndex(null);
                          }}
                          className={`group inline-flex items-center gap-1 rounded-full border text-[11px] font-semibold select-none transition-all ${
                            part.isToken ? "pl-1.5 pr-1 py-1" : "pl-1 pr-0.5 py-0.5 font-mono"
                          } ${
                            live ? "cursor-grab active:cursor-grabbing" : "opacity-50"
                          } ${part.tint} ${isDragging ? "opacity-40 scale-95" : ""} ${
                            isOver ? "ring-2 ring-brand ring-offset-1 ring-offset-background" : ""
                          }`}
                        >
                          <GripVertical className="size-3 opacity-60 shrink-0" aria-hidden="true" />
                          <span>{part.label}</span>
                          {live && (
                            <button
                              type="button"
                              aria-label={`Remove ${part.label}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemovePart(idx);
                              }}
                              className="ml-0.5 grid size-4 place-items-center rounded-full opacity-60 hover:opacity-100 hover:bg-black/10 dark:hover:bg-white/15 cursor-pointer"
                            >
                              <X className="size-2.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="rounded-xl border border-slate-200/80 dark:border-zinc-800 px-3.5 py-3 flex items-center gap-3">
                <div className="flex-1 text-[13px] font-medium text-slate-600 dark:text-zinc-300">
                  Reset numbering every year
                </div>
                <Switch
                  checked={rule.resetEveryYear}
                  disabled={!live}
                  onCheckedChange={(checked) => onChange({ resetEveryYear: checked })}
                  aria-label="Reset numbering every year"
                />
              </div>
              <p className={HELPER}>
                When on, the sequence restarts at 1 each new year. Turn off to keep numbering
                continuously across years.
              </p>
            </div>
            <Field
              label="Start next number from"
              helper="Optional — leave blank to continue the current sequence. Set this to continue an existing series, e.g. when switching from another system."
            >
              <Input
                aria-label="Start next number from"
                value={rule.startFrom}
                disabled={!live}
                inputMode="numeric"
                onChange={(e) => onChange({ startFrom: e.target.value.replace(/\D/g, "").slice(0, 10) })}
                placeholder="e.g. 450"
                className={FIELD}
              />
            </Field>
          </div>

          <div className="rounded-xl bg-slate-50/70 dark:bg-zinc-900/50 border border-slate-200/60 dark:border-zinc-800/80 p-4 space-y-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              {receipt ? "Receipt number example" : "WHAT EACH ID IS MADE OF"}
            </div>
            {receipt && <p className="font-mono font-semibold break-all">{breakdownSegments.map(part => part.value).join("")}</p>}
            <div className="flex flex-wrap items-end gap-2.5">
              {breakdownSegments.map((seg, idx) =>
                seg.isToken ? (
                  <div key={idx} className="flex flex-col items-center">
                    <span
                      className={`inline-flex items-center justify-center font-mono font-semibold px-3 py-1.5 rounded-lg text-sm ${seg.bg}`}
                    >
                      {seg.value}
                    </span>
                    <span className="mt-1.5 text-[11px] text-slate-500 dark:text-zinc-400 font-medium">
                      {seg.label}
                    </span>
                  </div>
                ) : (
                  <div key={idx} className="flex flex-col items-center pb-5">
                    <span className="font-mono text-sm font-semibold text-slate-500 dark:text-zinc-400 px-0.5">
                      {seg.value}
                    </span>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
