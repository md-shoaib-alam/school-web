import { useSelectedChild } from "@/features/students/hooks/use-selected-child";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { allPages } from "@/lib/all-pages";
import { feeSummary } from "@/features/fees/lib/fee-balances";
import { useAppStore } from "@/store/use-app-store";
import { useParentDashboard } from "@/lib/graphql/hooks";
import { Card, CardContent } from "@/components/ui/card";
import { CreditCard } from "lucide-react";
import { ErrorState } from "@/components/shared/error-state";
import type { StudentInfo, FeeRecord } from "@/types";

// Sub-components
import { FeeSummary } from "./FeeSummary";
import { FeeTable } from "./FeeTable";
import { FeesSkeleton } from "./FeesSkeleton";
import { ChildSelector } from "../../../students/parent/ChildSelector";

export function ParentFees() {
  const { currentUser } = useAppStore();
  const { data, isPending, isError } = useParentDashboard(currentUser?.name || "");
  const students = (data?.children || []) as unknown as StudentInfo[];
  const [activeTab, handleTabChange] = useSelectedChild(students);

  const selectedStudent = students.find(s => s.id === activeTab) ?? students[0];
  const { data: studentFees = [], isLoading, isError: failed, refetch } = useQuery({
    queryKey: ["fees", "parent", selectedStudent?.id],
    enabled: Boolean(selectedStudent?.id),
    queryFn: ({ signal }) => allPages<FeeRecord>(`/api/fees?studentId=${selectedStudent.id}`, signal),
  });
  const summary = useMemo(() => feeSummary(studentFees), [studentFees]);
  if (isError) return <ErrorState title="Unable to load students" message="Please reload the page to try again." />;
  if (failed) return <ErrorState title="Unable to load fees" message="Please try again in a moment." onRetry={() => refetch()} retryLabel="Retry" />;
  if (isPending || isLoading) return <FeesSkeleton />;

  if (students.length === 0) {
    return (
      <Card className="rounded-3xl border  bg-card shadow-sm">
        <CardContent className="p-16 text-center">
          <CreditCard className="size-12 mx-auto text-muted-foreground/40" />
          <h3 className="text-lg font-semibold text-foreground mt-4">
            No children found
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            No students are linked to your account.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-5 sm:space-y-6 pb-10 animate-fade-in select-none">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="inline-flex w-fit h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs">
          <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 shrink-0">
            <CreditCard className="size-3.5" aria-hidden="true" />
          </span>
          <h2 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap">
            Fee Management
          </h2>
        </div>
        <ChildSelector
          students={students}
          selectedStudentId={selectedStudent.id}
          onSelect={handleTabChange}
        />
      </div>


      <FeeSummary 
        total={summary.total}
        paid={summary.paid}
        pending={summary.pending}
        overdue={summary.overdue}
      />

      {selectedStudent && (
        <div className="mt-6 animate-in fade-in duration-300">
          <FeeTable key={selectedStudent.id}
            studentId={selectedStudent.id}
            fees={studentFees}
          />
        </div>
      )}
    </div>
  );
}
