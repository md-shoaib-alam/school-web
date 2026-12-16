"use client";
 
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ShieldCheck, UserPlus } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Pagination } from "@/components/shared/pagination";
 
 import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FilterX, Eye } from "lucide-react";
import { useParams, useRouter } from "next/navigation";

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
            <ShieldCheck className="size-4 text-[#0D9488]" />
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

          <Button size="sm" className="h-9 px-3.5 rounded-full gap-1.5 bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold shrink-0" onClick={onAssignClick}>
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
                         <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300 shrink-0">
                           {a.route?.name || 'Unknown Route'}
                         </span>
                       </div>
                       <TransportBalance billing={a.billing} />
                       <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 dark:border-zinc-800/80">
                         <span className="text-[11px] text-muted-foreground">Start: {a.startDate}</span>
                         <div className="flex items-center gap-1.5">
                           <Button variant="outline" size="sm" className="h-7 px-3 rounded-full text-xs text-[#0D9488] border-[#0D9488]/30" onClick={() => onEditAssignment(a)}>Edit</Button>
                           <Button variant="outline" size="sm" className="h-7 px-3 rounded-full text-xs text-red-600 border-red-200" onClick={() => onDelete(a.id)} disabled={isDeleting}>Remove</Button>
                         </div>
                       </div>
                     </div>
                   ))}
                 </div>
               )}
             </div>

             {/* Desktop Table */}
             <div className="hidden sm:block overflow-x-auto">
               <Table>
                 <TableHeader className="bg-slate-50/80 dark:bg-zinc-800/40">
                   <TableRow>
                     <TableHead className="pl-5 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Student</TableHead>
                     <TableHead className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Class</TableHead>
                     <TableHead className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Route</TableHead>
                     <TableHead className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Start Date</TableHead>
                     <TableHead className="text-xs">Transport totals</TableHead>
                     <TableHead className="text-right pr-5 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Actions</TableHead>
                   </TableRow>
                 </TableHeader>
                 <TableBody>
                   {paginatedAssignments.length === 0 ? (
                     <TableRow><TableCell colSpan={6} className="text-center py-12 text-muted-foreground">No students assigned to transport</TableCell></TableRow>
                   ) : paginatedAssignments.map((a: any) => (
                     <TableRow key={a.id} className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/30">
                       <TableCell className="pl-5 py-3.5 font-medium text-sm">{a.student?.user?.name || a.studentName || 'Unknown Student'}</TableCell>
                       <TableCell className="py-3.5 text-xs text-muted-foreground">{a.student?.class?.name}-{a.student?.class?.section || 'N/A'}</TableCell>
                       <TableCell className="py-3.5 text-sm">{a.route?.name || 'Unknown Route'}</TableCell>
                       <TableCell className="py-3.5 text-xs">{a.startDate}</TableCell>
                       <TableCell><TransportBalance billing={a.billing} /></TableCell>
                       <TableCell className="py-3.5 text-right pr-5 flex items-center justify-end gap-1.5">
                         <Button
                           variant="outline"
                           size="sm"
                           className="rounded-full h-7 px-3 text-xs text-[#0D9488] border-[#0D9488]/30 hover:bg-[#E6F4F1]/60"
                           onClick={() => onEditAssignment(a)}
                         >
                           Edit
                         </Button>

                         <AlertDialog>
                           <AlertDialogTrigger asChild>
                             <Button 
                               variant="outline" 
                               size="sm" 
                               className="rounded-full border-red-200 hover:border-red-300 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 h-7 px-3 text-xs font-medium"
                               disabled={isDeleting}
                             >
                               {isDeleting && deletingId === a.id ? 'Removing...' : 'Remove'}
                             </Button>
                           </AlertDialogTrigger>
                           <AlertDialogContent className="rounded-3xl">
                             <AlertDialogHeader>
                               <AlertDialogTitle>Remove Assignment</AlertDialogTitle>
                               <AlertDialogDescription>
                                 Are you sure you want to remove transport assignment for {a.student?.user?.name || 'this student'}? This action cannot be undone.
                               </AlertDialogDescription>
                             </AlertDialogHeader>
                             <AlertDialogFooter>
                               <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
                               <AlertDialogAction 
                                 onClick={() => onDelete(a.id)}
                                 className="bg-red-600 hover:bg-red-700 text-white"
                               >
                                 Remove
                               </AlertDialogAction>
                             </AlertDialogFooter>
                           </AlertDialogContent>
                         </AlertDialog>
                       </TableCell>
                     </TableRow>
                   ))}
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
     </Card>
   );
 }
