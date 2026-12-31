'use client';

import React from "react";
import * as Sentry from "@sentry/nextjs";

interface Props {
  children: React.ReactNode;
}

export function GlobalErrorBoundary({ children }: Props) {
  return (
    <Sentry.ErrorBoundary
      fallback={({ error, resetError }) => {
        const eventId = Sentry.lastEventId();
        const message = (error as Error | undefined)?.message;

        return (
          <div className="flex flex-col items-center justify-center min-h-screen p-4 sm:p-6 bg-background text-center">
            <div className="w-full min-h-[calc(100vh-3rem)] bg-card rounded-2xl border border-slate-200/90 dark:border-zinc-800 shadow-2xs px-6 py-16 flex flex-col items-center justify-center">
              <div className="size-16 bg-rose-500/10 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 ring-8 ring-rose-500/5 dark:ring-rose-500/10 rounded-full flex items-center justify-center mb-5">
                <svg xmlns="http://www.w3.org/2000/svg" className="size-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>

              <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-foreground mb-2">
                Something went wrong
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-md mb-6">
                An unexpected error occurred. Our team has been notified and we&apos;re looking into it.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => window.location.replace("/")}
                  className="h-10 px-5 rounded-full bg-card hover:bg-muted text-foreground font-semibold text-xs sm:text-sm border border-border transition-colors cursor-pointer"
                >
                  Go to Homepage
                </button>
                <button
                  type="button"
                  onClick={() => resetError()}
                  className="h-10 px-6 rounded-full bg-brand hover:bg-brand/90 text-white font-semibold text-xs sm:text-sm shadow-2xs transition-colors cursor-pointer"
                >
                  Try again
                </button>
              </div>

              {(message || eventId) && (
                <div className="mt-8 pt-5 border-t border-border/80 w-full max-w-md">
                  {eventId && (
                    <p className="text-xs text-muted-foreground">
                      Error ID: <span className="font-mono">{eventId}</span>
                    </p>
                  )}
                  {process.env.NODE_ENV !== "production" && message && (
                    <p className="mt-2 text-xs text-muted-foreground font-mono break-words">
                      {message}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      }}
    >
      {children}
    </Sentry.ErrorBoundary>
  );
}
