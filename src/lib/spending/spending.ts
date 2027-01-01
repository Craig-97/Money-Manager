import { AccountKind, PaymentCategory, PaymentType, SpendingQuery } from '~/graphql/generated';
import { addDays, daysBetween, fromApiDate } from '../dates';
import { roundPence } from '../format';
import { isInTotals, isYearly, keptOutOf, PaymentAccount } from '../payments';

type ApiCycle = NonNullable<SpendingQuery['budget']>['payCycles'][number];
type ApiPayment = ApiCycle['payments'][number];
type Account = PaymentAccount & { kind: AccountKind };

/*
 * What a payment does to the page's figures. Only "spent" is spending: the rest are listed, and
 * named under the chart.
 */
export type SpendingKind =
  | 'spent'
  // Moved into an account that's kept apart, such as savings
  | 'saved'
  | 'in'
  // Between spending accounts, or from one kept out of free to spend
  | 'notInTotals'
  // Its amount wasn't kept
  | 'notRecorded';

export interface PaidPayment {
  id: string;
  kind: 'recurring' | 'oneOff';
  name: string;
  category: PaymentCategory;
  type: PaymentType;
  // The day it went out
  date: Date;
  // 0 when it wasn't recorded
  amount: number;
  // Its price today, as what was paid wasn't recorded
  estimated: boolean;
  // Paid on top of a debt's usual payments
  overpayment: boolean;
  // Quarterly, 6-monthly or yearly, which the app never averages into a month
  yearly: boolean;
  frequency: ApiPayment['frequency'];
  iconUrl: string | null;
  // The account it used when that's kept out of free to spend, by name while it's still there
  keptOut: string | null;
  // The account it moved money into, while that's still there
  into: { name: string; counts: boolean } | null;
  counts: SpendingKind;
}

/* One pay cycle, its first and last day included */
export interface SpendingCycle {
  start: Date;
  // The day before payday, still to come for the current one
  end: Date;
  current: boolean;
  // The first payment there is, when history starts partway through this cycle. Only part of a
  // cycle, so it's never compared or averaged.
  recordedFrom: Date | null;
  // Newest first
  payments: PaidPayment[];
}

const toPaidPayment = (api: ApiPayment, accounts: readonly Account[]): PaidPayment => {
  const into = accounts.find(account => account.id === api.paysInto);
  const payment = {
    id: api.id,
    kind: api.recurringPaymentId ? ('recurring' as const) : ('oneOff' as const),
    name: api.name,
    category: api.category,
    type: api.type,
    date: fromApiDate(api.date)!,
    amount: api.amount ?? 0,
    estimated: api.estimated,
    overpayment: api.kind === 'OVERPAYMENT',
    yearly: api.frequency !== null && isYearly(api.frequency),
    frequency: api.frequency,
    iconUrl: api.iconUrl,
    keptOut: keptOutOf(api, accounts) ?? (api.keptOut ? 'A deleted account' : null),
    into: into ? { name: into.name, counts: into.counts } : null
  };
  const counts = (): SpendingKind => {
    if (api.amount === null) return 'notRecorded';
    if (!isInTotals(payment) || into?.kind === 'SPENDING') return 'notInTotals';
    // An account deleted since was most likely savings, and the money wasn't spent either way
    if (api.paysInto) return 'saved';
    return payment.type === 'INCOME' ? 'in' : 'spent';
  };
  return { ...payment, counts: counts() };
};

/* The API's pay cycles, oldest first. `payday` is the next one, which the current cycle runs up to. */
export const toCycles = (
  payCycles: readonly ApiCycle[],
  { accounts, payday }: { accounts: readonly Account[]; payday: Date }
): SpendingCycle[] =>
  payCycles
    .map(cycle => ({
      start: fromApiDate(cycle.start)!,
      end: fromApiDate(cycle.end) ?? addDays(payday, -1),
      current: cycle.end === null,
      recordedFrom: fromApiDate(cycle.recordedFrom),
      payments: cycle.payments.map(payment => toPaidPayment(payment, accounts))
    }))
    .toReversed();

export const sum = (payments: readonly PaidPayment[]) =>
  roundPence(payments.reduce((total, payment) => total + payment.amount, 0));

export const spentIn = (payments: readonly PaidPayment[]) =>
  payments.filter(payment => payment.counts === 'spent');

// Yearly payments are never averaged in
export const withoutYearly = (payments: readonly PaidPayment[]) =>
  sum(spentIn(payments).filter(payment => !payment.yearly));

// How many cycles the chart shows, and the usual one averages
export const RECENT_CYCLES = 6;

// The last few finished cycles there's a full record of
const wholeCycles = (cycles: readonly SpendingCycle[]) =>
  cycles.filter(cycle => !cycle.current && !cycle.recordedFrom).slice(-RECENT_CYCLES);

/* What a cycle usually comes to: the average of the last few whole ones, or null before there's one */
export const usualCycle = (cycles: readonly SpendingCycle[]) => {
  const whole = wholeCycles(cycles).map(cycle => withoutYearly(cycle.payments));
  return whole.length
    ? roundPence(whole.reduce((total, spent) => total + spent, 0) / whole.length)
    : null;
};

// Money put into an account that's kept apart leaves free to spend, whichever kind of account it is
const isPutAside = ({ counts, into, keptOut }: PaidPayment) =>
  counts === 'saved' || (counts === 'notInTotals' && !keptOut && into !== null && !into.counts);

// Days in a month on average, and how far from its usual length a cycle can be
const MONTH_DAYS = 365 / 12;
const DAYS_EITHER_WAY = 5;

/*
 * How many months a cycle is. A weekend or a long month doesn't change that, but it goes by its days
 * when it's from before pay changed to another frequency.
 */
const monthsIn = ({ start, end }: SpendingCycle, perMonth: number) => {
  const days = daysBetween(start, end) + 1;
  return Math.abs(days - MONTH_DAYS / perMonth) <= DAYS_EITHER_WAY
    ? 1 / perMonth
    : days / MONTH_DAYS;
};

/*
 * What usually leaves free to spend in a month: a usual cycle's spending, plus what's put aside, less
 * money in. Yearly payments stay out, as in the usual cycle. Null before there's a whole cycle.
 */
export const usualMonth = (
  cycles: readonly SpendingCycle[],
  // How many pay cycles there are in a month, on average
  { perMonth }: { perMonth: number }
) => {
  const whole = wholeCycles(cycles);
  if (!whole.length) return null;
  const months = whole.reduce((total, cycle) => total + monthsIn(cycle, perMonth), 0);
  const payments = whole.flatMap(cycle => cycle.payments).filter(payment => !payment.yearly);
  const aMonth = (counted: (payment: PaidPayment) => boolean) =>
    roundPence(sum(payments.filter(counted)) / months);
  const spent = aMonth(payment => payment.counts === 'spent');
  const putAside = aMonth(isPutAside);
  const moneyIn = aMonth(payment => payment.counts === 'in');
  return {
    amount: Math.max(0, roundPence(spent + putAside - moneyIn)),
    spent,
    putAside,
    moneyIn,
    // How many cycles it averages
    cycles: whole.length
  };
};

export type UsualMonth = NonNullable<ReturnType<typeof usualMonth>>;
