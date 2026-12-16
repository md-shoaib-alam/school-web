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
          <div key={label} className="flex items-center gap-3 rounded-2xl border bg-card p-4 shadow-2xs">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#E6F4F1] text-teal-600 dark:bg-teal-950 dark:text-teal-300">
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
          <h2 className="font-semibold">Cash reconciliation</h2>
          <span
            role="status"
            className={
              mismatch
                ? "font-medium text-amber-700 dark:text-amber-400"
                : "font-medium text-teal-700 dark:text-teal-300"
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
          className={row}
          onSubmit={(e) => {
            const f = fields(e);
            send({ kind: "count", day: date, counted: Number(counted), note: f.get("note") });
          }}
        >
          <label>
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
            />
          </label>
          <label>
            Difference explanation
            <Input
              name="note"
              maxLength={500}
              required={mismatch}
              pattern={mismatch ? ".*\\S.*" : undefined}
              placeholder={mismatch ? "Explain the difference" : "Optional"}
            />
          </label>
          <Button className={primary}>Save count</Button>
        </form>
      </section>
      <section className={panel}>
        <h2 className="flex items-center gap-2 font-semibold">
          <History className="size-4 text-teal-600" /> Count history
        </h2>
        {!data.counts.length && <p className="text-muted-foreground">No counts recorded for this date.</p>}
        {data.counts.map((c) => (
          <div key={c.id} className="border-t pt-3">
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
