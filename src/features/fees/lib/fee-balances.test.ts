import { expect, test } from 'bun:test';
import { feeBalance, feeStatus, feeSummary } from './fee-balances';
test('partial payments and concessions reduce pending balances', () => {
  expect(feeSummary([
    { amount: 100, concession: 15, paidAmount: 20, status: 'partially_paid' },
    { amount: 25, concession: 5, paidAmount: 0, status: 'overdue' },
    { amount: 0, paidAmount: 10, status: 'paid' },
  ])).toEqual({ total: 105, paid: 30, pending: 65, overdue: 20 });
});

test('the due date itself is inclusive and only the unpaid portion becomes overdue', () => {
  const fee = { amount: 400, concession: 60, paidAmount: 100, status: 'partially_paid', dueDate: '2026-06-01' };
  expect(feeStatus(fee, '2026-06-01')).toBe('partially_paid');
  expect(feeSummary([fee], '2026-06-02')).toEqual({total: 340, paid: 100, pending: 0, overdue: 240});
  expect(feeStatus({...fee, paidAmount: 0, status: 'pending'}, '2026-06-02')).toBe('overdue');
});
test('full waivers and fractional payments leave no phantom dues', () => {
  const fee = {amount: 0.3, concession: 0.1, paidAmount: 0.2, status: 'pending'};
  expect(feeBalance(fee)).toBe(0);
  expect(feeStatus(fee)).toBe('paid');
  expect(feeStatus({...fee, concession: 0.3, paidAmount: 0})).toBe('waived');
});
