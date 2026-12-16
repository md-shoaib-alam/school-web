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

export function StaffSkeleton() {
  return (
    <>
      {/* Mobile Card List Skeleton */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card
            key={i}
            className="py-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xs"
          >
            <CardContent className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <Skeleton className="size-11 rounded-full shrink-0" />
                  <div className="space-y-2 min-w-0 flex-1">
                    <Skeleton className="h-4 w-28 rounded-full" />
                    <Skeleton className="h-4 w-14 rounded-full" />
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Skeleton className="size-8 rounded-lg" />
                  <Skeleton className="size-8 rounded-lg" />
                </div>
              </div>
              <div className="space-y-2.5 pt-3 border-t border-border">
                <Skeleton className="h-3.5 w-44 max-w-full rounded-full" />
                <Skeleton className="h-3.5 w-28 rounded-full" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Desktop Table Skeleton */}
      <Card className="hidden md:block py-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="px-5"><Skeleton className="h-3.5 w-20" /></TableHead>
                <TableHead><Skeleton className="h-3.5 w-16" /></TableHead>
                <TableHead><Skeleton className="h-3.5 w-16" /></TableHead>
                <TableHead className="px-5 text-right"><Skeleton className="h-3.5 w-16 ml-auto" /></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: 6 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <Skeleton className="size-9 rounded-full shrink-0" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-28 rounded-full" />
                        <Skeleton className="h-3 w-36 rounded-full" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-16 rounded-full" /></TableCell>
                  <TableCell className="px-5 text-right">
                    <div className="flex justify-end gap-1.5">
                      <Skeleton className="size-8 rounded-full" />
                      <Skeleton className="size-8 rounded-full" />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
