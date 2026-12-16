"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function StudentSkeleton() {
  return (
    <div className="space-y-3 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        <div className="flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto">
          <Skeleton className="h-9 w-28 rounded-full" />
          <Skeleton className="h-9 w-24 rounded-full" />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 sm:ml-auto">
          <Skeleton className="h-9 flex-1 sm:flex-none sm:w-36 rounded-full" />
          <Skeleton className="size-9 rounded-full shrink-0" />
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <Skeleton className="h-9 w-full sm:w-60 md:w-64 rounded-full" />
        <Skeleton className="h-9 flex-1 sm:flex-none sm:w-24 rounded-full" />
        <Skeleton className="h-9 flex-1 sm:flex-none sm:w-20 rounded-full" />
        <Skeleton className="h-9 flex-1 sm:flex-none sm:w-24 rounded-full" />
        <div className="hidden sm:flex items-center gap-2 sm:ml-auto">
          <Skeleton className="h-9 w-28 rounded-full" />
          <Skeleton className="h-9 w-24 rounded-full" />
        </div>
      </div>

      {/* Mobile Card List Skeleton */}
      <div className="md:hidden space-y-2.5">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 shadow-2xs flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Skeleton className="size-10 rounded-full shrink-0" />
              <div className="space-y-2 min-w-0">
                <Skeleton className="h-4 w-32 rounded-full" />
                <Skeleton className="h-3 w-24 rounded-full" />
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Skeleton className="h-6 w-14 rounded-full" />
              <Skeleton className="size-8 rounded-full" />
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table Card */}
      <Card className="hidden md:block rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto px-2 sm:px-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="h-12"><Skeleton className="h-3.5 w-10" /></TableHead>
                  <TableHead className="h-12 min-w-[160px]"><Skeleton className="h-3.5 w-16" /></TableHead>
                  <TableHead className="h-12"><Skeleton className="h-3.5 w-12" /></TableHead>
                  <TableHead className="h-12 hidden sm:table-cell"><Skeleton className="h-3.5 w-20" /></TableHead>
                  <TableHead className="h-12 hidden md:table-cell"><Skeleton className="h-3.5 w-14" /></TableHead>
                  <TableHead className="h-12 hidden md:table-cell"><Skeleton className="h-3.5 w-14" /></TableHead>
                  <TableHead className="h-12 hidden lg:table-cell"><Skeleton className="h-3.5 w-16" /></TableHead>
                  <TableHead className="h-12 hidden lg:table-cell"><Skeleton className="h-3.5 w-14" /></TableHead>
                  <TableHead className="h-12 hidden xl:table-cell"><Skeleton className="h-3.5 w-16" /></TableHead>
                  <TableHead className="h-12 hidden xl:table-cell"><Skeleton className="h-3.5 w-14" /></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.from({ length: 8 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell className="py-3.5">
                      <Skeleton className="size-9 rounded-full" />
                    </TableCell>
                    <TableCell className="py-3.5">
                      <Skeleton className="h-4 w-32" />
                    </TableCell>
                    <TableCell className="py-3.5">
                      <Skeleton className="size-8 rounded-full" />
                    </TableCell>
                    <TableCell className="py-3.5 hidden sm:table-cell">
                      <Skeleton className="h-3.5 w-20" />
                    </TableCell>
                    <TableCell className="py-3.5 hidden md:table-cell">
                      <Skeleton className="h-3.5 w-16" />
                    </TableCell>
                    <TableCell className="py-3.5 hidden md:table-cell">
                      <Skeleton className="h-3.5 w-14" />
                    </TableCell>
                    <TableCell className="py-3.5 hidden lg:table-cell">
                      <Skeleton className="h-3.5 w-20" />
                    </TableCell>
                    <TableCell className="py-3.5 hidden lg:table-cell">
                      <Skeleton className="h-3.5 w-12" />
                    </TableCell>
                    <TableCell className="py-3.5 hidden xl:table-cell">
                      <Skeleton className="h-6 w-16 rounded-full" />
                    </TableCell>
                    <TableCell className="py-3.5 hidden xl:table-cell">
                      <Skeleton className="h-3.5 w-24" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
