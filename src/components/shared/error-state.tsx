"use client";

import { AlertCircle, ArrowLeft, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  onBack?: () => void;
  backLabel?: string;
  compact?: boolean;
  className?: string;
}

export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
  retryLabel = "Try again",
  onBack,
  backLabel = "Back",
  compact = false,
  className,
}: ErrorStateProps) {
  if (compact) {
    return (
      <div
        role="alert"
        className={cn(
          "flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200/80 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/25 px-3.5 py-2.5 text-xs sm:text-sm",
          className
        )}
      >
        <div className="flex items-center gap-2 min-w-0 text-rose-700 dark:text-rose-300">
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          <span className="font-medium truncate">{message || title}</span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {onBack && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onBack}
              className="h-7 rounded-full px-3 text-xs font-semibold cursor-pointer"
            >
              {backLabel}
            </Button>
          )}
          {onRetry && (
            <Button
              type="button"
              size="sm"
              onClick={onRetry}
              className="h-7 rounded-full bg-brand hover:bg-brand/90 text-white px-3 text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              {retryLabel}
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      role="alert"
      className={cn(
        "flex min-h-[calc(100vh-8.5rem)] w-full flex-col items-center justify-center rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-card px-6 py-16 text-center shadow-2xs",
        className
      )}
    >
      <div className="size-16 rounded-full bg-rose-500/10 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 ring-8 ring-rose-500/5 dark:ring-rose-500/10 flex items-center justify-center mb-5">
        <AlertCircle className="size-7" aria-hidden="true" />
      </div>
      <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-foreground">
        {title}
      </h2>
      {message && (
        <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-md">
          {message}
        </p>
      )}
      {(onBack || onRetry) && (
        <div className="mt-6 flex items-center justify-center gap-2.5">
          {onBack && (
            <Button
              type="button"
              variant="outline"
              onClick={onBack}
              className="h-10 rounded-full px-5 text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              {backLabel}
            </Button>
          )}
          {onRetry && (
            <Button
              type="button"
              onClick={onRetry}
              className="h-10 rounded-full bg-brand hover:bg-brand/90 text-white px-6 text-xs sm:text-sm font-semibold shadow-2xs cursor-pointer"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              {retryLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
