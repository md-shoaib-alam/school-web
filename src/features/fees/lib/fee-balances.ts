import { formatLocalDate } from "../../../lib/date";

type Fee = { amount: number; paidAmount: number; concession?: number; status: string; dueDate?: string };
const cents = (value: number) => Math.round(value * 100);

export function feeBalance(fee: Fee) {
  return Math.max(0, cents(fee.amount) - cents(fee.concession ?? 0) - cents(fee.paidAmount)) / 100;
}

export function feeStatus(fee: Fee, today = formatLocalDate(new Date())) {
  if (!feeBalance(fee)) {
    return fee.amount > 0 && !fee.paidAmount && (fee.concession ?? 0) >= fee.amount ? 'waived' : 'paid';
  }
  if (fee.status === 'overdue' || (fee.dueDate && fee.dueDate.slice(0, 10) < today)) return 'overdue';
  return fee.paidAmount > 0 ? 'partially_paid' : 'pending';
}

export function feeSummary(fees: Fee[], today = formatLocalDate(new Date())) {
  let total = 0, paid = 0, pending = 0, overdue = 0;
  for (const fee of fees) {
    total += Math.max(0, cents(fee.amount) - cents(fee.concession ?? 0));
    paid += cents(fee.paidAmount);
    const balance = cents(feeBalance(fee));
    if (feeStatus(fee, today) === 'overdue') overdue += balance;
    else pending += balance;
  }
  return { total: total / 100, paid: paid / 100, pending: pending / 100, overdue: overdue / 100 };
}
