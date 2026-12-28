"use client";

import { useState } from "react";
import { 
  Calendar, 
  Plus, 
  Trash2, 
  Edit2, 
  CheckCircle2, 
  Clock, 
  MoreVertical,
  CalendarDays,
  ShieldCheck,
  AlertCircle,
  Layers,
  Users
} from "lucide-react";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { useAcademicYears } from "@/features/academics/hooks/use-academic-years";
import { DatePicker } from "@/components/ui/date-picker";
import { toast } from "sonner";
import { format } from "date-fns";
import {
  formatLocalDate,
  parseLocalDate,
} from "@/lib/date";

function getUpcomingCount(academicYears: any[]): number {
  const now = new Date();
  return academicYears.filter((y: any) => new Date(y.startDate) > now).length;
}

function formatSessionDate(dateStr: string): string {
  if (!dateStr) return "N/A";
  const parsed = new Date(dateStr);
  if (isNaN(parsed.getTime())) return "N/A";
  return format(parsed, "MMM dd, yyyy");
}

function toDayTimestamp(dateStr: string): number | null {
  if (!dateStr) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr);
  if (m) return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const parsed = new Date(dateStr);
  if (isNaN(parsed.getTime())) return null;
  return Date.UTC(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

function getAcademicYearProgress(startDate: string, endDate: string, now = new Date()) {
  const startMs = toDayTimestamp(startDate);
  const endMs = toDayTimestamp(endDate);
  if (startMs === null || endMs === null || endMs < startMs) return null;

  const dayMs = 86_400_000;
  const totalDays = Math.max(1, Math.round((endMs - startMs) / dayMs) + 1);
  const todayMs = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());

  const completedDays =
    todayMs < startMs
      ? 0
      : todayMs > endMs
        ? totalDays
        : Math.min(totalDays, Math.max(0, Math.round((todayMs - startMs) / dayMs) + 1));
  const remainingDays = Math.max(0, totalDays - completedDays);
  const percentage = Math.min(100, Math.max(0, Math.round((completedDays / totalDays) * 100)));

  return { completedDays, remainingDays, totalDays, percentage };
}

export function AcademicYearsScreen() {
  const { 
    academicYears, 
    isLoading, 
    createAcademicYear, 
    updateAcademicYear, 
    deleteAcademicYear, 
    setCurrentAcademicYear,
    isCreating,
    isUpdating,
    isDeleting
  } = useAcademicYears();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingYear, setEditingYear] = useState<any>(null);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "",
    startDate: "",
    endDate: "",
    status: "active",
    isCurrent: false
  });

  const handleOpenDialog = (year: any = null) => {
    if (year) {
      setEditingYear(year);
      setFormData({
        name: year.name,
        startDate: year.startDate,
        endDate: year.endDate,
        status: year.status,
        isCurrent: year.isCurrent
      });
    } else {
      setEditingYear(null);
      setFormData({
        name: "",
        startDate: "",
        endDate: "",
        status: "active",
        isCurrent: false
      });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.startDate || !formData.endDate) {
      toast.error("Start Date and End Date are required");
      return;
    }
    if (new Date(formData.endDate) < new Date(formData.startDate)) {
      toast.error("End date cannot be before start date");
      return;
    }
    try {
      if (editingYear) {
        await updateAcademicYear({ id: editingYear.id, input: formData });
        toast.success("Academic year updated successfully");
      } else {
        await createAcademicYear(formData);
        toast.success("Academic year created successfully");
      }
      setIsDialogOpen(false);
    } catch (error) {
      toast.error("Failed to save academic year");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteAcademicYear(id);
      toast.success("Academic year deleted");
      setDeleteTarget(null);
    } catch (error) {
      toast.error("Failed to delete academic year");
    }
  };

  const handleSetCurrent = async (id: string) => {
    try {
      await setCurrentAcademicYear(id);
      toast.success("Current academic year updated");
    } catch (error) {
      toast.error("Failed to set current academic year");
    }
  };

  const currentYear = academicYears.find((y: any) => y.isCurrent);
  const yearProgress = currentYear
    ? getAcademicYearProgress(currentYear.startDate, currentYear.endDate)
    : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="size-9 sm:size-10 shrink-0 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 flex items-center justify-center">
            <CalendarDays className="size-4 sm:size-5 text-[#0D9488] dark:text-teal-300" />
          </div>
          <h2 className="text-base sm:text-xl font-bold tracking-tight text-foreground leading-tight truncate">
            Academic Years
          </h2>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={() => handleOpenDialog()}
              className="h-9 rounded-full px-3.5 sm:px-4 text-xs font-semibold bg-brand hover:bg-brand/90 text-brand-foreground shadow-2xs shrink-0 cursor-pointer"
            >
              <Plus className="size-3.5 mr-1.5" />
              <span className="sm:hidden">Add Year</span>
              <span className="hidden sm:inline">Add Academic Year</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] rounded-3xl border-border p-5 sm:p-6">
            <DialogHeader className="text-left">
              <DialogTitle className="text-base font-bold">{editingYear ? "Edit Academic Year" : "New Academic Year"}</DialogTitle>
              <DialogDescription className="text-xs">
                Set the name and dates for the academic session.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-xs font-semibold">Session Name</Label>
                <Input 
                  id="name" 
                  placeholder="e.g. 2024-2025" 
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="h-10 rounded-full px-4 text-sm"
                  required
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="startDate" className="text-xs font-semibold">Start Date</Label>
                  <DatePicker 
                    date={parseLocalDate(formData.startDate)}
                    onChange={(d) => {
                      const formatted = formatLocalDate(d);
                      const currentEnd = parseLocalDate(formData.endDate);
                      const newEnd = d && currentEnd && d > currentEnd ? formatted : formData.endDate;
                      setFormData({ ...formData, startDate: formatted, endDate: newEnd });
                    }}
                    className="w-full h-10 rounded-full px-4"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="endDate" className="text-xs font-semibold">End Date</Label>
                  <DatePicker 
                    date={parseLocalDate(formData.endDate)}
                    onChange={(d) => setFormData({ ...formData, endDate: formatLocalDate(d) })}
                    disabled={(d) => {
                      const start = parseLocalDate(formData.startDate);
                      return start ? d < start : false;
                    }}
                    className="w-full h-10 rounded-full px-4"
                  />
                </div>
              </div>
              <DialogFooter className="pt-2">
                <Button type="submit" disabled={isCreating || isUpdating} className="h-10 w-full rounded-full bg-brand hover:bg-brand/90 text-brand-foreground font-semibold cursor-pointer">
                  {isCreating || isUpdating ? "Saving..." : (editingYear ? "Update Year" : "Create Year")}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats / Info */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
        <Card className="rounded-2xl border-blue-100 dark:border-blue-900/30 bg-blue-50/30 dark:bg-blue-950/10 shadow-sm col-span-2 lg:col-span-1">
          <CardContent className="p-3.5 sm:p-6">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="size-9 sm:size-10 shrink-0 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center">
                <ShieldCheck className="size-4 sm:size-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] sm:text-sm font-medium text-blue-800 dark:text-blue-300 leading-tight">Current Session</p>
                <p className="text-base sm:text-2xl font-bold text-blue-900 dark:text-blue-100 truncate mt-0.5">
                  {academicYears.find((y: any) => y.isCurrent)?.name || "Not Set"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="rounded-2xl border-emerald-100 dark:border-emerald-900/30 bg-emerald-50/30 dark:bg-emerald-950/10 shadow-sm">
          <CardContent className="p-3.5 sm:p-6">
            <div className="flex items-center gap-2.5 sm:gap-4">
              <div className="size-8 sm:size-10 shrink-0 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center">
                <CheckCircle2 className="size-4 sm:size-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] sm:text-sm font-medium text-emerald-800 dark:text-emerald-300 leading-tight">Active Sessions</p>
                <p className="text-base sm:text-2xl font-bold text-emerald-900 dark:text-emerald-100 mt-0.5">
                  {academicYears.filter((y: any) => y.status === "active").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-amber-100 dark:border-amber-900/30 bg-amber-50/30 dark:bg-amber-950/10 shadow-sm">
          <CardContent className="p-3.5 sm:p-6">
            <div className="flex items-center gap-2.5 sm:gap-4">
              <div className="size-8 sm:size-10 shrink-0 rounded-full bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center">
                <Clock className="size-4 sm:size-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] sm:text-sm font-medium text-amber-800 dark:text-amber-300 leading-tight">Upcoming Sessions</p>
                <p className="text-base sm:text-2xl font-bold text-amber-900 dark:text-amber-100 mt-0.5" suppressHydrationWarning>
                  {getUpcomingCount(academicYears)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Academic Year Progress */}
      {yearProgress && (
        <Card className="rounded-2xl border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm sm:text-base font-semibold text-foreground">
                Academic year progress
              </p>
              <p className="text-sm sm:text-base font-bold text-[#0D9488] dark:text-teal-400 tabular-nums" suppressHydrationWarning>
                {yearProgress.percentage}%{" "}
                <span className="font-normal text-muted-foreground">complete</span>
              </p>
            </div>

            <div
              className="mt-3 h-2.5 sm:h-3 w-full rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden"
              role="progressbar"
              aria-valuenow={yearProgress.percentage}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Academic year progress"
            >
              <div
                className="h-full rounded-full bg-[#0D9488] transition-[width] duration-500 ease-out"
                style={{ width: `${yearProgress.percentage}%` }}
              />
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 text-xs sm:text-sm" suppressHydrationWarning>
              <span>
                <strong className="font-bold text-foreground tabular-nums">
                  {yearProgress.completedDays}
                </strong>{" "}
                <span className="text-muted-foreground">
                  {yearProgress.completedDays === 1 ? "day" : "days"} completed
                </span>
              </span>
              <span>
                <strong className="font-bold text-foreground tabular-nums">
                  {yearProgress.remainingDays}
                </strong>{" "}
                <span className="text-muted-foreground">
                  {yearProgress.remainingDays === 1 ? "day" : "days"} remaining
                </span>
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Content: Mobile Cards & Desktop Table */}
      {isLoading ? (
        <div className="space-y-4">
          {/* Mobile Loading Skeleton (< md) */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="p-4  shadow-sm space-y-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-5 w-28 rounded" />
                      {i === 1 && <Skeleton className="h-4 w-14 rounded-full" />}
                    </div>
                    <Skeleton className="h-3.5 w-44 rounded" />
                  </div>
                  <Skeleton className="size-8 rounded-md" />
                </div>
                <div className="flex items-center justify-between pt-2 border-t ">
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-6 w-24 rounded-md" />
                </div>
              </Card>
            ))}
          </div>

          {/* Desktop Table Loading Skeleton (md+) */}
          <Card className="hidden md:block overflow-hidden border-violet-100 dark:border-violet-900/30 shadow-md">
            <div className="p-4 border-b  flex items-center justify-between bg-card">
              <Skeleton className="h-4 w-28 rounded" />
              <Skeleton className="h-4 w-24 rounded" />
              <Skeleton className="h-4 w-24 rounded" />
              <Skeleton className="h-4 w-16 rounded" />
              <Skeleton className="h-4 w-20 rounded" />
              <Skeleton className="h-4 w-16 rounded" />
            </div>
            <div className="divide-y divide-border">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="p-4 flex items-center justify-between">
                  <Skeleton className="h-4 w-28 rounded" />
                  <Skeleton className="h-4 w-24 rounded" />
                  <Skeleton className="h-4 w-24 rounded" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-4 w-20 rounded" />
                  <Skeleton className="size-8 rounded-md ml-auto" />
                </div>
              ))}
            </div>
          </Card>
        </div>
      ) : academicYears.length === 0 ? (
        <Card className="border  shadow-sm overflow-hidden bg-card">
          <div className="flex flex-col items-center text-center px-4 sm:px-6 pt-10 pb-8 sm:pt-14 sm:pb-10 max-w-xl mx-auto">
            <div className="relative w-48 h-36 sm:w-60 sm:h-44 mb-3">
              <Image
                src="/assets/admin/acdmicyearcenter.avif"
                alt="No Academic Years"
                fill
                priority
                className="object-contain"
              />
            </div>
            
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground mt-2">
              No academic years found
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground mt-2 leading-relaxed max-w-md">
              Create your first academic year to start managing sessions, classes, exams and other academic activities.
            </p>

            <Button
              onClick={() => handleOpenDialog()}
              className="mt-6 bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2.5 rounded-xl shadow-sm hover:shadow transition-all"
            >
              <Plus className="size-4 mr-1.5" />
              Create your first session
            </Button>
          </div>

          {/* Bottom Features Info Bar */}
          <div className="border-t  bg-muted p-3 sm:px-10 sm:py-6">
            <div className="grid grid-cols-3 gap-2 sm:gap-6">
              {/* Feature 1 */}
              <div className="flex flex-col sm:flex-row items-center sm:items-center text-center sm:text-left gap-1.5 sm:gap-3.5 p-2 sm:p-0 rounded-xl bg-card sm:bg-transparent border sm:border-0  shadow-xs sm:shadow-none">
                <div className="size-9 sm:size-11 rounded-full sm:rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Calendar className="size-4 sm:size-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-sm font-semibold text-foreground leading-tight">Set current session</p>
                  <p className="hidden sm:block text-[11px] sm:text-xs text-muted-foreground truncate">Mark an academic year as current</p>
                </div>
              </div>

              {/* Feature 2 */}
              <div className="flex flex-col sm:flex-row items-center sm:items-center text-center sm:text-left gap-1.5 sm:gap-3.5 p-2 sm:p-0 rounded-xl bg-card sm:bg-transparent border sm:border-0  shadow-xs sm:shadow-none">
                <div className="size-9 sm:size-11 rounded-full sm:rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Layers className="size-4 sm:size-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-sm font-semibold text-foreground leading-tight">Manage multiple years</p>
                  <p className="hidden sm:block text-[11px] sm:text-xs text-muted-foreground truncate">Keep track of past and future sessions</p>
                </div>
              </div>

              {/* Feature 3 */}
              <div className="flex flex-col sm:flex-row items-center sm:items-center text-center sm:text-left gap-1.5 sm:gap-3.5 p-2 sm:p-0 rounded-xl bg-card sm:bg-transparent border sm:border-0  shadow-xs sm:shadow-none">
                <div className="size-9 sm:size-11 rounded-full sm:rounded-2xl bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
                  <Users className="size-4 sm:size-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-sm font-semibold text-foreground leading-tight">Connect with classes</p>
                  <p className="hidden sm:block text-[11px] sm:text-xs text-muted-foreground truncate">Assign classes, subjects and timetable</p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      ) : (
        <>
          {/* Mobile Card List (visible on md and below) */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {academicYears.map((year: any) => (
              <Card
                key={year.id}
                className={`gap-3 p-4 rounded-2xl shadow-2xs relative overflow-hidden ${
                  year.isCurrent
                    ? "border-[#0D9488]/40 dark:border-teal-700/60 bg-white dark:bg-zinc-950"
                    : "border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950"
                }`}
              >
                {year.isCurrent && (
                  <div className="absolute top-0 left-0 right-0 h-1 bg-[#0D9488]" />
                )}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-base text-foreground">{year.name}</span>
                      {year.isCurrent && (
                        <Badge className="rounded-full bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300 border border-[#0D9488]/20 text-[10px] font-semibold px-2 py-0 shadow-none">
                          Current
                        </Badge>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground mt-0.5" suppressHydrationWarning>
                      {formatSessionDate(year.startDate)} - {formatSessionDate(year.endDate)}
                    </span>
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Actions for ${year.name}`}
                        className="size-9 -mr-1.5 -mt-1 rounded-full shrink-0"
                      >
                        <MoreVertical className="size-4" aria-hidden="true" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40">
                      <DropdownMenuItem onClick={() => handleOpenDialog(year)} className="cursor-pointer">
                        <Edit2 className="size-4 mr-2" aria-hidden="true" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleSetCurrent(year.id)} disabled={year.isCurrent} className="cursor-pointer">
                        <CheckCircle2 className="size-4 mr-2" aria-hidden="true" />
                        Make Current
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => setDeleteTarget(year)} className="text-red-600 focus:text-red-600 cursor-pointer">
                        <Trash2 className="size-4 mr-2" aria-hidden="true" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border text-xs">
                  <Badge
                    variant={year.status === "active" ? "default" : "secondary"}
                    className={`rounded-full text-[11px] font-semibold capitalize px-2.5 py-0.5 shadow-none ${
                      year.status === "active"
                        ? "bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300 border border-[#0D9488]/20 hover:bg-[#E6F4F1]"
                        : ""
                    }`}
                  >
                    {year.status}
                  </Badge>
                  {!year.isCurrent ? (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleSetCurrent(year.id)}
                      className="h-8 rounded-full px-3 text-xs font-medium text-muted-foreground hover:text-[#0D9488] hover:border-[#0D9488]/40 cursor-pointer"
                    >
                      Set as Current
                    </Button>
                  ) : (
                    <span className="text-xs font-semibold text-[#0D9488] dark:text-teal-300 flex items-center gap-1.5">
                      <CheckCircle2 className="size-3.5" aria-hidden="true" /> Active Session
                    </span>
                  )}
                </div>
              </Card>
            ))}
          </div>

          {/* Desktop Table (hidden on mobile, visible md and up) */}
          <Card className="hidden md:block py-0 overflow-hidden rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
            <Table>
              <TableHeader>
                <TableRow className="border-slate-100 dark:border-zinc-800 hover:bg-transparent">
                  <TableHead className="px-5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Session Name</TableHead>
                  <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Start Date</TableHead>
                  <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">End Date</TableHead>
                  <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Status</TableHead>
                  <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Current</TableHead>
                  <TableHead className="px-5 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {academicYears.map((year: any) => (
                  <TableRow key={year.id} className="hover:bg-slate-50/80 dark:hover:bg-zinc-800/40 transition-colors border-b border-slate-100 dark:border-zinc-800 last:border-none">
                    <TableCell className="px-5 py-3.5 font-semibold text-foreground">{year.name}</TableCell>
                    <TableCell className="py-3.5" suppressHydrationWarning>{formatSessionDate(year.startDate)}</TableCell>
                    <TableCell className="py-3.5" suppressHydrationWarning>{formatSessionDate(year.endDate)}</TableCell>
                    <TableCell className="py-3.5">
                      <Badge
                        variant={year.status === "active" ? "default" : "secondary"}
                        className={`rounded-full text-[11px] font-semibold capitalize px-2.5 py-0.5 shadow-none ${
                          year.status === "active"
                            ? "bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300 border border-[#0D9488]/20 hover:bg-[#E6F4F1]"
                            : ""
                        }`}
                      >
                        {year.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3.5">
                      {year.isCurrent ? (
                        <div className="flex items-center gap-1.5 text-[#0D9488] dark:text-teal-300 font-semibold text-xs">
                          <CheckCircle2 className="size-4" aria-hidden="true" />
                          <span>Current</span>
                        </div>
                      ) : (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleSetCurrent(year.id)}
                          className="h-8 rounded-full text-xs text-muted-foreground hover:text-[#0D9488] hover:bg-[#E6F4F1]/70 dark:hover:bg-teal-950/50 cursor-pointer"
                        >
                          Set as Current
                        </Button>
                      )}
                    </TableCell>
                    <TableCell className="px-5 py-3.5 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" aria-label={`Actions for ${year.name}`} className="size-8 rounded-full">
                            <MoreVertical className="size-4" aria-hidden="true" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40">
                          <DropdownMenuItem onClick={() => handleOpenDialog(year)} className="cursor-pointer">
                            <Edit2 className="size-4 mr-2" aria-hidden="true" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleSetCurrent(year.id)} disabled={year.isCurrent} className="cursor-pointer">
                            <CheckCircle2 className="size-4 mr-2" aria-hidden="true" />
                            Make Current
                          </DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => setDeleteTarget(year)} className="text-red-600 focus:text-red-600 cursor-pointer">
                            <Trash2 className="size-4 mr-2" aria-hidden="true" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          <AlertDialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Academic Year</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setDeleteTarget(null)}>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  disabled={isDeleting}
                  className="bg-red-600 hover:bg-red-700 text-white"
                  onClick={() => deleteTarget && handleDelete(deleteTarget.id)}
                >
                  {isDeleting ? "Deleting..." : "Delete"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      )}
    </div>
  );
}
