'use client';

import { FileText, Trophy, Users, GraduationCap, Calendar, Info, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DatePicker } from '@/components/ui/date-picker';
import { Badge } from '@/components/ui/badge';
import {
  parseLocalDate,
  formatLocalDate,
} from '@/lib/date';
import { ClassOption } from '../types';
import { GradeGroup } from './wizardTypes';

interface Step1BasicDetailsProps {
  examName: string;
  setExamName: (val: string) => void;
  examType: string;
  setExamType: (val: string) => void;
  selectionMode: 'section' | 'grade';
  setSelectionMode: (mode: 'section' | 'grade') => void;
  selectedGrade: string;
  handleSelectGrade: (gradeName: string) => void;
  selectedClassIds: string[];
  handleSelectSectionClass: (id: string) => void;
  classes: ClassOption[];
  gradeGroups: GradeGroup[];
  selectedClasses: ClassOption[];
  academicYear: string;
  setAcademicYear: (year: string) => void;
  academicYears: any[];
  startDate: string;
  handleStartDateChange: (date: string) => void;
  endDate: string;
  setEndDate: (date: string) => void;
  isPastDate: (date: Date) => boolean;
  isEndDateDisabled: (date: Date) => boolean;
  description: string;
  setDescription: (val: string) => void;
  onCancel: () => void;
  onNext: () => void;
}

export function Step1BasicDetails({
  examName,
  setExamName,
  examType,
  setExamType,
  selectionMode,
  setSelectionMode,
  selectedGrade,
  handleSelectGrade,
  selectedClassIds,
  handleSelectSectionClass,
  classes,
  gradeGroups,
  selectedClasses,
  academicYear,
  setAcademicYear,
  academicYears,
  startDate,
  handleStartDateChange,
  endDate,
  setEndDate,
  isPastDate,
  isEndDateDisabled,
  description,
  setDescription,
  onCancel,
  onNext,
}: Step1BasicDetailsProps) {
  return (
    <div className="bg-card border  rounded-2xl sm:rounded-2xl p-5 sm:p-8 shadow-xs space-y-5 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b ">
        <div className="flex items-center gap-3">
          <div className="size-9 rounded-full bg-[#E6F4F1] text-[#0D9488] dark:bg-[#0D9488]/20 dark:text-[#2DD4BF] font-bold flex items-center justify-center text-sm shrink-0">
            1
          </div>
          <div>
            <h2 className="text-base font-bold text-foreground leading-tight">Basic Details</h2>
          </div>
        </div>

        {/* Desktop Toggle in Top Right Corner */}
        <div className="hidden sm:inline-flex items-center bg-muted p-1 rounded-xl text-xs font-medium border  shrink-0">
          <button
            type="button"
            onClick={() => {
              setSelectionMode('section');
              if (classes[0]) handleSelectSectionClass(classes[0].id);
            }}
            className={`px-3 py-1 rounded-lg transition-all ${
              selectionMode === 'section'
                ? 'bg-card text-[#0D9488] dark:text-[#2DD4BF] font-semibold shadow-2xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Section-wise
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectionMode('grade');
              const firstGrade = gradeGroups[0]?.gradeName || '';
              if (firstGrade) handleSelectGrade(firstGrade);
            }}
            className={`px-3 py-1 rounded-lg transition-all flex items-center gap-1.5 ${
              selectionMode === 'grade'
                ? 'bg-card text-[#0D9488] dark:text-[#2DD4BF] font-semibold shadow-2xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <span>Class-wise</span>
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF]">
              All Sections
            </Badge>
          </button>
        </div>
      </div>

      {/* Mobile Segmented Control: Class-wise vs Section-wise */}
      <div className="grid sm:hidden grid-cols-2 bg-muted p-1 rounded-2xl text-xs font-semibold border ">
        <button
          type="button"
          onClick={() => {
            setSelectionMode('grade');
            const firstGrade = gradeGroups[0]?.gradeName || '';
            if (firstGrade) handleSelectGrade(firstGrade);
          }}
          className={`py-2 px-3 rounded-xl transition-all cursor-pointer text-center ${
            selectionMode === 'grade'
              ? 'bg-card text-[#0D9488] dark:text-[#2DD4BF] shadow-2xs font-semibold border border-[#0D9488]/20'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Class-wise
        </button>
        <button
          type="button"
          onClick={() => {
            setSelectionMode('section');
            if (classes[0]) handleSelectSectionClass(classes[0].id);
          }}
          className={`py-2 px-3 rounded-xl transition-all cursor-pointer text-center ${
            selectionMode === 'section'
              ? 'bg-card text-[#0D9488] dark:text-[#2DD4BF] shadow-2xs font-semibold border border-[#0D9488]/20'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Section-wise
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 pt-1">
        {/* Row 1, Col 1: Exam Name */}
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-foreground">
            Exam Name <span className="text-red-500">*</span>
          </Label>
          <div className="relative">
            <FileText className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[#0D9488]" />
            <Input
              className="pl-10 h-11 bg-card  rounded-xl text-sm font-normal text-foreground focus-visible:ring-[#0D9488]"
              value={examName}
              onChange={(e) => setExamName(e.target.value)}
              placeholder="e.g. Midterm Examination 2026 or Annual Final Exam"
            />
          </div>
        </div>

        {/* Row 1, Col 2: Exam Type */}
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-foreground">
            Exam Type <span className="text-red-500">*</span>
          </Label>
          <div className="relative">
            <Select value={examType} onValueChange={setExamType}>
              <SelectTrigger className="w-full h-11 bg-card  rounded-xl text-sm font-normal text-foreground pl-10">
                <Trophy className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[#0D9488]" />
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem value="midterm" className="text-xs sm:text-sm">Midterm</SelectItem>
                <SelectItem value="final" className="text-xs sm:text-sm">Final Exam</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Row 2, Col 1: Class Selection */}
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-foreground">
            {selectionMode === 'grade' ? 'Select Class (All Sections)' : 'Select Class & Section'} <span className="text-red-500">*</span>
          </Label>

          {selectionMode === 'section' ? (
            <div className="relative">
              <Select
                value={selectedClassIds[0] || ''}
                onValueChange={(val) => handleSelectSectionClass(val)}
              >
                <SelectTrigger className="w-full h-11 bg-card  rounded-xl text-sm font-normal text-foreground pl-10">
                  <Users className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[#0D9488]" />
                  <SelectValue placeholder="Select class section" />
                </SelectTrigger>
                <SelectContent className="rounded-xl max-h-60">
                  {classes.map(c => {
                    const cleanName = c.name.toLowerCase().startsWith('class') || c.name.toLowerCase().startsWith('grade')
                      ? c.name.replace(/^grade/i, 'Class')
                      : `Class ${c.name}`;
                    return (
                      <SelectItem key={c.id} value={c.id} className="text-xs sm:text-sm">
                        {cleanName} - Section {c.section}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="relative">
                <Select
                  value={selectedGrade || gradeGroups[0]?.gradeName || ''}
                  onValueChange={(val) => handleSelectGrade(val)}
                >
                  <SelectTrigger className="w-full h-11 bg-card  rounded-xl text-sm font-normal text-foreground pl-10">
                    <GraduationCap className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[#0D9488]" />
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl max-h-60">
                    {gradeGroups.map(g => {
                      const displayGrade = g.gradeName.replace(/^grade/i, 'Class').trim();
                      const formattedName = displayGrade.toLowerCase().startsWith('class')
                        ? displayGrade
                        : `Class ${displayGrade}`;
                      return (
                        <SelectItem key={g.gradeName} value={g.gradeName} className="text-xs sm:text-sm">
                          {formattedName} ({g.classList.length} sections: {g.classList.map(c => c.section).join(', ')})
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-1.5 px-0.5 text-xs text-muted-foreground">
                <span className="text-[11px] text-muted-foreground">Sections included:</span>
                <div className="flex flex-wrap items-center gap-1">
                  {selectedClasses.map(c => (
                    <span key={c.id} className="text-[11px] font-semibold text-foreground bg-muted px-2 py-0.5 rounded-lg border ">
                      {c.section}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Row 2, Col 2: Academic Year */}
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-foreground">
            Academic Year <span className="text-red-500">*</span>
          </Label>
          <div className="relative">
            <Select value={academicYear} onValueChange={setAcademicYear}>
              <SelectTrigger className="w-full h-11 bg-card  rounded-xl text-sm font-normal text-foreground pl-10">
                <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[#0D9488]" />
                <SelectValue placeholder="Academic Year" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                {academicYears.length > 0 ? (
                  academicYears.map(ay => (
                    <SelectItem key={ay.id} value={ay.name} className="text-xs sm:text-sm">
                      {ay.name} {ay.isCurrent && '(Current)'}
                    </SelectItem>
                  ))
                ) : (
                  (() => {
                    const y = new Date().getFullYear();
                    return [
                      <SelectItem key={`${y-1}-${y}`} value={`${y-1}-${y}`} className="text-xs sm:text-sm">{y-1}-{y}</SelectItem>,
                      <SelectItem key={`${y}-${y+1}`} value={`${y}-${y+1}`} className="text-xs sm:text-sm">{y}-{y+1} (Current)</SelectItem>,
                      <SelectItem key={`${y+1}-${y+2}`} value={`${y+1}-${y+2}`} className="text-xs sm:text-sm">{y+1}-{y+2}</SelectItem>
                    ];
                  })()
                )}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Row 3: Start Date & End Date - side by side on mobile & desktop */}
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:col-span-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-foreground">
              Start Date <span className="text-red-500">*</span>
            </Label>
            <DatePicker 
              date={parseLocalDate(startDate)} 
              onChange={(d) => handleStartDateChange(formatLocalDate(d))} 
              disabled={isPastDate}
              className="w-full h-11 rounded-xl text-xs sm:text-sm bg-muted  font-medium"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-foreground">
              End Date <span className="text-red-500">*</span>
            </Label>
            <DatePicker 
              date={parseLocalDate(endDate)} 
              onChange={(d) => setEndDate(formatLocalDate(d))} 
              disabled={isEndDateDisabled}
              className="w-full h-11 rounded-xl text-xs sm:text-sm bg-muted  font-medium"
            />
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="space-y-1.5 pt-1">
        <div className="flex items-center justify-between">
          <Label className="text-xs font-semibold text-foreground">Description (Optional)</Label>
          <span className="text-[11px] text-muted-foreground">{description.length}/500</span>
        </div>
        <div className="relative">
          <textarea
            value={description}
            maxLength={500}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Details or guidelines for this examination..."
            rows={3}
            className="w-full rounded-2xl border  bg-card p-3 text-xs sm:text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#0D9488] text-foreground resize-none"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between sm:justify-end gap-2.5 sm:gap-3 pt-4 border-t ">
        <Button variant="outline" onClick={onCancel} className="h-10 px-4 sm:px-5 rounded-full shrink-0 sm:flex-initial whitespace-nowrap">
          Cancel
        </Button>
        <Button 
          onClick={onNext}
          className="bg-[#0D9488] hover:bg-[#0F766E] text-white h-10 px-5 sm:px-6 rounded-full font-semibold gap-2 shadow-sm shadow-[#0D9488]/20 flex-1 sm:flex-initial justify-center whitespace-nowrap"
        >
          <span>
            Next<span className="hidden sm:inline">: Subjects</span>
          </span>
          <ArrowRight className="size-4 shrink-0" />
        </Button>
      </div>
    </div>
  );
}
