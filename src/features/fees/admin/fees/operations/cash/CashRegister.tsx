"use client";

import { useState } from "react";
import { Banknote, History, RotateCcw, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fields, money, panel, row, primary, type Send } from "../forms";

type Register = {
  gross: number;
  returned: number;
  expected: number;
  counts: { id: string; counted: number; expected: number; note: string; createdAt: string }[];
};

export function CashRegister({ data, send, date }: { data: Register; send: Send; date: string }) {
  const [counted, setCounted] = useState("");
  const delta = Math.round((Number(counted) - data.expected) * 100) / 100;
  const mismatch = counted !== "" && delta !== 0;
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-3">
        {(
          [
            ["Cash collected", data.gross, Banknote],
            ["Cash refunded", data.returned, RotateCcw],
            ["Expected net cash", data.expected, Wallet],
          ] as const
        ).map(([label, amount, Icon]) => (
          <div key={label} className="flex items-center gap-3 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-card p-4 shadow-2xs">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300">
              <Icon className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">{label}</p>
              <p className="break-words text-lg font-bold tracking-tight tabular-nums">{money(amount)}</p>
            </div>
          </div>
        ))}
      </div>
      <section className={panel}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-bold">Cash reconciliation</h2>
          <span
            role="status"
            className={
              mismatch
                ? "text-xs font-semibold text-amber-700 dark:text-amber-400"
                : "text-xs font-semibold text-brand dark:text-blue-300"
            }
          >
            {counted === ""
              ? ""
              : mismatch
                ? money(Math.abs(delta)) + (delta > 0 ? " over" : " short")
                : "Cash matches"}
          </span>
        </div>
        <form
          className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] sm:items-end"
          onSubmit={(e) => {
            const f = fields(e);
            send({ kind: "count", day: date, counted: Number(counted), note: f.get("note") });
          }}
        >
          <label className="grid gap-1.5 text-xs font-medium text-muted-foreground min-w-0">
            Net cash counted (₹)
            <Input
              name="counted"
              type="number"
              step="0.01"
              min="0"
              max="99999999999"
              placeholder="0.00"
              value={counted}
              onChange={(e) => setCounted(e.target.value)}
              required
              className="h-10 rounded-full bg-muted/40 border-border/80 px-4 text-sm text-foreground tabular-nums focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
            />
          </label>
          <label className="grid gap-1.5 text-xs font-medium text-muted-foreground min-w-0">
            Difference explanation
            <Input
              name="note"
              maxLength={500}
              required={mismatch}
              pattern={mismatch ? ".*\\S.*" : undefined}
              placeholder={mismatch ? "Explain the difference" : "Optional"}
              className="h-10 rounded-full bg-muted/40 border-border/80 px-4 text-sm text-foreground focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
            />
          </label>
          <Button className="h-10 px-6 rounded-full bg-brand hover:bg-brand/90 text-white text-xs font-semibold cursor-pointer shrink-0">
            Save count
          </Button>
        </form>
      </section>
      <section className={panel}>
        <div className="flex items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300">
            <History className="size-4" />
          </span>
          <h2 className="text-sm sm:text-base font-bold">Count history</h2>
        </div>
        {!data.counts.length ? (
          <div className="flex flex-col items-center justify-center py-8 px-4 text-center rounded-xl border border-dashed border-slate-200/90 dark:border-zinc-800 bg-muted/20 gap-2.5">
            <div className="size-12 rounded-full bg-brand/10 ring-8 ring-brand/5 text-brand dark:text-blue-300 flex items-center justify-center">
              <History className="size-5 stroke-[1.75]" />
            </div>
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-foreground">No counts recorded</p>
              <p className="text-xs text-muted-foreground">
                Saved cash counts for this date will appear here.
              </p>
            </div>
          </div>
        ) : null}
        {data.counts.map((c) => (
          <div key={c.id} className="border-t border-slate-100 dark:border-zinc-800/80 pt-3">
            <div className="flex flex-wrap justify-between gap-2 tabular-nums">
              <span>
                {new Date(c.createdAt).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" })} ·{" "}
                <strong>{money(c.counted)}</strong>
              </span>
              <span className="text-muted-foreground">Difference {money(c.counted - c.expected)}</span>
            </div>
            {c.note && <p className="mt-1 break-words text-muted-foreground">{c.note}</p>}
          </div>
        ))}
      </section>
    </>
  );
}
