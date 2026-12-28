"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Eye, MessageSquare, Ticket } from "lucide-react";
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  PRIORITY_COLORS,
  STATUS_COLORS,
  ROLE_COLORS,
} from "./constants";
import { formatDate, getCategoryLabel, getInitials } from "./helpers";
import type { TicketItem } from "./types";
import { Skeleton } from "@/components/ui/skeleton";

interface TicketTableProps {
  tickets: TicketItem[];
  loading: boolean;
  onOpenDetail: (id: string) => void;
}

export function TicketTable({ tickets, loading, onOpenDetail }: TicketTableProps) {
  if (loading) {
    return (
      <div className="p-6 space-y-4">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-12 w-full rounded" />
        ))}
      </div>
    );
  }

  if (tickets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-16 sm:py-20 text-center">
        <div className="size-14 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5 dark:ring-brand/10 flex items-center justify-center mb-5">
          <Ticket className="size-6" />
        </div>
        <h3 className="text-base sm:text-lg font-semibold text-foreground tracking-tight">
          No tickets yet
        </h3>
        <p className="mt-1.5 max-w-sm text-xs sm:text-sm text-muted-foreground leading-relaxed">
          Create a new support ticket to track issues, questions, or requests from your school.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-slate-100 dark:border-zinc-800">
              <TableHead className="w-20">ID</TableHead>
              <TableHead>Title</TableHead>
              <TableHead className="w-28">Priority</TableHead>
              <TableHead className="w-32">Category</TableHead>
              <TableHead className="w-44">Created By</TableHead>
              <TableHead className="w-36">Assignee</TableHead>
              <TableHead className="w-28">Status</TableHead>
              <TableHead className="w-24 text-center">
                Messages
              </TableHead>
              <TableHead className="w-28">Created</TableHead>
              <TableHead className="w-20">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tickets.map((ticket) => (
              <TableRow
                key={ticket.id}
                className="hover:bg-muted"
              >
                <TableCell>
                  <Badge
                    variant="outline"
                    className="text-[10px] font-mono rounded-lg"
                  >
                    {ticket.id.slice(-6).toUpperCase()}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className="font-medium text-foreground truncate block max-w-[200px]">
                    {ticket.title}
                  </span>
                </TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={`text-[10px] font-semibold rounded-lg px-2 py-0.5 ${PRIORITY_COLORS[ticket.priority] || PRIORITY_COLORS.medium}`}
                  >
                    {PRIORITY_LABELS[ticket.priority] ||
                      ticket.priority}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-foreground">
                    {getCategoryLabel(ticket.category)}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar className="size-6">
                      <AvatarFallback className="text-[10px] bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 font-semibold">
                        {ticket.creator
                          ? getInitials(ticket.creator.name)
                          : "??"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {ticket.creator?.name || "Unknown"}
                      </p>
                      {ticket.creator?.role && (
                        <Badge
                          variant="outline"
                          className={`text-[9px] px-1.5 py-0 rounded-md ${ROLE_COLORS[ticket.creator.role] || ""}`}
                        >
                          {ticket.creator.role}
                        </Badge>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  {ticket.assignee ? (
                    <div className="flex items-center gap-2">
                      <Avatar className="size-6">
                        <AvatarFallback className="text-[10px] bg-muted text-foreground font-semibold">
                          {getInitials(ticket.assignee.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm text-foreground truncate">
                        {ticket.assignee.name}
                      </span>
                    </div>
                  ) : (
                    <span className="text-sm text-muted-foreground">
                      Unassigned
                    </span>
                  )}
                </TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={`text-[10px] font-semibold rounded-lg px-2 py-0.5 ${STATUS_COLORS[ticket.status] || ""}`}
                  >
                    {STATUS_LABELS[ticket.status] || ticket.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-center">
                  <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                    <MessageSquare className="size-3.5" />
                    {ticket._count.messages}
                  </span>
                </TableCell>
                <TableCell>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(ticket.createdAt)}
                  </span>
                </TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 rounded-xl text-blue-600 dark:text-blue-400 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/30 cursor-pointer"
                    onClick={() => onOpenDetail(ticket.id)}
                    title="View"
                  >
                    <Eye className="size-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden divide-y">
        {tickets.map((ticket) => (
          <button
            key={ticket.id}
            type="button"
            className="w-full text-left bg-transparent border-none p-4 space-y-3 cursor-pointer hover:bg-muted transition-colors"
            onClick={() => onOpenDetail(ticket.id)}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenDetail(ticket.id);
              }
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="font-medium text-foreground truncate">
                  {ticket.title}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge
                    variant="outline"
                    className={`text-[10px] font-semibold rounded-lg px-2 py-0.5 ${PRIORITY_COLORS[ticket.priority] || ""}`}
                  >
                    {PRIORITY_LABELS[ticket.priority]}
                  </Badge>
                  <Badge
                    variant="outline"
                    className={`text-[10px] font-semibold rounded-lg px-2 py-0.5 ${STATUS_COLORS[ticket.status] || ""}`}
                  >
                    {STATUS_LABELS[ticket.status]}
                  </Badge>
                </div>
              </div>
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                <Eye className="size-4" />
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>{getCategoryLabel(ticket.category)}</span>
              <span>{formatDate(ticket.createdAt)}</span>
            </div>
          </button>
        ))}
      </div>
    </>
  );
}
