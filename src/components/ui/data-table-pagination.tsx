"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DataTablePaginationProps {
  /** 1-based current page */
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  summary?: string;
  className?: string;
}

function getPageNumbers(
  page: number,
  totalPages: number,
): (number | "ellipsis")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: (number | "ellipsis")[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);
  if (start > 2) pages.push("ellipsis");
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < totalPages - 1) pages.push("ellipsis");
  pages.push(totalPages);
  return pages;
}

export function DataTablePagination({
  page,
  totalPages,
  onPageChange,
  summary,
  className,
}: DataTablePaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-between gap-3 sm:flex-row",
        className,
      )}
    >
      {summary && <p className="text-xs text-muted-foreground tabular-nums">{summary}</p>}
      <nav className="flex items-center gap-1.5" aria-label="Pagination">
        <Button
          variant="outline"
          size="icon"
          className="size-8 rounded-full border-slate-200/90 dark:border-zinc-800 cursor-pointer"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
        >
          <ChevronLeft className="size-4" />
        </Button>
        {getPageNumbers(page, totalPages).map((p, i) =>
          p === "ellipsis" ? (
            <span key={`ellipsis-${i}`} className="px-1.5 text-sm text-muted-foreground">
              …
            </span>
          ) : (
            <Button
              key={p}
              variant={p === page ? "default" : "outline"}
              size="icon"
              className={cn(
                "size-8 rounded-full text-xs font-semibold tabular-nums cursor-pointer",
                p === page
                  ? "bg-brand hover:bg-brand/90 text-white border-brand shadow-2xs"
                  : "border-slate-200/90 dark:border-zinc-800"
              )}
              onClick={() => onPageChange(p)}
              aria-current={p === page ? "page" : undefined}
            >
              {p}
            </Button>
          ),
        )}
        <Button
          variant="outline"
          size="icon"
          className="size-8 rounded-full border-slate-200/90 dark:border-zinc-800 cursor-pointer"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
        >
          <ChevronRight className="size-4" />
        </Button>
      </nav>
    </div>
  );
}
