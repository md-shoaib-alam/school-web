"use client";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface SubjectsHeaderProps {
  totalSubjects: number;
  canCreate: boolean;
  onAddClick: () => void;
}

export function SubjectsHeader({ totalSubjects, canCreate, onAddClick }: SubjectsHeaderProps) {
  return (
    <div className="hidden sm:flex justify-between items-center gap-4">
      <div className="inline-flex items-center h-9 px-3.5 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium text-slate-600 dark:text-zinc-300 shadow-2xs">
        {totalSubjects} subjects across all classes
      </div>
      {canCreate && (
        <Button
          className="h-9 rounded-full bg-brand hover:bg-brand/90 text-brand-foreground px-4 text-xs font-semibold shadow-2xs cursor-pointer"
          onClick={onAddClick}
        >
          <Plus className="size-3.5 mr-1.5" /> Add Subject
        </Button>
      )}
    </div>
  );
}
