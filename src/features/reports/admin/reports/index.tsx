"use client";

import { useUrlTab } from "@/hooks/use-url-tab";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, GraduationCap, IndianRupee, TrendingUp } from "lucide-react";

// Sub-components
import { AttendanceReport } from "./AttendanceReport";
import { AcademicReport } from "./AcademicReport";
import { FeeReport } from "./FeeReport";

export function AdminReports() {
  const [section, selectSection] = useUrlTab("attendance", ["attendance", "academic", "fees"]);
  return (
    <Tabs value={section} onValueChange={selectSection} className="space-y-4 sm:space-y-5">
      {/* Header + Tabs */}
      <div className="sticky -top-4 lg:-top-6 z-20 -mx-4 px-4 lg:-mx-6 lg:px-6 -mt-2.5 lg:-mt-4 py-1.5 bg-background/95 backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-2.5 md:gap-3">
        <div className="inline-flex h-9 w-fit items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs min-w-0">
          <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 shrink-0">
            <BarChart3 className="size-3.5" aria-hidden="true" />
          </span>
          <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap truncate">
            Reports &amp; Analytics
          </h1>
        </div>

        <TabsList className="grid grid-cols-3 md:inline-flex w-full md:w-fit h-auto rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1 shadow-2xs gap-1">
          <TabsTrigger
            value="attendance"
            className="md:flex-none rounded-full px-2.5 sm:px-4 py-1.5 text-xs font-semibold text-slate-600 dark:text-zinc-400 data-[state=active]:bg-[#E6F4F1] dark:data-[state=active]:bg-teal-950/60 data-[state=active]:text-[#0D9488] dark:data-[state=active]:text-teal-300 data-[state=active]:shadow-none transition-all cursor-pointer min-w-0"
          >
            <TrendingUp className="size-3.5 mr-1.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Attendance</span>
          </TabsTrigger>
          <TabsTrigger
            value="academic"
            className="md:flex-none rounded-full px-2.5 sm:px-4 py-1.5 text-xs font-semibold text-slate-600 dark:text-zinc-400 data-[state=active]:bg-[#E6F4F1] dark:data-[state=active]:bg-teal-950/60 data-[state=active]:text-[#0D9488] dark:data-[state=active]:text-teal-300 data-[state=active]:shadow-none transition-all cursor-pointer min-w-0"
          >
            <GraduationCap className="size-3.5 mr-1.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Academic</span>
          </TabsTrigger>
          <TabsTrigger
            value="fees"
            className="md:flex-none rounded-full px-2.5 sm:px-4 py-1.5 text-xs font-semibold text-slate-600 dark:text-zinc-400 data-[state=active]:bg-[#E6F4F1] dark:data-[state=active]:bg-teal-950/60 data-[state=active]:text-[#0D9488] dark:data-[state=active]:text-teal-300 data-[state=active]:shadow-none transition-all cursor-pointer min-w-0"
          >
            <IndianRupee className="size-3.5 mr-1.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Finances</span>
          </TabsTrigger>
        </TabsList>
      </div>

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
  );
}
