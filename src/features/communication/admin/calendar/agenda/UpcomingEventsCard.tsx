"use client";

import { Button } from "@/components/ui/button";
import { RotateCw, CalendarDays, MapPin } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { CalendarEvent, EVENT_TYPE_COLORS, EVENT_TYPE_LABELS } from "../types";

interface UpcomingEventsCardProps {
  loading: boolean;
  upcomingEventsList: CalendarEvent[];
  onDetailClick: (ev: CalendarEvent) => void;
  getFormattedDatePill: (date: string) => string;
  getTypeBadgeStyle: (type: string, color: string) => any;
}

export function UpcomingEventsCard({
  loading,
  upcomingEventsList,
  onDetailClick,
  getFormattedDatePill,
  getTypeBadgeStyle,
}: UpcomingEventsCardProps) {
  const queryClient = useQueryClient();
  return (
    <div className="flex-1 bg-card border border-border shadow-xs rounded-2xl p-4 sm:p-5 flex flex-col overflow-hidden">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-semibold text-foreground tracking-tight">
          Upcoming Events
        </h3>
        <Button 
          variant="ghost" 
          size="icon" 
          className="size-7 text-muted-foreground hover:text-foreground rounded-full transition-transform duration-500 active:rotate-180 cursor-pointer"
          onClick={() => queryClient.invalidateQueries({ queryKey: ["calendar-events"] })}
        >
          <RotateCw className="size-3.5 stroke-[2]" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col">
        {loading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <Skeleton key={`upcoming-skel-${i}`} className="h-14 w-full rounded-xl bg-muted border border-border" />
            ))}
          </div>
        ) : upcomingEventsList.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-5 py-8 text-center">
            <div className="mb-3.5 w-14 overflow-hidden rounded-xl border border-border/80 bg-muted/60 shadow-2xs">
              <div className="bg-brand py-1 text-[8.5px] font-bold uppercase leading-none tracking-[.16em] text-brand-foreground">
                Next
              </div>
              <div className="py-2 text-[17px] font-bold leading-none tracking-tight tabular-nums text-foreground">
                30d
              </div>
            </div>
            <p className="text-[13.5px] font-semibold tracking-tight text-foreground">
              All clear ahead
            </p>
            <p className="mt-1 max-w-[200px] text-[12px] leading-relaxed text-muted-foreground">
              Upcoming events for the next 30 days will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {upcomingEventsList.map((ev) => {
              const evColor = ev.color || EVENT_TYPE_COLORS[ev.type] || "#3b82f6";
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => onDetailClick(ev)}
                  className="w-full text-left group p-3.5 bg-muted/40 hover:bg-muted/80 border border-border/70 hover:border-border rounded-xl transition-all duration-150 cursor-pointer"
                >
                  <div className="flex justify-between items-center gap-3">
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <h4 className="text-sm font-semibold text-foreground leading-snug tracking-tight truncate">
                        {ev.title}
                      </h4>
                      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        <span className="font-medium text-foreground bg-background/80 border border-border px-2 py-0.5 rounded-full shrink-0 text-[11px]">
                          {getFormattedDatePill(ev.date).split(" ").slice(0, 2).join(" ")}
                        </span>
                        {ev.location && (
                          <span className="flex items-center gap-1 truncate text-[11.5px] font-medium">
                            <MapPin className="size-3 shrink-0 opacity-70" />
                            {ev.location}
                          </span>
                        )}
                      </div>
                    </div>
                    <span
                      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold tracking-wider border uppercase shrink-0"
                      style={getTypeBadgeStyle(ev.type, ev.color)}
                    >
                      <span
                        className="size-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: evColor }}
                      />
                      {EVENT_TYPE_LABELS[ev.type] || ev.type}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
