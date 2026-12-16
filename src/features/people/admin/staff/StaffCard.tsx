"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Pencil, Trash2, Phone, Mail } from "lucide-react";
import { StaffMember } from "./types";
import { getInitials, roleBadgeStyle, avatarStyle } from "./utils";
import { HighlightText } from "@/components/shared/highlight-text";
import { cn } from "@/lib/utils"

interface StaffCardProps {
  member: StaffMember;
  onEdit: (member: StaffMember) => void;
  onDelete: (member: StaffMember) => void;
  onView: (member: StaffMember) => void;
  canEdit: boolean;
  canDelete: boolean;
  highlight?: string;
}

export function StaffCard({ member, onEdit, onDelete, onView, canEdit, canDelete, highlight }: StaffCardProps) {
  const roleColor = member.customRole?.color || "#6366f1";

  return (
    <Card 
      className="group shadow-2xs hover:shadow-md transition-all duration-300 border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden cursor-pointer rounded-2xl py-0 gap-0"
      onClick={() => onView(member)}
    >
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar 
              className="size-11 border-2 shadow-xs transition-transform duration-300 group-hover:scale-105 shrink-0" 
              style={{ borderColor: roleColor }}
            >
              <AvatarFallback style={avatarStyle(roleColor)}>
                {getInitials(member.name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0 flex items-center gap-2">
              <h3 className="font-semibold text-base text-foreground truncate leading-tight">
                <HighlightText text={member.name} query={highlight} />
              </h3>
              <span
                className={cn(
                  "size-2 rounded-full shrink-0",
                  member.isActive ? "bg-emerald-500" : "bg-slate-400 dark:bg-zinc-500"
                )}
                title={member.isActive ? "Active" : "Offline"}
              />
            </div>
          </div>
          
          <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
            {canEdit && (
              <Button 
                size="icon" 
                variant="ghost" 
                className="size-8 rounded-full text-muted-foreground hover:text-[#0D9488] hover:bg-[#E6F4F1] dark:hover:bg-[#0D9488]/15"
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
        </div>

        <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-zinc-800/80">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            {member.phone && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-zinc-300">
                <Phone className="size-3 shrink-0 text-[#0D9488]" />
                <span>{member.phone}</span>
              </span>
            )}
            {member.email && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-zinc-300 max-w-full min-w-0">
                <Mail className="size-3 shrink-0 text-[#0D9488]" />
                <span className="truncate">{member.email}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs">
            {member.customRole ? (
              <Badge
                variant="outline"
                className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                style={roleBadgeStyle(member.customRole.color)}
              >
                {member.customRole.name}
              </Badge>
            ) : (
              <Badge variant="secondary" className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-zinc-800 text-muted-foreground border-0">
                No Role
              </Badge>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
