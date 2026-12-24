import { describe, expect, it } from 'vitest';
import { OneOffPaymentInput } from '~/graphql/generated';
import { INITIAL_VALUES, paymentProblem, summariseFirstCycle } from './setupModel';
import { TODAY } from '~/test/dates';

// Today is Fri 2 Oct 2026, paid on the last working day, so the first cycle ends Fri 30 Oct
const firstCycle = (oneOffs: Pick<OneOffPaymentInput, 'name' | 'amount' | 'dueDate' | 'type'>[]) =>
  summariseFirstCycle(
    {
      ...INITIAL_VALUES,
      balance: '1000',
      oneOffs: oneOffs.map(input => ({
        id: input.name,
        input: { category: 'GENERAL', ...input }
      }))
    },
    { holidays: new Set(), today: TODAY }
  );

describe('the first cycle', () => {
  it('takes one-offs after payday off free to spend, as the dashboard will', () => {
    const result = firstCycle([
      { name: 'Birthday', amount: 75, dueDate: '2026-10-20', type: 'EXPENSE' },
      { name: 'Gift', amount: 100, dueDate: '2026-11-20', type: 'EXPENSE' }
    ]);

    expect(result.freeToSpend).toBe(825);
    expect(result.goingOut).toBe(175);
    expect(result.oneOffsCounted).toBe(2);
    expect(result.oneOffsDueCount).toBe(1);
  });

  it('leaves out money coming in after payday', () => {
    const result = firstCycle([
      { name: 'Bonus', amount: 300, dueDate: '2026-11-20', type: 'INCOME' }
    ]);

    expect(result.freeToSpend).toBe(1000);
    expect(result.oneOffsCounted).toBe(0);
    expect(result.oneOffsLaterCount).toBe(1);
  });

  it('doesn’t take a date gone by for one after payday', () => {
    const result = firstCycle([
      { name: 'Old', amount: 20, dueDate: '2026-10-01', type: 'EXPENSE' }
    ]);

    expect(result.oneOffsDueCount).toBe(0);
    expect(result.oneOffsLaterCount).toBe(0);
  });
});

describe('payment names', () => {
  const input = { name: 'Gym', amount: 20, type: 'EXPENSE', category: 'GENERAL' } as const;
  const values = {
    ...INITIAL_VALUES,
    regulars: [
      {
        id: 'gym',
        preset: null,
        input: { ...input, frequency: 'MONTHLY', firstPaymentDate: '2026-10-05' } as const
      }
    ],
    oneOffs: [{ id: 'day-pass', input: { ...input, name: 'Day pass', dueDate: '2026-10-05' } }]
  };

  it('stops two recurring payments sharing one, whatever the case', () => {
    expect(paymentProblem(values, { name: 'gym', oneOff: false })).toMatch(/already used/);
    expect(paymentProblem(values, { name: 'gym', id: 'gym', oneOff: false })).toBeUndefined();
  });

  it('lets one-offs share one with each other and with a recurring payment', () => {
    expect(paymentProblem(values, { name: 'Gym', oneOff: true })).toBeUndefined();
    expect(paymentProblem(values, { name: 'Day pass', oneOff: true })).toBeUndefined();
    expect(paymentProblem(values, { name: 'Day pass', oneOff: false })).toBeUndefined();
  });
});
