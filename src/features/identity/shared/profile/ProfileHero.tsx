"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Camera, Mail, Pencil } from "lucide-react";
import type { AppUser } from "@/store/use-app-store";

interface ProfileHeroProps {
  user: AppUser;
  initials: string;
  onEditClick: () => void;
  tenantName: string | null;
}

export function ProfileHero({ user, initials, onEditClick, tenantName }: ProfileHeroProps) {
  const schoolLabel =
    user.role === "super_admin"
      ? "Platform Management"
      : tenantName || user.tenantName || user.name;

  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 dark:border-zinc-800 bg-card shadow-2xs">
      {/* Top blue cover banner — subtle fading dot-grid + light sheen (scales cleanly at any width) */}
      <div className="relative h-20 sm:h-24 w-full overflow-hidden bg-gradient-to-r from-[#2f74f5] via-brand to-[#1a56d6] dark:from-[#17368f] dark:via-[#1d44a8] dark:to-[#1a3b96]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] opacity-35"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.7) 1.2px, transparent 1.2px)",
            backgroundSize: "20px 20px",
            maskImage: "linear-gradient(to left, black 0%, rgba(0,0,0,0.45) 45%, transparent 85%)",
            WebkitMaskImage: "linear-gradient(to left, black 0%, rgba(0,0,0,0.45) 45%, transparent 85%)",
          }}
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 260 120"
          className="pointer-events-none absolute right-0 top-0 z-[2] h-full w-auto text-white/25"
          fill="none"
          preserveAspectRatio="xMaxYMin slice"
        >
          <circle cx="240" cy="0" r="55" stroke="currentColor" strokeWidth="1.25" />
          <circle cx="240" cy="0" r="85" stroke="currentColor" strokeWidth="1.25" />
          <circle cx="240" cy="0" r="115" stroke="currentColor" strokeWidth="1.25" />
          <circle cx="240" cy="0" r="145" stroke="currentColor" strokeWidth="1.25" />
        </svg>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 size-48 rounded-full bg-white/15 blur-3xl"
        />

        <span className="relative z-10 float-right mr-4 mt-3.5 sm:mr-5 sm:mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 text-emerald-700 border border-white/60 dark:bg-emerald-950/75 dark:text-emerald-400 dark:border-emerald-500/20 px-3 py-1 text-[11px] font-semibold backdrop-blur-xs shadow-2xs">
          <span className="size-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
          Active
        </span>
      </div>

      {/* Bottom body — clean matte surface for maximum legibility */}
      <div className="relative px-5 pb-5 sm:px-6 sm:pb-6">
        <div className="relative z-10">
        {/* Overlapping circular avatar in our style */}
        <button
          type="button"
          onClick={onEditClick}
          className="relative group -mt-9 sm:-mt-11 inline-block cursor-pointer bg-transparent border-0 p-0 focus:outline-none"
          title="Click to edit profile"
        >
          <Avatar className="size-18 sm:size-22 rounded-full border-4 border-card shadow-sm transition-transform duration-200 group-hover:scale-105">
            <AvatarImage src={user.avatar} alt={user.name} className="rounded-full object-cover" />
            <AvatarFallback className="rounded-full bg-[#e8efff] text-[#1d44a8] dark:bg-[#132247] dark:text-blue-300 text-xl sm:text-2xl font-extrabold tracking-tight">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="absolute inset-1 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <Camera className="size-4 sm:size-5 text-white" />
          </div>
        </button>

        {/* Mobile layout */}
        <div className="sm:hidden mt-3 space-y-3">
          <h1 className="text-lg font-bold tracking-tight text-foreground leading-snug break-words">
            {schoolLabel}
          </h1>

          <div className="flex items-center gap-2.5 rounded-full bg-muted/60 dark:bg-[#0d1018] border border-slate-200/70 dark:border-zinc-800/80 px-4 py-2.5 text-xs text-muted-foreground min-w-0">
            <Mail className="size-3.5 shrink-0 text-muted-foreground" />
            <span className="truncate">{user.email}</span>
          </div>

          <Button
            onClick={onEditClick}
            className="w-full h-11 rounded-full bg-brand hover:bg-brand/90 text-white text-sm font-semibold gap-1.5 shadow-2xs cursor-pointer"
          >
            <Pencil className="size-3.5" />
            Edit
          </Button>
        </div>

        {/* Desktop layout */}
        <div className="hidden sm:flex mt-3 items-center justify-between gap-6">
          <h1 className="min-w-0 text-xl font-bold tracking-tight text-foreground leading-tight truncate">
            {schoolLabel}
          </h1>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="rounded-full bg-muted/60 dark:bg-[#0d1018] border border-slate-200/70 dark:border-zinc-800/80 px-4 py-2 text-xs text-muted-foreground">
              {user.email}
            </div>
            <Button
              onClick={onEditClick}
              className="h-9 px-5 rounded-full bg-brand hover:bg-brand/90 text-white text-xs font-semibold gap-1.5 shadow-2xs cursor-pointer"
            >
              <Pencil className="size-3.5" />
              Edit
            </Button>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
