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
    <Card className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-card shadow-xs">
      <CardHeader className="p-4 sm:p-5 pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2.5">
          <div className="size-7 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-400 flex items-center justify-center text-xs font-bold shrink-0">1</div>
          Select Class
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-5 pt-0">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
          <Select value={selectedClassId} onValueChange={onClassChange}>
            <SelectTrigger className="w-full sm:w-80 h-10 rounded-full border-slate-200 dark:border-slate-800 bg-background px-4 text-sm">
              <SelectValue placeholder={loadingClasses ? 'Loading classes...' : 'Select a class'} />
            </SelectTrigger>
            <SelectContent className="max-h-70 rounded-2xl">
              {classes.map((c) => (
                <SelectItem key={c.id} value={c.id} className="rounded-lg">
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
              className="gap-2 text-xs font-semibold h-10 rounded-full px-4 border-slate-200 dark:border-slate-800 hover:bg-[#E6F4F1]/60 hover:text-[#0D9488] hover:border-[#0D9488]/30 w-full sm:w-auto"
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
