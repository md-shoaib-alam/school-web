import { Search, Plus, ShieldCheck, LayoutGrid, List, Users, UserCheck, UserX, Clock, ChevronDown, ChevronUp, BarChart3, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AdminViewMode, AdminRecord, formatDate } from "./types";
import { useState } from "react";

interface AdminHeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  onAddClick: () => void;
  viewMode: AdminViewMode;
  onViewModeChange: (mode: AdminViewMode) => void;
  admins: AdminRecord[];
}

export function AdminHeader({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onAddClick,
  viewMode,
  onViewModeChange,
  admins,
}: AdminHeaderProps) {
  const [showStatsOnMobile, setShowStatsOnMobile] = useState(false);

  const totalAdmins = admins.length;
  const activeAdmins = admins.filter((a) => a.isActive).length;
  const inactiveAdmins = admins.filter((a) => !a.isActive).length;
  const latestAdmin = admins.length > 0 ? admins[admins.length - 1] : null;

  return (
    <div className="space-y-4">
      {/* Compact Pill Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs">
          <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF]">
            <ShieldCheck className="size-3.5" />
          </span>
          <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap">
            Manage Admins
          </h1>
          <span className="inline-flex items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] px-2 py-0.5 text-[10.5px] font-semibold tabular-nums leading-none">
            {totalAdmins}
          </span>
        </div>
      </div>

      {/* Mobile Toggle Button for Stats */}
      <div className="block sm:hidden">
        <button
          type="button"
          onClick={() => setShowStatsOnMobile((prev) => !prev)}
          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-border bg-card hover:bg-muted/40 text-xs font-semibold text-foreground transition-all shadow-2xs cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <div className="size-7 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-200/50 dark:border-blue-800/40">
              <BarChart3 className="size-3.5" />
            </div>
            <span className="font-semibold text-xs">Admin Overview Stats ({totalAdmins} Total)</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
            <span>{showStatsOnMobile ? "Hide" : "Show"}</span>
            {showStatsOnMobile ? (
              <ChevronUp className="size-3.5 text-muted-foreground" />
            ) : (
              <ChevronDown className="size-3.5 text-muted-foreground" />
            )}
          </div>
        </button>
      </div>

      {/* 4 Metric Stats Cards */}
      <div className={`${showStatsOnMobile ? "grid" : "hidden"} sm:grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4`}>
        {/* Total Admins */}
        <div className="relative overflow-hidden rounded-xl border border-border bg-card p-3.5 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center gap-2">
            <div className="size-7 rounded-lg flex items-center justify-center shrink-0 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
              <Users className="size-3.5" />
            </div>
            <span className="text-xs font-medium text-muted-foreground truncate">
              Total Admins
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 mt-2.5">
            <span className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              {totalAdmins}
            </span>
          </div>
          <p className="text-[10px] sm:text-xs text-muted-foreground mt-1 truncate">
            Platform administrators
          </p>
        </div>

        {/* Active Admins */}
        <div className="relative overflow-hidden rounded-xl border border-border bg-card p-3.5 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center gap-2">
            <div className="size-7 rounded-lg flex items-center justify-center shrink-0 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
              <UserCheck className="size-3.5" />
            </div>
            <span className="text-xs font-medium text-muted-foreground truncate">
              Active Admins
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 mt-2.5">
            <span className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              {activeAdmins}
            </span>
          </div>
          <p className="text-[10px] sm:text-xs text-muted-foreground mt-1 truncate">
            Currently active
          </p>
        </div>

        {/* Inactive Admins */}
        <div className="relative overflow-hidden rounded-xl border border-border bg-card p-3.5 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center gap-2">
            <div className="size-7 rounded-lg flex items-center justify-center shrink-0 bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400">
              <UserX className="size-3.5" />
            </div>
            <span className="text-xs font-medium text-muted-foreground truncate">
              Inactive Admins
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 mt-2.5">
            <span className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              {inactiveAdmins}
            </span>
          </div>
          <p className="text-[10px] sm:text-xs text-muted-foreground mt-1 truncate">
            Currently suspended
          </p>
        </div>

        {/* Last Created */}
        <div className="relative overflow-hidden rounded-xl border border-border bg-card p-3.5 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center gap-2">
            <div className="size-7 rounded-lg flex items-center justify-center shrink-0 bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400">
              <Clock className="size-3.5" />
            </div>
            <span className="text-xs font-medium text-muted-foreground truncate">
              Last Created
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 mt-2.5">
            <span className="text-sm sm:text-base font-bold tracking-tight text-foreground truncate">
              {latestAdmin ? formatDate(latestAdmin.createdAt) : "None"}
            </span>
          </div>
          <p className="text-[10px] sm:text-xs text-muted-foreground mt-1 truncate">
            Most recent admin
          </p>
        </div>
      </div>

      {/* Search, Filter, View Mode, and Add Button Toolbar */}
      <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center justify-between">
        <div className="relative flex-1 group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground opacity-50 group-focus-within:opacity-100 transition-opacity" />
          <Input
            placeholder="Search admins by name or email..."
            className="pl-9 pr-8 h-9 text-xs rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 placeholder:text-muted-foreground shadow-2xs"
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

        <div className="flex items-center gap-2">
          {/* Status Filter */}
          <Select value={statusFilter} onValueChange={onStatusFilterChange}>
            <SelectTrigger className="w-full sm:w-[130px] h-9 text-xs rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 shadow-2xs">
              <div className="flex items-center gap-1.5">
                <span className={`size-1.5 rounded-full ${statusFilter === "inactive" ? "bg-rose-500" : "bg-emerald-500"}`} />
                <SelectValue placeholder="All Status" />
              </div>
            </SelectTrigger>
            <SelectContent className="text-xs">
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>

          {/* View Mode Toggle (Desktop only) */}
          <div className="hidden sm:flex items-center bg-slate-100/90 dark:bg-zinc-800/80 border border-slate-200/70 dark:border-zinc-700/70 p-0.5 rounded-full h-9 shrink-0">
            <Button
              variant="ghost"
              size="icon"
              className={`size-7.5 rounded-full transition-colors cursor-pointer ${
                viewMode === "grid"
                  ? "bg-white dark:bg-zinc-900 text-[#0F766E] dark:text-[#2DD4BF] shadow-2xs font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => onViewModeChange("grid")}
              title="Grid View"
            >
              <LayoutGrid className="size-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className={`size-7.5 rounded-full transition-colors cursor-pointer ${
                viewMode === "table"
                  ? "bg-white dark:bg-zinc-900 text-[#0F766E] dark:text-[#2DD4BF] shadow-2xs font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => onViewModeChange("table")}
              title="List View"
            >
              <List className="size-3.5" />
            </Button>
          </div>

          <Button
            className="h-9 px-4 text-xs font-semibold rounded-full shrink-0 gap-1.5 cursor-pointer bg-[#0D9488] hover:bg-[#0F766E] text-white shadow-xs"
            onClick={onAddClick}
          >
            <Plus className="size-3.5" />
            <span>Add Admin</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

