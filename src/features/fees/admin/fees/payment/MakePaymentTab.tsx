"use client";

import { DocumentPreview } from "../receipts/DocumentPreview";
import { allPages } from '@/lib/all-pages';
import { feeSummary } from '@/features/fees/lib/fee-balances';
import { usePaymentStudent, useUrlSearch } from "@/hooks/use-url-search";
import { useEffect, useState, useMemo, useRef } from 'react';
import { StudentFeeHistory } from './StudentFeeHistory';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ErrorState } from '@/components/shared/error-state';
import { toast } from "sonner";
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useCreateFeeReceipt, useFeeConcessions } from '@/features/fees/hooks/use-fees';
import type { StudentOption, ClassOption, FeeItem } from '../types';

// Sub-components
import { StudentSelector } from './StudentSelector';
import { PendingFeesChecklist } from './PendingFeesChecklist';
import { PaymentSummary } from './PaymentSummary';
import { SuccessDialog } from './SuccessDialog';
import { AddManualFeeDialog } from './AddManualFeeDialog';


interface MakePaymentTabProps {
  canCreate: boolean;
}

export function MakePaymentTab({ canCreate }: MakePaymentTabProps) {
  const [studentId, selectStudent] = usePaymentStudent();
  const [year] = useUrlSearch("feeYear");
  return <PaymentView key={JSON.stringify([studentId, year])} canCreate={canCreate} studentId={studentId} selectStudent={selectStudent} />;
}

function PaymentView({ canCreate, studentId, selectStudent }: MakePaymentTabProps & {
  studentId: string;
  selectStudent: (id: string) => void;
}) {
  const retry = useRef<{ signature: string; id: string } | null>(null);
  const loadVersion = useRef(0);
  const [loadFailed, setLoadFailed] = useState(false);
  const createReceipt = useCreateFeeReceipt();

  const [selectedStudent, setSelectedStudent] = useState<StudentOption | null>(null);
  const [charges, setFees] = useState<FeeItem[]>([]);
  const [skipped, setSkipped] = useState<Set<string>>(new Set());
  const [year, setYear] = useUrlSearch("feeYear");
  const currentYear = charges[0]?.currentYear;
  const years = Array.from(new Set([currentYear, ...charges.map(f => f.academicYear)]
    .filter((value): value is string => !!value))).sort().reverse();
  const selectedYear = years.includes(year) ? year : "";
  const fees = useMemo(() => charges.filter(f => !selectedYear || f.academicYear === selectedYear ||
    (selectedYear === currentYear && f.carriedForward)).map(f =>
    skipped.has(f.id) ? { ...f, concession: 0 } : f
  ), [charges, skipped, selectedYear, currentYear]);
  const { data: concessions = [] } = useFeeConcessions(selectedStudent?.id);
  const [selectedFeeIds, setSelectedFeeIds] = useState<Set<string>>(new Set());
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [loadingFees, setLoadingFees] = useState(false);
  const [paying, setPaying] = useState(false);
  const [receiptNumber, setReceiptNumber] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [customPaidAmount, setCustomPaidAmount] = useState<number | null>(null);
  const [manualPayOpen, setManualPayOpen] = useState(false);
  const [successAmount, setSuccessAmount] = useState(0);

  const { data: classes = [] } = useQuery<ClassOption[]>({
    queryKey: ['classes'],
    queryFn: async () => {
      const res = await apiFetch('/api/classes?mode=min');
      return res.json();
    }
  });

  const [siblings, setSiblings] = useState<{ id: string; name: string; className: string }[]>([]);

  const [lookupAttempt, setLookupAttempt] = useState(0);
  useEffect(() => {
    if (!studentId) return;
    const controller = new AbortController();
    const { signal } = controller;
    const params = new URLSearchParams({ mode: "student-balances", studentId, page: "1", limit: "1" });
    setLoadFailed(false);
    apiFetch("/api/fees?" + params, { signal })
      .then(async res => {
        if (!res.ok) throw new Error();
        const { items } = await res.json();
        const student = items?.[0];
        if (student?.id !== studentId) throw new Error();
        if (!signal.aborted) await handleSelectStudent(student);
      })
      .catch(() => { if (!signal.aborted) setLoadFailed(true); });
    return () => {
      controller.abort();
      loadVersion.current++;
    };
  }, [studentId, lookupAttempt]);

  const handleSelectStudent = async (student: StudentOption) => {
    const version = ++loadVersion.current;
    setSkipped(new Set());
    setFees([]);
    setLoadFailed(false);
    setSelectedStudent(student);
    setSelectedFeeIds(new Set());
    setReceiptNumber('');
    setShowSuccess(false);
    setLoadingFees(true);
    setCustomPaidAmount(null);
    setSiblings([]);
    try {
      apiFetch(`/api/students/${student.id}`)
        .then(res => res.json())
        .then(data => {
          if (version === loadVersion.current && data && data.siblings) {
            setSiblings(data.siblings);
          }
        })
        .catch(err => console.error("Error loading siblings:", err));

      const fees = await loadFees(student.id);
      if (version === loadVersion.current) setFees(fees);
    } catch {
      if (version === loadVersion.current) setLoadFailed(true);
    } finally {
      if (version === loadVersion.current) setLoadingFees(false);
    }
  };

  const loadFees = (id: string) => allPages<FeeItem>(`/api/fees?studentId=${id}`);
  const pendingFees = useMemo(() => fees.filter(f =>
    ["pending", "overdue", "partially_paid"].includes(f.status) &&
    Math.round((f.amount - f.concession - f.paidAmount) * 100) > 0
  ), [fees]);

  const toggleFee = (id: string) => {
    setCustomPaidAmount(null);
    setSelectedFeeIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    setCustomPaidAmount(null);
    if (selectedFeeIds.size === pendingFees.length) {
      setSelectedFeeIds(new Set());
    } else {
      setSelectedFeeIds(new Set(pendingFees.map(f => f.id)));
    }
  };

  const selectedFees = useMemo(() => pendingFees.filter(f => selectedFeeIds.has(f.id)), [pendingFees, selectedFeeIds]);

  const calculation = useMemo(() => {
    const totalAmount = selectedFees.reduce((s, f) => s + f.amount, 0);
    const concessionTotal = selectedFees.reduce((s, f) => s + f.concession, 0);
    const alreadyPaid = selectedFees.reduce((s, f) => s + (f.paidAmount || 0), 0);
    const { pending, overdue } = feeSummary(selectedFees);
    const payable = pending + overdue;
    return { totalAmount, concessionTotal, payable: Math.round(payable * 100) / 100, alreadyPaid };
  }, [selectedFees]);

  const handlePay = async () => {
    if (selectedFeeIds.size === 0) { toast.error('Select at least one fee to pay'); return; }
    if (!selectedStudent || !canCreate || paying) return;
    
    const finalPaidAmount = customPaidAmount !== null ? customPaidAmount : calculation.payable;
    if (finalPaidAmount <= 0) { toast.error('Amount must be greater than zero'); return; }

    const version = loadVersion.current;
    setPaying(true);
    try {

      const payment = {
        studentId: selectedStudent.id,
        feeIds: Array.from(selectedFeeIds).sort(),
        paidAmount: finalPaidAmount,
        skipConcessionIds: selectedFees.filter(f => skipped.has(f.id)).map(f => f.id).sort(),
        expectedBalance: calculation.payable,
        paymentMethod,
      };
      const signature = JSON.stringify(payment);
      if (retry.current?.signature !== signature) retry.current = { signature, id: crypto.randomUUID() };
      const data = await createReceipt.mutateAsync({ ...payment, requestId: retry.current.id });
      retry.current = null;
      if (version !== loadVersion.current) { toast.success(`Receipt ${data.receiptNumber} saved`); return; }
      setReceiptNumber(data.receiptNumber);
      setSuccessAmount(finalPaidAmount);
      setSkipped(new Set());
      setShowSuccess(true);
      setCustomPaidAmount(null);
      
      setSelectedFeeIds(new Set());
      setLoadingFees(true);
      try {
        const fees = await loadFees(selectedStudent.id);
        if (version === loadVersion.current) setFees(fees);
      } catch {
        if (version === loadVersion.current) setLoadFailed(true);
      } finally {
        if (version === loadVersion.current) setLoadingFees(false);
      }
    } catch { /* mutation displays errors */ }
    finally { setPaying(false); }
  };

  if (studentId && !selectedStudent) {
    if (loadFailed) {
      return (
        <ErrorState
          title="Unable to open this student"
          message="This student could not be loaded for this school."
          onBack={() => selectStudent("")}
          backLabel="Back to list"
          onRetry={() => setLookupAttempt(n => n + 1)}
          retryLabel="Retry"
        />
      );
    }
    return (
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" className="rounded-full" onClick={() => selectStudent("")}>Back to list</Button>
        <span role="status" className="text-sm text-muted-foreground">Loading student…</span>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {selectedStudent && (
        <div className="sticky -top-2.5 sm:-top-4 lg:-top-6 z-20 -mx-2.5 px-2.5 sm:-mx-4 sm:px-4 lg:-mx-6 lg:px-6 -mt-1.5 sm:-mt-2.5 lg:-mt-4 py-1.5 bg-background/95 backdrop-blur-md flex flex-wrap items-center justify-start gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-9 px-3.5 rounded-full text-xs font-semibold border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-brand/10 hover:text-brand hover:border-brand/30 shadow-2xs gap-1.5 cursor-pointer"
            onClick={() => selectStudent("")}
          >
            <ArrowLeft className="size-3.5 text-brand dark:text-blue-400" aria-hidden="true" />
            <span>Back to list</span>
          </Button>
          {!loadingFees && !loadFailed && years.length > 1 && (
            <select aria-label="Academic year" className="ml-2 max-w-[45%] rounded-lg border bg-card px-2 py-2 text-xs"
              value={selectedYear} disabled={paying} onChange={e => setYear(e.target.value)}>
              <option value="">All years</option>
              {years.map(y => <option key={y} value={y}>{y}{y === currentYear ? " · Current + prior dues" : ""}</option>)}
            </select>
          )}
          {!loadingFees && !loadFailed && charges.some(f => f.amount - f.concession > f.paidAmount) && (
            <div className="ml-auto"><DocumentPreview key={selectedStudent.id} student={selectedStudent} /></div>
          )}
        </div>
      )}
      <SuccessDialog 
        open={showSuccess}
        onOpenChange={setShowSuccess}
        receipt={createReceipt.data?.receiptNumber === receiptNumber ? createReceipt.data : undefined}
        receiptNumber={receiptNumber}
        amount={successAmount}
      />

      <StudentSelector visible={!selectedStudent} canCreate={canCreate} classes={classes} onSelectStudent={student => selectStudent(student.id)} />
      {selectedStudent && (
        <div className="space-y-4" inert={paying}>
          {loadFailed ? <ErrorState compact message="Unable to load balances." onRetry={() => handleSelectStudent(selectedStudent)} retryLabel="Retry" /> : <PendingFeesChecklist
            selectedStudent={selectedStudent}
            canCreate={canCreate}
            fees={fees}
            selectedYear={selectedYear}
            concessions={concessions}
            charges={charges}
            onToggleConcession={id => {
              setCustomPaidAmount(null);
              setSkipped(prev => {
                const next = new Set(prev);
                if (next.has(id)) next.delete(id);
                else next.add(id);
                return next;
              });
            }}
            pendingFees={pendingFees}
            loadingFees={loadingFees}
            selectedFeeIds={selectedFeeIds}
            onToggleFee={toggleFee}
            onToggleAll={toggleAll}
            onOpenManualPayment={() => setManualPayOpen(true)}
            siblings={siblings}
            onSelectSibling={selectStudent}
          />}

          {canCreate && !loadingFees && selectedFeeIds.size > 0 && (
            <PaymentSummary 
              totalAmount={calculation.totalAmount}
              concessionTotal={calculation.concessionTotal}
              payable={calculation.payable}
              alreadyPaid={calculation.alreadyPaid}
              paidAmount={customPaidAmount}
              onPaidAmountChange={setCustomPaidAmount}
              paymentMethod={paymentMethod}
              setPaymentMethod={setPaymentMethod}
              onPay={handlePay}
              paying={paying}
            />
          )}
          <StudentFeeHistory studentId={selectedStudent.id} fees={charges} />
          {canCreate && (
            <AddManualFeeDialog 
              open={manualPayOpen}
              onOpenChange={setManualPayOpen}
              student={selectedStudent}
              onSuccess={() => handleSelectStudent(selectedStudent)}
            />
          )}
        </div>
      )}
    </div>
  );
}
