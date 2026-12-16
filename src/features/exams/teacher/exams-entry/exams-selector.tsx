import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CheckCircle2, School, Loader2, BookOpen } from "lucide-react";
import { ClassSelect } from "@/components/ui/class-select";
import { ClassInfo, ExamRecord } from "./types";

interface ExamsSelectorProps {
  classes: ClassInfo[];
  selectedClass: string;
  onClassChange: (val: string) => void;
  exams: ExamRecord[];
  selectedExamId: string;
  onExamChange: (val: string) => void;
  loadingExams: boolean;
  hasSelectedExam: boolean;
}

export function ExamsSelector({
  classes,
  selectedClass,
  onClassChange,
  exams,
  selectedExamId,
  onExamChange,
  loadingExams,
  hasSelectedExam,
}: ExamsSelectorProps) {
  return (
    <Card className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
      <CardHeader className="p-4 sm:p-5 pb-3">
        <CardTitle className="text-sm sm:text-base font-bold flex items-center gap-2.5">
          <div className="size-7 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] border border-[#0D9488]/20 flex items-center justify-center text-xs font-bold shrink-0">
            {hasSelectedExam ? <CheckCircle2 className="size-4" /> : "1"}
          </div>
          Select Class &amp; Subject
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-5 pt-0">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
          <div className="w-full sm:w-72">
            <ClassSelect
              value={selectedClass}
              onValueChange={onClassChange}
              placeholder="Choose a class..."
              className="w-full h-10 rounded-xl"
              classes={classes}
            />
          </div>

          <div className="w-full sm:w-80">
            <Select
              value={selectedExamId}
              onValueChange={onExamChange}
              disabled={!selectedClass || loadingExams}
            >
              <SelectTrigger
                className={`w-full h-10 rounded-xl ${
                  selectedClass
                    ? "border-slate-200/90 dark:border-zinc-700"
                    : "opacity-50"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {loadingExams ? (
                    <Loader2 className="size-4 animate-spin text-[#0D9488] shrink-0" />
                  ) : (
                    <BookOpen className="size-4 text-[#0D9488] dark:text-[#2DD4BF] shrink-0" />
                  )}
                  <SelectValue
                    placeholder={
                      loadingExams ? "Fetching exams..." : "Select Subject/Exam..."
                    }
                  />
                </div>
              </SelectTrigger>
              <SelectContent>
                {exams.length > 0 ? (
                  exams.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.name} ({e.subjectName})
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="none" disabled>
                    No scheduled exams
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
