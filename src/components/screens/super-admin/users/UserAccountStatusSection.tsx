import { Button } from "@/components/ui/button";
import { Calendar, Clock, Loader2, Power, Shield } from "lucide-react";
import { formatDateShort } from "./user-detail-sheet-model";

interface UserAccountStatusSectionProps {
  isActive: boolean;
  createdAt: string;
  toggling: boolean;
  formatDateTime: (val: string) => string;
  setConfirmStatusDialogOpen: (open: boolean) => void;
}

export function UserAccountStatusSection({
  isActive,
  createdAt,
  toggling,
  formatDateTime,
  setConfirmStatusDialogOpen,
}: UserAccountStatusSectionProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="size-4 text-[#0D9488]" />
          <h3 className="font-bold text-xs sm:text-sm text-foreground">
            Account Status
          </h3>
        </div>

        <Button
          variant="outline"
          size="sm"
          disabled={toggling}
          onClick={() => setConfirmStatusDialogOpen(true)}
          className={`h-7.5 px-3 rounded-full text-[11px] font-semibold gap-1.5 transition-colors cursor-pointer shrink-0 ${
            isActive
              ? "border-rose-200 dark:border-rose-900/50 bg-rose-50/60 hover:bg-rose-100/80 text-rose-600 dark:text-rose-400"
              : "border-[#0D9488]/30 bg-[#E6F4F1]/60 hover:bg-[#0D9488] hover:text-white text-[#0F766E] dark:text-[#2DD4BF]"
          }`}
        >
          {toggling ? (
            <Loader2 className="size-3 animate-spin" />
          ) : (
            <Power className="size-3" />
          )}
          <span>{isActive ? "Deactivate" : "Activate"}</span>
        </Button>
      </div>

      <dl className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 divide-y divide-slate-100 dark:divide-zinc-800/80 overflow-hidden shadow-2xs">
        <div className="flex items-center gap-3 px-3.5 py-2.5 text-xs">
          <dt className="w-[100px] shrink-0 font-mono text-[11px] text-slate-500 dark:text-zinc-400">
            status
          </dt>
          <dd className="min-w-0 flex-1">
            {isActive ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200/70">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                Active
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200/70">
                <Clock className="size-3 text-amber-500" />
                Inactive
              </span>
            )}
          </dd>
        </div>

        <div className="flex items-center gap-3 px-3.5 py-2.5 text-xs">
          <dt className="w-[100px] shrink-0 font-mono text-[11px] text-slate-500 dark:text-zinc-400">
            joined
          </dt>
          <dd className="min-w-0 flex-1 font-mono text-xs text-foreground flex items-center gap-1.5">
            <Calendar className="size-3 text-muted-foreground shrink-0" />
            <span>{formatDateShort(createdAt)}</span>
          </dd>
        </div>

        <div className="flex items-center gap-3 px-3.5 py-2.5 text-xs">
          <dt className="w-[100px] shrink-0 font-mono text-[11px] text-slate-500 dark:text-zinc-400">
            last_login
          </dt>
          <dd className="min-w-0 flex-1 font-mono text-xs text-foreground flex items-center gap-1.5">
            <Clock className="size-3 text-muted-foreground shrink-0" />
            <span>{formatDateTime(createdAt)}</span>
          </dd>
        </div>
      </dl>
    </div>
  );
}
