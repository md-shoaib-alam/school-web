"use client";

import { useReducer, useEffect, useCallback, useMemo, useRef, useState, Suspense } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Plus,
  Eye,
  ArrowUp,
  ArrowDown,
  SlidersHorizontal,
  Upload,
  ChevronDown,
  MoreHorizontal,
  RotateCcw,
  TrendingUp,
  RotateCw,
  Settings,
  PieChart,
  ChevronLeft,
  Users,
  Trash2,
  Sparkles,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SearchInput } from "@/components/ui/search-input";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useModulePermissions } from "@/features/identity/hooks/use-permissions";
import { useAppStore } from "@/store/use-app-store";
import { ClassSelect } from "@/components/ui/class-select";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/graphql/keys";
import { useSearchParams, useRouter, usePathname, useParams } from "next/navigation";
import { useAcademicYears } from "@/features/academics/hooks/use-academic-years";
import {
  profilePathOf,
  studentRefFromPathname,
  studentRefOf,
  updateInfoPathOf,
  updateInfoRefFromPathname,
} from "./student-ref";

// Sub-components
import { StudentTrashDialog } from "./StudentTrashDialog";
import { RosterTable } from "./RosterTable";
import { ColumnsPopover } from "./ColumnsPopover";
import { NewAdmissionView } from "./NewAdmissionView";
import { UpdateInformationView } from "./UpdateInformationView";
import { ImportView } from "./ImportView";
import { AdminStudentsSettings } from "./StudentSettingsView";
import dynamic from "next/dynamic";
const AdminStudentReports = dynamic(() => import("./StudentReportsView").then(m => m.AdminStudentReports), {
  ssr: false,
  loading: () => <p role="status">Loading student reports…</p>,
});
const OpenUIDashboardPanel = dynamic(
  () => import("@/features/dashboard/admin/dashboard/components/OpenUIDashboardPanel").then(m => m.OpenUIDashboardPanel),
  {
    ssr: false,
    loading: () => <p role="status" className="text-sm text-muted-foreground p-4">Loading AI dashboard…</p>,
  },
);

const STUDENT_AI_STARTER_PROMPTS = [
  "Build a student demographics overview: active vs inactive students, gender ratio, category breakdown, and RTE count",
  "Show class and section enrollment breakdown with boys vs girls and RTE student counts",
  "Show monthly student admissions over the last 12 months and enrollment by academic year",
  "Compare student attendance rates across classes over the last 30 days and highlight classes needing attention",
  "Show student blood group distribution alongside active roster summary KPIs",
];
import { StudentSkeleton } from "./StudentSkeleton";
import { StudentProfileSkeleton } from "./StudentProfileSkeleton";
import { Pagination } from "./Pagination";
import { StudentProfileView } from "./StudentProfileView";

// Types
import { DEFAULT_VISIBLE, MOBILE_VISIBLE, ROSTER_COLUMNS, type RosterRow } from "./columns";
import type { StudentInfo } from "./types";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const CATEGORIES = [
  { value: "general", label: "General" },
  { value: "obc", label: "OBC" },
  { value: "sc", label: "SC" },
  { value: "st", label: "ST" },
];
const SORT_OPTIONS = [
  { value: "name", label: "Name" },
  { value: "firstName", label: "First name" },
  { value: "lastName", label: "Last name" },
  { value: "rollNumber", label: "Roll no." },
  { value: "admissionNo", label: "Admission no." },
  { value: "dateOfBirth", label: "DOB" },
  { value: "admissionDate", label: "Admission date" },
  { value: "className", label: "Class" },
  { value: "createdAt", label: "Newest" },
];

type State = {
  search: string;
  classFilter: string;
  statusFilter: string;
  genderFilter: string;
  categoryFilter: string;
  bloodGroupFilter: string;
  rteFilter: string;
  sort: string;
  sortDir: "asc" | "desc";
  currentPage: number;
  itemsPerPage: number;
};

type Action =
  | { type: "SET_SEARCH"; payload: string }
  | { type: "SET_CLASS_FILTER"; payload: string }
  | { type: "SET_STATUS_FILTER"; payload: string }
  | { type: "SET_GENDER_FILTER"; payload: string }
  | { type: "SET_CATEGORY_FILTER"; payload: string }
  | { type: "SET_BLOOD_GROUP_FILTER"; payload: string }
  | { type: "SET_RTE_FILTER"; payload: string }
  | { type: "SET_SORT"; payload: string }
  | { type: "SET_SORT_DIR"; payload: "asc" | "desc" }
  | { type: "SET_CURRENT_PAGE"; payload: number }
  | { type: "SET_ITEMS_PER_PAGE"; payload: number };

const initialState: State = {
  search: "",
  classFilter: "all",
  statusFilter: "active",
  genderFilter: "all",
  categoryFilter: "all",
  bloodGroupFilter: "all",
  rteFilter: "all",
  sort: "name",
  sortDir: "asc",
  currentPage: 1,
  itemsPerPage: 25,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "SET_SEARCH":
      return { ...state, search: action.payload, currentPage: 1 };
    case "SET_CLASS_FILTER":
      return { ...state, classFilter: action.payload, currentPage: 1 };
    case "SET_STATUS_FILTER":
      return { ...state, statusFilter: action.payload, currentPage: 1 };
    case "SET_GENDER_FILTER":
      return { ...state, genderFilter: action.payload, currentPage: 1 };
    case "SET_CATEGORY_FILTER":
      return { ...state, categoryFilter: action.payload, currentPage: 1 };
    case "SET_BLOOD_GROUP_FILTER":
      return { ...state, bloodGroupFilter: action.payload, currentPage: 1 };
    case "SET_RTE_FILTER":
      return { ...state, rteFilter: action.payload, currentPage: 1 };
    case "SET_SORT":
      return { ...state, sort: action.payload, currentPage: 1 };
    case "SET_SORT_DIR":
      return { ...state, sortDir: action.payload, currentPage: 1 };
    case "SET_CURRENT_PAGE":
      return { ...state, currentPage: action.payload };
    case "SET_ITEMS_PER_PAGE":
      return { ...state, itemsPerPage: action.payload, currentPage: 1 };
    default:
      return state;
  }
}

function AdminStudentsContent() {
  const { currentTenantId } = useAppStore();
  const { canCreate, canEdit, canDelete } = useModulePermissions("students");
  const queryClient = useQueryClient();

  const [state, dispatch] = useReducer(reducer, initialState);
  const {
    search,
    classFilter,
    statusFilter,
    genderFilter,
    categoryFilter,
    bloodGroupFilter,
    rteFilter,
    sort,
    sortDir,
    currentPage,
    itemsPerPage,
  } = state;

  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const { academicYears = [] } = useAcademicYears();

  const currentYearName = useMemo(() => {
    const active = academicYears.find((y: any) => y.isCurrent) ?? academicYears[0];
    return active?.name || `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`;
  }, [academicYears]);

  const rosterBasePath = useMemo(() => {
    const segs = pathname.split("/").filter(Boolean);
    const slugSeg = (typeof params.slug === "string" ? params.slug : segs[0]) || "";
    const yearSeg = segs[1] && /^20\d{2}-\d{2,4}$/.test(segs[1]) ? segs[1] : currentYearName;
    return `/${slugSeg}/${yearSeg}/students/list`;
  }, [pathname, params.slug, currentYearName]);

  const pathSub = useMemo(() => {
    const segs = pathname.split("/").filter(Boolean);
    const idx = segs.indexOf("students");
    return idx !== -1 ? segs[idx + 1] ?? null : null;
  }, [pathname]);

  const actionUrlParam = searchParams.get("action");
  const pathProfileRef = studentRefFromPathname(pathname);
  const pathEditRef = updateInfoRefFromPathname(pathname);
  const editUrlParam = pathEditRef || searchParams.get("edit");
  const studentUrlParam = pathProfileRef || searchParams.get("student") || searchParams.get("studentId");

  const isNewAdmission = actionUrlParam === "new" || pathSub === "admissions";
  const isImportView = actionUrlParam === "import" || pathSub === "import";
  const isSettingsView = actionUrlParam === "settings" || pathSub === "settings";
  const isReportsView = actionUrlParam === "reports" || pathSub === "reports";
  const isAiDashboardView = actionUrlParam === "ai-dashboard" || pathSub === "ai-dashboard";
  const hasReportSubView = Boolean(searchParams.get("reportView"));

  const [rows, setRows] = useState<RosterRow[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [trashOpen, setTrashOpen] = useState(() => searchParams.get("trash") === "1");
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (!currentTenantId) return;
    if (studentUrlParam || editUrlParam || isNewAdmission || isImportView || isSettingsView || isReportsView) return;
    const controller = new AbortController();
    const timer = setTimeout(() => setLoading(true), 150);

    const params = new URLSearchParams({
      page: String(currentPage),
      limit: String(itemsPerPage),
      sort,
      dir: sortDir,
    });
    const cleanSearch = search.trim();
    if (cleanSearch) params.set("search", cleanSearch);
    if (classFilter !== "all") params.set("classId", classFilter);
    if (genderFilter !== "all") params.set("gender", genderFilter);
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (categoryFilter !== "all") params.set("category", categoryFilter);
    if (bloodGroupFilter !== "all") params.set("bloodGroup", bloodGroupFilter);
    if (rteFilter !== "all") params.set("rte", rteFilter);

    apiFetch(`/api/student-roster?${params.toString()}`, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || `Request failed (${res.status})`);
        }
        return res.json();
      })
      .then((data) => {
        if (controller.signal.aborted) return;
        setRows(data.items ?? []);
        setTotalItems(data.totalItems ?? 0);
        clearTimeout(timer);
        setHasLoaded(true);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        clearTimeout(timer);
        setHasLoaded(true);
        setLoading(false);
        toast.error(err.message || "Failed to load students");
      });

    return () => { clearTimeout(timer); controller.abort(); };
  }, [
    currentTenantId,
    studentUrlParam,
    editUrlParam,
    isNewAdmission,
    isImportView,
    isSettingsView,
    isReportsView,
    search,
    classFilter,
    genderFilter,
    statusFilter,
    categoryFilter,
    bloodGroupFilter,
    rteFilter,
    sort,
    sortDir,
    currentPage,
    itemsPerPage,
    reloadTick,
  ]);

  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));

  // Sync initial URL search params into state (run once on mount)
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const classIdParam = sp.get("classId");
    const searchParam = sp.get("search");
    const sortParam = sp.get("sort");
    const dirParam = sp.get("dir");
    const limitParam = sp.get("limit");
    const pageParam = sp.get("page");

    if (classIdParam) dispatch({ type: "SET_CLASS_FILTER", payload: classIdParam });
    if (searchParam) dispatch({ type: "SET_SEARCH", payload: searchParam });
    if (sortParam && SORT_OPTIONS.some((o) => o.value === sortParam)) {
      dispatch({ type: "SET_SORT", payload: sortParam });
    }
    if (dirParam === "asc" || dirParam === "desc") {
      dispatch({ type: "SET_SORT_DIR", payload: dirParam });
    }
    const parsedLimit = limitParam ? Number(limitParam) : NaN;
    if (Number.isInteger(parsedLimit) && parsedLimit > 0) {
      dispatch({ type: "SET_ITEMS_PER_PAGE", payload: parsedLimit });
    }
    const parsedPage = pageParam ? Number(pageParam) : NaN;
    if (Number.isInteger(parsedPage) && parsedPage > 0) {
      dispatch({ type: "SET_CURRENT_PAGE", payload: parsedPage });
    }
  }, []);

  // Canonicalize `/slug/students` to `/slug/<academicYear>/students/list` on the roster view
  useEffect(() => {
    if (studentUrlParam || editUrlParam || isNewAdmission || isImportView || isSettingsView || isReportsView) {
      return;
    }
    if (pathname !== rosterBasePath) {
      const q = searchParams.toString();
      router.replace(q ? `${rosterBasePath}?${q}` : rosterBasePath, { scroll: false });
    }
  }, [
    pathname,
    rosterBasePath,
    router,
    searchParams,
    studentUrlParam,
    editUrlParam,
    isNewAdmission,
    isImportView,
    isSettingsView,
    isReportsView,
  ]);

  // Keep the browser URL in sync with the active filters, sort and pagination
  const syncUrl = useCallback(
    (next: Partial<State>) => {
      const merged = { ...state, ...next };
      const params = new URLSearchParams(searchParams.toString());
      const setOrDelete = (key: string, value: string, keep: boolean) => {
        if (keep) params.set(key, value);
        else params.delete(key);
      };
      setOrDelete("page", String(merged.currentPage), merged.currentPage > 1);
      setOrDelete("limit", String(merged.itemsPerPage), merged.itemsPerPage !== 25);
      setOrDelete("search", merged.search, Boolean(merged.search));
      setOrDelete("classId", merged.classFilter, merged.classFilter !== "all");
      setOrDelete("gender", merged.genderFilter, merged.genderFilter !== "all");
      setOrDelete("status", merged.statusFilter, merged.statusFilter !== "active");
      setOrDelete("category", merged.categoryFilter, merged.categoryFilter !== "all");
      setOrDelete("bloodGroup", merged.bloodGroupFilter, merged.bloodGroupFilter !== "all");
      setOrDelete("rte", merged.rteFilter, merged.rteFilter !== "all");
      setOrDelete("sort", merged.sort, merged.sort !== "name");
      setOrDelete("dir", merged.sortDir, merged.sortDir !== "asc");

      const newQuery = params.toString();
      router.replace(newQuery ? `${rosterBasePath}?${newQuery}` : rosterBasePath, { scroll: false });
    },
    [rosterBasePath, router, searchParams, state],
  );

  // --- Full-page navigation handlers ---

  const openActionView = (action: "new" | "import" | "settings" | "reports" | "ai-dashboard") => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("student");
    params.delete("studentId");
    params.delete("edit");
    params.set("action", action);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleOpenImport = () => openActionView("import");

  const handleOpenCreate = () => openActionView("new");

  const handleCloseCreate = useCallback(() => {
    const sp = new URLSearchParams(searchParams.toString());
    sp.delete("action");
    sp.delete("reportView");
    sp.delete("edit");
    const newQuery = sp.toString();
    router.replace(newQuery ? `${rosterBasePath}?${newQuery}` : rosterBasePath, { scroll: false });
  }, [rosterBasePath, router, searchParams]);

  const handleOpenEdit = (student: StudentInfo) => {
    const ref = studentRefOf(student as any);
    router.push(updateInfoPathOf(rosterBasePath, ref), { scroll: false });
  };

  const handleCloseEdit = useCallback(
    (ref?: string) => {
      const target = ref ? profilePathOf(rosterBasePath, ref) : rosterBasePath;
      router.replace(target, { scroll: false });
    },
    [rosterBasePath, router],
  );

  const [viewingStudentSnapshot, setViewingStudentSnapshot] = useState<StudentInfo | null>(null);

  const handleCloseView = useCallback(() => {
    setViewingStudentSnapshot(null);
    const sp = new URLSearchParams(searchParams.toString());
    sp.delete("student");
    sp.delete("studentId");
    const newQuery = sp.toString();
    router.replace(newQuery ? `${rosterBasePath}?${newQuery}` : rosterBasePath, { scroll: false });
  }, [rosterBasePath, router, searchParams]);

  const viewingStudent = useMemo(() => {
    if (!studentUrlParam) return null;
    const matches = (record: any) => record && [record.admissionNo, record.id, record.rollNumber, record.username].includes(studentUrlParam);
    return (rows.find(matches) as unknown as StudentInfo | undefined)
      ?? (matches(viewingStudentSnapshot) ? viewingStudentSnapshot : null);
  }, [studentUrlParam, rows, viewingStudentSnapshot]);

  useEffect(() => {
    if (!studentUrlParam || editUrlParam || isNewAdmission || isImportView || isSettingsView || isReportsView) return;
    if (viewingStudent) return;
    let isMounted = true;
    (async () => {
      try {
        const res = await apiFetch(`/api/students?tenantId=${currentTenantId}&search=${encodeURIComponent(studentUrlParam)}`);
        if (res.ok) {
          const data = await res.json();
          const items = Array.isArray(data) ? data : data.students || data.items || [];
          const match = items.find(
            (s: any) =>
              s.admissionNo === studentUrlParam ||
              s.id === studentUrlParam ||
              s.rollNumber === studentUrlParam ||
              s.username === studentUrlParam,
          );
          if (match && isMounted) {
            setViewingStudentSnapshot(match);
          } else if (!match && isMounted) {
            toast.error("Student not found");
            handleCloseView();
          }
        }
      } catch (err) {
        console.error("Failed to load student from URL:", err);
        if (isMounted) {
          toast.error("Failed to load student");
          handleCloseView();
        }
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [studentUrlParam, editUrlParam, isNewAdmission, isImportView, isSettingsView, isReportsView, viewingStudent, currentTenantId, handleCloseView]);

  const handleOpenView = (student: StudentInfo) => {
    setViewingStudentSnapshot(student);
    const ref = studentRefOf(student as any);
    router.push(profilePathOf(rosterBasePath, ref), { scroll: false });
  };

  const [visibleCols, setVisibleCols] = useState<Set<string>>(() =>
    typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches
      ? DEFAULT_VISIBLE
      : MOBILE_VISIBLE,
  );
  const activeColumns = useMemo(
    () => ROSTER_COLUMNS.filter((c) => visibleCols.has(c.key)),
    [visibleCols],
  );

  // --- Full-page Settings ---
  if (isSettingsView) {
    return (
      <div className="space-y-5 pb-10 animate-in fade-in duration-200">
        <div className="flex items-center justify-between sm:grid sm:grid-cols-[1fr_auto_1fr] gap-3">
          <div className="justify-self-start">
            <button
              type="button"
              onClick={handleCloseCreate}
              className="inline-flex items-center gap-1.5 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 shadow-2xs transition-colors hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <ChevronLeft className="size-3.5 stroke-[2.25] text-slate-500 dark:text-zinc-400" />
              <span>Back to Students</span>
            </button>
          </div>
          <div className="hidden sm:inline-flex items-center gap-2 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 text-xs font-semibold text-slate-800 dark:text-zinc-100 shadow-2xs">
            <Settings className="size-3.5 text-[#0D9488] dark:text-teal-400" />
            <span>Student Settings</span>
          </div>
          <div />
        </div>
        <AdminStudentsSettings />
      </div>
    );
  }

  // --- Full-page Reports ---
  if (isReportsView) {
    return (
      <div className="space-y-5 pb-10 animate-in fade-in duration-200">
        {!hasReportSubView && (
          <div className="flex items-center justify-between sm:grid sm:grid-cols-[1fr_auto_1fr] gap-3">
            <div className="justify-self-start">
              <button
                type="button"
                onClick={handleCloseCreate}
                className="inline-flex items-center gap-1.5 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 shadow-2xs transition-colors hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <ChevronLeft className="size-3.5 stroke-[2.25] text-slate-500 dark:text-zinc-400" />
                <span>Back to Students</span>
              </button>
            </div>
            <div className="hidden sm:inline-flex items-center gap-2 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 text-xs font-semibold text-slate-800 dark:text-zinc-100 shadow-2xs">
              <PieChart className="size-3.5 text-[#0D9488] dark:text-teal-400" />
              <span>Student Reports</span>
            </div>
            <div />
          </div>
        )}
        <AdminStudentReports />
      </div>
    );
  }

  // --- Full-page Students AI Dashboard ---
  if (isAiDashboardView) {
    return (
      <div className="space-y-5 pb-10 animate-in fade-in duration-200">
        <div className="flex items-center justify-between sm:grid sm:grid-cols-[1fr_auto_1fr] gap-3">
          <div className="justify-self-start">
            <button
              type="button"
              onClick={handleCloseCreate}
              className="inline-flex items-center gap-1.5 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 shadow-2xs transition-colors hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <ChevronLeft className="size-3.5 stroke-[2.25] text-slate-500 dark:text-zinc-400" />
              <span>Back to Students</span>
            </button>
          </div>
          <div className="inline-flex sm:hidden items-center gap-1.5 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 text-xs font-semibold text-slate-800 dark:text-zinc-100 shadow-2xs truncate max-w-[60%]">
            <Sparkles className="size-3.5 text-[#0D9488] dark:text-teal-400 shrink-0" />
            <span className="truncate">AI Dashboard</span>
          </div>
          <div className="hidden sm:inline-flex items-center gap-2 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 text-xs font-semibold text-slate-800 dark:text-zinc-100 shadow-2xs">
            <Sparkles className="size-3.5 text-[#0D9488] dark:text-teal-400" />
            <span>Students AI Dashboard</span>
          </div>
          <div className="hidden sm:block" />
        </div>
        <OpenUIDashboardPanel
          scope="students"
          title="Students Live AI Dashboard"
          description="Ask questions focused on students — demographics, class rosters, admissions, RTE & attendance."
          placeholder="e.g. Show boys vs girls and RTE student counts across every class..."
          editPlaceholder="Ask for a change (e.g. 'Add a table showing category breakdown and blood groups')..."
          starterPrompts={STUDENT_AI_STARTER_PROMPTS}
        />
      </div>
    );
  }

  // --- Full-page Import ---
  if (isImportView) {
    return (
      <ImportView
        onDone={() => {
          setReloadTick((t) => t + 1);
          queryClient.invalidateQueries({ queryKey: queryKeys.students });
          handleCloseCreate();
        }}
        onCancel={handleCloseCreate}
      />
    );
  }

  // --- Full-page New Admission ---
  if (isNewAdmission) {
    return (
      <NewAdmissionView
        canCreate={canCreate}
        onDone={() => {
          setReloadTick((t) => t + 1);
          handleCloseCreate();
        }}
        onCancel={handleCloseCreate}
      />
    );
  }

  // --- Full-page Edit Student Information ---
  if (editUrlParam) {
    return (
      <UpdateInformationView
        key={editUrlParam}
        studentRef={editUrlParam}
        canEdit={canEdit}
        onDone={() => {
          setReloadTick((t) => t + 1);
          setViewingStudentSnapshot(null);
          handleCloseEdit(editUrlParam);
        }}
        onCancel={() => handleCloseEdit(editUrlParam)}
      />
    );
  }

  if (studentUrlParam && !viewingStudent) return <StudentProfileSkeleton />;

  // --- Full-page Profile view ---
  if (viewingStudent) {
    return (
      <div className="space-y-6">
        <StudentProfileView
          student={viewingStudent}
          onBack={handleCloseView}
          canEdit={canEdit}
          onEdit={(s) => handleOpenEdit(s)}
          onSelectStudent={(siblingId) => {
            const found = rows.find((s) => s.id === siblingId);
            if (found) {
              handleOpenView(found as unknown as StudentInfo);
            } else {
              router.push(profilePathOf(rosterBasePath, siblingId), { scroll: false });
            }
          }}
        />
      </div>
    );
  }

  if (loading && !hasLoaded) return <StudentSkeleton />;

  return (
    <div className="space-y-3 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        <div className="flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto">
          <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs">
            <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300">
              <Users className="size-3.5" />
            </span>
            <h1 className="text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50">
              All students
            </h1>
          </div>

          <span className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 text-xs font-medium text-slate-600 dark:text-zinc-300 shadow-2xs">
            <span className="size-1.5 rounded-full bg-[#0D9488] inline-block" />
            <span className="font-semibold text-slate-800 dark:text-zinc-100 tabular-nums">{totalItems}</span>
            <span className="text-slate-400 dark:text-zinc-500">enrolled</span>
          </span>
        </div>

        {(canCreate || canEdit || canDelete) && (
          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 sm:ml-auto">
            {canCreate && (
              <div className="inline-flex flex-1 sm:flex-none rounded-full shadow-2xs overflow-hidden">
                <button
                  type="button"
                  onClick={handleOpenCreate}
                  className="inline-flex flex-1 sm:flex-none items-center justify-center gap-1.5 bg-brand hover:bg-brand/90 text-brand-foreground pl-3.5 pr-3 h-9 text-xs font-semibold transition-colors border-r border-white/20 cursor-pointer"
                >
                  <Plus className="size-3.5" strokeWidth={2.5} />
                  Add Student
                </button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="bg-brand hover:bg-brand/90 text-brand-foreground px-2.5 h-9 transition-colors inline-flex items-center justify-center cursor-pointer"
                      aria-label="More student creation options"
                    >
                      <ChevronDown className="size-3.5" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onSelect={handleOpenCreate} className="cursor-pointer">
                      <Plus className="size-4 mr-2" />
                      New Admission
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={handleOpenImport} className="cursor-pointer">
                      <Upload className="size-4 mr-2" />
                      Import Students
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-9 w-9 rounded-full border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-2xs cursor-pointer"
                  aria-label="More student actions"
                >
                  <MoreHorizontal className="size-4 text-slate-600 dark:text-zinc-300" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onSelect={() => router.push(pathname.replace(/\/students(\/.*)?$/, "/promotions"))}
                  className="cursor-pointer"
                >
                  <RotateCcw className="size-4 mr-2" />
                  Class Change
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => router.push(pathname.replace(/\/students(\/.*)?$/, "/bulk-promote"))}
                  className="cursor-pointer"
                >
                  <TrendingUp className="size-4 mr-2" />
                  Bulk Promote
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={() => openActionView("ai-dashboard")}
                  className="cursor-pointer"
                >
                  <Sparkles className="size-4 mr-2 text-teal-600 dark:text-teal-400" />
                  AI Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => openActionView("reports")}
                  className="cursor-pointer"
                >
                  <PieChart className="size-4 mr-2" />
                  Reports
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => openActionView("settings")}
                  className="cursor-pointer"
                >
                  <Settings className="size-4 mr-2" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => setTrashOpen(true)}
                  className="cursor-pointer text-rose-600 focus:text-rose-600"
                >
                  <Trash2 className="size-4 mr-2" />
                  Trash
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={() => setReloadTick((t) => t + 1)}
                  className="cursor-pointer"
                >
                  <RotateCw className="size-4 mr-2" />
                  Refresh list
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>

      {/* Toolbar (sticky on mobile when scrolling) */}
      <div className="sticky -top-2.5 z-20 -mx-2.5 px-2.5 py-1.5 bg-background/95 backdrop-blur-sm border-b border-border/40 sm:static sm:mx-0 sm:px-0 sm:py-0 sm:bg-transparent sm:backdrop-blur-none sm:border-b-0 flex flex-col lg:flex-row lg:flex-wrap lg:items-center gap-2">
        <div className="flex items-center gap-2 w-full lg:w-auto shrink-0">
          <SearchInput
            id="search_students"
            value={search}
            onChange={(val) => {
              dispatch({ type: "SET_SEARCH", payload: val });
              syncUrl({ search: val, currentPage: 1 });
            }}
            placeholder="Search name, parent, mobile, ID…"
            delay={500}
            className="flex-1 min-w-0 lg:w-64 xl:w-72 lg:shrink-0"
            inputClassName="h-9 text-[12.5px]"
          />
          {search.trim().length > 0 && !loading && (
            <span className="inline-flex h-9 shrink-0 items-center rounded-full bg-blue-50 border border-blue-500/30 px-3 text-xs font-semibold text-blue-600 dark:bg-blue-950/60 dark:border-blue-700 dark:text-blue-300 tabular-nums whitespace-nowrap">
              {totalItems} found
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 lg:pb-0 lg:overflow-visible lg:flex-wrap lg:flex-1 min-w-0">
        <Select
          value={genderFilter}
          onValueChange={(v) => {
            dispatch({ type: "SET_GENDER_FILTER", payload: v });
            syncUrl({ genderFilter: v });
          }}
        >
          <SelectTrigger
            className={`w-auto shrink-0 h-9 px-3.5 rounded-full border text-xs font-medium shadow-2xs gap-1.5 transition-colors ${
              genderFilter !== "all"
                ? "border-blue-500/40 bg-blue-50 text-blue-600 hover:bg-blue-100/80 dark:border-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                : "border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800"
            }`}
          >
            <SelectValue placeholder="All genders" />
          </SelectTrigger>
          <SelectContent className="rounded-2xl p-1">
            <SelectItem value="all" className="rounded-xl text-xs">All genders</SelectItem>
            <SelectItem value="male" className="rounded-xl text-xs">Male</SelectItem>
            <SelectItem value="female" className="rounded-xl text-xs">Female</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={statusFilter}
          onValueChange={(v) => {
            dispatch({ type: "SET_STATUS_FILTER", payload: v });
            syncUrl({ statusFilter: v });
          }}
        >
          <SelectTrigger
            className={`w-auto shrink-0 h-9 px-3.5 rounded-full border text-xs font-medium shadow-2xs gap-1.5 transition-colors ${
              statusFilter !== "active"
                ? "border-blue-500/40 bg-blue-50 text-blue-600 hover:bg-blue-100/80 dark:border-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                : "border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800"
            }`}
          >
            <SelectValue placeholder="All status" />
          </SelectTrigger>
          <SelectContent className="rounded-2xl p-1">
            <SelectItem value="all" className="rounded-xl text-xs">All status</SelectItem>
            <SelectItem value="active" className="rounded-xl text-xs">Active</SelectItem>
            <SelectItem value="inactive" className="rounded-xl text-xs">Inactive</SelectItem>
          </SelectContent>
        </Select>

        <ClassSelect
          value={classFilter}
          onValueChange={(v) => {
            dispatch({ type: "SET_CLASS_FILTER", payload: v });
            syncUrl({ classFilter: v });
          }}
          showAllOption
          className={`w-auto shrink-0 h-9 px-3.5 rounded-full border text-xs font-medium shadow-2xs gap-1.5 transition-colors ${
            classFilter && classFilter !== "all"
              ? "border-blue-500/40 bg-blue-50 text-blue-600 hover:bg-blue-100/80 dark:border-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
              : "border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800"
          }`}
          placeholder="All classes"
        />

        <Popover>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              className={`h-9 shrink-0 px-3.5 rounded-full border text-xs font-medium shadow-2xs inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                categoryFilter !== "all" || bloodGroupFilter !== "all" || rteFilter !== "all"
                  ? "border-blue-500/40 bg-blue-50 text-blue-600 hover:bg-blue-100/80 hover:text-blue-700 dark:border-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                  : "border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800"
              }`}
            >
              <SlidersHorizontal
                className={`size-3.5 ${
                  categoryFilter !== "all" || bloodGroupFilter !== "all" || rteFilter !== "all"
                    ? "text-blue-600 dark:text-blue-300"
                    : "text-slate-500 dark:text-zinc-400"
                }`}
              />
              <span>More</span>
              {(() => {
                const count =
                  (categoryFilter !== "all" ? 1 : 0) +
                  (bloodGroupFilter !== "all" ? 1 : 0) +
                  (rteFilter !== "all" ? 1 : 0);
                return count > 0 ? (
                  <span className="inline-flex size-4.5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white leading-none">
                    {count}
                  </span>
                ) : null;
              })()}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-[280px] rounded-lg p-3 space-y-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Category</label>
              <Select
                value={categoryFilter}
                onValueChange={(v) => {
                  dispatch({ type: "SET_CATEGORY_FILTER", payload: v });
                  syncUrl({ categoryFilter: v });
                }}
              >
                <SelectTrigger className="w-full h-9 rounded-md text-[12.5px]">
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Blood group</label>
              <Select
                value={bloodGroupFilter}
                onValueChange={(v) => {
                  dispatch({ type: "SET_BLOOD_GROUP_FILTER", payload: v });
                  syncUrl({ bloodGroupFilter: v });
                }}
              >
                <SelectTrigger className="w-full h-9 rounded-md text-[12.5px]">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  {BLOOD_GROUPS.map((b) => (
                    <SelectItem key={b} value={b}>{b}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">RTE</label>
              <Select
                value={rteFilter}
                onValueChange={(v) => {
                  dispatch({ type: "SET_RTE_FILTER", payload: v });
                  syncUrl({ rteFilter: v });
                }}
              >
                <SelectTrigger className="w-full h-9 rounded-md text-[12.5px]">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="yes">RTE only</SelectItem>
                  <SelectItem value="no">Non-RTE only</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </PopoverContent>
        </Popover>

        {(genderFilter !== "all" ||
          statusFilter !== "active" ||
          (classFilter && classFilter !== "all") ||
          categoryFilter !== "all" ||
          bloodGroupFilter !== "all" ||
          rteFilter !== "all") && (
          <button
            type="button"
            onClick={() => {
              dispatch({ type: "SET_GENDER_FILTER", payload: "all" });
              dispatch({ type: "SET_STATUS_FILTER", payload: "active" });
              dispatch({ type: "SET_CLASS_FILTER", payload: "all" });
              dispatch({ type: "SET_CATEGORY_FILTER", payload: "all" });
              dispatch({ type: "SET_BLOOD_GROUP_FILTER", payload: "all" });
              dispatch({ type: "SET_RTE_FILTER", payload: "all" });
              syncUrl({
                genderFilter: "all",
                statusFilter: "active",
                classFilter: "all",
                categoryFilter: "all",
                bloodGroupFilter: "all",
                rteFilter: "all",
              });
            }}
            className="h-9 shrink-0 px-3 rounded-full text-xs font-semibold text-slate-500 hover:text-red-600 hover:bg-red-50 dark:text-zinc-400 dark:hover:text-red-400 dark:hover:bg-red-950/40 transition-colors cursor-pointer whitespace-nowrap"
          >
            Clear filters
          </button>
        )}

        {/* Unified Sort & Columns on the right */}
        <div className="flex items-center gap-2 shrink-0 sm:ml-auto">
          <div className="inline-flex items-center rounded-full border border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-2xs divide-x divide-slate-200 dark:divide-zinc-700 h-9 overflow-hidden">
            <Select
              value={sort}
              onValueChange={(v) => {
                dispatch({ type: "SET_SORT", payload: v });
                syncUrl({ sort: v });
              }}
            >
              <SelectTrigger className="h-9 border-0 rounded-none rounded-l-full px-3.5 text-slate-700 dark:text-zinc-200 text-xs font-medium shadow-none bg-transparent hover:bg-slate-50 dark:hover:bg-zinc-800 gap-1.5">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl p-1">
                {SORT_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value} className="rounded-xl text-xs">{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <button
              type="button"
              className="h-9 px-2.5 inline-flex items-center justify-center text-slate-500 hover:text-slate-700 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors rounded-r-full cursor-pointer"
              onClick={() => {
                const dir = sortDir === "asc" ? "desc" : "asc";
                dispatch({ type: "SET_SORT_DIR", payload: dir });
                syncUrl({ sortDir: dir });
              }}
              title={sortDir === "asc" ? "Sorted Ascending (click for Descending)" : "Sorted Descending (click for Ascending)"}
            >
              {sortDir === "asc" ? (
                <ArrowUp className="size-3.5 stroke-[2]" />
              ) : (
                <ArrowDown className="size-3.5 stroke-[2]" />
              )}
            </button>
          </div>
          <ColumnsPopover visible={visibleCols} onChange={setVisibleCols} />
        </div>
        </div>
      </div>

      {/* Read-only banner */}
      {!canCreate && !canEdit && !canDelete && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 px-3 py-2">
          <Eye className="size-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span className="text-xs text-amber-700 dark:text-amber-400 font-medium">
            Read-only mode: you have view permission only for this module.
          </span>
        </div>
      )}

      {/* Table Content */}
      <Card
        className={`rounded-2xl py-0 border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden transition-opacity ${
          loading ? "opacity-60 pointer-events-none" : "opacity-100"
        }`}
      >
        <CardContent className="p-0">
          <RosterTable rows={rows} columns={activeColumns} onView={handleOpenView} highlight={search} />
        </CardContent>
      </Card>

      {!loading && totalItems > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          onPageChange={(p) => {
            dispatch({ type: "SET_CURRENT_PAGE", payload: p });
            syncUrl({ currentPage: p });
          }}
          onLimitChange={(limit) => {
            dispatch({ type: "SET_ITEMS_PER_PAGE", payload: limit });
            syncUrl({ itemsPerPage: limit });
          }}
        />
      )}
      <StudentTrashDialog
        open={trashOpen}
        onOpenChange={setTrashOpen}
        onRestored={() => setReloadTick((t) => t + 1)}
      />
    </div>
  );
}

export function AdminStudents() {
  return (
    <Suspense fallback={<StudentSkeleton />}>
      <AdminStudentsContent />
    </Suspense>
  );
}
