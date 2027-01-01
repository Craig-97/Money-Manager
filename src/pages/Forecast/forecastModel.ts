import {
  addDays,
  formatMonthYear,
  formatShortDay,
  formatShortMonth,
  PaydayConfig,
  toIsoDate
} from '~/lib/dates';
import { amountsDue, monthFromNow } from '~/lib/debts';
import { formatMoney, MINUS, plural, roundPence } from '~/lib/format';
import { BankHolidays, getPaydayDates, getPaydays, PayCycle } from '~/lib/payday';
import {
  datesDue,
  isRecurring,
  isYearly,
  occurrencesBetween,
  Payment,
  signed
} from '~/lib/payments';
import { UsualMonth } from '~/lib/spending';

// A year ahead, which the cards give, and the two years the table lists
export const YEAR = 12;
export const TABLE_MONTHS = 24;

/* "+£2,600" or "−£400" */
export const signedMoney = (amount: number, options?: { whole?: boolean }) =>
  (amount < 0 ? MINUS : '+') + formatMoney(amount, options);

const roundUp500 = (amount: number) => Math.ceil(amount / 500) * 500;

/* A starting spend when the usual one isn't known: the recurring total rounded up to the next £500 */
export const defaultSpend = (recurring: number) => Math.max(500, roundUp500(recurring));

/* What the usual spend is made of, or where the forecast starts without one */
export const usualText = (usual: UsualMonth | null, { isRead }: { isRead: boolean }) => {
  if (!usual) {
    const why = isRead
      ? 'until there’s a full pay cycle to go on'
      : 'as your past payments couldn’t be read';
    return `Starts from your recurring payments, rounded up, ${why}.`;
  }
  const { spent, putAside, moneyIn, cycles } = usual;
  const parts = [
    `${formatMoney(spent)} spent`,
    putAside ? `plus ${formatMoney(putAside)} into savings` : null,
    moneyIn ? `less ${formatMoney(moneyIn)} in` : null
  ].filter(Boolean);
  const over =
    cycles > 1
      ? `the average of your last ${plural(cycles, 'pay cycle')}`
      : 'from your last pay cycle';
  return `Usual is ${parts.join(', ')}: ${over}.`;
};

/*
 * The top of the spend slider: twice the income, so spending more than comes in can be tried
 * too, and never short of the recurring total or what's been typed
 */
export const spendLimit = ({
  income,
  recurring,
  spend
}: {
  income: number;
  recurring: number;
  spend: number;
}) => Math.max(1000, roundUp500(income * 2), roundUp500(recurring), roundUp500(spend));

// What a month's spend can be set to without typing it
export type SpendChoice = 'usual' | 'recurring' | 'income';

// A quarterly, 6-monthly or yearly payment on one of its dates
export interface YearlyPayment {
  name: string;
  // Negative for money out
  amount: number;
}

export interface ForecastPayday {
  date: Date;
  // The day the rule gives, before any bank holiday. None for the last payday of an old schedule.
  nominal: Date | undefined;
  // Moved by a bank holiday (weekends alone don't count) or by the user, from this date
  movedFrom: Date | null;
  movedBy: 'bank holiday' | 'you' | null;
}

export interface ForecastMonth {
  // Its first day
  month: Date;
  // The month's payday, which its balance is the day before. Null in a month without one.
  payday: ForecastPayday | null;
  // What goes out, or comes in, between the payday before and this one
  yearly: YearlyPayment[];
}

interface MonthsInput {
  today: Date;
  cycle: PayCycle;
  payday: PaydayConfig;
  holidays: BankHolidays;
  // The ones that change what's free to spend
  payments: readonly Payment[];
}

/* The paydays still to come, as far as the forecast goes */
const comingPaydays = ({ cycle, payday, holidays }: MonthsInput): ForecastPayday[] => {
  const from = monthFromNow(cycle.end, 0);
  const range = { from, to: monthFromNow(from, TABLE_MONTHS + 2) };
  const paydays = getPaydayDates(payday, { ...range, holidays });
  const nominal = getPaydays(
    { ...payday, overrides: [], scheduleChange: null },
    { ...range, holidays: new Set() }
  );
  // A changed schedule leaves out its earlier paydays, so the two lists line up from their ends. The
  // first is then the old schedule's last payday, which this schedule has no date for.
  const leftOut = nominal.length - paydays.length;
  return paydays
    .map(({ date, usual }, index) => {
      const rule = payday.scheduleChange && !index ? undefined : nominal[index + leftOut];
      const heldBack = rule && toIsoDate(rule) !== toIsoDate(date) ? rule : null;
      const movedFrom = usual ?? heldBack;
      const movedBy = movedFrom ? ('bank holiday' as const) : null;
      return { date, nominal: rule, movedFrom, movedBy: usual ? ('you' as const) : movedBy };
    })
    .filter(({ date }) => date >= cycle.end);
};

/*
 * The month a monthly payday is for. Pay for the 1st that lands on a weekend arrives at the end of
 * the month before.
 */
const monthPaid = ({ date, nominal }: ForecastPayday, { type, dayOfMonth }: PaydayConfig) => {
  const day = nominal ?? date;
  const isEarly = type === 'SET_DAY' && !!dayOfMonth && day.getDate() > dayOfMonth;
  return monthFromNow(day, isEarly ? 1 : 0);
};

/*
 * The months ahead, from the one the next payday is in to two years on. What's free to spend now runs
 * up to that payday, so nothing's added before it. Monthly pay has a payday for each month. Weekly pay
 * has the one closest to a whole number of months on, and pay that's months apart can have none.
 */
const monthsAhead = (input: MonthsInput): Omit<ForecastMonth, 'yearly'>[] => {
  const { payday, cycle } = input;
  const paydays = comingPaydays(input);
  const isMonthly = payday.frequency === 'MONTHLY';
  const first = isMonthly ? monthPaid(paydays[0], payday) : monthFromNow(cycle.end, 0);

  return Array.from({ length: TABLE_MONTHS + 1 }, (_, index) => {
    const month = monthFromNow(first, index);
    if (isMonthly) return { month, payday: paydays[index] };
    const wanted = cycle.end.getDate();
    const closest = paydays
      .filter(({ date }) => date >= month && date < monthFromNow(month, 1))
      .toSorted(
        (a, b) => Math.abs(a.date.getDate() - wanted) - Math.abs(b.date.getDate() - wanted)
      );
    return { month, payday: closest[0] ?? null };
  });
};

/* Every date a quarterly, 6-monthly or yearly payment falls on after the next payday, in order */
const yearlyDates = (
  payments: readonly Payment[],
  { cycle, today, to }: { cycle: PayCycle; today: Date; to: Date }
) =>
  payments
    .filter(isRecurring)
    .filter(payment => isYearly(payment.frequency) && payment.dueDate)
    .flatMap(payment => {
      // Already taken off free to spend, though what they take off a debt still counts
      const before = datesDue(payment, cycle);
      // One paid early has moved on to a later date
      const from = payment.dueDate! > cycle.end ? payment.dueDate! : cycle.end;
      const dates = [...before, ...occurrencesBetween(payment, { from, to })];
      const amounts = amountsDue(payment, { dates, today });
      return dates
        .map((date, index) => ({
          date,
          name: payment.name,
          amount: signed(amounts[index], payment.type)
        }))
        .slice(before.length);
    })
    .filter(({ amount }) => amount)
    .sort((a, b) => a.date.getTime() - b.date.getTime());

/*
 * The months ahead, each with the quarterly and yearly payments its balance is the first to have
 * taken off. One due on a payday comes off after it.
 */
export const forecastMonths = (input: MonthsInput): ForecastMonth[] => {
  const months = monthsAhead(input);
  // The day each month's balance runs up to: its payday, or its end without one
  const ends = months.map(({ month, payday }) => payday?.date ?? monthFromNow(month, 1));
  const dates = yearlyDates(input.payments, { ...input, to: addDays(ends.at(-1)!, -1) });
  return months.map((month, index) => ({
    ...month,
    yearly: dates
      .filter(({ date }) => date < ends[index] && (!index || date >= ends[index - 1]))
      .map(({ name, amount }) => ({ name, amount }))
  }));
};

interface ProjectionInput {
  // What's free to spend now: the projection's starting point
  start: number;
  income: number;
  spend: number;
  recurring: number;
}

/* The balance before each month's payday at a monthly spend, against recurring payments alone */
export const project = (
  months: readonly ForecastMonth[],
  { start, income, spend, recurring }: ProjectionInput
) => {
  const net = roundPence(income - spend);
  let taken = 0;
  const yearly = months.map(month => {
    taken = roundPence(month.yearly.reduce((total, { amount }) => total + amount, taken));
    return taken;
  });
  const balances = (each: number) =>
    yearly.map((amount, index) => roundPence(start + each * index + amount));
  const atSpend = balances(net);

  return {
    // Left over each month, before quarterly and yearly payments
    net,
    atSpend,
    recurringOnly: balances(income - recurring),
    inAYear: atSpend[YEAR],
    // What they come to over the year. Negative for money out.
    yearly: yearly[YEAR],
    savedInAYear: roundPence(atSpend[YEAR] - start)
  };
};

export type Projection = ReturnType<typeof project>;

export const movedTitle = ({ movedFrom, movedBy }: ForecastPayday) =>
  movedFrom
    ? `Moved from ${formatShortDay(movedFrom)} ${movedBy === 'you' ? 'by you' : '(bank holiday)'}`
    : '';

/*
 * The balance ahead for the chart, with the months along the bottom: seven of them, or five on a
 * phone.
 */
export const balanceChart = (
  { months, projection }: { months: readonly ForecastMonth[]; projection: Projection },
  { last, compact }: { last: number; compact: boolean }
) => {
  const shown = months.slice(0, last + 1);
  const every = last / (compact ? 4 : 6);
  return {
    atSpend: projection.atSpend.slice(0, last + 1),
    recurringOnly: projection.recurringOnly.slice(0, last + 1),
    marks: shown.flatMap(({ yearly }, point) =>
      yearly.length
        ? [
            {
              point,
              notes: yearly.map(({ name, amount }) => ({ text: name, figure: signedMoney(amount) }))
            }
          ]
        : []
    ),
    titleOf: (point: number) => (point ? formatMonthYear(months[point].month) : 'Now'),
    ticks: shown.flatMap(({ month }, point) =>
      point % every
        ? []
        : [
            {
              point,
              // "Jan", and "Jan ’28" a year or two on
              label:
                formatShortMonth(month) +
                (point && !(point % YEAR) ? ` ’${String(month.getFullYear()).slice(2)}` : ''),
              atEnd: point === last
            }
          ]
    )
  };
};
