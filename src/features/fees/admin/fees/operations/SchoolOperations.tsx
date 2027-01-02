"use client";
import { useState } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { format, parseISO } from "date-fns";
import { api } from "@/lib/api";
import { useAppStore } from "@/store/use-app-store";
import { toast } from "sonner";
import { today } from "./forms";
import { Wallet, RotateCcw, Settings, CalendarDays } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { CashRegister } from "./cash/CashRegister";
import { Refunds } from "./refunds/Refunds";
import { TransportOperations } from "./TransportOperations";
import { ReceiptGenerator } from "./ReceiptGenerator";
import { CollectionSettings } from "./CollectionSettings";

const screens = {
  cash: ["Daily Cash", Wallet],
  refunds: ["Refunds", RotateCcw],
  collection: ["Fee Settings", Settings],
  rides: ["Ride Updates", CalendarDays],
  transport: ["Transport Billing", CalendarDays],
} as const;

export default function SchoolOperations({ view, children }: { view: keyof typeof screens; children?: React.ReactNode }) {
  const [title, Icon] = screens[view];
  const source = view === "refunds" ? "cash" : view === "rides" ? "transport" : view;
  const currentUser = useAppStore(store => store.currentUser);
  const currentTenantId = useAppStore(store => store.currentTenantId);
  const [date, setDate] = useState(today);
  const client = useQueryClient();
  const admin = currentUser?.role === "admin" || currentUser?.role === "super_admin";
  const query = useQuery({
    queryKey: ["school-operations", currentTenantId, currentUser?.id, view, view === "cash" ? date : null],
    enabled: admin && !!date,
    queryFn: ({ signal }) => api.get("/school-operations", { signal, params: { view: source, section: view, date } }),
  });
  const [receiptVersion, setReceiptVersion] = useState(0);
  const action = useMutation({
    mutationFn: (data: Record<string, unknown>) => api.post("/school-operations", data),
    onSuccess: async (result, input) => {
      toast.success(result.created === undefined ? "Saved" : result.created + " charges created");
      await client.invalidateQueries({
        predicate: ({ queryKey }) => /^(school-operations$|fees$|fee-|transport-|family-|receipt|student-balances)/.test(String(queryKey[0])),
      });
      if (input.kind === "receipt-rule") setReceiptVersion(n => n + 1);
    },
    onError: (error: Error) => toast.error(error.message),
  });
  if (!admin) return null;
  return (
    <section className="space-y-4 sm:space-y-6">
      {view === "cash" && (
        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs min-w-0">
            <span className="grid size-4 place-items-center text-brand dark:text-blue-400 shrink-0">
              <Icon className="size-3.5" aria-hidden="true" />
            </span>
            <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap truncate">
              {title}
            </h1>
          </div>
          <DatePicker
            date={date ? parseISO(date) : undefined}
            onChange={(d) => {
              if (d) setDate(format(d, "yyyy-MM-dd"));
            }}
            className="h-9 w-auto min-w-[148px] justify-center rounded-full border-slate-200/90 dark:border-zinc-800 bg-card px-3.5 text-xs font-semibold text-foreground shadow-2xs tabular-nums [&_svg]:size-3.5 [&_svg]:text-brand dark:[&_svg]:text-blue-400"
          />
        </div>
      )}
      {children}
      <fieldset disabled={action.isPending} className="min-w-0 space-y-4 text-sm disabled:opacity-70">
        {!date ? (
          <p>Select a register date.</p>
        ) : query.isError ? (
          <Button variant="outline" onClick={() => query.refetch()}>
            Unable to load. Retry
          </Button>
        ) : !query.data ? (
          <Skeleton className="h-56 rounded-2xl" />
        ) : view === "refunds" ? (
          <Refunds requests={query.data.requests} userId={currentUser.id} send={action.mutate} />
        ) : view === "cash" ? (
          <CashRegister key={date} data={query.data} date={date} send={action.mutate} />
        ) : view === "transport" || view === "rides" ? (
          <TransportOperations ridesOnly={view === "rides"} data={query.data} send={action.mutate} />
        ) : (
          <div className="w-full space-y-6">
          <CollectionSettings
            key={JSON.stringify({...query.data.settings, receiptRule:undefined})}
            data={query.data}
            send={action.mutate}
          />
          <ReceiptGenerator
            key={JSON.stringify([currentTenantId, query.data.settings?.receiptRule, receiptVersion])}
            saved={query.data.settings?.receiptRule} academicYear={query.data.academicYear}
            code={query.data.settings?.receiptCode} send={action.mutate}
          />
          </div>
        )}
      </fieldset>
    </section>
  );
}
