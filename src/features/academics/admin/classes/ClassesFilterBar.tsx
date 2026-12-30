"use client";

import { useLayoutEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Search, X } from "lucide-react";
import { usePillSlider } from "@/lib/pill-slider";

interface ClassesFilterBarProps {
  search: string;
  onSearchChange: (v: string) => void;
  sections: string[];
  activeSection: string;
  onSectionChange: (v: string) => void;
}

export function ClassesFilterBar({
  search,
  onSearchChange,
  sections,
  activeSection,
  onSectionChange,
}: ClassesFilterBarProps) {
  const pillsRef = useRef<HTMLDivElement>(null);
  const activePillRef = useRef<HTMLDivElement>(null);
  const place = usePillSlider(pillsRef);

  useLayoutEffect(() => {
    const box = pillsRef.current;
    if (!box) return;
    place(activePillRef.current, box.querySelector<HTMLElement>("[data-sec-pill][data-active='true']"));
  }, [activeSection, sections.length, place]);

  useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const box = pillsRef.current;
    if (!box) return;
    const observer = new ResizeObserver(() => {
      place(activePillRef.current, box.querySelector<HTMLElement>("[data-sec-pill][data-active='true']"), true);
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, [place]);

  const pillClass = (isActive: boolean) =>
    `relative z-20 inline-flex items-center justify-center h-8 sm:h-9 rounded-full px-3.5 sm:px-4 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer border transition-colors duration-200 ${
      isActive
        ? "text-white border-transparent bg-transparent shadow-none"
        : "border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 shadow-2xs hover:text-brand dark:hover:text-blue-300 hover:bg-slate-50 dark:hover:bg-zinc-800"
    }`;

  return (
    <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
      {/* Desktop Search Input (Mobile uses the top-level sticky search bar) */}
      <div className="hidden sm:flex items-center gap-2.5 w-full sm:w-auto sm:flex-1 sm:max-w-md sm:min-w-[220px]">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search class or teacher..."
            className="h-9 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 pl-9.5 pr-9 text-sm shadow-2xs focus-visible:ring-0 focus-visible:border-brand dark:focus-visible:border-brand"
            aria-label="Search class or teacher"
          />
          {search.length > 0 && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 size-5 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <X className="size-3.5" strokeWidth={2.5} />
            </button>
          )}
        </div>
      </div>

      {/* Section Filter Pills (separate capsules with gliding active pill) */}
      <div
        ref={pillsRef}
        className="relative flex items-center gap-2 overflow-x-auto no-scrollbar sm:flex-wrap py-0.5 select-none"
      >
        <div
          ref={activePillRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-10 rounded-full bg-brand shadow-sm shadow-brand/25 opacity-0 will-change-transform"
        />
        <button
          type="button"
          data-sec-pill
          data-active={activeSection === "all" ? "true" : undefined}
          className={pillClass(activeSection === "all")}
          onClick={() => onSectionChange("all")}
        >
          All
        </button>
        {sections.map((sec) => (
          <button
            key={sec}
            type="button"
            data-sec-pill
            data-active={activeSection === sec ? "true" : undefined}
            className={pillClass(activeSection === sec)}
            onClick={() => onSectionChange(sec)}
          >
            Section {sec}
          </button>
        ))}
      </div>
    </div>
  );
}
