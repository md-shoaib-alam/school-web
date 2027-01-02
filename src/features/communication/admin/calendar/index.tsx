"use client";

import { useCallback, useMemo, useReducer, useState } from "react";
import { motion } from "framer-motion";
import { useAppStore } from "@/store/use-app-store";
import { useModulePermissions } from "@/features/identity/hooks/use-permissions";
import { CalendarDays, Eye, Layers } from "lucide-react";
import { toast } from "sonner";
import { TearOffCalendar, type CalendarDayEvent, type CalendarEventsByDay, type NoteColor } from "@/components/ui/tear-off-calendar";
import MagicCalendar, { type CalendarEffect, type CalendarMoment } from "@/components/ui/magic-calendar";
import { ALL_EVENT_TYPES, EVENT_TYPE_LABELS, TARGET_ROLE_LABELS } from "./types";
import { cn } from "@/lib/utils";

import { CalendarEvent, EventFormData, EMPTY_FORM, EVENT_TYPE_COLORS } from "./types";
import { formatDateISO, eventFallsOnDate } from "./utils";
import { CalendarHeader } from "./calendar-header";
import { CalendarAgenda } from "./calendar-agenda";
import { CalendarDialogs } from "./calendar-dialogs";
import { EventDetailDialog } from "./agenda/EventDetailDialog";
import { useCalendarEvents, useCreateEvent, useUpdateEvent, useDeleteEvent } from "./calendar-hooks";

type State = {
  currentYear: number;
  currentMonth: number;
  selectedDate: string | null;
  typeFilter: string;
  dialogOpen: boolean;
  deleteConfirmOpen: boolean;
  eventToDelete: string | null;
  editingEvent: CalendarEvent | null;
  form: EventFormData;
};

type Action =
  | { type: 'SET_YEAR'; payload: number }
  | { type: 'SET_MONTH'; payload: number }
  | { type: 'SET_SELECTED_DATE'; payload: string | null }
  | { type: 'SET_TYPE_FILTER'; payload: string }
  | { type: 'OPEN_DIALOG'; payload: { editingEvent: CalendarEvent | null; form: EventFormData } }
  | { type: 'CLOSE_DIALOG' }
  | { type: 'SET_DELETE_CONFIRM'; payload: { open: boolean; id: string | null } }
  | { type: 'UPDATE_FORM'; payload: Partial<EventFormData> }
  | { type: 'PREV_MONTH' }
  | { type: 'NEXT_MONTH' }
  | { type: 'GO_TO_TODAY' };

const today = new Date();
const initialState: State = {
  currentYear: today.getFullYear(),
  currentMonth: today.getMonth(),
  selectedDate: formatDateISO(today),
  typeFilter: "all",
  dialogOpen: false,
  deleteConfirmOpen: false,
  eventToDelete: null,
  editingEvent: null,
  form: { ...EMPTY_FORM },
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_YEAR':
      return { ...state, currentYear: action.payload };
    case 'SET_MONTH':
      return { ...state, currentMonth: action.payload };
    case 'SET_SELECTED_DATE':
      return { ...state, selectedDate: action.payload };
    case 'SET_TYPE_FILTER':
      return { ...state, typeFilter: action.payload };
    case 'OPEN_DIALOG':
      return { ...state, dialogOpen: true, editingEvent: action.payload.editingEvent, form: action.payload.form };
    case 'CLOSE_DIALOG':
      return { ...state, dialogOpen: false, editingEvent: null, form: { ...EMPTY_FORM } };
    case 'SET_DELETE_CONFIRM':
      return { ...state, deleteConfirmOpen: action.payload.open, eventToDelete: action.payload.id };
    case 'UPDATE_FORM':
      return { ...state, form: { ...state.form, ...action.payload } };
    case 'PREV_MONTH': {
      const isJan = state.currentMonth === 0;
      return {
        ...state,
        currentMonth: isJan ? 11 : state.currentMonth - 1,
        currentYear: isJan ? state.currentYear - 1 : state.currentYear,
      };
    }
    case 'NEXT_MONTH': {
      const isDec = state.currentMonth === 11;
      return {
        ...state,
        currentMonth: isDec ? 0 : state.currentMonth + 1,
        currentYear: isDec ? state.currentYear + 1 : state.currentYear,
      };
    }
    case 'GO_TO_TODAY': {
      const n = new Date();
      return {
        ...state,
        currentYear: n.getFullYear(),
        currentMonth: n.getMonth(),
        selectedDate: formatDateISO(n),
      };
    }
    default:
      return state;
  }
}

function eventTypeToMagicStyle(type: string, color: string): {
  effect: CalendarEffect;
  icon: string;
  pal: string[];
} {
  switch (type) {
    case "exam":
      return { effect: "glitter", icon: "star", pal: [color, "#fca5a5", "#ffffff"] };
    case "holiday":
      return { effect: "petals", icon: "lotus", pal: [color, "#6ee7b7", "#a7f3d0"] };
    case "event":
      return { effect: "confetti", icon: "confetti", pal: [color, "#93c5fd", "#60a5fa", "#dbeafe"] };
    case "meeting":
      return { effect: "glitter", icon: "moon", pal: [color, "#fdba74", "#fed7aa"] };
    case "sports":
      return { effect: "fireworks", icon: "sparkle", pal: [color, "#c4b5fd", "#a78bfa"] };
    case "cultural":
      return { effect: "petals", icon: "palette", pal: [color, "#f9a8d4", "#fbcfe8"] };
    case "deadline":
      return { effect: "glitter", icon: "fire", pal: [color, "#fcd34d", "#fde68a"] };
    case "general":
      return { effect: "petals", icon: "leaf", pal: [color, "#6ee7b7", "#34d399"] };
    case "other":
    default:
      return { effect: "splash", icon: "drop", pal: [color, "#94a3b8", "#cbd5e1"] };
  }
}

function eventTypeToNoteColor(type: string): NoteColor {
  switch (type) {
    case "exam":
    case "deadline":
      return "pink";
    case "holiday":
    case "general":
      return "mint";
    case "event":
    case "sports":
      return "sky";
    default:
      return "yellow";
  }
}

export function AdminCalendar() {
  const { canCreate, canEdit, canDelete } = useModulePermissions("calendar");
  const currentTenantId = useAppStore((s) => s.currentTenantId);
  const [viewMode, setViewMode] = useState<"tear-off" | "grid">("grid");
  const [detailEvent, setDetailEvent] = useState<CalendarEvent | null>(null);

  // --- State ---
  const [state, dispatch] = useReducer(reducer, initialState);
  const {
    currentYear,
    currentMonth,
    selectedDate,
    typeFilter,
    dialogOpen,
    deleteConfirmOpen,
    eventToDelete,
    editingEvent,
    form,
  } = state;

  // --- TanStack Query ---
  const monthKey = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}`;
  const { data: events = [], isLoading: loading } = useCalendarEvents(currentTenantId, monthKey);
  
  const createMutation = useCreateEvent();
  const updateMutation = useUpdateEvent();
  const deleteMutation = useDeleteEvent();

  // --- Derived data ---
  const filteredEvents = useMemo(() => (typeFilter === "all" ? events : events.filter((ev) => ev.type === typeFilter)), [events, typeFilter]);
  const selectedDayEvents = useMemo(() => (selectedDate ? filteredEvents.filter((ev) => eventFallsOnDate(ev, selectedDate)) : []), [selectedDate, filteredEvents]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const ev of filteredEvents) {
      let cursor = ev.date;
      const end = ev.endDate || ev.date;
      while (cursor <= end) {
        const existing = map.get(cursor) || [];
        existing.push(ev);
        map.set(cursor, existing);
        const d = new Date(cursor + "T00:00:00");
        d.setDate(d.getDate() + 1);
        cursor = formatDateISO(d);
      }
    }
    return map;
  }, [filteredEvents]);

  const tearOffEvents = useMemo<CalendarEventsByDay>(() => {
    const formatShortDate = (dateStr: string) => {
      const d = new Date(dateStr + "T00:00:00");
      return `${d.getDate()} ${d.toLocaleString("en-US", { month: "short" })} ${d.getFullYear()}`;
    };
    const mapped: CalendarEventsByDay = {};
    eventsByDate.forEach((dayEvents, dateStr) => {
      if (!dayEvents.length) return;
      mapped[dateStr] = dayEvents.map((ev) => {
        const audience = TARGET_ROLE_LABELS[ev.targetRole] || ev.targetRole;
        const dateLabel =
          ev.endDate && ev.endDate !== ev.date
            ? `${formatShortDate(ev.date)} to ${formatShortDate(ev.endDate)}`
            : formatShortDate(ev.date);
        const parts: string[] = [];
        if (ev.location) parts.push(ev.location);
        if (ev.allDay) parts.push("All day");
        if (audience && ev.targetRole !== "all") parts.push(audience);
        return {
          id: ev.id,
          title: ev.title,
          color: ev.color || EVENT_TYPE_COLORS[ev.type] || "#3b82f6",
          noteColor: eventTypeToNoteColor(ev.type),
          typeLabel: EVENT_TYPE_LABELS[ev.type] || ev.type,
          meta: parts.join(" · ") || undefined,
          allDay: ev.allDay,
          dateLabel,
          location: ev.location || undefined,
          audience,
          description: ev.description || undefined,
        };
      });
    });
    return mapped;
  }, [eventsByDate]);

  const handleTearOffMonthChange = useCallback((month: Date) => {
    dispatch({ type: "SET_YEAR", payload: month.getFullYear() });
    dispatch({ type: "SET_MONTH", payload: month.getMonth() });
  }, []);

  const handleTearOffEventDelete = useCallback((dayEvent: CalendarDayEvent, dateKey: string) => {
    dispatch({ type: "SET_SELECTED_DATE", payload: dateKey });
    dispatch({ type: "SET_DELETE_CONFIRM", payload: { open: true, id: dayEvent.id } });
  }, []);

  const magicMoments = useMemo<CalendarMoment[]>(() => {
    return filteredEvents.map((ev) => {
      const d = new Date(ev.date + "T00:00:00");
      const evColor = ev.color || EVENT_TYPE_COLORS[ev.type] || "#3b82f6";
      const magic = eventTypeToMagicStyle(ev.type, evColor);
      return {
        id: ev.id,
        year: d.getFullYear(),
        month: d.getMonth() + 1,
        day: d.getDate(),
        title: ev.title,
        effect: magic.effect,
        scene: "category",
        icon: magic.icon,
        color: evColor,
        opts: { pal: magic.pal },
      };
    });
  }, [filteredEvents]);

  const handleMagicDateSelect = useCallback((date: Date) => {
    dispatch({ type: "SET_SELECTED_DATE", payload: formatDateISO(date) });
  }, []);

  const handleMagicMomentClick = useCallback(
    (moment: CalendarMoment) => {
      if (!moment.id) return;
      const found = filteredEvents.find((ev) => ev.id === moment.id);
      if (found) setDetailEvent(found);
    },
    [filteredEvents]
  );

  const handleTearOffDateSelect = useCallback((dateKey: string) => {
    dispatch({ type: "SET_SELECTED_DATE", payload: dateKey });
  }, []);

  const handleTearOffAddEvent = useCallback((dateKey: string) => {
    dispatch({ type: "SET_SELECTED_DATE", payload: dateKey });
    dispatch({
      type: "OPEN_DIALOG",
      payload: {
        editingEvent: null,
        form: { ...EMPTY_FORM, date: dateKey },
      },
    });
  }, []);

  const handleTearOffEventClick = useCallback(
    (dayEvent: CalendarDayEvent, dateKey: string) => {
      dispatch({ type: "SET_SELECTED_DATE", payload: dateKey });
      const fullEvent = filteredEvents.find((ev) => ev.id === dayEvent.id);
      if (fullEvent && canEdit) {
        dispatch({
          type: "OPEN_DIALOG",
          payload: {
            editingEvent: fullEvent,
            form: {
              title: fullEvent.title,
              description: fullEvent.description || "",
              date: fullEvent.date,
              endDate: fullEvent.endDate || "",
              type: fullEvent.type,
              targetRole: fullEvent.targetRole,
              color: fullEvent.color,
              allDay: fullEvent.allDay,
              location: fullEvent.location || "",
            },
          },
        });
      }
    },
    [filteredEvents, canEdit]
  );

  // --- Navigation ---
  const goToPrevMonth = () => dispatch({ type: 'PREV_MONTH' });
  const goToNextMonth = () => dispatch({ type: 'NEXT_MONTH' });
  const goToToday = () => dispatch({ type: 'GO_TO_TODAY' });

  // --- Handlers ---
  const openCreateDialog = () => {
    dispatch({
      type: 'OPEN_DIALOG',
      payload: {
        editingEvent: null,
        form: { ...EMPTY_FORM, date: selectedDate || formatDateISO(new Date()) }
      }
    });
  };
  const openEditDialog = (ev: CalendarEvent) => {
    dispatch({
      type: 'OPEN_DIALOG',
      payload: {
        editingEvent: ev,
        form: {
          title: ev.title,
          description: ev.description || "",
          date: ev.date,
          endDate: ev.endDate || "",
          type: ev.type,
          targetRole: ev.targetRole,
          color: ev.color,
          allDay: ev.allDay,
          location: ev.location || ""
        }
      }
    });
  };
  const closeDialog = () => dispatch({ type: 'CLOSE_DIALOG' });
  const updateForm = (key: keyof EventFormData, value: any) => dispatch({ type: 'UPDATE_FORM', payload: { [key]: value } });
  const handleTypeChange = (v: string) => {
    const colorUpdate = EVENT_TYPE_COLORS[v] ? { color: EVENT_TYPE_COLORS[v] } : {};
    dispatch({ type: 'UPDATE_FORM', payload: { type: v, ...colorUpdate } });
  };

  const handleSubmit = async () => {
    if (!form.title.trim() || !form.date) return toast.error("Required fields missing");
    
    if (form.endDate && new Date(form.endDate) < new Date(form.date)) {
      return toast.error("End date cannot be before start date");
    }

    const payload = { ...form, tenantId: currentTenantId, id: editingEvent?.id };
    
    if (editingEvent) {
      const { tenantId: _, ...updateData } = payload;
      await updateMutation.mutateAsync(updateData);
    } else {
      const { id: _, tenantId: __, ...cleanData } = payload;
      await createMutation.mutateAsync(cleanData);
    }
    closeDialog();
  };

  const handleConfirmDelete = async () => {
    if (!eventToDelete || !currentTenantId) return;
    await deleteMutation.mutateAsync({ id: eventToDelete });
    dispatch({ type: 'SET_DELETE_CONFIRM', payload: { open: false, id: null } });
  };

  const getTypeBadgeStyle = (type: string, color: string) => {
    const c = color || EVENT_TYPE_COLORS[type] || "#6b7280";
    return { backgroundColor: `${c}18`, color: c, borderColor: `${c}40` };
  };

  const categoriesBar = (
    <div className="flex w-full min-w-0 flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar rounded-[18px] border border-border bg-card px-2.5 py-1.5 sm:px-3 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
      <span className="mr-1 shrink-0 whitespace-nowrap text-[10px] font-semibold uppercase tracking-[.12em] text-muted-foreground">
        Categories
      </span>
      <button
        type="button"
        onClick={() => dispatch({ type: "SET_TYPE_FILTER", payload: "all" })}
        className={cn(
          "inline-flex shrink-0 whitespace-nowrap items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold leading-5 transition-colors cursor-pointer",
          typeFilter === "all"
            ? "border-brand bg-brand text-brand-foreground"
            : "border-border/70 bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
        )}
      >
        All
      </button>
      {ALL_EVENT_TYPES.map((type) => {
        const color = EVENT_TYPE_COLORS[type] || "#6b7280";
        const active = typeFilter === type;
        return (
          <button
            key={type}
            type="button"
            onClick={() =>
              dispatch({
                type: "SET_TYPE_FILTER",
                payload: active ? "all" : type,
              })
            }
            className={cn(
              "inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium leading-5 transition-all cursor-pointer",
              active
                ? "border-border bg-card text-foreground font-semibold shadow-2xs"
                : "border-transparent bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
            style={
              active
                ? {
                    borderColor: `${color}60`,
                    backgroundColor: `${color}14`,
                    color,
                  }
                : undefined
            }
          >
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: color }}
            />
            <span>{EVENT_TYPE_LABELS[type] || type}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-5 animate-in fade-in duration-500 overflow-hidden pb-8">
      {!canCreate && !canEdit && !canDelete && (
        <div className="flex items-center gap-3 rounded-2xl border border-amber-200/60 bg-amber-50/60 px-4 py-3 dark:border-amber-900/30 dark:bg-amber-950/20 shadow-sm shadow-amber-500/5 animate-in slide-in-from-top-2 duration-300">
          <div className="size-8 rounded-xl bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center text-amber-600 dark:text-amber-400">
            <Eye className="size-4 shrink-0" />
          </div>
          <div>
            <p className="text-sm text-amber-900 dark:text-amber-200 font-semibold leading-none">Read-only Mode</p>
            <p className="text-xs text-amber-700 dark:text-amber-300 mt-0.5">You can view but not manage school events.</p>
          </div>
        </div>
      )}

      <CalendarHeader
        currentYear={currentYear}
        currentMonth={currentMonth}
        typeFilter={typeFilter}
        setTypeFilter={(v) => dispatch({ type: 'SET_TYPE_FILTER', payload: v })}
        goToPrevMonth={goToPrevMonth}
        goToNextMonth={goToNextMonth}
        goToToday={goToToday}
        canCreate={canCreate}
        openCreateDialog={openCreateDialog}
        hideCategoryFilter
        viewSwitcher={
          <div
            role="tablist"
            aria-label="Calendar view mode"
            className="relative inline-flex h-9 items-center rounded-full border border-border bg-card p-1 shadow-2xs"
          >
            {(
              [
                { id: "grid", label: "Classic", Icon: CalendarDays },
                { id: "tear-off", label: "Desk Pad", Icon: Layers },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = viewMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setViewMode(id)}
                  className={cn(
                    "relative z-10 inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors duration-200 cursor-pointer whitespace-nowrap",
                    active
                      ? "text-brand-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/70"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-calendar-view-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-full bg-brand shadow-2xs"
                    />
                  )}
                  <Icon className="size-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        }
      />

      {viewMode === "tear-off" ? (
        <div className="w-full py-1 sm:py-2">
          <TearOffCalendar
            defaultMonth={new Date(currentYear, currentMonth, 1)}
            events={tearOffEvents}
            onDateSelect={handleTearOffDateSelect}
            onAddEvent={canCreate ? handleTearOffAddEvent : undefined}
            onEventClick={canEdit ? handleTearOffEventClick : undefined}
            onDeleteEvent={canDelete ? handleTearOffEventDelete : undefined}
            onMonthChange={handleTearOffMonthChange}
            accent="var(--brand)"
            className="w-full"
            style={{ maxWidth: "none", ["--toc-ring" as string]: "var(--background)" }}
            footer={categoriesBar}
          />
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-8 min-w-0">
              <MagicCalendar
                birthday={null}
                moments={magicMoments}
                onDateSelect={handleMagicDateSelect}
                onMonthChange={handleTearOffMonthChange}
                onMomentClick={handleMagicMomentClick}
                className="w-full h-full"
              />
            </div>

            <CalendarAgenda
              selectedDate={selectedDate}
              setSelectedDate={(v) => dispatch({ type: 'SET_SELECTED_DATE', payload: v })}
              loading={loading}
              selectedDayEvents={selectedDayEvents} getTypeBadgeStyle={getTypeBadgeStyle}
              allEvents={filteredEvents}
              canEdit={canEdit} canDelete={canDelete} openEditDialog={openEditDialog}
              openDeleteConfirm={(id) => dispatch({ type: 'SET_DELETE_CONFIRM', payload: { open: true, id } })}
              hideCategories
              hideActiveEvents
            />
          </div>
          {categoriesBar}
        </div>
      )}


      <EventDetailDialog
        event={detailEvent}
        onOpenChange={(open) => !open && setDetailEvent(null)}
        getTypeBadgeStyle={getTypeBadgeStyle}
        getFormattedDatePill={(dateStr) => {
          const d = new Date(dateStr + "T00:00:00");
          return `${d.getDate()} ${d.toLocaleString("en-US", { month: "short" })} ${d.getFullYear()}`;
        }}
        onEdit={canEdit ? openEditDialog : undefined}
        onDelete={
          canDelete
            ? (id) => dispatch({ type: "SET_DELETE_CONFIRM", payload: { open: true, id } })
            : undefined
        }
      />

      <CalendarDialogs
        dialogOpen={dialogOpen} closeDialog={closeDialog} editingEvent={editingEvent} form={form}
        updateForm={updateForm} handleTypeChange={handleTypeChange}
        submitting={createMutation.isPending || updateMutation.isPending}
        handleSubmit={handleSubmit}
        deleteConfirmOpen={deleteConfirmOpen}
        setDeleteConfirmOpen={(open) => dispatch({ type: 'SET_DELETE_CONFIRM', payload: { open, id: open ? eventToDelete : null } })}
        deleting={deleteMutation.isPending} handleConfirmDelete={handleConfirmDelete}
      />
    </div>
  );
}

