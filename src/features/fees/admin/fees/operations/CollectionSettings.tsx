"use client";
import { SchoolCodeField } from "@/components/SchoolCodeField";

import { useState } from "react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { CreditCard, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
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
      <div className="w-full min-w-0 space-y-4 sm:space-y-6">
        <section className="min-w-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card p-4 sm:p-5 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300">
                <CreditCard className="size-4" aria-hidden="true" />
              </span>
              <h2 className="text-sm sm:text-base font-semibold tracking-tight text-foreground truncate">
                Fee settings
              </h2>
            </div>
            <span className="rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 px-2.5 py-0.5 text-xs font-medium shrink-0">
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
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5 items-start">
              <div className="space-y-4 min-w-0">
                <div className="grid gap-1.5 min-w-0">
                  <span className="text-xs font-medium text-muted-foreground">School payment option</span>
                  <Select value={mode} onValueChange={setMode}>
                    <SelectTrigger
                      aria-label="School payment option"
                      className="data-[size=default]:h-10 w-full rounded-full border-slate-200/90 dark:border-zinc-800 bg-background dark:bg-zinc-900/60 dark:hover:bg-zinc-900 px-4 text-sm font-medium text-foreground shadow-2xs focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
                    >
                      <SelectValue placeholder="Select payment option" />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl border-slate-200/90 dark:border-zinc-800 bg-popover p-0.5 shadow-xl">
                      <SelectItem value="offline" className="rounded-xl py-2.5 pl-3 pr-9 text-sm font-medium">
                        Offline at school
                      </SelectItem>
                      <SelectItem value="upi" className="rounded-xl py-2.5 pl-3 pr-9 text-sm font-medium">
                        School UPI
                      </SelectItem>
                      <SelectItem value="razorpay" className="rounded-xl py-2.5 pl-3 pr-9 text-sm font-medium">
                        Razorpay
                      </SelectItem>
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
                      className="h-10 rounded-full bg-background border-slate-200/90 dark:border-zinc-800 text-foreground px-4 focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
                    />
                  </label>
                )}

                <label className="flex items-center gap-2.5 h-10 px-4 rounded-full border border-slate-200/80 dark:border-zinc-800 bg-muted/30 text-sm text-foreground cursor-pointer select-none w-full sm:w-fit">
                  <Checkbox
                    name="first"
                    defaultChecked={settings?.prorateFirst}
                    className="data-[state=checked]:bg-brand data-[state=checked]:border-brand shrink-0"
                  />
                  <span>Prorate first transport month</span>
                </label>
              </div>

              <div className="space-y-2.5 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-muted/30 p-4 min-w-0">
                <SchoolCodeField label="School code for invoices and receipts" value={receiptCode} onChange={setReceiptCode} />
                <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-muted-foreground">Invoice example</span>
                  <strong className="font-mono break-all text-brand dark:text-blue-300">
                    {prefix}INV-{year}-0001
                  </strong>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-zinc-800/80">
              <Button disabled={mode === "razorpay" && !data.gateway?.connected} className="h-10 sm:h-9 w-full sm:w-auto px-5 rounded-full bg-brand hover:bg-brand/90 text-white text-xs font-semibold shrink-0 cursor-pointer">
                Save school settings
              </Button>
            </div>
          </form>
        </section>

        {/* Razorpay gateway card */}
        {mode === "razorpay" && (
          <section className="min-w-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card p-4 sm:p-5 shadow-2xs space-y-4">
            <div className="flex items-start sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300">
                  <Link2 className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-semibold tracking-tight text-foreground leading-snug">
                    Razorpay
                  </h3>
                  <p className="text-xs text-muted-foreground truncate">
                    {data.gateway?.connected ? `${data.gateway.mode} account configured` : "Connect your school account"}
                  </p>
                </div>
              </div>
              <span
                className={
                  data.gateway?.connected
                    ? "inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2.5 py-0.5 text-[11px] font-semibold shrink-0"
                    : "inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 px-2.5 py-0.5 text-[11px] font-semibold shrink-0"
                }
              >
                <span className={`size-1.5 rounded-full shrink-0 ${data.gateway?.connected ? "bg-emerald-500" : "bg-amber-500"}`} />
                {data.gateway?.connected ? "Configured" : "Setup required"}
              </span>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              Parents pay from Fees and Razorpay sends funds directly to your school account. Use {data.gateway?.mode} keys.
            </p>

            <details open={!data.gateway?.connected} className="group border-t border-slate-100 dark:border-zinc-800/80 pt-3.5">
              <summary className="cursor-pointer list-none flex items-center justify-between text-xs font-semibold text-foreground select-none">
                <span>{data.gateway?.connected ? "Replace credentials" : "School account credentials"}</span>
                <span className="text-[11px] font-medium text-brand dark:text-blue-400 group-open:hidden">Edit</span>
                <span className="text-[11px] font-medium text-muted-foreground hidden group-open:inline">Hide</span>
              </summary>
              <form
                className="mt-3.5 space-y-3.5"
                autoComplete="off"
                onSubmit={async event => {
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
                }}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <label className="grid gap-1.5 text-xs font-medium text-muted-foreground min-w-0">
                    Razorpay account ID
                    <Input
                      required
                      name="accountId"
                      placeholder="acc_…"
                      className="h-10 rounded-full bg-background dark:bg-zinc-900/60 border-slate-200/90 dark:border-zinc-800 px-4 text-sm text-foreground font-mono focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
                    />
                  </label>
                  <label className="grid gap-1.5 text-xs font-medium text-muted-foreground min-w-0">
                    Key ID
                    <Input
                      required
                      name="keyId"
                      placeholder={data.gateway?.mode === "live" ? "rzp_live_…" : "rzp_test_…"}
                      className="h-10 rounded-full bg-background dark:bg-zinc-900/60 border-slate-200/90 dark:border-zinc-800 px-4 text-sm text-foreground font-mono focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
                    />
                  </label>
                  <label className="grid gap-1.5 text-xs font-medium text-muted-foreground min-w-0">
                    Key secret
                    <Input
                      required
                      type="password"
                      name="keySecret"
                      autoComplete="new-password"
                      placeholder="••••••••••••"
                      className="h-10 rounded-full bg-background dark:bg-zinc-900/60 border-slate-200/90 dark:border-zinc-800 px-4 text-sm text-foreground focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
                    />
                  </label>
                  <label className="grid gap-1.5 text-xs font-medium text-muted-foreground min-w-0">
                    Webhook secret
                    <Input
                      required
                      type="password"
                      name="webhookSecret"
                      minLength={16}
                      autoComplete="new-password"
                      placeholder="Min. 16 characters"
                      className="h-10 rounded-full bg-background dark:bg-zinc-900/60 border-slate-200/90 dark:border-zinc-800 px-4 text-sm text-foreground focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
                    />
                  </label>
                </div>

                <div className="flex justify-end">
                  <Button
                    disabled={saving}
                    className="h-10 sm:h-9 w-full sm:w-auto px-5 rounded-full bg-brand hover:bg-brand/90 text-white text-xs font-semibold cursor-pointer"
                  >
                    {saving ? "Verifying…" : "Verify and save credentials"}
                  </Button>
                </div>
              </form>
            </details>

            <div className="space-y-2 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-muted/30 p-3.5">
              <p className="text-xs leading-relaxed text-muted-foreground">
                In Razorpay, enable <strong className="text-foreground">payment_link.paid</strong> with the same webhook secret and set this webhook URL:
              </p>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-background dark:bg-zinc-900/60 px-3 py-2 min-w-0">
                <code className="flex-1 min-w-0 break-all select-all text-xs font-mono text-brand dark:text-blue-300">
                  {webhook}
                </code>
                <CopyButton
                  value={webhook}
                  toastSubject="Webhook URL"
                  className="rounded-full shrink-0"
                />
              </div>
            </div>
          </section>
        )}
      </div>
  );
}
