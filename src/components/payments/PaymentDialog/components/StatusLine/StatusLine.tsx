import { cn } from '~/lib/cn';
import { daysBetween, formatShortDate } from '~/lib/dates';
import { PayCycle } from '~/lib/payday';
import { CycleTone, cycleStatus, Payment } from '~/lib/payments';

// The dot before the status, in its tone's colour
const DOT_COLOURS: Record<CycleTone, string> = {
  skipped: 'bg-accent',
  paid: 'bg-income',
  ended: 'bg-faint',
  unpaid: 'bg-expense'
};

interface StatusLineProps {
  payment: Payment;
  today: Date;
  cycle: PayCycle;
}

/*
 * Where an existing payment stands, under the edit form's title: "Unpaid · due Sat 24 Oct". Paying,
 * skipping or undoing is in its quick view.
 */
export const StatusLine = ({ payment, today, cycle }: StatusLineProps) => {
  const status =
    payment.kind === 'recurring'
      ? cycleStatus(payment, cycle)
      : payment.paidAt
        ? { tone: 'paid' as const, label: 'Paid' }
        : { tone: 'unpaid' as const, label: 'Unpaid' };
  const dealtWith = status.tone === 'paid' || status.tone === 'skipped';
  const when = () => {
    if (!payment.dueDate) return 'no upcoming date';
    const date = formatShortDate(payment.dueDate, today);
    // A paid one-off has nothing left to be due
    if (payment.kind === 'oneOff' && payment.paidAt) return date;
    const days = daysBetween(today, payment.dueDate);
    if (days === 0) return 'due today';
    if (days < 0) return `overdue since ${date}`;
    // "next" only once this cycle's date is dealt with, so the date isn't read as the one paid
    return `${dealtWith ? 'next due' : 'due'} ${date}`;
  };

  return (
    <span className="mt-1 flex items-center gap-2 text-[13px] font-bold text-muted">
      <span
        aria-hidden="true"
        className={cn('size-2 shrink-0 rounded-full', DOT_COLOURS[status.tone])}
      />
      {status.tone === 'ended' ? 'Ended · no upcoming date' : `${status.label} · ${when()}`}
    </span>
  );
};
