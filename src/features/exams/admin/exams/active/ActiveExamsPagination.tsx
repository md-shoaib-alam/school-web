'use client';

import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ActiveExamsPaginationProps {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

function PaginationPages({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  const getPageNumbers = (): (number | 'ellipsis')[] => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages: (number | 'ellipsis')[] = [];

    // Always include page 1
    pages.push(1);

    if (currentPage > 3) {
      pages.push('ellipsis');
    }

    // Pages around current page
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    for (let i = start; i <= end; i++) {
      if (i > 1 && i < totalPages) {
        pages.push(i);
      }
    }

    if (currentPage < totalPages - 2) {
      pages.push('ellipsis');
    }

    // Always include last page
    if (totalPages > 1) {
      pages.push(totalPages);
    }

    return pages;
  };

  return (
    <div className="flex items-center gap-1">
      {getPageNumbers().map((page, idx) => {
        if (page === 'ellipsis') {
          return (
            <span
              key={`ellipsis-${idx}`}
              className="px-1.5 text-muted-foreground text-xs select-none"
            >
              ...
            </span>
          );
        }
        const isCurrent = currentPage === page;
        return (
          <Button
            key={page}
            variant={isCurrent ? 'default' : 'outline'}
            size="icon"
            className={`size-8 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
              isCurrent
                ? 'bg-[#0D9488] hover:bg-[#0F766E] text-white shadow-xs'
                : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-foreground hover:bg-muted'
            }`}
            onClick={() => onPageChange(page)}
          >
            {page}
          </Button>
        );
      })}
    </div>
  );
}

export function ActiveExamsPagination({
  currentPage,
  totalPages,
  pageSize,
  totalItems,
  onPageChange,
  onPageSizeChange,
}: ActiveExamsPaginationProps) {
  if (totalItems === 0 || totalPages <= 1) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between px-4 sm:px-5 py-3 border-t border-slate-100 dark:border-zinc-800 gap-3 bg-white dark:bg-zinc-900">
      <div className="flex flex-wrap items-center gap-3 sm:gap-4">
        <p className="text-xs text-muted-foreground tabular-nums">
          Showing{' '}
          <span className="font-semibold text-[#0D9488] dark:text-[#2DD4BF]">
            {startItem}
          </span>
          –
          <span className="font-semibold text-[#0D9488] dark:text-[#2DD4BF]">
            {endItem}
          </span>{' '}
          of <span className="font-semibold text-foreground">{totalItems}</span>
        </p>

        <div className="flex items-center gap-2">
          <Select
            value={String(pageSize)}
            onValueChange={(val) => onPageSizeChange(Number(val))}
          >
            <SelectTrigger className="h-8 w-[72px] bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-xs rounded-full px-3">
              <SelectValue placeholder={String(pageSize)} />
            </SelectTrigger>
            <SelectContent className="rounded-2xl p-1">
              <SelectItem value="10" className="rounded-xl text-xs">10</SelectItem>
              <SelectItem value="15" className="rounded-xl text-xs">15</SelectItem>
              <SelectItem value="25" className="rounded-xl text-xs">25</SelectItem>
              <SelectItem value="50" className="rounded-xl text-xs">50</SelectItem>
              <SelectItem value="100" className="rounded-xl text-xs">100</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="icon"
          className="size-8 rounded-full border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 cursor-pointer"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          <ChevronLeft className="size-4" />
        </Button>

        <PaginationPages
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />

        <Button
          variant="outline"
          size="icon"
          className="size-8 rounded-full border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 cursor-pointer"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
