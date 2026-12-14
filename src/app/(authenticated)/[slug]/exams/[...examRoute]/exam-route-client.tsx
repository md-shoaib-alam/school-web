"use client";

import { useSyncExternalStore } from 'react';
import { useParams, redirect } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useAppStore } from '@/store/use-app-store';
import { hasPermission } from '@/lib/permissions';
import { ScreenSkeleton } from '@/components/ui/full-page-skeleton';
import type { DetailTabType } from '@/components/screens/admin/exams/detail/ExamDetailView';

const LoadingScreen = () => <ScreenSkeleton />;
const AdminExams = dynamic(
  () => import('@/components/screens/admin/exams').then((m) => m.AdminExams),
  { loading: LoadingScreen }
);

const emptySubscribe = () => () => {};
function useHydrated() {
  return useSyncExternalStore(emptySubscribe, () => true, () => false);
}

export function ExamRouteClient({
  examSlug,
  initialDetailTab,
}: {
  examSlug: string;
  initialDetailTab: DetailTabType;
}) {
  const { slug } = useParams<{ slug: string }>();
  const currentUser = useAppStore((state) => state.currentUser);
  const hydrated = useHydrated();

  if (!hydrated) {
    return <ScreenSkeleton />;
  }

  if (!currentUser) {
    redirect('/login');
  }

  const canAccess =
    currentUser.role === 'admin' ||
    currentUser.role === 'super_admin' ||
    hasPermission(currentUser, 'exams', 'view');

  if (!canAccess) {
    const tid = currentUser.tenantSlug || currentUser.tenantId || slug;
    redirect(`/${tid}/dashboard`);
  }

  return <AdminExams initialExamSlug={examSlug} initialDetailTab={initialDetailTab} />;
}
