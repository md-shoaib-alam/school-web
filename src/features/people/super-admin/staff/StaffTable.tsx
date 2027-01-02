import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTrigger,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Users,
  Pencil,
  Trash2,
  Mail,
  Phone,
  Shield,
  UserCircle,
  MoreVertical,
  Calendar,
} from "lucide-react";
import { StaffRecord, getInitials, avatarStyle, roleBadgeStyle, StaffViewMode } from "./types";
import { HighlightText } from "@/components/shared/highlight-text";
import { StatusBadge } from "@/components/ui/status-badge";

interface StaffTableProps {
  loading: boolean;
  staffList: StaffRecord[];
  filtered: StaffRecord[];
  canEdit: boolean;
  canDelete: boolean;
  onEdit: (member: StaffRecord) => void;
  onDelete: (id: string) => void;
  deletingId: string | null;
  setDeletingId: (id: string | null) => void;
  viewMode?: StaffViewMode;
  highlight?: string;
}

export function StaffTable({
  loading,
  staffList,
  filtered,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
  deletingId,
  setDeletingId,
  viewMode = "table",
  highlight,
}: StaffTableProps) {
  if (loading) {
    return (
      <Card className="border-none shadow-sm bg-card">
        <CardContent className="p-6 space-y-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-2xl" />
          ))}
        </CardContent>
      </Card>
    );
  }

  if (filtered.length === 0) {
    return (
      <div className="py-24 text-center bg-card rounded-3xl border-2 border-dashed border-border">
        <div className="size-20 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center text-muted-foreground/30">
          <Users className="size-10" />
        </div>
        <h3 className="text-xl font-semibold text-foreground">No staff members found</h3>
        <p className="text-sm font-medium text-muted-foreground mt-2 max-w-[280px] mx-auto leading-relaxed">
          {staffList.length === 0
            ? 'Start building your platform team by clicking "Add Staff" above.'
            : "No staff members match your search criteria. Try a different term."}
        </p>
      </div>
    );
  }

  const renderCard = (member: StaffRecord) => {
    const initials = getInitials(member.name);
    const roleColor = member.platformRole?.color;
    const hasApiColor = !!roleColor;
    const joinDate = member.createdAt
      ? new Date(member.createdAt).toLocaleDateString("en-US", {
          month: "short",
          year: "numeric",
        })
      : null;

    return (
      <div
        key={member.id}
        className="bg-white dark:bg-zinc-900 text-foreground rounded-2xl p-4 sm:p-5 border border-slate-200/90 dark:border-zinc-800 shadow-2xs transition-colors flex flex-col justify-between"
      >
        <div>
          {/* Top Header: Circular Emblem, Title, Sub-handle, More Menu */}
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <Avatar className="size-10 rounded-full shrink-0 overflow-hidden">
                <AvatarFallback
                  className="text-xs font-semibold rounded-full bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400"
                >
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <h3 className="font-bold text-sm text-foreground leading-snug truncate" title={member.name}>
                  <HighlightText text={member.name} query={highlight} />
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5 truncate font-normal">
                  <HighlightText text={member.email} query={highlight} />
                </p>
              </div>
            </div>

            {(canEdit || canDelete) && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="Staff actions"
                    className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-0"
                  >
                    <MoreVertical className="size-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40 rounded-2xl p-1.5 shadow-lg">
                  {canEdit && (
                    <DropdownMenuItem onClick={() => onEdit(member)} className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium cursor-pointer">
                      <Pencil className="size-4 text-brand dark:text-blue-400" />
                      Edit Staff
                    </DropdownMenuItem>
                  )}
                  {canDelete && (
                    <>
                      <DropdownMenuSeparator className="my-1" />
                      <DropdownMenuItem
                        className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium text-rose-600 dark:text-rose-400 focus:text-rose-600 dark:focus:text-rose-400 focus:bg-rose-50 dark:focus:bg-rose-950/40 cursor-pointer"
                        onClick={() => setDeletingId(member.id)}
                      >
                        <Trash2 className="size-4" />
                        Delete
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          {/* Badges: Role & Status */}
          <div className="flex flex-wrap items-center gap-2 mt-3.5">
            {member.platformRole ? (
              <Badge
                variant="outline"
                className="font-medium text-xs gap-1.5 h-6 px-2.5 rounded-full"
                style={roleBadgeStyle(member.platformRole.color)}
              >
                <Shield className="size-2.5" />
                <HighlightText text={member.platformRole.name} query={highlight} />
              </Badge>
            ) : (
              <Badge
                variant="outline"
                className="font-medium text-xs gap-1.5 h-6 px-2.5 rounded-full text-muted-foreground border-border/80"
              >
                <UserCircle className="size-2.5" />
                No Role
              </Badge>
            )}
            <StatusBadge tone={member.isActive ? "positive" : "negative"}>
              {member.isActive ? "Active" : "Inactive"}
            </StatusBadge>
          </div>

          {/* Info Box: Phone & Joining info */}
          <div className="grid grid-cols-2 gap-2 mt-3.5">
            <div className="bg-slate-50/70 dark:bg-zinc-800/40 border border-slate-200/70 dark:border-zinc-800 rounded-xl p-2.5 flex items-center gap-2 min-w-0">
              <Phone className="size-3.5 text-muted-foreground shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-foreground leading-tight truncate tabular-nums">
                  {member.phone ? <HighlightText text={member.phone} query={highlight} /> : "Not Set"}
                </p>
                <p className="text-[10px] text-muted-foreground font-normal truncate mt-0.5">
                  Contact Phone
                </p>
              </div>
            </div>

            <div className="bg-slate-50/70 dark:bg-zinc-800/40 border border-slate-200/70 dark:border-zinc-800 rounded-xl p-2.5 flex items-center gap-2 min-w-0">
              <Calendar className="size-3.5 text-muted-foreground shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-foreground leading-tight truncate tabular-nums">
                  {joinDate || "Member"}
                </p>
                <p className="text-[10px] text-muted-foreground font-normal truncate mt-0.5">
                  Staff Access
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-zinc-800">
          {canEdit && (
            <Button
              variant="ghost"
              className="w-full h-9 rounded-full border border-brand/25 bg-brand/10 hover:bg-brand/15 hover:text-brand dark:hover:text-blue-200 text-brand dark:text-blue-300 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              onClick={() => onEdit(member)}
            >
              <Pencil className="size-3.5" />
              <span>Edit Staff Details</span>
            </Button>
          )}
        </div>

        {/* Delete confirmation dialog */}
        {canDelete && (
          <AlertDialog
            open={deletingId === member.id}
            onOpenChange={(open) => {
              if (!open) setDeletingId(null);
            }}
          >
            <AlertDialogContent className="rounded-3xl sm:max-w-lg">
              <AlertDialogHeader>
                <AlertDialogTitle className="font-semibold text-xl">
                  Delete Staff Member
                </AlertDialogTitle>
                <AlertDialogDescription className="font-medium text-sm">
                  Are you sure you want to permanently delete{" "}
                  <span className="font-semibold text-foreground">{member.name}</span>?
                  This action cannot be undone and will revoke all access immediately.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="gap-2">
                <AlertDialogCancel className="rounded-xl font-medium border-2">
                  Keep Member
                </AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-xl font-medium"
                  onClick={() => onDelete(member.id)}
                >
                  Confirm Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Mobile View: Always Grid */}
      <div className="grid grid-cols-1 gap-3 sm:hidden">
        {filtered.map((member) => renderCard(member))}
      </div>

      {/* Desktop View: Grid or Table based on viewMode */}
      {viewMode === "grid" ? (
        <div className="hidden sm:grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((member) => renderCard(member))}
        </div>
      ) : (
        <Card className="hidden sm:block py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 shadow-2xs bg-white dark:bg-zinc-900 overflow-hidden">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-transparent">
                <TableRow className="border-b border-slate-100 dark:border-zinc-800 hover:bg-transparent">
                  <TableHead className="h-12 min-w-[220px] text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 pl-5 whitespace-nowrap">Member</TableHead>
                  <TableHead className="hidden sm:table-cell h-12 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 whitespace-nowrap">Contact Info</TableHead>
                  <TableHead className="hidden lg:table-cell h-12 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 whitespace-nowrap">Platform Role</TableHead>
                  <TableHead className="h-12 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 whitespace-nowrap">Status</TableHead>
                  {(canEdit || canDelete) && (
                    <TableHead className="h-12 w-[100px] text-right text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 pr-5 whitespace-nowrap">Actions</TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((member) => {
                  const initials = getInitials(member.name);

                  return (
                    <TableRow
                      key={member.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/40 transition-colors border-b border-slate-100 dark:border-zinc-800/80 last:border-none"
                    >
                      <TableCell className="pl-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar className="size-8 shrink-0 rounded-full">
                            <AvatarFallback
                              className="text-[11px] font-semibold rounded-full bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400"
                            >
                              {initials}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-medium text-sm text-foreground truncate">
                                <HighlightText text={member.name} query={highlight} />
                              </p>
                            </div>
                            <p className="text-xs text-muted-foreground font-medium truncate sm:hidden">
                              <HighlightText text={member.email} query={highlight} />
                            </p>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell className="hidden sm:table-cell py-3.5">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <Mail className="size-3 text-muted-foreground shrink-0" />
                            <span className="text-xs text-foreground truncate">
                              <HighlightText text={member.email} query={highlight} />
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 min-w-0 text-muted-foreground">
                            <Phone className="size-3 shrink-0" />
                            <span className="text-xs truncate tabular-nums">
                              {member.phone ? <HighlightText text={member.phone} query={highlight} /> : "\u2013"}
                            </span>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell className="hidden lg:table-cell py-3.5">
                        {member.platformRole ? (
                          <Badge
                            variant="outline"
                            className="rounded-full font-medium text-xs gap-1.5 h-6 px-2.5"
                            style={roleBadgeStyle(member.platformRole.color)}
                          >
                            <Shield className="size-2.5" />
                            <HighlightText text={member.platformRole.name} query={highlight} />
                          </Badge>
                        ) : (
                          <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 opacity-60">
                            <UserCircle className="size-3.5" />
                            No Role Assigned
                          </span>
                        )}
                      </TableCell>

                      <TableCell className="py-3.5">
                        <StatusBadge tone={member.isActive ? "positive" : "negative"}>
                          {member.isActive ? "Active" : "Inactive"}
                        </StatusBadge>
                      </TableCell>

                      {(canEdit || canDelete) && (
                        <TableCell className="text-right pr-5 py-3.5">
                          <div className="flex items-center justify-end gap-1">
                            {canEdit && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-8 rounded-full text-muted-foreground hover:text-brand dark:hover:text-blue-400 hover:bg-brand/10 cursor-pointer"
                                onClick={() => onEdit(member)}
                              >
                                <Pencil className="size-3.5" />
                              </Button>
                            )}
                            {canDelete && (
                              <AlertDialog
                                open={deletingId === member.id}
                                onOpenChange={(open) => {
                                  if (!open) setDeletingId(null);
                                }}
                              >
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="size-8 rounded-full text-muted-foreground hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                                    onClick={() => setDeletingId(member.id)}
                                  >
                                    <Trash2 className="size-3.5" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent className="rounded-3xl">
                                  <AlertDialogHeader>
                                    <AlertDialogTitle className="font-bold text-lg">
                                      Delete Staff Member
                                    </AlertDialogTitle>
                                    <AlertDialogDescription className="text-sm">
                                      Are you sure you want to permanently delete{" "}
                                      <span className="font-semibold text-foreground">{member.name}</span>?
                                      This action cannot be undone and will revoke all access immediately.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter className="gap-2">
                                    <AlertDialogCancel className="rounded-full font-semibold">
                                      Cancel
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                      className="rounded-full bg-rose-600 hover:bg-rose-700 text-white font-semibold"
                                      onClick={() => onDelete(member.id)}
                                    >
                                      Delete
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            )}
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

            {!loading && filtered.length > 0 && (
              <div className="px-5 py-3 border-t border-slate-100 dark:border-zinc-800">
                <p className="text-xs font-medium text-muted-foreground tabular-nums">
                  {filtered.length} {filtered.length === 1 ? "staff member" : "staff members"}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Grid footer count (when in grid view on desktop or mobile) */}
      {!loading && filtered.length > 0 && viewMode === "grid" && (
        <div className="hidden sm:block py-2 text-center">
          <p className="text-xs font-medium text-muted-foreground tabular-nums">
            {filtered.length} {filtered.length === 1 ? "staff member" : "staff members"}
          </p>
        </div>
      )}

      {/* Mobile footer count */}
      {!loading && filtered.length > 0 && (
        <div className="sm:hidden py-2 text-center">
          <p className="text-xs font-medium text-muted-foreground tabular-nums">
            {filtered.length} {filtered.length === 1 ? "staff member" : "staff members"}
          </p>
        </div>
      )}
    </div>
  );
}
