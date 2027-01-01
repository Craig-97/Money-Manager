import { NonWorkingDay, PaymentCategory, PaymentFrequency, PaymentType } from '~/graphql/generated';
import { addDays, toIsoDate } from '~/lib/dates';
import { formatMoneyInput } from '~/lib/format';
import { logoInputOf } from '~/lib/icons';
import { Payment, TimingChoice, toTimingChoice } from '~/lib/payments';

// How a recurring payment ends: it carries on, renews on a date (the payments carry on), or stops
// after a last payment. One choice, so a renewal and a last payment can't both be set.
export type Ends = 'keep' | 'renew' | 'stop';

// What a recurring expense is: paid to someone else, paying off a debt, or moving money into
// another of the budget's accounts. Only one at a time.
export type PaymentRole = 'payment' | 'debt' | 'move';

export interface PaymentFormValues {
  type: PaymentType;
  name: string;
  amount: string;
  // One-off payments: 'YYYY-MM-DD'
  date: string;
  // A new one-off that's been paid already, so it's logged rather than waited for
  paid: boolean;
  // The day it was paid
  paidOn: string;
  // Whether logging it changes the balance; null until it's chosen, so it follows the day paid
  changeBalance: boolean | null;
  // Recurring payments
  frequency: PaymentFrequency;
  first: string;
  ends: Ends;
  end: string;
  renewal: string;
  // When the reminders before each payment and before it renews go off
  dueReminder: TimingChoice;
  reminder: TimingChoice;
  // '' until one is chosen: nothing is filled in, as a default that's missed is saved as if it was
  // picked
  category: PaymentCategory | '';
  // Recurring payments tracked as a debt: what's owed now, its APR, and what was borrowed
  tracked: boolean;
  // The account it goes out of, or an income lands in; '' for the one pay lands in
  account: string;
  // Another account a recurring expense moves money into, like a standing order; '' for none
  paysInto: string;
  // When a recurring payment's date on a weekend or bank holiday goes out; 'usual' for the budget's
  nonWorkingDay: NonWorkingDay | 'usual';
  // The Logo box as typed: a website or an image's link; '' shows the letter
  logo: string;
  balance: string;
  apr: string;
  started: string;
  // When its fixed or offer rate ends; '' for no end
  rateEnds: string;
}

export const iso = (date: Date | null) => (date ? toIsoDate(date) : '');

export const initialValues = ({
  payment,
  today,
  asDebt = false
}: {
  payment: Payment | undefined;
  today: Date;
  asDebt?: boolean;
}): PaymentFormValues => {
  const blank: PaymentFormValues = {
    type: 'EXPENSE',
    name: '',
    amount: '',
    date: iso(addDays(today, 7)),
    paid: false,
    paidOn: iso(today),
    changeBalance: null,
    frequency: 'MONTHLY',
    first: iso(today),
    ends: 'keep',
    end: '',
    renewal: '',
    dueReminder: 'usual',
    reminder: 'usual',
    category: asDebt ? 'FINANCES' : '',
    tracked: asDebt,
    account: '',
    paysInto: '',
    nonWorkingDay: 'usual',
    logo: '',
    balance: '',
    apr: '',
    started: '',
    rateEnds: ''
  };
  if (!payment) return blank;

  const common = {
    ...blank,
    type: payment.type,
    name: payment.name,
    amount: formatMoneyInput(payment.amount),
    category: payment.category,
    dueReminder: toTimingChoice(payment.dueReminder),
    account: payment.account ?? '',
    logo: logoInputOf(payment.iconUrl)
  };
  return payment.kind === 'recurring'
    ? {
        ...common,
        frequency: payment.frequency,
        first: iso(payment.firstPaymentDate),
        ends: payment.lastPaymentDate ? 'stop' : payment.renewalDate ? 'renew' : 'keep',
        end: iso(payment.lastPaymentDate),
        renewal: iso(payment.renewalDate),
        reminder: toTimingChoice(payment.renewalReminder),
        tracked: payment.debt !== null,
        paysInto: payment.paysInto ?? '',
        nonWorkingDay: payment.nonWorkingDay ?? 'usual',
        balance: payment.debt ? formatMoneyInput(payment.debt.balance) : '',
        apr: payment.debt ? String(payment.debt.apr) : '',
        started:
          payment.debt?.startingBalance != null
            ? formatMoneyInput(payment.debt.startingBalance)
            : '',
        rateEnds: iso(payment.debt?.rateEndsOn ?? null)
      }
    : { ...common, date: iso(payment.dueDate) };
};
