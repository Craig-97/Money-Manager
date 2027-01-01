import { describe, expect, it } from 'vitest';
import { usualMonth } from './spending';
import { cycle, cyclesOf, paid, recurring } from '~/test/payCycles';

const whole = (start: string, payments: ReturnType<typeof paid>[]) =>
  cycle(start, { end: start.replace(/\d\d$/, '28'), payments });

describe('usualMonth', () => {
  it('is what’s spent, plus savings that don’t count, less money in', () => {
    const cycles = cyclesOf([
      cycle('2027-03-01', { payments: [paid('2027-03-02', { amount: 999 })] }),
      whole('2027-02-01', [
        recurring('2027-02-04', { amount: 600 }),
        paid('2027-02-06', { amount: 100 }),
        recurring('2027-02-05', { name: 'ISA', amount: 50, paysInto: 'isa' }),
        paid('2027-02-20', { type: 'INCOME', amount: 36 })
      ]),
      whole('2027-01-01', [recurring('2027-01-04', { amount: 600 })])
    ]);
    expect(usualMonth(cycles, { perMonth: 1 })).toEqual({
      spent: 650,
      putAside: 25,
      moneyIn: 18,
      amount: 657,
      cycles: 2
    });
  });

  it('leaves out yearly payments, moves between accounts that count and kept-out ones', () => {
    const cycles = cyclesOf([
      cycle('2027-03-01'),
      whole('2027-02-01', [
        recurring('2027-02-10', { amount: 95, frequency: 'ANNUALLY' }),
        recurring('2027-02-11', { amount: 70, frequency: 'ANNUALLY', paysInto: 'isa' }),
        recurring('2027-02-12', { amount: 300, paysInto: 'joint' }),
        recurring('2027-02-13', { amount: 20, account: 'work', keptOut: true }),
        paid('2027-02-14', { amount: null }),
        // A spending account that doesn't count is out of free to spend too
        recurring('2027-02-15', { amount: 40, paysInto: 'work' })
      ])
    ]);
    expect(usualMonth(cycles, { perMonth: 1 })).toMatchObject({
      spent: 0,
      putAside: 40,
      amount: 40
    });
  });

  it('scales a cycle to a month, even from before pay changed', () => {
    const cycles = cyclesOf([
      cycle('2027-02-08'),
      cycle('2027-02-01', { end: '2027-02-07', payments: [paid('2027-02-02', { amount: 120 })] })
    ]);
    expect(usualMonth(cycles, { perMonth: 52 / 12 })?.amount).toBe(520);
    // Pay is monthly now, and that week still was one
    expect(usualMonth(cycles, { perMonth: 1 })?.amount).toBeCloseTo(521.43);
  });

  it.each([
    { moved: 'earlier', start: '2027-01-29', end: '2027-02-18', next: '2027-02-19' },
    { moved: 'later', start: '2027-03-26', end: '2027-05-06', next: '2027-05-07' }
  ])(
    'is the usual cycle as it is for monthly pay, though a payday was moved a week $moved',
    ({ start, end, next }) => {
      const cycles = cyclesOf([
        cycle(next),
        cycle(start, { end, payments: [recurring(start, { amount: 600 })] })
      ]);
      expect(usualMonth(cycles, { perMonth: 1 })?.amount).toBe(600);
    }
  );

  it('goes by its days for a cycle from before pay changed from fortnightly', () => {
    const cycles = cyclesOf([
      cycle('2027-02-16'),
      // Fifteen days, as a bank holiday moved its payday
      cycle('2027-02-01', { end: '2027-02-15', payments: [paid('2027-02-02', { amount: 300 })] })
    ]);
    expect(usualMonth(cycles, { perMonth: 1 })?.amount).toBeCloseTo(608.33);
  });

  it('is the usual cycle as it is for monthly pay, though bank holidays made it longer', () => {
    // Paid on the last Friday, which was Christmas Day, so a day early
    const cycles = cyclesOf([
      cycle('2027-01-29'),
      cycle('2026-12-24', {
        end: '2027-01-28',
        payments: [recurring('2027-01-04', { amount: 2500 })]
      })
    ]);
    expect(usualMonth(cycles, { perMonth: 1 })?.amount).toBe(2500);
  });

  it('isn’t known before there’s a whole cycle', () => {
    const cycles = cyclesOf([
      cycle('2027-03-01'),
      cycle('2027-02-01', { end: '2027-02-28', recordedFrom: '2027-02-10' })
    ]);
    expect(usualMonth(cycles, { perMonth: 1 })).toBeNull();
  });
});
