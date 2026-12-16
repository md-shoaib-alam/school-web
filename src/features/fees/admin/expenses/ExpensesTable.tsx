"use client";

import { Download, MoreVertical, Edit2, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";

function formatExpenseDate(dateStr: string) {
  return format(new Date(dateStr), "MMM dd, yyyy");
}

interface ExpensesTableProps {
  expenses: any[];
  categories: any[];
  isLoading: boolean;
  filters: {
    page: number;
    limit: number;
    categoryId: string | null;
    status: string | null;
  };
  onFilterChange: (filters: any) => void;
  onEdit: (expense: any) => void;
  onDelete: (id: string) => void;
  onExport: () => void;
}

export function ExpensesTable({
  expenses,
  categories,
  isLoading,
  filters,
  onFilterChange,
  onEdit,
  onDelete,
  onExport
}: ExpensesTableProps) {
  return (
    <Card className="rounded-2xl overflow-hidden border border-slate-200/80 dark:border-zinc-800 shadow-2xs py-0 gap-0">
      <div className="p-3 sm:p-4 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/40 grid grid-cols-[1fr_1fr_auto] sm:flex sm:flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="contents sm:flex sm:items-center sm:gap-2.5">
          <Select 
            value={filters.categoryId || "all"} 
            onValueChange={v => onFilterChange({ ...filters, categoryId: v === 'all' ? null : v })}
          >
            <SelectTrigger className="w-full sm:w-[170px] h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 px-3.5 text-xs font-medium shadow-2xs">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl">
              <SelectItem value="all" className="rounded-xl text-xs">All Categories</SelectItem>
              {categories.map((c: any) => (
                <SelectItem key={c.id} value={c.id} className="rounded-xl text-xs">{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select 
            value={filters.status || "all"} 
            onValueChange={v => onFilterChange({ ...filters, status: v === 'all' ? null : v })}
          >
            <SelectTrigger className="w-full sm:w-[140px] h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 px-3.5 text-xs font-medium shadow-2xs">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl">
              <SelectItem value="all" className="rounded-xl text-xs">All Status</SelectItem>
              <SelectItem value="paid" className="rounded-xl text-xs">Paid</SelectItem>
              <SelectItem value="pending" className="rounded-xl text-xs">Pending</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={onExport}
          aria-label="Export expenses"
          className="h-9 px-3 sm:px-4 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-[#E6F4F1]/50 hover:text-[#0D9488] text-xs font-semibold shadow-2xs gap-1.5 shrink-0"
        >
          <Download className="size-3.5" />
          <span className="hidden sm:inline">Export</span>
        </Button>
      </div>

      {/* Mobile 1-per-row Card Grid */}
      <div className="sm:hidden p-2.5 bg-slate-50/40 dark:bg-zinc-950/30">
        {isLoading ? (
          <div className="py-10 text-center text-xs text-muted-foreground">Loading expenses...</div>
        ) : expenses.length === 0 ? (
          <div className="py-12 text-center text-xs text-muted-foreground">No expenses recorded yet.</div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5">
            {expenses.map((e: any) => (
              <div
                key={e.id}
                className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 space-y-2 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Badge variant="outline" className="rounded-full text-[10px] font-semibold border-[#0D9488]/25 bg-[#E6F4F1]/60 text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300">
                        {e.category?.name || "Uncategorized"}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={`rounded-full text-[10px] font-semibold capitalize border-none ${
                          e.status === 'paid'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                        }`}
                      >
                        {e.status}
                      </Badge>
                    </div>
                    {e.description && (
                      <p className="text-sm font-semibold text-foreground truncate mt-1.5">{e.description}</p>
                    )}
                    <p className="text-[11px] text-muted-foreground mt-0.5 capitalize" suppressHydrationWarning>
                      {formatExpenseDate(e.date)} · {e.paymentMethod}
                    </p>
                  </div>
                  <span className="text-base font-bold text-foreground tabular-nums shrink-0">
                    ₹{e.amount.toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center justify-end gap-1.5 pt-1.5 border-t border-slate-100 dark:border-zinc-800/80">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(e)}
                    className="h-7 px-3 rounded-full text-xs text-[#0D9488] border-[#0D9488]/30 hover:bg-[#E6F4F1]/60"
                  >
                    <Edit2 className="size-3 mr-1" /> Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onDelete(e.id)}
                    className="h-7 px-3 rounded-full text-xs text-rose-600 border-rose-200 hover:bg-rose-50"
                  >
                    <Trash2 className="size-3 mr-1" /> Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden sm:block overflow-x-auto">
        <Table>
          <TableHeader className="bg-slate-50/80 dark:bg-zinc-800/40 border-b border-slate-100 dark:border-zinc-800">
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-5 text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 font-semibold">Date</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 font-semibold">Category</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 font-semibold">Description</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 font-semibold">Payment</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 font-semibold">Amount</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 font-semibold">Status</TableHead>
              <TableHead className="text-right pr-5 text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 font-semibold">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-10 text-sm text-muted-foreground">
                  Loading expenses...
                </TableCell>
              </TableRow>
            ) : expenses.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-16 text-sm text-muted-foreground">
                  No expenses recorded yet.
                </TableCell>
              </TableRow>
            ) : (
              expenses.map((e: any) => (
                <TableRow key={e.id} className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/30">
                  <TableCell className="font-medium pl-5 text-xs sm:text-sm" suppressHydrationWarning>
                    {formatExpenseDate(e.date)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="rounded-full font-medium border-[#0D9488]/25 text-[#0D9488] bg-[#E6F4F1]/60 dark:bg-teal-950/60 dark:text-teal-300">
                      {e.category?.name || "Uncategorized"}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate text-sm">{e.description}</TableCell>
                  <TableCell className="capitalize text-xs text-muted-foreground">
                    {e.paymentMethod}
                  </TableCell>
                  <TableCell className="font-bold tabular-nums">₹{e.amount.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`rounded-full capitalize border-none text-xs font-semibold ${
                        e.status === 'paid'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                          : 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                      }`}
                    >
                      {e.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right pr-5">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="rounded-full size-8">
                          <MoreVertical className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="rounded-xl">
                        <DropdownMenuItem onClick={() => onEdit(e)}>
                          <Edit2 className="size-4 mr-2" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => onDelete(e.id)} 
                          className="text-rose-600 focus:text-rose-600"
                        >
                          <Trash2 className="size-4 mr-2" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
