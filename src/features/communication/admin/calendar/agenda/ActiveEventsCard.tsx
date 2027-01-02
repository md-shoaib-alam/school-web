"use client";

import { Button } from "@/components/ui/button";
import { X, CalendarCheck2, Clock, Pencil, Trash2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarEvent, EVENT_TYPE_COLORS, EVENT_TYPE_LABELS } from "../types";

interface ActiveEventsCardProps {
  isViewingToday: boolean;
  selectedDate: string | null;
  onClearSelection: () => void;
  formattedDatePill: string;
  loading: boolean;
  activeEventsList: CalendarEvent[];
  onDetailClick: (ev: CalendarEvent) => void;
  getTypeBadgeStyle: (type: string, color: string) => any;
  canEdit: boolean;
  canDelete: boolean;
  openEditDialog: (ev: CalendarEvent) => void;
  openDeleteConfirm: (id: string) => void;
}

export function ActiveEventsCard({
  isViewingToday,
  selectedDate,
  onClearSelection,
  formattedDatePill,
  loading,
  activeEventsList,
  onDetailClick,
  getTypeBadgeStyle,
  canEdit,
  canDelete,
  openEditDialog,
  openDeleteConfirm,
}: ActiveEventsCardProps) {
  return (
    <div className="flex-1 bg-card border border-border shadow-xs rounded-2xl p-4 sm:p-5 flex flex-col overflow-hidden">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-semibold text-foreground tracking-tight">
            {isViewingToday ? "Today's Events" : "Selected Day"}
          </h3>
          {selectedDate && !isViewingToday && (
            <Button 
              variant="ghost" 
              size="icon" 
              className="size-6 text-muted-foreground hover:text-rose-500 dark:hover:text-rose-400 ml-0.5 rounded-full cursor-pointer" 
              onClick={onClearSelection}
            >
              <X className="size-3.5" />
            </Button>
          )}
        </div>
        
        <div className="px-2.5 py-0.5 rounded-full bg-muted border border-border text-foreground text-xs font-semibold tracking-tight shadow-2xs shrink-0">
          {formattedDatePill}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar max-h-[280px] flex flex-col py-0.5">
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-14 w-full rounded-xl bg-muted border border-border" />
          </div>
        ) : activeEventsList.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-6 border border-border bg-muted/40 rounded-xl text-center">
            <CalendarCheck2 className="size-8 text-muted-foreground mb-2 stroke-[1.5]" />
            <p className="text-xs font-medium text-muted-foreground">
              No events scheduled for this day
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {activeEventsList.map((ev) => {
              const evColor = ev.color || EVENT_TYPE_COLORS[ev.type] || "#3b82f6";
              return (
                <div
                  key={ev.id}
                  onClick={() => onDetailClick(ev)}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onDetailClick(ev);
                    }
                  }}
                  className="w-full text-left group relative p-3.5 bg-muted/40 hover:bg-muted/80 border border-border/70 hover:border-border rounded-xl transition-all duration-150 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <h4 className="text-sm font-semibold text-foreground leading-snug tracking-tight truncate">
                        {ev.title}
                      </h4>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground">
                        <span
                          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10.5px] font-semibold tracking-wider border uppercase"
                          style={getTypeBadgeStyle(ev.type, ev.color)}
                        >
                          <span
                            className="size-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: evColor }}
                          />
                          {EVENT_TYPE_LABELS[ev.type] || ev.type}
                        </span>
                        <span className="flex items-center gap-1 text-[11.5px] text-muted-foreground font-medium">
                          <Clock className="size-3 shrink-0 opacity-70" />
                          {ev.allDay ? "All Day" : "Scheduled"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity duration-150 shrink-0">
                      {canEdit && (
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Edit ${ev.title}`}
                          className="size-7 rounded-lg text-muted-foreground hover:text-brand hover:bg-background/80 border border-transparent hover:border-border"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditDialog(ev);
                          }}
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                      )}
                      {canDelete && (
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Delete ${ev.title}`}
                          className="size-7 rounded-lg text-muted-foreground hover:text-rose-600 dark:hover:text-rose-400 hover:bg-background/80 border border-transparent hover:border-border"
                          onClick={(e) => {
                            e.stopPropagation();
                            openDeleteConfirm(ev.id);
                          }}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
