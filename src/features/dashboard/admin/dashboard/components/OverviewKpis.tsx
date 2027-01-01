"use client";

import { useRef, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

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
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  const cards = [
    ["Fee Revenue", rupees.format(data.totalRevenue ?? 0), "Collected this month"],
    ["Total Students", number.format(data.totalStudents ?? 0), boys + girls ? `Boys ${number.format(boys)} · Girls ${number.format(girls)}` : "Enrolled students"],
    ["Attendance Rate", `${attendance}%`, ""],
    ["Upcoming Events", number.format(data.upcomingEvents ?? 0), "This month"],
    ["Total Teachers", number.format(data.totalTeachers ?? 0), "Active faculty"],
    ["Total Parents", number.format(data.totalParents ?? 0), "Registered guardians"],
    ["Total Classes", number.format(data.totalClasses ?? 0), "Active sections"],
    ["Total Staff", number.format(data.totalStaff ?? 0), "Non-teaching staff"],
  ] as const;

  const rows = [cards.slice(0, 4), cards.slice(4)];

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el || el.clientWidth === 0) return;
    const next = Math.round(el.scrollLeft / el.clientWidth);
    setActiveSlide(Math.max(0, Math.min(rows.length - 1, next)));
  };

  const scrollToSlide = (index: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
    setActiveSlide(index);
  };

  return (
    <div aria-busy={isLoading}>
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        className="flex sm:flex-col gap-3 sm:gap-4 overflow-x-auto sm:overflow-visible snap-x snap-mandatory no-scrollbar scroll-smooth"
      >
        {rows.map((row) => (
          <dl
            key={row[0]?.[0]}
            className="w-full shrink-0 snap-center sm:w-auto sm:shrink grid grid-cols-2 gap-px overflow-hidden rounded-3xl border bg-border shadow-xs sm:grid-cols-4"
          >
            {row.map(([label, value, note]) => (
              <div key={label} className="min-w-0 bg-card p-4 lg:p-5 flex flex-col">
                <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
                <dd className="mt-1 flex-1 flex flex-col">
                  {isLoading && !dashboardData ? <Skeleton className="h-12 w-full" /> : (
                    <>
                      <span className="block text-lg font-semibold tabular-nums tracking-tight [overflow-wrap:anywhere] lg:text-2xl">{value}</span>
                      {note && <span className="mt-1 block text-[11px] text-muted-foreground">{note}</span>}
                      {label === "Attendance Rate" && (
                        <div className="mt-auto pt-2">
                          <progress aria-label={label} className={`block h-1.5 w-full overflow-hidden rounded-full ${attendance >= 85 ? "accent-emerald-500" : "accent-amber-500"}`} max={100} value={attendance} />
                        </div>
                      )}
                      {label === "Total Students" && boys + girls > 0 && (
                        <div aria-hidden className="mt-auto pt-2">
                          <div className="h-1.5 overflow-hidden rounded-full bg-pink-400">
                            <div className="h-full bg-blue-500" style={{ width: `${100 * boys / (boys + girls)}%` }} />
                          </div>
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

      {/* Mobile pagination dots */}
      <div className="flex sm:hidden items-center justify-center gap-1.5 mt-2.5" aria-label="KPI slide pagination">
        {rows.map((row, idx) => (
          <button
            key={row[0]?.[0]}
            type="button"
            aria-label={`Show KPI group ${idx + 1}`}
            aria-pressed={activeSlide === idx}
            onClick={() => scrollToSlide(idx)}
            className={cn(
              "h-1.5 rounded-full transition-all duration-300 cursor-pointer",
              activeSlide === idx ? "w-5 bg-brand" : "w-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/50"
            )}
          />
        ))}
      </div>
    </div>
  );
}
