"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Users } from "lucide-react";

export function TeachersEmptyState() {
  return (
    <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
      <CardContent className="flex flex-col items-center justify-center px-6 py-16 sm:py-20 text-center">
        <div className="size-14 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5 dark:ring-brand/10 flex items-center justify-center mb-5">
          <Users className="size-6" />
        </div>
        <h3 className="text-base sm:text-lg font-semibold text-foreground tracking-tight">
          No teachers found
        </h3>
        <p className="mt-1.5 max-w-sm text-xs sm:text-sm text-muted-foreground leading-relaxed">
          Add a teacher profile or try adjusting your search criteria to view faculty records.
        </p>
      </CardContent>
    </Card>
  );
}
