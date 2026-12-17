import { Account, AccountInterest, balanceAge, nextInterestPayment, STALE_DAYS } from '../accounts';
import { addDays, daysBetween, formatShortDate, fromApiDate, inDays, toIsoDate } from '../dates';
import { amountsDue } from '../debts/payments';
import { formatMoney } from '../format';
import { Note, noteDateFrom, noteHeading, remindText, repeatText } from '../notes';
import { PayCycle } from '../payday';
import {
  Payment,
  RateEnd,
  rateEndHeading,
  rateEndOf,
  ReminderSettings,
  reminderDays,
  RATE_ENDS_USUAL_DAYS,
  Renewal,
  renewalHeading,
  renewalOf,
  timingText
} from '../payments';

/*
 * Reminders, worked out from the payments, notes and payday each time they're needed. Only what
 * the user did with each one is kept, on the API, by a key that names what it's about and the date
 * it's for, so the next time round is a new reminder.
 *
 * New holds the ones that have gone off and haven't been cleared or put away until later, a balance
 * that may be out of date among them. Coming up is what's ahead: each payment's next date,
 * renewals, dated notes and the next payday.
 */

export type ReminderKind =
  | 'due'
  | 'overdue'
  | 'renewal'
  | 'renewed'
  | 'rateEnds'
  | 'rateEnded'
  | 'note'
  | 'payday'
  | 'balance'
  | 'interest'
  | 'interestAdded';

// The Coming up filters; paydays count as payments
export type ReminderFilter = 'all' | 'payments' | 'renewals' | 'notes';

export interface Reminder {
  key: string;
  kind: ReminderKind;
  // The day it's about: a due date, a renewal, a note's date or a payday
  date: Date;
  // The day it goes off; null when its reminder is off
  firesOn: Date | null;
  // "1 day before", "On the day", "Off"
  timing: string;
  // For New: "Energy is due tomorrow"
  title: string;
  // For Coming up: "Energy is due"
  name: string;
  // What it's about, under the title
  body: string;
  // Signed, as on the dashboard; null when there's no money in it
  amount: number | null;
  payment: Payment | null;
  note: Note | null;
  // A note about the payment, for a renewal to open
  paymentNote: Note | null;
  // Seen, so it doesn't count towards the bell's number
  read: boolean;
  // A payday whose new cycle hasn't been started on the dashboard yet
  awaitingStart?: boolean;
  // An account whose balance hasn't been typed in for a while
  account?: Account | null;
}

export interface ReminderState {
  read: boolean;
  cleared: boolean;
  // Put away until this day
  snoozedUntil: Date | null;
}

export type ReminderStates = ReadonlyMap<string, ReminderState>;

interface StoredState {
  key: string;
  read: boolean;
  cleared: boolean;
  snoozedUntil: string | null;
}

export const toReminderStates = (
  states: readonly StoredState[] | null | undefined
): ReminderStates =>
  new Map(
    (states ?? []).map(state => [
      state.key,
      { read: state.read, cleared: state.cleared, snoozedUntil: fromApiDate(state.snoozedUntil) }
    ])
  );

export interface ReminderSources {
  payments: Payment[];
  notes: Note[];
  settings: ReminderSettings;
  cycle: PayCycle;
  // The payday the current cycle was started on
  cycleStartedOn: Date | null;
  // What comes in on payday, when that's known
  payAmount: number | null;
  states: ReminderStates;
  today: Date;
  // Left out, no balances to remind about
  accounts?: readonly Account[];
}

// A payday's reminder stays in New for a week
const PAYDAY_DAYS = 7;
// A note's reminder stays in New this long after its date
const NOTE_AFTER_DAYS = 3;
// How long Later puts a reminder away: payments come back tomorrow, the rest in a few days
const LATER_DAYS: Record<ReminderKind, number> = {
  due: 1,
  overdue: 1,
  renewal: 3,
  renewed: 3,
  rateEnds: 3,
  rateEnded: 3,
  note: 3,
  payday: 1,
  balance: 3,
  interest: 1,
  // A check, like a balance
  interestAdded: 3
};

const keyOf = (kind: string, ...parts: (string | Date)[]) =>
  [kind, ...parts.map(part => (part instanceof Date ? toIsoDate(part) : part))].join(':');

/* A renewal's key, shared by the dashboard's alert and the reminder */
export const renewalKey = (payment: Pick<Payment, 'id'>, renewal: Renewal) =>
  keyOf(renewal.passed ? 'renewed' : 'renewal', payment.id, renewal.date);

/* A rate end's key, shared by the dashboard's alert and the reminder */
export const rateEndKey = (payment: Pick<Payment, 'id'>, rateEnd: RateEnd) =>
  keyOf(rateEnd.passed ? 'rateended' : 'rateends', payment.id, rateEnd.date);

/* A payment's due date's reminder's key, which can go off days before */
export const dueKey = (payment: Pick<Payment, 'id'>, due: Date) => keyOf('due', payment.id, due);

/*
 * The dashboard's due today alert's key: its own, not the reminder's, so clearing the reminder
 * ahead of the day still leaves the alert to mark it paid on the day
 */
export const dueTodayKey = (payment: Pick<Payment, 'id'>, due: Date) =>
  keyOf('duetoday', payment.id, due);

/* An overdue payment's key, shared by the dashboard's alert and the reminder */
export const overdueKey = (payment: Pick<Payment, 'id'>, due: Date) =>
  keyOf('overdue', payment.id, due);

/*
 * "today", "tomorrow", "in 14 days", "in 17 weeks", "in 8 months": counted the same way as the
 * dashboard's renewal alerts and the renewals list
 */
export const inTime = (days: number) => {
  if (days < 60) return inDays(days);
  if (days < 182) return `in ${Math.round(days / 7)} weeks`;
  return `in ${Math.round(days / 30.44)} months`;
};

// "is due tomorrow", or "comes in tomorrow" for money in
const dueText = (payment: Payment, days: number) =>
  `${payment.type === 'INCOME' ? 'comes in' : 'is due'} ${inTime(days)}`;

/* Still to pay: a recurring payment with a next date, or a one-off not yet paid */
export const isStillDue = (payment: Payment) =>
  payment.kind === 'recurring' ? !!payment.dueDate : !!payment.dueDate && !payment.paidAt;

// Recurring payments' next dates, and one-offs not paid yet
const paymentEvents = ({ payments, notes, today }: ReminderSources) =>
  payments.flatMap((payment): Omit<Reminder, 'read'>[] => {
    if (!payment.dueDate || !isStillDue(payment)) return [];
    const due = payment.dueDate;
    // What it will take, which is less than its amount on a debt's last payment
    const [taken] = amountsDue(payment, { dates: [due], today });
    const base = {
      date: due,
      amount: payment.type === 'INCOME' ? taken : -taken,
      payment,
      note: null,
      paymentNote: notes.find(note => note.paymentId === payment.id) ?? null
    };
    const money = formatMoney(taken);

    if (due < today) {
      return [
        {
          ...base,
          key: overdueKey(payment, due),
          kind: 'overdue',
          firesOn: addDays(due, 1),
          timing: 'Overdue',
          title: `${payment.name} · ${money} was due ${formatShortDate(due, today)}`,
          name: `${payment.name} is overdue`,
          body:
            payment.kind === 'recurring'
              ? 'Still unpaid. Mark it paid or skip it to clear it.'
              : 'Still unpaid. Mark it paid or delete it to clear it.'
        }
      ];
    }

    const days = payment.dueReminderDays;
    return [
      {
        ...base,
        key: dueKey(payment, due),
        kind: 'due',
        firesOn: days === null ? null : addDays(due, -days),
        timing: timingText(days),
        title: `${payment.name} ${dueText(payment, daysBetween(today, due))}`,
        name: `${payment.name} ${payment.type === 'INCOME' ? 'comes in' : 'is due'}`,
        body: `${formatShortDate(due, today)} · ${money}`
      }
    ];
  });

const renewalEvents = ({ payments, notes, today }: ReminderSources) =>
  payments.flatMap((payment): Omit<Reminder, 'read'>[] => {
    if (payment.kind !== 'recurring') return [];
    const renewal = renewalOf(payment, today);
    if (!renewal) return [];
    const paymentNote = notes.find(note => note.paymentId === payment.id) ?? null;
    const base = {
      key: renewalKey(payment, renewal),
      date: renewal.date,
      amount: payment.signedAmount,
      payment,
      note: null,
      paymentNote
    };
    const noteText = paymentNote ? ' · you have a note' : '';

    if (renewal.passed) {
      return [
        {
          ...base,
          kind: 'renewed',
          firesOn: renewal.date,
          timing: 'Renewed',
          title: renewalHeading(payment, { renewal, today }),
          name: `${payment.name} has renewed`,
          body: `${formatShortDate(renewal.date, today)} · check the price and set the next date${noteText}`
        }
      ];
    }

    const days = payment.renewalReminderDays || null;
    return [
      {
        ...base,
        kind: 'renewal',
        firesOn: days === null ? null : addDays(renewal.date, -days),
        timing: timingText(days),
        // Word for word the dashboard's alert
        title: renewalHeading(payment, { renewal, today }),
        name: `${payment.name} renews`,
        body: `${formatShortDate(renewal.date, today)} · ${formatMoney(payment.amount)} · check the price${noteText}`
      }
    ];
  });

/* A debt's rate ending, like a renewal: check the new rate and payment */
const rateEndEvents = ({ payments, today }: ReminderSources) =>
  payments.flatMap((payment): Omit<Reminder, 'read'>[] => {
    if (payment.kind !== 'recurring') return [];
    const rateEnd = rateEndOf(payment, today);
    if (!rateEnd) return [];
    const base = {
      key: rateEndKey(payment, rateEnd),
      date: rateEnd.date,
      amount: null,
      payment,
      note: null,
      paymentNote: null
    };

    if (rateEnd.passed) {
      return [
        {
          ...base,
          kind: 'rateEnded',
          firesOn: rateEnd.date,
          timing: 'Ended',
          title: rateEndHeading(payment, rateEnd),
          name: `${payment.name} rate has ended`,
          body: `${formatShortDate(rateEnd.date, today)} · update the APR and payment, then set the new rate end`
        }
      ];
    }

    const days = reminderDays(payment.renewalReminder, RATE_ENDS_USUAL_DAYS);
    return [
      {
        ...base,
        kind: 'rateEnds',
        firesOn: days === null ? null : addDays(rateEnd.date, -days),
        timing: timingText(days),
        title: rateEndHeading(payment, rateEnd),
        name: `${payment.name} rate ends`,
        body: 'Check your new rate and payment'
      }
    ];
  });

const noteEvents = ({ notes, payments, today }: ReminderSources) =>
  notes.flatMap((note): Omit<Reminder, 'read'>[] => {
    // Still the one just gone by for a few days, so its reminder can be seen
    const date = noteDateFrom(note, addDays(today, -NOTE_AFTER_DAYS));
    if (!date) return [];
    const days = daysBetween(today, date);
    // The latest of its reminders to have gone off, or its first one still to come
    const fired = note.remind.filter(before => addDays(date, -before) <= today);
    const before = fired.length ? Math.min(...fired) : note.remind[0];
    const firesOn = before === undefined ? null : addDays(date, -before);
    const heading = noteHeading(note.body);
    return [
      {
        key: keyOf('note', note.id, date, String(before ?? 'none')),
        kind: 'note',
        date,
        firesOn,
        timing: note.remind.length ? remindText(note.remind) : 'Off',
        title:
          days < 0
            ? `${heading} was ${formatShortDate(date, today)}`
            : `${heading} · ${inTime(days)}`,
        name: heading,
        body: [
          formatShortDate(date, today),
          repeatText(note.repeat, payments.find(payment => payment.id === note.paymentId)?.name),
          'from your note'
        ]
          .filter(Boolean)
          .join(' · '),
        amount: null,
        payment: null,
        note,
        paymentNote: null
      }
    ];
  });

const paydayEvents = ({ settings, cycle, cycleStartedOn, payAmount, today }: ReminderSources) => {
  const timing = settings.payday ? 'On the day' : 'Off';
  const amount = payAmount;
  const events: Omit<Reminder, 'read'>[] = [
    {
      key: keyOf('payday', cycle.end),
      kind: 'payday',
      date: cycle.end,
      firesOn: settings.payday ? cycle.end : null,
      timing,
      title: 'It’s payday',
      name: 'Payday',
      body: formatShortDate(cycle.end, today),
      amount,
      payment: null,
      note: null,
      paymentNote: null
    }
  ];
  // The payday just gone, for a few days after
  if (daysBetween(cycle.start, today) <= PAYDAY_DAYS) {
    const started = !!cycleStartedOn && cycleStartedOn >= cycle.start;
    events.push({
      key: keyOf('payday', cycle.start),
      kind: 'payday',
      date: cycle.start,
      firesOn: settings.payday ? cycle.start : null,
      timing,
      title: cycle.isPayday
        ? 'It’s payday'
        : `You were paid on ${formatShortDate(cycle.start, today)}`,
      name: 'Payday',
      body: started
        ? 'Balance confirmed and the new cycle started'
        : 'Confirm your balance to start the new cycle',
      awaitingStart: !started,
      amount,
      payment: null,
      note: null,
      paymentNote: null
    });
  }
  return events;
};

/*
 * A balance not typed in for four weeks: it may be out of date. The key has the day it was last
 * set, so updating it clears this one, and the next is four weeks after that.
 */
const balanceEvents = ({ accounts = [], today }: ReminderSources): Omit<Reminder, 'read'>[] =>
  accounts.flatMap(account => {
    const firesOn = addDays(account.balanceUpdatedAt, STALE_DAYS);
    const weeks = Math.max(4, Math.round(balanceAge(account, today) / 7));
    return [
      {
        key: keyOf('balance', account.id, account.balanceUpdatedAt),
        kind: 'balance',
        date: firesOn,
        firesOn,
        timing: 'After 4 weeks',
        title: `${account.name} balance is ${weeks} weeks old`,
        name: `${account.name} balance`,
        body: 'Your Accounts total may be out of date.',
        amount: null,
        payment: null,
        note: null,
        paymentNote: null,
        account
      }
    ];
  });

/*
 * A savings account's next interest payment, for Coming up. The app adds it on the day, which
 * says so in New, so this one never goes off itself. A fixed-term account's is the day it matures.
 */
const interestEvents = ({ accounts = [], today }: ReminderSources): Omit<Reminder, 'read'>[] =>
  accounts.flatMap(account => {
    const { interest } = account;
    if (!interest?.frequency || !interest.nextDate) return [];
    const estimate = nextInterestPayment(account)!;
    const name =
      interest.frequency === 'MATURITY' ? `${account.name} matures` : `${account.name} interest`;
    return [
      {
        key: keyOf('interest', account.id, interest.nextDate),
        kind: 'interest',
        date: interest.nextDate,
        firesOn: interest.nextDate,
        timing: 'On the day',
        title: name,
        name,
        body: `About ${formatMoney(estimate)} · added on ${formatShortDate(interest.nextDate, today)}`,
        amount: estimate,
        payment: null,
        note: null,
        paymentNote: null,
        account
      }
    ];
  });

// "over 3 months", "over 2 payments": how long several payments added while away took
const overText = (count: number, frequency: AccountInterest['frequency']) =>
  count > 1 ? ` over ${count} ${frequency === 'MONTHLY' ? 'months' : 'payments'}` : '';

/*
 * Interest the app added on its own, to check against the bank: several payments added while the
 * app wasn't opened make one. The latest date is in the key, so the next payment is a new reminder;
 * typing in the balance clears them all.
 */
const interestAddedEvents = ({ accounts = [], today }: ReminderSources) =>
  accounts.flatMap((account): Omit<Reminder, 'read'>[] => {
    const added = account.interest?.added ?? [];
    const last = added.at(-1);
    if (!last) return [];
    const total = added.reduce((sum, payment) => sum + payment.amount, 0);
    return [
      {
        key: keyOf('interest-added', account.id, last.date),
        kind: 'interestAdded',
        date: last.date,
        firesOn: last.date,
        timing: 'On the day',
        title: `${formatMoney(total)} interest added to ${account.name}${overText(added.length, account.interest?.frequency ?? null)}`,
        name: `${account.name} interest added`,
        body: `${formatShortDate(last.date, today)} · balance now ${formatMoney(last.balanceAfter)} · check it against your bank`,
        amount: total,
        payment: null,
        note: null,
        paymentNote: null,
        account
      }
    ];
  });

const isPutAway = (state: ReminderState | undefined, today: Date) =>
  !!state?.snoozedUntil && state.snoozedUntil > today;

/* Put away with Later until a day still to come, or cleared */
export const isAway = (state: ReminderState | undefined, today: Date) =>
  !!state?.cleared || isPutAway(state, today);

/*
 * The timing a payment's reminder goes by: the renewal's for a renewal or a rate end, otherwise
 * when it's due
 */
export const timingOf = ({ kind, payment }: Pick<Reminder, 'kind' | 'payment'>) =>
  !payment
    ? null
    : (kind === 'renewal' || kind === 'rateEnds') && payment.kind === 'recurring'
      ? payment.renewalReminder
      : payment.dueReminder;

/* Whether a reminder can be cleared: an overdue payment stays until it's paid or skipped */
export const canClear = (reminder: Pick<Reminder, 'kind'>) => reminder.kind !== 'overdue';

/* Whether it's gone off and is still waiting in New */
const isNew = (reminder: Omit<Reminder, 'read'>, sources: ReminderSources) => {
  const { today, states } = sources;
  if (!reminder.firesOn || reminder.firesOn > today) return false;
  // Added on the day, which interestAdded says
  if (reminder.kind === 'interest') return false;
  if (reminder.kind === 'note' && daysBetween(reminder.date, today) > NOTE_AFTER_DAYS) return false;
  if (reminder.kind === 'payday' && daysBetween(reminder.date, today) > PAYDAY_DAYS) return false;
  const state = states.get(reminder.key);
  if (isPutAway(state, today)) return false;
  return !(state?.cleared && canClear(reminder));
};

/* The day Later puts a reminder away until */
export const laterUntil = (reminder: Pick<Reminder, 'kind'>, today: Date) =>
  addDays(today, LATER_DAYS[reminder.kind]);

const byTime = (a: Date, b: Date) => a.getTime() - b.getTime();

/* Everything that reminds, gone off or not */
const allReminders = (sources: ReminderSources): Reminder[] =>
  [
    ...paymentEvents(sources),
    ...renewalEvents(sources),
    ...rateEndEvents(sources),
    ...noteEvents(sources),
    ...paydayEvents(sources),
    ...balanceEvents(sources),
    ...interestEvents(sources),
    ...interestAddedEvents(sources)
  ].map(reminder => ({ ...reminder, read: sources.states.get(reminder.key)?.read ?? false }));

/* New: the ones that have gone off, overdue payments first, then the latest first */
export const newReminders = (sources: ReminderSources) =>
  allReminders(sources)
    .filter(reminder => isNew(reminder, sources))
    .sort(
      (a, b) =>
        Number(b.kind === 'overdue') - Number(a.kind === 'overdue') ||
        byTime(b.firesOn!, a.firesOn!) ||
        byTime(a.date, b.date)
    );

// A yearly payment renews with each payment, so ahead of time its renewal says it all
const isYearlyDue = (reminder: Reminder) =>
  reminder.kind === 'due' &&
  reminder.payment?.kind === 'recurring' &&
  reminder.payment.frequency === 'ANNUALLY';

/* Coming up: what's ahead, soonest first */
export const upcomingReminders = (sources: ReminderSources) =>
  allReminders(sources)
    .filter(
      reminder =>
        reminder.date >= sources.today &&
        reminder.kind !== 'overdue' &&
        reminder.kind !== 'renewed' &&
        reminder.kind !== 'rateEnded' &&
        // Not events, only nudges once they're due
        reminder.kind !== 'balance' &&
        reminder.kind !== 'interestAdded' &&
        !isYearlyDue(reminder)
    )
    .sort((a, b) => byTime(a.date, b.date) || a.name.localeCompare(b.name));

const FILTER_KINDS: Record<Exclude<ReminderFilter, 'all'>, ReminderKind[]> = {
  payments: ['due', 'overdue', 'payday', 'interest', 'interestAdded'],
  renewals: ['renewal', 'renewed', 'rateEnds', 'rateEnded'],
  notes: ['note']
};

export const filterReminders = (reminders: Reminder[], filter: ReminderFilter) =>
  filter === 'all'
    ? reminders
    : reminders.filter(reminder => FILTER_KINDS[filter].includes(reminder.kind));

/* "Today", "Yesterday", "25 Sep", or "Overdue": when a reminder in New went off */
export const firedText = (reminder: Reminder, today: Date) => {
  if (reminder.kind === 'overdue') return 'Overdue';
  const days = daysBetween(reminder.firesOn!, today);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return formatShortDate(reminder.firesOn!, today).replace(/^\w+ /, '');
};

/* "Payment · Debt", "Renewal · has a note", "Note", "Payday": what a Coming up row is */
export const kindText = (reminder: Reminder) => {
  switch (reminder.kind) {
    case 'due':
    case 'overdue':
      return reminder.payment?.kind === 'oneOff'
        ? 'One-off payment'
        : reminder.payment?.debt
          ? 'Payment · Debt'
          : 'Payment';
    case 'renewal':
    case 'renewed':
      return reminder.paymentNote ? 'Renewal · has a note' : 'Renewal';
    case 'rateEnds':
    case 'rateEnded':
      return 'Rate ends';
    case 'note':
      return 'Note';
    case 'payday':
      return 'Payday';
    case 'balance':
      return 'Balance';
    case 'interest':
      return reminder.account?.interest?.frequency === 'MATURITY'
        ? 'Interest · matures'
        : 'Interest';
    case 'interestAdded':
      return 'Interest';
  }
};
