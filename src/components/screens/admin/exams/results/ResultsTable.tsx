"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Save, CheckCircle2, Loader2, XCircle, AlertCircle } from "lucide-react";
import type { StudentResultRow } from "../types";

interface ResultsTableProps {
  loadingStudents: boolean;
  resultRows: StudentResultRow[];
  onUpdateMark: (studentId: string, marks: string) => void;
  onToggleAbsent?: (studentId: string) => void;
  onSave: () => void;
  onPublish: () => void;
  savingResults: boolean;
  isPublishing: boolean;
}

export function ResultsTable({
  loadingStudents,
  resultRows,
  onUpdateMark,
  onToggleAbsent,
  onSave,
  onPublish,
  savingResults,
  isPublishing,
}: ResultsTableProps) {
  const hasPending =
    resultRows.length === 0 ||
    resultRows.some(
      (r) => r.status !== 'absent' && (r.marksObtained == null || String(r.marksObtained).trim() === '')
    );

  return (
    <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
      <CardHeader className="px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <CardTitle className="text-sm sm:text-[15px] font-bold">Enter Results</CardTitle>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline"
            size="sm"
            onClick={onSave} 
            disabled={savingResults || isPublishing || resultRows.length === 0}
            className="h-8.5 rounded-full px-3.5 text-xs font-semibold border-[#0D9488]/30 text-[#0D9488] hover:bg-[#E6F4F1] dark:border-[#0D9488]/40 dark:text-[#2DD4BF] dark:hover:bg-[#0D9488]/15 cursor-pointer flex-1 sm:flex-initial"
          >
            {savingResults ? <Loader2 className="size-3.5 mr-1.5 animate-spin" /> : <Save className="size-3.5 mr-1.5" />}
            Save Draft
          </Button>
          <Button 
            size="sm"
            onClick={onPublish} 
            disabled={savingResults || isPublishing || hasPending}
            title={hasPending ? 'All students must have marks entered before marking as complete' : 'Mark exam as complete'}
            className="h-8.5 rounded-full px-4 text-xs font-semibold bg-[#0D9488] hover:bg-[#0F766E] text-white gap-1.5 disabled:opacity-50 cursor-pointer flex-1 sm:flex-initial"
          >
            {isPublishing ? <Loader2 className="size-3.5 animate-spin" /> : <CheckCircle2 className="size-3.5" />}
            Mark Complete
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {loadingStudents ? (
          <div className="p-5 space-y-2.5">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-11 w-full rounded-xl" />)}
          </div>
        ) : resultRows.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Users className="size-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm font-medium">No students found for this class</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-50/80 dark:bg-zinc-800/40">
                <TableRow className="border-b border-slate-100 dark:border-zinc-800 hover:bg-transparent">
                  <TableHead className="w-10 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 hidden sm:table-cell">#</TableHead>
                  <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Student</TableHead>
                  <TableHead className="hidden sm:table-cell w-24 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Roll No</TableHead>
                  <TableHead className="w-24 sm:w-28 px-3 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Marks</TableHead>
                  <TableHead className="w-24 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 text-center">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {resultRows.map((row, idx) => (
                  <TableRow key={row.studentId} className="border-b last:border-none border-slate-100 dark:border-zinc-800/80 hover:bg-slate-50/70 dark:hover:bg-zinc-800/30">
                    <TableCell className="px-4 py-2.5 text-xs text-muted-foreground hidden sm:table-cell tabular-nums">{idx + 1}</TableCell>
                    <TableCell className="px-4 py-2.5">
                      <p className="font-semibold text-sm text-foreground">{row.studentName}</p>
                      <p className="sm:hidden text-[11px] text-muted-foreground font-mono">{row.rollNumber}</p>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell px-4 py-2.5 text-xs text-muted-foreground font-mono">
                      {row.rollNumber}
                    </TableCell>
                    <TableCell className="px-3 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <Input
                          type="number"
                          value={row.status === 'absent' ? '' : row.marksObtained}
                          onChange={(e) => onUpdateMark(row.studentId, e.target.value)}
                          placeholder={row.status === 'absent' ? 'AB' : '0'}
                          disabled={row.status === 'absent'}
                          className="h-8.5 w-16 sm:w-20 rounded-full text-center text-sm font-medium bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 tabular-nums disabled:opacity-50"
                        />
                        {onToggleAbsent && (
                          <button
                            type="button"
                            onClick={() => onToggleAbsent(row.studentId)}
                            title={row.status === 'absent' ? 'Mark present' : 'Mark absent'}
                            className={`h-8 px-2.5 rounded-full text-[11px] font-bold border transition-colors shrink-0 cursor-pointer ${
                              row.status === 'absent'
                                ? 'bg-rose-600 text-white border-rose-600 hover:bg-rose-700'
                                : 'bg-white dark:bg-zinc-900 text-slate-500 border-slate-200 dark:border-zinc-700 hover:border-rose-300 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30'
                            }`}
                          >
                            AB
                          </button>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="px-4 py-2.5 text-center">
                      {row.status === 'pass' && (
                        <Badge className="rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800 px-2.5 py-0.5 text-[11px] font-semibold">
                          <CheckCircle2 className="size-3 mr-1" /> Pass
                        </Badge>
                      )}
                      {row.status === 'fail' && (
                        <Badge className="rounded-full bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200/70 dark:border-rose-800 px-2.5 py-0.5 text-[11px] font-semibold">
                          <XCircle className="size-3 mr-1" /> Fail
                        </Badge>
                      )}
                      {row.status === 'absent' && (
                        <Badge className="rounded-full bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200/70 dark:border-rose-800 px-2.5 py-0.5 text-[11px] font-semibold">
                          <XCircle className="size-3 mr-1" /> Absent
                        </Badge>
                      )}
                      {row.status === 'pending' && (
                        <Badge className="rounded-full bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800 px-2.5 py-0.5 text-[11px] font-semibold">
                          <AlertCircle className="size-3 mr-1" /> Pending
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
