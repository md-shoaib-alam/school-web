"use client";

import { DocumentPreview } from "../receipts/DocumentPreview";
import { allPages } from '@/lib/all-pages';
import { feeSummary } from '@/features/fees/lib/fee-balances';
import { useState, useMemo, useRef } from 'react';
import { StudentFeeHistory } from './StudentFeeHistory';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
  const retry = useRef<{ signature: string; id: string } | null>(null);
  const loadVersion = useRef(0);
  const [loadFailed, setLoadFailed] = useState(false);
  const createReceipt = useCreateFeeReceipt();

  const [selectedStudent, setSelectedStudent] = useState<StudentOption | null>(null);
  const [fees, setFees] = useState<FeeItem[]>([]);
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

  const handleSelectSibling = async (siblingId: string) => {
    const version = ++loadVersion.current;
    setLoadingFees(true);
    try {
      const res = await apiFetch(`/api/students/${siblingId}`);
      if (res.ok) {
        const fullSib = await res.json();
        const sibOption: StudentOption = {
          id: fullSib.id,
          name: fullSib.name,
          className: fullSib.className,
          classId: fullSib.classId,
          rollNumber: fullSib.rollNumber,
          phone: fullSib.phone || '',
        };
        if (version === loadVersion.current) await handleSelectStudent(sibOption);
      } else {
        toast.error("Failed to load sibling profile");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to switch to sibling");
    } finally {
      if (version === loadVersion.current) setLoadingFees(false);
    }
  };

  const handleSelectStudent = async (student: StudentOption) => {
    const version = ++loadVersion.current;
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

  return (
    <div className="space-y-4 sm:space-y-6">
      {selectedStudent && (
        <div className="sticky -top-4 lg:-top-6 z-20 -mx-4 px-4 lg:-mx-6 lg:px-6 -mt-2.5 lg:-mt-4 py-1.5 bg-background/95 backdrop-blur-md flex items-center justify-start">
          <Button
            variant="outline"
            size="sm"
            className="h-9 px-3.5 rounded-full text-xs font-semibold border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-[#E6F4F1]/60 hover:text-[#0F766E] hover:border-[#0D9488]/30 shadow-2xs gap-1.5 cursor-pointer"
            onClick={() => { loadVersion.current++; setSelectedStudent(null); setFees([]); setSelectedFeeIds(new Set<string>()); setSiblings([]); }}
          >
            <ArrowLeft className="size-3.5 text-[#0D9488]" aria-hidden="true" />
            <span>Back to list</span>
          </Button>
          {!loadingFees && !loadFailed && pendingFees.length > 0 && (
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

      <StudentSelector visible={!selectedStudent} canCreate={canCreate} classes={classes} onSelectStudent={handleSelectStudent} />
      {selectedStudent && (
        <div className="space-y-4" inert={paying}>
          {loadFailed ? <div role="alert">Unable to load balances. <Button onClick={() => handleSelectStudent(selectedStudent)}>Retry</Button></div> : <PendingFeesChecklist
            selectedStudent={selectedStudent}
            canCreate={canCreate}
            fees={fees}
            concessions={concessions}
            pendingFees={pendingFees}
            loadingFees={loadingFees}
            selectedFeeIds={selectedFeeIds}
            onToggleFee={toggleFee}
            onToggleAll={toggleAll}
            onOpenManualPayment={() => setManualPayOpen(true)}
            siblings={siblings}
            onSelectSibling={handleSelectSibling}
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
          <StudentFeeHistory studentId={selectedStudent.id} />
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
