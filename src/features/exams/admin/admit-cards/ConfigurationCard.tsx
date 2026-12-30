"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertCircle, Loader2, FileText, Printer, Download, Sparkles, Layout } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const examTypeLabels: Record<string, string> = {
  unit_test: 'Unit Test',
  midterm: 'Mid-Term',
  final: 'Final Exam',
  quiz: 'Quiz',
  practical: 'Practical',
};

interface ConfigurationCardProps {
  availableExamTypes: string[];
  selectedExamType: string;
  setSelectedExamType: (v: string) => void;
  classData: any;
  todayDateString: string;
  totalStudents: number;
  totalExams: number;
  selectedStudentIds: Set<string>;
  selectAll: boolean;
  onToggleAll: () => void;
  onToggleStudent: (id: string) => void;
  onGenerate: () => void;
  generating: boolean;
  onPrintAll: () => void;
  onDownloadAll: () => void;
  admitCardsCount: number;
  preparingPrint: boolean;
  downloadingAll: boolean;
  selectedTemplate: string;
  setSelectedTemplate: (v: string) => void;
}

export function ConfigurationCard({
  availableExamTypes,
  selectedExamType,
  setSelectedExamType,
  classData,
  todayDateString,
  totalStudents,
  totalExams,
  selectedStudentIds,
  selectAll,
  onToggleAll,
  onToggleStudent,
  onGenerate,
  generating,
  onPrintAll,
  onDownloadAll,
  admitCardsCount,
  preparingPrint,
  downloadingAll,
  selectedTemplate,
  setSelectedTemplate,
}: ConfigurationCardProps) {
  return (
    <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
      <CardHeader className="px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50">
        <CardTitle className="text-sm sm:text-[15px] font-bold flex items-center gap-2.5">
          <div className="size-7 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 flex items-center justify-center text-xs font-bold shrink-0">2</div>
          Configure Admit Card
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Template Selector */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block">Print Template</label>
          <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
            <SelectTrigger className="w-full h-9.5 rounded-full px-4 text-xs sm:text-sm font-medium bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 shadow-2xs">
              <div className="flex items-center gap-2">
                <Layout className="size-3.5 text-brand" />
                <SelectValue placeholder="Select Template" />
              </div>
            </SelectTrigger>
            <SelectContent className="rounded-2xl p-1">
              <SelectItem value="classic_quad" className="text-xs sm:text-sm font-medium rounded-xl">Classic Quad (4 per A4)</SelectItem>
              <SelectItem value="premium_modern" className="text-xs sm:text-sm font-medium rounded-xl">Premium Modern (4 per A4)</SelectItem>
              <SelectItem value="compact_dual" className="text-xs sm:text-sm font-medium rounded-xl">Detailed Dual (2 per A4)</SelectItem>
              <SelectItem value="minimal_ticket" className="text-xs sm:text-sm font-medium rounded-xl">Minimalist Ticket (4 per A4)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {/* Exam Cycle Filter */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block">Exam Cycle</label>
          <div className="flex flex-wrap gap-2">
            {availableExamTypes.length === 0 ? (
              <div className="inline-flex h-9.5 w-full items-center rounded-full border border-dashed border-slate-200/90 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/40 px-4 text-xs text-muted-foreground">
                No exam cycles available for this class
              </div>
            ) : availableExamTypes.map((typeKey: string) => {
              const [cycleName, examType] = typeKey.split('::');
              const count = classData.exams.filter((e: any) => {
                const isScheduled = e.status?.trim().toLowerCase() === 'scheduled';
                const isUpcoming = e.date >= todayDateString;
                const eCycleName = e.name.includes(' - ') ? e.name.split(' - ')[0] : e.name;
                return eCycleName === cycleName && e.examType === examType && (isScheduled || isUpcoming) && !e.resultPublished;
              }).length;
              if (count === 0) return null;
              return (
                <Button
                  key={typeKey}
                  variant={selectedExamType === typeKey ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedExamType(typeKey)}
                  className={`gap-1.5 h-8 text-xs font-semibold rounded-full px-3.5 transition-all duration-200 ${
                    selectedExamType === typeKey 
                      ? 'bg-brand hover:bg-brand/90 text-white border-none shadow-xs' 
                      : 'border-slate-200 dark:border-slate-800 hover:border-brand/40 hover:bg-brand/10 hover:text-brand'
                  }`}
                >
                  {cycleName}
                  <Badge 
                    variant="secondary" 
                    className={`ml-0.5 px-1.5 py-0 h-4 text-[10px] min-w-[1.2rem] flex items-center justify-center border-none rounded-full ${
                      selectedExamType === typeKey 
                        ? 'bg-white/20 text-white' 
                        : 'bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300'
                    }`}
                  >
                    {count}
                  </Badge>
                </Button>
              );
            })}
          </div>
        </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
          <div className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-800/40 px-3 py-2.5 sm:px-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5">
            <span className="text-[10.5px] font-semibold uppercase text-muted-foreground tracking-wider">Students</span>
            <span className="text-base sm:text-lg font-bold text-foreground tabular-nums">{totalStudents}</span>
          </div>
          <div className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-800/40 px-3 py-2.5 sm:px-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5">
            <span className="text-[10.5px] font-semibold uppercase text-muted-foreground tracking-wider">Exams</span>
            <span className="text-base sm:text-lg font-bold text-foreground tabular-nums">{totalExams}</span>
          </div>
          <div className="rounded-xl border border-brand/25 bg-brand/10 dark:bg-brand/15 px-3 py-2.5 sm:px-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5">
            <span className="text-[10.5px] font-semibold uppercase text-brand dark:text-blue-300 tracking-wider">Selected</span>
            <span className="text-base sm:text-lg font-bold text-brand dark:text-blue-300 tabular-nums">{selectedStudentIds.size}</span>
          </div>
        </div>

        {totalExams === 0 && (
          <div className="bg-amber-50/80 dark:bg-amber-900/10 border border-amber-200/60 dark:border-amber-800/40 rounded-xl p-3 flex items-start gap-2.5">
            <AlertCircle className="size-4 text-amber-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-amber-800 dark:text-amber-400">No exams found</p>
              <p className="text-xs text-muted-foreground mt-0.5">Create exams for this class first in the Exams section before generating admit cards.</p>
            </div>
          </div>
        )}

        {/* Student Selection */}
        {totalExams > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-sm font-semibold text-foreground">Select Students</h3>
              <Button variant="link" size="sm" onClick={onToggleAll} className="text-xs h-auto p-0 font-semibold text-brand hover:text-brand">
                {selectAll ? 'Deselect All' : 'Select All'}
              </Button>
            </div>
            <div className="max-h-56 overflow-y-auto border border-slate-200/80 dark:border-slate-800 rounded-xl">
              <Table>
                <TableHeader className="bg-slate-50/80 dark:bg-slate-900/50">
                  <TableRow>
                    <TableHead className="w-10 px-3">
                      <Checkbox checked={selectAll} onCheckedChange={onToggleAll} />
                    </TableHead>
                    <TableHead className="px-3 text-xs">Roll No</TableHead>
                    <TableHead className="px-3 text-xs">Student Name</TableHead>
                    <TableHead className="hidden sm:table-cell px-3 text-xs text-center">Section</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {classData.students.map((student: any) => (
                    <TableRow key={student.id} className="hover:bg-muted/40">
                      <TableCell className="px-3 text-center">
                        <Checkbox
                          checked={selectedStudentIds.has(student.id)}
                          onCheckedChange={() => onToggleStudent(student.id)}
                        />
                      </TableCell>
                      <TableCell className="px-3 font-mono text-xs font-semibold text-foreground whitespace-nowrap">{student.rollNumber}</TableCell>
                      <TableCell className="px-3 font-medium text-sm text-foreground">{student.name}</TableCell>
                      <TableCell className="hidden sm:table-cell px-3 text-center text-xs font-medium text-muted-foreground">{student.section || 'A'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {/* Action Buttons: Generate & Batch Actions */}
        <div className="flex flex-col gap-2 pt-2">
          <Button
            onClick={onGenerate}
            disabled={generating || selectedStudentIds.size === 0 || totalExams === 0}
            className="w-full bg-brand hover:bg-brand/90 text-white font-semibold h-10 rounded-full shadow-sm transition-all duration-200 active:scale-[0.99] gap-2"
          >
            {generating ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
            {generating ? 'Generating…' : `Generate ${selectedStudentIds.size} Admit Card${selectedStudentIds.size !== 1 ? 's' : ''}`}
          </Button>

          {admitCardsCount > 0 && (
            <div className="flex flex-col sm:flex-row lg:grid lg:grid-cols-2 gap-2 animate-in slide-in-from-top-2 duration-300">
              <Button
                onClick={onPrintAll}
                disabled={preparingPrint || downloadingAll}
                variant="outline"
                className="hidden lg:inline-flex border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold h-9 rounded-full transition-all duration-200 gap-2 justify-center items-center"
              >
                {preparingPrint ? <Loader2 className="size-3.5 animate-spin" /> : <Printer className="size-3.5" />}
                Print
              </Button>
              <Button
                onClick={onDownloadAll}
                disabled={preparingPrint || downloadingAll}
                className="flex-1 bg-brand/10 hover:bg-brand text-brand hover:text-white border border-brand/20 font-semibold h-9 rounded-full transition-all duration-200 gap-2 justify-center items-center"
              >
                {downloadingAll ? <Loader2 className="size-3.5 animate-spin" /> : <Download className="size-3.5" />}
                Download
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
