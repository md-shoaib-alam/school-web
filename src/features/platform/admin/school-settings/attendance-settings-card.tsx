"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAppStore } from "@/store/use-app-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { UserCheck } from "lucide-react";
import { toast } from "sonner";

type AttendanceSettings = { mode: "daily" | "period"; periodCount: number; teacherClassScope: "assigned" | "all" };

export function AttendanceSettingsCard() {
  const tenantId = useAppStore(state => state.currentTenantId);
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<AttendanceSettings | null>(null);
  const { data, isPending, error } = useQuery({
    queryKey: ["attendance-settings", tenantId],
    queryFn: () => api.get<AttendanceSettings>("/period-attendance/settings"),
    enabled: !!tenantId,
  });
  const value = draft ?? data;
  const save = useMutation({
    mutationFn: (settings: AttendanceSettings) => api.put<AttendanceSettings>("/period-attendance/settings", settings),
    onSuccess: (settings) => {
      queryClient.setQueryData(["attendance-settings", tenantId], settings);
      queryClient.invalidateQueries({ queryKey: ["attendance-slots", tenantId] });
      setDraft(null);
      toast.success("Attendance settings saved.");
    },
    onError: (error: Error) => toast.error(error.message || "Failed to save attendance settings"),
  });
  const hasChanges = value && data && (value.mode !== data.mode || value.periodCount !== data.periodCount || value.teacherClassScope !== data.teacherClassScope);

  return (
    <Card className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs py-0 gap-0">
      <CardHeader className="p-4 sm:p-5 pb-3 space-y-1">
        <div className="flex items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300">
            <UserCheck className="size-4" aria-hidden="true" />
          </span>
          <CardTitle className="text-sm sm:text-base font-semibold">Student attendance</CardTitle>
        </div>
        <CardDescription className="text-xs">
          Choose one attendance mode for every class in this school.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4 sm:p-5 pt-0 space-y-3.5">
        {isPending ? (
          <div className="space-y-3" aria-busy="true">
            <span className="sr-only" role="status">Loading attendance settings…</span>
            <div className="grid gap-3 sm:grid-cols-2">
              <Skeleton className="h-9 w-full rounded-full" />
              <Skeleton className="h-9 w-full rounded-full" />
            </div>
            <Skeleton className="h-9 w-44 rounded-full" />
          </div>
        ) : error ? (
          <p role="alert" className="text-xs sm:text-sm text-destructive">
            Could not load attendance settings. Reload the page to retry.
          </p>
        ) : value && (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5 min-w-0">
                <Label htmlFor="attendance-mode" className="text-xs font-medium text-muted-foreground">
                  Attendance mode
                </Label>
                <Select value={value.mode} disabled={save.isPending} onValueChange={(mode: AttendanceSettings["mode"]) => setDraft({ ...value, mode })}>
                  <SelectTrigger id="attendance-mode" className="h-9 w-full rounded-full border-slate-200/90 dark:border-zinc-800 px-3.5 text-xs sm:text-sm shadow-2xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    <SelectItem value="daily" className="rounded-xl text-xs sm:text-sm">Once daily</SelectItem>
                    <SelectItem value="period" className="rounded-xl text-xs sm:text-sm">Period-wise</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {value.mode === "period" && (
                <div className="space-y-1.5 min-w-0">
                  <Label htmlFor="attendance-period-count" className="text-xs font-medium text-muted-foreground">
                    Periods per day
                  </Label>
                  <Input
                    id="attendance-period-count"
                    type="number"
                    min={1}
                    max={20}
                    step={1}
                    value={Number.isNaN(value.periodCount) ? "" : value.periodCount}
                    disabled={save.isPending}
                    className="h-9 rounded-full px-3.5 text-sm"
                    onChange={event => setDraft({ ...value, periodCount: event.target.valueAsNumber })}
                  />
                </div>
              )}
              <div className="space-y-1.5 min-w-0 sm:col-span-2">
                <Label htmlFor="attendance-teacher-class-scope" className="text-xs font-medium text-muted-foreground">
                  Teachers can take attendance for
                </Label>
                <Select value={value.teacherClassScope} disabled={save.isPending} onValueChange={(teacherClassScope: AttendanceSettings["teacherClassScope"]) => setDraft({ ...value, teacherClassScope })}>
                  <SelectTrigger id="attendance-teacher-class-scope" className="h-9 w-full rounded-full border-slate-200/90 dark:border-zinc-800 px-3.5 text-xs sm:text-sm shadow-2xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    <SelectItem value="assigned" className="rounded-xl text-xs sm:text-sm">Only assigned classes</SelectItem>
                    <SelectItem value="all" className="rounded-xl text-xs sm:text-sm">Any class in this school</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {value.mode === "daily" ? "Attendance works once per day, just as before." : "Teachers mark each numbered period. Timetable lessons supply subject and time labels when available; breaks are excluded. Period 1 supplies the daily summary in reports and parent screens."}
            </p>
            {value.mode === "period" && (
              <p className="text-xs text-muted-foreground leading-relaxed">
                Use the web attendance screen for period marking. Existing mobile versions only display the daily summary.
              </p>
            )}
            <Button
              onClick={() => save.mutate(value)}
              disabled={!hasChanges || save.isPending || !Number.isInteger(value.periodCount) || value.periodCount < 1 || value.periodCount > 20}
              className="h-9 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold px-4 w-full sm:w-auto cursor-pointer"
            >
              {save.isPending ? "Saving…" : "Save attendance settings"}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
