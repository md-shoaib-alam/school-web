"use client";

import { useClassOptions } from "@/features/academics/hooks/use-class-options";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DatePicker } from "@/components/ui/date-picker";
import { toast } from "sonner";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  Clock,
  Layers,
  Lock,
  School,
  Search,
  ShieldCheck,
  User,
  Users,
  X,
} from "lucide-react";
import { apiFetch, fetchAllStudents } from "@/lib/api";
import { useAcademicYears } from "@/features/academics/hooks/use-academic-years";
import { PromotionRun, RunScope, WIZARD_STEPS, SCOPE_LABELS } from "./promotion-types";
import { ELIGIBILITY_TONES, EligibilityStatus, evaluateEligibility } from "./eligibility";

interface SelectedStudent {
  id: string;
  name: string;
  rollNumber: string;
  className: string;
  admissionNo: string;
  classId: string;
  status: string;
}

interface RunSaveBody {
  scope: RunScope;
  fromSession: string;
  toSession: string;
  effectiveDate: string;
  studentIds: string[];
}

type PlacementDecision = "promote" | "detail" | "tc-out" | "skip";

interface PlacementRow {
  decision: PlacementDecision;
  classId: string;
  roll: string;
  regNo: string;
}

const DECISIONS: { key: PlacementDecision; label: string }[] = [
  { key: "promote", label: "Promote" },
  { key: "detail", label: "Detail" },
  { key: "tc-out", label: "TC out" },
  { key: "skip", label: "Skip" },
];

const DECISION_TONES: Record<PlacementDecision, string> = {
  promote: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
  detail: "bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300",
  "tc-out": "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  skip: "bg-muted text-muted-foreground",
};

const defaultPlacement = (): PlacementRow => ({ decision: "promote", classId: "", roll: "", regNo: "" });

const SCOPE_CARDS: { key: RunScope; title: string; sub: string; icon: React.ReactNode }[] = [
  { key: "one-class", title: "One class", sub: "All sections of one class", icon: <User className="size-4" /> },
  { key: "multiple-classes", title: "Multiple classes", sub: "Selected classes", icon: <Layers className="size-4" /> },
  { key: "whole-school", title: "Whole school", sub: "Every active student", icon: <School className="size-4" /> },
  { key: "custom-list", title: "Custom list", sub: "Paste an explicit list of IDs", icon: <Users className="size-4" /> },
  { key: "single-student", title: "Single student", sub: "Promote one student at a time", icon: <User className="size-4" /> },
];

const initials = (name: string) =>
  name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

const toSelected = (s: any): SelectedStudent => ({
  id: s.id,
  name: s.name,
  rollNumber: s.rollNumber ?? "",
  className: s.className ?? "",
  admissionNo: s.admissionNo ?? "",
  classId: s.classId ?? "",
  status: s.status ?? "active",
});

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <label className="text-sm font-medium">{children}</label>;
}

/* ---- Step 1: Scope ---- */

function ScopeStep({
  body,
  setBody,
  currentYearName,
}: {
  body: RunSaveBody;
  setBody: (patch: Partial<RunSaveBody>) => void;
  currentYearName: string;
}) {
  const { academicYears } = useAcademicYears();
  const [effective, setEffective] = useState<Date | undefined>(
    body.effectiveDate ? new Date(body.effectiveDate) : undefined,
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base sm:text-lg font-bold tracking-tight text-foreground">Sessions + scope</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Choose the session the students move out of, the one they move into, and who is in scope.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <FieldLabel>From session</FieldLabel>
          <div className="relative">
            <Select value={body.fromSession} onValueChange={(v) => setBody({ fromSession: v })} disabled>
              <SelectTrigger className="data-[size=default]:h-10 w-full rounded-full border-slate-200/90 dark:border-zinc-800 bg-muted/40 dark:bg-zinc-900/50 px-4 text-xs font-medium">
                <SelectValue placeholder="Current session" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl p-1">
                {academicYears.map((y: any) => (
                  <SelectItem key={y.name} value={y.name} className="rounded-xl text-xs">
                    {y.name}
                    {y.isCurrent ? " (current)" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Lock className="absolute right-9 top-1/2 -translate-y-1/2 size-3.5 text-slate-400 pointer-events-none" />
          </div>
        </div>
        <div className="space-y-2">
          <FieldLabel>To session</FieldLabel>
          <Select
            value={body.toSession || "none"}
            onValueChange={(v) => setBody({ toSession: v === "none" ? "" : v })}
          >
            <SelectTrigger className="data-[size=default]:h-10 w-full rounded-full border-slate-200/90 dark:border-zinc-800 bg-background dark:bg-zinc-900/60 dark:hover:bg-zinc-900 px-4 text-xs font-medium shadow-2xs focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0">
              <SelectValue placeholder="Select a session..." />
            </SelectTrigger>
            <SelectContent className="rounded-2xl p-1">
              {academicYears
                .filter((y: any) => y.name !== body.fromSession)
                .map((y: any) => (
                  <SelectItem key={y.name} value={y.name} className="rounded-xl text-xs">{y.name}</SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-col gap-2 w-full sm:max-w-xs">
        <FieldLabel>Effective date</FieldLabel>
        <div className="w-full">
          <DatePicker
            date={effective}
            onChange={(d) => {
              setEffective(d);
              setBody({ effectiveDate: d ? d.toISOString().slice(0, 10) : "" });
            }}
            placeholder="Select a date..."
            className="w-full h-10 rounded-full border-slate-200/90 dark:border-zinc-800 bg-background dark:bg-zinc-900/60 px-4 text-xs font-medium justify-start shadow-2xs"
          />
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Old academic ends one day before this. New academic starts on this date.
        </p>
      </div>

      <div className="space-y-2.5">
        <FieldLabel>Scope</FieldLabel>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
          {SCOPE_CARDS.map((c) => {
            const active = body.scope === c.key;
            return (
              <button
                key={c.key}
                type="button"
                onClick={() => setBody({ scope: c.key })}
                className={`text-left rounded-2xl border p-3 sm:p-4 transition-all cursor-pointer ${
                  active
                    ? "border-brand dark:border-brand ring-1 ring-brand/25 bg-brand/[0.06] dark:bg-brand/15 shadow-2xs"
                    : "border-slate-200/90 dark:border-zinc-800 bg-card hover:border-slate-300 dark:hover:border-zinc-700 shadow-2xs"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={active ? "text-brand dark:text-blue-300" : "text-muted-foreground"}>{c.icon}</span>
                    <span className="text-sm font-semibold text-foreground">{c.title}</span>
                  </div>
                  {active && (
                    <span className="grid size-5 place-items-center rounded-full bg-brand text-white shrink-0">
                      <Check className="size-3 stroke-[2.75]" />
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">{c.sub}</p>
              </button>
            );
          })}
        </div>
        {currentYearName && body.fromSession !== currentYearName && (
          <p className="text-xs text-muted-foreground">
            Heads up: the source session is not the tenant's current one.
          </p>
        )}
      </div>
    </div>
  );
}

/* ---- Step 2: Selection ---- */

function StudentRow({
  student,
  onRemove,
}: {
  student: SelectedStudent;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-center gap-3 py-2">
      <Avatar className="size-8">
        <AvatarFallback className="text-xs bg-muted">{initials(student.name)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium truncate">{student.name}</p>
        <p className="text-xs text-muted-foreground truncate">
          {[
            student.className && student.className.replace("-", " - "),
            student.rollNumber && `Roll ${student.rollNumber}`,
            student.admissionNo,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>
      <Button variant="ghost" size="icon" className="shrink-0 text-muted-foreground" onClick={onRemove} aria-label={`Remove ${student.name}`}>
        <X className="size-4" />
      </Button>
    </div>
  );
}

function SelectionStep({
  body,
  selected,
  setSelected,
}: {
  body: RunSaveBody;
  selected: SelectedStudent[];
  setSelected: React.Dispatch<React.SetStateAction<SelectedStudent[]>>;
}) {
  const [studentSearch, setStudentSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [customIds, setCustomIds] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebounced(studentSearch.trim()), 300);
    return () => clearTimeout(t);
  }, [studentSearch]);

  const { data: classes = [] } = useClassOptions<{ id: string; name: string; section: string; classLevel: string }>(body.scope === "one-class" || body.scope === "multiple-classes");

  const { data: roster = [], isLoading: rosterLoading } = useQuery<{ id: string; name: string; className: string }[]>({
    queryKey: ["students", "min", "promotion-wizard", body.scope, body.fromSession],
    queryFn: () => fetchAllStudents({ search: debounced || undefined, status: "active" }),
    enabled: body.scope === "whole-school" || body.scope === "custom-list" || (body.scope === "single-student" && debounced.length > 1),
    placeholderData: (prev) => prev,
  });

  // Opened from one class page, that class is the roster the run will move. The chip
  // lights up on its own, because a chip is on exactly when its students are listed.
  useEffect(() => {
    const classId = new URLSearchParams(window.location.search).get("classId");
    if (!classId || body.scope !== "one-class") return;
    fetchAllStudents({ classId, status: "active" })
      .then((items) => setSelected(items.map(toSelected)))
      .catch(() => toast.error("Failed to load that class' roster"));
  }, [body.scope]);

  // A chip is on exactly when its students are in the list, so a reopened draft
  // shows its classes picked without keeping a second copy of that state.
  const classPicked = (id: string) => selected.some((s) => s.classId === id);

  const toggleSingle = (id: string) => {
    if (classPicked(id)) {
      setSelected([]);
      return;
    }
    fetchAllStudents({ classId: id, status: "active" })
      .then((items) => setSelected(items.map(toSelected)))
      .catch(() => toast.error("Failed to load that class' roster"));
  };

  const toggleClass = (id: string) => {
    if (classPicked(id)) {
      setSelected((prev) => prev.filter((s) => s.classId !== id));
      return;
    }
    if (!classes.some((c) => c.id === id)) return;
    // Pull that class' roster into the selection.
    fetchAllStudents({ classId: id, status: "active" })
      .then((items) =>
        setSelected((prev) => {
          const seen = new Set(prev.map((s) => s.id));
          return [...prev, ...items.filter((i) => !seen.has(i.id)).map(toSelected)];
        })
      )
      .catch(() => toast.error("Failed to load that class' roster"));
  };

  const applyCustomList = () => {
    const wanted = new Set(
      customIds
        .split(/[\s,;]+/)
        .map((tok) => tok.trim().toUpperCase())
        .filter(Boolean),
    );
    if (wanted.size === 0) {
      toast.error("Paste at least one admission number or ID");
      return;
    }
    fetchAllStudents({ status: "active" })
      .then((items) => {
        const matched = items
          .filter(
            (s: any) =>
              wanted.has((s.admissionNo ?? "").toUpperCase()) ||
              wanted.has(s.id.toUpperCase()) ||
              wanted.has((s.rollNumber ?? "").toUpperCase()),
          )
          .map(toSelected);
        setSelected(Array.from(new Map(matched.map((s) => [s.id, s])).values()));
        if (matched.length < wanted.size) {
          toast.warning(`${wanted.size - matched.length} of ${wanted.size} ids matched no active student`);
        }
      })
      .catch(() => toast.error("Failed to look up those ids"));
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base sm:text-lg font-bold tracking-tight text-foreground">Pick students</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          {SCOPE_LABELS[body.scope]} — the roster you build here is what the run will promote.
        </p>
      </div>

      {body.scope === "single-student" && (
        <div className="rounded-xl border border-sky-200 bg-sky-50/60 dark:border-sky-900 dark:bg-sky-900/20 p-4 space-y-3">
          <p className="text-sm font-medium">Single-student promotion — find and pick exactly one student.</p>
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              placeholder="Type a name or admission number..."
              className="h-10 pl-10 rounded-full bg-background dark:bg-zinc-900/60 border-slate-200/90 dark:border-zinc-800 focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
            />
          </div>
          {debounced.length > 1 && (
            <div className="max-h-56 overflow-y-auto no-scrollbar rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-background divide-y divide-slate-100 dark:divide-zinc-800/80">
              {roster
                .filter((s) => !selected.some((s2) => s2.id === s.id))
                .slice(0, 20)
                .map((s: any) => (
                  <button
                    key={s.id}
                    type="button"
                    className="w-full text-left px-3 py-2 text-sm hover:bg-muted/50 flex items-center gap-2"
                    onClick={() => setSelected([toSelected(s)])}
                  >
                    <Avatar className="size-7">
                      <AvatarFallback className="text-[10px] bg-muted">{initials(s.name)}</AvatarFallback>
                    </Avatar>
                    <span className="font-medium">{s.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {s.className} · Roll {s.rollNumber}
                    </span>
                  </button>
                ))}
              {rosterLoading && <p className="px-3 py-2 text-sm text-muted-foreground">Searching…</p>}
            </div>
          )}
        </div>
      )}

      {(body.scope === "one-class" || body.scope === "multiple-classes") && (
        <div className="space-y-3">
          <div>
            <h3 className="text-sm font-semibold">Classes</h3>
            <p className="text-xs text-muted-foreground">
              {body.scope === "one-class"
                ? "Pick the class from the source session. Its active roster gets added."
                : "Pick one or more classes from the source session. Their active rosters get added."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {classes.map((c) => {
              const label = `${c.name} - ${c.section}`;
              const on = classPicked(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() =>
                    body.scope === "one-class" ? toggleSingle(c.id) : toggleClass(c.id)
                  }
                  className={`text-xs font-semibold rounded-full border px-3.5 py-1.5 transition-colors cursor-pointer ${
                    on
                      ? "border-brand dark:border-brand bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300"
                      : "border-slate-200/90 dark:border-zinc-800 hover:bg-muted/60"
                  }`}
                >
                  {label}
                </button>
              );
            })}
            {classes.length === 0 && (
              <p className="text-sm text-muted-foreground">No classes found for this school.</p>
            )}
          </div>
        </div>
      )}

      {body.scope === "custom-list" && (
        <div className="space-y-2">
          <FieldLabel>Paste an explicit list of IDs</FieldLabel>
          <textarea
            value={customIds}
            onChange={(e) => setCustomIds(e.target.value)}
            rows={4}
            placeholder="One admission number, roll number or student ID per line or comma-separated"
            className="w-full rounded-md border bg-transparent p-3 text-sm font-mono focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          />
          <Button variant="outline" size="sm" onClick={applyCustomList}>
            Match against active students
          </Button>
        </div>
      )}

      {body.scope === "whole-school" && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              placeholder="Search by name or admission number..."
              className="h-10 pl-10 rounded-full bg-background dark:bg-zinc-900/60 border-slate-200/90 dark:border-zinc-800 focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            className="h-10 px-4 rounded-full border-brand/30 bg-brand/10 text-brand hover:bg-brand/15 dark:bg-brand/15 dark:text-blue-300 dark:hover:bg-brand/25 text-xs font-semibold shrink-0 cursor-pointer"
            disabled={roster.length === 0}
            onClick={() =>
              setSelected(
                Array.from(
                  new Map(
                    [...selected, ...roster.map(toSelected)].map((s) => [s.id, s]),
                  ).values(),
                ),
              )
            }
          >
            {rosterLoading ? "Loading…" : `Add all (${roster.length})`}
          </Button>
        </div>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground tabular-nums">
            Selected · {selected.length}
          </p>
          {selected.length > 0 && (
            <button
              type="button"
              onClick={() => setSelected([])}
              className="text-[11px] font-semibold text-rose-500 hover:text-rose-600 dark:text-rose-400 cursor-pointer transition-colors"
            >
              Clear all
            </button>
          )}
        </div>
        <div className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-background/40 dark:bg-zinc-950/30 overflow-hidden">
          {selected.length === 0 ? (
            <p className="text-sm text-muted-foreground px-4 py-8 text-center">
              Nothing selected yet — pick a class, search a name, or paste a list.
            </p>
          ) : (
            <div className="max-h-80 overflow-y-auto no-scrollbar px-4 divide-y divide-slate-100 dark:divide-zinc-800/80">
              {selected.map((s) => (
                <StudentRow
                  key={s.id}
                  student={s}
                  onRemove={() => setSelected(selected.filter((x) => x.id !== s.id))}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---- Step 3: Eligibility ---- */

function EligibilityStep({
  selected,
  ran,
  onRun,
  overrides,
  onToggleOverride,
}: {
  selected: SelectedStudent[];
  ran: boolean;
  onRun: () => void;
  overrides: Record<string, boolean>;
  onToggleOverride: (id: string) => void;
}) {
  const verdicts = useMemo(
    () => new Map(selected.map((s) => [s.id, evaluateEligibility(s)])),
    [selected],
  );

  const statusOf = (s: SelectedStudent): EligibilityStatus | "not-checked" => {
    if (!ran) return "not-checked";
    if (overrides[s.id]) return "eligible";
    return verdicts.get(s.id)?.status ?? "eligible";
  };

  const counts = selected.reduce(
    (acc, s) => {
      const st = statusOf(s);
      if (st === "not-checked") acc.pending += 1;
      else acc[st] += 1;
      return acc;
    },
    { eligible: 0, warning: 0, blocked: 0, pending: 0 },
  );

  const pill = (st: EligibilityStatus | "not-checked") =>
    st === "not-checked"
      ? "bg-muted text-muted-foreground"
      : ELIGIBILITY_TONES[st];
  const pillLabel = (st: EligibilityStatus | "not-checked") =>
    st === "not-checked" ? "Not checked" : st[0].toUpperCase() + st.slice(1);

  const [page, setPage] = useState(1);
  const perPage = 10;
  const totalPages = Math.max(1, Math.ceil(selected.length / perPage));
  const safePage = Math.min(page, totalPages);
  const visible = selected.slice((safePage - 1) * perPage, safePage * perPage);

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold tracking-tight text-foreground">Review eligibility</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Eligibility runs every applicable rule for {selected.length} students.
          </p>
        </div>
        <Button
          className="w-full sm:w-auto rounded-full h-9 px-5 bg-brand hover:bg-brand/90 text-white gap-2 text-xs font-semibold shrink-0 cursor-pointer"
          onClick={onRun}
          disabled={selected.length === 0}
        >
          <ShieldCheck className="size-4" />
          {ran ? "Re-run eligibility check" : "Run eligibility check"}
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-muted/30 dark:bg-zinc-900/40 overflow-hidden">
        {[
          { label: "Eligible", value: counts.eligible, tone: "text-emerald-600 dark:text-emerald-400" },
          { label: "Warning", value: counts.warning, tone: "text-amber-600 dark:text-amber-400" },
          { label: "Blocked", value: counts.blocked, tone: "text-rose-600 dark:text-rose-400" },
          { label: "Not checked", value: counts.pending, tone: "text-muted-foreground" },
        ].map((c, idx) => (
          <div
            key={c.label}
            className={`px-4 py-3 sm:px-5 sm:py-3.5 border-slate-100 dark:border-zinc-800 ${
              idx % 2 === 0 ? "border-r" : ""
            } ${idx < 2 ? "border-b lg:border-b-0" : ""} ${idx === 1 ? "lg:border-r" : ""}`}
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {c.label}
            </p>
            <p className={`text-xl sm:text-2xl font-bold tabular-nums mt-0.5 ${c.tone}`}>{c.value}</p>
          </div>
        ))}
      </div>

      {/* Mobile Eligibility Cards */}
      <div className="sm:hidden rounded-2xl border border-slate-200/80 dark:border-zinc-800 divide-y divide-slate-100 dark:divide-zinc-800/80 overflow-hidden">
        {selected.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-muted-foreground">
            Select students in the previous step first.
          </div>
        ) : (
          visible.map((s) => {
            const st = statusOf(s);
            const v = verdicts.get(s.id);
            const overridden = Boolean(overrides[s.id]);
            const failedText = !ran
              ? "Not checked yet"
              : overridden
                ? "Overridden by you"
                : v && v.failedRules.length > 0
                  ? v.failedRules.join(", ")
                  : "All rules passed";
            return (
              <div key={s.id} className="p-3.5 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{s.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {s.className ? s.className.replace("-", " - ") : "—"}
                      {s.admissionNo ? ` · ADM ${s.admissionNo}` : ""}
                    </p>
                  </div>
                  <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-medium shrink-0 ${pill(st)}`}>
                    {pillLabel(st)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <p className="text-xs text-muted-foreground truncate">{failedText}</p>
                  {ran && (st === "warning" || st === "blocked") && (
                    <Button variant="outline" size="sm" className="h-7 px-3 rounded-full text-xs shrink-0" onClick={() => onToggleOverride(s.id)}>
                      {overridden ? "Revert" : "Override"}
                    </Button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Eligibility Table */}
      <div className="hidden sm:block rounded-2xl border border-slate-200/80 dark:border-zinc-800 overflow-x-auto no-scrollbar">
        <table className="w-full text-sm">
          <thead className="bg-transparent border-b border-slate-100 dark:border-zinc-800">
            <tr>
              <th className="h-11 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 px-4 whitespace-nowrap">Student</th>
              <th className="h-11 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 px-4 whitespace-nowrap">From class</th>
              <th className="h-11 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 px-4 whitespace-nowrap">Eligibility</th>
              <th className="h-11 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 px-4 whitespace-nowrap">Failed rules</th>
              <th className="h-11 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 px-4 whitespace-nowrap">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80">
            {selected.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-sm text-muted-foreground">
                  Select students in the previous step first.
                </td>
              </tr>
            ) : (
              visible.map((s) => {
                const st = statusOf(s);
                const v = verdicts.get(s.id);
                const overridden = Boolean(overrides[s.id]);
                const failedText = !ran
                  ? "Not checked yet"
                  : overridden
                    ? "Overridden by you"
                    : v && v.failedRules.length > 0
                      ? v.failedRules.join(", ")
                      : "All rules passed";
                return (
                  <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/30 transition-colors">
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <p className="font-semibold text-foreground">{s.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {s.admissionNo ? `ADM ${s.admissionNo}` : "No admission no."}
                      </p>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-muted-foreground whitespace-nowrap">
                      {s.className ? s.className.replace("-", " - ") : "—"}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold ${pill(st)}`}>
                        {pillLabel(st)}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-muted-foreground whitespace-nowrap">{failedText}</td>
                    <td className="px-4 py-2.5 text-right whitespace-nowrap">
                      {ran && (st === "warning" || st === "blocked") ? (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 px-3.5 rounded-full text-xs font-semibold border-slate-200/90 dark:border-zinc-700 cursor-pointer"
                          onClick={() => onToggleOverride(s.id)}
                        >
                          {overridden ? "Revert override" : "Override"}
                        </Button>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="tabular-nums">
            Showing {(safePage - 1) * perPage + 1}–{Math.min(safePage * perPage, selected.length)} of {selected.length}
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              className="h-8 px-3.5 rounded-full text-xs font-semibold cursor-pointer"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Prev
            </Button>
            <span className="px-2 font-semibold text-foreground tabular-nums">
              {safePage} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              className="h-8 px-3.5 rounded-full text-xs font-semibold cursor-pointer"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---- Step 4: Placement ---- */

function PlacementStep({
  selected,
  placements,
  setPlacement,
  applyClassToAll,
}: {
  selected: SelectedStudent[];
  placements: Record<string, PlacementRow>;
  setPlacement: (id: string, patch: Partial<PlacementRow>) => void;
  applyClassToAll: (classId: string) => void;
}) {
  const { data: classes = [], isLoading } = useClassOptions<{ id: string; name: string; section: string }>();

  const labelFor = (id: string) => {
    const c = classes.find((x) => x.id === id);
    return c ? `${c.name} - ${c.section}` : "";
  };

  const [page, setPage] = useState(1);
  const perPage = 10;
  const totalPages = Math.max(1, Math.ceil(selected.length / perPage));
  const safePage = Math.min(page, totalPages);
  const visible = selected.slice((safePage - 1) * perPage, safePage * perPage);

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold tracking-tight text-foreground">Place students</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Assign target class, roll, and registration number for {selected.length} students.
          </p>
        </div>
        {!isLoading && classes.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-muted-foreground whitespace-nowrap">Apply to all:</span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 rounded-full px-3.5 gap-1.5 min-w-[132px] justify-between text-xs font-medium border-slate-200/90 dark:border-zinc-700 cursor-pointer">
                  <span className="truncate">Select class</span>
                  <ChevronDown className="size-3.5 text-muted-foreground shrink-0" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="max-h-64 overflow-y-auto no-scrollbar rounded-2xl p-1.5 shadow-lg">
                {classes.map((c) => (
                  <DropdownMenuItem key={c.id} className="rounded-xl text-xs font-medium cursor-pointer" onSelect={() => applyClassToAll(c.id)}>
                    {`${c.name} - ${c.section}`}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>

      {isLoading ? null : classes.length === 0 ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 dark:border-amber-900 dark:bg-amber-900/20 p-4 text-sm text-amber-800 dark:text-amber-300">
          No classes loaded yet for the target session.
        </div>
      ) : null}

      {/* Mobile Placement Cards */}
      <div className="sm:hidden rounded-2xl border border-slate-200/80 dark:border-zinc-800 divide-y divide-slate-100 dark:divide-zinc-800/80 overflow-hidden">
        {selected.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-muted-foreground">
            Select students in the previous step first.
          </div>
        ) : (
          visible.map((s) => {
            const p = placements[s.id] ?? defaultPlacement();
            const isPromote = p.decision === "promote";
            return (
              <div key={s.id} className="p-3.5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{s.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {[s.className.replace("-", " - "), s.rollNumber].filter(Boolean).join(" · ") || "—"}
                    </p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        className={`text-[11px] px-2.5 py-0.5 rounded-full font-medium shrink-0 ${DECISION_TONES[p.decision]}`}
                      >
                        {DECISIONS.find((d) => d.key === p.decision)?.label}
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {DECISIONS.map((d) => (
                        <DropdownMenuItem key={d.key} onSelect={() => setPlacement(s.id, { decision: d.key })}>
                          {d.label}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {isPromote && (
                  <div className="grid grid-cols-2 gap-2 pt-0.5">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" className="col-span-2 h-9 rounded-full justify-between font-normal text-xs">
                          <span className={p.classId ? "truncate" : "text-muted-foreground truncate"}>
                            {p.classId ? labelFor(p.classId) : "Select target class"}
                          </span>
                          <ChevronDown className="size-3.5 text-muted-foreground shrink-0" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="max-h-64 overflow-y-auto">
                        {classes.length === 0 ? (
                          <DropdownMenuItem disabled>No classes available</DropdownMenuItem>
                        ) : (
                          classes.map((c) => (
                            <DropdownMenuItem key={c.id} onSelect={() => setPlacement(s.id, { classId: c.id })}>
                              {`${c.name} - ${c.section}`}
                            </DropdownMenuItem>
                          ))
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <Input
                      value={p.roll}
                      onChange={(e) => setPlacement(s.id, { roll: e.target.value })}
                      placeholder="Roll"
                      className="h-9 rounded-full px-3 text-xs"
                    />
                    <Input
                      value={p.regNo}
                      onChange={(e) => setPlacement(s.id, { regNo: e.target.value })}
                      placeholder="Reg. no."
                      className="h-9 rounded-full px-3 text-xs"
                    />
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Placement Table */}
      <div className="hidden sm:block rounded-2xl border border-slate-200/80 dark:border-zinc-800 overflow-x-auto no-scrollbar">
        <table className="w-full min-w-[680px] text-sm">
          <thead className="bg-transparent border-b border-slate-100 dark:border-zinc-800">
            <tr>
              <th className="h-11 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 pl-4 pr-2 whitespace-nowrap">Student</th>
              <th className="h-11 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 px-2 whitespace-nowrap">From</th>
              <th className="h-11 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 px-2 whitespace-nowrap">Decision</th>
              <th className="h-11 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 px-2 whitespace-nowrap">To class</th>
              <th className="h-11 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 px-2 whitespace-nowrap">Roll</th>
              <th className="h-11 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 pl-2 pr-5 whitespace-nowrap">Reg. no.</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80">
            {selected.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-muted-foreground">
                  Select students in the previous step first.
                </td>
              </tr>
            ) : (
              visible.map((s) => {
                const p = placements[s.id] ?? defaultPlacement();
                const isPromote = p.decision === "promote";
                return (
                  <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/30 transition-colors">
                    <td className="pl-4 pr-2 py-2.5 whitespace-nowrap">
                      <p className="font-semibold text-foreground text-[13px] whitespace-nowrap">{s.name}</p>
                      <p className="text-[11px] text-muted-foreground whitespace-nowrap">
                        {s.admissionNo ? `ADM ${s.admissionNo}` : "No adm. no."}
                      </p>
                    </td>
                    <td className="px-2 py-2.5 text-xs text-muted-foreground whitespace-nowrap">
                      {[s.className.replace("-", " - "), s.rollNumber].filter(Boolean).join(" · ") || "—"}
                    </td>
                    <td className="px-2 py-2.5 whitespace-nowrap">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            className={`inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full font-semibold cursor-pointer whitespace-nowrap ${DECISION_TONES[p.decision]}`}
                          >
                            {DECISIONS.find((d) => d.key === p.decision)?.label}
                            <ChevronDown className="size-3 opacity-75 shrink-0" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="rounded-2xl p-1.5 shadow-lg">
                          {DECISIONS.map((d) => (
                            <DropdownMenuItem key={d.key} className="rounded-xl text-xs font-medium cursor-pointer" onSelect={() => setPlacement(s.id, { decision: d.key })}>
                              {d.label}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                    <td className="px-2 py-2.5 whitespace-nowrap">
                      {isPromote ? (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm" className="h-8 rounded-full px-3 gap-1.5 w-[120px] justify-between font-normal text-xs bg-background dark:bg-zinc-900/60 border-slate-200/90 dark:border-zinc-800 cursor-pointer">
                              <span className={p.classId ? "truncate" : "text-muted-foreground truncate"}>
                                {p.classId ? labelFor(p.classId) : "Select class"}
                              </span>
                              <ChevronDown className="size-3.5 text-muted-foreground shrink-0" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start" className="max-h-64 overflow-y-auto no-scrollbar rounded-2xl p-1.5 shadow-lg">
                            {classes.length === 0 ? (
                              <DropdownMenuItem disabled className="rounded-xl text-xs">No classes available</DropdownMenuItem>
                            ) : (
                              classes.map((c) => (
                                <DropdownMenuItem key={c.id} className="rounded-xl text-xs font-medium cursor-pointer" onSelect={() => setPlacement(s.id, { classId: c.id })}>
                                  {`${c.name} - ${c.section}`}
                                </DropdownMenuItem>
                              ))
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      ) : (
                        <span className="text-xs text-muted-foreground">Not required</span>
                      )}
                    </td>
                    <td className="px-2 py-2.5 whitespace-nowrap">
                      <Input
                        value={p.roll}
                        disabled={!isPromote}
                        onChange={(e) => setPlacement(s.id, { roll: e.target.value })}
                        placeholder="Roll"
                        className="h-8 w-[64px] rounded-full px-3 text-xs tabular-nums bg-background dark:bg-zinc-900/60 border-slate-200/90 dark:border-zinc-800 focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
                      />
                    </td>
                    <td className="pl-2 pr-5 py-2.5 whitespace-nowrap">
                      <Input
                        value={p.regNo}
                        disabled={!isPromote}
                        onChange={(e) => setPlacement(s.id, { regNo: e.target.value })}
                        placeholder="Reg. no."
                        className="h-8 w-[84px] rounded-full px-3 text-xs tabular-nums bg-background dark:bg-zinc-900/60 border-slate-200/90 dark:border-zinc-800 focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
                      />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="tabular-nums">
            Showing {(safePage - 1) * perPage + 1}–{Math.min(safePage * perPage, selected.length)} of {selected.length}
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              className="h-8 px-3.5 rounded-full text-xs font-semibold cursor-pointer"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Prev
            </Button>
            <span className="px-2 font-semibold text-foreground tabular-nums">
              {safePage} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              className="h-8 px-3.5 rounded-full text-xs font-semibold cursor-pointer"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---- Wizard shell ---- */
interface PromotionWizardProps {
  run: PromotionRun | null;
  onExit: () => void;
}

export function PromotionWizard({ run, onExit }: PromotionWizardProps) {
  const queryClient = useQueryClient();
  const { academicYears } = useAcademicYears();
  const currentYearName: string =
    academicYears.find((y: any) => y.isCurrent)?.name ?? academicYears[0]?.name ?? "";

  const [step, setStep] = useState(1);
  const [body, setBodyState] = useState<RunSaveBody>(() =>
    run
      ? {
          scope: run.scope,
          fromSession: run.fromSession,
          toSession: run.toSession ?? "",
          effectiveDate: run.effectiveDate ?? "",
          studentIds: [],
        }
      : { scope: typeof window !== "undefined" && new URLSearchParams(window.location.search).get("classId") ? "one-class" : "multiple-classes", fromSession: "", toSession: "", effectiveDate: "", studentIds: [] },
  );
  const [selected, setSelected] = useState<SelectedStudent[]>([]);

  const [runId, setRunId] = useState<string | null>(run?.id ?? null);
  const [savedAt, setSavedAt] = useState<string | null>(
    run ? new Date(run.updatedAt).toLocaleTimeString("en-US") : null,
  );
  const [saving, setSaving] = useState(false);

  // Eligibility and placement live here, not in the step, so moving back and forth
  // along the rail keeps what the user ran and set. They are wizard state, not saved.
  const [eligRan, setEligRan] = useState(false);
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});
  const [placements, setPlacements] = useState<Record<string, PlacementRow>>({});

  const toggleOverride = (id: string) =>
    setOverrides((prev) => ({ ...prev, [id]: !prev[id] }));

  const setPlacement = (id: string, patch: Partial<PlacementRow>) =>
    setPlacements((prev) => ({
      ...prev,
      [id]: { ...defaultPlacement(), ...prev[id], ...patch },
    }));

  const applyClassToAll = (classId: string) =>
    setPlacements((prev) => {
      const next = { ...prev };
      selected.forEach((s) => {
        const row = next[s.id] ?? defaultPlacement();
        if (row.decision === "promote") next[s.id] = { ...row, classId };
      });
      return next;
    });

  // The source session is the tenant's current one unless a draft names another,
  // so it is derived rather than copied into state while the sessions query lands.
  const form: RunSaveBody =
    body.fromSession || run || !currentYearName
      ? body
      : { ...body, fromSession: currentYearName };

  // Continue-a-draft: load the saved list so the SELECTED region reflects the row.
  useEffect(() => {
    if (!run || run.studentIds.length === 0) return;
    let active = true;
    fetchAllStudents({ status: "active" })
      .then((items) => {
        if (!active) return;
        setSelected(items.filter((s: any) => run.studentIds.includes(s.id)).map(toSelected));
      })
      .catch(() => toast.error("Failed to load the draft's saved students"));
    return () => {
      active = false;
    };
  }, [run]);

  const setBody = useCallback((patch: Partial<RunSaveBody>) => {
    setBodyState((b) => ({ ...b, ...patch }));
  }, []);

  const saveDraft = async () => {
    if (!form.fromSession.trim()) {
      toast.error("Pick the source session first");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        studentIds: selected.map((s) => s.id),
      };
      const res = await apiFetch("/api/promotions/runs", {
        method: runId ? "PUT" : "POST",
        body: JSON.stringify(runId ? { id: runId, ...payload } : payload),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Failed to save draft");
      const json = await res.json();
      if (!runId) setRunId(json.id);
      setSavedAt(new Date(json.updatedAt ?? Date.now()).toLocaleTimeString("en-US"));
      queryClient.invalidateQueries({ queryKey: ["promotion-runs"] });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const canAdvance =
    step === 1
      ? Boolean(form.scope && form.fromSession.trim())
      : step === 2
        ? selected.length > 0
        : true;

  const active = WIZARD_STEPS[step - 1];

  return (
    <div className="space-y-6">
      {/* Top Navigation & Title Row */}
      <div className="flex items-center justify-between sm:grid sm:grid-cols-[1fr_auto_1fr] gap-3">
        <div className="justify-self-start">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-card px-3.5 text-xs font-semibold text-foreground shadow-2xs transition-colors hover:bg-muted/60 cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="size-3.5 stroke-[2.25] text-muted-foreground" />
            <span>Back<span className="hidden sm:inline"> to promotion hub</span></span>
          </button>
        </div>

        <div className="inline-flex items-center gap-2 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-card px-3.5 sm:px-4 text-xs font-semibold text-foreground shadow-2xs">
          <span className="hidden sm:inline">New Promotion</span>
          <span className="rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums">
            Step {step}/7
          </span>
        </div>

        <div className="hidden sm:block" />
      </div>

      <div className="grid lg:grid-cols-[248px_1fr] gap-4 lg:gap-6">
        {/* Mobile compact horizontal step pills */}
        <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {WIZARD_STEPS.map((s) => {
            const done = s.n < step;
            const live = s.n <= 4;
            const active = s.n === step;
            return (
              <button
                key={s.n}
                type="button"
                disabled={!live}
                onClick={() => live && setStep(s.n)}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors ${
                  active
                    ? "bg-brand/10 dark:bg-brand/20 border-brand/30 text-brand dark:text-blue-300"
                    : done
                      ? "bg-card border-slate-200/90 dark:border-zinc-800 text-foreground"
                      : "bg-card/60 border-slate-200/70 dark:border-zinc-800 text-muted-foreground"
                } ${!live ? "opacity-55" : "cursor-pointer"}`}
              >
                <span
                  className={`size-4.5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                    done
                      ? "bg-brand/15 text-brand dark:bg-brand/25 dark:text-blue-300"
                      : active
                        ? "bg-brand text-white"
                        : "bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400"
                  }`}
                >
                  {done ? <Check className="size-2.5" /> : s.n}
                </span>
                <span className="whitespace-nowrap">{s.title}</span>
              </button>
            );
          })}
        </div>

        {/* Desktop Step rail */}
        <aside className="hidden lg:block lg:sticky lg:top-6 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-card p-3 shadow-2xs h-fit">
          <ol className="space-y-1">
            {WIZARD_STEPS.map((s) => {
              const done = s.n < step;
              const live = s.n <= 4;
              return (
                <li key={s.n}>
                  <button
                    type="button"
                    disabled={!live}
                    onClick={() => live && setStep(s.n)}
                    className={`w-full text-left rounded-xl px-3 py-2.5 flex items-start gap-3 transition-colors ${
                      s.n === step
                        ? "bg-brand/10 dark:bg-brand/15 cursor-pointer"
                        : live
                          ? "hover:bg-muted/60 cursor-pointer"
                          : "opacity-50 cursor-not-allowed"
                    }`}
                  >
                    <span
                      className={`size-6 rounded-full text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums ${
                        done
                          ? "bg-brand/15 text-brand dark:bg-brand/25 dark:text-blue-300"
                          : s.n === step
                            ? "bg-brand text-white"
                            : "bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400"
                      }`}
                    >
                      {done ? <Check className="size-3.5" /> : s.n}
                    </span>
                    <span className="min-w-0">
                      <span className={`block text-xs font-semibold ${s.n === step ? "text-brand dark:text-blue-300" : "text-foreground"}`}>
                        {s.title}
                      </span>
                      <span className="block text-[11px] text-muted-foreground truncate">{s.sub}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          {savedAt && <p className="pt-2.5 pl-3 text-[11px] text-muted-foreground">Saved at {savedAt}</p>}
        </aside>

      {/* Step body */}
      <div className="flex flex-col rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-card shadow-2xs min-w-0 overflow-hidden">
        <div className="flex-1 p-4 sm:p-6 space-y-5">
        {step === 1 && <ScopeStep body={form} setBody={setBody} currentYearName={currentYearName} />}
        {step === 2 && <SelectionStep body={form} selected={selected} setSelected={setSelected} />}
        {step === 3 && (
          <EligibilityStep
            selected={selected}
            ran={eligRan}
            onRun={() => setEligRan(true)}
            overrides={overrides}
            onToggleOverride={toggleOverride}
          />
        )}
        {step === 4 && (
          <PlacementStep
            selected={selected}
            placements={placements}
            setPlacement={setPlacement}
            applyClassToAll={applyClassToAll}
          />
        )}
        {step > 4 && (
          <div className="flex flex-col items-center justify-center text-center py-14 sm:py-20 px-4">
            <div className="size-12 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5 dark:ring-brand/10 flex items-center justify-center mb-4">
              <Clock className="size-5" aria-hidden="true" />
            </div>
            <span className="rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 px-2.5 py-0.5 text-[11px] font-semibold mb-2.5">
              Coming soon · Step {active.n} of 7
            </span>
            <h2 className="text-base sm:text-lg font-bold tracking-tight text-foreground">
              {active.title}
            </h2>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm leading-relaxed">
              {active.sub}. This step is still in progress — save your draft and it will be ready here when you return.
            </p>
          </div>
        )}

        </div>

        <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-card flex items-center justify-between gap-2 border-t border-slate-100 dark:border-zinc-800">
          <Button
            variant="outline"
            onClick={saveDraft}
            disabled={saving}
            className="h-9 rounded-full px-3.5 sm:px-4 text-xs font-semibold border-slate-200/90 dark:border-zinc-700 shadow-2xs cursor-pointer shrink-0"
          >
            {saving ? "Saving..." : <span>Save<span className="hidden sm:inline"> as draft</span></span>}
          </Button>
          <div className="flex items-center gap-2 shrink-0">
            {step > 1 && (
              <Button
                variant="outline"
                onClick={() => setStep(step - 1)}
                className="h-9 rounded-full px-3.5 sm:px-4 text-xs font-semibold border-slate-200/90 dark:border-zinc-700 cursor-pointer"
              >
                Back
              </Button>
            )}
            {step < 7 && (
              <Button
                className="h-9 rounded-full bg-brand hover:bg-brand/90 text-white px-4 sm:px-5 text-xs font-semibold gap-1.5 shadow-2xs cursor-pointer disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500 disabled:opacity-100"
                disabled={!canAdvance}
                onClick={() => setStep(step + 1)}
              >
                Next
                <ArrowRight className="size-3.5" />
              </Button>
            )}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
