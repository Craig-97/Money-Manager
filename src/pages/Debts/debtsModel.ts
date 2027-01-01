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
export const STRATEGIES: Record<PayoffStrategy, { short: string; label: string; blurb: string }> = {
  avalanche: {
    short: 'Avalanche',
    label: 'Highest rate first',
    blurb:
      'When a debt is cleared, its payment moves to the one with the highest rate. You pay the least interest.'
  },
  snowball: {
    short: 'Snowball',
    label: 'Smallest first',
    blurb:
      'When a debt is cleared, its payment moves to the smallest balance. You clear debts sooner, which keeps you going.'
  },
  keep: {
    short: 'Keep as is',
    label: 'Keep as is',
    blurb:
      'Each debt keeps its own payment. When one is cleared, that money goes back into your free to spend.'
  }
};

export const STRATEGY_OPTIONS = (['avalanche', 'snowball', 'keep'] as const).map(value => ({
  value,
  label: STRATEGIES[value].short
}));

// What extra a month the plan can try
export const EXTRA_CHOICES = [0, 50, 100, 200] as const;

export const extraLabel = (extra: number) =>
  extra ? `+${formatMoney(extra, { whole: true })}` : 'Nothing extra';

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
  interest: number;
  // "£308 less than now"
  saved: string;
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

  return {
    base,
    plan,
    baseFreeBy: clearedText(base.months, today),
    freeBy: clearedText(plan.months, today),
    ...comparedToNow(base, plan),
    interest: plan.interest,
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

/* The chart's words: where it starts, where the slower line ends, and the whole thing read out */
export const chartText = (figures: PlanFigures, { today, left }: { today: Date; left: number }) => {
  const { base, plan } = figures;
  const longest = Math.max(base.series.length, plan.series.length) - 1;
  return {
    start: `${formatMonthYear(today)} · ${formatMoney(left, { whole: true })}`,
    end: formatMonthYear(monthFromNow(today, longest)),
    label:
      plan.months === null
        ? `What's left stays above nothing for as far as the chart goes`
        : `What's left falls from ${formatMoney(left, { whole: true })} to nothing by ${figures.freeBy}, against ${figures.baseFreeBy} as you are now`
  };
};

/* The mobile hero's chips: the biggest balances first, named by their first word */
export const biggestDebts = (debts: readonly DebtPayment[]) =>
  debts
    .toSorted((a, b) => b.debt.balance - a.debt.balance)
    .slice(0, 3)
    .map(debt => ({ id: debt.id, label: debt.name.split(' ')[0], balance: debt.debt.balance }));
