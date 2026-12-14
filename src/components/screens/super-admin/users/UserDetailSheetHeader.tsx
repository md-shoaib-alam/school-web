import { Clock, UserRound, X } from "lucide-react";
import type { RoleConfigEntry } from "./user-detail-sheet-model";

interface UserDetailSheetHeaderProps {
  initials: string;
  name: string;
  isActive: boolean;
  roleConf: RoleConfigEntry;
  onOpenChange: (open: boolean) => void;
}

export function UserDetailSheetHeader({
  initials,
  name,
  isActive,
  roleConf,
  onOpenChange,
}: UserDetailSheetHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-4 border-b border-slate-100 dark:border-zinc-800 shrink-0">
      <div className="flex items-center gap-3.5 min-w-0">
        <div className="size-14 sm:size-16 rounded-full bg-gradient-to-tr from-[#0F766E] to-[#0D9488] text-white font-bold text-lg sm:text-xl flex items-center justify-center shadow-sm shrink-0">
          {initials}
        </div>

        <div className="space-y-1 min-w-0">
          <h2 className="text-base sm:text-lg font-bold text-foreground leading-tight truncate">
            {name}
          </h2>
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground font-medium">
            <UserRound className="size-3 text-muted-foreground shrink-0" />
            <span>{roleConf.label} Account</span>
          </div>

          <div className="flex items-center gap-1.5 pt-0.5 flex-wrap">
            {isActive ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-800/60">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                Active
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200/70 dark:border-rose-800/60">
                <Clock className="size-3 text-rose-500" />
                Inactive
              </span>
            )}

            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${roleConf.bg} ${roleConf.color}`}
            >
              {roleConf.icon}
              {roleConf.label}
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onOpenChange(false)}
        aria-label="Close"
        className="size-8 rounded-full border border-slate-200/80 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-100 dark:hover:bg-zinc-800 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors shrink-0 cursor-pointer"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
