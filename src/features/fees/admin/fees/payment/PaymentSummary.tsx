"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { CreditCard, Banknote, FileText, Smartphone, Sparkles, Loader2 } from "lucide-react";

import { Input } from "@/components/ui/input";

interface PaymentSummaryProps {
  totalAmount: number;
  concessionTotal: number;
  payable: number;
  alreadyPaid?: number;
  paidAmount: number | null;
  onPaidAmountChange: (v: number) => void;
  paymentMethod: string;
  setPaymentMethod: (v: string) => void;
  onPay: () => void;
  paying: boolean;
}

export function PaymentSummary({
  totalAmount,
  concessionTotal,
  payable,
  alreadyPaid = 0,
  paidAmount,
  onPaidAmountChange,
  paymentMethod,
  setPaymentMethod,
  onPay,
  paying,
}: PaymentSummaryProps) {
  const displayPaidAmount = paidAmount !== null ? paidAmount : payable;

  return (
    <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
      <CardHeader className="px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50">
        <CardTitle className="text-sm sm:text-base flex items-center gap-2">
          <span className="grid size-6 place-items-center rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300">
            <CreditCard className="size-3.5" />
          </span>
          Payment Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-5 space-y-4">
        <div className="rounded-xl bg-slate-50/80 dark:bg-zinc-800/40 border border-slate-100 dark:border-zinc-800 p-3 space-y-2 text-xs sm:text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Total Fees</span>
            <span className="font-medium tabular-nums">₹{totalAmount.toLocaleString()}</span>
          </div>
          {concessionTotal > 0 && (
            <div className="flex justify-between text-amber-600 dark:text-amber-400">
              <span>Concession</span>
              <span className="font-medium tabular-nums">-₹{concessionTotal.toLocaleString()}</span>
            </div>
          )}
          {alreadyPaid > 0 && (
            <div className="flex justify-between text-blue-600 dark:text-blue-400">
              <span>Previously Paid</span>
              <span className="font-medium tabular-nums">-₹{alreadyPaid.toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between text-sm sm:text-base font-bold pt-2 border-t border-slate-200/70 dark:border-zinc-700/70">
            <span>Net Payable</span>
            <span className="text-[#0D9488] dark:text-teal-300 tabular-nums">₹{payable.toLocaleString()}</span>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Amount Being Paid (₹) *</Label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold">₹</span>
            <Input 
              type="number" min="0" step="0.01"
              inputMode="decimal"

              className="pl-8 h-10 sm:h-11 rounded-full text-sm sm:text-base font-bold border border-[#0D9488]/35 focus-visible:ring-[#0D9488] bg-white dark:bg-zinc-900 tabular-nums"
              value={displayPaidAmount === 0 ? '' : String(displayPaidAmount)}
              onChange={(e) => {
                const digits = e.target.value;
                onPaidAmountChange(digits === '' ? 0 : Number(digits));
              }}
              placeholder="0"
            />
          </div>
          {displayPaidAmount < payable && displayPaidAmount > 0 && (
            <p className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold">Partial Payment: ₹{(payable - displayPaidAmount).toLocaleString()} will remain pending</p>
          )}
          {displayPaidAmount > payable && (
            <p className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold">Advance Payment: ₹{(displayPaidAmount - payable).toLocaleString()} will be recorded separately as an advance</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Payment Method</Label>
          <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
            {[
              { id: 'cash', icon: <Banknote className="size-4" />, label: 'Cash' },
              { id: 'cheque', icon: <FileText className="size-4" />, label: 'Cheque' },
              { id: 'upi', icon: <Smartphone className="size-4" />, label: 'UPI' },
              { id: 'card', icon: <CreditCard className="size-4" />, label: 'Card' },
            ].map(m => (
              <button
                key={m.id}
                type="button"
                className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1.5 rounded-xl border transition-all text-[11px] sm:text-xs font-semibold cursor-pointer ${
                  paymentMethod === m.id
                    ? 'border-[#0D9488] bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0F766E] dark:text-teal-300 shadow-2xs'
                    : 'border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800/60 text-muted-foreground'
                }`}
                onClick={() => setPaymentMethod(m.id)}
              >
                {m.icon}
                <span>{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        <Button className="w-full h-10 sm:h-11 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs sm:text-sm font-semibold shadow-xs cursor-pointer" onClick={onPay} disabled={paying || displayPaidAmount <= 0 || Math.round(displayPaidAmount * 100) / 100 !== displayPaidAmount}>
          {paying ? (
            <><Loader2 className="size-4 mr-2 animate-spin" />Processing...</>
          ) : (
            <>
              <Sparkles className="size-4 mr-2" />
              Pay ₹{displayPaidAmount.toLocaleString()} via {paymentMethod.charAt(0).toUpperCase() + paymentMethod.slice(1)}
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
