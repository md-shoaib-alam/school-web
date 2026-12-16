"use client";


import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  School,
  Users,
  ChevronRight,
} from "lucide-react";

interface ClassInfo {
  id: string;
  name: string;
  section: string;
  grade: string;
  studentCount: number;
}

interface StudentInfo {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  rollNumber: string;
  className: string;
  classId: string;
  gender: string;
  parentName: string | null;
}

export function TeacherClasses() {
  const { data: classData, isLoading: classesLoading } = useQuery<ClassInfo[]>({
    // "classes" prefix: triggerGlobalRefresh() invalidates it on any class write
    queryKey: ["classes", "teacher-assigned"],
    queryFn: async () => {
      const res = await api.get("/classes?scope=assigned").catch(() => []);
      return Array.isArray(res) ? res : [];
    },
    staleTime: 30_000,
  });

  const classes = [...(Array.isArray(classData) ? classData : [])].sort((a, b) => {
    // Extract numeric part from class name (e.g. "Class 5" → 5)
    const gradeNum = (g: string) => parseInt(g.replace(/\D/g, ""), 10) || 0;
    const gradeDiff = gradeNum(a.name) - gradeNum(b.name);
    if (gradeDiff !== 0) return gradeDiff;
    return a.section.localeCompare(b.section);
  });
  const loading = classesLoading;

  const [selectedClass, setSelectedClass] = useState<ClassInfo | null>(null);
  const [students, setStudents] = useState<StudentInfo[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleOpenClass = async (cls: ClassInfo) => {
    setSelectedClass(cls);
    setDialogOpen(true);
    setStudentsLoading(true);
    try {
      const data = await api.get(`/students?classId=${cls.id}`);
      const studentList = Array.isArray(data) ? data : (data?.items ?? []);
      setStudents(studentList);
    } catch (error) {
      console.error("Error fetching students:", error);
    } finally {
      setStudentsLoading(false);
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  const getGenderColor = (gender: string) => {
    return gender === "male"
      ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
      : "bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300";
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-80" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-52 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-start gap-2.5">
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs min-w-0">
          <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 shrink-0">
            <School className="size-3.5" />
          </span>
          <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap truncate">
            My Classes
          </h1>
        </div>
        <div className="inline-flex items-center h-9 px-3.5 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium text-slate-600 dark:text-zinc-300 shadow-2xs tabular-nums">
          {classes.length} {classes.length === 1 ? "class" : "classes"} assigned
        </div>
      </div>

      <div
        className={`grid gap-3.5 sm:gap-4 ${
          classes.length === 1
            ? "grid-cols-1"
            : classes.length === 2
            ? "grid-cols-1 sm:grid-cols-2"
            : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
        }`}
      >
        {classes.map((cls) => (
            <Card
              key={cls.id}
              className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs hover:shadow-sm hover:border-[#0D9488]/30 transition-all cursor-pointer group"
              onClick={() => handleOpenClass(cls)}
            >
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="size-10 sm:size-11 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] border border-[#0D9488]/20 flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
                      <School className="size-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm sm:text-base text-foreground truncate">
                        {cls.name}
                      </h3>
                      <p className="text-xs text-muted-foreground truncate">
                        Section {cls.section}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="size-4.5 text-muted-foreground group-hover:text-[#0D9488] dark:group-hover:text-[#2DD4BF] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-zinc-800">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E6F4F1]/70 dark:bg-[#0D9488]/15 text-[#0F766E] dark:text-[#2DD4BF] text-xs font-semibold tabular-nums">
                    <Users className="size-3.5 shrink-0" />
                    <span>{cls.studentCount}</span>
                    <span>Students</span>
                  </div>
                  <span className="text-[11px] font-medium text-muted-foreground group-hover:text-[#0D9488] dark:group-hover:text-[#2DD4BF] transition-colors">
                    View Roster →
                  </span>
                </div>
              </CardContent>
            </Card>
        ))}
      </div>

      {classes.length === 0 && (
        <div className="text-center py-16 px-4 bg-white dark:bg-zinc-900 rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800">
          <div className="size-12 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center mx-auto mb-3">
            <School className="size-6" />
          </div>
          <h3 className="text-base sm:text-lg font-bold text-foreground">
            No Classes Assigned
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1 max-w-xs mx-auto">
            You don&apos;t have any classes assigned to you at the moment. Please contact your administrator.
          </p>
        </div>
      )}

      {/* Student List Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[85vh] p-0 rounded-2xl border-slate-200/90 dark:border-zinc-800">
          <DialogHeader className="p-4 sm:p-6 pb-3 border-b border-slate-100 dark:border-zinc-800">
            <DialogTitle className="flex items-center gap-3">
              <div className="size-9 sm:size-10 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] border border-[#0D9488]/20 flex items-center justify-center shrink-0">
                <Users className="size-4 sm:size-5" />
              </div>
              <div className="min-w-0 text-left">
                <span className="text-base sm:text-lg font-bold block truncate">
                  {selectedClass?.name} - Section {selectedClass?.section}
                </span>
                <DialogDescription className="mt-0.5 text-xs">
                  {students.length} students enrolled
                </DialogDescription>
              </div>
            </DialogTitle>
          </DialogHeader>

          <div className="px-4 sm:px-6 pb-5 overflow-y-auto max-h-[calc(85vh-105px)]">
            {studentsLoading ? (
              <div className="space-y-2.5 mt-4">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12 rounded-xl" />
                ))}
              </div>
            ) : students.length > 0 ? (
              <>
                {/* Mobile Card List (< sm) */}
                <div className="sm:hidden mt-4 divide-y divide-slate-100 dark:divide-zinc-800 rounded-2xl border border-slate-200/90 dark:border-zinc-800 overflow-hidden bg-white dark:bg-zinc-900">
                  {students.map((student, index) => (
                    <div key={student.id} className="p-3.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-[11px] font-mono text-muted-foreground w-5 shrink-0">
                          {index + 1}
                        </span>
                        <Avatar className="size-8 shrink-0">
                          <AvatarFallback className="text-[10px] font-semibold bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF]">
                            {getInitials(student.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate">
                            {student.name}
                          </p>
                          <p className="text-[11px] text-muted-foreground truncate">
                            Roll No: {student.rollNumber || "—"}
                          </p>
                        </div>
                      </div>
                      {student.gender && (
                        <Badge
                          variant="secondary"
                          className={`text-[10px] px-2 py-0.5 rounded-full shrink-0 capitalize ${getGenderColor(student.gender)}`}
                        >
                          {student.gender}
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>

                {/* Desktop Table (>= sm) */}
                <div className="hidden sm:block mt-4 rounded-2xl border border-slate-200/90 dark:border-zinc-800 overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-slate-50/80 dark:bg-zinc-800/50 hover:bg-slate-50/80">
                        <TableHead className="text-xs font-semibold text-muted-foreground w-[50px]">
                          #
                        </TableHead>
                        <TableHead className="text-xs font-semibold text-muted-foreground">
                          Student
                        </TableHead>
                        <TableHead className="text-xs font-semibold text-muted-foreground">
                          Roll No
                        </TableHead>
                        <TableHead className="text-xs font-semibold text-muted-foreground hidden md:table-cell">
                          Gender
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {students.map((student, index) => (
                        <TableRow
                          key={student.id}
                          className="hover:bg-slate-50/60 dark:hover:bg-zinc-800/30 transition-colors"
                        >
                          <TableCell className="text-sm text-muted-foreground font-mono">
                            {index + 1}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="size-8">
                                <AvatarFallback className="text-[10px] font-semibold bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF]">
                                  {getInitials(student.name)}
                                </AvatarFallback>
                              </Avatar>
                              <p className="text-sm font-medium text-foreground">
                                {student.name}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-foreground">
                            {student.rollNumber}
                          </TableCell>
                          <TableCell className="hidden md:table-cell">
                            <Badge
                              variant="secondary"
                              className={`text-[10px] px-2.5 py-0.5 rounded-full capitalize ${getGenderColor(student.gender)}`}
                            >
                              {student.gender}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <Users className="size-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground text-sm">
                  No students in this class yet
                </p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
