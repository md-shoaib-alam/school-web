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
      <DialogContent className="sm:max-w-sm rounded-3xl p-5 sm:p-6 gap-4">
        <DialogHeader className="items-center text-center space-y-2">
          <div className="size-12 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center border border-[#0D9488]/20">
            <CheckCircle2 className="size-6" />
          </div>
          <div className="space-y-1">
            <DialogTitle className="text-base sm:text-lg font-bold text-foreground">
              Payment Successful!
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              Payment has been recorded successfully.
            </DialogDescription>
          </div>
        </DialogHeader>
        <div className="bg-[#E6F4F1]/60 dark:bg-teal-950/30 border border-[#0D9488]/15 rounded-2xl p-4 text-center space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Receipt Number</p>
          <p className="text-lg sm:text-xl font-bold font-mono text-[#0F766E] dark:text-teal-300">{receiptNumber}</p>
          <p className="text-2xl font-bold text-foreground tabular-nums pt-0.5">₹{amount.toLocaleString()}</p>
        </div>
        {receipt?.studentId && <DocumentPreview receipt={receipt} className="w-full h-10 text-sm" />}
        <DialogFooter className="sm:justify-center">
          <Button onClick={() => onOpenChange(false)} className="w-full h-10 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold text-sm shadow-xs cursor-pointer">
            Finish
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
