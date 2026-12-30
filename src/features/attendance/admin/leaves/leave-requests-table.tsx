'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { FileText, Plus, ArrowUpDown, Check, X, Eye } from 'lucide-react';
import { Pagination } from '@/components/shared/pagination';
import { cn } from '@/lib/utils';
import {
  leaveTypeConfig,
  statusConfig,
  getDurationDays,
  formatDateString,
  type LeaveRequest,
  type LeaveSortField,
} from './leave-request';

interface LeaveRequestsTableProps {
  loading: boolean;
  leaves: LeaveRequest[];
  selectedIds: Set<string>;
  onToggleSelectAll: () => void;
  onToggleSelectRow: (id: string) => void;
  onSort: (field: LeaveSortField) => void;
  onApprove: (leave: LeaveRequest) => void;
  onReject: (leave: LeaveRequest) => void;
  onViewDetail: (leave: LeaveRequest) => void;
  onNewLeaveRequest: () => void;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (limit: number) => void;
}

export function LeaveRequestsTable({
  loading,
  leaves,
  selectedIds,
  onToggleSelectAll,
  onToggleSelectRow,
  onSort,
  onApprove,
  onReject,
  onViewDetail,
  onNewLeaveRequest,
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
}: LeaveRequestsTableProps) {
  return (
    <Card className="rounded-2xl py-0 border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-2xs">
      <CardContent className="p-0">
        {loading ? (
          <div className="p-6 space-y-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        ) : leaves.length === 0 ? (
          <div className="py-16 sm:py-20 px-4 text-center flex flex-col items-center justify-center animate-in fade-in-50 duration-300">
            <div className="size-14 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5 dark:ring-brand/10 flex items-center justify-center mb-5">
              <FileText className="size-6 stroke-[1.75]" />
            </div>
            <h3 className="text-base sm:text-lg font-semibold text-foreground tracking-tight">
              No leave requests found
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-sm mx-auto mt-1.5 leading-relaxed">
              There are no leave requests matching your filters.
            </p>
            <Button
              variant="outline"
              onClick={onNewLeaveRequest}
              className="mt-5 rounded-full h-9 px-4 text-xs font-semibold border-brand/30 bg-brand/10 text-brand hover:bg-brand/15 dark:border-brand/40 dark:bg-brand/15 dark:text-blue-300 gap-1.5 shadow-2xs cursor-pointer"
            >
              <Plus className="size-3.5" />
              <span>New Leave Request</span>
            </Button>
          </div>
        ) : (
          <>
            {/* Mobile Card Grid (1 per row) */}
            <div className="sm:hidden">
              <div className="grid grid-cols-1 gap-2.5 p-2.5 bg-slate-50/40 dark:bg-zinc-950/30">
                {leaves.map(l => {
                  const duration = getDurationDays(l.startDate, l.endDate);
                  const initials = l.userName
                    ?.split(' ')
                    .map(n => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase() || 'U';

                  return (
                    <div
                      key={l.id}
                      onClick={() => onViewDetail(l)}
                      className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 flex flex-col gap-2.5 shadow-2xs transition-colors cursor-pointer active:scale-[0.99]"
                    >
                      <div className="flex items-start gap-3">
                        <Avatar className="size-9 rounded-full shrink-0 mt-0.5">
                          <AvatarFallback className="bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 text-xs font-bold">
                            {initials}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-bold text-foreground truncate">
                              {l.userName}
                            </p>
                            <Badge
                              className={cn(
                                "text-[10.5px] font-semibold rounded-full px-2.5 py-0.5 border shadow-none inline-flex items-center shrink-0",
                                statusConfig[l.status]?.bg || "bg-muted text-foreground"
                              )}
                            >
                              {statusConfig[l.status]?.icon}
                              <span>{statusConfig[l.status]?.label || l.status}</span>
                            </Badge>
                          </div>

                          <div className="flex items-center gap-1.5 flex-wrap mt-1">
                            <Badge
                              variant="outline"
                              className={cn(
                                "text-[10px] font-medium rounded-full px-2 py-0 border capitalize shrink-0",
                                leaveTypeConfig[l.leaveType]?.bg || "bg-muted text-foreground"
                              )}
                            >
                              {leaveTypeConfig[l.leaveType]?.label || l.leaveType}
                            </Badge>
                            <span className="text-[11px] text-muted-foreground">
                              {formatDateString(l.startDate)} – {formatDateString(l.endDate)} · {duration} {duration === 1 ? 'day' : 'days'}
                            </span>
                          </div>

                          {l.reason && (
                            <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-1 mt-1.5">
                              {l.reason}
                            </p>
                          )}
                        </div>
                      </div>

                      {l.status === 'pending' && (
                        <div
                          className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-zinc-800/80"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onReject(l)}
                            className="h-8 px-3 rounded-full border-rose-200 bg-rose-50/60 text-rose-600 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/40 text-xs font-semibold gap-1"
                          >
                            <X className="size-3.5" strokeWidth={2.5} />
                            <span>Reject</span>
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => onApprove(l)}
                            className="h-8 px-3 rounded-full bg-brand hover:bg-brand/90 text-white text-xs font-semibold gap-1"
                          >
                            <Check className="size-3.5" strokeWidth={2.5} />
                            <span>Approve</span>
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Desktop Table */}
            <div className="hidden sm:block overflow-x-auto">
              <Table>
              <TableHeader className="bg-slate-50/80 dark:bg-zinc-800/40 border-b border-slate-100 dark:border-zinc-800">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="cursor-pointer select-none text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 font-semibold px-4 py-3" onClick={() => onSort('userName')}>
                    <div className="flex items-center gap-1.5">
                      <span>Applicant</span>
                      <ArrowUpDown className="size-3 text-muted-foreground" />
                    </div>
                  </TableHead>
                  <TableHead className="cursor-pointer select-none text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 font-semibold px-2.5 py-3" onClick={() => onSort('leaveType')}>
                    <div className="flex items-center gap-1.5">
                      <span>Type</span>
                      <ArrowUpDown className="size-3 text-muted-foreground" />
                    </div>
                  </TableHead>
                  <TableHead className="cursor-pointer select-none text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 font-semibold px-2.5 py-3" onClick={() => onSort('startDate')}>
                    <div className="flex items-center gap-1.5">
                      <span>Dates</span>
                      <ArrowUpDown className="size-3 text-muted-foreground" />
                    </div>
                  </TableHead>
                  <TableHead className="hidden lg:table-cell text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 font-semibold px-2.5 py-3">
                    Reason
                  </TableHead>
                  <TableHead className="cursor-pointer select-none text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 font-semibold text-center px-2.5 py-3" onClick={() => onSort('status')}>
                    <div className="flex items-center justify-center gap-1.5">
                      <span>Status</span>
                      <ArrowUpDown className="size-3 text-muted-foreground" />
                    </div>
                  </TableHead>
                  <TableHead className="hidden xl:table-cell cursor-pointer select-none text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 font-semibold px-2.5 py-3" onClick={() => onSort('createdAt')}>
                    <div className="flex items-center gap-1.5">
                      <span>Applied On</span>
                      <ArrowUpDown className="size-3 text-muted-foreground" />
                    </div>
                  </TableHead>
                  <TableHead className="text-right text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 font-semibold px-4 py-3 w-[1%]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leaves.map(l => {
                  const duration = getDurationDays(l.startDate, l.endDate);
                  const initials = l.userName
                    ?.split(' ')
                    .map(n => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase() || 'U';

                  return (
                    <TableRow
                      key={l.id}
                      onClick={() => onViewDetail(l)}
                      className="transition-colors hover:bg-slate-50/70 dark:hover:bg-zinc-800/30 border-b border-slate-100 dark:border-zinc-800/60 last:border-none cursor-pointer"
                    >
                      {/* Applicant Name & Avatar */}
                      <TableCell className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <Avatar className="size-8 rounded-full border shrink-0">
                            <AvatarFallback className="bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 text-xs font-bold">
                              {initials}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-semibold text-foreground truncate">
                              {l.userName}
                            </p>
                            <p className="text-[11px] text-muted-foreground truncate max-w-[160px]">
                              {l.userEmail || `${l.role}`}
                            </p>
                          </div>
                        </div>
                      </TableCell>

                      {/* Type Badge */}
                      <TableCell className="px-2.5">
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-xs font-medium rounded-full px-2.5 py-0.5 border capitalize",
                            leaveTypeConfig[l.leaveType]?.bg || "bg-muted text-foreground"
                          )}
                        >
                          {leaveTypeConfig[l.leaveType]?.label || l.leaveType}
                        </Badge>
                      </TableCell>

                      {/* Dates with Day Duration */}
                      <TableCell className="text-xs text-foreground whitespace-nowrap px-2.5">
                        <div className="flex flex-col">
                          <span className="font-medium text-foreground">
                            {formatDateString(l.startDate)} - {formatDateString(l.endDate)}
                          </span>
                          <span className="text-[10px] text-muted-foreground">
                            {duration} {duration === 1 ? 'day' : 'days'}
                          </span>
                        </div>
                      </TableCell>

                      {/* Reason */}
                      <TableCell className="hidden lg:table-cell text-xs text-muted-foreground max-w-[160px] truncate px-2.5" title={l.reason || '–'}>
                        {l.reason || '–'}
                      </TableCell>

                      {/* Status Badge */}
                      <TableCell className="text-center px-2.5">
                        <Badge
                          className={cn(
                            "text-xs font-semibold rounded-full px-2.5 py-0.5 border shadow-2xs inline-flex items-center",
                            statusConfig[l.status]?.bg || "bg-muted text-foreground"
                          )}
                        >
                          {statusConfig[l.status]?.icon}
                          <span>{statusConfig[l.status]?.label || l.status}</span>
                        </Badge>
                      </TableCell>

                      {/* Applied On */}
                      <TableCell className="hidden xl:table-cell text-xs text-muted-foreground whitespace-nowrap px-2.5">
                        {formatDateString(l.createdAt)}
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="text-right px-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          {l.status === 'pending' && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => onApprove(l)}
                                className="size-7.5 p-0 rounded-full border-emerald-200/80 bg-emerald-50/60 text-emerald-600 hover:bg-emerald-100 dark:border-emerald-800/70 dark:bg-emerald-950/40 dark:text-emerald-400 dark:hover:bg-emerald-900/50"
                                title="Approve"
                              >
                                <Check className="size-3.5" strokeWidth={2.5} />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => onReject(l)}
                                className="size-7.5 p-0 rounded-full border-rose-200/80 bg-rose-50/60 text-rose-600 hover:bg-rose-100 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-400 dark:hover:bg-rose-900/50"
                                title="Reject"
                              >
                                <X className="size-3.5" strokeWidth={2.5} />
                              </Button>
                            </>
                          )}

                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onViewDetail(l)}
                            className="size-7.5 p-0 rounded-full border-slate-200/90 dark:border-zinc-700 text-muted-foreground hover:text-brand hover:border-brand/40 hover:bg-brand/10"
                            title="View Details"
                          >
                            <Eye className="size-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            </div>
          </>
        )}

        {/* ── 5. Pagination Footer ── */}
        {!loading && leaves.length > 0 && totalPages > 1 && (
          <div className="border-t border-slate-100 dark:border-zinc-800 px-4">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              itemsPerPage={itemsPerPage}
              onPageChange={onPageChange}
              onLimitChange={onItemsPerPageChange}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
