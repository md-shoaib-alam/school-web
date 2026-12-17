"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { IndianRupee, ArrowDownToLine, Lock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { STATUS_CONFIG, getFeeTypeIcon } from "./constants";
import type { FeeRecord } from "@/types";
import { useState } from "react";
import { loadFeePdf } from "../../verification";
import { cn } from "@/lib/utils";

interface FeeTableProps {
  studentId: string;
  fees: FeeRecord[];
}

type Billing = {
  canDownloadPdf: boolean;
  mode: string;
  items: { id: string; url: string | null; balance: number }[];
  receipts: { number: string; status: string; date: string; amount: number }[];
};

const formatDate = (dateStr: string) => {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch (e) {
    return dateStr;
  }
};

export function FeeTable({ studentId, fees }: FeeTableProps) {
  const { data, isError, refetch } = useQuery<Billing>({
    queryKey: ["family-billing", studentId],
    queryFn: () => api.get("/family-billing", { params: { studentId } }),
    refetchInterval: 30000,
  });
  const canDownload = !isError && data?.canDownloadPdf === true;
  const [busy, setBusy] = useState("");
  const receiptOwners = new Map<string, string>();
  for (const fee of fees) {
    if (fee.status === "paid" && fee.receiptNumber) receiptOwners.set(fee.receiptNumber, fee.id);
  }
  const otherReceipts = data?.receipts.filter(r => !receiptOwners.has(r.number)) ?? [];

  async function download(id: string, receipt: boolean) {
    if (!canDownload || busy) return;
    setBusy(id);
    try {
      const pdf = await loadFeePdf(receipt ? { studentId, receiptNumber: id } : { studentId, feeId: id });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(pdf);
      link.download = (receipt ? id : "Invoice-" + id) + ".pdf";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    } catch {
      toast.error("Unable to download the PDF. Please retry.");
    } finally {
      setBusy("");
    }
  }

  function pdfButton(id: string, receipt: boolean) {
    return (
      <button type="button" disabled={!canDownload || !!busy} onClick={() => download(id, receipt)}
        title={!canDownload ? "Standard or Premium subscription required" : receipt ? "Download receipt PDF" : "Download invoice PDF"}
        className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm font-semibold text-primary disabled:opacity-50">
        {canDownload ? <ArrowDownToLine className="size-4" /> : <Lock className="size-4" />}
        {busy === id ? "Downloading…" : receipt ? "Receipt" : "Invoice"}
      </button>
    );
  }

  const [filter, setFilter] = useState<"all" | "unpaid" | "paid">("all");
  const totalCount = fees.length;
  const paidCount = fees.filter((f) => f.status === "paid").length;
  const unpaidCount = fees.filter((f) => f.status !== "paid").length;

  const filteredFees = fees.filter((fee) => {
    if (filter === "paid") return fee.status === "paid";
    if (filter === "unpaid") return fee.status !== "paid";
    return true;
  });

  return (
    <div className="rounded-[18px] border border-border bg-card shadow-xs overflow-hidden font-manrope">
      {/* Tabs Row (Matching Fee Details HTML / Reference UI) */}
      <div className="flex items-center gap-1.5 p-3 border-b border-border overflow-x-auto bg-card">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={cn(
            "px-3.5 py-1.5 rounded-full font-bold text-sm transition-all cursor-pointer flex items-center gap-1 whitespace-nowrap",
            filter === "all"
              ? "bg-[#ebeafd] dark:bg-indigo-950/60 text-[#4f46e5] dark:text-indigo-400"
              : "text-[#6a6f83] dark:text-muted-foreground hover:bg-muted/50"
          )}
        >
          All
          <span className="text-xs font-semibold opacity-75">{totalCount}</span>
        </button>

        <button
          type="button"
          onClick={() => setFilter("unpaid")}
          className={cn(
            "px-3.5 py-1.5 rounded-full font-bold text-sm transition-all cursor-pointer flex items-center gap-1 whitespace-nowrap",
            filter === "unpaid"
              ? "bg-[#ebeafd] dark:bg-indigo-950/60 text-[#4f46e5] dark:text-indigo-400"
              : "text-[#6a6f83] dark:text-muted-foreground hover:bg-muted/50"
          )}
        >
          Unpaid
          <span className="text-xs font-semibold opacity-75">{unpaidCount}</span>
        </button>

        <button
          type="button"
          onClick={() => setFilter("paid")}
          className={cn(
            "px-3.5 py-1.5 rounded-full font-bold text-sm transition-all cursor-pointer flex items-center gap-1 whitespace-nowrap",
            filter === "paid"
              ? "bg-[#ebeafd] dark:bg-indigo-950/60 text-[#4f46e5] dark:text-indigo-400"
              : "text-[#6a6f83] dark:text-muted-foreground hover:bg-muted/50"
          )}
        >
          Paid
          <span className="text-xs font-semibold opacity-75">{paidCount}</span>
        </button>
      </div>

      {isError ? (
        <button className="p-4 text-sm" onClick={() => refetch()}>Payment options unavailable. Retry</button>
      ) : !!data?.items.length && (
        <p className="border-b px-4 py-3 text-sm text-muted-foreground">
          {data.mode === "offline" ? "Pay at the school office." : "Verify the school and amount before paying. The office will confirm payment."}
        </p>
      )}
      {!isError && data && !canDownload && (
        <p className="flex items-center gap-2 border-b px-4 py-3 text-sm text-muted-foreground">
          <Lock className="size-4 shrink-0" />
          Invoice and receipt PDF downloads require an active Standard or Premium subscription.
        </p>
      )}
      {/* Mobile Grid Cards (< md) */}
      <div className="md:hidden p-3 sm:p-4">
        {filteredFees.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            <IndianRupee className="size-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm font-medium">
              {filter === "unpaid"
                ? "No unpaid fee records found"
                : filter === "paid"
                ? "No paid fee records found"
                : "No fee records found"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredFees.map((fee) => {
              const config = STATUS_CONFIG[fee.status] || STATUS_CONFIG.pending;
              const FeeIcon = getFeeTypeIcon(fee.type);
              const isPaid = fee.status === "paid";
              const balance =
                Math.max(
                  0,
                  Math.round(fee.amount * 100) -
                    Math.round((fee.concession ?? 0) * 100) -
                    Math.round(fee.paidAmount * 100),
                ) / 100;
              const item = data?.items.find((item) => item.id === fee.id);
              const receipt = fee.receiptNumber;
              const record = data?.receipts.find((r) => r.number === receipt);
              const hasPayAction = !isPaid && balance > 0 && item && data?.mode !== "offline";
              const hasReceiptAction = isPaid && receipt && receiptOwners.get(receipt) === fee.id;
              const hasInvoiceAction = !isPaid && balance > 0;

              return (
                <div
                  key={fee.id}
                  className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/40 dark:bg-zinc-900/60 p-3.5 space-y-3 flex flex-col justify-between"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="size-9 rounded-xl bg-[#ebeafd] dark:bg-indigo-950/50 text-[#4f46e5] dark:text-indigo-400 flex items-center justify-center shrink-0">
                        <FeeIcon className="size-4.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-foreground capitalize truncate">
                          {fee.type}
                        </p>
                        <p className="text-[11px] text-muted-foreground truncate">
                          Due {formatDate(fee.dueDate)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {fee.carriedForward && "Carried from "}{fee.academicYear}
                        </p>
                      </div>
                    </div>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0",
                        config.bg,
                      )}
                    >
                      {config.icon}
                      <span>{config.text}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-slate-200/60 dark:border-zinc-800/80">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Amount
                      </p>
                      <p className="text-sm font-extrabold text-foreground tabular-nums mt-0.5">
                        ₹{(fee.amount - (fee.concession ?? 0)).toLocaleString("en-IN")}
                      </p>
                    </div>
                    <div className="min-w-0 text-right">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Balance
                      </p>
                      <p className="text-sm font-bold text-foreground tabular-nums mt-0.5">
                        ₹{balance.toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>

                  {(hasPayAction || hasReceiptAction || hasInvoiceAction) && (
                    <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-200/60 dark:border-zinc-800/80">
                      {hasPayAction &&
                        (item.url && !isError && item.balance === balance ? (
                          <a
                            href={item.url}
                            rel="noreferrer"
                            className="inline-flex items-center justify-center rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground"
                          >
                            Pay via {data?.mode === "upi" ? "UPI" : "Razorpay"}
                          </a>
                        ) : (
                          <span className="text-xs text-muted-foreground">Contact school for a link</span>
                        ))}
                      {hasReceiptAction &&
                        (record && record.status.toLowerCase() !== "completed"
                          ? <span className="text-xs text-muted-foreground capitalize">{record.status}</span>
                          : pdfButton(receipt, true))}
                      {hasInvoiceAction && pdfButton(fee.id, false)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Desktop Table Content (>= md) */}
      <div className="hidden md:block overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-border hover:bg-transparent">
              <TableHead className="text-left py-3 px-4 text-[13px] font-semibold text-[#6a6f83] dark:text-muted-foreground">
                Fee type
              </TableHead>
              <TableHead className="text-left py-3 px-4 text-[13px] font-semibold text-[#6a6f83] dark:text-muted-foreground">
                Amount
              </TableHead>
              <TableHead className="text-left py-3 px-4 text-[13px] font-semibold text-[#6a6f83] dark:text-muted-foreground">
                Due date
              </TableHead>
              <TableHead className="text-left py-3 px-4 text-[13px] font-semibold text-[#6a6f83] dark:text-muted-foreground">
                Balance
              </TableHead>
              <TableHead className="text-left py-3 px-4 text-[13px] font-semibold text-[#6a6f83] dark:text-muted-foreground">
                Status
              </TableHead>
              <TableHead className="text-right py-3 px-4 text-[13px] font-semibold text-[#6a6f83] dark:text-muted-foreground">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredFees.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                  <IndianRupee className="size-10 mx-auto mb-2 opacity-30" />
                  <p className="text-sm font-medium">
                    {filter === "unpaid"
                      ? "No unpaid fee records found"
                      : filter === "paid"
                      ? "No paid fee records found"
                      : "No fee records found"}
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              filteredFees.map((fee) => {
                const config = STATUS_CONFIG[fee.status] || STATUS_CONFIG.pending;
                const FeeIcon = getFeeTypeIcon(fee.type);
                const isPaid = fee.status === "paid";
                const balance = Math.max(0, Math.round(fee.amount * 100)
                  - Math.round((fee.concession ?? 0) * 100) - Math.round(fee.paidAmount * 100)) / 100;
                const item = data?.items.find(item => item.id === fee.id);
                const receipt = fee.receiptNumber;
                const record = data?.receipts.find(r => r.number === receipt);
                return (
                  <TableRow key={fee.id} className="border-b border-border hover:bg-muted/40 transition-colors">
                    {/* Fee type with 36x36 icon */}
                    <TableCell className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="size-9 rounded-xl bg-[#ebeafd] dark:bg-indigo-950/50 text-[#4f46e5] dark:text-indigo-400 flex items-center justify-center shrink-0">
                          <FeeIcon className="size-4.5" />
                        </div>
                        <span className="font-bold text-[15px] text-foreground capitalize">
                          {fee.type}
                          <small className="block text-xs font-normal text-muted-foreground normal-case">{fee.carriedForward && "Carried from "}{fee.academicYear}</small>
                        </span>
                      </div>
                    </TableCell>

                    {/* Amount */}
                    <TableCell className="py-3.5 px-4 font-extrabold text-[15px] text-foreground tabular-nums text-left">
                      ₹{(fee.amount - (fee.concession ?? 0)).toLocaleString("en-IN")}
                    </TableCell>

                    {/* Due date */}
                    <TableCell className="py-3.5 px-4 text-left">
                      <span className="text-[14px] text-muted-foreground block">
                        {formatDate(fee.dueDate)}
                      </span>
                    </TableCell>
                    <TableCell className="px-4 tabular-nums">
                      ₹{balance.toLocaleString("en-IN")}
                    </TableCell>

                    {/* Status Pill Chip */}
                    <TableCell className="py-3.5 px-4 text-left">
                      <span className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[13px] font-bold",
                        config.bg
                      )}>
                        {config.icon}
                        <span>{config.text}</span>
                      </span>
                    </TableCell>

                    <TableCell className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {!isPaid && balance > 0 && item && data?.mode !== "offline" && (
                          item.url && !isError && item.balance === balance ? (
                            <a href={item.url} rel="noreferrer" className="rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground">
                              Pay via {data?.mode === "upi" ? "UPI" : "Razorpay"}
                            </a>
                          ) : <span className="text-xs">Contact school for a link</span>
                        )}
                        {isPaid && receipt && receiptOwners.get(receipt) === fee.id && (
                          record && record.status.toLowerCase() !== "completed" ? record.status : pdfButton(receipt, true)
                        )}
                        {!isPaid && balance > 0 && pdfButton(fee.id, false)}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
      {!!otherReceipts.length && (
        <details className="border-t p-4 text-sm">
          <summary className="cursor-pointer font-semibold">Other receipts ({otherReceipts.length})</summary>
          {otherReceipts.map(r => (
            <div key={r.number} className="mt-3 flex items-center justify-between gap-2">
              <span>{r.number} · {formatDate(r.date)} · ₹{r.amount}</span>
              {r.status.toLowerCase() === "completed" ? pdfButton(r.number, true) : r.status}
            </div>
          ))}
        </details>
      )}
    </div>
  );
}
