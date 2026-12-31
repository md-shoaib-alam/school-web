"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ClassSelect } from "@/components/ui/class-select";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Users } from "lucide-react";
import { format } from "date-fns";
import {
  CLASS_CHANGE_REASONS,
  validateChangeClassForm,
  type ChangeClassForm,
  type ChangeClassTarget,
} from "./class-change.request";

const emptyForm: ChangeClassForm = {
  targetClassId: "",
  newRollNumber: "",
  effectiveDate: "",
  reason: "",
  remarks: "",
};

interface ChangeClassDialogProps {
  open: boolean;
  targets: ChangeClassTarget[];
  submitting: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (form: ChangeClassForm) => void;
}

export function ChangeClassDialog({
  open,
  targets,
  submitting,
  onOpenChange,
  onSubmit,
}: ChangeClassDialogProps) {
  const [form, setForm] = useState<ChangeClassForm>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [effectiveDateValue, setEffectiveDateValue] = useState<Date | undefined>(undefined);

  const isBulk = targets.length > 1;
  const single = targets.length === 1 ? targets[0] : undefined;

  const patch = (next: Partial<ChangeClassForm>) => {
    setForm((current) => ({ ...current, ...next }));
    setError(null);
  };

  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== (open)) {
    setWasOpen(open);
    if (open) {
      setForm(emptyForm);
      setEffectiveDateValue(undefined);
      setError(null);
    }
  }

  const handleSubmit = () => {
    const problem = validateChangeClassForm(targets, form);
    if (problem) {
      setError(problem);
      return;
    }
    onSubmit(form);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[540px] max-h-[90dvh] overflow-y-auto rounded-3xl bg-card p-5 sm:p-7 gap-5">
        <DialogHeader className="text-left pb-4 border-b border-slate-100 dark:border-zinc-800">
          <div className="flex items-center gap-3.5">
            <span className="grid size-10 place-items-center rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 shrink-0">
              <Users className="size-4" />
            </span>
            <div className="min-w-0">
              <DialogTitle className="text-base sm:text-lg font-bold tracking-tight">Change student class</DialogTitle>
              <DialogDescription className="text-xs sm:text-[13px] mt-0.5">
                {isBulk
                  ? `Move ${targets.length} selected students to another class.`
                  : "Move a student to another class in this school."}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 px-3.5 py-3">
          {single ? (
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-zinc-100 truncate">{single.name}</p>
                <p className="text-[11.5px] text-slate-500 dark:text-zinc-400">
                  Roll {single.rollNumber}
                </p>
              </div>
              <span className="rounded-full bg-brand/10 dark:bg-brand/20 px-2.5 py-0.5 text-[11px] font-semibold text-brand dark:text-blue-300 shrink-0">
                {single.className}
              </span>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-700 dark:text-zinc-200">Selected students</p>
                <span className="rounded-full bg-brand/10 dark:bg-brand/20 px-2 py-0.5 text-[11px] font-semibold text-brand dark:text-blue-300">
                  {targets.length}
                </span>
              </div>
              <div data-lenis-prevent className="max-h-24 overflow-y-auto overscroll-contain flex flex-wrap gap-1.5">
                {targets.map((target) => (
                  <span
                    key={target.id}
                    className="inline-flex items-center gap-1 rounded-full bg-white dark:bg-zinc-800 border border-slate-200/80 dark:border-zinc-700 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:text-zinc-200"
                  >
                    <span className="truncate max-w-[130px]">{target.name}</span>
                    {target.rollNumber && (
                      <span className="text-slate-400 dark:text-zinc-400 font-mono text-[10px]">#{target.rollNumber}</span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className={isBulk ? "space-y-1.5" : "grid grid-cols-1 sm:grid-cols-2 gap-3.5"}>
            <div className="space-y-1.5">
              <Label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Target class <span className="text-red-500">*</span>
              </Label>
              <ClassSelect
                value={form.targetClassId}
                onValueChange={(v) => patch({ targetClassId: v === "all" ? "" : v })}
                className="w-full h-10 rounded-full focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
                placeholder="Select class"
              />
            </div>

            {!isBulk && (
              <div className="space-y-1.5">
                <Label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  New roll no <span className="normal-case font-normal">(optional)</span>
                </Label>
                <Input
                  value={form.newRollNumber}
                  onChange={(e) => patch({ newRollNumber: e.target.value })}
                  placeholder={single?.rollNumber}
                  className="h-10 rounded-full px-4 focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <Label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Effective date <span className="text-red-500">*</span>
              </Label>
              <DatePicker
                date={effectiveDateValue}
                onChange={(d) => {
                  setEffectiveDateValue(d);
                  patch({ effectiveDate: d ? format(d, "yyyy-MM-dd") : "" });
                }}
                placeholder="Pick the date"
                className="w-full h-10 rounded-full focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Reason <span className="text-red-500">*</span>
              </Label>
              <Select value={form.reason} onValueChange={(v) => patch({ reason: v })}>
                <SelectTrigger className="w-full h-10 rounded-full px-4 focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0">
                  <SelectValue placeholder="Select a reason" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  {CLASS_CHANGE_REASONS.map((reason) => (
                    <SelectItem key={reason} value={reason} className="rounded-xl cursor-pointer">
                      {reason}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Remarks <span className="normal-case font-normal">(optional)</span>
            </Label>
            <Textarea
              value={form.remarks}
              onChange={(e) => patch({ remarks: e.target.value })}
              placeholder="Anything the office should know"
              rows={2}
              className="rounded-2xl resize-none px-4 py-2.5 focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
            />
          </div>

          {error && <p className="text-xs font-medium text-red-600 dark:text-red-400">{error}</p>}
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2 pt-3 border-t border-slate-100 dark:border-zinc-800">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={submitting}
            className="h-10 rounded-full px-5 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            className="h-10 rounded-full px-5 text-xs sm:text-sm font-semibold bg-brand hover:bg-brand/90 text-white shadow-2xs cursor-pointer"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting && <Loader2 className="size-4 animate-spin" />}
            {isBulk ? `Move ${targets.length} students` : "Change class"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
