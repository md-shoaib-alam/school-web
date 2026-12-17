"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertCircle,
  Building2,
  Bus,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Download,
  ExternalLink,
  FileText,
  MapPin,
  MapPinOff,
  RotateCw,
} from "lucide-react";
import { requestFeePdf } from "../../verification";
import { toast } from "sonner";

type Receipt = { number: string; date: string; amount: number; status: string };
type Position = { lat: number; lng: number; time: number };
type Family = {
  admissionNo?: string;
  rollNumber?: string;
  school: string;
  mode: string;
  receipts: Receipt[];
  items: { id: string; url: string | null; type: string; balance: number }[];
  rides: { id: string; route: string; vehicle: string; last: string; position: Position | null }[];
};

async function download(receipt: Receipt, studentId: string) {
  try {
    const url = await requestFeePdf({ studentId, receiptNumber: receipt.number });
    const res = await fetch(url, { credentials: "omit", cache: "no-store" });
    if (!res.ok || !res.headers.get("content-type")?.includes("application/pdf")) throw new Error();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(await res.blob());
    a.download = receipt.number + ".pdf";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  } catch {
    toast.error("Could not download the receipt. Please retry.");
  }
}

export function FamilyBilling({ studentId }: { studentId: string; name: string }) {
  const [receiptsOpen, setReceiptsOpen] = useState(false);
  const [downloadingNumber, setDownloadingNumber] = useState<string | null>(null);

  const { data, isError, refetch } = useQuery<Family>({
    queryKey: ["family-billing", studentId],
    queryFn: () => api.get("/family-billing", { params: { studentId } }),
    refetchInterval: 30000,
    retry: false,
  });

  if (isError) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200/80 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/20 px-4 py-3 text-sm">
        <div className="flex items-center gap-2.5 text-rose-700 dark:text-rose-300 min-w-0">
          <AlertCircle className="size-4 shrink-0" />
          <span className="truncate font-medium">Payment options unavailable.</span>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          className="h-8 rounded-full px-3 text-xs font-semibold border-rose-200 dark:border-rose-800 bg-white dark:bg-zinc-900 shrink-0 cursor-pointer"
        >
          <RotateCw className="size-3.5 mr-1.5" />
          Retry
        </Button>
      </div>
    );
  }

  if (!data) return null;

  const handleDownload = async (r: Receipt) => {
    setDownloadingNumber(r.number);
    try {
      await download(r, studentId);
    } finally {
      setDownloadingNumber(null);
    }
  };

  const modeLabel =
    data.items.length === 0
      ? "All Clear"
      : data.mode === "offline"
        ? "School Office"
        : data.mode === "upi"
          ? "UPI"
          : "Online";

  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden divide-y divide-slate-100 dark:divide-zinc-800/80">
      {/* Payment Options */}
      <div className="p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="size-8 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center shrink-0">
              <CreditCard className="size-4" />
            </div>
            <h3 className="font-semibold text-sm sm:text-base text-foreground truncate">
              Payment options
            </h3>
          </div>
          <Badge
            variant="outline"
            className="rounded-full border-[#0D9488]/20 bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 text-[11px] font-semibold px-2.5 py-0.5 shrink-0"
          >
            {modeLabel}
          </Badge>
        </div>

        {data.items.length === 0 ? (
          <div className="flex items-center gap-2.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/40 px-3.5 py-2.5 text-xs sm:text-sm text-emerald-700 dark:text-emerald-300 font-medium">
            <CheckCircle2 className="size-4 shrink-0" />
            <span>No outstanding charges</span>
          </div>
        ) : data.mode === "offline" ? (
          <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/70 dark:border-zinc-800 px-3.5 py-2.5 text-xs sm:text-sm text-muted-foreground">
            <Building2 className="size-4 text-[#0D9488] shrink-0" />
            <span>Pay at the school office.</span>
          </div>
        ) : (
          <div className="space-y-2.5">
            <p className="text-xs text-muted-foreground">
              Verify the school and amount before paying. The office will confirm your payment.
            </p>
            <div className="space-y-2">
              {data.items.map((f) => (
                <div
                  key={f.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/60 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs sm:text-sm font-medium text-foreground capitalize truncate">
                      {f.type}
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-[#0D9488] dark:text-teal-300 tabular-nums">
                      ₹{Number(f.balance).toFixed(2)}
                    </span>
                  </div>
                  {f.url ? (
                    <a
                      rel="noreferrer"
                      href={f.url}
                      className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold transition-colors shrink-0"
                    >
                      <span>Pay via {data.mode === "upi" ? "UPI" : "Razorpay"}</span>
                      <ExternalLink className="size-3" />
                    </a>
                  ) : (
                    <span className="text-xs text-muted-foreground">Contact the school for a link</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Recent Receipt PDFs */}
      <div className="p-4 sm:p-5 space-y-3">
        <button
          type="button"
          aria-expanded={receiptsOpen}
          onClick={() => setReceiptsOpen((prev) => !prev)}
          className="w-full flex items-center justify-between gap-2 text-left cursor-pointer group"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="size-8 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 flex items-center justify-center shrink-0">
              <FileText className="size-4" />
            </div>
            <span className="font-semibold text-sm text-foreground truncate">
              Recent receipt PDFs
            </span>
            <span className="inline-flex items-center justify-center rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 px-2 py-0.5 text-[11px] font-semibold tabular-nums">
              {data.receipts.length}
            </span>
          </div>
          <ChevronDown
            className={`size-4 text-muted-foreground transition-transform duration-200 shrink-0 ${
              receiptsOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {receiptsOpen && (
          <div className="space-y-2 pt-1">
            {data.receipts.length === 0 ? (
              <p className="text-xs text-muted-foreground py-2">No receipts available yet.</p>
            ) : (
              data.receipts.map((r) => {
                const isCompleted = r.status?.toLowerCase() === "completed";
                return (
                  <div
                    key={r.number}
                    className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/60 px-3.5 py-2.5"
                  >
                    <div className="flex flex-wrap items-center gap-2 min-w-0 text-xs sm:text-sm">
                      <span className="text-muted-foreground tabular-nums">{r.date}</span>
                      <span className="text-slate-300 dark:text-zinc-700">·</span>
                      <span className="font-bold text-foreground tabular-nums">
                        ₹{Number(r.amount).toLocaleString()}
                      </span>
                      <Badge
                        variant="outline"
                        className={`rounded-full border-0 text-[10px] font-semibold capitalize px-2 py-0.5 ${
                          isCompleted
                            ? "bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300"
                            : "bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-300"
                        }`}
                      >
                        {r.status}
                      </Badge>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={downloadingNumber === r.number}
                      onClick={() => handleDownload(r)}
                      className="h-8 rounded-full px-3 text-xs font-semibold border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-[#0D9488]/40 hover:text-[#0D9488] dark:hover:text-teal-300 cursor-pointer shrink-0"
                    >
                      <Download className="size-3.5 mr-1.5" />
                      {downloadingNumber === r.number ? "Downloading..." : `Download ${r.number}`}
                    </Button>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Transport Rides */}
      {data.rides.length > 0 && (
        <div className="p-4 sm:p-5 space-y-2.5">
          {data.rides.map((r) => (
            <div
              key={r.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/60 px-3.5 py-3"
            >
              <div className="flex items-start sm:items-center gap-3 min-w-0">
                <div className="size-9 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Bus className="size-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-sm text-foreground truncate">{r.route}</span>
                    <Badge
                      variant="outline"
                      className="rounded-full text-[10px] font-mono font-medium bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 px-2 py-0"
                    >
                      {r.vehicle}
                    </Badge>
                    <Badge
                      variant="outline"
                      className="rounded-full border-0 bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 text-[10px] font-semibold capitalize px-2 py-0"
                    >
                      {r.last ?? "No trip recorded"}
                    </Badge>
                  </div>

                  {!r.position && (
                    <p className="inline-flex items-center gap-1 text-xs text-muted-foreground mt-1">
                      <MapPinOff className="size-3 shrink-0" />
                      Bus location unavailable
                    </p>
                  )}
                </div>
              </div>

              {r.position && (
                <a
                  target="_blank"
                  rel="noreferrer"
                  href={"https://maps.google.com/?q=" + r.position.lat + "," + r.position.lng}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full border border-[#0D9488]/30 bg-[#E6F4F1]/70 hover:bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/40 dark:text-teal-300 text-xs font-semibold transition-colors shrink-0 self-start sm:self-center"
                >
                  <MapPin className="size-3.5" />
                  <span>View position ({new Date(r.position.time).toLocaleTimeString()})</span>
                  <ExternalLink className="size-3" />
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
