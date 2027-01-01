"use client";

import { useUrlSearch } from "@/hooks/use-url-search";
import { useState } from "react";
import {
  AlertTriangle,
  Bus,
  CalendarClock,
  CalendarOff,
  ChevronDown,
  Search,
  Users,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fields, money, today, type Send } from "./forms";
import { BusSharing } from "./BusSharing";
import type { Ride } from "./ride";

type TransportData = {
  billing: {
    plan?: { enabled: boolean; day: number; firstMonth: string };
    dueDate: string;
    count: number;
    gross: number;
    ready: boolean;
    missing: string[];
  };
  rides: Ride[];
};

export function TransportOperations({ data, send, ridesOnly }: { ridesOnly: boolean; data: TransportData; send: Send }) {
  const { billing: b, rides } = data;
  const [confirmation, confirmAction] = useState<{
    title: string;
    description: string;
    run: () => void;
  } | null>(null);
  const [filter, setFilter] = useUrlSearch();
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredRides = rides.filter((r) =>
    (r.name + " " + r.route).toLowerCase().includes(filter.toLowerCase()),
  );

  const renderSuspensionPanel = (r: Ride) => (
    <div className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/50 p-3.5 space-y-3">
      {r.pauses.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-200/70 dark:border-zinc-800">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-medium text-foreground">Scheduled breaks:</span>
            {r.pauses.map((pair, idx) => (
              <span
                key={idx}
                className="rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 px-2.5 py-0.5 text-[11px] font-medium tabular-nums"
              >
                {pair.join(" to ")}
              </span>
            ))}
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 sm:h-8 w-full sm:w-auto rounded-full text-xs font-medium shrink-0"
            onClick={() => send({ kind: "resume", id: r.id })}
          >
            Resume and clear future breaks
          </Button>
        </div>
      )}
      <form
        className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
        onSubmit={(e) => {
          const f = fields(e);
          send({ kind: "pause", id: r.id, fromDate: f.get("from"), untilDate: f.get("until") });
        }}
      >
        <label className="grid gap-1.5 text-xs font-medium text-muted-foreground min-w-0">
          Pause from
          <Input name="from" required type="date" min={today()} className="h-10 sm:h-9 rounded-xl bg-background text-foreground" />
        </label>
        <label className="grid gap-1.5 text-xs font-medium text-muted-foreground min-w-0">
          Through
          <Input name="until" required type="date" min={today()} className="h-10 sm:h-9 rounded-xl bg-background text-foreground" />
        </label>
        <Button className="h-10 sm:h-9 w-full rounded-full bg-brand hover:bg-brand/90 text-white text-xs font-semibold">
          Schedule suspension
        </Button>
      </form>
    </div>
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      <AlertDialog
        open={!!confirmation}
        onOpenChange={(open) => {
          if (!open) confirmAction(null);
        }}
      >
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmation?.title}</AlertDialogTitle>
            <AlertDialogDescription>{confirmation?.description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="rounded-full bg-brand hover:bg-brand/90 text-white"
              onClick={() => confirmation?.run()}
            >
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {!ridesOnly ? (
      <section className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300">
              <CalendarClock className="size-4" aria-hidden="true" />
            </span>
            <h2 className="text-sm sm:text-base font-semibold tracking-tight text-foreground">
              Monthly billing schedule
            </h2>
          </div>
          <span
            className={
              b.plan?.enabled
                ? "inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2.5 py-0.5 text-xs font-semibold"
                : "inline-flex items-center gap-1.5 rounded-full bg-muted text-muted-foreground px-2.5 py-0.5 text-xs font-semibold"
            }
          >
            <span className={`size-1.5 rounded-full shrink-0 ${b.plan?.enabled ? "bg-emerald-500" : "bg-muted-foreground/60"}`} />
            {b.plan?.enabled ? "Enabled" : "Paused"}
          </span>
        </div>

        <form
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 items-end"
          key={JSON.stringify(b.plan)}
          onSubmit={(e) => {
            const f = fields(e);
            send({
              kind: "plan",
              day: Number(f.get("day")),
              enabled: f.has("enabled"),
              firstMonth: f.get("month"),
            });
          }}
        >
          <label className="grid gap-1.5 text-xs font-medium text-muted-foreground min-w-0">
            First billing month
            <Input
              required
              type="month"
              name="month"
              defaultValue={b.plan?.firstMonth ?? today().slice(0, 7)}
              className="h-10 rounded-full bg-muted/40 border-border/80 px-4 text-sm text-foreground focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
            />
          </label>
          <label className="grid gap-1.5 text-xs font-medium text-muted-foreground min-w-0">
            Day of month
            <Input
              type="number"
              name="day"
              min="1"
              max="31"
              required
              defaultValue={b.plan?.day ?? 1}
              className="h-10 rounded-full bg-muted/40 border-border/80 px-4 text-sm text-foreground tabular-nums focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
            />
          </label>
          <label className="flex items-center gap-2.5 h-10 px-4 rounded-full border border-border/80 bg-muted/40 text-sm font-medium text-foreground cursor-pointer select-none min-w-0">
            <input
              type="checkbox"
              name="enabled"
              defaultChecked={b.plan?.enabled}
              className="size-4 accent-brand rounded shrink-0"
            />
            <span className="truncate">Enable monthly charges</span>
          </label>
          <Button className="h-10 w-full rounded-full bg-brand hover:bg-brand/90 text-white text-xs font-semibold cursor-pointer">
            Save schedule
          </Button>
        </form>

        <p className="text-xs text-muted-foreground leading-relaxed">
          The assignment covers the first month. Subsequent charges run at 08:15 IST on the selected day or the
          last day of a shorter month. Schedule suspensions before billing. Issued charges stay unchanged.
        </p>

        <div className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/50 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-semibold text-foreground tabular-nums">
            <span>Due {b.dueDate}</span>
            <span className="text-muted-foreground">·</span>
            <span>{b.count} unbilled</span>
            <span className="text-muted-foreground">·</span>
            <span className="text-brand dark:text-blue-300">{money(b.gross)} before concessions</span>
          </div>
          <Button
            variant="outline"
            className="h-10 sm:h-9 w-full sm:w-auto rounded-full border-brand/30 text-brand hover:bg-brand/10 dark:text-blue-300 dark:hover:bg-brand/20 text-xs font-semibold shrink-0"
            disabled={!b.ready || !b.count}
            onClick={() => {
              confirmAction({
                title: "Create monthly transport charges?",
                description: `Bill ${b.count} remaining students for ${money(b.gross)} before concessions, due ${b.dueDate}.`,
                run: () => send({ kind: "run" }),
              });
            }}
          >
            Bill remaining students
          </Button>
        </div>

        {b.missing.length > 0 && (
          <p
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/30 px-3.5 py-2.5 text-xs font-medium text-amber-800 dark:text-amber-300"
          >
            <AlertTriangle className="size-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <span>Review missing pickup fares for {b.missing.length} students before billing.</span>
          </p>
        )}
      </section>

      ) : (<>
      <BusSharing rides={rides} />

      {/* Passengers and ride updates card */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card shadow-2xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300">
              <Users className="size-4" aria-hidden="true" />
            </span>
            <h2 className="text-sm sm:text-base font-semibold tracking-tight text-foreground truncate">
              Passengers and ride updates
            </h2>
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground tabular-nums shrink-0">
              {filteredRides.length}
              {filter && rides.length !== filteredRides.length ? ` / ${rides.length}` : ""}
            </span>
          </div>
          <div className="relative w-full sm:w-64 shrink-0">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              aria-label="Filter passengers"
              placeholder="Find a student or route"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="h-10 sm:h-9 pl-9 rounded-full bg-background text-sm"
            />
          </div>
        </div>

        {!rides.length ? (
          <div className="py-12 px-4 text-center space-y-2">
            <div className="mx-auto grid size-10 place-items-center rounded-full bg-muted text-muted-foreground">
              <Bus className="size-5" aria-hidden="true" />
            </div>
            <p className="text-sm font-medium text-foreground">No passengers assigned yet.</p>
            <p className="text-xs text-muted-foreground">
              Assigned students and their route ride status will appear here.
            </p>
          </div>
        ) : filteredRides.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 sm:py-16 text-center">
            <div className="size-12 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5 dark:ring-brand/10 flex items-center justify-center mb-4">
              <Bus className="size-5" aria-hidden="true" />
            </div>
            <h3 className="text-sm sm:text-base font-semibold text-foreground tracking-tight">
              No matching passengers
            </h3>
            <p className="mt-1 max-w-xs text-xs text-muted-foreground leading-relaxed">
              No passengers match &ldquo;{filter}&rdquo;. Try a different name, route, or vehicle.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => setFilter("")}
              className="mt-4 h-8.5 rounded-full px-4 text-xs font-semibold cursor-pointer"
            >
              Clear search
            </Button>
          </div>
        ) : (
          <>
            {/* Mobile 1-per-row Card List */}
            <div className="sm:hidden p-3 bg-slate-50/40 dark:bg-zinc-950/30 space-y-2.5">
              {filteredRides.map((r) => {
                const isExpanded = !!expandedIds[r.id];
                return (
                  <article
                    key={r.id}
                    className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 space-y-3 shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-foreground break-words">{r.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                          {r.vehicle ? `${r.vehicle} · ${r.occupied}/${r.capacity} seats` : "No vehicle"}
                        </p>
                      </div>
                      <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300 shrink-0">
                        {r.route}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs text-muted-foreground">
                      <span>{r.last ?? "No trip recorded"}</span>
                      {r.pauses.length > 0 && (
                        <span className="rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 px-2 py-0.5 text-[11px] font-medium">
                          {r.pauses.length} {r.pauses.length === 1 ? "break" : "breaks"}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100 dark:border-zinc-800/80">
                      {(["boarded", "dropped"] as const).map((event) => (
                        <Button
                          key={event}
                          variant="outline"
                          className="h-10 rounded-full text-xs font-medium"
                          onClick={() => {
                            confirmAction({
                              title: "Notify guardian?",
                              description: `Report that ${r.name} ${event === "boarded" ? "boarded the bus" : "was dropped off"} on ${r.route}.`,
                              run: () => send({ kind: "ride", event, id: r.id }),
                            });
                          }}
                        >
                          {event === "boarded" ? "Boarded" : "Dropped off"}
                        </Button>
                      ))}
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      aria-expanded={isExpanded}
                      onClick={() => toggleExpanded(r.id)}
                      className="w-full h-9 rounded-full border border-dashed border-slate-200 dark:border-zinc-800 text-xs font-medium text-muted-foreground hover:text-foreground justify-between px-3.5"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarOff className="size-3.5" aria-hidden="true" />
                        Manage suspension
                      </span>
                      <ChevronDown
                        className={`size-4 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
                        aria-hidden="true"
                      />
                    </Button>

                    {isExpanded && renderSuspensionPanel(r)}
                  </article>
                );
              })}
            </div>

            {/* Desktop List */}
            <div className="hidden sm:block divide-y divide-slate-100 dark:divide-zinc-800/80">
              {filteredRides.map((r) => {
                const isExpanded = !!expandedIds[r.id];
                return (
                  <div
                    key={r.id}
                    className="p-4 sm:px-5 hover:bg-slate-50/60 dark:hover:bg-zinc-800/30 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-sm text-foreground">{r.name}</span>
                          <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300">
                            {r.route}
                          </span>
                          {r.pauses.length > 0 && (
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300">
                              {r.pauses.length} scheduled {r.pauses.length === 1 ? "break" : "breaks"}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground tabular-nums">
                          {r.vehicle ? `${r.vehicle} · ${r.occupied}/${r.capacity} seats` : "No vehicle"} ·{" "}
                          {r.last ?? "No trip recorded"}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {(["boarded", "dropped"] as const).map((event) => (
                          <Button
                            key={event}
                            variant="outline"
                            size="sm"
                            className="h-8 rounded-full px-3.5 text-xs font-medium"
                            onClick={() => {
                              confirmAction({
                                title: "Notify guardian?",
                                description: `Report that ${r.name} ${event === "boarded" ? "boarded the bus" : "was dropped off"} on ${r.route}.`,
                                run: () => send({ kind: "ride", event, id: r.id }),
                              });
                            }}
                          >
                            {event === "boarded" ? "Boarded" : "Dropped off"}
                          </Button>
                        ))}
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          aria-expanded={isExpanded}
                          onClick={() => toggleExpanded(r.id)}
                          className="h-8 rounded-full px-3 text-xs font-medium text-muted-foreground hover:text-foreground gap-1"
                        >
                          <CalendarOff className="size-3.5" aria-hidden="true" />
                          <span>Suspend</span>
                          <ChevronDown
                            className={`size-3.5 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
                            aria-hidden="true"
                          />
                        </Button>
                      </div>
                    </div>

                    {isExpanded && <div className="mt-3">{renderSuspensionPanel(r)}</div>}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>
      </>)}
    </div>
  );
}
