"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { useAppStore } from "@/store/use-app-store";

interface SidebarSearchProps {
  value: string;
  onChange: (value: string) => void;
  sidebarOpen: boolean;
  /** Enter in the field: go to the first row that matches. */
  onSubmit: () => void;
}

/**
 * The rail's filter, pinned above the scrolling list so a long result set never takes the box away.
 * Cmd/Ctrl+K focuses it from anywhere; on the closed rail the same key opens the rail first, and the
 * focus lands once the field is on screen — which is why the request waits for the render.
 */
export function SidebarSearch({ value, onChange, sidebarOpen, onSubmit }: SidebarSearchProps) {
  const box = useRef<HTMLInputElement>(null);
  const wantsFocus = useRef(false);

  const reveal = () => {
    useAppStore.getState().setSidebarOpen(true);
    if (box.current) {
      box.current.focus();
      box.current.select();
    } else wantsFocus.current = true;
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      reveal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!wantsFocus.current || !sidebarOpen) return;
    box.current?.focus();
    box.current?.select();
    wantsFocus.current = false;
  }, [sidebarOpen]);

  if (!sidebarOpen) {
    return (
      <div className="px-2 pt-2 pb-1 lg:px-4">
        <button
          type="button"
          onClick={reveal}
          aria-label="Search the menu"
          className="flex h-10 w-full items-center justify-center rounded-xl border border-transparent text-muted-foreground transition-colors duration-300 ease-spring hover:bg-accent hover:text-foreground"
        >
          <Search className="size-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="px-3 pt-2 pb-1">
      <div className="group relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground/80 transition-colors group-focus-within:text-brand" />
        <input
          ref={box}
          type="search"
          spellCheck={false}
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              if (event.nativeEvent.isComposing || event.keyCode === 229) return;
              event.preventDefault();
              onSubmit();
            } else if (event.key === "Escape") {
              event.preventDefault();
              if (value) onChange("");
              else box.current?.blur();
            }
          }}
          placeholder="Search…"
          aria-label="Search the menu"
          className="h-9 w-full rounded-full border border-border/70 bg-muted/60 pl-9 pr-14 text-[13px] text-foreground placeholder:text-muted-foreground/80 transition-colors hover:bg-muted/80 focus-visible:border-brand focus-visible:bg-background focus-visible:outline-none [&::-webkit-search-cancel-button]:appearance-none"
        />
        {value ? (
          <button
            type="button"
            onClick={() => {
              onChange("");
              box.current?.focus();
            }}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground cursor-pointer"
          >
            <X className="size-3.5" />
          </button>
        ) : (
          <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-5 items-center gap-0.5 rounded-[5px] border border-border/80 bg-background/80 px-1.5 font-sans text-[10px] font-medium leading-none text-muted-foreground shadow-[0_1px_0_0_rgba(0,0,0,0.06)] select-none dark:border-white/10 dark:bg-white/[0.06] dark:text-zinc-300 dark:shadow-none">
            <span className="text-[11px] leading-none">⌘</span>
            <span>K</span>
          </kbd>
        )}
      </div>
    </div>
  );
}
