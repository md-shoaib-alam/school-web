'use client';

import { TableRow, TableCell } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';

export function ActiveExamsSkeleton() {
  return (
    <>
      {[...Array(5)].map((_, i) => (
        <TableRow key={i} className="hover:bg-transparent border-slate-100 dark:border-zinc-800/80">
          <TableCell className="py-3.5 pl-4 pr-2">
            <Skeleton className="size-4 rounded-md" />
          </TableCell>
          <TableCell className="py-3.5 px-2 text-center">
            <Skeleton className="h-3.5 w-5 mx-auto rounded-full" />
          </TableCell>
          <TableCell className="py-3.5 pl-2 sm:pl-4">
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-36 sm:w-48 rounded-full" />
              <Skeleton className="h-3 w-24 sm:w-32 rounded-full" />
            </div>
          </TableCell>
          <TableCell className="hidden md:table-cell py-3.5">
            <Skeleton className="h-5 w-16 rounded-full" />
          </TableCell>
          <TableCell className="hidden sm:table-cell py-3.5">
            <Skeleton className="h-5 w-20 rounded-full" />
          </TableCell>
          <TableCell className="hidden lg:table-cell py-3.5">
            <Skeleton className="h-3.5 w-20 rounded-full" />
          </TableCell>
          <TableCell className="hidden lg:table-cell py-3.5">
            <Skeleton className="h-3.5 w-20 rounded-full" />
          </TableCell>
          <TableCell className="hidden md:table-cell py-3.5">
            <Skeleton className="h-5 w-20 rounded-full" />
          </TableCell>
          <TableCell className="py-3.5 pr-4 text-right">
            <div className="flex justify-end gap-1.5">
              <Skeleton className="size-7.5 rounded-full" />
              <Skeleton className="size-7.5 rounded-full" />
            </div>
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}
