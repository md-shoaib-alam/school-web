"use client";

import { useState } from "react";
import {
  Bell,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Link2,
  MessageCircle,
  Search,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fields, money, today, type Send } from "./forms";

type Settings = { mode: string; upi: string; prorateFirst: boolean; whatsapp: boolean };
type Bill = { id: string; name: string; type: string; balance: number; due: string; url?: string };

const modeLabels: Record<string, string> = {
  offline: "Offline at school",
  upi: "School UPI",
  razorpay: "Razorpay links",
};

export function CollectionSettings({
  data,
  send,
  search,
  term,
}: {
  data: {
    gateway?: {
      connected: boolean;
      mode: string;
      recent: {
        id: string;
        status: string;
        amount: number;
        payment: string | null;
        link: string | null;
        updated: string;
      }[];
    };
    settings?: Settings;
    items: Bill[];
    school: string;
    notices: { title: string; state: string; created: string; read: boolean }[];
  };
  send: Send;
  term: string;
  search: (s: string) => void;
}) {
  const settings = data.settings;
  const [mode, setMode] = useState(settings?.mode ?? "offline");

  const renderRazorpayForm = (item: Bill) =>
    settings?.mode === "razorpay" && (
      <form
        className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end pt-2 border-t border-slate-100 dark:border-zinc-800/80"
        onSubmit={(e) => {
          const f = fields(e);
          send({
            kind: data.gateway?.connected ? "checkout" : "link",
            feeId: item.id,
            url: f.get("url"),
            expires: f.get("expires"),
          });
        }}
      >
        {data.gateway?.connected ? (
          item.url ? (
            <a
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0D9488] dark:text-teal-300 hover:underline h-10 sm:h-9"
            >
              <ExternalLink className="size-3.5" aria-hidden="true" />
              View payment link
            </a>
          ) : (
            <div className="hidden sm:block" />
          )
        ) : (
          <label className="grid gap-1 text-xs font-medium text-muted-foreground min-w-0">
            Razorpay link
            <Input
              name="url"
              type="url"
              required
              defaultValue={item.url ?? ""}
              className="h-10 sm:h-9 rounded-xl bg-background text-foreground"
            />
          </label>
        )}
        <label className="grid gap-1 text-xs font-medium text-muted-foreground min-w-0">
          Expires
          <Input
            name="expires"
            type="date"
            min={today()}
            required
            className="h-10 sm:h-9 rounded-xl bg-background text-foreground"
          />
        </label>
        <Button className="h-10 sm:h-9 w-full rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold">
          {data.gateway?.connected ? "Create Razorpay link" : "Save link"}
        </Button>
      </form>
    );

  const whatsappHref = (item: Bill) =>
    "https://wa.me/?text=" +
    encodeURIComponent(
      [
        data.school,
        item.name,
        item.type,
        money(item.balance) + " due " + item.due,
        item.url ?? "Please contact the school office.",
      ].join("\n"),
    );

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Payment methods and reminders card */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300">
              <CreditCard className="size-4" aria-hidden="true" />
            </span>
            <h2 className="text-sm sm:text-base font-semibold tracking-tight text-foreground">
              Payment methods and reminders
            </h2>
          </div>
          <span className="rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 px-2.5 py-0.5 text-xs font-medium">
            {modeLabels[mode] ?? mode}
          </span>
        </div>

        <form
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 items-end"
          onSubmit={(e) => {
            const f = fields(e);
            send({
              kind: "settings",
              mode,
              upi: f.get("upi") ?? settings?.upi ?? "",
              whatsapp: f.has("wa"),
              prorateFirst: f.has("first"),
            });
          }}
        >
          <label className="grid gap-1.5 text-xs font-medium text-muted-foreground min-w-0">
            School payment option
            <select
              className="h-10 sm:h-9 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={mode}
              onChange={(e) => setMode(e.target.value)}
            >
              <option value="offline">Offline at school</option>
              <option value="upi">School UPI</option>
              <option value="razorpay">Razorpay links</option>
            </select>
          </label>
          {mode === "upi" && (
            <label className="grid gap-1.5 text-xs font-medium text-muted-foreground min-w-0">
              School UPI ID
              <Input
                name="upi"
                defaultValue={settings?.upi ?? ""}
                placeholder="school@bank"
                required
                className="h-10 sm:h-9 rounded-xl bg-background text-foreground"
              />
            </label>
          )}
          <label className="flex items-center gap-2.5 h-10 sm:h-9 px-3.5 rounded-xl border border-input bg-background/60 text-sm font-medium text-foreground cursor-pointer select-none min-w-0">
            <input
              type="checkbox"
              name="wa"
              defaultChecked={settings?.whatsapp}
              className="size-4 accent-[#0D9488] rounded shrink-0"
            />
            <span className="truncate">Allow WhatsApp drafts</span>
          </label>
          <label className="flex items-center gap-2.5 h-10 sm:h-9 px-3.5 rounded-xl border border-input bg-background/60 text-sm font-medium text-foreground cursor-pointer select-none min-w-0">
            <input
              type="checkbox"
              name="first"
              defaultChecked={settings?.prorateFirst}
              className="size-4 accent-[#0D9488] rounded shrink-0"
            />
            <span className="truncate">Prorate first transport month</span>
          </label>
          <Button className="h-10 sm:h-9 w-full rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold">
            Save school settings
          </Button>
        </form>

        <p className="text-xs text-muted-foreground leading-relaxed">
          WhatsApp opens a draft for staff review. Confirm offline and UPI transfers before recording them.
        </p>
      </section>

      {/* Razorpay gateway card */}
      {settings?.mode === "razorpay" && (
        <section className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card p-4 sm:p-5 shadow-2xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300">
                <Link2 className="size-4" aria-hidden="true" />
              </span>
              <h3 className="text-sm sm:text-base font-semibold tracking-tight text-foreground">
                Razorpay · {data.gateway?.connected ? data.gateway.mode + " account configured" : "Manual links only"}
              </h3>
            </div>
            <span
              className={
                data.gateway?.connected
                  ? "rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 text-xs font-medium"
                  : "rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 px-2.5 py-0.5 text-xs font-medium"
              }
            >
              {data.gateway?.connected ? "Connected" : "Manual"}
            </span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {data.gateway?.connected
              ? "Only links created here can be automatically verified. A receipt is issued when Razorpay confirms the full payment. Review exceptions before recording another payment."
              : "Ask your server administrator to configure the school’s Razorpay account and webhook. Manually pasted links need manual reconciliation."}
          </p>
          {!!data.gateway?.recent.length && (
            <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 dark:divide-zinc-800/80 rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/40 px-3">
              {data.gateway.recent.map((t) => (
                <div
                  key={t.id}
                  className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums"
                >
                  <span className="text-muted-foreground">
                    {new Date(t.updated).toLocaleString()} ·{" "}
                    <strong className="text-foreground">{money(t.amount / 100)}</strong>
                  </span>
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium capitalize">
                      {t.status}
                    </span>
                    <span className="truncate text-muted-foreground max-w-[200px]">
                      {t.payment ?? t.link ?? t.id}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Outstanding charges card */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card shadow-2xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-zinc-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300">
              <Wallet className="size-4" aria-hidden="true" />
            </span>
            <h2 className="text-sm sm:text-base font-semibold tracking-tight text-foreground truncate">
              Outstanding charges
            </h2>
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground tabular-nums shrink-0">
              {data.items.length}
            </span>
          </div>

          <form
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full lg:w-auto"
            onSubmit={(e) => search(String(fields(e).get("name")))}
          >
            <div className="relative flex-1 sm:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                className="h-10 sm:h-9 pl-9 rounded-full bg-background text-sm"
                key={term}
                defaultValue={term}
                name="name"
                placeholder="Student name"
                aria-label="Student name"
              />
            </div>
            <Button
              variant="outline"
              className="h-10 sm:h-9 rounded-full px-4 text-xs font-semibold shrink-0"
            >
              Find outstanding charges
            </Button>
          </form>
        </div>

        {!data.items.length ? (
          <div className="py-12 px-4 text-center space-y-2">
            <div className="mx-auto grid size-10 place-items-center rounded-full bg-muted text-muted-foreground">
              <CheckCircle2 className="size-5" aria-hidden="true" />
            </div>
            <p className="text-sm font-medium text-foreground">No outstanding charges found.</p>
            <p className="text-xs text-muted-foreground">
              All matching student balances are settled or try a different search.
            </p>
          </div>
        ) : (
          <div className="p-3 sm:p-0 bg-slate-50/40 dark:bg-zinc-950/30 sm:bg-transparent space-y-2.5 sm:space-y-0 sm:divide-y sm:divide-slate-100 dark:sm:divide-zinc-800/80 max-h-[28rem] sm:max-h-96 overflow-y-auto">
            {data.items.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl sm:rounded-none border border-slate-200/80 dark:border-zinc-800 sm:border-0 bg-white dark:bg-zinc-900 sm:bg-transparent p-3.5 sm:p-4 sm:px-5 sm:hover:bg-slate-50/60 dark:sm:hover:bg-zinc-800/30 transition-colors space-y-2.5 shadow-2xs sm:shadow-none"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
                  <div className="flex items-start justify-between gap-2 min-w-0 sm:block sm:space-y-1">
                    <div className="min-w-0 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-semibold text-sm text-foreground break-words">{item.name}</span>
                      <span className="rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 px-2.5 py-0.5 text-[11px] font-medium">
                        {item.type}
                      </span>
                    </div>
                    <span className="sm:hidden font-bold text-sm text-[#0D9488] dark:text-teal-300 tabular-nums shrink-0">
                      {money(item.balance)}
                    </span>
                    <p className="hidden sm:block text-xs text-muted-foreground tabular-nums">
                      Due {item.due}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 sm:gap-3 pt-1.5 sm:pt-0 border-t border-slate-100 dark:border-zinc-800/80 sm:border-0 shrink-0">
                    <span className="sm:hidden rounded-full bg-amber-100/80 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 px-2.5 py-0.5 text-[11px] font-medium tabular-nums">
                      Due {item.due}
                    </span>
                    <span className="hidden sm:inline font-bold text-sm text-foreground tabular-nums">
                      {money(item.balance)}
                    </span>
                    {settings?.whatsapp && (
                      <a
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 px-3 py-1.5 text-xs font-semibold hover:bg-[#d5ede8] dark:hover:bg-teal-950/80 transition-colors"
                        target="_blank"
                        rel="noreferrer"
                        href={whatsappHref(item)}
                      >
                        <MessageCircle className="size-3.5" aria-hidden="true" />
                        Review WhatsApp reminder
                      </a>
                    )}
                  </div>
                </div>

                {renderRazorpayForm(item)}
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Recent guardian notifications card */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card shadow-2xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300">
              <Bell className="size-4" aria-hidden="true" />
            </span>
            <h3 className="text-sm sm:text-base font-semibold tracking-tight text-foreground truncate">
              Recent guardian notifications
            </h3>
          </div>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground tabular-nums shrink-0">
            {data.notices.length}
          </span>
        </div>

        {!data.notices.length ? (
          <div className="py-10 px-4 text-center">
            <p className="text-xs text-muted-foreground">No recent notifications.</p>
          </div>
        ) : (
          <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-zinc-800/80">
            {data.notices.map((n, i) => (
              <div
                key={i}
                className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/60 dark:hover:bg-zinc-800/30 transition-colors"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-medium text-foreground break-words">{n.title}</p>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {new Date(n.created).toLocaleString()}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <span
                    className={
                      n.read
                        ? "rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 text-[11px] font-medium"
                        : "rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 px-2.5 py-0.5 text-[11px] font-medium"
                    }
                  >
                    {n.read ? "Read" : "Unread"}
                  </span>
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                    {n.state ?? "In-app only or push pending"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
