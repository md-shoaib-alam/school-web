'use client';

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { TableRow, TableCell } from '@/components/ui/table';

interface ActiveExamsEmptyStateProps {
  onNewExamClick?: () => void;
}

export function ActiveExamsEmptyState({ onNewExamClick }: ActiveExamsEmptyStateProps) {
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell colSpan={8} className="py-12 sm:py-16 text-center">
        <div className="flex flex-col items-center justify-center max-w-sm mx-auto px-4">
          <div className="relative w-36 h-28 sm:w-44 sm:h-32 mb-3 overflow-hidden">
            <Image
              src="/assets/admin/examtop.avif"
              alt="No Examinations"
              fill
              className="object-contain"
              sizes="180px"
            />
          </div>
          <h3 className="text-base sm:text-lg font-semibold text-foreground tracking-tight leading-tight">
            No examinations found in this category
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 max-w-xs leading-relaxed">
            There are no examinations scheduled here yet. Create a new exam to get started.
          </p>
          {onNewExamClick && (
            <Button
              onClick={onNewExamClick}
              className="mt-5 bg-brand hover:bg-brand/90 text-brand-foreground font-semibold h-9 px-4 rounded-full gap-1.5 shadow-2xs text-xs cursor-pointer"
            >
              <Plus className="size-3.5 stroke-[2.5]" />
              <span>New Exam</span>
            </Button>
          )}
        </div>
      </TableCell>
    </TableRow>
  );
}
