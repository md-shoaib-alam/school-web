"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { GraduationCap, RefreshCw } from "lucide-react";

interface ClassSelectorProps {
  selectedClassId: string;
  onClassChange: (id: string) => void;
  classes: any[];
  loadingClasses: boolean;
  loadingClassData: boolean;
  onSyncData: () => void;
}

export function ClassSelector({
  selectedClassId,
  onClassChange,
  classes,
  loadingClasses,
  loadingClassData,
  onSyncData,
}: ClassSelectorProps) {
  return (
    <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
      <CardContent className="p-4 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <CardTitle className="text-sm sm:text-[15px] font-bold flex items-center gap-2.5 shrink-0">
          <div className="size-7 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center text-xs font-bold shrink-0">
            1
          </div>
          Select Class
        </CardTitle>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-2.5">
          <Select value={selectedClassId} onValueChange={onClassChange}>
            <SelectTrigger className="w-full sm:w-72 h-9.5 rounded-full border-slate-200/90 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900 px-4 text-xs sm:text-sm font-medium shadow-2xs">
              <SelectValue placeholder={loadingClasses ? 'Loading classes...' : 'Select a class'} />
            </SelectTrigger>
            <SelectContent className="max-h-70 rounded-2xl p-1">
              {classes.map((c) => (
                <SelectItem key={c.id} value={c.id} className="rounded-xl text-xs sm:text-sm">
                  <span className="flex items-center gap-2">
                    <GraduationCap className="size-3.5 text-[#0D9488]" />
                    {c.name} (Section {c.section})
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {selectedClassId && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onSyncData}
              className="gap-1.5 text-xs font-semibold h-9.5 rounded-full px-4 border-slate-200/90 dark:border-zinc-800 hover:bg-[#E6F4F1] hover:text-[#0F766E] hover:border-[#0D9488]/30 w-full sm:w-auto cursor-pointer"
              disabled={loadingClassData}
            >
              <RefreshCw className={`size-3.5 ${loadingClassData ? 'animate-spin' : ''}`} />
              Sync Data
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
