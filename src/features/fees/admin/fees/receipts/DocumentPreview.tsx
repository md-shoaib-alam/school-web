"use client";
import { PdfPages } from "./PdfPages";
import { Download, ExternalLink, FileText, ReceiptIndianRupee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { loadFeePdf } from "../../../verification";
import type { FeeReceipt, StudentOption } from "../types";
import { cn } from "@/lib/utils";

type Props = ({ receipt: Pick<FeeReceipt,"studentId"|"receiptNumber"> } | { student: Pick<StudentOption,"id"> }) & {
  className?: string;
};
export function DocumentPreview(props: Props) {
  const invoice = "student" in props;
  const label = invoice ? "Invoice" : "Receipt";
  const Icon = invoice ? FileText : ReceiptIndianRupee;
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const key = invoice ? props.student.id : props.receipt.studentId + ":" + props.receipt.receiptNumber;

  useEffect(() => {
    if (!busy) return;
    let cancelled = false;
    const input = "student" in props ? { studentId: props.student.id } :
      { studentId: props.receipt.studentId, receiptNumber: props.receipt.receiptNumber };
    loadFeePdf(input).then(pdf => {
      if (!cancelled) setUrl(URL.createObjectURL(pdf));
    }).catch(() => {
      if (!cancelled) toast.error("Unable to open the PDF. Please retry.");
    }).finally(() => {
      if (!cancelled) setBusy(false);
    });
    return () => { cancelled = true; };
  }, [busy, key]);

  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  useEffect(() => { setUrl(""); }, [key]);

  return (
    <>
      <Button type="button" variant="outline" size="sm" title={`Preview ${label.toLowerCase()} PDF`}
        disabled={busy} aria-busy={busy || undefined} onClick={() => setBusy(true)}
        className={cn(
          "h-8 gap-1.5 rounded-full border-brand/30 bg-brand/10 px-3 text-xs font-semibold text-brand hover:bg-brand/15 dark:border-brand/40 dark:bg-brand/15 dark:text-blue-300 dark:hover:bg-brand/25 shrink-0 cursor-pointer",
          props.className
        )}>
        <Icon className="size-3.5" />{busy ? "Opening…" : label}
      </Button>
      {url && (
        <Dialog open onOpenChange={open => { if (!open) setUrl(""); }}>
          <DialogContent
            className="sm:max-w-xl flex flex-col gap-3 max-h-[92dvh] rounded-3xl bg-card border-slate-200/90 dark:border-zinc-800 p-4 sm:p-5"
            aria-describedby={undefined}
          >
            <div className="flex items-center justify-between gap-2 pr-10 min-h-8">
              <DialogTitle className="text-base sm:text-lg font-bold tracking-tight truncate">{label}</DialogTitle>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="hidden sm:inline-flex h-8 gap-1.5 rounded-full border-slate-200 dark:border-zinc-700 px-3 text-xs font-semibold shadow-2xs"
                >
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                    <span>Open in new tab</span>
                  </a>
                </Button>
                <Button
                  asChild
                  size="sm"
                  className="h-8 gap-1.5 rounded-full bg-brand px-3.5 text-xs font-semibold text-white hover:bg-brand/90 shadow-2xs"
                >
                  <a href={url} download={invoice ? "Invoice.pdf" : props.receipt.receiptNumber + ".pdf"}>
                    <Download className="size-3.5" aria-hidden="true" />
                    <span>Download PDF</span>
                  </a>
                </Button>
              </div>
            </div>
            <PdfPages url={url} label={label} />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
