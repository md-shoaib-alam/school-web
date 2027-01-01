"use client";
 
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ShieldCheck, UserPlus, MoreVertical, Pencil, Trash2, FilterX } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Pagination } from "@/components/shared/pagination";
 
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useParams, useRouter } from "next/navigation";
import { format, parseISO } from "date-fns";

function formatShortDate(dateStr?: string) {
  if (!dateStr) return "—";
  try {
    return format(parseISO(dateStr), "dd MMM yyyy");
  } catch {
    return dateStr;
  }
}

function initialsOf(name?: string) {
  return (name || "ST")
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

interface StudentAssignmentsViewProps {
  loadingAssignments: boolean;
  assignments: any[];
  onAssignClick: () => void;
  onDelete: (id: string) => void;
  deletingId: string | null;
  isDeleting: boolean;
  selectedRouteId: string | null;
  onRouteFilterChange: (routeId: string | null) => void;
  routes: any[];
  onEditAssignment: (assignment: any) => void;
}

const money = new Intl.NumberFormat("en-IN", {style:"currency",currency:"INR"});
function TransportBalance({billing}: {billing?: {paid:number;outstanding:number} | null}) {
  if (billing === undefined) return null;
  if (!billing) return <span className="text-xs text-muted-foreground">No transport charge</span>;
  return (
    <div className="text-xs tabular-nums">
      <span>Paid {money.format(billing.paid)}</span>
      <span className={billing.outstanding > 0 ? "ml-3 text-amber-700 dark:text-amber-300" : "ml-3 text-emerald-700 dark:text-emerald-300"}>
        {billing.outstanding > 0 ? "Due " + money.format(billing.outstanding) : "Settled"}
      </span>
    </div>
  );
}

export function StudentAssignmentsView({
  loadingAssignments,
  assignments,
  onAssignClick,
  onDelete,
  deletingId,
  isDeleting,
  selectedRouteId,
  onRouteFilterChange,
  routes,
  onEditAssignment,
}: StudentAssignmentsViewProps) {
  const router = useRouter();
  const { slug } = useParams();
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(15);
  const [removeTarget, setRemoveTarget] = useState<{ id: string; name: string } | null>(null);

  const filteredAssignments = selectedRouteId
    ? assignments.filter((a) => (a.route?.id || a.routeId) === selectedRouteId)
    : assignments;

  const totalItems = filteredAssignments.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const activePage = currentPage > totalPages ? Math.max(1, totalPages) : currentPage;

  const paginatedAssignments = filteredAssignments.slice(
    (activePage - 1) * itemsPerPage,
    activePage * itemsPerPage
  );
 
   return (
     <Card className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs overflow-hidden py-0 gap-0">
       <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 border-b border-slate-100 dark:border-zinc-800">
        <div>
          <CardTitle className="text-sm sm:text-base flex items-center gap-2">
            <ShieldCheck className="size-4 text-brand" />
            Student Transport List
          </CardTitle>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Select 
            value={selectedRouteId || "all"} 
            onValueChange={(val) => onRouteFilterChange(val === "all" ? null : val)}
          >
            <SelectTrigger className="flex-1 sm:w-[170px] h-9 rounded-full px-3.5 text-xs bg-background">
              <SelectValue placeholder="Filter by Route" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl">
              <SelectItem value="all" className="rounded-xl text-xs">All Routes</SelectItem>
              {routes.map((r) => (
                <SelectItem key={r.id} value={r.id} className="rounded-xl text-xs">
                  {r.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {selectedRouteId && (
            <Button
              variant="ghost"
              size="icon"
              className="size-9 rounded-full text-muted-foreground hover:text-foreground shrink-0"
              onClick={() => onRouteFilterChange(null)}
              title="Clear Filter"
            >
              <FilterX className="size-4" />
            </Button>
          )}

          <Button size="sm" className="h-9 px-3.5 rounded-full gap-1.5 bg-brand hover:bg-brand/90 text-white text-xs font-semibold shrink-0" onClick={onAssignClick}>
            <UserPlus className="size-3.5" />
            <span>Assign</span>
          </Button>
        </div>
      </CardHeader>
       <CardContent className="p-0">
         {loadingAssignments ? (
           <div className="p-4 sm:p-6 space-y-2">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full rounded-xl" />)}</div>
         ) : (
           <>
             {/* Mobile 1-per-row Card Grid */}
             <div className="sm:hidden p-2.5 bg-slate-50/40 dark:bg-zinc-950/30">
               {paginatedAssignments.length === 0 ? (
                 <div className="text-center py-12 text-xs text-muted-foreground">No students assigned to transport</div>
               ) : (
                 <div className="grid grid-cols-1 gap-2.5">
                   {paginatedAssignments.map((a: any) => (
                     <div key={a.id} className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 space-y-2.5 shadow-2xs">
                       <div className="flex items-start justify-between gap-2">
                         <div className="min-w-0">
                           <p className="font-semibold text-sm text-foreground truncate">{a.student?.user?.name || a.studentName || 'Unknown Student'}</p>
                           <p className="text-xs text-muted-foreground mt-0.5">{a.student?.class?.name}-{a.student?.class?.section || 'N/A'}</p>
                         </div>
                         <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300 shrink-0">
                           {a.route?.name || 'Unknown Route'}
                         </span>
                       </div>
                       <TransportBalance billing={a.billing} />
                       <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 dark:border-zinc-800/80">
                         <span className="text-[11px] text-muted-foreground">Start: {formatShortDate(a.startDate)}</span>
                         <DropdownMenu>
                           <DropdownMenuTrigger asChild>
                             <button
                               type="button"
                               aria-label={`Actions for ${a.student?.user?.name || a.studentName || "student"}`}
                               className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-slate-100 hover:text-foreground dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
                             >
                               <MoreVertical className="size-4" />
                             </button>
                           </DropdownMenuTrigger>
                           <DropdownMenuContent
                             align="end"
                             className="w-44 rounded-2xl border-slate-200/90 dark:border-zinc-800 p-1.5 shadow-lg"
                           >
                             <DropdownMenuItem
                               onClick={() => onEditAssignment(a)}
                               className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium cursor-pointer"
                             >
                               <Pencil className="size-4 text-brand dark:text-blue-400" />
                               Edit Assignment
                             </DropdownMenuItem>
                             <DropdownMenuSeparator className="my-1" />
                             <DropdownMenuItem
                               disabled={isDeleting}
                               onClick={() =>
                                 setRemoveTarget({
                                   id: a.id,
                                   name: a.student?.user?.name || a.studentName || "Unknown Student",
                                 })
                               }
                               className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium text-rose-600 focus:text-rose-600 dark:text-rose-400 dark:focus:text-rose-400 cursor-pointer"
                             >
                               <Trash2 className="size-4" />
                               {isDeleting && deletingId === a.id ? "Removing..." : "Remove Assignment"}
                             </DropdownMenuItem>
                           </DropdownMenuContent>
                         </DropdownMenu>
                       </div>
                     </div>
                   ))}
                 </div>
               )}
             </div>

             {/* Desktop Table */}
             <div className="hidden sm:block overflow-x-auto no-scrollbar">
               <Table>
                 <TableHeader className="bg-transparent">
                   <TableRow className="hover:bg-transparent border-b border-slate-100 dark:border-zinc-800">
                     <TableHead className="h-12 pl-5 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold whitespace-nowrap">Student</TableHead>
                     <TableHead className="h-12 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold whitespace-nowrap">Class</TableHead>
                     <TableHead className="h-12 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold whitespace-nowrap">Route</TableHead>
                     <TableHead className="h-12 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold whitespace-nowrap">Start Date</TableHead>
                     <TableHead className="h-12 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold whitespace-nowrap">Transport Totals</TableHead>
                     <TableHead className="h-12 text-right pr-5 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold whitespace-nowrap">Actions</TableHead>
                   </TableRow>
                 </TableHeader>
                 <TableBody>
                   {paginatedAssignments.length === 0 ? (
                     <TableRow><TableCell colSpan={6} className="text-center py-12 text-muted-foreground">No students assigned to transport</TableCell></TableRow>
                   ) : paginatedAssignments.map((a: any) => {
                     const studentName = a.student?.user?.name || a.studentName || 'Unknown Student';
                     return (
                     <TableRow key={a.id} className="border-b border-slate-100 dark:border-zinc-800/80 last:border-none hover:bg-slate-50/70 dark:hover:bg-zinc-800/30 transition-colors">
                       <TableCell className="pl-5 py-3.5">
                         <div className="flex items-center gap-2.5 min-w-0">
                           <div className="size-8 rounded-full bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400 flex items-center justify-center font-semibold text-[11px] shrink-0">
                             {initialsOf(studentName)}
                           </div>
                           <span className="font-medium text-[13px] text-foreground truncate">{studentName}</span>
                         </div>
                       </TableCell>
                       <TableCell className="py-3.5 text-xs text-muted-foreground whitespace-nowrap">{a.student?.class?.name}-{a.student?.class?.section || 'N/A'}</TableCell>
                       <TableCell className="py-3.5 text-[13px] whitespace-nowrap">{a.route?.name || 'Unknown Route'}</TableCell>
                       <TableCell className="py-3.5 text-xs text-muted-foreground tabular-nums whitespace-nowrap">{formatShortDate(a.startDate)}</TableCell>
                       <TableCell className="whitespace-nowrap"><TransportBalance billing={a.billing} /></TableCell>
                       <TableCell className="py-3.5 text-right pr-5">
                         <DropdownMenu>
                           <DropdownMenuTrigger asChild>
                             <button
                               type="button"
                               aria-label={`Actions for ${studentName}`}
                               className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-slate-100 hover:text-foreground dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                             >
                               <MoreVertical className="size-4" />
                             </button>
                           </DropdownMenuTrigger>
                           <DropdownMenuContent
                             align="end"
                             className="w-44 rounded-2xl border-slate-200/90 dark:border-zinc-800 p-1.5 shadow-lg"
                           >
                             <DropdownMenuItem
                               onClick={() => onEditAssignment(a)}
                               className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium cursor-pointer"
                             >
                               <Pencil className="size-4 text-brand dark:text-blue-400" />
                               Edit Assignment
                             </DropdownMenuItem>
                             <DropdownMenuSeparator className="my-1" />
                             <DropdownMenuItem
                               disabled={isDeleting}
                               onClick={() => setRemoveTarget({ id: a.id, name: studentName })}
                               className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium text-rose-600 focus:text-rose-600 dark:text-rose-400 dark:focus:text-rose-400 cursor-pointer"
                             >
                               <Trash2 className="size-4" />
                               {isDeleting && deletingId === a.id ? "Removing..." : "Remove Assignment"}
                             </DropdownMenuItem>
                           </DropdownMenuContent>
                         </DropdownMenu>
                       </TableCell>
                     </TableRow>
                   );})}
                 </TableBody>
               </Table>
             </div>
 
             {totalItems > 0 && (
               <div className="px-6 pb-4">
                 <Pagination
                   currentPage={activePage}
                   totalPages={totalPages}
                   totalItems={totalItems}
                   itemsPerPage={itemsPerPage}
                   onPageChange={setCurrentPage}
                   onLimitChange={setItemsPerPage}
                 />
               </div>
             )}
           </>
         )}
       </CardContent>

       <AlertDialog open={!!removeTarget} onOpenChange={(open) => { if (!open) setRemoveTarget(null); }}>
         <AlertDialogContent>
           <AlertDialogHeader>
             <AlertDialogTitle>Remove Assignment</AlertDialogTitle>
             <AlertDialogDescription>
               Are you sure you want to remove transport assignment for{" "}
               <strong className="font-semibold text-foreground">{removeTarget?.name}</strong>? This action cannot be undone.
             </AlertDialogDescription>
           </AlertDialogHeader>
           <AlertDialogFooter>
             <AlertDialogCancel>Cancel</AlertDialogCancel>
             <AlertDialogAction
               onClick={() => {
                 if (removeTarget) onDelete(removeTarget.id);
                 setRemoveTarget(null);
               }}
               className="bg-rose-600 hover:bg-rose-700 text-white border-none"
             >
               Remove
             </AlertDialogAction>
           </AlertDialogFooter>
         </AlertDialogContent>
       </AlertDialog>
     </Card>
   );
 }
