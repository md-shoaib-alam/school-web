"use client";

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
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-3xl p-5 sm:p-6 gap-4">
        <DialogHeader className="text-left space-y-1">
          <DialogTitle className="text-base font-bold">Add Fee Structure</DialogTitle>
          <DialogDescription className="text-xs">Define fee amount for a category and class</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3.5 py-1">
          <div className="grid gap-1.5">
            <Label className="text-xs font-semibold">Fee Category *</Label>
            <Select value={form.feeCategoryId} onValueChange={v => setForm((p: any) => ({ ...p, feeCategoryId: v }))}>
              <SelectTrigger className="w-full h-10 rounded-full px-4 text-xs sm:text-sm"><SelectValue placeholder="Select category" /></SelectTrigger>
              <SelectContent className="rounded-2xl">
                {minCategories
                  .filter(c => c.status !== 'inactive' && c.code !== 'TRANSPORT')
                  .map(c => <SelectItem key={c.id} value={c.id} className="rounded-xl text-xs sm:text-sm">{c.name} ({c.code})</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="grid gap-1.5">
              <Label className="text-xs font-semibold">Class *</Label>
              <Select value={form.classId} onValueChange={v => setForm((p: any) => ({ ...p, classId: v }))}>
                <SelectTrigger className="w-full h-10 rounded-full px-4 text-xs sm:text-sm"><SelectValue placeholder="Select class" /></SelectTrigger>
                <SelectContent className="rounded-2xl">{classes.map(c => <SelectItem key={c.id} value={c.id} className="rounded-xl text-xs sm:text-sm">{c.name}-{c.section}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label className="text-xs font-semibold">Amount (₹) *</Label>
              <Input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={form.amount}
                onChange={e => setForm((p: any) => ({ ...p, amount: e.target.value.replace(/\D/g, '') }))}
                placeholder="0"
                className="h-10 rounded-full px-4 text-sm font-medium tabular-nums"
              />
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label className="text-xs font-semibold">Academic Year *</Label>
            <Select value={form.academicYear} onValueChange={v => setForm((p: any) => ({ ...p, academicYear: v }))}>
              <SelectTrigger className="w-full h-10 rounded-full px-4 text-xs sm:text-sm bg-background"><SelectValue placeholder="Select academic year" /></SelectTrigger>
              <SelectContent className="rounded-2xl">
                {academicYears.map(y => (
                  <SelectItem key={y.id} value={y.name} className="rounded-xl text-xs sm:text-sm">
                    {y.name} {y.isCurrent && "(Current)"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter className="grid grid-cols-2 sm:flex sm:justify-end gap-2 pt-1">
          <Button variant="outline" className="h-9.5 rounded-full text-xs font-semibold cursor-pointer" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button className="h-9.5 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold cursor-pointer" onClick={onAdd} disabled={adding || !form.feeCategoryId || !form.classId || !form.amount || !form.academicYear}>
            {adding ? 'Adding...' : 'Add Structure'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
