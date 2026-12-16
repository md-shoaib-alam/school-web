import { ClassInfo, AttendanceRecord, GradeRecord, FeeRecord } from "@/types";
import { ChartConfig } from "@/components/ui/chart";

export interface AttendanceSummary {
  present: number;
  absent: number;
  total: number;
  presentPct: string;
  absentPct: string;
}

export interface DailyAttendance {
  date: string;
  present: number;
  absent: number;
}

export interface SubjectAverage {
  subject: string;
  averageMarks: number;
  maxMarks: number;
  studentCount: number;
  highestGrade: string;
}

export interface FeeSummary {
  totalFees: number;
  collected: number;
  pending: number;
}

export interface FeeTypeBreakdown {
  type: string;
  collected: number;
  pending: number;
}

export const attendanceChartConfig = {
  present: { label: "Present", color: "#0d9488" },
  absent: { label: "Absent", color: "#f43f5e" },
} satisfies ChartConfig;

export const gradeChartConfig = {
  count: { label: "Students", color: "#0d9488" },
} satisfies ChartConfig;

export const feeBreakdownConfig = {
  collected: { label: "Collected", color: "#0d9488" },
  pending: { label: "Pending", color: "#f59e0b" },
} satisfies ChartConfig;
