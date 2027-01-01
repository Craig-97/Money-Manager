import { describe, expect, it } from 'vitest';
import { getPayCycle } from '~/lib/payday';
import { DateMove, RecurringPayment } from '~/lib/payments';
import {
  biggestMonthAhead,
  namesText,
  nextSevenDays,
  nextYearlyPayment,
  shareOfPay
} from './recurringModel';
import { recurringPayment } from '~/test/builders';
import { day, TODAY } from '~/test/dates';

const NO_HOLIDAYS = new Set<string>();
const NEXT_WORKING_DAY: DateMove = { rule: 'NEXT', holidays: NO_HOLIDAYS };

const payment = (overrides: Partial<RecurringPayment> & { id: string; firstPaymentDate: Date }) =>
  recurringPayment({ name: overrides.id, dueDate: overrides.firstPaymentDate, ...overrides });

describe('nextSevenDays', () => {
  // Payday is Tuesday 6 October, in the middle of the week
  const cycle = getPayCycle(
    { frequency: 'MONTHLY', type: 'SET_DAY', dayOfMonth: 6 },
    { holidays: NO_HOLIDAYS, today: TODAY }
  );
  const week = (...payments: RecurringPayment[]) =>
    nextSevenDays(payments, { cycle, today: TODAY });

  it('lists every date from today to six days ahead, past payday too', () => {
    const { items, total } = week(
      payment({ id: 'sixth', amount: 10, firstPaymentDate: day('2026-10-08') }),
      payment({ id: 'seventh', amount: 99, firstPaymentDate: day('2026-10-09') }),
      payment({ id: 'today', amount: 5, firstPaymentDate: TODAY })
    );
    expect(items.map(item => [item.payment.id, item.days])).toEqual([
      ['today', 0],
      ['sixth', 6]
    ]);
    expect(total).toBe(-15);
  });

  it('leaves out a date gone by, but not the next one this week', () => {
    const { items, total } = week(
      payment({
        id: 'weekly',
        amount: 50,
        frequency: 'WEEKLY',
        firstPaymentDate: day('2026-09-28')
      })
    );
    expect(items.map(item => item.date)).toEqual([day('2026-10-05')]);
    expect(total).toBe(-50);
  });

  it('nets money in, and lists a move between accounts without counting it', () => {
    const into = { id: 'joint', name: 'Joint bills', counts: true };
    const { items, total } = week(
      payment({ id: 'rent', amount: 600, signedAmount: -600, firstPaymentDate: day('2026-10-04') }),
      payment({
        id: 'lodger',
        amount: 450,
        signedAmount: 450,
        type: 'INCOME',
        firstPaymentDate: day('2026-10-05')
      }),
      payment({ id: 'top-up', amount: 300, into, firstPaymentDate: day('2026-10-05') })
    );
    expect(items).toHaveLength(3);
    expect(total).toBe(-150);
  });

  it("takes only what's left for a debt's last payment", () => {
    const { items } = week(
      payment({
        id: 'card',
        amount: 150,
        firstPaymentDate: day('2026-10-05'),
        debt: {
          balance: 40,
          startingBalance: 500,
          apr: 0,
          accrued: 0,
          accruedTo: null,
          balanceUpdatedAt: null,
          rateEndsOn: null
        } as RecurringPayment['debt']
      })
    );
    expect(items[0].amount).toBe(40);
  });
});

describe('biggestMonthAhead', () => {
  const rent = payment({ id: 'Rent', amount: 600, firstPaymentDate: day('2026-10-05') });

  it('finds the month quarterly and yearly payments make the largest, and names them', () => {
    const boiler = payment({
      id: 'Boiler cover',
      amount: 84,
      frequency: 'QUARTERLY',
      firstPaymentDate: day('2026-11-18')
    });
    const carTax = payment({
      id: 'Car tax',
      amount: 195,
      frequency: 'ANNUALLY',
      firstPaymentDate: day('2027-05-13')
    });
    expect(biggestMonthAhead([rent, boiler, carTax], TODAY)).toEqual({
      month: day('2027-05-01'),
      amount: 879,
      yearly: ['Boiler cover', 'Car tax']
    });
  });

  it('reaches a yearly payment that has just gone out for this year', () => {
    const insurance = payment({
      id: 'Insurance',
      amount: 300,
      frequency: 'ANNUALLY',
      firstPaymentDate: day('2026-10-01'),
      dueDate: day('2027-10-01')
    });
    expect(biggestMonthAhead([rent, insurance], TODAY)).toMatchObject({
      month: day('2027-10-01'),
      amount: 900
    });
  });

  it('counts a payment in the month it is set for, not where a weekend moves it', () => {
    // 31 October 2026 is a Saturday, so it goes out on 2 November, with November's own on the 30th
    const savings = payment({
      id: 'Savings',
      amount: 100,
      firstPaymentDate: day('2026-10-31'),
      dueDate: day('2026-11-02'),
      move: NEXT_WORKING_DAY
    });
    expect(biggestMonthAhead([savings], TODAY)).toMatchObject({
      month: day('2026-10-01'),
      amount: 100
    });
  });

  it('counts one that is overdue, and leaves out money in, moves and ended payments', () => {
    const into = { id: 'joint', name: 'Joint bills', counts: true };
    const overdue = payment({ id: 'Late', amount: 20, firstPaymentDate: day('2026-09-28') });
    expect(
      biggestMonthAhead(
        [
          overdue,
          payment({ id: 'Move', amount: 900, into, firstPaymentDate: day('2026-10-05') }),
          payment({ id: 'Pay', type: 'INCOME', amount: 900, firstPaymentDate: day('2026-10-05') }),
          payment({ id: 'Old', amount: 900, dueDate: null, firstPaymentDate: day('2026-01-05') })
        ],
        TODAY
      )
      // September's and October's
    ).toMatchObject({ month: day('2026-10-01'), amount: 40 });
    expect(biggestMonthAhead([], TODAY)).toBeNull();
  });
});

describe('the cards’ smaller print', () => {
  it('names two payments and counts the rest', () => {
    expect(namesText(['Car tax'])).toBe('Car tax');
    expect(namesText(['Car tax', 'Boiler cover'])).toBe('Car tax and Boiler cover');
    expect(namesText(['Car tax', 'Boiler cover', 'MOT', 'TV licence'])).toBe(
      'Car tax, Boiler cover and 2 more'
    );
  });

  it('gives the next quarterly or yearly payment still running', () => {
    const yearly = (id: string, dueDate: Date | null) =>
      payment({ id, frequency: 'ANNUALLY', firstPaymentDate: day('2025-10-20'), dueDate });
    const monthly = payment({ id: 'monthly', firstPaymentDate: day('2026-10-03') });
    const list = [monthly, yearly('later', day('2027-02-01')), yearly('ended', null)];
    expect(nextYearlyPayment(list)?.id).toBe('later');
    expect(nextYearlyPayment([...list, yearly('sooner', day('2026-10-20'))])?.id).toBe('sooner');
    expect(nextYearlyPayment([monthly])).toBeNull();
  });

  it('gives the share of pay only when money goes out and there is pay', () => {
    expect(shareOfPay(-2010.69, 3600)).toBe(56);
    expect(shareOfPay(-100, 0)).toBeNull();
    expect(shareOfPay(50, 3600)).toBeNull();
  });
});
