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
  DropdownMenuSeparator,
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
                  <Avatar className="size-10 shrink-0">
                    {parent.avatar && <AvatarImage src={parent.avatar} alt={parent.name} className="object-cover" />}
                    <AvatarFallback className="bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 text-[11px] font-semibold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-sm text-foreground truncate">
                      <HighlightText text={parent.name} query={highlight} />
                    </h3>
                    {parent.email && (
                      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground truncate mt-0.5">
                        <Mail className="size-3 shrink-0 text-muted-foreground/80" />
                        <span className="truncate">{parent.email}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="size-8 rounded-full text-muted-foreground focus-visible:ring-0">
                        <MoreVertical className="size-4" />
                        <span className="sr-only">Open menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44 rounded-2xl p-1.5">
                      <DropdownMenuItem onClick={() => onView(parent)} className="cursor-pointer rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium">
                        <Eye className="size-4 text-muted-foreground shrink-0" />
                        <span>View Details</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onEdit(parent)} className="cursor-pointer rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium">
                        <Pencil className="size-4 text-muted-foreground shrink-0" />
                        <span>Edit Parent</span>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="my-1" />
                      <MoveToTrashDialog
                        parentName={parent.name}
                        onConfirm={() => onDelete(parent.id)}
                        trigger={
                          <button
                            type="button"
                            className="w-full relative flex cursor-pointer select-none items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium outline-none transition-colors text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 dark:text-red-400"
                          >
                            <Trash2 className="size-4 shrink-0" />
                            <span>Move to Trash</span>
                          </button>
                        }
                      />
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-slate-100 dark:border-zinc-800/80">
                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 px-2.5 py-0.5 text-[11px] font-medium">
                    <Users className="size-3 text-muted-foreground" />
                    {parent.children.length} {parent.children.length === 1 ? "Child" : "Children"}
                  </span>
                  {parent.occupation && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 px-2.5 py-0.5 text-[11px] font-medium">
                      <Briefcase className="size-3 text-muted-foreground" />
                      {parent.occupation}
                    </span>
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 px-3 rounded-full text-[11px] font-semibold border-brand/30 text-brand hover:bg-brand/10 dark:border-brand/40 dark:text-blue-300 dark:hover:bg-brand/20 gap-1 shrink-0 cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    onLinkOpen(parent);
                  }}
                >
                  <LinkIcon className="size-3" />
                  Link
                </Button>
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
              <thead className="[&_tr]:border-b border-slate-100 dark:border-zinc-800 text-slate-400 dark:text-zinc-500 uppercase text-[11px] font-semibold tracking-wider">
                <tr>
                  <th className="h-12 w-16 pl-4 sm:pl-6 pr-2 text-left align-middle whitespace-nowrap">Photo</th>
                  <th className="h-12 px-4 text-left align-middle whitespace-nowrap">Name</th>
                  <th className="h-12 px-4 sm:px-6 text-left align-middle whitespace-nowrap">Children</th>
                  <th className="h-12 px-4 sm:px-6 text-left align-middle hidden lg:table-cell whitespace-nowrap">Occupation</th>
                  <th className="h-12 px-4 sm:px-6 text-right align-middle whitespace-nowrap">Actions</th>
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
                      <td className="w-16 pl-4 sm:pl-6 pr-2 py-3.5 align-middle">
                        <Avatar className="size-9 shrink-0">
                          {parent.avatar && <AvatarImage src={parent.avatar} alt={parent.name} className="object-cover" />}
                          <AvatarFallback className="bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 text-[11px] font-semibold">
                            {initials}
                          </AvatarFallback>
                        </Avatar>
                      </td>
                      <td className="px-4 py-3.5 align-middle">
                        <div className="flex flex-col min-w-0">
                          <span className="font-semibold text-foreground truncate">
                            <HighlightText text={parent.name} query={highlight} />
                          </span>
                          <span className="text-xs text-muted-foreground truncate">
                            {parent.email}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 sm:px-6 py-3.5">
                        <div className="flex flex-wrap gap-1.5">
                          {parent.children.map((child) => (
                            <Badge
                              key={child.id}
                              variant="secondary"
                              className="rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 border-0 text-[11px] font-medium px-2.5 py-0.5"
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
                      <td className="px-4 sm:px-6 py-3.5 align-middle">
                        <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 rounded-full gap-1.5 text-xs font-semibold border-brand/30 text-brand hover:bg-brand/10 hover:text-brand dark:border-brand/40 dark:text-blue-300 dark:hover:bg-brand/20 px-3 shrink-0 cursor-pointer"
                            onClick={() => onLinkOpen(parent)}
                            title="Link Child"
                          >
                            <LinkIcon className="size-3.5" />
                            <span>Link</span>
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="size-8 rounded-full text-muted-foreground hover:text-foreground shrink-0 cursor-pointer">
                                <MoreVertical className="size-4" />
                                <span className="sr-only">Open menu</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-44 rounded-2xl p-1.5">
                              <DropdownMenuItem onClick={() => onView(parent)} className="cursor-pointer rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium">
                                <Eye className="size-4 text-muted-foreground shrink-0" />
                                <span>View Details</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => onEdit(parent)} className="cursor-pointer rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium">
                                <Pencil className="size-4 text-muted-foreground shrink-0" />
                                <span>Edit Parent</span>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator className="my-1" />
                              <MoveToTrashDialog
                                parentName={parent.name}
                                onConfirm={() => onDelete(parent.id)}
                                trigger={
                                  <button
                                    type="button"
                                    className="w-full relative flex cursor-pointer select-none items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium outline-none transition-colors text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 dark:text-red-400"
                                  >
                                    <Trash2 className="size-4 shrink-0" />
                                    <span>Move to Trash</span>
                                  </button>
                                }
                              />
                            </DropdownMenuContent>
                          </DropdownMenu>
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
