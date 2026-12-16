'use client';

import React from 'react';
import Image from 'next/image';

import { QrCode } from 'lucide-react';

interface TeacherWelcomeBannerProps {
  userName: string;
  onOpenQRScan?: () => void;
}

export function TeacherWelcomeBanner({ userName, onOpenQRScan }: TeacherWelcomeBannerProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-gradient-to-r from-[#E6F4F1]/80 via-white to-teal-50/40 dark:from-zinc-900 dark:via-zinc-900 dark:to-teal-950/20 py-4 sm:py-5 px-4 sm:px-6 shadow-2xs">
      {/* Ambient background glows */}
      <div className="absolute -top-12 -left-8 w-56 h-56 bg-teal-200/35 dark:bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/3 -translate-y-1/2 w-48 h-48 bg-emerald-100/30 dark:bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 right-16 w-44 h-44 bg-cyan-200/25 dark:bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

      <div className="relative z-10 flex items-center justify-between gap-3 sm:gap-6">
        {/* Left Section: Greeting & Info */}
        <div className="flex flex-col justify-center min-w-0 flex-1">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF]">
            Welcome back
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight leading-tight mt-0.5 truncate">
            {userName}
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1 line-clamp-2 sm:line-clamp-none">
            Here&apos;s what&apos;s happening with your classes today.
          </p>

          {onOpenQRScan && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenQRScan}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold text-xs shadow-2xs transition-all active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <QrCode className="size-3.5 shrink-0" />
                <span>Scan Attendance QR</span>
              </button>
            </div>
          )}
        </div>

        {/* Right Section: teachertop.avif Image */}
        <div className="relative w-24 sm:w-36 md:w-44 h-20 sm:h-24 md:h-28 shrink-0 flex items-center justify-end">
          <Image
            src="/assets/teacher/teachertop.avif"
            alt="Teacher illustration"
            fill
            sizes="(max-width: 640px) 96px, (max-width: 768px) 144px, 176px"
            className="object-contain select-none pointer-events-none drop-shadow-xs"
            priority
          />
        </div>
      </div>
    </div>
  );
}
