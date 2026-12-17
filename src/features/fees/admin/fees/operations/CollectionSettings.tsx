"use client";
import { SchoolCodeField } from "@/components/SchoolCodeField";

import { useState } from "react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { CreditCard, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { fields, type Send } from "./forms";

type Settings = { receiptCode?: string | null; mode: string; upi: string; prorateFirst: boolean; whatsapp: boolean };
const modeLabels: Record<string, string> = {
  offline: "Offline at school",
  upi: "School UPI",
  razorpay: "Razorpay",
};

export function CollectionSettings({
  data,
  send,
}: {
  data: {
    gateway?: {
      connected: boolean;
      webhookPath: string;
      mode: string;
    };
    settings?: Settings;
  };
  send: Send;
}) {
  const settings = data.settings;
  const [receiptCode, setReceiptCode] = useState(settings?.receiptCode ?? "");
  const [mode, setMode] = useState(settings?.mode ?? "offline");
  const [saving, setSaving] = useState(false);
  const client = useQueryClient();
  const webhook = (process.env.NEXT_PUBLIC_API_URL || "https://api.startintern.in/api")
    .replace(/\/api\/?$/, "") + data.gateway?.webhookPath;

  const year = new Date().getFullYear();
  const prefix = receiptCode ? receiptCode + "-" : "";

  return (
      <div className="mx-auto max-w-3xl min-w-0 space-y-4 sm:space-y-6">
        <section className="min-w-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card p-4 sm:p-5 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300">
                <CreditCard className="size-4" aria-hidden="true" />
              </span>
              <h2 className="text-sm sm:text-base font-semibold tracking-tight text-foreground truncate">
                Fee settings
              </h2>
            </div>
            <span className="rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 px-2.5 py-0.5 text-xs font-medium shrink-0">
              {modeLabels[mode] ?? mode}
            </span>
          </div>

          <form
            className="space-y-3.5"
            onSubmit={(e) => {
              const f = fields(e);
              send({
                kind: "settings",
                receiptCode,
                previousCode: settings?.receiptCode ?? "",
                mode,
                upi: f.get("upi") ?? settings?.upi ?? "",
                whatsapp: settings?.whatsapp ?? false,
                prorateFirst: f.has("first"),
              });
            }}
          >
            <div className={mode === "upi" ? "grid grid-cols-1 sm:grid-cols-2 gap-3" : "grid grid-cols-1 gap-3"}>
              <div className="grid gap-1.5 min-w-0">
                <span className="text-xs font-medium text-muted-foreground">School payment option</span>
                <Select value={mode} onValueChange={setMode}>
                  <SelectTrigger
                    aria-label="School payment option"
                    className="h-10 sm:h-9 w-full rounded-full border-slate-200/90 dark:border-zinc-800 bg-background px-3.5 text-sm font-medium text-foreground shadow-2xs"
                  >
                    <SelectValue placeholder="Select payment option" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    <SelectItem value="offline" className="rounded-xl text-xs sm:text-sm">Offline at school</SelectItem>
                    <SelectItem value="upi" className="rounded-xl text-xs sm:text-sm">School UPI</SelectItem>
                    <SelectItem value="razorpay" className="rounded-xl text-xs sm:text-sm">Razorpay</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {mode === "upi" && (
                <label className="grid gap-1.5 text-xs font-medium text-muted-foreground min-w-0">
                  School UPI ID
                  <Input
                    name="upi"
                    defaultValue={settings?.upi ?? ""}
                    placeholder="school@bank"
                    required
                    className="h-10 sm:h-9 rounded-full bg-background text-foreground px-3.5"
                  />
                </label>
              )}
            </div>

            <div className="space-y-2 rounded-xl border bg-muted/30 p-3">
              <SchoolCodeField label="School code for invoices and receipts" value={receiptCode} onChange={setReceiptCode} />
              <p className="text-xs">Invoice example</p>
              <strong className="block font-mono break-all text-teal-700 dark:text-teal-300">
                {prefix}INV-{year}-0001
              </strong>
            </div>

            <div>
              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <Checkbox
                  name="first"
                  defaultChecked={settings?.prorateFirst}
                  className="data-[state=checked]:bg-[#0D9488] data-[state=checked]:border-[#0D9488] shrink-0"
                />
                <span className="truncate">Prorate first transport month</span>
              </label>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-3 pt-1 border-t border-slate-100 dark:border-zinc-800/80">
              <Button disabled={mode === "razorpay" && !data.gateway?.connected} className="h-10 sm:h-9 w-full sm:w-auto px-5 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold shrink-0 cursor-pointer">
                Save school settings
              </Button>
            </div>
          </form>
        </section>

        {/* Razorpay gateway card */}
        {mode === "razorpay" && (
          <section className="min-w-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card p-4 sm:p-5 shadow-2xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300">
                  <Link2 className="size-4" aria-hidden="true" />
                </span>
                <h3 className="text-sm sm:text-base font-semibold tracking-tight text-foreground truncate">
                  Razorpay · {data.gateway?.connected ? data.gateway.mode + " account configured" : "Connect your school"}
                </h3>
              </div>
              <span
                className={
                  data.gateway?.connected
                    ? "rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 text-xs font-medium shrink-0"
                    : "rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 px-2.5 py-0.5 text-xs font-medium shrink-0"
                }
              >
                {data.gateway?.connected ? "Configured" : "Setup required"}
              </span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Parents pay from Fees. Razorpay sends funds to your school account.
              Receipts are issued after a verified payment. Use {data.gateway?.mode} keys.
            </p>
            <details open={!data.gateway?.connected} className="text-sm">
              <summary className="cursor-pointer font-medium">
                {data.gateway?.connected ? "Replace credentials" : "School account credentials"}
              </summary>
              <form className="mt-3 grid gap-3 text-xs" autoComplete="off" onSubmit={async event => {
                event.preventDefault();
                const form = event.currentTarget;
                setSaving(true);
                try {
                  await api.post("/school-operations", {
                    kind: "razorpay", credentials: Object.fromEntries(new FormData(form)),
                  });
                  form.reset();
                  await client.invalidateQueries({queryKey:["school-operations"]});
                  toast.success("API keys verified. Save school settings to enable Razorpay.");
                } catch (error) {
                  toast.error(error instanceof Error ? error.message : "Could not save Razorpay");
                } finally {
                  setSaving(false);
                }
              }}>
                <label>Razorpay account ID<Input required name="accountId" placeholder="acc_…" /></label>
                <label>Key ID<Input required name="keyId" placeholder={data.gateway?.mode === "live" ? "rzp_live_…" : "rzp_test_…"} /></label>
                <label>Key secret<Input required type="password" name="keySecret" autoComplete="new-password" /></label>
                <label>Webhook secret<Input required type="password" name="webhookSecret" minLength={16} autoComplete="new-password" /></label>
                <Button disabled={saving}>{saving ? "Verifying…" : "Verify and save credentials"}</Button>
              </form>
            </details>
            <p className="text-xs leading-relaxed text-muted-foreground">
              In Razorpay, enable <strong>payment_link.paid</strong> with the same webhook secret (at least 16 characters).
              Use this webhook URL and test a payment before collecting fees.
            </p>
            <code className="block break-all select-all rounded-lg bg-muted p-2 text-xs">{webhook}</code>
          </section>
        )}
      </div>
  );
}
