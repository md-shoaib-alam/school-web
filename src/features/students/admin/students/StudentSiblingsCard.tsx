"use client";

import { Users, ChevronRight } from "lucide-react";

interface StudentSiblingsCardProps {
  siblings: any[];
  onSelectStudent?: (studentId: string) => void;
  dimmed?: boolean;
}

export function StudentSiblingsCard({ siblings, onSelectStudent, dimmed }: StudentSiblingsCardProps) {
  return (
    <div
      className={`rounded-2xl border  bg-card p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] transition-[opacity,filter] duration-300 ${
        dimmed ? "opacity-60 blur-[1.5px]" : ""
      }`}
    >
      {/* ────────────────────────────────────────────────────────── */}
      {/* CARD 4: Siblings (View Only - No Edit Button)             */}
      {/* ────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b ">
        <div className="flex items-center gap-2 text-foreground font-semibold text-sm sm:text-base">
          <Users className="size-4 text-emerald-600" />
          Siblings
        </div>
        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-muted text-foreground">
          {siblings.length} {siblings.length === 1 ? "Sibling" : "Siblings"}
        </span>
      </div>

      <div className="space-y-2.5">
        {siblings.map((sib: any) => {
          const sibInitials = sib.name
            ? sib.name
                .split(" ")
                .map((n: string) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()
            : "ST";
          return (
            <div
              key={sib.id}
              onClick={() => onSelectStudent && onSelectStudent(sib.id)}
              className="flex items-center justify-between p-3.5 rounded-xl bg-muted border  hover:bg-emerald-50/60 dark:hover:bg-emerald-950/20 hover:border-emerald-200/80 dark:hover:border-emerald-800/60 transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-3.5">
                <div className="size-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 flex items-center justify-center text-xs font-bold shrink-0">
                  {sibInitials}
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground">
                    {sib.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {sib.gender?.toLowerCase() === "female"
                      ? "Sister"
                      : sib.gender?.toLowerCase() === "male"
                        ? "Brother"
                        : "Sibling"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-semibold text-foreground">
                    {sib.className || "Unassigned"}
                  </p>
                  {sib.rollNumber && (
                    <p className="text-xs text-muted-foreground">
                      Roll No: {sib.rollNumber}
                    </p>
                  )}
                </div>
                <ChevronRight className="size-4 text-muted-foreground shrink-0" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
