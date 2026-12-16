import { FamilyBilling } from "./FamilyBilling";
import { useSelectedChild } from "@/features/students/hooks/use-selected-child";
import { useQuery } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { allPages } from "@/lib/all-pages";
import { feeSummary } from "@/features/fees/lib/fee-balances";
import { useAppStore } from "@/store/use-app-store";
import { useParentDashboard } from "@/lib/graphql/hooks";
import { Card, CardContent } from "@/components/ui/card";
import { CreditCard } from "lucide-react";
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
  const isPremium = Boolean(
    data?.subscriptionPlan && 
    (data.subscriptionPlan.toLowerCase().includes('premium') || data.subscriptionPlan.toLowerCase().includes('standard'))
  );

  const [activeTab, handleTabChange] = useSelectedChild(students);

  const selectedStudent = students.find(s => s.id === activeTab) ?? students[0];
  const { data: studentFees = [], isLoading, isError: failed, refetch } = useQuery({
    queryKey: ["fees", "parent", selectedStudent?.id],
    enabled: Boolean(selectedStudent?.id),
    queryFn: ({ signal }) => allPages<FeeRecord>(`/api/fees?studentId=${selectedStudent.id}`, signal),
  });
  const summary = useMemo(() => feeSummary(studentFees), [studentFees]);
  if (isError) return <p role="alert">Unable to load students. Please reload.</p>;
  if (failed) return <button onClick={() => refetch()}>Unable to load fees. Retry</button>;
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
    <div className="space-y-6 pb-10 animate-fade-in select-none">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b  pb-5">
        <div className="space-y-3.5 text-left">
          <div className="flex items-center gap-2">
            <CreditCard className="size-5 text-amber-600" />
            <h2 className="text-lg font-semibold text-foreground uppercase tracking-tight">
              Fee Management
            </h2>
          </div>
          {/* Children switcher */}
          <ChildSelector 
            students={students} 
            selectedStudentId={selectedStudent.id} 
            onSelect={handleTabChange} 
          />
        </div>
      </div>

      {selectedStudent && <FamilyBilling studentId={selectedStudent.id} name={selectedStudent.name} />}
      <FeeSummary 
        total={summary.total}
        paid={summary.paid}
        pending={summary.pending}
        overdue={summary.overdue}
      />

      {selectedStudent && (
        <div className="mt-6 animate-in fade-in duration-300">
          <FeeTable key={selectedStudent.id}
            studentName={selectedStudent.name}
            fees={studentFees}
            isPremium={isPremium}
          />
        </div>
      )}
    </div>
  );
}
