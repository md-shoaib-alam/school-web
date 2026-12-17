'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { StaffAttendanceItem } from "./types";
import { useAppStore } from "@/store/use-app-store";
import QRCode from 'qrcode';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  QrCode,
  RotateCw,
  Clock,
  Sparkles,
  Users,
  CheckCircle2,
  ShieldCheck,
  Wifi,
  Maximize2,
  Minimize2,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { CopyButton } from '@/components/ui/copy-button';
import { apiFetch } from '@/lib/api';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';

interface LiveAttendanceQRModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
}

// Fallback ring total before the server responds; the real value comes from the API.
const DEFAULT_QR_TTL_SECONDS = 120;

export function LiveAttendanceQRModal({
  open,
  onOpenChange,
  title = 'Attendance QR',
}: LiveAttendanceQRModalProps) {
  const { currentTenantId } = useAppStore();
  const queryClient = useQueryClient();
  const [qrSvg, setQrSvg] = useState<string>('');
  const [code, setCode] = useState<string>('');
  const [secondsLeft, setSecondsLeft] = useState<number>(DEFAULT_QR_TTL_SECONDS);
  const [loading, setLoading] = useState<boolean>(true);
  const [recentScans, setRecentScans] = useState<Array<any>>([]);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const toggleFullscreen = () => {
    setIsFullscreen((prev) => !prev);
  };

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const rotatingRef = useRef<boolean>(false);
  // Absolute expiry on the SERVER clock + the offset between server and device clocks,
  // so the countdown can't drift and rotation happens exactly when the QR dies.
  const qrExpiresAtRef = useRef<number>(0);
  // Total TTL reported by the server — the ring is drawn against this, so a server-side
  // TTL change doesn't need a matching client change.
  const [qrTotalSeconds, setQrTotalSeconds] = useState<number>(DEFAULT_QR_TTL_SECONDS);
  const serverOffsetRef = useRef<number>(0);
  const lastScanTimestampRef = useRef<number>(0);
  const scanPrimedRef = useRef<boolean>(false);
  const openRef = useRef<boolean>(false);
  const sessionRef = useRef<number>(0);
  const abortRef = useRef<AbortController | null>(null);

  const serverNow = useCallback(() => Date.now() + serverOffsetRef.current, []);

  const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  // Web Audio chime on successful scan
  const playScanDing = useCallback(() => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.08); // A5
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.onended = () => { void audioCtx.close(); };
      osc.start();
      osc.stop(audioCtx.currentTime + 0.35);
    } catch {
      // AudioContext not allowed or muted
    }
  }, []);

  // Fetch or generate active QR code
  const fetchActiveQR = useCallback(async (forceRefresh = false) => {
    try {
      setLoading(true);
      const res = await apiFetch(
        `/api/staff-attendance/qr/active${forceRefresh ? '?refresh=true' : ''}`
      );
      if (!res.ok) {
        toast.error('Failed to generate attendance QR code');
        return;
      }
      const data = await res.json();
      if (data.success && data.qrData) {
        // Sync the local countdown to the server clock
        if (typeof data.serverTime === 'number') {
          serverOffsetRef.current = data.serverTime - Date.now();
        }
        if (typeof data.totalSeconds === 'number') {
          setQrTotalSeconds(data.totalSeconds);
        }
        if (typeof data.expiresAt === 'number') {
          qrExpiresAtRef.current = data.expiresAt;
          setSecondsLeft(Math.max(1, Math.ceil((data.expiresAt - serverNow()) / 1000)));
        } else {
          setSecondsLeft(data.remainingSeconds ?? data.totalSeconds ?? DEFAULT_QR_TTL_SECONDS);
        }
        setCode(data.code || '');

        // Generate clean SVG string for crisp vector rendering
        const svgString = await QRCode.toString(data.qrData, {
          type: 'svg',
          margin: 1,
          color: {
            dark: '#0f172a',
            light: '#ffffff',
          },
        });
        setQrSvg(svgString);
      }
    } catch {
      toast.error('Network error loading QR code');
    } finally {
      setLoading(false);
    }
  }, [serverNow]);

  const handleStatus = useCallback(
    (data: any) => {
      if (typeof data.serverTime === 'number') {
        serverOffsetRef.current = data.serverTime - Date.now();
      }
      if (data.recentScans) {
        setRecentScans(data.recentScans);
      }

      const incomingTs = data.lastScan?.timestamp ?? 0;

      // First response of this kiosk session only records where we are — an old scan
      // must never ding or rotate the QR just because the modal was reopened.
      if (!scanPrimedRef.current) {
        scanPrimedRef.current = true;
        lastScanTimestampRef.current = incomingTs;
        return;
      }

      if (data.lastScan && incomingTs > lastScanTimestampRef.current) {
        lastScanTimestampRef.current = incomingTs;
        playScanDing();
        toast.success(`${data.lastScan.userName} marked ${data.lastScan.action} at ${data.lastScan.time}`);

        // Patch cached rows without fetching the entire staff directory on each scan.
        const scan = data.lastScan;
        if (currentTenantId && scan.date) {
          queryClient.setQueriesData<StaffAttendanceItem[]>(
            { queryKey: ['staff-attendance', currentTenantId, scan.date] },
            rows => rows?.map(row => row.id === scan.userId ? {...row, status:"present"} : row)
          );
        }

        // The token was burned by the teacher — mint a fresh one right away.
        if (!rotatingRef.current) {
          rotatingRef.current = true;
          fetchActiveQR().finally(() => {
            rotatingRef.current = false;
          });
        }
      }
    },
    [playScanDing, fetchActiveQR, queryClient, currentTenantId]
  );

  // Fetch supports our bearer token and tenant headers. Fall back to long polling
  // when a proxy or older deployment does not stream events.
  const statusLoop = useCallback(async (session: number) => {
    let stream = true;
    while (openRef.current && sessionRef.current === session) {
      // Never hold a request open for a screen nobody is looking at
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
        await delay(5000);
        continue;
      }

      const controller = new AbortController();
      abortRef.current = controller;
      const query = stream ? "stream=1" :
        `since=${lastScanTimestampRef.current}&waitMs=${scanPrimedRef.current ? 20000 : 0}`;
      try {
        const res = await apiFetch(`/api/staff-attendance/qr/status?${query}`, { signal: controller.signal });
        if (res.status === 401 || res.status === 403) return;
        if (!res.ok) throw new Error("Kiosk offline");
        if (res.body && res.headers.get("content-type")?.includes("text/event-stream")) {
          const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
          let buffer = "", received = false;
          while (!controller.signal.aborted && sessionRef.current === session) {
            const {done, value} = await reader.read();
            if (done) break;
            buffer += value;
            const events = buffer.split("\n\n");
            buffer = events.pop() ?? "";
            for (const event of events) {
              if (event.startsWith("data: ") && !controller.signal.aborted && sessionRef.current === session) {
                handleStatus(JSON.parse(event.slice(6)));
                received = true;
              }
            }
          }
          if (!received) stream = false;
        } else {
          stream = false;
          const snapshot = await res.json();
          if (!controller.signal.aborted && sessionRef.current === session) handleStatus(snapshot);
        }
      } catch {
        if (!controller.signal.aborted) {
          controller.abort();
          stream = false;
          await delay(3000);
        }
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
      }
    }
  }, [handleStatus]);

  // Main lifecycle when dialog is open
  useEffect(() => {
    if (!open) return;

    // Fresh kiosk session: forget the previous session's scans
    const session = ++sessionRef.current;
    scanPrimedRef.current = false;
    lastScanTimestampRef.current = 0;
    openRef.current = true;

    const start = setTimeout(() => { void fetchActiveQR(); void statusLoop(session); }, 0);

    // 1s tick drives the countdown ring off the server expiry (no network calls)
    timerRef.current = setInterval(() => {
      if (document.hidden || qrExpiresAtRef.current === 0) return; // QR not loaded yet — keep the initial value
      const remainingMs = qrExpiresAtRef.current - serverNow();
      if (remainingMs <= 0) {
        setSecondsLeft(0);
        if (!rotatingRef.current) {
          rotatingRef.current = true;
          fetchActiveQR().finally(() => {
            rotatingRef.current = false;
          });
        }
      } else {
        setSecondsLeft(Math.max(1, Math.ceil(remainingMs / 1000)));
      }
    }, 1000);


    // Screen unlocked / tab focused again: pick up any rotation we slept through
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') void fetchActiveQR();
      else abortRef.current?.abort();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      clearTimeout(start);
      openRef.current = false;
      if (timerRef.current) clearInterval(timerRef.current);
      abortRef.current?.abort();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      queryClient.invalidateQueries({ queryKey: ['staff-attendance'] });
    };
  }, [open, fetchActiveQR, statusLoop, serverNow, queryClient]);

  const progressPercent = Math.min(100, (secondsLeft / Math.max(1, qrTotalSeconds)) * 100);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className={cn(
          'p-0 sm:p-0 overflow-hidden border  shadow-2xl bg-card transition-[width,height,max-width,max-height,border-radius] duration-300 ease-out',
          isFullscreen
            ? '!fixed !inset-0 !top-0 !left-0 !translate-x-0 !translate-y-0 !z-50 !w-full !h-[100dvh] !max-w-none !max-h-none !rounded-none flex flex-col justify-between overflow-y-auto'
            : 'sm:max-w-md md:max-w-lg max-h-[90dvh] flex flex-col rounded-3xl'
        )}
      >
        {/* Top Header */}
        <div
          className={cn(
            'p-3.5 sm:px-5 sm:py-4 bg-card border-b border-slate-100 dark:border-zinc-800 relative shrink-0',
            isFullscreen && 'pt-[max(0.875rem,env(safe-area-inset-top))]'
          )}
        >
          <div className="flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              <div className="size-8 sm:size-9 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center shrink-0">
                <QrCode className="size-4 sm:size-5" />
              </div>
              <div className="min-w-0">
                <DialogTitle className="text-sm sm:text-base font-bold text-foreground leading-tight truncate">
                  <span className="hidden sm:inline">{title}</span>
                  <span className="sm:hidden">Attendance QR</span>
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Live attendance QR code for staff check-in
                </DialogDescription>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={toggleFullscreen}
                className="h-8 w-8 sm:w-auto p-0 sm:px-3 rounded-full text-xs font-semibold gap-1.5 cursor-pointer border-slate-200/90 dark:border-zinc-700 bg-background shrink-0"
                title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                aria-label={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              >
                {isFullscreen ? <Minimize2 className="size-3.5" /> : <Maximize2 className="size-3.5" />}
                <span className="hidden sm:inline">{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
              </Button>

              <Badge
                variant="outline"
                className="h-8 inline-flex items-center bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300 border-0 rounded-full text-[11px] font-semibold gap-1.5 px-2.5 sm:px-3 shrink-0"
              >
                <span className="size-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <span>Live</span>
              </Badge>

              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="size-8 rounded-full bg-muted/70 hover:bg-muted active:scale-95 text-muted-foreground hover:text-foreground flex items-center justify-center transition-all cursor-pointer shrink-0"
                aria-label="Close dialog"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Center Content: QR Code Card */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-3 sm:space-y-3.5">
          <div className="flex flex-col items-center justify-center text-center">
            {/* QR Card Container */}
            <div className="relative p-3 sm:p-4 rounded-2xl sm:rounded-3xl bg-muted border-2  shadow-inner flex flex-col items-center justify-center">
              {/* Corner Accents */}
              <div className="absolute top-2.5 left-2.5 size-3.5 border-t-2 border-l-2 border-[#0D9488] dark:border-teal-400 rounded-tl-lg pointer-events-none" />
              <div className="absolute top-2.5 right-2.5 size-3.5 border-t-2 border-r-2 border-[#0D9488] dark:border-teal-400 rounded-tr-lg pointer-events-none" />
              <div className="absolute bottom-2.5 left-2.5 size-3.5 border-b-2 border-l-2 border-[#0D9488] dark:border-teal-400 rounded-bl-lg pointer-events-none" />
              <div className="absolute bottom-2.5 right-2.5 size-3.5 border-b-2 border-r-2 border-[#0D9488] dark:border-teal-400 rounded-br-lg pointer-events-none" />

              {/* QR Image Box */}
              <div
                className={cn(
                  'bg-white p-2.5 sm:p-3 rounded-2xl shadow-sm flex items-center justify-center overflow-hidden',
                  // Small devices keep the fixed sizes; fullscreen is a wall-mounted kiosk,
                  // so the QR scales with the viewport (capped) instead of freezing at md:size-96.
                  isFullscreen ? 'size-[min(72vmin,600px)]' : 'size-48 sm:size-56'
                )}
              >
                {loading && !qrSvg ? (
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <RotateCw className="size-7 animate-spin text-[#0D9488] dark:text-teal-400" />
                    <span className="text-xs font-semibold">Generating Token...</span>
                  </div>
                ) : (
                  <div
                    className="w-full h-full [&>svg]:w-full [&>svg]:h-full"
                    dangerouslySetInnerHTML={{ __html: qrSvg }}
                  />
                )}
              </div>

              {/* Rotating Expiry Countdown */}
              <div className="mt-2.5 flex items-center justify-center gap-2 w-full">
                <div className="relative size-5 shrink-0">
                  <svg className="size-full -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-muted-foreground/30"
                      strokeWidth="4"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className={secondsLeft <= 5 ? 'text-rose-500' : 'text-[#0D9488] dark:text-teal-400'}
                      strokeDasharray={`${progressPercent}, 100`}
                      strokeWidth="4"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                </div>
                <span className="text-xs font-bold text-foreground">
                  Auto-rotates in <strong className="text-[#0D9488] dark:text-teal-400 tabular-nums">{secondsLeft}s</strong>
                </span>
              </div>
            </div>

            {/* 6-Digit Manual Backup Code */}
            <div className="mt-3 flex items-center gap-2 py-1.5 px-3.5 rounded-full bg-muted border">
              <span className="text-xs font-medium text-muted-foreground">
                Backup Code:
              </span>
              <span className="font-mono text-sm sm:text-base font-extrabold tracking-widest text-foreground">
                {code ? `${code.slice(0, 3)} ${code.slice(3)}` : '------'}
              </span>
              <CopyButton value={code ?? ''} toastSubject="Backup code" />
            </div>
          </div>

          {/* Real-time Scan Feed */}
          {recentScans.length > 0 && (
            <div className="rounded-2xl border  p-2.5 bg-muted">
              <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b ">
                <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                  <Sparkles className="size-3.5 text-amber-500" />
                  <span>Recent Live Scans</span>
                </div>
                <span className="text-[10px] text-muted-foreground">Live Feed</span>
              </div>
              <div className="space-y-1.5 max-h-20 overflow-y-auto">
                {recentScans.slice(0, 3).map((item, i) => (
                  <div
                    key={`${item.userId}-${item.timestamp}-${i}`}
                    className="flex items-center justify-between text-xs py-1 px-2 rounded-lg bg-card border  shadow-2xs"
                  >
                    <div className="flex items-center gap-1.5 truncate">
                      <CheckCircle2 className="size-3.5 text-emerald-500 shrink-0" />
                      <span className="font-semibold text-foreground truncate">
                        {item.userName}
                      </span>
                    </div>
                    <Badge className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 border-emerald-200 shrink-0">
                      {item.action} &bull; {item.time}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Footer */}
          <div className="flex items-center justify-between pt-1 border-t ">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-medium">Live session active</span>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchActiveQR(true)}
              disabled={loading}
              className="rounded-full border-[#0D9488]/30 text-[#0D9488] hover:bg-[#E6F4F1]/60 dark:text-teal-300 dark:hover:bg-teal-950/40 text-xs font-semibold gap-1.5 h-8 px-3.5 cursor-pointer"
            >
              <RotateCw className={loading ? 'size-3.5 animate-spin' : 'size-3.5'} />
              <span>Regenerate</span>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
