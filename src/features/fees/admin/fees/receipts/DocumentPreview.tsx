"use client";
import { FileText, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { openFeePdf } from "../../../verification";
import type { FeeReceipt, StudentOption } from "../types";

type Props = { receipt: Pick<FeeReceipt,"studentId"|"receiptNumber"> } | { student: Pick<StudentOption,"id"> };
export function DocumentPreview(props: Props) {
  const invoice = "student" in props;
  const label = invoice ? "Invoice" : "Receipt";
  const Icon = invoice ? FileText : Receipt;
  return (
    <Button type="button" variant="outline" size="sm" title={`Open ${label.toLowerCase()} PDF in a new tab`}
      className="h-8 gap-1.5 rounded-full border-teal-600/30 bg-teal-50/60 px-3 text-xs font-semibold text-teal-700 hover:bg-teal-100 dark:bg-teal-950/30 dark:text-teal-300"
      onClick={() => openFeePdf(invoice ? {studentId:props.student.id} :
        {studentId:props.receipt.studentId,receiptNumber:props.receipt.receiptNumber})}>
      <Icon className="size-3.5" />{label}
    </Button>
  );
}
