"use client";

import { useSyncExternalStore } from 'react';
import { useParams, redirect } from 'next/navigation';
import { useAppStore } from '@/store/use-app-store';
import { hasPermission } from '@/lib/permissions';
import { navItems } from '@/components/layout/nav-config';
import dynamic from 'next/dynamic';
import { ScreenSkeleton } from "@/components/ui/full-page-skeleton";

const LoadingScreen = () => <ScreenSkeleton />;

const ParentHomework = dynamic(() => import('@/features/academics/parent/homework').then(m => m.ParentHomework));
const UserProfileScreen = dynamic(() => import('@/features/identity/shared/profile').then(m => m.UserProfileScreen));
const TeacherDashboard = dynamic(() => import('@/features/dashboard/teacher/dashboard').then(m => m.TeacherDashboard));
const StudentDashboard = dynamic(() => import('@/features/dashboard/student/dashboard').then(m => m.StudentDashboard));
const ParentDashboard = dynamic(() => import('@/features/dashboard/parent/dashboard').then(m => m.ParentDashboard));
const StaffDashboard = dynamic(() => import('@/features/dashboard/staff/dashboard').then(m => m.StaffDashboard));
const AdminDashboard = dynamic(() => import('@/features/dashboard/admin/dashboard').then(m => m.AdminDashboard));
const SuperAdminDashboard = dynamic(() => import('@/features/dashboard/super-admin/dashboard').then(m => m.SuperAdminDashboard));
const AdminStudents = dynamic(() => import('@/features/students/admin/students').then(m => m.AdminStudents));
const AdminTeachers = dynamic(() => import('@/features/people/admin/teachers').then(m => m.AdminTeachers));
const AdminParents = dynamic(() => import('@/features/students/admin/parents').then(m => m.AdminParents));
const AdminClasses = dynamic(() => import('@/features/academics/admin/classes').then(m => m.AdminClasses));
const AdminSubjects = dynamic(() => import('@/features/academics/admin/subjects').then(m => m.AdminSubjects));
const AdminAttendance = dynamic(() => import('@/features/attendance/admin/attendance').then(m => m.AdminAttendance));
const AdminFees = dynamic(() => import('@/features/fees/admin/fees').then(m => m.AdminFees));
const AdminNotices = dynamic(() => import('@/features/communication/admin/notices').then(m => m.AdminNotices));
const AdminTimetable = dynamic(() => import('@/features/academics/admin/timetable').then(m => m.AdminTimetable));
const AdminCalendar = dynamic(() => import('@/features/communication/admin/calendar').then(m => m.AdminCalendar));
const AdminReports = dynamic(() => import('@/features/reports/admin/reports').then(m => m.AdminReports));
const AdminRoles = dynamic(() => import('@/features/identity/admin/roles').then(m => m.AdminRoles));
const AdminStaff = dynamic(() => import('@/features/people/admin/staff').then(m => m.AdminStaff));
const AdminTickets = dynamic(() => import('@/features/communication/admin/tickets').then(m => m.AdminTickets));
const AdminSchoolSettings = dynamic(() => import('@/features/platform/admin/school-settings').then(m => m.AdminSchoolSettings));
const AdminPromotions = dynamic(() => import('@/features/students/admin/promotions').then(m => m.AdminPromotions));
const AdminCertificates = dynamic(() => import('@/features/exams/admin/certificates').then(m => m.AdminCertificates));
const AdminLeaves = dynamic(() => import('@/features/attendance/admin/leaves').then(m => m.AdminLeaves));
const StaffAttendance = dynamic(() => import('@/features/attendance/admin/staff-attendance').then(m => m.StaffAttendance));
const AdminExams = dynamic(() => import('@/features/exams/admin/exams').then(m => m.AdminExams));
const AdminPrintMarksheet = dynamic(() => import('@/features/exams/admin/print-marksheet').then(m => m.AdminPrintMarksheet));
const AdminAdmitCards = dynamic(() => import('@/features/exams/admin/admit-cards').then(m => m.AdminAdmitCards));
const AcademicYearsScreen = dynamic(() => import('@/features/academics/admin/academic-years').then(m => m.AcademicYearsScreen));
const ExpensesScreen = dynamic(() => import('@/features/fees/admin/expenses').then(m => m.ExpensesScreen));
const AdminSubscription = dynamic(() => import('@/features/billing/admin/subscription').then(m => m.SchoolSubscriptionScreen));
const ManagePlanScreen = dynamic(() => import('@/features/billing/admin/manage-plan').then(m => m.ManagePlanScreen));
const AdminAiChat = dynamic(() => import('@/features/ai/admin/ai-chat').then(m => m.AdminAiChat));
const AdminAiConnect = dynamic(() => import('@/features/ai/admin/ai-connect').then(m => m.AdminAiConnect));

const TeacherClasses = dynamic(() => import('@/features/academics/teacher/my-classes').then(m => m.TeacherClasses));
const TeacherSubjects = dynamic(() => import('@/features/academics/teacher/my-subjects').then(m => m.TeacherSubjects));
const TeacherAttendance = dynamic(() => import('@/features/attendance/teacher/take-attendance').then(m => m.TeacherAttendance));
const TeacherMyAttendance = dynamic(() => import('@/features/attendance/teacher/my-attendance').then(m => m.TeacherMyAttendance));
const TeacherGrades = dynamic(() => import('@/features/exams/teacher/grade-management').then(m => m.TeacherGrades));
const TeacherExamsEntry = dynamic(() => import('@/features/exams/teacher/exams-entry').then(m => m.TeacherExamsEntry));
const TeacherAssignments = dynamic(() => import('@/features/academics/teacher/homework').then(m => m.TeacherAssignments));
const TeacherTimetable = dynamic(() => import('@/features/academics/teacher/timetable').then(m => m.TeacherTimetable));
const TeacherCalendar = dynamic(() => import('@/features/communication/teacher/calendar').then(m => m.TeacherCalendar));
const TeacherNotices = dynamic(() => import('@/features/communication/teacher/notices').then(m => m.TeacherNotices));
const TeacherLeaves = dynamic(() => import('@/features/attendance/teacher/leaves').then(m => m.TeacherLeaves));
const TeacherTickets = dynamic(() => import('@/features/communication/teacher/tickets').then(m => m.TeacherTickets));

const StudentClasses = dynamic(() => import('@/features/academics/student/my-classes').then(m => m.StudentClasses));
const StudentGrades = dynamic(() => import('@/features/exams/student/my-grades').then(m => m.StudentGrades));
const StudentAttendance = dynamic(() => import('@/features/attendance/student/my-attendance').then(m => m.StudentAttendance));
const StudentAssignments = dynamic(() => import('@/features/academics/student/homework').then(m => m.StudentHomework));
const StudentTimetable = dynamic(() => import('@/features/academics/student/timetable').then(m => m.StudentTimetable));
const StudentCalendar = dynamic(() => import('@/features/communication/student/calendar').then(m => m.StudentCalendar));
const StudentNotices = dynamic(() => import('@/features/communication/student/notices').then(m => m.StudentNotices));
const StudentFees = dynamic(() => import('@/features/fees/student/fees').then(m => m.StudentFees));
const StudentTickets = dynamic(() => import('@/features/communication/student/tickets').then(m => m.StudentTickets));
const StudentLeaves = dynamic(() => import('@/features/attendance/student/leaves').then(m => m.StudentLeaves));
const StudentMarksheet = dynamic(() => import('@/features/exams/student/marksheet').then(m => m.StudentMarksheet));

const ParentChildren = dynamic(() => import('@/features/students/parent/children').then(m => m.ParentChildren));
const ParentGrades = dynamic(() => import('@/features/exams/parent/grades').then(m => m.ParentGrades));
const ParentAttendance = dynamic(() => import('@/features/attendance/parent/attendance').then(m => m.ParentAttendance));
const ParentTransport = dynamic(() => import('@/features/transport/ParentTransport'));
const ParentFees = dynamic(() => import('@/features/fees/parent/fees').then(m => m.ParentFees));
const ParentNotices = dynamic(() => import('@/features/communication/parent/notices').then(m => m.ParentNotices));
const ParentSubscription = dynamic(() => import('@/features/billing/parent/subscription').then(m => m.ParentSubscription));
const ParentCalendar = dynamic(() => import('@/features/communication/parent/calendar').then(m => m.ParentCalendar));
const ParentTimetable = dynamic(() => import('@/features/academics/parent/timetable').then(m => m.ParentTimetable));
const ParentTickets = dynamic(() => import('@/features/communication/parent/tickets').then(m => m.ParentTickets));

const NotFoundScreen = dynamic(() => import('@/features/errors/shared/error/not-found').then(m => m.NotFoundScreen));

const emptySubscribe = () => () => {};
function useHydrated() {
  return useSyncExternalStore(emptySubscribe, () => true, () => false);
}

/**
 * Screens the dispatcher serves to staff that the staff sidebar either omits or
 * names differently from the URL (e.g. the nav group is `leave-management`,
 * while `/leaves` is a real screen). Derived map alone would leave these open.
 */
const STAFF_EXTRA_PERMISSIONS: Record<string, string> = {
  parents: 'parents',
  staff: 'staff',
  leaves: 'leaves',
  'fee-status': 'fees',
  'fee-categories': 'fees',
  'fee-concessions': 'fees',
  'transport-students': 'fees',
  'check-receipt': 'fees',
};

/**
 * Screen -> permission module, derived from the staff sidebar so the two can
 * never drift. A child inherits its group's module unless it names one.
 * `permModule: null` means the screen is intentionally ungated.
 */
const STAFF_SCREEN_MODULES: Record<string, string> = (() => {
  const map: Record<string, string> = {};
  for (const item of navItems.staff) {
    const groupModule = item.permModule ?? undefined;
    if (groupModule) map[item.key] = groupModule;
    for (const child of item.children ?? []) {
      const childModule = child.permModule ?? groupModule;
      if (childModule) map[child.key] = childModule;
    }
  }
  return Object.assign(map, STAFF_EXTRA_PERMISSIONS);
})();

/**
 * Admin-only screens with no grantable module, so no permission could ever
 * open them for staff.
 */
const STAFF_FORBIDDEN_SCREENS = new Set(['roles', 'school-settings', 'daily-cash', 'refunds', 'transport-billing', 'transport-rides', 'payment-settings']);

export default function TenantScreenDispatcherClient() {
  const { slug, screen: rawScreen, detail: rawDetail } = useParams();
  const isYearSegment = typeof rawScreen === 'string' && /^20\d{2}-\d{2,4}$/.test(rawScreen);
  const screen = isYearSegment && typeof rawDetail === 'string' ? rawDetail : rawScreen;
  const mounted = useHydrated();
  const currentUser = useAppStore(store => store.currentUser);

  // REDIRECTION LOGIC (DURING RENDER)
  if (mounted && currentUser && typeof slug === 'string' && typeof screen === 'string') {
    const urlSlug = slug.toLowerCase();
    const userTenantId = currentUser?.tenantId?.toLowerCase() || '';
    const userTenantSlug = currentUser?.tenantSlug?.toLowerCase() || '';
    const isTenantMatch = (urlSlug === userTenantId || urlSlug === userTenantSlug);

    if (currentUser.role !== 'super_admin' && !isTenantMatch) {
      const correctSlug = currentUser.tenantSlug || currentUser.tenantId;
      if (correctSlug) {
        redirect(`/${correctSlug}/${String(screen)}`);
      }
    }
  }

  if (!mounted || !currentUser || typeof slug !== 'string' || typeof screen !== 'string') {
    return <LoadingScreen />;
  }

  const urlSlug = slug.toLowerCase();
  const userTenantId = currentUser?.tenantId?.toLowerCase() || '';
  const userTenantSlug = currentUser?.tenantSlug?.toLowerCase() || '';
  const isTenantMatch = (urlSlug === userTenantId || urlSlug === userTenantSlug);

  if (currentUser.role !== 'super_admin' && !isTenantMatch) {
    return <LoadingScreen />;
  }
  
  if (['ai-connect','ai-permissions'].includes(screen) && currentUser.role !== 'admin') redirect(`/${slug}/dashboard`);
  if (currentUser.role === 'super_admin' || currentUser.role === 'admin' || currentUser.role === 'staff') {
    // Permission guard for staff users
    if (currentUser.role === 'staff') {
      const denied =
        STAFF_FORBIDDEN_SCREENS.has(screen) ||
        (STAFF_SCREEN_MODULES[screen] !== undefined &&
          !hasPermission(currentUser, STAFF_SCREEN_MODULES[screen], 'view'));

      if (denied) {
        const tid = currentUser.tenantSlug || currentUser.tenantId || slug;
        redirect(`/${tid}/dashboard`);
      }
    }

    switch (screen) {
      case 'profile': return <UserProfileScreen />;
      case 'dashboard': 
        if (currentUser.role === 'super_admin' && slug === 'tenants') return <SuperAdminDashboard />;
        return currentUser.role === 'staff' ? <StaffDashboard /> : <AdminDashboard />;
      case 'students': return <AdminStudents />;
      case 'teachers': return <AdminTeachers />;
      case 'parents': return <AdminParents />;
      case 'classes': return <AdminClasses />;
      case 'subjects': return <AdminSubjects />;
      case 'attendance': return <AdminAttendance />;
      case 'fees':
      case 'fee-categories':
      case 'fee-concessions':
      case 'make-payment':
      case 'check-receipt':
      case 'fee-status':
      case 'check-payments':
      case 'daily-cash':
      case 'refunds':
      case 'transport-billing':
      case 'payment-settings':
      case 'transport-rides':
      case 'transport-students':
      case 'transport-fee':
        return <AdminFees screen={screen} />;
      case 'notices': return <AdminNotices />;
      case 'timetable': return <AdminTimetable />;
      case 'calendar': return <AdminCalendar />;
      case 'reports': return <AdminReports />;
      case 'roles': return <AdminRoles />;
      case 'staff': return <AdminStaff />;
      case 'school-settings': return <AdminSchoolSettings />;
      case 'academic-years': return <AcademicYearsScreen />;
      case 'expenses': return <ExpensesScreen />;
      case 'tickets': return <AdminTickets />;
      case 'school-subscription': return <AdminSubscription />;
      case 'manage-plan': return <ManagePlanScreen />;
      case 'promotions': return <AdminPromotions key="individual-prom" initialTab="individual" />;
      case 'bulk-promote': return <AdminPromotions key="bulk-prom" initialTab="bulk" />;
      case 'graduated': return <AdminPromotions key="graduated-prom" initialTab="graduated" />;
      case 'certificates': return <AdminCertificates />;
      case 'leaves': return <AdminLeaves key="teacher-leaves-main" initialTab="teacher" />;
      case 'student-leaves': return <AdminLeaves key="student-leaves" initialTab="student" />;
      case 'teacher-leaves': return <AdminLeaves key="teacher-leaves" initialTab="teacher" />;
      case 'staff-leaves': return <AdminLeaves key="staff-leaves" initialTab="staff" />;
      case 'grades': return <TeacherGrades />;
      case 'teacher-attendance': return <StaffAttendance key="teacher-att" initialTab="teacher" />;
      case 'staff-attendance': return <StaffAttendance key="staff-att" initialTab="staff" />;
      case 'my-attendance':
        if (currentUser.role === 'staff') return <TeacherMyAttendance />;
        redirect(`/${currentUser.tenantSlug || currentUser.tenantId || slug}/dashboard`);
      case 'exams': return <AdminExams key="exams" initialTab="exams" />;
      case 'results-entry': return <AdminExams key="results" initialTab="results" />;
      case 'published-results': return <AdminExams key="published" initialTab="published" />;
      case 'print-marksheet': return <AdminPrintMarksheet />;
      case 'admit-cards': return <AdminAdmitCards />;
      case 'ai': return <AdminAiChat />;
      case 'ai-connect': return <AdminAiConnect key="ai-connect" initialView="overview" />;
      case 'ai-permissions': return <AdminAiConnect key="ai-permissions" initialView="permissions" />;
      default: {
        const tid = currentUser.tenantSlug || currentUser.tenantId || slug;
        if (screen !== 'dashboard') {
          redirect(`/${tid}/dashboard`);
        }
      }
    }
  }

  if (currentUser.role === 'teacher') {
    switch (screen) {
      case 'profile': return <UserProfileScreen />;
      case 'dashboard': return <TeacherDashboard />;
      case 'my-classes': return <TeacherClasses />;
      case 'my-subjects': return <TeacherSubjects />;
      case 'take-attendance': return <TeacherAttendance />;
      case 'attendance':
      case 'my-attendance': return <TeacherMyAttendance />;
      case 'grade-management':
      case 'assessments': return <TeacherGrades />;
      case 'school-exams': return <TeacherExamsEntry />;
      case 'assignments':
      case 'homework': return <TeacherAssignments showCompleted={false} />;
      case 'old-homework': return <TeacherAssignments showCompleted={true} />;
      case 'timetable': return <TeacherTimetable />;
      case 'notices': return <TeacherNotices />;
      case 'calendar': return <TeacherCalendar />;
      case 'leaves': return <TeacherLeaves />;
      case 'tickets': return <TeacherTickets />;
      case 'ai': return <AdminAiChat />;
      case 'ai-connect': return <AdminAiConnect key="ai-connect" initialView="overview" />;
      case 'ai-permissions': return <AdminAiConnect key="ai-permissions" initialView="permissions" />;
      default: {
        const tid = currentUser.tenantSlug || currentUser.tenantId || slug;
        if (screen !== 'dashboard') {
          redirect(`/${tid}/dashboard`);
        }
      }
    }
  }

  if (currentUser.role === 'student') {
    switch (screen) {
      case 'profile': return <UserProfileScreen />;
      case 'dashboard': return <StudentDashboard />;
      case 'my-classes': return <StudentClasses />;
      case 'my-grades': return <StudentGrades />;
      case 'school-exams': return <StudentGrades key="school-exams" initialTab="exams" />;
      case 'assessments': return <StudentGrades key="assessments" initialTab="assessments" />;
      case 'print-marksheet':
      case 'view-marksheet': return <StudentMarksheet />;
      case 'my-attendance': return <StudentAttendance />;
      case 'assignments':
      case 'homework': return <StudentAssignments />;
      case 'timetable': return <StudentTimetable />;
      case 'notices': return <StudentNotices />;
      case 'fees': return <StudentFees />;
      case 'tickets': return <StudentTickets />;
      case 'calendar': return <StudentCalendar />;
      case 'leaves': return <StudentLeaves />;
      default: {
        const tid = currentUser.tenantSlug || currentUser.tenantId || slug;
        if (screen !== 'dashboard') {
          redirect(`/${tid}/dashboard`);
        }
      }
    }
  }

  if (currentUser.role === 'parent') {
    switch (screen) {
      case 'profile': return <UserProfileScreen />;
      case 'dashboard': return <ParentDashboard />;
      case 'children': return <ParentChildren />;
      case 'homework': return <ParentHomework />;
      case 'grades': return <ParentGrades />;
      case 'school-exams': return <ParentGrades initialTab="exams" key="school-exams" />;
      case 'assessments': return <ParentGrades initialTab="assessments" key="assessments" />;
      case 'attendance': return <ParentAttendance />;
      case 'transport-location': return <ParentTransport />;
      case 'fees': return <ParentFees />;
      case 'notices': return <ParentNotices />;
      case 'timetable': return <ParentTimetable />;
      case 'subscription': return <ParentSubscription />;
      case 'calendar': return <ParentCalendar />;
      case 'tickets': return <ParentTickets />;
      case 'view-marksheet': return <StudentMarksheet />;
      default: {
        const tid = currentUser.tenantSlug || currentUser.tenantId || slug;
        if (screen !== 'dashboard') {
          redirect(`/${tid}/dashboard`);
        }
      }
    }
  }

  // FAIL-SAFE: If we got here and the user is logged in,
  // they are at an invalid screen. Redirect them to their dashboard.
  if (mounted && currentUser) {
    const fallback = currentUser.tenantSlug || currentUser.tenantId || slug || "";
    redirect(fallback ? `/${fallback}/dashboard` : "/dashboard");
  }

  return <NotFoundScreen />;
}
