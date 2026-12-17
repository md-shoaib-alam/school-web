"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Receipt } from "lucide-react";
import { SubscriptionRecord } from "./types";

interface HistoryTableProps {
  subscriptions: SubscriptionRecord[];
  slug?: string;
}

const fmtDate = (v?: string | null) => {
  if (!v) return "—";
  return new Date(v).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function statusBadgeClass(status?: string) {
  const s = status?.toLowerCase();
  if (s === "active" || s === "paid" || s === "completed") {
    return "bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300";
  }
  if (s === "cancelled" || s === "failed" || s === "expired") {
    return "bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400";
  }
  return "bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-300";
}

export function HistoryTable({ subscriptions, slug: propSlug }: HistoryTableProps) {
  const params = useParams();
  const slug = propSlug || (params?.slug as string) || "demo-academy";
  const [showAllInvoices, setShowAllInvoices] = useState(false);

  if (subscriptions.length === 0) {
    return (
      <div className="py-8 text-center text-muted-foreground">
        <Receipt className="size-8 mx-auto mb-2 opacity-25" />
        <p className="text-xs sm:text-sm">
          No invoices yet. They appear here after each payment.
        </p>
      </div>
    );
  }

  const visibleInvoices = showAllInvoices ? subscriptions : subscriptions.slice(0, 3);

  return (
    <>
      {/* Mobile Invoice Cards (< sm) */}
      <div className="sm:hidden space-y-2.5">
        {visibleInvoices.map((inv) => (
          <div
            key={inv.id}
            className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/60 p-3.5 space-y-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-sm text-foreground truncate">{inv.planName}</p>
                <p className="text-xs text-muted-foreground tabular-nums mt-0.5" suppressHydrationWarning>
                  {fmtDate(inv.createdAt)}
                </p>
              </div>
              <Badge
                variant="outline"
                className={`rounded-full border-0 text-[10px] font-semibold capitalize px-2.5 py-0.5 shrink-0 ${statusBadgeClass(inv.status)}`}
              >
                {inv.status}
              </Badge>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/60 dark:border-zinc-800/80">
              <span className="font-bold text-sm text-foreground tabular-nums">
                {inv.amount === 0 ? "Free" : `₹${Number(inv.amount).toLocaleString("en-IN")}`}
              </span>
              <Button
                asChild
                variant="outline"
                size="sm"
                className="h-8 rounded-full px-3 text-xs font-semibold border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-[#0D9488]/40 hover:text-[#0D9488] dark:hover:text-teal-300"
              >
                <a
                  href={`/invoice/${slug}/${inv.transactionId || inv.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View invoice
                  <ExternalLink className="size-3 ml-1.5" />
                </a>
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table (>= sm) */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wider text-slate-500 dark:text-zinc-400 border-b border-slate-100 dark:border-zinc-800">
              <th className="py-3 pr-4 font-semibold">Date</th>
              <th className="py-3 pr-4 font-semibold">Plan</th>
              <th className="py-3 pr-4 font-semibold">Amount</th>
              <th className="py-3 pr-4 font-semibold">Status</th>
              <th className="py-3 font-semibold text-right">Invoice</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80">
            {visibleInvoices.map((inv) => (
              <tr key={inv.id} className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/30 transition-colors">
                <td className="py-3.5 pr-4 tabular-nums text-muted-foreground" suppressHydrationWarning>
                  {fmtDate(inv.createdAt)}
                </td>
                <td className="py-3.5 pr-4 font-semibold text-foreground">{inv.planName}</td>
                <td className="py-3.5 pr-4 font-semibold tabular-nums text-foreground">
                  {inv.amount === 0 ? "Free" : `₹${Number(inv.amount).toLocaleString("en-IN")}`}
                </td>
                <td className="py-3.5 pr-4">
                  <Badge
                    variant="outline"
                    className={`rounded-full border-0 text-[11px] font-semibold capitalize px-2.5 py-0.5 ${statusBadgeClass(inv.status)}`}
                  >
                    {inv.status}
                  </Badge>
                </td>
                <td className="py-3.5 text-right">
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="h-8 rounded-full px-3 text-xs font-semibold border-slate-200 dark:border-zinc-700 hover:border-[#0D9488]/40 hover:text-[#0D9488] dark:hover:text-teal-300"
                  >
                    <a
                      href={`/invoice/${slug}/${inv.transactionId || inv.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View invoice
                      <ExternalLink className="size-3 ml-1.5" />
                    </a>
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {subscriptions.length > 3 && (
        <Button
          variant="outline"
          size="sm"
          className="mt-4 h-8 rounded-full px-4 text-xs font-semibold cursor-pointer"
          onClick={() => setShowAllInvoices((v) => !v)}
        >
          {showAllInvoices ? "Show less" : "See more"}
        </Button>
      )}
    </>
  );
}
