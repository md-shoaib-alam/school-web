"use client";

import { Users } from "lucide-react";

export function ParentsEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs px-6 py-16 sm:py-20 text-center">
      <div className="size-14 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5 dark:ring-brand/10 flex items-center justify-center mb-5">
        <Users className="size-6" />
      </div>
      <h3 className="text-base sm:text-lg font-semibold text-foreground tracking-tight">
        No parents found
      </h3>
      <p className="mt-1.5 max-w-sm text-xs sm:text-sm text-muted-foreground leading-relaxed">
        Add a new parent account or try adjusting your search to find existing records.
      </p>
    </div>
  );
}
