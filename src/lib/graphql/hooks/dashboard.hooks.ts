import { withDeadline } from '../../with-deadline'
import type { AppUser } from '@/store/app-store/types'
import { queryOptions, type QueryClient, useQuery } from '@tanstack/react-query'
import { graphqlQuery } from '../core'
import { queryKeys } from '../keys'
import { 
  ADMIN_DASHBOARD, TEACHER_DASHBOARD, STUDENT_DASHBOARD, PARENT_DASHBOARD
} from '../queries'
import { 
  AdminDashboardData, TeacherDashboardData, StudentDashboardData, ParentDashboardData
} from '../types'

export function useAdminDashboard(tenantId: string) {
  return useQuery({
    queryKey: ['admin', 'dashboard', tenantId],
    queryFn: () => graphqlQuery<{ adminDashboard: AdminDashboardData }>(ADMIN_DASHBOARD, { tenantId }).then(d => d.adminDashboard),
    staleTime: 60 * 1000,
    enabled: !!tenantId && tenantId.trim().length > 0,
    retry: 2,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10000),
  })
}

function teacherDashboardQuery(teacherName: string) {
  return queryOptions({
    queryKey: queryKeys.teacherDashboard(teacherName),
    queryFn: () => withDeadline(10000, () => graphqlQuery<{ teacherDashboard: TeacherDashboardData }>(TEACHER_DASHBOARD, { teacherName })
      .then(d => d.teacherDashboard)),
    staleTime: 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
    retry: 2,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10000),
  })
}

export function useTeacherDashboard(teacherName: string, options?: { enabled?: boolean }) {
  return useQuery({
    ...teacherDashboardQuery(teacherName),
    enabled: (options?.enabled !== false) && !!teacherName && teacherName.trim().length > 0,
  })
}

function studentDashboardQuery(studentEmail?: string) {
  return queryOptions({
    queryKey: queryKeys.studentDashboard(studentEmail),
    queryFn: () => withDeadline(10000, () => graphqlQuery<{ studentDashboard: StudentDashboardData }>(STUDENT_DASHBOARD, { studentEmail })
      .then(d => d.studentDashboard)),
    staleTime: 60 * 1000,
    retry: 2,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10000),
  })
}

export function useStudentDashboard(studentEmail?: string) {
  return useQuery({
    ...studentDashboardQuery(studentEmail),
    enabled: !!studentEmail && studentEmail.trim().length > 0,
  })
}

function parentDashboardQuery(parentName: string) {
  return queryOptions({
    queryKey: queryKeys.parentDashboard(parentName),
    queryFn: () => withDeadline(10000, () => graphqlQuery<{ parentDashboard: ParentDashboardData }>(PARENT_DASHBOARD, { parentName })
      .then(d => d.parentDashboard)),
    staleTime: 60 * 1000,
    retry: 1,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10000),
  })
}

export function useParentDashboard(parentName: string) {
  return useQuery({
    ...parentDashboardQuery(parentName),
    enabled: !!parentName && parentName.trim().length > 0,
  })
}

export function prefetchDashboard(client: QueryClient, user: AppUser) {
  if (user.role === 'teacher' && user.name?.trim()) void client.prefetchQuery(teacherDashboardQuery(user.name))
  if (user.role === 'parent' && user.name?.trim()) void client.prefetchQuery(parentDashboardQuery(user.name))
  if (user.role === 'student' && user.email?.trim()) void client.prefetchQuery(studentDashboardQuery(user.email))
}
