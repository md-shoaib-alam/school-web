import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Pencil,
  Trash2,
  CalendarClock,
  Plus,
  Crown,
  Star,
  IndianRupee,
  UserCircle,
  MoreVertical,
  ClipboardList,
} from "lucide-react";
import { format } from "date-fns";
import { DataTablePagination } from "@/components/ui/data-table-pagination";

interface SubscriptionTableProps {
  unifiedData: any[];
  loading: boolean;
  selectedTenant: string;
  page: number;
  limit: number;
  totalPages: number;
  totalEntries: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  onEdit: (sub: any) => void;
  onExtend: (sub: any) => void;
  onDelete: (sub: any) => void;
  onAssign: (item: any) => void;
}

function StatusBadge({ status }: { status: string }) {
  const s = (status || "").toLowerCase();
  if (s === "active" || s === "verified" || s === "enabled") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900/50 whitespace-nowrap">
        <span className="size-1.5 rounded-full bg-emerald-500 shrink-0" />
        Active
      </span>
    );
  }
  if (s === "cancelled" || s === "expired" || s === "inactive") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-rose-50 text-rose-700 border border-rose-200/60 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900/50 whitespace-nowrap">
        <span className="size-1.5 rounded-full bg-rose-500 shrink-0" />
        {s === "cancelled" ? "Cancelled" : s === "expired" ? "Expired" : "Inactive"}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200/70 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700/70 whitespace-nowrap">
      <span className="size-1.5 rounded-full bg-slate-400 dark:bg-zinc-500 shrink-0" />
      No Plan
    </span>
  );
}

export function SubscriptionTable({
  unifiedData,
  loading,
  selectedTenant,
  page,
  limit,
  totalPages,
  totalEntries,
  onPageChange,
  onLimitChange,
  onEdit,
  onExtend,
  onDelete,
  onAssign,
}: SubscriptionTableProps) {
  const startEntry = (page - 1) * limit + 1;
  const endEntry = Math.min(page * limit, totalEntries);
  const headClasses =
    "h-12 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 whitespace-nowrap";
  const cellClasses = "py-3.5 text-[13px] font-medium text-foreground";

  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 overflow-hidden shadow-2xs bg-card">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-transparent hover:bg-transparent border-b border-slate-200/80 dark:border-zinc-800">
              <TableHead className="w-11 h-12 pl-4">
                <Checkbox aria-label="Select all subscriptions" />
              </TableHead>
              <TableHead className={`${headClasses} w-12`}>#</TableHead>
              <TableHead className={headClasses}>Parent Name</TableHead>
              <TableHead className={headClasses}>Student</TableHead>
              <TableHead className={headClasses}>Plan</TableHead>
              <TableHead className={headClasses}>Status</TableHead>
              <TableHead className={headClasses}>Period</TableHead>
              <TableHead className={headClasses}>Start Date</TableHead>
              <TableHead className={headClasses}>Total Amount</TableHead>
              <TableHead className={`${headClasses} text-right pr-4`}>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              [...Array(5)].map((_, i) => (
                <TableRow key={i} className="border-b border-slate-100 dark:border-zinc-800/80">
                  <TableCell colSpan={10} className="py-3.5 px-4">
                    <Skeleton className="h-9 w-full rounded-xl" />
                  </TableCell>
                </TableRow>
              ))
            ) : unifiedData.length === 0 ? (
              <TableRow className="hover:bg-transparent border-none">
                <TableCell colSpan={10} className="h-72 text-center">
                  <div className="flex flex-col items-center justify-center gap-3.5 px-4">
                    <div className="size-14 rounded-full bg-brand/10 ring-8 ring-brand/5 flex items-center justify-center text-brand dark:text-blue-400">
                      <ClipboardList className="size-6 stroke-[1.75]" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-semibold text-[15px] text-foreground">
                        {!selectedTenant ? "Select a School" : "No Results Found"}
                      </p>
                      <p className="text-muted-foreground text-xs max-w-xs mx-auto leading-relaxed">
                        {!selectedTenant
                          ? "Please select a school from the dropdown to view parent subscriptions."
                          : "We couldn't find any subscriptions matching your filters."}
                      </p>
                    </div>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              unifiedData.map((item, idx) => {
                const sub = item.subscription;
                const parent = item.parent;
                const rowNum = (page - 1) * limit + idx + 1;
                const parentName = parent?.user?.name || parent?.name || "Parent";
                const initials =
                  parentName
                    .split(" ")
                    .map((n: string) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase() || "PR";

                // Student name on one line
                const studentName =
                  (parent?.students && parent.students[0]?.name) ||
                  (parent?.students && parent.students[0]?.user?.name) ||
                  (parent?.children && parent.children[0]?.name) ||
                  "Student " + rowNum;

                const formattedDate = sub?.startDate
                  ? format(new Date(sub.startDate), "MMM dd, yyyy")
                  : "–";

                return (
                  <TableRow
                    key={item.id || idx}
                    className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/40 transition-colors border-b border-slate-100 dark:border-zinc-800/80 last:border-none"
                  >
                    {/* Checkbox */}
                    <TableCell className="w-11 py-3.5 pl-4">
                      <Checkbox aria-label={`Select ${parentName}`} />
                    </TableCell>

                    {/* Row # */}
                    <TableCell className="w-12 py-3.5 text-xs font-medium text-muted-foreground tabular-nums">
                      {rowNum}
                    </TableCell>

                    {/* Parent Name (Avatar + Name in one line) */}
                    <TableCell className={cellClasses}>
                      <div className="flex items-center gap-2.5">
                        <div className="size-8 rounded-full bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400 flex items-center justify-center font-semibold text-[11px] shrink-0">
                          {initials}
                        </div>
                        <span className="font-semibold text-[13px] text-foreground truncate max-w-[160px]">
                          {parentName}
                        </span>
                      </div>
                    </TableCell>

                    {/* Student (Icon + Name in one line) */}
                    <TableCell className={cellClasses}>
                      <div className="flex items-center gap-1.5 text-foreground/90">
                        <UserCircle className="size-3.5 text-slate-400 dark:text-zinc-500 shrink-0" />
                        <span className="truncate max-w-[140px]">{studentName}</span>
                      </div>
                    </TableCell>

                    {/* Plan (Icon + Name in one line) */}
                    <TableCell className={cellClasses}>
                      {sub ? (
                        <div className="flex items-center gap-1.5">
                          {sub.planName === "Premium" ? (
                            <Crown className="size-3.5 text-amber-500 shrink-0" />
                          ) : (
                            <Star className="size-3.5 text-brand dark:text-blue-400 shrink-0" />
                          )}
                          <span className="font-medium text-foreground whitespace-nowrap">
                            {sub.planName}
                          </span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground italic text-xs">No Plan</span>
                      )}
                    </TableCell>

                    {/* Status (StatusBadge in one line) */}
                    <TableCell className={cellClasses}>
                      <StatusBadge status={sub?.status || "none"} />
                    </TableCell>

                    {/* Period in one line */}
                    <TableCell className={cellClasses}>
                      {sub ? (
                        <span className="capitalize whitespace-nowrap">{sub.period}</span>
                      ) : (
                        <span className="text-muted-foreground">–</span>
                      )}
                    </TableCell>

                    {/* Start Date in one line */}
                    <TableCell className={`${cellClasses} text-muted-foreground tabular-nums whitespace-nowrap`}>
                      {formattedDate}
                    </TableCell>

                    {/* Total Amount in one line */}
                    <TableCell className={`${cellClasses} tabular-nums whitespace-nowrap`}>
                      {sub ? (
                        <span className="font-semibold text-foreground inline-flex items-center gap-0.5">
                          <IndianRupee className="size-3 text-muted-foreground" />
                          {sub.amount.toLocaleString()}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">–</span>
                      )}
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="text-right pr-4 py-3.5">
                      {sub ? (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button
                              type="button"
                              aria-label={`Actions for ${parentName}`}
                              className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-slate-100 hover:text-foreground dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                            >
                              <MoreVertical className="size-4" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="end"
                            className="w-48 rounded-2xl border-slate-200/90 dark:border-zinc-800 p-1.5 shadow-lg"
                          >
                            <DropdownMenuItem
                              onClick={() => onEdit(sub)}
                              className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium cursor-pointer"
                            >
                              <Pencil className="size-4 text-brand dark:text-blue-400" />
                              Edit Details
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => onExtend(sub)}
                              className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium cursor-pointer"
                            >
                              <CalendarClock className="size-4 text-brand dark:text-blue-400" />
                              Extend Validity
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="my-1" />
                            <DropdownMenuItem
                              className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium text-rose-600 focus:text-rose-600 focus:bg-rose-50 dark:text-rose-400 dark:focus:text-rose-400 dark:focus:bg-rose-950/40 cursor-pointer"
                              onClick={() => onDelete(sub)}
                            >
                              <Trash2 className="size-4" />
                              Delete Record
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 px-3 text-xs font-medium rounded-full gap-1 border border-brand/25 bg-brand/10 text-brand hover:bg-brand/15 hover:text-brand dark:text-blue-300 dark:hover:text-blue-200"
                          onClick={() => onAssign(item)}
                        >
                          <Plus className="size-3.5" />
                          Assign
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {!loading && totalPages > 1 && (
        <div className="px-5 py-3 border-t border-slate-100 dark:border-zinc-800/80">
          <DataTablePagination
            page={page}
            totalPages={totalPages}
            onPageChange={onPageChange}
            summary={`Showing ${startEntry}–${endEntry} of ${totalEntries} entries`}
          />
        </div>
      )}
    </div>
  );
}
