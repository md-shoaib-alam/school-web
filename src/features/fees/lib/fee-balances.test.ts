import { expect, test } from 'bun:test';
import { feeSummary } from './fee-balances';
test('partial payments and concessions reduce pending balances', () => {
  expect(feeSummary([
    { amount: 100, concession: 15, paidAmount: 20, status: 'partially_paid' },
    { amount: 25, concession: 5, paidAmount: 0, status: 'overdue' },
    { amount: 0, paidAmount: 10, status: 'paid' },
  ])).toEqual({ total: 105, paid: 30, pending: 65, overdue: 20 });
});
