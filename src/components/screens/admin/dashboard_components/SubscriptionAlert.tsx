"use client";

import { AlertTriangle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SubscriptionAlertProps {
  isExpired: boolean;
  isExpiringSoon: boolean;
  daysRemaining: number | null;
  onRenew: () => void;
}

export function SubscriptionAlert({ 
  isExpired, 
  isExpiringSoon, 
  daysRemaining, 
  onRenew 
}: SubscriptionAlertProps) {
  if (!isExpired && !isExpiringSoon) return null;

  return (
    <div
      className={`px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-2xl flex items-center justify-between gap-2.5 sm:gap-4 border shadow-2xs animate-in slide-in-from-top duration-300 ${
        isExpired
          ? "bg-rose-50/80 border-rose-200/90 dark:bg-rose-950/25 dark:border-rose-900/50"
          : "bg-amber-50/80 border-amber-200/90 dark:bg-amber-950/25 dark:border-amber-900/50"
      }`}
    >
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <div
          className={`size-8 sm:size-9 rounded-full flex items-center justify-center shrink-0 ${
            isExpired
              ? "bg-rose-100 text-rose-600 dark:bg-rose-900/50 dark:text-rose-300"
              : "bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-300"
          }`}
        >
          <AlertTriangle className="size-4" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <p
              className={`text-xs sm:text-sm font-bold leading-tight truncate ${
                isExpired ? "text-rose-900 dark:text-rose-200" : "text-amber-900 dark:text-amber-200"
              }`}
            >
              {isExpired ? "Subscription Expired" : "Expiring Soon"}
            </p>
            {!isExpired && daysRemaining !== null && (
              <span className="inline-flex items-center rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 px-2 py-0.5 text-[10px] font-bold tabular-nums">
                {daysRemaining}d left
              </span>
            )}
          </div>
          <p
            className={`text-[11px] sm:text-xs mt-0.5 truncate ${
              isExpired ? "text-rose-700 dark:text-rose-300" : "text-amber-700/90 dark:text-amber-300/90"
            }`}
          >
            {isExpired
              ? "Renew immediately to restore uninterrupted access."
              : "Renew now to keep your school running smoothly."}
          </p>
        </div>
      </div>

      <Button
        size="sm"
        className={`h-8 sm:h-8.5 rounded-full px-3 sm:px-4 text-xs font-semibold text-white shrink-0 gap-1 shadow-2xs cursor-pointer ${
          isExpired
            ? "bg-rose-600 hover:bg-rose-700"
            : "bg-amber-600 hover:bg-amber-700"
        }`}
        onClick={onRenew}
      >
        <span className="sm:hidden">Renew</span>
        <span className="hidden sm:inline">Renew Now</span>
        <ArrowRight className="size-3.5" />
      </Button>
    </div>
  );
}
