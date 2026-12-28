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
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300">
            <School className="size-4" aria-hidden="true" />
          </span>
          <CardTitle className="text-sm sm:text-base font-semibold truncate">
            Class Creation Mode
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="p-4 sm:p-5 pt-0">
        <div className="flex items-center justify-between gap-4 px-4 py-3.5 bg-slate-50/80 dark:bg-white/[0.03] rounded-xl border border-slate-200/70 dark:border-white/[0.07] hover:border-slate-300/80 dark:hover:border-white/15 transition-colors">
          <div className="space-y-1 min-w-0">
            <h4 className="text-[13px] font-semibold text-foreground leading-tight">
              Separate Class Level Selection
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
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
