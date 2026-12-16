"use client";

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
import { fields, money, panel, primary, row, type Send } from "../forms";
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
      <section className={panel}>
        <h2 className="flex items-center gap-2 font-semibold">
          <RotateCcw className="size-4 text-teal-600" />
          Request a refund
        </h2>
        <p className="text-muted-foreground">
          Refunds cover the full receipt. A second administrator must confirm the money was returned through
          the original payment method.
        </p>
        <form
          className={row}
          onSubmit={(e) => {
            const f = fields(e);
            send({ kind: "request", number: f.get("number"), reason: f.get("reason") });
          }}
        >
          <label>
            Receipt number
            <Input name="number" required maxLength={200} placeholder="RCPT-2026-0001" />
          </label>
          <label>
            Reason
            <Input name="reason" required maxLength={200} placeholder="Why is a refund needed?" />
          </label>
          <Button className={primary}>Request full refund</Button>
        </form>
      </section>
      <section className={panel}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-semibold">
            <Receipt className="size-4 text-teal-600" />
            Refund requests
          </h2>
          <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">{pending} pending</span>
        </div>
        {!requests.length && <p className="text-muted-foreground">No refund requests yet.</p>}
        {requests.map(({ request: r, number, amount, method }) => (
          <article key={r.id} className="space-y-2 border-t pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="break-all">{number}</strong>
              <span className="flex items-center gap-2 font-semibold tabular-nums">
                {money(amount)}
                <span
                  className={
                    "rounded-full px-2.5 py-1 text-xs capitalize " +
                    (r.status === "pending"
                      ? feeStatusConfig.pending.bg
                      : r.status === "refunded"
                        ? receiptStatusConfig.completed.bg
                        : receiptStatusConfig.cancelled.bg)
                  }
                >
                  {r.status}
                </span>
              </span>
            </div>
            <p className="break-words text-muted-foreground">
              <span className="capitalize">{method}</span> · {r.reason}
            </p>
            {r.reference && (
              <p className="break-words">
                {r.status === "rejected" ? "Rejection reason" : "Payout reference"} · {r.reference}
              </p>
            )}
            {r.status === "pending" &&
              (r.requestedBy === userId ? (
                <p className="text-xs text-muted-foreground">Awaiting review by another administrator.</p>
              ) : (
                <form
                  className={row}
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
                  <label>
                    Payout reference or rejection reason
                    <Input name="reference" required maxLength={200} pattern={".*\\S.*"} />
                  </label>
                  <Button className={primary} value="approve">
                    Approve and record
                  </Button>
                  <Button variant="outline" value="reject">
                    Reject
                  </Button>
                </form>
              ))}
          </article>
        ))}
      </section>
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
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className={primary}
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
