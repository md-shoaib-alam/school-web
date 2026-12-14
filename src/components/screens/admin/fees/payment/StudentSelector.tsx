"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { UserCheck, Search, ChevronRight, X } from "lucide-react";
import type { StudentOption, ClassOption } from "../types";

interface StudentSelectorProps {
  classFilter: string;
  setClassFilter: (v: string) => void;
  studentSearch: string;
  setStudentSearch: (v: string) => void;
  classes: ClassOption[];
  filteredStudents: StudentOption[];
  onSelectStudent: (s: StudentOption) => void;
}

export function StudentSelector({
  classFilter,
  setClassFilter,
  studentSearch,
  setStudentSearch,
  classes,
  filteredStudents,
  onSelectStudent,
}: StudentSelectorProps) {
  return (
    <Card className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs flex flex-col py-0 gap-0 sticky top-2 z-10 max-h-[calc(100dvh-5.5rem)] sm:max-h-[calc(100vh-7rem)] overflow-hidden">
      <CardHeader className="shrink-0 p-4 sm:p-5 pb-3 bg-card">
        <CardTitle className="text-sm sm:text-base flex items-center gap-2">
          <UserCheck className="size-4.5 text-[#0D9488]" />
          Select Student
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 flex-1 min-h-0 flex flex-col overflow-hidden px-4 sm:px-5 pb-4 sm:pb-5">
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-2.5 shrink-0 bg-card">
          <Select value={classFilter} onValueChange={v => { setClassFilter(v); setStudentSearch(''); }}>
            <SelectTrigger className="w-full sm:w-48 h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 px-3.5 text-xs font-medium shadow-2xs focus:ring-0"><SelectValue placeholder="Select Class..." /></SelectTrigger>
            <SelectContent className="rounded-2xl">
              {classes.map(c => <SelectItem key={c.id} value={c.id} className="rounded-xl text-xs">{c.name}-{c.section}</SelectItem>)}
            </SelectContent>
          </Select>
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <Input 
              placeholder="Search by name or phone..." 
              className="pl-9.5 pr-8 h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 text-xs sm:text-sm shadow-2xs" 
              value={studentSearch} 
              onChange={e => setStudentSearch(e.target.value)} 
            />
            {studentSearch.length > 0 && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setStudentSearch("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex size-5 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </div>
        <div data-lenis-prevent className="flex-1 min-h-0 overflow-y-auto overscroll-contain rounded-2xl border border-slate-200/80 dark:border-zinc-800">
          <div className="divide-y">
            {!classFilter ? (
              <div className="p-10 text-center text-muted-foreground flex flex-col items-center justify-center h-48 select-none">
                <UserCheck className="size-9 mb-2 text-[#0D9488]/40" />
                <p className="font-semibold text-sm text-foreground">Select a Class</p>
                <p className="text-xs opacity-70 mt-1 max-w-xs mx-auto">Choose a class above to view students.</p>
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <Search className="size-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No students found in this class</p>
              </div>
            ) : (
              filteredStudents.map(s => (
                <button 
                  key={s.id} 
                  type="button"
                  className="w-full flex items-center gap-3 p-3 hover:bg-[#E6F4F1]/40 dark:hover:bg-teal-950/20 transition-colors text-left" 
                  onClick={() => onSelectStudent(s)}
                >
                  <div className="size-9 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center text-xs font-semibold shrink-0">
                    {s.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{s.name}</p>
                    <p className="text-xs text-muted-foreground">{s.className} • {s.phone || 'No phone'}</p>
                  </div>
                  <ChevronRight className="size-4 text-muted-foreground shrink-0" />
                </button>
              ))
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
