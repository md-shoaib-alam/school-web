"use client";

import { formatReceiptNumber } from "./receipt-number";
import { useState } from "react";
import { Receipt, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { fields, money, type Send } from "../forms";
import { feeStatusConfig, receiptStatusConfig } from "../../config";

type Refund = {
  number: string;
  amount: number;
  method: string;
  request: { id: string; reason: string; status: string; requestedBy: string; reference: string | null };
};
type Review = { id: string; number: string; amount: number; reference: string; approve: boolean };

export function Refunds({ requests, send, userId }: { requests: Refund[]; send: Send; userId: string }) {
  const [review, setReview] = useState<Review | null>(null);
  const pending = requests.filter((item) => item.request.status === "pending").length;
  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* Right column on desktop: Request a refund */}
        <section className="lg:col-span-5 lg:order-2 min-w-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-card p-4 sm:p-5 shadow-2xs flex flex-col gap-4">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300">
              <RotateCcw className="size-4" aria-hidden="true" />
            </span>
            <h2 className="text-sm sm:text-base font-bold tracking-tight text-foreground">
              Request a refund
            </h2>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Refunds cover the full receipt. A second administrator must confirm the money was returned through
            the original payment method.
          </p>
          <form
            className="space-y-3 mt-auto"
            onSubmit={(e) => {
              const f = fields(e);
              send({ kind: "request", number: f.get("number"), reason: f.get("reason") });
            }}
          >
            <label className="grid gap-1.5 text-xs font-medium text-muted-foreground min-w-0">
              Receipt number
              <Input
                name="number" required maxLength={200} placeholder="RCPT-2026-0001"
                autoCapitalize="characters" spellCheck={false} autoCorrect="off"
                className="h-10 rounded-full bg-muted/40 border-border/80 px-4 text-sm text-foreground font-mono focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
                onChange={(event) => {
                  const input = event.currentTarget;
                  const raw = input.value;
                  const end = input.selectionStart ?? raw.length;
                  const deleting = (event.nativeEvent as InputEvent).inputType?.startsWith("delete");
                  const formatted = formatReceiptNumber(raw, deleting);
                  if (formatted === raw) return;
                  const caret = formatReceiptNumber(raw.slice(0, end), deleting).length;
                  input.value = formatted;
                  input.setSelectionRange(caret, caret);
                }}
              />
            </label>
            <label className="grid gap-1.5 text-xs font-medium text-muted-foreground min-w-0">
              Reason
              <Input
                name="reason"
                required
                maxLength={200}
                placeholder="Why is a refund needed?"
                className="h-10 rounded-full bg-muted/40 border-border/80 px-4 text-sm text-foreground focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
              />
            </label>
            <Button className="h-10 w-full rounded-full bg-brand hover:bg-brand/90 text-white text-xs font-semibold cursor-pointer">
              Request full refund
            </Button>
          </form>
        </section>

        {/* Left column on desktop: Refund requests */}
        <section className="lg:col-span-7 lg:order-1 min-w-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-card shadow-2xs overflow-hidden flex flex-col">
          <div className="p-4 sm:px-5 sm:py-4 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300">
                <Receipt className="size-4" aria-hidden="true" />
              </span>
              <h2 className="text-sm sm:text-base font-bold tracking-tight text-foreground truncate">
                Refund requests
              </h2>
            </div>
            <span className="rounded-full bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400 tabular-nums shrink-0">
              {pending} pending
            </span>
          </div>

          {!requests.length ? (
            <div className="flex-1 flex flex-col items-center justify-center py-12 px-4 text-center gap-3">
              <div className="size-14 rounded-full bg-brand/10 ring-8 ring-brand/5 text-brand dark:text-blue-300 flex items-center justify-center">
                <Receipt className="size-6 stroke-[1.75]" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">No refund requests yet</p>
                <p className="text-xs text-muted-foreground max-w-xs">
                  Submitted refund requests will appear here for review.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex-1 p-4 sm:p-5 space-y-3">
              {requests.map(({ request: r, number, amount, method }) => (
                <article
                  key={r.id}
                  className="rounded-2xl border border-border/80 bg-muted/30 p-3.5 sm:p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="font-mono text-sm font-bold text-brand dark:text-blue-300 break-all">
                      {number}
                    </strong>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-bold text-sm text-foreground tabular-nums">
                        {money(amount)}
                      </span>
                      <span
                        className={
                          "rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize " +
                          (r.status === "pending"
                            ? feeStatusConfig.pending.bg
                            : r.status === "refunded"
                              ? receiptStatusConfig.completed.bg
                              : receiptStatusConfig.cancelled.bg)
                        }
                      >
                        {r.status}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-muted-foreground">
                    <span className="rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 px-2.5 py-0.5 text-[11px] font-medium capitalize shrink-0">
                      {method}
                    </span>
                    <span className="break-words">{r.reason}</span>
                  </div>

                  {r.reference && (
                    <div className="rounded-xl bg-slate-50 dark:bg-zinc-800/60 px-3 py-2 text-xs text-muted-foreground break-words">
                      <span className="font-semibold text-foreground">
                        {r.status === "rejected" ? "Rejection reason: " : "Payout reference: "}
                      </span>
                      {r.reference}
                    </div>
                  )}

                  {r.status === "pending" && (
                    <div className="pt-2 border-t border-slate-100 dark:border-zinc-800/80">
                      {r.requestedBy === userId ? (
                        <p className="text-xs text-muted-foreground">
                          Awaiting review by another administrator.
                        </p>
                      ) : (
                        <form
                          className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end"
                          onSubmit={(e) => {
                            const f = fields(e);
                            const intent = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
                            if (intent === "approve" || intent === "reject")
                              setReview({
                                id: r.id,
                                number,
                                amount,
                                approve: intent === "approve",
                                reference: String(f.get("reference")).trim(),
                              });
                          }}
                        >
                          <label className="sm:col-span-3 grid gap-1.5 text-xs font-medium text-muted-foreground min-w-0">
                            Payout reference or rejection reason
                            <Input
                              name="reference"
                              required
                              maxLength={200}
                              pattern={".*\\S.*"}
                              placeholder="Enter reference ID or reason"
                              className="h-10 sm:h-9 rounded-full bg-background px-3.5 text-sm text-foreground"
                            />
                          </label>
                          <Button
                            className="sm:col-span-2 h-10 sm:h-9 w-full rounded-full bg-brand hover:bg-brand/90 text-white text-xs font-semibold cursor-pointer"
                            value="approve"
                          >
                            Approve and record
                          </Button>
                          <Button
                            variant="outline"
                            className="h-10 sm:h-9 w-full rounded-full text-xs font-semibold cursor-pointer"
                            value="reject"
                          >
                            Reject
                          </Button>
                        </form>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
      <AlertDialog
        open={!!review}
        onOpenChange={(open) => {
          if (!open) setReview(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {review?.approve ? "Record returned funds?" : "Reject this refund?"}
            </AlertDialogTitle>
            <AlertDialogDescription className="break-words">
              {review &&
                (review.approve
                  ? `Confirm that ${money(review.amount)} for ${review.number} has already been returned. Recording this refund reopens the charges and does not send money.`
                  : `Reject the request for ${review.number}. The payment will stay unchanged.`)}
              {review && (
                <span className="mt-2 block">
                  {review.approve ? "Payout reference" : "Reason"} · {review.reference}
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className={
                review?.approve
                  ? "bg-brand hover:bg-brand/90 text-white border-none"
                  : "bg-rose-600 hover:bg-rose-700 text-white border-none"
              }
              onClick={() => {
                if (review)
                  send({
                    kind: "review",
                    id: review.id,
                    approve: review.approve,
                    reference: review.reference,
                  });
              }}
            >
              {review?.approve ? "Record refund" : "Confirm rejection"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
