'use client';

import { useState } from 'react';
import { ClipboardList, FileText, GraduationCap, Plus, Settings, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ExamSettingsDialog } from './ExamSettingsDialog';

interface ExamsHeaderProps {
  activeTab: string;
  onNewExamClick: () => void;
  academicYears?: { id: string; name: string; isCurrent?: boolean }[];
  currentAcademicYear?: string;
  selectedAcademicYear?: string;
  onAcademicYearChange?: (year: string) => void;
}

export function ExamsHeader({ 
  activeTab, 
  onNewExamClick,
  academicYears = [],
  currentAcademicYear,
  selectedAcademicYear,
  onAcademicYearChange,
}: ExamsHeaderProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
      {/* Title */}
      <div>
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs">
          <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300">
            {activeTab === 'exams' && <ClipboardList className="size-3.5" />}
            {activeTab === 'results' && <FileText className="size-3.5" />}
            {activeTab === 'published' && <Trophy className="size-3.5" />}
          </span>
          <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap">
            {activeTab === 'exams' && "Exams"}
            {activeTab === 'results' && "Results Entry"}
            {activeTab === 'published' && "Published Results"}
          </h1>
        </div>
      </div>

      {/* Header Actions: Academic Year & New Exam Button */}
      {activeTab === 'exams' && (
        <div className="flex items-center justify-end gap-2 shrink-0">
          <Select 
            value={selectedAcademicYear || currentAcademicYear || '2026 - 2027'} 
            onValueChange={onAcademicYearChange}
          >
            <SelectTrigger className="h-9 bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 text-xs font-medium rounded-full gap-1.5 px-3 sm:px-3.5 w-auto max-w-[165px] sm:max-w-none shadow-2xs">
              <GraduationCap className="size-3.5 text-[#0D9488] dark:text-teal-400 shrink-0" />
              <span className="truncate"><SelectValue placeholder="Academic Year" /></span>
            </SelectTrigger>
            <SelectContent align="end" className="rounded-2xl p-1">
              {academicYears.length > 0 ? (
                academicYears.map((ay) => (
                  <SelectItem key={ay.id} value={ay.name} className="rounded-xl text-xs font-medium">
                    {ay.name} {ay.isCurrent ? '(Current)' : ''}
                  </SelectItem>
                ))
              ) : (
                <>
                  <SelectItem value="2026 - 2027" className="rounded-xl text-xs font-medium">2026 - 2027 (Current)</SelectItem>
                  <SelectItem value="2025 - 2026" className="rounded-xl text-xs font-medium">2025 - 2026</SelectItem>
                </>
              )}
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => setSettingsOpen(true)}
            title="Exam Settings"
            aria-label="Exam Settings"
            className="size-9 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 hover:bg-[#E6F4F1]/60 hover:text-[#0D9488] hover:border-[#0D9488]/30 shadow-2xs shrink-0 cursor-pointer"
          >
            <Settings className="size-4" />
          </Button>

          <Button 
            onClick={onNewExamClick} 
            className="bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold h-9 px-3.5 sm:px-4 rounded-full gap-1.5 shadow-2xs shrink-0 cursor-pointer text-xs"
          >
            <Plus className="size-3.5 stroke-[2.5]" />
            <span>New Exam</span>
          </Button>
        </div>
      )}

      <ExamSettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </div>
  );
}

