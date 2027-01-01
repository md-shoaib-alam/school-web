import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Building2,
  Eye,
  MoreVertical,
  Power,
  Users
} from "lucide-react";
import { DataTablePagination } from "@/components/ui/data-table-pagination";
import { HighlightText } from "@/components/ui/highlight-text";
import { PlatformUser, ROLE_CONFIG } from "./types";
import { CopyGlyph } from "@/components/ui/copy-button";
import { copyToClipboard } from "@/lib/clipboard";
import { toast } from "sonner";

interface UserTableProps {
  loading: boolean;
  users: PlatformUser[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
  pageSize?: number;
  onPageSizeChange?: (size: number) => void;
  onPageChange: (page: number) => void;
  onUserClick: (user: PlatformUser) => void;
  onToggleStatus?: (userId: string, currentActive: boolean) => void;
  formatDate: (val: string) => string;
  highlight?: string;
}

const AVATAR_BG = "bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400";

export function UserTable({
  loading,
  users,
  totalCount,
  currentPage,
  totalPages,
  pageSize = 10,
  onPageSizeChange,
  onPageChange,
  onUserClick,
  onToggleStatus,
  formatDate,
  highlight,
}: UserTableProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(users.map((u) => u.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleToggleRow = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedIds(next);
  };

  const isAllSelected = users.length > 0 && users.every((u) => selectedIds.has(u.id));

  const commonClasses = "text-xs font-semibold text-muted-foreground py-3.5";
  const cellClasses = "py-3 text-xs font-medium text-foreground";

  if (loading) {
    return (
      <div className="rounded-2xl border  bg-card shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted border-b ">
                <TableHead className="w-10 py-3.5 pl-4">
                  <Skeleton className="size-3.5 rounded-sm" />
                </TableHead>
                <TableHead className="w-12 text-xs font-semibold text-muted-foreground py-3.5">#</TableHead>
                <TableHead className={commonClasses}>Name</TableHead>
                <TableHead className={commonClasses}>Email</TableHead>
                <TableHead className={commonClasses}>Role</TableHead>
                <TableHead className={commonClasses}>School</TableHead>
                <TableHead className={commonClasses}>Status</TableHead>
                <TableHead className={commonClasses}>Joined</TableHead>
                <TableHead className={`${commonClasses} text-right pr-4`}>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...Array(8)].map((_, i) => (
                <TableRow key={i} className="border-b  last:border-none">
                  <TableCell className="w-10 py-3.5 pl-4">
                    <Skeleton className="size-3.5 rounded-sm" />
                  </TableCell>
                  <TableCell className="w-12 py-3.5">
                    <Skeleton className="h-4 w-4 rounded-sm" />
                  </TableCell>
                  <TableCell className="py-3.5">
                    <div className="flex items-center gap-2.5">
                      <Skeleton className="size-7 rounded-full shrink-0" />
                      <Skeleton className="h-4 w-32 rounded-md" />
                    </div>
                  </TableCell>
                  <TableCell className="py-3.5">
                    <Skeleton className="h-4 w-40 rounded-md" />
                  </TableCell>
                  <TableCell className="py-3.5">
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </TableCell>
                  <TableCell className="py-3.5">
                    <Skeleton className="h-4 w-28 rounded-md" />
                  </TableCell>
                  <TableCell className="py-3.5">
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </TableCell>
                  <TableCell className="py-3.5">
                    <Skeleton className="h-4 w-20 rounded-md" />
                  </TableCell>
                  <TableCell className="pr-4 py-3.5 text-right">
                    <Skeleton className="size-7 rounded-lg ml-auto" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-transparent">
            <TableRow className="hover:bg-transparent border-b border-slate-100 dark:border-zinc-800">
              <TableHead className="h-12 w-11 pl-4">
                <Checkbox
                  checked={isAllSelected}
                  onCheckedChange={(checked) => handleSelectAll(checked === true)}
                  aria-label="Select all"
                />
              </TableHead>
              <TableHead className="h-12 w-12 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 whitespace-nowrap">#</TableHead>
              <TableHead className="h-12 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 whitespace-nowrap">Name</TableHead>
              <TableHead className="h-12 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 whitespace-nowrap">Email</TableHead>
              <TableHead className="h-12 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 whitespace-nowrap">Role</TableHead>
              <TableHead className="h-12 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 whitespace-nowrap">School</TableHead>
              <TableHead className="h-12 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 whitespace-nowrap">Status</TableHead>
              <TableHead className="h-12 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 whitespace-nowrap">Joined</TableHead>
              <TableHead className="h-12 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 text-right pr-5 whitespace-nowrap">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={9} className="text-center py-16 text-muted-foreground">
                  <div className="size-14 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5 dark:ring-brand/10 flex items-center justify-center mx-auto mb-5">
                    <Users className="size-6" />
                  </div>
                  <p className="text-sm font-semibold text-foreground">No users found</p>
                  <p className="text-xs text-muted-foreground mt-1">Try adjusting your filters or search terms.</p>
                </TableCell>
              </TableRow>
            ) : (
              users.map((user, idx) => {
                const roleConf = ROLE_CONFIG[user.role as keyof typeof ROLE_CONFIG] ?? ROLE_CONFIG.student;
                const initials = (user.name || "U")
                  .split(" ")
                  .map((n) => n[0] || "")
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();
                const isSelected = selectedIds.has(user.id);
                const rowNum = (currentPage - 1) * pageSize + idx + 1;

                return (
                  <TableRow
                    key={user.id}
                    className={`border-b border-slate-100 dark:border-zinc-800/80 last:border-none hover:bg-slate-50/70 dark:hover:bg-zinc-800/40 transition-colors cursor-pointer ${
                      isSelected ? "bg-brand/5 dark:bg-brand/10" : ""
                    }`}
                    onClick={() => onUserClick(user)}
                  >
                    {/* Checkbox */}
                    <TableCell className="w-11 py-3.5 pl-4" onClick={(e) => e.stopPropagation()}>
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => handleToggleRow(user.id)}
                        aria-label={`Select ${user.name}`}
                      />
                    </TableCell>

                    {/* Row # */}
                    <TableCell className="w-12 py-3.5 text-xs font-medium text-muted-foreground tabular-nums">
                      {rowNum}
                    </TableCell>

                    {/* Name + Avatar */}
                    <TableCell className={cellClasses}>
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`size-8 rounded-full flex items-center justify-center font-semibold text-[11px] shrink-0 ${AVATAR_BG}`}
                        >
                          {initials}
                        </div>
                        <span className="font-medium text-sm text-foreground truncate max-w-[160px]">
                          <HighlightText text={user.name} query={highlight} />
                        </span>
                      </div>
                    </TableCell>

                    {/* Email */}
                    <TableCell className="py-3 text-xs text-muted-foreground font-normal">
                      <HighlightText text={user.email} query={highlight} />
                    </TableCell>

                    {/* Role */}
                    <TableCell className="py-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${roleConf.bg} ${roleConf.color}`}
                      >
                        {roleConf.icon}
                        {roleConf.label}
                      </span>
                    </TableCell>

                    {/* School */}
                    <TableCell className="py-3">
                      <div className="flex items-center gap-1.5 text-foreground text-xs font-medium">
                        <Building2 className="size-3.5 text-muted-foreground shrink-0" />
                        <span className="truncate max-w-[160px]">
                          {user.tenant?.name ? (
                            <HighlightText text={user.tenant.name} query={highlight} />
                          ) : (
                            "–"
                          )}
                        </span>
                      </div>
                    </TableCell>

                    {/* Status */}
                    <TableCell className="py-3">
                      {user.isActive ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900/50">
                          <span className="size-1.5 rounded-full bg-emerald-500 shrink-0" />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-rose-50 text-rose-700 border border-rose-200/60 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900/50">
                          <span className="size-1.5 rounded-full bg-rose-500 shrink-0" />
                          Inactive
                        </span>
                      )}
                    </TableCell>

                    {/* Joined */}
                    <TableCell className="py-3 text-xs text-muted-foreground whitespace-nowrap">
                      {formatDate(user.createdAt)}
                    </TableCell>

                    {/* Actions Menu */}
                    <TableCell className="py-3.5 text-right pr-5" onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            aria-label="User actions"
                            className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-0"
                          >
                            <MoreVertical className="size-4" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-44 rounded-2xl p-1.5 shadow-lg">
                          <DropdownMenuItem
                            onClick={() => onUserClick(user)}
                            className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium cursor-pointer"
                          >
                            <Eye className="size-4 text-brand dark:text-blue-400" />
                            View Profile
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              void copyToClipboard(user.email).then((ok) =>
                                ok
                                  ? toast.success("Email copied to clipboard")
                                  : toast.error("Couldn't copy — select the text and copy it manually"),
                              );
                            }}
                            className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium cursor-pointer"
                          >
                            <CopyGlyph className="size-4 text-muted-foreground" />
                            Copy Email
                          </DropdownMenuItem>
                          {onToggleStatus && (
                            <>
                              <DropdownMenuSeparator className="my-1" />
                              <DropdownMenuItem
                                onClick={() => onToggleStatus(user.id, user.isActive)}
                                className={`rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium cursor-pointer ${
                                  user.isActive
                                    ? "text-amber-600 dark:text-amber-400 focus:text-amber-600 dark:focus:text-amber-400"
                                    : "text-emerald-600 dark:text-emerald-400 focus:text-emerald-600 dark:focus:text-emerald-400"
                                }`}
                              >
                                <Power className="size-4" />
                                {user.isActive ? "Deactivate User" : "Activate User"}
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Unified Pagination Footer */}
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3 border-t border-slate-100 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium shrink-0">
            <span className="hidden sm:inline">Rows per page</span>
            <span className="sm:hidden text-[11px]">Rows:</span>
            {onPageSizeChange ? (
              <Select
                value={String(pageSize)}
                onValueChange={(v) => onPageSizeChange(Number(v))}
              >
                <SelectTrigger className="h-8 w-16 rounded-full border-slate-200 dark:border-zinc-700 text-xs font-semibold bg-background px-2.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl text-xs">
                  <SelectItem value="10" className="text-xs">10</SelectItem>
                  <SelectItem value="25" className="text-xs">25</SelectItem>
                  <SelectItem value="50" className="text-xs">50</SelectItem>
                  <SelectItem value="100" className="text-xs">100</SelectItem>
                </SelectContent>
              </Select>
            ) : (
              <span className="font-semibold text-foreground">{pageSize}</span>
            )}
          </div>

          <DataTablePagination
            page={currentPage}
            totalPages={totalPages}
            onPageChange={onPageChange}
          />
        </div>
      )}
    </div>
  );
}
