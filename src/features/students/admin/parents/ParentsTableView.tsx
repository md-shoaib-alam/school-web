"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2, Link as LinkIcon, Eye, MoreVertical, Mail, Briefcase, Users } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { HighlightText } from "@/components/shared/highlight-text";
import { LazyMotion, domMax, m } from "framer-motion";
import type { ParentInfo } from "./types";

const premiumLayoutTransition = {
  type: "spring",
  stiffness: 280,
  damping: 28,
  mass: 0.7
} as const;

interface ParentsTableViewProps {
  parents: ParentInfo[];
  /** First paint only: items arrive with a staggered fade instead of the view-switch travel. */
  enter?: boolean;
  onEdit: (p: ParentInfo) => void;
  onDelete: (id: string) => void;
  onLinkOpen: (p: ParentInfo) => void;
  onView: (p: ParentInfo) => void;
  highlight?: string;
}

function MoveToTrashDialog({
  parentName,
  onConfirm,
  trigger,
}: {
  parentName: string;
  onConfirm: () => void;
  trigger: React.ReactNode;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent className="rounded-3xl">
        <AlertDialogHeader>
          <AlertDialogTitle>Move Parent to Trash</AlertDialogTitle>
          <AlertDialogDescription>
            This will move <strong>{parentName}</strong> to Trash. They can be restored within 30 days before permanent deletion.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="rounded-full" onClick={(e) => e.stopPropagation()}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.stopPropagation();
              onConfirm();
            }}
            className="rounded-full bg-red-600 hover:bg-red-700 text-white"
          >
            Move to Trash
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function ParentsTableView({
  parents,
  enter,
  onEdit,
  onDelete,
  onLinkOpen,
  onView,
  highlight,
}: ParentsTableViewProps) {
  return (
    <>
      {/* Mobile Card List */}
      <div className="sm:hidden space-y-2.5 mb-4">
        {parents.map((parent) => {
          const initials = parent.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
          return (
            <div
              key={parent.id}
              id={`parent-mobile-item-${parent.id}`}
              onClick={() => onView(parent)}
              className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 shadow-2xs active:scale-[0.99] transition-transform cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar className="size-10 shrink-0 border border-[#0D9488]/15">
                    {parent.avatar && <AvatarImage src={parent.avatar} alt={parent.name} className="object-cover" />}
                    <AvatarFallback className="bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] text-xs font-bold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-sm text-foreground truncate">
                      <HighlightText text={parent.name} query={highlight} />
                    </h3>
                    {parent.email && (
                      <div className="flex items-center gap-1 text-[11px] text-muted-foreground truncate mt-0.5">
                        <Mail className="size-3 shrink-0 text-[#0D9488]" />
                        <span className="truncate">{parent.email}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 px-2.5 rounded-full text-[11px] font-medium border-[#0D9488]/30 text-[#0D9488] hover:bg-[#E6F4F1] dark:border-[#0D9488]/40 dark:text-[#2DD4BF] dark:hover:bg-[#0D9488]/15 gap-1"
                    onClick={() => onLinkOpen(parent)}
                  >
                    <LinkIcon className="size-3" />
                    Link
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="size-7 rounded-full text-muted-foreground">
                        <MoreVertical className="size-4" />
                        <span className="sr-only">Open menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44 rounded-2xl">
                      <DropdownMenuItem onClick={() => onView(parent)} className="cursor-pointer">
                        <Eye className="mr-2 h-4 w-4" />
                        <span>View Details</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onEdit(parent)} className="cursor-pointer">
                        <Pencil className="mr-2 h-4 w-4" />
                        <span>Edit Parent</span>
                      </DropdownMenuItem>
                      <MoveToTrashDialog
                        parentName={parent.name}
                        onConfirm={() => onDelete(parent.id)}
                        trigger={
                          <div className="relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 dark:text-red-400">
                            <Trash2 className="mr-2 h-4 w-4" />
                            <span>Move to Trash</span>
                          </div>
                        }
                      />
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 mt-2.5 pt-2.5 border-t border-slate-100 dark:border-zinc-800/80">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] px-2.5 py-0.5 text-[11px] font-medium">
                  <Users className="size-3" />
                  {parent.children.length} {parent.children.length === 1 ? "Child" : "Children"}
                </span>
                {parent.occupation && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 px-2.5 py-0.5 text-[11px] font-medium">
                    <Briefcase className="size-3" />
                    {parent.occupation}
                  </span>
                )}
                {parent.username && (
                  <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 px-2.5 py-0.5 text-[10px] font-mono">
                    ID: {parent.username}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Table View */}
      <Card className="hidden sm:block rounded-2xl py-0 border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden mb-4">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 dark:bg-zinc-800/40 [&_tr]:border-b border-slate-100 dark:border-zinc-800 text-slate-500 dark:text-zinc-400 uppercase text-[11px] font-semibold tracking-wider">
                <tr>
                  <th className="px-4 sm:px-6 py-3.5">Parent</th>
                  <th className="px-4 sm:px-6 py-3.5">Children</th>
                  <th className="px-4 sm:px-6 py-3.5 hidden lg:table-cell">Occupation</th>
                  <th className="px-4 sm:px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80">
                <LazyMotion features={domMax}>
                  {parents.map((parent, index) => {
                    const initials = parent.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
                    return (
                    <m.tr 
                      key={parent.id} 
                      id={`parent-item-${parent.id}`}
                      layoutId={`parent-${parent.id}`}
                      initial={enter ? { y: 6 } : undefined}
                      animate={{ y: 0 }}
                      transition={enter ? { ...premiumLayoutTransition, delay: Math.min(index, 10) * 0.03 } : premiumLayoutTransition}
                      className="hover:bg-slate-50/80 dark:hover:bg-zinc-800/40 transition-colors cursor-pointer"
                      onClick={() => onView(parent)}
                    >
                      <td className="px-4 sm:px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar className="size-9 shrink-0 border border-[#0D9488]/15">
                            {parent.avatar && <AvatarImage src={parent.avatar} alt={parent.name} className="object-cover" />}
                            <AvatarFallback className="bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] text-xs font-bold">
                              {initials}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col min-w-0">
                            <span className="font-semibold text-foreground truncate">
                              <HighlightText text={parent.name} query={highlight} />
                            </span>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground min-w-0">
                              <span className="truncate">{parent.email}</span>
                              {parent.username && (
                                <span className="text-[11px] font-mono text-slate-400 dark:text-zinc-500 shrink-0">
                                  • {parent.username}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 sm:px-6 py-3.5">
                        <div className="flex flex-wrap gap-1.5">
                          {parent.children.map((child) => (
                            <Badge
                              key={child.id}
                              variant="secondary"
                              className="rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] border-0 text-[11px] font-medium px-2.5 py-0.5"
                            >
                              {child.name}
                            </Badge>
                          ))}
                          {parent.children.length === 0 && (
                            <span className="text-xs text-muted-foreground italic">None linked</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 sm:px-6 py-3.5 hidden lg:table-cell text-slate-600 dark:text-zinc-300 font-medium">
                        {parent.occupation || <span className="text-muted-foreground font-normal">—</span>}
                      </td>
                      <td className="px-4 sm:px-6 py-3.5">
                        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                          {/* Desktop Actions (xl and above) */}
                          <div className="hidden xl:flex items-center gap-1.5">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8 rounded-full text-muted-foreground hover:text-[#0D9488] hover:bg-[#E6F4F1] dark:hover:bg-[#0D9488]/15 shrink-0"
                              onClick={() => onView(parent)}
                              title="View Details"
                            >
                              <Eye className="size-3.5" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 rounded-full gap-1.5 text-xs border-[#0D9488]/30 text-[#0D9488] hover:bg-[#E6F4F1] hover:text-[#0F766E] dark:border-[#0D9488]/40 dark:text-[#2DD4BF] dark:hover:bg-[#0D9488]/15 px-3 shrink-0"
                              onClick={() => onLinkOpen(parent)}
                              title="Link Child"
                            >
                              <LinkIcon className="size-3.5" />
                              <span>Link</span>
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8 rounded-full text-muted-foreground hover:text-[#0D9488] hover:bg-[#E6F4F1] dark:hover:bg-[#0D9488]/15 shrink-0"
                              onClick={() => onEdit(parent)}
                              title="Edit Parent"
                            >
                              <Pencil className="size-3.5" />
                            </Button>
                            <MoveToTrashDialog
                              parentName={parent.name}
                              onConfirm={() => onDelete(parent.id)}
                              trigger={
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="size-8 rounded-full text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 shrink-0"
                                  title="Move to Trash"
                                >
                                  <Trash2 className="size-3.5" />
                                </Button>
                              }
                            />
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
                                <DropdownMenuItem onClick={() => onLinkOpen(parent)} className="cursor-pointer text-[#0D9488] focus:text-[#0F766E] focus:bg-[#E6F4F1]">
                                  <LinkIcon className="mr-2 h-4 w-4" />
                                  <span>Link Child</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => onView(parent)} className="cursor-pointer">
                                  <Eye className="mr-2 h-4 w-4" />
                                  <span>View Details</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => onEdit(parent)} className="cursor-pointer">
                                  <Pencil className="mr-2 h-4 w-4" />
                                  <span>Edit Parent</span>
                                </DropdownMenuItem>
                                <MoveToTrashDialog
                                  parentName={parent.name}
                                  onConfirm={() => onDelete(parent.id)}
                                  trigger={
                                    <div className="relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 dark:text-red-400">
                                      <Trash2 className="mr-2 h-4 w-4" />
                                      <span>Move to Trash</span>
                                    </div>
                                  }
                                />
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      </td>
                    </m.tr>
                  );
                  })}
                </LazyMotion>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
