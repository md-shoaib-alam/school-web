"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAttendanceSettings, requestAttendanceSettings, type AttendanceSettings } from "@/features/attendance/settings";
import { useAppStore } from "@/store/use-app-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarDays, UserCheck } from "lucide-react";
import { toast } from "sonner";

export function AttendanceSettingsCard() {
  const tenantId = useAppStore(state => state.currentTenantId);
  const slug = useAppStore(state => state.currentUser?.tenantSlug || state.currentTenantSlug || state.currentTenantId);
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<AttendanceSettings | null>(null);
  const { data, isPending, isFetching, error, refetch } = useAttendanceSettings(tenantId);
  const value = draft ?? data;
  const save = useMutation({
    mutationFn: (settings: AttendanceSettings) => requestAttendanceSettings(settings),
    onSuccess: async (settings) => {
      await queryClient.cancelQueries({ queryKey: ["attendance-settings", tenantId] });
      queryClient.setQueryData(["attendance-settings", tenantId], settings);
      for (const key of ["attendance-slots", "attendance-status", "attendance-classes", "teacher-attendance"]) {
        void queryClient.invalidateQueries({ queryKey: [key, tenantId] });
      }
      void queryClient.invalidateQueries({ queryKey: ["attendance-register-bundle"] });
      setDraft(null);
      toast.success("Attendance settings saved.");
    },
    onError: (error: Error) => toast.error(error.message || "Failed to save attendance settings"),
  });
  const hasChanges = value && data && (value.mode !== data.mode || value.teacherClassScope !== data.teacherClassScope ||
    value.presentPercent !== data.presentPercent || value.halfDayPercent !== data.halfDayPercent);
  const invalid = value && (!Number.isInteger(value.halfDayPercent) || !Number.isInteger(value.presentPercent) ||
    value.halfDayPercent < 1 || value.presentPercent > 100 || value.halfDayPercent >= value.presentPercent);

  return (
    <Card className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs py-0 gap-0">
      <CardHeader className="p-4 sm:p-5 pb-3 space-y-1">
        <div className="flex items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300">
            <UserCheck className="size-4" aria-hidden="true" />
          </span>
          <CardTitle className="text-sm sm:text-base font-semibold">Student attendance</CardTitle>
        </div>
        <CardDescription className="text-xs">
          Applies to every class. Changing modes keeps existing records.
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
          <div role="alert" className="space-y-2 text-sm">
            <p className="text-destructive">{error.message}</p>
            <Button type="button" variant="outline" disabled={isFetching} onClick={() => refetch()}>
              {isFetching ? "Retrying…" : "Try again"}
            </Button>
          </div>
        ) : value && data && (
          <>
            <fieldset disabled={save.isPending} className="grid gap-2 sm:grid-cols-2">
              <legend className="mb-2 text-xs font-medium text-muted-foreground">Attendance mode</legend>
              {(["daily", "period"] as const).map(mode => (
                <label key={mode} className="flex items-start gap-2 rounded-xl border p-3 cursor-pointer has-checked:border-brand has-checked:bg-brand/10 dark:has-checked:bg-brand/20">
                  <input type="radio" name="attendance-mode" className="mt-1 accent-brand"
                    checked={value.mode === mode}
                    onChange={() => setDraft({ ...value, mode })} />
                  <span className="space-y-1">
                    <span className="block text-sm font-semibold">{mode === "daily" ? "Once daily" : "By timetable"}</span>
                    <span className="block text-xs text-muted-foreground">{mode === "daily" ? "One entry per student each day." : "Mark each scheduled lesson."}</span>
                  </span>
                </label>
              ))}
            </fieldset>
            <div className="grid gap-3">
              {value.mode === "period" && (
                <div className="rounded-xl bg-muted/60 p-3 text-xs leading-relaxed text-muted-foreground">
                  <p>Each class follows its own timetable for the selected day. Breaks are skipped. Days without lessons have no attendance to mark.</p>
                  <p className="mt-1">Daily results use all lessons. Late counts as attended. Missing marks stay pending and approved full-day leave is separate.</p>
                  <fieldset disabled={save.isPending} className="my-3 grid min-w-0 grid-cols-2 gap-3">
                    <legend className="mb-2 font-semibold text-foreground">Minimum attendance for each daily result</legend>
                    {(["presentPercent", "halfDayPercent"] as const).map(key => (
                      <label key={key} className="min-w-0 font-medium text-foreground">
                        {key === "presentPercent" ? "Present (%)" : "Half day (%)"}
                        <input className="mt-1 h-10 w-full rounded-lg border bg-background px-3 text-base" type="number"
                          min={1} max={100} step={1} inputMode="numeric" value={value[key] || ""}
                          onChange={event => setDraft({ ...value, [key]: Number(event.target.value) })} />
                      </label>
                    ))}
                  </fieldset>
                  {invalid ? <p role="alert" className="text-destructive">Use whole percentages from 1 to 100. Half day must be lower than present.</p>
                    : <p>Below {value.halfDayPercent}% counts as absent. Changes apply to days where marking has not started.</p>}
                  {slug && <Link href={`/${encodeURIComponent(slug)}/timetable`} className="mt-2 inline-flex items-center gap-1.5 font-semibold text-brand hover:underline dark:text-blue-300">
                    <CalendarDays className="size-4" /> View timetable
                  </Link>}
                </div>
              )}
              <div className="space-y-1.5 min-w-0">
                <Label htmlFor="attendance-teacher-class-scope" className="text-xs font-medium text-muted-foreground">
                  Teachers can take attendance for
                </Label>
                <Select value={value.teacherClassScope} disabled={save.isPending} onValueChange={(teacherClassScope: AttendanceSettings["teacherClassScope"]) => setDraft({ ...value, teacherClassScope })}>
                  <SelectTrigger id="attendance-teacher-class-scope" className="h-9 w-full rounded-full border-slate-200/90 dark:border-zinc-800 px-3.5 text-xs sm:text-sm shadow-2xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl p-1 border-slate-200/90 dark:border-zinc-800 shadow-lg">
                    <SelectItem value="assigned" className="rounded-lg px-3 py-2 text-xs sm:text-sm">Only assigned classes</SelectItem>
                    <SelectItem value="all" className="rounded-lg px-3 py-2 text-xs sm:text-sm">Any class in this school</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={() => save.mutate(value)}
                disabled={!hasChanges || !!invalid || save.isPending || isFetching}
                className="h-9 rounded-full bg-brand hover:bg-brand/90 text-white text-xs font-semibold px-4 w-full sm:w-auto cursor-pointer"
              >
                {save.isPending ? "Saving…" : "Save attendance settings"}
              </Button>
              {hasChanges && (
                <Button
                  variant="outline"
                  disabled={save.isPending}
                  onClick={() => setDraft(null)}
                  className="h-9 rounded-full px-4 text-xs font-medium cursor-pointer"
                >
                  Discard changes
                </Button>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
