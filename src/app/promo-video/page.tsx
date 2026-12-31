"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import * as RechartsLib from "recharts";
import {
  LayoutDashboard,
  GraduationCap,
  CalendarCheck,
  IndianRupee,
  FileSpreadsheet,
  Megaphone,
  Sparkles,
  Bus,
  CheckCircle2,
  ArrowRight,
  RotateCcw,
  ShieldCheck,
  Zap,
  Globe,
  UserPlus,
  Users,
  Clock,
  Receipt,
  Award,
  BookOpen,
  Calendar,
  TicketCheck,
  FileDown,
  Lock,
  QrCode,
  ArrowUpRight,
  BadgeCheck,
  Wallet,
  RotateCw,
  Building2,
  Printer,
  FileCheck2,
  Bell,
} from "lucide-react";

import { WelcomeBanner } from "@/features/dashboard/admin/dashboard/components/WelcomeBanner";
import { MetricStats } from "@/features/dashboard/admin/dashboard/components/MetricStats";
import { MonthlyTrend } from "@/features/dashboard/admin/dashboard/components/MonthlyTrend";
import { FeePieDistribution } from "@/features/dashboard/admin/dashboard/components/FeePieDistribution";
import { ClassDistribution } from "@/features/dashboard/admin/dashboard/components/ClassDistribution";
import { RecentNotices } from "@/features/dashboard/admin/dashboard/components/RecentNotices";
import AIChatShowcase, {
  DEFAULT_SCENARIOS,
} from "@/features/ai/admin/ai-connect/AIChatShowcase";

/* -------------------------------------------------------------------------- */
/* Demo Data (realistic Indian school — zero backend calls)                   */
/* -------------------------------------------------------------------------- */

const DEMO_SUMMARY = {
  totalStudents: 1248,
  totalTeachers: 68,
  attendanceRate: 96.4,
  upcomingEvents: 6,
};

const DEMO_METRICS = {
  totalRevenue: 4860000,
  totalParents: 942,
  totalClasses: 38,
  totalStaff: 94,
};

const DEMO_FEE_TREND = [
  { month: "Jul", amount: 640000 },
  { month: "Aug", amount: 720000 },
  { month: "Sep", amount: 890000 },
  { month: "Oct", amount: 760000 },
  { month: "Nov", amount: 840000 },
  { month: "Dec", amount: 1010000 },
];

const DEMO_ATTENDANCE_TREND = [
  { month: "Jul", rate: 93.8, records: 24 },
  { month: "Aug", rate: 94.5, records: 25 },
  { month: "Sep", rate: 95.9, records: 24 },
  { month: "Oct", rate: 95.2, records: 22 },
  { month: "Nov", rate: 96.1, records: 24 },
  { month: "Dec", rate: 96.4, records: 20 },
];

const DEMO_FEE_PIE = [
  { type: "tuition", collected: 3120000 },
  { type: "transport", collected: 840000 },
  { type: "hostel", collected: 560000 },
  { type: "activities", collected: 340000 },
];

const DEMO_CLASS_DIST = [
  { name: "Class 1 - A", students: 124 },
  { name: "Class 2 - A", students: 118 },
  { name: "Class 3 - A", students: 132 },
  { name: "Class 4 - A", students: 128 },
  { name: "Class 5 - A", students: 146 },
  { name: "Class 6 - A", students: 152 },
  { name: "Class 7 - A", students: 148 },
  { name: "Class 8 - A", students: 144 },
  { name: "Class 9 - A", students: 84 },
  { name: "Class 10 - A", students: 72 },
];

const DEMO_NOTICES = [
  {
    id: "n1",
    title: "Term 2 Fee Payment Deadline — Dec 31",
    content: "Automated reminders sent to 42 pending parent accounts via SMS & app.",
    priority: "urgent",
    authorName: "Principal Office",
    createdAt: "2026-12-28T09:00:00Z",
  },
  {
    id: "n2",
    title: "Annual Sports & Cultural Day Schedule",
    content: "Full event timetable and house rosters published to all staff & parents.",
    priority: "important",
    authorName: "Activity Cell",
    createdAt: "2026-12-26T11:30:00Z",
  },
  {
    id: "n3",
    title: "Winter Parent-Teacher Meeting",
    content: "Slot bookings open for Classes 1–12 across all campus wings.",
    priority: "normal",
    authorName: "Academic Coordinator",
    createdAt: "2026-12-24T08:15:00Z",
  },
];

const DEMO_STUDENTS = [
  { id: "DPA-2601", name: "Aarav Sharma", cls: "Class 10 - A", parent: "Rajesh Sharma", fee: "Paid", status: "Active" },
  { id: "DPA-2602", name: "Ananya Verma", cls: "Class 9 - B", parent: "Neha Verma", fee: "Paid", status: "Active" },
  { id: "DPA-2603", name: "Rohan Kulkarni", cls: "Class 8 - A", parent: "Suresh Kulkarni", fee: "Partial", status: "Active" },
  { id: "DPA-2604", name: "Ishita Patel", cls: "Class 7 - C", parent: "Amit Patel", fee: "Paid", status: "Promoted" },
  { id: "DPA-2605", name: "Kabir Singh", cls: "Class 6 - A", parent: "Vikram Singh", fee: "Paid", status: "Active" },
];

const DEMO_ATTENDANCE_REGISTER = [
  { roll: "01", name: "Aarav Sharma", status: "P", time: "08:02 AM", method: "Biometric" },
  { roll: "02", name: "Ananya Verma", status: "P", time: "08:04 AM", method: "QR Card" },
  { roll: "03", name: "Devansh Gupta", status: "L", time: "08:29 AM", method: "Manual" },
  { roll: "04", name: "Ishita Patel", status: "P", time: "07:58 AM", method: "Biometric" },
  { roll: "05", name: "Kabir Singh", status: "A", time: "—", method: "SMS Sent" },
  { roll: "06", name: "Meera Nair", status: "P", time: "08:01 AM", method: "QR Card" },
];

const DEMO_TIMETABLE = [
  { period: "P1 · 8:30", mon: "Maths", tue: "Physics", wed: "English", thu: "Maths", fri: "Chemistry" },
  { period: "P2 · 9:15", mon: "English", tue: "Maths", wed: "Computer", thu: "Biology", fri: "Hindi" },
  { period: "P3 · 10:00", mon: "Science", tue: "History", wed: "Maths", thu: "English", fri: "Lab" },
  { period: "P4 · 11:00", mon: "Computer", tue: "English", wed: "Physics", thu: "Sports", fri: "Maths" },
];

const DEMO_ROUTES = [
  { route: "Route 01 · Civil Lines", bus: "DL-1PC-4821", seats: "38/42", driver: "Ramesh Yadav", status: "On Route" },
  { route: "Route 04 · Rohini Sec-7", bus: "DL-1PC-9104", seats: "40/42", driver: "Manoj Kumar", status: "Arrived" },
  { route: "Route 07 · Dwarka Link", bus: "DL-1PC-3318", seats: "34/40", driver: "Satish Verma", status: "On Route" },
];

const AI_LAUNCH_SCENARIOS = [DEFAULT_SCENARIOS[1], DEFAULT_SCENARIOS[0]];

/* -------------------------------------------------------------------------- */
/* Scene Timing (total = 52.0s — 10 comprehensive scenes)                     */
/* -------------------------------------------------------------------------- */

export const SCENE_TIMINGS = [
  { id: "hero", start: 0, duration: 3500 },
  { id: "dashboard", start: 3500, duration: 5400 },
  { id: "admissions", start: 8900, duration: 5400 },
  { id: "attendance", start: 14300, duration: 5400 },
  { id: "fees", start: 19700, duration: 5800 },
  { id: "exams", start: 25500, duration: 5400 },
  { id: "academics", start: 30900, duration: 5300 },
  { id: "comms", start: 36200, duration: 5200 },
  { id: "adminops", start: 41400, duration: 5200 },
  { id: "ai", start: 46600, duration: 6400 },
  { id: "outro", start: 53000, duration: 5000 },
] as const;

const TOTAL_MS = 58000;

/* -------------------------------------------------------------------------- */
/* Exact Nutkhut ERP Brand Shield (from src/app/icon.svg)                     */
/* -------------------------------------------------------------------------- */

function BrandShield({ size = 84 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className="drop-shadow-[0_18px_45px_rgba(10,97,238,0.45)]"
    >
      <defs>
        <linearGradient id="pv-bg" x1="0.12" y1="0" x2="0.82" y2="1">
          <stop offset="0%" stopColor="#338AFF" />
          <stop offset="44%" stopColor="#0A61EE" />
          <stop offset="100%" stopColor="#031F63" />
        </linearGradient>
        <radialGradient id="pv-topBloom" cx="46%" cy="4%" r="58%">
          <stop offset="0%" stopColor="#BFDBFE" stopOpacity="0.58" />
          <stop offset="52%" stopColor="#3B82F6" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#0A61EE" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pv-caustic" cx="52%" cy="94%" r="48%">
          <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#031F63" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pv-tileSheen" x1="0" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.24" />
          <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="pv-rim" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#F0F9FF" stopOpacity="0.8" />
          <stop offset="34%" stopColor="#93C5FD" stopOpacity="0.28" />
          <stop offset="70%" stopColor="#2563EB" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#93C5FD" stopOpacity="0.44" />
        </linearGradient>
        <linearGradient id="pv-shieldFill" x1="0" y1="0" x2="0.28" y2="1">
          <stop offset="0%" stopColor="#E8F5FF" stopOpacity="0.88" />
          <stop offset="38%" stopColor="#7CC4FF" stopOpacity="0.52" />
          <stop offset="78%" stopColor="#2563EB" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#1E3A8A" stopOpacity="0.34" />
        </linearGradient>
        <linearGradient id="pv-shieldInner" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0C4FD1" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#041D63" stopOpacity="0.42" />
        </linearGradient>
        <linearGradient id="pv-shieldRim" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="38%" stopColor="#DBEAFE" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#93C5FD" stopOpacity="0.62" />
        </linearGradient>
        <linearGradient id="pv-gold" x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="36%" stopColor="#FBBF24" />
          <stop offset="78%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id="pv-nWhite" x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="58%" stopColor="#F4F9FF" />
          <stop offset="100%" stopColor="#D8E9FF" />
        </linearGradient>
        <clipPath id="pv-tileClip">
          <rect width="64" height="64" rx="16" />
        </clipPath>
        <clipPath id="pv-shieldClip">
          <path d="M32 8.5 L51.5 14.8 V31.6 C51.5 43.3 43.4 51.8 32 55.6 C20.6 51.8 12.5 43.3 12.5 31.6 V14.8 Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#pv-tileClip)">
        <rect width="64" height="64" rx="16" fill="url(#pv-bg)" />
        <rect width="64" height="64" rx="16" fill="url(#pv-topBloom)" />
        <rect width="64" height="64" rx="16" fill="url(#pv-caustic)" />
        <ellipse cx="22" cy="7" rx="37" ry="22" fill="url(#pv-tileSheen)" />
      </g>
      <rect x="0.55" y="0.55" width="62.9" height="62.9" rx="15.45" fill="none" stroke="url(#pv-rim)" strokeWidth="1.15" />
      <g clipPath="url(#pv-shieldClip)">
        <path d="M32 8.5 L51.5 14.8 V31.6 C51.5 43.3 43.4 51.8 32 55.6 C20.6 51.8 12.5 43.3 12.5 31.6 V14.8 Z" fill="url(#pv-shieldFill)" />
        <path d="M32 12 L48.2 17.2 V31.5 C48.2 41.2 41.4 48.5 32 51.9 C22.6 48.5 15.8 41.2 15.8 31.5 V17.2 Z" fill="url(#pv-shieldInner)" stroke="#FFFFFF" strokeOpacity="0.24" strokeWidth="0.6" />
        <path d="M6 25 L58 5 L58 14 L6 34 Z" fill="#FFFFFF" opacity="0.15" />
      </g>
      <path d="M32 8.5 L51.5 14.8 V31.6 C51.5 43.3 43.4 51.8 32 55.6 C20.6 51.8 12.5 43.3 12.5 31.6 V14.8 Z" fill="none" stroke="url(#pv-shieldRim)" strokeWidth="1" strokeLinejoin="round" />
      <path d="M19.5 21.8 L32 17.6 L44.5 21.8 L44.5 24.7 L32 20.5 L19.5 24.7 Z" fill="url(#pv-gold)" />
      <path d="M32 11.4 L33.1 13.7 L35.4 14.8 L33.1 15.9 L32 18.2 L30.9 15.9 L28.6 14.8 L30.9 13.7 Z" fill="url(#pv-gold)" />
      <path d="M25.5 42.2 V28.2 L38.5 42.2 V28.2" fill="none" stroke="url(#pv-nWhite)" strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Shared Theme Chrome                                                        */
/* -------------------------------------------------------------------------- */

function BrowserWindow({
  url,
  dark = false,
  children,
}: {
  url: string;
  dark?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`w-full rounded-3xl border overflow-hidden ${
        dark
          ? "border-[#2A2D34] bg-[#1C1E23] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.75)]"
          : "border-[#E6E8EC] bg-white shadow-[0_32px_90px_-20px_rgba(17,17,19,0.14)]"
      }`}
    >
      <div
        className={`flex items-center gap-3 px-5 py-3 border-b ${
          dark
            ? "bg-[#14161A] border-[#2A2D34]"
            : "bg-[#F7F8FA] border-[#E6E8EC]"
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="size-3 rounded-full bg-rose-400" />
          <span className="size-3 rounded-full bg-amber-400" />
          <span className="size-3 rounded-full bg-emerald-400" />
        </div>
        <div
          className={`mx-auto flex items-center gap-2 rounded-lg border px-4 py-1 text-xs font-medium min-w-[340px] justify-center ${
            dark
              ? "bg-[#1C1E23] border-[#2A2D34] text-[#9BA1AA]"
              : "bg-white border-[#E6E8EC] text-[#5C616A]"
          }`}
        >
          <span className="size-2 rounded-full bg-[#059669]" />
          {url}
        </div>
        <div className="w-12" />
      </div>
      {children}
    </div>
  );
}

function AdminSidebar({ active }: { active: string }) {
  const nav = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "students", label: "Admissions & Students", icon: GraduationCap },
    { id: "attendance", label: "Attendance & Leaves", icon: CalendarCheck },
    { id: "fees", label: "Fees & Cash Register", icon: IndianRupee },
    { id: "exams", label: "Exams & Certificates", icon: FileSpreadsheet },
    { id: "academics", label: "Academics & Timetable", icon: BookOpen },
    { id: "transport", label: "Transport & Routes", icon: Bus },
    { id: "notices", label: "Notices & Calendar", icon: Megaphone },
    { id: "reports", label: "Reports & Roles", icon: ShieldCheck },
    { id: "ai", label: "AI Connect", icon: Sparkles },
  ];

  return (
    <aside className="w-[228px] shrink-0 border-r border-[#E6E8EC] bg-white p-4 flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2.5 px-2 pb-4 mb-3 border-b border-[#E6E8EC]">
          <BrandShield size={32} />
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#111113] leading-tight truncate">
              Nutkhut ERP
            </p>
            <p className="text-[10px] font-medium text-[#5C616A] truncate">
              Delhi Public Academy
            </p>
          </div>
        </div>
        <div className="space-y-0.5">
          {nav.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === active;
            return (
              <div
                key={item.id}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium ${
                  isActive
                    ? "bg-[#0A61EE] text-white shadow-sm shadow-blue-500/25"
                    : "text-[#4C515B]"
                }`}
              >
                <Icon className="size-3.5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="rounded-xl bg-[#F4F5F7] border border-[#E6E8EC] p-3">
        <div className="flex items-center gap-2 text-[11px] font-semibold text-[#059669]">
          <span className="size-2 rounded-full bg-[#059669]" />
          School Admin Live
        </div>
        <p className="text-[10px] text-[#5C616A] mt-0.5">AY 2026–27 · Synced</p>
      </div>
    </aside>
  );
}

function SceneHeader({
  eyebrow,
  title,
  pills,
  dark = false,
  accentClass = "text-[#0A61EE]",
}: {
  eyebrow: string;
  title: string;
  pills?: string[];
  dark?: boolean;
  accentClass?: string;
}) {
  return (
    <div className="relative z-10 flex items-end justify-between mb-6 gap-6">
      <div>
        <p className={`text-xs font-bold tracking-[0.18em] uppercase mb-1.5 ${accentClass}`}>
          {eyebrow}
        </p>
        <h2
          className={`text-[40px] leading-[1.1] font-bold tracking-[-0.025em] ${
            dark ? "text-[#F4F5F7]" : "text-[#111113]"
          }`}
        >
          {title}
        </h2>
      </div>
      {pills && pills.length > 0 && (
        <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
          {pills.map((pill) => (
            <span
              key={pill}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border ${
                dark
                  ? "bg-[#1C1E23] border-[#2A2D34] text-[#F4F5F7]"
                  : "bg-white border-[#E6E8EC] text-[#111113] shadow-2xs"
              }`}
            >
              {pill}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Scene 1: Hero Reveal                                                       */
/* -------------------------------------------------------------------------- */

function SceneHero() {
  return (
    <motion.div
      key="hero"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full h-full flex flex-col items-center justify-center bg-[#0A0A0A] text-[#F4F5F7] overflow-hidden"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(10,97,238,0.28),transparent_62%)]" />
      <div className="absolute inset-0 opacity-[0.18] bg-[radial-gradient(#3B3F48_1px,transparent_1px)] [background-size:26px_26px]" />

      <div className="relative z-10 flex flex-col items-center text-center px-12 max-w-[1220px]">
        <motion.div
          initial={{ scale: 0.72, y: 18 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mb-8"
        >
          <BrandShield size={112} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18, duration: 0.45 }}
          className="inline-flex items-center gap-2 rounded-full border border-[#0A61EE]/40 bg-[#0A61EE]/15 px-4 py-1.5 text-xs font-semibold tracking-[0.18em] text-[#60A5FA] uppercase mb-6"
        >
          <Sparkles className="size-3.5" />
          Nutkhut ERP · Complete School Admin Suite
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="text-[76px] leading-[1.03] font-bold tracking-[-0.035em]"
        >
          Every workflow your school runs.
          <br />
          <span className="bg-gradient-to-r from-[#60A5FA] via-[#34D399] to-[#38BDF8] bg-clip-text text-transparent">
            All in one calm platform.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.52, duration: 0.5 }}
          className="mt-6 text-2xl text-[#9BA1AA] font-normal max-w-[820px]"
        >
          Admissions, attendance, fees, exams, transport, notices, reports, and AI — built specifically for modern School Admins.
        </motion.p>
      </div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Scene 2: Command Center Dashboard (Real Components)                        */
/* -------------------------------------------------------------------------- */

function SceneDashboard() {
  return (
    <motion.div
      key="dashboard"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.45 }}
      className="relative w-full h-full bg-[#F4F5F7] text-[#111113] overflow-hidden flex flex-col justify-center px-16 py-10"
    >
      <div className="absolute -top-40 right-0 size-[640px] rounded-full bg-[#0A61EE]/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 left-0 size-[520px] rounded-full bg-[#059669]/10 blur-3xl pointer-events-none" />

      <SceneHeader
        eyebrow="01 · School Command Center"
        title="Every metric that matters, live at a glance."
        pills={["Real-time KPIs", "Fee & Attendance Trends", "Light & Dark Theme"]}
      />

      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.12, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10"
      >
        <BrowserWindow url="nutkhut-erp.com/delhi-public-academy/admin/dashboard">
          <div className="flex bg-[#F4F5F7] h-[740px]">
            <AdminSidebar active="dashboard" />
            <main className="flex-1 p-6 space-y-5 overflow-hidden">
              <WelcomeBanner
                userName="R. K. Verma"
                tenantName="Delhi Public Academy"
                isLoading={false}
                summaryData={DEMO_SUMMARY}
              />
              <MetricStats isLoading={false} data={DEMO_METRICS} />
              <div className="grid grid-cols-4 gap-4">
                <MonthlyTrend kind="fees" data={DEMO_FEE_TREND} isLoading={false} recharts={RechartsLib} />
                <MonthlyTrend kind="attendance" data={DEMO_ATTENDANCE_TREND} isLoading={false} recharts={RechartsLib} />
              </div>
            </main>
          </div>
        </BrowserWindow>
      </motion.div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Scene 3: Admissions, Registration & Student Directory                      */
/* -------------------------------------------------------------------------- */

function SceneAdmissions() {
  return (
    <motion.div
      key="admissions"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.45 }}
      className="relative w-full h-full bg-[#F4F5F7] text-[#111113] overflow-hidden flex flex-col justify-center px-16 py-10"
    >
      <div className="absolute -top-32 left-10 size-[580px] rounded-full bg-[#0A61EE]/10 blur-3xl pointer-events-none" />

      <SceneHeader
        eyebrow="02 · Admissions, Students & Promotions"
        title="From online admission form to annual promotion."
        pills={["Digital Registration", "Parent Account Linking", "One-Click Promotions"]}
      />

      <div className="relative z-10 grid grid-cols-12 gap-6 items-stretch">
        {/* Online Admission Form Card */}
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.55 }}
          className="col-span-4 rounded-3xl bg-white border border-[#E6E8EC] p-6 shadow-sm flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <span className="grid size-10 place-items-center rounded-2xl bg-[#0A61EE]/10 text-[#0A61EE]">
                  <UserPlus className="size-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-[#111113]">Online Admission</h3>
                  <p className="text-xs text-[#5C616A]">Public school registration form</p>
                </div>
              </div>
              <span className="rounded-full bg-[#059669]/10 text-[#059669] px-2.5 py-1 text-[11px] font-bold">
                AY 2026–27
              </span>
            </div>

            <div className="space-y-3">
              {[
                { label: "Student Name", value: "Aarav Sharma" },
                { label: "Applying For", value: "Class 10 · Section A" },
                { label: "Parent / Guardian", value: "Rajesh Sharma · +91 98110 44210" },
                { label: "Documents Verified", value: "Birth Cert · Transfer Cert · Photo" },
              ].map((field, i) => (
                <motion.div
                  key={field.label}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.12 }}
                  className="rounded-xl bg-[#F4F5F7] border border-[#E6E8EC] px-3.5 py-2.5"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6B717B]">
                    {field.label}
                  </p>
                  <p className="text-sm font-semibold text-[#111113] mt-0.5">{field.value}</p>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between rounded-2xl bg-[#0A61EE] px-4 py-3 text-white">
            <span className="text-sm font-semibold">Auto-generate Roll No & Parent Login</span>
            <CheckCircle2 className="size-5 shrink-0" />
          </div>
        </motion.div>

        {/* Student Directory + Promotions */}
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.55 }}
          className="col-span-8 flex flex-col gap-5"
        >
          <div className="rounded-3xl bg-white border border-[#E6E8EC] p-6 shadow-sm flex-1">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <Users className="size-5 text-[#0A61EE]" />
                <h3 className="text-base font-bold">Student & Parent Registry</h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-[#F4F5F7] px-3 py-1.5 text-xs font-semibold text-[#111113]">
                  1,248 Active Students
                </span>
                <span className="rounded-lg bg-[#0A61EE]/10 px-3 py-1.5 text-xs font-semibold text-[#0A61EE]">
                  942 Linked Parents
                </span>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#E6E8EC]">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7F8FA] text-[11px] font-bold uppercase tracking-wider text-[#5C616A]">
                  <tr>
                    <th className="px-4 py-3">Reg ID</th>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Class</th>
                    <th className="px-4 py-3">Parent</th>
                    <th className="px-4 py-3">Fee</th>
                    <th className="px-4 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E8EC]">
                  {DEMO_STUDENTS.map((s) => (
                    <tr key={s.id} className="bg-white">
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#0A61EE]">{s.id}</td>
                      <td className="px-4 py-3.5 font-semibold text-[#111113]">{s.name}</td>
                      <td className="px-4 py-3.5 text-[#5C616A]">{s.cls}</td>
                      <td className="px-4 py-3.5 text-[#5C616A]">{s.parent}</td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            s.fee === "Paid"
                              ? "bg-[#059669]/10 text-[#059669]"
                              : "bg-[#d97706]/10 text-[#d97706]"
                          }`}
                        >
                          {s.fee}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            s.status === "Promoted"
                              ? "bg-[#0A61EE]/10 text-[#0A61EE]"
                              : "bg-[#F0F1F4] text-[#4C515B]"
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {[
              { icon: ArrowUpRight, title: "Bulk Class Promotion", desc: "Move entire sections to next session in 1 click" },
              { icon: FileDown, title: "Bulk Excel/CSV Import", desc: "Onboard hundreds of students in seconds" },
              { icon: FileCheck2, title: "Parent & Document Vault", desc: "Sibling linking, IDs & certificates attached" },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-2xl bg-white border border-[#E6E8EC] p-4 flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#0A61EE]/10 text-[#0A61EE]">
                  <Icon className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-bold text-[#111113]">{title}</p>
                  <p className="text-xs text-[#5C616A] mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Scene 4: Daily Attendance Register, Staff & Leaves (Dark Theme)            */
/* -------------------------------------------------------------------------- */

function SceneAttendance() {
  return (
    <motion.div
      key="attendance"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.45 }}
      className="relative w-full h-full bg-[#0A0A0A] text-[#F4F5F7] overflow-hidden flex flex-col justify-center px-16 py-10"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_25%_30%,rgba(52,211,153,0.14),transparent_55%),radial-gradient(ellipse_at_80%_70%,rgba(10,97,238,0.2),transparent_55%)]" />

      <SceneHeader
        eyebrow="03 · Attendance, Templates & Leaves"
        title="Mark the entire register in seconds — not periods."
        pills={["Student Register", "Sheet Templates", "Staff Biometric & QR", "Leave Approvals"]}
        dark
        accentClass="text-[#34D399]"
      />

      <div className="relative z-10 grid grid-cols-12 gap-6 items-stretch">
        {/* Daily Register */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.55 }}
          className="col-span-8 rounded-3xl bg-[#1C1E23] border border-[#2A2D34] p-6"
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-2xl bg-[#34D399]/15 text-[#34D399]">
                <CalendarCheck className="size-5" />
              </span>
              <div>
                <h3 className="text-lg font-bold">Class 10 - A · Daily Register</h3>
                <p className="text-xs text-[#9BA1AA]">Today, Dec 30 · Auto parent alerts enabled</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold">
              <span className="rounded-full bg-[#34D399]/15 text-[#34D399] px-3 py-1">40 Present</span>
              <span className="rounded-full bg-[#fbbf24]/15 text-[#fbbf24] px-3 py-1">2 Late</span>
              <span className="rounded-full bg-rose-500/15 text-rose-400 px-3 py-1">1 Absent</span>
            </div>
          </div>

          <div className="space-y-2.5">
            {DEMO_ATTENDANCE_REGISTER.map((row, i) => (
              <motion.div
                key={row.roll}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.22 + i * 0.08 }}
                className="flex items-center justify-between rounded-2xl bg-[#262930]/80 border border-[#2A2D34] px-4 py-3"
              >
                <div className="flex items-center gap-4">
                  <span className="font-mono text-xs text-[#9BA1AA] w-6">{row.roll}</span>
                  <span className="font-semibold text-sm text-[#F4F5F7]">{row.name}</span>
                </div>
                <div className="flex items-center gap-5">
                  <span className="text-xs text-[#9BA1AA] flex items-center gap-1.5">
                    <Clock className="size-3.5" />
                    {row.time}
                  </span>
                  <span className="rounded-md bg-white/5 border border-white/10 px-2.5 py-0.5 text-[11px] font-medium text-[#9BA1AA]">
                    {row.method}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {(["P", "L", "A"] as const).map((code) => {
                      const active = row.status === code;
                      const style = active
                        ? code === "P"
                          ? "bg-[#34D399] text-[#0A0A0A]"
                          : code === "L"
                          ? "bg-[#fbbf24] text-[#0A0A0A]"
                          : "bg-rose-500 text-white"
                        : "bg-[#1C1E23] text-[#6B717B] border border-[#2A2D34]";
                      return (
                        <span
                          key={code}
                          className={`grid size-7 place-items-center rounded-lg text-xs font-bold ${style}`}
                        >
                          {code}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Right column: Staff attendance + Leave approvals */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28, duration: 0.55 }}
          className="col-span-4 flex flex-col gap-5"
        >
          <div className="rounded-3xl bg-[#1C1E23] border border-[#2A2D34] p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold">Staff Attendance</h3>
              <span className="text-xs font-semibold text-[#34D399]">97.8% On Time</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Teachers Present", val: "66 / 68", color: "text-[#34D399]" },
                { label: "Support Staff", val: "26 / 26", color: "text-[#60A5FA]" },
                { label: "Late Check-ins", val: "2", color: "text-[#fbbf24]" },
                { label: "On Approved Leave", val: "2", color: "text-[#9BA1AA]" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl bg-[#262930] border border-[#2A2D34] p-3.5">
                  <p className="text-[11px] text-[#9BA1AA]">{stat.label}</p>
                  <p className={`text-xl font-bold mt-1 tabular-nums ${stat.color}`}>{stat.val}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-[#1C1E23] border border-[#2A2D34] p-6 flex-1">
            <h3 className="text-base font-bold mb-4">Leave Requests Queue</h3>
            <div className="space-y-3">
              {[
                { name: "Priya Sharma · Math", days: "2 days · Medical", badge: "Approved", cls: "bg-[#34D399]/15 text-[#34D399]" },
                { name: "Amit Verma · Sports", days: "1 day · Personal", badge: "Pending", cls: "bg-[#fbbf24]/15 text-[#fbbf24]" },
                { name: "S. Nair · Exam Cell", days: "3 days · Casual", badge: "Approved", cls: "bg-[#34D399]/15 text-[#34D399]" },
              ].map((req) => (
                <div key={req.name} className="flex items-center justify-between rounded-2xl bg-[#262930] border border-[#2A2D34] px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold">{req.name}</p>
                    <p className="text-xs text-[#9BA1AA]">{req.days}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${req.cls}`}>
                    {req.badge}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Scene 5: Fees, Cash Register, Receipts & Analytics (Real Charts)           */
/* -------------------------------------------------------------------------- */

function SceneFees() {
  return (
    <motion.div
      key="fees"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.45 }}
      className="relative w-full h-full bg-[#F4F5F7] text-[#111113] overflow-hidden flex flex-col justify-center px-16 py-10"
    >
      <div className="absolute -top-32 left-1/4 size-[600px] rounded-full bg-[#059669]/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 right-12 size-[520px] rounded-full bg-[#0A61EE]/10 blur-3xl pointer-events-none" />

      <SceneHeader
        eyebrow="04 · Fees, Expenses & Cash Register"
        title="Collect, reconcile, refund, and verify — effortlessly."
        pills={["Structures & Concessions", "Pending Checklist", "Cash Register", "Expenses & QR Verify"]}
        accentClass="text-[#059669]"
      />

      <div className="relative z-10 grid grid-cols-12 gap-6 items-stretch">
        <div className="col-span-4">
          <FeePieDistribution isLoading={false} data={DEMO_FEE_PIE} recharts={RechartsLib} />
        </div>
        <div className="col-span-4">
          <ClassDistribution
            isLoading={false}
            data={DEMO_CLASS_DIST}
            recharts={RechartsLib}
            maleStudents={668}
            femaleStudents={580}
          />
        </div>
        <div className="col-span-4 flex flex-col gap-4">
          <div className="rounded-3xl bg-white border border-[#E6E8EC] p-5 shadow-sm grid grid-cols-2 gap-3">
            {[
              { icon: Wallet, title: "Cash Register", desc: "Daily drawer & bank tally", color: "text-[#059669] bg-[#059669]/10" },
              { icon: Receipt, title: "Fee Concessions", desc: "Sibling & merit waivers", color: "text-[#0A61EE] bg-[#0A61EE]/10" },
              { icon: RotateCw, title: "Refund Tracking", desc: "Audited receipt reversal", color: "text-[#d97706] bg-[#d97706]/10" },
              { icon: QrCode, title: "QR Verification", desc: "Tamper-proof invoices", color: "text-violet-600 bg-violet-500/10" },
            ].map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="rounded-2xl bg-[#F4F5F7] border border-[#E6E8EC] p-3.5">
                <span className={`grid size-8 place-items-center rounded-xl mb-2 ${color}`}>
                  <Icon className="size-4" />
                </span>
                <p className="text-xs font-bold text-[#111113]">{title}</p>
                <p className="text-[11px] text-[#5C616A] mt-0.5">{desc}</p>
              </div>
            ))}
          </div>

          <div className="rounded-3xl bg-gradient-to-br from-[#0A61EE] to-indigo-700 p-6 text-white shadow-lg flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-blue-100 uppercase tracking-wider">
                  Collection Efficiency · Expense Control
                </span>
                <Zap className="size-4 text-amber-300" />
              </div>
              <div className="flex items-baseline gap-2.5">
                <span className="text-5xl font-bold tabular-nums">94.8%</span>
                <span className="text-sm font-semibold text-emerald-300">+12.4% this term</span>
              </div>
            </div>
            <div>
              <div className="h-2.5 w-full rounded-full bg-white/20 overflow-hidden mb-3">
                <motion.div
                  initial={{ width: "22%" }}
                  animate={{ width: "94.8%" }}
                  transition={{ delay: 0.4, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-emerald-300"
                />
              </div>
              <p className="text-xs text-blue-100">
                ₹48.6L collected · ₹14.2L expenses logged · 100% receipted
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Scene 6: Exams, Admit Cards, Marksheets & Certificates (Dark Theme)        */
/* -------------------------------------------------------------------------- */

function SceneExams() {
  return (
    <motion.div
      key="exams"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.45 }}
      className="relative w-full h-full bg-[#0A0A0A] text-[#F4F5F7] overflow-hidden flex flex-col justify-center px-16 py-10"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_35%,rgba(10,97,238,0.22),transparent_58%)]" />

      <SceneHeader
        eyebrow="05 · Exam Wizard, Templates & Certificates"
        title="One-click hall tickets, marksheets, and ledger templates."
        pills={["Exam Wizard & Results", "Ledger Templates", "Admit Card Designer", "TC & Bonafide"]}
        dark
        accentClass="text-[#60A5FA]"
      />

      <div className="relative z-10 grid grid-cols-3 gap-6">
        {[
          {
            icon: Printer,
            badge: "READY TO PRINT",
            badgeCls: "bg-[#60A5FA]/15 text-[#60A5FA]",
            title: "Admit Cards / Hall Tickets",
            subtitle: "Term 2 Final Examinations · 2026–27",
            rows: [
              ["Student", "Aarav Sharma · Class 10-A"],
              ["Roll No", "2610042"],
              ["Center", "Main Campus Wing B"],
              ["Subjects", "6 Papers · Datesheet Attached"],
            ],
            cta: "Bulk PDF Export · 1,248 Cards",
          },
          {
            icon: FileSpreadsheet,
            badge: "CBSE / ICSE READY",
            badgeCls: "bg-[#34D399]/15 text-[#34D399]",
            title: "Digital & Print Marksheets",
            subtitle: "Automatic GPA, Grades & Rank Calculation",
            rows: [
              ["Mathematics", "96 / 100 · A1"],
              ["Science", "94 / 100 · A1"],
              ["English", "92 / 100 · A1"],
              ["Overall Result", "94.6% · Distinction"],
            ],
            cta: "Custom School Header & Sign",
          },
          {
            icon: Award,
            badge: "VERIFIED BY QR",
            badgeCls: "bg-[#fbbf24]/15 text-[#fbbf24]",
            title: "Certificates & Transfer Docs",
            subtitle: "Instant generation with audit trail",
            rows: [
              ["Bonafide Cert", "Generated in 1 click"],
              ["Transfer Cert (TC)", "Auto fee-clearance check"],
              ["Character Cert", "Principal digital signature"],
              ["Achievement", "Sports & Olympiad awards"],
            ],
            cta: "Verify online at /verify",
          },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.14 + i * 0.12, duration: 0.55 }}
              className="rounded-3xl bg-[#1C1E23] border border-[#2A2D34] p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="grid size-11 place-items-center rounded-2xl bg-[#262930] border border-[#2A2D34] text-white">
                    <Icon className="size-5" />
                  </span>
                  <span className={`rounded-full px-3 py-1 text-[10px] font-bold tracking-wider ${card.badgeCls}`}>
                    {card.badge}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-[#F4F5F7]">{card.title}</h3>
                <p className="text-xs text-[#9BA1AA] mt-1 mb-5">{card.subtitle}</p>
                <div className="space-y-2.5">
                  {card.rows.map(([k, v]) => (
                    <div
                      key={k}
                      className="flex items-center justify-between rounded-xl bg-[#262930] border border-[#2A2D34] px-3.5 py-2.5 text-xs"
                    >
                      <span className="text-[#9BA1AA]">{k}</span>
                      <span className="font-semibold text-[#F4F5F7]">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-5 pt-4 border-t border-[#2A2D34] flex items-center justify-between text-xs font-semibold text-[#60A5FA]">
                <span>{card.cta}</span>
                <BadgeCheck className="size-4" />
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Scene 7: Academics, Timetable & Transport                                  */
/* -------------------------------------------------------------------------- */

function SceneAcademics() {
  return (
    <motion.div
      key="academics"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.45 }}
      className="relative w-full h-full bg-[#F4F5F7] text-[#111113] overflow-hidden flex flex-col justify-center px-16 py-10"
    >
      <div className="absolute -bottom-32 left-20 size-[520px] rounded-full bg-[#0A61EE]/10 blur-3xl pointer-events-none" />

      <SceneHeader
        eyebrow="06 · Academics, Staff & Transport"
        title="Classes, timetables, teachers, and bus routes aligned."
        pills={["Academic Years & Subjects", "Smart Timetable", "Routes & Bus Sharing"]}
      />

      <div className="relative z-10 grid grid-cols-12 gap-6 items-stretch">
        {/* Timetable */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.55 }}
          className="col-span-7 rounded-3xl bg-white border border-[#E6E8EC] p-6 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <BookOpen className="size-5 text-[#0A61EE]" />
              <h3 className="text-base font-bold">Class 10 - A · Weekly Timetable</h3>
            </div>
            <span className="rounded-full bg-[#0A61EE]/10 text-[#0A61EE] px-3 py-1 text-xs font-semibold">
              38 Classes · 68 Teachers
            </span>
          </div>
          <div className="overflow-hidden rounded-2xl border border-[#E6E8EC]">
            <table className="w-full text-xs">
              <thead className="bg-[#F7F8FA] text-[#5C616A] font-bold uppercase">
                <tr>
                  <th className="px-3 py-2.5 text-left">Period</th>
                  <th className="px-3 py-2.5">Mon</th>
                  <th className="px-3 py-2.5">Tue</th>
                  <th className="px-3 py-2.5">Wed</th>
                  <th className="px-3 py-2.5">Thu</th>
                  <th className="px-3 py-2.5">Fri</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E8EC]">
                {DEMO_TIMETABLE.map((r) => (
                  <tr key={r.period} className="bg-white">
                    <td className="px-3 py-3 font-semibold text-[#0A61EE] whitespace-nowrap">{r.period}</td>
                    {[r.mon, r.tue, r.wed, r.thu, r.fri].map((subj, idx) => (
                      <td key={idx} className="px-2 py-2 text-center">
                        <span className="inline-block w-full rounded-lg bg-[#F4F5F7] py-2 font-semibold text-[#111113]">
                          {subj}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
            {["Academic Years", "Subjects & Mapping", "Teachers & Staff Roster"].map((item) => (
              <div key={item} className="rounded-xl bg-[#F4F5F7] border border-[#E6E8EC] px-3 py-2.5 font-semibold text-[#111113] flex items-center gap-2">
                <CheckCircle2 className="size-3.5 text-[#059669]" />
                {item}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Transport & Routes */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.24, duration: 0.55 }}
          className="col-span-5 rounded-3xl bg-white border border-[#E6E8EC] p-6 shadow-sm flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <Bus className="size-5 text-[#d97706]" />
                <h3 className="text-base font-bold">Transport & Bus Sharing</h3>
              </div>
              <span className="rounded-full bg-[#d97706]/10 text-[#d97706] px-3 py-1 text-xs font-semibold">
                12 Active Vehicles
              </span>
            </div>
            <div className="space-y-3">
              {DEMO_ROUTES.map((r) => (
                <div key={r.route} className="rounded-2xl bg-[#F4F5F7] border border-[#E6E8EC] p-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-bold text-[#111113]">{r.route}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        r.status === "On Route"
                          ? "bg-[#0A61EE]/10 text-[#0A61EE]"
                          : "bg-[#059669]/10 text-[#059669]"
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#5C616A]">
                    <span>{r.bus} · Driver: {r.driver}</span>
                    <span className="font-semibold text-[#111113]">{r.seats} seats</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4 rounded-2xl bg-[#0A61EE]/5 border border-[#0A61EE]/20 px-4 py-3 text-xs font-semibold text-[#0A61EE]">
            Stop-wise transport fees auto-sync directly with student fee ledgers.
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Scene 8: Communication, Notices, Reports & Role Security                   */
/* -------------------------------------------------------------------------- */

function SceneComms() {
  return (
    <motion.div
      key="comms"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.45 }}
      className="relative w-full h-full bg-[#F4F5F7] text-[#111113] overflow-hidden flex flex-col justify-center px-16 py-10"
    >
      <div className="absolute -top-32 right-20 size-[520px] rounded-full bg-violet-500/10 blur-3xl pointer-events-none" />

      <SceneHeader
        eyebrow="07 · Communication, Reports & Security"
        title="Keep parents informed and your data locked down."
        pills={["Notices & Alerts", "Parent Tickets", "Excel/PDF Reports", "Role Permissions"]}
      />

      <div className="relative z-10 grid grid-cols-12 gap-6 items-stretch">
        <div className="col-span-5 [&>div]:h-full">
          <RecentNotices isLoading={false} data={DEMO_NOTICES} />
        </div>
        <div className="col-span-7 grid grid-cols-2 gap-4">
          {[
            { icon: Bell, title: "Broadcast Notifications", desc: "Target entire school, single class, or fee defaulters in one click.", tag: "Push · SMS · App" },
            { icon: Calendar, title: "School Calendar & Agenda", desc: "Daily agenda, holidays, exams, PTMs & campus events synced.", tag: "Agenda View" },
            { icon: TicketCheck, title: "Parent Support Tickets", desc: "Track inquiries, fee questions, and transport requests cleanly.", tag: "Zero Lost Calls" },
            { icon: FileDown, title: "One-Click Reports", desc: "Export fee registers, attendance sheets & exam summaries to Excel/PDF.", tag: "XLSX · PDF" },
            { icon: Lock, title: "Granular Role Permissions", desc: "Control exactly what teachers, accountants, and staff can view or edit.", tag: "RBAC Security" },
            { icon: Building2, title: "School Settings & Plans", desc: "Custom branding, invoice headers, light/dark mode & billing.", tag: "White-Label Ready" },
          ].map(({ icon: Icon, title, desc, tag }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.14 + i * 0.08 }}
              className="rounded-3xl bg-white border border-[#E6E8EC] p-5 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="grid size-10 place-items-center rounded-2xl bg-[#0A61EE]/10 text-[#0A61EE]">
                    <Icon className="size-5" />
                  </span>
                  <span className="rounded-full bg-[#F4F5F7] border border-[#E6E8EC] px-2.5 py-0.5 text-[10px] font-bold text-[#5C616A]">
                    {tag}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#111113]">{title}</h3>
                <p className="text-xs text-[#5C616A] mt-1 leading-relaxed">{desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Scene 9: People, Expenses, Billing & Settings (Dark Theme)                 */
/* -------------------------------------------------------------------------- */

function SceneAdminOps() {
  return (
    <motion.div
      key="adminops"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.45 }}
      className="relative w-full h-full bg-[#0A0A0A] text-[#F4F5F7] overflow-hidden flex flex-col justify-center px-16 py-10"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_25%_35%,rgba(10,97,238,0.2),transparent_55%),radial-gradient(ellipse_at_80%_65%,rgba(52,211,153,0.12),transparent_55%)]" />

      <SceneHeader
        eyebrow="08 · People, Expenses, Billing & Settings"
        title="Full operational control behind every classroom."
        pills={["Teachers & Staff", "Expense Ledger", "Manage Plan & Billing", "School Settings"]}
        dark
        accentClass="text-[#60A5FA]"
      />

      <div className="relative z-10 grid grid-cols-12 gap-6 items-stretch">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="col-span-4 rounded-3xl bg-[#1C1E23] border border-[#2A2D34] p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="grid size-10 place-items-center rounded-2xl bg-[#60A5FA]/15 text-[#60A5FA]">
                <Users className="size-5" />
              </span>
              <span className="rounded-full bg-[#34D399]/15 text-[#34D399] px-3 py-1 text-[11px] font-bold">
                94 Total People
              </span>
            </div>
            <h3 className="text-xl font-bold mb-1">Teachers & Support Staff</h3>
            <p className="text-xs text-[#9BA1AA] mb-5">Subject assignments, roles, payroll-ready rosters & attendance.</p>
            <div className="space-y-2.5">
              {[
                { name: "Dr. Meera Iyer", role: "Head of Science · 6 Classes", badge: "Active" },
                { name: "R. K. Verma", role: "Principal · Full Admin", badge: "Admin" },
                { name: "Priya Sharma", role: "Accounts & Fee Desk", badge: "Finance" },
                { name: "S. Nair", role: "Exam Cell Coordinator", badge: "Exams" },
              ].map((p) => (
                <div key={p.name} className="flex items-center justify-between rounded-xl bg-[#262930] border border-[#2A2D34] px-3.5 py-2.5 text-xs">
                  <div>
                    <p className="font-semibold text-[#F4F5F7]">{p.name}</p>
                    <p className="text-[11px] text-[#9BA1AA]">{p.role}</p>
                  </div>
                  <span className="rounded-full bg-[#0A61EE]/20 text-[#60A5FA] px-2.5 py-0.5 text-[10px] font-bold">{p.badge}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22, duration: 0.5 }}
          className="col-span-4 rounded-3xl bg-[#1C1E23] border border-[#2A2D34] p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="grid size-10 place-items-center rounded-2xl bg-[#fbbf24]/15 text-[#fbbf24]">
                <Wallet className="size-5" />
              </span>
              <span className="rounded-full bg-[#fbbf24]/15 text-[#fbbf24] px-3 py-1 text-[11px] font-bold">
                Expense Tracker
              </span>
            </div>
            <h3 className="text-xl font-bold mb-1">School Expenses Ledger</h3>
            <p className="text-xs text-[#9BA1AA] mb-5">Track vendor bills, transport fuel, utilities & salaries cleanly.</p>
            <div className="space-y-2.5">
              {[
                { label: "Staff Salaries · Dec", amt: "₹9,40,000", tag: "Payroll" },
                { label: "Transport Fuel & Maint.", amt: "₹1,85,000", tag: "Fleet" },
                { label: "Campus Electricity & Net", amt: "₹74,200", tag: "Utilities" },
                { label: "Lab & Sports Equipment", amt: "₹1,12,500", tag: "Academic" },
              ].map((e) => (
                <div key={e.label} className="flex items-center justify-between rounded-xl bg-[#262930] border border-[#2A2D34] px-3.5 py-2.5 text-xs">
                  <div>
                    <p className="font-semibold text-[#F4F5F7]">{e.label}</p>
                    <p className="text-[10px] text-[#9BA1AA]">{e.tag}</p>
                  </div>
                  <span className="font-bold tabular-nums text-[#fbbf24]">{e.amt}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#2A2D34] flex items-center justify-between text-xs">
            <span className="text-[#9BA1AA]">Net Monthly Surplus</span>
            <span className="font-bold text-[#34D399] tabular-nums">+₹35,48,300</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.34, duration: 0.5 }}
          className="col-span-4 flex flex-col gap-5"
        >
          <div className="rounded-3xl bg-[#1C1E23] border border-[#2A2D34] p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#60A5FA]">
                Subscription & Manage Plan
              </span>
              <span className="rounded-full bg-[#34D399]/15 text-[#34D399] px-2.5 py-0.5 text-[10px] font-bold">
                Pro Active
              </span>
            </div>
            <p className="text-2xl font-bold mb-1">Enterprise School Plan</p>
            <p className="text-xs text-[#9BA1AA] mb-4">Transparent billing, renewal alerts & one-click upgrades.</p>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl bg-[#262930] border border-[#2A2D34] p-3">
                <p className="text-[#9BA1AA]">Students</p>
                <p className="text-base font-bold mt-0.5">1,248 / 2,500</p>
              </div>
              <div className="rounded-xl bg-[#262930] border border-[#2A2D34] p-3">
                <p className="text-[#9BA1AA]">AI Credits</p>
                <p className="text-base font-bold text-[#34D399] mt-0.5">Active · Live</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-[#1C1E23] border border-[#2A2D34] p-6 flex-1">
            <div className="flex items-center gap-2.5 mb-3">
              <Building2 className="size-5 text-[#60A5FA]" />
              <h3 className="text-base font-bold">School Settings & Branding</h3>
            </div>
            <div className="space-y-2 text-xs text-[#9BA1AA]">
              {[
                "Custom school logo, domain & invoice headers",
                "Timezone synced (Asia/Kolkata) & offline guard",
                "AI people access & read-only role permissions",
                "Light & Dark theme across every admin screen",
              ].map((line) => (
                <div key={line} className="flex items-center gap-2 rounded-xl bg-[#262930] border border-[#2A2D34] px-3 py-2 text-[#F4F5F7]">
                  <CheckCircle2 className="size-3.5 text-[#34D399] shrink-0" />
                  <span>{line}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Scene 10: AI Chat & AI Connect (Real Component)                            */
/* -------------------------------------------------------------------------- */

function SceneAI() {
  return (
    <motion.div
      key="ai"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -30 }}
      transition={{ duration: 0.45 }}
      className="relative w-full h-full bg-[#0A0A0A] text-[#F4F5F7] overflow-hidden flex items-center justify-center px-20"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_50%,rgba(52,211,153,0.14),transparent_55%),radial-gradient(ellipse_at_25%_35%,rgba(10,97,238,0.22),transparent_55%)]" />
      <div className="absolute inset-0 opacity-[0.14] bg-[radial-gradient(#3B3F48_1px,transparent_1px)] [background-size:28px_28px]" />

      <div className="relative z-10 grid grid-cols-12 gap-16 items-center w-full max-w-[1440px]">
        <div className="col-span-5 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#34D399]/30 bg-[#34D399]/10 px-4 py-1.5 text-xs font-semibold tracking-[0.16em] text-[#34D399] uppercase">
            <Sparkles className="size-3.5" />
            09 · Built-in AI & AI Connect
          </div>

          <h2 className="text-[60px] leading-[1.06] font-bold tracking-[-0.03em]">
            Ask your school{" "}
            <span className="bg-gradient-to-r from-[#34D399] to-[#60A5FA] bg-clip-text text-transparent">
              anything.
            </span>
          </h2>

          <p className="text-xl text-[#9BA1AA] leading-relaxed">
            Instant answers grounded in live fee registers, student records, and attendance — in English or Hinglish.
          </p>

          <div className="space-y-3 pt-2">
            {[
              { icon: ShieldCheck, text: "Read-only & role-scoped data permissions" },
              { icon: Zap, text: "Connects with ChatGPT, Claude & Grok" },
              { icon: Globe, text: "Understands natural English & Hinglish" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 text-base text-[#F4F5F7]">
                <span className="grid size-8 place-items-center rounded-xl bg-[#1C1E23] border border-[#2A2D34] text-[#34D399]">
                  <Icon className="size-4" />
                </span>
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 32, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.18, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="col-span-7"
        >
          <div className="p-3 rounded-[28px] bg-[#1C1E23] border border-[#2A2D34] shadow-[0_32px_90px_-15px_rgba(0,0,0,0.75)]">
            <AIChatShowcase scenarios={AI_LAUNCH_SCENARIOS} height={470} loop={false} />
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Scene 10: Complete Feature Wall Outro                                      */
/* -------------------------------------------------------------------------- */

function SceneOutro() {
  const ALL_MODULES = [
    "Dashboard & Analytics",
    "Online Admissions",
    "Bulk Excel/CSV Import",
    "Student & Parent Registry",
    "Class Promotions",
    "Daily Attendance",
    "Attendance Templates",
    "Staff Attendance",
    "Leave Approvals",
    "Fees & Concessions",
    "Pending Checklist & Manual Fees",
    "Cash Register",
    "Expenses & Refunds",
    "PDF Receipts & QR Verify",
    "Exam Wizard & Results",
    "Ledger & Marksheet Templates",
    "Admit Card Designer",
    "Certificates & TC",
    "Academic Years & Subjects",
    "Timetable & Classes",
    "Teachers & Staff Directory",
    "Transport & Bus Sharing",
    "Notices & Broadcasts",
    "Calendar & Agenda View",
    "Parent Support Tickets",
    "Excel / PDF Reports",
    "Roles (RBAC) & Settings",
    "Subscription & Manage Plan",
    "AI Chat & AI Connect",
  ];

  return (
    <motion.div
      key="outro"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="relative w-full h-full flex flex-col items-center justify-center bg-[#0A0A0A] text-[#F4F5F7] overflow-hidden"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_46%,rgba(10,97,238,0.32),transparent_60%)]" />
      <div className="absolute inset-0 opacity-[0.15] bg-[radial-gradient(#3B3F48_1px,transparent_1px)] [background-size:28px_28px]" />

      <div className="relative z-10 flex flex-col items-center text-center px-16 max-w-[1360px]">
        <motion.div
          initial={{ scale: 0.72, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="mb-6"
        >
          <BrandShield size={92} />
        </motion.div>

        <h2 className="text-[60px] leading-[1.06] font-bold tracking-[-0.03em] mb-7">
          One platform.{" "}
          <span className="bg-gradient-to-r from-[#60A5FA] via-[#34D399] to-[#38BDF8] bg-clip-text text-transparent">
            Every school admin feature.
          </span>
        </h2>

        <div className="flex flex-wrap items-center justify-center gap-2.5 max-w-[1140px]">
          {ALL_MODULES.map((m, i) => (
            <motion.span
              key={m}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.15 + i * 0.03 }}
              className="rounded-full border border-[#2A2D34] bg-[#1C1E23] px-4 py-1.5 text-xs font-semibold text-[#F4F5F7]"
            >
              {m}
            </motion.span>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.45 }}
          className="mt-10 inline-flex items-center gap-3 rounded-full bg-[#0A61EE] px-9 py-4 text-lg font-semibold text-white shadow-[0_18px_50px_-10px_rgba(10,97,238,0.65)]"
        >
          Launch with Nutkhut ERP · nutkhut-erp.com
          <ArrowRight className="size-5" />
        </motion.div>
      </div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Main Stage                                                                 */
/* -------------------------------------------------------------------------- */

function PromoVideoStage() {
  const searchParams = useSearchParams();
  const isClean = searchParams.get("clean") === "1";
  const forcedScene = searchParams.get("scene");

  const [elapsed, setElapsed] = useState(0);
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    (window as unknown as { __PROMO_READY__?: boolean }).__PROMO_READY__ = true;
  }, []);

  useEffect(() => {
    if (forcedScene) return;
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const next = Math.min(TOTAL_MS, now - start);
      setElapsed(next);
      if (next < TOTAL_MS) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [runId, forcedScene]);

  const activeScene =
    forcedScene || (SCENE_TIMINGS.findLast((s) => elapsed >= s.start)?.id ?? "hero");
  const progress = forcedScene ? 100 : Math.min(100, (elapsed / TOTAL_MS) * 100);

  return (
    <div className="w-screen h-screen bg-[#0A0A0A] overflow-hidden relative select-none font-sans">
      {isClean && (
        <style>{`nextjs-portal, [data-nextjs-dialog-overlay] { display: none !important; }`}</style>
      )}
      <AnimatePresence mode="wait">
        {activeScene === "hero" && <SceneHero key="hero" />}
        {activeScene === "dashboard" && <SceneDashboard key="dashboard" />}
        {activeScene === "admissions" && <SceneAdmissions key="admissions" />}
        {activeScene === "attendance" && <SceneAttendance key="attendance" />}
        {activeScene === "fees" && <SceneFees key="fees" />}
        {activeScene === "exams" && <SceneExams key="exams" />}
        {activeScene === "academics" && <SceneAcademics key="academics" />}
        {activeScene === "comms" && <SceneComms key="comms" />}
        {activeScene === "adminops" && <SceneAdminOps key="adminops" />}
        {activeScene === "ai" && <SceneAI key="ai" />}
        {activeScene === "outro" && <SceneOutro key="outro" />}
      </AnimatePresence>

      {/* Bottom progress bar */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-1 bg-white/10 z-50">
        <div
          className="h-full bg-gradient-to-r from-[#0A61EE] via-[#60A5FA] to-[#34D399] transition-none"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Replay button when watching in browser */}
      {!isClean && !forcedScene && elapsed >= TOTAL_MS && (
        <button
          type="button"
          onClick={() => {
            setElapsed(0);
            setRunId((n) => n + 1);
          }}
          className="absolute bottom-6 right-6 z-50 inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 px-4 py-2 text-sm font-medium text-white transition"
        >
          <RotateCcw className="size-4" />
          Replay
        </button>
      )}
    </div>
  );
}

export default function PromoVideoPage() {
  return (
    <Suspense fallback={<div className="w-screen h-screen bg-[#0A0A0A]" />}>
      <PromoVideoStage />
    </Suspense>
  );
}
