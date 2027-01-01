import { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Receipt, CalendarDays, IndianRupee } from "lucide-react";
import { statusConfig, paymentMethodConfig, planBadgeConfig } from "./types";
import { format, startOfToday, startOfYesterday, endOfYesterday, subDays, endOfToday } from "date-fns";
import { useSubscriptions } from "@/lib/graphql/hooks";
import { DataTablePagination } from "@/components/ui/data-table-pagination";

type DateRangeOption = 'today' | 'yesterday' | 'week' | 'all';

const formatTxDate = (dateStr: string) => {
  try {
    return format(new Date(dateStr), "dd MMM yyyy");
  } catch (e) {
    return dateStr;
  }
};

const formatTxTime = (dateStr: string) => {
  try {
    return format(new Date(dateStr), "HH:mm");
  } catch (e) {
    return "";
  }
};

export function TransactionTable() {
  const [page, setPage] = useState(1);
  const [dateRange, setDateRange] = useState<DateRangeOption>('today');
  const limit = 10;

  const dateParams = useMemo(() => {
    const now = new Date();
    switch(dateRange) {
      case 'today':
        return {
          startDate: startOfToday().toISOString(),
          endDate: endOfToday().toISOString()
        };
      case 'yesterday':
        return {
          startDate: startOfYesterday().toISOString(),
          endDate: endOfYesterday().toISOString()
        };
      case 'week':
        return {
          startDate: subDays(startOfToday(), 7).toISOString(),
          endDate: endOfToday().toISOString()
        };
      default:
        return {};
    }
  }, [dateRange]);

  const { data, isLoading: loading } = useSubscriptions({
    page,
    limit,
    ...dateParams
  });

  const handleRangeChange = (range: DateRangeOption) => {
    setDateRange(range);
    setPage(1);
  };

  const subscriptions = data?.subscriptions || [];
  const totalPages = data?.totalPages || 1;

  const totalCount = data?.total ?? 0;

  const startEntry = (page - 1) * limit + 1;
  const endEntry = Math.min(page * limit, totalCount);

  return (
    <Card className="border border-slate-200/90 dark:border-zinc-800 rounded-2xl bg-card shadow-2xs py-0 gap-0 overflow-hidden">
      <CardHeader className="p-4 sm:p-5 border-b border-slate-100 dark:border-zinc-800 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <CardTitle className="text-sm sm:text-base font-bold flex items-center gap-2">
            <Receipt className="size-4 text-brand dark:text-blue-400" /> Transaction History
          </CardTitle>
          <CardDescription className="text-xs mt-0.5 tabular-nums">
            {totalCount} payment {totalCount === 1 ? "record" : "records"}
          </CardDescription>
        </div>

        <div className="flex items-center bg-muted border border-border p-0.5 rounded-full w-fit shrink-0">
          {(['all', 'today', 'yesterday', 'week'] as const).map((range) => (
            <button
              key={range}
              type="button"
              onClick={() => handleRangeChange(range)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-full transition-colors capitalize cursor-pointer ${
                dateRange === range
                  ? "bg-brand text-white shadow-2xs"
                  : "text-muted-foreground hover:text-foreground hover:bg-slate-200/70 dark:hover:bg-white/[0.07]"
              }`}
            >
              {range === 'week' ? '7 Days' : range}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-transparent">
              <TableRow className="hover:bg-transparent border-b border-slate-100 dark:border-zinc-800">
                <TableHead className="h-12 w-[30%] pl-5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 whitespace-nowrap">School / Parent</TableHead>
                <TableHead className="h-12 w-[15%] text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 text-center whitespace-nowrap">Plan</TableHead>
                <TableHead className="h-12 w-[15%] text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 text-right whitespace-nowrap">Amount</TableHead>
                <TableHead className="h-12 w-[15%] text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 text-center whitespace-nowrap">Status</TableHead>
                <TableHead className="h-12 w-[10%] text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 text-center whitespace-nowrap">Method</TableHead>
                <TableHead className="h-12 w-[15%] pr-5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 text-right whitespace-nowrap">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <TableRow key={i}>
                    {[...Array(6)].map((_, j) => (
                      <TableCell key={j}>
                        <Skeleton className="h-4 w-full" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : subscriptions.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={6} className="py-14 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <div className="size-14 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5 dark:ring-brand/10 flex items-center justify-center mb-4">
                        <Receipt className="size-6" />
                      </div>
                      <p className="text-sm font-semibold text-foreground">No transactions found</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        No payment records match this period.
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                subscriptions.map((sub) => {
                  const st = statusConfig[sub.status] || statusConfig.active;
                  const meth = paymentMethodConfig[sub.paymentMethod] || paymentMethodConfig.card;
                  const planCfg = planBadgeConfig[sub.planName] || planBadgeConfig.Basic;

                  return (
                    <TableRow key={sub.id} className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/40 transition-colors border-b border-slate-100 dark:border-zinc-800/80 last:border-none">
                      <TableCell className="pl-5 py-3.5">
                        <div className="font-semibold text-sm truncate max-w-[180px]">{sub.tenant?.name || "Unknown School"}</div>
                        <div className="text-xs text-muted-foreground font-medium flex items-center gap-1">
                          Paid by {sub.parent?.user?.name || "System"}
                        </div>
                      </TableCell>
                      <TableCell className="text-center py-3.5">
                        <Badge
                          variant="outline"
                          className={`${planCfg.bg} ${planCfg.text} ${planCfg.border} rounded-full text-xs font-medium`}
                        >
                          {sub.planName}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-semibold text-foreground tabular-nums py-3.5">
                        <div className="flex items-center justify-end">
                          <IndianRupee className="size-3.5 mr-0.5 text-muted-foreground" />
                          {sub.amount.toLocaleString()}
                        </div>
                      </TableCell>
                      <TableCell className="text-center py-3.5">
                        <div className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border ${st.bg} ${st.text} ${st.border} text-xs font-medium mx-auto`}>
                          <div className={`size-1.5 rounded-full ${st.dot}`} />
                          {st.label}
                        </div>
                      </TableCell>
                      <TableCell className="text-center py-3.5">
                        <div className={`inline-flex items-center justify-center gap-1.5 text-xs font-medium ${meth.color}`}>
                          {meth.icon}
                          <span className="hidden md:inline">{meth.label}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right pr-5 py-3.5" suppressHydrationWarning>
                        <div className="flex flex-col items-end">
                          <div className="text-sm font-medium text-foreground tabular-nums">
                            {formatTxDate(sub.createdAt)}
                          </div>
                          <div className="text-xs text-muted-foreground font-medium flex items-center gap-1 tabular-nums">
                            <CalendarDays className="size-3" />
                            {formatTxTime(sub.createdAt)}
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>

        {totalCount > 0 && totalPages > 1 && (
          <div className="px-5 py-3.5 border-t border-slate-100 dark:border-zinc-800">
            <DataTablePagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
              summary={`Showing ${startEntry}–${endEntry} of ${totalCount}`}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
