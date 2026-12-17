'use client';

import { ArrowLeft, ArrowRight, Calendar, Clock, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { DatePicker } from '@/components/ui/date-picker';
import { TimePicker } from '@/components/ui/time-picker';
import {
  parseLocalDate,
  formatLocalDate,
} from '@/lib/date';
import { ClassOption } from '../types';
import { BulkSubjectRow } from './wizardTypes';

interface Step2SubjectsProps {
  selectedClasses: ClassOption[];
  distinctSubjects: { key: string; name: string; code?: string; sampleId: string }[];
  currentBulkRows: BulkSubjectRow[];
  selectedCount: number;
  toggleAllSubjects: (selectAll: boolean) => void;
  toggleSelectSubject: (key: string) => void;
  updateSubjectField: (key: string, field: string, val: string) => void;
  isSubjectDateDisabled: (date: Date) => boolean;
  onBack: () => void;
  onCancel: () => void;
  onNext: () => void;
}

export function Step2Subjects({
  selectedClasses,
  distinctSubjects,
  currentBulkRows,
  selectedCount,
  toggleAllSubjects,
  toggleSelectSubject,
  updateSubjectField,
  isSubjectDateDisabled,
  onBack,
  onCancel,
  onNext,
}: Step2SubjectsProps) {
  return (
    <div className="bg-card border rounded-2xl p-4 sm:p-8 shadow-xs space-y-5 sm:space-y-6">
      <div className="flex items-center justify-between gap-2.5 pb-3 border-b">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="size-8 sm:size-9 rounded-full bg-[#E6F4F1] text-[#0D9488] dark:bg-[#0D9488]/20 dark:text-[#2DD4BF] font-bold flex items-center justify-center text-sm shrink-0">
            2
          </div>
          <h2 className="text-sm sm:text-base font-bold text-foreground leading-tight truncate">
            Subjects &amp; Schedule
          </h2>
        </div>
        <Badge variant="outline" className="rounded-full px-2.5 sm:px-3 py-1 bg-[#E6F4F1] text-[#0F766E] border-[#0D9488]/25 dark:bg-[#0D9488]/20 dark:text-[#2DD4BF] text-[11px] sm:text-xs font-semibold whitespace-nowrap shrink-0">
          {selectedCount}/{distinctSubjects.length} Selected
        </Badge>
      </div>

      {/* Desktop Subjects Table */}
      <div className="hidden sm:block border  rounded-xl overflow-x-auto">
        <Table>
          <TableHeader className="bg-muted">
            <TableRow>
              <TableHead className="w-12 text-center">
                <Checkbox
                  checked={selectedCount === distinctSubjects.length && distinctSubjects.length > 0}
                  onCheckedChange={(c) => toggleAllSubjects(!!c)}
                />
              </TableHead>
              <TableHead className="min-w-[160px]">Subject Name</TableHead>
              <TableHead className="min-w-[150px]">Date *</TableHead>
              <TableHead className="w-28 text-center">Start Time</TableHead>
              <TableHead className="w-28 text-center">End Time</TableHead>
              <TableHead className="w-24 text-center">Total Marks</TableHead>
              <TableHead className="w-24 text-center">Passing Marks</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentBulkRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                  No subjects configured for the selected classes yet. Please add subjects first in Subject management.
                </TableCell>
              </TableRow>
            ) : (
              currentBulkRows.map((row) => (
                <TableRow key={row.key} className={row.selected ? 'bg-[#E6F4F1]/30 dark:bg-[#0D9488]/10' : ''}>
                  <TableCell className="text-center">
                    <Checkbox
                      checked={row.selected}
                      onCheckedChange={() => toggleSelectSubject(row.key)}
                    />
                  </TableCell>
                  <TableCell className="font-semibold text-foreground">
                    {row.subjectName}
                    {row.code && <span className="text-xs text-muted-foreground font-normal ml-1.5">({row.code})</span>}
                  </TableCell>
                  <TableCell>
                    <DatePicker
                      date={parseLocalDate(row.date)}
                      onChange={(d) => updateSubjectField(row.key, 'date', formatLocalDate(d))}
                      disabled={isSubjectDateDisabled}
                      className="h-9 w-full rounded-lg"
                    />
                  </TableCell>
                  <TableCell>
                    <TimePicker
                      value={row.startTime}
                      onChange={(v) => updateSubjectField(row.key, 'startTime', v)}
                      className="h-9 text-xs"
                    />
                  </TableCell>
                  <TableCell>
                    <TimePicker
                      value={row.endTime}
                      onChange={(v) => updateSubjectField(row.key, 'endTime', v)}
                      className="h-9 text-xs"
                    />
                  </TableCell>
                  <TableCell className="text-center">
                    <Input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={row.totalMarks}
                      onChange={(e) => updateSubjectField(row.key, 'totalMarks', e.target.value.replace(/\D/g, ''))}
                      className="h-9 w-18 mx-auto text-center font-medium rounded-lg"
                    />
                  </TableCell>
                  <TableCell className="text-center">
                    <Input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={row.passingMarks}
                      onChange={(e) => updateSubjectField(row.key, 'passingMarks', e.target.value.replace(/\D/g, ''))}
                      className="h-9 w-18 mx-auto text-center font-medium rounded-lg"
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Subjects View */}
      <div className="sm:hidden space-y-3">
        <div className="flex items-center justify-between pb-1 px-1">
          <label className="text-xs font-semibold text-muted-foreground flex items-center gap-2">
            <Checkbox
              checked={selectedCount === distinctSubjects.length && distinctSubjects.length > 0}
              onCheckedChange={(c) => toggleAllSubjects(!!c)}
            />
            <span>Select All Subjects</span>
          </label>
        </div>

        {currentBulkRows.length === 0 ? (
          <div className="text-center py-10 px-4 border border-dashed rounded-2xl text-muted-foreground text-xs">
            No subjects configured for the selected classes.
          </div>
        ) : (
          currentBulkRows.map((row) => (
            <div
              key={row.key}
              className={`border rounded-2xl p-4 transition-all ${
                row.selected
                  ? 'border-[#0D9488]/30 dark:border-[#0D9488]/40 bg-[#E6F4F1]/30 dark:bg-[#0D9488]/10 shadow-xs'
                  : ' bg-card opacity-70'
              }`}
            >
              <div className="flex items-start justify-between gap-3 pb-3 border-b ">
                <div className="flex items-center gap-3">
                  <Checkbox
                    checked={row.selected}
                    onCheckedChange={() => toggleSelectSubject(row.key)}
                    className="size-5 rounded-md"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-foreground leading-tight">
                      {row.subjectName}
                    </h4>
                    {row.code && (
                      <span className="text-[11px] text-muted-foreground font-mono">Code: {row.code}</span>
                    )}
                  </div>
                </div>
                {row.selected && (
                  <Badge variant="secondary" className="text-[10px] bg-[#E6F4F1] text-[#0F766E] dark:bg-[#0D9488]/20 dark:text-[#2DD4BF]">
                    Included
                  </Badge>
                )}
              </div>

              <div className="pt-3 space-y-3">
                <div className="space-y-1">
                  <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1.5">
                    <Calendar className="size-3 text-[#0D9488]" /> Exam Date *
                  </span>
                  <DatePicker
                    date={parseLocalDate(row.date)}
                    onChange={(d) => updateSubjectField(row.key, 'date', formatLocalDate(d))}
                    disabled={isSubjectDateDisabled}
                    className="h-10 w-full rounded-xl text-xs bg-card "
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1.5">
                      <Clock className="size-3 text-[#0D9488]" /> Start Time
                    </span>
                    <TimePicker
                      value={row.startTime}
                      onChange={(v) => updateSubjectField(row.key, 'startTime', v)}
                      className="h-10 text-xs rounded-xl bg-card  w-full"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1.5">
                      <Clock className="size-3 text-[#0D9488]" /> End Time
                    </span>
                    <TimePicker
                      value={row.endTime}
                      onChange={(v) => updateSubjectField(row.key, 'endTime', v)}
                      className="h-10 text-xs rounded-xl bg-card  w-full"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1.5">
                      <Star className="size-3 text-amber-500" /> Total Marks
                    </span>
                    <div className="relative">
                      <Input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={row.totalMarks}
                        onChange={(e) => updateSubjectField(row.key, 'totalMarks', e.target.value.replace(/\D/g, ''))}
                        className="pl-8.5 h-10 text-xs font-semibold rounded-xl bg-card "
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1.5">
                      <Star className="size-3 text-emerald-500" /> Passing
                    </span>
                    <div className="relative">
                      <Input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={row.passingMarks}
                        onChange={(e) => updateSubjectField(row.key, 'passingMarks', e.target.value.replace(/\D/g, ''))}
                        className="pl-8.5 h-10 text-xs font-semibold rounded-xl bg-card "
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between gap-2.5 sm:gap-3 pt-4 border-t ">
        <Button
          variant="outline"
          onClick={onBack}
          className="h-10 px-4 sm:px-5 rounded-full gap-2 shrink-0 whitespace-nowrap"
        >
          <ArrowLeft className="size-4 shrink-0" />
          <span>Back</span>
        </Button>
        <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end min-w-0">
          <Button variant="outline" onClick={onCancel} className="hidden sm:inline-flex h-10 px-5 rounded-full">
            Cancel
          </Button>
          <Button
            onClick={onNext}
            className="bg-[#0D9488] hover:bg-[#0F766E] text-white h-10 px-5 sm:px-6 rounded-full font-semibold gap-2 shadow-sm shadow-[#0D9488]/20 flex-1 sm:flex-initial justify-center whitespace-nowrap"
          >
            <span>
              Next<span className="hidden sm:inline">: Assign Teachers</span>
            </span>
            <ArrowRight className="size-4 shrink-0" />
          </Button>
        </div>
      </div>
    </div>
  );
}
