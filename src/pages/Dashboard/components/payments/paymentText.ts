import { plural } from '~/lib/format';
import { PayCycle } from '~/lib/payday';
import { isInTotals, isLaterOneOff, NOT_COUNTED_YET, Payment } from '~/lib/payments';
import { PaymentTab } from '../../dashboardModel';

export const EMPTY_TEXT: Record<PaymentTab, { title: string; body: string; button: string }> = {
  upcoming: {
    title: 'Nothing due before payday',
    body: 'Add a payment and it will show here',
    button: 'Add a payment'
  },
  recurring: {
    title: 'No recurring payments yet',
    body: 'Bills and subscriptions that repeat will show here',
    button: 'Add recurring payment'
  },
  oneOff: {
    title: 'No one-off payments yet',
    body: 'A single expense or income on a date will show here',
    button: 'Add one-off payment'
  }
};

/* Said by a later one-off bringing money in, as it's listed without counting in free to spend */
export const notCountedYet = (payment: Payment, cycle: PayCycle) =>
  payment.type === 'INCOME' && isInTotals(payment) && isLaterOneOff(payment, cycle)
    ? ` · ${NOT_COUNTED_YET}`
    : '';

/* What the list footer says: "4 payments before payday · Fri 27 Nov · 2 after" */
export const footLabel = (
  listed: Payment[],
  { tab, cycle, payday }: { tab: PaymentTab; cycle: PayCycle; payday: string }
) => {
  if (tab !== 'upcoming') {
    return `${plural(listed.length, 'payment')} · ${tab === 'recurring' ? 'recurring' : 'one-off'}`;
  }
  const after = listed.filter(payment => isLaterOneOff(payment, cycle)).length;
  const before = listed.length - after;
  if (!before) return `${plural(after, 'payment')} after payday · ${payday}`;
  return (
    `${plural(before, 'payment')} before payday · ${payday}` + (after ? ` · ${after} after` : '')
  );
};
