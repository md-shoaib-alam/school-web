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
    <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
      <CardHeader className="px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50">
        <CardTitle className="text-sm sm:text-[15px] font-bold flex items-center gap-2.5">
          <div className="size-7 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center text-xs font-bold shrink-0">3</div>
          <span>Generated Admit Cards</span>
          <span className="ml-auto text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#E6F4F1] text-[#0F766E] dark:bg-[#0D9488]/20 dark:text-[#2DD4BF] tabular-nums">
            {admitCards.length}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {/* Mobile Card List (< sm) */}
        <div className="sm:hidden divide-y divide-slate-100 dark:divide-zinc-800/80">
          {admitCards.map((card) => (
            <div
              key={card.cardNumber}
              onClick={() => onView(card)}
              className="p-3.5 space-y-2 active:bg-slate-50 dark:active:bg-zinc-800/40 cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="size-9 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center text-xs font-bold shrink-0">
                    {card.student.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-foreground truncate">{card.student.name}</p>
                    <p className="text-[11px] text-muted-foreground font-mono truncate">
                      #{card.student.rollNumber} · {card.cardNumber}
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onView(card);
                  }}
                  className="h-7.5 px-3 rounded-full text-xs font-semibold border-[#0D9488]/30 text-[#0D9488] hover:bg-[#E6F4F1] gap-1 shrink-0"
                >
                  <Eye className="size-3.5" />
                  View
                </Button>
              </div>
              {card.exams?.length > 0 && (
                <div className="flex flex-wrap gap-1 pl-11.5">
                  {card.exams.slice(0, 3).map((exam: any) => (
                    <span
                      key={exam.id}
                      className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-[#E6F4F1] text-[#0F766E] dark:bg-[#0D9488]/20 dark:text-[#2DD4BF]"
                    >
                      {exam.subjectName}
                    </span>
                  ))}
                  {card.exams.length > 3 && (
                    <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-slate-100 dark:bg-zinc-800 text-muted-foreground">
                      +{card.exams.length - 3}
                    </span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Desktop Table (>= sm) */}
        <div className="hidden sm:block overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/80 dark:bg-zinc-800/40">
              <TableRow className="border-b border-slate-100 dark:border-zinc-800 hover:bg-transparent">
                <TableHead className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Card No</TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Roll No</TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Student Name</TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Class</TableHead>
                <TableHead className="hidden md:table-cell px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Exams</TableHead>
                <TableHead className="w-28 px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {admitCards.map((card) => (
                <TableRow key={card.cardNumber} className="border-b last:border-none border-slate-100 dark:border-zinc-800/80 hover:bg-slate-50/70 dark:hover:bg-zinc-800/30">
                  <TableCell className="px-5 py-3">
                    <span className="font-mono text-xs text-muted-foreground">{card.cardNumber}</span>
                  </TableCell>
                  <TableCell className="px-4 py-3 font-mono text-xs font-semibold text-foreground">{card.student.rollNumber}</TableCell>
                  <TableCell className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="size-8 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center text-xs font-bold shrink-0">
                        {card.student.initials}
                      </div>
                      <span className="font-semibold text-sm text-foreground truncate">{card.student.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="px-4 py-3 text-xs font-medium text-muted-foreground">
                    {card.class.grade} - {card.class.section}
                  </TableCell>
                  <TableCell className="hidden md:table-cell px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {card.exams.slice(0, 2).map((exam: any) => (
                        <Badge key={exam.id} variant="secondary" className="text-[10.5px] font-medium rounded-full bg-[#E6F4F1] text-[#0F766E] dark:bg-[#0D9488]/20 dark:text-[#2DD4BF] border-0 px-2.5 py-0.5">
                          {exam.subjectName}
                        </Badge>
                      ))}
                      {card.exams.length > 2 && (
                        <Badge variant="secondary" className="text-[10.5px] font-medium rounded-full bg-slate-100 dark:bg-zinc-800 text-muted-foreground border-0 px-2 py-0.5">
                          +{card.exams.length - 2}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="px-5 py-3 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onView(card)}
                      className="h-8 gap-1.5 rounded-full text-xs font-semibold text-[#0D9488] hover:text-[#0F766E] hover:bg-[#E6F4F1] dark:hover:bg-[#0D9488]/15 px-3 cursor-pointer"
                    >
                      <Eye className="size-3.5" />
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
