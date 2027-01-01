"use client";

import { Layers } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { FeeCategory, ClassOption } from "../types";

interface AddFeeStructureDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  form: { feeCategoryId: string; classId: string; amount: string; academicYear: string };
  setForm: (v: any) => void;
  minCategories: FeeCategory[];
  classes: ClassOption[];
  onAdd: () => void;
  adding: boolean;
  academicYears: any[];
}

export function AddFeeStructureDialog({
  open,
  onOpenChange,
  form,
  setForm,
  minCategories,
  classes,
  onAdd,
  adding,
  academicYears,
}: AddFeeStructureDialogProps) {
  const triggerCls =
    "data-[size=default]:h-10 w-full rounded-full border-slate-200/90 dark:border-zinc-800 bg-background dark:bg-zinc-900/60 dark:hover:bg-zinc-900 px-4 text-sm font-medium shadow-2xs focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0";
  const contentCls =
    "rounded-2xl border-slate-200/90 dark:border-zinc-800 bg-popover p-0.5 shadow-xl";
  const itemCls = "rounded-xl py-2 pl-3 pr-9 text-sm";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-3xl bg-card border-slate-200/90 dark:border-zinc-800 p-5 sm:p-6 gap-5">
        <DialogHeader className="flex flex-row items-center gap-3 text-left space-y-0">
          <div className="size-10 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 flex items-center justify-center shrink-0">
            <Layers className="size-4.5" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <DialogTitle className="text-base font-bold tracking-tight">Add Fee Structure</DialogTitle>
            <DialogDescription className="text-xs">Define fee amount for a category and class</DialogDescription>
          </div>
        </DialogHeader>

        <div className="grid gap-4">
          <div className="grid gap-1.5">
            <Label className="text-xs font-medium text-muted-foreground">Fee Category *</Label>
            <Select value={form.feeCategoryId} onValueChange={v => setForm((p: any) => ({ ...p, feeCategoryId: v }))}>
              <SelectTrigger className={triggerCls}>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent className={contentCls}>
                {minCategories
                  .filter(c => c.status !== 'inactive' && c.code !== 'TRANSPORT')
                  .map(c => (
                    <SelectItem key={c.id} value={c.id} className={itemCls}>
                      {c.name} ({c.code})
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="grid gap-1.5">
              <Label className="text-xs font-medium text-muted-foreground">Class *</Label>
              <Select value={form.classId} onValueChange={v => setForm((p: any) => ({ ...p, classId: v }))}>
                <SelectTrigger className={triggerCls}>
                  <SelectValue placeholder="Select class" />
                </SelectTrigger>
                <SelectContent className={contentCls}>
                  {classes.map(c => (
                    <SelectItem key={c.id} value={c.id} className={itemCls}>
                      {c.name}-{c.section}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-1.5">
              <Label className="text-xs font-medium text-muted-foreground">Amount (₹) *</Label>
              <Input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={form.amount}
                onChange={e => setForm((p: any) => ({ ...p, amount: e.target.value.replace(/\D/g, '') }))}
                placeholder="0"
                className="h-10 rounded-full border-slate-200/90 dark:border-zinc-800 bg-background dark:bg-zinc-900/60 px-4 text-sm font-medium tabular-nums shadow-2xs focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
              />
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label className="text-xs font-medium text-muted-foreground">Academic Year *</Label>
            <Select value={form.academicYear} onValueChange={v => setForm((p: any) => ({ ...p, academicYear: v }))}>
              <SelectTrigger className={triggerCls}>
                <SelectValue placeholder="Select academic year" />
              </SelectTrigger>
              <SelectContent className={contentCls}>
                {academicYears.map(y => (
                  <SelectItem key={y.id} value={y.name} className={itemCls}>
                    {y.name} {y.isCurrent && "(Current)"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter className="grid grid-cols-2 sm:flex sm:justify-end gap-2 pt-4 border-t border-slate-100 dark:border-zinc-800">
          <Button
            variant="outline"
            className="h-10 px-5 rounded-full text-xs font-semibold cursor-pointer"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            className="h-10 px-5 rounded-full bg-brand hover:bg-brand/90 text-white text-xs font-semibold cursor-pointer"
            onClick={onAdd}
            disabled={adding || !form.feeCategoryId || !form.classId || !form.amount || !form.academicYear}
          >
            {adding ? 'Adding...' : 'Add Structure'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
