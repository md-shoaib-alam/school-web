"use client";
import { useUrlSearch } from "@/hooks/use-url-search";
import { useState } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { useAppStore } from "@/store/use-app-store";
import { toast } from "sonner";
import { today } from "./forms";
import { Wallet, RotateCcw, Settings, CalendarDays } from "lucide-react";
import { FeeTabHeader } from "../config";
import { Skeleton } from "@/components/ui/skeleton";
import { CashRegister } from "./cash/CashRegister";
import { Refunds } from "./refunds/Refunds";
import { TransportOperations } from "./TransportOperations";
import { CollectionSettings } from "./CollectionSettings";

const screens = {
  cash: ["Daily Cash", Wallet],
  refunds: ["Refunds", RotateCcw],
  collection: ["Payment Settings", Settings],
  rides: ["Ride Updates", CalendarDays],
  transport: ["Transport Billing", CalendarDays],
} as const;

export default function SchoolOperations({ view, children }: { view: keyof typeof screens; children?: React.ReactNode }) {
  const [title, Icon] = screens[view];
  const source = view === "refunds" ? "cash" : view === "rides" ? "transport" : view;
  const { currentUser, currentTenantId } = useAppStore();
  const [date, setDate] = useState(today);
  const [term, setSearch] = useUrlSearch();
  const search = view === "collection" ? term : "";
  const client = useQueryClient();
  const admin = currentUser?.role === "admin" || currentUser?.role === "super_admin";
  const query = useQuery({
    queryKey: ["school-operations", currentTenantId, currentUser?.id, source, date, search],
    enabled: admin && !!date,
    queryFn: () => api.get("/school-operations", { params: { view: source, date, search } }),
  });
  const action = useMutation({
    mutationFn: (data: Record<string, unknown>) => api.post("/school-operations", data),
    onSuccess: async (result) => {
      toast.success(result.created === undefined ? "Saved" : result.created + " charges created");
      await client.invalidateQueries();
    },
    onError: (error: Error) => toast.error(error.message),
  });
  if (!admin) return null;
  return (
    <section className="space-y-4 sm:space-y-6">
      {view === "cash" && (
        <FeeTabHeader
          title={title}
          icon={<Icon className="size-3.5" />}
          right={
            view === "cash" && (
              <Input
                aria-label="Register date"
                type="date"
                required
                max={today()}
                value={date}
                className="h-9 w-36 rounded-full bg-card text-xs shadow-2xs"
                onChange={(e) => setDate(e.target.value)}
              />
            )
          }
        />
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
          <CollectionSettings
            key={JSON.stringify(query.data.settings)}
            data={query.data}
            send={action.mutate}
            term={search}
            search={setSearch}
          />
        )}
      </fieldset>
    </section>
  );
}
