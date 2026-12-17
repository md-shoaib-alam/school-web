"use client";
import { useState } from "react";
import { Hash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RuleCard } from "@/features/students/admin/students/RuleCard";
import type { IdRuleSettings } from "@/features/students/admin/students/settings-format";
import type { Send } from "./forms";

const standard: IdRuleSettings = {
  enabled: true, prefix: "RCPT", numberLength: "4", format: "{SCHOOL_CODE}-{PREFIX}-{YEAR}-{SEQ}",
  resetEveryYear: true, startFrom: "",
};

export function ReceiptGenerator({ saved, code, academicYear, send }: {
  saved?: IdRuleSettings | null;
  code?: string | null;
  academicYear?: string;
  send: Send;
}) {
  const [rule, setRule] = useState(saved ?? standard);
  const display = rule.enabled ? rule : { ...standard, enabled: false };
  return (
    <form className="space-y-3" onSubmit={event => {
      event.preventDefault();
      send({kind:"receipt-rule",rule:display});
    }}>
      <RuleCard receipt title="Receipt Auto-Generation" icon={Hash}
        iconTint="bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300"
        description="Customize new receipt numbers. Turn off to use standard numbering."
        rule={display} schoolCode={code ?? ""} academicYear={academicYear}
        onChange={patch => setRule(current => ({...current,...patch}))} />
      {!display.format.includes("{SCHOOL_CODE}") && (
        <p role="status" className="text-xs text-amber-700 dark:text-amber-300">
          This format omits the school code. Printed numbers may match another school’s receipts.
        </p>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          Use Prefix and Number once each. Include Year for annual resets.
          {code ? " Saved school code: " + code : " Save a school code above to include it."}
        </p>
        <Button type="submit" className="rounded-full bg-teal-600 text-white hover:bg-teal-700">Save receipt settings</Button>
      </div>
    </form>
  );
}
