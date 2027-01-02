'use client';

import { useClassStudents } from "@/features/students/hooks/use-class-students";
import { useClassOptions } from "@/features/academics/hooks/use-class-options";
import { useState, useRef } from 'react';
import { format, parseISO } from 'date-fns';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useReactToPrint } from 'react-to-print';
import { useAppStore } from '@/store/use-app-store';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/date-picker';
import { Textarea } from '@/components/ui/textarea';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import * as VisuallyHidden from '@radix-ui/react-visually-hidden';
import {
  Award, Eye, Plus, Printer, ShieldBan, Loader2, Download, MoreVertical, X
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { apiFetch } from '@/lib/api';
import { CertificateTemplate } from './certificate-template';

// ── Types ──

interface CertificateRecord {
  id: string;
  certificateType: string;
  certificateNo: string;
  issueDate: string;
  content: any;
  status: string;
  student: any;
}

const CERT_TYPE_COLORS: Record<string, string> = {
  transfer: 'bg-blue-100 text-blue-700 border-blue-200',
  bonafide: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  character: 'bg-purple-100 text-purple-700 border-purple-200',
  migration: 'bg-amber-100 text-amber-700 border-amber-200',
  provisional: 'bg-cyan-100 text-cyan-700 border-cyan-200',
};

export function AdminCertificates() {
  const queryClient = useQueryClient();
  const currentTenantId = useAppStore(store => store.currentTenantId);
  const [generateOpen, setGenerateOpen] = useState(false);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [viewCert, setViewCert] = useState<CertificateRecord | null>(null);
  const [revokeCert, setRevokeCert] = useState<CertificateRecord | null>(null);
  const [downloading, setDownloading] = useState(false);
  
  const contentRef = useRef<HTMLDivElement>(null);
  const handlePrint = useReactToPrint({
    contentRef,
    documentTitle: viewCert ? `Certificate_${viewCert.certificateNo}` : 'Certificate',
  });

  const handleDownloadPDF = async () => {
    if (!viewCert) return;
    setDownloading(true);
    try {
      const { downloadContainerAsPDF } = await import('@/lib/pdf-export');
      const filename = `${viewCert.certificateType}_${viewCert.certificateNo.replace(/\//g, '_')}.pdf`;
      
      // The user loves the Print UI, so we ensure the PDF capture uses the EXACT same styles
      await downloadContainerAsPDF({
        containerRef: contentRef,
        pageClassName: 'print-container',
        filename,
        width: 794, // Standard A4 width at 96 DPI
        height: 1123, // Standard A4 height at 96 DPI
        onStart: () => {
          toast.info("Generating PDF, please wait...", { id: 'pdf-progress' });
          // Inject the "perfect" print styles into the capture process
          const style = document.createElement('style');
          style.id = 'pdf-capture-styles';
          style.innerHTML = `
            .cert-frame { 
              width: 190mm !important; 
              height: 272mm !important; 
              margin: auto !important; 
              margin-top: 12mm !important;
              border: 12px double #92400e !important; 
              background: white !important;
              -webkit-print-color-adjust: exact; 
              print-color-adjust: exact;
            }
          `;
          document.head.appendChild(style);
        },
        onComplete: () => {
          setDownloading(false);
          toast.success("PDF downloaded successfully!", { id: 'pdf-progress' });
          document.getElementById('pdf-capture-styles')?.remove();
        },
        onError: (err: any) => {
          setDownloading(false);
          toast.error("Failed to generate PDF: " + err.message, { id: 'pdf-progress' });
          document.getElementById('pdf-capture-styles')?.remove();
        }
      });
    } catch (err: any) {
      console.error(err);
      setDownloading(false);
      toast.error("An error occurred during PDF generation.", { id: 'pdf-progress' });
    }
  };

  const [form, setForm] = useState({ 
    studentId: '', 
    certificateType: 'bonafide', 
    issueDate: new Date().toISOString().split('T')[0], 
    notes: '' 
  });

  // ── Queries (Optimized REST mode=min) ──

  const { data: certificatesData, isLoading: certsLoading } = useQuery({
    queryKey: ['certificates', 'history'],
    queryFn: async () => {
      const res = await apiFetch('/api/certificates?limit=50');
      if (!res.ok) throw new Error('Failed to fetch certificates');
      return res.json();
    },
  });

  const certificates = certificatesData?.items || [];

  const { data: classes = [] } = useClassOptions(generateOpen);

  const { data: students = [], isLoading: studentsLoading } = useClassStudents(selectedClassId, generateOpen);

  // Fetch tenant details (name, address, etc.) for certificate rendering
  const { data: tenantData, isLoading: loadingSchool } = useQuery({
    queryKey: ['tenant-settings', currentTenantId],
    enabled: !!viewCert && !!currentTenantId,
    queryFn: async ({ signal }) => {
      const res = await apiFetch("/api/tenant-settings", { signal });
      if (!res.ok) throw new Error("Failed to load school settings");
      return res.json();
    },
  });

  // ── Mutations ──

  const generateMutation = useMutation({
    mutationFn: async (payload: any) => {
      const res = await apiFetch('/api/certificates', { method: 'POST', body: JSON.stringify(payload) });
      if (!res.ok) throw new Error('Failed to generate');
      return res.json();
    },
    onSuccess: () => {
      toast.success('Certificate Generated');
      setGenerateOpen(false);
      queryClient.invalidateQueries({ queryKey: ['certificates'] });
    },
    onError: () => toast.error('Generation failed'),
  });

  const revokeMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiFetch('/api/certificates', { method: 'PUT', body: JSON.stringify({ id, status: 'revoked' }) });
      if (!res.ok) throw new Error('Failed to revoke');
    },
    onSuccess: () => {
      toast.success('Certificate Revoked');
      setRevokeCert(null);
      queryClient.invalidateQueries({ queryKey: ['certificates'] });
    },
    onError: () => toast.error('Revocation failed'),
  });

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;
      
      const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ];
      
      const day = date.getDate();
      const month = months[date.getMonth()];
      const year = date.getFullYear();
      
      return `${day} ${month} ${year}`;
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6">
      <style>{`
        @media print {
          @page { size: A4 portrait; margin: 0; }
          body { background: white !important; }
          .cert-frame { 
            width: 190mm !important; 
            height: 272mm !important; 
            margin: auto !important; 
            margin-top: 12mm !important;
            border: 12px double #92400e !important; 
            -webkit-print-color-adjust: exact; 
            print-color-adjust: exact;
          }
        }
      `}</style>

      <div className="flex items-center justify-between gap-3 no-print">
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs min-w-0">
          <span className="grid size-4 place-items-center text-brand dark:text-blue-400 shrink-0">
            <Award className="size-3.5" />
          </span>
          <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap truncate">
            Certificates
          </h1>
        </div>
        <Button className="bg-brand hover:bg-brand/90 text-white font-semibold h-9 px-4 rounded-full shrink-0 gap-1.5 shadow-2xs text-xs sm:text-sm cursor-pointer" onClick={() => setGenerateOpen(true)}>
          <Plus className="size-3.5 sm:size-4" /> 
          <span>Generate</span>
        </Button>
      </div>

      <Card className="no-print rounded-2xl border-0 sm:border border-slate-200/80 dark:border-zinc-800 bg-transparent sm:bg-white sm:dark:bg-zinc-900 shadow-none sm:shadow-2xs overflow-hidden py-0 gap-0">
        <CardContent className="p-0">
          {certsLoading ? (
            <div className="p-4 space-y-4">
              <div className="flex justify-between items-center mb-4">
                <Skeleton className="h-8 w-32 rounded-full" />
                <Skeleton className="h-8 w-24 rounded-full" />
              </div>
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center gap-4 border-b pb-4">
                  <Skeleton className="h-10 w-24 rounded-xl hidden sm:block" />
                  <Skeleton className="h-10 flex-1 rounded-xl" />
                  <Skeleton className="h-10 w-28 rounded-xl hidden sm:block" />
                  <Skeleton className="h-10 w-20 rounded-full" />
                  <Skeleton className="h-10 w-12 ml-auto rounded-full" />
                </div>
              ))}
            </div>
          ) : (
            <>
              {/* Mobile Card Grid (1 per row) */}
              <div className="sm:hidden">
                {certificates.length === 0 ? (
                  <div className="py-14 px-4 text-center flex flex-col items-center justify-center">
                    <div className="size-14 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5 dark:ring-brand/10 flex items-center justify-center mb-5">
                      <Award className="size-6" />
                    </div>
                    <p className="text-sm font-semibold text-foreground">No certificates issued yet</p>
                    <p className="text-xs text-muted-foreground mt-1">Tap &quot;Generate&quot; above to create one.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5">
                    {certificates.map((c: any) => (
                      <div
                        key={c.id}
                        onClick={() => setViewCert(c)}
                        className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 space-y-2.5 shadow-2xs cursor-pointer active:scale-[0.99]"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-foreground truncate">
                              {c.student?.user?.name || c.content?.studentName}
                            </p>
                            <p className="text-[11px] font-mono text-muted-foreground mt-0.5 truncate">
                              {c.certificateNo}
                            </p>
                          </div>
                          <Badge
                            variant="outline"
                            className={`rounded-full text-[10.5px] font-semibold capitalize px-2.5 py-0.5 border-none shrink-0 ${
                              c.status === 'active'
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                                : 'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400'
                            }`}
                          >
                            {c.status}
                          </Badge>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100 dark:border-zinc-800/80" onClick={(e) => e.stopPropagation()}>
                          <Badge variant="outline" className={`text-[10.5px] font-medium px-2.5 py-0.5 rounded-full border-slate-200/80 dark:border-zinc-700/80 bg-slate-50 dark:bg-zinc-800/70 text-slate-600 dark:text-zinc-300 ${CERT_TYPE_COLORS[c.certificateType]}`}>
                            {c.certificateType}
                          </Badge>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 px-3 rounded-full text-xs font-semibold text-brand dark:text-blue-300 bg-brand/10 hover:bg-brand/15 border border-brand/25 gap-1 cursor-pointer"
                              onClick={() => setViewCert(c)}
                            >
                              <Eye className="size-3" />
                              View
                            </Button>
                            {c.status === 'active' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 px-3 rounded-full text-xs font-semibold text-red-600 dark:text-red-400 bg-red-500/10 hover:bg-red-500/15 border border-red-500/25 gap-1 cursor-pointer"
                                onClick={() => setRevokeCert(c)}
                              >
                                <ShieldBan className="size-3" />
                                Revoke
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Desktop Table */}
              <div className="hidden sm:block overflow-x-auto w-full">
              <Table className="w-full">
                <TableHeader className="bg-transparent">
                  <TableRow className="border-slate-100 dark:border-zinc-800 hover:bg-transparent">
                    <TableHead className="h-12 px-5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 whitespace-nowrap">No.</TableHead>
                    <TableHead className="h-12 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 whitespace-nowrap">Student</TableHead>
                    <TableHead className="h-12 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 whitespace-nowrap">Type</TableHead>
                    <TableHead className="h-12 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 whitespace-nowrap">Status</TableHead>
                    <TableHead className="h-12 px-5 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 whitespace-nowrap">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {certificates.map((c: any) => {
                    const studentName = c.student?.user?.name || c.content?.studentName || 'Student';
                    const initials = studentName
                      .split(' ')
                      .filter(Boolean)
                      .map((w: string) => w[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase();
                    return (
                    <TableRow key={c.id} className="border-slate-100 dark:border-zinc-800/80 hover:bg-slate-50/70 dark:hover:bg-zinc-800/40 transition-colors">
                      <TableCell className="py-3.5 px-5 font-mono text-xs whitespace-nowrap text-muted-foreground tabular-nums">{c.certificateNo}</TableCell>
                      <TableCell className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 text-[11px] font-semibold">
                            {initials}
                          </span>
                          <span className="font-medium text-sm text-foreground truncate">{studentName}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-3.5 px-4 whitespace-nowrap">
                        <Badge variant="outline" className={`rounded-full font-medium text-xs px-2.5 py-0.5 ${CERT_TYPE_COLORS[c.certificateType]}`}>{c.certificateType}</Badge>
                      </TableCell>
                      <TableCell className="py-3.5 px-4 whitespace-nowrap">
                        <Badge
                          variant="outline"
                          className={`rounded-full text-xs font-semibold capitalize px-2.5 py-0.5 border-none ${
                            c.status === 'active'
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                              : 'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400'
                          }`}
                        >
                          {c.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-3.5 px-5 text-right whitespace-nowrap w-[1%]">
                        <div className="flex items-center justify-end gap-1">
                          {/* Desktop Actions (xl and above) */}
                          <div className="hidden xl:flex items-center gap-1.5">
                            <Button variant="ghost" size="sm" className="h-8 px-3.5 rounded-full text-xs font-semibold text-brand dark:text-blue-300 bg-brand/10 hover:bg-brand/15 hover:text-brand dark:hover:text-blue-200 border border-brand/25 gap-1.5 cursor-pointer" onClick={() => setViewCert(c)}>
                              <Eye className="size-3.5" /> 
                              <span>View</span>
                            </Button>
                            {c.status === 'active' && (
                              <Button variant="ghost" size="sm" className="h-8 px-3.5 rounded-full text-xs font-semibold text-red-600 dark:text-red-400 bg-red-500/10 hover:bg-red-500/15 hover:text-red-600 dark:hover:text-red-300 border border-red-500/25 gap-1.5 cursor-pointer" onClick={() => setRevokeCert(c)}>
                                <ShieldBan className="size-3.5" /> 
                                <span>Revoke</span>
                              </Button>
                            )}
                          </div>

                          {/* Mobile/Tablet Actions (below xl) */}
                          <div className="xl:hidden">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-full focus-visible:ring-0">
                                  <MoreVertical className="size-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-40 rounded-2xl p-1.5">
                                <DropdownMenuItem className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium cursor-pointer" onClick={() => setViewCert(c)}>
                                  <Eye className="size-4 text-brand dark:text-blue-400" />
                                  <span>View</span>
                                </DropdownMenuItem>
                                {c.status === 'active' && (
                                  <DropdownMenuItem 
                                    onClick={() => setRevokeCert(c)}
                                    className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium text-red-600 dark:text-red-400 focus:text-red-600 dark:focus:text-red-400 focus:bg-red-50 dark:focus:bg-red-950/40 cursor-pointer"
                                  >
                                    <ShieldBan className="size-4" />
                                    <span>Revoke</span>
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                    );
                  })}
                  {certificates.length === 0 && (
                    <TableRow className="hover:bg-transparent">
                      <TableCell colSpan={5} className="py-16 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <div className="size-14 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5 dark:ring-brand/10 flex items-center justify-center mb-5">
                            <Award className="size-6" />
                          </div>
                          <p className="text-base font-semibold tracking-tight text-foreground">
                            No certificates issued yet
                          </p>
                          <p className="text-xs sm:text-sm text-muted-foreground mt-1.5">
                            Click &quot;Generate&quot; above to create an official certificate.
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={generateOpen} onOpenChange={setGenerateOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto rounded-3xl p-5 sm:p-6 no-print">
          <DialogHeader className="text-left">
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 shrink-0">
                <Award className="size-4" />
              </span>
              <div className="min-w-0">
                <DialogTitle className="text-base font-bold tracking-tight">New Certificate</DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                  Generate an official certificate for a student.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-3.5 py-1">
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground block">Class</label>
              <Select value={selectedClassId} onValueChange={setSelectedClassId}>
                <SelectTrigger className="w-full h-10 rounded-full px-4 text-sm">
                  <SelectValue placeholder="Select Class" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl max-h-60">
                  {classes.map((c: any) => (
                    <SelectItem key={c.id} value={c.id} className="rounded-xl">{c.name}-{c.section}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground block">Student</label>
              <Select value={form.studentId} onValueChange={v => setForm({...form, studentId: v})} disabled={!selectedClassId || studentsLoading}>
                <SelectTrigger className="w-full h-10 rounded-full px-4 text-sm">
                  {studentsLoading ? <Loader2 className="size-4 animate-spin mx-auto" /> : <SelectValue placeholder="Select Student" />}
                </SelectTrigger>
                <SelectContent className="rounded-2xl max-h-60">
                  {students.map((s: any) => (
                    <SelectItem key={s.id} value={s.id} className="rounded-xl">{s.name || 'Unknown'}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground block">Certificate Type</label>
                <Select value={form.certificateType} onValueChange={v => setForm({...form, certificateType: v})}>
                  <SelectTrigger className="w-full h-10 rounded-full px-4 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    <SelectItem value="bonafide" className="rounded-xl">Bonafide Certificate</SelectItem>
                    <SelectItem value="transfer" className="rounded-xl">Transfer Certificate</SelectItem>
                    <SelectItem value="character" className="rounded-xl">Character Certificate</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground block">Issue Date</label>
                <DatePicker
                  date={form.issueDate ? parseISO(form.issueDate) : undefined}
                  onChange={d => setForm({...form, issueDate: d ? format(d, 'yyyy-MM-dd') : ''})}
                  placeholder="Pick date"
                  className="w-full h-10 rounded-full px-3.5"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground block">Notes <span className="normal-case font-normal">(optional)</span></label>
              <Textarea
                placeholder="Additional Notes..."
                value={form.notes}
                onChange={e => setForm({...form, notes: e.target.value})}
                className="rounded-2xl px-4 py-2.5 min-h-[76px] text-sm resize-none"
              />
            </div>
          </div>

          <DialogFooter className="grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2 pt-1">
            <Button
              variant="outline"
              onClick={() => setGenerateOpen(false)}
              className="h-10 sm:h-9 rounded-full px-4 text-xs font-semibold"
            >
              Cancel
            </Button>
            <Button
              className="h-10 sm:h-9 rounded-full px-5 bg-brand hover:bg-brand/90 text-white text-xs font-semibold shadow-2xs"
              onClick={() => generateMutation.mutate({ studentId: form.studentId, certificateType: form.certificateType, issueDate: form.issueDate, content: { notes: form.notes } })}
              disabled={generateMutation.isPending || !form.studentId}
            >
              {generateMutation.isPending && <Loader2 className="size-3.5 animate-spin" />}
              Generate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!viewCert} onOpenChange={v => !v && setViewCert(null)}>
        <DialogContent className="sm:max-w-4xl p-0 sm:p-0 overflow-hidden rounded-3xl no-print text-foreground">
          <VisuallyHidden.Root>
            <DialogHeader>
              <DialogTitle>Certificate Preview</DialogTitle>
              <DialogDescription>Full preview of the student certificate before printing.</DialogDescription>
            </DialogHeader>
          </VisuallyHidden.Root>
          <div className="px-4 py-3 border-b flex items-center justify-between gap-2 bg-card sticky top-0 z-10">
            <div className="flex items-center gap-2 min-w-0">
              <span className="grid size-7 place-items-center rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 shrink-0">
                <Award className="size-3.5" />
              </span>
              <h3 className="font-bold text-sm sm:text-base text-foreground truncate">Preview</h3>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Button 
                variant="outline"
                onClick={() => handlePrint()}
                disabled={loadingSchool}
                className="hidden sm:inline-flex rounded-full h-8 px-3.5 text-xs font-semibold border-slate-200 dark:border-zinc-700 shrink-0 gap-1.5"
              >
                <Printer className="size-3.5" /> 
                <span>Print</span>
              </Button>
              <Button 
                onClick={handleDownloadPDF} 
                disabled={downloading || loadingSchool}
                className="bg-brand hover:bg-brand/90 text-white rounded-full h-8 px-3.5 text-xs font-semibold shrink-0 gap-1.5 shadow-2xs"
              >
                {downloading ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Download className="size-3.5" />
                )}
                <span>Download</span>
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-full shrink-0 text-muted-foreground"
                onClick={() => setViewCert(null)}
              >
                <X className="size-4" />
                <span className="sr-only">Close</span>
              </Button>
            </div>
          </div>
          <div className="max-h-[82vh] overflow-y-auto p-3 sm:p-5 bg-slate-100/80 dark:bg-zinc-950/60 flex justify-center">
            <div className="h-[430px] sm:h-[640px] lg:h-[630px] xl:h-[690px] overflow-hidden flex justify-center">
              <div className="scale-[0.38] sm:scale-[0.56] lg:scale-[0.56] xl:scale-[0.61] origin-top">
                <div ref={contentRef} className="w-[210mm] bg-white shadow-xl rounded-sm">
                  <CertificateTemplate 
                    cert={viewCert} 
                    formatDate={formatDate}
                    schoolName={tenantData?.tenantName}
                    affiliation={tenantData?.affiliation}
                    schoolAddress={tenantData?.tenantAddress}
                  />
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!revokeCert} onOpenChange={v => !v && setRevokeCert(null)}>
        <DialogContent className="max-w-sm rounded-3xl p-5 sm:p-6">
          <DialogHeader className="text-left">
            <DialogTitle className="text-base font-bold text-red-600 flex items-center gap-2">
              <ShieldBan className="size-4" />
              Revoke Certificate
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground pt-1">
              Are you sure you want to revoke <strong>{revokeCert?.certificateNo}</strong>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="grid grid-cols-2 sm:flex sm:justify-end gap-2 pt-2">
            <Button variant="outline" className="h-9 rounded-full text-xs font-semibold" onClick={() => setRevokeCert(null)}>Cancel</Button>
            <Button className="h-9 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold" onClick={() => revokeCert && revokeMutation.mutate(revokeCert.id)} disabled={revokeMutation.isPending}>Confirm Revoke</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
