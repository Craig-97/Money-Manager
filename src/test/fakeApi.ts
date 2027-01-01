import { Observable } from 'rxjs';
import { ApolloLink } from '@apollo/client';
import {
  buildSchema,
  execute,
  ExecutionResult,
  GraphQLError,
  GraphQLObjectType,
  parse
} from 'graphql';
import { NonWorkingDay, NoteRepeat, ThemePreference } from '~/graphql/generated';
import { addDays, daysBetween, fromApiDate, startOfToday, toIsoDate } from '~/lib/dates';
import {
  goesOutOn,
  MAX_MOVE_DAYS,
  nextOccurrence,
  occurrencesBetween,
  Schedule
} from '~/lib/payments';
import { apiDate, apiDateFromToday } from './dates';
import { typeDefs } from './schema';

// Shapes as the API returns them: dates are epoch milliseconds in a string

export type FakeRecordKind = 'PAID' | 'SKIPPED' | 'OVERPAYMENT' | 'BALANCE_SET';

// A payment record, as the API keeps them
export interface FakeRecord {
  id: string;
  kind: FakeRecordKind;
  dates: string[];
  balanceChange: number;
  debt: { interest: number; reduction: number; balanceAfter: number } | null;
  // What it added to the account the payment moves money into
  transfer?: { account: string; amount: number } | null;
  // The account balanceChange went on; left out, the one pay lands in
  account?: string | null;
  open: boolean;
  createdAt: string;
}

export interface FakeDebt {
  balance: number;
  startingBalance: number | null;
  apr: number;
  balanceUpdatedAt: string | null;
  // Interest built up since the last payment; left out, a period's worth goes on when it's paid
  accrued?: number;
  accruedTo?: string | null;
  // When its fixed or offer rate ends; left out, none
  rateEndsOn?: string | null;
}

export interface FakeRecurringPayment {
  id: string;
  name: string;
  amount: number;
  category: string;
  frequency: string;
  type: 'INCOME' | 'EXPENSE';
  firstPaymentDate: string;
  lastPaymentDate: string | null;
  // Null once it has ended. Left out, it's worked out from the schedule when the fake is made, as
  // the API does when it saves a payment
  nextDueDate?: string | null;
  // Its open pays and skips, oldest first, as the API's thisCycle field
  thisCycle: FakeRecord[];
  // Every record, newest first, as the API's history field
  history?: FakeRecord[];
  renewalDate: string | null;
  // Left out, they follow the usual timing
  dueReminder?: FakeTiming;
  renewalReminder?: FakeTiming;
  debt?: FakeDebt | null;
  // The account it goes out of or into; left out, the one pay lands in
  account?: string | null;
  // Another account it moves money into
  paysInto?: string | null;
  // Its own choice for dates on a weekend or bank holiday; left out, the budget's
  nonWorkingDay?: NonWorkingDay | null;
  // Its logo; left out, the letter
  iconUrl?: string | null;
}

export interface FakeTiming {
  off: boolean;
  days: number | null;
}

export interface FakeOneOffPayment {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  type: 'INCOME' | 'EXPENSE';
  category: string;
  paidAt?: string | null;
  balanceChange?: number | null;
  paidAccount?: string | null;
  // Left out, it follows the usual timing
  dueReminder?: FakeTiming;
  // The account it goes out of or into; left out, the one pay lands in
  account?: string | null;
  // Its logo; left out, the letter
  iconUrl?: string | null;
}

export interface FakeNote {
  id: string;
  body: string;
  color: string;
  createdAt: string;
  updatedAt: string;
  // Left out, a note has no date, reminders or payment
  date?: string | null;
  remind?: number[];
  repeat?: NoteRepeat;
  payment?: string | null;
}

export interface FakeReminderState {
  key: string;
  read: boolean;
  cleared: boolean;
  snoozedUntil: string | null;
}

export interface FakeReminderSettings {
  paymentDays: number;
  renewalDays: number;
  payday: boolean;
}

export interface FakeCalendarFeed {
  token: string | null;
  payments: boolean;
  paydays: boolean;
  renewals: boolean;
  notes: boolean;
  debtFree: boolean;
  showAmounts: boolean;
}

export interface FakePayday {
  id: string;
  frequency: string;
  type: string;
  dayOfMonth?: number | null;
  weekday?: string | null;
  firstPayDate?: string | null;
  bankHolidayRegion?: string | null;
  overrides?: { for: string; date: string }[];
  scheduleChange?: { on: string; lastPayday: string } | null;
}

// An account besides the budget's first one, which is its bankBalance and currentAccount
export interface FakeAccount {
  id: string;
  name: string;
  kind: 'SAVINGS' | 'SPENDING';
  balance: number;
  counts: boolean;
  // Where pay lands, in place of the first account
  paidInto?: boolean;
  interest?: FakeInterest | null;
  purpose: string | null;
  // Its logo; left out, the letter
  iconUrl?: string | null;
  balanceUpdatedAt: string;
  // What moved its balance, newest first, as the API's history field; left out, its opening balance
  history?: FakeAccountChange[];
}

// Something that moved an account's balance, as the API sends it
export interface FakeAccountChange {
  id: string;
  kind: 'OPENING' | 'BALANCE_SET' | 'INTEREST' | 'PAYMENT' | 'MOVE_IN' | 'MOVE_OUT';
  date: string;
  change: number;
  balanceAfter: number;
  name: string | null;
}

// As the API sends it: nextDate in milliseconds
export interface FakeInterest {
  rate: number;
  frequency: 'MONTHLY' | 'QUARTERLY' | 'YEARLY' | 'MATURITY' | null;
  day: number | null;
  nextDate: string | null;
  // Left out, nothing built up yet, and none added to check
  accrued?: number;
  accruedTo?: string | null;
  added?: { date: string; amount: number; balanceAfter: number }[];
}

export interface FakeBudget {
  id: string;
  // The first spending account's balance. The API's bankBalance adds the others that count.
  bankBalance: number;
  // Left out, "Current account", updated today. Pay lands in it unless another account says so.
  currentAccount?: {
    id?: string;
    name?: string;
    purpose?: string | null;
    balanceUpdatedAt?: string;
  };
  // Its other accounts; left out, none
  accounts?: FakeAccount[];
  monthlyIncome: number;
  cycleStartedOn: string | null;
  recurringPayments: FakeRecurringPayment[];
  oneOffPayments: FakeOneOffPayment[];
  notes: FakeNote[];
  payday: FakePayday | null;
  // Left out, the API's defaults
  reminderSettings?: FakeReminderSettings;
  // Left out, payments go out on their own dates: tests' dates are days from today, so they'd
  // move whenever one fell on a weekend. The API starts budgets on NEXT.
  nonWorkingDay?: NonWorkingDay;
  reminderStates?: FakeReminderState[];
  calendarFeed?: FakeCalendarFeed;
  // Its pay cycles, newest first, with what was paid in each. What's been paid since the cycle
  // started is added to them. Left out, just the current cycle.
  payCycles?: FakePayCycle[];
}

// A payment as it was paid on one day, as the API sends it
export interface FakePaidPayment {
  id: string;
  kind: 'PAID' | 'OVERPAYMENT';
  recurringPaymentId: string | null;
  name: string;
  category: string;
  type: 'INCOME' | 'EXPENSE';
  date: string;
  amount: number | null;
  estimated: boolean;
  frequency: string | null;
  iconUrl: string | null;
  account: string | null;
  // Left out, false
  keptOut?: boolean;
  paysInto: string | null;
}

export interface FakePayCycle {
  start: string;
  end: string | null;
  recordedFrom: string | null;
  payments: FakePaidPayment[];
}

export interface FakeUser {
  id: string;
  email: string;
  firstName: string;
  surname: string;
  theme: ThemePreference | null;
  accent: string | null;
  tourSeen: boolean;
}

export interface FakeDb {
  user: FakeUser;
  password: string;
  // null means the user has no linked budget yet (the app redirects to /setup)
  budget: FakeBudget | null;
}

export interface Call {
  operationName: string;
  variables: Record<string, unknown>;
}

const roundPence = (amount: number) => Math.round(amount * 100) / 100;

const schema = buildSchema(typeDefs);

// As the API: a debt's paidOffThisCycle comes from its payment's open pays and overpayments
const debtField = (schema.getType('RecurringPayment') as GraphQLObjectType).getFields().debt;
debtField.resolve = (payment: FakeRecurringPayment) =>
  payment.debt && {
    ...payment.debt,
    paidOffThisCycle: roundPence(
      (payment.history ?? [])
        .filter(record => record.open && (record.kind === 'PAID' || record.kind === 'OVERPAYMENT'))
        .reduce((sum, record) => sum + (record.debt?.reduction ?? 0), 0)
    )
  };

// As the API, for data saved before reminders: the usual timing, nothing done, the feed off
const USUAL_TIMING: FakeTiming = { off: false, days: null };

export const DEFAULT_REMINDER_SETTINGS: FakeReminderSettings = {
  paymentDays: 1,
  renewalDays: 30,
  payday: true
};

export const DEFAULT_CALENDAR_FEED: FakeCalendarFeed = {
  token: null,
  payments: true,
  paydays: true,
  renewals: true,
  notes: true,
  debtFree: false,
  showAmounts: false
};

// Fields the fixtures can leave out, filled in as the API would
type Loose = Record<string, unknown>;

export const CURRENT_ACCOUNT_ID = 'account-current';

const listOrder = (account: { kind: string; paidInto?: boolean }) =>
  account.paidInto ? 0 : account.kind === 'SPENDING' ? 1 : 2;

/* As the API: where pay lands first, then the other spending accounts, then savings */
const accountsOf = (budget: FakeBudget) =>
  [
    {
      id: budget.currentAccount?.id ?? CURRENT_ACCOUNT_ID,
      name: budget.currentAccount?.name ?? 'Current account',
      kind: 'SPENDING' as const,
      balance: budget.bankBalance,
      counts: true,
      paidInto: !(budget.accounts ?? []).some(account => account.paidInto),
      interest: null,
      purpose: budget.currentAccount?.purpose ?? null,
      balanceUpdatedAt: budget.currentAccount?.balanceUpdatedAt ?? new Date().toISOString()
    },
    ...(budget.accounts ?? []).map(account => ({ ...account, paidInto: !!account.paidInto }))
  ].toSorted((a, b) => listOrder(a) - listOrder(b));

/* As the API: the accounts that count, added up */
const countedOf = (budget: FakeBudget) =>
  Math.round(
    accountsOf(budget)
      .filter(account => account.counts)
      .reduce((total, account) => total + account.balance * 100, 0)
  ) / 100;

/* As the API: a paid one-off, or a recurring payment's record, as what was paid on each day */
const paidPayments = (budget: FakeBudget): FakePaidPayment[] => {
  const today = apiDateFromToday(0);
  const dayPaid = (due: string) => (due < today ? due : today);
  const oneOffs = budget.oneOffPayments
    .filter(payment => payment.paidAt)
    .map(payment => ({
      id: `${payment.id}:0`,
      kind: 'PAID' as const,
      recurringPaymentId: null,
      name: payment.name,
      category: payment.category,
      type: payment.type,
      date: dayPaid(payment.dueDate),
      amount: payment.amount,
      estimated: false,
      frequency: null,
      iconUrl: payment.iconUrl ?? null,
      account: payment.paidAccount ?? payment.account ?? null,
      paysInto: null
    }));
  const recurring = budget.recurringPayments.flatMap(payment =>
    (payment.history ?? payment.thisCycle).flatMap(({ kind, ...record }) =>
      record.open && (kind === 'PAID' || kind === 'OVERPAYMENT')
        ? record.dates.map((date, index) => ({
            id: `${record.id}:${index}`,
            kind,
            recurringPaymentId: payment.id,
            name: payment.name,
            category: payment.category,
            type: payment.type,
            date: dayPaid(date),
            amount:
              (Math.abs(record.balanceChange) || payment.amount * record.dates.length) /
              record.dates.length,
            estimated: false,
            frequency: payment.frequency,
            iconUrl: payment.iconUrl ?? null,
            account: record.account ?? payment.account ?? null,
            paysInto: record.transfer?.account ?? payment.paysInto ?? null
          }))
        : []
    )
  );
  return [...oneOffs, ...recurring];
};

/* As the API: what was paid goes in the cycle it went out in */
const payCyclesOf = (budget: FakeBudget): FakePayCycle[] => {
  const paid = paidPayments(budget);
  const byDate = (payments: FakePaidPayment[]) =>
    payments.toSorted((a, b) => b.date.localeCompare(a.date));
  if (!budget.payCycles) {
    const start = budget.cycleStartedOn ?? apiDateFromToday(0);
    const payments = byDate(paid);
    const first = payments.at(-1)?.date ?? null;
    return [{ start, end: null, recordedFrom: first, payments }];
  }
  return budget.payCycles.map(cycle => ({
    ...cycle,
    payments: byDate([
      ...paid.filter(({ date }) => date >= cycle.start && (!cycle.end || date <= cycle.end)),
      ...cycle.payments
    ])
  }));
};

const FIELD_DEFAULTS: Record<string, Record<string, (value: Loose) => unknown>> = {
  OneOffPayment: {
    account: p => p.account ?? null,
    dueReminder: p => p.dueReminder ?? USUAL_TIMING
  },
  RecurringPayment: {
    account: p => p.account ?? null,
    paysInto: p => p.paysInto ?? null,
    nonWorkingDay: p => p.nonWorkingDay ?? null,
    dueReminder: p => p.dueReminder ?? USUAL_TIMING,
    renewalReminder: p => p.renewalReminder ?? USUAL_TIMING
  },
  Note: {
    date: n => n.date ?? null,
    remind: n => n.remind ?? [],
    repeat: n => n.repeat ?? 'NONE',
    payment: n => n.payment ?? null
  },
  AccountInterest: {
    accrued: i => i.accrued ?? 0,
    accruedTo: i => i.accruedTo ?? null,
    added: i => i.added ?? []
  },
  Debt: {
    accrued: d => d.accrued ?? 0,
    accruedTo: d => d.accruedTo ?? null,
    rateEndsOn: d => d.rateEndsOn ?? null
  },
  PaidPayment: { keptOut: p => p.keptOut ?? false },
  Budget: {
    accounts: b => accountsOf(b as unknown as FakeBudget),
    bankBalance: b => countedOf(b as unknown as FakeBudget),
    reminderSettings: a => a.reminderSettings ?? DEFAULT_REMINDER_SETTINGS,
    nonWorkingDay: b => b.nonWorkingDay ?? 'ON_DAY',
    reminderStates: a => a.reminderStates ?? [],
    calendarFeed: a => a.calendarFeed ?? DEFAULT_CALENDAR_FEED,
    payCycles: b => payCyclesOf(b as unknown as FakeBudget)
  }
};
for (const [type, fields] of Object.entries(FIELD_DEFAULTS)) {
  const schemaFields = (schema.getType(type) as GraphQLObjectType).getFields();
  for (const [field, resolve] of Object.entries(fields)) schemaFields[field].resolve = resolve;
}

export const DEFAULT_USER: FakeUser = {
  id: 'user-1',
  email: 'test@example.com',
  firstName: 'Test',
  surname: 'Account',
  theme: null,
  accent: null,
  // Seen, so pages open without the welcome; tests of the tour start from a new user
  tourSeen: true
};

export const DEFAULT_PASSWORD = 'password1';

// The token in a reset link that the fake API accepts, once
export const VALID_RESET_TOKEN = 'valid-reset-token';

// The API stores whatever a YYYY-MM-DD input says as that day
const fromInput = (value: string) => apiDate(value.slice(0, 10));

const toApi = (date: Date | null) => (date ? apiDate(toIsoDate(date)) : null);

const scheduleOf = (
  payment: Pick<FakeRecurringPayment, 'firstPaymentDate' | 'frequency' | 'lastPaymentDate'>
): Schedule => ({
  firstPaymentDate: fromApiDate(payment.firstPaymentDate)!,
  frequency: payment.frequency as never,
  lastPaymentDate: fromApiDate(payment.lastPaymentDate)
});

// Works out a recurring payment's due date the way the API's model does
const dueDateFor = (
  payment: Pick<FakeRecurringPayment, 'firstPaymentDate' | 'frequency' | 'lastPaymentDate'>
) => toApi(nextOccurrence(scheduleOf(payment), startOfToday()));

let recordCount = 0;

/* A payment record for tests to put on a payment's thisCycle: open, from this cycle */
export const fakeRecord = (
  kind: FakeRecordKind,
  {
    dates,
    balanceChange = 0,
    debt = null,
    account = null
  }: {
    dates: string[];
    balanceChange?: number;
    debt?: FakeRecord['debt'];
    account?: string | null;
  }
): FakeRecord => ({
  id: `record-${++recordCount}`,
  kind,
  dates,
  balanceChange,
  account,
  debt,
  open: true,
  createdAt: new Date().toISOString()
});

const PAYMENTS_PER_YEAR: Record<string, number> = {
  WEEKLY: 52,
  BIWEEKLY: 26,
  MONTHLY: 12,
  QUARTERLY: 4,
  BIANNUALLY: 2,
  ANNUALLY: 1
};

// As the API: the year a record shows under, by the last date it covers
const recordYear = (record: FakeRecord) =>
  new Date(record.dates.at(-1) ?? record.createdAt).getUTCFullYear();

// As the API: a record goes on the payment's history, and its pays and skips on thisCycle
const addRecord = (payment: FakeRecurringPayment, record: FakeRecord) => {
  payment.history = [record, ...(payment.history ?? [])];
  if (record.kind === 'PAID' || record.kind === 'SKIPPED') payment.thisCycle.push(record);
};

const removeRecord = (payment: FakeRecurringPayment, record: FakeRecord) => {
  payment.history = (payment.history ?? []).filter(item => item.id !== record.id);
  payment.thisCycle = payment.thisCycle.filter(item => item.id !== record.id);
};

// As the API: records dates as paid or skipped and moves the payment on to the date after the last
const handle = (
  payment: FakeRecurringPayment,
  {
    kind,
    dates,
    balanceChange = 0,
    debt = null,
    transfer = null,
    account = null
  }: {
    kind: 'PAID' | 'SKIPPED';
    dates: Date[];
    balanceChange?: number;
    debt?: FakeRecord['debt'];
    transfer?: FakeRecord['transfer'];
    account?: string | null;
  }
) => {
  if (!dates.length) return;
  addRecord(payment, {
    ...fakeRecord(kind, { dates: dates.map(date => toApi(date)!), balanceChange, debt, account }),
    transfer
  });
  payment.nextDueDate = toApi(nextOccurrence(scheduleOf(payment), addDays(dates.at(-1)!, 1)));
};

// As the API: the interest built up to the payment's date goes on, then the payment comes off,
// never below nothing. A debt that doesn't say what's built up has a period's worth.
const payTowardsDebt = (
  debt: FakeDebt,
  { amount, frequency, on }: { amount: number; frequency: string; on: Date }
) => {
  const from = fromApiDate(debt.accruedTo);
  const days = from ? Math.max(0, daysBetween(from, on)) : 0;
  const interest = roundPence(
    debt.accrued === undefined
      ? (debt.balance * debt.apr) / 100 / PAYMENTS_PER_YEAR[frequency]
      : debt.accrued + ((debt.balance * debt.apr) / 100 / 365) * days
  );
  if (debt.accrued !== undefined) {
    debt.accrued = 0;
    debt.accruedTo = toApi(on);
  }
  const balance = Math.max(0, roundPence(debt.balance + interest - amount));
  return { interest, reduction: roundPence(debt.balance - balance), balanceAfter: balance };
};

export const DEFAULT_BUDGET: FakeBudget = {
  id: 'budget-1',
  bankBalance: 1000,
  monthlyIncome: 2500,
  // Started today, so the payday prompt doesn't show unless a test asks for it
  cycleStartedOn: apiDateFromToday(0),
  recurringPayments: [
    {
      id: 'recurring-1',
      name: 'Mortgage',
      amount: 750,
      category: 'BILLS',
      frequency: 'MONTHLY',
      type: 'EXPENSE',
      firstPaymentDate: apiDate('2026-01-28'),
      lastPaymentDate: null,
      thisCycle: [],
      renewalDate: null
    }
  ],
  oneOffPayments: [
    {
      id: 'payment-1',
      name: 'Holiday',
      amount: 200,
      dueDate: apiDate('2099-06-15'),
      type: 'EXPENSE',
      category: 'HOLIDAYS'
    }
  ],
  notes: [
    {
      id: 'note-1',
      body: 'Buy milk',
      color: 'BLUE',
      createdAt: new Date('2024-01-01T10:00:00Z').toISOString(),
      updatedAt: new Date('2024-01-01T10:00:00Z').toISOString()
    }
  ],
  payday: {
    id: 'payday-1',
    frequency: 'MONTHLY',
    type: 'LAST_DAY',
    dayOfMonth: null,
    weekday: null,
    firstPayDate: null,
    bankHolidayRegion: 'ENGLAND_AND_WALES',
    overrides: []
  }
};

const clone = <T>(value: T): T => structuredClone(value);

const apiError = (
  code: string,
  {
    message = code,
    extensions = {}
  }: { message?: string; extensions?: Record<string, unknown> } = {}
) => new GraphQLError(message, { extensions: { code, ...extensions } });

/* A copy of the default budget to change, with any fields given */
export const freshBudget = (overrides: Partial<FakeBudget> = {}): FakeBudget => ({
  ...structuredClone(DEFAULT_BUDGET),
  ...overrides
});

export interface FakeApi {
  link: ApolloLink;
  // Stands in for the browser's fetch, for the session refresh sent outside Apollo
  fetch: typeof fetch;
  db: FakeDb;
  calls: Call[];
  // The signed-in user as the API returns them, with their budget's id once setup is finished
  currentUser: () => FakeUser & { budget: string | null };
  // Returns the variables of every call to an operation
  callsTo: (operationName: string) => Record<string, unknown>[];
  // Makes the next call to an operation return a GraphQL error with this code
  failNext: (
    operationName: string,
    error: { code: string; message?: string; extensions?: Record<string, unknown> }
  ) => void;
}

interface Options {
  user?: FakeUser;
  password?: string;
  // Pass null to simulate a user without a budget
  budget?: FakeBudget | null;
}

// Loosely typed resolver args: the schema validates the real shapes before resolvers run
type Args = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

// An in-memory GraphQL API behind an ApolloLink. It executes operations with the real graphql
// engine so selection sets, variables and __typename behave like the real server.

// Milliseconds at UTC midnight -> the API's Date format, YYYY-MM-DD
const toApiDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/* The given day in a month, or its last day when it's shorter, as milliseconds at UTC midnight */
const utcDayInMonth = ({ year, month, day }: { year: number; month: number; day: number }) => {
  const last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return Date.UTC(year, month, Math.min(day, last));
};

/*
 * Interest as the API keeps it: a monthly payment's next date from its day, the others' as given.
 * Pending interest given is what's built up, from today.
 */
const fakeInterestOf = (
  input:
    | {
        rate: number;
        frequency?: string | null;
        day?: number | null;
        nextDate?: string | null;
        pending?: number | null;
      }
    | null
    | undefined,
  spending: boolean
): FakeInterest | null => {
  if (!input || spending) return null;
  const frequency = (input.frequency ?? null) as FakeInterest['frequency'];
  if (!frequency) return { rate: input.rate, frequency: null, day: null, nextDate: null };
  const now = startOfToday();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const pending =
    input.pending == null ? {} : { accrued: input.pending, accruedTo: toApiDay(today) };
  if (frequency === 'MONTHLY') {
    const day = input.day!;
    const thisMonth = utcDayInMonth({ year: now.getFullYear(), month: now.getMonth(), day: day });
    const next =
      thisMonth > today
        ? thisMonth
        : utcDayInMonth({ year: now.getFullYear(), month: now.getMonth() + 1, day: day });
    return { rate: input.rate, frequency, day, nextDate: toApiDay(next), ...pending };
  }
  const next = Date.parse(`${input.nextDate!.slice(0, 10)}T00:00:00Z`);
  return {
    rate: input.rate,
    frequency,
    day: new Date(next).getUTCDate(),
    nextDate: toApiDay(next),
    ...pending
  };
};

export const createFakeApi = ({
  user = DEFAULT_USER,
  password = DEFAULT_PASSWORD,
  budget = clone(DEFAULT_BUDGET)
}: Options = {}): FakeApi => {
  const db: FakeDb = { user: clone(user), password, budget: budget ? clone(budget) : null };
  for (const payment of db.budget?.recurringPayments ?? []) {
    if (payment.nextDueDate === undefined) payment.nextDueDate = dueDateFor(payment);
  }
  const resetTokens = new Set([VALID_RESET_TOKEN]);
  const calls: Call[] = [];
  const failures = new Map<string, GraphQLError>();
  let nextId = 1;
  const newId = (prefix: string) => `${prefix}-new-${nextId++}`;

  const currentUser = () => ({ ...db.user, budget: db.budget?.id ?? null });

  const authData = () => ({ user: currentUser(), token: 'test-token', tokenExpiration: 1 });

  // As the API: no password is one error, a wrong one another
  const requirePassword = (currentPassword?: string | null) => {
    if (!currentPassword) {
      throw apiError('CURRENT_PASSWORD_REQUIRED', {
        message: 'Enter your current password to do this. Refresh the page and try again'
      });
    }
    if (currentPassword !== db.password) {
      throw apiError('INVALID_CREDENTIALS', { message: 'Password is incorrect' });
    }
  };

  const checkPassword = (newPassword: string) => {
    if (newPassword.length < 8 || !/[0-9]/.test(newPassword)) {
      throw apiError('INVALID_PASSWORD', {
        message: 'Password must be at least 8 characters and contain a number'
      });
    }
  };

  /*
   * As the API: a payment's dates from `from` that go out before `until`, moved off weekends by
   * its own choice or the budget's. The fake has no bank holidays.
   */
  const datesOutBefore = (
    payment: FakeRecurringPayment,
    { from, until }: { from: Date; until: Date }
  ) => {
    const move = {
      rule: payment.nonWorkingDay ?? db.budget?.nonWorkingDay ?? 'ON_DAY',
      holidays: new Set<string>()
    };
    return occurrencesBetween(scheduleOf(payment), {
      from,
      to: addDays(until, MAX_MOVE_DAYS)
    }).filter(date => goesOutOn(date, move) < until);
  };

  const requireBudget = () => {
    if (!db.budget) throw apiError('BUDGET_NOT_LINKED', { message: 'Budget not linked' });
    return db.budget;
  };

  // Recurring payments' names are unique, as the API enforces. One-offs can share one.
  const checkUniqueName = (name: string, exceptId?: string) => {
    const taken = requireBudget().recurringPayments.some(
      payment => payment.name === name && payment.id !== exceptId
    );
    if (taken)
      throw apiError('PAYMENT_EXISTS', { message: `A payment called '${name}' already exists` });
  };

  const findRecurring = (id: string) => {
    const payment = requireBudget().recurringPayments.find(p => p.id === id);
    if (!payment)
      throw apiError('RECURRING_PAYMENT_NOT_FOUND', { message: `No recurring payment '${id}'` });
    return payment;
  };

  const findOneOff = (id: string) => {
    const payment = requireBudget().oneOffPayments.find(p => p.id === id);
    if (!payment) throw apiError('PAYMENT_NOT_FOUND', { message: `No payment '${id}'` });
    return payment;
  };

  const newRecurring = (input: Args): FakeRecurringPayment => {
    const payment = {
      id: newId('recurring'),
      name: input.name,
      amount: input.amount,
      category: input.category,
      frequency: input.frequency,
      type: input.type,
      firstPaymentDate: fromInput(input.firstPaymentDate),
      lastPaymentDate: input.lastPaymentDate ? fromInput(input.lastPaymentDate) : null,
      nextDueDate: null,
      thisCycle: [],
      history: [],
      renewalDate: input.renewalDate ? fromInput(input.renewalDate) : null,
      dueReminder: input.dueReminder ?? USUAL_TIMING,
      renewalReminder: input.renewalReminder ?? USUAL_TIMING,
      debt: input.debt ? debtFrom(input.debt) : null,
      account: input.account ?? null,
      paysInto: input.paysInto ?? null,
      nonWorkingDay: input.nonWorkingDay ?? null,
      iconUrl: input.iconUrl ?? null
    };
    const created = { ...payment, nextDueDate: dueDateFor(payment) };
    if (created.debt) balanceSet(created, null);
    return created;
  };

  const updateRecurring = (payment: FakeRecurringPayment, input: Args) => {
    if (input.name && input.name !== payment.name) checkUniqueName(input.name, payment.id);
    const scheduleChanged = ['firstPaymentDate', 'frequency'].some(key => key in input);
    const endChanged = 'lastPaymentDate' in input;
    // A debt's balance gets a new date, and a record, only when it's set to something else
    if (input.debt === null) {
      payment.debt = null;
    } else if (input.debt) {
      const previous = payment.debt ? payment.debt.balance : null;
      const moved = previous !== input.debt.balance;
      const debt = debtFrom(input.debt, payment.debt);
      payment.debt = moved
        ? debt
        : { ...debt, balanceUpdatedAt: payment.debt?.balanceUpdatedAt ?? null };
      if (moved) balanceSet(payment, previous);
    }
    for (const [key, value] of Object.entries(input)) {
      if (value === undefined || key === 'debt') continue;
      const isDate = ['firstPaymentDate', 'lastPaymentDate', 'renewalDate'].includes(key);
      Object.assign(payment, { [key]: isDate && value ? fromInput(value) : value });
    }
    // A new schedule starts again from its next date, with nothing paid or skipped: the old
    // schedule's records are closed
    if (scheduleChanged) {
      payment.nextDueDate = dueDateFor(payment);
      for (const record of payment.history ?? []) record.open = false;
      payment.thisCycle = [];
    } else if (endChanged) {
      // Only the end moved: carry on from the date still due, or after the latest one dealt with
      const latest = fromApiDate(payment.thisCycle.at(-1)?.dates.at(-1));
      const from =
        fromApiDate(payment.nextDueDate) ?? (latest ? addDays(latest, 1) : startOfToday());
      payment.nextDueDate = toApi(nextOccurrence(scheduleOf(payment), from));
    }
    return payment;
  };

  const newOneOff = (input: Args): FakeOneOffPayment => ({
    id: input.id ?? newId('payment'),
    name: input.name,
    amount: input.amount,
    dueDate: fromInput(input.dueDate),
    type: input.type,
    category: input.category,
    paidAt: null,
    dueReminder: input.dueReminder ?? USUAL_TIMING,
    account: input.account ?? null,
    iconUrl: input.iconUrl ?? null
  });

  // As the API: a rate end the input leaves out stays as it was, and null clears it
  const debtFrom = (input: Args, before?: FakeDebt | null): FakeDebt => ({
    balance: input.balance,
    startingBalance:
      input.startingBalance ?? before?.startingBalance ?? before?.balance ?? input.balance,
    apr: input.apr,
    balanceUpdatedAt: new Date().toISOString(),
    rateEndsOn:
      input.rateEndsOn === undefined
        ? (before?.rateEndsOn ?? null)
        : input.rateEndsOn
          ? fromInput(input.rateEndsOn)
          : null
  });

  // As the API: notes a debt's balance being set by hand, and how far it moved
  const balanceSet = (payment: FakeRecurringPayment, previous: number | null) => {
    const balance = payment.debt?.balance ?? 0;
    addRecord(payment, {
      ...fakeRecord('BALANCE_SET', { dates: [apiDateFromToday(0)] }),
      debt: {
        interest: 0,
        reduction: roundPence((previous ?? balance) - balance),
        balanceAfter: balance
      }
    });
  };

  // As the API's records for paid one-offs: what paying did and to which account, to put back on
  // undo
  const oneOffPaid = new Map<string, { amount: number; account: string }>();

  // The budget's first account, kept as its bankBalance and currentAccount
  const isCurrent = (id: string) =>
    id === (requireBudget().currentAccount?.id ?? CURRENT_ACCOUNT_ID);
  const findSavings = (id: string) => {
    const account = (requireBudget().accounts ?? []).find(item => item.id === id);
    if (!account) throw apiError('ACCOUNT_NOT_FOUND', { message: `No account '${id}'` });
    return account;
  };
  const accountById = (id: string) => accountsOf(requireBudget()).find(item => item.id === id);
  const paidIntoId = () => accountsOf(requireBudget()).find(item => item.paidInto)!.id;
  // As the API: the account a payment names while it's still there, else where pay lands
  const accountFor = (id: string | null | undefined) => (id && accountById(id) ? id : paidIntoId());
  // As the API: once there's more than one account to spend from, an expense that names none is
  // recorded on where pay lands
  const expenseAccount = () =>
    accountsOf(requireBudget()).filter(item => item.kind === 'SPENDING').length > 1
      ? paidIntoId()
      : null;
  const recordPaymentAccounts = () => {
    const account = expenseAccount();
    if (!account) return;
    for (const payment of requireBudget().recurringPayments) {
      if (payment.type === 'EXPENSE' && !payment.account) payment.account = account;
    }
  };
  // As the API: payments off an account that's going, or expenses off one that's become savings,
  // move to where pay lands, by name while there's still more than one to spend from
  const moveOffAccount = (id: string, { expenses }: { expenses: boolean }) => {
    const current = requireBudget();
    const to = expenseAccount();
    for (const payment of [...current.recurringPayments, ...current.oneOffPayments]) {
      if (payment.account === id && (!expenses || payment.type === 'EXPENSE')) payment.account = to;
    }
  };
  const paidIntoFixed = (what: string) =>
    apiError('PAID_INTO_ACCOUNT_FIXED', {
      message: `The account you're paid into can't be ${what}`
    });
  // As the API: a balance moves by an amount without being dated, as nobody typed it in
  const moveInto = (id: string, amount: number) => {
    const current = requireBudget();
    if (isCurrent(id)) current.bankBalance = roundPence(current.bankBalance + amount);
    else {
      const account = (current.accounts ?? []).find(item => item.id === id);
      if (account) account.balance = roundPence(account.balance + amount);
    }
  };
  // What paying a payment does to the balance
  const change = (p: { amount: number; type: string }) =>
    p.type === 'INCOME' ? p.amount : -p.amount;
  // As the API: marks a one-off paid, moving its balance unless that already allows for it
  const payOneOff = (payment: FakeOneOffPayment, { changeBalance }: { changeBalance: boolean }) => {
    const amount = changeBalance ? change(payment) : 0;
    const account = accountFor(payment.account);
    moveInto(account, amount);
    oneOffPaid.set(payment.id, { amount, account });
    payment.paidAt = new Date().toISOString();
    payment.balanceChange = amount;
    payment.paidAccount = amount ? account : null;
  };
  // As the API: puts right what paying a one-off did to a balance, unless it's been typed in since
  const correct = (
    payment: FakeOneOffPayment,
    { account: id, amount }: { account: string; amount: number }
  ) => {
    const { currentAccount, accounts } = requireBudget();
    const typedIn = isCurrent(id)
      ? currentAccount?.balanceUpdatedAt
      : accounts?.find(item => item.id === id)?.balanceUpdatedAt;
    if (!amount || (typedIn && new Date(typedIn) > new Date(payment.paidAt!))) return 0;
    moveInto(id, amount);
    return amount;
  };
  // What paying a one-off did: recorded when it's paid here, or as it would have been
  const paidOf = (payment: FakeOneOffPayment) =>
    oneOffPaid.get(payment.id) ?? {
      amount: payment.balanceChange ?? change(payment),
      account: accountFor(payment.paidAccount ?? payment.account)
    };
  // As the API: a balance typed in, dated now
  const setBalanceOf = (id: string, balance: number) => {
    const current = requireBudget();
    if (isCurrent(id)) {
      current.bankBalance = balance;
      current.currentAccount = {
        ...current.currentAccount,
        balanceUpdatedAt: new Date().toISOString()
      };
      return;
    }
    const account = findSavings(id);
    account.balance = balance;
    account.balanceUpdatedAt = new Date().toISOString();
    // Checked against the bank, so interest added to check has been too
    if (account.interest) account.interest.added = [];
  };
  // As the API: a payment into savings adds its amount there for each date paid
  const payInto = (payment: FakeRecurringPayment, times: number) => {
    if (!payment.paysInto || !times) return null;
    const amount = roundPence(payment.amount * times);
    moveInto(payment.paysInto, amount);
    return { account: payment.paysInto, amount };
  };

  const rootValue = {
    tokenFindUser: currentUser,
    // With no id, the signed-in user's budget
    budget: ({ id }: Args) => {
      const current = requireBudget();
      if (id && id !== current.id)
        throw apiError('BUDGET_NOT_FOUND', { message: `No budget '${id}'` });
      return current;
    },
    recurringPayment: ({ id }: Args) => {
      const payment = findRecurring(id);
      const records = payment.history ?? [];
      // As the API: the latest `limit` records (50 when it isn't given), or one year's by the
      // last date each covers, and the years there are
      return {
        ...payment,
        history: ({ limit, year }: Args) =>
          year == null
            ? records.slice(0, limit ?? 50)
            : records.filter(record => recordYear(record) === year),
        historyYears: () => [...new Set(records.map(recordYear))].toSorted((a, b) => b - a)
      };
    },
    // As the API: an account's history; left out, just the balance it started with, this year
    account: ({ id }: Args) => {
      const account = accountsOf(requireBudget()).find(item => item.id === id);
      if (!account) throw apiError('ACCOUNT_NOT_FOUND', { message: `No account '${id}'` });
      const changes = ('history' in account ? account.history : undefined) ?? [
        {
          id: `${account.id}-opening`,
          kind: 'OPENING' as const,
          date: apiDateFromToday(0),
          change: account.balance,
          balanceAfter: account.balance,
          name: null
        }
      ];
      const yearOf = (item: FakeAccountChange) => new Date(item.date).getUTCFullYear();
      return {
        ...account,
        history: ({ limit, year }: Args) =>
          year == null
            ? changes.slice(0, limit ?? 50)
            : changes.filter(item => yearOf(item) === year),
        historyYears: () => [...new Set(changes.map(yearOf))].toSorted((a, b) => b - a)
      };
    },
    // Messages and codes as the real API sends them
    // The refresh cookie is always good here
    refreshSession: authData,
    login: ({ email, password: attempt }: Args) => {
      // An unknown email and a wrong password are refused the same way
      if (email !== db.user.email || attempt !== db.password)
        throw apiError('INVALID_CREDENTIALS', { message: 'Email or password is incorrect' });
      return authData();
    },
    // Replaces the fake's one user with the new one, who has no budget until setup
    registerAndLogin: ({ input }: Args) => {
      if (input.email === db.user.email) {
        throw apiError('USER_EXISTS', {
          message: 'Account with that email address already exists'
        });
      }
      checkPassword(input.password);
      db.user = {
        id: 'user-new',
        email: input.email,
        firstName: input.firstName,
        surname: input.surname,
        theme: null,
        accent: null,
        tourSeen: false
      };
      db.password = input.password;
      db.budget = null;
      return authData();
    },
    requestPasswordReset: () => ({ success: true }),
    passwordResetTokenValid: ({ token }: Args) => ({
      valid: resetTokens.has(token),
      email: resetTokens.has(token) ? db.user.email : null
    }),
    logout: () => ({ success: true }),
    logoutEverywhere: () => ({ success: true }),
    updatePreferences: ({ theme, accent }: Args) => {
      db.user = { ...db.user, theme: theme ?? db.user.theme, accent: accent ?? db.user.accent };
      return { user: currentUser(), success: true };
    },
    markTourSeen: () => {
      db.user = { ...db.user, tourSeen: true };
      return { user: currentUser(), success: true };
    },
    resetPassword: ({ token, password: newPassword }: Args) => {
      if (!resetTokens.has(token)) {
        throw apiError('PASSWORD_RESET_TOKEN_INVALID', {
          message: 'This password reset link is invalid or has expired'
        });
      }
      checkPassword(newPassword);
      resetTokens.delete(token);
      db.password = newPassword;
      return authData();
    },
    updateCurrentUser: ({ input, currentPassword }: Args) => {
      // As the API: only a different email needs the current password
      if (input.email.trim() !== db.user.email) requirePassword(currentPassword);
      db.user = {
        ...db.user,
        firstName: input.firstName.trim(),
        surname: input.surname.trim(),
        email: input.email.trim()
      };
      return { user: currentUser(), success: true };
    },
    changePassword: ({ currentPassword, newPassword }: Args) => {
      if (currentPassword !== db.password) {
        throw apiError('INVALID_CREDENTIALS', { message: 'Password is incorrect' });
      }
      checkPassword(newPassword);
      db.password = newPassword;
      return { user: currentUser(), success: true };
    },
    deleteCurrentUser: ({ currentPassword }: Args) => {
      requirePassword(currentPassword);
      db.budget = null;
      return { success: true };
    },

    createBudget: ({ input }: Args) => {
      if (db.budget) throw apiError('BUDGET_EXISTS', { message: 'Budget already exists' });
      db.budget = {
        id: 'budget-new',
        bankBalance: input.bankBalance,
        monthlyIncome: input.monthlyIncome,
        cycleStartedOn: apiDateFromToday(0),
        recurringPayments: [],
        oneOffPayments: [],
        notes: [],
        payday: input.payday
          ? {
              id: 'payday-new',
              ...input.payday,
              overrides: [],
              firstPayDate: input.payday.firstPayDate ? fromInput(input.payday.firstPayDate) : null
            }
          : null
      };
      // As the API: the account pay lands in, then the others; payments name them by key
      db.budget.currentAccount = { name: input.paidIntoName ?? 'Current account' };
      const ids = new Map<string, string>([['paid-into', CURRENT_ACCOUNT_ID]]);
      db.budget.accounts = (input.accounts ?? []).map((account: Args) => {
        const id = newId('account');
        ids.set(account.key, id);
        const spending = account.kind === 'SPENDING';
        return {
          id,
          name: account.name,
          kind: spending ? 'SPENDING' : 'SAVINGS',
          balance: account.balance,
          counts: account.counts ?? spending,
          paidInto: false,
          interest: fakeInterestOf(account.interest, spending),
          purpose: account.purpose ?? null,
          balanceUpdatedAt: new Date().toISOString()
        };
      });
      const idOf = (key: string | null | undefined) => (key ? (ids.get(key) ?? null) : null);
      db.budget.recurringPayments = (input.recurringPayments ?? []).map((payment: Args) =>
        newRecurring({
          ...payment,
          account: idOf(payment.account),
          paysInto: idOf(payment.paysInto)
        })
      );
      db.budget.oneOffPayments = (input.oneOffPayments ?? []).map((payment: Args) =>
        newOneOff({ ...payment, account: idOf(payment.account) })
      );
      recordPaymentAccounts();
      return { budget: db.budget, success: true };
    },
    updateBudget: ({ input }: Args) => {
      const current = requireBudget();
      if (input.monthlyIncome !== undefined) current.monthlyIncome = input.monthlyIncome;
      if (input.nonWorkingDay) current.nonWorkingDay = input.nonWorkingDay;
      return { budget: current, success: true };
    },
    // As the API: one made where pay lands takes that over from the other, and always counts
    createAccount: ({ input }: Args) => {
      const current = requireBudget();
      const spending = input.kind === 'SPENDING';
      const paidInto = input.paidInto === true;
      if (paidInto && !spending) {
        throw apiError('PAID_INTO_NOT_SPENDING', {
          message: 'Only a spending account can be where you get paid'
        });
      }
      if (paidInto && input.counts === false) throw paidIntoFixed('kept out of free to spend');
      if (paidInto) for (const other of current.accounts ?? []) other.paidInto = false;
      const account: FakeAccount = {
        id: newId('account'),
        name: input.name.trim(),
        kind: spending ? 'SPENDING' : 'SAVINGS',
        balance: input.balance,
        counts: paidInto || (input.counts ?? spending),
        paidInto,
        interest: fakeInterestOf(input.interest, spending),
        purpose: input.purpose?.trim() || null,
        iconUrl: input.iconUrl ?? null,
        balanceUpdatedAt: new Date().toISOString()
      };
      current.accounts = [...(current.accounts ?? []), account];
      recordPaymentAccounts();
      return { account, budget: current, success: true };
    },
    // As the API: where pay lands always counts; making one where pay lands moves it from the
    // other; one made savings sends its expenses to where pay lands
    updateAccount: ({ id, input }: Args) => {
      const current = requireBudget();
      const before = accountById(id);
      if (!before) throw apiError('ACCOUNT_NOT_FOUND', { message: `No account '${id}'` });
      const kind = input.kind ?? before.kind;
      if (before.paidInto && kind !== 'SPENDING') throw paidIntoFixed('made savings');
      if (input.paidInto && kind !== 'SPENDING') {
        throw apiError('PAID_INTO_NOT_SPENDING', {
          message: 'Only a spending account can be where you get paid'
        });
      }
      const paidIntoNext = before.paidInto || input.paidInto === true;
      if (paidIntoNext && input.counts === false) throw paidIntoFixed('kept out of free to spend');
      if (input.paidInto) {
        for (const account of current.accounts ?? []) account.paidInto = account.id === id;
      }
      if (isCurrent(id)) {
        if (input.kind === 'SAVINGS')
          throw apiError('BAD_USER_INPUT', { message: 'Not in the fake' });
        current.currentAccount = {
          ...current.currentAccount,
          ...(input.name !== undefined ? { name: input.name.trim() } : {}),
          ...(input.purpose !== undefined ? { purpose: input.purpose?.trim() || null } : {}),
          ...(input.iconUrl !== undefined ? { iconUrl: input.iconUrl } : {})
        };
        if (input.balance !== undefined) setBalanceOf(id, input.balance);
        return { account: accountById(id), budget: current, success: true };
      }
      const account = findSavings(id);
      const becameSavings = account.kind === 'SPENDING' && kind === 'SAVINGS';
      const becameSpending = account.kind === 'SAVINGS' && kind === 'SPENDING';
      account.kind = kind;
      if (input.name !== undefined) account.name = input.name.trim();
      if (input.balance !== undefined) setBalanceOf(id, input.balance);
      if (paidIntoNext) account.counts = true;
      else if (input.counts !== undefined) account.counts = input.counts;
      else if (becameSavings) account.counts = false;
      else if (becameSpending) account.counts = true;
      if (input.interest !== undefined)
        account.interest = fakeInterestOf(input.interest, kind === 'SPENDING');
      else if (becameSpending) account.interest = null;
      if (input.purpose !== undefined) account.purpose = input.purpose?.trim() || null;
      if (input.iconUrl !== undefined) account.iconUrl = input.iconUrl;
      if (becameSavings) moveOffAccount(id, { expenses: true });
      if (becameSpending) recordPaymentAccounts();
      return { account: accountById(id), budget: current, success: true };
    },
    deleteAccount: ({ id }: Args) => {
      const current = requireBudget();
      if (accountById(id)?.paidInto) throw paidIntoFixed('deleted');
      if (isCurrent(id)) throw apiError('BAD_USER_INPUT', { message: 'Not in the fake' });
      findSavings(id);
      current.accounts = (current.accounts ?? []).filter(account => account.id !== id);
      for (const payment of current.recurringPayments) {
        if (payment.paysInto === id) payment.paysInto = null;
      }
      moveOffAccount(id, { expenses: false });
      // One-offs paid from it have nothing left to put right
      for (const payment of current.oneOffPayments) {
        if (payment.paidAccount !== id) continue;
        payment.balanceChange = 0;
        payment.paidAccount = null;
        oneOffPaid.delete(payment.id);
      }
      return { account: null, budget: current, success: true };
    },
    // As the API: which account each of several payments uses; null goes back to where pay lands
    assignPaymentAccounts: ({ input }: Args) => {
      const current = requireBudget();
      for (const { recurringPaymentId, accountId } of input.payments) {
        const payment = findRecurring(recurringPaymentId);
        if (accountId && !accountById(accountId)) {
          throw apiError('ACCOUNT_NOT_ALLOWED', { message: `No account '${accountId}'` });
        }
        payment.account = accountId ?? null;
      }
      return { budget: current, success: true };
    },
    // As the API: each interest payment that's come is added on its own date, kept to check, and
    // the next date moves on. Each is a payment's share of the AER on the balance, near enough.
    catchUpInterest: () => {
      const current = requireBudget();
      const today = Date.parse(`${toIsoDate(startOfToday())}T00:00:00Z`);
      for (const account of current.accounts ?? []) {
        const interest = account.interest;
        while (interest?.frequency && interest.nextDate && Date.parse(interest.nextDate) <= today) {
          const perYear = { MONTHLY: 12, QUARTERLY: 4, YEARLY: 1, MATURITY: 1 }[interest.frequency];
          const amount = roundPence(
            account.balance * ((1 + interest.rate / 100) ** (1 / perYear) - 1)
          );
          account.balance = roundPence(account.balance + amount);
          interest.added = [
            ...(interest.added ?? []),
            { date: interest.nextDate, amount, balanceAfter: account.balance }
          ];
          interest.accrued = 0;
          interest.accruedTo = interest.nextDate;
          const months = { MONTHLY: 1, QUARTERLY: 3, YEARLY: 12, MATURITY: 0 }[interest.frequency];
          const next = new Date(Date.parse(interest.nextDate));
          interest.nextDate = months
            ? toApiDay(
                utcDayInMonth({
                  year: next.getUTCFullYear(),
                  month: next.getUTCMonth() + months,
                  day: interest.day ?? next.getUTCDate()
                })
              )
            : null;
        }
      }
      return { budget: current, success: true };
    },
    updateAccountBalances: ({ input }: Args) => {
      const current = requireBudget();
      for (const { accountId, balance } of input.balances) setBalanceOf(accountId, balance);
      return { budget: current, success: true };
    },
    // As the API: closes the records of the cycle that ended, clears away paid one-offs due before
    // payday, and moves the chosen payments on from dates left over to their first date from payday
    // As the API: last cycle's left-over payments are recorded as paid or skipped (closed) and
    // moved on, or left due; ones gone out since payday are recorded as paid in the new cycle.
    // Neither changes the confirmed balance, but a debt still goes down.
    startPaydayCycle: ({ input }: Args) => {
      const current = requireBudget();
      const cycleStart = fromApiDate(fromInput(input.payday))!;
      const today = startOfToday();
      const leftOver: { recurringPaymentId: string; outcome: string }[] = input.leftOver;
      const goneOut: string[] = input.alreadyPaid?.recurringPaymentIds ?? [];
      leftOver.forEach(({ recurringPaymentId }) => findRecurring(recurringPaymentId));
      goneOut.forEach(findRecurring);

      const paidWithoutChange = (payment: FakeRecurringPayment, dates: Date[]) => {
        let debt: FakeRecord['debt'] = null;
        if (payment.debt && dates.length) {
          let interest = 0;
          let reduction = 0;
          for (const on of dates) {
            const paidOff = payTowardsDebt(payment.debt, {
              amount: payment.amount,
              frequency: payment.frequency,
              on
            });
            interest += paidOff.interest;
            reduction += paidOff.reduction;
            payment.debt.balance = paidOff.balanceAfter;
          }
          debt = {
            interest: roundPence(interest),
            reduction: roundPence(reduction),
            balanceAfter: payment.debt.balance
          };
        }
        handle(payment, { kind: 'PAID', dates, debt, transfer: payInto(payment, dates.length) });
      };

      for (const payment of current.recurringPayments) {
        const outcome = leftOver.find(item => item.recurringPaymentId === payment.id)?.outcome;
        const due = fromApiDate(payment.nextDueDate);
        const dates = due ? datesOutBefore(payment, { from: due, until: cycleStart }) : [];
        if (
          dates[0]?.getTime() === due?.getTime() &&
          (outcome === 'PAID' || outcome === 'SKIPPED')
        ) {
          if (outcome === 'PAID') paidWithoutChange(payment, dates);
          else handle(payment, { kind: 'SKIPPED', dates });
        }
      }

      const inNewCycle = (record: FakeRecord) =>
        record.dates.some(date => fromApiDate(date)! >= cycleStart);
      current.oneOffPayments = current.oneOffPayments.filter(
        payment => !payment.paidAt || fromApiDate(payment.dueDate)! >= cycleStart
      );
      for (const payment of current.recurringPayments) {
        for (const record of payment.history ?? []) if (!inNewCycle(record)) record.open = false;
        payment.thisCycle = payment.thisCycle.filter(inNewCycle);
        const due = fromApiDate(payment.nextDueDate);
        const lastCycle = due ? datesOutBefore(payment, { from: due, until: cycleStart }) : [];
        if (goneOut.includes(payment.id) && due && !lastCycle.length) {
          paidWithoutChange(
            payment,
            datesOutBefore(payment, { from: due, until: addDays(today, 1) })
          );
        }
      }
      for (const id of input.alreadyPaid?.oneOffPaymentIds ?? []) {
        const payment = findOneOff(id);
        if (!payment.paidAt) payOneOff(payment, { changeBalance: false });
      }

      setBalanceOf(paidIntoId(), input.paidIntoBalance);
      for (const { accountId, balance } of input.accountBalances ?? [])
        setBalanceOf(accountId, balance);
      current.cycleStartedOn = fromInput(input.payday);
      return { budget: current, success: true };
    },
    // As the API: paid payments come off the balance (income goes on), with a debt's interest
    // added first. One-offs are marked paid until payday.
    markPaymentsPaid: ({ input }: Args) => {
      const current = requireBudget();
      // As the API: each recurring payment once, with the date being paid. Without a date it pays
      // the next one; one already paid is left alone.
      const dates = new Map<string, string | null>();
      for (const { recurringPaymentId, nextDueDate } of input.recurringPayments ?? [])
        if (!dates.has(recurringPaymentId)) dates.set(recurringPaymentId, nextDueDate);
      for (const id of input.recurringPaymentIds ?? []) if (!dates.has(id)) dates.set(id, null);
      for (const [id, date] of dates) {
        const payment = findRecurring(id);
        if (!payment.nextDueDate) continue;
        const next = toIsoDate(fromApiDate(payment.nextDueDate)!);
        if (date && next > date) continue;
        if (date && next < date) throw apiError('PAYMENT_DATE_CHANGED');
        let debt: FakeRecord['debt'] = null;
        if (payment.debt) {
          debt = payTowardsDebt(payment.debt, {
            amount: payment.amount,
            frequency: payment.frequency,
            on: fromApiDate(payment.nextDueDate)!
          });
          payment.debt.balance = debt.balanceAfter;
        }
        // A debt's last payment takes only what's owed, interest included
        const taken = debt ? roundPence(debt.interest + debt.reduction) : payment.amount;
        const moved = debt ? -taken : change(payment);
        const account = accountFor(payment.account);
        moveInto(account, moved);
        const paidOn = fromApiDate(payment.nextDueDate)!;
        handle(payment, {
          kind: 'PAID',
          dates: [paidOn],
          balanceChange: moved,
          account,
          debt,
          transfer: payInto(payment, 1)
        });
        // Nothing left to pay ends the payment
        if (debt?.balanceAfter === 0) payment.nextDueDate = null;
      }
      for (const id of input.oneOffPaymentIds) {
        const payment = findOneOff(id);
        if (payment.paidAt) continue;
        payOneOff(payment, { changeBalance: true });
      }
      return {
        budget: current,
        success: true,
        changedRecurringPayments: [...dates.keys()].map(findRecurring),
        changedOneOffPayments: input.oneOffPaymentIds.map(findOneOff)
      };
    },
    // As the API: undoes the latest pay or skip this cycle, bringing its dates back, and makes
    // paid one-offs unpaid, putting back exactly what paying did
    markPaymentsUnpaid: ({ input }: Args) => {
      const current = requireBudget();
      // As the API: each payment once, undoing the record named. One already undone is left alone;
      // a later pay or skip since means the app's out of date.
      const named = new Map<string, string>();
      for (const { recurringPaymentId, recordId } of input.recurringPayments)
        if (!named.has(recurringPaymentId)) named.set(recurringPaymentId, recordId);
      for (const [id, recordId] of named) {
        const payment = findRecurring(id);
        const latest = payment.thisCycle.at(-1);
        if (!latest || !payment.thisCycle.some(record => record.id === recordId)) continue;
        if (latest.id !== recordId) throw apiError('PAYMENT_DATE_CHANGED');
        removeRecord(payment, latest);
        payment.nextDueDate = latest.dates[0];
        moveInto(accountFor(latest.account), -latest.balanceChange);
        if (latest.transfer) moveInto(latest.transfer.account, -latest.transfer.amount);
        if (payment.debt && latest.debt) {
          payment.debt.balance = roundPence(payment.debt.balance + latest.debt.reduction);
        }
      }
      for (const id of input.oneOffPaymentIds ?? []) {
        const payment = findOneOff(id);
        if (!payment.paidAt) continue;
        const paid = paidOf(payment);
        moveInto(accountFor(paid.account), -paid.amount);
        oneOffPaid.delete(id);
        payment.paidAt = null;
        payment.balanceChange = null;
        payment.paidAccount = null;
      }
      return {
        budget: current,
        success: true,
        changedRecurringPayments: [...named.keys()].map(findRecurring),
        changedOneOffPayments: (input.oneOffPaymentIds ?? []).map(findOneOff)
      };
    },
    // As the API: extra off a debt and off the bank balance
    logDebtOverpayment: ({ input }: Args) => {
      const current = requireBudget();
      const payment = findRecurring(input.recurringPaymentId);
      if (!payment.debt)
        throw apiError('DEBT_NOT_TRACKED', { message: "That payment isn't tracked as a debt" });
      if (input.balance !== payment.debt.balance) throw apiError('DEBT_BALANCE_CHANGED');
      if (input.amount <= 0) {
        throw apiError('BAD_USER_INPUT', {
          message: 'Overpayments must be more than £0',
          extensions: { field: 'amount' }
        });
      }
      if (input.amount > payment.debt.balance) {
        throw apiError('BAD_USER_INPUT', {
          message: "That's more than is left to pay",
          extensions: { field: 'amount' }
        });
      }
      payment.debt.balance = roundPence(payment.debt.balance - input.amount);
      const account = accountFor(payment.account);
      moveInto(account, -input.amount);
      const record = fakeRecord('OVERPAYMENT', {
        dates: [apiDateFromToday(0)],
        balanceChange: -input.amount,
        account,
        debt: {
          interest: 0,
          reduction: input.amount,
          balanceAfter: payment.debt.balance
        }
      });
      addRecord(payment, record);
      return {
        budget: current,
        success: true,
        recordId: record.id,
        changedRecurringPayments: [payment]
      };
    },
    undoDebtOverpayment: ({ input }: Args) => {
      const current = requireBudget();
      for (const payment of current.recurringPayments) {
        const record = (payment.history ?? []).find(item => item.id === input.recordId);
        if (!record || record.kind !== 'OVERPAYMENT') continue;
        if (!record.open)
          throw apiError('PAYMENT_RECORD_CLOSED', { message: "It's from before the last payday" });
        removeRecord(payment, record);
        moveInto(accountFor(record.account), -record.balanceChange);
        if (payment.debt && record.debt) {
          payment.debt.balance = roundPence(payment.debt.balance + record.debt.reduction);
        }
        return { budget: current, success: true, changedRecurringPayments: [payment] };
      }
      throw apiError('PAYMENT_RECORD_NOT_FOUND', {
        message: `No payment record '${input.recordId}'`
      });
    },
    // Skips the next date, or every date before `until`, without touching the balance
    skipRecurringPayments: ({ input }: Args) => {
      const current = requireBudget();
      // As the API: each payment once, from the date given. One already dealt with is left alone;
      // a later date than the next one means the app's out of date.
      const dates = new Map<string, string>();
      for (const { recurringPaymentId, nextDueDate } of input.recurringPayments)
        if (!dates.has(recurringPaymentId)) dates.set(recurringPaymentId, nextDueDate);
      for (const [id, date] of dates) {
        const payment = findRecurring(id);
        const next = fromApiDate(payment.nextDueDate);
        if (!next || toIsoDate(next) > date) continue;
        if (toIsoDate(next) < date) throw apiError('PAYMENT_DATE_CHANGED');
        const skipping = input.until
          ? datesOutBefore(payment, { from: next, until: fromApiDate(fromInput(input.until))! })
          : [next];
        handle(payment, { kind: 'SKIPPED', dates: skipping });
      }
      return {
        budget: current,
        success: true,
        changedRecurringPayments: [...dates.keys()].map(findRecurring)
      };
    },
    // As the API: on what was paid, and everything else a recurring payment has paid
    updatePaidCategory: ({ ids, category }: Args) => {
      const current = requireBudget();
      const all = payCyclesOf(current).flatMap(cycle => cycle.payments);
      const named = ids.map((id: string) => {
        const payment = all.find(item => item.id === id);
        if (!payment) throw apiError('PAYMENT_RECORD_NOT_FOUND');
        return payment;
      });
      const isNamed = (payment: FakePaidPayment) =>
        named.some(
          (item: FakePaidPayment) =>
            item.id === payment.id ||
            (!!item.recurringPaymentId &&
              item.recurringPaymentId === payment.recurringPaymentId &&
              item.type === payment.type)
        );
      for (const cycle of current.payCycles ?? []) {
        for (const payment of cycle.payments) if (isNamed(payment)) payment.category = category;
      }
      const changedRecurringPayments = current.recurringPayments.filter(({ id, type }) =>
        named.some((item: FakePaidPayment) => item.recurringPaymentId === id && item.type === type)
      );
      // A paid one-off's id here is its own, and which date
      const changedOneOffPayments = current.oneOffPayments.filter(({ id }) =>
        ids.includes(`${id}:0`)
      );
      for (const payment of [...changedRecurringPayments, ...changedOneOffPayments]) {
        payment.category = category;
      }
      return {
        budget: current,
        success: true,
        changedRecurringPayments,
        changedOneOffPayments
      };
    },
    updatePayday: ({ input }: Args) => {
      const current = requireBudget();
      current.payday = {
        id: current.payday?.id ?? 'payday-new',
        ...input,
        firstPayDate: input.firstPayDate ? fromInput(input.firstPayDate) : null,
        overrides: current.payday?.overrides ?? [],
        // As the API: the current cycle keeps its start
        scheduleChange: current.cycleStartedOn
          ? {
              on: toIsoDate(startOfToday()),
              lastPayday: toIsoDate(fromApiDate(current.cycleStartedOn)!)
            }
          : null
      };
      return { payday: current.payday, success: true };
    },
    setPaydayOverride: ({ for: usual, date }: Args) => {
      const current = requireBudget();
      const rest = (current.payday?.overrides ?? []).filter(item => item.for !== usual);
      current.payday = {
        ...current.payday!,
        overrides: date ? [...rest, { for: usual, date }] : rest
      };
      return { payday: current.payday, success: true };
    },

    createRecurringPayment: ({ input }: Args) => {
      checkUniqueName(input.name);
      const payment = newRecurring(input);
      // As the API: an expense with no account is recorded on where pay lands, with several
      if (payment.type === 'EXPENSE' && !payment.account) payment.account = expenseAccount();
      requireBudget().recurringPayments.push(payment);
      return { recurringPayment: payment, success: true };
    },
    updateRecurringPayment: ({ id, input }: Args) => {
      const payment = updateRecurring(findRecurring(id), input);
      // As the API: an expense left with no account is recorded on where pay lands, with several
      if (payment.type === 'EXPENSE' && !payment.account) payment.account = expenseAccount();
      return { recurringPayment: payment, success: true };
    },
    batchDeleteRecurringPayments: ({ ids }: Args) => {
      const current = requireBudget();
      const deleted: FakeRecurringPayment[] = ids.map(findRecurring);
      current.recurringPayments = current.recurringPayments.filter(p => !ids.includes(p.id));
      // As the API: notes about them stay, and one that followed its payment keeps the next date
      const changedNotes = current.notes.filter(note => note.payment && ids.includes(note.payment));
      for (const note of changedNotes) {
        if (note.repeat === 'WITH_PAYMENT') {
          note.repeat = 'NONE';
          note.date = deleted.find(payment => payment.id === note.payment)?.nextDueDate ?? null;
        }
        note.payment = null;
      }
      return { success: true, deletedCount: ids.length, ids, changedNotes };
    },

    createOneOffPayment: ({ input }: Args) => {
      const current = requireBudget();
      // As the API: the same id sent again adds nothing more
      const saved = current.oneOffPayments.find(p => p.id === input.id);
      if (saved) return { oneOffPayment: saved, budget: current, success: true };
      const payment = newOneOff(input);
      current.oneOffPayments.push(payment);
      if (input.paid) payOneOff(payment, { changeBalance: input.changeBalance !== false });
      return { oneOffPayment: payment, budget: current, success: true };
    },
    updateOneOffPayment: ({ id, input }: Args) => {
      const payment = findOneOff(id);
      const before = { change: change(payment), account: accountFor(payment.account) };
      const paid = payment.paidAt ? paidOf(payment) : null;
      Object.assign(payment, {
        ...input,
        ...(input.dueDate ? { dueDate: fromInput(input.dueDate) } : {})
      });
      // As the API: a paid one's account is corrected, or both when it's moved to another
      const account = accountFor(payment.account);
      const moved = account !== before.account;
      let balanceChange = 0;
      if (paid?.amount && (moved || change(payment) !== before.change)) {
        const amount = change(payment);
        balanceChange = moved
          ? correct(payment, { account: paid.account, amount: -paid.amount }) +
            correct(payment, { account, amount })
          : correct(payment, { account: paid.account, amount: roundPence(amount - paid.amount) });
        payment.balanceChange = amount;
        payment.paidAccount = moved ? account : paid.account;
        oneOffPaid.set(id, { amount, account: payment.paidAccount });
      }
      return {
        oneOffPayment: payment,
        balanceChange: roundPence(balanceChange),
        budget: requireBudget(),
        success: true
      };
    },
    batchDeleteOneOffPayments: ({ ids }: Args) => {
      const current = requireBudget();
      // As the API: deleting a paid one puts back what paying it did
      const balanceChange = ids
        .map(findOneOff)
        .filter((payment: FakeOneOffPayment) => payment.paidAt)
        .reduce((sum: number, payment: FakeOneOffPayment) => {
          const { account, amount } = paidOf(payment);
          return sum + correct(payment, { account, amount: -amount });
        }, 0);
      current.oneOffPayments = current.oneOffPayments.filter(p => !ids.includes(p.id));
      return {
        success: true,
        deletedCount: ids.length,
        ids,
        balanceChange: roundPence(balanceChange),
        budget: current
      };
    },

    createNote: ({ input }: Args) => {
      const current = requireBudget();
      if (current.notes.some(note => note.body === input.body)) {
        throw apiError('NOTE_EXISTS', { message: 'A note with that text already exists' });
      }
      const now = new Date().toISOString();
      const note: FakeNote = {
        id: newId('note'),
        body: input.body,
        color: input.color ?? 'BLUE',
        createdAt: now,
        updatedAt: now,
        date: input.date ? fromInput(input.date) : null,
        remind: input.remind ?? [],
        repeat: input.repeat ?? 'NONE',
        payment: input.payment ?? null
      };
      current.notes.push(note);
      return { note, success: true };
    },
    updateNote: ({ id, input }: Args) => {
      const note = requireBudget().notes.find(n => n.id === id);
      if (!note) throw apiError('NOTE_NOT_FOUND', { message: `No note '${id}'` });
      Object.assign(note, input, {
        ...('date' in input ? { date: input.date ? fromInput(input.date) : null } : {}),
        updatedAt: new Date().toISOString()
      });
      return { note, success: true };
    },
    updateReminders: ({ input }: Args) => {
      const current = requireBudget();
      const states = (current.reminderStates ??= []);
      const changed = (input.keys as string[]).map(key => {
        let state = states.find(item => item.key === key);
        if (!state) {
          state = { key, read: false, cleared: false, snoozedUntil: null };
          states.push(state);
        }
        if (input.action === 'READ') state.read = true;
        if (input.action === 'CLEAR') state.cleared = true;
        if (input.action === 'LATER') {
          Object.assign(state, { read: false, snoozedUntil: fromInput(input.until) });
        }
        if (input.action === 'RESTORE')
          Object.assign(state, { cleared: false, snoozedUntil: null });
        return state;
      });
      return { states: changed, success: true };
    },
    updateReminderSettings: ({ input }: Args) => {
      const current = requireBudget();
      const { budgetId: _, ...changes } = input;
      current.reminderSettings = {
        ...(current.reminderSettings ?? DEFAULT_REMINDER_SETTINGS),
        ...Object.fromEntries(Object.entries(changes).filter(([, value]) => value != null))
      };
      return { budget: current, success: true };
    },
    updateCalendarFeed: ({ input }: Args) => {
      const current = requireBudget();
      const { budgetId: _, enabled, ...changes } = input;
      const feed = { ...(current.calendarFeed ?? DEFAULT_CALENDAR_FEED), ...changes };
      if (enabled === true && !feed.token) feed.token = `feed-token-${nextId++}`;
      if (enabled === false) feed.token = null;
      current.calendarFeed = feed;
      return { budget: current, success: true };
    },
    resetCalendarFeed: () => {
      const current = requireBudget();
      current.calendarFeed = {
        ...(current.calendarFeed ?? DEFAULT_CALENDAR_FEED),
        token: `feed-token-${nextId++}`
      };
      return { budget: current, success: true };
    },

    deleteNote: ({ id }: Args) => {
      const current = requireBudget();
      const deleted = current.notes.some(note => note.id === id);
      current.notes = current.notes.filter(note => note.id !== id);
      return { success: true, deletedCount: deleted ? 1 : 0, ids: deleted ? [id] : [] };
    }
  };

  const link = new ApolloLink(operation => {
    const operationName = operation.operationName ?? '';
    calls.push({ operationName, variables: clone(operation.variables) });

    return new Observable(subscriber => {
      const failure = failures.get(operationName);
      if (failure) {
        failures.delete(operationName);
        subscriber.next({ data: null, errors: [failure.toJSON()] });
        subscriber.complete();
        return;
      }

      Promise.resolve(
        execute({
          schema,
          document: operation.query,
          rootValue,
          variableValues: operation.variables,
          operationName
        })
      ).then(
        result => {
          // Snapshot the result so later changes to the db can't alter cached responses
          // JSON round trip (not structuredClone) so GraphQL errors keep their extensions
          subscriber.next(JSON.parse(JSON.stringify(result)) as ExecutionResult);
          subscriber.complete();
        },
        error => subscriber.error(error)
      );
    });
  });

  const fakeFetch = async (_url: RequestInfo | URL, init?: RequestInit) => {
    const { query, variables } = JSON.parse(String(init?.body));
    const document = parse(query);
    const result = await execute({ schema, document, rootValue, variableValues: variables });
    return new Response(JSON.stringify(result), {
      headers: { 'Content-Type': 'application/json' }
    });
  };

  return {
    link,
    fetch: fakeFetch,
    db,
    calls,
    currentUser,
    callsTo: name => calls.filter(c => c.operationName === name).map(c => c.variables),
    failNext: (operationName, { code, ...error }) => {
      failures.set(operationName, apiError(code, error));
    }
  };
};
