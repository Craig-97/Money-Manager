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

  it('goes by the day a weekend or bank holiday moves a payment to', () => {
    const holiday: DateMove = { rule: 'NEXT', holidays: new Set(['2026-10-05']) };
    const before: DateMove = { rule: 'BEFORE', holidays: NO_HOLIDAYS };
    const { items } = week(
      // Saturday 3 October, past a bank holiday Monday
      payment({
        id: 'after',
        firstPaymentDate: day('2026-10-03'),
        dueDate: day('2026-10-06'),
        move: holiday
      }),
      // Saturday 10 October goes out on the Friday, seven days off
      payment({
        id: 'before',
        firstPaymentDate: day('2026-10-10'),
        dueDate: day('2026-10-09'),
        move: before
      }),
      // Overdue from Saturday 26 September, and every Saturday since
      payment({
        id: 'weekly',
        frequency: 'WEEKLY',
        firstPaymentDate: day('2026-09-26'),
        dueDate: day('2026-09-28'),
        move: NEXT_WORKING_DAY
      })
    );
    expect(items.map(item => [item.payment.id, item.date])).toEqual([
      ['weekly', day('2026-10-05')],
      ['after', day('2026-10-06')]
    ]);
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
    expect(items.map(item => item.amount)).toEqual([40]);
  });

  it('leaves out a date once an earlier one clears the debt', () => {
    const { items } = week(
      payment({
        id: 'card',
        amount: 150,
        frequency: 'WEEKLY',
        firstPaymentDate: day('2026-09-28'),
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
    expect(items.map(item => item.amount)).toEqual([]);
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

  it('leaves out kept-out accounts and dates after the last one, and keeps to the pence', () => {
    const yearly = (id: string, overrides: Partial<RecurringPayment> = {}) =>
      payment({
        id,
        amount: 0.1,
        frequency: 'ANNUALLY',
        firstPaymentDate: day('2026-12-10'),
        ...overrides
      });
    expect(
      biggestMonthAhead(
        [
          yearly('One'),
          yearly('Two', { amount: 0.2 }),
          yearly('Away', { amount: 900, keptOut: 'Holiday pot' }),
          payment({
            id: 'Ends',
            amount: 0.15,
            firstPaymentDate: day('2026-10-10'),
            lastPaymentDate: day('2026-11-10')
          })
        ],
        TODAY
      )
    ).toEqual({ month: day('2026-12-01'), amount: 0.3, yearly: ['One', 'Two'] });
  });

  it('gives this month, not the same one next year, while its yearly payment is still to come', () => {
    const rentPaid = payment({
      id: 'Rent',
      amount: 600,
      firstPaymentDate: day('2026-10-01'),
      dueDate: day('2026-11-01')
    });
    const insurance = payment({
      id: 'Insurance',
      amount: 612,
      frequency: 'ANNUALLY',
      firstPaymentDate: day('2026-10-24')
    });
    const thisMonth = { month: day('2026-10-01'), amount: 612 };
    expect(biggestMonthAhead([rentPaid, insurance], TODAY)).toMatchObject(thisMonth);

    // A small one that has already gone out doesn't change that
    const paidThisMonth = payment({
      id: 'Domain name',
      amount: 10,
      frequency: 'ANNUALLY',
      firstPaymentDate: day('2026-10-01'),
      dueDate: day('2027-10-01')
    });
    expect(biggestMonthAhead([rentPaid, insurance, paidThisMonth], TODAY)).toMatchObject(thisMonth);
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
