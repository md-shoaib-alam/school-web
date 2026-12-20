"use client";

import { useMemo, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Check,
  ChevronDown,
  Loader2,
  Search,
  Users,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";

type Person = {
  id: string;
  name: string;
  email: string;
  role: string;
  grantedAt: string | null;
};

type RoleFilter = "all" | "teacher" | "staff" | "allowed";

function getInitials(name: string): string {
  const cleaned = name.replace(/\([^)]*\)/g, " ").trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  const wordParts = parts.filter((p) => /[a-z]/i.test(p));
  if (wordParts.length >= 2) {
    return `${wordParts[0]![0]!}${wordParts[1]![0]!}`.toUpperCase();
  }
  if (parts.length >= 2 && /^\d+$/.test(parts[1]!)) {
    return `${parts[0]![0]!.toUpperCase()}${parts[1]!}`;
  }
  return (wordParts[0] || parts[0] || "?").slice(0, 2).toUpperCase();
}

export function PeopleAccess({ tenantId }: { tenantId: string }) {
  const [open, setOpen] = useState(true);
  const [filter, setFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [pendingId, setPendingId] = useState<string | null>(null);

  const path = "/api/ai-chat/access/people";
  const roster = useQuery<Person[]>({
    queryKey: ["ai-people", tenantId],
    queryFn: async () => {
      const res = await apiFetch(path);
      if (!res.ok) throw new Error();
      return (await res.json()).people;
    },
  });

  const toggle = useMutation({
    mutationFn: async (person: Person) => {
      setPendingId(person.id);
      const res = await apiFetch(`${path}/${encodeURIComponent(person.id)}`, {
        method: "PUT",
        body: JSON.stringify({ enabled: !person.grantedAt }),
      });
      if (!res.ok) throw new Error();
    },
    onSuccess: async () => {
      await roster.refetch();
      toast.success("Chat access updated");
    },
    onError: () => toast.error("Could not update access"),
    onSettled: () => setPendingId(null),
  });

  const people = roster.data ?? [];
  const allowedCount = useMemo(
    () => people.filter((p) => Boolean(p.grantedAt)).length,
    [people],
  );
  const teacherCount = useMemo(
    () => people.filter((p) => p.role.toLowerCase() === "teacher").length,
    [people],
  );
  const staffCount = useMemo(
    () => people.filter((p) => p.role.toLowerCase() === "staff").length,
    [people],
  );

  const visible = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return people.filter((p) => {
      if (roleFilter === "teacher" && p.role.toLowerCase() !== "teacher") return false;
      if (roleFilter === "staff" && p.role.toLowerCase() !== "staff") return false;
      if (roleFilter === "allowed" && !p.grantedAt) return false;
      if (!q) return true;
      return [p.name, p.email, p.role].join(" ").toLowerCase().includes(q);
    });
  }, [people, filter, roleFilter]);

  return (
    <section
      aria-label="Teacher and staff access"
      className="my-3 rounded-[20px] border border-black/[0.06] dark:border-zinc-800 bg-[#f8f8fa] dark:bg-zinc-900/60 overflow-hidden"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.03] cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white dark:bg-zinc-800 border border-black/[0.06] dark:border-zinc-700 text-zinc-800 dark:text-zinc-100 shadow-2xs">
            <Users className="size-4" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[14px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                Teacher &amp; staff access
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                  allowedCount > 0
                    ? "bg-[#ebf8f0] text-[#15803d] dark:bg-emerald-950/60 dark:text-emerald-300"
                    : "bg-white dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border border-black/[0.06] dark:border-zinc-700"
                }`}
              >
                {allowedCount > 0 && <Check className="size-3 stroke-[2.5]" />}
                {allowedCount} allowed
              </span>
            </div>
            <p className="mt-0.5 text-[11.5px] text-[#7f7f88] dark:text-zinc-400">
              Guidance &amp; drafting only · changes apply immediately · parents &amp; students excluded
            </p>
          </div>
        </div>
        <ChevronDown
          className={`size-4 shrink-0 text-zinc-400 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="px-4 pb-4 space-y-3 border-t border-black/[0.05] dark:border-zinc-800/80 pt-3">
          {/* Search + role filter pills */}
          <div className="space-y-2.5">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3.5 size-3.5 text-zinc-400" />
              <input
                type="search"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Search by name, email or role..."
                className="h-9 w-full rounded-full border border-black/[0.08] dark:border-zinc-700 bg-white dark:bg-zinc-900 pl-9 pr-9 text-[13px] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:focus:ring-white/15 transition-shadow"
              />
              {filter && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setFilter("")}
                  className="absolute right-2.5 grid size-5 place-items-center rounded-full text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <X className="size-3" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "all", label: `All (${people.length})` },
                  { id: "teacher", label: `Teachers (${teacherCount})` },
                  { id: "staff", label: `Staff (${staffCount})` },
                  { id: "allowed", label: `Allowed (${allowedCount})` },
                ] as const
              ).map((tab) => {
                const active = roleFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRoleFilter(tab.id)}
                    className={`h-7 rounded-full px-3 text-[11.5px] font-medium transition-colors cursor-pointer tabular-nums ${
                      active
                        ? "bg-[#0d0d0f] text-white dark:bg-white dark:text-zinc-950"
                        : "bg-white dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-300 border border-black/[0.06] dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* People list card */}
          <div className="rounded-2xl border border-black/[0.06] dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
            {roster.isError ? (
              <div className="flex flex-col items-center justify-center gap-2 py-8 px-4 text-center">
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  Unable to load teachers and staff.
                </p>
                <button
                  type="button"
                  onClick={() => void roster.refetch()}
                  className="h-8 rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3.5 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 cursor-pointer"
                >
                  Retry
                </button>
              </div>
            ) : roster.isLoading ? (
              <div className="flex items-center justify-center gap-2 py-8 text-xs text-muted-foreground">
                <Loader2 className="size-3.5 animate-spin" />
                <span>Loading team members...</span>
              </div>
            ) : !visible.length ? (
              <div className="py-8 px-4 text-center text-xs text-muted-foreground">
                No matching teachers or staff found.
              </div>
            ) : (
              <div className="max-h-60 overflow-y-auto divide-y divide-black/[0.05] dark:divide-zinc-800">
                {visible.map((p) => {
                  const isAllowed = Boolean(p.grantedAt);
                  const isTeacher = p.role.toLowerCase() === "teacher";
                  const isRowPending = toggle.isPending && pendingId === p.id;
                  return (
                    <div
                      key={p.id}
                      className="flex items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40"
                    >
                      <div
                        className={`grid size-9 shrink-0 place-items-center rounded-full text-xs font-bold ${
                          isTeacher
                            ? "bg-[#f0ecff] text-[#6d28d9] dark:bg-violet-950/60 dark:text-violet-300"
                            : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                        }`}
                      >
                        {getInitials(p.name)}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <p className="truncate text-[13.5px] font-semibold text-zinc-900 dark:text-zinc-100">
                            {p.name}
                          </p>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${
                              isTeacher
                                ? "bg-[#f0ecff] text-[#6d28d9] dark:bg-violet-950/60 dark:text-violet-300"
                                : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                            }`}
                          >
                            {p.role}
                          </span>
                        </div>
                        <p className="truncate text-[12px] text-[#7f7f88] dark:text-zinc-400">
                          {p.email}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={toggle.isPending}
                        onClick={() => toggle.mutate(p)}
                        className={`inline-flex items-center justify-center gap-1.5 h-8 min-w-[78px] shrink-0 rounded-full px-3.5 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                          isAllowed
                            ? "border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
                            : "bg-[#0d0d0f] hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-zinc-950"
                        }`}
                      >
                        {isRowPending ? (
                          <Loader2 className="size-3 animate-spin" />
                        ) : isAllowed ? (
                          <>
                            <span className="size-1.5 rounded-full bg-emerald-500" />
                            <span>Revoke</span>
                          </>
                        ) : (
                          <span>Allow</span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
