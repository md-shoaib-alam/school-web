"use client";

import { useState } from "react";
import Script from "next/script";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, BadgeCheck, Building2, Check, CreditCard, Star, TriangleAlert } from "lucide-react";
import { useAppStore } from "@/store/use-app-store";
import { useTenantMetadata } from "@/lib/graphql/hooks/platform.hooks";
import { SCHOOL_PLANS, SchoolPlan } from "@/features/billing/lib/billing-constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export function ManagePlanScreen() {
  const { push } = useRouter();
  const { slug } = useParams();
  const queryClient = useQueryClient();
  const { currentTenantId } = useAppStore();
  const { data: detailData, isLoading: isDetailLoading } = useTenantMetadata(currentTenantId || "");
  const [isUpdating, setIsUpdating] = useState(false);
  const [highlight] = useState<string | null>(
    () => new URLSearchParams(window.location.search).get("plan")
  );
  const [showAllInvoices, setShowAllInvoices] = useState(false);
  const { data: invoiceData } = useQuery({
    queryKey: ["tenant-invoices", currentTenantId],
    queryFn: () => api.get("/tenants/invoices"),
    enabled: !!currentTenantId,
    staleTime: 60_000,
  });

  const tenant = detailData?.tenant;

  const handleUpgrade = async (plan: SchoolPlan) => {
    setIsUpdating(true);
    try {
      const orderData = await api.post("/tenants/create-subscription-order", {
        planId: plan.id,
      });

      const { orderId, amount, currency, keyId } = orderData;

      const options = {
        key: keyId,
        amount: amount,
        currency: currency,
        name: "Eylisia School SaaS",
        description: `Upgrade to ${plan.name} Plan`,
        image: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
        order_id: orderId,
        handler: async (response: any) => {
          setIsUpdating(true);
          try {
            await api.post("/tenants/verify-subscription-payment", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            toast.success("Subscription Active!", {
              description: `You are now on the ${plan.name} plan.`,
            });

            queryClient.invalidateQueries({ queryKey: ["tenant-detail", currentTenantId] });
            queryClient.invalidateQueries({ queryKey: ["tenant", "metadata", currentTenantId] });
            push(`/${slug}/school-subscription`);
          } catch (verifyErr: any) {
            toast.error("Verification Failed", {
              description: "Please contact support if your payment was debited.",
            });
          } finally {
            setIsUpdating(false);
          }
        },
        prefill: {
          name: tenant?.name || "",
          email: tenant?.email || "",
          contact: tenant?.phone || "",
        },
        notes: {
          tenantId: currentTenantId,
          planId: plan.id,
        },
        theme: {
          color: "#4f46e5",
        },
        modal: {
          ondismiss: () => setIsUpdating(false),
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err: any) {
      toast.error("Payment Initiation Failed", {
        description: err.message || "Could not connect to payment gateway.",
      });
      setIsUpdating(false);
    }
  };

  if (isDetailLoading || !tenant) {
    return <ManagePlanSkeleton />;
  }

  const currentId = (tenant.plan || "").toLowerCase();
  const renewalParsed = tenant.endDate ? new Date(tenant.endDate) : null;
  const renewal =
    renewalParsed && !Number.isNaN(renewalParsed.getTime()) ? renewalParsed : null;
  const isCancelled = tenant.status === "cancelled";
  const isExpired = renewal ? renewal.getTime() < Date.now() : false;
  const invoices = ((invoiceData as any)?.invoices ?? []) as InvoiceRow[];
  const visibleInvoices = showAllInvoices ? invoices : invoices.slice(0, 3);
  const fmtDate = (v: string) =>
    new Date(v).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  const handleCancel = async () => {
    try {
      await api.post("/tenants/cancel-subscription", {});
      toast.success("Subscription cancelled", {
        description: renewal
          ? `Your school keeps access until ${fmtDate(renewal.toISOString())}.`
          : undefined,
      });
      queryClient.invalidateQueries({ queryKey: ["tenant", "metadata", currentTenantId] });
      queryClient.invalidateQueries({ queryKey: ["tenant-detail", currentTenantId] });
    } catch (err: any) {
      toast.error("Could not cancel subscription", {
        description: err.message || "Please try again.",
      });
    }
  };
  return (
    <div className="w-full space-y-5 pb-12">
      <Script
        id="razorpay-checkout"
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="lazyOnload"
      />

      {/* Compact Pill Header with Back Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => push(`/${slug}/school-subscription`)}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-card px-3.5 text-xs font-semibold text-foreground hover:bg-slate-50 dark:hover:bg-zinc-800/70 transition-colors cursor-pointer shadow-2xs"
          >
            <ArrowLeft className="size-3.5 text-brand dark:text-blue-400" />
            <span>Back</span>
          </button>

          <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-card px-3.5 shadow-2xs">
            <span className="grid size-4 place-items-center text-brand dark:text-blue-400 shrink-0">
              <CreditCard className="size-3.5" />
            </span>
            <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-foreground whitespace-nowrap">
              Manage Plan
            </h1>
          </div>
        </div>

        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-card px-3.5 shadow-2xs max-w-full">
          <span className="grid size-4 place-items-center text-brand dark:text-blue-400 shrink-0">
            <Building2 className="size-3.5" />
          </span>
          <span className="text-xs font-semibold text-foreground truncate">
            {tenant.name}
          </span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {SCHOOL_PLANS.map((p) => {
          const isCurrent = p.id === currentId;
          const limits: [string, number][] = [
            ["students", p.limits.students],
            ["teachers", p.limits.teachers],
            ["parents", p.limits.parents],
            ["classes", p.limits.classes],
          ];
          return (
            <div
              key={p.id}
              className={cn(
                "relative bg-card border rounded-2xl p-5 pt-11 flex flex-col gap-4 shadow-2xs overflow-hidden",
                p.popular
                  ? "border-brand/60 ring-1 ring-brand/20"
                  : "border-slate-200/90 dark:border-zinc-800",
                highlight?.toLowerCase() === p.id && "ring-2 ring-brand/40"
              )}
            >
              {p.popular && (
                <span className="absolute top-0 right-0 flex items-center gap-1 rounded-bl-xl bg-brand text-white px-3 py-1 text-[11px] font-semibold">
                  <Star className="size-3 fill-current" aria-hidden />
                  Recommended
                </span>
              )}
              {isCurrent && (
                <span className="absolute top-0 left-0 flex items-center gap-1 rounded-br-xl bg-emerald-600 px-3 py-1 text-[11px] font-semibold text-white">
                  <BadgeCheck className="size-3.5" aria-hidden />
                  Current plan
                </span>
              )}
              <h3 className="text-base font-bold">{p.name}</h3>
              <span className="text-2xl font-bold tracking-tight tabular-nums">
                ₹{p.price.toLocaleString("en-IN")}{" "}
                <span className="text-xs font-normal text-muted-foreground">/ month</span>
              </span>
              <ul className="grid gap-2 text-sm text-muted-foreground">
                {limits.map(([label, value]) => (
                  <li key={label} className="flex items-center gap-2">
                    <Check className="size-3.5 shrink-0 text-brand dark:text-blue-400" aria-hidden />
                    <span>
                      <b className="text-foreground font-semibold tabular-nums">
                        {value.toLocaleString("en-IN")}
                      </b>{" "}
                      {label}
                    </span>
                  </li>
                ))}
              </ul>
              <ul className="grid gap-2 text-sm text-muted-foreground border-t border-slate-100 dark:border-zinc-800/80 pt-4">
                {p.features.map((f) => {
                  const text = typeof f === "string" ? f : f.text;
                  return (
                    <li key={text} className="flex items-center gap-2">
                      <Check className="size-3.5 shrink-0 text-brand dark:text-blue-400" aria-hidden />
                      {text}
                    </li>
                  );
                })}
              </ul>
              <Button
                className={cn(
                  "mt-auto h-10 rounded-full text-xs font-semibold cursor-pointer",
                  !(isCurrent && !isExpired) && "bg-brand hover:bg-brand/90 text-white"
                )}
                variant={isCurrent && !isExpired ? "outline" : "default"}
                disabled={(isCurrent && !isExpired) || isUpdating}
                onClick={() => handleUpgrade(p)}
              >
                {isCurrent ? (isExpired ? `Renew ${p.name}` : "Current plan") : `Choose ${p.name}`}
              </Button>
            </div>
          );
        })}
      </div>

      <section className="border border-slate-200/90 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 bg-card shadow-2xs">
        <h2 className="text-base font-bold mb-4">Invoices</h2>
        {invoices.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No invoices yet. They appear here after each payment.
          </p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 border-b border-slate-200/80 dark:border-zinc-800">
                    <th className="py-2.5 pr-4">Date</th>
                    <th className="py-2.5 pr-4">Plan</th>
                    <th className="py-2.5 pr-4">Amount</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleInvoices.map((inv) => (
                    <tr key={inv.id} className="border-b border-slate-100 dark:border-zinc-800/80 last:border-none">
                      <td className="py-3 pr-4 tabular-nums" suppressHydrationWarning>
                        {fmtDate(inv.createdAt)}
                      </td>
                      <td className="py-3 pr-4 font-medium">{inv.planName}</td>
                      <td className="py-3 pr-4 tabular-nums font-semibold">
                        ₹{Number(inv.amount).toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 pr-4 capitalize text-muted-foreground">{inv.status}</td>
                      <td className="py-3 text-right">
                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          className="h-8 px-3 rounded-full text-xs font-medium border border-brand/25 bg-brand/10 text-brand hover:bg-brand/15 hover:text-brand dark:text-blue-300"
                        >
                          <a
                            href={`/invoice/${slug}/${inv.number ?? inv.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            View invoice
                          </a>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {invoices.length > 3 && (
              <Button
                variant="outline"
                size="sm"
                className="mt-4 h-8 px-4 rounded-full text-xs font-semibold cursor-pointer"
                onClick={() => setShowAllInvoices((v) => !v)}
              >
                {showAllInvoices ? "Show less" : "See more"}
              </Button>
            )}
          </>
        )}
      </section>

      <section className="border border-slate-200/90 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 bg-card shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-semibold text-sm">Cancel subscription</p>
          <p className="text-xs text-muted-foreground mt-0.5" suppressHydrationWarning>
            {renewal
              ? `Your school keeps access until ${fmtDate(renewal.toISOString())}.`
              : "Your school keeps access for the current period."}
          </p>
        </div>
        {isCancelled ? (
          <Badge variant="secondary" className="rounded-full font-medium">
            Cancelling — access until {renewal ? fmtDate(renewal.toISOString()) : "period end"}
          </Badge>
        ) : (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                className="h-9 px-4 rounded-full text-xs font-semibold border-rose-200/90 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 hover:text-rose-600 cursor-pointer"
              >
                Cancel plan
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="sm:max-w-[420px] rounded-3xl border border-slate-200/90 dark:border-zinc-800 bg-card p-5 sm:p-6 gap-5">
              <AlertDialogHeader className="space-y-2 text-left">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 shrink-0">
                    <TriangleAlert className="size-5" />
                  </div>
                  <AlertDialogTitle className="text-base font-bold">Cancel subscription?</AlertDialogTitle>
                </div>
                <Badge variant="destructive" className="rounded-full font-normal w-fit">
                  {renewal
                    ? `Access until ${fmtDate(renewal.toISOString())}`
                    : "Ends this period"}
                </Badge>
                <AlertDialogDescription className="text-xs leading-relaxed">
                  {renewal
                    ? `You keep full access until ${fmtDate(renewal.toISOString())}. After that, logins pause until you renew — nothing is deleted.`
                    : "Logins pause at the end of the current period. Nothing is deleted."}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="flex-row justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-zinc-800/80">
                <AlertDialogCancel className="h-9 px-4 rounded-full text-xs font-semibold mt-0 cursor-pointer">
                  Keep my plan
                </AlertDialogCancel>
                <AlertDialogAction
                  className="h-9 px-4 rounded-full text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 border-none cursor-pointer"
                  onClick={handleCancel}
                >
                  Cancel my plan
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </section>

      {/* Policy Links */}
      <footer className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 pt-2 text-xs text-muted-foreground">
        <span>By subscribing, you agree to our</span>
        <Link
          href="/terms"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-brand dark:text-blue-400 hover:underline underline-offset-4"
        >
          Terms of Service
        </Link>
        <span aria-hidden>·</span>
        <Link
          href="/privacy"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-brand dark:text-blue-400 hover:underline underline-offset-4"
        >
          Privacy Policy
        </Link>
      </footer>
    </div>
  );
}

interface InvoiceRow {
  id: string;
  number?: number;
  planName: string;
  amount: number;
  status: string;
  transactionId: string | null;
  startDate: string;
  endDate: string | null;
  createdAt: string;
}


function ManagePlanSkeleton() {
  return (
    <div className="w-full space-y-5 pb-12">
      <div className="flex items-center gap-2.5">
        <Skeleton className="h-9 w-20 rounded-full" />
        <Skeleton className="h-9 w-36 rounded-full" />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="border border-slate-200/90 dark:border-zinc-800 rounded-2xl p-5 pt-11 flex flex-col gap-4">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-7 w-24" />
            <div className="grid gap-2">
              {[0, 1, 2, 3].map((j) => (
                <Skeleton key={j} className="h-4 w-full" />
              ))}
            </div>
            <div className="border-t border-slate-100 dark:border-zinc-800/80 pt-4 grid gap-2">
              {[0, 1, 2, 3, 4].map((j) => (
                <Skeleton key={j} className="h-4 w-full" />
              ))}
            </div>
            <Skeleton className="h-10 w-full rounded-full" />
          </div>
        ))}
      </div>
      <div className="border border-slate-200/90 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-4">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
      </div>
      <div className="border border-slate-200/90 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-3 w-56" />
        </div>
        <Skeleton className="h-9 w-28 rounded-full" />
      </div>
    </div>
  );
}
