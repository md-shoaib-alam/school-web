'use client';

import { format, parseISO } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DatePicker } from '@/components/ui/date-picker';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { CalendarDays, Loader2 } from 'lucide-react';
import { CANDIDATE_LIMITS, leaveTypeConfig } from './leave-request';

interface NewLeaveRequestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeTab: string;
  roleLabel: string;
  candidateSearch: string;
  onCandidateSearchChange: (value: string) => void;
  candidatesLoading: boolean;
  availableCandidates: { id: string; name: string; email?: string }[];
  candidatesTruncated: boolean;
  applicantId: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  isSubmitting: boolean;
  onApplicantChange: (userId: string) => void;
  onLeaveTypeChange: (leaveType: string) => void;
  onStartDateChange: (startDate: string) => void;
  onEndDateChange: (endDate: string) => void;
  onReasonChange: (reason: string) => void;
  onCancel: () => void;
  onSubmit: () => void;
}

export function NewLeaveRequestDialog({
  open,
  onOpenChange,
  activeTab,
  roleLabel,
  candidateSearch,
  onCandidateSearchChange,
  candidatesLoading,
  availableCandidates,
  candidatesTruncated,
  applicantId,
  leaveType,
  startDate,
  endDate,
  reason,
  isSubmitting,
  onApplicantChange,
  onLeaveTypeChange,
  onStartDateChange,
  onEndDateChange,
  onReasonChange,
  onCancel,
  onSubmit,
}: NewLeaveRequestDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto rounded-3xl p-5 sm:p-6">
        <DialogHeader className="text-left">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 shrink-0">
              <CalendarDays className="size-4" />
            </span>
            <div className="min-w-0">
              <DialogTitle className="text-base font-bold tracking-tight">
                New Leave Request
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                Submit a leave application on behalf of a {activeTab}.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-3.5 py-1">
          {/* Applicant Selector */}
          <div className="space-y-2">
            <label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground capitalize block">
              Select {activeTab}
            </label>
            <Input
              value={candidateSearch}
              onChange={e => onCandidateSearchChange(e.target.value)}
              placeholder={`Search ${roleLabel} by name...`}
              className="h-10 rounded-full px-4 text-sm"
            />
            {candidatesLoading ? (
              <Skeleton className="h-10 w-full rounded-full" />
            ) : (
              <Select value={applicantId} onValueChange={onApplicantChange}>
                <SelectTrigger className="w-full h-10 rounded-full px-4 text-sm">
                  <SelectValue placeholder={`Choose ${activeTab}...`} />
                </SelectTrigger>
                <SelectContent className="rounded-2xl max-h-56">
                  {availableCandidates.map(c => (
                    <SelectItem key={c.id} value={c.id} className="rounded-xl">
                      {c.name} {c.email ? `(${c.email})` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {!candidatesLoading && availableCandidates.length === 0 && (
              <p className="text-[11px] text-muted-foreground">
                No {roleLabel} found{candidateSearch ? ` for "${candidateSearch}"` : ''}.
              </p>
            )}
            {!candidatesLoading && candidatesTruncated && !candidateSearch && (
              <p className="text-[11px] text-muted-foreground">
                Showing the first {CANDIDATE_LIMITS[activeTab] ?? 100} — type a name to narrow down.
              </p>
            )}
          </div>

          {/* Leave Type */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground block">Leave Type</label>
            <Select value={leaveType} onValueChange={onLeaveTypeChange}>
              <SelectTrigger className="w-full h-10 rounded-full px-4 text-sm capitalize">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-2xl">
                {Object.keys(leaveTypeConfig).map(k => (
                  <SelectItem key={k} value={k} className="capitalize rounded-xl">
                    {leaveTypeConfig[k]?.label || k}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Start and End Date */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground block">Start Date</label>
              <DatePicker
                date={startDate ? parseISO(startDate) : undefined}
                onChange={d => onStartDateChange(d ? format(d, 'yyyy-MM-dd') : '')}
                placeholder="Start date"
                className="w-full h-10 rounded-full px-3.5"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground block">End Date</label>
              <DatePicker
                date={endDate ? parseISO(endDate) : undefined}
                onChange={d => onEndDateChange(d ? format(d, 'yyyy-MM-dd') : '')}
                disabled={startDate ? d => d < parseISO(startDate) : undefined}
                placeholder="End date"
                className="w-full h-10 rounded-full px-3.5"
              />
            </div>
          </div>

          {/* Reason */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground block">Reason</label>
            <Textarea
              placeholder="Provide details or reason for leave..."
              value={reason}
              onChange={e => onReasonChange(e.target.value)}
              className="rounded-2xl px-4 py-2.5 min-h-[80px] text-sm resize-none"
            />
          </div>
        </div>

        <DialogFooter className="grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2 pt-1">
          <Button
            variant="outline"
            onClick={onCancel}
            className="h-10 sm:h-9 rounded-full px-4 text-xs font-semibold"
          >
            Cancel
          </Button>
          <Button
            onClick={onSubmit}
            disabled={isSubmitting}
            className="h-10 sm:h-9 rounded-full px-5 bg-brand hover:bg-brand/90 text-brand-foreground text-xs font-semibold gap-1.5 shadow-2xs"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <span>Submit Request</span>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
