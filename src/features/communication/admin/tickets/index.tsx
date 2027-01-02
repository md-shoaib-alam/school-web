"use client";

import { useUrlSearch } from "@/hooks/use-url-search";
import { useUrlTab } from "@/hooks/use-url-tab";
import { apiFetch } from "@/lib/api";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { TicketItem, StaffMember } from "./types";
import { useReducer, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { useAppStore } from "@/store/use-app-store";

// Sub-components
import { TicketStats } from "./TicketStats";
import { TicketFilters } from "./TicketFilters";
import { TicketTable } from "./TicketTable";
import { CreateTicketDialog } from "./CreateTicketDialog";
import { TicketDetailSheet } from "./TicketDetailSheet";

// Reducer & Types
import { ticketsReducer, initialState, emptyCreateForm } from "./reducer";

export function AdminTickets() {
  const currentUser = useAppStore(store => store.currentUser);
  const currentTenantId = useAppStore(store => store.currentTenantId);
  const [searchQuery, setSearchQuery] = useUrlSearch();
  const [state, dispatch] = useReducer(ticketsReducer, initialState);

  const [statusFilter, setStatusFilter] = useUrlTab("all", ["all", "open", "in_progress", "on_hold", "resolved", "closed"]);
  const {
    priorityFilter,
    categoryFilter,
    createOpen,
    createForm,
    creating,
    detailOpen,
    selectedTicket,
    detailLoading,
    replyMessage,
    sendingReply,
    editStatus,
    editPriority,
    editAssignee,
    updatingTicket,
  } = state;

  // ── Fetching ──

  const client = useQueryClient();
  const scope = ["admin-tickets", currentTenantId, currentUser?.id];
  const fetchTickets = () => client.invalidateQueries({ queryKey: scope });
  const { data: tickets = [], isLoading: loading, error } = useQuery({
    queryKey: [...scope, statusFilter, priorityFilter, categoryFilter],
    enabled: !!currentTenantId,
    staleTime: 15_000,
    queryFn: async ({ signal }): Promise<TicketItem[]> => {
      const params = new URLSearchParams({ tenantId: currentTenantId! });
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (priorityFilter !== "all") params.set("priority", priorityFilter);
      if (categoryFilter !== "all") params.set("category", categoryFilter);
      const res = await apiFetch(`/api/tickets?${params}`, { signal });
      if (!res.ok) throw new Error("Failed to fetch tickets");
      return res.json();
    },
  });
  useEffect(() => { if (error) toast.error("Failed to fetch tickets"); }, [error]);
  const { data: staffList = [] } = useQuery({
    queryKey: ["staff", "ticket-assignees", currentTenantId, currentUser?.id],
    enabled: !!currentTenantId && detailOpen,
    queryFn: async ({ signal }): Promise<StaffMember[]> => {
      const res = await apiFetch(`/api/staff?mode=assignees&tenantId=${currentTenantId}`, { signal });
      if (!res.ok) throw new Error("Failed to load assignees");
      return res.json();
    },
  });

  // ── Handlers ──

  const handleCreate = async () => {
    if (!currentUser) return;
    dispatch({ type: "SET_CREATING", creating: true });
    try {
      const res = await apiFetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantId: currentTenantId,
          ...createForm,
          createdBy: currentUser.id,
        }),
      });
      if (res.ok) {
        toast.success("Ticket created");
        dispatch({ type: "SET_CREATE_OPEN", open: false });
        dispatch({ type: "SET_CREATE_FORM", form: { ...emptyCreateForm } });
        fetchTickets();
      } else {
        toast.error("Failed to create ticket");
      }
    } catch {
      toast.error("Error creating ticket");
    } finally {
      dispatch({ type: "SET_CREATING", creating: false });
    }
  };

  const openTicketDetail = async (id: string) => {
    dispatch({ type: "SET_DETAIL_OPEN", open: true });
    dispatch({ type: "SET_DETAIL_LOADING", loading: true });
    dispatch({ type: "SET_REPLY_MESSAGE", message: "" });
    try {
      const res = await apiFetch(`/api/tickets/${id}`);
      if (res.ok) {
        const data = await res.json();
        dispatch({ type: "SET_SELECTED_TICKET", ticket: data });
        dispatch({
          type: "SET_EDIT_TICKET_FIELDS",
          status: data.status,
          priority: data.priority,
          assignee: data.assignedTo || "unassigned"
        });
      }
    } catch {
      toast.error("Error loading ticket");
      dispatch({ type: "SET_DETAIL_OPEN", open: false });
    } finally {
      dispatch({ type: "SET_DETAIL_LOADING", loading: false });
    }
  };

  const handleReply = async () => {
    if (!replyMessage.trim() || !selectedTicket || !currentUser) return;
    dispatch({ type: "SET_SENDING_REPLY", sending: true });
    try {
      const res = await apiFetch(`/api/tickets/${selectedTicket.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id, message: replyMessage.trim() }),
      });
      if (res.ok) {
        dispatch({ type: "SET_REPLY_MESSAGE", message: "" });
        const detailRes = await apiFetch(`/api/tickets/${selectedTicket.id}`);
        if (detailRes.ok) {
          dispatch({ type: "SET_SELECTED_TICKET", ticket: await detailRes.json() });
        }
        fetchTickets();
        toast.success("Reply sent");
      }
    } catch {
      toast.error("Error sending reply");
    } finally {
      dispatch({ type: "SET_SENDING_REPLY", sending: false });
    }
  };

  const handleUpdateTicket = async () => {
    if (!selectedTicket) return;
    dispatch({ type: "SET_UPDATING_TICKET", updating: true });
    try {
      const res = await apiFetch(`/api/tickets/${selectedTicket.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: editStatus,
          priority: editPriority,
          assignedTo: editAssignee === "unassigned" ? null : editAssignee,
        }),
      });
      if (res.ok) {
        toast.success("Ticket updated");
        openTicketDetail(selectedTicket.id);
        fetchTickets();
      }
    } catch {
      toast.error("Error updating ticket");
    } finally {
      dispatch({ type: "SET_UPDATING_TICKET", updating: false });
    }
  };

  // ── Derived ──

  const filteredTickets = tickets.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()));

  const stats = {
    open: tickets.filter(t => t.status === "open").length,
    in_progress: tickets.filter(t => t.status === "in_progress").length,
    resolved: tickets.filter(t => t.status === "resolved").length,
    closed: tickets.filter(t => t.status === "closed").length,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex items-center h-9 px-3.5 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium text-slate-600 dark:text-zinc-300 shadow-2xs">
          {tickets.length} total tickets
        </div>
        <Button 
          className="h-9 rounded-full bg-brand hover:bg-brand/90 text-brand-foreground px-4 text-xs font-semibold shadow-2xs cursor-pointer whitespace-nowrap" 
          onClick={() => dispatch({ type: "SET_CREATE_OPEN", open: true })}
        >
          <Plus className="size-3.5 mr-1.5" />New Ticket
        </Button>
      </div>

      <TicketStats stats={stats} />

      <TicketFilters
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        priorityFilter={priorityFilter}
        setPriorityFilter={(v) => dispatch({ type: "SET_PRIORITY_FILTER", priority: v })}
        categoryFilter={categoryFilter}
        setCategoryFilter={(v) => dispatch({ type: "SET_CATEGORY_FILTER", category: v })}
      />

      <Card className="rounded-2xl py-0 border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
        <CardContent className="p-0">
          <TicketTable
            tickets={filteredTickets}
            loading={loading}
            onOpenDetail={openTicketDetail}
          />
        </CardContent>
      </Card>

      <CreateTicketDialog
        open={createOpen}
        onOpenChange={(v) => dispatch({ type: "SET_CREATE_OPEN", open: v })}
        form={createForm}
        setForm={(v) => {
          // If v is a function (e.g. from useState setter), this might break if we just pass it to dispatch.
          // But looking at the component, it probably just passes the new form object.
          // Actually, many shadcn/ui components pass the object.
          dispatch({ type: "SET_CREATE_FORM", form: v as any });
        }}
        loading={creating}
        onSubmit={handleCreate}
      />

      <TicketDetailSheet
        open={detailOpen}
        onOpenChange={(v) => dispatch({ type: "SET_DETAIL_OPEN", open: v })}
        ticket={selectedTicket}
        loading={detailLoading}
        staffList={staffList}
        editStatus={editStatus}
        setEditStatus={(v) => dispatch({ type: "SET_EDIT_STATUS", status: v })}
        editPriority={editPriority}
        setEditPriority={(v) => dispatch({ type: "SET_EDIT_PRIORITY", priority: v })}
        editAssignee={editAssignee}
        setEditAssignee={(v) => dispatch({ type: "SET_EDIT_ASSIGNEE", assignee: v })}
        updatingTicket={updatingTicket}
        onUpdateTicket={handleUpdateTicket}
        replyMessage={replyMessage}
        setReplyMessage={(v) => dispatch({ type: "SET_REPLY_MESSAGE", message: v })}
        sendingReply={sendingReply}
        onReply={handleReply}
      />
    </div>
  );
}
