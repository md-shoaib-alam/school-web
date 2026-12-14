"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { CreditCard, Banknote, FileText, Building2, Smartphone, Sparkles } from "lucide-react";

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
    <Card className="border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-900/10">
      <CardHeader>
        <CardTitle className="text-sm sm:text-base flex items-center gap-2">
          <CreditCard className="size-4.5 text-[#0D9488]" />
          Payment Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Total Fees</span>
            <span>₹{totalAmount.toLocaleString()}</span>
          </div>
          {concessionTotal > 0 && (
            <div className="flex justify-between text-amber-600">
              <span>Concession</span>
              <span>-₹{concessionTotal.toLocaleString()}</span>
            </div>
          )}
          {alreadyPaid > 0 && (
            <div className="flex justify-between text-blue-600">
              <span>Previously Paid</span>
              <span>-₹{alreadyPaid.toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between text-base font-semibold pt-2 border-t">
            <span>Net Payable</span>
            <span className="text-[#0D9488] dark:text-teal-300">₹{payable.toLocaleString()}</span>
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t">
          <Label className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Amount Being Paid (₹) *</Label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold">₹</span>
            <Input 
              type="number"
              className="pl-8 h-11 rounded-full text-base font-bold border border-[#0D9488]/40 focus-visible:ring-[#0D9488] bg-white dark:bg-zinc-900"
              value={displayPaidAmount}
              onChange={(e) => onPaidAmountChange(Number(e.target.value))}
              placeholder="Enter amount"
            />
          </div>
          {displayPaidAmount < payable && displayPaidAmount > 0 && (
            <p className="text-[10px] text-amber-600 font-bold uppercase tracking-tight">Partial Payment: ₹{(payable - displayPaidAmount).toLocaleString()} will remain pending</p>
          )}
          {displayPaidAmount > payable && (
            <p className="text-[10px] text-blue-600 font-bold uppercase tracking-tight">Advance Payment: ₹{(displayPaidAmount - payable).toLocaleString()} will be added as credit</p>
          )}
        </div>

        <div className="space-y-2">
          <Label>Payment Method</Label>
          <div className="grid grid-cols-4 gap-2">
            {[
              { id: 'cash', icon: <Banknote className="size-5" />, label: 'Cash' },
              { id: 'cheque', icon: <FileText className="size-5" />, label: 'Cheque' },
              { id: 'upi', icon: <Smartphone className="size-5" />, label: 'UPI' },
              { id: 'card', icon: <CreditCard className="size-5" />, label: 'Card' },
            ].map(m => (
              <button
                key={m.id}
                type="button"
                className={`flex flex-col items-center gap-1 p-3 rounded-2xl border transition-all text-xs font-medium ${paymentMethod === m.id ? 'border-[#0D9488] bg-[#E6F4F1]/80 dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300' : 'border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-muted text-muted-foreground'}`}
                onClick={() => setPaymentMethod(m.id)}
              >
                {m.icon}
                <span>{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        <Button className="w-full h-11 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold" onClick={onPay} disabled={paying}>
          {paying ? (
            <><span className="animate-spin mr-2">⏳</span>Processing...</>
          ) : (
            <>
              <Sparkles className="size-5 mr-2" />
              Pay ₹{displayPaidAmount.toLocaleString()} via {paymentMethod.charAt(0).toUpperCase() + paymentMethod.slice(1)}
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
