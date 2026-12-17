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

/*
 * Expected figures are the API's: its debts tests have £1,200 at 12% for 31 days costing £12.23,
 * and £5,200 at 10% for 7 days £9.97.
 */
describe('payTowardsDebt', () => {
  it('counts each day since interest was last counted, as the API does', () => {
    expect(
      payTowardsDebt(debt({ balance: 1200, apr: 12, accruedTo: day('2030-01-01') }), {
        amount: 100,
        dates: [day('2030-02-01')],
        since: day('2030-01-01')
      })
    ).toEqual({ interest: 12.23, reduction: 87.77, balanceAfter: 1112.23 });
    expect(
      payTowardsDebt(debt({ balance: 5200, apr: 10, accruedTo: day('2030-01-17') }), {
        amount: 50,
        dates: [day('2030-01-24')],
        since: day('2030-01-17')
      })
    ).toMatchObject({ interest: 9.97, balanceAfter: 5159.97 });
  });

  it('starts from what had already built up, then the days since at the balance now', () => {
    // API: £10 built up, then 10 days at 50p on £1,825 at 10%
    expect(
      payTowardsDebt(debt({ balance: 1825, apr: 10, accrued: 10, accruedTo: day('2030-01-11') }), {
        amount: 100,
        dates: [day('2030-01-21')],
        since: day('2029-12-01')
      })
    ).toMatchObject({ interest: 15, balanceAfter: 1825 + 15 - 100 });
  });

  it('counts from the given day when the debt has no day of its own', () => {
    expect(
      payTowardsDebt(debt({ balance: 1200, apr: 12 }), {
        amount: 100,
        dates: [day('2030-02-01')],
        since: day('2030-01-01')
      })
    ).toMatchObject({ interest: 12.23 });
  });

  it('pays several dates in turn, each on the smaller balance', () => {
    const result = payTowardsDebt(debt({ balance: 1000, apr: 12, accruedTo: day('2030-01-01') }), {
      amount: 20,
      dates: [day('2030-01-31'), day('2030-03-02')],
      since: day('2030-01-01')
    });
    // 30 days on £1,000 = £9.86, less £20, then 30 days on £989.86 = £9.76
    expect(result).toEqual({ interest: 19.62, reduction: 20.38, balanceAfter: 979.62 });
  });

  it('never goes below nothing owed', () => {
    expect(
      payTowardsDebt(debt({ balance: 50, apr: 0 }), {
        amount: 80,
        dates: [day('2030-02-01')],
        since: day('2030-01-01')
      })
    ).toMatchObject({ reduction: 50, balanceAfter: 0 });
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
