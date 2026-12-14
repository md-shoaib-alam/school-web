import { useState, useMemo, useRef, useCallback } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { 
  Search, 
  Building2, 
  Check, 
  ChevronDown, 
  Users, 
  CircleDot, 
  SlidersHorizontal,
  Download,
  Plus,
  X
} from "lucide-react";
import { ROLES, STATUS_OPTIONS, TenantInfo } from "./types";

interface UserFiltersProps {
  search: string;
  onSearchChange: (val: string) => void;
  roleFilter: string;
  onRoleFilterChange: (val: string) => void;
  tenantFilter: string;
  onTenantFilterChange: (val: string) => void;
  statusFilter: string;
  onStatusFilterChange: (val: string) => void;
  tenants: TenantInfo[];
  fetchNextPage?: () => void;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  tenantSearch: string;
  onTenantSearchChange: (val: string) => void;
  totalCount: number;
  startItem: number;
  endItem: number;
  onExport?: () => void;
  onAddUser?: () => void;
}

export function UserFilters({
  search,
  onSearchChange,
  roleFilter,
  onRoleFilterChange,
  tenantFilter,
  onTenantFilterChange,
  statusFilter,
  onStatusFilterChange,
  tenants,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
  tenantSearch,
  onTenantSearchChange,
  totalCount,
  startItem,
  endItem,
  onExport,
  onAddUser,
}: UserFiltersProps) {
  const [open, setOpen] = useState(false);

  const observer = useRef<IntersectionObserver | null>(null);
  const lastTenantElementRef = useCallback((node: HTMLButtonElement | null) => {
    if (isFetchingNextPage) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasNextPage && fetchNextPage) {
        fetchNextPage();
      }
    });
    if (node) observer.current.observe(node);
  }, [isFetchingNextPage, hasNextPage, fetchNextPage]);

  const filteredTenants = useMemo(() => {
    return tenants.filter((t) =>
      t.name.toLowerCase().includes(tenantSearch.toLowerCase()) ||
      t.slug.toLowerCase().includes(tenantSearch.toLowerCase())
    );
  }, [tenants, tenantSearch]);

  const hasActiveFilters = search !== "" || roleFilter !== "all" || tenantFilter !== "all" || statusFilter !== "all";

  const handleResetFilters = () => {
    onSearchChange("");
    onRoleFilterChange("all");
    onTenantFilterChange("all");
    onStatusFilterChange("all");
  };

  return (
    <div className="space-y-2.5">
      {/* Compact Toolbar */}
      <div className="flex flex-col lg:flex-row gap-2 items-stretch lg:items-center justify-between">
        {/* Left: Search + Filters */}
        <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center flex-1 min-w-0">
          <div className="relative flex-1 min-w-[180px] sm:max-w-xs">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search users..."
              className="pl-9 pr-8 h-9 bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 rounded-full text-xs placeholder:text-muted-foreground shadow-2xs"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 sm:flex sm:items-center gap-1.5 sm:gap-2">
            {/* Role Filter */}
            <Select value={roleFilter} onValueChange={onRoleFilterChange}>
              <SelectTrigger className="h-9 w-full sm:w-[125px] rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 text-[11px] sm:text-xs font-medium shadow-2xs px-3 truncate">
                <div className="flex items-center gap-1.5 truncate">
                  <Users className="size-3.5 text-muted-foreground shrink-0 hidden sm:inline" />
                  <SelectValue placeholder="All Roles" />
                </div>
              </SelectTrigger>
              <SelectContent className="rounded-xl text-xs">
                {ROLES.map((r) => (
                  <SelectItem key={r.value} value={r.value} className="text-xs font-medium">
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Tenant/School Filter */}
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={open}
                  className="h-9 w-full sm:w-[140px] rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 text-[11px] sm:text-xs font-medium justify-between shadow-2xs hover:bg-slate-50 px-3 truncate cursor-pointer"
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <Building2 className="size-3.5 text-muted-foreground shrink-0 hidden sm:inline" />
                    <span className="truncate">
                      {tenantFilter === "all" ? "All Schools" : (tenants.find(t => t.id === tenantFilter)?.name || "All Schools")}
                    </span>
                  </div>
                  <ChevronDown className="ml-1 size-3 shrink-0 text-muted-foreground opacity-60" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[calc(100vw-2rem)] sm:w-[280px] max-w-sm p-0 border bg-card shadow-xl rounded-2xl" align="start">
                <div className="flex items-center border-b px-3">
                  <Search className="mr-2 size-3.5 shrink-0 text-muted-foreground" />
                  <Input
                    placeholder="Search schools..."
                    value={tenantSearch}
                    onChange={(e) => onTenantSearchChange(e.target.value)}
                    className="flex h-9 w-full bg-transparent py-2 text-xs outline-none border-none focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground"
                  />
                </div>
                <ScrollArea className="h-56 p-1">
                  <button
                    type="button"
                    onClick={() => {
                      onTenantFilterChange("all");
                      setOpen(false);
                      onTenantSearchChange("");
                    }}
                    className="flex items-center justify-between w-full text-left px-3 py-2 text-xs hover:bg-accent/80 rounded-lg transition-colors cursor-pointer"
                  >
                    <span className="font-semibold text-foreground">All Schools</span>
                    {tenantFilter === "all" && <Check className="size-3.5 text-[#0D9488] shrink-0" />}
                  </button>

                  {filteredTenants.length === 0 ? (
                    <div className="p-3 text-xs text-muted-foreground text-center">No schools found.</div>
                  ) : (
                    filteredTenants.map((t, index) => (
                      <button
                        key={t.id}
                        ref={index === filteredTenants.length - 1 ? lastTenantElementRef : undefined}
                        type="button"
                        onClick={() => {
                          onTenantFilterChange(t.id);
                          setOpen(false);
                        }}
                        className="flex items-center justify-between w-full text-left px-3 py-2 text-xs hover:bg-accent/80 rounded-lg transition-colors cursor-pointer"
                      >
                        <span className="font-medium text-foreground truncate pr-2">{t.name}</span>
                        {tenantFilter === t.id && <Check className="size-3.5 text-[#0D9488] shrink-0" />}
                      </button>
                    ))
                  )}
                </ScrollArea>
              </PopoverContent>
            </Popover>

            {/* Status Filter */}
            <Select value={statusFilter} onValueChange={onStatusFilterChange}>
              <SelectTrigger className="h-9 w-full sm:w-[120px] rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 text-[11px] sm:text-xs font-medium shadow-2xs px-3 truncate">
                <div className="flex items-center gap-1.5 truncate">
                  <CircleDot className="size-3.5 text-muted-foreground shrink-0 hidden sm:inline" />
                  <SelectValue placeholder="All Status" />
                </div>
              </SelectTrigger>
              <SelectContent className="rounded-xl text-xs">
                {STATUS_OPTIONS.map((s) => (
                  <SelectItem key={s.value} value={s.value} className="text-xs font-medium">
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Right: Reset (only when active), Export, Add User */}
        <div className="flex items-center justify-between lg:justify-end gap-2 shrink-0">
          <p className="lg:hidden text-[11px] font-medium text-muted-foreground tabular-nums">
            {totalCount === 0 ? "0" : `${startItem}–${endItem}`} of {totalCount.toLocaleString()}
          </p>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {hasActiveFilters && (
              <Button
                variant="outline"
                onClick={handleResetFilters}
                className="h-9 px-3 rounded-full border-[#0D9488]/30 bg-[#E6F4F1]/70 hover:bg-[#E6F4F1] text-[#0F766E] dark:bg-[#0D9488]/15 dark:text-[#2DD4BF] text-xs font-semibold gap-1.5 shadow-2xs cursor-pointer"
              >
                <SlidersHorizontal className="size-3.5" />
                <span>Reset</span>
              </Button>
            )}

            <Button
              variant="outline"
              onClick={onExport}
              className="h-9 px-3.5 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-[#E6F4F1]/60 hover:text-[#0F766E] text-foreground text-xs font-semibold gap-1.5 shadow-2xs transition-colors cursor-pointer"
            >
              <Download className="size-3.5 text-[#0D9488]" />
              <span className="hidden xs:inline">Export</span>
            </Button>

            <Button
              onClick={onAddUser}
              className="h-9 px-4 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="size-3.5" />
              <span>Add User</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
