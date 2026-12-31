import { Skeleton } from "@/components/ui/skeleton";

type Metrics = Partial<Record<
  "totalStudents" | "maleStudents" | "femaleStudents" | "totalTeachers" | "attendanceRate" |
  "upcomingEvents" | "totalRevenue" | "totalParents" | "totalClasses" | "totalStaff", number
>>;

const number = new Intl.NumberFormat("en-IN");
const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

// The standard dashboard has a fixed set of metrics. Render those directly
// so the configurable OpenUI renderer loads only for the custom dashboard.
export function OverviewKpis({ isLoading, dashboardData }: { isLoading: boolean; dashboardData?: Metrics }) {
  const data = dashboardData ?? {};
  const boys = Number(data.maleStudents ?? 0);
  const girls = Number(data.femaleStudents ?? 0);
  const attendance = Math.round(data.attendanceRate ?? 0);
  const cards = [
    ["Total Students", number.format(data.totalStudents ?? 0), boys + girls ? `Boys ${number.format(boys)} · Girls ${number.format(girls)}` : "Enrolled students"],
    ["Total Teachers", number.format(data.totalTeachers ?? 0), "Active faculty"],
    ["Attendance Rate", `${attendance}%`, ""],
    ["Upcoming Events", number.format(data.upcomingEvents ?? 0), "This month"],
    ["Fee Revenue", rupees.format(data.totalRevenue ?? 0), "Collected this month"],
    ["Total Parents", number.format(data.totalParents ?? 0), "Registered guardians"],
    ["Total Classes", number.format(data.totalClasses ?? 0), "Active sections"],
    ["Total Staff", number.format(data.totalStaff ?? 0), "Non-teaching staff"],
  ] as const;

  return (
    <div className="space-y-4" aria-busy={isLoading}>
      {[cards.slice(0, 4), cards.slice(4)].map(row => (
        <dl key={row[0]?.[0]} className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border bg-border shadow-xs sm:grid-cols-4">
          {row.map(([label, value, note]) => (
            <div key={label} className="min-w-0 bg-card p-3 sm:p-4 lg:p-5">
              <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
              <dd className="mt-1">
                {isLoading && !dashboardData ? <Skeleton className="h-12 w-full" /> : (
                  <>
                    <span className="block text-lg font-semibold tabular-nums tracking-tight [overflow-wrap:anywhere] lg:text-2xl">{value}</span>
                    {note && <span className="mt-1 block text-[11px] text-muted-foreground">{note}</span>}
                    {label === "Attendance Rate" && (
                      <progress aria-label={label} className={`mt-2 block h-1.5 w-full overflow-hidden rounded-full ${attendance >= 85 ? "accent-emerald-500" : "accent-amber-500"}`} max={100} value={attendance} />
                    )}
                    {label === "Total Students" && boys + girls > 0 && (
                      <div aria-hidden className="mt-1 h-1 overflow-hidden rounded-full bg-pink-400">
                        <div className="h-full bg-blue-500" style={{ width: `${100 * boys / (boys + girls)}%` }} />
                      </div>
                    )}
                  </>
                )}
              </dd>
            </div>
          ))}
        </dl>
      ))}
    </div>
  );
}
