import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  ArrowRightLeft,
  Building2,
  Check,
  ExternalLink,
  Plus,
  Search,
  UserMinus,
  X,
} from "lucide-react";
import type { TenantInfo } from "./types";

interface UserSchoolInfoSectionProps {
  tenant: TenantInfo | null;
  isSaving: boolean;
  isSchoolPopoverOpen: boolean;
  setIsSchoolPopoverOpen: (open: boolean) => void;
  schoolSearchQuery: string;
  setSchoolSearchQuery: (value: string) => void;
  filteredTenants: TenantInfo[];
  onRequestSchoolChange: (newTenantId: string | null) => void;
  onViewSchool: () => void;
}

export function UserSchoolInfoSection({
  tenant,
  isSaving,
  isSchoolPopoverOpen,
  setIsSchoolPopoverOpen,
  schoolSearchQuery,
  setSchoolSearchQuery,
  filteredTenants,
  onRequestSchoolChange,
  onViewSchool,
}: UserSchoolInfoSectionProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Building2 className="size-4 text-[#0D9488]" />
          <h3 className="font-bold text-xs sm:text-sm text-foreground">
            School Information
          </h3>
        </div>

        {/* Quick Assign / Change School Popover */}
        <Popover open={isSchoolPopoverOpen} onOpenChange={setIsSchoolPopoverOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              disabled={isSaving}
              className="h-7.5 px-3 rounded-full border-[#0D9488]/30 bg-[#E6F4F1]/60 hover:bg-[#E6F4F1] text-[#0F766E] dark:text-[#2DD4BF] text-xs font-semibold gap-1.5 shadow-2xs cursor-pointer"
            >
              <ArrowRightLeft className="size-3" />
              <span>{tenant ? "Change School" : "Assign"}</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 p-0 rounded-2xl shadow-xl bg-card">
            <div className="p-3 border-b space-y-2">
              <p className="text-xs font-semibold text-foreground">
                {tenant ? "Change User's School" : "Assign User to School"}
              </p>
                <div className="relative">
                  <Search className="size-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    value={schoolSearchQuery}
                    onChange={(e) => setSchoolSearchQuery(e.target.value)}
                    placeholder="Search school name..."
                    className="h-8 pl-8 pr-7 text-xs rounded-full bg-slate-50 dark:bg-zinc-800/40"
                  />
                  {schoolSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setSchoolSearchQuery("")}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <X className="size-3" />
                    </button>
                  )}
                </div>
              </div>

              <div className="max-h-60 overflow-y-auto p-1.5 space-y-1">
                {/* Option: Platform Level / Unassigned (No School) */}
                <button
                  type="button"
                  onClick={() => onRequestSchoolChange(null)}
                  className={`w-full flex items-center justify-between p-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                    !tenant
                      ? "bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] font-semibold"
                      : "hover:bg-accent text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="size-6 rounded-full bg-muted flex items-center justify-center shrink-0">
                      <Building2 className="size-3 text-muted-foreground" />
                    </div>
                    <div className="truncate">
                      <p className="truncate font-medium">Platform Level (No School)</p>
                      <p className="text-[10px] text-muted-foreground">Global Admin / Unassigned</p>
                    </div>
                  </div>
                  {!tenant && <Check className="size-3.5 text-[#0D9488] shrink-0" />}
                </button>

                {filteredTenants.length === 0 ? (
                  <p className="p-4 text-center text-xs text-muted-foreground">No schools found</p>
                ) : (
                  filteredTenants.map((t) => {
                    const isCurrent = tenant?.id === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => onRequestSchoolChange(t.id)}
                        className={`w-full flex items-center justify-between p-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                          isCurrent
                            ? "bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] font-semibold"
                            : "hover:bg-accent text-foreground"
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="size-6 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] flex items-center justify-center shrink-0">
                            <Building2 className="size-3" />
                          </div>
                          <div className="truncate">
                            <p className="truncate font-medium">{t.name}</p>
                            <p className="text-[10px] text-muted-foreground truncate">{t.slug ? `/${t.slug}` : t.id}</p>
                          </div>
                        </div>
                        {isCurrent && <Check className="size-3.5 text-[#0D9488] shrink-0" />}
                      </button>
                    );
                  })
                )}
              </div>
            </PopoverContent>
          </Popover>
      </div>

      <dl className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 divide-y divide-slate-100 dark:divide-zinc-800/80 overflow-hidden shadow-2xs">
        <div className="flex items-center gap-3 px-3.5 py-2.5 text-xs">
          <dt className="w-[100px] shrink-0 font-mono text-[11px] text-slate-500 dark:text-zinc-400">
            school
          </dt>
          <dd className="min-w-0 flex-1 font-mono text-xs font-medium text-foreground truncate">
            {tenant?.name || "Platform Level"}
          </dd>
        </div>
        <div className="flex items-center gap-3 px-3.5 py-2.5 text-xs">
          <dt className="w-[100px] shrink-0 font-mono text-[11px] text-slate-500 dark:text-zinc-400">
            slug
          </dt>
          <dd className="min-w-0 flex-1 font-mono text-xs text-muted-foreground truncate">
            {tenant?.slug ? `/${tenant.slug}` : "—"}
          </dd>
        </div>
        <div className="flex items-center justify-end gap-1.5 px-3.5 py-2.5 bg-slate-50/50 dark:bg-zinc-900/50">
          {tenant ? (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={onViewSchool}
                className="h-7 px-3 rounded-full border-[#0D9488]/30 bg-[#E6F4F1]/60 hover:bg-[#0D9488] hover:text-white text-[#0F766E] dark:text-[#2DD4BF] text-[11px] font-semibold gap-1 transition-colors cursor-pointer"
              >
                <span>View</span>
                <ExternalLink className="size-3" />
              </Button>

              <Button
                variant="outline"
                size="sm"
                disabled={isSaving}
                onClick={() => onRequestSchoolChange(null)}
                className="h-7 px-3 rounded-full border-rose-200 dark:border-rose-900/60 bg-rose-50/50 hover:bg-rose-100/70 text-rose-600 dark:text-rose-400 text-[11px] font-semibold gap-1 cursor-pointer"
                title="Deassign / remove this school"
              >
                <UserMinus className="size-3" />
                <span>Deassign</span>
              </Button>
            </>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsSchoolPopoverOpen(true)}
              className="h-7 px-3 rounded-full border-[#0D9488]/30 bg-[#E6F4F1]/60 hover:bg-[#0D9488] hover:text-white text-[#0F766E] dark:text-[#2DD4BF] text-[11px] font-semibold gap-1 transition-colors cursor-pointer"
            >
              <Plus className="size-3" />
              <span>Assign School</span>
            </Button>
          )}
        </div>
      </dl>
    </div>
  );
}
