import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
}

function PaginationPages({
  currentPage,
  totalPages,
  onPageChange,
  isMobile = false,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  isMobile?: boolean;
}) {
  if (totalPages <= 1) return null;

  const getPageNumbers = (): (number | "ellipsis")[] => {
    if (isMobile) {
      if (totalPages <= 5) {
        return Array.from({ length: totalPages }, (_, i) => i + 1);
      }
      const pages: (number | "ellipsis")[] = [1];
      if (currentPage > 3) pages.push("ellipsis");
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      if (currentPage < totalPages - 2) pages.push("ellipsis");
      pages.push(totalPages);
      return pages;
    }

    if (totalPages <= 4) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages: (number | "ellipsis")[] = [];

    // Always include page 1
    pages.push(1);

    if (currentPage > 3) {
      pages.push("ellipsis");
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
      pages.push("ellipsis");
    }

    // Always include last page
    if (totalPages > 1) {
      pages.push(totalPages);
    }

    return pages;
  };

  return (
    <div className={`flex items-center ${isMobile ? "gap-1" : "gap-1.5"}`}>
      {getPageNumbers().map((page, idx) => {
        if (page === "ellipsis") {
          return (
            <span
              key={`ellipsis-${idx}`}
              className={`${isMobile ? "px-1 text-xs" : "px-1.5 text-sm"} text-muted-foreground select-none`}
            >
              ...
            </span>
          );
        }
        return (
          <Button
            key={page}
            variant={currentPage === page ? "default" : "outline"}
            size="icon"
            className={`${isMobile ? "size-7 text-xs" : "size-8 text-sm"} rounded-full ${
              currentPage === page
                ? "bg-brand hover:bg-brand/90 text-brand-foreground border-brand shadow-2xs"
                : "border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs"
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

export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onLimitChange,
}: PaginationProps) {
  if (totalItems === 0) return null;

  const handlePageChange = (page: number) => {
    onPageChange(page);
    document.querySelector('main')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLimitChange = (limit: number) => {
    onLimitChange?.(limit);
    document.querySelector('main')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between py-3 border-t border-border/50 gap-3">
      {/* Showing entries text: left on desktop, below on mobile */}
      <p className="order-2 sm:order-1 text-xs text-muted-foreground text-center sm:text-left tabular-nums">
        Showing{" "}
        <span className="font-semibold text-foreground">
          {Math.min((currentPage - 1) * itemsPerPage + 1, totalItems)}
        </span>
        –
        <span className="font-semibold text-foreground">
          {Math.min(currentPage * itemsPerPage, totalItems)}
        </span>
        {" of "}
        <span className="font-semibold text-foreground">{totalItems}</span> entries
      </p>

      {/* Right side: Rows Selector + Page Navigation */}
      <div className={`order-1 sm:order-2 flex items-center ${onLimitChange ? "justify-between sm:justify-end w-full sm:w-auto" : "justify-center"} gap-3 sm:gap-4`}>
        {onLimitChange && (
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="hidden sm:inline text-xs text-muted-foreground whitespace-nowrap">
              Rows:
            </span>
            <Select
              value={(itemsPerPage || 15).toString()}
              onValueChange={(v) => handleLimitChange(parseInt(v))}
            >
              <SelectTrigger className="h-8 w-[64px] sm:w-[70px] rounded-full border-slate-200/90 dark:border-zinc-800 bg-card text-xs font-medium px-3">
                <SelectValue placeholder={(itemsPerPage || 15).toString()} />
              </SelectTrigger>
              <SelectContent className="rounded-2xl p-1">
                <SelectItem value="15" className="rounded-xl text-xs">15</SelectItem>
                <SelectItem value="25" className="rounded-xl text-xs">25</SelectItem>
                <SelectItem value="50" className="rounded-xl text-xs">50</SelectItem>
                <SelectItem value="100" className="rounded-xl text-xs">100</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Page Navigation */}
        {totalPages > 1 && (
          <>
            {/* Mobile Navigation */}
            <div className="flex items-center gap-1 sm:hidden">
              <Button
                variant="outline"
                size="icon"
                className="size-7 rounded-full border-slate-200/90 dark:border-zinc-800 bg-card"
                disabled={currentPage <= 1}
                onClick={() => handlePageChange(currentPage - 1)}
              >
                <ChevronLeft className="size-3.5" />
              </Button>
              <PaginationPages
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                isMobile={true}
              />
              <Button
                variant="outline"
                size="icon"
                className="size-7 rounded-full border-slate-200/90 dark:border-zinc-800 bg-card"
                disabled={currentPage >= totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
              >
                <ChevronRight className="size-3.5" />
              </Button>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden sm:flex items-center gap-1.5">
              <Button
                variant="outline"
                size="icon"
                className="size-8 rounded-full border-slate-200/90 dark:border-zinc-800 bg-card"
                disabled={currentPage <= 1}
                onClick={() => handlePageChange(currentPage - 1)}
              >
                <ChevronLeft className="size-4" />
              </Button>
              <PaginationPages
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
              <Button
                variant="outline"
                size="icon"
                className="size-8 rounded-full border-slate-200/90 dark:border-zinc-800 bg-card"
                disabled={currentPage >= totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
