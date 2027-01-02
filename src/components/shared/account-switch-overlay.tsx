'use client';

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check } from 'lucide-react';
import { roleLabels } from '@/components/layout/nav-config';
import {
  clearAccountSwitch,
  parseAccountSwitch,
  readAccountSwitchRaw,
  useAppStore,
  type AccountSwitchSignal,
} from '@/store/use-app-store';
import { cn } from '@/lib/utils';

/*
 * Full-screen minimalist spotlight reveal played when switching accounts.
 * Features a top-edge progress beam, an orbiting precision arc around the
 * incoming monogram, and a masked upward typographic reveal before lifting
 * smoothly away to expose the live workspace.
 */

const MIN_HOLD = 440;
const COMPLETE_HOLD = 200;
const EXIT_MS = 320;

const initialsOf = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'AC';

const emptySubscribe = () => () => {};

/** The signal never changes while this page lives — it is written by the page that left. */
function useAccountSwitchSignal(): AccountSwitchSignal | null {
  const raw = useSyncExternalStore(emptySubscribe, readAccountSwitchRaw, () => null);
  return useMemo(() => parseAccountSwitch(raw), [raw]);
}

function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia('(prefers-reduced-motion: reduce)');
      query.addEventListener('change', notify);
      return () => query.removeEventListener('change', notify);
    },
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false,
  );
}

export function AccountSwitchOverlay({ ready, boot }: { ready: boolean; boot: boolean }) {
  const currentUser = useAppStore(store => store.currentUser);
  const signal = useAccountSwitchSignal();
  const reduced = useReducedMotion();

  const [held, setHeld] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  // If the landed session doesn't match the requested switch (back/forward or sign-out), drop it.
  const wrongAccount = !!signal && !!currentUser && currentUser.id !== signal.to;

  useEffect(() => {
    if (!signal || wrongAccount || dismissed) return;
    const timer = window.setTimeout(() => setHeld(true), reduced ? 0 : MIN_HOLD);
    return () => window.clearTimeout(timer);
  }, [signal, wrongAccount, dismissed, reduced]);

  useEffect(() => {
    if (!held || !ready || completing) return;
    const timer = window.setTimeout(() => setCompleting(true), 0);
    return () => window.clearTimeout(timer);
  }, [held, ready, completing]);

  useEffect(() => {
    if (!completing || leaving) return;
    const timer = window.setTimeout(() => setLeaving(true), reduced ? 0 : COMPLETE_HOLD);
    return () => window.clearTimeout(timer);
  }, [completing, leaving, reduced]);

  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => {
      clearAccountSwitch();
      setDismissed(true);
    }, reduced ? 0 : EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [leaving, reduced]);

  useEffect(() => {
    if (wrongAccount) clearAccountSwitch();
  }, [wrongAccount]);

  if ((!boot && !signal) || wrongAccount || dismissed) return null;

  const exitDuration = reduced ? 0 : EXIT_MS / 1000;
  const initials = signal ? initialsOf(signal.name) : null;

  return (
    <motion.div
      data-switch-boot={boot || undefined}
      role="status"
      aria-live="polite"
      aria-busy={!leaving}
      initial={{ opacity: 1, y: 0 }}
      animate={leaving ? { opacity: 0, y: reduced ? 0 : -24, scale: reduced ? 1 : 0.99 } : { opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: exitDuration, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        'fixed inset-0 z-[100] flex min-h-dvh w-full flex-col items-center justify-between overflow-hidden bg-background px-6 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]',
        leaving && 'pointer-events-none',
      )}
    >
      {/* Top-edge precision progress beam with subtle live shimmer */}
      <div className="pointer-events-none fixed inset-x-0 top-0 h-[3px] overflow-hidden bg-border/35">
        <motion.div
          className="relative h-full w-full origin-left bg-brand shadow-[0_0_16px_rgba(10,97,238,0.55)]"
          initial={{ scaleX: reduced ? 1 : 0.08 }}
          animate={{ scaleX: completing ? 1 : 0.78 }}
          transition={{
            duration: reduced ? 0 : completing ? 0.22 : 0.85,
            ease: [0.16, 1, 0.3, 1],
          }}
        >
          {!reduced && !completing && (
            <motion.span
              aria-hidden="true"
              className="absolute inset-y-0 w-32 bg-gradient-to-r from-transparent via-white/60 to-transparent"
              initial={{ left: '-25%' }}
              animate={{ left: '110%' }}
              transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}
        </motion.div>
      </div>

      {/* Overhead spotlight glow + subtle lower ambient balance */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 h-[440px] w-[760px] max-w-[140vw] -translate-x-1/2 rounded-full bg-brand/[0.09] dark:bg-brand/[0.16] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-160px] left-1/2 h-[320px] w-[520px] max-w-[120vw] -translate-x-1/2 rounded-full bg-brand/[0.05] dark:bg-brand/[0.08] blur-3xl"
      />

      {/* Top spacer for balanced optical centering */}
      <div aria-hidden="true" className="h-6 shrink-0" />

      {/* Centered Monogram + Orbiting Arc + Masked Typography */}
      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center">
        <div className="relative mb-8 sm:mb-10 flex size-24 sm:size-28 md:size-32 items-center justify-center">
          {/* Completion ripple wave */}
          {!reduced && completing && (
            <motion.span
              aria-hidden="true"
              className="absolute inset-0 rounded-full border border-emerald-500/40"
              initial={{ scale: 0.9, opacity: 0.8 }}
              animate={{ scale: 1.55, opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            />
          )}

          {/* Precision outer track */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 120"
            className="absolute inset-0 size-full -rotate-90"
          >
            <circle
              cx="60"
              cy="60"
              r="56"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="text-border/70"
            />
            <motion.circle
              cx="60"
              cy="60"
              r="56"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              className={cn(
                'transition-colors duration-200',
                completing ? 'text-emerald-500' : 'text-brand',
              )}
              strokeDasharray={352}
              initial={{ strokeDashoffset: reduced ? 0 : 280 }}
              animate={{ strokeDashoffset: completing ? 0 : 84 }}
              transition={{
                duration: reduced ? 0 : completing ? 0.24 : 0.78,
                ease: [0.16, 1, 0.3, 1],
              }}
            />
          </svg>

          {/* Subtle counter-rotating dash ring while loading */}
          {!reduced && !completing && (
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 120 120"
              className="absolute inset-[-10px] sm:inset-[-13px] size-[calc(100%+20px)] sm:size-[calc(100%+26px)] text-brand/25"
              animate={{ rotate: 360 }}
              transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
            >
              <circle
                cx="60"
                cy="60"
                r="57"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeDasharray="6 14"
              />
            </motion.svg>
          )}

          {/* Inner Glass Monogram / Check Morph */}
          <motion.div
            initial={false}
            animate={completing ? { scale: 1.04, opacity: 1 } : { scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            className={cn(
              'flex size-[72px] sm:size-[84px] md:size-24 items-center justify-center rounded-full border backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_10px_28px_-12px_rgba(0,0,0,0.35)] transition-colors duration-200',
              completing
                ? 'border-emerald-500/35 bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                : 'border-border/80 bg-card/85 text-foreground',
            )}
          >
            <AnimatePresence mode="wait" initial={false}>
              {completing ? (
                <motion.span
                  key="done"
                  initial={reduced ? false : { scale: 0.45, rotate: -15, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 440, damping: 22 }}
                >
                  <Check className="size-8 sm:size-9 stroke-[2.6]" />
                </motion.span>
              ) : (
                <motion.span
                  key="initials"
                  initial={false}
                  animate={{ opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ duration: 0.14 }}
                  className="text-2xl sm:text-3xl font-bold tracking-tight"
                >
                  {boot ? <span className="switch-initials" /> : initials}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Masked upward typographic reveal: Eyebrow */}
        <div className="h-5 overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={completing ? 'ready' : 'loading'}
              initial={false}
              animate={{ y: '0%', opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { y: '-100%', opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground"
            >
              <span
                className={cn(
                  'size-1.5 rounded-full transition-colors',
                  completing ? 'bg-emerald-500' : 'bg-brand animate-pulse',
                )}
              />
              <span>{completing ? 'Welcome back' : 'Signing in as'}</span>
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Masked upward typographic reveal: Incoming Name */}
        <div className="mt-2 sm:mt-3 max-w-full overflow-hidden px-2">
          <motion.h2
            initial={false}
            animate={{ y: '0%', opacity: 1 }}
            transition={{
              duration: reduced ? 0 : 0.44,
              delay: reduced ? 0 : 0.06,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground leading-[1.1] break-words"
          >
            {boot ? <span className="switch-name" /> : signal?.name}
          </motion.h2>
        </div>

        {/* Masked upward typographic reveal: Role & School */}
        <div className="mt-3 sm:mt-4 max-w-full overflow-hidden px-4">
          <motion.p
            initial={false}
            animate={{ y: '0%', opacity: 1 }}
            transition={{
              duration: reduced ? 0 : 0.38,
              delay: reduced ? 0 : 0.13,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="text-sm sm:text-base font-medium text-muted-foreground leading-relaxed"
          >
            <span className="text-brand dark:text-blue-400 font-semibold">
              {signal ? roleLabels[signal.role] : <span className="switch-role" />}
            </span>
            {boot && <span className="switch-school" />}
            {signal?.tenantName && (
              <>
                <span aria-hidden="true" className="mx-2 text-muted-foreground/40">
                  /
                </span>
                <span>{signal.tenantName}</span>
              </>
            )}
          </motion.p>
        </div>
      </div>

      {/* Minimal bottom status indicator */}
      <motion.div
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.32, delay: reduced ? 0 : 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 inline-flex items-center gap-2 text-[11px] sm:text-xs font-medium text-muted-foreground"
      >
        {completing ? (
          <span>Opening workspace</span>
        ) : (
          <>
            <span>Preparing workspace</span>
            <span aria-hidden="true" className="inline-flex items-center gap-1">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="size-1 rounded-full bg-brand"
                  animate={reduced ? undefined : { opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1, repeat: Infinity, delay: i * 0.16, ease: 'easeInOut' }}
                />
              ))}
            </span>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}
