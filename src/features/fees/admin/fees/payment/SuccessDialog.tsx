"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { DocumentPreview } from "../receipts/DocumentPreview";
import type { FeeReceipt } from "../types";
import { CheckCircle2 } from "lucide-react";

interface SuccessDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  receiptNumber: string;
  receipt?: FeeReceipt;
  amount: number;
}

export function SuccessDialog({
  open,
  onOpenChange,
  receiptNumber,
  receipt,
  amount,
}: SuccessDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm rounded-3xl p-6 gap-5">
        <DialogHeader className="items-center text-center sm:text-center space-y-2.5">
          <div className="size-14 rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 ring-8 ring-emerald-500/5 dark:ring-emerald-500/10 flex items-center justify-center">
            <CheckCircle2 className="size-7" strokeWidth={2} />
          </div>
          <div className="space-y-1">
            <DialogTitle className="text-lg font-bold tracking-tight text-foreground">
              Payment Successful!
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm text-muted-foreground">
              Payment has been recorded successfully.
            </DialogDescription>
          </div>
        </DialogHeader>
        <div className="rounded-2xl border border-border bg-muted/50 px-4 py-4 text-center space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Receipt Number
          </p>
          <p className="text-sm sm:text-base font-bold font-mono tracking-wide text-emerald-600 dark:text-emerald-400 break-all">
            {receiptNumber}
          </p>
          <p className="text-2xl font-bold tracking-tight text-foreground tabular-nums pt-1">
            ₹{amount.toLocaleString()}
          </p>
        </div>
        <DialogFooter className="flex flex-col gap-2 sm:flex-col sm:space-x-0">
          {receipt?.studentId && (
            <DocumentPreview
              receipt={receipt}
              className="w-full h-10 rounded-full border-border bg-background text-foreground hover:bg-muted dark:border-border dark:bg-muted/40 dark:text-foreground dark:hover:bg-muted/70 text-sm"
            />
          )}
          <Button
            onClick={() => onOpenChange(false)}
            className="w-full h-10 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-xs cursor-pointer"
          >
            Finish
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
