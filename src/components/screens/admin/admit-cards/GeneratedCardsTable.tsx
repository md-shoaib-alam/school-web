"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";

interface GeneratedCardsTableProps {
  admitCards: any[];
  onView: (card: any) => void;
  getExamTypeColor: (type: string) => string;
}

export function GeneratedCardsTable({
  admitCards,
  onView,
  getExamTypeColor,
}: GeneratedCardsTableProps) {
  return (
    <Card className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-card shadow-xs overflow-hidden">
      <CardHeader className="p-4 sm:p-5 pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2.5">
          <div className="size-7 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-400 flex items-center justify-center text-xs font-bold shrink-0">3</div>
          <span>Generated Admit Cards</span>
          <span className="ml-auto text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300">
            {admitCards.length}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/80 dark:bg-slate-900/40">
              <TableRow>
                <TableHead className="hidden sm:table-cell">Card No</TableHead>
                <TableHead className="hidden sm:table-cell">Roll No</TableHead>
                <TableHead>Student Name</TableHead>
                <TableHead className="hidden sm:table-cell">Class</TableHead>
                <TableHead className="hidden md:table-cell">Exams</TableHead>
                <TableHead className="w-24 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {admitCards.map((card) => (
                <TableRow key={card.cardNumber} className="hover:bg-muted/40">
                  <TableCell className="hidden sm:table-cell">
                    <span className="font-mono text-xs text-muted-foreground">{card.cardNumber}</span>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell font-mono text-sm">{card.student.rollNumber}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="size-8 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-400 flex items-center justify-center text-xs font-bold shrink-0">
                        {card.student.initials}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-medium text-sm truncate">{card.student.name}</span>
                        <div className="flex items-center gap-1.5 sm:hidden mt-0.5">
                          <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full font-mono">#{card.student.rollNumber}</span>
                          <span className="text-[10px] text-[#0D9488] bg-[#E6F4F1] dark:bg-teal-950/60 px-1.5 py-0.5 rounded-full font-mono">{card.cardNumber}</span>
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">
                    {card.class.grade} - {card.class.section}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <div className="flex flex-wrap gap-1">
                      {card.exams.slice(0, 2).map((exam: any) => (
                        <Badge key={exam.id} variant="outline" className={`text-[10px] gap-0.5 rounded-full ${getExamTypeColor(exam.examType)}`}>
                          {exam.subjectName}
                        </Badge>
                      ))}
                      {card.exams.length > 2 && (
                        <Badge variant="secondary" className="text-[10px] rounded-full">+{card.exams.length - 2}</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onView(card)}
                      className="gap-1.5 rounded-full text-[#0D9488] hover:text-[#0F766E] hover:bg-[#E6F4F1]/60"
                    >
                      <Eye className="size-4" />
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
