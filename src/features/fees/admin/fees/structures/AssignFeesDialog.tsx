"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Search, Bus, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import type { FeeStructure } from "../types";

interface AssignFeesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  struct: FeeStructure | null;
  loading: boolean;
  data: any;
  selectedIds: Set<string>;
  onToggle: (id: string) => void;
  onSelectAll: () => void;
  onSelectTransport: () => void;
  search: string;
  setSearch: (v: string) => void;
  onSave: () => void;
  saving: boolean;
  debouncedSearch: string;
}

export function AssignFeesDialog({
  open,
  onOpenChange,
  struct,
  loading,
  data,
  selectedIds,
  onToggle,
  onSelectAll,
  onSelectTransport,
  search,
  setSearch,
  onSave,
  saving,
  debouncedSearch,
}: AssignFeesDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[88dvh] flex flex-col overflow-hidden rounded-3xl bg-card border-slate-200/90 dark:border-zinc-800 p-5 sm:p-6 gap-4">
        <DialogHeader className="flex flex-row items-center gap-3 text-left space-y-0 pr-8 shrink-0">
          <div className="size-10 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 flex items-center justify-center shrink-0">
            <Users className="size-4.5" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <DialogTitle className="text-base font-bold tracking-tight leading-snug">
              Assign <span className="text-brand dark:text-blue-400">{struct?.feeCategoryName}</span> to Students
            </DialogTitle>
            <DialogDescription className="text-xs tabular-nums">
              {struct?.className}, {struct?.academicYear} · ₹{struct?.amount?.toLocaleString()}/student
            </DialogDescription>
          </div>
        </DialogHeader>
        {loading ? (
          <div className="py-10 flex justify-center">
            <div className="animate-spin size-6 border-2 border-brand border-t-transparent rounded-full" />
          </div>
        ) : data && (
          <div className="flex-1 min-h-0 flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs shrink-0">
              <span className="text-muted-foreground tabular-nums">{data.totalStudents} students</span>
              <span className="text-muted-foreground/40">·</span>
              <span className="text-brand dark:text-blue-400 font-semibold tabular-nums">{selectedIds.size} selected</span>
              <div className="ml-auto flex gap-2">
                <Button variant="outline" size="sm" className="h-8 px-3.5 rounded-full text-xs font-medium cursor-pointer" onClick={onSelectAll}>
                  {data.students.every((s: any) => s.isPaid || selectedIds.has(s.id)) ? 'Deselect All' : 'Select All'}
                </Button>
                {(struct?.feeCategoryCode === 'TRAN' || struct?.feeCategoryName?.toLowerCase().includes('transport')) && (
                  <Button variant="outline" size="sm" className="h-8 px-3.5 rounded-full text-xs font-medium gap-1 cursor-pointer" onClick={onSelectTransport}>
                    <Bus className="size-3.5" /> Transport Only
                  </Button>
                )}
              </div>
            </div>
            <div className="relative shrink-0">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search students..."
                className="pl-10 h-10 rounded-full border-slate-200/90 dark:border-zinc-800 bg-background dark:bg-zinc-900/60 text-sm focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <div className="flex-1 min-h-0 border border-slate-200/80 dark:border-zinc-800 rounded-2xl max-h-72 overflow-y-auto no-scrollbar divide-y divide-slate-100 dark:divide-zinc-800/80">
              {data.students.filter((s: any) => !debouncedSearch || s.name.toLowerCase().includes(debouncedSearch.toLowerCase()) || s.rollNumber.toLowerCase().includes(debouncedSearch.toLowerCase())).length === 0 ? (
                <div className="py-10 text-center text-muted-foreground text-sm">No students found</div>
              ) : (
                data.students
                  .filter((s: any) => !debouncedSearch || s.name.toLowerCase().includes(debouncedSearch.toLowerCase()) || s.rollNumber.toLowerCase().includes(debouncedSearch.toLowerCase()))
                  .map((student: any) => (
                  <div
                    key={student.id}
                    className={cn(
                      'w-full flex items-center gap-3 px-3.5 py-2.5 cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-zinc-800/40 text-left',
                      selectedIds.has(student.id) && 'bg-brand/[0.05] dark:bg-brand/[0.10]'
                    )}
                    onClick={() => { if (!student.isPaid) onToggle(student.id); }}
                    tabIndex={0}
                    role="button"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (!student.isPaid) onToggle(student.id);
                      }
                    }}
                  >
                    <Checkbox
                      checked={selectedIds.has(student.id)}
                      disabled={student.isPaid}
                      className={cn(
                        'shrink-0',
                        selectedIds.has(student.id) && 'data-[state=checked]:bg-brand data-[state=checked]:border-brand'
                      )}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-2 min-w-0">
                        <span className="text-sm font-semibold sm:font-medium text-foreground truncate">
                          {student.name}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-[11px] sm:text-xs text-muted-foreground tabular-nums">
                            #{student.rollNumber}
                          </span>
                          {student.hasTransport && (
                            <Badge variant="secondary" className="text-[10px] h-4.5 sm:h-5 px-1.5 sm:px-2 rounded-full bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300 border-0">
                              <Bus className="size-2.5 mr-1" />Transport
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    {student.isPaid && (
                      <Badge variant="secondary" className="text-[10px] rounded-full px-2 sm:px-2.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-0 shrink-0">
                        <span className="sm:hidden">Paid</span>
                        <span className="hidden sm:inline">Payment recorded</span>
                      </Badge>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
        <DialogFooter className="grid grid-cols-2 sm:flex sm:justify-end gap-2 pt-4 border-t border-slate-100 dark:border-zinc-800 shrink-0">
          <Button variant="outline" className="h-10 px-5 rounded-full text-xs font-semibold cursor-pointer" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button className="h-10 px-5 rounded-full bg-brand hover:bg-brand/90 text-white text-xs font-semibold cursor-pointer" onClick={onSave} disabled={saving || loading}>
            {saving ? 'Saving...' : `Save (${selectedIds.size} students)`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
