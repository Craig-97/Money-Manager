import {
  AccountFieldsFragment,
  NonWorkingDay,
  OneOffPaymentFieldsFragment,
  PaymentCategory,
  PaymentFrequency,
  PaymentType,
  RecurringPaymentFieldsFragment
} from '~/graphql/generated';
import { fromApiDate } from '../dates';
import { BankHolidays } from '../payday';
import { DateMove, DEFAULT_NON_WORKING_DAY, goesOutOn } from './nonWorkingDay';
import {
  DEFAULT_REMINDER_SETTINGS,
  ReminderSettings,
  ReminderTiming,
  reminderDays
} from './reminderTiming';

export type PaymentKind = 'recurring' | 'oneOff';

export type CycleRecordKind = 'paid' | 'skipped';

// One time a recurring payment was paid or skipped this cycle: one date, or the rest of a cycle at
// once. It's a payment record on the API; undoing it deletes the record.
interface CycleRecord {
  id: string;
  kind: CycleRecordKind;
  dates: Date[];
  // What it did to the bank balance: negative for money out, 0 for a skip
  balanceChange: number;
}

// A loan or card the payment is paying off
export interface Debt {
  // What's left to pay
  balance: number;
  // What was borrowed, if known
  startingBalance: number | null;
  // Yearly interest rate as a percentage, e.g. 24.9
  apr: number;
  // When the balance was last set by hand, e.g. from a statement
  balanceUpdatedAt: Date | null;
  // How much less it owes since payday, from payments and overpayments
  paidOffThisCycle: number;
  // Interest built up since the last payment, unrounded, counted up to the start of accruedTo
  accrued: number;
  accruedTo: Date | null;
  // When a fixed or offer rate ends, like a mortgage fix or a 0% card. Its reminder is the
  // payment's renewalReminder.
  rateEndsOn: Date | null;
}

interface BasePayment {
  id: string;
  name: string;
  // Always positive; `type` says which way it goes
  amount: number;
  // Negative for money out, so totals can just be summed
  signedAmount: number;
  type: PaymentType;
  // The next date to pay: a one-off's date, or the first of a recurring payment's dates not yet
  // paid or skipped. Null for a recurring payment that has ended.
  dueDate: Date | null;
  // When the reminder before it's due goes off, as saved: its own timing or the usual one
  dueReminder: ReminderTiming;
  // Days before it's due it reminds, worked out with the usual timing; null when it's off
  dueReminderDays: number | null;
  // The account it goes out of, or an income lands in; null for the one pay lands in
  account: string | null;
  // That account's name when it's kept out of free to spend. Its balance isn't in the bank balance,
  // so what it pays, or takes in, is left out of the totals.
  keptOut: string | null;
  // A logo shown in place of its letter, as a link to an image
  iconUrl: string | null;
}

export interface RecurringPayment extends BasePayment {
  kind: 'recurring';
  category: PaymentCategory;
  frequency: PaymentFrequency;
  firstPaymentDate: Date;
  lastPaymentDate: Date | null;
  // What's been paid or skipped since the cycle started, oldest first
  thisCycle: CycleRecord[];
  // When a policy or contract renews while the payments carry on. Never set on yearly payments,
  // which renew with each payment.
  renewalDate: Date | null;
  // When the reminder before it renews goes off, as saved: its own timing or the usual one
  renewalReminder: ReminderTiming;
  // Days before renewing to show it as coming up, worked out with the usual timing; 0 when it's
  // off (see renewal.ts)
  renewalReminderDays: number;
  // Set when it's paying off a loan or card
  debt: Debt | null;
  // Another account it moves money into, like a standing order
  paysInto: string | null;
  // That account's name, and whether it counts towards the bank balance too. When it does, the
  // money only moves within the bank balance, so it isn't spent and the totals leave it out.
  into: { name: string; counts: boolean } | null;
  // Its own choice for dates on a weekend or bank holiday; null follows the budget's
  nonWorkingDay: NonWorkingDay | null;
  // How its dates move, its own choice or the budget's. dueDate, thisCycle and the schedule maths
  // all give the days it goes out.
  move: DateMove;
  // The date its schedule gives for dueDate, when that's moved off a weekend or bank holiday
  movedFrom: Date | null;
}

export interface OneOffPayment extends BasePayment {
  kind: 'oneOff';
  category: PaymentCategory;
  // The moment it was marked paid. It stays until the next payday, so paying can be undone.
  paidAt: Date | null;
  // What paying it did to the balance: 0 when the balance already had it, null while it's unpaid
  balanceChange: number | null;
  // The account that went on: null while it's unpaid, or when no balance changed
  paidAccount: string | null;
}

export type Payment = RecurringPayment | OneOffPayment;

/* An amount as it moves the balance: up for income, down for an expense */
export const signed = (amount: number, type: PaymentType) => (type === 'INCOME' ? amount : -amount);

const CYCLE_KINDS = { PAID: 'paid', SKIPPED: 'skipped' } as const;

export type PaymentAccount = Pick<AccountFieldsFragment, 'id' | 'name' | 'counts'>;

/* The name of the account a payment uses when it's kept out. Where pay lands always counts. */
export const keptOutOf = (
  payment: { account?: string | null },
  accounts: readonly PaymentAccount[]
): string | null =>
  accounts.find(account => account.id === payment.account && !account.counts)?.name ?? null;

interface RecurringOptions {
  today: Date;
  settings: ReminderSettings;
  accounts: readonly PaymentAccount[];
  // The budget's choice for dates on a weekend or bank holiday, and the holidays
  usualMove: DateMove;
}

const toRecurringPayment = (
  payment: RecurringPaymentFieldsFragment,
  { today, settings, accounts, usualMove }: RecurringOptions
): RecurringPayment => {
  const into = payment.paysInto
    ? accounts.find(account => account.id === payment.paysInto)
    : undefined;
  const firstPaymentDate = fromApiDate(payment.firstPaymentDate) ?? today;
  const lastPaymentDate = fromApiDate(payment.lastPaymentDate);
  const move = { ...usualMove, rule: payment.nonWorkingDay ?? usualMove.rule };
  // None once the payment has ended
  const scheduled = fromApiDate(payment.nextDueDate);
  const dueDate = scheduled && goesOutOn(scheduled, move);

  return {
    kind: 'recurring',
    id: payment.id,
    name: payment.name,
    amount: payment.amount,
    signedAmount: signed(payment.amount, payment.type),
    type: payment.type,
    category: payment.category,
    frequency: payment.frequency,
    firstPaymentDate,
    lastPaymentDate,
    dueDate,
    thisCycle: payment.thisCycle.map(record => ({
      id: record.id,
      // Only pays and skips count towards the cycle
      kind: CYCLE_KINDS[record.kind as keyof typeof CYCLE_KINDS],
      dates: record.dates.map(date => goesOutOn(fromApiDate(date)!, move)),
      balanceChange: record.balanceChange
    })),
    renewalDate: fromApiDate(payment.renewalDate),
    dueReminder: payment.dueReminder,
    renewalReminder: payment.renewalReminder,
    dueReminderDays: reminderDays(payment.dueReminder, settings.paymentDays),
    renewalReminderDays: reminderDays(payment.renewalReminder, settings.renewalDays) ?? 0,
    debt: payment.debt
      ? {
          balance: payment.debt.balance,
          startingBalance: payment.debt.startingBalance ?? null,
          apr: payment.debt.apr,
          balanceUpdatedAt: fromApiDate(payment.debt.balanceUpdatedAt),
          paidOffThisCycle: payment.debt.paidOffThisCycle,
          accrued: payment.debt.accrued,
          accruedTo: fromApiDate(payment.debt.accruedTo),
          rateEndsOn: fromApiDate(payment.debt.rateEndsOn)
        }
      : null,
    account: payment.account ?? null,
    keptOut: keptOutOf(payment, accounts),
    iconUrl: payment.iconUrl ?? null,
    paysInto: payment.paysInto ?? null,
    into: into ? { name: into.name, counts: into.counts } : null,
    nonWorkingDay: payment.nonWorkingDay ?? null,
    move,
    movedFrom: scheduled && dueDate && dueDate.getTime() !== scheduled.getTime() ? scheduled : null
  };
};

const toOneOffPayment = (
  payment: OneOffPaymentFieldsFragment,
  { settings, accounts }: Pick<RecurringOptions, 'settings' | 'accounts'>
): OneOffPayment => ({
  kind: 'oneOff',
  id: payment.id,
  name: payment.name,
  amount: payment.amount,
  signedAmount: signed(payment.amount, payment.type),
  type: payment.type,
  category: payment.category,
  dueDate: fromApiDate(payment.dueDate),
  paidAt: payment.paidAt ? new Date(payment.paidAt) : null,
  balanceChange: payment.balanceChange ?? null,
  paidAccount: payment.paidAccount ?? null,
  dueReminder: payment.dueReminder,
  dueReminderDays: reminderDays(payment.dueReminder, settings.paymentDays),
  account: payment.account ?? null,
  keptOut: keptOutOf(payment, accounts),
  iconUrl: payment.iconUrl ?? null
});

interface BudgetPayments {
  recurringPayments: readonly RecurringPaymentFieldsFragment[];
  oneOffPayments?: readonly OneOffPaymentFieldsFragment[];
  // The usual reminder timing, for payments that follow it
  reminderSettings?: ReminderSettings;
  // For the account a payment uses, and one it pays into
  accounts?: readonly PaymentAccount[];
  // When a payment on a weekend or bank holiday goes out, unless it has its own choice
  nonWorkingDay?: NonWorkingDay;
}

/*
 * Both kinds of payment on the budget as one list. Recurring payments' dates are the days they go
 * out, moved off weekends and the payday region's bank holidays.
 */
export const toPayments = (
  budget: BudgetPayments,
  { today, holidays }: { today: Date; holidays: BankHolidays }
): Payment[] => {
  const settings = budget.reminderSettings ?? DEFAULT_REMINDER_SETTINGS;
  const accounts = budget.accounts ?? [];
  const usualMove = { rule: budget.nonWorkingDay ?? DEFAULT_NON_WORKING_DAY, holidays };
  return [
    ...budget.recurringPayments.map(payment =>
      toRecurringPayment(payment, { today, settings, accounts, usualMove })
    ),
    ...(budget.oneOffPayments ?? []).map(payment =>
      toOneOffPayment(payment, { settings, accounts })
    )
  ];
};

/* A payment that repeats, rather than a one-off */
export const isRecurring = (payment: Payment): payment is RecurringPayment =>
  payment.kind === 'recurring';

// A payment, due or already paid, as far as where its money goes
interface Movable {
  kind: Payment['kind'];
  into?: RecurringPayment['into'];
}

/*
 * The account a payment moves money into when that counts too, so it isn't spent and the totals
 * leave it out: "Joint bills". Null for anything else.
 */
export const movesTo = (payment: Movable) =>
  payment.kind === 'recurring' && payment.into?.counts ? payment.into.name : null;

/*
 * Whether a payment changes what's free to spend, so the totals count it. Money moving into an
 * account that counts isn't spent, and an account that's kept out pays from its own balance.
 */
export const isInTotals = (payment: Movable & Pick<Payment, 'keptOut'>) =>
  !payment.keptOut && !movesTo(payment);

/* " · Not in totals", ending the line under a payment's name where there's no hover card to say so */
export const notInTotals = (payment: Parameters<typeof isInTotals>[0]) =>
  isInTotals(payment) ? '' : ' · Not in totals';

/* The payments the totals count: what comes off free to spend, or goes onto it */
export const forFreeToSpend = <T extends Payment>(payments: readonly T[]) =>
  payments.filter(isInTotals);

/* "Into Cash ISA" for a payment into one of the accounts, shown in place of its category */
export const intoText = (payment: Movable) =>
  payment.kind === 'recurring' && payment.into ? `Into ${payment.into.name}` : null;

/* Recurring payments still running, moves between accounts included */
export const activeRecurringCount = (payments: readonly Payment[]) =>
  payments.filter(payment => payment.kind === 'recurring' && payment.dueDate).length;
