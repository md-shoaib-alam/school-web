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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-7 w-36" />
          <Skeleton className="h-4 w-24" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-36 rounded-xl" />
          <Skeleton className="size-9 rounded-xl" />
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <Skeleton className="h-9 w-full sm:w-60 md:w-64 rounded-md" />
        <Skeleton className="h-9 w-28 rounded-md" />
        <Skeleton className="h-9 w-24 rounded-md" />
        <Skeleton className="h-9 w-28 rounded-md" />
        <Skeleton className="h-9 w-20 rounded-md" />
        <div className="flex items-center gap-2 sm:ml-auto">
          <Skeleton className="h-9 w-32 rounded-md" />
          <Skeleton className="h-9 w-24 rounded-md" />
        </div>
      </div>

      {/* Table Card */}
      <Card className="border-none shadow-sm overflow-hidden">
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
