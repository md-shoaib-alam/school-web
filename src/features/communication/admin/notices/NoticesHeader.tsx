"use client";

import { useLayoutEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Plus, X, Megaphone } from "lucide-react";
import { usePillSlider } from "@/lib/pill-slider";
import { cn } from "@/lib/utils";

interface NoticesHeaderProps {
  search: string;
  onSearchChange: (v: string) => void;
  priorityFilter: string;
  onPriorityFilterChange: (v: string) => void;
  canCreate: boolean;
  onAddClick: () => void;
  totalCount?: number;
}

const PRIORITIES = [
  { key: "all", label: "All" },
  { key: "normal", label: "Normal" },
  { key: "important", label: "Important" },
  { key: "urgent", label: "Urgent" },
] as const;

export function NoticesHeader({
  search,
  onSearchChange,
  priorityFilter,
  onPriorityFilterChange,
  canCreate,
  onAddClick,
  totalCount,
}: NoticesHeaderProps) {
  const pillBoxRef = useRef<HTMLDivElement>(null);
  const activePillRef = useRef<HTMLDivElement>(null);
  const hoverPillRef = useRef<HTMLDivElement>(null);
  const hoveredRef = useRef<HTMLElement | null>(null);
  const place = usePillSlider(pillBoxRef);

  useLayoutEffect(() => {
    const box = pillBoxRef.current;
    if (!box || (box.offsetWidth === 0 && box.offsetHeight === 0)) return;
    const activeEl = box.querySelector<HTMLElement>("[data-nav][data-active='true']");
    place(activePillRef.current, activeEl);
    place(
      hoverPillRef.current,
      hoveredRef.current && !hoveredRef.current.dataset.active ? hoveredRef.current : null
    );
  }, [priorityFilter]);

  useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const box = pillBoxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(() => {
      if (box.offsetWidth === 0 && box.offsetHeight === 0) return;
      place(
        activePillRef.current,
        box.querySelector<HTMLElement>("[data-nav][data-active='true']"),
        true
      );
      place(
        hoverPillRef.current,
        hoveredRef.current && !hoveredRef.current.dataset.active ? hoveredRef.current : null,
        true
      );
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="space-y-3">
      {/* Top Pill Bar */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs">
          <span className="grid size-5 place-items-center rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300">
            <Megaphone className="size-3.5" />
          </span>
          <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap">
            Notices
          </h1>
          {typeof totalCount === "number" && (
            <span className="rounded-full bg-brand/10 dark:bg-brand/20 px-2 py-0.5 text-[10.5px] font-bold text-brand dark:text-blue-300 tabular-nums">
              {totalCount}
            </span>
          )}
        </div>

        {canCreate && (
          <Button
            size="sm"
            className="h-9 rounded-full bg-brand hover:bg-brand/90 text-brand-foreground px-4 text-xs font-semibold shrink-0 shadow-xs cursor-pointer whitespace-nowrap gap-1.5"
            onClick={onAddClick}
          >
            <Plus className="size-3.5 stroke-[2.5]" />
            <span>Create Notice</span>
          </Button>
        )}
      </div>

      {/* Filters & Search Row */}
      <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-4 items-stretch sm:items-center justify-between">
        <div
          ref={pillBoxRef}
          className="relative inline-flex items-center gap-0.5 h-10 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1 shadow-2xs overflow-x-auto no-scrollbar self-start max-w-full select-none"
          onPointerOver={(event) => {
            const target = (event.target as HTMLElement).closest<HTMLElement>("[data-nav]");
            hoveredRef.current = target ?? null;
            place(
              hoverPillRef.current,
              target && !target.dataset.active ? target : null
            );
          }}
          onPointerLeave={() => {
            hoveredRef.current = null;
            place(hoverPillRef.current, null);
          }}
        >
          <div
            ref={hoverPillRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-0 rounded-full bg-slate-100 dark:bg-zinc-800 opacity-0 will-change-transform"
          />
          <div
            ref={activePillRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-0 rounded-full bg-brand/10 dark:bg-brand/20 opacity-0 will-change-transform"
          />
          {PRIORITIES.map((p) => {
            const active = priorityFilter === p.key;
            return (
              <button
                key={p.key}
                type="button"
                data-nav=""
                data-active={active ? "true" : undefined}
                aria-pressed={active}
                onClick={() => onPriorityFilterChange(p.key)}
                className={cn(
                  "relative z-10 inline-flex items-center justify-center h-full px-3.5 lg:px-5 rounded-full text-xs leading-none transition-colors whitespace-nowrap shrink-0 cursor-pointer",
                  active
                    ? "text-brand dark:text-blue-300 font-semibold"
                    : "text-slate-600 dark:text-zinc-400 hover:text-foreground font-medium"
                )}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64 lg:w-80 xl:w-96 shrink-0">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-3.5 text-slate-400 pointer-events-none" />
          <Input
            placeholder="Search notices…"
            className="h-10 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 pl-9 pr-8 text-xs shadow-2xs focus-visible:ring-0 focus-visible:border-brand"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {search.length > 0 && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 size-5 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <X className="size-3" strokeWidth={2.5} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
