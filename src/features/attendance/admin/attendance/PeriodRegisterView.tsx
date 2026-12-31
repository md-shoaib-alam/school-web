"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, FileSpreadsheet, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAppStore } from "@/store/use-app-store";
import { cn } from "@/lib/utils";
import type { ClassItem } from "./ClassRegisterList";
import type { AttendanceRecordItem, StudentRow } from "./ClassRegisterView";
import { formatMonthLabel, getNextMonth, getPrevMonth } from "./calendar-utils";
import { buildRegister, labels, rate, subjectName, type RegisterDay } from "./period-register";

interface Props {
  month: string;
  classes: ClassItem[];
  selected: ClassItem;
  days: RegisterDay[];
  students: StudentRow[];
  daily: AttendanceRecordItem[];
  summary: boolean;
  onTab: (tab: "summary" | "register") => void;
  back: () => void;
  navigate: (slug: string, month: string) => void;
  onDaily?: () => void;
}

const control = "h-10 w-full min-w-0 rounded-xl border bg-background px-2 text-xs sm:text-sm";
const nameCell = "sticky left-0 z-10 w-28 min-w-28 max-w-28 sm:w-44 sm:min-w-44 sm:max-w-44 border-r bg-card px-2.5 py-2 text-left";
const heading = "whitespace-nowrap bg-muted px-2 py-3 text-center font-medium text-muted-foreground";
const tone = {
  present: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  halfDay: "bg-orange-500/10 text-orange-700 dark:text-orange-300",
  absent: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
  pending: "bg-muted text-muted-foreground",
  late: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  leave: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
};

export function PeriodRegisterView({ month, classes, selected, days, students, daily, summary, onTab, back, navigate, onDaily }: Props) {
  const school = useAppStore(state => state.currentTenantName);
  const [period, setPeriod] = useState("");
  const [subject, setSubject] = useState("");
  const [search, setSearch] = useState("");
  const [detail, setDetail] = useState<{ student: string; date: string } | null>(null);
  const [busy, setBusy] = useState("");
  const lessons = days.flatMap(d => d.lessons);
  const periods = [...new Set(lessons.map(l => l.periodNumber))].sort((a,b) => a-b);
  const subjects = [...new Set(lessons.map(subjectName))].sort();
  const register = useMemo(() => {
    const term = search.trim().toLowerCase();
    const visible = students.filter(s => [s.name, s.rollNumber, s.admissionNo].some(v => String(v ?? "").toLowerCase().includes(term)));
    const calendar = new Map(days.map(day => [day.date, day]));
    for (const { date } of daily) if (!calendar.has(date)) {
      calendar.set(date, { date, entries: {}, lessons: [], marked: false, presentPercent: 0, halfDayPercent: 0 });
    }
    return buildRegister(visible, [...calendar.values()].sort((a,b) => a.date.localeCompare(b.date)), daily, period, subject);
  }, [students, days, daily, period, subject, search]);
  const { columns, rows, total } = register;
  const person = rows.find(r => r.student.id === detail?.student);
  const cell = person?.cells.find(c => c.day.date === detail?.date);
  const classLabel = [selected.name, selected.section].filter(Boolean).join(" · ");
  const monthLabel = formatMonthLabel(month);
  const go = (next: string) => navigate(selected.slug!, next);
  const exportFile = async (type: "PDF" | "Excel") => {
    setBusy(type);
    try {
      const { exportPeriodRegister } = await import("./templates/period-register-export");
      await exportPeriodRegister(register, type, [school, classLabel, monthLabel, period && "P" + period, subject].filter(Boolean).join(" · "), month);
    } catch {
      toast.error("Could not export the register. Please try again.");
    } finally {
      setBusy("");
    }
  };

  return (
    <section aria-label="Period attendance register" className="min-w-0 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" className="rounded-full" onClick={back}><ChevronLeft />Classes</Button>
        <h2 className="mr-auto text-sm font-semibold sm:text-base">Period register</h2>
        {onDaily && <Button variant="outline" size="sm" onClick={onDaily}>Daily register</Button>}
        <div className="flex gap-2">
          {(["PDF", "Excel"] as const).map(type => (
            <Button key={type} size="sm" variant="outline" className="rounded-full" disabled={!!busy || !rows.length || !columns.length}
              onClick={() => exportFile(type)}>
              {busy === type ? <Loader2 className="animate-spin" /> : type === "PDF" ? <FileText /> : <FileSpreadsheet />}{type}
            </Button>
          ))}
        </div>
      </div>
      <div className="min-w-0 space-y-3 rounded-2xl border bg-card p-3 sm:p-4">
        <div className="grid min-w-0 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          <select className={control} aria-label="Class" value={selected.id}
            onChange={e => { const cls = classes.find(c => c.id === e.target.value); if (cls?.slug) navigate(cls.slug, month); }}>
            {classes.map(c => <option key={c.id} value={c.id}>{[c.name, c.section].filter(Boolean).join(" · ")}</option>)}
          </select>
          <div className="flex min-w-0 items-center justify-between rounded-xl border bg-background">
            <Button variant="ghost" size="icon" aria-label="Previous month" onClick={() => go(getPrevMonth(month))}><ChevronLeft /></Button>
            <span className="text-xs font-semibold sm:text-sm">{monthLabel}</span>
            <Button variant="ghost" size="icon" aria-label="Next month" onClick={() => go(getNextMonth(month))}><ChevronRight /></Button>
          </div>
          <Input aria-label="Search students" type="search" placeholder="Name, roll or admission no." value={search}
            onChange={e => setSearch(e.target.value)} className="h-10 min-w-0 rounded-xl sm:col-span-2 lg:col-span-1" />
        </div>
        <div className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-3">
          <select className={control} aria-label="Period" value={period} onChange={e => setPeriod(e.target.value)}>
            <option value="">All periods</option>
            {periods.map(n => <option key={n} value={n}>Period {n}</option>)}
          </select>
          <select className={control} aria-label="Subject" value={subject} onChange={e => setSubject(e.target.value)}>
            <option value="">All subjects</option>
            {subjects.map(s => <option key={s}>{s}</option>)}
          </select>
          <div className="col-span-2 grid grid-cols-2 rounded-xl bg-muted p-1 sm:col-span-1">
            {(["register","summary"] as const).map(tab => (
              <button key={tab} aria-pressed={summary === (tab === "summary")} onClick={() => onTab(tab)}
                className="rounded-lg py-2 text-xs font-medium capitalize aria-pressed:bg-background aria-pressed:shadow-sm">{tab}</button>
            ))}
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-2 border-t pt-3 sm:grid-cols-4">
          {[["Attendance", rate(total)], ["Attended", total.attended], ["Absent", total.absent], ["Unmarked", total.pending]].map(([label,value]) => (
            <div key={label} className="rounded-xl bg-muted/50 px-3 py-2">
              <dt className="text-xs text-muted-foreground">{label}</dt><dd className="font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Attended / marked periods. Late counts as attended. Leave, unmarked periods and daily entries are excluded from the percentage.
          {!summary && " A dot means marks are pending. Tap a cell for the full day."}
        </p>
      </div>
      {!rows.length || !columns.length ? (
        <div className="rounded-2xl border bg-card p-6 text-center text-sm text-muted-foreground">
          {!rows.length ? "No matching students." : period || subject ? "No lessons match these filters." : "No scheduled lessons or records for this month."}
        </div>
      ) : (
        <div role="region" aria-label="Monthly register" tabIndex={0} className="isolate max-h-[65dvh] max-w-full overflow-auto overscroll-x-contain rounded-2xl border bg-card">
          <table className="w-full border-separate border-spacing-0 text-center text-xs tabular-nums">
            <thead className="sticky top-0 z-20">
              <tr>
                <th scope="col" className={cn(nameCell,"bg-muted")}>Student</th>
                <th scope="col" className={heading}>Rate</th>
                {summary ? ["Attended","Late","Absent","Leave","Unmarked"].map(h => <th key={h} className={heading}>{h}</th>) :
                  columns.map(d => <th key={d.date} scope="col" className={cn(heading,"min-w-16")}>
                    {d.date.slice(-2)} <span className="block text-[10px]">{new Date(d.date + "T12:00:00").toLocaleDateString("en-IN",{weekday:"short"})}</span>
                  </th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map(({student, totals, cells}) => (
                <tr key={student.id} className="[&>*]:border-t">
                  <th scope="row" className={cn(nameCell,"break-words font-medium")}>
                    {student.name}<span className="block text-[10px] text-muted-foreground">Roll {student.rollNumber || "—"}</span>
                  </th>
                  <td className="px-2 font-semibold">{rate(totals)}</td>
                  {summary ? [totals.attended,totals.late,totals.absent,totals.leave,totals.pending].map((n,i) =>
                    <td key={i}>{n}</td>) : cells.map(c => (
                    <td key={c.day.date} className="p-1">
                      <button className={cn("min-h-10 w-full whitespace-nowrap rounded-lg px-1.5 font-semibold",tone[c.status])}
                        aria-label={`${student.name}, ${c.day.date}, ${c.text}, day ${labels[c.status]}`}
                        onClick={() => setDetail({student:student.id,date:c.day.date})}>{c.text}</button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {summary && register.subjects.length > 0 && (
        <div className="divide-y rounded-2xl border bg-card px-4">
          <h3 className="py-3 text-sm font-semibold">Attendance by subject</h3>
          {register.subjects.map(([name,t]) => <div key={name} className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs">
            <span className="min-w-0 break-words font-medium">{name}</span>
            <span>{t.attended}/{t.attended+t.absent} · {t.pending} unmarked · <strong>{rate(t)}</strong></span>
          </div>)}
        </div>
      )}
      <Dialog open={!!cell} onOpenChange={open => { if (!open) setDetail(null); }}>
        {cell && person && <DialogContent className="max-h-[85dvh] w-[calc(100%-1rem)] max-w-md overflow-y-auto rounded-2xl p-4">
          <DialogHeader className="min-w-0 pr-5 text-left">
            <DialogTitle className="break-words">{person.student.name}</DialogTitle>
            <DialogDescription>{classLabel} · {cell.day.date}</DialogDescription>
          </DialogHeader>
          <div className={cn("rounded-xl px-3 py-2 text-sm font-medium",tone[cell.status])}>
            {cell.old ? "Daily entry" : "Full day"} · {labels[cell.status]}
          </div>
          {!cell.old && <>
            <p className="text-xs text-muted-foreground">{cell.entry?.approvedLeave ? "Approved full-day leave" :
              `Present from ${cell.day.presentPercent}% · Half day from ${cell.day.halfDayPercent}%`}</p>
            <ol className="min-w-0 divide-y">
              {cell.day.lessons.map(l => {
                const mark = cell.entry?.approvedLeave ? "leave" : cell.entry?.statuses[l.periodNumber-1];
                return <li key={l.periodNumber} className="flex flex-wrap items-center gap-2 py-3">
                  <span className="text-xs font-semibold text-muted-foreground">P{l.periodNumber}</span>
                  <div className="min-w-0 flex-1 basis-24 break-words">
                    <p className="text-sm font-semibold">{subjectName(l)}</p>
                    <p className="text-xs text-muted-foreground">{[l.startTime && l.endTime && l.startTime+"–"+l.endTime,l.teacherName].filter(Boolean).join(" · ")}</p>
                  </div>
                  <span className={cn("rounded-full px-2 py-1 text-xs",tone[mark || "pending"])}>{mark ? labels[mark] : "Unmarked"}</span>
                </li>;
              })}
            </ol>
          </>}
        </DialogContent>}
      </Dialog>
    </section>
  );
}
