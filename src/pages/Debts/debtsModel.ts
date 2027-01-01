import { formatMonthYear } from '~/lib/dates';
import {
  clearedText,
  comparedToNow,
  DebtPayment,
  debtTotals,
  monthFromNow,
  Payoff,
  payoffOrder,
  PayoffStrategy,
  simulatePayoff
} from '~/lib/debts';
import { formatMoney } from '~/lib/format';

/* The payoff plan's choices: what happens to a cleared debt's payment */
export const STRATEGIES: Record<PayoffStrategy, { label: string; blurb: string }> = {
  avalanche: { label: 'Highest rate', blurb: 'You pay the least interest.' },
  snowball: {
    label: 'Smallest first',
    blurb: 'You clear debts sooner, which keeps you going.'
  },
  keep: {
    label: 'Keep as is',
    blurb:
      'Each debt keeps its own payment. When one is cleared, that money goes back into your free to spend.'
  }
};

export const STRATEGY_OPTIONS = (['avalanche', 'snowball', 'keep'] as const).map(value => ({
  value,
  label: STRATEGIES[value].label
}));

// What extra a month the plan can try
export const EXTRA_OPTIONS = [0, 50, 100, 200].map(extra => ({
  value: String(extra),
  label: extra ? `+${formatMoney(extra, { whole: true })}` : 'Nothing extra'
}));

export type DebtSort = 'rate' | 'left' | 'least' | 'soonest' | 'name';

export const DEBT_SORTS: { value: DebtSort; label: string }[] = [
  { value: 'rate', label: 'Highest rate' },
  { value: 'left', label: 'Most left' },
  { value: 'least', label: 'Least left' },
  { value: 'soonest', label: 'Cleared soonest' },
  { value: 'name', label: 'Name' }
];

export const sortLabelOf = (sort: DebtSort) => DEBT_SORTS.find(s => s.value === sort)!.label;

// When a debt clears, for sorting: one that never does at its payment goes last
const clearedOrder = (id: string, clearedIn: Payoff['clearedIn']) =>
  clearedIn[id] ?? Number.POSITIVE_INFINITY;

/* The debts in the chosen order; ties go by name */
export const sortDebts = (
  debts: readonly DebtPayment[],
  { sort, clearedIn }: { sort: DebtSort; clearedIn: Record<string, number | null> }
) => {
  const by: Record<DebtSort, (a: DebtPayment, b: DebtPayment) => number> = {
    rate: (a, b) => b.debt.apr - a.debt.apr,
    left: (a, b) => b.debt.balance - a.debt.balance,
    least: (a, b) => a.debt.balance - b.debt.balance,
    soonest: (a, b) => clearedOrder(a.id, clearedIn) - clearedOrder(b.id, clearedIn),
    name: () => 0
  };
  return debts.toSorted((a, b) => by[sort](a, b) || a.name.localeCompare(b.name));
};

interface PlanFigures {
  // As things are: each debt keeps its payment and nothing extra is paid
  base: Payoff;
  plan: Payoff;
  baseFreeBy: string;
  freeBy: string;
  // "11 months sooner", "Same as now"
  sooner: string;
  // Null when a debt with interest never clears, so there's no total
  interest: number | null;
  // "£308 less than now", or null when either has no total
  saved: string | null;
  monthly: number;
  monthlySub: string;
  // Each debt in the order the plan clears them, with when
  order: { id: string; name: string; when: string }[];
  // Where the extra goes when it's applied: the first debt the strategy pays, with something left
  target: DebtPayment | null;
}

/* The payoff plan worked out for a strategy and some extra a month, against how things are now */
interface PlanInput {
  strategy: PayoffStrategy;
  extra: number;
  today: Date;
  // As things are, to compare against
  base: Payoff;
}

export const planFigures = (
  debts: readonly DebtPayment[],
  { strategy, extra, today, base }: PlanInput
): PlanFigures => {
  const plan = simulatePayoff(debts, { strategy, extra });
  // Where the money goes first, which isn't always the order they clear in: a small debt can be
  // gone on its own payment before the first one is
  const ids = payoffOrder(debts, strategy);
  const clearing = ids.toSorted(
    (a, b) => clearedOrder(a, plan.clearedIn) - clearedOrder(b, plan.clearedIn)
  );
  const byId = new Map(debts.map(debt => [debt.id, debt]));
  const { monthly } = debtTotals(debts);
  const interestEnds = ({ clearedIn }: Payoff) =>
    debts.every(debt => debt.debt.apr === 0 || clearedIn[debt.id] !== null);
  const { saved, sooner } = comparedToNow(base, plan);

  return {
    base,
    plan,
    baseFreeBy: clearedText(base.months, today),
    freeBy: clearedText(plan.months, today),
    sooner,
    interest: interestEnds(plan) ? plan.interest : null,
    saved: interestEnds(plan) && interestEnds(base) ? saved : null,
    monthly: monthly + extra,
    monthlySub: extra
      ? `${formatMoney(monthly, { whole: true })} + ${formatMoney(extra, { whole: true })} extra`
      : 'What you pay now',
    order: clearing.map(id => ({
      id,
      name: byId.get(id)!.name,
      when: clearedText(plan.clearedIn[id], today)
    })),
    target: ids.map(id => byId.get(id)!).find(debt => debt.debt.balance > 0 && debt.dueDate) ?? null
  };
};

// How far the chart goes on past the one plan that clears, or in all when neither does, in months
const PAST_THE_END = 12;
const NEVER_CLEARS = 60;

/*
 * Months evenly along the bottom, from the first to the last, in at most `most` steps. Fewer when
 * rounding to whole months would put the last two too close for their labels.
 */
const spread = (last: number, most: number) => {
  const inSteps = (steps: number) =>
    Array.from({ length: steps + 1 }, (_, i) => Math.round((i * last) / steps));
  const isClear = (months: number[]) =>
    Math.min(months[1], last - months.at(-2)!) / last >= 0.8 / most;
  const options = Array.from({ length: Math.min(last, most) }, (_, i) => inSteps(i + 1));
  return options.findLast(isClear)!;
};

interface ChartInput {
  today: Date;
  compact: boolean;
}

/*
 * What's left each month for the chart, with the months along the bottom and the whole thing in
 * words. Debts that never clear are followed only a little way, as they can grow for years.
 */
export const planChart = (
  { base, plan, ...figures }: PlanFigures,
  { today, compact }: ChartInput
) => {
  const clears = [base.months, plan.months].filter(months => months !== null);
  const shown =
    clears.length === 2
      ? Math.max(...clears)
      : clears.length
        ? clears[0] + PAST_THE_END
        : NEVER_CLEARS;
  const upTo = (series: number[]) => series.slice(0, shown + 1);
  const monthOf = (month: number) => formatMonthYear(monthFromNow(today, month));
  const months = spread(shown, compact ? 3 : 4);
  const left = formatMoney(plan.series[0], { whole: true });

  return {
    base: upTo(base.series),
    plan: upTo(plan.series),
    titleOf: (month: number) => (month ? monthOf(month) : 'Today'),
    ticks: months.map(month => ({
      point: month,
      label: monthOf(month),
      atEnd: month === shown
    })),
    summary:
      plan.months === null
        ? `What's left stays above nothing for as far as the chart goes`
        : `What's left falls from ${left} to nothing by ${figures.freeBy}, against ${figures.baseFreeBy} as you are now`
  };
};
