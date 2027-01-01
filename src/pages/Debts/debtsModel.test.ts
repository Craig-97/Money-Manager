import { describe, expect, it } from 'vitest';
import { Payoff } from '~/lib/debts';
import { planChart, planFigures } from './debtsModel';

const today = new Date(2027, 0, 1);

// A payoff that clears in a number of months
const payoff = (months: number): Payoff => ({
  months,
  interest: 0,
  clearedIn: {},
  series: Array.from({ length: months + 1 }, (_, i) => months - i)
});

const ticksFor = (months: number, compact = false) => {
  const base = payoff(months);
  const figures = planFigures([], { strategy: 'keep', extra: 0, today, base });
  return planChart({ ...figures, plan: base }, { today, compact }).ticks.map(tick => tick.point);
};

describe('planChart', () => {
  it('spreads at most five months along the bottom, four on a phone, from first to last', () => {
    expect(ticksFor(1)).toEqual([0, 1]);
    expect(ticksFor(8)).toEqual([0, 2, 4, 6, 8]);
    expect(ticksFor(31)).toEqual([0, 8, 16, 23, 31]);
    expect(ticksFor(31, true)).toEqual([0, 10, 21, 31]);
  });

  it('drops a month rather than let the last two meet', () => {
    expect(ticksFor(6)).toEqual([0, 2, 4, 6]);
    expect(ticksFor(4, true)).toEqual([0, 2, 4]);
  });
});
