"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, GraduationCap, IndianRupee, TrendingUp } from "lucide-react";

// Sub-components
import { AttendanceReport } from "./reports/AttendanceReport";
import { AcademicReport } from "./reports/AcademicReport";
import { FeeReport } from "./reports/FeeReport";

export function AdminReports() {
  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="size-9 sm:size-10 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 flex items-center justify-center text-[#0D9488] dark:text-teal-300 shrink-0">
            <BarChart3 className="size-4 sm:size-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base sm:text-xl font-bold tracking-tight text-foreground leading-tight truncate">
              Reports &amp; Analytics
            </h1>
            <p className="hidden sm:block text-xs text-muted-foreground mt-0.5">
              Attendance, academic performance, and fee insights across your school
            </p>
          </div>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="attendance" className="space-y-4 sm:space-y-5">
        <TabsList className="grid grid-cols-3 sm:inline-flex w-full sm:w-fit h-auto rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1 shadow-2xs gap-1">
          <TabsTrigger
            value="attendance"
            className="rounded-full px-3 sm:px-5 py-2 text-xs font-semibold text-slate-600 dark:text-zinc-400 data-[state=active]:bg-[#E6F4F1] dark:data-[state=active]:bg-teal-950/60 data-[state=active]:text-[#0D9488] dark:data-[state=active]:text-teal-300 data-[state=active]:shadow-none transition-all cursor-pointer"
          >
            <TrendingUp className="size-3.5 mr-1.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Attendance</span>
          </TabsTrigger>
          <TabsTrigger
            value="academic"
            className="rounded-full px-3 sm:px-5 py-2 text-xs font-semibold text-slate-600 dark:text-zinc-400 data-[state=active]:bg-[#E6F4F1] dark:data-[state=active]:bg-teal-950/60 data-[state=active]:text-[#0D9488] dark:data-[state=active]:text-teal-300 data-[state=active]:shadow-none transition-all cursor-pointer"
          >
            <GraduationCap className="size-3.5 mr-1.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Academic</span>
          </TabsTrigger>
          <TabsTrigger
            value="fees"
            className="rounded-full px-3 sm:px-5 py-2 text-xs font-semibold text-slate-600 dark:text-zinc-400 data-[state=active]:bg-[#E6F4F1] dark:data-[state=active]:bg-teal-950/60 data-[state=active]:text-[#0D9488] dark:data-[state=active]:text-teal-300 data-[state=active]:shadow-none transition-all cursor-pointer"
          >
            <IndianRupee className="size-3.5 mr-1.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Finances</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="attendance" className="space-y-4 sm:space-y-5 outline-none mt-0">
          <AttendanceReport />
        </TabsContent>

        <TabsContent value="academic" className="space-y-4 sm:space-y-5 outline-none mt-0">
          <AcademicReport />
        </TabsContent>

        <TabsContent value="fees" className="space-y-4 sm:space-y-5 outline-none mt-0">
          <FeeReport />
        </TabsContent>
      </Tabs>
    </div>
  );
}
