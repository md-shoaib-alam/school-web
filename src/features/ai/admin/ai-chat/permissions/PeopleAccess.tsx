import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type Person = { id: string; name: string; email: string; role: string; grantedAt: string | null };
export function PeopleAccess({ tenantId }: { tenantId: string }) {
  const [filter, setFilter] = useState("");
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
      const res = await apiFetch(path + "/" + encodeURIComponent(person.id), {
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
  });
  const visible = roster.data?.filter((p) =>
    [p.name, p.email, p.role].join(" ").toLowerCase().includes(filter.trim().toLowerCase()),
  );
  return (
    <details className="py-3 text-sm">
      <summary className="cursor-pointer font-semibold">
        Teacher and staff access · {roster.data?.filter((p) => p.grantedAt).length ?? 0} allowed
      </summary>
      <p className="my-2 text-xs text-muted-foreground">
        Guidance and drafting only. Changes take effect immediately. Parents and students cannot use AI.
      </p>
      <input
        type="search"
        className="w-full rounded-xl border bg-background px-3 py-2"
        placeholder="Search by name, email or role"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />
      <div className="max-h-52 overflow-y-auto divide-y">
        {roster.isError
          ? "Unable to load people."
          : roster.isLoading
            ? "Loading…"
            : !visible?.length
              ? "No matching people"
              : visible.map((p) => (
                  <div className="flex items-center gap-2 py-2" key={p.id}>
                    <div className="min-w-0 flex-1">
                      <p className="truncate">{p.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {p.role} · {p.email}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant={p.grantedAt ? "outline" : "default"}
                      disabled={toggle.isPending}
                      onClick={() => toggle.mutate(p)}
                    >
                      {p.grantedAt ? "Revoke" : "Allow"}
                    </Button>
                  </div>
                ))}
      </div>
    </details>
  );
}
