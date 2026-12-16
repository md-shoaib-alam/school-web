import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Users,
  Loader2,
  Save,
  CheckCircle2,
  AlertCircle,
  XCircle,
} from "lucide-react";
import { StudentResultRow } from "./types";

interface ResultsTableProps {
  loadingStudents: boolean;
  resultRows: StudentResultRow[];
  onUpdateMark: (studentId: string, val: string) => void;
  selectedExamStatus: string;
  savingResults: boolean;
  isPublishing: boolean;
  onSaveDraft: () => void;
  onPublish: () => void;
}

export function ResultsTable({
  loadingStudents,
  resultRows,
  onUpdateMark,
  selectedExamStatus,
  savingResults,
  isPublishing,
  onSaveDraft,
  onPublish,
}: ResultsTableProps) {
  const hasPending =
    resultRows.length === 0 ||
    resultRows.some((r) => r.marksObtained == null || String(r.marksObtained).trim() === "");

  return (
    <Card className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 p-4 sm:p-5 border-b border-slate-100 dark:border-zinc-800">
        <div className="space-y-0.5">
          <CardTitle className="text-sm sm:text-base font-bold">Enter Results</CardTitle>
          <CardDescription className="text-xs">
            Enter marks for each student. Save as draft anytime, or mark as complete when all marks are entered.
          </CardDescription>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={onSaveDraft}
            disabled={savingResults || isPublishing || resultRows.length === 0}
            className="h-9 rounded-full border-slate-200/90 dark:border-zinc-700 text-foreground hover:bg-slate-50 dark:hover:bg-zinc-800 px-3.5 text-xs font-semibold cursor-pointer"
          >
            {savingResults ? (
              <Loader2 className="size-3.5 mr-1.5 animate-spin" />
            ) : (
              <Save className="size-3.5 mr-1.5 text-[#0D9488] dark:text-[#2DD4BF]" />
            )}
            Save Draft
          </Button>
          <Button
            size="sm"
            onClick={onPublish}
            disabled={
              savingResults ||
              isPublishing ||
              hasPending ||
              selectedExamStatus === "completed"
            }
            title={
              hasPending
                ? "All students must have marks entered before marking as complete"
                : "Mark exam as complete"
            }
            className="h-9 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white px-4 text-xs font-semibold gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            {isPublishing ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <CheckCircle2 className="size-3.5" />
            )}
            {selectedExamStatus === "completed" ? "Completed" : "Mark as Complete"}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {loadingStudents ? (
          <div className="p-4 sm:p-6 space-y-3">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        ) : resultRows.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Users className="size-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No students found for this class</p>
          </div>
        ) : (
          <>
            {/* Mobile Card List (< sm) */}
            <div className="sm:hidden divide-y divide-slate-100 dark:divide-zinc-800">
              {resultRows.map((row, idx) => (
                <div key={row.studentId} className="p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-mono text-muted-foreground">{idx + 1}.</span>
                      <p className="font-semibold text-sm text-foreground truncate">{row.studentName}</p>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[11px] font-mono text-muted-foreground">Roll: {row.rollNumber || "—"}</span>
                      {row.marksObtained.trim() === "" ? (
                        <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border-none px-2 py-0 h-5 text-[10px] rounded-full">
                          Pending
                        </Badge>
                      ) : row.status === "pass" ? (
                        <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-none px-2 py-0 h-5 text-[10px] rounded-full">
                          Pass
                        </Badge>
                      ) : (
                        <Badge className="bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300 border-none px-2 py-0 h-5 text-[10px] rounded-full">
                          Fail
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="w-20 shrink-0">
                    <Input
                      type="number"
                      value={row.marksObtained}
                      onChange={(e) => onUpdateMark(row.studentId, e.target.value)}
                      placeholder="Marks"
                      disabled={selectedExamStatus === "completed"}
                      className="h-9 text-sm text-center rounded-xl tabular-nums"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table (>= sm) */}
            <div className="hidden sm:block overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/80 dark:bg-zinc-800/50 hover:bg-slate-50/80">
                    <TableHead className="w-10 text-xs font-semibold">#</TableHead>
                    <TableHead className="text-xs font-semibold">Student Name</TableHead>
                    <TableHead className="w-24 text-xs font-semibold">Roll No</TableHead>
                    <TableHead className="w-28 text-xs font-semibold">Marks</TableHead>
                    <TableHead className="w-24 text-center text-xs font-semibold">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {resultRows.map((row, idx) => (
                    <TableRow key={row.studentId} className="hover:bg-slate-50/50 dark:hover:bg-zinc-800/30">
                      <TableCell className="text-xs text-muted-foreground font-mono">{idx + 1}</TableCell>
                      <TableCell className="font-medium text-sm">{row.studentName}</TableCell>
                      <TableCell className="text-xs text-muted-foreground font-mono">
                        {row.rollNumber}
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          value={row.marksObtained}
                          onChange={(e) => onUpdateMark(row.studentId, e.target.value)}
                          placeholder="-"
                          disabled={selectedExamStatus === "completed"}
                          className="h-8 text-sm rounded-lg tabular-nums"
                        />
                      </TableCell>
                      <TableCell className="text-center">
                        {row.marksObtained.trim() === "" ? (
                          <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 hover:bg-amber-100 border-none px-2.5 py-0 h-5 rounded-full text-[11px]">
                            <AlertCircle className="size-3 mr-1" /> Pending
                          </Badge>
                        ) : row.status === "pass" ? (
                          <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 hover:bg-emerald-100 border-none px-2.5 py-0 h-5 rounded-full text-[11px]">
                            <CheckCircle2 className="size-3 mr-1" /> Pass
                          </Badge>
                        ) : (
                          <Badge className="bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300 hover:bg-red-100 border-none px-2.5 py-0 h-5 rounded-full text-[11px]">
                            <XCircle className="size-3 mr-1" /> Fail
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
