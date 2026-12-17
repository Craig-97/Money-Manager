import { describe, expect, it } from 'vitest';
import { amountsDue, nextAmountDue, payTowardsDebt, totalDue } from './payments';
import { recurringPayment } from '~/test/builders';
import { day } from '~/test/dates';

const debt = ({
  balance,
  apr,
  accrued = 0,
  accruedTo = null
}: {
  balance: number;
  apr: number;
  accrued?: number;
  accruedTo?: Date | null;
}) => ({ balance, apr, accrued, accruedTo });

// The API's figures for paying towards a debt are in the shared fixture (moneyRules.test.ts)
describe('payTowardsDebt', () => {
  it('counts from the given day when the debt has no day of its own', () => {
    expect(
      payTowardsDebt(debt({ balance: 1200, apr: 12 }), {
        amount: 100,
        dates: [day('2030-02-01')],
        since: day('2030-01-01')
      })
    ).toMatchObject({ interest: 12.23 });
  });
});

describe('amountsDue', () => {
  const weeklyCard = (balance: number) =>
    recurringPayment({
      id: 'Card',
      amount: 100,
      frequency: 'WEEKLY',
      dueDate: day('2026-10-02'),
      debt: {
        balance,
        startingBalance: null,
        apr: 0,
        balanceUpdatedAt: day('2026-09-01'),
        paidOffThisCycle: 0,
        accrued: 0,
        accruedTo: day('2026-09-25'),
        rateEndsOn: null
      }
    });
  const dates = [day('2026-10-02'), day('2026-10-09'), day('2026-10-16')];
  const today = day('2026-10-01');

  it('takes the amount of an ordinary payment on every date', () => {
    expect(amountsDue(recurringPayment({ id: 'Gym', amount: 20 }), { dates, today })).toEqual([
      20, 20, 20
    ]);
  });

  it('takes the amount until a debt runs out, then what is left, then nothing', () => {
    expect(amountsDue(weeklyCard(250), { dates, today })).toEqual([100, 100, 50]);
    expect(amountsDue(weeklyCard(150), { dates, today })).toEqual([100, 50, 0]);
  });

  it('adds up what the dates take, and says what the next one takes', () => {
    expect(totalDue(weeklyCard(150), { dates, today })).toBe(150);
    expect(totalDue(recurringPayment({ id: 'Gym', amount: 20 }), { dates, today })).toBe(60);
    // Due 2 Oct with £30 left: the next payment takes £30, not £100
    expect(nextAmountDue(weeklyCard(30), today)).toBe(30);
    expect(nextAmountDue(weeklyCard(500), today)).toBe(100);
  });
});
