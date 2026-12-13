"use client";

/**
 * SearchInput — production-grade search field.
 *
 * Pattern used by Linear, Vercel, Notion:
 *  - Local state controls the visible input value (instant, zero-latency)
 *  - A debounced effect notifies the parent only after the user pauses
 *  - The parent's state (and therefore API calls) only updates post-debounce
 *  - Result: zero flicker, no focus loss, no redundant DB reads
 */

import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { Input } from "./input";
import { cn } from "@/lib/utils";

interface SearchInputProps {
  value: string;
  onChange: (val: string) => void;
  delay?: number;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  id?: string;
}

export function SearchInput({
  value,
  onChange,
  delay = 400,
  placeholder = "Search...",
  className,
  inputClassName,
  id,
}: SearchInputProps) {
  const [local, setLocal] = useState(value);

  const prevValue = useRef(value);
  useEffect(() => {
    if (value !== prevValue.current) {
      prevValue.current = value;
      setLocal(value);
    }
  }, [value]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (local !== prevValue.current) {
        prevValue.current = local;
        onChange(local);
      }
    }, delay);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [local, delay]);

  const handleClear = () => {
    setLocal("");
    prevValue.current = "";
    onChange("");
  };

  const hasValue = local.length > 0;

  return (
    <div className={cn("relative", className)}>
      <Search
        className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none"
        aria-hidden
      />
      <Input
        id={id}
        type="search"
        name={id}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="search"
        role="searchbox"
        aria-label={placeholder}
        placeholder={placeholder}
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        className={cn(
          "h-9 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs",
          "pl-9.5 text-sm placeholder:text-slate-400",
          "focus-visible:ring-[#0d9488] focus-visible:border-[#0d9488]",
          "[&::-webkit-search-cancel-button]:hidden",
          hasValue ? "pr-9" : "pr-4",
          inputClassName,
        )}
      />
      {hasValue && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={handleClear}
          className={cn(
            "absolute right-2.5 top-1/2 -translate-y-1/2",
            "size-5 flex items-center justify-center rounded-full",
            "text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200",
            "hover:bg-slate-100 dark:hover:bg-zinc-800",
            "transition-colors duration-150",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d9488]",
          )}
        >
          <X className="size-3.5" strokeWidth={2.5} />
        </button>
      )}
    </div>
  );
}