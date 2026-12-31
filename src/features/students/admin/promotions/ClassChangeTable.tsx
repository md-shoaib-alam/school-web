"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowLeftRight, GraduationCap } from "lucide-react";

export type RosterStudent = {
  id: string;
  name: string;
  username?: string | null;
  rollNumber: string;
  classId?: string;
  className?: string;
  gender?: string;
  status?: string;
  avatar?: string | null;
  photo?: string | null;
};

interface ClassChangeTableProps {
  students: RosterStudent[];
  isSelected: (id: string) => boolean;
  onToggle: (student: RosterStudent) => void;
  onToggleAll: (selected: boolean) => void;
  onChange: (student: RosterStudent) => void;
  canChange: boolean;
}

const StatusPill = ({ status }: { status?: string }) => {
  const inactive = status?.toLowerCase() === "inactive";
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[12px] font-medium ${
        inactive
          ? "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800"
          : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-800"
      }`}
    >
      <span className={`size-1.5 rounded-full ${inactive ? "bg-amber-500" : "bg-emerald-500"}`} />
      {status ? status.charAt(0).toUpperCase() + status.slice(1).toLowerCase() : "Active"}
    </span>
  );
};

export function ClassChangeTable({
  students,
  isSelected,
  onToggle,
  onToggleAll,
  onChange,
  canChange,
}: ClassChangeTableProps) {
  const allOnPageSelected =
    students.length > 0 && students.every((student) => isSelected(student.id));

  return (
    <>
      {/* Mobile Card List */}
      <div className="sm:hidden divide-y divide-slate-100 dark:divide-zinc-800/70">
        {students.length > 0 && (
          <div className="flex items-center justify-between px-3.5 py-2.5 bg-transparent border-b border-slate-100 dark:border-zinc-800">
            <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-600 dark:text-zinc-300 cursor-pointer">
              <Checkbox
                checked={allOnPageSelected}
                disabled={!canChange}
                onCheckedChange={(checked) => onToggleAll(checked === true)}
                aria-label="Select all students on this page"
              />
              <span>Select all</span>
            </label>
            <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
              {students.length} shown
            </span>
          </div>
        )}

        {students.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="size-12 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5 dark:ring-brand/10 flex items-center justify-center mb-4">
              <GraduationCap className="size-5" />
            </div>
            <p className="text-sm font-semibold text-foreground">No students match these filters</p>
          </div>
        ) : (
          students.map((student) => {
            const initials = student.name
              .split(" ")
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();
            const photoUrl = student.avatar || student.photo;
            const inactive = student.status?.toLowerCase() === "inactive";

            return (
              <div
                key={student.id}
                onClick={() => canChange && onToggle(student)}
                className={`flex items-center gap-2.5 px-3.5 py-3 transition-colors ${
                  canChange ? "cursor-pointer" : ""
                } ${
                  isSelected(student.id)
                    ? "bg-brand/5 dark:bg-brand/10 hover:bg-brand/10 dark:hover:bg-brand/15"
                    : "hover:bg-slate-50/70 dark:hover:bg-zinc-800/30"
                }`}
              >
                <div onClick={(e) => e.stopPropagation()} className="shrink-0 flex items-center">
                  <Checkbox
                    checked={isSelected(student.id)}
                    disabled={!canChange}
                    onCheckedChange={() => onToggle(student)}
                    aria-label={`Select ${student.name}`}
                  />
                </div>
                <div className="size-9 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 flex items-center justify-center text-xs font-semibold shrink-0 overflow-hidden">
                  {photoUrl ? (
                    <img src={photoUrl} alt={student.name} className="size-full object-cover" />
                  ) : (
                    initials
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <p className="font-semibold text-sm text-slate-900 dark:text-zinc-100 truncate">
                      {student.name}
                    </p>
                    <span
                      className={`size-1.5 rounded-full shrink-0 ${inactive ? "bg-amber-500" : "bg-emerald-500"}`}
                      title={student.status || "Active"}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground truncate mt-0.5 tabular-nums">
                    {student.className || "Unassigned"}
                    {student.rollNumber ? ` · #${student.rollNumber}` : ""}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-3 rounded-full border border-brand/25 bg-brand/10 hover:bg-brand/15 text-brand dark:text-blue-300 text-xs font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                  disabled={!canChange}
                  onClick={(e) => {
                    e.stopPropagation();
                    onChange(student);
                  }}
                >
                  <ArrowLeftRight className="size-3" />
                  <span>Change</span>
                </Button>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden sm:block overflow-x-auto">
        <Table>
          <TableHeader className="bg-transparent">
            <TableRow className="hover:bg-transparent border-b border-slate-100 dark:border-zinc-800">
              <TableHead className="h-12 w-12 pl-4">
                <Checkbox
                  checked={allOnPageSelected}
                  disabled={!canChange || students.length === 0}
                  onCheckedChange={(checked) => onToggleAll(checked === true)}
                  aria-label="Select all students on this page"
                />
              </TableHead>
              <TableHead className="h-12 text-[11px] font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider whitespace-nowrap">
                STUDENT
              </TableHead>
              <TableHead className="h-12 text-[11px] font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider whitespace-nowrap">
                ADMISSION NO.
              </TableHead>
              <TableHead className="h-12 text-[11px] font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider whitespace-nowrap">
                CURRENT CLASS
              </TableHead>
              <TableHead className="h-12 text-[11px] font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider whitespace-nowrap">
                ROLL NO.
              </TableHead>
              <TableHead className="h-12 text-[11px] font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider whitespace-nowrap">
                GENDER
              </TableHead>
              <TableHead className="h-12 text-[11px] font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider whitespace-nowrap">
                STATUS
              </TableHead>
              <TableHead className="h-12 w-32 text-right pr-5 text-[11px] font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider whitespace-nowrap">
                ACTIONS
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={8} className="text-center py-14">
                  <div className="flex flex-col items-center justify-center">
                    <div className="size-14 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5 dark:ring-brand/10 flex items-center justify-center mb-4">
                      <GraduationCap className="size-6" />
                    </div>
                    <p className="text-sm font-semibold text-foreground">No students match these filters</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              students.map((student) => {
                const initials = student.name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();
                const photoUrl = student.avatar || student.photo;
                const admissionNo = student.username
                  ? (student.username.startsWith("STU") ? student.username.replace("STU", "ADM") : student.username)
                  : "–";

                return (
                  <TableRow
                    key={student.id}
                    onClick={() => canChange && onToggle(student)}
                    className={`transition-colors border-b border-slate-100 dark:border-zinc-800/80 last:border-none ${
                      canChange ? "cursor-pointer" : ""
                    } ${
                      isSelected(student.id)
                        ? "bg-brand/5 dark:bg-brand/10 hover:bg-brand/10 dark:hover:bg-brand/15"
                        : "hover:bg-slate-50/70 dark:hover:bg-zinc-800/40"
                    }`}
                  >
                    <TableCell className="pl-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <Checkbox
                        checked={isSelected(student.id)}
                        disabled={!canChange}
                        onCheckedChange={() => onToggle(student)}
                        aria-label={`Select ${student.name}`}
                      />
                    </TableCell>
                    <TableCell className="py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="size-8 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 flex items-center justify-center text-[11px] font-semibold shrink-0 overflow-hidden">
                          {photoUrl ? (
                            <img src={photoUrl} alt={student.name} className="size-full object-cover" />
                          ) : (
                            initials
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-sm text-slate-900 dark:text-zinc-100 truncate leading-tight">
                            {student.name}
                          </p>
                          {student.username && (
                            <p className="text-[11px] text-slate-400 dark:text-zinc-500 font-normal leading-tight mt-0.5">
                              {student.username}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5 text-[13px] text-slate-600 dark:text-zinc-400 font-mono tabular-nums">
                      {admissionNo}
                    </TableCell>
                    <TableCell className="py-3.5">
                      <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-zinc-800 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:text-zinc-300">
                        {student.className || "Unassigned"}
                      </span>
                    </TableCell>
                    <TableCell className="py-3.5 text-[13px] text-slate-600 dark:text-zinc-400 font-mono tabular-nums">
                      {student.rollNumber || "–"}
                    </TableCell>
                    <TableCell className="py-3.5 text-[13px] text-slate-600 dark:text-zinc-400 capitalize font-normal">
                      {student.gender || "–"}
                    </TableCell>
                    <TableCell className="py-3.5">
                      <StatusPill status={student.status} />
                    </TableCell>
                    <TableCell className="text-right py-3.5 pr-5" onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-3.5 rounded-full border border-brand/25 bg-brand/10 hover:bg-brand/15 hover:text-brand dark:hover:text-blue-200 text-brand dark:text-blue-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        disabled={!canChange}
                        onClick={() => onChange(student)}
                      >
                        <ArrowLeftRight className="size-3.5" />
                        <span>Change</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
