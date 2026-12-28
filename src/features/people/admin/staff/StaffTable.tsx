"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Pencil, Trash2, Shield, Phone, Eye, MoreVertical, Mail, Users } from "lucide-react";
import { StaffMember } from "./types";
import { getInitials, roleBadgeStyle } from "./utils";
import { LazyMotion, domMax, m } from "framer-motion";
import { HighlightText } from "@/components/shared/highlight-text";
import { cn } from "@/lib/utils";

const premiumLayoutTransition = {
  type: "spring",
  stiffness: 280,
  damping: 28,
  mass: 0.7
} as const;

interface StaffTableProps {
  staff: StaffMember[];
  /** First paint only: items arrive with a staggered fade instead of the view-switch travel. */
  enter?: boolean;
  onEdit: (member: StaffMember) => void;
  onDelete: (member: StaffMember) => void;
  onView: (member: StaffMember) => void;
  canEdit: boolean;
  canDelete: boolean;
  highlight?: string;
}

export function StaffTable({
  staff,
  enter,
  onEdit,
  onDelete,
  onView,
  canEdit,
  canDelete,
  highlight,
}: StaffTableProps) {
  return (
    <>
      {/* Mobile Card List */}
      <div className="sm:hidden space-y-2.5 mb-4">
        {staff.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs px-6 py-14 text-center">
            <div className="size-12 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5 dark:ring-brand/10 flex items-center justify-center mb-4">
              <Users className="size-5" />
            </div>
            <h3 className="text-sm font-semibold text-foreground tracking-tight">
              No staff members found
            </h3>
            <p className="mt-1 max-w-xs text-xs text-muted-foreground leading-relaxed">
              Add a staff member or try adjusting your search to find existing records.
            </p>
          </div>
        ) : (
          staff.map((member) => (
            <div
              key={member.id}
              id={`staff-mobile-item-${member.id}`}
              onClick={() => onView(member)}
              className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 shadow-2xs active:scale-[0.99] transition-transform cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar className="size-10 shrink-0 border border-brand/15">
                    <AvatarFallback className="bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 text-xs font-bold">
                      {getInitials(member.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-semibold text-sm text-foreground truncate">
                        <HighlightText text={member.name} query={highlight} />
                      </h3>
                      <span
                        className={cn(
                          "size-2 rounded-full shrink-0",
                          member.isActive ? "bg-emerald-500" : "bg-slate-400 dark:bg-zinc-500"
                        )}
                        title={member.isActive ? "Active" : "Inactive"}
                      />
                    </div>
                    {member.email && (
                      <div className="flex items-center gap-1 text-[11px] text-muted-foreground truncate mt-0.5">
                        <Mail className="size-3 shrink-0 text-brand" />
                        <span className="truncate">{member.email}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="size-7 rounded-full text-muted-foreground">
                        <MoreVertical className="size-4" />
                        <span className="sr-only">Open menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44 rounded-2xl">
                      <DropdownMenuItem onClick={() => onView(member)} className="cursor-pointer">
                        <Eye className="mr-2 h-4 w-4" />
                        <span>View Details</span>
                      </DropdownMenuItem>
                      {canEdit && (
                        <DropdownMenuItem onClick={() => onEdit(member)} className="cursor-pointer">
                          <Pencil className="mr-2 h-4 w-4" />
                          <span>Edit Staff</span>
                        </DropdownMenuItem>
                      )}
                      {canDelete && (
                        <DropdownMenuItem
                          onClick={() => onDelete(member)}
                          className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-950/20"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          <span>Move to Trash</span>
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 mt-2.5 pt-2.5 border-t border-slate-100 dark:border-zinc-800/80">
                {member.customRole ? (
                  <Badge
                    variant="outline"
                    className="rounded-full gap-1 shadow-none font-semibold text-[11px] px-2.5 py-0.5"
                    style={roleBadgeStyle(member.customRole.color)}
                  >
                    <Shield className="size-3" />
                    {member.customRole.name}
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="rounded-full text-[11px] font-medium px-2.5 py-0.5 border-0">
                    Standard
                  </Badge>
                )}
                {member.phone && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 px-2.5 py-0.5 text-[11px] font-medium">
                    <Phone className="size-3 text-brand" />
                    {member.phone}
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table View */}
      <Card className="hidden sm:block rounded-2xl py-0 border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden mb-4">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table className="text-left">
              <TableHeader className="bg-slate-50/80 dark:bg-zinc-800/40 text-slate-500 dark:text-zinc-400 uppercase text-[11px] font-semibold tracking-wider">
                <TableRow className="border-slate-100 dark:border-zinc-800 hover:bg-transparent">
                  <TableHead className="px-6 py-3.5">Member</TableHead>
                  <TableHead className="px-6 py-3.5">Contact</TableHead>
                  <TableHead className="px-6 py-3.5 hidden md:table-cell">Role</TableHead>
                  <TableHead className="px-6 py-3.5">Status</TableHead>
                  <TableHead className="px-6 py-3.5 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {staff.length === 0 ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={5} className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <div className="size-14 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5 dark:ring-brand/10 flex items-center justify-center mb-5">
                          <Users className="size-6" />
                        </div>
                        <h3 className="text-base font-semibold text-foreground tracking-tight">
                          No staff members found
                        </h3>
                        <p className="mt-1.5 max-w-sm text-xs sm:text-sm text-muted-foreground leading-relaxed">
                          Add a staff member or try adjusting your search to find existing records.
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  <LazyMotion features={domMax}>
                    {staff.map((member, index) => (
                    <m.tr
                      key={member.id}
                      id={`staff-item-${member.id}`}
                      layoutId={`staff-${member.id}`}
                      initial={enter ? { y: 6 } : undefined}
                      animate={{ y: 0 }}
                      transition={enter ? { ...premiumLayoutTransition, delay: Math.min(index, 10) * 0.03 } : premiumLayoutTransition}
                      data-slot="table-row"
                      className="hover:bg-slate-50/80 dark:hover:bg-zinc-800/40 border-b border-slate-100 dark:border-zinc-800/80 transition-colors cursor-pointer"
                      onClick={() => onView(member)}
                    >
                      <TableCell className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar className="size-9 shrink-0 border border-brand/15">
                            <AvatarFallback className="bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 text-xs font-bold">
                              {getInitials(member.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col min-w-0">
                            <span className="font-semibold text-sm text-foreground truncate">
                              <HighlightText text={member.name} query={highlight} />
                            </span>
                            <span className="text-xs text-muted-foreground truncate">{member.email}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-3.5">
                        <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-zinc-300 font-medium">
                          <Phone className="size-3.5 text-brand shrink-0" />
                          <span>{member.phone || "No phone"}</span>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-3.5 hidden md:table-cell">
                        {member.customRole ? (
                          <Badge
                            variant="outline"
                            className="rounded-full gap-1.5 shadow-none font-semibold text-[11px] px-2.5 py-0.5"
                            style={roleBadgeStyle(member.customRole.color)}
                          >
                            <Shield className="size-3" />
                            {member.customRole.name}
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="rounded-full text-[11px] font-medium px-2.5 py-0.5 border-0">
                            Standard
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="px-6 py-3.5">
                        <Badge
                          variant="outline"
                          className={cn(
                            "rounded-full text-[11px] font-semibold shadow-none px-2.5 py-0.5 gap-1.5",
                            member.isActive
                              ? "bg-[#E6F4F1] text-[#0F766E] border-[#0D9488]/25 dark:bg-[#0D9488]/20 dark:text-[#2DD4BF] dark:border-[#0D9488]/40"
                              : "bg-slate-100 text-slate-600 border-slate-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700"
                          )}
                        >
                          <span className={cn("size-1.5 rounded-full", member.isActive ? "bg-emerald-500" : "bg-slate-400")} />
                          {member.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-6 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                          {/* Desktop Actions (xl and up) */}
                          <div className="hidden xl:flex items-center gap-1.5">
                            <Button
                              size="icon"
                              variant="ghost"
                              className="size-8 rounded-full text-muted-foreground hover:text-brand hover:bg-brand/10 dark:hover:bg-brand/20"
                              onClick={() => onView(member)}
                              title="View Details"
                            >
                              <Eye className="size-3.5" />
                            </Button>
                            {canEdit && (
                              <Button
                                size="icon"
                                variant="ghost"
                                className="size-8 rounded-full text-muted-foreground hover:text-brand hover:bg-brand/10 dark:hover:bg-brand/20"
                                onClick={() => onEdit(member)}
                                title="Edit Staff"
                              >
                                <Pencil className="size-3.5" />
                              </Button>
                            )}
                            {canDelete && (
                              <Button
                                size="icon"
                                variant="ghost"
                                className="size-8 rounded-full text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                                onClick={() => onDelete(member)}
                                title="Move to Trash"
                              >
                                <Trash2 className="size-3.5" />
                              </Button>
                            )}
                          </div>

                          {/* Tablet Actions (sm to xl) */}
                          <div className="xl:hidden">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="size-8 rounded-full">
                                  <MoreVertical className="size-4" />
                                  <span className="sr-only">Open menu</span>
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-44 rounded-2xl">
                                <DropdownMenuItem onClick={() => onView(member)} className="cursor-pointer">
                                  <Eye className="mr-2 h-4 w-4" />
                                  <span>View Details</span>
                                </DropdownMenuItem>
                                {canEdit && (
                                  <DropdownMenuItem onClick={() => onEdit(member)} className="cursor-pointer">
                                    <Pencil className="mr-2 h-4 w-4" />
                                    <span>Edit Staff</span>
                                  </DropdownMenuItem>
                                )}
                                {canDelete && (
                                  <DropdownMenuItem 
                                    onClick={() => onDelete(member)} 
                                    className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-950/20"
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    <span>Move to Trash</span>
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      </TableCell>
                    </m.tr>
                    ))}
                  </LazyMotion>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
