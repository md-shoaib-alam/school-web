import { useUrlSearch } from "@/hooks/use-url-search";
import { useUrlTab } from "@/hooks/use-url-tab";
import { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useAppStore } from '@/store/use-app-store';
import { AttendanceStatus, StaffAttendanceItem, AttendanceStatsData } from './types';

export function useStaffAttendance(initialTab?: string) {
  const queryClient = useQueryClient();
  const currentTenantId = useAppStore(store => store.currentTenantId);

  const [selection, setActiveTab] = useUrlTab("teacher", ["teacher", "staff"]);
  const activeTab = initialTab || selection;
  const [selectedDate, setSelectedDate] = useState(() => format(new Date(), 'yyyy-MM-dd'));
  const [searchQuery, setSearchQuery] = useUrlSearch();
  const [pendingChanges, setPendingChanges] = useState<Record<string, AttendanceStatus>>({});

  const [previousRegister, setPreviousRegister] = useState(`${selectedDate}:${activeTab}`);
  if (previousRegister !== (`${selectedDate}:${activeTab}`)) {
    setPreviousRegister(`${selectedDate}:${activeTab}`);
    setPendingChanges({});
  }

  // Dates share the directory. Each register still owns its live QR updates.
  const {
    data: attendanceData,
    isLoading: queryLoading,
    error,
  } = useQuery({
    queryKey: ['staff-attendance', currentTenantId, selectedDate, activeTab],
    queryFn: async ({ signal }): Promise<StaffAttendanceItem[]> => {
      const [staffList, attendanceList] = await Promise.all([
        queryClient.fetchQuery({
          queryKey: [activeTab === 'teacher' ? 'teachers' : 'staff', 'register-directory', currentTenantId],
          staleTime: 60_000,
          queryFn: ({ signal }) => api.get<any[]>(`/staff?role=${activeTab}&mode=min`, { signal }),
        }),
        api.get<any[]>(`/staff-attendance?mode=register&date=${selectedDate}`, { signal }),
      ]);

      const staff = Array.isArray(staffList) ? staffList : (staffList as any).data || [];
      const attendance = Array.isArray(attendanceList) ? attendanceList : (attendanceList as any).data || [];

      const attendanceMap = new Map(attendance.map((a: any) => [a.userId, a]));

      return staff.map((u: any) => ({
        id: u.id,
        staffName: u.name,
        role: u.customRole?.name || u.role,
        status: ((attendanceMap.get(u.id) as any)?.status || 'absent') as AttendanceStatus,
      }));
    },
    enabled: !!currentTenantId,
    refetchOnWindowFocus: true,
  });

  const { mutate: bulkMark, isPending: isSaving } = useMutation({
    mutationFn: (data: any) => api.post('/staff-attendance', data),
    onSuccess: () => {
      // api.post already invalidates the register.
      setPendingChanges({});
      toast.success('Attendance synced successfully!');
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('schoolsaas_attendance_updated', { detail: { registerInvalidated: true } }));
      }
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.error || err?.message || 'Failed to save attendance');
    },
  });

  useEffect(() => {
    const handleUpdate = (event: Event) => {
      if ((event as CustomEvent).detail?.registerInvalidated) return;
      queryClient.invalidateQueries({ queryKey: ['staff-attendance'] });
    };
    window.addEventListener('schoolsaas_attendance_updated', handleUpdate);
    return () => {
      window.removeEventListener('schoolsaas_attendance_updated', handleUpdate);
    };
  }, [queryClient]);

  const records = attendanceData || [];

  const handleStatusChange = (userId: string, status: AttendanceStatus) => {
    setPendingChanges((prev) => ({ ...prev, [userId]: status }));
  };

  const markAll = (status: AttendanceStatus) => {
    const newChanges = { ...pendingChanges };
    records.forEach((r) => {
      newChanges[r.id] = status;
    });
    setPendingChanges(newChanges);
    toast.success(
      `Marked all ${activeTab === 'teacher' ? 'Teachers' : 'Staff'} as ${status} locally.`
    );
  };

  const handleSave = () => {
    // Current Indian Standard Time (IST - Asia/Kolkata)
    const nowTimeStr = new Date().toLocaleTimeString('en-US', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    const existingRecordMap = new Map(records.map((r: any) => [r.id, r]));

    const changes = Object.entries(pendingChanges).map(([userId, status]) => {
      const existing = existingRecordMap.get(userId) as any;
      const existingCheckIn = existing?.checkIn;

      return {
        userId,
        status,
        checkIn: status === 'present' ? (existingCheckIn || nowTimeStr) : undefined,
      };
    });

    if (changes.length) {
      bulkMark({ date: selectedDate, records: changes });
    }
  };

  const stats: AttendanceStatsData = useMemo(() => {
    let p = 0;
    let a = 0;
    records.forEach((r) => {
      const s = pendingChanges[r.id] || r.status;
      if (s === 'present') p++;
      else if (s === 'absent') a++;
    });
    return { present: p, absent: a, total: records.length };
  }, [records, pendingChanges]);

  const filtered = useMemo(() => {
    return records.filter((r) =>
      r.staffName.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [records, searchQuery]);

  const hasChanges = Object.keys(pendingChanges).length > 0;

  return {
    activeTab,
    setActiveTab,
    selectedDate,
    setSelectedDate,
    searchQuery,
    setSearchQuery,
    pendingChanges,
    records,
    filtered,
    stats,
    hasChanges,
    queryLoading,
    isSaving,
    error,
    handleStatusChange,
    markAll,
    handleSave,
  };
}
