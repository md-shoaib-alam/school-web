"use client";

import { useUrlSearch } from "@/hooks/use-url-search";
import { useState } from "react";
import { useRoleNotices } from "../../use-role-notices";
import { Bell } from "lucide-react";
import type { NoticeInfo } from "@/types";

// Sub-components
import { NoticeFilters } from "./NoticeFilters";
import { NoticeList } from "./NoticeList";
import { NoticeSkeleton } from "./NoticeSkeleton";

export function ParentNotices() {
  const { data: notices = [], isLoading: loading } = useRoleNotices<NoticeInfo>();
  const [search, setSearch] = useUrlSearch();
  const [priorityFilter, setPriorityFilter] = useState("all");


  const filteredNotices = notices.filter((n) => {
    const matchSearch =
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.content.toLowerCase().includes(search.toLowerCase());
    const matchPriority = priorityFilter === "all" || n.priority === priorityFilter;
    return matchSearch && matchPriority;
  });

  if (loading) return <NoticeSkeleton />;

  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center gap-2">
        <Bell className="size-5 text-amber-600" />
        <h2 className="text-lg font-semibold text-foreground uppercase tracking-tight">
          School Notices
        </h2>
      </div>

      <NoticeFilters 
        search={search}
        setSearch={setSearch}
        priorityFilter={priorityFilter}
        setPriorityFilter={setPriorityFilter}
      />

      <NoticeList 
        notices={filteredNotices}
        isSearching={!!search || priorityFilter !== "all"}
      />

      {filteredNotices.length > 0 && (
        <p className="text-sm text-muted-foreground text-center">
          Showing {filteredNotices.length} of {notices.length} notices
        </p>
      )}
    </div>
  );
}
