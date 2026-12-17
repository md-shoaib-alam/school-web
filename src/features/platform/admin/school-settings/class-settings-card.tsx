import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { School } from "lucide-react";
import { StatusToggle } from "./status-toggle";

interface ClassSettingsCardProps {
  enableGradeSelection: boolean;
  onToggleGradeSelection: (checked: boolean) => void;
}

export function ClassSettingsCard({
  enableGradeSelection,
  onToggleGradeSelection,
}: ClassSettingsCardProps) {
  return (
    <Card className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs py-0 gap-0">
      <CardHeader className="p-4 sm:p-5 pb-3 space-y-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300">
            <School className="size-4" aria-hidden="true" />
          </span>
          <CardTitle className="text-sm sm:text-base font-semibold truncate">
            Class Creation Mode
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="p-4 sm:p-5 pt-0">
        <div className="flex items-center justify-between gap-3 p-3 bg-slate-50/70 dark:bg-zinc-900/50 rounded-xl border border-slate-200/70 dark:border-zinc-800">
          <div className="space-y-0.5 min-w-0">
            <h4 className="text-xs sm:text-sm font-semibold text-foreground">
              Separate Class Level Selection
            </h4>
            <p className="text-xs text-muted-foreground">
              Set the class level manually when creating classes
            </p>
          </div>
          <StatusToggle
            enabled={enableGradeSelection}
            onToggle={onToggleGradeSelection}
          />
        </div>
      </CardContent>
    </Card>
  );
}
