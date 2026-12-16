type Fee = { amount: number; paidAmount: number; concession?: number; status: string };
export function feeSummary(fees: Fee[]) {
  let total = 0, paid = 0, pending = 0, overdue = 0;
  for (const fee of fees) {
    const net = Math.max(0, Math.round(fee.amount * 100) - Math.round((fee.concession ?? 0) * 100));
    const received = Math.round(fee.paidAmount * 100);
    const balance = Math.max(0, net - received);
    total += net;
    paid += received;
    if (fee.status === 'overdue') overdue += balance;
    else pending += balance;
  }
  return { total: total / 100, paid: paid / 100, pending: pending / 100, overdue: overdue / 100 };
}
