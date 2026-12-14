"use client";

import { useSyncExternalStore } from 'react';
import { useParams, useRouter, redirect } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useAppStore } from '@/store/use-app-store';
import { hasPermission } from '@/lib/permissions';
import { ScreenSkeleton } from '@/components/ui/full-page-skeleton';
import { StudentProfileView } from '@/components/screens/admin/students/StudentProfileView';
import { StudentProfileSkeleton } from '@/components/screens/admin/students/StudentProfileSkeleton';
import type { StudentInfo } from '@/components/screens/admin/students/types';

const emptySubscribe = () => () => {};
function useHydrated() {
  return useSyncExternalStore(emptySubscribe, () => true, () => false);
}

export function GraduatedStudentClient({ studentId }: { studentId: string }) {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const currentUser = useAppStore((state) => state.currentUser);
  const hydrated = useHydrated();

  const canAccess =
    !currentUser
      ? false
      : currentUser.role === 'admin' ||
        currentUser.role === 'super_admin' ||
        hasPermission(currentUser, 'promotions', 'view') ||
        hasPermission(currentUser, 'students', 'view');

  const { data, isLoading, isError } = useQuery({
    queryKey: ['graduated-student', studentId],
    queryFn: async () => {
      const res = await apiFetch(`/api/students/${encodeURIComponent(studentId)}`);
      if (!res.ok) throw new Error('Student not found');
      return res.json();
    },
    enabled: hydrated && canAccess && Boolean(studentId),
  });

  if (!hydrated) {
    return <ScreenSkeleton />;
  }

  if (!currentUser) {
    redirect('/login');
  }

  if (!canAccess) {
    const tid = currentUser.tenantSlug || currentUser.tenantId || slug;
    redirect(`/${tid}/dashboard`);
  }

  if (isLoading) {
    return <StudentProfileSkeleton />;
  }

  if (isError || !data) {
    return (
      <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-10 text-center space-y-3">
        <p className="text-sm font-semibold text-foreground">Graduated student not found</p>
        <button
          type="button"
          onClick={() => router.push(`/${slug}/graduated`)}
          className="inline-flex h-9 items-center rounded-full bg-[#0D9488] hover:bg-[#0F766E] px-4 text-xs font-semibold text-white cursor-pointer"
        >
          Back to Graduated
        </button>
      </div>
    );
  }

  const raw = data.student || data;
  const student: StudentInfo = {
    id: raw.id,
    name: raw.name || raw.user?.name || 'Student',
    email: raw.email || raw.user?.email || '',
    phone: raw.phone || raw.user?.phone || '',
    rollNumber: raw.rollNumber || '',
    admissionNo: raw.admissionNo || '',
    classId: raw.classId || '',
    className: raw.className || (raw.class ? `${raw.class.name}-${raw.class.section}` : ''),
    status: raw.status || 'graduated',
    gender: raw.gender || '',
    dateOfBirth: raw.dateOfBirth || '',
    address: raw.address || raw.user?.address || '',
    avatar: raw.avatar || raw.user?.avatar || null,
    academicYear: raw.academicYear || '',
    username: raw.username || raw.user?.username || '',
    parentName: raw.parentName || raw.parent?.user?.name || '',
    parentPhone: raw.parentPhone || raw.parent?.user?.phone || '',
    parentEmail: raw.parentEmail || raw.parent?.user?.email || '',
    createdAt: raw.createdAt || '',
  };

  return (
    <StudentProfileView
      student={student}
      onBack={() => router.push(`/${slug}/graduated`)}
      canEdit={false}
    />
  );
}
