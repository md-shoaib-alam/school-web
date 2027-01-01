"use client";

import { Pencil } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import type { FeeStructure } from "../types";

interface EditFeeStructureDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: FeeStructure | null;
  amount: string;
  setAmount: (v: string) => void;
  onSave: () => void;
  saving: boolean;
}

export function EditFeeStructureDialog({
  open,
  onOpenChange,
  item,
  amount,
  setAmount,
  onSave,
  saving,
}: EditFeeStructureDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-3xl bg-card border-slate-200/90 dark:border-zinc-800 p-5 sm:p-6 gap-5">
        <DialogHeader className="flex flex-row items-center gap-3 text-left space-y-0">
          <div className="size-10 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 flex items-center justify-center shrink-0">
            <Pencil className="size-4" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <DialogTitle className="text-base font-bold tracking-tight">Edit Amount</DialogTitle>
            <DialogDescription className="text-xs truncate">
              {item?.feeCategoryName}, {item?.className}
            </DialogDescription>
          </div>
        </DialogHeader>
        <div className="grid gap-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Amount (₹)</Label>
          <Input
            type="number"
            min="0"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            className="h-10 rounded-full border-slate-200/90 dark:border-zinc-800 bg-background px-4 text-sm font-medium tabular-nums shadow-2xs focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
          />
        </div>
        <DialogFooter className="grid grid-cols-2 sm:flex sm:justify-end gap-2 pt-4 border-t border-slate-100 dark:border-zinc-800">
          <Button variant="outline" className="h-10 px-5 rounded-full text-xs font-semibold cursor-pointer" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button className="h-10 px-5 rounded-full bg-brand hover:bg-brand/90 text-white text-xs font-semibold cursor-pointer" onClick={onSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
