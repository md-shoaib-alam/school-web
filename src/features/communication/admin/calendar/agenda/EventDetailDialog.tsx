"use client";

import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, Users, AlignLeft, Pencil, Trash2 } from "lucide-react";
import { CalendarEvent, EVENT_TYPE_COLORS, EVENT_TYPE_LABELS, TARGET_ROLE_LABELS } from "../types";

interface EventDetailDialogProps {
  event: CalendarEvent | null;
  onOpenChange: (open: boolean) => void;
  getTypeBadgeStyle: (type: string, color: string) => any;
  getFormattedDatePill: (date: string) => string;
  onEdit?: (event: CalendarEvent) => void;
  onDelete?: (id: string) => void;
}

export function EventDetailDialog({
  event,
  onOpenChange,
  getTypeBadgeStyle,
  getFormattedDatePill,
  onEdit,
  onDelete,
}: EventDetailDialogProps) {
  void getTypeBadgeStyle;
  return (
    <Dialog open={!!event} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[440px] rounded-2xl border border-border bg-card p-6 shadow-2xl mx-auto">
        {event && (() => {
          const evColor = event.color || EVENT_TYPE_COLORS[event.type] || "#3b82f6";
          return (
            <div>
              <div className="flex flex-wrap items-center gap-1.5 pr-8 mb-3">
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold border uppercase tracking-wider"
                  style={{
                    backgroundColor: `${evColor}14`,
                    color: evColor,
                    borderColor: `${evColor}35`,
                  }}
                >
                  <span className="size-1.5 rounded-full" style={{ backgroundColor: evColor }} />
                  {EVENT_TYPE_LABELS[event.type] || event.type}
                </span>
                {event.allDay && (
                  <span className="inline-flex items-center text-[10.5px] font-semibold text-muted-foreground bg-muted/70 px-2.5 py-0.5 rounded-full uppercase tracking-wider border border-border">
                    All Day
                  </span>
                )}
              </div>

              <DialogTitle className="text-lg font-semibold text-foreground tracking-tight leading-snug pr-6 break-words">
                {event.title}
              </DialogTitle>
              <DialogDescription className="sr-only">
                Event information and visual timeline details
              </DialogDescription>

              <div className="mt-4 space-y-3 border-t border-border/70 pt-4">
                {/* Date Segment */}
                <div className="flex items-center gap-3 text-sm">
                  <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                    <Calendar className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Schedule Date</p>
                    <p className="text-foreground font-semibold mt-0.5 text-[13px]">
                      {getFormattedDatePill(event.date)}
                      {event.endDate && event.endDate !== event.date && (
                        <span className="text-muted-foreground font-normal"> to {getFormattedDatePill(event.endDate)}</span>
                      )}
                    </p>
                  </div>
                </div>

                {/* Location Segment */}
                {event.location && (
                  <div className="flex items-center gap-3 text-sm">
                    <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20">
                      <MapPin className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Location</p>
                      <p className="text-foreground font-semibold mt-0.5 text-[13px] truncate">{event.location}</p>
                    </div>
                  </div>
                )}

                {/* Visibility Target Role Segment */}
                <div className="flex items-center gap-3 text-sm">
                  <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                    <Users className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Event Audience</p>
                    <p className="text-foreground font-semibold mt-0.5 text-[13px]">
                      {TARGET_ROLE_LABELS[event.targetRole] || event.targetRole}
                    </p>
                  </div>
                </div>

                {/* Description Segment */}
                {event.description && (
                  <div className="flex items-start gap-3 text-sm pt-3 border-t border-border/70">
                    <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground border border-border">
                      <AlignLeft className="size-4" />
                    </div>
                    <div className="flex-1 min-w-0 pt-0.5">
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Description</p>
                      <div className="text-foreground font-normal text-[13px] leading-relaxed whitespace-pre-wrap max-h-[200px] overflow-y-auto no-scrollbar bg-muted/50 border border-border p-3 rounded-xl">
                        {event.description}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {(onEdit || onDelete) && (
                <div className="mt-5 flex items-center justify-end gap-2 border-t border-border/70 pt-4">
                  {onDelete && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        onOpenChange(false);
                        onDelete(event.id);
                      }}
                      className="h-8 rounded-full px-3.5 text-xs font-semibold gap-1.5 border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 hover:text-rose-700 dark:hover:text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="size-3.5" />
                      Delete
                    </Button>
                  )}
                  {onEdit && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        onOpenChange(false);
                        onEdit(event);
                      }}
                      className="h-8 rounded-full px-4 text-xs font-semibold gap-1.5 bg-brand hover:bg-brand/90 text-brand-foreground cursor-pointer"
                    >
                      <Pencil className="size-3.5" />
                      Edit
                    </Button>
                  )}
                </div>
              )}
            </div>
          );
        })()}
      </DialogContent>
    </Dialog>
  );
}
