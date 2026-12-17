"use client";
import { FileText, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { loadFeePdf } from "../../../verification";
import type { FeeReceipt, StudentOption } from "../types";

type Props = { receipt: Pick<FeeReceipt,"studentId"|"receiptNumber"> } | { student: Pick<StudentOption,"id"> };
export function DocumentPreview(props: Props) {
  const invoice = "student" in props;
  const label = invoice ? "Invoice" : "Receipt";
  const Icon = invoice ? FileText : Receipt;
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
        disabled={busy} onClick={() => setBusy(true)}
        className="h-8 gap-1.5 rounded-full border-teal-600/30 bg-teal-50/60 px-3 text-xs font-semibold text-teal-700 hover:bg-teal-100 dark:bg-teal-950/30 dark:text-teal-300">
        <Icon className="size-3.5" />{label}
      </Button>
      {url && (
        <Dialog open onOpenChange={open => { if (!open) setUrl(""); }}>
          <DialogContent className="sm:max-w-4xl" aria-describedby={undefined}>
            <div className="flex items-center justify-between pr-9">
              <DialogTitle>{label}</DialogTitle>
              <a href={url} download={invoice ? "Invoice.pdf" : props.receipt.receiptNumber + ".pdf"}
                className="text-sm font-semibold text-primary">Download PDF</a>
            </div>
            <iframe src={url} title={label + " PDF"} className="h-[72dvh] w-full rounded-lg border" />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
